// Hjelperne. Når eleven handler i mange byer, kan noen passe på en hel region: kjøpe skip der det er fullt, bygge ut
// det som arbeider hele tida, og la byene vokse. De bruker de samme rådene som rådgiveren, og aldri mer enn de får lov til.
import { type Tiltak, tiltak, utfor } from './raad';
import type { Verden } from './verden';

export type Ordre = 'skip' | 'alt' | 'fri';
export interface Region {
    id: string;
    navn: string;
    byer: string[];
    /** Den som kan ansettes der. */
    hvem: string;
    ansikt: string;
    om: string;
}
export const REGIONER: Region[] = [
    {
        id: 'sor',
        navn: 'Byene ved Lübeck',
        byer: ['lubeck', 'luneburg', 'hamburg', 'stralsund', 'skanor', 'kobenhavn'],
        hvem: 'Grete',
        ansikt: 'f-grete',
        om: 'Vokste opp på kaia i Lübeck og kan regne i hodet.',
    },
    {
        id: 'ost',
        navn: 'Byene i øst',
        byer: ['danzig', 'visby', 'stockholm', 'riga', 'reval', 'novgorod'],
        hvem: 'Jurgen',
        ansikt: 'f-jurgen',
        om: 'Har seilt til Novgorod tolv ganger og snakker fire språk.',
    },
    {
        id: 'nord',
        navn: 'Byene i nord',
        byer: ['bergen', 'oslo', 'trondheim'],
        hvem: 'Sunniva',
        ansikt: 'f-sunniva',
        om: 'Kjenner hver fisker mellom Bergen og Trondheim.',
    },
    {
        id: 'vest',
        navn: 'Byene i vest',
        byer: ['brugge', 'london', 'boston', 'koln'],
        hvem: 'Pieter',
        ansikt: 'f-pieter',
        om: 'Har øye for godt klede og lar seg aldri lure.',
    },
    {
        id: 'innland',
        navn: 'Byene i innlandet',
        byer: ['frankfurt', 'nurnberg', 'praha', 'krakow'],
        hvem: 'Ludmila',
        ansikt: 'f-ludmila',
        om: 'Kjenner alle fjellpass og alle vertshus langs veien.',
    },
    {
        id: 'atlant',
        navn: 'Byene ved Atlanterhavet',
        byer: ['rouen', 'bordeaux', 'lisboa', 'sevilla'],
        hvem: 'Duarte',
        ansikt: 'f-duarte',
        om: 'Leser vinden på Biscaya som andre leser en bok.',
    },
    {
        id: 'middelvest',
        navn: 'Byene vest i Middelhavet',
        byer: ['barcelona', 'marseille', 'genova', 'firenze', 'tunis'],
        hvem: 'Caterina',
        ansikt: 'f-caterina',
        om: 'Datter av en bankmann. Hun finner alltid feilen i regnskapet.',
    },
    {
        id: 'middelost',
        navn: 'Byene øst i Middelhavet',
        byer: ['venezia', 'ragusa', 'konstantinopel', 'aleksandria'],
        hvem: 'Selim',
        ansikt: 'f-selim',
        om: 'Snakker syv språk og pruter på alle sammen.',
    },
];
export const region = (id: string) => REGIONER.find((r) => r.id === id)!;

/** Så mange byer i regionen må være med i handelen før en hjelper har noe å gjøre. */
export const FRA = 3;
const SEK = 5;
/** Så stor del av pengene en hjelper kan bruke på én ting. */
const DEL = 0.2;

export const ansettpris = (g: Verden) => Math.round((200 * g.dyrere) / 10) * 10;
export const aarslonn = (g: Verden) => Math.round((25 * g.dyrere) / 5) * 5;
export const med = (g: Verden, id: string) => {
    const byer = region(id).byer;
    const koblet = new Set(g.s.ruter.flatMap((r) => [r.a, r.b]));
    return byer.filter((b) => koblet.has(b)).length;
};
export const kanAnsette = (g: Verden, id: string) =>
    g.fri && g.byer.length >= 7 && med(g, id) >= FRA && !faktor(g, id);
export const faktor = (g: Verden, id: string) => g.v.faktorer!.find((f) => f.id === id);

export function ansett(g: Verden, id: string): boolean {
    if (!kanAnsette(g, id) || g.s.mark < ansettpris(g)) return false;
    g.s.mark -= ansettpris(g);
    g.v.faktorer!.push({ id, ordre: 'skip', neste: g.s.tid + SEK, gjort: 0, brukt: 0 });
    g.skriv(`${region(id).hvem} begynte å passe på ${region(id).navn.replace('B', 'b')} for deg.`);
    g.si('ansatt', { tekst: id });
    return true;
}
export function giOrdre(g: Verden, id: string, ordre: Ordre) {
    const f = faktor(g, id);
    if (f) f.ordre = ordre;
}
const LOV: Record<Ordre, Tiltak['slag'][]> = {
    skip: ['skip'],
    alt: ['skip', 'utvid', 'voks', 'bygg'],
    fri: [],
};
const stedet = (t: Tiltak) => ('by' in t ? [t.by] : [t.a, t.b]);

export function faktorene(g: Verden) {
    for (const f of g.v.faktorer!) {
        if (g.s.tid < f.neste) continue;
        f.neste = g.s.tid + SEK;
        if (f.ordre === 'fri') continue;
        const { byer } = region(f.id);
        const lov = LOV[f.ordre];
        const t = tiltak(g).find(
            (x) =>
                lov.includes(x.slag) &&
                x.verdi > 0.35 &&
                x.pris <= g.s.mark * DEL &&
                stedet(x).some((b) => byer.includes(b))
        );
        if (!t || !utfor(g, t)) continue;
        f.gjort++;
        f.brukt += t.pris;
        g.si('faktor', { by: stedet(t)[0], tekst: `${f.id}|${t.slag}`, tall: t.pris });
    }
}
/** Lønna betales når året er omme. Den som ikke får lønn, tar seg fri. */
export function lonning(g: Verden) {
    for (const f of g.v.faktorer!) {
        if (f.ordre === 'fri') continue;
        const n = aarslonn(g);
        if (g.s.mark >= n) {
            g.s.mark -= n;
            continue;
        }
        f.ordre = 'fri';
        g.si('uten-lonn', { tekst: f.id });
    }
}
