---
title: 'Ein Werkzeug zur Koordination von KI-Programmierassistenten'
seoTitle: 'KI-Programmierassistenten koordinieren'
summary: 'Ich habe einen Prototyp gebaut, der Aufgaben für mehrere KI-Assistenten verfolgt, Ergebnisse vergleichbar macht und Änderungen vor dem Merge prüft.'
period: '2025–2026'
role: 'Entwurf und Umsetzung des Prototyps'
teamContext: 'Persönliches Projekt'
category: 'automation'
practiceStatus: 'experimental'
order: 4
publishedAt: 2026-11-29
published: true
lang: 'de'
---

## Was ich brauchte

Wenn mehrere Programmierassistenten in getrennten Terminalfenstern arbeiten, muss ich mir merken, was ich jedem Einzelnen aufgetragen habe und welche Änderungen noch geprüft werden müssen. Das bremst vor allem dann, wenn eine Aufgabe vom Ergebnis einer anderen abhängt.

## Wie der Prototyp funktioniert

Ich definiere jede Aufgabe und lege fest, wann sie als erledigt gilt. Das Werkzeug startet die Assistenten über ihre CLI-Werkzeuge als separate Prozesse auf meinem Rechner. Jede Aufgabe hat eigene Anweisungen, einen eigenen Status und ein eigenes Aktivitätsprotokoll. Über die Kommandozeile kann ich verschiedene Assistenten über dieselbe Schnittstelle ansteuern.

Ich sehe, was jeder Assistent geändert hat, und prüfe das Ergebnis, bevor ich Änderungen zusammenführe. Diese Entscheidung bleibt bewusst bei mir, damit ich Probleme klären kann, bevor weitere Aufgaben auf den Änderungen aufbauen.

## Was ich getestet habe

Ich habe den Prototyp an mehrstufigen Programmieraufgaben ausprobiert. Dabei habe ich geprüft, ob ich sehe, wenn eine Aufgabe fehlschlägt oder abgebrochen wird, die gespeicherte Ausgabe einsehen und die Änderungen vor dem Zusammenführen prüfen kann.
