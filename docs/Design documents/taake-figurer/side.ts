// Siden der eieren ser figurene i Tåkelandet. Bygges med:
//   npx esbuild "docs/Design documents/taake-figurer/side.ts" --bundle --minify --outfile=<mappe>/side.js
// Bildene fra byen er tatt i spillet, med de samme figurene.

import { Visning, type Handling } from './visning';

type Info = { id: string; navn: string; bilde: string; tekst: string };
const INFO: Info[] = [
    {
        id: 'spillere',
        navn: 'Spillere',
        bilde: 'spillere',
        tekst: 'Elevene er Hogd: brei kropp, lyse øyne og klær som viser hvor langt de har kommet. Fra venstre: kjole, skinnvest og to med rustning.',
    },
    {
        id: 'torget',
        navn: 'Torget',
        bilde: 'marked',
        tekst: 'Kona på markedet, verten på vertshuset, kokken og utroperen. De er Rank: høye og smale, i lang kjortel.',
    },
    {
        id: 'verksted',
        navn: 'Verkstedene',
        bilde: 'snekker',
        tekst: 'Smeden, snekkeren, krukkemakeren og kusken. Smeden er Hogd, for han skal være sterk.',
    },
    {
        id: 'kontor',
        navn: 'Bank og kart',
        bilde: 'bank',
        tekst: 'Banksjefen, tomteselgeren, kartmakeren og en innbygger.',
    },
    {
        id: 'innbyggere',
        navn: 'Innbyggere',
        bilde: 'innbyggere',
        tekst: 'De som bare bor i byen. Det finnes fem malte ansikter: smil, stort glis, røde lepper, skjeggstubber og ett med rynker.',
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
        `<button id="velg-${s.id}" data-stil="${s.id}"><img src="${s.bilde}.webp" alt="" width="210" height="240"><span>${s.navn}</span></button>`
).join('');
$('gjor').innerHTML = GJOR.map(
    ([id, navn]) => `<button id="gjor-${id}" data-gjor="${id}">${navn}</button>`
).join('');
const vis = (id: string) => {
    valgt = INFO.find((s) => s.id === id) ?? INFO[0];
    v?.vis(id);
    v?.steg(1 / 60);
    for (const b of document.querySelectorAll<HTMLElement>('#stiler button'))
        b.setAttribute('aria-pressed', String(b.dataset.stil === id));
    $('navn').textContent = valgt.navn;
    $('kort').textContent = valgt.tekst;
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
    } else if (b?.dataset.gjor) gjor(b.dataset.gjor as Handling);
});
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
vis('spillere');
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
