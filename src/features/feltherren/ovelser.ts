// De tretti øvelsene på Militærskolen, i fem kapitler. Hvert kapittel slutter med et lite slag
// der eleven styrer selv. I det siste lærer de å stille opp, kjøpe soldater og velge sted, så
// de store slagene ikke har noe helt nytt å by på.

import { kampklar, type Slag } from './sim';
import { mine, slaatt, type Leksjon, type Steg } from './skolen';
import type { SlagData } from './slagene';
import { KART } from './terreng';
import type { Kart, Punkt } from './typer';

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

const REKRUTT: Leksjon[] = [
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
        id: 'begge',
        storrelse: 1.5,
        navn: 'To grupper',
        steg: [
            {
                tekst: 'Send de første til flagget',
                vis: { fra: 0, via: [{ x: 800, y: 190 }] },
                gjort: paaVei(0),
            },
            {
                tekst: 'Nå de andre!',
                vis: { fra: 1, via: [{ x: 800, y: 460 }] },
                gjort: paaVei(1),
            },
            SE,
        ],
        laert: 'Du styrer hver gruppe for seg.',
        hint: 'Ett flagg til hver gruppe.',
        kart: mark(),
        egne: [
            { type: 'spyd', x: 340, y: 230 },
            { type: 'sverd', x: 340, y: 430 },
        ],
        fiender: [],
        plan: 'ingen',
        flagg: [
            { x: 800, y: 190 },
            { x: 800, y: 460 },
        ],
        bestaatt: (_, tatt) => tatt === 2,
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
        id: 'sammen',
        storrelse: 1.6,
        navn: 'To mot én',
        steg: [
            {
                tekst: 'De er sterke. Send de første',
                vis: { fra: 0, til: 2 },
                frys: true,
                gjort: skalTa(0, 2),
            },
            {
                tekst: 'Og de andre samtidig!',
                vis: { fra: 1, til: 2 },
                frys: true,
                gjort: skalTa(1, 2),
            },
            SE,
        ],
        laert: 'To sammen slår én som er sterkere.',
        hint: 'Send begge på den samme fienden.',
        kart: mark(),
        egne: [
            { type: 'spyd', x: 430, y: 220 },
            { type: 'spyd', x: 430, y: 420 },
        ],
        fiender: [{ type: 'sverd', x: 740, y: 320 }],
        plan: 'ingen',
        bestaatt: (s) => slaatt(s) === 1 && mine(s).every(kampklar),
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
];

const SOLDATENE: Leksjon[] = [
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
        id: 'utenom',
        storrelse: 1.6,
        navn: 'Ri rundt',
        steg: [
            {
                tekst: 'Spyd er farlige. Ri rundt dem!',
                vis: {
                    fra: 0,
                    via: [
                        { x: 420, y: 150 },
                        { x: 640, y: 110 },
                        { x: 840, y: 150 },
                    ],
                    til: 2,
                },
                frys: true,
                gjort: paaVei(0),
            },
            SE,
        ],
        laert: 'Ri aldri rett inn i spyd.',
        hint: 'Tegn en stor bue rundt spydene.',
        kart: mark(),
        egne: [{ type: 'rytter', x: 280, y: 320 }],
        fiender: [
            { type: 'spyd', x: 640, y: 320 },
            { type: 'bue', x: 860, y: 320 },
        ],
        plan: 'ingen',
        bestaatt: (s) => !kampklar(s.enheter[2]) && s.regnskap[0].ritMotSpyd === 0,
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
        id: 'vakt',
        storrelse: 1.5,
        navn: 'Livvakt',
        steg: [
            {
                tekst: 'Still spydene foran de andre',
                vis: { fra: 0, via: [{ x: 540, y: 320 }] },
                frys: true,
                gjort: paaVei(0),
            },
            SE,
        ],
        laert: 'Noen må stå foran bueskytterne.',
        hint: 'Spydene foran. Buene bak.',
        kart: mark(),
        egne: [
            { type: 'spyd', x: 220, y: 320 },
            { type: 'bue', x: 420, y: 260 },
            { type: 'bue', x: 420, y: 380 },
        ],
        fiender: [{ type: 'rytter', x: 1040, y: 320 }],
        plan: 'angrip',
        bestaatt: (s) => s.vinner === 0 && mine(s).every(kampklar),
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
        id: 'forste',
        storrelse: 1.4,
        navn: 'Første slag',
        steg: [
            {
                tekst: 'Et lite slag! Hvem tar hvem?',
                frys: true,
                gjort: (s) => mine(s).some((e) => e.ordre.slag !== 'staa' || e.holder),
            },
            SE,
        ],
        laert: 'Du vant ditt første slag!',
        hint: 'Spyd mot hestene. Sverd mot spydene.',
        kart: mark(),
        egne: [
            { type: 'sverd', x: 380, y: 210 },
            { type: 'spyd', x: 380, y: 320 },
            { type: 'spyd', x: 380, y: 430 },
        ],
        fiender: [
            { type: 'rytter', x: 900, y: 220 },
            { type: 'spyd', x: 900, y: 370 },
        ],
        plan: 'angrip',
        kamp: true,
        bestaatt: (s) => s.vinner === 0,
    },
];

const HAEREN: Leksjon[] = [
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
        id: 'type',
        storrelse: 1.3,
        navn: 'Samme slag',
        steg: [
            {
                tekst: 'Trykk på knappen med hesten',
                type: 'rytter',
                gjort: (_, v) => v.size === 2 && v.has(1) && v.has(3),
            },
            {
                tekst: 'Dra dem til flagget',
                vis: { fra: 1, via: [{ x: 850, y: 200 }] },
                gjort: (s) => paaVei(1)(s) && paaVei(3)(s),
            },
            {
                tekst: 'Så knappen med spydet',
                type: 'spyd',
                gjort: (_, v) => v.size === 3 && !v.has(1) && !v.has(3),
            },
            {
                tekst: 'Til det andre flagget!',
                vis: { fra: 2, via: [{ x: 720, y: 440 }] },
                gjort: (s) => [0, 2, 4].every((i) => paaVei(i)(s)),
            },
            SE,
        ],
        laert: 'Én knapp velger alle av samme slag.',
        hint: 'Trykk på knappen til venstre. Dra så.',
        kart: mark(),
        egne: [
            { type: 'spyd', x: 300, y: 180 },
            { type: 'rytter', x: 220, y: 250 },
            { type: 'spyd', x: 300, y: 320 },
            { type: 'rytter', x: 220, y: 390 },
            { type: 'spyd', x: 300, y: 460 },
        ],
        fiender: [],
        plan: 'ingen',
        flagg: [
            { x: 850, y: 200 },
            { x: 720, y: 440 },
        ],
        bestaatt: (_, tatt) => tatt === 2,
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
        id: 'reserve',
        storrelse: 1.4,
        navn: 'Spar noen',
        steg: [
            { tekst: 'Vent … noen er i reserve', gjort: (s) => s.enheter[1].mot < 72 },
            {
                tekst: 'De i midten sliter. Send hjelp!',
                vis: { fra: 3, til: 5 },
                frys: true,
                gjort: skalTa(3, 5),
            },
            SE,
        ],
        laert: 'Den som har noen igjen, kan redde slaget.',
        hint: 'Send reserven dit det er verst.',
        kart: mark(),
        egne: [
            { type: 'spyd', x: 560, y: 220 },
            { type: 'spyd', x: 560, y: 320, styrke: 72 },
            { type: 'spyd', x: 560, y: 420 },
            { type: 'sverd', x: 330, y: 320 },
        ],
        fiender: [
            { type: 'spyd', x: 860, y: 220 },
            { type: 'sverd', x: 860, y: 320 },
            { type: 'spyd', x: 860, y: 420 },
        ],
        plan: 'angrip',
        bestaatt: (s) => s.vinner === 0,
    },
    {
        id: 'siden',
        storrelse: 1.4,
        navn: 'Pass på siden',
        steg: [
            {
                tekst: 'Hesten vil bak dere. Steng!',
                vis: { fra: 3, via: [{ x: 530, y: 250 }] },
                frys: true,
                gjort: paaVei(3),
            },
            SE,
        ],
        laert: 'Ha alltid noen som passer på siden.',
        hint: 'Sett spydene øverst, ved siden av de andre.',
        kart: mark(),
        egne: [
            { type: 'sverd', x: 560, y: 330 },
            { type: 'sverd', x: 560, y: 430 },
            { type: 'bue', x: 420, y: 380 },
            { type: 'spyd', x: 340, y: 440 },
        ],
        fiender: [
            { type: 'spyd', x: 900, y: 330, styrke: 70 },
            { type: 'spyd', x: 900, y: 430, styrke: 70 },
            { type: 'rytter', x: 980, y: 130 },
        ],
        plan: 'angrip',
        bestaatt: (s) => s.vinner === 0,
    },
    {
        id: 'fire',
        storrelse: 1.25,
        navn: 'Fire mot fire',
        steg: [
            {
                tekst: 'Hele hæren din. Led dem!',
                frys: true,
                gjort: (s) => mine(s).some((e) => e.ordre.slag !== 'staa' || e.holder),
            },
            SE,
        ],
        laert: 'Du holdt orden på fire grupper.',
        hint: 'Hold stand framme. Ri rundt og bakfra.',
        kart: mark(),
        egne: [
            { type: 'rytter', x: 320, y: 160 },
            { type: 'spyd', x: 420, y: 270 },
            { type: 'sverd', x: 420, y: 370 },
            { type: 'bue', x: 310, y: 330 },
        ],
        fiender: [
            { type: 'sverd', x: 900, y: 260 },
            { type: 'sverd', x: 900, y: 330 },
            { type: 'sverd', x: 900, y: 400 },
            { type: 'spyd', x: 960, y: 330 },
        ],
        plan: 'angrip',
        kamp: true,
        bestaatt: (s) => s.vinner === 0,
    },
];

const MARKA: Leksjon[] = [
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
        id: 'gjorma',
        storrelse: 1.3,
        navn: 'Gjørma',
        steg: [
            {
                tekst: 'Gjørme! Trykk på Alle',
                alle: true,
                frys: true,
                gjort: (s, v) => v.size === mine(s).length,
            },
            {
                tekst: 'Still dere bak den, og vent',
                vis: {
                    via: [
                        { x: 420, y: 210 },
                        { x: 420, y: 430 },
                    ],
                },
                frys: true,
                gjort: (s) => mine(s).every((e) => e.ordre.slag !== 'staa'),
            },
            SE,
        ],
        laert: 'I gjørma blir de trege og slitne.',
        hint: 'Ikke gå ut i gjørma. La dem komme.',
        kart: mark({ myr: [{ x: 640, y: 320, rx: 170, ry: 230 }] }),
        egne: [
            { type: 'spyd', x: 230, y: 230 },
            { type: 'bue', x: 230, y: 300 },
            { type: 'bue', x: 230, y: 370 },
            { type: 'spyd', x: 230, y: 440 },
        ],
        fiender: [
            { type: 'sverd', x: 1000, y: 240 },
            { type: 'sverd', x: 1000, y: 320 },
            { type: 'sverd', x: 1000, y: 400 },
        ],
        plan: 'angrip',
        spolKamp: true,
        bestaatt: (s) => s.vinner === 0,
    },
    {
        id: 'bru',
        storrelse: 1.2,
        navn: 'Brua',
        steg: [
            {
                tekst: 'De er mange! Trykk på Alle',
                alle: true,
                frys: true,
                gjort: (s, v) => v.size === mine(s).length,
            },
            {
                tekst: 'Steng enden av brua',
                vis: {
                    via: [
                        { x: 535, y: 240 },
                        { x: 500, y: 280 },
                        { x: 490, y: 320 },
                        { x: 500, y: 360 },
                        { x: 535, y: 400 },
                    ],
                },
                frys: true,
                gjort: (s) => mine(s).every((e) => e.ordre.slag !== 'staa'),
            },
            SE,
        ],
        laert: 'På brua hjelper det ikke å være mange.',
        hint: 'Stå i en bue der brua slutter.',
        kart: { ...mark(), elv: KART.brua.elv, broer: KART.brua.broer },
        egne: [190, 255, 320, 385, 450].map((y) => ({ type: 'spyd', x: 250, y })),
        fiender: [200, 260, 320, 380, 440, 500].map((y, i) => ({
            type: i === 2 || i === 3 ? 'rytter' : 'sverd',
            x: 900,
            y,
        })),
        plan: 'kolonne',
        spolKamp: true,
        bestaatt: (s) => s.vinner === 0,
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
    {
        id: 'fem',
        storrelse: 1.15,
        navn: 'Bruk marka',
        steg: [
            {
                tekst: 'Bakke og skog. Bruk dem!',
                frys: true,
                gjort: (s) => mine(s).some((e) => e.ordre.slag !== 'staa' || e.holder),
            },
            SE,
        ],
        laert: 'Du lot marka kjempe for deg.',
        hint: 'Stå øverst. Gjem hestene i skogen.',
        kart: mark({
            aaser: [{ x: 430, y: 270, rx: 230, ry: 210, h: 34 }],
            skog: [{ x: 560, y: 540, rx: 190, ry: 70 }],
        }),
        egne: [
            { type: 'spyd', x: 370, y: 200 },
            { type: 'sverd', x: 370, y: 270 },
            { type: 'spyd', x: 370, y: 340 },
            { type: 'bue', x: 300, y: 270 },
            { type: 'rytter', x: 330, y: 470 },
        ],
        fiender: [
            { type: 'sverd', x: 1020, y: 180 },
            { type: 'spyd', x: 1020, y: 250 },
            { type: 'sverd', x: 1020, y: 320 },
            { type: 'spyd', x: 1020, y: 390 },
        ],
        plan: 'angrip',
        kamp: true,
        bestaatt: (s) => s.vinner === 0,
    },
];

const enkel = { tekst: '', naadd: () => true };

/** Her er det ingen hånd. Eleven gjør alt selv, som i de store slagene, men med få soldater. */
const FELTHERRE: SlagData[] = [
    {
        id: 'stillopp',
        navn: 'Still opp',
        aar: 'Øvelse',
        start: 'Dra soldatene dit du vil ha dem',
        steder: [{ kart: 'sletta', navn: 'Sletta', plan: 'angrip', fiendeX: 940, soneX: 480 }],
        budsjett: 460,
        ferdigHaer: true,
        forslag: ['spyd', 'spyd', 'sverd', 'bue'],
        fiender: ['sverd', 'spyd', 'rytter'],
        tidsgrense: 300,
        vedTid: 0,
        tidTekst: 'De ga opp og gikk hjem.',
        maal: enkel,
        skole: {
            laert: 'Et godt slag begynner før slaget.',
            hint: 'Spyd foran og på siden. Buer bak.',
        },
    },
    {
        id: 'kjop',
        navn: 'Kjøp soldater',
        aar: 'Øvelse',
        start: 'Fire ryttere kommer. Hva stopper hester?',
        steder: [{ kart: 'sletta', navn: 'Sletta', plan: 'angrip', fiendeX: 940, soneX: 480 }],
        budsjett: 450,
        tomStart: true,
        maks: { bue: 0, rytter: 0 },
        forslag: ['sverd', 'sverd', 'sverd'],
        fiender: ['rytter', 'rytter', 'rytter', 'rytter'],
        tidsgrense: 300,
        vedTid: 0,
        tidTekst: 'Rytterne red hjem igjen.',
        maal: enkel,
        skole: { laert: 'Se på fienden først. Kjøp etterpå.', hint: 'Kjøp bare spydmenn.' },
    },
    {
        id: 'gull',
        navn: 'Bruk gullet',
        aar: 'Øvelse',
        start: 'Bare spydmenn! Hvem er best mot dem?',
        steder: [{ kart: 'sletta', navn: 'Sletta', plan: 'ingen', fiendeX: 900, soneX: 480 }],
        budsjett: 450,
        tomStart: true,
        forslag: ['spyd', 'spyd', 'spyd', 'spyd'],
        fiender: ['spyd', 'spyd', 'spyd', 'spyd', 'spyd'],
        tidsgrense: 300,
        vedTid: 1,
        tidTekst: 'Du kom deg ikke fram i tide.',
        maal: enkel,
        skole: {
            laert: 'Få, men riktige soldater slår mange.',
            hint: 'Sverdmenn slår spydmenn.',
        },
    },
    {
        id: 'sted',
        navn: 'Velg sted',
        aar: 'Øvelse',
        start: 'De er sterkere enn dere. Velg et lurt sted!',
        steder: [
            { kart: 'sletta', navn: 'Sletta', plan: 'angrip', fiendeX: 1010, soneX: 440 },
            { kart: 'brua', navn: 'Brua', plan: 'kolonne', fiendeX: 900, soneX: 545 },
        ],
        budsjett: 660,
        ferdigHaer: true,
        forslag: ['spyd', 'spyd', 'spyd', 'spyd', 'sverd', 'bue'],
        fiender: ['rytter', 'rytter', 'sverd', 'sverd', 'sverd', 'sverd'],
        tidsgrense: 360,
        vedTid: 0,
        tidTekst: 'De kom seg ikke fram, og snudde.',
        maal: enkel,
        skole: {
            laert: 'Rett sted er verdt mange soldater.',
            hint: 'Velg brua. Stå i en bue ved enden.',
        },
    },
    {
        id: 'aas',
        navn: 'Slaget på åsen',
        aar: 'Øvelse',
        start: 'Fem kommer mot åsen. Kjøp og still opp!',
        steder: [{ kart: 'aasen', navn: 'Åsen', plan: 'angrip', fiendeX: 1010, soneX: 520 }],
        budsjett: 750,
        forslag: ['spyd', 'spyd', 'spyd', 'spyd', 'sverd'],
        fiender: ['sverd', 'sverd', 'spyd', 'spyd', 'rytter'],
        tidsgrense: 360,
        vedTid: 0,
        tidTekst: 'De kom seg ikke opp åsen, og dro.',
        maal: enkel,
        skole: {
            laert: 'Sted, soldater og plan. Du har alt!',
            hint: 'Bli på toppen. Buer bak spydene.',
        },
    },
    {
        id: 'eksamen',
        navn: 'Eksamen',
        aar: 'Siste øvelse',
        start: 'Eksamen! Ti mot deg. Bruk alt du kan',
        steder: [
            { kart: 'skogen', navn: 'Skogen', plan: 'angrip', fiendeX: 1040, soneX: 470 },
            { kart: 'aasen', navn: 'Åsen', plan: 'angrip', fiendeX: 1010, soneX: 520 },
        ],
        budsjett: 1050,
        forslag: ['spyd', 'spyd', 'spyd', 'sverd', 'sverd', 'bue', 'rytter'],
        fiender: [
            'sverd',
            'sverd',
            'sverd',
            'sverd',
            'spyd',
            'spyd',
            'spyd',
            'bue',
            'rytter',
            'rytter',
        ],
        tidsgrense: 420,
        vedTid: 0,
        tidTekst: 'De fikk nok, og dro hjem.',
        maal: enkel,
        skole: {
            laert: 'Bestått! Nå venter de ekte slagene.',
            hint: 'Velg åsen, og hold stand på toppen.',
        },
    },
];

/** Ett brett på skolen: enten en øvelse med hånda som viser, eller et lite slag. */
export type Nivaa = { id: string; navn: string } & (
    { leksjon: Leksjon; data?: never } | { data: SlagData; leksjon?: never }
);

/** Stjernene lagres under denne id-en. */
const ovelse = (leksjon: Leksjon): Nivaa => ({
    id: `skole-${leksjon.id}`,
    navn: leksjon.navn,
    leksjon,
});
const ovingsslag = (data: SlagData): Nivaa => ({ id: `skole-${data.id}`, navn: data.navn, data });

export const KAPITLER: { navn: string; brett: Nivaa[] }[] = [
    { navn: 'Rekrutt', brett: REKRUTT.map(ovelse) },
    { navn: 'Soldatene', brett: SOLDATENE.map(ovelse) },
    { navn: 'Hæren', brett: HAEREN.map(ovelse) },
    { navn: 'Marka', brett: MARKA.map(ovelse) },
    { navn: 'Feltherre', brett: FELTHERRE.map(ovingsslag) },
];
/** Alle brettene på skolen, i rekkefølge. */
export const SKOLEN = KAPITLER.flatMap((k) => k.brett);
export const LEKSJONER = SKOLEN.flatMap((b) => (b.leksjon ? [b.leksjon] : []));
