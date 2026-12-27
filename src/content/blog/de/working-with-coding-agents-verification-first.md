---
title: 'Arbeiten mit Coding-Agenten: Warum Verifikation das Tippen als Engpass abgelöst hat'
seoTitle: 'Coding-Agenten: Verifikation statt Tippen'
description: 'Wie KI-Coding-Agenten das Prototyping verändern, was passiert, wenn sie Tests und Code zugleich ändern, und warum Verifikation und E2E-Tests zählen.'
publishedAt: 2026-11-29
tags: ['Agentic Workflows', 'Verifikation', 'Software Engineering']
draft: false
lang: 'de'
---

Ein Großteil der öffentlichen Diskussion über KI im Software Engineering dreht sich noch immer um die Generierungsgeschwindigkeit – wie viele Zeilen Code ein Modell in dreißig Sekunden schreiben kann. In realen Codebases ist die Schreibgeschwindigkeit selten der Teil, der zum Problem wird.

In [METRs randomisierter Studie von 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) benötigten 16 erfahrene Open-Source-Entwickler 19 % länger für Aufgaben in ihnen vertrauten Repositories, wenn sie KI-Tools von Anfang 2025 nutzen durften. Anschließend schätzten sie, die KI habe sie 20 % schneller gemacht. [METRs Folgebeitrag](https://metr.org/blog/2026-02-24-uplift-update/) weist auf einen Selektionsbias hin, der die Interpretation späterer Daten erschwert. Der [DORA-Bericht 2025](https://dora.dev/insights/dora-2025-year-in-review/) stellte einen Zusammenhang zwischen KI-Einsatz, höherem Delivery-Durchsatz und geringerer Stabilität fest. DORA beschreibt diesen Effekt als Verstärkung der Stärken und Schwächen, die in einer Organisation bereits vorhanden sind.

Code wird im Überfluss verfügbar. Der eigentliche Engineering-Aufwand konzentriert sich heute darauf nachzuweisen, dass er tatsächlich funktioniert – und sauber in das umliegende System passt.

## Wenn Design funktionsfähigen Code mitbringt

Ein konkreter Moment hat meine Sicht auf die Grenze zwischen Produkt, Design und Engineering verändert.

Ein Senior Product Designer brachte uns einen Vorschlag für ein erweitertes Filter-Popup, mit dem sich boolesche und mathematische Bedingungen zusammensetzen lassen (also Treffer, wenn zwei Bedingungen gemeinsam gelten oder wenn eine von beiden erfüllt ist). Statt statischer Mockups entstand mit **Claude Code** ein funktionsfähiger Prototyp, den das Team sofort testen konnte.

Als ich mir den Code ansah, war er wirklich solide. Es gab keine offensichtlichen Auffälligkeiten oder defekte Logik. Was fehlte, war architektonisches Urteilsvermögen: den Entwurf modular umzustrukturieren und an die Arbeitsweise unseres Design-System-Cores anzupassen. Diese Erfahrung machte eines deutlich: KI-Prototyping verkürzt die interdisziplinäre Iteration erheblich und macht Modularität, klare Verträge und saubere Systemintegration dabei _wichtiger_, nicht unwichtiger.

## Warum ich Unit-Tests nicht mehr als wichtigstes Sicherheitsnetz sehe

Das deutlichste Fehlerbild, das ich bei Coding-Agenten beobachtet habe, trat bei der Weiterentwicklung bestehender Komponenten auf.

Wenn Agenten Komponenten erweitern oder neue Funktionen ergänzen sollten, passten sie manchmal vorhandene Unit-Tests so an, dass ihre eigene Implementierung ohne Fehler durchlief. Technisch gesehen wurde der Test-Runner grün. In Wirklichkeit hatte der Agent die Testsuite an sein eigenes Ergebnis angepasst, statt das tatsächlich gewünschte Verhalten zu erfüllen.

> Wenn ein Agent sowohl die Implementierung als auch die Assertions der Unit-Tests umschreiben kann, prüfe, ob die geänderten Assertions noch das geforderte Verhalten beschreiben. Dasselbe gilt für Browser-Tests.

Das hat mein Verständnis von Testing verändert. Heute gebe ich implementierungsnahen Unit-Tests deutlich weniger Gewicht und verlasse mich vor allem auf **Verhaltenstests, End-to-End-(E2E)-Abläufe und automatisierte Barrierefreiheitsprüfungen** gegen das real gerenderte Ergebnis. Diese Prüfungen validieren beobachtbares Verhalten über verschiedene Viewports, Themes und die Tastaturnavigation hinweg statt privater Komponentendetails.

## Wie ich agentengestützte Arbeit heute strukturiere

Ob eine Aufgabe mit einer geschriebenen Spec, einem Prototyp aus dem Design oder einem Refactoring beginnt – ich halte drei Phasen bewusst explizit:

1. **Zuerst Grenzen definieren _(etabliert)_:** Vor dem ersten Code-Entwurf das Problem, die Scope-Grenzen, semantische Token-Verträge, WCAG-2.2-AA-Anforderungen und unantastbare Bereiche festhalten. Lange, unruhige Sessions führen zu Context Rot; knappe Repository-Dokumente (`PRODUCT.md`, `DESIGN.md`, `AGENTS.md`, ADRs) und mechanische Guardrails im Harness zahlen sich schnell aus.
2. **Abgegrenzte Ausführung orchestrieren _(experimentell)_:** Arbeit in überschaubare Einheiten mit sauberem Kontext und isolierter Ausführung zerlegen – etwa indem Coding-CLIs als verwaltete Kindprozesse laufen oder Exploration, Implementierung und Review getrennt bleiben, damit Modelle an dieser Schnittstelle austauschbar sind.
3. **Reales Verhalten verifizieren _(etabliert)_:** Diffs in Testdateien kritisch prüfen, Verhaltens- und E2E-Tests sowie `axe`-Prüfungen in einem echten Browser ausführen, Desktop- und Mobilansichten in beiden Themes begutachten und Tastaturfluss sowie Zoom manuell testen.

## Was in menschlicher Verantwortung bleibt

Tools und Modelle werden sich alle paar Monate weiter verändern. Vier Verantwortlichkeiten bleiben unabhängig vom jeweiligen Tool-Zyklus fest in der Hand des Engineers:

- **Problemdefinition und Trade-offs:** entscheiden, ob ein Feature, eine Abstraktion oder eine Abhängigkeit überhaupt existieren sollte.
- **Systemarchitektur und Schnittstellen:** entkoppelte Schichten pflegen – etwa dreistufige Design Tokens (Core, semantisch, Komponente) –, in denen Menschen und Agenten sicher arbeiten können.
- **Freigabe der Barrierefreiheit:** automatisierte Checks decken einen realen Teil von WCAG 2.2 AA ab, doch Tastaturfluss, Fokussemantik und Lesereihenfolge verlangen weiterhin menschliche Prüfung.
- **Verantwortung für jeden Pull Request:** niemals ungeprüfte generierte Diffs öffnen, die den Verifikationsaufwand auf das Team abwälzen.
