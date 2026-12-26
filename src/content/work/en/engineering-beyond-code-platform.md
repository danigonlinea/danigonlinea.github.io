---
title: 'Building this bilingual website'
summary: 'I rebuilt my portfolio in English and Spanish and used the project to try a development process where AI-assisted changes go through browser tests and human review.'
period: '2026'
role: 'Chose the direction, wrote the content and reviewed the build'
teamContext: 'Personal project built with AI assistance'
category: 'agentic-workflows'
practiceStatus: 'established'
order: 5
publishedAt: 2026-11-29
published: true
lang: 'en'
---

## What I wanted to build

I rebuilt my old portfolio as a home for projects and writing in English and Spanish. I wanted visitors to be able to switch languages on the same page, choose a light or dark theme, and navigate with a keyboard.

## How I worked

I set the editorial direction, supplied the personal material and reviewed the design and implementation. AI assistants helped with research, prototyping, building the site and reviewing changes. I kept the requirements and decisions in the repository so they were available as the work moved between sessions.

I used Astro to generate the pages ahead of time. I chose to test behavior in a browser so the checks could exercise things readers actually use, such as the language switch and the keyboard link that jumps to the main content.

## What I checked

Browser tests cover navigation, theme preferences and layout on narrow screens. Automated accessibility checks run on the generated pages. A separate review found that some diagram labels were hard to read on mobile, so the design now uses text that can wrap naturally. I checked the skip link, main landmark, and page heading with VoiceOver on both homepages. NVDA on Windows remains unverified.

[View the website’s source code](https://github.com/danigonlinea/danigonlinea.github.io)
