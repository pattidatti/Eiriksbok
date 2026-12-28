// Byggeskolen: åtte korte brett med én ny ting på hvert. En hånd viser grepet, og på flere av
// brettene ser eleven feilen skje før løsningen. Det siste brettet har ingen hånd.

import { boks, elv, hus, SLETTE, vegger, type Brett, type Steg } from './brett';
import { loddrett } from './geometri';
import type { Del, Punkt } from './typer';

const p = (x: number, y: number): Punkt => ({ x, y });
const egne = (deler: Del[]) => deler.filter((d) => !d.t0);
const topp = (d: Del) => Math.max(d.a.y, d.b.y);
const buen = (deler: Del[]) => deler.find((d) => !loddrett(d))?.bue ?? 0;

const FOERST: Steg = {
    tekst: 'Ta bort stillaset og se',
    vis: 'knapp',
    gjort: (_, forsok) => forsok > 0,
};
const PROV: Steg = { tekst: 'Ta bort stillaset', vis: 'knapp', gjort: () => false };

const soyle = (id: number, x: number, h: number): Del => ({
    id,
    a: p(x, 0),
    b: p(x, h),
    bue: 0,
    t: 0.8,
    t0: 0.8,
    laast: true,
});

/** Buen som hører til brettet, fra vegg til vegg. */
const tak = (halv: number, y: number, bue: number, t: number, laast?: true): Del => ({
    id: 3,
    a: p(-halv, y),
    b: p(halv, y),
    bue,
    t,
    t0: t,
    laast,
});

export const SKOLEN: Brett[] = [
    {
        id: 'soyla',
        navn: 'Søyla',
        maal: 'Hold den tunge steinen oppe',
        stein: 6,
        bakke: SLETTE,
        start: [],
        soner: [],
        fester: [p(0, 0), p(0, 3)],
        laster: [{ slag: 'blokk', vekt: 300, start: 1, x: 0, y: 3.3 }],
        speil: false,
        utsnitt: { x0: -3.6, x1: 3.6, y0: -1, y1: 6.2 },
        t: 0.8,
        enkel: true,
        steg: [
            {
                tekst: 'Dra en søyle opp til steinen',
                vis: { fra: p(0, 0), til: p(0, 3) },
                gjort: (d) => egne(d).some((e) => topp(e) > 2.4 && Math.abs(e.a.x - e.b.x) < 0.3),
            },
            PROV,
        ],
        funn: 'Stein tåler å bli klemt. Søyla di bar 30 tonn.',
        ekte: 'Søylene i Parthenon i Athen er runde steiner stablet oppå hverandre.',
    },
    {
        id: 'bjelken',
        navn: 'Bjelken',
        maal: 'Legg et steintak som ikke sprekker',
        stein: 9,
        bakke: SLETTE,
        start: [soyle(1, -3, 3), soyle(2, 3, 3)],
        soner: [],
        fester: [],
        dekk: { x0: -2.6, x1: 2.6, y: 3 },
        speil: false,
        utsnitt: { x0: -4.3, x1: 4.3, y0: -1, y1: 5.2 },
        enkel: true,
        steg: [
            {
                tekst: 'Dra en bjelke over',
                vis: { fra: p(-3, 3), til: p(3, 3) },
                gjort: (d) => egne(d).some((e) => !loddrett(e)),
            },
            FOERST,
            {
                tekst: 'Den sprakk! Støtt den på midten',
                vis: { fra: p(0, 0), til: p(0, 3) },
                gjort: (d) => egne(d).some((e) => loddrett(e) && topp(e) > 2.7),
            },
            PROV,
        ],
        funn: 'En lang bjelke strekkes på undersiden og sprekker. En kort holder.',
        ekte: 'Derfor står søylene tett i de gamle greske templene.',
    },
    {
        ...elv(2.5),
        id: 'buen',
        navn: 'Buen',
        maal: 'Få mannen over uten søyle',
        stein: 7,
        start: [{ id: 3, a: p(-3, 0), b: p(3, 0), bue: 0, t: 0.6, t0: 0.6 }],
        laster: [{ slag: 'mann', vekt: 1, start: 0.9 }],
        vei: [-4.2, 4.2],
        speil: false,
        utsnitt: { x0: -5, x1: 5, y0: -3, y1: 4.5 },
        enkel: true,
        steg: [
            {
                tekst: 'Dra midten opp til en bue',
                vis: { fra: p(0, 0.3), til: p(0, 1.8) },
                gjort: (d) => buen(d) > 0.6,
            },
            PROV,
        ],
        funn: 'I en bue blir steinene klemt sammen, ikke strukket. Derfor holder den.',
        ekte: 'Pont du Gard i Frankrike er nesten 2000 år gammel. Romerne bygde den av slike buer.',
    },
    {
        ...hus(2.5, 3),
        id: 'hoy',
        navn: 'Flat eller høy',
        maal: 'Få taket til å skyve mindre',
        stein: 9,
        start: [...vegger(2.5, 3, 1.2, true), tak(3.1, 3, 0.8, 0.6)],
        utsnitt: { x0: -5.6, x1: 5.6, y0: -1, y1: 7 },
        enkel: true,
        visSkyv: true,
        steg: [
            FOERST,
            {
                tekst: 'Dra buen høyere',
                vis: { fra: p(0, 4.1), til: p(0, 6) },
                gjort: (d) => buen(d) > 1.9,
            },
            PROV,
        ],
        funn: 'En flat bue skyver hardt til sidene. En høy bue skyver mindre.',
        ekte: 'Spisse buer skyver mindre enn runde. Det brukte de som bygde de store gotiske kirkene.',
    },
    {
        ...hus(2.5, 4),
        id: 'veggen',
        navn: 'Veggen',
        maal: 'Få veggene til å stå imot',
        stein: 12,
        start: [...vegger(2.5, 4, 0.8, true), tak(2.9, 4, 1.5, 0.6, true)],
        utsnitt: { x0: -6, x1: 6, y0: -1, y1: 7 },
        t: 1.2,
        enkel: true,
        steg: [
            FOERST,
            {
                tekst: 'Sett en pilar inntil veggen',
                vis: { fra: p(3.9, 0), til: p(3.9, 3.5) },
                gjort: (d) => egne(d).some((e) => loddrett(e) && topp(e) > 2.7),
            },
            PROV,
        ],
        funn: 'Buen skyver veggen utover. En pilar på utsiden skyver tilbake.',
        ekte: 'Slike pilarer heter strebepilarer. Du ser dem på utsiden av mange gamle steinkirker.',
    },
    {
        ...hus(3, 3),
        id: 'tyngden',
        navn: 'Tyngden',
        maal: 'Få skyvet til å gå nedover',
        stein: 12,
        start: [...vegger(3, 4, 1.2, true), tak(3, 3, 0.8, 0.6, true)],
        utsnitt: { x0: -5.6, x1: 5.6, y0: -1, y1: 8 },
        t: 1.2,
        enkel: true,
        steg: [
            FOERST,
            {
                tekst: 'Bygg veggen høyere',
                vis: { fra: p(3.6, 4), til: p(3.6, 7) },
                gjort: (d) => egne(d).some((e) => loddrett(e) && topp(e) > 5.9),
            },
            PROV,
        ],
        funn: 'Tung stein på toppen presser den gule streken ned og inn i veggen igjen.',
        ekte: 'De spisse tårnene utenpå gotiske kirker er ikke bare pynt. De gjør pilarene tyngre.',
    },
    {
        ...hus(3.5, 8),
        id: 'strebebuen',
        navn: 'Strebebuen',
        maal: 'Støtt veggen over gangen',
        stein: 12,
        start: [
            ...vegger(3.5, 8, 0.8, true),
            tak(3.9, 8, 2.5, 0.4, true),
            ...[-1, 1].map((s, i) => ({
                id: 4 + i,
                a: p(s * 7.3, 0),
                b: p(s * 7.3, 3),
                bue: 0,
                t: 1.6,
                t0: 1.6,
                laast: true as const,
            })),
        ],
        soner: [
            { x0: -3.5, x1: 3.5, y0: 0, y1: 8, slag: 'rom' },
            { x0: 4.3, x1: 6.5, y0: 0, y1: 3, slag: 'rom' },
            { x0: -6.5, x1: -4.3, y0: 0, y1: 3, slag: 'rom' },
        ],
        utsnitt: { x0: -8.6, x1: 8.6, y0: -1, y1: 11.5 },
        enkel: true,
        steg: [
            {
                tekst: 'Dra fra pilaren opp til veggen',
                vis: { fra: p(7.3, 3), til: p(4.3, 7) },
                gjort: (d) => egne(d).some((e) => !loddrett(e) && topp(e) > 6.2),
            },
            PROV,
        ],
        funn: 'Støtten må treffe høyt, der buen skyver. Så går kraften ned gjennom pilaren.',
        ekte: 'En slik støtte heter strebebue. Du kan se dem utenfor Notre-Dame i Paris.',
    },
    {
        id: 'naa',
        navn: 'Nå du!',
        maal: 'Bær steinen over veien',
        stein: 16,
        bakke: [boks(-40, 40, -10, 0)],
        start: [],
        soner: [{ x0: -2.5, x1: 2.5, y0: 0, y1: 2.5, slag: 'rom' }],
        fester: [],
        laster: [{ slag: 'blokk', vekt: 60, start: 1, x: 0, y: 7 }],
        speil: true,
        utsnitt: { x0: -5.6, x1: 5.6, y0: -1, y1: 9 },
        steg: [],
        funn: 'Du fant ut selv hvordan kraften kommer trygt ned i bakken.',
        ekte: 'Byggmestrene i middelalderen fulgte faste regler for mål og form. Mye av det kom fra erfaring.',
    },
];
