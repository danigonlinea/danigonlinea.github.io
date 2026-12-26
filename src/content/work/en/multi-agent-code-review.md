---
title: 'Experimenting with AI-assisted code review'
summary: 'I tested giving AI assistants specific questions about a change and checked their comments against the real code, tests and observable behavior.'
period: '2025–2026'
role: 'Designed and ran the experiment'
teamContext: 'Personal project'
category: 'agentic-workflows'
practiceStatus: 'experimental'
order: 3
publishedAt: 2026-11-29
published: true
lang: 'en'
---

## What I wanted to find out

A proposed code change needs to do what was requested and work as a user would expect. I wanted to see which parts of that review AI assistants could help with and where their comments still needed close scrutiny.

## What I tested

I compared a general review with a review split into focused passes, using different AI models. I asked each pass a concrete question. For example, did the change introduce unrelated edits, could someone still use the interface with a keyboard, or had a test been weakened so a broken feature appeared to work?

I tried the workflow on real proposed changes. I checked the comments against the code, looked for problems the reviewers missed, and checked whether the tests still covered the expected behavior.

## What I learned

When several assistants raise the same issue, I combine the comments before passing them on. I use their suggestions as leads to investigate. The person reviewing the change still checks how the software behaves and decides whether it is ready.
