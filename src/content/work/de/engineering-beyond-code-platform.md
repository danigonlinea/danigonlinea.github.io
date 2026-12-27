---
title: 'Aufbau dieser zweisprachigen Website'
seoTitle: 'Aufbau dieser zweisprachigen Website'
summary: 'Ich habe mein Portfolio auf Englisch und Spanisch neu gebaut und einen Workflow mit Browser- und Barrierefreiheitstests sowie menschlichem Review erprobt.'
period: '2026'
role: 'Richtung vorgegeben, Inhalte verfasst und Build geprüft'
teamContext: 'Persönliches Projekt mit KI-Unterstützung'
category: 'agentic-workflows'
practiceStatus: 'established'
order: 5
publishedAt: 2026-11-29
published: true
lang: 'de'
---

## Was ich bauen wollte

Ich habe mein bisheriges Portfolio als Ort für Projekte und Artikel auf Englisch und Spanisch neu aufgebaut. Besucher sollten die Sprache direkt auf derselben Seite wechseln, zwischen hellem und dunklem Theme wählen und die gesamte Seite per Tastatur bedienen können.

## Wie ich vorgegangen bin

Ich habe die redaktionelle Richtung vorgegeben, die persönlichen Inhalte beigesteuert und sowohl Design als auch Umsetzung geprüft. KI-Assistenten haben bei Recherche, Prototyping, Umsetzung und Code-Reviews unterstützt. Anforderungen und Entscheidungen habe ich direkt im Repository festgehalten, damit sie über Sitzungen hinweg verfügbar blieben.

Mit Astro generiere ich alle Seiten statisch im Voraus. Verhalten teste ich direkt im Browser, damit die Prüfungen genau das abdecken, was Leserinnen und Leser tatsächlich nutzen – zum Beispiel den Sprachwechsel und den Sprunglink direkt zum Hauptinhalt.

## Was ich geprüft habe

Browser-Tests decken Navigation, Theme-Einstellungen und das Layout auf schmalen Bildschirmen ab. Auf den generierten Seiten laufen automatisierte Prüfungen zur Barrierefreiheit. Eine separate Prüfung zeigte, dass einige Beschriftungen in Diagrammen auf Mobilgeräten schwer lesbar waren; das Design nutzt deshalb jetzt Text, der natürlich umbricht. Sprunglink, Hauptbereich und Seitenüberschrift habe ich auf beiden Startseiten mit VoiceOver getestet. NVDA unter Windows ist noch nicht geprüft.

[Quellcode der Website ansehen](https://github.com/danigonlinea/danigonlinea.github.io)
