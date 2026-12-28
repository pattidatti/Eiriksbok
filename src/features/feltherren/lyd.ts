// All lyd i Feltherren. Motoren er felles med Kjøpmannen (src/lib/spillyd).
// Filene lages av scripts/spill-lyd/feltherren.py.
import { Lydbok } from '../../lib/spillyd/lydbok';
import LYDER from './lydplan.json';
import MUSIKK from './musikkplan.json';
import type { Miljo, Stemning, Stykke } from './stemning';

type Lydnavn = keyof typeof LYDER;

const lagBok = () =>
    new Lydbok<Lydnavn, Stykke, Miljo>({
        mappe: '/audio/feltherren/',
        effekter: LYDER,
        steder: ['mark', 'vind', 'leir', 'kamp', 'marsj', 'hest'],
        musikk: {
            plan: MUSIKK,
            mappe: '/audio/feltherren/musikk/',
            utenHvile: ['marsj', 'legion', 'frost', 'kamp', 'knipe', 'seier'],
            treg: 0.6,
            dynamisk: true,
        },
        musikkstyrke: 0.38,
        luft: {
            stot: 0.25,
            piler: 0.3,
            nedslag: 0.3,
            hester: 1.2,
            horn_angrip: 0.9,
            horn_bra: 0.8,
            horn_au: 0.8,
            horn_tilbake: 0.8,
        },
        musikknokkel: 'feltherren-musikk',
        lydnokkel: { navn: 'feltherren-lyd', av: 'av', paa: 'paa' },
        knapp: 'trykk',
    });

let bok: ReturnType<typeof lagBok> | null = null;
let naa: Stemning | null = null;

/** Lyden lever så lenge siden er åpen. Kalles i en useEffect, og svarer med hvordan den ryddes bort. */
export const aapneLyd = () => {
    const min = lagBok();
    bok = min;
    // Musikken går sin egen gang, også når ingenting tegnes på nytt
    const klokke = setInterval(() => {
        if (!naa) return;
        min.musikk(naa.stykker, naa.styrke, naa.dempet);
        min.sted(naa.miljo);
        min.dump(naa.dump);
    }, 120);
    if (import.meta.env.DEV) Object.assign(window, { __feltlyd: min });
    return () => {
        clearInterval(klokke);
        min.dispose();
        if (bok === min) bok = null;
    };
};
export const settStemning = (s: Stemning) => {
    naa = s;
};

const lest = (nokkel: string) => {
    try {
        return localStorage.getItem(nokkel) !== 'av';
    } catch {
        return true;
    }
};
// Knappene tegnes første gang før lyden er åpnet, så da leser vi rett fra lageret
export const lydErPaa = () => (bok ? !bok.isMuted() : lest('feltherren-lyd'));
export const settLyd = (paa: boolean) => bok?.setMuted(!paa);
export const musikkErPaa = () => bok?.musikkPaa ?? lest('feltherren-musikk');
export const byttMusikk = () => bok?.byttMusikk();

const spill = (navn: Lydnavn, styrke = 1, side = 0) => bok?.spill(navn, styrke, side);

/** `side` er -1 helt til venstre på marka og 1 helt til høyre. */
export const LYD = {
    trykk: () => spill('trykk', 0.7),
    velg: () => spill('velg', 0.8),
    ordre: () => spill('ordre', 0.8),
    hold: () => spill('hold', 0.9),
    tilbake: () => spill('horn_tilbake', 0.8),
    angrip: () => spill('horn_angrip', 0.8),
    klirr: (side = 0) =>
        bok?.enAv(
            ['klirr1', 'klirr2', 'klirr3', 'klirr4', 'skjold1', 'skjold2'],
            0.16 + Math.random() * 0.2,
            side
        ),
    stot: (side = 0) => spill('stot', 0.85, side),
    hester: (side = 0) => spill('hester', 0.6, side),
    piler: (side = 0) => spill('piler', 0.6, side),
    nedslag: (side = 0) => spill('nedslag', 0.45, side),
    bra: () => spill('horn_bra', 0.7),
    aau: () => spill('horn_au', 0.7),
    /** Trommene hører til musikken. Er den skrudd av, holder disse marsjen i gang. */
    tromme: (hardt: number, lett: boolean) => {
        if (!musikkErPaa()) spill(lett ? 'tromme2' : 'tromme1', (lett ? 0.25 : 0.5) + hardt * 0.3);
    },
    start: () => spill('fan_start'),
    seier: () => {
        spill('fan_seier');
        spill('jubel', 0.5);
    },
    klar: () => spill('fan_klar', 0.9),
    tap: () => spill('fan_tap', 0.9),
    stjerne: (nr: number) =>
        spill((['stjerne1', 'stjerne2', 'stjerne3'] as const)[Math.min(2, nr)], 0.8),
};
