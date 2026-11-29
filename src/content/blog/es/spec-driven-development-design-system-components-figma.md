---
title: 'Spec-Driven Development en sistemas de diseño: de Figma a componentes consistentes con tokens'
description: 'Cómo pasar de prompts sueltos a Spec-Driven Development (SDD) para que cada componente nuevo respete el diseño en Figma, las foundations, los design tokens en tres capas y los requisitos de accesibilidad web.'
publishedAt: 2026-11-04
readingTime: '6 min de lectura'
tags: ['Spec-Driven Development', 'Sistemas de diseño', 'Figma', 'Accesibilidad web']
draft: false
lang: 'es'
---

Pasar una captura de Figma a un agente de código y pedirle «construye este componente» funciona bien para una demo rápida. Dentro de un sistema de diseño compartido por múltiples equipos de producto, ese enfoque se rompe en el primer pull request.

Sin restricciones explícitas, los agentes improvisan. Inventan nombres de props que chocan con el resto de la librería, escriben colores hexadecimales o píxeles fijos en lugar de tokens semánticos, omiten estados de teclado y producen CSS que funciona en un tema pero falla en contraste en el otro. Cada discrepancia añade trabajo durante la revisión del código.

Este es un ejemplo de cómo aplicar **Spec-Driven Development (SDD)** al crear un componente a partir de un diseño en Figma y unos requisitos previos.

## Qué significa Spec-Driven Development en un sistema de diseño

En SDD se escriben archivos de especificación cortos y estructurados antes de generar una sola línea de código. Esas especificaciones funcionan como contrato compartido entre Diseño de Producto, Ingeniería y el agente de IA.

En lugar de repetir instrucciones largas en el chat, este ejemplo usa cuatro especificaciones antes de implementar y un informe de verificación para recoger los resultados:

```text
specs/ComponentName/
├── design.data.md        # Variantes de Figma, estados, foundations y design tokens
├── api.spec.md           # Props, tipos TypeScript, defaults y composición
├── behavior.spec.md      # Flujos interactivos, casos límite y transiciones de estado
├── accessibility.spec.md # HTML semántico, contrato ARIA y mapa de teclado (WCAG 2.2 AA)
└── verify-report.md      # Resultados de tests automáticos, lint de tokens y revisión manual
```

Las cuatro especificaciones deben ser lo bastante breves como para que Diseño e Ingeniería puedan revisarlas antes de implementar. El informe se completa a medida que se ejecutan las comprobaciones.

## 1. Anclar primero el componente a las foundations y los design tokens

La forma más rápida de romper la coherencia de un sistema de diseño es dejar que se filtren valores crudos en las hojas de estilo. `design.data.md` corta ese problema antes de escribir CSS.

A partir del archivo de Figma y de las foundations del sistema, mapeamos de forma explícita cada decisión visual:

- Colores de superficie, texto, bordes y estados interactivos asignados a **tokens semánticos** (nunca hexadecimales sueltos).
- Espaciados, tipografía, radios y niveles visuales ligados a **foundations core** y a **tokens de componente** solo donde hacen falta ajustes acotados.
- Cada variante, tamaño y estado visual (reposo, hover, active, focus-visible, disabled, error) listado con sus tokens exactos en tema oscuro y tema claro.

Con esa tabla definida, un linter de estilos puede señalar valores directos donde el sistema exige tokens. Comparar los estados implementados con la especificación permite comprobar que cada token cumple la función prevista.

## 2. Cerrar la API para mantener coherencia en toda la librería

Todo sistema de diseño tiene convenciones propias: cómo se nombran los tamaños (`sm`, `md`, `lg`), cómo se colocan los iconos, cómo se exponen los modos controlado y no controlado y cómo se componen los subcomponentes.

`api.spec.md` fija desde el principio la interfaz de TypeScript, los valores por defecto, las exportaciones y lo que queda fuera de alcance. Revisar una especificación breve detecta incoherencias de nomenclatura antes de que se propaguen por archivos fuente, historias y tests.

## 3. Especificar el comportamiento real y el contrato de accesibilidad

Figma muestra bien los estados estáticos, pero los casos límite interactivos viven en el código. Separar comportamiento y accesibilidad evita que se pierdan detalles:

- **`behavior.spec.md`** recoge transiciones de estado, textos largos o vacíos, cierre de overlays o popups, integración en formularios y adaptación en pantallas desde 320px.
- **`accessibility.spec.md`** define los elementos HTML nativos, qué atributos ARIA gestiona el componente y cuáles debe pasar el consumidor, el mapa completo de teclado (`Tab`, `Enter`, `Space`, `Escape`, flechas), el retorno del foco y los objetivos de contraste WCAG 2.2 AA.

Dejar estas reglas por escrito antes de implementar da a quien revisa el código una referencia ante un fallo frecuente con los agentes: cuando los requisitos son vagos, los agentes adaptan los tests al código que acaban de generar. Contrasta las comprobaciones con la especificación acordada, sobre todo cuando el mismo agente cambia tanto el código como las pruebas.

## 4. Generar dentro de límites claros y verificar contra la especificación

Una vez acordadas las cuatro especificaciones, el agente puede generar una primera versión del componente, los estilos, las historias y las pruebas de comportamiento. Los archivos le dan una referencia del resultado esperado.

Antes de integrar los cambios, registra los resultados en `verify-report.md`:

1. TypeScript estricto y lint de tokens en CSS en verde, sin valores crudos fuera del sistema.
2. Tests de comportamiento y E2E en Playwright verificando cada interacción descrita en `behavior.spec.md`.
3. Checks automáticos `axe-core` WCAG 2.2 AA en modo oscuro y claro y en móvil, combinados con prueba manual de teclado y lector de pantalla para orden de foco y anuncios.
4. Inspección visual frente a Figma confirmando espaciados, estados y tipografía consistentes con el resto del sistema.

## Por qué escala entre equipos

Spec-Driven Development adelanta las decisiones de diseño y arquitectura al momento en que todavía es fácil cambiarlas. Las especificaciones acordadas dan al agente y a quienes revisan el código una referencia común para comprobar la implementación frente a las bases, los tokens y los requisitos de accesibilidad del sistema.
