// De tre brettene. Tallene er prøvd ut med robotene i byggmesteren.test.ts.

import type { Del, Last, Poly, Punkt, Sone } from './typer';
import { VEGG } from './geometri';

export interface Brett {
    navn: string;
    /** Det eleven skal få til, på noen få ord. */
    maal: string;
    /** Så mye stein eleven har, i kubikkmeter per meter dybde. */
    stein: number;
    bakke: Poly[];
    vegger: Del[];
    soner: Sone[];
    /** Prikker som er gode å feste i. */
    fester: Punkt[];
    /** Taket skal dekke alt fra x0 til x1, over høyden y. */
    dekk?: { x0: number; x1: number; y: number };
    laster?: Last[];
    vei?: [number, number];
    /** Bygg likt på begge sider av x = 0. */
    speil: boolean;
    /** Utsnittet som alltid skal synes. */
    utsnitt: { x0: number; x1: number; y0: number; y1: number };
    klart: string;
    historie: string;
}

const boks = (x0: number, x1: number, y0: number, y1: number): Poly => [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
];

const vegger = (halv: number, h: number): Del[] =>
    ([-1, 1] as const).map((side, i) => ({
        id: i + 1,
        a: { x: side * (halv + VEGG / 2), y: 0 },
        b: { x: side * (halv + VEGG / 2), y: h },
        bue: 0,
        t: VEGG,
        fast: side,
        tvilling: 2 - i,
    }));

const hus = (halv: number, h: number) => ({
    bakke: [boks(-40, 40, -10, 0)],
    vegger: vegger(halv, h),
    soner: [{ x0: -halv, x1: halv, y0: 0, y1: h, slag: 'rom' as const }],
    fester: [],
    dekk: { x0: -halv, x1: halv, y: h },
    speil: true,
});

export const BRETT: Brett[] = [
    {
        navn: 'Elva',
        maal: 'Bygg ei bru som tåler oksen med steinlasset.',
        stein: 9,
        // Elvebunnen er med, så eleven ser hvor steinene havner.
        bakke: [boks(-40, -4, -10, 0), boks(4, 40, -10, 0), boks(-4, 4, -10, -2.6)],
        vegger: [],
        soner: [{ x0: -4, x1: 4, y0: -10, y1: 0, slag: 'vann' }],
        fester: [
            { x: -4.5, y: 0 },
            { x: 4.5, y: 0 },
        ],
        laster: [
            { slag: 'mann', vekt: 1, start: 1.8 },
            { slag: 'okse', vekt: 20, start: 3.2 },
        ],
        vei: [-7.5, 7.5],
        speil: false,
        utsnitt: { x0: -9, x1: 9, y0: -3, y1: 6 },
        klart: 'Buen leder vekten ut til sidene og ned i bakken. Steinene blir bare klemt sammen, og det tåler de.',
        historie: 'Romerne bygde bruer av stein på denne måten. Noen av dem er i bruk ennå.',
    },
    {
        ...hus(3, 5),
        navn: 'Hallen',
        maal: 'Legg tak av stein over rommet, fra vegg til vegg.',
        stein: 17,
        utsnitt: { x0: -9, x1: 9, y0: -1, y1: 10 },
        klart: 'Buen skyver veggene utover. Du ga dem noe som skyver tilbake.',
        historie: 'Mange kirker fra middelalderen har tykke murer eller pilarer av samme grunn.',
    },
    {
        ...hus(4.5, 10),
        navn: 'Kirka',
        maal: 'Legg tak av stein på den høye kirka.',
        stein: 22.5,
        utsnitt: { x0: -12, x1: 12, y0: -1, y1: 16 },
        klart: 'Skyvet fra taket går gjennom støtten og ned i bakken. Da kan høye vegger være tynne.',
        historie:
            'Støttebuer på utsiden kalles strebebuer. Du kan se dem utenfor Notre-Dame i Paris.',
    },
];
