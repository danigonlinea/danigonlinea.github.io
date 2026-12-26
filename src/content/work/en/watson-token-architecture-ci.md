---
title: 'Watson: a shared design system for Docplanner'
seoTitle: 'Watson design system at Docplanner'
summary: 'I work with designers and engineers on a shared library of interface elements that product teams can reuse, including buttons and form fields.'
period: 'Ongoing'
role: 'Senior Software Engineer'
teamContext: 'Docplanner design system team'
category: 'design-systems'
practiceStatus: 'established'
order: 1
publishedAt: 2026-11-29
published: true
lang: 'en'
---

## What we needed

When several teams use the same interface library, a change to a button’s appearance can have consequences across products. We wanted to make visual updates easier while preserving how the components work for the teams that use them.

## My contribution

I work with senior designers on Watson and with senior product designers to decide which components the library should offer. I build components in React and write proposals so teams can review the options and their trade-offs before making changes.

I helped separate the way components look from the way they behave. We used design tokens, named values for things like color and spacing. The library distinguishes between basic values, their purpose, and adjustments for a particular component. That structure takes care to name and maintain. It lets the team change a visual setting without editing the code that handles actions such as choosing an option.

I also worked on automating routine updates so that documentation can reflect the automated checks without someone copying their status by hand.

## What we check

I reviewed what our automated accessibility checks covered, including how they handle different interaction states. We combine those checks with manual keyboard testing. The team targets WCAG 2.2 Level AA as a minimum.

## What we are proposing

We plan to package reusable instructions in a plugin and use the Model Context Protocol (MCP) to give AI assistants access to the design system’s foundations and guidelines. The main goal is to help designers and engineers build interactive prototypes with the same components product teams use. For example, they could try a form together and review what happens when someone makes a mistake or navigates with the keyboard.
