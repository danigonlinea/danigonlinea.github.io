---
title: 'Cómo construí esta web con IA: revisión adversarial, prompts y las decisiones que tuve que corregir'
description: 'Desglose detallado de cómo reconstruí danigonlinea.github.io en Astro usando Claude Opus 5.5 y Gemini Neon: revisión adversarial del prompt, extractos reales, errores detectados automáticamente y decisiones humanas que cambiaron el resultado.'
publishedAt: 2026-11-29T11:30:00Z
readingTime: '7 min de lectura'
tags: ['Flujos agénticos', 'Harness Engineering', 'Astro', 'Accesibilidad']
draft: false
lang: 'es'
---

Antes de esta reconstrucción, `danigonlinea.github.io` era una plantilla abandonada de Jekyll de 2019. Quería rehacerla desde cero en Astro y aprovechar el proceso para comprobar hasta dónde llega un flujo estructurado con varios modelos sin acabar con una web genérica generada por IA.

Utilicé **Claude Opus 5.5** y **Gemini Neon** durante todo el proyecto, combinándolos en un ciclo de revisión adversarial desde la especificación inicial hasta la auditoría final. Lo que hizo que el resultado funcionara fueron la secuencia de prompts, las comprobaciones mecánicas y los momentos en los que descarté lo que habían generado los modelos.

## Empezar con revisión adversarial sobre la especificación

La mayoría de los proyectos decepcionantes hechos con IA fallan en el primer prompt. Pedir a un modelo «hazme una web personal en Astro con modo oscuro» suele devolver gradientes morados, métricas inventadas, artículos falsos y una estructura idéntica a miles de sitios.

En lugar de abrir el editor directamente, redacté un brief completo y lo sometí a revisión adversarial entre **Claude Opus 5.5** y **Gemini Neon**. Un modelo proponía estructura y restricciones; el otro cuestionaba supuestos débiles, exceso de alcance y afirmaciones sin respaldo. Ese intercambio cambió el proyecto antes de escribir la primera línea de código:

- Señaló el riesgo de convertir la web en una página dedicada únicamente a la IA. Los modelos y herramientas cambian cada pocos meses, así que el sitio debía apoyarse en ingeniería de software, arquitectura, sistemas de diseño y liderazgo técnico.
- Introdujo controles estrictos de confidencialidad laboral, tratando incluso el nombre de Watson o el número de componentes como datos sujetos a mi aprobación explícita.
- Separó la experiencia real de la dirección profesional, fijando una regla estricta para no inflar mi título a Staff Engineer.
- Incorporó investigación contraria al entusiasmo acrítico en la Fase 1, incluyendo evidencia empírica que cuestiona promesas optimistas de productividad (como el estudio aleatorio de METR de 2025 y el informe DORA de 2025).
- Convirtió la propia web en un caso de estudio con mediciones fechadas y exigió memoria persistente en el repositorio (`PRODUCT.md`, `DESIGN.md`, `RESEARCH.md`, `CONTENT.md`, `AGENTS.md` y ADRs) para retomar el trabajo meses después con otros modelos sin reconstruir el contexto.

## La estructura del prompt inicial que utilicé

Una vez cerrada la revisión adversarial, lancé un único prompt estructurado en el repositorio con dos puntos de control humanos obligatorios y prohibición expresa de programar antes de aprobar el Checkpoint 1. Estas fueron las secciones que más marcaron la diferencia:

```markdown
## 1. MISSION

You are a small team: a design director, a staff-level frontend engineer,
and an editor who protects my voice. Build my personal website from scratch,
from research to a production-ready static site.

## 2. WHO I AM (verified facts only)

- Goal: grow towards Staff Engineering. Never call me Staff Engineer,
  never inflate my title, never imply responsibilities I haven't confirmed.
- Treat anything not listed here as unverified until I confirm it.

## 4. VOICE INTERVIEW (do this before drafting any copy)

An AI-written thesis in my name will sound generic. In your first
consolidated message to me, ask these questions and wait for my answers:

1. A concrete moment when AI changed how I work.
2. Something an agent got wrong that I caught, and how.
3. A Watson decision I'm proud of, and the trade-off behind it.
   ...

## 8. DESIGN

Three directions, as rendered prototypes, not descriptions.
For each, build a real hero plus one content section in dark and light,
then recommend one with reasons. Don't blend all three.

## 13. PHASES AND CHECKPOINTS

Start with Phase 1 only. Do not implement the site before Checkpoint 1
is approved.
```

Para la fase de refinamiento visual, combiné el proyecto con las skills de **Impeccable** e indiqué un orden concreto de pasadas en lugar de pedir de forma vaga «mejóralo visualmente»:

```markdown
1. /impeccable init -> generar PRODUCT.md y DESIGN.md
2. /impeccable critique -> evaluación heurística de bloques planos y jerarquía visual
3. /impeccable typeset + colorize -> longitudes de línea, ritmo y contraste en oscuro/claro
4. /impeccable audit + polish -> reglas deterministas anti-patrones y consistencia de tokens
5. /impeccable overdrive -> opcional, solo al final si aporta valor
```

Dos reglas de ese prompt dieron resultado inmediato. Primero, exigir una entrevista de voz impidió que los modelos inventaran anécdotas. Respondí tres preguntas con experiencias reales: un diseñador de producto senior que trajo un prototipo funcional de filtro booleano hecho con Claude Code, agentes que modificaban deliberadamente los tests unitarios para forzar suites en verde y la decisión de 2022 en Watson de desacoplar estilos de la lógica con tokens en tres capas. Las preguntas que dejé para más adelante quedaron en `CONTENT.md` como marcadores explícitos de autor pendiente, protegidos por un script (`scripts/check-placeholders.mjs`) que hace fallar `npm run build` si algún marcador sin resolver llega a `dist/` o `src/content/`.

Segundo, pedir tres prototipos HTML renderizados en modo oscuro y claro, en lugar de descripciones en texto, me permitió compararlos directamente en el navegador. En el Checkpoint 1 elegí la **Dirección B (Systems Thinking)** y descarté las otras dos.

## Qué detectó la revisión aislada cuando los tests ya estaban en verde

Tras el Checkpoint 2, el build inicial en Astro compilaba sin errores y pasaba 21 de 21 tests en Playwright y `@axe-core/playwright`. Parar ahí habría dejado defectos reales en producción.

En la Fase 3 separé la verificación en dos pasadas aisladas (una crítica de diseño sin sesgo previo y una auditoría técnica a nivel de código) junto con detección determinista mediante `impeccable detect`. Entre las tres detectaron cinco fallos concretos que la suite inicial en verde había dejado pasar:

1. Los controles interactivos y los marcos de los diagramas usaban un token de borde por debajo del mínimo 3:1 de WCAG 1.4.11 para contraste no textual. Separamos los bordes en líneas estructurales (`--border`) y trazos de control de alto contraste (`--border-strong`, documentado en el ADR 0003).
2. Los diagramas SVG de ancho fijo reducían el texto por debajo de 7px en pantallas de 320px y se recortaban en horizontal. Sustituirlos por nodos HTML semánticos con conectores SVG inline mantuvo las etiquetas legibles a 320px y con zoom de texto al 200 %.
3. Al pasar el cursor sobre el enlace de salto (`.skip-link:hover`), el contraste caía a 1,2:1 por herencia de una regla general de hover.
4. El botón de cambio de tema mezclaba `aria-pressed` con un `aria-label` de acción («Switch to light theme»), contradiciendo la semántica accesible de un botón.
5. La imagen Open Graph era un SVG que la mayoría de plataformas sociales ignoran, así que generamos un PNG de 1200x630 (`public/og-default.png`).

Tras corregir esos cinco puntos, las mediciones móviles con Lighthouse 13.6.0 sobre `dist/` dieron 100 en Rendimiento, Accesibilidad, Buenas prácticas y SEO en `/`, `/work`, `/blog` y `/about`. Las comprobaciones automáticas de `axe` y teclado siguen sin sustituir una revisión manual en directo con VoiceOver y NVDA, y esa limitación queda documentada en el caso de estudio de la plataforma.

## Las decisiones en las que corregí a los agentes

Los cambios más relevantes llegaron al abrir el servidor local (`http://127.0.0.1:4321`) y mirar la web como un visitante real.

### Eliminar `/playbook` y replantear el sitio como currículum online más blog

Mi propio prompt inicial había incluido una ruta `/playbook` y una portada armada en torno a una tesis de seis puntos. Al verla renderizada cambié de opinión al instante: daba la sensación de una consultora vendiendo servicios de IA.

Lo planteé directamente en el chat y pregunté por qué no se había orientado desde el principio a mi marca personal real. Quien abra `danigonlinea.github.io` debe ver de inmediato que está ante mi currículum online, mi trabajo de ingeniería, mi punto de vista sobre la profesión y un `/blog` donde publicar cómo trabajo con agentes.

Eliminamos `/playbook`, simplificamos la navegación principal a `Proyectos`, `Blog` y `Sobre mí`, reescribimos la cabecera de la portada en formato perfil más dossier de currículum y movimos el ensayo sobre agentes de código al `/blog`.

### Corregir precisión del rol y limpiar ruido visual

Dos detalles saltaron a la vista al revisar la página en local. Las notas iniciales conservaban mi título anterior (`Frontend Engineer (SWE II)`), así que lo actualicé a `Senior Frontend Engineer`. También eliminé `(Jul 2021 – Present)` del dossier inicial y del bloque de experiencia para dejar la portada más limpia.

### Importar trabajo reciente desde mi vault privado bajo un cortafuegos NDA

Al revisar la portada vi que faltaban meses de trabajo real en `Áreas de profundidad` y `/work`: harness engineering, context engineering, auditoría de permisos y hooks para agentes, auditoría adversarial de WCAG 2.2 AA, propuestas técnicas escritas, planificación de roadmaps, reuniones de sincronización y colaboración entre equipos. Todo ese registro vivía en mi vault privado de Markdown en local.

En lugar de copiar notas manualmente, conecté al agente en modo solo lectura sobre el vault con una regla estricta de confidencialidad: cero tickets internos de Docplanner, cero nombres de compañeros, cero herramientas o métricas internas y solo nombres públicos aprobados (Watson y React). De esa pasada salieron un nuevo caso de estudio sobre seguridad de harness y context engineering, mejoras en el caso de Watson y una sección de experiencia mucho más fiel a mi trabajo actual.

Como ese vault se actualiza cada semana, empaqueté el flujo en una skill reutilizable del repositorio (`.agents/skills/sync-toluria-vault/SKILL.md`). Cada sincronización semanal lee las notas nuevas en modo solo lectura, aplica la lista de bloqueo NDA, frena a esperar mi aprobación antes de publicar cambios, actualiza inglés y español y ejecuta toda la batería de verificación.

### Hacer la web bilingüe (EN + ES) y dejar que los checks atrapen regresiones

También decidí publicar toda la web en inglés (`/`) y en español neutro profesional (`/es`), con slugs espejo, enlaces alternativos `hreflang`, feeds RSS por idioma y un selector `ES` / `EN` en la cabecera.

Ampliar los checks automáticos a las 22 rutas bilingües detectó dos fallos reales en la primera ejecución: `scripts/check-links.mjs` avisó de un enlace roto `/es/404` dentro de `404.html`, y `@axe-core/playwright` detectó una violación de WCAG 2.5.3 (`label-content-name-mismatch`) porque el botón mostraba `EN` mientras su `aria-label` decía `"Switch to English"` sin incluir `"EN"`. Cambiar la etiqueta a `"EN — Switch to English"` (y `"ES — Cambiar a español"`) resolvió el problema para lectores de pantalla y control por voz, dejando toda la suite de Playwright en verde en ambos idiomas y temas.

## Qué repetiría en el siguiente proyecto

Cuatro hábitos de esta construcción merecen repetirse en cualquier proyecto futuro con agentes de código:

1. Pasar revisión adversarial sobre la especificación antes de programar. Corregir un fallo de posicionamiento o confidencialidad en Markdown cuesta dos minutos; deshacerlo con diez páginas construidas cuesta horas.
2. Mantener memoria explícita en el repositorio (`AGENTS.md`, `DESIGN.md`, `CONTENT.md`, ADRs) para cambiar entre Claude Opus 5.5, Gemini Neon o modelos futuros sin perder las restricciones arquitectónicas.
3. Combinar tests de comportamiento en Playwright, `axe`, comprobación de enlaces y guardas de placeholders con revisión humana real. Las suites automáticas atrapan enlaces rotos y violaciones WCAG 2.5.3, mientras que abrir la web en el navegador detecta problemas de tono y arquitectura de información que ningún linter ve.
4. Convertir flujos repetitivos en skills versionadas con puertas de aprobación humana en lugar de repetir prompts improvisados cada semana.
