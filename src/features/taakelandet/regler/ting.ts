// Alt du kan bære, og det du kan lage av det. Prisene er byens grunnpriser i kobbermynter.

import type { Land } from './kart';

export type Vare =
    | 'tre'
    | 'stein'
    | 'leire'
    | 'kobbermalm'
    | 'urt'
    | 'kjott'
    | 'skinn'
    | 'iskrystall'
    | 'silke'
    | 'fett'
    | 'jern'
    | 'varmestein'
    | 'stjernemalm';
export type Krukke = 'ild' | 'olje' | 'is' | 'aate' | 'royk' | 'tau';
export type Tingen =
    | Vare
    | Krukke
    | 'krukke'
    | 'barre'
    | 'jernbarre'
    | 'stek'
    | 'suppe'
    | 'gullskaal'
    | 'fisk'
    | 'fiskesuppe';
export type Ferdighet =
    | 'hogge'
    | 'grave'
    | 'fiske'
    | 'dyrke'
    | 'smi'
    | 'snekre'
    | 'koke'
    | 'brygge'
    | 'sy'
    | 'slaas'
    | 'klatre';

export type Info = {
    navn: string;
    /** Så mange får plass på én plass i sekken. */
    stabel: number;
    pris: number;
    om: string;
    slag: 'vare' | 'krukke' | 'mat' | 'skatt';
};
// prettier-ignore
export const TING: Record<Tingen, Info> = {
    tre:         { navn: 'Tre', stabel: 40, pris: 1, slag: 'vare', om: 'Hogg det av trær. Brukes til nesten alt.' },
    stein:       { navn: 'Stein', stabel: 40, pris: 1, slag: 'vare', om: 'Hakk den løs fra steinblokker.' },
    leire:       { navn: 'Leire', stabel: 20, pris: 2, slag: 'vare', om: 'Grav den opp ved elva. Alle krukker er laget av leire.' },
    kobbermalm:  { navn: 'Kobbermalm', stabel: 20, pris: 3, slag: 'vare', om: 'Stein med kobber i. Smelt den i ovnen.' },
    urt:         { navn: 'Urter', stabel: 20, pris: 2, slag: 'vare', om: 'Gir tykk røyk når de brenner.' },
    kjott:       { navn: 'Kjøtt', stabel: 20, pris: 2, slag: 'vare', om: 'Stek det i gryta, eller lag åte.' },
    skinn:       { navn: 'Skinn', stabel: 20, pris: 4, slag: 'vare', om: 'Tykt skinn fra ulv. Sy klær av det.' },
    iskrystall:  { navn: 'Iskrystall', stabel: 20, pris: 5, slag: 'vare', om: 'Smelter aldri. Vokser i huler og høyt til fjells.' },
    silke:       { navn: 'Silke', stabel: 20, pris: 5, slag: 'vare', om: 'Sterk tråd fra edderkoppene i Storskogen.' },
    fett:        { navn: 'Fett', stabel: 20, pris: 6, slag: 'vare', om: 'Fra dyr. Smelter til olje.' },
    jern:        { navn: 'Jernmalm', stabel: 20, pris: 8, slag: 'vare', om: 'Finnes på Fjellet.' },
    varmestein:  { navn: 'Varmestein', stabel: 20, pris: 13, slag: 'vare', om: 'Glør av seg selv. Finnes i Ildlandet.' },
    stjernemalm: { navn: 'Stjernemalm', stabel: 20, pris: 17, slag: 'vare', om: 'Falt ned bak tåka.' },
    krukke:      { navn: 'Tom krukke', stabel: 20, pris: 3, slag: 'vare', om: 'Fyll den med noe ved arbeidsbenken.' },
    barre:       { navn: 'Kobberbarre', stabel: 20, pris: 8, slag: 'vare', om: 'Smeltet kobber, klart for smia.' },
    jernbarre:   { navn: 'Jernbarre', stabel: 20, pris: 21, slag: 'vare', om: 'Hardere enn kobber.' },
    ild:         { navn: 'Ildkrukke', stabel: 10, pris: 6, slag: 'krukke', om: 'Brenner. Tenner olje, gress og tau.' },
    olje:        { navn: 'Oljekrukke', stabel: 10, pris: 11, slag: 'krukke', om: 'Glatt. Tar fyr av den minste gnist.' },
    is:          { navn: 'Iskrukke', stabel: 10, pris: 10, slag: 'krukke', om: 'Fryser bakken. Alle sklir, du også.' },
    aate:        { navn: 'Åte', stabel: 10, pris: 7, slag: 'krukke', om: 'Lukter kjøtt. Monstre går dit og spiser.' },
    royk:        { navn: 'Røykkrukke', stabel: 10, pris: 6, slag: 'krukke', om: 'Ingen ser noe inne i røyken.' },
    tau:         { navn: 'Snubletau', stabel: 10, pris: 7, slag: 'krukke', om: 'Strekk det ut. Den som løper over, faller.' },
    stek:        { navn: 'Stek', stabel: 10, pris: 5, slag: 'mat', om: 'Gir 25 liv.' },
    suppe:       { navn: 'Urtesuppe', stabel: 10, pris: 9, slag: 'mat', om: 'Gir 45 liv, litt etter litt.' },
    fisk:        { navn: 'Fisk', stabel: 20, pris: 3, slag: 'vare', om: 'Fersk fra vannet. Kok suppe av den.' },
    fiskesuppe:  { navn: 'Fiskesuppe', stabel: 10, pris: 8, slag: 'mat', om: 'Gir 35 liv og full pust.' },
    gullskaal:   { navn: 'Gullskål', stabel: 5, pris: 30, slag: 'skatt', om: 'Gammel og verdifull. Selg den i byen.' },
};
export const KRUKKER: Krukke[] = ['ild', 'olje', 'is', 'aate', 'royk', 'tau'];
export const LANDVARE: Record<Land, Vare> = {
    dal: 'leire',
    skog: 'silke',
    kyst: 'fett',
    fjell: 'jern',
    ild: 'varmestein',
    taake: 'stjernemalm',
};

/* ---------- utstyr ---------- */
export type Utstyr = { vaapen: 0 | 1 | 2 | 3; oks: 0 | 1 | 2; hakke: 0 | 1 | 2; klaer: 0 | 1 | 2 };
export const VAAPEN = [
    { navn: 'Klubbe', kraft: 6, metall: '#a87443' },
    { navn: 'Kobbersverd', kraft: 8, metall: '#e08a4e' },
    { navn: 'Jernsverd', kraft: 10, metall: '#c9d2e0' },
    { navn: 'Stjernesverd', kraft: 11.5, metall: '#9fe0ff' },
];
export const REDSKAP = [
    { navn: 'stein', kraft: 1, metall: '#8f93a5' },
    { navn: 'kobber', kraft: 1.6, metall: '#e08a4e' },
    { navn: 'jern', kraft: 2.4, metall: '#c9d2e0' },
];
export const KLAER = [
    { navn: 'Ullkjole', vern: 0 },
    { navn: 'Skinnkappe', vern: 0.2 },
    { navn: 'Ringbrynje', vern: 0.38 },
];

/* ---------- oppskrifter ---------- */
export type Benk = 'arbeidsbenk' | 'ovn' | 'smie' | 'gryte';
export type Oppskrift = {
    id: string;
    benk: Benk;
    ferdighet: Ferdighet;
    niva: number;
    xp: number;
    inn: [Tingen, number][];
    ut:
        | { ting: Tingen; n: number }
        | { utstyr: keyof Utstyr; trinn: number }
        /** En ny sekk med så mange plasser. */
        | { sekk: number };
};
const o = (
    id: string,
    benk: Benk,
    ferdighet: Ferdighet,
    niva: number,
    xp: number,
    inn: [Tingen, number][],
    ut: Oppskrift['ut']
): Oppskrift => ({ id, benk, ferdighet, niva, xp, inn, ut });
export const OPPSKRIFTER: Oppskrift[] = [
    o(
        'ild',
        'arbeidsbenk',
        'brygge',
        1,
        12,
        [
            ['krukke', 1],
            ['tre', 1],
        ],
        { ting: 'ild', n: 1 }
    ),
    o(
        'royk',
        'arbeidsbenk',
        'brygge',
        1,
        12,
        [
            ['krukke', 1],
            ['urt', 1],
        ],
        { ting: 'royk', n: 1 }
    ),
    o(
        'aate',
        'arbeidsbenk',
        'brygge',
        1,
        12,
        [
            ['krukke', 1],
            ['kjott', 1],
        ],
        { ting: 'aate', n: 1 }
    ),
    o(
        'is',
        'arbeidsbenk',
        'brygge',
        3,
        16,
        [
            ['krukke', 1],
            ['iskrystall', 1],
        ],
        { ting: 'is', n: 1 }
    ),
    o(
        'olje',
        'arbeidsbenk',
        'brygge',
        5,
        18,
        [
            ['krukke', 1],
            ['fett', 1],
        ],
        { ting: 'olje', n: 1 }
    ),
    o('tauUrt', 'arbeidsbenk', 'snekre', 1, 12, [['urt', 3]], { ting: 'tau', n: 1 }),
    o('tauSilke', 'arbeidsbenk', 'snekre', 5, 20, [['silke', 1]], { ting: 'tau', n: 2 }),
    o(
        'sekk1',
        'arbeidsbenk',
        'sy',
        3,
        60,
        [
            ['skinn', 3],
            ['silke', 1],
        ],
        { sekk: 20 }
    ),
    o(
        'sekk2',
        'arbeidsbenk',
        'sy',
        8,
        140,
        [
            ['skinn', 6],
            ['silke', 5],
        ],
        { sekk: 24 }
    ),
    // Gir akkurat nok til Sy 3, så den neste sekken ikke er låst i Dalen.
    o('klaer1', 'arbeidsbenk', 'sy', 1, 60, [['skinn', 4]], { utstyr: 'klaer', trinn: 1 }),
    o(
        'krukke',
        'ovn',
        'grave',
        1,
        14,
        [
            ['leire', 2],
            ['tre', 1],
        ],
        { ting: 'krukke', n: 3 }
    ),
    o(
        'barre',
        'ovn',
        'smi',
        1,
        16,
        [
            ['kobbermalm', 2],
            ['tre', 1],
        ],
        { ting: 'barre', n: 1 }
    ),
    o(
        'jernbarre',
        'ovn',
        'smi',
        15,
        30,
        [
            ['jern', 2],
            ['tre', 2],
        ],
        { ting: 'jernbarre', n: 1 }
    ),
    o(
        'oks1',
        'smie',
        'smi',
        2,
        40,
        [
            ['barre', 2],
            ['tre', 2],
        ],
        { utstyr: 'oks', trinn: 1 }
    ),
    o(
        'hakke1',
        'smie',
        'smi',
        2,
        40,
        [
            ['barre', 2],
            ['tre', 2],
        ],
        { utstyr: 'hakke', trinn: 1 }
    ),
    o(
        'sverd1',
        'smie',
        'smi',
        1,
        60,
        [
            ['barre', 3],
            ['tre', 1],
        ],
        { utstyr: 'vaapen', trinn: 1 }
    ),
    o(
        'sverd2',
        'smie',
        'smi',
        18,
        160,
        [
            ['jernbarre', 3],
            ['tre', 1],
        ],
        { utstyr: 'vaapen', trinn: 2 }
    ),
    o(
        'oks2',
        'smie',
        'smi',
        16,
        120,
        [
            ['jernbarre', 2],
            ['tre', 2],
        ],
        { utstyr: 'oks', trinn: 2 }
    ),
    o(
        'hakke2',
        'smie',
        'smi',
        16,
        120,
        [
            ['jernbarre', 2],
            ['tre', 2],
        ],
        { utstyr: 'hakke', trinn: 2 }
    ),
    o(
        'klaer2',
        'smie',
        'smi',
        22,
        200,
        [
            ['jernbarre', 4],
            ['skinn', 2],
        ],
        { utstyr: 'klaer', trinn: 2 }
    ),
    o(
        'sverd3',
        'smie',
        'smi',
        45,
        500,
        [
            ['stjernemalm', 4],
            ['jernbarre', 2],
        ],
        { utstyr: 'vaapen', trinn: 3 }
    ),
    o('fiskesuppe', 'gryte', 'koke', 2, 18, [['fisk', 2]], { ting: 'fiskesuppe', n: 1 }),
    o('stek', 'gryte', 'koke', 1, 12, [['kjott', 1]], { ting: 'stek', n: 1 }),
    o(
        'suppe',
        'gryte',
        'koke',
        4,
        24,
        [
            ['kjott', 1],
            ['urt', 2],
        ],
        { ting: 'suppe', n: 1 }
    ),
];
export const UTSTYRNAVN = (k: keyof Utstyr, trinn: number) =>
    k === 'vaapen'
        ? VAAPEN[trinn].navn
        : k === 'klaer'
          ? KLAER[trinn].navn
          : (k === 'oks'
                ? ['Steinøks', 'Kobberøks', 'Jernøks']
                : ['Steinhakke', 'Kobberhakke', 'Jernhakke'])[trinn];
export const BENKNAVN: Record<Benk, string> = {
    arbeidsbenk: 'Arbeidsbenken',
    ovn: 'Ovnen',
    smie: 'Smia',
    gryte: 'Gryta',
};

/* ---------- sekken ---------- */
/** Den største sekken du kan lage. */
export const MAKSSEKK = 24;
/** Sekkene handelsmannen selger, og hva de koster i kobber. Du kan også sy dem selv. */
export const SEKKSALG = [
    { plasser: 20, pris: 150 },
    { plasser: MAKSSEKK, pris: 400 },
];
export type Sekkvare = (typeof SEKKSALG)[number];
/** Den største sekken du har råd til, hvis den er større enn den du har. */
export const raadTilSekk = (s: Sekk, penger: number): Sekkvare | null =>
    SEKKSALG.filter((q) => q.plasser > s.length && q.pris <= penger).at(-1) ?? null;
/** Det du kan spise, det beste først. */
export const MAT: [Tingen, number][] = [
    ['suppe', 45],
    ['fiskesuppe', 35],
    ['stek', 25],
];
/** Nok til hele den første timen. Før var den på tolv, og hver ting tok mer plass. */
export const PLASSER = 16;
export type Plass = { t: Tingen; n: number } | null;
export type Sekk = Plass[];
export const tomSekk = (n = PLASSER): Sekk => Array.from({ length: n }, () => null);
export const antall = (s: Sekk, t: Tingen) => s.reduce((a, p) => a + (p?.t === t ? p.n : 0), 0);
/** Legger i sekken. Gir tilbake det det ikke var plass til. */
export const legg = (s: Sekk, t: Tingen, n = 1) => {
    const maks = TING[t].stabel;
    for (const p of s)
        if (n && p?.t === t && p.n < maks) {
            const k = Math.min(n, maks - p.n);
            p.n += k;
            n -= k;
        }
    for (let i = 0; i < s.length && n; i++)
        if (!s[i]) {
            const k = Math.min(n, maks);
            s[i] = { t, n: k };
            n -= k;
        }
    return n;
};
export const plassTil = (s: Sekk, t: Tingen) =>
    s.reduce((a, p) => a + (!p ? TING[t].stabel : p.t === t ? TING[t].stabel - p.n : 0), 0);
export const ta = (s: Sekk, t: Tingen, n = 1) => {
    if (antall(s, t) < n) return false;
    for (let i = s.length - 1; i >= 0 && n; i--) {
        const p = s[i];
        if (p?.t !== t) continue;
        const k = Math.min(n, p.n);
        p.n -= k;
        n -= k;
        if (!p.n) s[i] = null;
    }
    return true;
};
export const ledige = (s: Sekk) => s.filter((p) => !p).length;
export const harTil = (s: Sekk, op: Oppskrift, bank?: Sekk) =>
    op.inn.every(([t, n]) => antall(s, t) + (bank ? antall(bank, t) : 0) >= n);
/** Tar det som trengs, fra sekken først og så fra banken. */
const brukOpp = (s: Sekk, op: Oppskrift, bank?: Sekk) => {
    for (const [t, n] of op.inn) {
        const fraSekk = Math.min(n, antall(s, t));
        ta(s, t, fraSekk);
        if (bank && n > fraSekk) ta(bank, t, n - fraSekk);
    }
};
/** Lager tingen. Gir false hvis noe mangler eller sekken er full etterpå. */
export const lag = (s: Sekk, op: Oppskrift, bank?: Sekk): boolean => {
    if (!harTil(s, op, bank)) return false;
    if ('ting' in op.ut) {
        const prove = s.map((p) => (p ? { ...p } : null));
        brukOpp(
            prove,
            op,
            bank?.map((p) => (p ? { ...p } : null))
        );
        if (legg(prove, op.ut.ting, op.ut.n)) return false;
    }
    brukOpp(s, op, bank);
    if ('ting' in op.ut) legg(s, op.ut.ting, op.ut.n);
    return true;
};

/* ---------- ferdigheter ---------- */
export const FERDIGHET: Record<Ferdighet, string> = {
    hogge: 'Hogge',
    grave: 'Grave',
    fiske: 'Fiske',
    dyrke: 'Dyrke',
    smi: 'Smi',
    snekre: 'Snekre',
    koke: 'Koke',
    brygge: 'Brygge',
    sy: 'Sy',
    slaas: 'Slåss',
    klatre: 'Klatre',
};
export const MAKSNIVA = 99;
/** Så mye trening trenger du for å komme til et nivå. Hvert nivå krever ti prosent mer enn det forrige. */
export const xpFor = (niva: number) => Math.ceil((25 * (1.1 ** (niva - 1) - 1)) / 0.1);
export const nivaFor = (xp: number) =>
    Math.min(MAKSNIVA, Math.floor(1 + Math.log((xp * 0.1) / 25 + 1 + 1e-9) / Math.log(1.1)));
export type Xp = Record<Ferdighet, number>;
export const nullXp = (): Xp => Object.fromEntries(Object.keys(FERDIGHET).map((k) => [k, 0])) as Xp;

/** Hva nivåene gir. Det viktigste er nye ting og nye steder, ikke bare mer kraft. */
export const LAASER: Partial<Record<Ferdighet, [number, string][]>> = {
    klatre: [
        [20, 'Snarveier over fjellet'],
        [50, 'Hylla bak fossen'],
    ],
};
/** Hvor langt du er kommet, 0-1. De første nivåene teller mest, så du merker dem i neste kamp. */
const styrken = (niva: number) => Math.sqrt((niva - 1) / (MAKSNIVA - 1));
export const skadeAv = (vaapen: number, niva: number) =>
    VAAPEN[vaapen].kraft * (1 + styrken(niva) * 0.65);
export const livAv = (niva: number) => 60 + Math.round(styrken(niva) * 60);
