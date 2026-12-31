// De små, hemmelige hulene. De står ikke på noe kart før noen har funnet dem.

import { FURUA, HAUGPLAN, TVIST } from './haug';
import { BRUA, BRUPLAN, BRUSE, ENDE } from './brutroll';
import { BERGET, BRYLLUPSPLAN, GYLLEN, INNGANG } from './bryllup';
import { KRIMSPLAN, type Plan } from './krims';
import type { Dyr } from './kryp';
import type { Tingen } from './ting';

export type Hulekjempe = {
    navn: string;
    under: string;
    /** Det som ligger igjen på gulvet der den slår. */
    slag: 'is' | 'ild' | 'konge' | 'tvist' | 'brud' | 'bruse';
    niva: number;
    /** Livet, når det ikke skal følge nivået. */
    liv?: number;
    /** Farger som ganges med modellen, og fargen på øynene. */
    farge: [number, number, number];
    oye: string;
};
export type Smaahule = {
    nr: number;
    id: string;
    navn: string;
    /** Det du får høre når du finner den. */
    om: string;
    /** Det verten på vertshuset har hørt. */
    rykte: string;
    x: number;
    z: number;
    /** Retningen åpningen vender. */
    r: number;
    /** Hvilke farger og vekster det er der inne. */
    sone: number;
    /** Nivået på monstrene i det første rommet. Så blir det litt verre for hvert rom. */
    dyp: number;
    /** Monstrene i hvert rom. Det siste rommet har den store kista. */
    hvem: [Dyr, number][][];
    kobber: number;
    skatt: [Tingen, number][];
    /** Kjempa som venter innerst, i de to farligste hulene. */
    sjef?: Hulekjempe;
    /** Hula går ned i en haug på flat mark, og ikke inn i et berg. */
    haug?: true;
    /** Det siste rommet har et ungt troll som sover. Et voksent har 130 liv og styrke 1. */
    sover?: { liv: number; styrke: number };
    /** Kister som alltid står i et bestemt rom, så eleven er klar for det neste. */
    fast?: Record<number, [Tingen, number][]>;
    /** Hula er tegnet for hånd, med porter og gåter. */
    plan?: Plan;
};
type Raa = Omit<Smaahule, 'nr'>;
export const HULER: Smaahule[] = (
    [
        {
            id: 'draape',
            navn: 'Dråpehula',
            om: 'Rett under stupet der du begynte',
            rykte: 'Står du stille under Utkikken, hører du noe som drypper inne i fjellet.',
            x: 4,
            z: 298,
            r: 3.92,
            sone: 1,
            dyp: 2,
            hvem: [[], [['tusse', 2]], [['tusse', 3]], [['tusse', 4]]],
            kobber: 34,
            skatt: [
                ['ild', 3],
                ['suppe', 2],
                ['kobbermalm', 5],
            ],
        },
        {
            id: 'ravn',
            navn: 'Ravnehula',
            om: 'Tussene har gravd seg inn under borgen',
            rykte: 'Ragna i Ravneborg klager over bråk i kjelleren. Hun har ingen kjeller.',
            x: 185,
            z: 137,
            r: 1.57,
            sone: 0,
            dyp: 3,
            hvem: [
                [],
                [['tusse', 3]],
                [['edderkopp', 2]],
                [
                    ['gloso', 2],
                    ['edderkopp', 1],
                ],
            ],
            kobber: 40,
            skatt: [
                ['barre', 3],
                ['olje', 2],
                ['tau', 2],
            ],
        },
        {
            id: 'sopp',
            navn: 'Soppgrotta',
            om: 'Alt som vokser her, lyser i mørket',
            rykte: 'Vest for enga er det et berg som lyser svakt om natta.',
            x: -332,
            z: 96,
            r: 1.96,
            sone: 4,
            dyp: 4,
            hvem: [[], [['edderkopp', 2]], [['edderkopp', 3]], [['tusse', 4]], [['edderkopp', 4]]],
            kobber: 48,
            skatt: [
                ['urt', 6],
                ['silke', 4],
                ['suppe', 2],
            ],
        },
        {
            id: 'ekko',
            navn: 'Ekkohula',
            om: 'Rop, og noe roper tilbake',
            rykte: 'Øst for borgen svarer fjellet når du roper. Det pleier ikke fjell å gjøre.',
            x: 576,
            z: 82,
            r: 3.92,
            sone: 1,
            dyp: 5,
            hvem: [
                [],
                [['ulv', 2]],
                [['ulv', 3]],
                [['troll', 1]],
                [
                    ['ulv', 3],
                    ['troll', 1],
                ],
            ],
            kobber: 56,
            skatt: [
                ['iskrystall', 4],
                ['barre', 3],
                ['is', 2],
            ],
        },
        {
            id: 'rubin',
            navn: 'Rubingangen',
            om: 'Veggene er fulle av røde steiner',
            rykte: 'En steinhugger kom tilbake fra nordvest med røde fingre og et stort smil.',
            x: -308,
            z: -345,
            r: 1.18,
            sone: 2,
            dyp: 6,
            hvem: [[], [['gloso', 3]], [['troll', 1]], [['edderkopp', 4]], [['troll', 2]]],
            kobber: 60,
            skatt: [
                ['jern', 4],
                ['gullskaal', 1],
                ['olje', 3],
            ],
        },
        {
            id: 'smugler',
            navn: 'Smuglerhula',
            om: 'Noen har gjemt noe her, og glemt å hente det',
            rykte: 'Ved havet, bak den bratte klippen øst for Havna, forsvant det båter før i tida.',
            x: -381,
            z: 2171,
            r: 5.1,
            sone: 0,
            dyp: 22,
            hvem: [[], [['draug', 4]], [['edderkopp', 4]], [['draug', 5]], [['troll', 2]]],
            kobber: 90,
            skatt: [
                ['gullskaal', 2],
                ['silke', 4],
                ['fiskesuppe', 3],
            ],
        },
        {
            id: 'rot',
            navn: 'Rothulen',
            om: 'Røttene til hele skogen møtes her nede',
            rykte: 'Trærne i Skogkanten har samme røtter, sier de. Finn stedet der røttene kommer ut.',
            x: -2645,
            z: 101,
            r: 2.35,
            sone: 4,
            dyp: 14,
            hvem: [
                [],
                [['edderkopp', 4]],
                [['edderkopp', 5]],
                [
                    ['troll', 1],
                    ['edderkopp', 2],
                ],
                [['edderkopp', 6]],
            ],
            kobber: 100,
            skatt: [
                ['silke', 8],
                ['jernbarre', 2],
                ['gullskaal', 1],
            ],
        },
        {
            id: 'ishall',
            navn: 'Ishallen',
            om: 'Her har ingen gått på hundre år',
            rykte: 'Under Isen ligger det en sal av bare is. Ulvene passer på den.',
            x: 1742,
            z: -2602,
            r: 1.18,
            sone: 3,
            dyp: 52,
            hvem: [
                [],
                [['ulv', 4]],
                [['ulv', 5]],
                [
                    ['troll', 1],
                    ['ulv', 3],
                ],
                [['kjempe', 1]],
            ],
            sjef: {
                navn: 'Rimkallen',
                under: 'Alt han slår på, blir til is',
                slag: 'is',
                niva: 60,
                farge: [0.74, 1.04, 1.42],
                oye: '#e8fbff',
            },
            kobber: 220,
            skatt: [
                ['iskrystall', 8],
                ['stjernemalm', 1],
                ['jernbarre', 2],
            ],
        },
        {
            id: 'glo',
            navn: 'Glohulen',
            om: 'Steinen er varm å ta på',
            rykte: 'Ved Krateret puster fjellet varmt. Den som følger varmen inn, blir rik eller stekt.',
            x: 4226,
            z: -1020,
            r: 5.49,
            sone: 5,
            dyp: 72,
            hvem: [[], [['gloso', 5]], [['troll', 2]], [['troll', 2]], [['kjempe', 1]]],
            sjef: {
                navn: 'Glokallen',
                under: 'Når han tramper, brenner gulvet',
                slag: 'ild',
                niva: 80,
                farge: [1.5, 0.66, 0.46],
                oye: '#ffb02e',
            },
            kobber: 300,
            skatt: [
                ['varmestein', 4],
                ['stjernemalm', 2],
                ['gullskaal', 2],
            ],
        },
        {
            // Den første hula: på veien fra enga til byen, og ferdig på fem minutter.
            id: 'snork',
            navn: 'Snorkehaugen',
            om: 'Noen snorker der nede. Høyt.',
            rykte: 'Mellom enga og Klokkeheim ligger det en haug som snorker. Hauger pleier ikke å gjøre det.',
            x: -64,
            z: 78,
            r: 5.56,
            sone: 0,
            dyp: 1,
            hvem: [[], [['tusse', 2]], [['tusse', 3]], [['troll', 1]]],
            haug: true,
            sover: { liv: 96, styrke: 0.55 },
            fast: {
                3: [
                    ['ild', 3],
                    ['suppe', 2],
                ],
            },
            kobber: 45,
            skatt: [
                ['ild', 3],
                ['barre', 3],
                ['suppe', 2],
            ],
        },
        {
            // Hula til tyven i byen. Se krims.ts.
            id: 'krims',
            navn: 'Krimskramshula',
            om: 'Alt her nede tilhører noen andre',
            rykte: 'Noen har sett små fotspor fra Klokkeheim og bort til berget. De går begge veier.',
            x: 114,
            z: 96,
            r: 3.93,
            sone: 0,
            dyp: 5,
            hvem: [[], [], [['tusse', 4]], [], [['tusse', 2]], [['tusse', 3]], [['kjempe', 1]]],
            sjef: {
                navn: 'Kong Krimskrams',
                under: 'Få ham til å løpe i veggen!',
                slag: 'konge',
                niva: 4,
                liv: 620,
                farge: [1.08, 1, 0.95],
                oye: '#ffe45c',
            },
            fast: {
                3: [
                    ['ild', 2],
                    ['suppe', 2],
                ],
            },
            plan: KRIMSPLAN,
            kobber: 120,
            skatt: [
                ['gullskaal', 2],
                ['barre', 4],
                ['suppe', 2],
            ],
        },
        {
            // Ryggen til trollungen. Du kommer opp fra den bøyde furua. Se haug.ts.
            id: 'haug',
            navn: 'Trollryggen',
            om: 'Du er på ryggen til en trollunge',
            rykte: 'Øst for Klokkeheim ligger en haug som snorker.',
            x: FURUA.x,
            z: FURUA.z,
            r: 0.4,
            sone: 0,
            dyp: 6,
            hvem: [[], [['tusse', 6]], [], [['edderkopp', 3]], [['tusse', 3]], [['kjempe', 1]]],
            sjef: {
                navn: TVIST.navn,
                under: 'Slå på trommehinna når den lyser!',
                slag: 'tvist',
                niva: 6,
                liv: TVIST.liv,
                farge: [1, 1, 1],
                oye: '#d6ff5c',
            },
            plan: HAUGPLAN,
            kobber: 150,
            skatt: [
                ['oerevoks', 4],
                ['trollhaar', 4],
                ['gullskaal', 1],
            ],
        },
        {
            // Berget til huldrefolket. Du går inn når det løfter seg om natta. Se bryllup.ts.
            id: 'bryllup',
            navn: 'Huldreberget',
            om: 'Ikke spis noe her inne!',
            rykte: 'Sørvest for Klokkeheim hører folk musikk om natta. Fra et berg!',
            x: BERGET.x,
            z: BERGET.z,
            r: INNGANG.v,
            sone: 5,
            dyp: 7,
            hvem: [[], [], [], [], [], [['kjempe', 1]]],
            sjef: {
                navn: GYLLEN.navn,
                under: 'Slå på takta!',
                slag: 'brud',
                niva: GYLLEN.niva,
                liv: GYLLEN.liv,
                farge: [1, 1, 1],
                oye: '#ffd75a',
            },
            plan: BRYLLUPSPLAN,
            kobber: 180,
            skatt: [
                ['gullskaal', 3],
                ['jernbarre', 3],
                ['suppe', 2],
            ],
        },
        {
            // Brua til trollet. Alt skjer oppå den. Se brutroll.ts.
            id: 'brutroll',
            navn: 'Trollbrua',
            om: 'I natt er det du som er trollet',
            rykte: 'Vest for Klokkeheim sitter det et troll og gråter. Høyt!',
            // Du kommer ut der stien fra byen går opp på brua.
            x: BRUA.x + ENDE - 0.6,
            z: BRUA.z,
            r: Math.PI / 2,
            sone: 0,
            dyp: 5,
            hvem: [[], [], []],
            sjef: {
                navn: BRUSE.navn,
                under: 'Lokk ham inn i en sperring!',
                slag: 'bruse',
                niva: BRUSE.niva,
                liv: BRUSE.liv,
                farge: [1, 1, 1],
                oye: '#ffd75a',
            },
            plan: BRUPLAN,
            kobber: 140,
            skatt: [
                ['gullskaal', 2],
                ['bukkeragg', 3],
                ['suppe', 2],
            ],
        },
    ] satisfies Raa[] as Raa[]
).map((h, nr) => ({ ...h, nr }));

/** De som har en åpning i berget. Ryggen til trollungen har ingen. */
export const AAPNINGER = HULER.filter((h) => !h.plan?.rygg && !h.plan?.fest && !h.plan?.bru);

/** Tallet hula bygges av. Den ser lik ut for alle, og er ny i morgen. */
export const huletall = (h: Smaahule, dag: number) => 20000 + h.nr * 1000 + (dag % 1000);
/** Hvilken liten hule tallet hører til, eller null for Dalgrotta. */
export const smaahule = (fro: number): Smaahule | null =>
    fro >= 20000 ? (HULER[Math.floor((fro - 20000) / 1000)] ?? null) : null;

/** Ryggen til trollungen. */
export const TROLLRYGGEN = HULER.find((h) => h.id === 'haug')!;

/** Berget der huldrefolket fester. */
export const HULDREBERGET = HULER.find((h) => h.id === 'bryllup')!;

/** Hula til Kong Krimskrams. */
export const KRIMSHULA = HULER.find((h) => h.id === 'krims')!;

/** Alle hjertesteinene: én i hver hemmelig hule, én hos trollet ute og én hos de to i Dalgrotta. */
export const HJERTESTEINER = HULER.length + 2;

/** Den første hula: kort, og med et ordentlig troll til slutt. Målet dagen etter den første natta går hit. */
export const TROLLHULA = HULER.find((h) => h.id === 'snork') ?? HULER[0];

/** Brua til trollet vest for byen. */
export const TROLLBRUA = HULER.find((h) => h.id === 'brutroll')!;
/** Hulene folk hvisker om nå: de tre første du ikke har tømt. Hulene i historiene er ikke med. */
export const ryktene = (s: { gjort: Record<string, number> }) =>
    HULER.filter((h) => !h.plan && !s.gjort[`kiste:${h.id}`]).slice(0, 3);
