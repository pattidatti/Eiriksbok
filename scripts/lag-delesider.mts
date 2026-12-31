// Gir hver side sin egen forhåndsvisning når noen deler lenka i Teams, Messenger og lignende,
// og gjør sidene lette å finne på Google.
//
// De appene kjører ikke koden vår. De henter bare HTML-fila og leser taggene i den. Uten dette
// skriptet fikk en lenke til en artikkel svaret «404» og forsiden sitt bilde. Skriptet lager en
// kopi av dist/index.html for hver side, med egen tittel, tekst og bilde. Appen er den samme.
//
// Til Google lages også sitemap.xml (lista over alle sidene), robots.txt, og i hver side:
// hovedadressen (canonical) og en beskrivelse av hva siden er (JSON-LD). Boken ligger på to
// adresser mens den flytter. Hovedadressen er den som står i `og:image` i index.html, og
// Google viser bare den. Bytt den der, så følger alt annet med.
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
    laget?: string;
    endret?: string;
    video?: { fil: string; plakat: string; sekunder: number; laget: string };
}
interface Punkt {
    id: string;
    title: string;
    description?: string;
    image?: string;
    link?: string;
    createdDate?: string;
    lastUpdated?: string;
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
            laget: l.createdDate,
            endret: l.lastUpdated ?? l.createdDate,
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

// --- Persongalleriet ---
const { people } = lesJson<{
    people: { slug: string; name: string; definition: string; lifespan?: string }[];
}>('public/data/people.json');
for (const p of people)
    leggTil(`persongalleri/${p.slug}`, {
        tittel: p.lifespan ? `${p.name} (${p.lifespan})` : p.name,
        tekst: p.definition,
    });

// --- Filmene. Ferdige videoer først, for de går foran de eldre. ---
const jsonfiler = (mappe: string) =>
    (readdirSync(mappe, { recursive: true }) as string[])
        .filter((f) => f.endsWith('.json'))
        .map((f) => f.replaceAll('\\', '/'));

for (const fil of jsonfiler(`${FILMER}/video`)) {
    const v = lesJson<{
        film: string;
        tittel: string;
        utgave: string;
        beskrivelse?: string;
        varighet: number;
        laget: string;
    }>(`${FILMER}/video/${fil}`);
    const sti = fil.slice(0, -5);
    const mappe = `${FILMTJENER}/video/${v.film}`;
    const plakat = `${mappe}/plakat.jpg?u=${v.utgave}`;
    leggTil(`film/${sti}`, {
        tittel: v.tittel,
        tekst: v.beskrivelse ?? sider.get(sti)?.tekst,
        bilde: plakat,
        endret: v.laget,
        video: {
            fil: `${mappe}/film.mp4?u=${v.utgave}`,
            plakat,
            sekunder: Math.round(v.varighet),
            laget: v.laget,
        },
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

const NAVN = 'LærMeg';
const hel = (sti: string) => encodeURI(`${adresse}/${sti}`);

/** Legger hovedadressen og beskrivelsene til Google inn i en side. */
function tilGoogle(html: string, url: string, data: object[]) {
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': data });
    return html.replace('</head>', () =>
        [
            `    <link rel="canonical" href="${url}" />`,
            `    <meta property="og:url" content="${url}" />`,
            // «<» kunne ellers avsluttet script-taggen.
            `    <script type="application/ld+json">${json.replace(/</g, '\\u003c')}</script>`,
            '</head>',
        ].join('\n')
    );
}

/** Stien ned til siden, slik Google viser den over treffet: Historie > Vikingtiden > ... */
function brodsmuler(sti: string) {
    const deler = sti.split('/');
    const ledd = deler
        .map((_, i) => deler.slice(0, i + 1).join('/'))
        .filter((s) => sider.has(s))
        .map((s, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: sider.get(s)!.tittel,
            item: hel(s),
        }));
    return ledd.length > 1 ? [{ '@type': 'BreadcrumbList', itemListElement: ledd }] : [];
}

function beskriv(sti: string, side: Side, bilde?: string): object[] {
    const felles = { name: side.tittel, description: side.tekst, inLanguage: 'nb' };
    const data: object[] = brodsmuler(sti);
    if (side.video)
        data.push({
            '@type': 'VideoObject',
            ...felles,
            description: side.tekst ?? side.tittel,
            thumbnailUrl: side.video.plakat,
            uploadDate: side.video.laget,
            duration: `PT${side.video.sekunder}S`,
            contentUrl: side.video.fil,
        });
    else if (side.laget)
        data.push({
            '@type': ['Article', 'LearningResource'],
            ...felles,
            headline: side.tittel,
            image: bilde,
            datePublished: side.laget,
            dateModified: side.endret,
            isAccessibleForFree: true,
            educationalLevel: 'Ungdomsskolen',
            publisher: { '@type': 'Organization', name: NAVN, url: `${adresse}/` },
            mainEntityOfPage: hel(sti),
        });
    return data;
}

for (const [sti, side] of sider) {
    let html = sett(mal, 'og:title', side.tittel).replace(
        /<title>[^<]*<\/title>/,
        () => `<title>${trygg(side.tittel)} - ${NAVN}</title>`
    );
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
    html = tilGoogle(html, hel(sti), beskriv(sti, side, bilde));
    const fil = join(DIST, `${sti}.html`);
    mkdirSync(dirname(fil), { recursive: true });
    writeFileSync(fil, html);
}

// Forsiden. 404.html er alt kopiert og skal ikke ha noen hovedadresse.
writeFileSync(
    join(DIST, 'index.html'),
    tilGoogle(mal, `${adresse}/`, [
        {
            '@type': 'WebSite',
            name: NAVN,
            alternateName: ['LærMeg.no', 'Lær meg'],
            url: `${adresse}/`,
            inLanguage: 'nb',
        },
    ])
);

// --- Lista over alle sidene, og beskjeden om hva søkemotorer skal la være ---
const rad = (url: string, endret?: string) =>
    `  <url><loc>${trygg(url)}</loc>${endret ? `<lastmod>${endret.slice(0, 10)}</lastmod>` : ''}</url>`;
writeFileSync(
    join(DIST, 'sitemap.xml'),
    [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        rad(`${adresse}/`),
        ...[...sider].map(([sti, side]) => rad(hel(sti), side.endret)),
        '</urlset>',
        '',
    ].join('\n')
);
writeFileSync(
    join(DIST, 'robots.txt'),
    `User-agent: *\nDisallow: /admin\nDisallow: /test/\nDisallow: /quiz-battle/\n\nSitemap: ${adresse}/sitemap.xml\n`
);
console.log(`Delesider: ${sider.size} sider og ${bildeFil.size} bilder.`);
