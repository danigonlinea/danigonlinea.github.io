---
title: 'agent-memory: ein gemeinsamer Speicher für alle KI-Assistenten'
seoTitle: 'agent-memory: gemeinsamer Speicher für KI-Assistenten'
description: 'agent-memory gibt allen KI-Assistenten denselben Speicher auf meinem Rechner: offline, kostenlos, privat und verschlüsselt in ein privates Repository gesichert. Dazu die Messungen.'
publishedAt: 2027-01-02
tags: ['Agentic Workflows', 'Agenten-Memory', 'Rust', 'Local-first']
draft: false
lang: 'de'
---

Jeder KI-Assistent, den ich nutze, hat einen eigenen Speicher. Hermes hat einen Satz Regeln. Claude Code hat einen anderen. Codex beginnt jede Sitzung bei null. Dieselbe Präferenz musste ich in jedem Werkzeug neu tippen.

Ich wollte einen Speicher für alle. Deshalb habe ich agent-memory gebaut: ein kleines Programm auf meinem Rechner, das alle Assistenten lesen und schreiben.

<!-- figure:before-after -->

Der Speicher ist eine Datei auf meinem Rechner. Vier Assistenten lesen und schreiben sie. Die Sicherung ist ein privates GitHub-Repository, und dorthin reisen nur verschlüsselte Einträge. Geht ein Laptop verloren, nützt die Sicherung niemandem ohne den Schlüssel.

Es funktioniert offline. Es kostet nichts pro Abfrage. Deine Notizen bleiben deine. Ein neues Werkzeug kommt mit einer Zeile Konfiguration dazu.

## So funktioniert es

Der Rest des Artikels ist für Ingenieure.

agent-memory ist ein Rust-Binary namens `mem` plus ein MCP-stdio-Server. Eine Person führt das Kommando aus. Ein Agent startet `mem mcp --agent <name>`. Beide Wege teilen eine SQLite-Datei und denselben Code.

<!-- figure:architecture -->

Ein Eintrag ist eine Aussage mit einem `kind`, einem `scope` (`global` oder `project:<repo>`), Tags und einer `importance` von 1 bis 5. Der Inhalt wird normalisiert und gehasht. Derselbe Text noch einmal hinzugefügt erzeugt kein Duplikat, sondern stärkt den bestehenden Eintrag.

```bash
mem add "Deploy only from tagged commits" --kind rule --scope project:my-app --importance 5
mem search "release checklist" --scope project:my-app --limit 5
mem mcp --agent hermes
```

Gelesen wird aus SQLite mit FTS5-Volltextsuche. Der Index nutzt `unicode61` mit `remove_diacritics 2`, daher finden spanische Abfragen Text auch ohne Akzente. Der WAL-Modus hält Lesen und Schreiben gleichzeitig möglich. Trigger halten den Index mit der Tabelle synchron.

Die Volltextsuche verliert einen Eintrag, wenn die Wörter anders sind.

Ich habe eine optionale semantische Ebene ergänzt: ein quantisiertes ONNX-Modell mit 384 Dimensionen, einmal heruntergeladen. Die Suche kombiniert die lexikalische Rangliste und die Vektor-Rangliste mit Reciprocal Rank Fusion. Der Kosinus-Schwellwert liegt bei 0,33. Die Vektoren liegen in einer lokalen Cache-Tabelle, die nie synchronisiert wird; ohne Modell fällt die Suche auf FTS5 zurück.

<!-- figure:search -->

Der Sync ist ein eigener Schritt getrennt vom Schreiben. Jedes Gerät hängt an seine eigene Logdatei in einem privaten git-Repository an. Daher schreibt kein Gerät in die Datei eines anderen und git hat nie Konflikte.

<!-- figure:sync -->

Ein lokales Schreiben wird zu einer Operation mit `uuid`, Lamport-Uhr und Gerätename. `mem sync` pusht das eigene Log, pullt die Logs der anderen Geräte und wendet deren Operationen idempotent an.

Es merkt sich den Fortschritt pro Gerät, sodass ein unterbrochener Sync fortsetzt. Jede Logzeile ist mit ChaCha20-Poly1305 verschlüsselt. Der Schlüssel liegt in einer lokalen Datei mit Modus 0600. Überschreitet das Log eines Geräts 500 Zeilen, kann ein Snapshot es ersetzen.

## Was schneller geworden ist

Ich habe jede Änderung gegen den echten Speicher und das echte Remote gemessen. Jede Zahl ist der Median aus mindestens fünf Läufen.

<!-- figure:speedup -->

`mem sync` war der langsamste Pfad: 2,3 s bei einem Lauf ohne Änderungen. Zwei SSH-Handshakes pro Lauf kosteten je etwa 1,8 s. Drei Änderungen brachten ihn auf 0,76 s.

`mem` hält eine SSH-Verbindung für seine git-Aufrufe offen, pinnt git-Protokoll v0 und pusht, bevor es pullt. Ein erfolgreicher Push beweist, dass das Remote keine neuen Commits hatte, daher wird der Pull übersprungen. Ein abgelehnter Push fällt auf `pull --rebase` zurück und versucht es einmal erneut.

Die Hybridsuche per CLI fiel von 659 ms auf 18 ms. Ein frischer Prozess lud das Modell früher bei jeder Abfrage. Jetzt startet die erste Abfrage einen kleinen Query-Daemon, der nach 60 s Leerlauf endet.

Im MCP-Server wird das Modell auf einem Hintergrund-Thread vorgewärmt. Ein Query-Cache mit 32 Einträgen und ein Cache für dekodierte Vektoren drücken einen wiederholten Recall von 10,7 ms auf 0,2 ms. Der Cache für dekodierte Vektoren brachte auch die Hybridsuche über 5.000 Vektoren von 21 ms auf 1,4 ms.

<!-- figure:cold-start -->

Ich erwartete, dass die 0,5 s Kaltstart vom Lesen der 224 MiB großen ONNX-Datei kommen. Das Tauschen der Tokenizer-Dateien hat die echten Kosten isoliert. [`fastembed::load_tokenizer`](https://github.com/Anush008/fastembed-rs) baut einen Unigram-Tokenizer mit 250k Teilen und braucht etwa 400 ms. Die ONNX-Runtime-Sitzung kostet etwa 105 ms zusätzlich. Ein frischer Prozess zahlt den Tokenizer-Aufbau immer.

Drei Grenzen bleiben. Eine einmalige Abfrage kommt ohne anderes Modell nicht unter etwa 11 ms, weil das eine ONNX-Inferenz ist. Der warme Daemon belegt etwa 990 MB RSS. Ein umkämpfter Sync zahlt einen abgelehnten Push vor dem Rebase.

## Was nicht funktioniert hat

- Das Tuning der ONNX-Runtime-Threads brachte keinen messbaren Gewinn.
- Die Graph-Optimierung ignorierte die Runtime für dieses Modell.
- Volles LTO führt beim Laden der ONNX Runtime zu einem Segfault, daher bleibt der Build bei `lto=false`.

## Speicher-Hygiene

Meine erste Version importierte täglich den Hermes-Hot-Cache. Der Speicher füllte sich mit Projektnotizen, die schon in der Repository-Doku standen.

Ich habe den Import durch eine Regel ersetzt: nur dauerhaftes Wissen, das eine Aufgabe überdauert, geschrieben auf meine ausdrückliche Anfrage. Agenten schlagen Kandidaten vor und warten auf ein Ja. `mem consolidate` listet fast-Duplikate mit Kosinus 0,92 oder mehr.

## Was ich zuerst messen würde

Das System ist ein Binary, eine SQLite-Datei und ein privates Repository. Es läuft offline und braucht kein Konto. Wenn du etwas Ähnliches baust, miss zuerst den Pfad, der dir wichtig ist. Hier kosteten zwei SSH-Handshakes und der Tokenizer-Aufbau mehr als das Modell oder die Datenbank.

Das Harness um einen Agenten zählt so viel wie das Modell. Darüber habe ich in [warum Verifikation das Tippen als Engpass abgelöst hat](/de/blog/working-with-coding-agents-verification-first/) geschrieben.
