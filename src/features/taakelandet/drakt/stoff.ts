// Tegner vask, ringer og papir én gang, og gir bildene til stilarkene som variabler.

import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-800.css';
import '@fontsource/alegreya-sans/latin-900.css';
import '@fontsource/im-fell-english/latin-400.css';
import { kompassrose } from './motiv';
import { FARGE as F } from './farger';
import { adresse, lerret, medSkygge, type G } from './lerret';
import { drag, initialfelt, malring, papir, ramme, runding, segl, sprut, vask } from './penn';

/** Kompasset: så mange piksler er én runde. */
export const RUNDE = 1080;
type Stoff = [navn: string, lag: () => HTMLCanvasElement];
/** Det skjermbildet trenger med en gang, og det vinduene trenger litt senere. */
const FORST: Stoff[] = [
        ['vask', () => lerret(300, 64, (g) => drag(g, 300, 64, 0.62))],
        ['rundvask', () => lerret(120, 120, (g) => vask(g, 120, 120, 0.62, 3, 2.3))],
        ['ring', () => medSkygge(110, 110, (g) => runding(g, 110, F.krem, 2.4), 3)],
        ['segl', () => lerret(64, 64, (g) => segl(g, 32, 32, 28))],
        ['kompass', () => kompassrose(RUNDE, 36)],
        ['pustring', () => lerret(64, 64, (g) => malring(g, 64, F.krem))],
        ['pust', () => medSkygge(64, 64, (g) => svak(g), 4)],
        ['sprut', () => lerret(120, 120, (g) => sprut(g, 120, 0.8))],
    ],
    SENERE: Stoff[] = [
        ['papirark', () => lerret(300, 300, (g) => papir(g, 300, 300))],
        ['ramme', () => lerret(80, 80, (g) => ramme(g, 80, F.blekk, 1.5))],
        ['rammerod', () => lerret(80, 80, (g) => ramme(g, 80, F.rod, 2.4, true))],
        ['initial', () => lerret(80, 80, (g) => initialfelt(g, 80))],
        ['strok', () => lerret(300, 64, (g) => drag(g, 300, 64, 0.94, F.rod))],
    ];
/** Ringen som er igjen når pusten er brukt opp. */
const svak = (g: G) => {
    g.globalAlpha = 0.3;
    malring(g, 64, F.krem);
};
const ferdige = new Map<string, string>(),
    /** Så lenge noen holder på bildet, ligger det klart, og mangler ikke første gang det vises. */
    klare: HTMLImageElement[] = [];
const lag = async (el: HTMLElement, stoffer: Stoff[]) => {
    for (const [navn, tegn] of stoffer) {
        let url = ferdige.get(navn);
        if (!url) {
            url = await adresse(tegn());
            ferdige.set(navn, url);
            const b = new Image();
            b.src = url;
            klare.push(b);
            await b.decode().catch(() => {});
        }
        el.style.setProperty(`--${navn}`, `url("${url}")`);
    }
};
const naarLedig = (f: () => void) =>
    'requestIdleCallback' in window
        ? requestIdleCallback(f, { timeout: 1500 })
        : setTimeout(f, 900);
/** Boka åpner seg med en gang landet er bygd. Da kan ikke bildene til den vente på at noe er ledig. */
let skynd = () => {};
const haster = new Promise<void>((ut) => (skynd = ut));
export const skyndStoff = () => skynd();
/** Skriften må være på plass før noe tegnes med den. */
const skrift = Promise.all([
    document.fonts.load("400 20px 'IM Fell English'", 'NØ'),
    document.fonts.load("700 20px 'Alegreya Sans'", 'NØ'),
]).catch(() => {});
export const kle = (el: HTMLElement) => {
    void skrift
        .then(() => lag(el, FORST))
        .then(() => {
            el.classList.add('tegnet');
            const ledig = new Promise<void>((ut) => void naarLedig(ut));
            void Promise.race([ledig, haster]).then(() => lag(el, SENERE));
        });
};
