// Prøvebyen: Lyktestad i grått. Bare synlig med ?by=ny i adressen, når du spiller alene. Uten den er `NYBY.paa`
// usann, og da er landet akkurat som før, også hos tjeneren. Planen står i docs/eventyrmarka/PLAN-byen.md.
// Alt her er i meter fra midten av byen: x mot øst og z mot sør.

import { bland, jevn, klem, lagTilfeldig } from './tall';

/** `paa` legger byen i landet, for alle og på tjeneren. `prove` er `?by=ny`: alene ved østporten, uten lagring.
 * `ekte` bytter til husene fra Klokkeheim, og `natt` begynner om kvelden. */
export const NYBY = {
    paa: true,
    prove: false,
    ekte: false,
    natt: false,
};
/** Midten av byen i verden. Tomta er fredet i `LYKTESTAD` i baser.ts. */
export const BYMIDT = { x: -690, z: 330 };

export type P2 = readonly [number, number];
export type Bydel = 'torget' | 'bryggene' | 'smiene' | 'hagene' | 'hoyden' | 'krokene';
export const BYDELER: Record<Bydel, { navn: string; om: string; lys: string }> = {
    torget: { navn: 'Torget', om: 'Gult lys', lys: '#ffc94a' },
    bryggene: { navn: 'Bryggene', om: 'Blått lys', lys: '#58aefc' },
    smiene: { navn: 'Smiene', om: 'Oransje lys', lys: '#ff8436' },
    hagene: { navn: 'Hagene', om: 'Grønt lys', lys: '#69d778' },
    hoyden: { navn: 'Lyktehøyden', om: 'Hvitt lys', lys: '#f2f6ff' },
    krokene: { navn: 'Krokene', om: 'Lilla lys', lys: '#b27dff' },
};

/** Portene i øst og vest, der veien mellom Byen og Elva går gjennom. `r` er retningen ut. */
export const PORTER = [
    { x: 175, z: -43, r: 2.2 },
    { x: -178, z: 125, r: -1.5 },
] as const;
export const PORTHALV = 6;
/** Hjørnene i muren, fra kaia i øst og rundt mot nord til kaia i vest. Mot elva er det åpent. */
export const MUREN: P2[] = [
    [134, 122],
    [168, 70],
    [182, 0],
    [177, -35],
    [170, -52],
    [168, -72],
    [128, -125],
    [73, -170],
    [10, -188],
    [-50, -172],
    [-100, -125],
    [-156, -60],
    [-190, 10],
    [-188, 90],
    [-181, 118],
    [-175, 133],
    [-166, 152],
    [-110, 190],
    [-62, 206],
];
/** Dette stykket er porten. */
const erPort = (i: number) => i === 3 || i === 14;
export const MURSTYKKER = MUREN.slice(1)
    .map((b, i) => [MUREN[i], b] as const)
    .filter((_, i) => !erPort(i));

/** Torget, høyden med Storlykta, arenaen og dammen. */
export const TORG = { x: 26, z: 58, r: 39 },
    HOYDEN = { x: -4, z: -114, r: 36, topp: 11, fot: 8 },
    ARENA = { x: -110, z: -80, r: 17 },
    DAMMEN = { x: -134, z: 38, r: 20 },
    KLOKKENE = { x: 55, z: -13, r: 7 },
    FLAMMENE = { x: -17, z: 153, r: 7 };
/** Trappene opp til Storlykta: vinkelen fra midten av høyden. */
export const TRAPPER = [0, -1.62, 1.2];
export const TRAPPBREDDE = 7;

type Gate = { bred: number; p: P2[]; hus?: boolean };
export const HOVEDGATA: P2[] = [
    [222, -71],
    [175, -43],
    [141, -13],
    [103, 6],
    [83, 29],
    [63, 54],
    [31, 84],
    [4, 94],
    [-40, 99],
    [-82, 107],
    [-124, 117],
    [-178, 125],
    [-210, 127],
];
export const GATER: Gate[] = [
    { bred: 14, p: HOVEDGATA, hus: true },
    // Fra torget opp til Storlykta.
    {
        bred: 9,
        p: [
            [18, 19],
            [2, -28],
            [-1, -72],
        ],
        hus: true,
    },
    // Tvers over, fra Hagene til Krokene.
    {
        bred: 7,
        p: [
            [-99, -30],
            [-55, -12],
            [1, -30],
            [60, -40],
            [100, -80],
            [105, -115],
            [70, -140],
            [50, -115],
            [31, -101],
        ],
        hus: true,
    },
    // Vestsida, fra høyden og ned til Bryggene.
    {
        bred: 8,
        p: [
            [-41, -112],
            [-56, -95],
            [-99, -30],
            [-88, 10],
            [-95, 68],
            [-108, 114],
            [-90, 150],
            [-80, 182],
        ],
        hus: true,
    },
    // Kaia.
    {
        bred: 9,
        p: [
            [-80, 182],
            [-5, 170],
            [70, 140],
            [130, 110],
        ],
        hus: true,
    },
    // Fra torget til kaia.
    {
        bred: 9,
        p: [
            [37, 96],
            [50, 125],
            [42, 152],
        ],
        hus: true,
    },
    // Smugene i Krokene.
    {
        bred: 4,
        p: [
            [130, 110],
            [120, 55],
            [82, 29],
        ],
        hus: true,
    },
    {
        bred: 3.5,
        p: [
            [100, -80],
            [130, -80],
            [145, -45],
            [141, -13],
        ],
        hus: true,
    },
    {
        bred: 3.5,
        p: [
            [145, 10],
            [155, 50],
            [134, 68],
            [122, 66],
        ],
        hus: true,
    },
    // Nattmarkedet midt i Krokene, og smugene ut fra det.
    {
        bred: 9,
        p: [
            [88, 72],
            [104, 88],
        ],
        hus: true,
    },
    {
        bred: 3.5,
        p: [
            [63, 60],
            [88, 72],
        ],
        hus: true,
    },
    {
        bred: 3.5,
        p: [
            [104, 88],
            [126, 88],
        ],
        hus: true,
    },
    {
        bred: 3.5,
        p: [
            [88, 72],
            [80, 104],
            [70, 134],
        ],
        hus: true,
    },
    // Gårdsrommet i Smiene.
    {
        bred: 7,
        p: [
            [-108, 114],
            [-150, 85],
            [-171, 95],
        ],
        hus: true,
    },
];

/* ---------- små regnestykker ---------- */
const tilStrek = (x: number, z: number, a: P2, b: P2) => {
    const dx = b[0] - a[0],
        dz = b[1] - a[1],
        t = klem(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z);
};
/** Hvor langt det er til kanten av den nærmeste gata. Under null er du ute i den. */
export const tilGate = (x: number, z: number) => {
    let d = 1e9;
    for (const g of GATER)
        for (let i = 1; i < g.p.length; i++)
            d = Math.min(d, tilStrek(x, z, g.p[i - 1], g.p[i]) - g.bred / 2);
    return d;
};
/** Hvor langt utenfor muren et punkt er. Under null er det inne i byen. */
export const utenfor = (x: number, z: number) => {
    // De aller fleste punktene i landet er langt unna. De skal koste minst mulig.
    const grov = Math.hypot(x, z);
    if (grov > 330) return grov - 220;
    let inne = false,
        d = 1e9;
    for (let i = 0, j = MUREN.length - 1; i < MUREN.length; j = i++) {
        const a = MUREN[i],
            b = MUREN[j];
        if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0])
            inne = !inne;
        d = Math.min(d, tilStrek(x, z, a, b));
    }
    return inne ? -d : d;
};
const runde = (x: number, z: number, c: { x: number; z: number; r: number }) =>
    Math.hypot(x - c.x, z - c.z) - c.r;

/** Bydelen et punkt inne i byen hører til: den med nærmest midte. */
const MIDTER: [Bydel, number, number][] = [
    ['torget', 26, 50],
    ['torget', 50, 5],
    ['bryggene', 40, 145],
    ['bryggene', -45, 160],
    ['smiene', -135, 125],
    ['smiene', -120, 100],
    ['hagene', -130, -10],
    ['hagene', -120, -70],
    ['hagene', -110, 45],
    ['hoyden', -4, -114],
    ['hoyden', 10, -65],
    ['krokene', 130, -60],
    ['krokene', 145, 40],
    ['krokene', 100, -105],
];
export const bydelVed = (x: number, z: number): Bydel | null => {
    if (utenfor(x, z) > 0) return null;
    let best: Bydel = 'torget',
        d = 1e9;
    for (const [b, a, c] of MIDTER) {
        const q = Math.hypot(a - x, c - z);
        if (q < d) {
            d = q;
            best = b;
        }
    }
    return best;
};

/* ---------- bakken ---------- */
/** Høyden på hovedgata fra vest til øst, som i landet der veien går i dag. */
const LANGS: P2[] = [
    [-178, 12.3],
    [-82, 11.6],
    [-10, 12.1],
    [42, 13.1],
    [103, 15.5],
    [175, 18.1],
];
const grunnlinje = (x: number) => {
    if (x <= LANGS[0][0]) return LANGS[0][1];
    for (let i = 1; i < LANGS.length; i++) {
        const [a, h] = LANGS[i - 1],
            [b, k] = LANGS[i];
        if (x <= b) return bland(h, k, (x - a) / (b - a));
    }
    return LANGS.at(-1)![1];
};
/** Høyden på bakken når byen står der. `h` er høyden uten. `x` og `z` er i verden. */
export const nybyhoyde = (wx: number, wz: number, h: number) => {
    const x = wx - BYMIDT.x,
        z = wz - BYMIDT.z,
        ute = utenfor(x, z);
    if (ute > 45) return h;
    let y = grunnlinje(x);
    y = bland(13, y, jevn(runde(x, z, TORG), 0, 26));
    const opp = Math.hypot(x - HOYDEN.x, z - HOYDEN.z);
    y += HOYDEN.fot * jevn(-opp, -100, -HOYDEN.r - 3);
    y += (HOYDEN.topp - HOYDEN.fot) * jevn(-opp, -HOYDEN.r - 3, -HOYDEN.r);
    y -= 1.4 * jevn(-runde(x, z, DAMMEN), -1, 4);
    return bland(y, h, jevn(ute, 3, 45));
};
/** Steinlagte plasser foran det du bruker: markedet, banken, gryta og verkstedene. Der står det ingenting i veien. */
export const PLASSER = [
    { x: -16, z: 50, r: 12 },
    { x: 64, z: 22, r: 8 },
    { x: 24, z: 22, r: 8 },
    { x: -140, z: 72, r: 9 },
    { x: -122, z: 78, r: 9 },
    { x: -153, z: 101, r: 9 },
];
/** Hvor mye stein det er på bakken, 0-1. */
export const nybystein = (wx: number, wz: number) => {
    const x = wx - BYMIDT.x,
        z = wz - BYMIDT.z;
    if (Math.abs(x) > 240 || Math.abs(z) > 240 || utenfor(x, z) > 30) return 0;
    const d = Math.min(
        tilGate(x, z),
        runde(x, z, TORG),
        runde(x, z, HOYDEN),
        runde(x, z, ARENA),
        ...PLASSER.map((p) => runde(x, z, p))
    );
    return jevn(-d, -1.2, 0.6);
};
/** Mellom husene er bakken tråkket hard. Bare Hagene er grønne. */
export const nybytraakk = (wx: number, wz: number) => {
    const x = wx - BYMIDT.x,
        z = wz - BYMIDT.z,
        ute = utenfor(x, z);
    return ute > 0 || bydelVed(x, z) === 'hagene' ? 0 : 0.6 * jevn(-ute, 0, 4);
};

/* ---------- husene ---------- */
export type Byhus = {
    x: number;
    z: number;
    /** Retningen døra vender. */
    r: number;
    /** Bredden langs gata, dybden innover, og høyden opp til taket. */
    l: number;
    b: number;
    h: number;
    bydel: Bydel;
    /** Lyser lykta over døra, kan du gå inn. */
    aapen: boolean;
    /** Det du finner der, når det er et sted med navn. */
    navn?: string;
};
/** Steder med navn. De settes først, så resten av husene får plass rundt dem. */
const FASTE: Omit<Byhus, 'bydel'>[] = [
    { x: -21, z: 50, r: Math.PI / 2, l: 26, b: 13, h: 6, aapen: true, navn: 'Markedshallen' },
    { x: 24, z: 4, r: 0, l: 15, b: 12, h: 9.5, aapen: true, navn: 'Vertshuset' },
    { x: 70, z: 27, r: -2.2, l: 13, b: 11, h: 6, aapen: true, navn: 'Banken' },
    { x: -4, z: -140, r: 0, l: 30, b: 12, h: 7, aapen: true, navn: 'Biblioteket' },
    { x: -145, z: 105, r: 2.55, l: 14, b: 11, h: 5, aapen: true, navn: 'Smia' },
    { x: 10, z: 152, r: 0.38, l: 20, b: 12, h: 6.5, aapen: true, navn: 'Lagerhuset' },
    { x: -128, z: -38, r: 0.95, l: 18, b: 10, h: 4.5, aapen: true, navn: 'Stallen' },
];
/** Hjørnene og midten på hver side av et hus, med litt luft rundt. */
const kantene = (q: { x: number; z: number; r: number; l: number; b: number }, luft: number) => {
    const c = Math.cos(q.r),
        s = Math.sin(q.r),
        ut: P2[] = [];
    for (const i of [-1, 0, 1])
        for (const j of [-1, 0, 1]) {
            const a = i * (q.l / 2 + luft),
                b = j * (q.b / 2 + luft);
            ut.push([q.x + a * c + b * s, q.z - a * s + b * c]);
        }
    return ut;
};
/** Står to hus oppi hverandre? Vi ser etter en retning der det er luft mellom dem. */
const oppiHverandre = (a: Omit<Byhus, 'bydel'>, b: Omit<Byhus, 'bydel'>, luft: number) => {
    const A = kantene(a, luft / 2),
        B = kantene(b, luft / 2);
    for (const r of [a.r, a.r + Math.PI / 2, b.r, b.r + Math.PI / 2]) {
        const nx = Math.sin(r),
            nz = Math.cos(r),
            paa = (l: P2[]) => l.map(([x, z]) => x * nx + z * nz),
            p = paa(A),
            q = paa(B);
        if (Math.max(...p) < Math.min(...q) || Math.max(...q) < Math.min(...p)) return false;
    }
    return true;
};
let husene: Byhus[] | null = null;
/**
 * Alle husene, likt hver gang. De står langs gatene med døra ut, og aldri oppå noe annet.
 * `elv` svarer med hvor langt det er til vannet, så kaia blir fri.
 */
export const byhusene = (elv: (x: number, z: number) => number): Byhus[] => {
    if (husene) return husene;
    const r = lagTilfeldig(1207),
        ut: Byhus[] = FASTE.map((f) => ({ ...f, bydel: bydelVed(f.x, f.z)! })),
        fritt = (q: Omit<Byhus, 'bydel'>, luft: number) =>
            kantene(q, 0.4).every(
                ([x, z]) =>
                    utenfor(x, z) < -5 &&
                    tilGate(x, z) > 0.5 &&
                    [TORG, ARENA, DAMMEN, KLOKKENE, FLAMMENE].every((c) => runde(x, z, c) > 1.5) &&
                    runde(x, z, HOYDEN) > 7 &&
                    elv(x, z) > 9
            ) &&
            !ut.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 32 && oppiHverandre(o, q, luft));
    for (const g of GATER) {
        if (!g.hus) continue;
        for (let i = 1; i < g.p.length; i++) {
            const [a, b] = [g.p[i - 1], g.p[i]],
                lang = Math.hypot(b[0] - a[0], b[1] - a[1]),
                dx = (b[0] - a[0]) / lang,
                dz = (b[1] - a[1]) / lang;
            for (const side of [1, -1])
                for (let s = 1; s < lang;) {
                    const trangt = g.bred < 5,
                        l = trangt ? 7 + r() * 2.5 : 9 + r() * 4,
                        dyp = trangt ? 7 + r() * 1.5 : 8 + r() * 2.5,
                        ute = g.bred / 2 + dyp / 2 + (trangt ? 1.25 : 1.4),
                        // Døra vender mot gata.
                        nx = -dz * side,
                        nz = dx * side,
                        q = {
                            x: a[0] + dx * (s + l / 2) + nx * ute,
                            z: a[1] + dz * (s + l / 2) + nz * ute,
                            r: Math.atan2(-nx, -nz) + (trangt ? (r() - 0.5) * 0.12 : 0),
                            l,
                            b: dyp,
                            h: r() < (trangt ? 0.6 : 0.35) ? 6.6 : 4.1,
                            aapen: false,
                        };
                    if (fritt(q, trangt ? 0.4 : 1.2)) {
                        ut.push({ ...q, bydel: bydelVed(q.x, q.z)! });
                        s += l + (trangt ? 0.6 : 1.5 + r() * 2);
                    } else s += 1.5;
                }
        }
    }
    // Rundt hvert fjerde er åpent, spredt jevnt.
    let n = 0;
    for (const h of ut) if (!h.navn) h.aapen = n++ % 4 === 0;
    return (husene = ut);
};

/** Er punktet i verden opptatt av byen, så ingen trær eller steiner kan stå der? I Hagene er det plass til noen. */
export const nybyOpptatt = (
    wx: number,
    wz: number,
    kant: number,
    elv: (x: number, z: number) => number
) => {
    const x = wx - BYMIDT.x,
        z = wz - BYMIDT.z,
        ute = utenfor(x, z);
    if (ute > 6 + kant) return false;
    if (ute > -7 || bydelVed(x, z) !== 'hagene') return true;
    return (
        tilGate(x, z) < 1.5 + kant ||
        runde(x, z, ARENA) < 3 + kant ||
        runde(x, z, TORG) < 9 + kant ||
        PLASSER.some((p) => runde(x, z, p) < 2 + kant) ||
        runde(x, z, DAMMEN) < 1.5 + kant ||
        iHus(x, z, 1.5 + kant, elv)
    );
};
const iHus = (x: number, z: number, luft: number, elv: (x: number, z: number) => number) =>
    byhusene(elv).some((q) => {
        const dx = x - q.x,
            dz = z - q.z,
            c = Math.cos(q.r),
            s = Math.sin(q.r);
        return (
            Math.abs(dx * c - dz * s) < q.l / 2 + luft && Math.abs(dx * s + dz * c) < q.b / 2 + luft
        );
    });
/** Her vokser det ikke gress: på steinen og inne i husene. */
export const nybyUtenGress = (wx: number, wz: number, elv: (x: number, z: number) => number) => {
    const x = wx - BYMIDT.x,
        z = wz - BYMIDT.z;
    if (utenfor(x, z) > 3) return false;
    return nybystein(wx, wz) > 0.25 || nybytraakk(wx, wz) > 0.2 || iHus(x, z, 0.4, elv);
};
/** Ingen monstre bor her eller ligger på lur her. */
export const vedNyby = (wx: number, wz: number, kant: number) =>
    NYBY.paa && utenfor(wx - BYMIDT.x, wz - BYMIDT.z) < kant;

/** Står noen inne i et hus, i muren eller i tårnet, etter en lagring fra før byen kom? Da svarer denne med nærmeste
 * sted midt i en gate. Ellers null. */
export const utAvByen = (wx: number, wz: number, elv: (x: number, z: number) => number) => {
    const x = wx - BYMIDT.x,
        z = wz - BYMIDT.z,
        ute = utenfor(x, z);
    if (!NYBY.paa || ute > 6) return null;
    const vedMur = MURSTYKKER.some(([a, b]) => tilStrek(x, z, a, b) < 4),
        iTaarn = Math.abs(x - HOYDEN.x) < 7 && Math.abs(z - HOYDEN.z) < 7;
    if (!vedMur && !iTaarn && !iHus(x, z, 1.5, elv)) return null;
    let best: P2 = [0, 0],
        d = 1e9;
    for (const g of GATER)
        for (let i = 1; i < g.p.length; i++) {
            const [a, b] = [g.p[i - 1], g.p[i]],
                dx = b[0] - a[0],
                dz = b[1] - a[1],
                t = klem(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1),
                p: P2 = [a[0] + dx * t, a[1] + dz * t],
                q = Math.hypot(p[0] - x, p[1] - z);
            if (q < d && utenfor(p[0], p[1]) < -4) {
                best = p;
                d = q;
            }
        }
    return { x: best[0] + BYMIDT.x, z: best[1] + BYMIDT.z };
};
