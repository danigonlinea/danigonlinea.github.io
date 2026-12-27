---
title: 'Watson: ein gemeinsames Designsystem für Docplanner'
seoTitle: 'Watson-Designsystem bei Docplanner'
summary: 'Ich arbeite mit Design und Engineering an einer gemeinsamen UI-Bibliothek, die Produktteams wiederverwenden – von Buttons bis zu Formularfeldern.'
period: 'Laufend'
role: 'Senior Software Engineer'
teamContext: 'Designsystem-Team bei Docplanner'
category: 'design-systems'
practiceStatus: 'established'
order: 1
publishedAt: 2026-11-29
published: true
lang: 'de'
---

## Was wir brauchten

Wenn mehrere Teams dieselbe UI-Bibliothek nutzen, kann eine optische Änderung an einem Button Auswirkungen auf mehrere Produkte haben. Wir wollten visuelle Anpassungen einfacher machen, ohne zu verändern, wie sich die Komponenten für die nutzenden Teams verhalten.

## Mein Beitrag

Ich arbeite mit Senior Designern im Watson-Team und mit Senior Product Designern zusammen, um festzulegen, welche Komponenten die Bibliothek anbieten soll. Ich entwickle Komponenten in React und schreibe Vorschläge, damit Teams Optionen und Zielkonflikte prüfen können, bevor Änderungen umgesetzt werden.

Ich habe dabei geholfen, das Aussehen der Komponenten von ihrem Verhalten zu trennen. Dafür nutzen wir Design Tokens – benannte Werte für Dinge wie Farben und Abstände. Die Bibliothek unterscheidet zwischen Basiswerten, ihrem Zweck und gezielten Anpassungen für eine einzelne Komponente. Diese Struktur erfordert Sorgfalt bei Benennung und Pflege. Dafür kann das Team eine visuelle Vorgabe ändern, ohne den Code anzufassen, der Interaktionen wie das Auswählen einer Option steuert.

Außerdem habe ich an der Automatisierung wiederkehrender Aktualisierungen gearbeitet, damit die Dokumentation den Stand automatisierter Prüfungen widerspiegelt, ohne dass jemand ihn von Hand übertragen muss.

## Was wir prüfen

Ich habe überprüft, was unsere automatisierten Barrierefreiheitsprüfungen abdecken – auch im Hinblick auf unterschiedliche Interaktionszustände. Diese Prüfungen kombinieren wir mit manuellen Tastaturtests. Als Mindeststandard orientiert sich das Team an WCAG 2.2 Level AA.

## Was wir vorschlagen

Wir planen, wiederverwendbare Anweisungen in einem Plugin zu bündeln und KI-Assistenten über das Model Context Protocol (MCP) Zugriff auf Grundlagen und Richtlinien des Designsystems zu geben. Das Hauptziel ist, dass Design und Engineering interaktive Prototypen mit denselben Komponenten bauen können, die auch die Produktteams nutzen. So ließe sich etwa gemeinsam ein Formular ausprobieren und prüfen, was bei Fehleingaben oder bei der Bedienung per Tastatur passiert.
