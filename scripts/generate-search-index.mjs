/**
 * generate-search-index.mjs
 *
 * Bygger `public/data/search-index.json`, den delen av søket som ikke kan leses
 * ut av listene appen allerede har:
 *
 *  - mellomtitlene i hver artikkel
 *  - en ordliste over brødteksten (ord -> artikler), så «guillotin» finner
 *    artikkelen om revolusjonen selv om ordet ikke står i tittelen
 *  - sakene i Historisk detektiv og tidsreisene, som ikke står i manifestet
 *
 * Alt annet (artikler, verktøy, spill, personer, begreper) settes sammen i
 * nettleseren, se `src/features/search/items.ts`. Fila lages ved hver `dev` og
 * `build` og ligger derfor ikke i git.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { collectArticleFiles } from './lib/article-corpus.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = path.join(ROOT, 'public/content');
const OUT_FILE = path.join(ROOT, 'public/data/search-index.json');

// Felter som ikke er tekst eleven leser.
const SKIP_KEYS = new Set([
    'id',
    'type',
    'name',
    'src',
    'url',
    'link',
    'href',
    'image',
    'images',
    'heroImage',
    'icon',
    'color',
    'externalUrl',
    'gameId',
    'microGameId',
    'layout',
    'audio',
    'prompt',
    'imagePrompt',
]);

/** Ord som står i mer enn så stor del av artiklene skiller ikke mellom dem. */
const MAX_SHARE = 0.3;

const readJson = (file) => {
    try {
        return JSON.parse(fs.readFileSync(file, 'utf-8'));
    } catch {
        return null;
    }
};

function collectText(node, out, headings) {
    if (typeof node === 'string') {
        if (!node.startsWith('/') && !node.startsWith('http')) out.push(node);
    } else if (Array.isArray(node)) {
        node.forEach((n) => collectText(n, out, headings));
    } else if (node && typeof node === 'object') {
        if (node.type === 'header' && typeof node.text === 'string') headings.push(node.text);
        for (const [key, value] of Object.entries(node)) {
            if (!SKIP_KEYS.has(key)) collectText(value, out, headings);
        }
    }
}

const paths = [];
const headings = [];
const postings = new Map();

for (const { file, segments } of collectArticleFiles(CONTENT_DIR)) {
    const data = readJson(file);
    if (!data?.content) continue;

    const text = [];
    const heads = [];
    collectText([data.details ?? [], data.content], text, heads);

    const index = paths.length;
    // Religionsartiklene heter artikkel.json, men adressen er mappa.
    paths.push('/' + segments.join('/').replace(/\/artikkel$/, ''));
    headings.push(heads);

    const words = new Set(
        text
            .join(' ')
            .toLowerCase()
            .normalize('NFC')
            .match(/[\p{L}\p{N}]{3,}/gu)
    );
    for (const word of words) {
        if (!postings.has(word)) postings.set(word, []);
        postings.get(word).push(index);
    }
}

const limit = paths.length * MAX_SHARE;
const words = {};
for (const word of [...postings.keys()].sort()) {
    const hits = postings.get(word);
    // Avstanden til forrige artikkel i stedet for selve nummeret: halverer fila.
    if (hits.length <= limit) words[word] = hits.map((n, i) => n - (hits[i - 1] ?? 0)).join(',');
}

const extras = [];
const detective = readJson(path.join(CONTENT_DIR, 'interactive/detective/_index.json'));
for (const c of detective?.cases ?? []) {
    extras.push({
        title: c.title,
        path: `/oving/detektiv/${c.id}`,
        description: c.description,
        image: c.image,
        keywords: ['detektiv', 'mysterium', 'sak', c.location, c.period].filter(Boolean),
    });
}
const scenarioDir = path.join(CONTENT_DIR, 'scenarios');
for (const name of fs.existsSync(scenarioDir) ? fs.readdirSync(scenarioDir).sort() : []) {
    const s = name.endsWith('.json') && readJson(path.join(scenarioDir, name));
    if (!s?.title) continue;
    extras.push({
        title: s.title,
        path: `/oving/tidsreise/${s.id}`,
        description: s.summary ?? s.subtitle,
        image: s.heroImage,
        keywords: ['tidsreise', 'rollespill', s.subtitle, s.era].filter(Boolean),
    });
}

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify({ paths, headings, words, extras }));
console.log(
    `Søkeindeks: ${paths.length} artikler, ${Object.keys(words).length} ord, ${extras.length} saker og tidsreiser.`
);
