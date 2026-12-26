---
title: 'A tool for coordinating AI coding assistants'
seoTitle: 'Coordinating AI coding assistants'
summary: 'I built a prototype to track tasks assigned to several AI coding assistants, compare their output and review the work before merging any change.'
period: '2025–2026'
role: 'Designed and built the prototype'
teamContext: 'Personal project'
category: 'automation'
practiceStatus: 'experimental'
order: 4
publishedAt: 2026-11-29
published: true
lang: 'en'
---

## What I needed

When I have several coding assistants working in separate terminal windows, I have to remember what I asked each one to do and which changes still need review. That gets in the way when one task depends on the result of another.

## How the prototype works

I define each task and what would count as done. The tool runs the assistants as separate processes on my computer through their command-line tools. Each task has its own instructions, status and activity log. Using the tools through the command line lets me work with different assistants through the same interface.

I can see what each assistant changed and review the output before combining changes. I kept that decision in my hands so I can investigate problems before other tasks build on the changes.

## What I tested

I tried the prototype on coding tasks that involved several steps. I checked that I could see when a task failed or was cancelled, inspect the saved output, and review the changes before combining them.
