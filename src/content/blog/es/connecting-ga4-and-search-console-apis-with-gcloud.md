---
title: 'Cómo conectar las APIs de GA4 y Google Search Console con gcloud: guía práctica'
description: 'Guía directa paso a paso para extraer datos crudos de Google Analytics 4, Search Console y la API de inspección de URLs con gcloud y Node.js, evitando los fallos habituales de autenticación.'
publishedAt: 2026-12-15
readingTime: '6 min de lectura'
tags: ['Google Analytics', 'Search Console', 'gcloud', 'SEO', 'Automatización']
draft: false
lang: 'es'
---

Abrir Google Analytics 4 (GA4) y Google Search Console en el navegador sirve para una consulta rápida. Se queda corto cuando necesitas confiar en tus datos.

Hay dos problemas frecuentes que los paneles web ocultan. Tus pruebas locales o tareas de CI pueden inflar en silencio las visitas de GA4. Además, las páginas de tu sitemap pueden pasar semanas sin indexarse mientras tú sigues publicando contenido.

Extraer los datos crudos de ambas APIs con `gcloud` resuelve ambos puntos. Puedes cruzar GA4, Search Console y tu sitemap con un solo comando local. También mantienes tus métricas privadas fuera de un repositorio público.

Probé cada comando de esta guía contra las APIs reales de Google con Node.js 22+ y `gcloud`. No hace falta instalar SDKs externos.

## 1. Crea un proyecto separado en Google Cloud

Empieza con un proyecto propio en Google Cloud. Así separas las cuotas de API y las credenciales del resto de tu cuenta.

Pasa `--project` en cada comando para no cambiar tu configuración por defecto de `gcloud`:

```bash
gcloud projects create <YOUR_PROJECT_ID> --name="<YOUR_PROJECT_ID>"

gcloud services enable \
  analyticsdata.googleapis.com \
  analyticsadmin.googleapis.com \
  searchconsole.googleapis.com \
  --project=<YOUR_PROJECT_ID>
```

Necesitas `analyticsdata` para los informes de GA4 y `searchconsole` para búsquedas e indexación. Habilitar `analyticsadmin` permite descubrir tu Property ID numérico de GA4 de forma automática.

## 2. Evita los dos bloqueos reales de autenticación

Conectar un script a las APIs de Google parece directo sobre el papel. En la práctica, las dos rutas más habituales suelen fallar al empezar.

Primero, Google bloquea los permisos de Analytics en el client ID por defecto de `gcloud`. Si pides `analytics.readonly` sin un cliente propio, el navegador muestra un error de aplicación bloqueada. Google documenta esta limitación en su [guía de resolución de problemas de ADC](https://cloud.google.com/docs/authentication/troubleshoot-adc).

Segundo, las service accounts recién creadas (`*.iam.gserviceaccount.com`) pueden fallar la validación en GA4 y Search Console con un error de correo no encontrado. Además, la API de Search Console no tiene endpoint para añadir usuarios.

La solución fiable es crear un cliente OAuth de tipo Desktop dentro de tu proyecto de Google Cloud:

1. Abre Google Cloud Console y entra en **Google Auth Platform -> Overview** dentro de `<YOUR_PROJECT_ID>`.
2. Configura la pantalla de consentimiento como **External**.
3. Entra en **Audience -> Test users** y añade la cuenta de Google que ya tiene acceso a GA4 y Search Console.
4. Entra en **Clients -> Create client**, elige **Desktop app** y descarga el archivo JSON.
5. Mueve ese archivo fuera del repositorio y protege sus permisos:

```bash
mkdir -p ~/.config/site-analytics
mv ~/Downloads/client_secret_*.json ~/.config/site-analytics/oauth-client.json
chmod 600 ~/.config/site-analytics/oauth-client.json
```

Ahora inicia sesión una vez con permisos de solo lectura para ambas plataformas:

```bash
gcloud auth application-default login \
  --client-id-file=~/.config/site-analytics/oauth-client.json \
  --scopes="https://www.googleapis.com/auth/cloud-platform,https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/webmasters.readonly"
```

Como la aplicación está en modo **Testing**, Google muestra un aviso de aplicación no verificada antes de continuar. Según las [reglas de caducidad de OAuth 2.0](https://developers.google.com/identity/protocols/oauth2), estos tokens caducan a los 7 días. Cuando ocurra, volver a ejecutar el comando renueva el acceso en segundos.

## 3. Consulta las APIs con Node.js nativo

Con la sesión activa, `gcloud` entrega un token temporal bajo demanda. Puedes usarlo directamente con el `fetch` nativo de Node.js.

Envía siempre la cabecera `x-goog-user-project` con `<YOUR_PROJECT_ID>`. Así Google asigna el consumo de cuota a tu proyecto:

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

Con tres endpoints obtienes el estado semanal completo de tu web.

### Separa el tráfico real del ruido en GA4

Incluye la dimensión `hostName` en tu consulta de GA4. Sin ella, las visitas de `localhost`, entornos previos o auditorías en CI se mezclan con tus lectores reales:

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

### Obtén impresiones sin perder páginas con poco volumen

Pide los totales por página y las búsquedas en dos llamadas distintas. En sitios pequeños, Search Console oculta las consultas poco frecuentes por privacidad. Una sola consulta que incluya siempre `query` puede devolver cero filas aunque tus páginas hayan tenido impresiones.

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

### Comprueba la indexación de cada URL del sitemap

Lee las URLs desde tu `sitemap-0.xml` compilado y pásalas por la URL Inspection API. Lanza 3 o 4 peticiones en paralelo para ir rápido sin saturar la API:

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

Cada respuesta indica si la página está indexada (`verdict`), el motivo (`coverageState`), la fecha del último rastreo y si Google aceptó tu URL canónica. En una web estática de 20 páginas, revisar todo el sitemap tarda entre 35 y 40 segundos.

## 4. Mantén las métricas privadas y verifica los cálculos

Si tu web vive en un repositorio público, añade una carpeta local como `.analytics/` a `.gitignore`. Versiona los scripts y deja los snapshots crudos en tu equipo.

Un flujo semanal fiable se apoya en tres hábitos:

1. Guarda un archivo JSON por fecha (`.analytics/snapshots/YYYY-MM-DD.json`) para actualizar el mismo día sin duplicados.
2. Genera tu dashboard Markdown desde esos JSON, separando las sesiones del dominio real del tráfico no productivo.
3. Ejecuta un script de verificación que cruce tus sumas con los totales de GA4 y confirme que los informes vacíos nunca produzcan `NaN`.

Espera a tener volumen real antes de cambiar textos por SEO. En un sitio nuevo, corrige primero la calidad de los datos y la indexación. Después optimiza títulos cuando existan impresiones reales.

## 5. Qué detectó este flujo el primer día

Aplicar este proceso en una web estática real destapó enseguida dos problemas que los paneles web escondían.

Primero, casi todas las sesiones de GA4 llegaban desde `localhost`. Lighthouse CI auditaba la compilación de producción antes del despliegue y enviaba eventos reales a Analytics. Limitar `gtag.js` para ejecutarse solo cuando `window.location.hostname` coincide con el dominio de producción cortó la fuga.

Segundo, la URL Inspection API mostró que Google había rastreado la portada sin indexarla, mientras el resto de páginas seguía sin existir para el buscador. Ese dato cambió la prioridad de inmediato: enviar el sitemap directo, solicitar indexación y compartir enlaces directos a los artículos.

## Referencias

- [Documentación general de Google Analytics Data API v1](https://developers.google.com/analytics/devguides/reporting/data/v1)
- [Referencia REST de `properties.runReport` en GA4 Data API](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport)
- [Referencia de `searchanalytics.query` en Google Search Console API](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)
- [Referencia de URL Inspection API (`urlInspection.index.inspect`)](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect)
- [Referencia de `gcloud auth application-default login`](https://cloud.google.com/sdk/gcloud/reference/auth/application-default/login)
- [Resolución de problemas de Application Default Credentials](https://cloud.google.com/docs/authentication/troubleshoot-adc)
- [Uso de OAuth 2.0 con las APIs de Google](https://developers.google.com/identity/protocols/oauth2)
