#!/usr/bin/env node
// Grunnlaget for å vurdere og faktasjekke en artikkelfilm: artikkelen som ren tekst og
// manusets replikker nummerert (scene.beat). Vurdereren og faktasjekkeren i nattrutinen
// får denne fila, så de kan sammenligne filmen med det den bygger på - ikke bare se på
// bildene.
//
// Bruk:
//   node scripts/film-grunnlag.mjs historie/midtoesten/krigen-mot-terror > /tmp/grunnlag.md
//
// Med kommer også artikkelens nøkkelpunkter (`details`), teksten i interaktive komponenter
// som har teksten sin i koden (RubiconChoice), og teksten i filmens egne visualer (overskrifter
// og kort i koden). Det er påstander filmen viser, og faktasjekken skal se dem. Tall tas også med:
// tallene i komponent-props (punktene i en PlotGraph) og tallkonstanter i komponentkoden.
// Tekst under en nøkkel eller med en `id` (fasene i SkapelsesVeven) får nøkkelen foran seg, og
// kildene i artikkelens Kildeliste står til slutt. Et kort med flere linjer (`linjer={[...]}`)
// står som én tekst, med « / » mellom linjene. Tittelkort-tall står slik eleven ser dem («ca. 30 000»),
// og korte merkelapper («Ord», «Nei») og JSX-tekst med små bokstaver er med.

import fs from 'node:fs';
import path from 'node:path';

const ROT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const sti = process.argv[2];
if (!sti) {
    console.error('Bruk: node scripts/film-grunnlag.mjs <fag>/<emne>/<leksjon>');
    process.exit(2);
}
const manus = JSON.parse(fs.readFileSync(path.join(ROT, 'src/features/film/manus', `${sti}.json`), 'utf8'));
const artikkel = JSON.parse(fs.readFileSync(path.join(ROT, 'public/content', `${sti}.json`), 'utf8'));

// Styreverdier, ikke tekst eleven ser. Faktasjekkeren meldte `tone: "rod"` som en merkelapp.
// `name` er ikke med: i komponent-props er det ofte fagordet selv (ShotTypeExplorer: «Totalbilde»),
// og uten det trodde faktasjekkeren at artikkelens fagord var nye.
const STYRE_PROPS = ['fraBeat', 'src', 'image', 'bilde', 'icon', 'ikon', 'type', 'id', 'link', 'url', 'color', 'modus', 'farge', 'restFarge', 'tone', 'figur', 'omtrent', 'visTall', 'uthevet', 'lyd', 'side', 'variant', 'fyllFra'];
const FARGE = /^(#[0-9a-f]{3,8}|rgba?\(.*\)|hsla?\(.*\))$/i;

/** Tekst ut av en innholdsblokk, også fra komponent-props (faktabokser, tidslinjer). */
function tekstFra(x, ut = []) {
    if (typeof x === 'string') {
        if (!FARGE.test(x.trim())) ut.push(x);
    }
    else if (Array.isArray(x)) x.forEach((y) => tekstFra(y, ut));
    else if (x && typeof x === 'object') {
        // Tallene ved siden av teksten (punktene i en PlotGraph: x/y). Uten dem trodde
        // vurdereren at prosenter og årstall fra artikkelens graf var diktet opp.
        const tall = Object.entries(x).filter(([k, v]) => typeof v === 'number' && !STYRE_PROPS.includes(k));
        if (tall.length) ut.push(`(${tall.map(([k, v]) => `${k}: ${v}`).join(', ')})`);
        // Et objekt med `id` (en fase, en tradisjon) får id-en foran teksten sin, og et objekt
        // som ligger under en nøkkel (`beats: { kaos: {...} }`) får nøkkelen. Uten dem gjettet
        // faktasjekkeren hvilken fase en tekst hørte til, og en tom rute så ut som en annen.
        const forst = ut.length;
        for (const [k, v] of Object.entries(x)) {
            if (STYRE_PROPS.includes(k)) continue;
            const fra = ut.length;
            tekstFra(v, ut);
            if (v && typeof v === 'object' && !Array.isArray(v) && ut.length > fra && !/^\d+$/.test(k)) ut[fra] = `${k}: ${ut[fra]}`;
        }
        if (typeof x.id === 'string' && ut.length > forst) ut[forst] = `${x.id}: ${ut[forst]}`;
    }
    return ut;
}

/**
 * Tall i koden til en komponent: objekter med både tekst og tall (`{ navn: 'Husleie', belop: 5000 }`)
 * og konstanter (`const INNTEKT = 8000`). Faktasjekkeren kunne ikke bekrefte tall filmen tok fra
 * en interaktiv komponent i artikkelen (HybelBudsjett), for de står bare i koden.
 */
function tallIKode(fil) {
    const kode = fs.readFileSync(fil, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    const funn = [];
    for (const m of kode.matchAll(/\{[^{}\n]*\}/g)) {
        const t = m[0];
        if (/(['"])[^'"\n]*\p{L}{3}[^'"\n]*\1/u.test(t) && /\b\w+\s*:\s*-?\d[\d_.]*\b/.test(t) && !/className|=>|style|stiffness|damping|delay|duration|ease/.test(t))
            funn.push(t.replace(/\s+/g, ' ').trim());
    }
    for (const m of kode.matchAll(/^\s*(?:export\s+)?const\s+([A-ZÆØÅ][A-ZÆØÅ0-9_]+)\s*=\s*(-?\d[\d_.]*)\s*;/gmu)) funn.push(`${m[1]} = ${m[2]}`);
    return [...new Set(funn)];
}

/**
 * Tekst som står i koden til en komponent: JSX-tekst og strenger med stor bokstav eller æ/ø/å.
 * Klassenavn, importstier og styreverdier (små bokstaver uten mellomrom) tas ikke med.
 */
function tekstIKode(fil) {
    let kode = fs.readFileSync(fil, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    const funn = [];
    // Et SVG-kort skrevet som flere linjer (`linjer={['å sette mennesket foran', 'uten god grunn']}`)
    // er én merkelapp. Delt opp leste faktasjekkeren hver linje for seg og meldte at «uten god
    // grunn» manglet, enda det sto på linja under. Slå linjene sammen (` / ` = linjeskift) og ta
    // dem ut av koden.
    kode = kode.replace(/\b(linjer|tekst|lines)(\s*[=:]\s*\{?\s*)\[((?:\s*(['"`])(?:(?!\4)[^\\\n$])*\4\s*,?)+)\s*\]/gu, (hele, _n, _f, innhold) => {
        const deler = [...innhold.matchAll(/(['"`])((?:(?!\1)[^\\\n$])*)\1/gu)].map((m) => m[2].trim()).filter(Boolean);
        if (deler.length > 1) {
            funn.push(deler.join(' / '));
            return '[]';
        }
        return hele;
    });
    // JSX-tekst (`<text>greit lol</text>`) er alltid noe eleven ser, også med små bokstaver.
    const jsx = [];
    for (const m of kode.matchAll(/>([^<>{}]*\p{L}[^<>{}]*)</gu)) jsx.push(m[1]);
    // Alle strenger, også korte: en kort streng som ble hoppet over (`id: 's0'`) forskjøv parene av
    // anførselstegn, så resten av linja (`tekst: 'Et løpsk tog'`) forsvant fra grunnlaget.
    for (const m of kode.matchAll(/(['"`])((?:(?!\1)[^\\\n$])*)\1/gu)) funn.push(m[2]);
    const ren = (t) => t.replace(/\s+/g, ' ').trim();
    const ikkeKode = (t) =>
        t.length > 1 &&
        !FARGE.test(t) &&
        !t.startsWith('/') &&
        !t.startsWith('.') &&
        // Kode som havnet mellom < og > (generics, sammenligninger), og SVG-attributter.
        !/[;{}()=[\]&|]|=>/.test(t) &&
        !/^xM(id|in|ax)YM/.test(t) &&
        // Tailwind-mønstre.
        !/(^|\s)(text|bg|px|py|mt|mb|flex|absolute|rounded|font|w|h)-/.test(t);
    return [
        ...new Set([
            ...jsx.map(ren).filter((t) => ikkeKode(t) && /\p{L}{2}/u.test(t)),
            ...funn
                .map(ren)
                .filter(ikkeKode)
                .filter((t) => (/[\p{Lu}æøå]/u.test(t) || smaaOrd(t)) && /\p{L}{2}/u.test(t))
                // Identifikatorer (camelCase, PascalCase som `TitanicHavet`). Korte ord med stor
                // forbokstav («Ord», «Nei», «SOLGT») er merkelapper og blir med.
                .filter((t) => !/^[A-Za-z][A-Za-z0-9]*$/.test(t) || /^([A-Z][a-z]+|[A-Z]{2,})$/.test(t)),
        ]),
    ];
}

// Ord i CSS-verdier med mellomrom (`'absolute flex'`, `'left center'`). Andre strenger med små
// bokstaver og mellomrom er merkelapper («greit lol», «nytt ord») og skal med.
const CSS_ORD = new Set(['absolute', 'relative', 'fixed', 'flex', 'grid', 'block', 'inline', 'none', 'auto', 'left', 'right', 'top', 'bottom', 'center', 'middle', 'start', 'end', 'solid', 'dashed', 'dotted', 'bold', 'normal', 'italic', 'hidden', 'visible', 'round', 'butt', 'square', 'meet', 'slice', 'linear', 'ease', 'infinite', 'alternate', 'forwards', 'both', 'transparent', 'inherit', 'serif', 'sans', 'monospace', 'nowrap', 'pointer', 'mirror']);
/** Små bokstaver med mellomrom og uten CSS-ord: tekst eleven ser. */
function smaaOrd(t) {
    if (!/^\p{Ll}[\p{L}\d,.!?:' ]*$/u.test(t) || !t.includes(' ')) return false;
    return !t.split(/[\s,.!?:]+/).some((o) => CSS_ORD.has(o));
}

/** Komponentfila til en interaktiv komponent i artikkelen, om den finnes. */
function komponentFil(navn) {
    for (const mappe of ['src/components/content/interactive', 'src/components/content', 'src/components']) {
        for (const ext of ['.tsx', '/index.tsx', `/${navn}.tsx`]) {
            const f = path.join(ROT, mappe, navn + ext);
            if (fs.existsSync(f)) return f;
        }
    }
    return null;
}

// Blokktyper som ikke er fakta filmen skal bygge på.
const HOPP_OVER = ['quiz', 'video'];

const linjer = [`# Artikkelen: ${artikkel.title}`, ''];
// Kildene i artikkelens Kildeliste. Faktasjekkeren skal se at en «forfatter» er et leksikon.
const kilder = [];
if (artikkel.details?.length) linjer.push('## Nøkkelpunkter (øverst i artikkelen)', '', ...artikkel.details.map((d) => `- ${d}`), '');
function blokker(liste) {
    for (const blokk of liste ?? []) {
        // Overskriftene står i `text`, `content` eller `value` (eldre artikler). Før ble det «## undefined».
        if (blokk.type === 'header') linjer.push('', `## ${blokk.text ?? blokk.content ?? blokk.value}`, '');
        else if (blokk.type === 'subheader') linjer.push('', `### ${blokk.text ?? blokk.content ?? blokk.value}`, '');
        else if (blokk.type === 'text' || blokk.type === 'paragraph') linjer.push(blokk.content ?? blokk.text, '');
        else if (blokk.type === 'list') linjer.push(...(blokk.items ?? []).map((i) => `- ${i}`), '');
        else if (blokk.type === 'image') {
            if (blokk.caption) linjer.push(`(Bildetekst: ${blokk.caption})`, '');
        } else if (blokk.type === 'component') {
            // Eldre artikler har komponentnavnet i `component`, ikke `name` (ga «[undefined]»).
            const navn = blokk.name ?? blokk.component;
            // Quiz, oppgaver og kilder er ikke fakta filmen skal bygge på. Kildene står til slutt.
            if (navn === 'Kildeliste') kilder.push(...(blokk.props?.sources ?? []));
            if (['Quiz', 'Oppgaver', 'Kildeliste'].includes(navn)) continue;
            const t = tekstFra(blokk.props).filter((s) => s.trim().length > 2);
            if (t.length) linjer.push(`[${navn}] ${t.join(' | ')}`, '');
            // Komponenter som har innholdet i koden (valgene i RubiconChoice). Generelle
            // komponenter som tar alt fra props, har bare litt knappetekst; den hoppes over.
            const fil = navn ? komponentFil(navn) : null;
            const kt = fil ? tekstIKode(fil).filter((x) => !t.includes(x)) : [];
            if (kt.length >= 8 && kt.length <= 150) {
                linjer.push(`[${navn}, tekst fra komponentens kode] ${kt.join(' | ')}`, '');
                const tk = tallIKode(fil);
                if (tk.length && tk.length <= 80) linjer.push(`[${navn}, tall fra komponentens kode] ${tk.join(' | ')}`, '');
            }
        } else if (Array.isArray(blokk.content)) {
            // expandable og andre blokker med egne underblokker.
            const { content, ...rest } = blokk;
            const t = tekstFra(rest).filter((s) => s.trim().length > 2);
            linjer.push(`[${blokk.type}${t.length ? `: ${t.join(' | ')}` : ''}]`);
            blokker(content);
            linjer.push(`[/${blokk.type}]`, '');
        } else if (!HOPP_OVER.includes(blokk.type)) {
            // Sitater, faktabokser, oppgaver: artikkelens egne eksempler står ofte her.
            const t = tekstFra(blokk).filter((s) => s.trim().length > 2);
            if (t.length) linjer.push(`[${blokk.type}] ${t.join(' | ')}`, '');
        }
    }
}
blokker(artikkel.content);
if (kilder.length) linjer.push('', '## Kildene artikkelen bygger på (Kildeliste)', '', ...kilder.map((k) => `- ${k}`), '');

linjer.push('', `# Filmen: ${manus.tittel}`, '');
manus.scener.forEach((s, i) => {
    linjer.push(`## Scene ${i} (${s.id}${s.kapittel ? `, kapittel «${s.kapittel}»` : ''}, visual ${s.visual.type})`);
    s.replikker.forEach((r, b) => linjer.push(`${i}.${b}: ${r.si}`));
    // Merkelapper i bildet er også påstander. Faktasjekken skal se dem.
    // Tittelkort-tallene slik eleven ser dem («ca. 30 000», «minst 70»). Uten «ca.» meldte
    // faktasjekkeren at «rundt» manglet på tall som står med «ca.» i bildet.
    const props = s.visual.type === 'Tittelkort' && Array.isArray(s.visual.props?.tall)
        ? {
              ...s.visual.props,
              tall: s.visual.props.tall.map((t) => {
                  const foran = t.prefiks !== undefined ? t.prefiks : t.omtrent === false ? '' : 'ca.';
                  return `${foran ? `${foran} ` : ''}${t.verdi} ${t.etikett ?? ''}`.trim();
              }),
          }
        : (s.visual.props ?? {});
    const ord = tekstFra(props).filter((t) => /\p{L}{3}/u.test(t) && !t.startsWith('/'));
    if (ord.length) linjer.push(`(Tekst i bildet: ${ord.join(' | ')})`);
    linjer.push('');
});
// Filmens egne visualer har ofte overskrifter, kort og merkelapper i koden (eller i en data.ts).
// Faktasjekken skal se dem også. Mappa heter ofte som filmens id, men ikke alltid
// (`opplysningstiden/` for filmen `opplysningstiden-i-litteraturen`): da falt hele delen bort, og
// faktasjekkeren måtte lese koden selv. Finn derfor mappene ut fra visualene manuset bruker.
const VISUALS = path.join(ROT, 'src/features/film/visuals');
const brukte = new Set(manus.scener.map((s) => s.visual.type));
const egneMapper = new Set();
if (fs.existsSync(path.join(VISUALS, manus.id))) egneMapper.add(manus.id);
for (const d of fs.readdirSync(VISUALS, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    if ([...brukte].some((v) => fs.existsSync(path.join(VISUALS, d.name, `${v}.tsx`)))) egneMapper.add(d.name);
}
if (egneMapper.size) {
    const deler = [];
    for (const mappe of [...egneMapper].sort()) {
        for (const f of fs.readdirSync(path.join(VISUALS, mappe)).filter((f) => /\.tsx?$/.test(f)).sort()) {
            const navn = f.replace(/\.tsx?$/, '');
            const t = tekstIKode(path.join(VISUALS, mappe, f));
            const vis = egneMapper.size > 1 ? `${mappe}/${f}` : f;
            if (t.length) deler.push(`- ${vis}${brukte.has(navn) ? '' : ' (hjelpefil)'}: ${t.join(' | ')}`);
        }
    }
    if (deler.length)
        linjer.push(
            '# Tekst i filmens egne visualer (fra koden)',
            '',
            'Alt som står i koden, også moduser som ikke vises i hver scene. Påstander her er like mye filmens som replikkene. ' +
                'Tekst med « / » er ett kort med flere linjer: les linjene sammen.',
            '',
            ...deler,
            ''
        );
}
if (manus.utenforArtikkel?.length) {
    linjer.push('# Tall utenfor artikkelen (ført opp med begrunnelse)', '');
    for (const u of manus.utenforArtikkel) linjer.push(`- ${u.tall}: ${u.begrunnelse}`);
}
console.log(linjer.join('\n'));
