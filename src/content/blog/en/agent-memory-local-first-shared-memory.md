---
title: 'agent-memory: one shared memory for every AI assistant'
seoTitle: 'agent-memory: shared memory for AI assistants'
description: 'agent-memory gives every AI assistant the same memory on my computer: offline, free, private, and backed up encrypted to a private repository. Plus what I measured.'
publishedAt: 2027-01-02
tags: ['Agentic Workflows', 'Harness Engineering', 'Rust', 'Local-first']
draft: false
lang: 'en'
---

Each AI assistant I use keeps its own memory. Hermes has one set of rules. Claude Code has another. Codex starts every session from zero. The same preference had to be typed again in each tool.

I wanted one memory for all of them. So I built agent-memory: one small program on my computer that every assistant reads and writes.

<!-- figure:before-after -->

The store is one file on my computer. Four assistants read and write it. The backup is a private GitHub repository, and only encrypted entries travel there. If a laptop is lost, the backup is useless to anyone without the key.

It works offline. It costs nothing per query. Your notes stay yours. A new tool joins by adding one configuration line.

## How it works

The rest of this article is for engineers.

agent-memory is one Rust binary called `mem`, plus an MCP stdio server. A person runs the command. An agent starts `mem mcp --agent <name>`. Both paths share one SQLite file and one code path.

<!-- figure:architecture -->

An entry is one statement with a `kind`, a `scope` (`global` or `project:<repo>`), tags and an `importance` from 1 to 5. The content is normalised and hashed. Adding the same statement again does not duplicate it. It reinforces the existing entry.

```bash
mem add "Deploy only from tagged commits" --kind rule --scope project:my-app --importance 5
mem search "release checklist" --scope project:my-app --limit 5
mem mcp --agent hermes
```

Reads come from SQLite with FTS5 full-text search. The index uses `unicode61` with `remove_diacritics 2`, so Spanish queries match text without accents. WAL mode keeps reads concurrent with writes. Triggers keep the index in step with the table.

Full-text search misses an entry when the words differ. I added an optional semantic layer: a quantized ONNX model, 384 dimensions, downloaded once.

Search fuses the lexical ranking and the vector ranking with Reciprocal Rank Fusion. The cosine threshold is 0.33. Vectors live in a local cache table that is never synced, and without the model search falls back to FTS5.

<!-- figure:search -->

Sync is separate from writing. Each device appends to its own log file inside a private git repository, so no two devices write the same file and git never conflicts.

<!-- figure:sync -->

A local write becomes an operation with a `uuid`, a Lamport clock and the device name. `mem sync` pushes its own log, pulls the logs of other devices and applies their operations idempotently.

It tracks progress per device, so an interrupted sync resumes. Each log line is encrypted with ChaCha20-Poly1305. The key lives in a local file with mode 0600. When a device log passes 500 lines, a snapshot can replace it.

## What got faster

I measured each change against the real store and the real remote. Each number is a median of at least five runs.

<!-- figure:speedup -->

`mem sync` was the slowest path: 2.3 s for a run with no changes. Two SSH handshakes per run cost about 1.8 s each. Three changes brought it to 0.76 s.

`mem` keeps one SSH connection alive for its own git calls, pins git protocol v0, and pushes before it pulls. A successful push proves the remote had no new commits, so the pull is skipped. A rejected push falls back to `pull --rebase` and retries once.

CLI hybrid search fell from 659 ms to 18 ms. A fresh process used to load the model on every query. Now the first query starts a small query daemon that exits after 60 s idle.

Inside the MCP server the model is prewarmed on a background thread. A query cache of 32 entries and a decoded-vector cache cut a repeated recall from 10.7 ms to 0.2 ms. The decoded-vector cache also took hybrid search over 5,000 vectors from 21 ms to 1.4 ms.

<!-- figure:cold-start -->

I expected the 0.5 s cold start to come from reading the 224 MiB ONNX file. Swapping tokenizer files isolated the real cost. [`fastembed::load_tokenizer`](https://github.com/Anush008/fastembed-rs) builds a 250k-piece Unigram tokenizer and takes about 400 ms. Creating the ONNX Runtime session adds about 105 ms. A fresh process always pays the tokenizer build.

Three limits remain. A unique query cannot go below about 11 ms without a different model, because that is one ONNX inference. The warm daemon holds about 990 MB of RSS. A contended sync pays one rejected push before the rebase.

## What did not work

- Tuning ONNX Runtime threads gave no measurable win.
- Graph optimisation was ignored by the runtime for this model.
- Fat LTO segfaults while loading ONNX Runtime, so the build keeps `lto=false`.

## Memory hygiene

My first version imported the Hermes hot cache every day. The store filled with project notes that already lived in the repository docs.

I replaced the import with a rule: only durable knowledge that outlives one task, written on my explicit request. Agents propose candidates and wait for a yes. `mem consolidate` lists near-duplicates at cosine 0.92 or higher.

## What I would measure first

The system is one binary, one SQLite file and one private repository. It runs offline and needs no account. If you build something similar, measure the path you care about first. Here, two SSH handshakes and a tokenizer build cost more than the model or the database.

The harness around an agent matters as much as the model. I wrote about that in [why verification replaced typing as the bottleneck](/blog/working-with-coding-agents-verification-first/).
