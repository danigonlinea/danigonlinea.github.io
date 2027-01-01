---
title: 'agent-memory: ein lokaler Speicher für alle Coding-Agenten'
seoTitle: 'agent-memory: gemeinsamer Speicher für Agenten'
description: 'Wie ich agent-memory gebaut habe: ein Rust-CLI und MCP-Server über SQLite und FTS5, den alle Coding-Agenten teilen, mit verschlüsseltem Sync und ohne Netz.'
publishedAt: 2027-01-02
tags: ['Agentic Workflows', 'Agenten-Memory', 'Rust', 'Local-first']
draft: false
lang: 'de'
---

Jeder Coding-Agent, den ich nutze, hatte einen eigenen Speicher. Hermes hatte eine Memory-Datei, Claude Code hatte seine Anweisungen und Codex begann jede Sitzung bei null. Dieselbe Präferenz oder Projektregel musste ich in jedem Werkzeug wiederholen.

Ich wollte einen Speicher für alle. Er musste offline funktionieren, pro Abfrage nichts kosten und Vendor-Lock-in vermeiden. Jeder Agent, der ein Kommando ausführen oder das [Model Context Protocol](https://modelcontextprotocol.io/) (MCP) sprechen kann, sollte ihn lesen und schreiben können.

Das Ergebnis ist agent-memory: ein einzelnes Rust-Binary namens `mem` und ein MCP-stdio-Server. Er speichert Einträge in SQLite mit FTS5-Volltextsuche und synchronisiert sie in ein privates GitHub-Repository. Es gibt keinen Hosting-Dienst, kein Abonnement und keinen Netzaufruf beim Lesen oder Schreiben.

## Ein Binary, zwei Zugänge

Agenten erreichen den Speicher auf zwei Wegen. Eine Person oder ein Skript führt das Kommando `mem` aus. Ein Agent mit MCP-Unterstützung startet `mem mcp --agent <name>` als stdio-Server.

Das Flag `--agent` hält die echte Herkunft fest. Der Server schreibt den Agentennamen in das Feld `source`, daher kann ein Eintrag keine andere Herkunft behaupten. Beide Wege nutzen denselben Code und dieselbe Datenbankdatei.

Im lexikalischen Modus startet das Binary in etwa 2 ms. Es gibt keine Runtime zu booten und keinen Daemon am Leben zu halten.

<figure class="am-figure">
<svg viewBox="0 0 640 704" role="img" aria-labelledby="am-arch-title am-arch-desc">
<title id="am-arch-title">Architektur von agent-memory</title>
<desc id="am-arch-desc">Vier Coding-Agenten rufen ein einzelnes mem-Binary über die CLI oder einen MCP-stdio-Server auf. Das Binary liest und schreibt eine lokale SQLite-Datenbank mit FTS5. Über die Gerätegrenze hinweg synchronisiert eine verschlüsselte Logdatei pro Gerät mit einem privaten GitHub-Repository.</desc>
<rect x="20" y="12" width="600" height="132" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="50" fill="var(--fg)" font-size="30" font-weight="600">KI-Agenten</text>
<text x="40" y="90" fill="var(--fg-secondary)" font-size="30">Hermes · Antigravity</text>
<text x="40" y="126" fill="var(--fg-secondary)" font-size="30">Claude Code · Codex</text>
<line x1="320" y1="146" x2="320" y2="164" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,162 326,162 320,176" fill="var(--border-strong)" />
<rect x="20" y="176" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="214" fill="var(--fg)" font-size="30" font-weight="600">mem: ein Rust-Binary</text>
<text x="40" y="254" fill="var(--fg-secondary)" font-size="30">CLI und MCP-stdio-Server</text>
<line x1="320" y1="274" x2="320" y2="292" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,290 326,290 320,304" fill="var(--border-strong)" />
<rect x="20" y="304" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="342" fill="var(--fg)" font-size="30" font-weight="600">SQLite + FTS5, lokale Datei</text>
<text x="40" y="382" fill="var(--fg-secondary)" font-size="30" class="mono">~/.agent-memory/memory.db</text>
<line x1="320" y1="402" x2="320" y2="452" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,450 326,450 320,464" fill="var(--border-strong)" />
<line x1="20" y1="440" x2="620" y2="440" stroke="var(--border)" stroke-width="1" stroke-dasharray="6 6" />
<text x="20" y="428" fill="var(--fg-muted)" font-size="28">Gerätegrenze</text>
<rect x="20" y="464" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="502" fill="var(--fg)" font-size="30" font-weight="600" class="mono">log/&lt;device&gt;.jsonl</text>
<text x="40" y="542" fill="var(--fg-secondary)" font-size="30">ChaCha20-Poly1305 verschlüsselt</text>
<line x1="320" y1="562" x2="320" y2="580" stroke="var(--accent)" stroke-width="1.5" /><polygon points="314,578 326,578 320,592" fill="var(--accent)" />
<text x="336" y="582" fill="var(--accent)" font-size="28">git push / pull</text>
<rect x="20" y="592" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="630" fill="var(--fg)" font-size="30" font-weight="600">Privates GitHub-Repository</text>
<text x="40" y="670" fill="var(--fg-secondary)" font-size="30">nur deine Geräte lesen es</text>
</svg>
<figcaption>Abbildung 1. Ein lokaler Speicher für alle Agenten. Nur das verschlüsselte Log verlässt das Gerät.</figcaption>
</figure>

Ein Eintrag ist eine atomare Aussage. Er hat ein `kind` (`note`, `fact`, `preference`, `rule` oder `procedure`), einen `scope` (`global` oder `project:<repo>`), Tags und eine `importance` von 1 bis 5.

Der Inhalt wird normalisiert und gehasht. Derselbe Eintrag ein zweites Mal hinzugefügt erzeugt kein Duplikat. Er verstärkt den bestehenden Eintrag: Die importance nimmt das Maximum und die Tags werden vereinigt.

Der Index nutzt [SQLite FTS5](https://sqlite.org/fts5.html) mit dem Tokenizer `unicode61` und `remove_diacritics 2`. Spanische Abfragen finden Text auch ohne Akzente. Der WAL-Modus hält Lesen und Schreiben gleichzeitig möglich, und Trigger halten den Index mit der Tabelle synchron.

```bash
mem add "Deploy only from tagged commits" --kind rule --scope project:my-app --importance 5
mem search "release checklist" --scope project:my-app --limit 5
mem mcp --agent hermes
```

## Suche, die offline bleibt

Volltextsuche ist exakt. Sie verliert relevante Einträge, wenn die Wörter anders lauten, deshalb habe ich eine optionale semantische Schicht auf derselben Maschine ergänzt.

Das Modell ist `paraphrase-multilingual-MiniLM-L12-v2-q`, ein quantisiertes ONNX-Modell mit 384 Dimensionen. Es wird einmal heruntergeladen. Danach lösen Indexieren und Suchen keine Netzwerkanfrage aus.

Die Suche kombiniert zwei Ranglisten mit Reciprocal Rank Fusion: BM25 aus FTS5 und Kosinus-Ähnlichkeit aus den Vektoren. Der Kosinus-Schwellwert liegt bei 0,33. Ohne Modell oder Vektoren fällt die Suche auf reines FTS5 zurück.

Die Tabelle `embeddings` ist ein abgeleiteter lokaler Cache. Sie wird nie synchronisiert, weil ein anderes Gerät sie mit `mem embed` neu aufbauen kann.

## Sync ohne Merge-Konflikte

Jedes Gerät schreibt in seine eigene SQLite-Datei und wartet nie auf das Netz. Sync ist ein eigener Schritt.

<figure class="am-figure">
<svg viewBox="0 0 640 636" role="img" aria-labelledby="am-sync-title am-sync-desc">
<title id="am-sync-title">Sync-Ablauf von agent-memory</title>
<desc id="am-sync-desc">Ein lokales Schreiben wird zu einer Outbox-Operation mit uuid, Lamport-Uhr und Gerätename. Das Gerät hängt sie an seine eigene Logdatei an, committet und pusht. Ein abgelehnter Push löst einen Rebase aus. Andere Geräte pullen das Log und wenden die Operationen idempotent an.</desc>
<rect x="20" y="12" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="50" fill="var(--fg)" font-size="30" font-weight="600">1. Lokales Schreiben</text>
<text x="40" y="90" fill="var(--fg-secondary)" font-size="30">mem add oder MCP remember</text>
<line x1="320" y1="110" x2="320" y2="128" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,126 326,126 320,140" fill="var(--border-strong)" />
<rect x="20" y="140" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="178" fill="var(--fg)" font-size="30" font-weight="600">2. Outbox-Operation</text>
<text x="40" y="218" fill="var(--fg-secondary)" font-size="30" class="mono">{uuid, lamport, device}</text>
<line x1="320" y1="238" x2="320" y2="256" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,254 326,254 320,268" fill="var(--border-strong)" />
<rect x="20" y="268" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="306" fill="var(--fg)" font-size="30" font-weight="600">3. Nur eigene Logdatei</text>
<text x="40" y="346" fill="var(--fg-secondary)" font-size="30" class="mono">log/&lt;device&gt;.jsonl</text>
<line x1="320" y1="366" x2="320" y2="384" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,382 326,382 320,396" fill="var(--border-strong)" />
<rect x="20" y="396" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="434" fill="var(--fg)" font-size="30" font-weight="600">4. Commit und Push</text>
<text x="40" y="474" fill="var(--fg-secondary)" font-size="30">Rebase nur bei abgelehntem Push</text>
<line x1="320" y1="494" x2="320" y2="512" stroke="var(--border-strong)" stroke-width="1.5" /><polygon points="314,510 326,510 320,524" fill="var(--border-strong)" />
<rect x="20" y="524" width="600" height="96" rx="3" fill="var(--bg-panel)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="40" y="562" fill="var(--fg)" font-size="30" font-weight="600">5. Andere Geräte pullen</text>
<text x="40" y="602" fill="var(--fg-secondary)" font-size="30">Ops idempotent anwenden</text>
</svg>
<figcaption>Abbildung 2. Sync-Pfad. Jedes Gerät hängt an seine eigene Logdatei an und pusht; andere Geräte pullen und wenden die Operationen an.</figcaption>
</figure>

Jede lokale Änderung wird zu einer Operation in einer Outbox. Eine Operation trägt eine feste `uuid`, eine Lamport-Uhr und den Gerätenamen.

Jedes Gerät schreibt nur in seine eigene append-only Logdatei `log/<device>.jsonl` in einem privaten Git-Repository. Kein anderes Gerät schreibt diese Datei, daher können Git-Merges nicht kollidieren.

`mem sync` pullt die Logs der anderen Geräte und wendet ihre Operationen idempotent an. Es merkt sich den Fortschritt pro Gerät in `sync_state`, sodass ein unterbrochener Sync fortsetzen kann. Danach hängt es die eigenen Operationen an, committet und pusht.

Die Konvergenz folgt vier Regeln:

- Pro uuid gewinnt der letzte Schreiber, geordnet nach `(lamport, device)`.
- `rm` schreibt einen Tombstone, daher kann ein altes Upsert den Eintrag nicht zurückholen.
- Gleicher Inhalt, der auf zwei Geräten entsteht, fällt auf die kleinste uuid zusammen.
- `use_count` und `last_used_at` bleiben lokal und reisen nie mit.

Das Remote-Log ist im Ruhezustand mit ChaCha20-Poly1305 verschlüsselt. Jede Zeile hat die Form `enc:v1:<base64(nonce||ciphertext)>`. Der Schlüssel liegt in `~/.agent-memory/sync.key` mit Modus 0600 oder in der Datei aus `$MEM_SYNC_KEY_FILE`.

Das Log wächst nicht endlos. Wenn das eigene Segment eines Geräts 500 Zeilen überschreitet, kann ein Snapshot es ersetzen. Ist dieser Snapshot strikt kleiner, schreibt das Gerät `log/<device>.<gen>.jsonl` mit dem vollen Zustand und löscht seine alten Segmente.

`mem consolidate` liest nur den lokalen Vektor-Cache. Es listet ähnliche Einträge ab einer Kosinus-Ähnlichkeit von 0,92 und Einträge, die veraltet sind.

## Schneller machen

Ich habe jede Änderung gegen den echten Speicher und das echte Remote gemessen. Die Zahlen unten sind Mediane aus mindestens fünf Läufen.

<figure class="am-figure">
<svg viewBox="0 0 640 492" role="img" aria-labelledby="am-perf-title am-perf-desc">
<title id="am-perf-title">Gemessene Zeiten vorher und nachher</title>
<desc id="am-perf-desc">Balken für vorher und nachher bei vier Messungen. mem sync ohne Änderungen: 2,3 Sekunden vorher, 0,76 Sekunden nachher. Hybridsuche per CLI: 659 Millisekunden vorher, 18 Millisekunden nachher. MCP-Recall bei wiederholter Anfrage: 10,7 Millisekunden vorher, 0,2 Millisekunden nachher. Hybridsuche mit 5.000 Vektoren: 21 Millisekunden vorher, 1,4 Millisekunden nachher.</desc>
<rect x="20" y="12" width="30" height="22" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="60" y="34" fill="var(--fg-secondary)" font-size="28">Vorher</text>
<rect x="200" y="12" width="30" height="22" rx="3" fill="var(--accent)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="240" y="34" fill="var(--fg-secondary)" font-size="28">Nachher</text>
<text x="20" y="94" fill="var(--fg)" font-size="30" font-weight="600">mem sync ohne Änderungen</text>
<rect x="20" y="106" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="127" fill="var(--fg-secondary)" font-size="30">2,3 s</text>
<rect x="20" y="136" width="119" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="157" fill="var(--fg)" font-size="30" font-weight="600">0,76 s · 3,0×</text>
<text x="20" y="198" fill="var(--fg)" font-size="30" font-weight="600">Hybridsuche per CLI</text>
<rect x="20" y="210" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="231" fill="var(--fg-secondary)" font-size="30">659 ms</text>
<rect x="20" y="240" width="10" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="261" fill="var(--fg)" font-size="30" font-weight="600">18 ms · 37×</text>
<text x="20" y="302" fill="var(--fg)" font-size="30" font-weight="600">MCP-Recall, wiederholte Anfrage</text>
<rect x="20" y="314" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="335" fill="var(--fg-secondary)" font-size="30">10,7 ms</text>
<rect x="20" y="344" width="7" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="365" fill="var(--fg)" font-size="30" font-weight="600">0,2 ms</text>
<text x="20" y="406" fill="var(--fg)" font-size="30" font-weight="600">Hybridsuche, 5.000 Vektoren</text>
<rect x="20" y="418" width="360" height="24" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="392" y="439" fill="var(--fg-secondary)" font-size="30">21 ms</text>
<rect x="20" y="448" width="24" height="24" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<text x="392" y="469" fill="var(--fg)" font-size="30" font-weight="600">1,4 ms · 15×</text>
</svg>
<figcaption>Abbildung 3. Gemessene Mediane aus mindestens fünf Läufen. Jedes Balkenpaar ist auf den eigenen Vorher-Wert skaliert.</figcaption>
</figure>

Sync war der langsamste Pfad. Ein `mem sync` ohne Änderungen dauerte 2,3 s, und die Ursache waren zwei SSH-Handshakes pro Lauf mit je etwa 1,8 s.

Drei Änderungen brachten es auf 0,76 s, also 3,0× schneller. `mem` hält jetzt einen SSH-ControlMaster für seine eigenen Git-Aufrufe, mit dem Socket unter `~/.agent-memory/` und `ControlPersist 600`. Außerdem pinnt es Git-Protokoll v0.

Die dritte Änderung ist ein optimistischer Push. `mem sync` committet und pusht, bevor es pullt. Ein erfolgreicher Push beweist, dass das Remote keine neuen Commits hatte, daher wird der Pull übersprungen. Ein abgelehnter Push fällt auf `pull --rebase` zurück und versucht es einmal erneut.

Der erste Sync nach dem Boot zahlt weiterhin einen Handshake, etwa 2,2 s.

Die Hybridsuche per CLI sank von 659 ms auf etwa 18 ms, also 37× schneller. Ein neuer Prozess lud das Modell früher bei jeder Abfrage. Jetzt startet die erste Abfrage einen kleinen Query-Daemon mit `mem embed-daemon`.

Der Daemon hört auf einem Unix-Socket mit Modus 0600 und beendet sich nach 60 s Leerlauf. `MEM_NO_EMBED_DAEMON=1` schaltet ihn ab. Der erste Aufruf in einem frischen Prozess dauert weiterhin etwa 0,5 s.

Im MCP-Server wird das Modell beim Start auf einem Hintergrund-Thread vorgewärmt. Ein Cache mit 32 Einträgen hält Query-Vektoren. Ein Cache für dekodierte Vektoren vermeidet den Neuaufbau aus der Datenbank. Er wird durch `PRAGMA data_version` und einen lokalen Mutationszähler invalidiert.

Mit diesen Caches sinkt eine wiederholte Recall-Abfrage von 10,7 ms auf 0,2 ms. Eine einmalige Abfrage bleibt bei etwa 11 ms. Das ist der Preis einer ONNX-Inferenz: `embed_query` misst 11,7 ms gegenüber 0,12 ms für die lexikalische Suche.

Der Cache für dekodierte Vektoren veränderte auch die Suche über viele Einträge. Bei 5.000 Embeddings ging die Hybridsuche von 21 ms auf 1,4 ms, also 15× schneller.

## Der Kaltstart war der Tokenizer

Ich erwartete, dass die 0,5 s Kaltstart vom Lesen der 224 MiB großen ONNX-Datei kommen. Das Tauschen der Tokenizer-Dateien hat die echten Kosten isoliert.

<figure class="am-figure">
<svg viewBox="0 0 640 232" role="img" aria-labelledby="am-cold-title am-cold-desc">
<title id="am-cold-title">Aufschlüsselung des Modell-Kaltstarts</title>
<desc id="am-cold-desc">Ein gestapelter Balken von etwa 0,5 Sekunden: Der Aufbau des Unigram-Tokenizers mit 250k Teilen dauert etwa 400 Millisekunden, die ONNX-Runtime-Sitzung etwa 105 Millisekunden.</desc>
<text x="20" y="40" fill="var(--fg)" font-size="30" font-weight="600">Kaltstart des Modells: etwa 0,5 s</text>
<rect x="20" y="62" width="475" height="48" rx="3" fill="var(--accent)" stroke="none" stroke-width="1.5" />
<rect x="495" y="62" width="125" height="48" rx="3" fill="var(--bg-hover)" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="36" y="95" fill="var(--accent-ink)" font-size="30" font-weight="600">Tokenizer ~400 ms</text>
<line x1="557" y1="112" x2="557" y2="140" stroke="var(--border-strong)" stroke-width="1.5" />
<text x="620" y="168" fill="var(--fg-secondary)" font-size="30" text-anchor="end">ONNX Runtime ~105 ms</text>
<text x="20" y="212" fill="var(--fg-muted)" font-size="28" class="mono">Unigram-Tokenizer, 250k Teile</text>
</svg>
<figcaption>Abbildung 4. Kaltstart des Embedding-Modells, gemessen durch Tauschen der Tokenizer-Dateien.</figcaption>
</figure>

[`fastembed::load_tokenizer`](https://github.com/Anush008/fastembed-rs) baut einen Unigram-Tokenizer mit 250k Teilen und braucht etwa 400 ms. Die ONNX-Runtime-Sitzung kostet etwa 105 ms zusätzlich.

Ein frischer Prozess zahlt die Tokenizer-Kosten weiterhin, daher vermeidet nur ein warmer Prozess sie.

## Was nicht funktioniert hat

Mehrere Optimierungen haben sich nicht ausgezahlt:

- Thread-Tuning von ONNX Runtime brachte keinen messbaren Gewinn.
- Die Runtime ignorierte die Graph-Optimierung für dieses Modell.
- Fat LTO führt beim Laden von ONNX Runtime zu einem Segfault, daher bleibt der Build bei `lto=false`.
- Der warme Daemon belegt etwa 990 MB RSS, solange er läuft.
- Ein Recall mit einmaliger Abfrage kommt ohne anderes Modell nicht unter etwa 11 ms.
- Ein umkämpfter Sync zahlt einen abgelehnten Push vor dem Rebase.

## Speicher-Hygiene

Die erste Version importierte außerdem jeden Tag den heißen Cache von Hermes. Der Speicher füllte sich mit Projektnotizen, die schon in der Repository-Dokumentation standen.

Ich ersetzte den Import durch eine Regel. Der Speicher hält nur dauerhaftes Wissen, das eine Aufgabe überlebt. Einträge entstehen nur auf meine ausdrückliche Anfrage. Agenten schlagen Kandidaten vor und warten auf ein Ja.

## Was ich zuerst messen würde

Das ganze System ist ein Binary, eine SQLite-Datei und ein privates Git-Repository. Es läuft offline und braucht kein Konto. Ein neuer Agent ist ein Kommando oder ein MCP-Eintrag.

Wenn du etwas Ähnliches baust, miss zuerst den Pfad, der dir wichtig ist. In diesem Fall kosteten zwei SSH-Handshakes und der Tokenizer-Aufbau mehr als das Modell oder die Datenbank.

Das Harness um einen Agenten zählt so viel wie das Modell. Darüber habe ich in [warum Verifikation das Tippen als Engpass abgelöst hat](/de/blog/working-with-coding-agents-verification-first/) geschrieben.
