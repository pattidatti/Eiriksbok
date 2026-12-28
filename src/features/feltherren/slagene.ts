// Slagene i Feltherren: fiender, steder, budsjett og historien bak.
//
// Hærene i spillet er små og forenklet. Tallene og hendelsene i `historie` er de
// ekte, og usikre tall skal stå som usikre.

import { tell } from './enheter';
import { HOYDE, KART, naermesteFrie, type KartId } from './terreng';
import type { EnhetType, Oppstilt, Plan, Punkt, Regnskap, Side } from './typer';

export interface Sted {
    kart: KartId;
    navn: string;
    plan: Plan;
    /** Der fienden stiller opp. */
    fiendeX: number;
    /** Eleven kan stille opp fra venstre kant og hit. */
    soneX: number;
    /** Fienden er på marsj, to og to i en lang rekke. */
    kolonne?: boolean;
}

export interface Triks {
    tekst: string;
    /** Egne grep er gule, fiendens veier røde. */
    piler?: { vei: Punkt[]; fiende?: boolean }[];
}

const p = (...tall: number[]): Punkt[] =>
    Array.from({ length: tall.length / 2 }, (_, i) => ({ x: tall[i * 2], y: tall[i * 2 + 1] }));

export interface SlagData {
    id: string;
    navn: string;
    aar: string;
    /** Alt eleven får vite før slaget. To korte setninger. */
    start: string;
    steder: Sted[];
    budsjett: number;
    /** I felttoget: avdelingene eleven alt har. De kan ikke selges. */
    haer?: Pick<Required<Oppstilt>, 'type' | 'styrke' | 'mot' | 'erfaring'>[];
    maks?: Partial<Record<EnhetType, number>>;
    forslag: EnhetType[];
    /** Eleven begynner uten soldater, og kjøper selv. */
    tomStart?: boolean;
    /** Hæren er gitt, og ingenting kan kjøpes. */
    ferdigHaer?: boolean;
    /** Et brett på skolen: én stjerne, og én setning om hva eleven lærte. */
    skole?: { laert: string; hint: string };
    fiender: EnhetType[];
    tidsgrense: number;
    vedTid: Side;
    /** Vises når tida går ut. */
    tidTekst: string;
    maal: { tekst: string; naadd: (r: Regnskap) => boolean };
    /** Planen eleven kan få vist. Pilene tegnes på kartet, en tekst om gangen. */
    triks?: Triks[];
    /** Det blir mørkere mot slutten av tida. */
    kveld?: boolean;
    historie?: { tekst: string[]; lenke?: { til: string; tekst: string } };
}

const gjenta = (type: EnhetType, antall: number): EnhetType[] => Array(antall).fill(type);

/** Fotfolk i midten, bueskyttere bak, ryttere ytterst på hver side. */
export const stillOpp = (
    typer: EnhetType[],
    side: Side,
    x: number,
    kart: KartId,
    midtY = HOYDE / 2
): Oppstilt[] => {
    const fram = side === 0 ? 1 : -1;
    const n = tell(typer);
    const spydOver = Math.ceil(n.spyd / 2);
    const fot: EnhetType[] = [
        ...gjenta('spyd', spydOver),
        ...gjenta('sverd', n.sverd),
        ...gjenta('spyd', n.spyd - spydOver),
    ];
    const ut: Oppstilt[] = [];
    const rad = (liste: EnhetType[], radX: number, mellom: number) =>
        liste.forEach((type, i) =>
            ut.push({ type, x: radX, y: midtY + (i - (liste.length - 1) / 2) * mellom })
        );
    const perRad = 7;
    for (let i = 0; i < fot.length; i += perRad) {
        rad(fot.slice(i, i + perRad), x - fram * (i / perRad) * 56, 56);
    }
    const fotRader = Math.ceil(fot.length / perRad);
    const bueX = x - fram * Math.max(1, fotRader) * 56;
    rad(gjenta('bue', n.bue), fot.length ? bueX : x, 60);
    const ytterst = (Math.max(2, Math.min(perRad, fot.length)) / 2) * 56 + 34;
    for (let i = 0; i < n.rytter; i++) {
        const opp = i % 2 === 0 ? -1 : 1;
        const par = Math.floor(i / 2);
        ut.push({
            type: 'rytter',
            x: x - fram * (10 + (par % 3) * 54),
            y: midtY + opp * (ytterst + Math.floor(par / 3) * 54),
        });
    }
    return ut.map((o) => ({ type: o.type, ...naermesteFrie(KART[kart], o) }));
};

/** Fiendens oppstilling på dette stedet. */
export const stillOppFiender = (typer: EnhetType[], sted: Sted): Oppstilt[] =>
    sted.kolonne
        ? // Rytterne først, og resten etter dem.
          [...typer]
              .sort((a, b) => Number(b === 'rytter') - Number(a === 'rytter'))
              .map((type, i, alle) => ({
                  type,
                  ...naermesteFrie(KART[sted.kart], {
                      x: sted.fiendeX - (Math.ceil(alle.length / 2) - 1 - Math.floor(i / 2)) * 56,
                      y: 395 + (i % 2) * 52,
                  }),
              }))
        : stillOpp(typer, 1, sted.fiendeX, sted.kart);

export const SLAG: SlagData[] = [
    {
        id: 'ovelse',
        start: 'Røvere på hest! Hva stopper en hest?',
        navn: 'Rytterne kommer',
        aar: 'Øving',
        steder: [
            {
                kart: 'sletta',
                navn: 'Sletta',
                plan: 'angrip',
                fiendeX: 960,
                soneX: 440,
            },
        ],
        budsjett: 800,
        forslag: ['sverd', 'sverd', 'sverd', 'bue', 'bue'],
        tomStart: true,
        fiender: [...gjenta('rytter', 4), 'bue', 'bue'],
        tidsgrense: 300,
        vedTid: 0,
        tidTekst: 'Røverne ga opp og dro hjem.',
        triks: [
            { tekst: 'Kjøp mange spydmenn' },
            {
                tekst: 'La hestene komme til dere',
                piler: [
                    { vei: p(900, 200, 660, 250, 470, 290), fiende: true },
                    { vei: p(900, 440, 660, 390, 470, 350), fiende: true },
                ],
            },
            {
                tekst: 'Ta bueskytterne til slutt',
                piler: [{ vei: p(400, 320, 640, 330, 930, 320) }],
            },
        ],
        maal: {
            tekst: 'Spyd tok hestene',
            naadd: (r) => r.spydMotRytter > 100,
        },
        historie: {
            tekst: [
                'Dette slaget er oppdiktet, men knepet er ekte. En hest løper ikke frivillig inn i en vegg av spisser. Derfor stilte fotfolk seg tett sammen med lange spyd når ryttere angrep.',
                'Svakheten er den samme i spillet: spydene peker bare én vei. Kommer rytterne rundt på siden, hjelper de lite.',
            ],
        },
    },
    {
        id: 'stirling',
        start: 'Skottland, 1297. De er sterkest. Velg et lurt sted!',
        navn: 'Stirling bru',
        aar: '1297',
        steder: [
            {
                kart: 'sletta',
                navn: 'Sletta',
                plan: 'angrip',
                fiendeX: 1010,
                soneX: 440,
            },
            {
                kart: 'brua',
                navn: 'Brua',
                plan: 'kolonne',
                fiendeX: 900,
                soneX: 545,
            },
            {
                kart: 'aasen',
                navn: 'Åsen',
                plan: 'angrip',
                fiendeX: 1010,
                soneX: 520,
            },
        ],
        budsjett: 1000,
        maks: { rytter: 1, bue: 3 },
        forslag: ['spyd', 'spyd', 'spyd', 'spyd', 'spyd', 'spyd', 'spyd', 'spyd', 'bue'],
        fiender: [...gjenta('rytter', 4), ...gjenta('sverd', 8), 'bue', 'bue'],
        tidsgrense: 420,
        vedTid: 0,
        tidTekst: 'Engelskmennene kom seg ikke fram, og snudde.',
        triks: [
            {
                tekst: 'Velg brua. Der er det trangt',
                piler: [{ vei: p(860, 320, 720, 320, 560, 320), fiende: true }],
            },
            {
                tekst: 'Stå i en bue rundt enden av brua',
                piler: [{ vei: p(540, 210, 490, 260, 470, 320, 490, 380, 540, 430) }],
            },
            {
                tekst: 'Slå når bare noen få er over',
                piler: [
                    { vei: p(430, 230, 480, 270, 540, 310) },
                    { vei: p(430, 410, 480, 370, 540, 330) },
                ],
            },
        ],
        maal: {
            tekst: 'Slo dem ved brua',
            naadd: (r) => r.vedBru > 200,
        },
        historie: {
            tekst: [
                '11. september 1297 sto William Wallace og Andrew Moray på nordsiden av elva Forth. De ventet mens engelskmennene gikk over den smale brua, to og to i bredden.',
                'Da passe mange var over, stormet skottene ned og stengte enden av brua. De engelske som var over, fikk ingen hjelp. Resten av hæren sto på den andre siden og så på.',
                'Skottene vant, selv om England hadde den sterkeste hæren. Året etter møttes de på åpen mark ved Falkirk. Da tapte Wallace.',
            ],
        },
    },
    {
        id: 'hastings',
        start: 'England, 1066. Lokk dem ned før det blir mørkt!',
        navn: 'Hastings',
        aar: '1066',
        steder: [
            {
                kart: 'hastings',
                navn: 'Åsen ved Hastings',
                plan: 'hold',
                fiendeX: 850,
                soneX: 520,
            },
        ],
        budsjett: 1500,
        forslag: ['sverd', 'sverd', 'sverd', 'sverd', 'spyd', 'spyd', 'bue', 'rytter', 'rytter'],
        fiender: [...gjenta('sverd', 5), ...gjenta('spyd', 5)],
        tidsgrense: 420,
        vedTid: 1,
        tidTekst: 'Det ble mørkt, og Harald sto fortsatt på åsen.',
        kveld: true,
        triks: [
            {
                tekst: 'Skyt lenge med tre bueskyttere',
                piler: [{ vei: p(470, 320, 600, 320, 715, 320) }],
            },
            { tekst: 'Angrip dem litt', piler: [{ vei: p(470, 320, 640, 330, 800, 320) }] },
            { tekst: 'Trekk dere tilbake', piler: [{ vei: p(780, 320, 640, 350, 480, 330) }] },
            {
                tekst: 'De løper etter! Slå fra siden',
                piler: [
                    { vei: p(820, 320, 680, 320, 540, 320), fiende: true },
                    { vei: p(430, 170, 520, 180, 580, 290) },
                    { vei: p(430, 470, 520, 460, 580, 350) },
                ],
            },
        ],
        maal: {
            tekst: 'Lokket ned to',
            naadd: (r) => r.lokket.size >= 2,
        },
        historie: {
            tekst: [
                'Slaget 14. oktober 1066 varte nesten hele dagen. Haralds menn sto tett bak skjoldene på toppen av åsen, og normannernes angrep stanset gang på gang.',
                'Så begynte noen av normannerne å flykte. Engelske soldater løp etter, ned fra åsen, og ble omringet på flat mark. Kildene forteller at normannerne siden lot som de flyktet, for å lokke ut flere.',
                'Mot kvelden var veggen av skjold blitt for tynn. Harald ble drept, og Vilhelm ble konge av England.',
            ],
            lenke: { til: '/historie/vikingtiden/normandie', tekst: 'Les om Normandie' },
        },
    },
    {
        id: 'azincourt',
        start: 'Frankrike, 1415. De må gjennom gjørma. Hva gjør du?',
        navn: 'Azincourt',
        aar: '1415',
        steder: [
            {
                kart: 'azincourt',
                navn: 'Åkeren',
                plan: 'angrip',
                fiendeX: 980,
                soneX: 460,
            },
        ],
        budsjett: 1200,
        maks: { rytter: 1 },
        forslag: ['sverd', 'sverd', 'sverd', 'sverd', 'spyd', 'spyd', 'spyd', 'spyd', 'bue'],
        fiender: [...gjenta('sverd', 9), ...gjenta('rytter', 3)],
        tidsgrense: 420,
        vedTid: 0,
        tidTekst: 'Franskmennene satt fast i gjørma og ga opp.',
        triks: [
            { tekst: 'Kjøp bueskyttere og spydmenn' },
            {
                tekst: 'Stå stille bak gjørma',
                piler: [{ vei: p(440, 150, 430, 320, 440, 490) }],
            },
            {
                tekst: 'La dem slite seg ut mot dere',
                piler: [
                    { vei: p(950, 230, 720, 250, 500, 260), fiende: true },
                    { vei: p(950, 410, 720, 390, 500, 380), fiende: true },
                ],
            },
        ],
        maal: {
            tekst: 'Pilene tok mange',
            naadd: (r) => r.piler > 200,
        },
        historie: {
            tekst: [
                '25. oktober 1415 sto den engelske kongen Henrik 5. mot en fransk hær som var mye større. Hvor mye større er historikerne uenige om. De fleste av Henriks menn var bueskyttere med langbuer.',
                'Det hadde regnet, og åkeren mellom hærene var nypløyd. Franske riddere i tung rustning måtte gå gjennom dyp gjørme mens pilene regnet over dem. Skogen på begge sider presset dem tett sammen.',
                'De som kom fram, var utslitte. Engelskmennene vant, og tusenvis av franskmenn døde. Mange ble drept etter at de var tatt til fange, fordi Henrik fryktet et nytt angrep.',
            ],
            lenke: {
                til: '/historie/middelalderen/hundreaarskrigen',
                tekst: 'Les om hundreårskrigen',
            },
        },
    },
    {
        id: 'cannae',
        start: 'Italia, 216 f.Kr. Du har de beste rytterne. Bruk dem!',
        navn: 'Cannae',
        aar: '216 f.Kr.',
        steder: [
            {
                kart: 'cannae',
                navn: 'Sletta ved elva',
                plan: 'angrip',
                fiendeX: 960,
                soneX: 440,
            },
        ],
        budsjett: 1600,
        forslag: [
            'sverd',
            'sverd',
            'sverd',
            'spyd',
            'spyd',
            'spyd',
            'spyd',
            'bue',
            'rytter',
            'rytter',
        ],
        fiender: [...gjenta('sverd', 5), ...gjenta('spyd', 4), 'rytter', 'rytter'],
        tidsgrense: 420,
        vedTid: 1,
        tidTekst: 'Romerne fikk hentet flere folk, og du måtte trekke deg unna.',
        triks: [
            {
                tekst: 'Kjøp fire ryttere. Sett dem øverst',
                piler: [{ vei: p(300, 200, 200, 110, 110, 85) }],
            },
            {
                tekst: 'Sett fotfolket langt bak',
                piler: [{ vei: p(900, 390, 600, 390, 250, 390), fiende: true }],
            },
            {
                tekst: 'Vent til de slåss. Ri så bakfra',
                piler: [{ vei: p(120, 85, 330, 60, 500, 130, 480, 280, 330, 350) }],
            },
        ],
        maal: {
            tekst: 'Tok fem fra siden eller bak',
            naadd: (r) => r.omgaatt.size >= 5,
        },
        historie: {
            tekst: [
                '2. august 216 f.Kr. møtte Hannibal en romersk hær som trolig var mye større enn hans egen. Gamle kilder sier rundt 80 000 mot 50 000, men tallene er usikre.',
                'Hannibal lot midten av rekka gi etter, litt etter litt. Romerne presset seg innover og trodde de vant. Samtidig jaget rytterne hans bort de romerske rytterne, snudde og red inn bakfra.',
                'Romerne ble stengt inne på alle kanter. Titusener døde på én dag. Offiserer lærer fortsatt om dette slaget. Men Hannibal vant ikke krigen. Roma fant nye soldater og kom tilbake.',
            ],
            lenke: { til: '/historie/romerriket/romersk-start', tekst: 'Les om Roma' },
        },
    },
];

export const FRITT_STEDER: Sted[] = [
    {
        kart: 'aasen',
        navn: 'Åsen',
        plan: 'angrip',
        fiendeX: 1010,
        soneX: 520,
    },
    {
        kart: 'brua',
        navn: 'Brua',
        plan: 'kolonne',
        fiendeX: 900,
        soneX: 545,
    },
    {
        kart: 'skogen',
        navn: 'Skogen',
        plan: 'angrip',
        fiendeX: 1040,
        soneX: 470,
    },
    {
        kart: 'sletta',
        navn: 'Sletta',
        plan: 'angrip',
        fiendeX: 1010,
        soneX: 440,
    },
];

const FIENDEHAERER: EnhetType[][] = [
    [...gjenta('rytter', 5), 'spyd', 'spyd', 'spyd', 'bue', 'bue'],
    [...gjenta('sverd', 7), 'spyd', 'spyd', 'spyd', 'bue'],
    [...gjenta('bue', 5), 'spyd', 'spyd', 'spyd', 'sverd', 'sverd', 'rytter'],
    ['sverd', 'sverd', 'sverd', 'spyd', 'spyd', 'spyd', 'bue', 'bue', 'rytter', 'rytter'],
];

export type Styrke = 'svak' | 'jevn' | 'sterk';
export const STYRKE_GULL: Record<Styrke, number> = { svak: 1650, jevn: 1400, sterk: 1150 };

const TRUSSEL: Record<Styrke, string> = {
    svak: 'Velg sted og hær!',
    jevn: 'Nå er de like sterke som deg.',
    sterk: 'Nå er de sterkest!',
};

/** Fritt slag: ny fiende hver gang, og eleven velger sted. */
export const lagFrittSlag = (froe: number, styrke: Styrke, nr = 1): SlagData => {
    const f = FIENDEHAERER[froe % FIENDEHAERER.length];
    return {
        id: 'fritt',
        start: `Slag nummer ${nr}. ${TRUSSEL[styrke]}`,
        navn: 'Fritt slag',
        aar: 'Øving',
        steder: FRITT_STEDER,
        budsjett: STYRKE_GULL[styrke],
        forslag: [],
        fiender: f,
        tidsgrense: 420,
        vedTid: 0,
        tidTekst: 'Fienden kom ingen vei og dro hjem.',
        maal: {
            tekst: 'Tok fire fra siden eller bak',
            naadd: (r) => r.omgaatt.size >= 4,
        },
    };
};
