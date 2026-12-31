// Husene som sto her før elevene kom. De er bygd av de samme klossene som elevene har,
// så alle murer, tak og møbler på dem kan du lage selv. I borgen står det også tønner, stein og folk.

import { bakke } from './kart';
import { RUTE, STEG, bunn, pakk, x0, yFor, z0, type Kloss, type Klosslag } from './klosser';
import { NABOTOMT, type Bygd, type Byggting, type Teig } from './teig';

/** Noe som står der til pynt. `mal` er lengden, bredden og høyden du støter borti. */
export type Pynt = {
    m: string;
    x: number;
    z: number;
    r: number;
    y?: number;
    mal?: [number, number, number];
};
/** En som bor der. `y` er for dem som står oppe på muren. */
export type Beboer = {
    slag: 'smed' | 'kokk' | 'feie' | 'prate' | 'vakt';
    x: number;
    z: number;
    r: number;
    y?: number;
    hvem?: { navn: string; rolle: string };
    /** Det personen sier når du kommer bort, etter tur. */
    sier?: string[];
};
export type Nabo = Teig & {
    eiernavn: string;
    fast: true;
    pynt?: Pynt[];
    folk?: Beboer[];
    honer?: [number, number][];
    /** Hvor skiltet står, når det ikke er midt på siden mot byen. */
    skilt?: { x: number; z: number; r: number };
    /** Står det murer helt ut til kanten? Da er det ikke plass til stolper i hjørnene. */
    murt?: boolean;
};
type Celle = [number, number];

/** En liten tegnemaskin: ruter inn, klosser ut. */
const tegner = (x: number, z: number, celler: Celle[]) => {
    const t = { x, z },
        l: Kloss[] = [],
        bygg: Bygd[] = [];
    let m = -1e9;
    for (const [i, j] of celler)
        for (const a of [0, 1])
            for (const b of [0, 1])
                m = Math.max(m, bakke(x0(t) + (i + a) * RUTE, z0(t) + (j + b) * RUTE));
    /** Høyden på golvet, i steg. Alt annet måles fra den. */
    const H = Math.ceil((m - bunn(t)) / STEG),
        k = (slag: Klosslag, i: number, j: number, h: number, r = 0) =>
            l.push({ t: slag, i, j, h: H + h, r }),
        flate = (slag: Klosslag, c: Celle[], h: number, uten: Celle[] = []) => {
            for (const [i, j] of c)
                if (!uten.some((u) => u[0] === i && u[1] === j)) k(slag, i, j, h);
        },
        /** Vegger rundt en gruppe ruter. `hva` velger klossen, ut fra side (0 nord, 1 vest, 2 sør, 3 øst). */
        rundt = (
            c: Celle[],
            h: number,
            hva: (side: number, i: number, j: number) => Klosslag | null
        ) => {
            const med = new Set(c.map(String));
            for (const [i, j] of c)
                for (const [side, di, dj] of [
                    [0, 0, -1],
                    [1, -1, 0],
                    [2, 0, 1],
                    [3, 1, 0],
                ]) {
                    if (med.has(String([i + di, j + dj]))) continue;
                    const slag = hva(side, i, j);
                    if (slag) k(slag, i + (side === 3 ? 1 : 0), j + (side === 2 ? 1 : 0), h, side);
                }
        },
        /** Møbler inne, i ruter fra hjørnet av teigen. `h` er golvet det står på. */
        inne = (s: Byggting, i: number, j: number, r = 0, h = 0) =>
            bygg.push({ t: s, x: x0(t) + i * RUTE, z: z0(t) + j * RUTE, r, y: yFor(t, H + h) }),
        ute = (s: Byggting, i: number, j: number, r = 0) =>
            bygg.push({ t: s, x: x0(t) + i * RUTE, z: z0(t) + j * RUTE, r });
    return { H, l, bygg, k, flate, rundt, inne, ute };
};
const rute = (i0: number, j0: number, b: number, d: number): Celle[] =>
    Array.from({ length: b * d }, (_, n) => [i0 + (n % b), j0 + Math.floor(n / b)]);
const ferdig = (
    x: number,
    z: number,
    navn: string,
    eiernavn: string,
    b: { l: Kloss[]; bygg: Bygd[] },
    besok: number
): Nabo => ({
    x,
    z,
    navn,
    eiernavn,
    fast: true,
    klosser: pakk(b.l),
    bygg: b.bygg,
    hvem: 'alle',
    pris: 1,
    kasse: 0,
    kjent: 1,
    besok,
});

/** Ei stue med loft. Så mye rekker du på din første kveld. */
const stua = (): Nabo => {
    const [x, z] = NABOTOMT.stua,
        hoved = rute(4, 4, 4, 3),
        kjokken = rute(4, 7, 2, 2),
        alt = [...hoved, ...kjokken],
        b = tegner(x, z, [...alt, [6, 7], [7, 7]]);
    b.flate('gulv', [...alt, [6, 7], [7, 7]], 0);
    b.rundt(alt, 0, (s, i, j) => (s === 2 && i === 6 ? 'dor' : (i + j + s) % 2 ? 'vindu' : 'vegg'));
    b.rundt(
        [
            [6, 7],
            [7, 7],
        ],
        0,
        (s, i) => ((s === 2 && i === 6) || s === 0 || s === 1 ? null : 'rekkverk')
    );
    b.flate('gulv', hoved, 6, [[4, 4]]);
    b.k('trapp', 4, 4, 0, 1);
    b.rundt(hoved, 6, (_, i, j) => ((i + j) % 2 ? 'vegg' : 'vindu'));
    b.flate('tak', hoved, 12);
    b.flate('tak', kjokken, 6);
    b.inne('peis', 7.62, 5.5, -Math.PI / 2);
    b.inne('teppe', 6.4, 5.4);
    b.inne('bord', 6.1, 5.1);
    b.inne('stol', 5.6, 5.4, 1.2);
    b.inne('gryte', 4.8, 8.2);
    b.inne('hylle', 5.7, 7.9, -Math.PI / 2);
    b.inne('seng', 7.2, 4.8, 0, 6);
    b.inne('teppe', 6.2, 5.6, 0, 6);
    b.inne('kiste', 5.4, 6.6, Math.PI, 6);
    b.ute('blomster', 3.5, 6.2, Math.PI / 2);
    b.ute('blomster', 8.5, 5.2, -Math.PI / 2);
    b.ute('lykt', 7.9, 8.6);
    b.ute('aaker', 9.4, 9.2);
    b.ute('gjerde', 9.4, 10.2);
    b.ute('gjerde', 10.5, 9.2, Math.PI / 2);
    b.ute('arbeidsbenk', 2.6, 8.4, 0.4);
    return ferdig(x, z, 'Bjørkestua', 'Une, som liker å ha det stille', b, 212);
};

/** Borgen på høyden. Trappa i borggården går opp på muren, og videre til topps i det ene tårnet. */
const borgen = (): Nabo => {
    const [x, z] = NABOTOMT.borgen,
        alle = rute(0, 0, 12, 12),
        b = tegner(x, z, alle),
        taarn = [rute(0, 0, 2, 2), rute(10, 0, 2, 2), rute(0, 10, 2, 2), rute(10, 10, 2, 2)],
        gang: Celle[] = [
            ...rute(2, 0, 8, 1),
            ...rute(2, 11, 8, 1),
            ...rute(0, 2, 1, 8),
            ...rute(11, 2, 1, 8),
        ],
        port = (i: number) => i === 5 || i === 6;
    // Ringmuren har to sider og en gang på toppen. Porten går tvers gjennom den.
    for (let i = 2; i < 10; i++) {
        b.k('steinvegg', i, 0, 0, 0);
        b.k('steinvegg', i, 1, 0, 2);
        b.k('murkrone', i, 0, 6, 0);
        b.k(port(i) ? 'steindor' : 'steinvegg', i, 12, 0, 2);
        b.k(port(i) ? 'steindor' : 'steinvegg', i, 11, 0, 0);
        if (!port(i)) b.k('murkrone', i, 12, 6, 2);
        b.k('steinvegg', 0, i, 0, 1);
        b.k('steinvegg', 1, i, 0, 3);
        b.k('murkrone', 0, i, 6, 1);
        b.k('steinvegg', 12, i, 0, 3);
        b.k('steinvegg', 11, i, 0, 1);
        b.k('murkrone', 12, i, 6, 3);
    }
    b.flate('steingulv', gang, 6);
    // Porthuset: en gang under, et vaktrom over og et tak med murkrone.
    const porthus = rute(5, 11, 2, 1);
    b.flate('steingulv', porthus, 0);
    b.k('steinvegg', 5, 11, 0, 1);
    b.k('steinvegg', 7, 11, 0, 3);
    b.rundt(porthus, 6, (s) => (s % 2 ? 'steindor' : 'steinvindu'));
    b.flate('steingulv', porthus, 12);
    b.rundt(porthus, 12, () => 'murkrone');
    // Trappa langs muren: opp til gangen, over en avsats, og opp i tårnet mot sørvest.
    b.k('steintrapp', 1, 7, 0, 0);
    b.flate(
        'steingulv',
        [
            [1, 8],
            [1, 9],
        ],
        6
    );
    b.k('steinvegg', 2, 8, 0, 3);
    b.k('steinvegg', 2, 9, 0, 3);
    b.k('steintrapp', 1, 9, 6, 0);
    // Fire tårn i hjørnene, med et rom på bakken og et i høyde med gangen.
    taarn.forEach((c, n) => {
        const nord = n < 2;
        b.flate('steingulv', c, 0);
        b.flate('steingulv', c, 6);
        b.rundt(c, 0, (s, i, j) =>
            (s === 3 && i === 1 && j > 0 && j < 11) || (s === 1 && i === 10 && j > 0 && j < 11)
                ? 'steindor'
                : 'steinvegg'
        );
        b.rundt(c, 6, (s, i, j) => {
            // Åpent inn mot gangen på muren.
            const inn = (s === 1 && i === 10) || (s === 3 && i === 1),
                ned = (s === 0 && j === 10) || (s === 2 && j === 1);
            if (inn && (j === 0 || j === 11)) return 'steindor';
            if (ned && (i === 0 || i === 11)) return 'steindor';
            // Bak trappa er det ikke noe vindu.
            if (ned && i === 1 && j === 10) return 'steinvegg';
            return (i + j) % 2 ? 'steinvindu' : 'steinvegg';
        });
        b.flate('steingulv', c, 12);
        if (nord) {
            b.rundt(c, 12, () => 'steinvindu');
            for (const [i, j] of c) b.k('tak', i, j, 18);
        } else b.rundt(c, 12, (s, i, j) => (s === 0 && i === 1 && j === 10 ? null : 'murkrone'));
    });
    // Hovedtårnet: stein nederst, tre og rødt tak øverst. Trappene har plass foran og bak.
    const hoved = rute(4, 2, 4, 4);
    b.flate('steingulv', hoved, 0);
    for (const h of [0, 6, 12])
        b.rundt(hoved, h, (s, i, j) =>
            h === 0 && s === 2 && port(i)
                ? 'steindor'
                : h === 12
                  ? (i + j) % 2
                      ? 'vindu'
                      : 'vegg'
                  : h && (i + j + s) % 2
                    ? 'steinvindu'
                    : 'steinvegg'
        );
    b.k('steintrapp', 5, 2, 0, 3);
    b.flate('gulv', hoved, 6, [[5, 2]]);
    b.k('rekkverk', 5, 3, 6, 0);
    b.k('rekkverk', 6, 2, 6, 1);
    b.k('steintrapp', 7, 4, 6, 0);
    b.flate('gulv', hoved, 12, [[7, 4]]);
    b.k('rekkverk', 7, 4, 12, 1);
    b.k('rekkverk', 7, 4, 12, 0);
    b.flate('tak', hoved, 18);
    // En steinlagt vei fra porten til døra.
    b.flate('steingulv', rute(5, 6, 2, 5), 0);
    // Kjøkkenet nederst i hovedtårnet.
    b.inne('bord', 5.9, 4.5);
    b.inne('stol', 5.3, 4.5, Math.PI / 2);
    b.inne('stol', 6.5, 4.5, -Math.PI / 2);
    b.inne('teppe', 5.9, 4.5);
    b.inne('peis', 7.62, 4.4, -Math.PI / 2);
    b.inne('hylle', 4.35, 5, Math.PI / 2);
    // Riddersalen i andre etasje.
    b.inne('teppe', 5.7, 4.3, 0, 6);
    b.inne('bord', 5.7, 4.3, 0, 6);
    b.inne('stol', 5.05, 4.1, Math.PI / 2, 6);
    b.inne('stol', 6.35, 4.5, -Math.PI / 2, 6);
    b.inne('stol', 5.7, 4.9, Math.PI, 6);
    b.inne('peis', 4.38, 4.4, Math.PI / 2, 6);
    b.inne('hylle', 7.4, 5.7, Math.PI, 6);
    b.inne('banner', 5, 5.88, Math.PI, 6);
    b.inne('banner', 6.4, 5.88, Math.PI, 6);
    // Soverommet til Ragna.
    b.inne('seng', 5, 5.2, Math.PI, 12);
    b.inne('kiste', 4.4, 3.6, Math.PI / 2, 12);
    b.inne('teppe', 5.7, 3.9, 0, 12);
    b.inne('bord', 6.4, 2.5, 0, 12);
    b.inne('stol', 6.4, 3, Math.PI, 12);
    // Tårnrommene: lager, vaktrom, og rom til dem som passer på muren.
    b.inne('lykt', 1.7, 0.3);
    b.inne('hylle', 0.3, 0.9, Math.PI / 2);
    b.inne('seng', 11.55, 0.6);
    b.inne('seng', 10.9, 0.6);
    b.inne('lykt', 10.3, 0.3);
    b.inne('bord', 11.5, 1.65, Math.PI / 2);
    b.inne('stol', 11, 1.65, Math.PI / 2);
    b.inne('lykt', 0.3, 11.7);
    b.inne('lykt', 11.7, 10.3);
    for (const [i, j] of [
        [0.35, 0.35],
        [11.65, 0.35],
        [0.35, 11.65],
        [11.65, 11.65],
    ])
        b.inne('lykt', i, j, 0, 6);
    b.inne('teppe', 1, 1, 0, 6);
    b.inne('teppe', 11, 1, 0, 6);
    b.inne('hylle', 1.2, 11.7, Math.PI, 6);
    b.inne('bord', 11.2, 11.55, 0, 6);
    b.inne('stol', 10.6, 11.55, Math.PI / 2, 6);
    // Borggården. Alt du bruker, har god plass foran seg.
    b.ute('ovn', 10.3, 6.4, -Math.PI / 2);
    b.ute('smie', 10.3, 8.6, -Math.PI / 2);
    b.ute('arbeidsbenk', 3.4, 10.55, Math.PI);
    b.ute('gryte', 3.6, 7.4, Math.PI / 2);
    b.ute('lykt', 4.6, 10.6);
    b.ute('lykt', 7.4, 10.6);
    b.ute('lykt', 4.4, 6.5);
    b.ute('lykt', 7.6, 6.5);
    b.ute('lykt', 4.4, 12.5);
    b.ute('lykt', 7.6, 12.5);
    b.ute('blomster', 3.6, 5.2, -Math.PI / 2);
    b.ute('blomster', 8.4, 5.2, Math.PI / 2);
    b.ute('blomster', 3.6, 4.2, -Math.PI / 2);
    b.ute('blomster', 8.4, 4.2, Math.PI / 2);
    const verden = (i: number, j: number) => ({
            x: x0({ x, z }) + i * RUTE,
            z: z0({ x, z }) + j * RUTE,
        }),
        golv = (h: number) => yFor({ x, z }, b.H + h),
        pynt: Pynt[] = [],
        sett = (m: string, i: number, j: number, r: number, mal?: Pynt['mal'], h?: number) =>
            pynt.push({ m, ...verden(i, j), r, mal, ...(h !== undefined && { y: golv(h) }) });
    // Bannere på porten og på hovedtårnet, så du ser dem på lang avstand.
    for (const i of [4.4, 7.6]) sett('banner', i, 12.12, 0, undefined, 0.6);
    for (const i of [4.5, 7.5]) sett('banner', i, 6.12, 0, undefined, 6.6);
    // Steinen til Ragna, der hun hogger til nye murer.
    sett('steinstabel', 8.7, 9.9, 0.1, [2.4, 1.3, 1.25]);
    sett('steinstabel', 9.5, 3.2, Math.PI / 2, [2.4, 1.3, 1.25]);
    sett('hoggestein', 8.4, 8.2, 0.3, [1.1, 0.8, 0.8]);
    sett('bronn', 9.4, 4.7, 0, [2.3, 2.3, 1]);
    sett('vogn', 2.4, 4.6, 0.35, [2, 3, 1.4]);
    sett('hoy', 1.6, 2.6, 0.2, [1.5, 1.05, 0.8]);
    sett('hoy', 2.3, 2.5, -0.3, [1.5, 1.05, 0.8]);
    sett('ved', 5.2, 1.4, 0, [2.5, 0.9, 1.35]);
    sett('ved', 6.3, 1.4, 0, [2.5, 0.9, 1.35]);
    sett('tonne', 10.7, 7.5, 0.4, [0.9, 0.9, 0.95]);
    sett('tonne', 4.6, 7.9, 1.1, [0.9, 0.9, 0.95]);
    // Inne i tårnene.
    for (const [m, i, j, r] of [
        ['tonne', 0.35, 0.3, 0],
        ['tonne', 0.72, 0.32, 1],
        ['kasse', 1.1, 0.32, 0.2],
        ['kasse', 0.35, 1.6, 0.1],
        ['kasse', 0.35, 10.4, 0.3],
        ['kasse', 0.7, 10.35, 0],
        ['tonne', 11.6, 11.6, 0],
        ['kasse', 11.2, 11.65, 0.2],
    ] as const)
        sett(m, i, j, r, [0.9, 0.9, 0.9], 0);
    sett('sekker', 1.2, 11.6, Math.PI, [1.6, 1, 0.7], 0);
    sett('ved', 10.7, 11.65, 0, [2.5, 0.9, 1.35], 0);
    const folk: Beboer[] = [
        {
            slag: 'smed',
            ...verden(8.4, 8.55),
            r: Math.PI + 0.3,
            hvem: { navn: 'Ragna Murer', rolle: 'Bygger borgen' },
            sier: [
                'Hei! Jeg har murt alt dette selv. Stein for stein.',
                'Gå opp trappa langs muren. Fra tårnet ser du helt til Klokkeheim.',
                'Hører du bankingen? Noen graver under borgen min!',
            ],
        },
        { slag: 'vakt', ...verden(4.75, 12.6), r: 0, hvem: { navn: 'Torgeir', rolle: 'Vakt' } },
        { slag: 'vakt', ...verden(7.25, 12.6), r: 0, hvem: { navn: 'Ingebjørg', rolle: 'Vakt' } },
        {
            slag: 'vakt',
            ...verden(0.62, 5),
            r: -Math.PI / 2,
            y: golv(6),
            hvem: { navn: 'Hallvard', rolle: 'Vakt' },
        },
        {
            slag: 'vakt',
            ...verden(1, 11.5),
            r: Math.PI,
            y: golv(12),
            hvem: { navn: 'Vidar', rolle: 'Vakt' },
        },
        { slag: 'kokk', ...verden(3.2, 6.7), r: 0.6 },
        { slag: 'feie', ...verden(8.8, 6.9), r: 1 },
    ];
    return {
        ...ferdig(x, z, 'Ravneborg', 'Ragna Murer og folkene hennes', b, 1480),
        pynt,
        folk,
        honer: [[x0({ x, z }) + 2.9 * RUTE, z0({ x, z }) + 3.2 * RUTE]],
        skilt: { ...verden(8.6, 12.7), r: 0 },
        murt: true,
    };
};
let alle: Nabo[] | null = null;
export const naboene = (): Nabo[] => (alle ??= [stua(), borgen()]);
