---
title: 'Cómo construí este sitio bilingüe'
summary: 'Reconstruí mi portafolio en español e inglés y aproveché el proyecto para probar una forma de trabajar en la que los cambios hechos con ayuda de IA pasan por pruebas en el navegador y revisión humana.'
period: '2026'
role: 'Dirección del proyecto, redacción y revisión técnica'
teamContext: 'Proyecto personal con apoyo de IA'
category: 'agentic-workflows'
practiceStatus: 'established'
order: 5
publishedAt: 2026-11-29
published: true
lang: 'es'
---

## Qué quería construir

Reconstruí mi antiguo portafolio para reunir mis proyectos y artículos en español e inglés. Quería que quien entrara pudiera cambiar de idioma en la misma página, elegir un tema claro u oscuro y navegar con el teclado.

## Cómo trabajé

Definí el enfoque editorial, aporté el material personal y revisé el diseño y la implementación. Los asistentes de IA ayudaron a investigar, crear prototipos, construir el sitio y revisar cambios. Dejé los requisitos y las decisiones en el repositorio para poder consultarlos al retomar el trabajo en otra sesión.

Usé Astro para generar las páginas de antemano. Elegí probar el comportamiento en un navegador para comprobar acciones que una persona puede hacer al visitar el sitio, como cambiar de idioma o usar el enlace de teclado que salta al contenido principal.

## Qué comprobé

Las pruebas en el navegador cubren la navegación, las preferencias de tema y el diseño en pantallas estrechas. Las comprobaciones automáticas de accesibilidad se ejecutan sobre las páginas generadas. Una revisión independiente detectó que algunas etiquetas de los diagramas se leían con dificultad en el móvil. El diseño actual permite que el texto se ajuste al espacio disponible. Comprobé el enlace de salto, el área de contenido principal y el encabezado con VoiceOver en ambas portadas. Queda pendiente la revisión con NVDA en Windows.

[Ver el código fuente del sitio](https://github.com/danigonlinea/danigonlinea.github.io)
