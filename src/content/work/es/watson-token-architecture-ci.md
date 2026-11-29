---
title: 'Watson Design System: Arquitectura de Tokens, Accesibilidad Adversarial y Automatización CI/CD'
summary: 'Desacoplamiento de estilos y lógica de componentes en Watson (2022), auditoría adversarial de puertas WCAG 2.2 AA y sustitución de flujos manuales repetitivos por automatización determinista en GitHub Actions y propuestas técnicas escritas.'
period: 'Sistemas de diseño · En curso'
scope: 'Arquitectura de sistemas de diseño, tokens en 3 capas, librería React, auditoría adversarial WCAG 2.2 AA, CI/CD determinista, propuestas técnicas escritas'
role: 'Miembro core del equipo (Senior Frontend Engineer)'
teamContext: 'Trabajo compartido dentro del equipo core del sistema de diseño Watson en Docplanner'
category: 'design-systems'
practiceStatus: 'established'
outcomeLabel: 'estimated'
outcomeSummary: 'Separación más limpia entre estilos visuales y comportamiento de componentes, menos pasos manuales en entregas y documentación, y mayor fiabilidad en la verificación automática de accesibilidad.'
order: 1
published: true
lang: 'es'
---

## Contexto y problema

Cuando un sistema de diseño da servicio a múltiples equipos de producto, acoplar los estilos visuales directamente a la lógica de los componentes se convierte rápidamente en un cuello de botella. Los cambios visuales obligan a tocar código de comportamiento, los temas divergen entre superficies y las comprobaciones manuales de publicación o documentación acaban quedando desactualizadas.

Dentro del equipo del sistema de diseño **Watson** en Docplanner, necesitábamos una arquitectura y una forma de trabajo capaces de escalar en componentes React manteniendo una accesibilidad WCAG 2.2 AA verificable, eliminando pasos manuales repetitivos y alineando a diseño e ingeniería mediante propuestas escritas claras.

## Restricciones

- Múltiples equipos consumidores que dependen de APIs React estables, compatibles hacia atrás y con comportamiento visual predecible.
- Accesibilidad (WCAG 2.2 AA) tratada como requisito base no negociable y no como una auditoría al final del ciclo.
- Confidencialidad estricta: toda descripción pública se centra en principios arquitectónicos y prácticas de ingeniería generales, sin código fuente interno de Docplanner, métricas privadas, nombres de herramientas internas ni detalles confidenciales de equipo.

## Mi rol frente al del equipo

La arquitectura de un sistema de diseño y su adopción entre equipos nunca son un trabajo individual. Las decisiones sobre taxonomía de tokens, APIs de componentes, estándares de accesibilidad y gobierno de versiones se toman de forma colaborativa junto a compañeros de ingeniería y diseño de producto en el equipo core de Watson y equipos consumidores.

Mis contribuciones se centran en arquitectura frontend, implementación de componentes React, auditoría adversarial de accesibilidad, automatización determinista en GitHub Actions y redacción de propuestas técnicas escritas con líneas base y trade-offs para apoyar la planificación de roadmaps, reuniones de sincronización y alineación entre equipos.

## Enfoque y alternativas evaluadas

### 1. Arquitectura de tokens en tres capas (2022)

La decisión arquitectónica fundacional fue **desacoplar los estilos de la lógica de los componentes** mediante tres niveles de tokens:

1. **Tokens core:** valores primitivos sin contexto (escalas de color, espaciados y tipografía).
2. **Tokens semánticos:** alias guiados por intención (roles de superficie, jerarquía de texto, estados interactivos y pares de contraste accesible).
3. **Tokens de componente:** sobrescrituras acotadas a la anatomía de cada componente sin filtrar valores crudos dentro de la lógica de comportamiento.

**Alternativas evaluadas:**

- _Mantener estilos acoplados o ligados directamente a props del componente:_ más rápido al principio, pero cada ajuste visual obliga a modificar el interior del componente y volver a probar su comportamiento.
- _Solo dos capas (core + semánticos):_ más simple al inicio, pero sin una válvula controlada cuando componentes complejos necesitan ajustes predecibles sin romper el significado semántico global.

### 2. Automatización CI/CD determinista y eliminación de pasos manuales

Junto a la capa de tokens, trabajé en eliminar pasos manuales repetitivos de principio a fin con **GitHub Actions**: automatizar propagaciones de recursos entre repositorios, sincronizar el estado de verificación directamente desde CI hacia la documentación en lugar de editar tablas a mano y diseñar extracción determinista de metadatos a partir de una estructura uniforme de componentes para que cualquier documentación asistida por IA parta siempre de hechos verificados del código.

### 3. Verificación adversarial de accesibilidad (WCAG 2.2 AA)

Un check automático de accesibilidad en verde puede generar una falsa sensación de seguridad si la configuración omite reglas, ignora vistas móviles o temas alternativos, o permite que CI apruebe comprobaciones parciales. Auditar de forma adversarial la configuración de accesibilidad frente al código real de los componentes destapó puntos ciegos concretos, reforzando que las pruebas automáticas también deben auditarse y combinarse con pruebas manuales de teclado y lector de pantalla.

### 4. Propuestas escritas y ejecución entre equipos

En lugar de empujar cambios de forma aislada, las mejoras de flujo se plantean en propuestas técnicas escritas que recogen el problema, la línea base, un plan por fases, compromisos explícitos y criterios medibles de finalización; después se iteran con diseño e ingeniería mediante reuniones de sincronización, sesiones de brainstorming y avisos proactivos antes de desplegar cambios de comportamiento.

## Decisiones clave y compromisos

- **Indirección en tres capas frente a simplicidad inicial:** introducir tokens semánticos y de componente exige disciplina de nomenclatura y curva de aprendizaje al principio, a cambio de agilidad cuando evolucionan los temas, el contraste o las jerarquías visuales.
- **Extracción determinista primero, IA después:** extraer datos de componentes (props, variantes, presencia de tests, tokens) de forma determinista desde TypeScript y CSS mantiene fiable la fuente de verdad; la IA se limita a resumir o redactar borradores sobre artefactos verificados, sin inventar comportamiento.
- **Auditoría adversarial frente a confiar en insignias en verde:** cuestionar qué ejecutan realmente las puertas de CI exige disciplina adicional, pero evita que regresiones silenciosas de accesibilidad lleguen a producción.

## Verificación

- Contratos de tokens revisados frente a estados de componentes y requisitos de contraste en revisiones de diseño y tests automáticos.
- Pipelines de GitHub Actions ejecutando comprobaciones estáticas, builds y verificación de componentes en cada pull request y publicación.
- Revisión adversarial de suites automáticas de accesibilidad combinada con tests de comportamiento/E2E y verificación manual de teclado.

## Resultados

- **[Estimado / Arquitectura]:** Desacoplar los estilos de la lógica de componentes mediante tokens core, semánticos y de componente permitió al equipo escalar Watson con mayor agilidad y una separación de responsabilidades mucho más limpia.
- **[Estimado / Flujo de trabajo]:** Sustituir actualizaciones manuales entre repositorios y en documentación por automatización determinista en GitHub Actions redujo el mantenimiento repetitivo y mantuvo el estado publicado alineado con CI.
- **[Estimado / Calidad]:** La auditoría adversarial de las comprobaciones de accesibilidad sacó a la luz lagunas reales de configuración e interacción que los tests en verde habían ocultado.

_(No se publican métricas de negocio ni herramientas internas de Docplanner; los resultados reflejan aprendizajes arquitectónicos y de flujo de trabajo.)_

## Lecciones y qué cambiaría

- Una buena arquitectura de sistema de diseño es también la base de la **ingeniería con agentes**: tokens semánticos claros, estructuras de archivos uniformes, contratos explícitos y puertas deterministas de CI ofrecen límites inequívocos tanto a personas como a agentes de IA.
- Nunca tratar un check automático en verde como prueba suficiente de accesibilidad o calidad sin auditar qué ejecuta exactamente y qué está omitiendo en silencio.
