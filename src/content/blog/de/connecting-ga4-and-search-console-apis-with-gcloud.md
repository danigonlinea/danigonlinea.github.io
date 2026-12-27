---
title: 'GA4- und Google-Search-Console-APIs mit gcloud verbinden: ein Praxis-Setup'
seoTitle: 'GA4- & Search-Console-APIs mit gcloud'
description: 'Schritt-für-Schritt-Anleitung, wie du GA4-, Search-Console- und URL-Inspection-Daten mit gcloud und Node.js abrufst und Auth-Fallen vermeidest.'
publishedAt: 2026-12-15
tags: ['Google Analytics', 'Search Console', 'gcloud', 'SEO', 'Automatisierung']
draft: false
lang: 'de'
---

Google Analytics 4 (GA4) und Google Search Console im Browser zu öffnen reicht für einen schnellen Blick. Sobald du deinen Zahlen wirklich vertrauen willst, stößt das an Grenzen.

Zwei typische Probleme bleiben in den Web-Dashboards unsichtbar. Lokale Previews oder CI-Jobs können deinen GA4-Traffic still und leise aufblähen. Und Seiten aus deiner Sitemap können wochenlang unindexiert herumliegen, während du dich längst auf neue Inhalte konzentrierst.

Wenn du die Rohdaten beider APIs direkt über `gcloud` abrufst, löst du beides auf einmal. Du kannst GA4, Search Console und deine Sitemap in einem einzigen lokalen Befehl abgleichen. Gleichzeitig bleiben private Kennzahlen außerhalb deines öffentlichen Repositories.

Ich habe jeden Befehl in dieser Anleitung mit Node.js 22+ und `gcloud` gegen die Live-APIs von Google getestet. Das Setup braucht keine Drittanbieter-SDKs.

## 1. Ein eigenes Google-Cloud-Projekt anlegen

Starte mit einem sauberen Projekt in Google Cloud. So bleiben API-Kontingente und Zugangsdaten sauber von deinen anderen Projekten getrennt.

Gib `--project` bei jedem Befehl mit an, damit du deine Standardeinstellungen in `gcloud` nicht veränderst:

```bash
gcloud projects create <YOUR_PROJECT_ID> --name="<YOUR_PROJECT_ID>"

gcloud services enable \
  analyticsdata.googleapis.com \
  analyticsadmin.googleapis.com \
  searchconsole.googleapis.com \
  --project=<YOUR_PROJECT_ID>
```

Du brauchst `analyticsdata` für GA4-Berichte und `searchconsole` für Such- und Indexierungsdaten. Mit `analyticsadmin` kann dein Skript die numerische GA4-Property-ID automatisch nachschlagen.

## 2. Die zwei Authentifizierungs-Fallen umgehen

Auf dem Papier klingt die Anbindung eines Skripts an Google-APIs simpel. In der Praxis scheitern die zwei üblichen Anleitungen bei einem neuen Setup regelmäßig.

Erstens blockiert Google die Analytics-Scopes auf dem Standard-OAuth-Client von `gcloud`. Wenn du `analytics.readonly` ohne eigene Client-ID anforderst, zeigt der Login-Screen einen „App blockiert“-Fehler. Google erklärt diese Einschränkung im [ADC-Troubleshooting-Leitfaden](https://cloud.google.com/docs/authentication/troubleshoot-adc).

Zweitens können brandneue Service Accounts (`*.iam.gserviceaccount.com`) bei der Prüfung in GA4 und Search Console mit einem „E-Mail nicht gefunden“-Fehler abgewiesen werden. Die Search Console bietet außerdem keinen API-Endpunkt zum Hinzufügen von Nutzern.

Die zuverlässige Lösung ist ein eigener Desktop-OAuth-Client in deinem Google-Cloud-Projekt:

1. Öffne die Google Cloud Console und wechsle für `<YOUR_PROJECT_ID>` zu **Google Auth Platform -> Overview**.
2. Konfiguriere den OAuth-Zustimmungsbildschirm als **External**.
3. Öffne **Audience -> Test users** und füge das Google-Konto hinzu, dem deine GA4- und Search-Console-Properties gehören.
4. Öffne **Clients -> Create client**, wähle **Desktop app** und lade die JSON-Datei herunter.
5. Verschiebe die Datei außerhalb deines Repositories und schränke die Berechtigungen ein:

```bash
mkdir -p ~/.config/site-analytics
mv ~/Downloads/client_secret_*.json ~/.config/site-analytics/oauth-client.json
chmod 600 ~/.config/site-analytics/oauth-client.json
```

Melde dich nun einmalig mit Lesezugriff für beide Plattformen an:

```bash
gcloud auth application-default login \
  --client-id-file=~/.config/site-analytics/oauth-client.json \
  --scopes="https://www.googleapis.com/auth/cloud-platform,https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/webmasters.readonly"
```

Weil deine App im **Testing**-Modus läuft, zeigt Google eine Warnung über eine nicht verifizierte App, bevor du fortfährst. Laut [Googles OAuth-2.0-Ablaufregeln](https://developers.google.com/identity/protocols/oauth2) verfallen Refresh-Tokens im Testing-Modus nach 7 Tagen. Ein erneuter Aufruf des Login-Befehls frischt den Zugang in wenigen Sekunden wieder auf.

## 3. Die APIs mit nativem Node.js abfragen

Nach dem Login kann `gcloud` auf Abruf ein kurzlebiges Access-Token ausgeben. Dieses Token reichst du direkt an `fetch` in Node.js weiter.

Sende immer den Header `x-goog-user-project` mit `<YOUR_PROJECT_ID>` mit. Damit weiß Google, welchem Projekt das API-Kontingent gehört:

```js
import { execFileSync } from 'node:child_process';

const QUOTA_PROJECT = '<YOUR_PROJECT_ID>';

function getAccessToken() {
  return execFileSync('gcloud', ['auth', 'application-default', 'print-access-token'], {
    encoding: 'utf8',
  }).trim();
}

async function apiPost(url, token, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'x-goog-user-project': QUOTA_PROJECT,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json();
}
```

Drei Endpunkte liefern dir das vollständige Wochenbild deiner Website.

### Echten Traffic von Rauschen in GA4 trennen

Nimm `hostName` in deinen GA4-Bericht auf. Ohne diese Dimension vermischen sich Aufrufe von `localhost`, Preview-Domains oder CI-Audits mit deinen echten Besucherzahlen:

```js
const ga4 = await apiPost(
  `https://analyticsdata.googleapis.com/v1beta/properties/${GA4_PROPERTY_ID}:runReport`,
  token,
  {
    dateRanges: [{ startDate: '28daysAgo', endDate: 'today' }],
    dimensions: [
      { name: 'date' },
      { name: 'hostName' },
      { name: 'pagePath' },
      { name: 'sessionSourceMedium' },
    ],
    metrics: [
      { name: 'activeUsers' },
      { name: 'sessions' },
      { name: 'screenPageViews' },
      { name: 'engagedSessions' },
    ],
    limit: 500,
  },
);
```

### Such-Impressionen abrufen, ohne kleine Seiten zu verlieren

Frage Seitensummen und Suchanfragen in zwei getrennten Calls ab. Bei kleineren Websites blendet die Search Console seltene Suchanfragen aus Datenschutzgründen aus. Eine einzelne Abfrage, die immer nach `query` aufschlüsselt, kann null Zeilen liefern, obwohl deine Seiten Impressionen hatten.

```js
const site = encodeURIComponent('https://example.com/');

const gscPages = await apiPost(
  `https://searchconsole.googleapis.com/webmasters/v3/sites/${site}/searchAnalytics/query`,
  token,
  {
    startDate: '2026-11-15',
    endDate: '2026-12-13',
    dimensions: ['page'],
    rowLimit: 100,
  },
);
```

### Indexierung für jede URL in deiner Sitemap prüfen

Lies alle URLs aus deiner kompilierten `sitemap-0.xml` ein und prüfe jede einzelne über die URL Inspection API. Führe 3 oder 4 Anfragen parallel aus, um flott zu bleiben, ohne die API zu überlasten:

```js
const inspection = await apiPost(
  'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
  token,
  {
    inspectionUrl: 'https://example.com/blog/example-post/',
    siteUrl: 'https://example.com/',
  },
);
```

Jede Antwort zeigt, ob die Seite indexiert ist (`verdict`), warum (`coverageState`) und wann Google sie zuletzt gecrawlt hat. Außerdem bestätigt sie, ob Google deine kanonische URL akzeptiert hat. Bei einer statischen Website mit 20 Seiten dauert die Prüfung aller URLs rund 35 bis 40 Sekunden.

## 4. Metriken privat halten und Zahlen gegenprüfen

Wenn deine Website in einem öffentlichen Repository liegt, ergänze einen lokalen Ordner wie `.analytics/` in `.gitignore`. Committe die Skripte und behalte die rohen Snapshots privat auf deinem Rechner.

Für einen verlässlichen Wochen-Workflow reichen drei Gewohnheiten:

1. Speichere pro Datum eine rohe JSON-Datei (`.analytics/snapshots/YYYY-MM-DD.json`), damit ein erneuter Lauf denselben Tag ohne Duplikate aktualisiert.
2. Erzeuge dein Markdown-Dashboard direkt aus diesen JSON-Dateien und trenne Produktions-Sessions sauber von Nicht-Produktions-Rauschen.
3. Führe ein kleines Verifikationsskript aus, das deine Summen gegen die rohen GA4-Gesamtwerte abgleicht und sicherstellt, dass leere Berichte niemals `NaN` erzeugen.

Warte auf belastbare Fallzahlen, bevor du SEO-Ratschläge umsetzt. Auf einer neuen Website behebst du zuerst Datenlecks und Indexierungsprobleme; Titel und Inhalte optimierst du erst, sobald Suchanfragen echte Impressionen liefern.

## 5. Was das Setup am ersten Tag aufdeckte

Schon beim ersten Lauf auf einer produktiven statischen Website zeigte diese Pipeline zwei Probleme, die in den Web-Dashboards untergegangen waren.

Erstens stammte fast jede Sitzung in GA4 von `localhost`. Ein Lighthouse-CI-Job prüfte vor dem Deploy den Produktions-Build und feuerte dabei echte Analytics-Events ab. Erst als `gtag.js` nur noch lief, wenn `window.location.hostname` zur Produktions-Domain passte, war das Leck geschlossen.

Zweitens zeigte die URL Inspection, dass Google die Startseite gecrawlt, aber nicht indexiert hatte, während die übrigen Seiten noch völlig unbekannt waren. Dadurch verschob sich der Fokus sofort: weg vom Umschreiben von Überschriften, hin zum Einreichen der Sitemap, dem Anstoßen der Indexierung und dem Teilen direkter Artikellinks.

## Referenzen

- [Google Analytics Data API v1 – Überblick](https://developers.google.com/analytics/devguides/reporting/data/v1)
- [Google Analytics Data API `properties.runReport` REST-Referenz](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport)
- [Google Search Console `searchanalytics.query`-Referenz](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)
- [Google Search Console URL Inspection API (`urlInspection.index.inspect`)](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect)
- [Google Cloud `gcloud auth application-default login`-Referenz](https://cloud.google.com/sdk/gcloud/reference/auth/application-default/login)
- [Troubleshoot Application Default Credentials](https://cloud.google.com/docs/authentication/troubleshoot-adc)
- [Using OAuth 2.0 to access Google APIs](https://developers.google.com/identity/protocols/oauth2)
