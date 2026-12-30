// Byggeklossene på teigen: gulv, vegger, trapper og tak i et rutenett på tre meter.
// Eleven peker, og reglene her finner ut hvor klossen passer. Taket former seg selv etter rutene.

import type { Flate, Former, Vegg } from './flater';
import { bakke } from './kart';
import type { Tingen } from './ting';

/** Siden på en rute, og høyden på en vegg, i meter. */
export const RUTE = 3;
/** Så mange ruter det er på hver side av teigen. */
export const RUTER = 12;
/** Høyden måles i halve meter. En vegg er seks slike steg. */
export const STEG = 0.5;
export const ETASJE = 6;
/** Så mye taket stiger på en halv rute. */
export const STIGNING = 1.12;
export const MAKS_KLOSSER = 700;

export type Klosslag =
    | 'gulv'
    | 'vegg'
    | 'dor'
    | 'vindu'
    | 'tak'
    | 'trapp'
    | 'rekkverk'
    | 'steingulv'
    | 'steinvegg'
    | 'steindor'
    | 'steinvindu'
    | 'steintrapp'
    | 'murkrone'
    | 'spir';
/** Rekkefølgen er lagret hos alle. Nye klosser legges alltid sist. */
export const KLOSSER: Klosslag[] = [
    'gulv',
    'vegg',
    'dor',
    'vindu',
    'tak',
    'trapp',
    'rekkverk',
    'steingulv',
    'steinvegg',
    'steindor',
    'steinvindu',
    'steintrapp',
    'murkrone',
    'spir',
];
export type Klossvare = {
    navn: string;
    /** Fyller den en hel rute, eller står den på en kant? */
    sort: 'rute' | 'kant';
    koster: [Tingen, number][];
    niva: number;
    xp: number;
    stein?: boolean;
    /** Høyden i steg. */
    hoy: number;
};
// prettier-ignore
export const KLOSS: Record<Klosslag, Klossvare> = {
    gulv:       { navn: 'Gulv', sort: 'rute', koster: [['tre', 1]], niva: 1, xp: 5, hoy: 0 },
    vegg:       { navn: 'Vegg', sort: 'kant', koster: [['tre', 1]], niva: 1, xp: 5, hoy: 6 },
    dor:        { navn: 'Dør', sort: 'kant', koster: [['tre', 1]], niva: 1, xp: 6, hoy: 6 },
    tak:        { navn: 'Tak', sort: 'rute', koster: [['tre', 1]], niva: 1, xp: 5, hoy: 0 },
    vindu:      { navn: 'Vindu', sort: 'kant', koster: [['tre', 1]], niva: 2, xp: 6, hoy: 6 },
    trapp:      { navn: 'Trapp', sort: 'rute', koster: [['tre', 2]], niva: 3, xp: 8, hoy: 6 },
    rekkverk:   { navn: 'Rekkverk', sort: 'kant', koster: [['tre', 1]], niva: 4, xp: 5, hoy: 2 },
    steingulv:  { navn: 'Steingulv', sort: 'rute', koster: [['stein', 1]], niva: 6, xp: 9, stein: true, hoy: 0 },
    steinvegg:  { navn: 'Steinvegg', sort: 'kant', koster: [['stein', 2]], niva: 6, xp: 10, stein: true, hoy: 6 },
    steindor:   { navn: 'Portbue', sort: 'kant', koster: [['stein', 2]], niva: 7, xp: 11, stein: true, hoy: 6 },
    steinvindu: { navn: 'Skyteskår', sort: 'kant', koster: [['stein', 2]], niva: 8, xp: 11, stein: true, hoy: 6 },
    steintrapp: { navn: 'Steintrapp', sort: 'rute', koster: [['stein', 3]], niva: 9, xp: 13, stein: true, hoy: 6 },
    murkrone:   { navn: 'Murkrone', sort: 'kant', koster: [['stein', 1]], niva: 10, xp: 10, stein: true, hoy: 2 },
    spir:       { navn: 'Tårnspir', sort: 'rute', koster: [['tre', 3]], niva: 12, xp: 18, hoy: 0 },
};
export const erGulv = (t: Klosslag) => t === 'gulv' || t === 'steingulv';
export const erTrapp = (t: Klosslag) => t === 'trapp' || t === 'steintrapp';
/** Når flere slag deler plass i samme rute, må de være av samme sort for å stå i veien for hverandre. */
const hylle = (t: Klosslag) => (erGulv(t) ? 'g' : erTrapp(t) ? 's' : 't');

/**
 * Én kloss. `i` og `j` er ruta, `h` er høyden i steg over bunnen av teigen.
 * Kanter: `r` 0 er kanten mot -z, 1 er kanten mot -x. 2 og 3 er de samme, vendt andre veien.
 * Trapper: `r` er retningen opp, i kvarte omdreininger. Tak: `r` er formen på taket.
 */
export type Kloss = { t: Klosslag; i: number; j: number; h: number; r: number };

const B = 13,
    H = 128;
export const pakk = (l: Kloss[]) =>
    l
        .map((k) =>
            (KLOSSER.indexOf(k.t) + 32 * (k.i + B * (k.j + B * (k.h + H * k.r)))).toString(36)
        )
        .join('.');
export const pakkOpp = (s: string | undefined): Kloss[] => {
    if (!s) return [];
    const l: Kloss[] = [];
    for (const q of s.split('.')) {
        let n = parseInt(q, 36);
        const t = KLOSSER[n % 32];
        n = Math.floor(n / 32);
        const i = n % B;
        n = Math.floor(n / B);
        const j = n % B;
        n = Math.floor(n / B);
        const h = n % H,
            r = Math.floor(n / H);
        if (t && r < 4) l.push({ t, i, j, h, r });
    }
    return l;
};
/** Er dette en teig tjeneren kan ta imot? */
export const gyldig = (s: unknown): s is string =>
    typeof s === 'string' &&
    s.length <= MAKS_KLOSSER * 7 &&
    /^[0-9a-z.]*$/.test(s) &&
    s.split('.').length <= MAKS_KLOSSER;

export type Tomt = { x: number; z: number };
/** Bunnen av høydeskalaen på en teig. Lik på alle maskiner. */
const bunner = new Map<string, number>();
export const bunn = (t: Tomt) => {
    const k = `${t.x},${t.z}`;
    let b = bunner.get(k);
    if (b === undefined) bunner.set(k, (b = Math.floor(bakke(t.x, t.z)) - 14));
    return b;
};
export const yFor = (t: Tomt, h: number) => bunn(t) + h * STEG;
export const x0 = (t: Tomt) => t.x - (RUTE * RUTER) / 2;
export const z0 = (t: Tomt) => t.z - (RUTE * RUTER) / 2;
/** Midten av klossen på kartet, og hvor den vender. */
export const plass = (t: Tomt, k: Kloss) => {
    const x = x0(t) + k.i * RUTE,
        z = z0(t) + k.j * RUTE,
        y = yFor(t, k.h);
    if (KLOSS[k.t].sort === 'rute')
        return { x: x + RUTE / 2, y, z: z + RUTE / 2, r: erTrapp(k.t) ? (k.r * Math.PI) / 2 : 0 };
    return k.r % 2
        ? { x, y, z: z + RUTE / 2, r: k.r === 1 ? -Math.PI / 2 : Math.PI / 2 }
        : { x: x + RUTE / 2, y, z, r: k.r === 0 ? Math.PI : 0 };
};
/** Står det alt noe der? */
export const opptatt = (l: Kloss[], k: Kloss) => {
    const v = KLOSS[k.t];
    return l.some((q) => {
        if (q.i !== k.i || q.j !== k.j) return false;
        const w = KLOSS[q.t];
        if (w.sort !== v.sort) return false;
        if (v.sort === 'rute') {
            if (hylle(q.t) !== hylle(k.t)) return false;
            return Math.abs(q.h - k.h) < (hylle(k.t) === 't' ? 3 : 4);
        }
        return q.r % 2 === k.r % 2 && q.h < k.h + v.hoy && k.h < q.h + w.hoy;
    });
};
const jordHer = (t: Tomt, xs: [number, number][]) => {
    let m = -1e9;
    for (const [x, z] of xs) m = Math.max(m, bakke(x, z));
    return Math.ceil((m - bunn(t)) / STEG - 0.15);
};
/** Kantene rundt en rute: [i, j, r % 2]. */
export const kantene = (i: number, j: number): [number, number, number][] => [
    [i, j, 0],
    [i, j + 1, 0],
    [i, j, 1],
    [i + 1, j, 1],
];
/** De to rutene på hver side av en kant. */
export const rutene = (i: number, j: number, r: number): [number, number][] =>
    r % 2
        ? [
              [i - 1, j],
              [i, j],
          ]
        : [
              [i, j - 1],
              [i, j],
          ];
const naermest = (l: Iterable<number>, y: number) => {
    let best = -1,
        d = 1e9;
    for (const h of l) {
        const a = Math.abs(h - y);
        if (a < d) {
            d = a;
            best = h;
        }
    }
    return { h: best, d };
};

export type Pek = {
    /** Punktet du peker på, og punktet rett før, på din side. */
    x: number;
    y: number;
    z: number;
    fx: number;
    fz: number;
    /** Hva du peker på. */
    paa: 'bakke' | 'gulv' | 'vegg';
    /** Retningen du ser. */
    dx: number;
    dz: number;
};
/** Hvor klossen havner når du peker her. Svarer null når den ikke passer noe sted. */
export const finnPlass = (t: Tomt, l: Kloss[], slag: Klosslag, p: Pek, r: number): Kloss | null => {
    const v = KLOSS[slag],
        X = x0(t),
        Z = z0(t),
        ute = (i: number, j: number, m = RUTER) => i < 0 || j < 0 || i >= m || j >= m,
        py = (p.y - bunn(t)) / STEG;
    if (v.sort === 'rute') {
        const [ax, az] = p.paa === 'vegg' ? [p.fx, p.fz] : [p.x, p.z];
        let i = Math.floor((ax - X) / RUTE),
            j = Math.floor((az - Z) / RUTE);
        // Står du ute og peker på huset med et tak, er det rommet bak veggen du vil dekke, ikke gresset foran.
        const gulvI = (a: number, b: number) =>
            l.some((q) => erGulv(q.t) && q.i === a && q.j === b);
        if (slag === 'tak' && !gulvI(i, j)) {
            const [u, w] =
                Math.abs(p.dx) > Math.abs(p.dz) ? [Math.sign(p.dx), 0] : [0, Math.sign(p.dz)];
            for (let n = 1; n < 5 && (n < 2 || gulvI(i + u * n, j + w * n)); n++) {
                const a = i + u * n,
                    b = j + w * n;
                if (!gulvI(a, b) || l.some((q) => q.t === 'tak' && q.i === a && q.j === b))
                    continue;
                [i, j] = [a, b];
                break;
            }
        }
        const prov = (i: number, j: number): Kloss | null => {
            if (ute(i, j)) return null;
            const hs = new Set<number>(),
                kanter = kantene(i, j);
            for (const q of l) {
                const w = KLOSS[q.t];
                if (w.sort === 'kant') {
                    if (!kanter.some(([a, b, c]) => a === q.i && b === q.j && c === q.r % 2))
                        continue;
                    if (w.hoy >= ETASJE) hs.add(q.h + ETASJE);
                    if (slag !== 'tak' && slag !== 'spir') hs.add(q.h);
                    continue;
                }
                const d = Math.abs(q.i - i) + Math.abs(q.j - j);
                if (d > 1) continue;
                if (erGulv(q.t)) {
                    if (slag === 'tak' || slag === 'spir') {
                        if (!d) hs.add(q.h + ETASJE);
                    } else if (d || erTrapp(slag)) hs.add(q.h);
                    else hs.add(q.h + ETASJE);
                } else if (erTrapp(q.t)) {
                    hs.add(q.h + (d ? 0 : ETASJE));
                    if (d && !erTrapp(slag)) hs.add(q.h + ETASJE);
                } else if (d && (slag === 'tak' || erGulv(slag))) hs.add(q.h);
            }
            // Der det går oppover, kan gulvet ved siden av ligge lavere enn bakken her. Da ville det nye blitt borte.
            const jorda = erGulv(slag)
                    ? jordHer(t, [[X + (i + 0.5) * RUTE, Z + (j + 0.5) * RUTE]])
                    : -1e9,
                ledig = [...hs].filter(
                    (h) => h < H && h >= jorda && !opptatt(l, { t: slag, i, j, h, r })
                ),
                // Peker du høyt på en vegg, mener du toppen av den.
                { h, d } = naermest(ledig, p.paa === 'vegg' ? py + 2.5 : py + 0.3);
            const x = X + i * RUTE,
                z = Z + j * RUTE,
                jord = jordHer(t, [
                    [x, z],
                    [x + RUTE, z],
                    [x, z + RUTE],
                    [x + RUTE, z + RUTE],
                    [x + RUTE / 2, z + RUTE / 2],
                ]);
            if (h >= 0 && d < 7) return { t: slag, i, j, h, r };
            if (slag === 'tak' || slag === 'spir' || p.paa !== 'bakke') return null;
            const k = { t: slag, i, j, h: jord, r };
            return opptatt(l, k) ? null : k;
        };
        const her = prov(i, j),
            // Er ruta full, går vi videre dit du ser.
            fullt = l.some(
                (q) =>
                    q.i === i &&
                    q.j === j &&
                    KLOSS[q.t].sort === 'rute' &&
                    hylle(q.t) === hylle(slag) &&
                    Math.abs(q.h - py) < 2.5
            );
        if (her && !(fullt && erGulv(slag) && Math.abs(her.h - py) > 3)) return her;
        if (!erGulv(slag) && slag !== 'tak') return her;
        for (let n = 0; n < 4; n++) {
            if (Math.abs(p.dx) > Math.abs(p.dz)) i += Math.sign(p.dx);
            else j += Math.sign(p.dz);
            const k = prov(i, j);
            if (k && Math.abs(k.h - py) < 4) return k;
        }
        return her;
    }
    /* noe som står på en kant */
    const gx = (p.x - X) / RUTE,
        gz = (p.z - Z) / RUTE;
    let i: number, j: number, k: number;
    if (p.paa === 'vegg') {
        // Den kanten punktet ligger nærmest.
        const a = Math.abs(gx - Math.round(gx)),
            b = Math.abs(gz - Math.round(gz));
        k = a < b ? 1 : 0;
        i = k ? Math.round(gx) : Math.floor(gx);
        j = k ? Math.floor(gz) : Math.round(gz);
    } else {
        i = Math.floor(gx);
        j = Math.floor(gz);
        const a = gx - i - 0.5,
            b = gz - j - 0.5,
            paaGulv = l.some(
                (q) => q.i === i && q.j === j && erGulv(q.t) && Math.abs(q.h - py) < 5
            ),
            // Rett på bakken vender veggen mot deg, om du ikke har vridd den.
            mot = paaGulv ? 0 : r & 2 ? -0.5 : 0.5;
        if (Math.abs(a) + mot * Math.abs(p.dx) > Math.abs(b) + mot * Math.abs(p.dz)) {
            k = 1;
            if (a > 0) i++;
        } else {
            k = 0;
            if (b > 0) j++;
        }
    }
    if (i < 0 || j < 0 || (k ? i > RUTER || j >= RUTER : i >= RUTER || j > RUTER)) return null;
    const sider = rutene(i, j, k),
        hs = new Set<number>(),
        gulvSide = [0, 0];
    for (const q of l) {
        const w = KLOSS[q.t];
        if (w.sort === 'kant') {
            if (q.i === i && q.j === j && q.r % 2 === k) hs.add(q.h + w.hoy);
            else if (Math.abs(q.i - i) + Math.abs(q.j - j) < 2 && w.hoy >= ETASJE) hs.add(q.h);
            continue;
        }
        const n = sider.findIndex(([a, b]) => a === q.i && b === q.j);
        if (n < 0) continue;
        if (erGulv(q.t)) {
            hs.add(q.h);
            if (Math.abs(q.h - py) < 5) gulvSide[n]++;
        }
        if (erTrapp(q.t)) hs.add(q.h + ETASJE);
    }
    const ledig = [...hs].filter((h) => h < H && !opptatt(l, { t: slag, i, j, h, r: k })),
        { h, d } = naermest(ledig, p.paa === 'vegg' ? py + 2 : py + 0.3),
        x = X + i * RUTE,
        z = Z + j * RUTE,
        ender: [number, number][] = k
            ? [
                  [x, z],
                  [x, z + RUTE],
              ]
            : [
                  [x, z],
                  [x + RUTE, z],
              ];
    let hh = h;
    if (h < 0 || d > 6) {
        // Peker du ved foten av en vegg som står, svarer vi med plassen oppå den. `vedSiden` tar det derfra.
        const oppaa = () => {
            const o = Math.min(...ledig.filter((q) => q > py));
            return v.hoy >= ETASJE && o < H ? { t: slag, i, j, h: o, r: k } : null;
        };
        if (p.paa === 'vegg') return oppaa();
        if (p.paa !== 'bakke') return null;
        hh = jordHer(t, ender) - 1;
        if (opptatt(l, { t: slag, i, j, h: hh, r: k })) return oppaa();
    }
    // Utsiden vender bort fra gulvet, ellers bort fra deg.
    let ut: number;
    if (gulvSide[0] !== gulvSide[1]) ut = gulvSide[0] ? 1 : 0;
    else ut = (k ? p.dx : p.dz) > 0 ? 1 : 0;
    if (r % 2) ut = 1 - ut;
    // r = k vender mot minus-siden, k + 2 mot pluss-siden.
    return { t: slag, i, j, h: hh, r: k + (ut ? 2 : 0) };
};

/* ---------- neste vegg ved siden av ---------- */
/** Havner denne veggen rett oppå en annen? */
export const oppaaVegg = (l: Kloss[], k: Kloss) =>
    KLOSS[k.t].sort === 'kant' &&
    KLOSS[k.t].hoy >= ETASJE &&
    l.some(
        (q) =>
            KLOSS[q.t].sort === 'kant' &&
            KLOSS[q.t].hoy >= ETASJE &&
            q.i === k.i &&
            q.j === k.j &&
            q.r % 2 === k.r % 2 &&
            q.h + ETASJE === k.h
    );
const hjorner = (i: number, j: number, r: number): [number, number][] => [
    [i, j],
    r % 2 ? [i, j + 1] : [i + 1, j],
];
/**
 * Veggen ville havnet oppå en annen. Peker du ikke på toppen av den, er det plassen ved siden av du vil ha.
 * Står veggen på et gulv, går det rundt gulvet, så rommet blir helt. Ellers fortsetter den rett fram.
 */
export const vedSiden = (l: Kloss[], k: Kloss): Kloss | null => {
    const vegg = (i: number, j: number, r: number, h: number) =>
            l.find(
                (q) =>
                    KLOSS[q.t].sort === 'kant' &&
                    KLOSS[q.t].hoy >= ETASJE &&
                    q.i === i &&
                    q.j === j &&
                    q.r % 2 === r % 2 &&
                    Math.abs(q.h - h) <= 2
            ),
        start = vegg(k.i, k.j, k.r, k.h - ETASJE);
    if (!start) return null;
    const gulvet = (i: number, j: number, r: number) =>
            rutene(i, j, r).map(([a, b]) =>
                l.some((q) => erGulv(q.t) && q.i === a && q.j === b && Math.abs(q.h - start.h) <= 2)
            ),
        paaGulv = gulvet(start.i, start.j, start.r).some(Boolean),
        iLufta = !!vegg(start.i, start.j, start.r, start.h - ETASJE),
        sett = new Set([`${start.i},${start.j},${start.r % 2}`]),
        rekke = [start];
    for (const v of rekke) {
        const r = v.r % 2;
        for (const [a, b] of hjorner(v.i, v.j, r))
            for (const [i, j, q] of [
                // Rett fram først, så rundt hjørnet.
                ...(r
                    ? [
                          [a, b, 1],
                          [a, b - 1, 1],
                          [a, b, 0],
                          [a - 1, b, 0],
                      ]
                    : [
                          [a, b, 0],
                          [a - 1, b, 0],
                          [a, b, 1],
                          [a, b - 1, 1],
                      ]),
            ]) {
                const nr = `${i},${j},${q}`;
                if (sett.has(nr)) continue;
                sett.add(nr);
                if (i < 0 || j < 0 || (q ? i > RUTER || j >= RUTER : i >= RUTER || j > RUTER))
                    continue;
                const alt = vegg(i, j, q, start.h);
                if (alt) {
                    if (paaGulv || q === start.r % 2) rekke.push(alt);
                    continue;
                }
                const g = gulvet(i, j, q);
                if (paaGulv ? g[0] === g[1] : q !== start.r % 2) continue;
                if (iLufta && !paaGulv && !vegg(i, j, q, start.h - ETASJE)) continue;
                // Utsiden vender bort fra gulvet, eller samme vei som veggen ved siden av.
                const ny = {
                    ...k,
                    i,
                    j,
                    h: start.h,
                    r: paaGulv ? q + (g[0] ? 2 : 0) : start.r,
                };
                if (!opptatt(l, ny)) return ny;
            }
    }
    return null;
};

/* ---------- taket former seg selv ---------- */
/** Et tak: rutene som henger sammen, og høyden i hvert hjørne av halvrutene. */
export type Takflate = {
    h: number;
    form: number;
    /** Halvruter: [a, b] med a = 2i eller 2i + 1. */
    halve: Set<number>;
    /** Høyden i de fire hjørnene av hver halvrute, i meter over `h`: (-,-), (+,-), (-,+), (+,+). */
    hoyder: Map<number, [number, number, number, number]>;
};
const nr = (a: number, b: number) => a * 64 + b;
export const takene = (l: Kloss[]): Takflate[] => {
    const igjen = l.filter((k) => k.t === 'tak'),
        ut: Takflate[] = [];
    while (igjen.length) {
        const flokk = [igjen.pop()!];
        for (let n = 0; n < flokk.length; n++)
            for (let q = igjen.length - 1; q >= 0; q--)
                if (
                    igjen[q].h === flokk[n].h &&
                    Math.abs(igjen[q].i - flokk[n].i) + Math.abs(igjen[q].j - flokk[n].j) === 1
                )
                    flokk.push(...igjen.splice(q, 1));
        const halve = new Set<number>();
        let a0 = 99,
            a1 = 0,
            b0 = 99,
            b1 = 0;
        for (const k of flokk) {
            for (const [a, b] of [
                [0, 0],
                [1, 0],
                [0, 1],
                [1, 1],
            ])
                halve.add(nr(k.i * 2 + a, k.j * 2 + b));
            a0 = Math.min(a0, k.i);
            a1 = Math.max(a1, k.i + 1);
            b0 = Math.min(b0, k.j);
            b1 = Math.max(b1, k.j + 1);
        }
        const har = (a: number, b: number) => a >= 0 && b >= 0 && halve.has(nr(a, b)),
            hoyder: Takflate['hoyder'] = new Map(),
            valgt = flokk[0].r,
            // Form 0 er saltak langs den lengste siden. 1 er valmtak, 2 er saltak på tvers.
            langsX = a1 - a0 >= b1 - b0 !== (valgt === 2);
        if (valgt === 1) {
            const minne = new Map<number, number>(),
                node = (a: number, b: number): number => {
                    const k = nr(a, b);
                    let d = minne.get(k);
                    if (d !== undefined) return d;
                    for (d = 0; d < 24; d++) {
                        let inne = true;
                        for (let u = -d - 1; u <= d && inne; u++)
                            for (let v = -d - 1; v <= d && inne; v++)
                                if (!har(a + u, b + v)) inne = false;
                        if (!inne) break;
                    }
                    minne.set(k, d);
                    return d;
                };
            for (const k of halve) {
                const a = Math.floor(k / 64),
                    b = k % 64;
                hoyder.set(k, [node(a, b), node(a + 1, b), node(a, b + 1), node(a + 1, b + 1)]);
            }
        } else
            for (const k of halve) {
                const a = Math.floor(k / 64),
                    b = k % 64;
                let for_ = 0,
                    etter = 1;
                if (langsX) {
                    while (har(a, b - for_ - 1)) for_++;
                    while (har(a, b + etter)) etter++;
                    const n = Math.min(for_, etter),
                        m = Math.min(for_ + 1, etter - 1);
                    hoyder.set(k, [n, n, m, m]);
                } else {
                    while (har(a - for_ - 1, b)) for_++;
                    while (har(a + etter, b)) etter++;
                    const n = Math.min(for_, etter),
                        m = Math.min(for_ + 1, etter - 1);
                    hoyder.set(k, [n, m, n, m]);
                }
            }
        for (const v of hoyder.values()) for (let q = 0; q < 4; q++) v[q] *= STIGNING;
        ut.push({ h: flokk[0].h, form: valgt, halve, hoyder });
    }
    return ut;
};

/* ---------- grunnmuren ---------- */
/** Så høyt over bakken kan noe stå og likevel få grunnmur helt ned. Over dette er det luft under. */
const GRUNN = 2.6;
/** Et stykke mur fra `y` og `ned` meter nedover. `kant` er den under en vegg, uten et gulv på noen side. */
export type Grunnmur = { x: number; y: number; z: number; r: number; ned: number; kant: boolean };
/**
 * Muren som fyller lufta mellom huset og bakken. Både tegningen og det du støter borti, kommer herfra,
 * så du aldri kan gå gjennom en mur du ser.
 */
export const grunnmurer = (t: Tomt, l: Kloss[]): Grunnmur[] => {
    const ut: Grunnmur[] = [],
        gulv = new Set<string>(),
        lavest = new Map<string, number>(),
        /** Den nederste veggen på hver kant. */
        nederst = new Map<string, number>(),
        kant = (k: Kloss) => `${k.i},${k.j},${k.r % 2}`;
    for (const k of l) {
        const n = `${k.i},${k.j}`;
        if (erGulv(k.t)) {
            gulv.add(`${n},${k.h}`);
            lavest.set(n, Math.min(lavest.get(n) ?? 999, k.h));
        } else if (KLOSS[k.t].sort === 'kant')
            nederst.set(kant(k), Math.min(nederst.get(kant(k)) ?? 999, k.h));
    }
    for (const k of l) {
        const p = plass(t, k);
        // En vegg rett på bakken får grunnmur, så den ikke svever i en bakke.
        if (KLOSS[k.t].sort === 'kant') {
            const langs = k.r % 2 ? [0, RUTE / 2] : [RUTE / 2, 0],
                lav = Math.min(
                    bakke(p.x + langs[0], p.z + langs[1]),
                    bakke(p.x - langs[0], p.z - langs[1])
                );
            if (
                p.y - lav > 0.04 &&
                p.y - lav < GRUNN &&
                nederst.get(kant(k)) === k.h &&
                !rutene(k.i, k.j, k.r).some(([a, b]) => gulv.has(`${a},${b},${k.h}`))
            )
                ut.push({ x: p.x, y: p.y, z: p.z, r: p.r, ned: p.y - lav + 0.4, kant: true });
        }
        if (!erGulv(k.t) || lavest.get(`${k.i},${k.j}`) !== k.h) continue;
        if (p.y - bakke(p.x, p.z) >= GRUNN) continue;
        for (const [di, dj, r] of [
            [0, -1, Math.PI],
            [0, 1, 0],
            [-1, 0, -Math.PI / 2],
            [1, 0, Math.PI / 2],
        ]) {
            if (gulv.has(`${k.i + di},${k.j + dj},${k.h}`)) continue;
            const x = p.x + di * 1.5,
                z = p.z + dj * 1.5,
                ned =
                    p.y -
                    Math.min(
                        bakke(x + dj * 1.5, z + di * 1.5),
                        bakke(x - dj * 1.5, z - di * 1.5),
                        bakke(x, z)
                    ) +
                    0.5;
            ut.push({ x, y: p.y - 0.02, z, r, ned: Math.max(0.6, ned), kant: false });
        }
    }
    return ut;
};
/** Står gulvet så høyt at det trenger stolper og ikke mur? */
export const paaStolper = (t: Tomt, k: Kloss) => {
    const p = plass(t, k);
    return p.y - bakke(p.x, p.z) >= GRUNN;
};
/** Steintrappene til dem som bor fast, er murt helt ned. Elevene kan ha noe stående under sine. */
export const murtTrapp = (t: Tomt, k: Kloss) => 'fast' in t && k.t === 'steintrapp';

/* ---------- det du kan stå på og støte borti ---------- */
const TYKK = 0.14;
export const formene = (t: Tomt, l: Kloss[]): Former => {
    const flater: Flate[] = [],
        vegger: Vegg[] = [],
        gulv = new Set(l.filter((k) => erGulv(k.t)).map((k) => `${k.i},${k.j},${k.h}`));
    // Under gulvene er hele ruta tett. Under en vegg er det bare muren selv.
    for (const g of grunnmurer(t, l))
        if (g.kant)
            vegger.push({
                x: g.x,
                z: g.z,
                r: g.r,
                hl: RUTE / 2,
                hb: 0.24,
                y0: g.y - g.ned - 1,
                y1: g.y,
            });
    for (const k of l) {
        const v = KLOSS[k.t],
            p = plass(t, k);
        if (v.sort === 'rute') {
            if (erGulv(k.t)) {
                flater.push({ x: p.x, z: p.z, r: 0, hl: RUTE / 2, hb: RUTE / 2, y: p.y });
                // Grunnmuren går ned i bakken, så ingen kryper inn under.
                const b = bakke(p.x, p.z);
                if (
                    p.y - b < GRUNN &&
                    !l.some((q) => q.i === k.i && q.j === k.j && erGulv(q.t) && q.h < k.h)
                )
                    vegger.push({
                        x: p.x,
                        z: p.z,
                        r: 0,
                        hl: RUTE / 2 - 0.05,
                        hb: RUTE / 2 - 0.05,
                        y0: b - 3,
                        y1: p.y,
                        over: true,
                    });
            } else if (erTrapp(k.t)) {
                flater.push({
                    x: p.x,
                    z: p.z,
                    r: p.r,
                    hl: RUTE / 2,
                    hb: RUTE / 2,
                    y: p.y,
                    stig: RUTE,
                });
                // Fra siden er trappa i veien. Nederst går du på fra alle kanter, og under en høy ende går du fritt.
                const del = RUTE / 4;
                for (let n = 1; n < 4; n++) {
                    const u = (n + 0.5) * del - RUTE / 2,
                        topp = p.y + n * del - 0.35;
                    vegger.push({
                        x: p.x + Math.sin(p.r) * u,
                        z: p.z + Math.cos(p.r) * u,
                        r: p.r,
                        hl: RUTE / 2 - 0.1,
                        hb: del / 2,
                        y0: murtTrapp(t, k) ? p.y : topp - 0.4,
                        y1: topp,
                    });
                }
            } else if (k.t === 'spir')
                vegger.push({ x: p.x, z: p.z, r: 0, hl: 1.1, hb: 1.1, y0: p.y, y1: p.y + 3 });
            continue;
        }
        const y1 = p.y + v.hoy * STEG,
            // Ligger det et gulv oppå veggen, går du rett over kanten når du kommer opp en trapp.
            over =
                v.hoy >= ETASJE &&
                rutene(k.i, k.j, k.r).some(([a, b]) => gulv.has(`${a},${b},${k.h + v.hoy}`)),
            del = (u: number, hl: number, a: number, b: number) =>
                vegger.push({
                    x: p.x + Math.cos(p.r) * u,
                    z: p.z - Math.sin(p.r) * u,
                    r: p.r,
                    hl,
                    hb: v.stein ? 0.24 : TYKK,
                    y0: a,
                    y1: b,
                    over,
                });
        if (k.t === 'dor' || k.t === 'steindor') {
            del(-1.12, 0.38, p.y - 1, y1);
            del(1.12, 0.38, p.y - 1, y1);
            del(0, 0.74, p.y + 2.35, y1);
        } else del(0, RUTE / 2, p.y - (v.hoy < ETASJE ? 0 : 1), y1);
    }
    for (const q of takene(l)) {
        const y = yFor(t, q.h);
        for (const [k, [a, b, c, d]] of q.hoyder) {
            const i = Math.floor(k / 64),
                j = k % 64,
                x = x0(t) + (i + 0.5) * (RUTE / 2),
                z = z0(t) + (j + 0.5) * (RUTE / 2),
                gx = (b + d - a - c) / 2,
                gz = (c + d - a - b) / 2,
                snitt = (a + b + c + d) / 4,
                m = Math.hypot(gx, gz);
            flater.push({
                x,
                z,
                r: m > 0.01 ? Math.atan2(gx, gz) : 0,
                hl: RUTE / 4,
                hb: RUTE / 4,
                y: y + 0.16 + snitt - m / 2,
                stig: m,
            });
        }
    }
    return { flater, vegger };
};
