---
title: 'agent-memory: una memoria compartida para todos los agentes de código'
seoTitle: 'agent-memory: memoria compartida para agentes'
description: 'Cómo construí agent-memory: un CLI en Rust y un servidor MCP sobre SQLite y FTS5 que todos los agentes de código comparten, con sincronización cifrada y sin red.'
publishedAt: 2027-01-02
tags: ['Flujos agénticos', 'Memoria de agentes', 'Rust', 'Local-first']
draft: false
lang: 'es'
---

Cada agente de código que uso guardaba su propia memoria. Hermes tenía un fichero de memoria, Claude Code tenía sus instrucciones y Codex empezaba cada sesión de cero. La misma preferencia o regla de proyecto había que repetirla en cada herramienta.

Quería un único almacén para todos. Tenía que funcionar sin conexión, no costar nada por consulta y evitar la dependencia de un proveedor. Cualquier agente que pueda ejecutar un comando o hablar [Model Context Protocol](https://modelcontextprotocol.io/) (MCP) debería poder leerlo y escribirlo.

El resultado es agent-memory: un único binario Rust llamado `mem` y un servidor MCP stdio. Guarda las entradas en SQLite con búsqueda full-text FTS5 y las sincroniza con un repositorio privado de GitHub. No hay servicio alojado, ni suscripción, ni llamada de red al leer o escribir.

## Un binario, dos formas de entrar

Los agentes llegan al almacén de dos formas. Una persona o un script ejecuta el comando `mem`. Un agente con soporte MCP arranca `mem mcp --agent <name>` como servidor stdio.

El flag `--agent` registra procedencia real. El servidor escribe el nombre del agente en el campo `source`, así que una entrada no puede declarar otro origen. Las dos rutas comparten el mismo código y el mismo fichero de base de datos.

En modo léxico el binario arranca en unos 2 ms. No hay runtime que iniciar ni daemon que mantener vivo.

<figure class="am-figure">
<svg viewBox="0 0 640 704" role="img" aria-labelledby="am-arch-title am-arch-desc">
<title id="am-arch-title">Arquitectura de agent-memory</title>
<desc id="am-arch-desc">Cuatro agentes de código llaman a un único binario mem mediante la CLI o un servidor MCP stdio. El binario lee y escribe una base SQLite local con FTS5. Al otro lado del límite del dispositivo, un fichero de log cifrado por dispositivo se sincroniza con un repositorio privado de GitHub.</desc>
<rect x="20" y="12" width="600" height="132" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="50" fill="var(--fg)" font-size="30" font-weight="600">Agentes de IA</text>
<text x="40" y="90" fill="var(--fg-secondary)" font-size="30">Hermes · Antigravity</text>
<text x="40" y="126" fill="var(--fg-secondary)" font-size="30">Claude Code · Codex</text>
<line x1="320" y1="146" x2="320" y2="164" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,162 326,162 320,176" fill="var(--border-strong)" />
<rect x="20" y="176" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="214" fill="var(--fg)" font-size="30" font-weight="600">mem: un binario Rust</text>
<text x="40" y="254" fill="var(--fg-secondary)" font-size="30">CLI y servidor MCP stdio</text>
<line x1="320" y1="274" x2="320" y2="292" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,290 326,290 320,304" fill="var(--border-strong)" />
<rect x="20" y="304" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="342" fill="var(--fg)" font-size="30" font-weight="600">SQLite + FTS5, fichero local</text>
<text x="40" y="382" fill="var(--fg-secondary)" font-size="30" class="mono">~/.agent-memory/memory.db</text>
<line x1="320" y1="402" x2="320" y2="452" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,450 326,450 320,464" fill="var(--border-strong)" />
<line x1="20" y1="440" x2="620" y2="440" stroke="var(--border)" stroke-width="1" stroke-dasharray="6 6" />
<text x="20" y="428" fill="var(--fg-muted)" font-size="28">límite del dispositivo</text>
<rect x="20" y="464" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="502" fill="var(--fg)" font-size="30" font-weight="600" class="mono">log/&lt;device&gt;.jsonl</text>
<text x="40" y="542" fill="var(--fg-secondary)" font-size="30">cifrado con ChaCha20-Poly1305</text>
<line x1="320" y1="562" x2="320" y2="580" stroke="var(--accent)" stroke-width="1.5" /><polygon points="314,578 326,578 320,592" fill="var(--accent)" />
<text x="336" y="582" fill="var(--accent)" font-size="28">git push / pull</text>
<rect x="20" y="592" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="630" fill="var(--fg)" font-size="30" font-weight="600">Repositorio GitHub privado</text>
<text x="40" y="670" fill="var(--fg-secondary)" font-size="30">solo tus dispositivos lo leen</text>
</svg>
<figcaption>Figura 1. Un único almacén local para todos los agentes. Solo el log cifrado cruza el límite del dispositivo.</figcaption>
</figure>

Una entrada es una afirmación atómica. Tiene un `kind` (`note`, `fact`, `preference`, `rule` o `procedure`), un `scope` (`global` o `project:<repo>`), tags y un `importance` de 1 a 5.

El contenido se normaliza y se convierte en hash. Añadir la misma afirmación otra vez no crea un duplicado. Refuerza la entrada existente: la importancia toma el máximo y las tags se fusionan.

El índice usa [SQLite FTS5](https://sqlite.org/fts5.html) con el tokenizador `unicode61` y `remove_diacritics 2`. Las consultas en español encuentran texto sin acentos. El modo WAL mantiene las lecturas concurrentes con las escrituras, y los triggers mantienen el índice al día con la tabla.

```bash
mem add "Deploy only from tagged commits" --kind rule --scope project:my-app --importance 5
mem search "release checklist" --scope project:my-app --limit 5
mem mcp --agent hermes
```

## Búsqueda que sigue sin conexión

La búsqueda full-text es exacta. Pierde entradas relevantes cuando las palabras cambian, así que añadí una capa semántica opcional en la misma máquina.

El modelo es `paraphrase-multilingual-MiniLM-L12-v2-q`, un modelo ONNX cuantizado de 384 dimensiones. Se descarga una vez. A partir de ahí, indexar y buscar no hace ninguna petición de red.

La búsqueda fusiona dos rankings con Reciprocal Rank Fusion: BM25 de FTS5 y similitud de coseno de los vectores. El umbral de coseno es 0,33. Sin el modelo o sin sus vectores, la búsqueda cae a FTS5 puro.

La tabla `embeddings` es una caché local derivada. Nunca se sincroniza, porque otro dispositivo puede reconstruirla con `mem embed`.

## Sincronizar sin conflictos de merge

Cada dispositivo escribe en su propio fichero SQLite y nunca espera a la red. La sincronización es un paso aparte.

<figure class="am-figure">
<svg viewBox="0 0 640 636" role="img" aria-labelledby="am-sync-title am-sync-desc">
<title id="am-sync-title">Flujo de sincronización de agent-memory</title>
<desc id="am-sync-desc">Una escritura local se convierte en una operación de outbox con un uuid, un reloj Lamport y el nombre del dispositivo. El dispositivo la añade a su propio fichero de log, hace commit y push. Si el push falla, hace rebase. Otros dispositivos hacen pull del log y aplican las operaciones de forma idempotente.</desc>
<rect x="20" y="12" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="50" fill="var(--fg)" font-size="30" font-weight="600">1. Escritura local</text>
<text x="40" y="90" fill="var(--fg-secondary)" font-size="30">mem add o MCP remember</text>
<line x1="320" y1="110" x2="320" y2="128" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,126 326,126 320,140" fill="var(--border-strong)" />
<rect x="20" y="140" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="178" fill="var(--fg)" font-size="30" font-weight="600">2. Operación en outbox</text>
<text x="40" y="218" fill="var(--fg-secondary)" font-size="30" class="mono">{uuid, lamport, device}</text>
<line x1="320" y1="238" x2="320" y2="256" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,254 326,254 320,268" fill="var(--border-strong)" />
<rect x="20" y="268" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="306" fill="var(--fg)" font-size="30" font-weight="600">3. Solo su fichero de log</text>
<text x="40" y="346" fill="var(--fg-secondary)" font-size="30" class="mono">log/&lt;device&gt;.jsonl</text>
<line x1="320" y1="366" x2="320" y2="384" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,382 326,382 320,396" fill="var(--border-strong)" />
<rect x="20" y="396" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="434" fill="var(--fg)" font-size="30" font-weight="600">4. Commit y push</text>
<text x="40" y="474" fill="var(--fg-secondary)" font-size="30">rebase solo si el push falla</text>
<line x1="320" y1="494" x2="320" y2="512" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,510 326,510 320,524" fill="var(--border-strong)" />
<rect x="20" y="524" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="562" fill="var(--fg)" font-size="30" font-weight="600">5. Otros dispositivos leen</text>
<text x="40" y="602" fill="var(--fg-secondary)" font-size="30">aplican ops de forma idempotente</text>
</svg>
<figcaption>Figura 2. Ruta de sincronización. Cada dispositivo añade operaciones a su propio log y hace push; los demás hacen pull y las aplican.</figcaption>
</figure>

Cada mutación local se convierte en una operación de una outbox. Una operación lleva un `uuid` estable, un reloj Lamport y el nombre del dispositivo.

Cada dispositivo escribe solo su propio fichero de log append-only, `log/<device>.jsonl`, dentro de un repositorio git privado. Ningún otro dispositivo escribe ese fichero, así que los merges de git no pueden entrar en conflicto.

`mem sync` hace pull de los logs de otros dispositivos y aplica sus operaciones de forma idempotente. Guarda el progreso por dispositivo en `sync_state`, así que una sincronización interrumpida puede reanudarse. Después añade sus propias operaciones, hace commit y push.

La convergencia sigue cuatro reglas:

- Gana la última escritura por uuid, ordenada por `(lamport, device)`.
- `rm` escribe un tombstone, así que un upsert antiguo no puede resucitar la entrada.
- El mismo contenido creado en dos dispositivos se colapsa al uuid menor.
- `use_count` y `last_used_at` son locales y no viajan.

El log remoto está cifrado en reposo con ChaCha20-Poly1305. Cada línea tiene la forma `enc:v1:<base64(nonce||ciphertext)>`. La clave vive en `~/.agent-memory/sync.key` con modo 0600, o en el fichero indicado por `$MEM_SYNC_KEY_FILE`.

El log no crece para siempre. Cuando el segmento propio de un dispositivo supera las 500 líneas, un snapshot puede sustituirlo. Si ese snapshot es estrictamente menor, el dispositivo escribe `log/<device>.<gen>.jsonl` con el estado completo y borra sus segmentos antiguos.

`mem consolidate` lee solo la caché local de vectores. Lista casi duplicados con similitud de coseno de 0,92 o más, y entradas que se han quedado obsoletas.

## Hacerlo rápido

Medí cada cambio contra el almacén real y el remoto real. Los números de abajo son medianas de al menos cinco ejecuciones.

<figure class="am-figure">
<svg viewBox="0 0 640 492" role="img" aria-labelledby="am-perf-title am-perf-desc">
<title id="am-perf-title">Tiempos medidos antes y después</title>
<desc id="am-perf-desc">Barras de antes y después para cuatro mediciones. mem sync sin cambios: 2,3 segundos antes y 0,76 segundos después. Búsqueda híbrida por CLI: 659 milisegundos antes y 18 milisegundos después. recall MCP con consulta repetida: 10,7 milisegundos antes y 0,2 milisegundos después. Búsqueda híbrida con 5.000 vectores: 21 milisegundos antes y 1,4 milisegundos después.</desc>
<rect x="20" y="12" width="30" height="22" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="60" y="34" fill="var(--fg-secondary)" font-size="28">Antes</text>
<rect x="200" y="12" width="30" height="22" rx="3" fill="var(--accent)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="240" y="34" fill="var(--fg-secondary)" font-size="28">Después</text>
<text x="20" y="94" fill="var(--fg)" font-size="30" font-weight="600">mem sync sin cambios</text>
<rect x="20" y="106" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="127" fill="var(--fg-secondary)" font-size="30">2,3 s</text>
<rect x="20" y="136" width="119" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="157" fill="var(--fg)" font-size="30" font-weight="600">0,76 s · 3,0×</text>
<text x="20" y="198" fill="var(--fg)" font-size="30" font-weight="600">Búsqueda híbrida por CLI</text>
<rect x="20" y="210" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="231" fill="var(--fg-secondary)" font-size="30">659 ms</text>
<rect x="20" y="240" width="10" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="261" fill="var(--fg)" font-size="30" font-weight="600">18 ms · 37×</text>
<text x="20" y="302" fill="var(--fg)" font-size="30" font-weight="600">recall MCP, consulta repetida</text>
<rect x="20" y="314" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="335" fill="var(--fg-secondary)" font-size="30">10,7 ms</text>
<rect x="20" y="344" width="7" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="365" fill="var(--fg)" font-size="30" font-weight="600">0,2 ms</text>
<text x="20" y="406" fill="var(--fg)" font-size="30" font-weight="600">Búsqueda híbrida, 5.000 vectores</text>
<rect x="20" y="418" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="439" fill="var(--fg-secondary)" font-size="30">21 ms</text>
<rect x="20" y="448" width="24" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="469" fill="var(--fg)" font-size="30" font-weight="600">1,4 ms · 15×</text>
</svg>
<figcaption>Figura 3. Medianas medidas de al menos cinco ejecuciones. Cada par de barras se escala a su propio valor anterior.</figcaption>
</figure>

La sincronización era la ruta más lenta. Un `mem sync` sin cambios tardaba 2,3 s, y la causa eran dos handshakes SSH por ejecución de unos 1,8 s cada uno.

Tres cambios lo bajaron a 0,76 s, o 3,0× más rápido. `mem` ahora mantiene un ControlMaster de SSH para sus propias llamadas a git, con el socket en `~/.agent-memory/` y `ControlPersist 600`. También fija el protocolo v0 de git.

El tercer cambio es un push optimista. `mem sync` hace commit y push antes de hacer pull. Un push correcto demuestra que el remoto no tenía commits nuevos, así que el pull se salta. Un push rechazado cae a `pull --rebase` y reintenta una vez.

La primera sincronización tras arrancar todavía paga un handshake, unos 2,2 s.

La búsqueda híbrida por CLI pasó de 659 ms a unos 18 ms, o 37× más rápida. Un proceso nuevo cargaba el modelo en cada consulta. Ahora la primera consulta arranca un pequeño daemon de consulta con `mem embed-daemon`.

El daemon escucha en un socket Unix con modo 0600 y sale tras 60 s inactivo. `MEM_NO_EMBED_DAEMON=1` lo desactiva. La primera llamada en un proceso nuevo todavía tarda unos 0,5 s.

Dentro del servidor MCP, el modelo se precalienta en un hilo en segundo plano al arrancar. Una caché de 32 entradas guarda los vectores de consulta. Una caché de vectores decodificados evita reconstruirlos desde la base de datos. Se invalida con `PRAGMA data_version` y un contador local de mutaciones.

Con esas cachés, una consulta de recall repetida baja de 10,7 ms a 0,2 ms. Una consulta única sigue cerca de 11 ms. Ese es el coste de una inferencia ONNX: `embed_query` mide 11,7 ms frente a 0,12 ms de la búsqueda léxica.

La caché de vectores decodificados también cambió la búsqueda masiva. Con 5.000 embeddings, la búsqueda híbrida pasó de 21 ms a 1,4 ms, o 15× más rápida.

## La carga en frío era el tokenizador

Esperaba que los 0,5 s de carga en frío vinieran de leer el fichero ONNX de 224 MiB. Intercambiar ficheros de tokenizador aisló el coste real.

<figure class="am-figure">
<svg viewBox="0 0 640 232" role="img" aria-labelledby="am-cold-title am-cold-desc">
<title id="am-cold-title">Desglose de la carga en frío del modelo</title>
<desc id="am-cold-desc">Una barra apilada de unos 0,5 segundos: construir el tokenizador Unigram de 250k piezas tarda unos 400 milisegundos y crear la sesión de ONNX Runtime unos 105 milisegundos.</desc>
<text x="20" y="40" fill="var(--fg)" font-size="30" font-weight="600">Carga en frío del modelo: unos 0,5 s</text>
<rect x="20" y="62" width="475" height="48" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<rect x="495" y="62" width="125" height="48" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="36" y="95" fill="var(--accent-ink)" font-size="30" font-weight="600">Tokenizador ~400 ms</text>
<line x1="557" y1="112" x2="557" y2="140" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="620" y="168" fill="var(--fg-secondary)" font-size="30" text-anchor="end">ONNX Runtime ~105 ms</text>
<text x="20" y="212" fill="var(--fg-muted)" font-size="28" class="mono">tokenizador Unigram (250k piezas)</text>
</svg>
<figcaption>Figura 4. Carga en frío del modelo de embeddings, medida intercambiando ficheros de tokenizador.</figcaption>
</figure>

[`fastembed::load_tokenizer`](https://github.com/Anush008/fastembed-rs) construye un tokenizador Unigram de 250k piezas y tarda unos 400 ms. Crear la sesión de ONNX Runtime añade unos 105 ms.

Un proceso nuevo sigue pagando el coste del tokenizador, así que solo un proceso caliente lo evita.

## Lo que no funcionó

Varias optimizaciones no compensaron:

- Ajustar los hilos de ONNX Runtime no dio ninguna mejora medible.
- El runtime ignoró la optimización de grafo para este modelo.
- Fat LTO provoca un segfault al cargar ONNX Runtime, así que el build mantiene `lto=false`.
- El daemon caliente ocupa unos 990 MB de RSS mientras está vivo.
- Un recall con consulta única no baja de unos 11 ms sin cambiar de modelo.
- Una sincronización con contención paga un push rechazado antes del rebase.

## Higiene de memoria

La primera versión también importaba cada día la caché caliente de Hermes. El almacén se llenó de notas de proyecto que ya vivían en la documentación de los repositorios.

Sustituí la importación por una regla. El almacén solo guarda conocimiento duradero que sobrevive a una tarea. Las entradas se escriben solo cuando lo pido explícitamente. Los agentes proponen candidatas y esperan un sí.

## Qué mediría primero

Todo el sistema es un binario, un fichero SQLite y un repositorio git privado. Funciona sin conexión y no necesita cuenta. Añadir un agente es un comando o una entrada MCP.

Si construyes algo parecido, mide primero la ruta que te importa. En este caso, dos handshakes SSH y la construcción del tokenizador costaron más que el modelo y la base de datos.

El harness alrededor de un agente importa tanto como el modelo. Lo conté en [por qué la verificación sustituyó a escribir código como cuello de botella](/es/blog/working-with-coding-agents-verification-first/).
