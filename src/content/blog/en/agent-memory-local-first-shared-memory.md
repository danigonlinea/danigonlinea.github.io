---
title: 'agent-memory: one local-first memory for every coding agent'
seoTitle: 'agent-memory: shared memory for coding agents'
description: 'How I built agent-memory: a Rust CLI and MCP server over SQLite and FTS5 that every coding agent shares, syncs encrypted to a private repo, and runs offline.'
publishedAt: 2027-01-02
tags: ['Agentic Workflows', 'Harness Engineering', 'Rust', 'Local-first']
draft: false
lang: 'en'
---

Each coding agent I use kept its own memory. Hermes had a memory file, Claude Code had its instructions, and Codex started every session from zero. The same preference or project rule had to be repeated in each tool.

I wanted one store for all of them. It had to work offline, cost nothing per query, and avoid vendor lock-in. Any agent that can run a command or speak the [Model Context Protocol](https://modelcontextprotocol.io/) (MCP) should read and write it.

The result is agent-memory: a single Rust binary called `mem` and an MCP stdio server. It stores entries in SQLite with FTS5 full-text search and syncs them to a private GitHub repository. There is no hosted service, no subscription, and no network call on a read or a write.

## One binary, two ways in

Agents reach the store in two ways. A person or a script runs the `mem` command. An agent with MCP support starts `mem mcp --agent <name>` as a stdio server.

The `--agent` flag records real provenance. The server writes the agent name into the `source` field, so an entry cannot claim a different origin. Both paths share the same code and the same database file.

In lexical mode the binary starts in about 2 ms. There is no runtime to boot and no daemon to keep alive.

<figure class="am-figure">
<svg viewBox="0 0 640 704" role="img" aria-labelledby="am-arch-title am-arch-desc">
<title id="am-arch-title">Architecture of agent-memory</title>
<desc id="am-arch-desc">Four coding agents call one mem binary through the CLI or an MCP stdio server. The binary reads and writes a local SQLite database with FTS5. Across the device boundary, an encrypted per-device log file syncs with a private GitHub repository.</desc>
<rect x="20" y="12" width="600" height="132" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="50" fill="var(--fg)" font-size="30" font-weight="600">AI agents</text>
<text x="40" y="90" fill="var(--fg-secondary)" font-size="30">Hermes · Antigravity</text>
<text x="40" y="126" fill="var(--fg-secondary)" font-size="30">Claude Code · Codex</text>
<line x1="320" y1="146" x2="320" y2="164" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,162 326,162 320,176" fill="var(--border-strong)" />
<rect x="20" y="176" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="214" fill="var(--fg)" font-size="30" font-weight="600">mem: one Rust binary</text>
<text x="40" y="254" fill="var(--fg-secondary)" font-size="30">CLI and MCP stdio server</text>
<line x1="320" y1="274" x2="320" y2="292" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,290 326,290 320,304" fill="var(--border-strong)" />
<rect x="20" y="304" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="342" fill="var(--fg)" font-size="30" font-weight="600">SQLite + FTS5, local file</text>
<text x="40" y="382" fill="var(--fg-secondary)" font-size="30" class="mono">~/.agent-memory/memory.db</text>
<line x1="320" y1="402" x2="320" y2="452" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,450 326,450 320,464" fill="var(--border-strong)" />
<line x1="20" y1="440" x2="620" y2="440" stroke="var(--border)" stroke-width="1" stroke-dasharray="6 6" />
<text x="20" y="428" fill="var(--fg-muted)" font-size="28">device boundary</text>
<rect x="20" y="464" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="502" fill="var(--fg)" font-size="30" font-weight="600" class="mono">log/&lt;device&gt;.jsonl</text>
<text x="40" y="542" fill="var(--fg-secondary)" font-size="30">encrypted with ChaCha20-Poly1305</text>
<line x1="320" y1="562" x2="320" y2="580" stroke="var(--accent)" stroke-width="1.5" /><polygon points="314,578 326,578 320,592" fill="var(--accent)" />
<text x="336" y="582" fill="var(--accent)" font-size="28">git push / pull</text>
<rect x="20" y="592" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="630" fill="var(--fg)" font-size="30" font-weight="600">Private GitHub repository</text>
<text x="40" y="670" fill="var(--fg-secondary)" font-size="30">only your devices can read it</text>
</svg>
<figcaption>Figure 1. One local store for every agent. Only the encrypted log crosses the device boundary.</figcaption>
</figure>

An entry is one atomic statement. It has a `kind` (`note`, `fact`, `preference`, `rule`, or `procedure`), a `scope` (`global` or `project:<repo>`), tags, and an `importance` from 1 to 5.

Content is normalised and hashed. Adding the same statement again does not create a duplicate. It reinforces the existing entry: importance takes the maximum and tags are merged.

The index uses [SQLite FTS5](https://sqlite.org/fts5.html) with the `unicode61` tokenizer and `remove_diacritics 2`. Spanish queries match text without accents. WAL mode keeps reads concurrent with writes, and triggers keep the index in step with the table.

```bash
mem add "Deploy only from tagged commits" --kind rule --scope project:my-app --importance 5
mem search "release checklist" --scope project:my-app --limit 5
mem mcp --agent hermes
```

## Search that stays offline

Full-text search is exact. It misses a relevant entry when the words differ, so I added an optional semantic layer on the same machine.

The model is `paraphrase-multilingual-MiniLM-L12-v2-q`, a quantized ONNX model with 384 dimensions. It is downloaded once. After that, indexing and searching make zero network requests.

Search fuses two rankings with Reciprocal Rank Fusion: BM25 from FTS5 and cosine similarity from the vectors. The cosine threshold is 0.33. Without the model or its vectors, search falls back to plain FTS5.

The `embeddings` table is a derived local cache. It is never synced, because another device can rebuild it with `mem embed`.

## Sync without merge conflicts

Each device writes to its own SQLite file and never waits on the network. Sync is a separate step.

<figure class="am-figure">
<svg viewBox="0 0 640 636" role="img" aria-labelledby="am-sync-title am-sync-desc">
<title id="am-sync-title">Sync flow of agent-memory</title>
<desc id="am-sync-desc">A local write becomes an outbox operation with a uuid, a Lamport clock and the device name. The device appends it to its own log file, commits and pushes. A push failure triggers a rebase. Other devices pull the log and apply the operations idempotently.</desc>
<rect x="20" y="12" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="50" fill="var(--fg)" font-size="30" font-weight="600">1. Local write</text>
<text x="40" y="90" fill="var(--fg-secondary)" font-size="30">mem add or MCP remember</text>
<line x1="320" y1="110" x2="320" y2="128" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,126 326,126 320,140" fill="var(--border-strong)" />
<rect x="20" y="140" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="178" fill="var(--fg)" font-size="30" font-weight="600">2. Outbox op</text>
<text x="40" y="218" fill="var(--fg-secondary)" font-size="30" class="mono">{uuid, lamport, device}</text>
<line x1="320" y1="238" x2="320" y2="256" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,254 326,254 320,268" fill="var(--border-strong)" />
<rect x="20" y="268" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="306" fill="var(--fg)" font-size="30" font-weight="600">3. Own log file only</text>
<text x="40" y="346" fill="var(--fg-secondary)" font-size="30" class="mono">log/&lt;device&gt;.jsonl</text>
<line x1="320" y1="366" x2="320" y2="384" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,382 326,382 320,396" fill="var(--border-strong)" />
<rect x="20" y="396" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="434" fill="var(--fg)" font-size="30" font-weight="600">4. Commit and push</text>
<text x="40" y="474" fill="var(--fg-secondary)" font-size="30">rebase only if push fails</text>
<line x1="320" y1="494" x2="320" y2="512" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,510 326,510 320,524" fill="var(--border-strong)" />
<rect x="20" y="524" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="562" fill="var(--fg)" font-size="30" font-weight="600">5. Other devices pull</text>
<text x="40" y="602" fill="var(--fg-secondary)" font-size="30">apply ops idempotently</text>
</svg>
<figcaption>Figure 2. Sync path. Each device appends to its own log, then pushes; other devices pull and apply the operations.</figcaption>
</figure>

Every local mutation becomes an operation in an outbox. An operation carries a stable `uuid`, a Lamport clock, and the device name.

Each device writes only its own append-only log file, `log/<device>.jsonl`, inside a private git repository. No two devices write the same file, so git merges cannot conflict.

`mem sync` pulls the logs of other devices and applies their operations idempotently. It tracks progress per device in `sync_state`, so an interrupted sync can resume. It then appends its own operations, commits, and pushes.

Convergence follows four rules:

- Last writer wins per uuid, ordered by `(lamport, device)`.
- `rm` writes a tombstone, so an old upsert cannot bring the entry back.
- Identical content created on two devices collapses to the smallest uuid.
- `use_count` and `last_used_at` stay local and never travel.

The remote log is encrypted at rest with ChaCha20-Poly1305. Each line has the form `enc:v1:<base64(nonce||ciphertext)>`. The key lives in `~/.agent-memory/sync.key` with mode 0600, or in the file named by `$MEM_SYNC_KEY_FILE`.

The log does not grow forever. When a device's own segment passes 500 lines, a snapshot can replace it. If that snapshot is strictly smaller, the device writes `log/<device>.<gen>.jsonl` with the full state and drops its old segments.

`mem consolidate` reads only the local vector cache. It lists near-duplicates at cosine similarity 0.92 or higher, plus entries that have gone stale.

## Making it fast

I measured each change against the real store and the real remote. The numbers below are medians of at least five runs.

<figure class="am-figure">
<svg viewBox="0 0 640 492" role="img" aria-labelledby="am-perf-title am-perf-desc">
<title id="am-perf-title">Measured before and after timings</title>
<desc id="am-perf-desc">Before and after bars for four measurements. mem sync with no changes: 2.3 seconds before, 0.76 seconds after. CLI hybrid search: 659 milliseconds before, 18 milliseconds after. MCP recall for a warm query: 10.7 milliseconds before, 0.2 milliseconds after. Hybrid search at 5,000 vectors: 21 milliseconds before, 1.4 milliseconds after.</desc>
<rect x="20" y="12" width="30" height="22" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="60" y="34" fill="var(--fg-secondary)" font-size="28">Before</text>
<rect x="200" y="12" width="30" height="22" rx="3" fill="var(--accent)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="240" y="34" fill="var(--fg-secondary)" font-size="28">After</text>
<text x="20" y="94" fill="var(--fg)" font-size="30" font-weight="600">mem sync, no changes</text>
<rect x="20" y="106" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="127" fill="var(--fg-secondary)" font-size="30">2.3 s</text>
<rect x="20" y="136" width="119" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="157" fill="var(--fg)" font-size="30" font-weight="600">0.76 s · 3.0×</text>
<text x="20" y="198" fill="var(--fg)" font-size="30" font-weight="600">CLI hybrid search</text>
<rect x="20" y="210" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="231" fill="var(--fg-secondary)" font-size="30">659 ms</text>
<rect x="20" y="240" width="10" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="261" fill="var(--fg)" font-size="30" font-weight="600">18 ms · 37×</text>
<text x="20" y="302" fill="var(--fg)" font-size="30" font-weight="600">MCP recall, warm query</text>
<rect x="20" y="314" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="335" fill="var(--fg-secondary)" font-size="30">10.7 ms</text>
<rect x="20" y="344" width="7" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="365" fill="var(--fg)" font-size="30" font-weight="600">0.2 ms</text>
<text x="20" y="406" fill="var(--fg)" font-size="30" font-weight="600">Hybrid search, 5,000 vectors</text>
<rect x="20" y="418" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="439" fill="var(--fg-secondary)" font-size="30">21 ms</text>
<rect x="20" y="448" width="24" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="469" fill="var(--fg)" font-size="30" font-weight="600">1.4 ms · 15×</text>
</svg>
<figcaption>Figure 3. Measured medians of at least five runs. Each pair of bars is scaled to its own before value.</figcaption>
</figure>

Sync was the slowest path. A no-op `mem sync` took 2.3 s, and the cause was two SSH handshakes per run at about 1.8 s each.

Three changes brought it to 0.76 s, or 3.0× faster. `mem` now keeps an SSH ControlMaster for its own git calls, with the socket under `~/.agent-memory/` and `ControlPersist 600`. It also pins git protocol v0.

The third change is an optimistic push. `mem sync` commits and pushes before it pulls. A successful push proves that the remote had no new commits, so the pull is skipped. A rejected push falls back to `pull --rebase` and retries once. The first sync after boot still pays one handshake, about 2.2 s.

CLI hybrid search fell from 659 ms to about 18 ms, or 37× faster. A new process used to load the model on every query. Now the first query starts a small query daemon with `mem embed-daemon`.

The daemon listens on a Unix socket with mode 0600 and exits after 60 s idle. `MEM_NO_EMBED_DAEMON=1` turns it off. The first call in a fresh process still takes about 0.5 s.

Inside the MCP server, the model is prewarmed on a background thread at startup. A 32-entry cache keeps query vectors. A decoded-vector cache avoids rebuilding vectors from the database. It is invalidated by `PRAGMA data_version` and a local mutation counter.

With those caches, a repeated recall query drops from 10.7 ms to 0.2 ms. A unique query stays near 11 ms. That is the cost of one ONNX inference: `embed_query` measures 11.7 ms against 0.12 ms for the lexical search.

The decoded-vector cache also changed bulk search. At 5,000 embeddings, hybrid search went from 21 ms to 1.4 ms, or 15× faster.

## The cold load was the tokenizer

I expected the 0.5 s cold load to come from reading the 224 MiB ONNX file. Swapping tokenizer files isolated the real cost.

<figure class="am-figure">
<svg viewBox="0 0 640 232" role="img" aria-labelledby="am-cold-title am-cold-desc">
<title id="am-cold-title">Breakdown of the cold model load</title>
<desc id="am-cold-desc">A stacked bar of about 0.5 seconds: building the 250k-piece Unigram tokenizer takes about 400 milliseconds and creating the ONNX Runtime session takes about 105 milliseconds.</desc>
<text x="20" y="40" fill="var(--fg)" font-size="30" font-weight="600">Cold model load: about 0.5 s</text>
<rect x="20" y="62" width="475" height="48" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<rect x="495" y="62" width="125" height="48" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="36" y="95" fill="var(--accent-ink)" font-size="30" font-weight="600">Tokenizer ~400 ms</text>
<line x1="557" y1="112" x2="557" y2="140" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="620" y="168" fill="var(--fg-secondary)" font-size="30" text-anchor="end">ONNX Runtime ~105 ms</text>
<text x="20" y="212" fill="var(--fg-muted)" font-size="28" class="mono">250k-piece Unigram tokenizer</text>
</svg>
<figcaption>Figure 4. Cold load of the embedding model, measured by swapping tokenizer files.</figcaption>
</figure>

[`fastembed::load_tokenizer`](https://github.com/Anush008/fastembed-rs) builds a 250k-piece Unigram tokenizer and takes about 400 ms. Creating the ONNX Runtime session adds about 105 ms.

A fresh process still pays the tokenizer cost, so only a warm process avoids it.

## What did not work

Several optimisations did not pay off:

- ONNX Runtime thread tuning gave no measurable win.
- Graph optimisation was ignored by the runtime for this model.
- Fat LTO segfaults while loading ONNX Runtime, so the build keeps `lto=false`.
- The warm daemon holds about 990 MB of RSS while it is alive.
- A unique-query recall cannot drop below about 11 ms without a different model.
- A contended sync pays one rejected push before the rebase.

## Memory hygiene

The first version also imported the Hermes hot cache every day. The store filled with project notes that already lived in the repository docs.

I replaced the import with a rule. The store keeps only durable knowledge that outlives one task. Entries are written only on my explicit request. Agents propose candidates and wait for a yes.

## What I would measure first

The whole system is one binary, one SQLite file, and one private git repository. It runs offline and needs no account. Adding an agent is one command or one MCP entry.

If you build something similar, measure the path you care about first. In this case, two SSH handshakes and a tokenizer build cost more than the model or the database.

The harness around an agent matters as much as the model. I wrote about that in [why verification replaced typing as the bottleneck](/blog/working-with-coding-agents-verification-first/).
