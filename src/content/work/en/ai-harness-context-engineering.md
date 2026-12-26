---
title: 'Setting up my AI coding tools'
summary: 'I reviewed what my AI coding assistants could do and built a way to keep project decisions, context and notes reliably available between sessions.'
period: '2026'
role: 'Designed and maintain the setup'
teamContext: 'Personal project'
category: 'harness-context'
practiceStatus: 'established'
order: 2
publishedAt: 2026-11-29
published: true
lang: 'en'
---

## What I needed

When I pick up a project in a new session, its decisions can be scattered across previous chats. I also wanted to know which actions my coding assistants could take on their own and which should require my approval.

## What I built

I reviewed the tools and their permissions. For some actions, the setup now asks me to approve them. I removed an optional add-on that made command output harder to trust. I also made explicit that material an assistant reads, such as a comment on a proposed code change, is information it can use as context. The rules for what it can do come from its configuration.

I keep decisions, proposals and notes in plain text so I can carry them between tools. I gave the notes a common format and set up automatic checks for missing fields and broken links.

## What I check

I check how the tools handle actions that are allowed, blocked or require approval. The note checks flag format and link problems. I still review the content of the notes when I reuse them.
