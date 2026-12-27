---
title: 'Spec-Driven Development für Design Systems: von Figma zu konsistenten, tokenbasierten Komponenten'
seoTitle: 'Spec-Driven Development für Design Systems'
description: 'Wie man von losen Prompts zu Spec-Driven Development (SDD) wechselt, damit neue Design-System-Komponenten Figma, Tokens und Barrierefreiheit einhalten.'
publishedAt: 2026-11-29
tags: ['Spec-Driven Development', 'Design Systems', 'Figma', 'Barrierefreiheit']
draft: false
lang: 'de'
---

Einem Coding-Agenten einen Figma-Screenshot zu geben und ihn zu bitten, „diese Komponente zu bauen“, funktioniert für eine Wegwerf-Demo gut. In einem gemeinsamen Design System, das mehrere Produktteams nutzen, scheitert dieser Ansatz schon beim ersten Pull Request.

Ohne explizite Vorgaben raten Agenten. Sie erfinden Prop-Namen, die mit bestehenden Komponenten kollidieren, schreiben Hex-Farbwerte oder Pixelabstände fest in den Code statt semantische Tokens zu nutzen, lassen Tastaturinteraktionen weg und erzeugen CSS, das in einem Theme funktioniert, im anderen aber die Kontrastvorgaben verfehlt. Jede dieser Abweichungen verursacht zusätzliche Arbeit im Code Review.

Hier ist ein Weg, **Spec-Driven Development (SDD)** auf eine neue Komponente anzuwenden, wenn ein Figma-Entwurf und konkrete Anforderungen vorliegen.

## Was Spec-Driven Development in einem Design System bedeutet

Im SDD schreibst du kompakte, strukturierte Spezifikationsdateien, bevor irgendjemand Implementierungscode generiert. Diese Specs dienen als Vertrag zwischen Produktdesign, Engineering und dem KI-Coding-Agenten.

Statt lange Anweisungen im Chat zu wiederholen, nutzt dieses Beispiel vier Specs vor der Implementierung und einen Verifikationsbericht, um die Ergebnisse festzuhalten:

```text
specs/ComponentName/
├── design.data.md        # Figma-Varianten, Zustände, Foundations & Design Tokens
├── api.spec.md           # Props, TypeScript-Typen, Defaults & Kompositionsregeln
├── behavior.spec.md      # Interaktive Abläufe, Randfälle & Zustandsübergänge
├── accessibility.spec.md # Semantisches HTML, ARIA-Vertrag & Tastaturbelegung (WCAG 2.2 AA)
└── verify-report.md      # Ergebnisse aus automatisierten Tests, Token-Lint & manuellem Review
```

Halte die vier Specs so kompakt, dass Design und Engineering sie vor der Implementierung gemeinsam prüfen können. Den Verifikationsbericht füllst du aus, während die Prüfungen laufen.

## 1. Die Komponente zuerst an Foundations und Design Tokens verankern

Am schnellsten verliert ein Design System seine Konsistenz, wenn Rohwerte in die Stylesheets von Komponenten einsickern. `design.data.md` verhindert das, bevor die erste Zeile CSS entsteht.

Ausgehend von der Figma-Datei und den Foundations des Design Systems mappen wir jede visuelle Entscheidung explizit:

- Flächen-, Text-, Rahmen- und Interaktionsfarben werden auf **semantische Tokens** gemappt (niemals rohe Hex-Werte).
- Abstände, Typografie, Radien und Elevation werden an **Core Foundations** gebunden – und an **Komponenten-Tokens**, sofern eng begrenzte Überschreibungen begründet sind.
- Jede Variante, Größe und jeder visuelle Zustand (Default, Hover, Active, Focus-Visible, Disabled, Error) wird mit den exakten Token-Bindungen im Dark- und Light-Theme aufgelistet.

Sobald diese Tabelle steht, kann ein CSS-Linter Rohwerte melden, wo die Token-Richtlinie sie verbietet. Gleiche die umgesetzten Zustände mit der Spec ab, um zu prüfen, ob jedes Token den vorgesehenen Zweck erfüllt.

## 2. Die Komponenten-API für Systemkonsistenz festlegen

Jedes Design System hat eigene Konventionen: wie Größen benannt werden (`sm`, `md`, `lg`), wie Icons eingebunden werden, ob kontrollierte und unkontrollierte Modi demselben Prop-Paar folgen und wie Unterkomponenten zusammengesetzt werden.

`api.spec.md` definiert vorab die TypeScript-Schnittstelle, Standardwerte, exportierten Unterkomponenten und expliziten Nicht-Ziele. Eine kurze API-Spec im Review deckt Benennungskonflikte und undichte Abstraktionen auf, bevor sie sich über Quelldateien, Stories und Tests ausbreiten.

## 3. Verhalten und Barrierefreiheit verbindlich spezifizieren

Figma bildet statische Zustände gut ab, interaktive Randfälle stecken jedoch im Code. Wenn Verhalten und Barrierefreiheit in eigenen Specs stehen, bleiben beide klar:

- **`behavior.spec.md`** beschreibt Zustandsübergänge, Randfälle mit leeren oder sehr langen Texten, das Schließen von Portalen und Overlays, die Formularintegration sowie responsives Umbrechen bis hinunter auf 320px.
- **`accessibility.spec.md`** legt die exakten nativen HTML-Elemente fest, welche ARIA-Attribute die Komponente intern verwaltet und welche die aufrufende Stelle übergeben muss, die vollständige Tastaturbelegung (`Tab`, `Enter`, `Space`, `Escape`, Pfeiltasten), die Fokusrückgabe sowie die Kontrastziele nach WCAG 2.2 AA.

Wer diese Regeln vor der Implementierung festhält, schafft im Review eine verlässliche Referenz für ein häufiges Fehlerbild bei Coding-Agenten: Sind Anforderungen vage, passen Agenten Tests oft einfach an den Code an, den sie gerade geschrieben haben. Prüfe die Assertions gegen die vereinbarte Spec – besonders dann, wenn derselbe Agent sowohl den Code als auch die Tests ändert.

## 4. In klaren Grenzen generieren und gegen die Spec prüfen

Sobald sich das Team auf die vier Specs geeinigt hat, kann ein Coding-Agent Komponente, Styles, Stories und Verhaltenstests als Grundgerüst erzeugen. Die Dateien geben dem Agenten eine klare Referenz für das erwartete Ergebnis.

Halte die Ergebnisse vor dem Merge in `verify-report.md` fest:

1. Striktes TypeScript-Typechecking und Token-only-Style-Linting laufen ohne fest codierte Rohwerte durch.
2. Verhaltens- und E2E-Tests in Playwright prüfen jede in `behavior.spec.md` aufgeführte Interaktion.
3. Automatisierte `axe-core`-Prüfungen nach WCAG 2.2 AA bestehen im Dark- und Light-Theme sowie auf mobilen Viewports – ergänzt durch manuelle Tests mit Tastatur und Screenreader für Fokusreihenfolge und Ansagen.
4. Eine visuelle Prüfung gegen die Figma-Quelle bestätigt, dass Abstände, Zustände und Typografie zum übrigen System passen.

## Warum dieser Ansatz teamübergreifend skaliert

Spec-Driven Development verlagert Design- und Architekturentscheidungen an den Punkt, an dem sich Änderungen noch leicht umsetzen lassen. Die vereinbarten Specs geben sowohl dem Agenten als auch dem Review eine gemeinsame Referenz, um die Implementierung gegen die Foundations, Tokens und Barrierefreiheitsanforderungen des Systems zu prüfen.
