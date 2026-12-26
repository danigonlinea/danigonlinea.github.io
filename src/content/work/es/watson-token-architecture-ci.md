---
title: 'Watson: un sistema de diseño compartido en Docplanner'
seoTitle: 'Watson: sistema de diseño en Docplanner'
summary: 'Trabajo con profesionales de Diseño e Ingeniería en una biblioteca de componentes reutilizables para equipos de producto: botones, campos y más.'
period: 'En curso'
role: 'Senior Software Engineer'
teamContext: 'Equipo del sistema de diseño de Docplanner'
category: 'design-systems'
practiceStatus: 'established'
order: 1
publishedAt: 2026-11-29
published: true
lang: 'es'
---

## Qué necesitábamos

Cuando varios equipos usan la misma biblioteca de interfaz, un cambio en el aspecto de un botón puede afectar a distintos productos. Queríamos facilitar los cambios visuales y mantener el comportamiento del que dependen los equipos que usan los componentes.

## Mi aportación

Colaboro con diseñadores sénior de Watson y de producto para decidir qué componentes debe ofrecer la biblioteca. Desarrollo componentes en React y redacto propuestas para que los equipos puedan valorar las opciones y sus implicaciones antes de hacer cambios.

Contribuí a separar el aspecto de los componentes de su comportamiento. Usamos tokens de diseño, que son valores con nombre para propiedades como el color o el espaciado. La biblioteca distingue entre los valores básicos, la función que cumplen y los ajustes para un componente concreto. Esta estructura requiere cuidado al elegir y mantener los nombres. Permite cambiar un ajuste visual sin editar el código que controla acciones como elegir una opción.

También trabajé en automatizar actualizaciones rutinarias para que la documentación refleje el estado de las comprobaciones sin tener que copiarlo a mano.

## Qué comprobamos

Revisé qué cubrían nuestras comprobaciones automáticas de accesibilidad, incluido cómo trataban distintos estados de interacción. Combinamos esas comprobaciones con pruebas manuales de teclado. El equipo tiene como objetivo mínimo el nivel AA de WCAG 2.2.

## Qué estamos proponiendo

Prevemos reunir instrucciones reutilizables en un complemento y usar el Model Context Protocol (MCP) para dar a los asistentes de IA acceso a las bases y las guías del sistema de diseño. El objetivo principal es ayudar a Diseño e Ingeniería a crear prototipos interactivos con los mismos componentes que usan los equipos de producto. Por ejemplo, podrían probar juntos un formulario y revisar qué ocurre cuando alguien se equivoca o navega con el teclado.
