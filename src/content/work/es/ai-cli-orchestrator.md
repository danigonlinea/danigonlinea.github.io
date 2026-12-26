---
title: 'Una herramienta para coordinar asistentes de programación con IA'
seoTitle: 'Coordinar asistentes de código con IA'
summary: 'Construí un prototipo para seguir las tareas asignadas a distintos asistentes de programación y revisar su trabajo antes de integrar los cambios.'
period: '2025–2026'
role: 'Diseño y desarrollo del prototipo'
teamContext: 'Proyecto personal'
category: 'automation'
practiceStatus: 'experimental'
order: 4
publishedAt: 2026-11-29
published: true
lang: 'es'
---

## Qué necesitaba

Cuando uso varios asistentes de programación en ventanas de terminal distintas, tengo que recordar qué le pedí a cada uno y qué cambios quedan por revisar. Eso complica el trabajo cuando una tarea depende del resultado de otra.

## Cómo funciona el prototipo

Defino cada tarea y qué debe cumplir para darla por terminada. La herramienta ejecuta los asistentes como procesos separados en mi ordenador mediante sus interfaces de línea de comandos. Cada tarea tiene sus propias instrucciones, un estado y un registro de actividad. La línea de comandos me permite usar distintos asistentes desde la misma interfaz.

Puedo ver qué cambió cada asistente y revisar su trabajo antes de integrar los cambios. Conservo esa decisión para poder investigar los problemas antes de que otras tareas dependan de esos cambios.

## Qué probé

Usé el prototipo en tareas de programación con varios pasos. Comprobé que podía ver cuándo fallaba o se cancelaba una tarea, consultar el registro guardado y revisar los cambios antes de integrarlos.
