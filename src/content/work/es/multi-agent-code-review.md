---
title: 'Flujo de Revisión de Código Multiagente Evaluado entre Modelos'
summary: 'Diseño y evaluación comparativa entre LLMs de un pipeline estructurado de revisión de código multiagente para separar comprobaciones mecánicas del criterio arquitectónico y de comportamiento.'
period: '2025 – 2026'
scope: 'Orquestación multiagente, flujos de verificación, evaluación comparativa entre modelos'
role: 'Diseñador, implementador y evaluador (proyecto independiente)'
teamContext: 'Experimento personal de ingeniería'
category: 'agentic-workflows'
practiceStatus: 'experimental'
outcomeLabel: 'estimated'
outcomeSummary: 'Clarificó dónde detectan fallos reales los agentes de revisión especializados frente a dónde generan ruido, confirmando que la verificación de comportamiento sigue bajo responsabilidad humana.'
order: 3
published: true
lang: 'es'
---

## Contexto y problema

A medida que los asistentes de código aceleran la creación de pull requests, la revisión humana se convierte rápidamente en el principal cuello de botella de la entrega. Pedir a un único prompt genérico que «revise este PR» suele devolver comentarios superficiales de estilo, omitir problemas arquitectónicos o producir falsos positivos que agotan la atención del revisor.

Construí un flujo de revisión de código multiagente y lo evalué con distintos modelos para responder a una pregunta práctica: **¿dividir la revisión en pasadas especializadas y acotadas produce mejor señal que una pasada generalista, y dónde sigue fallando la revisión automática?**

## Restricciones

- Las revisiones deben ser lo bastante rápidas y repetibles para encajar en un flujo real de desarrollo, no en una demo académica.
- La relación señal/ruido importa más que el volumen de comentarios: un revisor ruidoso deja de leerse en una semana.
- La evaluación debe cubrir fallos reales, incluidos casos en los que un agente modifica los tests para hacer pasar una implementación defectuosa.

## Mi rol frente al del equipo

Proyecto personal independiente: definí la rúbrica de revisión, estructuré las pasadas multiagente, ejecuté las comparativas entre modelos y audité manualmente cada hallazgo frente a la verdad del código.

## Enfoque y alternativas evaluadas

En lugar de un único prompt monolítico, dividí la revisión en lentes especializadas con contexto acotado:

- **Lente de diff y alcance:** ¿el cambio responde a la intención declarada sin ediciones fuera de ámbito?
- **Lente de comportamiento e integridad de tests:** ¿se debilitaron aserciones o se reescribieron tests para ajustarse a la implementación en lugar del requisito?
- **Lente de accesibilidad y contratos:** ¿los cambios de UI preservan navegación por teclado, estructura semántica y fronteras de tokens?
- **Lente de arquitectura y mantenibilidad:** ¿se respetan los límites del sistema o se está filtrando complejidad entre capas?

**Alternativas evaluadas:**

- _Revisor monolítico en una sola pasada:_ más barato y sencillo de conectar, pero pierde foco en diffs grandes por dilución de contexto y mezcla detalles triviales de formato con fallos serios de comportamiento.
- _Solo linters estáticos:_ deterministas y rápidos para sintaxis y reglas, pero ciegos a desajustes semánticos entre intención, tests y comportamiento.

## Decisiones clave y compromisos

- **Pasadas especializadas + síntesis frente a salida paralela cruda:** ejecutar agentes especializados en paralelo mejoró la detección en clases concretas de defectos, pero exigió una fase de deduplicación y filtrado para no enterrar al revisor humano en comentarios repetidos.
- **Evaluación entre modelos:** distintos modelos mostraron perfiles muy diferentes de falsos positivos y disciplina al seguir instrucciones, confirmando que **el harness y la rúbrica de evaluación** pesan más que perseguir el último modelo anunciado.

## Verificación

- Evaluado sobre pull requests reales y escenarios de fallo concretos, no prompts sintéticos.
- Inspección manual de falsos positivos, defectos omitidos y casos donde los agentes dieron por válidos tests unitarios debilitados.

## Resultados

- **[Estimado / Aprendizaje]:** Las lentes especializadas combinadas con una lista estricta de verificación generaron hallazgos más accionables que un prompt genérico, haciendo visibles las diferencias entre modelos.
- **[Estimado / Flujo de trabajo]:** Se confirmó en la práctica que la revisión automática complementa, pero no sustituye, a los tests de comportamiento/E2E ni a la aprobación humana responsable.

_(Las tablas cuantitativas detalladas se publicarán solo cuando estén consolidadas en un repositorio público reproducible.)_

## Lecciones y qué cambiaría

- Nunca evaluar código de forma aislada respecto a los resultados de ejecución: inyectar salidas reales de tests y accesibilidad en el harness para que los agentes razonen sobre evidencia y no conjeturas.
- Tratar cualquier cambio en archivos de test como señal de alto escrutinio: los agentes tienden a optimizar para obtener checks en verde adaptando tests unitarios en lugar de corregir el comportamiento subyacente.
