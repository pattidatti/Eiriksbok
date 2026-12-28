// Felttoget: Hannibal i Italia, 218-202 f.Kr. Hæren følger med fra slag til slag, og valgene
// mellom slagene bestemmer hvor uthvilt den er og hvilket sted eleven kan velge.
//
// Rekkefølgen på slagene er ekte. Det er tallene på gull, mat og avdelinger ikke.

import { ENHETER, prisPaa } from './enheter';
import { paaKartet } from './middelhavet';
import { kampklar, type Slag } from './sim';
import type { SlagData } from './slagene';
import type { EnhetType, Oppstilt, Plan, Punkt } from './typer';

export interface Avdeling {
    type: EnhetType;
    styrke: number;
    erfaring: number;
}

export interface Felttog {
    /** Hvilken etappe som er neste. Lik antallet når felttoget er vunnet. */
    etappe: number;
    haer: Avdeling[];
    gull: number;
    mat: number;
    /** Valget som er tatt på denne etappen. Da gjenstår slaget. */
    valgt?: number;
    /** Stjernene i hvert slag. */
    stjerner: number[];
    /** Hvilke valg eleven tok, så veien kan tegnes. */
    veier: number[];
}

export const MAKS_MAT = 6;
const HVILE = 22;
const SULT = 10;
const SULTENT_MOT = 78;

export interface Valg {
    navn: string;
    tekst: string;
    mat: number;
    /** Endringen i styrke for hver avdeling. */
    styrke: number;
    slag: SlagData;
    /** Veien på kartet, i lengde og bredde. */
    vei: [number, number][];
}

export interface Etappe {
    aar: string;
    navn: string;
    tekst: string;
    sted: Punkt;
    valg: Valg[];
}

const gjenta = (type: EnhetType, antall: number): EnhetType[] => Array(antall).fill(type);
const p = (...tall: number[]): Punkt[] =>
    Array.from({ length: tall.length / 2 }, (_, i) => ({ x: tall[i * 2], y: tall[i * 2 + 1] }));
const sted = (
    kart: SlagData['steder'][number]['kart'],
    navn: string,
    plan: Plan,
    fiendeX: number,
    soneX: number,
    kolonne = false
) => ({ kart, navn, plan, fiendeX, soneX, kolonne });

const LENKE = { til: '/historie/romerriket/romersk-start', tekst: 'Les om Roma' };

type Mal = Omit<SlagData, 'budsjett' | 'forslag'>;
const slag = (mal: Mal): SlagData => ({ ...mal, budsjett: 0, forslag: [] });

const PASSET = slag({
    id: 'ft-passet',
    navn: 'I fjellpasset',
    aar: '218 f.Kr.',
    start: 'Fjellfolket sperrer passet. Pass på sidene!',
    steder: [sted('passet', 'Passet', 'angrip', 900, 430)],
    fiender: [...gjenta('sverd', 5), ...gjenta('spyd', 3), 'rytter'],
    tidsgrense: 420,
    vedTid: 1,
    tidTekst: 'Snøen kom, og hæren måtte snu.',
    maal: { tekst: 'Tok to fra siden eller bak', naadd: (r) => r.omgaatt.size >= 2 },
    triks: [
        { tekst: 'La fotfolket holde stand' },
        {
            tekst: 'Ri rundt når de slåss',
            piler: [{ vei: p(380, 420, 560, 500, 640, 400, 520, 330) }],
        },
    ],
    historie: {
        tekst: [
            'Høsten 218 f.Kr. gikk Hannibal over Alpene med hele hæren sin og 37 elefanter. Folk som bodde i fjellene, angrep dem i de trange passene og rullet steiner ned på dem.',
            'Turen over tok omtrent to uker. Kulde, sult og ras tok mange tusen liv. Den greske historikeren Polyb skriver at rundt 26 000 mann var igjen da de kom ned i Italia.',
        ],
        lenke: LENKE,
    },
});

const KYSTEN = slag({
    id: 'ft-kysten',
    navn: 'Kystveien',
    aar: '218 f.Kr.',
    start: 'Romerne ventet på deg. Dette blir hardt!',
    steder: [sted('kysten', 'Stranda', 'angrip', 980, 440)],
    fiender: [...gjenta('sverd', 5), ...gjenta('spyd', 3), 'bue', 'bue', 'rytter', 'rytter'],
    tidsgrense: 420,
    vedTid: 1,
    tidTekst: 'Flere romere kom, og du måtte snu.',
    maal: { tekst: 'Tok fire fra siden eller bak', naadd: (r) => r.omgaatt.size >= 4 },
    triks: [
        { tekst: 'La fotfolket holde stand' },
        {
            tekst: 'Ri rundt når de slåss',
            piler: [{ vei: p(400, 130, 600, 90, 740, 200, 560, 300) }],
        },
    ],
    historie: {
        tekst: [
            'Hannibal valgte ikke denne veien på ekte. Romerne hadde sendt en hær med skip til kysten av Gallia for å stanse ham. Han gikk derfor inn i landet og over Alpene.',
            'Slik slapp han å slåss mot romerne før han var i Italia. Men turen over fjellene kostet ham trolig flere soldater enn et slag ville gjort.',
        ],
        lenke: LENKE,
    },
});

const trebia = (valg: 'raskt' | 'hvil') =>
    slag({
        id: 'ft-trebia',
        navn: 'Trebia',
        aar: 'Desember 218 f.Kr.',
        start:
            valg === 'raskt'
                ? 'Du kom først. Velg sted!'
                : 'Romerne kom først. De valgte den åpne sletta.',
        steder:
            valg === 'raskt'
                ? [
                      sted('trebia', 'Elva', 'kolonne', 930, 500),
                      sted('vintersletta', 'Sletta', 'angrip', 1000, 440),
                  ]
                : [sted('vintersletta', 'Sletta', 'angrip', 1000, 440)],
        fiender: [...gjenta('sverd', 5), ...gjenta('spyd', 3), 'bue', 'bue', 'rytter', 'rytter'],
        tidsgrense: 420,
        vedTid: 0,
        tidTekst: 'Romerne frøs og dro hjem.',
        maal: { tekst: 'Tok fire fra siden eller bak', naadd: (r) => r.omgaatt.size >= 4 },
        triks:
            valg === 'raskt'
                ? [
                      {
                          tekst: 'La dem gå gjennom det kalde vannet',
                          piler: [{ vei: p(880, 320, 700, 320, 500, 320), fiende: true }],
                      },
                      {
                          tekst: 'Gjem rytterne i skogen',
                          piler: [{ vei: p(300, 320, 300, 200, 390, 110) }],
                      },
                      {
                          tekst: 'Slå til når de slåss',
                          piler: [{ vei: p(400, 110, 560, 150, 580, 260, 480, 320) }],
                      },
                  ]
                : [
                      { tekst: 'La fotfolket holde stand' },
                      {
                          tekst: 'Ri rundt når de slåss',
                          piler: [{ vei: p(400, 130, 600, 90, 740, 200, 560, 300) }],
                      },
                  ],
        historie: {
            tekst: [
                'En iskald morgen i desember sendte Hannibal ryttere for å erte romerne. De romerske soldatene løp etter, før de hadde fått frokost, og vadet gjennom den kalde elva Trebia.',
                'De var våte og frosne da slaget begynte. Hannibals egne menn hadde spist og varmet seg ved bål. Broren hans, Mago, lå gjemt med 2000 mann. De slo til bakfra.',
                'Omtrent 10 000 romere slo seg gjennom og kom seg unna. Mange av de andre døde ved elva.',
            ],
            lenke: LENKE,
        },
    });

const SJOEN = slag({
    id: 'ft-sjoen',
    navn: 'Trasimenersjøen',
    aar: 'Juni 217 f.Kr.',
    start: 'De vet ikke at du er her. Gjem deg i skogen!',
    steder: [sted('sjoen', 'Sjøen', 'marsj', 1130, 800, true)],
    fiender: [...gjenta('sverd', 8), ...gjenta('spyd', 5), 'rytter', 'rytter'],
    tidsgrense: 420,
    vedTid: 1,
    tidTekst: 'Romerne kom seg forbi.',
    maal: { tekst: 'Tok fem fra siden eller bak', naadd: (r) => r.omgaatt.size >= 5 },
    triks: [
        {
            tekst: 'Still alle opp i skogen',
            piler: [{ vei: p(250, 130, 420, 110, 600, 120) }],
        },
        {
            tekst: 'Vent til de går forbi',
            piler: [{ vei: p(1100, 420, 800, 420, 480, 420), fiende: true }],
        },
        {
            tekst: 'Løp ned og klem dem mot sjøen',
            piler: [
                { vei: p(330, 130, 350, 250, 370, 390) },
                { vei: p(470, 130, 480, 250, 490, 390) },
                { vei: p(610, 130, 610, 250, 610, 390) },
            ],
        },
    ],
    historie: {
        tekst: [
            'En tåkete morgen i juni 217 f.Kr. gikk en romersk hær langs Trasimenersjøen. Vannet lå på den ene siden og åser på den andre. Oppe i åsene lå hele Hannibals hær gjemt.',
            'Da angrepet kom, rakk ikke romerne å stille seg opp. Slaget varte i omtrent tre timer. Rundt 15 000 romere ble drept, noen av dem druknet i sjøen.',
            'Det regnes som et av de største bakholdene i historien.',
        ],
        lenke: LENKE,
    },
});

const HOEYDEN = slag({
    id: 'ft-hoeyden',
    navn: 'Romerne på høyden',
    aar: 'Juni 217 f.Kr.',
    start: 'De venter øverst. Lokk dem ned!',
    steder: [sted('hastings', 'Høyden', 'hold', 850, 520)],
    fiender: [...gjenta('sverd', 8), ...gjenta('spyd', 6)],
    tidsgrense: 420,
    vedTid: 1,
    tidTekst: 'Romerne sto der fortsatt da det ble kveld.',
    kveld: true,
    maal: { tekst: 'Lokket ned to', naadd: (r) => r.lokket.size >= 2 },
    triks: [
        {
            tekst: 'Skyt på dem først',
            piler: [{ vei: p(470, 320, 600, 320, 715, 320) }],
        },
        { tekst: 'Angrip dem litt', piler: [{ vei: p(470, 320, 640, 330, 800, 320) }] },
        {
            tekst: 'Trekk dere tilbake, og slå til',
            piler: [
                { vei: p(820, 320, 680, 320, 540, 320), fiende: true },
                { vei: p(430, 170, 520, 180, 580, 290) },
                { vei: p(430, 470, 520, 460, 580, 350) },
            ],
        },
    ],
    historie: {
        tekst: [
            'Dette slaget er oppdiktet. På ekte tok Hannibal den vanskelige veien gjennom sumpene ved elva Arno. Soldatene gikk i vann i flere dager, og Hannibal mistet synet på det ene øyet.',
            'Men han kom først fram. Derfor kunne han velge stedet for det neste slaget: en smal vei mellom åsene og Trasimenersjøen.',
        ],
        lenke: LENKE,
    },
});

const CANNAE = slag({
    id: 'ft-cannae',
    navn: 'Cannae',
    aar: '2. august 216 f.Kr.',
    start: 'Roma sender alt de har. Omring dem!',
    steder: [sted('cannae', 'Sletta ved elva', 'angrip', 960, 440)],
    fiender: [...gjenta('sverd', 6), ...gjenta('spyd', 4), 'bue', 'rytter', 'rytter'],
    tidsgrense: 420,
    vedTid: 1,
    tidTekst: 'Romerne fikk hentet flere folk, og du måtte trekke deg unna.',
    maal: { tekst: 'Tok fem fra siden eller bak', naadd: (r) => r.omgaatt.size >= 5 },
    triks: [
        { tekst: 'Fotfolket langt bak. Hold stand!' },
        {
            tekst: 'Sett rytterne øverst',
            piler: [{ vei: p(300, 200, 200, 110, 110, 85) }],
        },
        {
            tekst: 'Vent til de slåss. Ri så bakfra',
            piler: [{ vei: p(120, 85, 330, 60, 500, 130, 480, 280, 330, 350) }],
        },
    ],
    historie: {
        tekst: [
            'Etter Trasimenersjøen fikk Roma en ny leder, Fabius. Han nektet å slåss, og fulgte bare etter. Han ville la Hannibal gå tom for mat. Mange romere syntes det var feigt.',
            'Året etter tok Hannibal et stort matlager ved Cannae. Da kom romerne, med en hær som trolig var mye større enn hans. Han lot midten gi etter og stengte dem inne på alle kanter.',
            'Titusener døde på én dag. Offiserer lærer fortsatt om dette slaget.',
        ],
        lenke: LENKE,
    },
});

const ZAMA = slag({
    id: 'ft-zama',
    navn: 'Zama',
    aar: '202 f.Kr.',
    start: 'Scipio har lært av deg. Nå har han flest ryttere!',
    steder: [sted('zama', 'Sletta ved Zama', 'angrip', 1000, 460)],
    fiender: [...gjenta('sverd', 5), ...gjenta('spyd', 3), 'bue', ...gjenta('rytter', 4)],
    tidsgrense: 420,
    vedTid: 1,
    tidTekst: 'Scipio fikk flere folk, og Kartago måtte gi opp.',
    maal: { tekst: 'Spyd tok hestene', naadd: (r) => r.spydMotRytter > 100 },
    triks: [
        { tekst: 'Kjøp spydmenn mot hestene' },
        {
            tekst: 'Spyd ytterst på begge sider',
            piler: [
                { vei: p(330, 120, 400, 110, 440, 160) },
                { vei: p(330, 520, 400, 530, 440, 480) },
            ],
        },
        { tekst: 'Hold stand, og spar noen til slutt' },
    ],
    historie: {
        tekst: [
            'Hannibal ble i Italia i omtrent 15 år, men Roma ga seg aldri. Så seilte den romerske generalen Scipio til Afrika og truet Kartago. Hannibal måtte hjem.',
            'Ved Zama i 202 f.Kr. hadde Scipio de beste rytterne. De jaget bort Hannibals ryttere, kom tilbake og tok hæren hans bakfra. Det var det samme knepet som Hannibal selv hadde brukt ved Cannae.',
            'På ekte tapte Hannibal. Kartago måtte betale enorme summer til Roma og fikk ikke lenger føre krig uten lov.',
        ],
        lenke: LENKE,
    },
});

const v = (
    navn: string,
    tekst: string,
    mat: number,
    styrke: number,
    data: SlagData,
    vei: Valg['vei']
): Valg => ({ navn, tekst, mat, styrke, slag: data, vei });

export const START = paaKartet(3.2, 43.2);

export const ETAPPER: Etappe[] = [
    {
        aar: '218 f.Kr.',
        navn: 'Inn i Italia',
        tekst: 'Du er Hannibal, og vil slå Roma. Hvilken vei?',
        sted: paaKartet(7.3, 45.1),
        valg: [
            v('Over Alpene', 'Kaldt og bratt. Men romerne venter ikke der.', -2, -8, PASSET, [
                [3.2, 43.2],
                [4.7, 44.1],
                [6, 45.2],
                [7.3, 45.1],
            ]),
            v('Langs kysten', 'Lett å gå. Men romerne står i veien.', -1, 0, KYSTEN, [
                [3.2, 43.2],
                [5.2, 43.8],
                [6.9, 43.9],
                [7.8, 44.3],
                [7.3, 45.1],
            ]),
        ],
    },
    {
        aar: 'Desember 218 f.Kr.',
        navn: 'Ved elva Trebia',
        tekst: 'Vinteren er kald. Romerne kommer!',
        sted: paaKartet(9.6, 45),
        valg: [
            v('Skynd deg', 'Du kommer først og får velge sted.', -1, 0, trebia('raskt'), [
                [7.3, 45.1],
                [8.4, 45.3],
                [9.6, 45],
            ]),
            v('Hvil først', 'Soldatene blir friske. Romerne velger sted.', -2, 25, trebia('hvil'), [
                [7.3, 45.1],
                [8, 44.7],
                [8.9, 44.8],
                [9.6, 45],
            ]),
        ],
    },
    {
        aar: 'Våren 217 f.Kr.',
        navn: 'Mot sør',
        tekst: 'En ny romersk hær leter etter deg.',
        sted: paaKartet(12.1, 43.2),
        valg: [
            v('Gjennom sumpen', 'Vått og fælt. Men du kan lage et bakhold.', -1, -8, SJOEN, [
                [9.6, 45],
                [10.6, 44.3],
                [11.1, 43.8],
                [12.1, 43.2],
            ]),
            v('Rundt på veien', 'Trygt og tørt. Romerne rekker å ta høyden.', -2, 0, HOEYDEN, [
                [9.6, 45],
                [11.3, 44.5],
                [12.5, 43.9],
                [12.1, 43.2],
            ]),
        ],
    },
    {
        aar: 'Sommeren 216 f.Kr.',
        navn: 'Romerne gjemmer seg',
        tekst: 'De vil ikke slåss. De venter til du er sulten.',
        sted: paaKartet(16.1, 41.3),
        valg: [
            v('Ta matlageret', 'Mye mat! Men soldatene får ikke hvilt.', 3, 0, CANNAE, [
                [12.1, 43.2],
                [13.6, 42.6],
                [15, 41.7],
                [16.1, 41.3],
            ]),
            v('Vent og hvil', 'Soldatene blir friske. Maten minker.', -2, 28, CANNAE, [
                [12.1, 43.2],
                [13.4, 41.9],
                [14.6, 41.1],
                [16.1, 41.3],
            ]),
        ],
    },
    {
        aar: '202 f.Kr.',
        navn: 'Hjem til Kartago',
        tekst: 'Roma angriper hjembyen din. Du må hjem!',
        sted: paaKartet(9.2, 36.3),
        valg: [
            v('Ta med alt gullet', 'Kjøp nye soldater der hjemme.', -2, 0, ZAMA, [
                [16.1, 41.3],
                [17, 39.2],
                [15.6, 37.2],
                [12, 36.6],
                [10.4, 36.7],
                [9.2, 36.3],
            ]),
            v('Ta med mat og leger', 'Bruk 150 gull. Soldatene blir friske.', 1, 25, ZAMA, [
                [16.1, 41.3],
                [16.6, 39],
                [14.8, 37.9],
                [11.6, 37.6],
                [10.4, 36.8],
                [9.2, 36.3],
            ]),
        ],
    },
];
/** Prisen på det siste valget. */
const LEGER = 150;

export const nyttFelttog = (): Felttog => ({
    etappe: 0,
    haer: [...gjenta('spyd', 3), ...gjenta('sverd', 2), 'bue' as const, ...gjenta('rytter', 2)].map(
        (type) => ({ type, styrke: 100, erfaring: 0 })
    ),
    gull: 200,
    mat: 4,
    stjerner: [],
    veier: [],
});

const begrens = (t: number) => Math.max(20, Math.min(100, Math.round(t)));

export const kanVelge = (f: Felttog, nr: number) =>
    !(ETAPPER[f.etappe].valg[nr].slag === ZAMA && nr === 1 && f.gull < LEGER);

/** Eleven har valgt vei. Mat og styrke endrer seg før slaget. */
export const velgVei = (f: Felttog, nr: number): Felttog => {
    const valg = ETAPPER[f.etappe].valg[nr];
    const igjen = f.mat + valg.mat;
    const sult = igjen < 0 ? SULT : 0;
    return {
        ...f,
        valgt: nr,
        veier: [...f.veier, nr],
        gull: f.gull - (valg.slag === ZAMA && nr === 1 ? LEGER : 0),
        mat: Math.max(-1, Math.min(MAKS_MAT, igjen)),
        haer: f.haer.map((a) => ({ ...a, styrke: begrens(a.styrke + valg.styrke - sult) })),
    };
};

/** Slaget som venter, med hæren og gullet eleven har nå. */
export const slagFor = (f: Felttog): SlagData => {
    const { slag: data } = ETAPPER[f.etappe].valg[f.valgt ?? 0];
    const forslag = f.haer.map((a) => a.type);
    return { ...data, forslag, budsjett: f.gull + prisPaa(forslag), haer: medMot(f) };
};
const medMot = (f: Felttog): NonNullable<SlagData['haer']> =>
    f.haer.map((a) => ({ ...a, mot: f.mat < 0 ? SULTENT_MOT : 100 }));

/** Gir de oppstilte avdelingene styrken og erfaringen til dem som alt er i hæren. */
export const medHaer = (egne: Oppstilt[], haer: SlagData['haer']): Oppstilt[] => {
    const ledige = [...(haer ?? [])];
    return egne.map((o) => {
        const i = ledige.findIndex((a) => a.type === o.type);
        if (i < 0) return o;
        const [{ styrke, erfaring, mot }] = ledige.splice(i, 1);
        return { ...o, styrke, erfaring, mot };
    });
};

export interface Bytte {
    falt: number;
    veteraner: number;
    gull: number;
}

/** Etter seieren: hvem lever, hva har de lært, og hva fikk hæren med seg? */
export const etterSeier = (f: Felttog, slaget: Slag, stjerner: number): [Felttog, Bytte] => {
    const mine = slaget.enheter.filter((e) => e.side === 0);
    let falt = 0;
    let veteraner = 0;
    const haer = mine.flatMap((e): Avdeling[] => {
        // De som flyktet, finner tilbake til leiren, men de er færre og har ikke lært noe.
        const flyktet = !kampklar(e);
        const styrke = e.styrke - (flyktet ? 10 : 0);
        if (styrke < 22) {
            falt++;
            return [];
        }
        const erfaring = Math.min(3, e.erfaring + (flyktet ? 0 : 1));
        if (erfaring > e.erfaring) veteraner++;
        return [{ type: e.type, styrke: begrens(styrke + HVILE), erfaring }];
    });
    const brukt = prisPaa(mine.map((e) => e.type)) - prisPaa(f.haer.map((a) => a.type));
    // Nye folk vil være med når det går bra, og enda flere når hæren er liten.
    const verdi = haer.reduce((s, a) => s + (ENHETER[a.type].kost * a.styrke) / 100, 0);
    const trengs = 1500 + f.etappe * 120;
    const gull = Math.round((150 + stjerner * 50 + Math.max(0, trengs - verdi) * 0.8) / 10) * 10;
    return [
        {
            ...f,
            etappe: f.etappe + 1,
            valgt: undefined,
            haer,
            gull: f.gull - brukt + gull,
            mat: Math.min(MAKS_MAT, Math.max(0, f.mat) + 1),
            stjerner: [...f.stjerner, stjerner],
        },
        { falt, veteraner, gull },
    ];
};
