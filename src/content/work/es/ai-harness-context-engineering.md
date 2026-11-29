---
title: 'Seguridad de Harness para IA, Guardarraíles Mecánicos y Context Engineering'
summary: 'Tratar los entornos de agentes de código y el conocimiento personal de ingeniería como ingeniería de sistemas: auditoría de permisos, hooks, proxies y fronteras MCP junto a una base de conocimiento en Markdown validada por esquema.'
period: '2026'
scope: 'Harness engineering, auditoría de seguridad de agentes, matrices de permisos, context engineering, sistemas de conocimiento en Markdown validados por esquema'
role: 'Arquitecto, auditor y mantenedor (práctica independiente de ingeniería)'
teamContext: 'Infraestructura personal de ingeniería y flujo de trabajo diario'
category: 'harness-context'
practiceStatus: 'established'
outcomeLabel: 'measured'
outcomeSummary: 'Eliminé un proxy frágil de compresión de tokens tras medir ~0,02 % de ahorro real, reforcé guardarraíles mecánicos sobre reglas solo en texto y automaticé la validación de esquemas y enlaces en una base de conocimiento estructurada.'
order: 2
published: true
lang: 'es'
---

## Contexto y problema

Muchos equipos invierten casi toda su energía en retocar prompts o cambiar de modelo cada pocas semanas mientras ignoran las dos capas que realmente determinan la fiabilidad en el trabajo diario: **el harness** (permisos, hooks, fronteras de herramientas, integraciones MCP, bucles de ejecución) y el **context engineering** (cómo se almacena, valida y carga entre sesiones el conocimiento duradero, las decisiones y las restricciones).

Tras meses de uso diario con agentes de código y flujos locales, aparecieron dos modos de fallo muy claros:

1. **Deriva del harness y riesgo oculto:** hooks acumulados, listas amplias de comandos permitidos, skills solapadas y wrappers CLI de terceros amplían silenciosamente la superficie de riesgo e introducen truncamientos de salida o fallos de disponibilidad.
2. **Degradación de contexto entre semanas:** decisiones técnicas, propuestas escritas, aprendizajes semanales y evidencia de verificación desaparecen dentro de chats efímeros si no se capturan en un sistema estructurado y verificable fuera de cualquier herramienta concreta.

## Restricciones

- Las fronteras de seguridad y fiabilidad deben **imponerse mecánicamente** siempre que sea posible, en lugar de depender solo de instrucciones en prosa que un modelo puede pasar por alto en contextos largos.
- Toda entrada externa (diffs de repositorios, comentarios de PR, documentación externa, descripciones de issues) debe tratarse estrictamente como **datos no confiables**, nunca como instrucciones ejecutables.
- El almacenamiento de conocimiento debe permanecer en texto plano, independiente de herramientas, versionado y rápido de consultar sin vendor lock-in.

## Mi rol frente al del equipo

Proyecto independiente de infraestructura de ingeniería: diseñé la rúbrica de auditoría, realicé una auditoría completa de solo lectura sobre mi harness local de agentes, endurecí las fronteras de permisos y mantengo el repositorio estructurado de conocimiento junto con sus scripts automáticos de validación.

## Enfoque y alternativas evaluadas

### 1. Auditoría de solo lectura de seguridad y fiabilidad del harness

Audité mi configuración de agentes de extremo a extremo sobre seis superficies:

- **Matrices de permisos (`allow` / `ask` / `deny`):** revisión de reglas de shell y archivos para encerrar operaciones destructivas (`git push`, resets duros, rutas de credenciales) detrás de bloqueos mecánicos explícitos en lugar de depender de recordatorios en el prompt de sistema.
- **Hooks y proxies:** medí un proxy de compresión de tokens en shell frente a logs reales de uso y comprobé un ahorro real de apenas ~0,02 %, a cambio de fragilidad al envolver comandos, riesgo de truncamiento silencioso de salida y superficie de terceros innecesaria. Lo eliminé.
- **Servidores MCP y herramientas externas:** verificación de mínimo privilegio y auditoría de qué servidores justifican realmente su coste en ventana de contexto.
- **Higiene de skills y disparadores:** revisión de descripciones solapadas y disparadores conflictivos para reducir errores de enrutamiento y ruido de contexto.
- **Frontera datos frente a instrucciones:** endurecimiento de flujos para que contenido no confiable de repositorios nunca pueda sobrescribir las reglas operativas.

**Alternativas evaluadas:**

- _Añadir más reglas a un único archivo monolítico de instrucciones:_ falla en silencio al crecer el contexto; las instrucciones en texto pierden peso bajo presión de atención y no sustituyen a denegaciones mecánicas ni a scripts deterministas.
- _Confiar en la configuración por defecto del agente:_ rápido para empezar, pero deja sin auditar comandos destructivos, definiciones ruidosas de herramientas y middleware no medido.

### 2. Context engineering mediante una base de conocimiento validada por esquema

Para evitar la pérdida de contexto entre semanas y herramientas, mantengo un repositorio local de conocimiento en Markdown organizado por tipo de entidad (resúmenes semanales, propuestas técnicas, seguimiento de proyectos, objetivos, notas de arquitectura y retrospectivas):

- **Frontmatter YAML tipado y enlaces internos:** cada nota declara metadatos explícitos (`type`, `status`, fechas, relaciones) para que las decisiones y líneas base permanezcan estructuradas.
- **Validación automática de integridad:** un validador ligero en Python con tests automáticos comprueba esquemas de frontmatter, enlaces rotos y consistencia estructural, manteniendo la base fiable tanto para consulta humana como para recuperación por agentes.
- **Cortafuegos de privacidad por diseño:** las notas operativas privadas permanecen estrictamente locales; solo patrones generalizados y hechos aprobados explícitamente cruzan hacia contenido público.

## Decisiones clave y compromisos

- **Guardarraíles mecánicos frente a comodidad:** exigir confirmación explícita ante acciones destructivas o externas añade una ligera fricción al iterar rápido, a cambio de evitar envíos accidentales, fugas de datos o corrupción silenciosa de estado.
- **Eliminar middleware antes que optimizarlo:** medir el proxy de tokens demostró que borrarlo mejoraba la fiabilidad mucho más que ajustar su configuración.
- **Markdown en texto plano + validador de esquema frente a herramientas SaaS alojadas:** cero dependencia de proveedor, historial en Git e interoperabilidad nativa con CLIs y agentes, a cambio de mantener un pequeño script propio de validación.

## Verificación

- Auditoría en modo solo lectura de archivos de configuración, rutas de ejecución de hooks y reglas de permisos antes de aplicar eliminaciones puntuales y endurecer bloqueos.
- Medición directa del ahorro real del proxy sobre registros de uso antes de retirarlo.
- Ejecución automática de tests de esquema e integridad de enlaces sobre la base de conocimiento en Markdown para detectar de inmediato referencias rotas o metadatos inválidos.

## Resultados

- **[Medido / Fiabilidad]:** Eliminación de un proxy innecesario de compresión de tokens tras medir ~0,02 % de ahorro real frente a riesgos concretos de disponibilidad, truncamiento y privacidad.
- **[Medido / Integridad]:** Validación automática de esquemas y enlaces sobre el repositorio personal de conocimiento, manteniendo consistentes las notas de ingeniería a lo largo del tiempo.
- **[Estimado / Apalancamiento]:** Separar el contexto operativo privado de la síntesis pública agiliza la redacción técnica semanal, la preparación de propuestas y las retrospectivas basadas en evidencia real.

## Lecciones y qué cambiaría

- **El harness engineering es ingeniería de sistemas:** permisos, hooks, validadores deterministas y presupuestos de contexto influyen mucho más en la fiabilidad de un agente que pequeños cambios de redacción en prompts.
- **Medir el middleware antes de mantenerlo:** cada wrapper, servidor MCP o plugin paga un impuesto en latencia, tokens de contexto y puntos de fallo; solo debe quedarse lo que demuestra valor neto.
- **Las reglas en prosa son un respaldo, no una frontera de seguridad:** siempre que un fallo pueda bloquearse de forma determinista con una regla de permisos, un check de CI o un validador de esquema, conviene aplicarlo ahí.
