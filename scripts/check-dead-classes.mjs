#!/usr/bin/env node
/**
 * Vakthund mot Tailwind-klasser som ikke finnes i bygget CSS.
 *
 * Fargene i appen defineres i `src/styles/tema.css`. En klasse som `bg-bg-kort`
 * eller `text-fag-geografi`, der navnet ikke står i temaet, gir ingen CSS: kortet
 * står uten bakgrunn og ramme. Feilen er usynlig i koden og tydelig på skjermen,
 * så den fortjener en maskin som ser etter den.
 *
 * Token-navnene leses rett fra temafila, så lista kan ikke bli utdatert. Den
 * sjekken gjelder hele `src/`. I tillegg krever `prose` @tailwindcss/typography,
 * som ikke er installert - den sjekkes bare i WATCHED, fordi resten av appen har
 * gammel gjeld som ryddes fag for fag.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();

const WATCHED = [
    'src/features/comparison',
    'src/components/religion',
    'src/pages/ReligionPage.tsx',
    'src/pages/ReligionHubPage.tsx',
    'src/pages/ReligionComparisonPage.tsx',
    'src/pages/TopicComparisonPage.tsx',
    'src/pages/TopicPage.tsx',
    'src/components/views/TopicView.tsx',
];

const TEMA = readFileSync(join(ROOT, 'src/styles/tema.css'), 'utf-8');
const FARGER = new Set([...TEMA.matchAll(/--color-([a-z0-9-]+):/g)].map((m) => m[1]));

/** Klasser på formen <egenskap>-<token>, der tokenet må stå i temafila. */
const TEMAKLASSE =
    /(?<![\w-])(?:bg|text|border|ring|from|to|via|fill|stroke)-((?:bg|text|border|surface|neon|fag)-[a-z][a-z-]*)(?=[\s"'`/]|$)/g;
const PROSE = /\bprose(?:-[a-z]+)?\b/g;

function walk(path) {
    let stat;
    try {
        stat = statSync(path);
    } catch {
        return []; // Filer i lista som ennå ikke finnes er greit
    }
    if (stat.isFile()) return /\.tsx?$/.test(path) ? [path] : [];
    return readdirSync(path).flatMap((entry) => walk(join(path, entry)));
}

const hits = [];

function sjekk(target, finn) {
    for (const file of walk(join(ROOT, target))) {
        readFileSync(file, 'utf-8')
            .split('\n')
            .forEach((line, index) => {
                // Kommentarer får lov: de forklarer som regel nettopp dette problemet
                if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
                for (const match of finn(line)) {
                    hits.push({ file: relative(ROOT, file), line: index + 1, match });
                }
            });
    }
}

sjekk('src', (line) =>
    [...line.matchAll(TEMAKLASSE)].filter((m) => !FARGER.has(m[1])).map((m) => m[0])
);
for (const target of WATCHED) sjekk(target, (line) => line.match(PROSE) ?? []);

if (hits.length === 0) {
    console.log('check-dead-classes: ingen døde klasser.');
    process.exit(0);
}

console.error(`\ncheck-dead-classes: ${hits.length} døde Tailwind-klasser.\n`);
console.error('Disse gir ingen CSS. Bruk et navn som finnes i src/styles/tema.css.\n');
for (const hit of hits) console.error(`  ${hit.file}:${hit.line}  ${hit.match}`);
console.error('');
process.exit(1);
