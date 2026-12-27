---
title: 'Wie ich diese Website mit KI gebaut habe: Adversarial Review, Prompts und meine Korrekturen'
seoTitle: 'Wie ich diese Website mit KI gebaut habe'
description: 'Wie ich diese Astro-Website mit KI neu gebaut habe: Adversarial Review, echte Kickoff-Prompts, automatisierte Checks und meine bewussten Korrekturen.'
publishedAt: 2026-11-29
tags: ['Agentic Workflows', 'Harness Engineering', 'Astro', 'Barrierefreiheit']
draft: false
lang: 'de'
---

Vor diesem Rebuild war `danigonlinea.github.io` eine ältere Jekyll-Website. Ich wollte sie in Astro komplett neu aufsetzen und dabei testen, wie weit ein strukturierter Multi-Model-Workflow trägt, ohne dass am Ende generischer KI-Output herauskommt.

Ich habe im gesamten Projekt **Claude Opus 5.5** und **Gemini 4 Neon** eingesetzt und beide von der Spezifikation bis zur Implementierung und zum Audit in einer Adversarial-Review-Schleife gegeneinander antreten lassen. Dass das Ergebnis trägt, lag an der Reihenfolge der Prompts, den mechanischen Checks drumherum und den Stellen, an denen ich die Ergebnisse der Modelle verworfen habe.

## Mit einem Adversarial Review der Spezifikation starten

Die meisten enttäuschenden KI-Projekte scheitern schon beim ersten Prompt. Wer ein Modell bittet, „eine persönliche Website in Astro mit Dark Mode zu bauen“, bekommt violette Farbverläufe, erfundene Kennzahlen, Fake-Blogartikel und ein Layout, das aussieht wie zehntausend andere Seiten.

Statt sofort den Editor zu öffnen, habe ich ein vollständiges Projekt-Briefing entworfen und im Adversarial Review zwischen **Claude Opus 5.5** und **Gemini 4 Neon** zerlegen lassen. Ein Modell schlug Struktur und Leitplanken vor, das andere griff schwache Annahmen, Scope-Bloat und Hype an. Dieses Hin und Her hat das Projekt verändert, bevor eine einzige Datei existierte:

- Es markierte das Risiko, die Seite zu einer reinen „KI-Marke“ zu machen. Modelle und Tools wechseln alle paar Monate; die Seite musste also in Software Engineering, Architektur, Designsystemen und technischer Führung verankert bleiben.
- Es ergänzte explizite Vertraulichkeitsregeln für Arbeitgeber-Themen, sodass selbst der Name Watson oder Komponentenanzahlen erst nach meiner Freigabe erscheinen dürfen.
- Es trennte reale Erfahrung von Karrierezielen und führte eine harte Regel dagegen ein, meinen Titel auf Staff Engineer aufzublasen.
- Es erzwang Anti-Hype-Recherche in Phase 1, inklusive Belegen, die optimistische Produktivitätsversprechen hinterfragen (etwa die randomisierte METR-Studie von 2025 und den DORA-Bericht 2025).
- Es machte die Website selbst zur Fallstudie und forderte persistente Repository-Dateien (`PRODUCT.md`, `DESIGN.md`, `RESEARCH.md`, `CONTENT.md`, `AGENTS.md` und ADRs), damit spätere Sessions mit anderen Modellen ohne Kontext-Neuaufbau anknüpfen können.

## Die Struktur meines Kickoff-Prompts

Als die Adversarial-Review-Schleife stand, habe ich einen einzigen strukturierten Kickoff-Prompt mit zwei strengen Human Checkpoints in den Workspace eingefügt – Implementierung war vor Checkpoint 1 strikt verboten. Diese Abschnitte haben die Hauptarbeit geleistet:

```markdown
## 1. MISSION

Ihr seid ein kleines Team: ein Design Director, ein Frontend-Engineer auf Staff-Level
und ein Redakteur, der meine Stimme schützt. Baut meine persönliche Website von Grund auf,
von der Recherche bis zur produktionsreifen statischen Website.

## 2. WER ICH BIN (nur verifizierte Fakten)

- Ziel: in Richtung Staff Engineering wachsen. Nennt mich niemals Staff Engineer,
  bläht meinen Titel niemals auf und unterstellt keine Verantwortlichkeiten,
  die ich nicht bestätigt habe.
- Behandelt alles, was hier nicht steht, als unverifiziert, bis ich es bestätige.

## 4. STIMMEN-INTERVIEW (vor dem ersten Textentwurf)

Eine KI-geschriebene These in meinem Namen wird generisch klingen. Stellt mir in eurer
ersten gebündelten Nachricht diese Fragen und wartet auf meine Antworten:

1. Ein konkreter Moment, in dem KI meine Arbeitsweise verändert hat.
2. Etwas, das ein Agent falsch gemacht hat, ich aber bemerkt habe – und wie.
3. Eine Watson-Entscheidung, auf die ich stolz bin, und der Trade-off dahinter.
   ...

## 8. DESIGN

Drei Richtungen als gerenderte Prototypen, nicht als Beschreibungen.
Baut für jede einen echten Hero plus einen Inhaltsbereich in Dark und Light,
und empfehlt dann eine Richtung mit Begründung. Mischt die drei nicht.

## 13. PHASEN UND CHECKPOINTS

Startet nur mit Phase 1. Implementiert die Website nicht, bevor Checkpoint 1
freigegeben ist.
```

Für das visuelle Feintuning habe ich den Build mit **Impeccable**-Skills kombiniert und dem Agenten eine feste Durchlauf-Reihenfolge statt eines vagen „mach es hübscher“ gegeben:

```markdown
1. /impeccable init -> PRODUCT.md und DESIGN.md erzeugen
2. /impeccable critique -> heuristischer Durchlauf für flache Blöcke und schwache Hierarchie
3. /impeccable typeset + colorize -> Zeilenlänge, Rhythmus, Dark/Light-Kontrast
4. /impeccable audit + polish -> deterministische Anti-Pattern-Checks und Token-Konsistenz
5. /impeccable overdrive -> optional, nur am Ende, wenn gerechtfertigt
```

Zwei Regeln aus diesem Kickoff-Prompt haben sich sofort ausgezahlt. Erstens verhinderte das erzwungene Stimmen-Interview, dass die Modelle Anekdoten erfanden. Ich beantwortete drei Fragen aus der echten Praxis: eine Senior Product Designerin, die einen funktionalen Boolean-Filter-Prototyp aus Claude Code mitbrachte; Coding-Agenten, die Unit-Tests so anpassten, dass die Suite grün lief, obwohl das erwartete Verhalten fehlte; und Watsons Entscheidung von 2022, Styling und Logik über dreistufige Design Tokens zu entkoppeln. Fragen, über die ich später in Ruhe nachdenken wollte, blieben als explizite Platzhalter-Marker in `CONTENT.md`, abgesichert durch ein Node-Skript (`scripts/check-placeholders.mjs`), das `npm run build` abbricht, sobald ein ungelöster Marker in `dist/` oder `src/content/` landet.

Zweitens konnte ich durch drei gerenderte Dark- und Light-HTML-Prototypen statt bloßer Textbeschreibungen die visuellen Systeme direkt im Browser vergleichen. An Checkpoint 1 wählte ich **Direction B (Systems Thinking)** und verwarf die anderen beiden.

## Was ein isoliertes Review nach grünen Tests noch fand

Nach Checkpoint 2 kompilierte der erste Astro-Build sauber durch und bestand seine Playwright-Suite inklusive automatisierter Barrierefreiheits-Checks. Das nächste Review fand trotzdem Fehler.

In Phase 3 teilte ich die Prüfung auf zwei isolierte Review-Durchläufe (eine unvoreingenommene Design-Kritik und ein technisches Code-Audit) plus deterministische Erkennung mit `impeccable detect` auf. Zusammen entdeckten sie fünf konkrete Probleme, die der grünen Suite entgangen waren:

1. Interaktive Controls und Diagrammrahmen nutzten ein Border-Token unterhalb des WCAG-1.4.11-Schwellenwerts von 3:1 für Nicht-Text-Kontrast. Wir trennten Rahmen in strukturelle Haarlinien (`--border`) und kontrastreiche Control-Konturen (`--border-strong`, dokumentiert in ADR 0003).
2. SVG-Diagramme mit fester Breite machten Labels schwer lesbar und schnitten auf 320px-Screens horizontal ab. Durch den Umbau auf semantische HTML-Knoten und Inline-SVG-Verbinder blieben die Beschriftungen bei 320px und 200 % Textzoom lesbar.
3. Eine allgemeine Hover-Regel senkte den Kontrast des Skip-Links, sobald der Mauszeiger darüber lag.
4. Der Theme-Toggle kombinierte `aria-pressed` mit einem aktionsbezogenen `aria-label` (`"Switch to light theme"`), was einer sauberen Button-Semantik widersprach.
5. Das Open-Graph-Bild war ein SVG, das die meisten Social-Plattformen ignorieren. Deshalb erzeugten wir ein 1200×630-PNG (`public/og-default.png`).

Die [Plattform-Fallstudie](/de/work/engineering-beyond-code-platform/) beschreibt die Browser- und automatisierten Barrierefreiheits-Checks. Zum Launch habe ich Skip-Link, Main-Landmark und Seitenüberschrift auf beiden Startseiten mit VoiceOver geprüft. NVDA unter Windows ist noch ungeprüft.

## Die Entscheidungen, bei denen ich die Agenten überstimmt habe

Die wichtigsten Änderungen entstanden, als ich den lokalen Server (`http://127.0.0.1:4321`) öffnete und mir die Website wie ein normaler Besucher ansah.

### Das Playbook streichen und die Seite als Online-CV plus Blog neu ausrichten

Mein eigener Kickoff-Prompt hatte eine `/playbook`-Seite und eine Startseite rund um eine Sechs-Thesen-Struktur vorgeschlagen. Als ich das gerendert sah, änderte ich meine Meinung sofort: Es las sich wie eine Beratung, die KI-Transformationsprojekte verkauft.

Ich hielt direkt im Chat dagegen und fragte, warum wir eine verkaufsorientierte Seite gebaut hatten, obwohl das hier meine persönliche Website ist. Wer auf `danigonlinea.github.io` landet, soll sofort erkennen, dass hier mein Online-CV, meine Engineering-Arbeit, meine Sicht auf Software Engineering und ein `/blog` für Artikel über die Arbeit mit Agenten liegen.

Wir strichen `/playbook`, reduzierten die Hauptnavigation auf `Work`, `Blog` und `About`, bauten den Hero der Startseite zu einem klaren Profil mit CV-Dossier um und verschoben den Essay über Agent-Workflows in den `/blog`.

### Titel schärfen und Ballast entfernen

Ich überarbeitete, wie die Seite meine Arbeit einordnet. Das aktuelle Profil führt `Senior Software Engineer`, weil das meinen Fokus auf Architektur, Designsysteme und Verifikation treffend abbildet. Außerdem entfernte ich `(Jul 2021 – Present)` aus dem Startseiten-Dossier und der Erfahrungsleiste, damit die Einleitung kompakt bleibt.

### Aktuelle Arbeit aus meinem privaten Vault hinter einer NDA-Firewall importieren

Beim Durchsehen der Startseite fiel mir auf, dass Monate meiner jüngsten Arbeit in `Areas of Depth` und `/work` fehlten: Harness Engineering, Context Engineering, die Prüfung von Agent-Berechtigungen und Hooks, adversariales Web-Accessibility-Auditing, schriftliche technische Vorschläge, Roadmap-Planung, Sync-Meetings und teamübergreifende Zusammenarbeit. All das lag in einem privaten lokalen Markdown-Vault.

Statt Notizen manuell zu kopieren, ließ ich den Agenten lesend auf den Vault zugreifen – mit einer harten Vertraulichkeitsregel: keine internen Docplanner-Ticket-IDs, keine Namen von Kolleginnen oder Kollegen, keine internen Tools oder Metriken und nur explizit freigegebene öffentliche Namen (Watson und React). Dieser Durchlauf ergänzte eine neue Fallstudie zu AI-Harness-Sicherheit und Context Engineering, reicherte die Watson-Studie an und erweiterte meine CV-Highlights.

Weil dieser Vault jede Woche wächst, goss ich den Import-Ablauf in einen wiederverwendbaren Workspace-Skill (`.agents/skills/sync-toluria-vault/SKILL.md`). Jeder wöchentliche Sync scannt neue Vault-Notizen read-only, prüft sie gegen die NDA-Sperrliste, stoppt vor jeder Veröffentlichung für meine ausdrückliche Freigabe, aktualisiert beide Sprachversionen und führt die komplette Test- und Grep-Suite aus.

### Vollständige Englisch- und Spanisch-Unterstützung ergänzen

Ich entschied mich außerdem dafür, die gesamte Website zweisprachig aufzubauen (`/` auf Englisch, `/es` auf neutralem, professionellem Spanisch) – mit gespiegelten Slugs, `hreflang`-Alternates, lokalisierten RSS-Feeds und einem `ES` / `EN`-Toggle im Header.

Die Erweiterung unserer automatisierten Checks auf beide Sprachversionen fand beim ersten Lauf zwei Bugs: `scripts/check-links.mjs` meldete einen defekten `/es/404`-Link auf `404.html`, und `@axe-core/playwright` erwischte einen echten WCAG-2.5.3-Verstoß (`label-content-name-mismatch`), weil der Button `EN` zeigte, sein `aria-label` aber `"Switch to English"` ohne `"EN"` lautete. Die Anpassung auf `"EN — Switch to English"` (und `"ES — Cambiar a español"`) sorgte dafür, dass die zugänglichen Namen die sichtbaren Labels enthalten – damit lief die gesamte Playwright-Suite über alle Routen und beide Themes grün.

## Was ich beim nächsten Mal wieder genauso machen würde

Vier Gewohnheiten aus diesem Build lohnen sich für jedes künftige Projekt mit Coding-Agenten:

1. Zuerst ein Adversarial Review der Spezifikation durchführen, bevor Code entsteht. Einen Positionierungs- oder Vertraulichkeitsfehler in Markdown zu korrigieren dauert zwei Minuten; ihn nach zehn gebauten Seiten wieder auszubauen kostet Stunden.
2. Repository-Wissen explizit halten (`AGENTS.md`, `DESIGN.md`, `CONTENT.md`, ADRs), damit der Wechsel zwischen Claude Opus 5.5, Gemini 4 Neon oder künftigen Modellen keine Architektur-Leitplanken löscht.
3. Verhaltensbasierte Playwright-Tests, `axe`, Link-Checks und Platzhalter-Guards mit isoliertem menschlichem Review kombinieren. Automatisierte Suites fangen Regressionen wie defekte Links und WCAG-2.5.3-Abweichungen ab, während ein Blick in den Browser Tonalitäts- und Informationsarchitektur-Schwächen aufdeckt, die kein Linter sieht.
4. Wiederkehrende Abläufe in versionierte Skills mit menschlichen Freigabe-Gates gießen, statt jede Woche dieselben Ad-hoc-Prompts neu zu formulieren.
