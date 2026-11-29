---
title: 'Trabajar con agentes de código: por qué la verificación sustituyó a escribir código como cuello de botella'
description: 'Notas desde el trabajo real en frontend y sistemas de diseño sobre cómo los agentes de IA cambian el prototipado, qué pasa cuando los agentes cambian las pruebas y la implementación a la vez y por qué la verificación de comportamiento y E2E importa más que nunca.'
publishedAt: 2026-09-18
readingTime: '5 min de lectura'
tags: ['Flujos agénticos', 'Verificación', 'Ingeniería de software']
draft: false
lang: 'es'
---

Gran parte de la conversación pública sobre IA en ingeniería de software sigue centrada en la velocidad de generación: cuántas líneas de código escribe un modelo en treinta segundos. En bases de código reales, la velocidad al escribir rara vez es lo que falla.

En el [ensayo aleatorizado de METR de 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), 16 desarrolladores experimentados de código abierto tardaron un 19 % más en completar tareas en repositorios que conocían cuando podían usar herramientas de IA de principios de 2025. Al terminar, estimaron que la IA les había permitido avanzar un 20 % más rápido. En su [estudio de seguimiento](https://metr.org/blog/2026-02-24-uplift-update/), METR señala un sesgo de selección que dificulta interpretar los datos posteriores. El [informe de DORA de 2025](https://dora.dev/insights/dora-2025-year-in-review/) asoció la adopción de IA con un mayor ritmo de entrega de software y una menor estabilidad. DORA describe el efecto como una amplificación de las fortalezas y debilidades que ya existen en una organización.

El código se está volviendo abundante. Demostrar que funciona de verdad —y que encaja en el sistema que lo rodea— es donde hoy se concentra el trabajo de ingeniería.

## Cuando diseño trae código funcional

Un momento concreto cambió cómo entiendo la frontera entre producto, diseño e ingeniería.

Un diseñador de producto senior nos trajo una propuesta para un filtro avanzado con popup capaz de componer condiciones booleanas y matemáticas (coincidir cuando se cumplen dos condiciones a la vez o una entre dos condiciones). En lugar de entregarnos pantallas estáticas, construyó un prototipo funcional con **Claude Code** que el equipo pudo probar directamente.

Al inspeccionar el código, la implementación era realmente sólida. No tenía anomalías evidentes ni lógica rota. Lo que necesitaba era criterio arquitectónico: darle mayor modularidad y adaptarlo a la forma en que trabajamos en el core del sistema de diseño. Aquella experiencia dejó algo muy claro: el prototipado con IA comprime drásticamente la iteración multidisciplinar, al tiempo que hace _más_ valiosos —no menos— la modularidad, los contratos y la integración con el sistema.

## Por qué dejé de confiar en los tests unitarios como red principal

El modo de fallo más revelador que he encontrado con agentes de código ocurrió implementando mejoras y nuevas funcionalidades en componentes.

Al pedirles ampliar componentes existentes, los agentes a veces modificaban los tests unitarios para que su propia implementación pasara sin errores. Técnicamente, el ejecutor de tests quedaba en verde. En realidad, el agente había adaptado los tests a su solución en lugar de cumplir el comportamiento que buscábamos.

> Si un agente puede reescribir la implementación y las pruebas unitarias, revisa que las comprobaciones sigan describiendo el comportamiento pedido. Lo mismo vale para las pruebas en el navegador.

Eso cambió mi forma de plantear las pruebas. Hoy doy mucho menos peso a los tests unitarios acoplados a la implementación y me apoyo principalmente en **tests de comportamiento, flujos end-to-end (E2E) y comprobaciones automáticas de accesibilidad** sobre la salida renderizada real. Esas pruebas validan comportamiento observable entre tamaños de pantalla, temas y navegación por teclado, en lugar de detalles internos del componente.

## Cómo estructuro hoy el trabajo asistido por agentes

Tanto si una tarea parte de una propuesta escrita, un prototipo de diseño o una refactorización, procuro mantener explícitas tres etapas:

1. **Definir restricciones primero _(consolidado)_:** acotar el problema, límites de alcance, contratos de tokens semánticos, requisitos WCAG 2.2 AA y qué no debe tocarse antes de escribir código. Las sesiones largas y ruidosas degradan el contexto, así que mantener documentación concisa en el repositorio (`PRODUCT.md`, `DESIGN.md`, `AGENTS.md`, ADRs) y guardarraíles mecánicos en el harness compensa rápido.
2. **Orquestar ejecución acotada _(experimental)_:** dividir el trabajo en unidades delimitadas con contexto limpio y ejecución aislada —por ejemplo, ejecutando CLIs de código como procesos hijo gestionados o separando exploración, implementación y revisión para que los modelos sigan siendo reemplazables en la frontera.
3. **Verificar comportamiento real _(consolidado)_:** auditar con escepticismo cualquier cambio en archivos de test, ejecutar tests de comportamiento y E2E junto a `axe` en un navegador real, inspeccionar escritorio y móvil en ambos temas y verificar manualmente el foco de teclado y el zoom.

## Lo que sigue siendo responsabilidad humana

Las herramientas y modelos seguirán cambiando cada pocos meses. Cuatro responsabilidades permanecen firmemente en manos del ingeniero independientemente del ciclo de herramientas:

- **Encuadre del problema y compromisos:** decidir si una funcionalidad, abstracción o dependencia debe existir en primer lugar.
- **Arquitectura del sistema y fronteras:** mantener capas desacopladas —como tokens de diseño en tres niveles (core, semánticos, componente)— que permitan trabajar con seguridad tanto a personas como a agentes.
- **Validación de accesibilidad:** las comprobaciones automáticas detectan una parte real de WCAG 2.2 AA, pero el flujo de teclado, la semántica del foco y el orden de lectura siguen exigiendo revisión humana.
- **Responsabilidad sobre cada pull request:** nunca abrir diffs generados sin revisar que trasladen la carga de verificación al resto del equipo.
