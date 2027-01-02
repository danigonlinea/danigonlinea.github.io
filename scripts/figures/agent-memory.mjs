// Build-time figures for the agent-memory article (EN / ES / DE).
//
// Every figure is plain SVG markup produced here from real layout and chart
// libraries: d3-scale for chart axes and ticks, d3-shape for spline
// connectors. Colours come from the site's CSS custom properties, so the same
// markup renders correctly in dark and light themes with zero runtime
// JavaScript.
//
// The article markdown holds one marker per figure, for example
// `<!-- figure:before-after -->`. scripts/markdown-agent-figures.mjs swaps each
// marker for the matching figure while Astro compiles the markdown.
//
// Run `node scripts/figures/agent-memory.mjs [out.html]` to write a local
// preview sheet with all figures in every language. Astro caches compiled
// markdown in `node_modules/.astro`, so delete that folder after changing a
// figure and before the next `npm run build`.

import { linkHorizontal, linkVertical } from 'd3-shape';
import { scaleLinear } from 'd3-scale';
import {
  arrowMarker,
  collectWarnings,
  esc,
  estimateTextWidth,
  figure,
  line,
  path,
  rect,
  text,
} from './svg.mjs';

const W = 560;

const COPY = {
  en: {
    'before-after': {
      title: 'Before and after: four assistants with private memories, then one shared memory',
      desc: 'Before, Hermes, Claude Code, Codex and Antigravity each keep a separate private memory, and the same rule is copied into all four. After, all four read and write one shared agent-memory store on this computer, which backs up encrypted to a private GitHub repository.',
      caption:
        'Figure 1. Before, the same rule lives in four private memories. After, every assistant reads and writes one shared store, and only an encrypted log reaches the backup.',
      beforeTag: 'Before',
      beforeTitle: 'Each assistant remembers alone',
      afterTag: 'After',
      afterTitle: 'One shared memory for all of them',
      agents: ['Hermes', 'Claude Code', 'Codex', 'Antigravity'],
      rule: 'deploy from tags',
      storeTitle: 'agent-memory',
      storeSub: 'on this computer',
      repoTitle: 'Private GitHub repository',
      repoSub: 'encrypted backup',
      gitLabel: 'git push / pull',
    },
    architecture: {
      title: 'Architecture of agent-memory',
      desc: 'Agents and scripts reach one mem binary through the CLI or an MCP stdio server. The binary reads and writes one local SQLite database with entries, an FTS5 index and embeddings that stay local. Every local write becomes an outbox operation with a uuid, a Lamport clock and the device name. The device appends it to its own log file, encrypted line by line with ChaCha20-Poly1305, and syncs that log across the device boundary with a private GitHub repository.',
      caption:
        'Figure 2. Everything except the encrypted log stays on this computer. Only the log crosses the device boundary, and it is encrypted before it leaves.',
      deviceTag: 'on this computer',
      entryTitle: 'Agents and scripts',
      cli: 'CLI: mem add · mem search',
      mcp: 'MCP stdio: mem mcp --agent <name>',
      binaryTitle: 'mem, one Rust binary',
      binarySub: 'CLI and MCP stdio share one file',
      dbTitle: 'memory.db',
      dbMeta: 'SQLite · WAL',
      chips: ['entries', 'FTS5 index', 'embeddings'],
      chipSub: 'stays local',
      outboxTitle: 'outbox: one op per write',
      outboxSub: '{uuid, lamport, device}',
      logTitle: 'log/<device>.jsonl',
      logSub: 'each line encrypted: ChaCha20-Poly1305',
      boundary: 'device boundary',
      remoteTitle: 'Private GitHub repository',
      remoteSub: 'only your devices',
      remoteGit: 'git push / pull',
    },
    search: {
      title: 'How one search query is answered',
      desc: 'A query runs down two paths at once. FTS5 with BM25 matches the words in the query and ignores accents. Local ONNX embeddings match the meaning, and only matches with cosine similarity of 0.33 or higher count. Reciprocal rank fusion merges both rankings with 1/(60 + rank) into one list, ranked by relevance, then importance and recency.',
      caption:
        'Figure 3. The lexical path costs about 0.12 ms. The semantic path costs about 11.7 ms and sets the floor. Without the model, ranking falls back to FTS5.',
      queryTitle: 'Query',
      lexicalTitle: 'FTS5 + BM25',
      lexicalSub: 'matches your words',
      lexicalNote: 'ignores accents',
      semanticTitle: 'Embeddings',
      semanticSub: 'matches the meaning',
      semanticNote: 'cosine ≥ 0.33',
      fusionTitle: 'RRF fusion',
      fusionNote: 'Σ 1/(60 + rank)',
      resultTitle: 'Ranked results',
      resultSub: 'relevance, then importance and recency',
      resultExtra: 'limit 5',
    },
    sync: {
      title: 'Two devices share one repository without merge conflicts',
      desc: 'Device A and device B each append written operations to their own log file, log/a.jsonl and log/b.jsonl, and both push and pull against one private git repository. Because no two devices write the same file, git never has a merge conflict. Writes resolve by the highest Lamport clock and device name for each uuid, a delete writes a tombstone, identical content collapses to one uuid, and local use counts never travel.',
      caption:
        'Figure 4. Each device appends to its own log file; the local store never travels. No two devices write the same file, so git merges never conflict.',
      repoTitle: 'Private git repository',
      repoSub: 'encrypted lines, your key only',
      devA: 'Device A',
      devB: 'Device B',
      dbLocal: 'memory.db, local',
      logA: 'log/a.jsonl',
      logB: 'log/b.jsonl',
      onlyA: 'written by A only',
      onlyB: 'written by B only',
      transfer: 'push / pull',
      rules: [
        'Writes resolve by (lamport, device)',
        'A delete writes a tombstone',
        'Same content collapses to one uuid',
        'Local use counts never travel',
      ],
    },
    speedup: {
      title: 'Measured before and after timings for four paths',
      desc: 'Bars show how many times faster each path is after the changes. mem sync with no changes: 2.3 seconds before, 0.76 seconds after, 3.0 times faster. CLI hybrid search: 659 milliseconds before, 18 milliseconds after, 37 times faster. MCP recall for a warm query: 10.7 milliseconds before, 0.2 milliseconds after, 53 times faster. Hybrid search over 5,000 vectors: 21 milliseconds before, 1.4 milliseconds after, 15 times faster.',
      caption:
        'Figure 5. Medians of at least five runs against the real store and the real remote. Each row shows the time before the change and after it; the bar shows the speed-up.',
      rows: [
        { label: 'mem sync, idle', values: '2.3 s → 0.76 s', before: 2300, after: 760 },
        { label: 'CLI hybrid search', values: '659 ms → 18 ms', before: 659, after: 18 },
        { label: 'MCP warm recall', values: '10.7 ms → 0.2 ms', before: 10.7, after: 0.2 },
        { label: 'Search, 5k vectors', values: '21 ms → 1.4 ms', before: 21, after: 1.4 },
      ],
      axisNote: 'times faster (×)',
    },
    'cold-start': {
      title: 'Where cold start and query time are spent',
      desc: 'Two totals split into their parts. A cold start of about 0.5 seconds is 79 percent tokenizer build, about 400 milliseconds, and 21 percent ONNX Runtime session, about 105 milliseconds. One unique query of about 11.8 milliseconds is 99 percent query embedding, 11.7 milliseconds, and 1 percent lexical search, 0.12 milliseconds.',
      caption:
        'Figure 6. The tokenizer builds the cold start; the embedding model sets the floor for a new query.',
      axisNote: 'each bar is 100% of its own total',
      coldTitle: 'Cold start: ~0.5 s',
      coldInk: '400 ms · 79%',
      coldPart: 'Tokenizer build',
      coldRest: 'ONNX Runtime · 105 ms',
      queryTitle: 'Unique query: ~11.8 ms',
      queryInk: '11.7 ms · 99%',
      queryPart: 'Query embedding',
      queryRest: 'Lexical search · 0.12 ms',
    },
  },

  es: {
    'before-after': {
      title:
        'Antes y después: cuatro asistentes con memoria privada y luego una memoria compartida',
      desc: 'Antes, Hermes, Claude Code, Codex y Antigravity guardan cada uno su propia memoria privada, y la misma regla se copia en las cuatro. Después, los cuatro leen y escriben un único almacén agent-memory compartido en este ordenador, que se respalda cifrado en un repositorio privado de GitHub.',
      caption:
        'Figura 1. Antes, la misma regla vive en cuatro memorias privadas. Después, todos los asistentes leen y escriben un único almacén, y solo un log cifrado llega a la copia de seguridad.',
      beforeTag: 'Antes',
      beforeTitle: 'Cada asistente recuerda solo',
      afterTag: 'Después',
      afterTitle: 'Una memoria compartida para todos',
      agents: ['Hermes', 'Claude Code', 'Codex', 'Antigravity'],
      rule: 'deploy from tags',
      storeTitle: 'agent-memory',
      storeSub: 'en este ordenador',
      repoTitle: 'Repositorio privado de GitHub',
      repoSub: 'copia cifrada',
      gitLabel: 'git push / pull',
    },
    architecture: {
      title: 'Arquitectura de agent-memory',
      desc: 'Los agentes y scripts llegan a un único binario mem mediante la CLI o un servidor MCP stdio. El binario lee y escribe una base SQLite local con las entradas, un índice FTS5 y unos embeddings que se quedan en local. Cada escritura local se convierte en una operación de outbox con un uuid, un reloj Lamport y el nombre del dispositivo. El dispositivo la añade a su propio fichero de log, cifrado línea a línea con ChaCha20-Poly1305, y sincroniza ese log con un repositorio privado de GitHub cruzando el límite del dispositivo.',
      caption:
        'Figura 2. Todo salvo el log cifrado se queda en este ordenador. Solo el log cruza el límite del dispositivo, y sale ya cifrado.',
      deviceTag: 'en este ordenador',
      entryTitle: 'Agentes y scripts',
      cli: 'CLI: mem add · mem search',
      mcp: 'MCP stdio: mem mcp --agent <name>',
      binaryTitle: 'mem, un binario Rust',
      binarySub: 'CLI y MCP stdio comparten un fichero',
      dbTitle: 'memory.db',
      dbMeta: 'SQLite · WAL',
      chips: ['entradas', 'FTS5', 'embeddings'],
      chipSub: 'solo local',
      outboxTitle: 'outbox: una op por escritura',
      outboxSub: '{uuid, lamport, device}',
      logTitle: 'log/<device>.jsonl',
      logSub: 'cada línea cifrada: ChaCha20-Poly1305',
      boundary: 'límite del dispositivo',
      remoteTitle: 'Repositorio privado de GitHub',
      remoteSub: 'solo tus dispositivos',
      remoteGit: 'git push / pull',
    },
    search: {
      title: 'Cómo se responde una consulta',
      desc: 'Una consulta recorre dos caminos a la vez. FTS5 con BM25 busca las palabras de la consulta e ignora los acentos. Los embeddings ONNX locales buscan el significado, y solo cuentan las coincidencias con similitud de coseno de 0,33 o más. La fusión de rangos recíproca combina ambas listas con 1/(60 + rank) en un único ranking por relevancia, importancia y recencia.',
      caption:
        'Figura 3. El camino léxico cuesta unos 0,12 ms. El camino semántico cuesta unos 11,7 ms y marca el suelo. Sin el modelo, el ranking cae a FTS5.',
      queryTitle: 'Consulta',
      lexicalTitle: 'FTS5 + BM25',
      lexicalSub: 'busca tus palabras',
      lexicalNote: 'ignora los acentos',
      semanticTitle: 'Embeddings',
      semanticSub: 'busca el significado',
      semanticNote: 'coseno ≥ 0,33',
      fusionTitle: 'Fusión RRF',
      fusionNote: 'Σ 1/(60 + rank)',
      resultTitle: 'Resultados ordenados',
      resultSub: 'relevancia, luego importancia y recencia',
      resultExtra: 'límite 5',
    },
    sync: {
      title: 'Dos dispositivos comparten un repositorio sin conflictos de merge',
      desc: 'El dispositivo A y el dispositivo B añaden cada uno sus operaciones a su propio fichero de log, log/a.jsonl y log/b.jsonl, y ambos hacen push y pull contra un único repositorio git privado. Como ningún dispositivo escribe el fichero de otro, git nunca tiene un conflicto de merge. Las escrituras se resuelven por el reloj Lamport y el nombre de dispositivo mayores para cada uuid, un borrado deja un tombstone, el contenido idéntico se colapsa en un uuid y los contadores de uso locales nunca viajan.',
      caption:
        'Figura 4. Cada dispositivo añade a su propio log; el almacén local no viaja. Ningún dispositivo escribe el fichero de otro, así que los merges de git nunca chocan.',
      repoTitle: 'Repositorio git privado',
      repoSub: 'líneas cifradas, solo con tu clave',
      devA: 'Dispositivo A',
      devB: 'Dispositivo B',
      dbLocal: 'memory.db, local',
      logA: 'log/a.jsonl',
      logB: 'log/b.jsonl',
      onlyA: 'solo lo escribe A',
      onlyB: 'solo lo escribe B',
      transfer: 'push / pull',
      rules: [
        'Resuelve escrituras por (lamport, device)',
        'Un borrado deja un tombstone',
        'El mismo contenido se colapsa en un uuid',
        'Los contadores de uso locales no viajan',
      ],
    },
    speedup: {
      title: 'Tiempos medidos de antes y después en cuatro rutas',
      desc: 'Las barras muestran cuántas veces más rápida es cada ruta tras los cambios. mem sync sin cambios: 2,3 segundos antes, 0,76 segundos después, 3,0 veces más rápida. Búsqueda híbrida por CLI: 659 milisegundos antes, 18 milisegundos después, 37 veces más rápida. Recall MCP con consulta repetida: 10,7 milisegundos antes, 0,2 milisegundos después, 53 veces más rápida. Búsqueda híbrida con 5.000 vectores: 21 milisegundos antes, 1,4 milisegundos después, 15 veces más rápida.',
      caption:
        'Figura 5. Medianas de al menos cinco ejecuciones contra el almacén y el remoto reales. Cada fila muestra el tiempo antes y después del cambio; la barra muestra la mejora.',
      rows: [
        { label: 'mem sync, en reposo', values: '2,3 s → 0,76 s', before: 2300, after: 760 },
        { label: 'Búsqueda híbrida CLI', values: '659 ms → 18 ms', before: 659, after: 18 },
        { label: 'Recall MCP repetido', values: '10,7 ms → 0,2 ms', before: 10.7, after: 0.2 },
        { label: 'Búsqueda, 5k vectores', values: '21 ms → 1,4 ms', before: 21, after: 1.4 },
      ],
      axisNote: 'veces más rápido (×)',
    },
    'cold-start': {
      title: 'En qué se van el arranque en frío y el tiempo de consulta',
      desc: 'Dos totales divididos en sus partes. Un arranque en frío de unos 0,5 segundos es un 79 por ciento de construcción del tokenizer, unos 400 milisegundos, y un 21 por ciento de sesión de ONNX Runtime, unos 105 milisegundos. Una consulta única de unos 11,8 milisegundos es un 99 por ciento de embedding de la consulta, 11,7 milisegundos, y un 1 por ciento de búsqueda léxica, 0,12 milisegundos.',
      caption:
        'Figura 6. El tokenizer construye el arranque en frío; el modelo de embeddings marca el suelo de una consulta nueva.',
      axisNote: 'cada barra es el 100% de su propio total',
      coldTitle: 'Arranque en frío: ~0,5 s',
      coldInk: '400 ms · 79%',
      coldPart: 'Build del tokenizer',
      coldRest: 'ONNX Runtime · 105 ms',
      queryTitle: 'Consulta única: ~11,8 ms',
      queryInk: '11,7 ms · 99%',
      queryPart: 'Embedding',
      queryRest: 'Búsqueda léxica · 0,12 ms',
    },
  },

  de: {
    'before-after': {
      title:
        'Vorher und nachher: vier Assistenten mit eigenem Speicher, dann ein gemeinsamer Speicher',
      desc: 'Vorher halten Hermes, Claude Code, Codex und Antigravity jeweils einen eigenen privaten Speicher, und dieselbe Regel ist in allen vier kopiert. Nachher lesen und schreiben alle vier einen gemeinsamen agent-memory-Speicher auf diesem Rechner, der verschlüsselt in ein privates GitHub-Repository gesichert wird.',
      caption:
        'Abbildung 1. Vorher lebt dieselbe Regel in vier privaten Speichern. Nachher lesen und schreiben alle Assistenten einen gemeinsamen Speicher, und nur ein verschlüsseltes Log erreicht die Sicherung.',
      beforeTag: 'Vorher',
      beforeTitle: 'Jeder Assistent merkt sich allein',
      afterTag: 'Nachher',
      afterTitle: 'Ein gemeinsamer Speicher für alle',
      agents: ['Hermes', 'Claude Code', 'Codex', 'Antigravity'],
      rule: 'deploy from tags',
      storeTitle: 'agent-memory',
      storeSub: 'auf diesem Rechner',
      repoTitle: 'Privates GitHub-Repository',
      repoSub: 'verschlüsselte Sicherung',
      gitLabel: 'git push / pull',
    },
    architecture: {
      title: 'Architektur von agent-memory',
      desc: 'Agenten und Skripte erreichen ein einzelnes mem-Binary über die CLI oder einen MCP-stdio-Server. Das Binary liest und schreibt eine lokale SQLite-Datenbank mit Einträgen, einem FTS5-Index und Embeddings, die lokal bleiben. Jedes lokale Schreiben wird zu einer Outbox-Operation mit uuid, Lamport-Uhr und Gerätename. Das Gerät hängt sie an seine eigene Logdatei an, Zeile für Zeile mit ChaCha20-Poly1305 verschlüsselt, und synchronisiert dieses Log über die Gerätegrenze hinweg mit einem privaten GitHub-Repository.',
      caption:
        'Abbildung 2. Alles außer dem verschlüsselten Log bleibt auf diesem Rechner. Nur das Log überquert die Gerätegrenze, und es ist schon verschlüsselt.',
      deviceTag: 'auf diesem Rechner',
      entryTitle: 'Agenten und Skripte',
      cli: 'CLI: mem add · mem search',
      mcp: 'MCP stdio: mem mcp --agent <name>',
      binaryTitle: 'mem, ein Rust-Binary',
      binarySub: 'CLI und MCP stdio teilen eine Datei',
      dbTitle: 'memory.db',
      dbMeta: 'SQLite · WAL',
      chips: ['Einträge', 'FTS5', 'Embeddings'],
      chipSub: 'bleibt lokal',
      outboxTitle: 'Outbox: eine Op pro Schreiben',
      outboxSub: '{uuid, lamport, device}',
      logTitle: 'log/<device>.jsonl',
      logSub: 'jede Zeile verschlüsselt: ChaCha20-Poly1305',
      boundary: 'Gerätegrenze',
      remoteTitle: 'Privates GitHub-Repository',
      remoteSub: 'nur deine Geräte',
      remoteGit: 'git push / pull',
    },
    search: {
      title: 'Wie eine Suchanfrage beantwortet wird',
      desc: 'Eine Anfrage läuft zwei Wege gleichzeitig. FTS5 mit BM25 findet die Wörter der Anfrage und ignoriert Akzente. Lokale ONNX-Embeddings finden die Bedeutung, und nur Treffer mit einer Kosinus-Ähnlichkeit von 0,33 oder mehr zählen. Reciprocal Rank Fusion führt beide Ranglisten mit 1/(60 + rank) zu einer Liste zusammen, sortiert nach Relevanz, dann Wichtigkeit und Aktualität.',
      caption:
        'Abbildung 3. Der lexikalische Weg kostet etwa 0,12 ms. Der semantische Weg kostet etwa 11,7 ms und legt die Untergrenze fest. Ohne Modell fällt das Ranking auf FTS5 zurück.',
      queryTitle: 'Anfrage',
      lexicalTitle: 'FTS5 + BM25',
      lexicalSub: 'findet deine Wörter',
      lexicalNote: 'ignoriert Akzente',
      semanticTitle: 'Embeddings',
      semanticSub: 'findet die Bedeutung',
      semanticNote: 'Kosinus ≥ 0,33',
      fusionTitle: 'RRF-Fusion',
      fusionNote: 'Σ 1/(60 + rank)',
      resultTitle: 'Sortierte Treffer',
      resultSub: 'Relevanz, dann Wichtigkeit und Aktualität',
      resultExtra: 'Limit 5',
    },
    sync: {
      title: 'Zwei Geräte teilen ein Repository ohne Merge-Konflikte',
      desc: 'Gerät A und Gerät B hängen ihre Operationen jeweils an die eigene Logdatei an, log/a.jsonl und log/b.jsonl, und beide pushen und pullen gegen ein privates git-Repository. Weil kein Gerät in die Datei eines anderen schreibt, hat git nie einen Merge-Konflikt. Schreibvorgänge werden pro uuid über die höchste Lamport-Uhr und den Gerätenamen aufgelöst, ein Löschen hinterlässt einen Tombstone, identischer Inhalt fällt auf eine uuid zusammen, und lokale Nutzungszähler wandern nie mit.',
      caption:
        'Abbildung 4. Jedes Gerät hängt an seine eigene Logdatei an; der lokale Speicher wandert nicht. Kein Gerät schreibt in die Datei eines anderen, daher kollidieren git-Merges nie.',
      repoTitle: 'Privates git-Repository',
      repoSub: 'verschlüsselte Zeilen, dein Schlüssel',
      devA: 'Gerät A',
      devB: 'Gerät B',
      dbLocal: 'memory.db, lokal',
      logA: 'log/a.jsonl',
      logB: 'log/b.jsonl',
      onlyA: 'nur A schreibt hier',
      onlyB: 'nur B schreibt hier',
      transfer: 'push / pull',
      rules: [
        'Schreiben löst auf über (lamport, device)',
        'Ein Löschen schreibt einen Tombstone',
        'Gleicher Inhalt fällt auf eine uuid zusammen',
        'Lokale Nutzungszähler wandern nicht mit',
      ],
    },
    speedup: {
      title: 'Gemessene Zeiten vorher und nachher für vier Pfade',
      desc: 'Die Balken zeigen, wie viel schneller jeder Pfad nach den Änderungen ist. mem sync ohne Änderungen: 2,3 Sekunden vorher, 0,76 Sekunden nachher, 3,0-mal schneller. Hybridsuche per CLI: 659 Millisekunden vorher, 18 Millisekunden nachher, 37-mal schneller. MCP-Recall bei wiederholter Anfrage: 10,7 Millisekunden vorher, 0,2 Millisekunden nachher, 53-mal schneller. Hybridsuche mit 5.000 Vektoren: 21 Millisekunden vorher, 1,4 Millisekunden nachher, 15-mal schneller.',
      caption:
        'Abbildung 5. Mediane aus mindestens fünf Läufen gegen den echten Speicher und das echte Remote. Jede Zeile zeigt die Zeit vorher und nachher; der Balken zeigt die Beschleunigung.',
      rows: [
        { label: 'mem sync, ohne Änderung', values: '2,3 s → 0,76 s', before: 2300, after: 760 },
        { label: 'Hybridsuche per CLI', values: '659 ms → 18 ms', before: 659, after: 18 },
        { label: 'MCP-Recall, warm', values: '10,7 ms → 0,2 ms', before: 10.7, after: 0.2 },
        { label: 'Suche, 5k Vektoren', values: '21 ms → 1,4 ms', before: 21, after: 1.4 },
      ],
      axisNote: 'mal schneller (×)',
    },
    'cold-start': {
      title: 'Wohin Kaltstart und Abfragezeit gehen',
      desc: 'Zwei Summen, in ihre Teile zerlegt. Ein Kaltstart von etwa 0,5 Sekunden besteht zu 79 Prozent aus dem Aufbau des Tokenizers, etwa 400 Millisekunden, und zu 21 Prozent aus der ONNX-Runtime-Sitzung, etwa 105 Millisekunden. Eine einmalige Abfrage von etwa 11,8 Millisekunden besteht zu 99 Prozent aus dem Query-Embedding, 11,7 Millisekunden, und zu 1 Prozent aus lexikalischer Suche, 0,12 Millisekunden.',
      caption:
        'Abbildung 6. Der Tokenizer baut den Kaltstart auf; das Embedding-Modell legt die Untergrenze einer neuen Abfrage fest.',
      axisNote: 'jeder Balken ist 100 % seiner eigenen Summe',
      coldTitle: 'Kaltstart: ~0,5 s',
      coldInk: '400 ms · 79%',
      coldPart: 'Tokenizer-Build',
      coldRest: 'ONNX Runtime · 105 ms',
      queryTitle: 'Einmalige Abfrage: ~11,8 ms',
      queryInk: '11,7 ms · 99%',
      queryPart: 'Query-Embedding',
      queryRest: 'Suche · 0,12 ms',
    },
  },
};

const MUTED = 'var(--fg-muted)';
const SUB = 'var(--fg-secondary)';
const BORDER = 'var(--border-strong)';

function ratioLabel(before, after, lang) {
  const ratio = before / after;
  const value = ratio >= 10 ? String(Math.round(ratio)) : ratio.toFixed(1);
  return `${lang === 'es' ? value.replace('.', ',') : value}×`;
}

// ---------------------------------------------------------------------------
// Figure 1: before / after for non-technical readers
// ---------------------------------------------------------------------------
function beforeAfter(c, lang) {
  const id = 'before-after';
  const marker = `am-${lang}-${id}-arrow`;
  const rows = [0, 38, 76, 114];
  const parts = [];

  const nameX = 16;
  const boxX = 204;
  const boxW = W - 16 - boxX;
  const boxInner = boxW - 32;

  // Panel A: each assistant keeps a private memory
  const aTop = 0;
  const aH = 264;
  parts.push(
    rect({ x: 1, y: aTop + 1, w: W - 2, h: aH - 2, fill: 'none', stroke: 'var(--border)' }),
  );
  parts.push(text({ x: nameX, y: aTop + 40, s: c.beforeTag, size: 24, fill: MUTED, mono: true }));
  parts.push(
    text({ x: nameX, y: aTop + 78, s: c.beforeTitle, size: 26, weight: 600, maxWidth: W - 32 }),
  );
  c.agents.forEach((agent, i) => {
    const cy = aTop + 122 + rows[i];
    parts.push(
      text({ x: nameX, y: cy + 9, s: agent, size: 26, weight: 600, maxWidth: boxX - nameX - 8 }),
    );
    const nameW = estimateTextWidth(agent, 26, { weight: 600 });
    parts.push(
      line({
        x1: nameX + nameW + 10,
        y1: cy,
        x2: boxX - 4,
        y2: cy,
        stroke: BORDER,
        sw: 1,
        dash: '3 5',
      }),
    );
    parts.push(
      rect({ x: boxX, y: cy - 16, w: boxW, h: 32, fill: 'var(--bg-subtle)', stroke: BORDER }),
    );
    parts.push(
      text({
        x: boxX + boxW / 2,
        y: cy + 8,
        s: c.rule,
        size: 24,
        mono: true,
        fill: SUB,
        anchor: 'middle',
        maxWidth: boxInner,
      }),
    );
  });

  // Panel B: one shared store, backed up encrypted
  const bTop = 282;
  const bH = 352;
  parts.push(
    rect({ x: 1, y: bTop + 1, w: W - 2, h: bH - 2, fill: 'none', stroke: 'var(--border)' }),
  );
  parts.push(
    text({ x: nameX, y: bTop + 40, s: c.afterTag, size: 24, fill: 'var(--accent)', mono: true }),
  );
  parts.push(
    text({ x: nameX, y: bTop + 78, s: c.afterTitle, size: 26, weight: 600, maxWidth: W - 32 }),
  );

  const storeTop = bTop + 100;
  const storeBottom = storeTop + 148;
  c.agents.forEach((agent, i) => {
    const cy = storeTop + 18 + rows[i];
    parts.push(
      text({ x: nameX, y: cy + 9, s: agent, size: 26, weight: 600, maxWidth: boxX - nameX - 8 }),
    );
    const nameW = estimateTextWidth(agent, 26, { weight: 600 });
    parts.push(
      path({
        d: linkHorizontal()({
          source: [nameX + nameW + 10, cy],
          target: [boxX - 2, cy],
        }),
        stroke: BORDER,
        sw: 1.5,
      }),
    );
  });

  parts.push(
    rect({
      x: boxX,
      y: storeTop,
      w: boxW,
      h: 148,
      fill: 'var(--accent-tint)',
      stroke: 'var(--accent)',
    }),
  );
  parts.push(
    text({
      x: boxX + 16,
      y: storeTop + 42,
      s: c.storeTitle,
      size: 26,
      weight: 600,
      maxWidth: boxInner,
    }),
  );
  parts.push(
    text({
      x: boxX + 16,
      y: storeTop + 82,
      s: c.rule,
      size: 24,
      mono: true,
      fill: SUB,
      maxWidth: boxInner,
    }),
  );
  parts.push(
    text({
      x: boxX + 16,
      y: storeTop + 118,
      s: c.storeSub,
      size: 24,
      fill: MUTED,
      maxWidth: boxInner,
    }),
  );

  // Backup arrow (push and pull) and the repository
  const arrowX = boxX + boxW / 2;
  parts.push(
    line({
      x1: arrowX,
      y1: storeBottom,
      x2: arrowX,
      y2: storeBottom + 26,
      stroke: 'var(--accent)',
      markerStart: marker,
      markerEnd: marker,
    }),
  );
  const repoTop = storeBottom + 28;
  parts.push(
    rect({ x: 16, y: repoTop, w: W - 32, h: 66, fill: 'var(--bg-panel)', stroke: BORDER }),
  );
  parts.push(
    text({ x: 32, y: repoTop + 28, s: c.repoTitle, size: 26, weight: 600, maxWidth: W - 64 }),
  );
  parts.push(text({ x: 32, y: repoTop + 56, s: c.repoSub, size: 24, fill: MUTED, maxWidth: 300 }));
  parts.push(
    text({
      x: W - 32,
      y: repoTop + 56,
      s: c.gitLabel,
      size: 24,
      mono: true,
      fill: MUTED,
      anchor: 'end',
    }),
  );

  return {
    id,
    width: W,
    height: bTop + bH,
    title: c.title,
    desc: esc(c.desc),
    caption: c.caption,
    defs: arrowMarker(marker, 'var(--accent)'),
    body: parts.join('\n'),
  };
}

// ---------------------------------------------------------------------------
// Figure 2: architecture
// ---------------------------------------------------------------------------
function architecture(c, lang) {
  const id = 'architecture';
  const marker = `am-${lang}-${id}-arrow`;
  const accentMarker = `${marker}-accent`;
  const parts = [];
  const x0 = 16;
  const boxW = W - 32;
  const inner = boxW - 32;
  const cx = 280;

  parts.push(rect({ x: 0, y: 0, w: W, h: 588, fill: 'var(--bg-subtle)', stroke: 'none' }));
  parts.push(text({ x: x0, y: 32, s: c.deviceTag, size: 24, mono: true, fill: MUTED }));

  // Entry box
  parts.push(rect({ x: x0, y: 44, w: boxW, h: 92, fill: 'var(--bg-panel)', stroke: BORDER }));
  parts.push(text({ x: x0 + 16, y: 76, s: c.entryTitle, size: 26, weight: 600, maxWidth: inner }));
  parts.push(
    text({ x: x0 + 16, y: 105, s: c.cli, size: 24, mono: true, fill: SUB, maxWidth: inner }),
  );
  parts.push(
    text({ x: x0 + 16, y: 130, s: c.mcp, size: 24, mono: true, fill: SUB, maxWidth: inner }),
  );
  parts.push(line({ x1: cx, y1: 136, x2: cx, y2: 154, markerEnd: marker }));

  // Binary
  parts.push(rect({ x: x0, y: 156, w: boxW, h: 74, fill: 'var(--bg-panel)', stroke: BORDER }));
  parts.push(
    text({ x: x0 + 16, y: 188, s: c.binaryTitle, size: 26, weight: 600, maxWidth: inner }),
  );
  parts.push(text({ x: x0 + 16, y: 218, s: c.binarySub, size: 24, fill: SUB, maxWidth: inner }));
  parts.push(line({ x1: cx, y1: 230, x2: cx, y2: 248, markerEnd: marker }));

  // Store with its three parts
  parts.push(rect({ x: x0, y: 250, w: boxW, h: 122, fill: 'var(--bg-panel)', stroke: BORDER }));
  parts.push(
    text({ x: x0 + 16, y: 283, s: c.dbTitle, size: 26, weight: 600, mono: true, maxWidth: inner }),
  );
  parts.push(
    text({ x: W - x0 - 16, y: 282, s: c.dbMeta, size: 24, mono: true, fill: MUTED, anchor: 'end' }),
  );
  const chipW = 160;
  c.chips.forEach((chip, i) => {
    const chipX = x0 + 16 + i * (chipW + 8);
    const isLast = i === c.chips.length - 1;
    parts.push(rect({ x: chipX, y: 300, w: chipW, h: 60, fill: 'var(--bg)', stroke: BORDER }));
    parts.push(
      text({
        x: chipX + chipW / 2,
        y: isLast ? 328 : 336,
        s: chip,
        size: 24,
        weight: 600,
        anchor: 'middle',
        maxWidth: chipW - 16,
      }),
    );
    if (isLast) {
      parts.push(
        text({
          x: chipX + chipW / 2,
          y: 351,
          s: c.chipSub,
          size: 24,
          fill: MUTED,
          anchor: 'middle',
          maxWidth: chipW - 16,
        }),
      );
    }
  });
  parts.push(line({ x1: cx, y1: 372, x2: cx, y2: 390, markerEnd: marker }));

  // Outbox
  parts.push(rect({ x: x0, y: 392, w: boxW, h: 70, fill: 'var(--bg-panel)', stroke: BORDER }));
  parts.push(
    text({ x: x0 + 16, y: 422, s: c.outboxTitle, size: 26, weight: 600, maxWidth: inner }),
  );
  parts.push(
    text({ x: x0 + 16, y: 450, s: c.outboxSub, size: 24, mono: true, fill: SUB, maxWidth: inner }),
  );
  parts.push(line({ x1: cx, y1: 462, x2: cx, y2: 480, markerEnd: marker }));

  // Device log
  parts.push(rect({ x: x0, y: 482, w: boxW, h: 86, fill: 'var(--bg-panel)', stroke: BORDER }));
  parts.push(
    text({ x: x0 + 16, y: 514, s: c.logTitle, size: 26, weight: 600, mono: true, maxWidth: inner }),
  );
  parts.push(text({ x: x0 + 16, y: 544, s: c.logSub, size: 24, fill: SUB, maxWidth: inner }));

  // Device boundary crossed by the sync arrow
  parts.push(text({ x: x0, y: 614, s: c.boundary, size: 24, mono: true, fill: MUTED }));
  parts.push(line({ x1: 0, y1: 624, x2: W, y2: 624, stroke: BORDER, sw: 1.5, dash: '6 6' }));
  parts.push(
    line({ x1: cx, y1: 588, x2: cx, y2: 642, stroke: 'var(--accent)', markerEnd: accentMarker }),
  );

  // Remote
  parts.push(rect({ x: x0, y: 646, w: boxW, h: 84, fill: 'var(--bg-panel)', stroke: BORDER }));
  parts.push(
    text({ x: x0 + 16, y: 678, s: c.remoteTitle, size: 26, weight: 600, maxWidth: inner }),
  );
  parts.push(text({ x: x0 + 16, y: 706, s: c.remoteSub, size: 24, fill: MUTED, maxWidth: 300 }));
  parts.push(
    text({
      x: W - x0 - 16,
      y: 706,
      s: c.remoteGit,
      size: 24,
      mono: true,
      fill: MUTED,
      anchor: 'end',
    }),
  );

  return {
    id,
    width: W,
    height: 740,
    title: c.title,
    desc: esc(c.desc),
    caption: c.caption,
    defs: arrowMarker(marker, BORDER) + arrowMarker(accentMarker, 'var(--accent)'),
    body: parts.join('\n'),
  };
}

// ---------------------------------------------------------------------------
// Figure 3: hybrid search
// ---------------------------------------------------------------------------
function search(c, lang) {
  const id = 'search';
  const marker = `am-${lang}-${id}-arrow`;
  const parts = [];

  // Query node
  parts.push(rect({ x: 150, y: 0, w: 260, h: 52, fill: 'var(--bg-panel)', stroke: BORDER }));
  parts.push(
    text({
      x: 280,
      y: 34,
      s: c.queryTitle,
      size: 26,
      weight: 600,
      anchor: 'middle',
      maxWidth: 236,
    }),
  );

  // Two lanes
  const laneY = 96;
  const laneH = 112;
  const lanes = [
    { x: 12, cx: 142, from: 240, title: c.lexicalTitle, sub: c.lexicalSub, note: c.lexicalNote },
    {
      x: 288,
      cx: 418,
      from: 320,
      title: c.semanticTitle,
      sub: c.semanticSub,
      note: c.semanticNote,
    },
  ];
  lanes.forEach((lane) => {
    parts.push(
      path({
        d: linkVertical()({ source: [lane.from, 52], target: [lane.cx, laneY - 2] }),
        stroke: BORDER,
        markerEnd: marker,
      }),
    );
    parts.push(
      rect({ x: lane.x, y: laneY, w: 260, h: laneH, fill: 'var(--bg-panel)', stroke: BORDER }),
    );
    parts.push(
      text({ x: lane.x + 16, y: laneY + 36, s: lane.title, size: 26, weight: 600, maxWidth: 228 }),
    );
    parts.push(
      text({ x: lane.x + 16, y: laneY + 68, s: lane.sub, size: 24, fill: SUB, maxWidth: 228 }),
    );
    parts.push(
      text({ x: lane.x + 16, y: laneY + 96, s: lane.note, size: 24, fill: MUTED, maxWidth: 228 }),
    );
  });

  // Fusion node
  const fuseY = 252;
  lanes.forEach((lane, i) => {
    parts.push(
      path({
        d: linkVertical()({
          source: [lane.cx, laneY + laneH],
          target: [i === 0 ? 220 : 340, fuseY - 2],
        }),
        stroke: BORDER,
        markerEnd: marker,
      }),
    );
  });
  parts.push(rect({ x: 130, y: fuseY, w: 300, h: 76, fill: 'var(--bg-panel)', stroke: BORDER }));
  parts.push(
    text({
      x: 280,
      y: fuseY + 34,
      s: c.fusionTitle,
      size: 26,
      weight: 600,
      anchor: 'middle',
      maxWidth: 228,
    }),
  );
  parts.push(
    text({
      x: 280,
      y: fuseY + 64,
      s: c.fusionNote,
      size: 24,
      mono: true,
      fill: SUB,
      anchor: 'middle',
      maxWidth: 268,
    }),
  );
  parts.push(line({ x1: 280, y1: fuseY + 76, x2: 280, y2: 360, markerEnd: marker }));

  // Result list
  const resY = 362;
  parts.push(rect({ x: 12, y: resY, w: W - 24, h: 92, fill: 'var(--bg-panel)', stroke: BORDER }));
  parts.push(text({ x: 28, y: resY + 36, s: c.resultTitle, size: 26, weight: 600, maxWidth: 400 }));
  parts.push(text({ x: 28, y: resY + 68, s: c.resultSub, size: 24, fill: SUB, maxWidth: 500 }));
  parts.push(
    text({
      x: W - 28,
      y: resY + 36,
      s: c.resultExtra,
      size: 24,
      mono: true,
      fill: MUTED,
      anchor: 'end',
    }),
  );

  return {
    id,
    width: W,
    height: resY + 92,
    title: c.title,
    desc: esc(c.desc),
    caption: c.caption,
    defs: arrowMarker(marker, BORDER),
    body: parts.join('\n'),
  };
}

// ---------------------------------------------------------------------------
// Figure 4: two devices, one repository
// ---------------------------------------------------------------------------
function sync(c, lang) {
  const id = 'sync';
  const marker = `am-${lang}-${id}-arrow`;
  const parts = [];

  parts.push(rect({ x: 12, y: 0, w: W - 24, h: 76, fill: 'var(--bg-panel)', stroke: BORDER }));
  parts.push(text({ x: 28, y: 34, s: c.repoTitle, size: 26, weight: 600, maxWidth: 504 }));
  parts.push(text({ x: 28, y: 62, s: c.repoSub, size: 24, fill: MUTED, maxWidth: 504 }));

  const devices = [
    { x: 12, cx: 142, title: c.devA, log: c.logA, only: c.onlyA },
    { x: 288, cx: 418, title: c.devB, log: c.logB, only: c.onlyB },
  ];
  devices.forEach((d) => {
    parts.push(rect({ x: d.x, y: 104, w: 260, h: 172, fill: 'var(--bg-subtle)', stroke: BORDER }));
    parts.push(
      line({ x1: d.cx, y1: 104, x2: d.cx, y2: 80, markerStart: marker, markerEnd: marker }),
    );
    parts.push(text({ x: d.x + 16, y: 140, s: d.title, size: 26, weight: 600, maxWidth: 228 }));
    parts.push(text({ x: d.x + 16, y: 168, s: c.dbLocal, size: 24, fill: MUTED, maxWidth: 228 }));
    parts.push(
      rect({ x: d.x + 16, y: 186, w: 228, h: 72, fill: 'var(--bg-panel)', stroke: BORDER }),
    );
    parts.push(
      text({ x: d.x + 32, y: 218, s: d.log, size: 26, weight: 600, mono: true, maxWidth: 204 }),
    );
    parts.push(text({ x: d.x + 32, y: 246, s: d.only, size: 24, fill: MUTED, maxWidth: 204 }));
    parts.push(text({ x: d.cx + 16, y: 96, s: c.transfer, size: 24, fill: MUTED, maxWidth: 150 }));
  });

  parts.push(line({ x1: 12, y1: 300, x2: W - 12, y2: 300, stroke: 'var(--border)', sw: 1 }));

  c.rules.forEach((rule, i) => {
    const y = 336 + i * 36;
    parts.push(
      text({ x: 12, y, s: String(i + 1).padStart(2, '0'), size: 24, mono: true, fill: MUTED }),
    );
    parts.push(text({ x: 56, y, s: rule, size: 24, fill: SUB, maxWidth: 492 }));
  });

  return {
    id,
    width: W,
    height: 336 + 3 * 36 + 26,
    title: c.title,
    desc: esc(c.desc),
    caption: c.caption,
    defs: arrowMarker(marker, BORDER),
    body: parts.join('\n'),
  };
}

// ---------------------------------------------------------------------------
// Figure 5: speed-up bars (d3-scale for the axis and its ticks)
// ---------------------------------------------------------------------------
function speedup(c, lang) {
  const id = 'speedup';
  const labelSize = 24;
  const labelCol =
    Math.ceil(
      Math.max(
        ...c.rows.map((r) =>
          Math.max(
            estimateTextWidth(r.label, labelSize, { weight: 600 }),
            estimateTextWidth(r.values, 24, { mono: true }),
          ),
        ),
      ),
    ) + 6;
  const plotX = labelCol + 24;
  const plotRight = W - 64;
  const plotW = plotRight - plotX;

  const maxRatio = Math.max(...c.rows.map((r) => r.before / r.after));
  const axisMax = Math.ceil(maxRatio / 10) * 10;
  const x = scaleLinear().domain([0, axisMax]).range([0, plotW]);
  const ticks = x.ticks(6);

  const rowH = 84;
  const topPad = 6;
  const barTop = 12;
  const barH = 22;
  const axisY = topPad + c.rows.length * rowH - 10;
  const parts = [];

  // Gridlines and axis first, so bars and labels sit on top of them.
  ticks.forEach((t) => {
    const gx = plotX + x(t);
    parts.push(
      line({ x1: gx, y1: 2, x2: gx, y2: axisY, stroke: 'var(--border)', sw: 1, dash: '3 5' }),
    );
  });
  parts.push(line({ x1: plotX, y1: axisY, x2: plotRight, y2: axisY, stroke: BORDER, sw: 1.5 }));
  ticks.forEach((t) => {
    const gx = plotX + x(t);
    parts.push(
      text({ x: gx, y: axisY + 28, s: String(t), size: 24, fill: MUTED, anchor: 'middle' }),
    );
  });

  c.rows.forEach((row, i) => {
    const top = topPad + i * rowH;
    parts.push(
      text({ x: 0, y: top + 20, s: row.label, size: labelSize, weight: 600, maxWidth: labelCol }),
    );
    parts.push(
      text({
        x: 0,
        y: top + 48,
        s: row.values,
        size: 24,
        mono: true,
        fill: MUTED,
        maxWidth: labelCol,
      }),
    );
    const ratio = ratioLabel(row.before, row.after, lang);
    const ratioW = estimateTextWidth(ratio, 24, { weight: 600 });
    const w = x(row.before / row.after);
    parts.push(
      rect({
        x: plotX,
        y: top + barTop,
        w,
        h: barH,
        fill: 'var(--accent)',
        stroke: 'var(--accent)',
        rx: 3,
      }),
    );
    // Label sits outside the bar, on a small patch that hides the gridline behind it.
    parts.push(
      rect({
        x: plotX + w + 4,
        y: top + barTop - 4,
        w: ratioW + 12,
        h: barH + 8,
        fill: 'var(--bg)',
        stroke: null,
        rx: 3,
      }),
    );
    parts.push(
      text({
        x: plotX + w + 10,
        y: top + barTop + 18,
        s: ratio,
        size: 24,
        weight: 600,
        fill: 'var(--fg)',
      }),
    );
  });

  parts.push(
    text({ x: plotX, y: axisY + 66, s: c.axisNote, size: 24, fill: MUTED, maxWidth: W - plotX }),
  );

  return {
    id,
    width: W,
    height: axisY + 84,
    title: c.title,
    desc: esc(c.desc),
    caption: c.caption,
    body: parts.join('\n'),
  };
}

// ---------------------------------------------------------------------------
// Figure 6: cold start and query time, split into parts
// ---------------------------------------------------------------------------
function coldStart(c) {
  const id = 'cold-start';
  const parts = [];
  const barH = 56;
  const swatch = 14;
  // Headroom above the first title so ascenders stay inside the viewBox.
  const padTop = 10;
  // The estimator is measured against the shipped fonts and runs ~3% narrow;
  // the right legend is anchored to the edge anyway, this only places its swatch.
  const restScale = 1.04;

  const row = ({ top, title, ink, part, rest, split }) => {
    parts.push(text({ x: 0, y: top + 22, s: title, size: 26, weight: 600, maxWidth: W }));
    const y = top + 36;
    const leftW = W * split;
    parts.push(rect({ x: 0, y, w: leftW, h: barH, fill: 'var(--accent)', stroke: BORDER }));
    parts.push(
      rect({ x: leftW, y, w: W - leftW, h: barH, fill: 'var(--bg-hover)', stroke: BORDER }),
    );
    parts.push(
      text({
        x: 16,
        y: y + 36,
        s: ink,
        size: 24,
        mono: true,
        fill: 'var(--accent-ink)',
        maxWidth: leftW - 32,
      }),
    );
    // Legend row: one swatch per segment, so each label maps to its colour.
    // The right label is end-anchored at the right edge so a long translation
    // can never run past the viewBox; the left label gets the space that is
    // left, and the estimator flags copy that does not fit.
    const labelY = y + barH + 30;
    const restX = W - estimateTextWidth(rest, 24) * restScale;
    parts.push(
      rect({ x: 0, y: labelY - 13, w: swatch, h: swatch, fill: 'var(--accent)', stroke: BORDER }),
    );
    parts.push(
      text({
        x: swatch + 8,
        y: labelY,
        s: part,
        size: 24,
        fill: SUB,
        maxWidth: restX - swatch - 8 - 20,
      }),
    );
    parts.push(
      rect({
        x: restX - swatch - 8,
        y: labelY - 13,
        w: swatch,
        h: swatch,
        fill: 'var(--bg-hover)',
        stroke: BORDER,
      }),
    );
    parts.push(text({ x: W, y: labelY, s: rest, size: 24, fill: MUTED, anchor: 'end' }));
  };

  row({
    top: padTop,
    title: c.coldTitle,
    ink: c.coldInk,
    part: c.coldPart,
    rest: c.coldRest,
    split: 400 / 505,
  });
  row({
    top: padTop + 152,
    title: c.queryTitle,
    ink: c.queryInk,
    part: c.queryPart,
    rest: c.queryRest,
    split: 11.7 / 11.82,
  });

  parts.push(
    text({
      // 1 unit of left inset keeps the 'j' overhang of the German note inside
      // the viewBox.
      x: 1,
      y: padTop + 152 + 36 + barH + 44 + 26,
      s: c.axisNote,
      size: 24,
      fill: MUTED,
      maxWidth: W - 1,
    }),
  );

  return {
    id,
    width: W,
    height: padTop + 152 + 36 + barH + 44 + 44,
    title: c.title,
    desc: esc(c.desc),
    caption: c.caption,
    body: parts.join('\n'),
  };
}

const BUILDERS = {
  'before-after': beforeAfter,
  architecture,
  search,
  sync,
  speedup,
  'cold-start': coldStart,
};

export const FIGURE_IDS = Object.keys(BUILDERS);
export const LANGS = ['en', 'es', 'de'];

export function renderFigure(figureId, lang) {
  const builder = BUILDERS[figureId];
  const copy = COPY[lang]?.[figureId];
  if (!builder || !copy) {
    throw new Error(`Unknown figure "${figureId}" for language "${lang}"`);
  }
  const spec = builder(copy, lang);
  // Fail the build when a label no longer fits its box, instead of shipping a
  // figure with clipped text.
  const overflows = collectWarnings();
  if (overflows.length > 0) {
    throw new Error(`Figure "${figureId}" (${lang}) overflows:\n${overflows.join('\n')}`);
  }
  return figure({
    id: spec.id,
    lang,
    width: spec.width,
    height: spec.height,
    title: spec.title,
    desc: spec.desc,
    caption: spec.caption,
    defs: spec.defs ?? '',
    body: spec.body,
  });
}

// ---------------------------------------------------------------------------
// Local preview: node scripts/figures/agent-memory.mjs [out-file]
// ---------------------------------------------------------------------------
if (import.meta.url === `file://${process.argv[1]}`) {
  const { writeFileSync } = await import('node:fs');
  const out = process.argv[2] ?? 'figures-preview.html';
  const sections = [];
  for (const lang of LANGS) {
    for (const id of FIGURE_IDS) {
      sections.push(`<h2>${lang} · ${id}</h2><div class="fig">${renderFigure(id, lang)}</div>`);
    }
  }
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>agent-memory figures</title>
<style>
body{--bg:#f5f6f7;--bg-panel:#fff;--bg-subtle:#eceff2;--bg-hover:#e3e8ed;--fg:#101418;--fg-secondary:#2c353f;--fg-muted:#4b5662;--border:#d4dae0;--border-strong:#6d7a88;--accent:#945600;--accent-ink:#fff;--accent-tint:rgba(148,86,0,.08);--font-body:"Public Sans",system-ui,sans-serif;--font-mono:"JetBrains Mono",ui-monospace,monospace;color-scheme:light}
body:has(#dark:checked){--bg:#090b0d;--bg-panel:#13171c;--bg-subtle:#1a2027;--bg-hover:#212830;--fg:#eef1f3;--fg-secondary:#cdd5dc;--fg-muted:#9aa5b0;--border:#252c34;--border-strong:#5d6a79;--accent:#e5a93b;--accent-ink:#120e05;--accent-tint:rgba(229,169,59,.13);color-scheme:dark}
body{margin:0;padding:24px;background:var(--bg);color:var(--fg);font-family:var(--font-body)}
h2{font-family:var(--font-mono);font-size:14px;color:var(--fg-muted);margin:32px 0 8px}
.fig{width:min(736px,100%)}
figure{margin:0}
figure svg{display:block;width:100%;height:auto}
figure svg text{font-family:var(--font-body)}
figure svg text.mono{font-family:var(--font-mono)}
figcaption{margin-top:8px;font-family:var(--font-mono);font-size:12px;color:var(--fg-muted)}
</style></head><body>
<input type="radio" name="t" id="dark" checked><label for="dark">dark</label>
<input type="radio" name="t" id="light"><label for="light">light</label>
<div id="sheet">${sections.join('\n')}</div>
</body></html>`;
  writeFileSync(out, html);
  console.log(`wrote ${out}`);
}
