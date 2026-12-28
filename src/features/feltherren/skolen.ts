// Militærskolen: helt fra side 1, én ny ting per brett. Eleven leser nesten ingenting.
// En hånd viser grepet, tida står stille til eleven har prøvd, og marka svarer.

import { avstand } from './terreng';
import { kampklar, type Slag } from './sim';
import type { Kart, Oppstilt, Plan, Punkt } from './typer';

export interface Steg {
    /** Noen få ord. Tomt betyr at eleven bare skal se hva som skjer. */
    tekst: string;
    /** Veien hånda viser. Den starter hos `fra` og slutter hos `til`, der de er akkurat nå. */
    vis?: { fra?: number; via?: Punkt[]; til?: number };
    /** Knappen «Alle» lyser. */
    alle?: boolean;
    /** Avdelingen eleven skal trykke på. */
    trykk?: number;
    /** Knappen «Hold stand» lyser. */
    hold?: boolean;
    /** Tida står stille til steget er gjort. */
    frys?: boolean;
    gjort: (slag: Slag, valgte: Set<number>) => boolean;
}

export interface Leksjon {
    id: string;
    navn: string;
    steg: Steg[];
    /** Vises når brettet er klart. Én kort setning. */
    laert: string;
    /** Vises når det ikke gikk. Én kort setning. */
    hint: string;
    kart: Kart;
    egne: Oppstilt[];
    fiender: Oppstilt[];
    plan: Plan;
    /** Flagg som skal hentes. */
    flagg?: Punkt[];
    /** Hvor store soldatene tegnes. Er det få av dem, er det plass til at de er store. */
    storrelse: number;
    /** Valget er tatt når alle er i nærkamp. Da spoler vi fram til svaret. */
    spolKamp?: boolean;
    bestaatt: (slag: Slag, flaggTatt: number) => boolean;
}

/** Skogen ligger alltid i kanten, men ikke på samme sted, så brettene ikke ser like ut. */
const KANTER: Kart['skog'][] = [
    [
        { x: 180, y: 50, rx: 150, ry: 44 },
        { x: 980, y: 600, rx: 170, ry: 48 },
    ],
    [
        { x: 640, y: 38, rx: 190, ry: 40 },
        { x: 1060, y: 580, rx: 130, ry: 56 },
    ],
    [
        { x: 330, y: 44, rx: 200, ry: 42 },
        { x: 700, y: 612, rx: 210, ry: 38 },
    ],
];
let brett = 0;
const mark = (deler: Partial<Kart> = {}): Kart => ({
    id: `skole${brett}`,
    leir: true,
    aaser: [],
    skog: KANTER[brett++ % KANTER.length],
    myr: [],
    broer: [],
    ...deler,
});

const buen: Punkt[] = Array.from({ length: 17 }, (_, i) => {
    const v = Math.PI * (0.68 + (i / 16) * 0.64);
    return { x: 800 + Math.cos(v) * 230, y: 320 + Math.sin(v) * 230 };
});

const mine = (slag: Slag) => slag.enheter.filter((e) => e.side === 0);
const slaatt = (slag: Slag) => slag.enheter.filter((e) => e.side === 1 && !kampklar(e)).length;
const paaVei = (id: number) => (slag: Slag) => slag.enheter[id].ordre.slag !== 'staa';
/** Har avdelingen fått ordre om å angripe nettopp denne fienden? */
const skalTa = (id: number, fiende: number) => (slag: Slag) => {
    const { ordre, motstander } = slag.enheter[id];
    return (
        motstander === fiende ||
        (ordre.slag === 'angrip' && ordre.id === fiende) ||
        (ordre.slag === 'gaa' && ordre.saa === fiende)
    );
};
const SE: Steg = { tekst: '', gjort: () => false };

/** Én gjennomføring av et brett: hvilket steg eleven er på, og om det er klart. */
export class Time {
    nr = 0;
    tatt = new Set<number>();
    klart = false;
    /** Det går ikke an å klare brettet lenger. */
    tapt = false;
    private stille = 0;
    private purr = false;
    private leksjon: Leksjon;

    constructor(leksjon: Leksjon) {
        this.leksjon = leksjon;
    }

    get steg() {
        return this.leksjon.steg[this.nr];
    }
    /** Nå skal eleven tegne en rekke på gresset. Da gjelder streken alltid hele hæren. */
    get tegnerRekke() {
        const { vis } = this.steg;
        return !!vis?.via && vis.fra === undefined;
    }
    get tekst() {
        return this.purr ? 'Ta dem som er igjen!' : this.steg.tekst;
    }

    /** Kalles hele tida. `dt` er tida som gikk i slaget siden sist. */
    oppdater(slag: Slag, valgte: Set<number>, dt: number) {
        const { leksjon: l } = this;
        const egne = mine(slag);
        l.flagg?.forEach((f, i) => {
            if (egne.some((e) => avstand(e, f) < 36)) this.tatt.add(i);
        });
        this.klart = l.bestaatt(slag, this.tatt.size);
        if (this.klart) return;
        const maal = this.steg.vis?.til;
        const borte = maal !== undefined && !kampklar(slag.enheter[maal]);
        if (this.nr + 1 < l.steg.length && (borte || this.steg.gjort(slag, valgte))) {
            this.nr++;
            this.stille = 0;
            return;
        }
        // Står alle stille uten at brettet er klart, må eleven få vite hva som mangler.
        const rolig = slag.enheter.every(
            (e) => !kampklar(e) || (e.tilstand === 'klar' && e.ordre.slag === 'staa')
        );
        this.stille = rolig ? this.stille + dt : 0;
        if (!rolig) this.purr = false;
        if (this.stille < 2.2) return;
        this.stille = 0;
        if (egne.some((e) => !kampklar(e))) this.tapt = true;
        else if (l.fiender.length && this.nr === l.steg.length - 1) this.purr = true;
        else this.nr = 0;
    }
}

export const SKOLEN: Leksjon[] = [
    {
        id: 'gaa',
        storrelse: 1.6,
        navn: 'Gå',
        steg: [
            {
                tekst: 'Dra soldatene til flagget',
                vis: { fra: 0, via: [{ x: 780, y: 300 }] },
                gjort: paaVei(0),
            },
            SE,
        ],
        laert: 'De går dit du drar.',
        hint: 'Start på soldatene. Slipp på flagget.',
        kart: mark(),
        egne: [{ type: 'spyd', x: 420, y: 340 }],
        fiender: [],
        plan: 'ingen',
        flagg: [{ x: 780, y: 300 }],
        bestaatt: (_, tatt) => tatt === 1,
    },
    {
        id: 'sving',
        storrelse: 1.5,
        navn: 'Sving',
        steg: [
            {
                tekst: 'Tegn veien gjennom flaggene',
                vis: {
                    fra: 0,
                    via: [
                        { x: 440, y: 190 },
                        { x: 580, y: 215 },
                        { x: 650, y: 340 },
                        { x: 740, y: 460 },
                        { x: 900, y: 400 },
                    ],
                },
                gjort: paaVei(0),
            },
            SE,
        ],
        laert: 'Veien kan svinge akkurat som du vil.',
        hint: 'Hold inne og tegn hele svingen.',
        kart: mark({
            myr: [
                { x: 500, y: 340, rx: 84, ry: 66 },
                { x: 800, y: 270, rx: 90, ry: 66 },
            ],
        }),
        egne: [{ type: 'rytter', x: 300, y: 320 }],
        fiender: [],
        plan: 'ingen',
        flagg: [
            { x: 540, y: 200 },
            { x: 650, y: 340 },
            { x: 900, y: 400 },
        ],
        bestaatt: (_, tatt) => tatt === 3,
    },
    {
        id: 'angrip',
        storrelse: 1.6,
        navn: 'Angrip',
        steg: [
            {
                tekst: 'Dra til de røde',
                vis: { fra: 0, til: 1 },
                gjort: skalTa(0, 1),
            },
            { tekst: '', gjort: (s) => s.enheter[1].tilstand === 'kamp' },
            { tekst: 'Se! De mister motet', gjort: () => false },
        ],
        laert: 'Er den grønne streken tom, flykter de.',
        hint: 'Slipp rett oppå de røde.',
        kart: mark(),
        egne: [{ type: 'sverd', x: 460, y: 320 }],
        fiender: [{ type: 'bue', x: 740, y: 320 }],
        plan: 'ingen',
        bestaatt: (s) => slaatt(s) === 1,
    },
    {
        id: 'ryggen',
        storrelse: 1.6,
        navn: 'Bakfra',
        steg: [
            {
                tekst: 'Hold dem opptatt framme',
                vis: { fra: 0, til: 2 },
                frys: true,
                gjort: skalTa(0, 2),
            },
            {
                tekst: 'Snik deg rundt, og ta dem bakfra',
                vis: {
                    fra: 1,
                    via: [
                        { x: 560, y: 520 },
                        { x: 740, y: 510 },
                        { x: 860, y: 400 },
                        { x: 830, y: 290 },
                    ],
                    til: 2,
                },
                frys: true,
                gjort: skalTa(1, 2),
            },
            SE,
        ],
        laert: 'Ingen kan passe på ryggen sin.',
        hint: 'Den ene framme. Den andre rundt og bak.',
        kart: mark(),
        egne: [
            { type: 'spyd', x: 420, y: 250 },
            { type: 'spyd', x: 420, y: 450 },
        ],
        fiender: [{ type: 'sverd', x: 700, y: 270 }],
        plan: 'ingen',
        bestaatt: (s) => slaatt(s) === 1 && s.regnskap[0].omgaatt.size > 0,
    },
    {
        id: 'hvem',
        storrelse: 1.6,
        navn: 'Spyd og hest',
        steg: [
            {
                tekst: 'Spyd stopper hester',
                vis: { fra: 0, til: 2 },
                frys: true,
                gjort: skalTa(0, 2),
            },
            {
                tekst: 'Hester tar bueskyttere',
                vis: { fra: 1, til: 3 },
                frys: true,
                gjort: skalTa(1, 3),
            },
            SE,
        ],
        laert: 'Alle er gode mot noen. Ingen er gode mot alle.',
        hint: 'Spyd mot hest. Hest mot bue.',
        kart: mark(),
        egne: [
            { type: 'spyd', x: 400, y: 430 },
            { type: 'rytter', x: 400, y: 210 },
        ],
        fiender: [
            { type: 'rytter', x: 800, y: 190 },
            { type: 'bue', x: 800, y: 460 },
        ],
        plan: 'ingen',
        bestaatt: (s) => slaatt(s) === 2 && s.regnskap[0].spydMotRytter > 20,
    },
    {
        id: 'alene',
        storrelse: 1.5,
        navn: 'Nå du!',
        steg: [
            {
                tekst: 'Hvem bør ta hvem?',
                frys: true,
                gjort: (s) => mine(s).every((e) => e.ordre.slag !== 'staa'),
            },
            SE,
        ],
        laert: 'Du så hvem som passet mot hvem.',
        hint: 'Spyd tar hest. Hest tar bue. Sverd tar spyd.',
        kart: mark(),
        egne: [
            { type: 'rytter', x: 400, y: 180 },
            { type: 'spyd', x: 400, y: 320 },
            { type: 'sverd', x: 400, y: 460 },
        ],
        fiender: [
            { type: 'spyd', x: 800, y: 180 },
            { type: 'bue', x: 800, y: 320 },
            { type: 'rytter', x: 800, y: 460 },
        ],
        plan: 'ingen',
        bestaatt: (s) => slaatt(s) === 3 && mine(s).every(kampklar),
    },
    {
        id: 'rekke',
        storrelse: 1.15,
        navn: 'På rekke',
        steg: [
            { tekst: 'Trykk på Alle', alle: true, gjort: (s, v) => v.size === mine(s).length },
            {
                tekst: 'Tegn en bue på gresset',
                vis: { via: buen },
                gjort: (s) => mine(s).every((e) => e.ordre.slag !== 'staa'),
            },
            SE,
        ],
        laert: 'Én strek flytter hele hæren.',
        hint: 'Trykk Alle. Dra så en strek på gresset.',
        kart: mark(),
        egne: [0, 1, 2, 3, 4].map((i) => ({
            type: 'spyd',
            x: 230 + (i % 2) * 70,
            y: 210 + i * 55,
        })),
        fiender: [],
        plan: 'ingen',
        // Buen kan ligge hvor som helst. `vend` settes bare når de er stilt opp langs en strek.
        bestaatt: (s) => mine(s).every((e) => e.ordre.slag === 'staa' && e.vend !== null),
    },
    {
        id: 'bakken',
        storrelse: 1.3,
        navn: 'Øverst',
        steg: [
            {
                tekst: 'De er sterkere. Trykk på Alle',
                alle: true,
                frys: true,
                gjort: (s, v) => v.size === mine(s).length,
            },
            {
                tekst: 'Still dere øverst på bakken',
                vis: {
                    via: [
                        { x: 610, y: 240 },
                        { x: 610, y: 400 },
                    ],
                },
                frys: true,
                gjort: (s) => mine(s).every((e) => e.ordre.slag !== 'staa'),
            },
            SE,
        ],
        laert: 'Den som står øverst, slår hardest.',
        hint: 'Bli stående øverst. La dem slite seg opp.',
        kart: mark({ aaser: [{ x: 540, y: 320, rx: 250, ry: 250, h: 60 }] }),
        egne: [
            { type: 'spyd', x: 230, y: 240 },
            { type: 'spyd', x: 230, y: 320 },
            { type: 'spyd', x: 230, y: 400 },
        ],
        fiender: [
            { type: 'sverd', x: 1080, y: 245 },
            { type: 'sverd', x: 1080, y: 320 },
            { type: 'sverd', x: 1080, y: 395 },
        ],
        plan: 'angrip',
        spolKamp: true,
        bestaatt: (s) => s.vinner === 0 && s.regnskap[0].ovenfra > 20,
    },
    {
        id: 'skjold',
        storrelse: 1.6,
        navn: 'Hold stand',
        steg: [
            {
                tekst: 'Trykk på soldatene dine',
                trykk: 0,
                frys: true,
                gjort: (s, v) => v.has(0) || s.enheter[0].holder,
            },
            {
                tekst: 'Trykk på Hold stand',
                hold: true,
                frys: true,
                gjort: (s) => s.enheter[0].holder,
            },
            { tekst: 'Skjoldene er oppe!', gjort: (s) => s.enheter[0].styrke < 84 },
            {
                tekst: 'De er opptatt. Ta dem bakfra!',
                vis: {
                    fra: 1,
                    via: [
                        { x: 480, y: 150 },
                        { x: 700, y: 130 },
                        { x: 800, y: 260 },
                    ],
                    til: 2,
                },
                frys: true,
                gjort: skalTa(1, 2),
            },
            SE,
        ],
        laert: 'Noen holder. Andre slår til.',
        hint: 'Hold stand foran, og kom bakfra med hestene.',
        kart: mark(),
        egne: [
            { type: 'spyd', x: 540, y: 330 },
            { type: 'rytter', x: 260, y: 180 },
        ],
        fiender: [
            { type: 'sverd', x: 960, y: 290 },
            { type: 'sverd', x: 960, y: 375 },
        ],
        plan: 'angrip',
        bestaatt: (s) => slaatt(s) === 2 && kampklar(s.enheter[0]),
    },
    {
        id: 'piler',
        storrelse: 1.5,
        navn: 'Piler',
        steg: [
            {
                tekst: 'Gå nærmere, så skyter de selv',
                vis: { fra: 0, via: [{ x: 640, y: 260 }] },
                gjort: paaVei(0),
            },
            {
                tekst: 'De andre også!',
                vis: { fra: 1, via: [{ x: 640, y: 390 }] },
                gjort: paaVei(1),
            },
            SE,
        ],
        laert: 'Piler gjør dem svake før dere slåss.',
        hint: 'Stopp før dere når fram. La pilene jobbe.',
        kart: mark(),
        egne: [
            { type: 'bue', x: 400, y: 260 },
            { type: 'bue', x: 400, y: 390 },
        ],
        fiender: [{ type: 'spyd', x: 810, y: 325 }],
        plan: 'ingen',
        bestaatt: (s) => s.regnskap[0].piler > 24,
    },
    {
        id: 'gjem',
        storrelse: 1.6,
        navn: 'Bakhold',
        steg: [
            {
                tekst: 'Gjem rytterne i skogen',
                vis: { fra: 1, via: [{ x: 620, y: 490 }] },
                frys: true,
                gjort: paaVei(1),
            },
            { tekst: 'Vent …', gjort: (s) => s.enheter[2].tilstand === 'kamp' },
            {
                tekst: 'De så dere ikke! Ta dem bakfra',
                vis: { fra: 1, til: 2 },
                frys: true,
                gjort: skalTa(1, 2),
            },
            SE,
        ],
        laert: 'I skogen ser ingen deg. Ikke før det er for sent.',
        hint: 'Stå stille i skogen til de slåss med de andre.',
        kart: mark({ skog: [{ x: 640, y: 500, rx: 190, ry: 84 }] }),
        egne: [
            { type: 'spyd', x: 400, y: 290 },
            { type: 'rytter', x: 300, y: 430 },
        ],
        fiender: [{ type: 'sverd', x: 1000, y: 290 }],
        plan: 'angrip',
        bestaatt: (s) => slaatt(s) === 1 && s.regnskap[0].omgaatt.size > 0,
    },
    {
        id: 'lokk',
        storrelse: 1.6,
        navn: 'Lurt!',
        steg: [
            {
                tekst: 'Nå står de øverst. Angrip!',
                vis: { fra: 0, til: 2 },
                frys: true,
                gjort: skalTa(0, 2),
            },
            {
                tekst: '',
                gjort: (s) => s.enheter[0].tilstand === 'kamp' && s.enheter[0].mot < 96,
            },
            {
                tekst: 'For bratt! Lat som dere flykter',
                vis: { fra: 0, via: [{ x: 480, y: 320 }] },
                frys: true,
                gjort: (s) => s.enheter[0].ordre.slag === 'gaa',
            },
            { tekst: '', gjort: (s) => s.enheter[2].x < 700 && s.regnskap[0].lokket.size > 0 },
            {
                tekst: 'De bet på! Ta dem med rytterne',
                vis: { fra: 1, til: 2 },
                frys: true,
                gjort: skalTa(1, 2),
            },
            SE,
        ],
        laert: 'Lokk dem ned, så mister de fordelen.',
        hint: 'Vent til de slåss. Løp ned. Så slår dere til.',
        kart: mark({ aaser: [{ x: 850, y: 320, rx: 260, ry: 280, h: 30 }] }),
        egne: [
            { type: 'sverd', x: 520, y: 320 },
            { type: 'rytter', x: 420, y: 500 },
        ],
        fiender: [{ type: 'sverd', x: 820, y: 320 }],
        plan: 'hold',
        bestaatt: (s) => s.regnskap[0].lokket.size > 0 && slaatt(s) > 0,
    },
];
