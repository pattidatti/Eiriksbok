// Stilene verden kan tegnes i. «eventyr» er den opprinnelige. De fire andre er røffere, og er
// prøver: velg en med ?stil=nord, riker, olje eller blekk i adressen.
//
// En stil bestemmer fargene på alt som bygges, lyset gjennom døgnet, hvor slitt flatene er,
// og hva som gjøres med det ferdige bildet. Reglene og kartet er de samme i alle.

export type StilId =
    | 'eventyr'
    | 'nord'
    | 'nord-gull'
    | 'nord-storm'
    | 'nord-host'
    | 'nord-frost'
    | 'nord-klar'
    | 'riker'
    | 'olje'
    | 'blekk';
export const STILER: { id: StilId; navn: string }[] = [
    { id: 'eventyr', navn: 'Eventyr' },
    { id: 'nord', navn: 'Kaldt nord' },
    { id: 'nord-gull', navn: 'Kaldt nord: Gyllen kveld' },
    { id: 'nord-storm', navn: 'Kaldt nord: Uvær' },
    { id: 'nord-host', navn: 'Kaldt nord: Høst' },
    { id: 'nord-frost', navn: 'Kaldt nord: Frost' },
    { id: 'nord-klar', navn: 'Kaldt nord: Klar luft' },
    { id: 'riker', navn: 'Falne riker' },
    { id: 'olje', navn: 'Oljemaleri' },
    { id: 'blekk', navn: 'Blekk og aske' },
];

export type Stemning = {
    /** Klokka, 0-24. */
    t: number;
    sol: string;
    styrke: number;
    opp: string;
    ned: string;
    fyll: number;
    topp: string;
    dis: string;
    varm: string;
    natt: number;
    /** Hvor tett den lave tåka i dalene er. */
    lav: number;
};
/** Lufta i en landsdel: farge, hvor mye den slår inn, hvor mye tettere disen er, ekstra lav tåke, og lyset i skyggene. */
export type Luft = [string, number, number, number, number];
type Tre3 = [number, number, number];

export type Stil = {
    id: StilId;
    /** Hvordan fargene på modellene gjøres om. */
    farge: {
        /** Hvor mye av fargen som blir igjen, og det sterkeste den får være. */
        mett: number;
        tak: number;
        /** Mørke og lyse farger dras mot disse, så alt ser ut til å høre til samme verden. */
        mork: string;
        lys: string;
        mye: number;
        /** Hvor lyst alt er, og hvor mye mørkere det mørke blir. */
        styrke: number;
        gamma: number;
    };
    /** Marka: farger som erstatter dem landet ellers har. Rekkefølgen er vanlig, lys, mørk, berg. */
    mark: Record<
        'dal' | 'skog' | 'kyst' | 'fjell' | 'ild' | 'taake',
        [string, string, string, string]
    >;
    grunn: Partial<Record<'sno' | 'sand' | 'vei' | 'by' | 'barn' | 'mose', string>>;
    skog: Partial<Record<'dal' | 'skog' | 'kyst' | 'fjell' | 'ild' | 'taake', string>>;
    /** Løv: mørk, mellom og lys. */
    lauv: { eik: Tre3s; ask: Tre3s; bjork: Tre3s; furu: Tre3s; gran: Tre3s };
    /** Slitasje på det som er bygd: korn, mose på det som vender opp, skitt, og hvor blankt det er. */
    slitt: { korn: number; mose: number; mosefarge: Tre3; skitt: number; glans: number };
    stemning: Stemning[];
    luft: Luft[];
    /** Hvor tett disen er, i forhold til vanlig. */
    dis: number;
    himmel: {
        /** Hvor mye av himmelen som er dekket, 0-1, og hvor store skyene er. */
        dekke: number;
        stor: number;
        /** Harde kanter gir godværsskyer, myke gir et grått dekke. */
        myk: number;
    };
    /** Hvor mye av skogen som har høstfarger utover det vanlige, og hvor våt bakken alltid er. */
    host?: number;
    vaat?: number;
    tone: 'agx' | 'aces' | 'noytral';
    eksponering: number;
    /** Siste behandling av bildet: kontrast, metning, farge i skyggene og i det lyse, mørke hjørner. */
    grad: {
        kontrast: number;
        mett: number;
        skygge: Tre3;
        lys: Tre3;
        loft: number;
        hjorner: number;
        korn: number;
    };
    /** Effekter på gode maskiner. */
    etter: { ao: number; glod: number; straaler: number; filter: 'olje' | 'blekk' | null };
};
type Tre3s = [string, string, string];

const NORD: Stil = {
    id: 'nord',
    farge: {
        mett: 0.52,
        tak: 0.42,
        mork: '#1d2326',
        lys: '#a9a79b',
        mye: 0.3,
        styrke: 0.74,
        gamma: 1.22,
    },
    mark: {
        dal: ['#5b6034', '#82784a', '#3f4a2c', '#5f6365'],
        skog: ['#434a2c', '#625a38', '#2e3a28', '#565a5c'],
        kyst: ['#6b6c48', '#8f8661', '#4f583e', '#6d6b68'],
        fjell: ['#6a6644', '#857b56', '#4c523c', '#5d6166'],
        ild: ['#453733', '#5d463b', '#2f2829', '#3f393b'],
        taake: ['#4d5157', '#686a6c', '#363b44', '#4b4f58'],
    },
    grunn: {
        sno: '#d5dce4',
        sand: '#8f8873',
        vei: '#6a5a45',
        by: '#6b6350',
        barn: '#4e3b25',
        mose: '#6b7030',
    },
    skog: {
        dal: '#39452a',
        skog: '#22302a',
        fjell: '#28352f',
        kyst: '#434c31',
        ild: '#2b2524',
        taake: '#3c414b',
    },
    lauv: {
        eik: ['#252c18', '#56592c', '#8f8646'],
        ask: ['#27301d', '#5c5f2e', '#968a4a'],
        bjork: ['#4c4a22', '#8d7a34', '#c4a24c'],
        furu: ['#1c2a23', '#3c4d36', '#75794f'],
        gran: ['#121c19', '#263730', '#566650'],
    },
    slitt: { korn: 1, mose: 0.75, mosefarge: [0.13, 0.15, 0.045], skitt: 0.6, glans: 0.55 },
    // prettier-ignore
    stemning: [
        { t: 0,    sol: '#8fb0dc', styrke: 1.0,  opp: '#5c79a8', ned: '#23282f', fyll: 1.5,  topp: '#0a1220', dis: '#1e2c3e', varm: '#4a6184', natt: 1,    lav: 0.0035 },
        { t: 4.6,  sol: '#8fb0dc', styrke: 0.95, opp: '#607da8', ned: '#262b32', fyll: 1.5,  topp: '#101a2a', dis: '#2f3f52', varm: '#6b7890', natt: 1,    lav: 0.006 },
        { t: 5.9,  sol: '#ffa268', styrke: 2.2,  opp: '#8294b0', ned: '#4b4641', fyll: 1.5,  topp: '#34455a', dis: '#8d8c8d', varm: '#e0a274', natt: 0.35, lav: 0.009 },
        { t: 7.2,  sol: '#f8caa0', styrke: 3.0,  opp: '#93a5bd', ned: '#5b564a', fyll: 1.45, topp: '#4e6379', dis: '#a9aca9', varm: '#f0c492', natt: 0,    lav: 0.008 },
        { t: 9.4,  sol: '#f6e4cb', styrke: 3.1,  opp: '#9bb0c6', ned: '#5f5b4a', fyll: 1.75, topp: '#566f88', dis: '#a9b4ba', varm: '#ecd8b6', natt: 0,    lav: 0.0032 },
        { t: 13,   sol: '#f2ece0', styrke: 3.1,  opp: '#a3b7ca', ned: '#605e4e', fyll: 1.75, topp: '#587189', dis: '#a8b5bd', varm: '#dcd9cd', natt: 0,    lav: 0.0016 },
        { t: 16.6, sol: '#fadfb8', styrke: 3.3,  opp: '#9aabc0', ned: '#5d5546', fyll: 1.7,  topp: '#526679', dis: '#a8aba8', varm: '#eccd9d', natt: 0,    lav: 0.0024 },
        { t: 18.6, sol: '#ff9c5a', styrke: 3.4,  opp: '#7f8fae', ned: '#4c423b', fyll: 1.75, topp: '#3b4a60', dis: '#94837a', varm: '#ee9d58', natt: 0.15, lav: 0.0045 },
        { t: 19.7, sol: '#d97a58', styrke: 1.8,  opp: '#64779b', ned: '#322f33', fyll: 1.45, topp: '#1f2b3e', dis: '#5a5559', varm: '#b9694a', natt: 0.7,  lav: 0.005 },
        { t: 21,   sol: '#8fb0dc', styrke: 1.0,  opp: '#5c79a8', ned: '#23282f', fyll: 1.5,  topp: '#0c1524', dis: '#223042', varm: '#4e6587', natt: 1,    lav: 0.004 },
        { t: 24,   sol: '#8fb0dc', styrke: 1.0,  opp: '#5c79a8', ned: '#23282f', fyll: 1.5,  topp: '#0a1220', dis: '#1e2c3e', varm: '#4a6184', natt: 1,    lav: 0.0035 },
    ],
    luft: [
        ['#a8b4ba', 0, 1, 0, 1],
        ['#7f8d86', 0.3, 1.7, 0.002, 1.1],
        ['#a9b9c0', 0.15, 1.2, 0.0006, 1],
        ['#b9c6d2', 0.25, 1.4, 0, 1.05],
        ['#6e4a3a', 0.6, 2.4, 0.0016, 1.2],
        ['#5f6a78', 0.7, 5.2, 0.013, 1.05],
    ],
    dis: 1.7,
    himmel: { dekke: 0.8, stor: 1, myk: 0.8 },
    tone: 'agx',
    eksponering: 1.4,
    grad: {
        kontrast: 1.3,
        mett: 0.96,
        skygge: [0.93, 0.99, 1.07],
        lys: [1.04, 1.01, 0.95],
        loft: 0,
        hjorner: 0.3,
        korn: 0.022,
    },
    etter: { ao: 1, glod: 0.35, straaler: 0.35, filter: null },
};

/* ---------- utgaver av Kaldt nord ---------- */
const bland2 = (a: string, b: string, t: number) =>
    '#' +
    [1, 3, 5]
        .map((i) => {
            const x = parseInt(a.slice(i, i + 2), 16),
                y = parseInt(b.slice(i, i + 2), 16);
            return Math.round(x + (y - x) * t)
                .toString(16)
                .padStart(2, '0');
        })
        .join('');
type Drag = Partial<Record<'sol' | 'opp' | 'ned' | 'topp' | 'dis' | 'varm', [string, number]>> & {
    styrke?: number;
    fyll?: number;
    lav?: number;
};
/** Drar lyset gjennom hele dagen mot andre farger. Om natta slår det bare litt inn. */
const drag = (d: Drag): Stemning[] =>
    NORD.stemning.map((s) => {
        const m = 1 - s.natt * 0.75,
            ut = { ...s };
        for (const k of ['sol', 'opp', 'ned', 'topp', 'dis', 'varm'] as const)
            if (d[k]) ut[k] = bland2(s[k], d[k]![0], d[k]![1] * m);
        ut.styrke = s.styrke * (1 + ((d.styrke ?? 1) - 1) * m);
        ut.fyll = s.fyll * (1 + ((d.fyll ?? 1) - 1) * m);
        ut.lav = s.lav * (d.lav ?? 1);
        return ut;
    });
/** Drar alle fargene på marka og løvet mot én farge. */
const drad = <V extends Record<string, string | readonly string[]>>(o: V, f: string, t: number) =>
    Object.fromEntries(
        Object.entries(o).map(([k, v]) => [
            k,
            typeof v === 'string' ? bland2(v, f, t) : v.map((h) => bland2(h, f, t)),
        ])
    ) as unknown as V;

const GULL: Stil = {
    ...NORD,
    id: 'nord-gull',
    stemning: drag({
        sol: ['#ffb060', 0.72],
        varm: ['#ffbe6a', 0.75],
        dis: ['#cfa878', 0.5],
        topp: ['#4f6272', 0.4],
        ned: ['#6a5238', 0.4],
        styrke: 1.22,
        fyll: 0.86,
        lav: 1.4,
    }),
    himmel: { dekke: 0.62, stor: 1, myk: 0.6 },
    grad: { ...NORD.grad, mett: 1.06, skygge: [0.93, 0.98, 1.08], lys: [1.08, 1.01, 0.88] },
    etter: { ...NORD.etter, glod: 0.5, straaler: 0.7 },
};
const STORM: Stil = {
    ...NORD,
    id: 'nord-storm',
    mark: drad(NORD.mark, '#2c3432', 0.24),
    slitt: { ...NORD.slitt, skitt: 0.8, glans: 1.15 },
    vaat: 0.75,
    stemning: drag({
        sol: ['#b4c4cf', 0.8],
        varm: ['#a9b6b8', 0.75],
        dis: ['#76858c', 0.7],
        topp: ['#36434e', 0.75],
        opp: ['#8a9fb0', 0.4],
        styrke: 0.78,
        fyll: 1.22,
        lav: 2.4,
    }),
    dis: 2.5,
    himmel: { dekke: 1, stor: 0.8, myk: 0.95 },
    grad: {
        ...NORD.grad,
        kontrast: 1.36,
        mett: 0.86,
        skygge: [0.9, 1, 1.1],
        lys: [0.99, 1.01, 1.01],
    },
    etter: { ...NORD.etter, glod: 0.6, straaler: 0.15 },
};
const HOST: Stil = {
    ...NORD,
    id: 'nord-host',
    host: 0.75,
    farge: { ...NORD.farge, mett: 0.6, tak: 0.5 },
    mark: {
        ...NORD.mark,
        dal: ['#74653a', '#94753f', '#54502e', '#5f6163'],
        skog: ['#5c4a2c', '#7d5a30', '#3b3a26', '#56585a'],
        fjell: ['#7d5a3c', '#97683c', '#584a35', '#5d6064'],
    },
    grunn: { ...NORD.grunn, barn: '#6b3f20', mose: '#7a6a2c' },
    skog: { ...NORD.skog, dal: '#5c4526', skog: '#3a3524' },
    lauv: {
        ...NORD.lauv,
        eik: ['#3d2012', '#8a4a1e', '#c07a30'],
        ask: ['#42260f', '#97601f', '#cc963a'],
        bjork: ['#6a4814', '#bb8424', '#e6b544'],
    },
    stemning: drag({
        sol: ['#ffd0a0', 0.4],
        dis: ['#b3aba0', 0.5],
        ned: ['#64503a', 0.4],
        lav: 2.2,
    }),
    dis: 1.9,
    grad: { ...NORD.grad, mett: 1.08, lys: [1.06, 1.005, 0.92] },
};
const FROST: Stil = {
    ...NORD,
    id: 'nord-frost',
    farge: { ...NORD.farge, mett: 0.46, lys: '#b4bcc2', mye: 0.34 },
    mark: drad(NORD.mark, '#b9c6ce', 0.52),
    grunn: { ...drad(NORD.grunn as Record<string, string>, '#aeb9c0', 0.34), sno: '#e0e8ef' },
    skog: drad(NORD.skog as Record<string, string>, '#93a3ac', 0.4),
    lauv: {
        eik: ['#34352c', '#6f6d58', '#b9bcb4'],
        ask: ['#34362e', '#74735e', '#bcc0b8'],
        bjork: ['#57523c', '#9a9070', '#d2d2c4'],
        furu: ['#1f2d2b', '#5b6e69', '#b2c0c2'],
        gran: ['#14201f', '#4a5e5e', '#b9c8cd'],
    },
    // Det som ellers er mose på tak og steiner, er rim og snø her.
    slitt: { ...NORD.slitt, mose: 1.15, mosefarge: [0.6, 0.67, 0.74], glans: 0.7 },
    stemning: drag({
        sol: ['#ffe2c4', 0.5],
        dis: ['#c3d0da', 0.6],
        topp: ['#6f8ca6', 0.5],
        opp: ['#b4cbe2', 0.5],
        ned: ['#7d8992', 0.5],
        fyll: 0.92,
        lav: 1.5,
    }),
    himmel: { dekke: 0.55, stor: 1.1, myk: 0.9 },
    eksponering: 1.22,
    grad: { ...NORD.grad, skygge: [0.9, 0.98, 1.12], lys: [1.02, 1.01, 0.99] },
};
const KLAR: Stil = {
    ...NORD,
    id: 'nord-klar',
    farge: { ...NORD.farge, mett: 0.62, tak: 0.48, mye: 0.24, styrke: 0.8 },
    mark: {
        ...NORD.mark,
        dal: ['#5c6634', '#857e44', '#40502c', '#62676b'],
        skog: ['#40502a', '#646236', '#2b3e28', '#585e62'],
    },
    stemning: drag({
        sol: ['#fff0d2', 0.5],
        topp: ['#3f78ab', 0.6],
        dis: ['#aecbdc', 0.5],
        opp: ['#a2c4e6', 0.4],
        styrke: 1.15,
        lav: 0.4,
    }),
    dis: 1.05,
    himmel: { dekke: 0.45, stor: 1.1, myk: 0.3 },
    grad: { ...NORD.grad, kontrast: 1.24, mett: 1.03, hjorner: 0.2 },
};

const RIKER: Stil = {
    id: 'riker',
    farge: {
        mett: 0.56,
        tak: 0.46,
        mork: '#2b241d',
        lys: '#cfbf9d',
        mye: 0.36,
        styrke: 0.86,
        gamma: 1.14,
    },
    mark: {
        dal: ['#938244', '#c0a45a', '#6b6a38', '#8d8474'],
        skog: ['#6d6434', '#96803f', '#4a4e2c', '#7a7468'],
        kyst: ['#a89458', '#c9b27a', '#7d7a4c', '#a29580'],
        fjell: ['#928256', '#b39e6c', '#6c6a48', '#8f8879'],
        ild: ['#5f4231', '#84583a', '#40302a', '#574840'],
        taake: ['#6c6a6a', '#8d8778', '#4d4c55', '#6c6865'],
    },
    grunn: {
        sno: '#dcdcdb',
        sand: '#c0a878',
        vei: '#9a8258',
        by: '#95835e',
        barn: '#6f5228',
        mose: '#86803a',
    },
    skog: {
        dal: '#7e6a30',
        skog: '#4f4a28',
        fjell: '#54513a',
        kyst: '#84723c',
        ild: '#3d2b22',
        taake: '#5a5758',
    },
    lauv: {
        eik: ['#4b3a16', '#a07a28', '#e3bd5c'],
        ask: ['#574316', '#b48a2c', '#ecc968'],
        bjork: ['#6e5718', '#c79c34', '#f2d780'],
        furu: ['#33381f', '#66683a', '#a59c5c'],
        gran: ['#23291b', '#454c2f', '#83804e'],
    },
    slitt: { korn: 0.9, mose: 0.42, mosefarge: [0.3, 0.24, 0.07], skitt: 0.5, glans: 0.35 },
    // prettier-ignore
    stemning: [
        { t: 0,    sol: '#a8b8d8', styrke: 1.15, opp: '#6c7fa6', ned: '#34313a', fyll: 1.45, topp: '#111827', dis: '#36404f', varm: '#8a8468', natt: 1,    lav: 0.003 },
        { t: 4.6,  sol: '#a8b8d8', styrke: 1.05, opp: '#7482a4', ned: '#39353c', fyll: 1.45, topp: '#1c2434', dis: '#5a5960', varm: '#a48c68', natt: 1,    lav: 0.005 },
        { t: 5.9,  sol: '#ffb066', styrke: 2.8,  opp: '#a3a3b4', ned: '#6a5a45', fyll: 1.4,  topp: '#5c6878', dis: '#c9ab7e', varm: '#ffcb82', natt: 0.3,  lav: 0.009 },
        { t: 7.2,  sol: '#ffd096', styrke: 5.0,  opp: '#b4b2b4', ned: '#7b6a49', fyll: 1.35, topp: '#7f8d97', dis: '#d4c2a0', varm: '#ffe0a0', natt: 0,    lav: 0.008 },
        { t: 9.4,  sol: '#ffe0b2', styrke: 5.4,  opp: '#b8bcc0', ned: '#80704c', fyll: 1.3,  topp: '#84979f', dis: '#cfc7b0', varm: '#ffe9b6', natt: 0,    lav: 0.0035 },
        { t: 13,   sol: '#ffeccb', styrke: 5.4,  opp: '#bcc4c8', ned: '#84754f', fyll: 1.3,  topp: '#86a0aa', dis: '#cbc6b6', varm: '#fbeac2', natt: 0,    lav: 0.0018 },
        { t: 16.6, sol: '#ffdaa2', styrke: 5.5,  opp: '#b8b4b2', ned: '#806b46', fyll: 1.3,  topp: '#8d9696', dis: '#d2c19c', varm: '#ffdf9a', natt: 0,    lav: 0.0028 },
        { t: 18.6, sol: '#ffa64e', styrke: 5.0,  opp: '#9b95a4', ned: '#66513a', fyll: 1.35, topp: '#6c6c74', dis: '#d3a062', varm: '#ffc063', natt: 0.12, lav: 0.005 },
        { t: 19.7, sol: '#ea8c54', styrke: 2.3,  opp: '#7a7c96', ned: '#463b38', fyll: 1.4,  topp: '#3a3d4c', dis: '#8f6c55', varm: '#e8935a', natt: 0.65, lav: 0.0045 },
        { t: 21,   sol: '#a8b8d8', styrke: 1.15, opp: '#6c7fa6', ned: '#34313a', fyll: 1.45, topp: '#141b2b', dis: '#3b4452', varm: '#8e8668', natt: 1,    lav: 0.0035 },
        { t: 24,   sol: '#a8b8d8', styrke: 1.15, opp: '#6c7fa6', ned: '#34313a', fyll: 1.45, topp: '#111827', dis: '#36404f', varm: '#8a8468', natt: 1,    lav: 0.003 },
    ],
    luft: [
        ['#d8caa6', 0, 1, 0, 1],
        ['#a9a072', 0.28, 1.5, 0.0016, 1.1],
        ['#dcd4bc', 0.14, 1.1, 0, 1],
        ['#dcd6c8', 0.22, 1.2, 0, 1.05],
        ['#b0603a', 0.6, 2.3, 0.0012, 1.25],
        ['#8d8792', 0.7, 4.8, 0.012, 1.1],
    ],
    dis: 1.75,
    himmel: { dekke: 0.56, stor: 0.8, myk: 0.85 },
    tone: 'agx',
    eksponering: 1.22,
    grad: {
        kontrast: 1.24,
        mett: 1.02,
        skygge: [0.95, 0.99, 1.06],
        lys: [1.03, 1.01, 0.95],
        loft: 0.012,
        hjorner: 0.34,
        korn: 0.014,
    },
    etter: { ao: 0.9, glod: 0.6, straaler: 0.9, filter: null },
};

const OLJE: Stil = {
    id: 'olje',
    farge: {
        mett: 0.7,
        tak: 0.52,
        mork: '#231410',
        lys: '#d8b987',
        mye: 0.24,
        styrke: 0.84,
        gamma: 1.24,
    },
    mark: {
        dal: ['#5f6d2c', '#a08e3c', '#36482a', '#7a6a62'],
        skog: ['#3f5128', '#6f6a30', '#223424', '#655c5c'],
        kyst: ['#7d8142', '#b39d58', '#50663c', '#93806e'],
        fjell: ['#6f7640', '#9c8b50', '#465636', '#726a72'],
        ild: ['#6a3426', '#964a2c', '#401f20', '#523634'],
        taake: ['#5b4f78', '#7f6e93', '#38325a', '#544a6a'],
    },
    grunn: {
        sno: '#d3d3da',
        sand: '#c4a162',
        vei: '#6f573c',
        by: '#8c744c',
        barn: '#6b431f',
        mose: '#7c8030',
    },
    skog: {
        dal: '#45522a',
        skog: '#1f3022',
        fjell: '#2a3a2e',
        kyst: '#56602f',
        ild: '#331d1e',
        taake: '#4a4070',
    },
    lauv: {
        eik: ['#1c2c16', '#5f6a22', '#c2a03c'],
        ask: ['#1d3018', '#56702a', '#b4aa44'],
        bjork: ['#4a5018', '#a08c28', '#e6c050'],
        furu: ['#142a22', '#36502e', '#8c8c44'],
        gran: ['#0d1f1a', '#21402e', '#607444'],
    },
    slitt: { korn: 0.7, mose: 0.4, mosefarge: [0.16, 0.17, 0.04], skitt: 0.45, glans: 0.4 },
    // prettier-ignore
    stemning: [
        { t: 0,    sol: '#9db8ec', styrke: 1.25, opp: '#5a6cae', ned: '#2a2230', fyll: 1.75, topp: '#0b1230', dis: '#26325a', varm: '#5c6a9c', natt: 1,    lav: 0.0022 },
        { t: 4.6,  sol: '#9db8ec', styrke: 1.15, opp: '#6471ac', ned: '#2f2532', fyll: 1.75, topp: '#161c3c', dis: '#4c4664', varm: '#96708a', natt: 1,    lav: 0.0036 },
        { t: 5.9,  sol: '#ff8c4e', styrke: 3.2,  opp: '#8a88b4', ned: '#583c34', fyll: 1.7, topp: '#3c4a78', dis: '#d0906c', varm: '#ffb060', natt: 0.3,  lav: 0.006 },
        { t: 7.2,  sol: '#ffb868', styrke: 5.4,  opp: '#94a4c4', ned: '#6a5234', fyll: 1.7,  topp: '#40689c', dis: '#dcb88c', varm: '#ffd884', natt: 0,    lav: 0.005 },
        { t: 9.4,  sol: '#ffd694', styrke: 5.8,  opp: '#98b0cc', ned: '#6c5a36', fyll: 1.6, topp: '#3a6ea4', dis: '#c8c4ac', varm: '#ffe6ac', natt: 0,    lav: 0.0018 },
        { t: 13,   sol: '#ffe6b4', styrke: 5.8,  opp: '#9cb6d0', ned: '#6e6038', fyll: 1.6, topp: '#34699c', dis: '#b8c4bc', varm: '#f8ecc4', natt: 0,    lav: 0.0008 },
        { t: 16.6, sol: '#ffd6a0', styrke: 5.9,  opp: '#94a2c0', ned: '#6a5230', fyll: 1.6,  topp: '#40648c', dis: '#d4b884', varm: '#ffd688', natt: 0,    lav: 0.0014 },
        { t: 18.6, sol: '#ffa45e', styrke: 5.2,  opp: '#7a78a4', ned: '#523428', fyll: 1.7,  topp: '#3a4470', dis: '#b88868', varm: '#ffa03c', natt: 0.12, lav: 0.0028 },
        { t: 19.7, sol: '#e8684a', styrke: 2.4,  opp: '#606098', ned: '#38242c', fyll: 1.7, topp: '#22264e', dis: '#8a4c4c', varm: '#f0703c', natt: 0.65, lav: 0.003 },
        { t: 21,   sol: '#9db8ec', styrke: 1.25, opp: '#5a6cae', ned: '#2a2230', fyll: 1.75, topp: '#0e1636', dis: '#2c3862', varm: '#6070a0', natt: 1,    lav: 0.0026 },
        { t: 24,   sol: '#9db8ec', styrke: 1.25, opp: '#5a6cae', ned: '#2a2230', fyll: 1.75, topp: '#0b1230', dis: '#26325a', varm: '#5c6a9c', natt: 1,    lav: 0.0022 },
    ],
    luft: [
        ['#c8c4ac', 0, 1, 0, 1],
        ['#7c8a5c', 0.26, 1.5, 0.0012, 1.15],
        ['#c4d0c4', 0.12, 1, 0, 1],
        ['#c8ccd8', 0.2, 1.1, 0, 1.05],
        ['#c05430', 0.62, 2.2, 0.001, 1.35],
        ['#6e5c94', 0.72, 4.4, 0.011, 1.1],
    ],
    dis: 1.5,
    himmel: { dekke: 0.5, stor: 0.72, myk: 0.32 },
    tone: 'aces',
    eksponering: 0.95,
    grad: {
        kontrast: 1.12,
        mett: 0.98,
        skygge: [1.04, 0.98, 0.94],
        lys: [1.05, 1.0, 0.9],
        loft: 0.008,
        hjorner: 0.38,
        korn: 0.01,
    },
    etter: { ao: 1.1, glod: 0.3, straaler: 0.3, filter: 'olje' },
};

const BLEKK: Stil = {
    id: 'blekk',
    farge: {
        mett: 0.46,
        tak: 0.5,
        mork: '#26231f',
        lys: '#d3cabb',
        mye: 0.4,
        styrke: 0.96,
        gamma: 1.05,
    },
    mark: {
        dal: ['#8d8a72', '#aba487', '#6d6e5c', '#83817c'],
        skog: ['#6f6f5e', '#8c8870', '#53564b', '#75746f'],
        kyst: ['#a09b84', '#bdb59a', '#7f7e6c', '#9a958c'],
        fjell: ['#8f8b7b', '#aaa491', '#6d6c62', '#807f7d'],
        ild: ['#5a4640', '#7c5144', '#3d3331', '#544a47'],
        taake: ['#6c6a70', '#88858a', '#4c4b54', '#625f68'],
    },
    grunn: {
        sno: '#e9e5dc',
        sand: '#c2b79c',
        vei: '#a4957a',
        by: '#9d917a',
        barn: '#71604a',
        mose: '#84826a',
    },
    skog: {
        dal: '#64634f',
        skog: '#44473d',
        fjell: '#4e5049',
        kyst: '#6e6b56',
        ild: '#3a2c29',
        taake: '#504e58',
    },
    lauv: {
        eik: ['#33322a', '#77745c', '#b9b08c'],
        ask: ['#36362e', '#7c7a62', '#beb692'],
        bjork: ['#54503e', '#9c9270', '#d6c79a'],
        furu: ['#2a2d28', '#5a5d4e', '#96937a'],
        gran: ['#1e221f', '#444a42', '#7d7f6e'],
    },
    slitt: { korn: 0.75, mose: 0.2, mosefarge: [0.24, 0.23, 0.16], skitt: 0.55, glans: 0.15 },
    // prettier-ignore
    stemning: [
        { t: 0,    sol: '#c4ccd8', styrke: 1.3,  opp: '#7f8796', ned: '#3a383a', fyll: 1.4,  topp: '#15161a', dis: '#33353b', varm: '#6e6c6a', natt: 1,    lav: 0.0036 },
        { t: 4.6,  sol: '#c4ccd8', styrke: 1.2,  opp: '#868a96', ned: '#3e3a3b', fyll: 1.4,  topp: '#1e1f24', dis: '#4e4d50', varm: '#8c7c70', natt: 1,    lav: 0.006 },
        { t: 5.9,  sol: '#f2b48a', styrke: 2.8,  opp: '#a8a6a8', ned: '#69605a', fyll: 1.4,  topp: '#68686c', dis: '#b8aa9c', varm: '#e8b48c', natt: 0.3,  lav: 0.009 },
        { t: 7.2,  sol: '#ffe0b8', styrke: 4.4,  opp: '#b8b8b8', ned: '#7a7264', fyll: 1.35, topp: '#8c8e90', dis: '#d0c8b8', varm: '#f0dcb8', natt: 0,    lav: 0.008 },
        { t: 9.4,  sol: '#fff0d6', styrke: 4.7,  opp: '#c0c2c2', ned: '#80786a', fyll: 1.3,  topp: '#989a9a', dis: '#d6d0c2', varm: '#f0e6d0', natt: 0,    lav: 0.0036 },
        { t: 13,   sol: '#fff6e6', styrke: 4.7,  opp: '#c4c6c6', ned: '#827c6e', fyll: 1.3,  topp: '#9c9f9f', dis: '#d8d3c7', varm: '#f0eadc', natt: 0,    lav: 0.0018 },
        { t: 16.6, sol: '#ffe8c4', styrke: 4.7,  opp: '#bcbcba', ned: '#7e7464', fyll: 1.3,  topp: '#949594', dis: '#d4cab8', varm: '#f2deba', natt: 0,    lav: 0.003 },
        { t: 18.6, sol: '#f6a878', styrke: 4.0,  opp: '#9c9aa0', ned: '#645850', fyll: 1.35, topp: '#6e6c70', dis: '#c0a48e', varm: '#f09c68', natt: 0.12, lav: 0.005 },
        { t: 19.7, sol: '#d07c64', styrke: 2.1,  opp: '#848690', ned: '#484142', fyll: 1.4,  topp: '#3c3b40', dis: '#80706a', varm: '#c87454', natt: 0.65, lav: 0.005 },
        { t: 21,   sol: '#c4ccd8', styrke: 1.3,  opp: '#7f8796', ned: '#3a383a', fyll: 1.4,  topp: '#18191d', dis: '#38393f', varm: '#726e6c', natt: 1,    lav: 0.004 },
        { t: 24,   sol: '#c4ccd8', styrke: 1.3,  opp: '#7f8796', ned: '#3a383a', fyll: 1.4,  topp: '#15161a', dis: '#33353b', varm: '#6e6c6a', natt: 1,    lav: 0.0036 },
    ],
    luft: [
        ['#d6d0c2', 0, 1, 0, 1],
        ['#9c9a8a', 0.25, 1.5, 0.0016, 1.1],
        ['#dad6ca', 0.12, 1.1, 0, 1],
        ['#dcdad4', 0.2, 1.2, 0, 1.05],
        ['#9c4a36', 0.6, 2.2, 0.0014, 1.25],
        ['#77747e', 0.7, 5, 0.013, 1.05],
    ],
    dis: 1.5,
    himmel: { dekke: 0.55, stor: 0.8, myk: 0.45 },
    tone: 'agx',
    eksponering: 1.35,
    grad: {
        kontrast: 1.2,
        mett: 1.1,
        skygge: [1.01, 1, 0.98],
        lys: [1.03, 1, 0.95],
        loft: 0,
        hjorner: 0.3,
        korn: 0.02,
    },
    etter: { ao: 0.8, glod: 0.25, straaler: 0.2, filter: 'blekk' },
};

const ALLE: Partial<Record<StilId, Stil>> = {
    nord: NORD,
    'nord-gull': GULL,
    'nord-storm': STORM,
    'nord-host': HOST,
    'nord-frost': FROST,
    'nord-klar': KLAR,
    riker: RIKER,
    olje: OLJE,
    blekk: BLEKK,
};
/** Stilen verden tegnes i nå. Tom betyr den opprinnelige. Må settes før noe bygges. */
export const S: { v: Stil | null } = { v: null };
const NOKKEL = 'taake-stil';
const MINNE = new Map<string, string>();
export const settStil = (id: string | null | undefined) => {
    S.v = ALLE[id as StilId] ?? null;
    MINNE.clear();
    // Fargene som er valgt for hånd i stilen, skal ikke gjøres om én gang til.
    if (S.v)
        for (const del of [S.v.mark, S.v.grunn, S.v.skog, S.v.lauv])
            for (const f of Object.values(del).flat()) MINNE.set(f, f);
};
/** Finner stilen i adressen, ellers den som ble valgt sist. Arbeidertråden får den i beskjeden. */
if (typeof window !== 'undefined') {
    const valg = new URLSearchParams(location.search).get('stil');
    try {
        if (valg) localStorage.setItem(NOKKEL, valg);
        settStil(valg ?? localStorage.getItem(NOKKEL));
    } catch {
        settStil(valg);
    }
}

/* ---------- fargene ---------- */
const les = (h: string): Tre3 => {
    const n = parseInt(
        h.length === 4 ? h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h.slice(1, 7),
        16
    );
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
/** Gjør en farge om til stilen: mattere, dratt mot verdens egne farger, og uten rosa og lilla. */
/** Med `bare` endres bare hvor sterk fargen er. Det brukes på deler som ganges med en farge til. */
export const stilfarge = (h: string, bare = false): string => {
    const s = S.v;
    if (!s || h[0] !== '#') return h;
    const nokkel = bare ? '!' + h : h,
        har = MINNE.get(nokkel);
    if (har) return har;
    const c = les(h),
        f = s.farge,
        maks = Math.max(...c),
        minst = Math.min(...c),
        l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11,
        d = maks - minst;
    // Fargetonen, 0-6. Lilla og rosa hører til i eventyret, så de mister mest.
    let tone = 0;
    if (d > 0.001)
        tone =
            maks === c[0]
                ? ((c[1] - c[2]) / d + 6) % 6
                : maks === c[1]
                  ? (c[2] - c[0]) / d + 2
                  : (c[0] - c[1]) / d + 4;
    const lilla = Math.max(0, 1 - Math.abs(tone - 4.9) / 0.95),
        gronn = Math.max(0, 1 - Math.abs(tone - 2.4) / 1.1),
        sterk = Math.min(
            f.mett * (1 - lilla * 0.72) * (1 - gronn * 0.3),
            f.tak / Math.max(d, 0.01)
        ),
        A = les(f.mork),
        B = les(f.lys),
        ut = c.map((v, i) => {
            let q = l + (v - l) * sterk;
            if (bare) return q;
            q = Math.pow(Math.max(q, 0), f.gamma) * f.styrke;
            return q + (A[i] + (B[i] - A[i]) * l - q) * f.mye;
        }),
        r =
            '#' +
            ut
                .map((v) =>
                    Math.round(Math.max(0, Math.min(1, v)) * 255)
                        .toString(16)
                        .padStart(2, '0')
                )
                .join('');
    MINNE.set(nokkel, r);
    return r;
};
const n = (v: number) => {
    const t = String(+v.toFixed(4));
    return /[.e]/.test(t) ? t : t + '.';
};
export const v3 = (v: Tre3) => `vec3(${v.map(n).join(',')})`;
export const tall = n;
/** Siste behandling av fargene, slik de vises på skjermen. `p` er plassen på skjermen, 0-1. */
export const GRAD = () => {
    const g = S.v!.grad;
    return `vec3 grad(vec3 c, vec2 p) {
 c = clamp(c, 0., 1.); float l = dot(c, vec3(.3, .59, .11));
 c = mix(vec3(l), c, ${n(g.mett)});
 c = mix(c, c * c * (3. - 2. * c), ${n((g.kontrast - 1) * 1.6)});
 c *= mix(${v3(g.skygge)}, ${v3(g.lys)}, smoothstep(.1, .75, l));
 vec2 h = (p - .5) * vec2(1., .85); c *= 1. - ${n(g.hjorner)} * smoothstep(.12, .62, dot(h, h) * 1.55);
 return max(c * ${n(1 - g.loft)} + ${n(g.loft)}, 0.);
}
`;
};
