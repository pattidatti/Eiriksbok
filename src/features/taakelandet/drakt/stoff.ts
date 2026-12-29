// Tegner vask, ringer og papir én gang, og gir bildene til stilarkene som variabler.

import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-800.css';
import '@fontsource/alegreya-sans/latin-900.css';
import '@fontsource/im-fell-english/latin-400.css';
import { kompassrose } from './motiv';
import { FARGE as F } from './farger';
import { adresse, lerret, medSkygge } from './lerret';
import { drag, papir, runding, segl, vask } from './penn';

/** Kompasset: så mange piksler er én runde. */
export const RUNDE = 900;
type Stoff = [navn: string, lag: () => HTMLCanvasElement];
/** Det skjermbildet trenger med en gang, og det vinduene trenger litt senere. */
const FORST: Stoff[] = [
        ['vask', () => lerret(300, 64, (g) => drag(g, 300, 64, 0.62))],
        ['rundvask', () => lerret(120, 120, (g) => vask(g, 120, 120, 0.62, 3, 2.3))],
        ['ring', () => medSkygge(110, 110, (g) => runding(g, 110, F.krem, 2.4), 3)],
        ['segl', () => lerret(64, 64, (g) => segl(g, 32, 32, 28))],
        ['kompass', () => kompassrose(RUNDE, 30)],
    ],
    SENERE: Stoff[] = [['papirark', () => lerret(300, 300, (g) => papir(g, 300, 300))]];
const ferdige = new Map<string, string>();
const lag = async (el: HTMLElement, stoffer: Stoff[]) => {
    for (const [navn, tegn] of stoffer) {
        let url = ferdige.get(navn);
        if (!url) {
            url = await adresse(tegn());
            ferdige.set(navn, url);
        }
        el.style.setProperty(`--${navn}`, `url("${url}")`);
    }
};
const naarLedig = (f: () => void) =>
    'requestIdleCallback' in window
        ? requestIdleCallback(f, { timeout: 4000 })
        : setTimeout(f, 900);
/** Skriften må være på plass før noe tegnes med den. */
const skrift = Promise.all([
    document.fonts.load("400 20px 'IM Fell English'", 'NØ'),
    document.fonts.load("700 20px 'Alegreya Sans'", 'NØ'),
]).catch(() => {});
export const kle = (el: HTMLElement) => {
    void skrift.then(() => lag(el, FORST)).then(() => naarLedig(() => void lag(el, SENERE)));
};
