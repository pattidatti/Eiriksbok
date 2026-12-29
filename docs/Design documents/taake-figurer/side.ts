// Siden der eieren velger stil på figurene i Tåkelandet. Bygges med:
//   npx esbuild "docs/Design documents/taake-figurer/side.ts" --bundle --minify --outfile=<mappe>/side.js
// Bildene fra byen er tatt i spillet, med de samme figurene.

import { STILER } from '../../../src/features/taakelandet/scene/stiler';
import { Visning, type Handling } from '../../../src/features/taakelandet/scene/stiler/visning';

type Info = { id: string; navn: string; hoder: string; kort: string; for: string; mot: string };
const INFO: Info[] = [
    {
        id: 'hogd',
        navn: 'Hogd',
        hoder: '5,1',
        kort: 'Samme siluett som før, med nytt ansikt: lyse øyne, liten nese og et smil.',
        for: 'Voksne mål og rolig omriss. Klærne synes godt fordi kroppen ikke er overdrevet.',
        mot: 'Skuldrene er smalere enn på Helt, så rustning synes litt mindre på lang avstand.',
    },
    {
        id: 'hogdprikk',
        navn: 'Hogd, prikkøyne',
        hoder: '5,1',
        kort: 'Den samme figuren med bare to prikker til øyne og ingen munn, som i Rank.',
        for: 'Enklere og mer gåtefull, og passer tettest sammen med Rank.',
        mot: 'Ansiktet viser ikke følelser.',
    },
    {
        id: 'helt',
        navn: 'Helt',
        hoder: '4,6',
        kort: 'Brede skuldre, store never og tunge støvler. Alt er litt overdrevet, så du ser hvem som er hvem på lang avstand.',
        for: 'Rustning og våpen blir store og tydelige. Da synes det at en elev har kommet langt.',
        mot: 'Alle får samme kraftige kropp. Slankere folk i byen må lages for seg.',
    },
    {
        id: 'rank',
        navn: 'Rank',
        hoder: '6,2',
        kort: 'Høye, smale skikkelser i lang kjortel, med lite hode og bare to prikker til øyne.',
        for: 'Gir en rolig og litt gåtefull stemning. Omrisset forteller hvem det er.',
        mot: 'Føles mindre som slåssing. Kjortelen skjuler beina, så løping og klatring ser stivere ut.',
    },
    {
        id: 'blekk',
        navn: 'Blekk',
        hoder: '4,0',
        kort: 'Tegneserie i 3D: tykk strek rundt alt, harde skygger og skravur der det er mørkt.',
        for: 'Hører sammen med vinduene i spillet, som er tegnet med penn og blekk. Figurene skiller seg godt fra bakgrunnen.',
        mot: 'Streken gjør at alt tegnes to ganger. Svake maskiner må få figurene uten strek.',
    },
    {
        id: 'kloss',
        navn: 'Kloss',
        hoder: '3,8',
        kort: 'Rette bokser og et ansikt av piksler.',
        for: 'Elevene skjønner den med en gang, og den er klart billigst å tegne. Nye klær og ting er raske å lage.',
        mot: 'Ligner mye på Minecraft, og klossene står i kontrast til de myke trærne og husene.',
    },
    {
        id: 'brikke',
        navn: 'Brikke',
        hoder: '3,2',
        kort: 'Dreide trebrikker, som i et brettspill. Hendene og støvlene svever uten armer og bein.',
        for: 'Den mest særegne. Lett å kjenne igjen på et bilde.',
        mot: 'Fortsatt rund og søt, som i dag. Farlige monstre kan virke mindre farlige.',
    },
    {
        id: 'naa',
        navn: 'Slik det er nå',
        hoder: '3,3',
        kort: 'Runde former, stort hode og store øyne. Stilen kalles gjerne «chibi».',
        for: 'Ferdig, med alle klær og roller.',
        mot: 'Den du ikke liker.',
    },
];
const GJOR: [Handling, string][] = [
    ['staa', 'Stå'],
    ['gaa', 'Gå'],
    ['lop', 'Løp'],
    ['slaa', 'Slå'],
    ['hopp', 'Hopp'],
    ['vinke', 'Vink'],
];
const $ = <X extends HTMLElement>(id: string) => document.getElementById(id) as X,
    rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;

let valgt = INFO[0],
    v: Visning | null = null,
    synlig = true;

$('stiler').innerHTML = INFO.map(
    (s) =>
        `<button id="velg-${s.id}" data-stil="${s.id}"><img src="${s.id}.webp" alt="" width="240" height="320"><span>${s.navn}</span></button>`
).join('');
$('gjor').innerHTML = GJOR.map(
    ([id, navn]) => `<button id="gjor-${id}" data-gjor="${id}">${navn}</button>`
).join('');
const BYEN = [
    { id: 'hogd-rank', navn: 'Hogd slåss, Rank bor i byen' },
    { id: 'hogd-strek-malt', navn: 'Alle er Hogd' },
    { id: 'blandet', navn: 'Helt slåss, Rank bor i byen' },
    { id: 'naa', navn: 'Slik det er nå' },
];
$('byen').innerHTML = BYEN.map(
    (s) =>
        `<figure><img src="by-${s.id}.webp" alt="Torget i byen med figurer i stilen ${s.navn}" width="1440" height="810" loading="lazy"><figcaption><b>${s.navn}</b></figcaption></figure>`
).join('');

const vis = (id: string) => {
    valgt = INFO.find((s) => s.id === id) ?? INFO[0];
    const strek = $<HTMLInputElement>('strek'),
        malt = $<HTMLInputElement>('malt');
    strek.disabled = id === 'naa' || id === 'blekk';
    malt.disabled = id === 'naa';
    // Skinnvesten finnes bare i Hogd og i dagens stil.
    $('kle-1').hidden = !['hogd', 'hogdprikk', 'naa'].includes(id);
    v?.vis(STILER[id] ?? null, strek.checked, malt.checked);
    v?.steg(1 / 60);
    for (const b of document.querySelectorAll<HTMLElement>('#stiler button'))
        b.setAttribute('aria-pressed', String(b.dataset.stil === id));
    $('navn').textContent = valgt.navn;
    $('kort').textContent = valgt.kort;
    $('for').textContent = valgt.for;
    $('mot').textContent = valgt.mot;
    $('hoder').textContent = valgt.hoder;
    $('trekanter').textContent = v
        ? (Math.round(v.tall().trekanter / 100) * 100).toLocaleString('nb-NO')
        : '';
};
/** Klærne til de to spillerne. */
const KLAER = ['Kjole', 'Skinnvest', 'Rustning'];
$('klaer').innerHTML = KLAER.map(
    (n, i) => `<button id="kle-${i}" data-kle="${i}">${n}</button>`
).join('');
const kle = (n: 0 | 1 | 2) => {
    for (const f of v?.figurer.slice(0, 2) ?? []) if (f.utstyr) f.utstyr.klaer = n;
    v?.steg(0);
    for (const b of document.querySelectorAll<HTMLElement>('#klaer button'))
        b.setAttribute('aria-pressed', String(b.dataset.kle === String(n)));
};
const gjor = (h: Handling) => {
    if (v) v.handling = h;
    for (const b of document.querySelectorAll<HTMLElement>('#gjor button'))
        b.setAttribute('aria-pressed', String(b.dataset.gjor === h));
};

const scene = $('scene'),
    el = $<HTMLCanvasElement>('lerret');
try {
    v = new Visning(el, '#5f9a3c');
    v.vend = 0.35;
} catch {
    $('feil').hidden = false;
}
const passe = () => v?.passe(scene.clientWidth, scene.clientHeight, Math.min(2, devicePixelRatio));
new ResizeObserver(() => {
    passe();
    v?.steg(0);
}).observe(scene);
new IntersectionObserver(([e]) => (synlig = e.isIntersecting)).observe(scene);

document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (b?.dataset.stil) {
        vis(b.dataset.stil);
    } else if (b?.dataset.kle) kle(+b.dataset.kle as 0 | 1 | 2);
    else if (b?.dataset.gjor) gjor(b.dataset.gjor as Handling);
});
for (const id of ['strek', 'malt']) $(id).addEventListener('change', () => vis(valgt.id));
$('naer').addEventListener('change', (e) => {
    if (!v) return;
    v.naer = (e.target as HTMLInputElement).checked;
    passe();
    v.steg(0);
});

// Dra sidelengs for å snu figurene. Opp og ned ruller siden som vanlig.
let drar: number | null = null;
el.addEventListener('pointerdown', (e) => {
    drar = e.clientX;
    el.setPointerCapture(e.pointerId);
});
el.addEventListener('pointermove', (e) => {
    if (drar === null || !v) return;
    v.vend += (e.clientX - drar) * 0.011;
    drar = e.clientX;
});
for (const k of ['pointerup', 'pointercancel'] as const)
    el.addEventListener(k, () => (drar = null));
el.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowLeft' ? -0.25 : e.key === 'ArrowRight' ? 0.25 : 0;
    if (!d || !v) return;
    v.vend += d;
    e.preventDefault();
});

passe();
vis('hogd');
kle(0);
gjor('staa');
let sist = 0;
const bilde = (na: number) => {
    requestAnimationFrame(bilde);
    const dt = Math.min(0.05, (na - sist) / 1000);
    sist = na;
    // Den som ikke vil ha bevegelse, får stillbilde til de velger noe annet enn «Stå».
    if (synlig && v) v.steg(rolig && v.handling === 'staa' ? 0 : dt);
};
requestAnimationFrame(bilde);
