---
title: 'agent-memory: una memoria compartida para todos los asistentes de IA'
seoTitle: 'agent-memory: memoria compartida para asistentes de IA'
description: 'agent-memory da a todos los asistentes de IA la misma memoria en mi ordenador: sin conexión, gratis y privada, con copia cifrada en un repositorio privado. Además, lo que medí.'
publishedAt: 2027-01-02
tags: ['Flujos agénticos', 'Memoria de agentes', 'Rust', 'Local-first']
draft: false
lang: 'es'
---

Cada asistente de IA que uso guarda su propia memoria. Hermes tiene un conjunto de reglas. Claude Code tiene otro. Codex empieza cada sesión de cero. La misma preferencia había que escribirla otra vez en cada herramienta.

Quería una sola memoria para todos. Por eso construí agent-memory: un programa pequeño en mi ordenador que todos los asistentes leen y escriben.

<!-- figure:before-after -->

El almacén es un fichero en mi ordenador. Cuatro asistentes lo leen y escriben. La copia de seguridad es un repositorio privado de GitHub, y allí solo viajan entradas cifradas. Si se pierde un portátil, la copia no sirve a nadie sin la clave.

Funciona sin conexión. No cuesta nada por consulta. Tus notas siguen siendo tuyas. Una herramienta nueva se suma añadiendo una línea de configuración.

## Cómo funciona

El resto del artículo es para ingenieros.

agent-memory es un binario Rust llamado `mem` y un servidor MCP stdio. Una persona ejecuta el comando. Un agente arranca `mem mcp --agent <name>`. Las dos rutas comparten un fichero SQLite y un mismo código.

<!-- figure:architecture -->

Una entrada es una afirmación con un `kind`, un `scope` (`global` o `project:<repo>`), tags y un `importance` de 1 a 5. El contenido se normaliza y se convierte en hash. Añadir la misma afirmación otra vez no la duplica: refuerza la entrada existente.

```bash
mem add "Deploy only from tagged commits" --kind rule --scope project:my-app --importance 5
mem search "release checklist" --scope project:my-app --limit 5
mem mcp --agent hermes
```

Las lecturas salen de SQLite con búsqueda full-text FTS5. El índice usa `unicode61` con `remove_diacritics 2`, así que las consultas en español encuentran texto sin acentos. El modo WAL mantiene las lecturas concurrentes con las escrituras. Los triggers mantienen el índice al día con la tabla.

La búsqueda full-text pierde una entrada cuando cambian las palabras. Añadí una capa semántica opcional: un modelo ONNX cuantizado, de 384 dimensiones, descargado una vez.

La búsqueda fusiona el ranking léxico y el de vectores con Reciprocal Rank Fusion. El umbral de coseno es 0,33. Los vectores viven en una tabla de caché local que nunca se sincroniza, y sin el modelo la búsqueda cae a FTS5.

<!-- figure:search -->

La sincronización es un paso aparte de la escritura. Cada dispositivo añade a su propio fichero de log dentro de un repositorio git privado. Así ningún dispositivo escribe el fichero de otro y git nunca tiene conflictos.

<!-- figure:sync -->

Una escritura local se convierte en una operación con un `uuid`, un reloj Lamport y el nombre del dispositivo. `mem sync` empuja su propio log, hace pull de los logs de los demás y aplica sus operaciones de forma idempotente.

Guarda el progreso por dispositivo, así que una sincronización interrumpida se reanuda. Cada línea del log está cifrada con ChaCha20-Poly1305. La clave vive en un fichero local con modo 0600. Cuando el log de un dispositivo pasa de 500 líneas, un snapshot puede reemplazarlo.

## Lo que se volvió más rápido

Medí cada cambio contra el almacén y el remoto reales. Cada número es la mediana de al menos cinco ejecuciones.

<!-- figure:speedup -->

`mem sync` era la ruta más lenta: 2,3 s en una ejecución sin cambios. Dos handshakes SSH por ejecución costaban unos 1,8 s cada uno. Tres cambios lo bajaron a 0,76 s.

`mem` mantiene una conexión SSH viva para sus llamadas a git, fija el protocolo git v0 y hace push antes de hacer pull. Un push correcto demuestra que el remoto no tenía commits nuevos, así que el pull se salta. Un push rechazado cae a `pull --rebase` y reintenta una vez.

La búsqueda híbrida por CLI pasó de 659 ms a 18 ms. Un proceso nuevo cargaba el modelo en cada consulta. Ahora la primera consulta arranca un daemon de consulta pequeño que se apaga tras 60 s inactivo.

Dentro del servidor MCP el modelo se precalienta en un hilo en segundo plano.

Una caché de consultas de 32 entradas y una caché de vectores decodificados bajan un recall repetido de 10,7 ms a 0,2 ms. La caché de vectores decodificados también llevó la búsqueda híbrida con 5.000 vectores de 21 ms a 1,4 ms.

<!-- figure:cold-start -->

Esperaba que el arranque en frío de 0,5 s viniera de leer el fichero ONNX de 224 MiB. Cambiar los ficheros del tokenizador aisló el coste real.

[`fastembed::load_tokenizer`](https://github.com/Anush008/fastembed-rs) construye un tokenizador Unigram de 250k piezas y tarda unos 400 ms. Crear la sesión de ONNX Runtime añade unos 105 ms. Un proceso nuevo siempre paga la construcción del tokenizador.

Quedan tres límites. Una consulta única no baja de unos 11 ms sin cambiar de modelo, porque es una inferencia ONNX. El daemon en caliente ocupa unos 990 MB de RSS. Una sincronización con contención paga un push rechazado antes del rebase.

## Lo que no funcionó

- Ajustar los hilos de ONNX Runtime no dio una mejora medible.
- El runtime ignoró la optimización de grafo para este modelo.
- Con LTO completo el binario hacía segfault al cargar ONNX Runtime, así que el build mantiene `lto=false`.

## Higiene de memoria

Mi primera versión importaba la caché caliente de Hermes cada día. El almacén se llenó de notas de proyecto que ya vivían en la documentación del repositorio.

Sustituí la importación por una regla: solo conocimiento duradero que sobrevive a una tarea, escrito cuando lo pido explícitamente. Los agentes proponen candidatos y esperan un sí. `mem consolidate` lista casi duplicados con coseno de 0,92 o más.

## Qué mediría primero

El sistema es un binario, un fichero SQLite y un repositorio privado. Funciona sin conexión y no necesita cuenta. Si construyes algo parecido, mide primero la ruta que te importa. Aquí, dos handshakes SSH y la construcción del tokenizador costaron más que el modelo o la base de datos.

El harness alrededor de un agente importa tanto como el modelo. Lo conté en [por qué la verificación sustituyó a escribir código como cuello de botella](/es/blog/working-with-coding-agents-verification-first/).
