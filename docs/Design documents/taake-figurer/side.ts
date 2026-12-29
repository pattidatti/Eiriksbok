// Siden der eieren velger stil på figurene i Tåkelandet. Bygges med:
//   npx esbuild "docs/Design documents/taake-figurer/side.ts" --bundle --minify --outfile=<mappe>/side.js
// Bildene fra byen er tatt i spillet, med de samme figurene.

import { STILER } from '../../../src/features/taakelandet/scene/stiler';
import { Visning, type Handling } from '../../../src/features/taakelandet/scene/stiler/visning';

type Info = { id: string; navn: string; hoder: string; kort: string; for: string; mot: string };
const INFO: Info[] = [
    {
        id: 'helt',
        navn: 'Helt',
        hoder: '4,6',
        kort: 'Brede skuldre, store never og tunge støvler. Alt er litt overdrevet, så du ser hvem som er hvem på lang avstand.',
        for: 'Rustning og våpen blir store og tydelige. Da synes det at en elev har kommet langt.',
        mot: 'Alle får samme kraftige kropp. Slankere folk i byen må lages for seg.',
    },
    {
        id: 'hogd',
        navn: 'Hogd',
        hoder: '5,1',
        kort: 'Voksne kropper med store, flate flater, som om de er hogd ut med øks.',
        for: 'Den mest alvorlige stilen. Den passer til en stor og farlig verden, og den er billig å tegne.',
        mot: 'Mange spill ser slik ut, så figurene blir lettere å glemme.',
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
        id: 'rank',
        navn: 'Rank',
        hoder: '6,2',
        kort: 'Høye, smale skikkelser i lang kjortel, med lite hode og bare to prikker til øyne.',
        for: 'Gir en rolig og litt gåtefull stemning. Omrisset forteller hvem det er.',
        mot: 'Føles mindre som slåssing. Kjortelen skjuler beina, så løping og klatring ser stivere ut.',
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
// Etter Helt kommer Helt med strek, så det går an å sammenligne.
const BYEN = [INFO[0], { id: 'helt-strek', navn: 'Helt med blekkstrek' }, ...INFO.slice(1)];
$('byen').innerHTML = BYEN.map(
    (s) =>
        `<figure><img src="by-${s.id}.webp" alt="Torget i byen med figurer i stilen ${s.navn}" width="1440" height="810" loading="lazy"><figcaption><b>${s.navn}</b><button id="se-${s.id}" data-stil="${s.id}">Se i 3D</button></figcaption></figure>`
).join('');

const vis = (id: string) => {
    valgt = INFO.find((s) => s.id === id) ?? INFO[0];
    const strek = $<HTMLInputElement>('strek'),
        fast = id === 'naa' || id === 'blekk';
    strek.disabled = fast;
    v?.vis(STILER[id] ?? null, strek.checked && !fast);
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
        const [id, strek] = b.dataset.stil.split('-');
        if (b.id.startsWith('se-')) $<HTMLInputElement>('strek').checked = !!strek;
        vis(id);
        if (b.id.startsWith('se-'))
            scene.scrollIntoView({ behavior: rolig ? 'auto' : 'smooth', block: 'start' });
    } else if (b?.dataset.gjor) gjor(b.dataset.gjor as Handling);
});
$('strek').addEventListener('change', () => vis(valgt.id));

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
vis('helt');
gjor(rolig ? 'staa' : 'slaa');
let sist = 0;
const bilde = (na: number) => {
    requestAnimationFrame(bilde);
    const dt = Math.min(0.05, (na - sist) / 1000);
    sist = na;
    // Den som ikke vil ha bevegelse, får stillbilde til de velger noe annet enn «Stå».
    if (synlig && v) v.steg(rolig && v.handling === 'staa' ? 0 : dt);
};
requestAnimationFrame(bilde);
