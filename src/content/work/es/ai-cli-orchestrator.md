---
title: 'Orquestador Local para CLIs de Programación con IA'
summary: 'Aplicación orquestadora que controla CLIs de programación con IA como procesos hijo gestionados para descomponer tareas, aislar contexto y exigir pasos explícitos de verificación.'
period: '2025 – 2026'
scope: 'Orquestación de procesos, automatización CLI, aislamiento de contexto, experiencia de desarrollo'
role: 'Arquitecto y desarrollador (proyecto independiente)'
teamContext: 'Proyecto personal de ingeniería'
category: 'automation'
practiceStatus: 'experimental'
outcomeLabel: 'expected'
outcomeSummary: 'Convierte sesiones interactivas improvisadas con agentes en flujos repetibles e inspeccionables con entradas acotadas, ejecución en paralelo y puntos de control humanos.'
order: 4
published: true
lang: 'es'
---

## Contexto y problema

Las sesiones interactivas de chat con CLIs de programación funcionan bien para tareas cortas y aisladas, pero se degradan en cuanto el trabajo abarca varios frentes en paralelo: las ventanas de contexto se llenan de salida obsoleta, copiar y pegar entre terminales introduce deriva y cuesta rastrear qué tarea terminó correctamente y cuál sigue necesitando revisión humana.

Construí una aplicación orquestadora que ejecuta CLIs de programación con IA como **procesos hijo gestionados**, tratando la ejecución de agentes como un pipeline de ingeniería estructurado y no como un hilo de chat sin estructura.

## Restricciones

- Mantener independencia de proveedor en la frontera de procesos: las CLIs evolucionan rápido, así que la lógica de orquestación no puede acoplarse a los detalles internos de una sola herramienta.
- Control humano obligatorio en el bucle: el ingeniero define el alcance, inspecciona diffs y salidas de ejecución y aprueba cada transición.
- Contexto limpio y acotado por tarea para evitar degradación de atención en sesiones largas.

## Mi rol frente al del equipo

Proyecto personal independiente que cubre arquitectura del sistema, gestión del ciclo de vida de procesos hijo, modelado de estados de tarea y ergonomía del flujo de trabajo.

## Enfoque y alternativas evaluadas

El orquestador gestiona cada invocación de una CLI de código como un proceso hijo aislado con contexto de entrada explícito, estado de ciclo de vida y captura estructurada de logs:

1. **Descomposición de tareas:** dividir el trabajo en unidades acotadas con restricciones y criterios de aceptación explícitos.
2. **Ejecución a nivel de proceso:** lanzar CLIs como procesos hijo con directorios de trabajo controlados y captura estructurada de salida.
3. **Puertas de inspección y verificación:** exponer resultados y diffs de forma clara para ejecutar comprobaciones de comportamiento/E2E y revisión humana antes de integrar.

**Alternativas evaluadas:**

- _Abrir múltiples pestañas manuales de terminal:_ coste inicial cero, pero baja observabilidad, mezcla fácil de contexto y ausencia de traspaso estructurado entre fases.
- _Construir directamente contra un único SDK propietario:_ ofrece control más bajo sobre llamadas API, pero renuncia al ecosistema de herramientas que ya incorporan las CLIs modernas.

## Decisiones clave y compromisos

- **Abstracción de procesos hijo CLI frente a llamadas directas a APIs LLM:** envolver CLIs intercambia control granular a nivel de token por componibilidad, permitiendo coordinar distintos agentes bajo una misma superficie operativa.
- **Puntos de control humanos explícitos frente a autonomía total:** mantener puertas de revisión humana reduce la velocidad teórica «sin manos», pero evita errores en cascada entre tareas dependientes.

## Verificación

- Probado de extremo a extremo sobre flujos reales multipaso: lanzamiento de procesos, cancelación y manejo limpio de fallos, preservación de logs y verificación de salidas antes de integrar.

## Resultados

- **[Esperado / Flujo de trabajo]:** Ofrece un modelo operativo repetible para orquestar múltiples CLIs de código sin perder visibilidad, higiene de contexto ni responsabilidad humana.

## Lecciones y qué cambiaría

- La orquestación es ante todo un **problema de sistemas y experiencia de desarrollo**: supervisión de procesos, transiciones de estado, recuperación limpia ante fallos y límites de contexto importan mucho más que la redacción ingeniosa de prompts.
- Conectar la orquestación directamente con scripts de verificación de comportamiento y E2E es lo que convierte la ejecución en paralelo de caos rápido en entrega fiable.
