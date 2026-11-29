---
title: 'Engineering Beyond Code: Construcción de danigonlinea.github.io con Flujos Agénticos Orientados a Verificación'
summary: 'Reconstrucción desde cero de mi plataforma personal en Astro con especificaciones persistentes en el repositorio, puntos de control humanos, crítica y auditoría multiagente independiente, rutas bilingües EN/ES y verificación automática WCAG 2.2 AA y Lighthouse.'
period: '2026'
scope: 'Arquitectura estática en Astro, i18n bilingüe EN/ES, sistema de diseño en dos temas, puertas WCAG 2.2 AA, tests Playwright y axe, CI en GitHub Actions'
role: 'Propietario de producto, autor de voz, aprobador de diseño y revisor técnico'
teamContext: 'Construcción dirigida por humano y asistida por múltiples agentes aislados (investigación, implementación, crítica de diseño y auditoría técnica separadas)'
category: 'agentic-workflows'
practiceStatus: 'established'
outcomeLabel: 'measured'
outcomeSummary: 'Plataforma estática bilingüe en Astro lista para producción, verificada con crítica dual independiente, puertas WCAG 2.2 AA y mediciones fechadas de Lighthouse documentadas en este caso de estudio.'
order: 5
published: true
lang: 'es'
---

## Contexto y problema

Mi repositorio anterior (`danigonlinea.github.io`) era una plantilla obsoleta de Jekyll de 2019. En lugar de parchear un currículum heredado, reconstruí el sitio desde cero como una plataforma profesional bilingüe (inglés y español) a largo plazo y utilicé la propia construcción como prueba real de ingeniería agéntica orientada a verificación.

**Repositorio:** [github.com/danigonlinea/danigonlinea.github.io](https://github.com/danigonlinea/danigonlinea.github.io)

## Restricciones

- **Cero cáscaras vacías ni evidencia fabricada:** publicar solo rutas con contenido real, etiquetar explícitamente todos los resultados y hacer fallar el build de producción si llega cualquier marcador de marcador pendiente de autor a `dist/` o `src/content/`.
- **Confidencialidad estricta:** cero código fuente interno de Docplanner, métricas privadas o detalles no aprobados; revisión explícita de cualquier mención laboral.
- **WCAG 2.2 AA no negociable:** contraste en tema oscuro y claro (texto ≥ 4,5:1, bordes UI no textuales ≥ 3:1), navegación completa por teclado, enlace de salto, gestión de foco, diagramas accesibles y reflujo de 320px a 1920px + zoom de texto al 200 % en ambos idiomas.
- **Cero peticiones externas de fuentes o analítica:** fuentes variables WOFF2 autoalojadas únicamente, eliminando banners de consentimiento.

## Mi rol frente a la ejecución de agentes

El flujo se diseñó para que el criterio humano mantuviera la propiedad del posicionamiento, la voz, los compromisos técnicos y las puertas de publicación, mientras los agentes ejecutaban investigación acotada, prototipado, implementación y revisión aislada:

- **Checkpoint 1 (puerta humana):** revisión de 13 fuentes primarias verificadas (`RESEARCH.md`), entrevista de voz aportando experiencias reales (prototipos de diseño en Claude Code, agentes reescribiendo tests unitarios y el desacoplamiento de tokens de Watson en 2022), aprobación de límites de confidencialidad y selección de la **Dirección B — Systems Thinking** entre tres prototipos renderizados en tema oscuro y claro.
- **Checkpoint 2 (puerta humana):** revisión de la web en Astro funcionando, capturas en escritorio y móvil en ambos temas y resultados iniciales de Playwright + axe antes de autorizar la fase de refinamiento.
- **Fase 3 (revisión dual independiente):** separación entre Crítica de Diseño sin sesgo previo (Evaluación A), Auditoría Técnica de código (Evaluación B) y detección determinista de patrones (`impeccable detect`), corrigiendo cada defecto verificado antes de la medición final.

## Enfoque y alternativas evaluadas

- **Astro estático + TypeScript estricto + custom properties semánticas en CSS** frente a una SPA pesada en React: mantiene el JavaScript en cliente cerca de cero mientras conserva Content Collections validadas con Zod (`src/content.config.ts`), enrutado estático EN/ES con enlaces alternativos `hreflang` e historial nativo del navegador.
- **Memoria persistente en el repositorio (`PRODUCT.md`, `DESIGN.md`, `RESEARCH.md`, `CONTENT.md`, `AGENTS.md`, `docs/adr/`):** registra decisiones de arquitectura, diseño y confidencialidad bajo control de versiones para que sesiones futuras o distintos agentes hereden las restricciones sin pérdida de contexto.
- **HTML semántico + conectores SVG inline en diagramas** frente a bloques SVG con texto de ancho fijo: los SVG iniciales reducían el texto por debajo de 7px en pantallas de 320px y recortaban horizontalmente; sustituirlos por nodos HTML fluidos y conectores SVG mantiene las etiquetas ≥ 12px a 320px y al 200 % de zoom.

## Decisiones clave y compromisos

- **Verificación de comportamiento/E2E frente a tests unitarios (ADR 0002):** Playwright verifica el HTML renderizado real, la persistencia del tema, el cambio de idioma, la restauración de scroll en `back_forward`, el traslado de foco del skip-link, el reflujo al 200 % de zoom y las comprobaciones `@axe-core/playwright` WCAG 2.2 AA sobre `dist/`. Compromiso: tarda unos segundos en CI frente a tests unitarios de milisegundos, a cambio de validar comportamiento real que los agentes no pueden falsear con mocks.
- **Sistema de bordes de dos niveles (ADR 0003):** los separadores estructurales (`--border`) permanecen discretos para dar ritmo visual, mientras que los controles interactivos y marcos significativos usan `--border-strong` (≥ 3,3:1 en oscuro / ≥ 3,9:1 en claro) para cumplir WCAG 1.4.11 de contraste no textual.
- **Manejo intencional de movimiento reducido:** en lugar de un override global `* { transition-duration: 0.01ms !important }`, `prefers-reduced-motion: reduce` desactiva el scroll suave, las view transitions y la duración de transiciones mediante `--dur-fast: 0ms`, conservando cambios de estado nítidos.

## Verificación y resultados medidos

### 1. Resultados fechados de Lighthouse `[Medido]`

- **Fecha:** 2026-11-29
- **Herramientas y condiciones:** Lighthouse `13.6.0`, Headless Chrome `158.0.0.0` (macOS arm64), emulación móvil y throttling por defecto, servido desde `dist/` estático mediante `scripts/serve-dist.mjs` (`127.0.0.1`).
- **`/`:** Rendimiento **100** · Accesibilidad **100** · Buenas prácticas **100** · SEO **100** (`FCP 1,1 s`, `LCP 1,1 s`, `TBT 0 ms`, `CLS 0`)
- **`/work`:** Rendimiento **100** · Accesibilidad **100** · Buenas prácticas **100** · SEO **100** (`FCP 0,9 s`, `LCP 0,9 s`, `TBT 0 ms`, `CLS 0`)
- **`/blog`:** Rendimiento **100** · Accesibilidad **100** · Buenas prácticas **100** · SEO **100** (`FCP 0,9 s`, `LCP 0,9 s`, `TBT 0 ms`, `CLS 0`)
- **`/about`:** Rendimiento **100** · Accesibilidad **100** · Buenas prácticas **100** · SEO **100** (`FCP 0,9 s`, `LCP 0,9 s`, `TBT 0 ms`, `CLS 0`)

### 2. Puertas automáticas de calidad y accesibilidad `[Medido]`

- **Playwright + `@axe-core/playwright`:** 0 violaciones WCAG 2.2 AA (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) en todas las rutas en inglés y español en tema oscuro y claro (escritorio y móvil `375×812`).
- **Reflujo y zoom:** 0px de desbordamiento horizontal verificado en `320`, `375`, `390`, `768`, `1024`, `1440` y `1920px`, en todas las rutas a `320px` y al `200 %` de escalado de texto (`1280px`).
- **Guardas deterministas de diseño y build:** `astro check` (0 errores/avisos), ESLint (0 errores), Prettier, comprobador de enlaces internos, guarda de marcadores pendientes (0 marcadores sin resolver en `dist/`) e `impeccable detect` (0 defectos tras corregir `.skip-link:hover`).

### 3. Limitaciones documentadas de accesibilidad (alcance honesto)

- Los checks automáticos de `axe`, las pruebas programáticas de teclado y la inspección visual de capturas **no** equivalen a una validación completa con lectores de pantalla humanos. La verificación manual en directo con VoiceOver (macOS/iOS) y NVDA (Windows) sigue siendo un paso manual necesario antes de declarar conformidad total con lector de pantalla.

## Lecciones y qué cambiaría

- **La crítica independiente detecta regresiones reales que los tests en verde pasan por alto:** incluso con 21/21 tests de Playwright + axe en verde en la Fase 2, las revisiones aisladas detectaron contraste de bordes por debajo de 3:1 (WCAG 1.4.11), texto SVG móvil por debajo de 7px, un fallo de contraste 1,2:1 en `.skip-link:hover`, un desajuste entre `aria-pressed` y la etiqueta de acción del botón de tema y un `og:image` en SVG que las plataformas sociales ignoran.
- **La documentación persistente compensa entre sesiones:** mantener sincronizados `PRODUCT.md`, `DESIGN.md`, `CONTENT.md` y los ADRs permitió retomar el trabajo en distintos días y con subagentes aislados sin reconstruir decisiones.
