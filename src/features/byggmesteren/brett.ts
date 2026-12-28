// Hva et brett er, og de tre store brettene. Byggeskolen ligger i skolen.ts.
// Tallene er prøvd ut med robotene i testene.

import { VEGG } from './geometri';
import type { Del, Last, Poly, Punkt, Sone } from './typer';

export interface Steg {
    /** Høyst 34 tegn. */
    tekst: string;
    /** Draget hånda viser, eller knappen den peker på. */
    vis?: { fra: Punkt; til: Punkt } | 'knapp';
    /** Er steget gjort? `forsok` er hvor mange ganger stillaset har vært borte. */
    gjort: (deler: Del[], forsok: number) => boolean;
}

export interface Brett {
    id: string;
    navn: string;
    /** Det eleven skal få til. Høyst 34 tegn. */
    maal: string;
    /** Så mye stein eleven har, i kubikkmeter per meter dybde. */
    stein: number;
    bakke: Poly[];
    /** Det som står der når brettet begynner. */
    start: Del[];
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
    /** Tykkelsen nye deler får først. */
    t?: number;
    /** Første øvelser: ingen steinmengde, tykkelse eller speil å tenke på. */
    enkel?: boolean;
    /** Skriv hvor hardt buen skyver, i tonn. */
    visSkyv?: boolean;
    /** Byggeskolen har steg med hånd. De store brettene har ingen. */
    steg: Steg[];
    /** Det eleven fant ut. */
    funn: string;
    /** Et ekte byggverk eller en ekte byggemåte. Kildene står i README. */
    ekte: string;
}

export const boks = (x0: number, x1: number, y0: number, y1: number): Poly => [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
];

export const vegger = (halv: number, h: number, t = VEGG, laast?: true): Del[] =>
    ([-1, 1] as const).map((side, i) => ({
        id: i + 1,
        a: { x: side * (halv + t / 2), y: 0 },
        b: { x: side * (halv + t / 2), y: h },
        bue: 0,
        t,
        fast: side,
        t0: t,
        laast,
        tvilling: 2 - i,
    }));

export const SLETTE = [boks(-40, 40, -10, 0)];

/** En elv med loddrette bredder. Bunnen er med, så eleven ser hvor steinene havner. */
export const elv = (halv: number) => ({
    bakke: [boks(-40, -halv, -10, 0), boks(halv, 40, -10, 0), boks(-halv, halv, -10, -2.6)],
    soner: [{ x0: -halv, x1: halv, y0: -10, y1: 0, slag: 'vann' as const }],
    fester: [
        { x: -halv - 0.5, y: 0 },
        { x: halv + 0.5, y: 0 },
    ],
});

export const hus = (halv: number, h: number) => ({
    bakke: SLETTE,
    soner: [{ x0: -halv, x1: halv, y0: 0, y1: h, slag: 'rom' as const }],
    fester: [],
    dekk: { x0: -halv, x1: halv, y: h },
    speil: true,
});

export const PROVEN: Brett[] = [
    {
        ...elv(4),
        id: 'elva',
        navn: 'Elva',
        maal: 'Få oksen med steinlasset over',
        stein: 9,
        start: [],
        laster: [
            { slag: 'mann', vekt: 1, start: 1 },
            { slag: 'okse', vekt: 20, start: 1.7 },
        ],
        vei: [-6, 6],
        speil: false,
        utsnitt: { x0: -7.2, x1: 7.2, y0: -3, y1: 6 },
        steg: [],
        funn: 'Buen tåler vekten bare når den gule streken holder seg inne i steinen.',
        ekte: 'Ponte Fabricio i Roma er fra 62 før Kristus. Folk går over buene ennå.',
    },
    {
        ...hus(3, 5),
        id: 'hallen',
        navn: 'Hallen',
        maal: 'Legg tak av stein, vegg til vegg',
        stein: 17,
        start: vegger(3, 5),
        utsnitt: { x0: -7.5, x1: 7.5, y0: -1, y1: 9.5 },
        steg: [],
        funn: 'Taket skyver veggene utover. Du ga dem noe som skyver tilbake.',
        ekte: 'I 1284 raste deler av det høye hvelvet i kirka i Beauvais. Forskere er uenige om hvorfor.',
    },
    {
        ...hus(4.5, 12),
        id: 'kirka',
        navn: 'Kirka',
        maal: 'Legg tak av stein på kirka',
        stein: 32,
        start: vegger(4.5, 12),
        utsnitt: { x0: -10.5, x1: 10.5, y0: -1, y1: 18.5 },
        steg: [],
        funn: 'Støtten fører skyvet ned i bakken. Da kan høye vegger være tynne.',
        ekte: 'Nidarosdomen i Trondheim har slike strebebuer. De hjelper de høye veggene å stå imot.',
    },
];
