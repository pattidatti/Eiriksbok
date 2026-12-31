// Gir hver side sin egen forhåndsvisning når noen deler lenka i Teams, Messenger og lignende.
//
// De appene kjører ikke koden vår. De henter bare HTML-fila og leser taggene i den. Uten dette
// skriptet fikk en lenke til en artikkel svaret «404» og forsiden sitt bilde. Skriptet lager en
// kopi av dist/index.html for hver side, med egen tittel, tekst og bilde. Appen er den samme.
//
//   npx tsx scripts/lag-delesider.mts      (siste steg i build:side, etter copy-404.js)
//
// Sidene heter `<sti>.html`, ikke `<sti>/index.html`. Da svarer både GitHub Pages og Cloudflare
// på /historie/vikingtiden uten å sende eleven videre til en adresse med skråstrek bak.
//
// Bildene blir JPG i 1200x630, fordi ikke alle apper viser WebP. De huskes i samme mappe som
// optimize-images bruker, så bare nye bilder lages på nytt i en deploy.

import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { ALL_GAMES } from '../src/data/games';
import { PRACTICE_GROUPS } from '../src/data/practice';
import { textLibraryData } from '../src/data/texts';

const DIST = 'dist';
const HUSKET = 'node_modules/.cache/bilder/deling-v1';
const FILMER = 'src/features/film';
/** Samme adresse som BASE i src/features/film/filmvideo.ts. */
const FILMTJENER = 'https://eiriksbok-lyd.eiriksbok.workers.dev';

interface Side {
    tittel: string;
    tekst?: string;
    /** `/images/...` eller en hel adresse. Mangler det, brukes det vanlige delingsbildet. */
    bilde?: string;
}
interface Punkt {
    id: string;
    title: string;
    description?: string;
    image?: string;
    link?: string;
    lessons?: Punkt[];
    tools?: Punkt[];
    topics?: Punkt[];
    subTopics?: Punkt[];
}

const lesJson = <T,>(fil: string): T => JSON.parse(readFileSync(fil, 'utf8')) as T;
const finnes = (bilde?: string) => !!bilde && existsSync(join('public', bilde));

const sider = new Map<string, Side>();
/** Den første som melder seg, vinner. Derfor kommer de mest presise kildene først. */
function leggTil(sti: string | undefined, side: Side) {
    const ren = sti?.split(/[?#]/)[0].replace(/^\/|\/$/g, '');
    // Bare vanlige adresser i boken. Alt annet hører ikke hjemme som filnavn.
    if (!ren || !/^[\wæøåÆØÅ.-]+(\/[\wæøåÆØÅ.-]+)*$/.test(ren) || ren.includes('..')) return;
    if (!sider.has(ren)) sider.set(ren, side);
}

// --- Fag, emner, artikler og læringsstier ---
const { subjects } = lesJson<{ subjects: Punkt[] }>('public/content/manifest.json');

function leggTilEmne(emne: Punkt, sti: string, reserve?: string) {
    const bilde = finnes(emne.image) ? emne.image : reserve;
    for (const l of [...(emne.lessons ?? []), ...(emne.tools ?? [])])
        leggTil(l.link ?? `${sti}/${l.id}`, {
            tittel: l.title,
            tekst: l.description,
            bilde: finnes(l.image) ? l.image : bilde,
        });
    for (const u of emne.subTopics ?? []) leggTilEmne(u, `${sti}/${u.id}`, bilde);
    leggTil(emne.link ?? sti, { tittel: emne.title, tekst: emne.description, bilde });
}
for (const verktoy of [...PRACTICE_GROUPS.flatMap((g) => g.items), ...ALL_GAMES])
    leggTil(verktoy.to, { tittel: verktoy.title, tekst: verktoy.text, bilde: verktoy.image });
for (const fag of subjects) {
    for (const emne of fag.topics ?? []) leggTilEmne(emne, `${fag.id}/${emne.id}`, fag.image);
    leggTil(fag.id, {
        tittel: fag.title,
        tekst: `Artikler, filmer og øving i ${fag.id === 'krle' ? 'KRLE' : fag.title.toLowerCase()}.`,
        bilde: fag.image,
    });
}

// --- Biblioteket ---
for (const t of textLibraryData)
    leggTil(`norsk/bibliotek/${t.id}`, {
        tittel: `${t.title} av ${t.author}`,
        tekst: t.description,
        bilde: sider.get('norsk')?.bilde,
    });

// --- Filmene. Ferdige videoer først, for de går foran de eldre. ---
const jsonfiler = (mappe: string) =>
    (readdirSync(mappe, { recursive: true }) as string[])
        .filter((f) => f.endsWith('.json'))
        .map((f) => f.replaceAll('\\', '/'));

for (const fil of jsonfiler(`${FILMER}/video`)) {
    const v = lesJson<{ film: string; tittel: string; utgave: string; beskrivelse?: string }>(
        `${FILMER}/video/${fil}`
    );
    const sti = fil.slice(0, -5);
    leggTil(`film/${sti}`, {
        tittel: v.tittel,
        tekst: v.beskrivelse ?? sider.get(sti)?.tekst,
        bilde: `${FILMTJENER}/video/${v.film}/plakat.jpg?u=${v.utgave}`,
    });
}
for (const fil of jsonfiler(`${FILMER}/manus`)) {
    const m = lesJson<{ tittel: string; bilde?: string }>(`${FILMER}/manus/${fil}`);
    const artikkel = sider.get(fil.slice(0, -5));
    leggTil(`film/${fil.slice(0, -5)}`, {
        tittel: m.tittel,
        tekst: artikkel?.tekst,
        bilde: finnes(m.bilde) ? m.bilde : artikkel?.bilde,
    });
}

// --- Sidene i menyen ---
const MENY: Record<string, Side> = {
    oving: { tittel: 'Øving', tekst: 'Quiz, flashcards, kryssord og mye mer.' },
    spill: { tittel: 'Spill', tekst: 'Bygg, led og løs oppdrag.' },
    laeringsstier: { tittel: 'Læringsstier', tekst: 'Et helt tema, steg for steg.' },
    'oving/filmer': { tittel: 'Filmer', tekst: 'Korte filmer om det meste.' },
    'norsk/bibliotek': { tittel: 'Bibliotek', tekst: 'Noveller, dikt og andre tekster.' },
};
for (const [sti, side] of Object.entries(MENY)) leggTil(sti, side);

// --- Bildene ---
const bildeFil = new Map<string, string>();

async function lagBilde(bilde: string) {
    const original = readFileSync(join('public', bilde));
    const navn = `${createHash('sha1').update(original).digest('hex').slice(0, 16)}.jpg`;
    const husket = join(HUSKET, navn);
    if (!existsSync(husket))
        writeFileSync(
            husket,
            await sharp(original)
                .resize(1200, 630, { fit: 'cover' })
                .flatten({ background: '#ffffff' })
                .jpeg({ quality: 72, mozjpeg: true })
                .toBuffer()
        );
    copyFileSync(husket, join(DIST, 'deling', navn));
    bildeFil.set(bilde, `/deling/${navn}`);
}

mkdirSync(HUSKET, { recursive: true });
mkdirSync(join(DIST, 'deling'), { recursive: true });
const ko = [...new Set([...sider.values()].map((s) => s.bilde))].filter(finnes) as string[];
await Promise.all(
    Array.from({ length: 4 }, async () => {
        for (let b = ko.pop(); b; b = ko.pop()) await lagBilde(b);
    })
);

// --- Sidene ---
const mal = readFileSync(join(DIST, 'index.html'), 'utf8');
/** Adressen boken har, slik den står i delingsbildet i index.html. */
const adresse = mal.match(/property="og:image" content="(https:\/\/[^/"]+)/)?.[1];
if (!adresse) throw new Error('Fant ikke og:image med hele adressen i index.html');

const trygg = (t: string) =>
    t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const kort = (t: string) => (t.length <= 200 ? t : `${t.slice(0, 197).replace(/\s+\S*$/, '')} ...`);

/** Bytter innholdet i en meta-tagg. Finnes den ikke i index.html, skal bygget stoppe. */
function sett(html: string, navn: string, verdi: string) {
    const tagg = new RegExp(`(<meta (?:property|name)="${navn}" content=")[^"]*(")`);
    if (!tagg.test(html)) throw new Error(`Fant ikke ${navn} i index.html`);
    return html.replace(tagg, (_, foran, bak) => foran + trygg(verdi) + bak);
}

// <title> røres ikke. Appen setter den selv og går tilbake til den som sto i fila.
for (const [sti, side] of sider) {
    let html = sett(mal, 'og:title', side.tittel);
    if (side.tekst) {
        html = sett(html, 'og:description', kort(side.tekst));
        html = sett(html, 'description', kort(side.tekst));
    }
    const bilde = side.bilde?.startsWith('https://')
        ? side.bilde
        : side.bilde && bildeFil.has(side.bilde)
          ? adresse + bildeFil.get(side.bilde)
          : undefined;
    if (bilde) {
        html = sett(html, 'og:image', bilde);
        html = sett(html, 'og:image:alt', side.tittel);
        // Plakatene til filmene har sin egen størrelse.
        if (bilde === side.bilde) html = html.replace(/\s*<meta property="og:image:(width|height)"[^>]*>/g, '');
    }
    const fil = join(DIST, `${sti}.html`);
    mkdirSync(dirname(fil), { recursive: true });
    writeFileSync(fil, html);
}
console.log(`Delesider: ${sider.size} sider og ${bildeFil.size} bilder.`);
