// De høye husene i den gamle vampyrbyen: hver bydel har husene fra sin egen tid. Noen er ruiner etter kampen, og
// noen er lappet med nye planker av folk som har flyttet inn igjen. Veggene du støter borti, lages i nyby.ts.

import * as T from 'three';
import { lagTilfeldig } from '../regler/tall';
import type { Bydel, Byhus } from '../regler/nyby';
import { ny, type Bygg } from './bygg';
import { K, skiltarm, tak, type Farger, type V3 } from './hus';
import { stang } from './former';

/** Mørk stein, svidd treverk og jern. Det lyse treverket er nytt, og viser hva folk har reparert. */
const KANT = '#635d6e',
    JERN = '%#24232b',
    PLANKE = '#c08c55',
    SVIDD = '#1f1a1c',
    FANE = '#3f7a62',
    SKIFER: Farger = ['#3a3f4e', '#333746', '#454a5a'];
/** Hver bydel er bygd i sin egen tid, og husene viser hvem som hadde makta da. */
type Tid = {
    vegg: string[];
    tak: string[];
    /** Hjørner, karmer og lister. */
    kant: string;
    dor: string;
    glass: readonly string[];
    /** Spisse vinduer og dører. Folk flest bygger rette. */
    spiss: boolean;
    /** Hvor mange vinduer det er lys i, og hvor mange av resten som er spikret igjen. 0-1. */
    lys: number;
    spikret: number;
    /** Ett av så mange hus er en ruin. */
    ruin: number;
    /** Saltak, eller tårntak og høye gavler. */
    saltak: boolean;
};
const LYKTESKINN = ['*#c8791a', '*#dc9626', '*#b0620f'];
/** Kongens storhetstid: høye, spisse hus rundt torget og hovedgata. */
const KONGENS: Tid = {
    vegg: ['#958d9a', '#a08478', '#828a99', '#a4776e', '#918a7a', '#887f96'],
    tak: ['#30343f', '#3a323f', '#2c3a40'],
    kant: '#635d6e',
    dor: '#3f2c2a',
    glass: LYKTESKINN,
    spiss: true,
    lys: 0.34,
    spikret: 0.5,
    ruin: 5,
    saltak: false,
};
/** Bygd opp igjen etter kampen: nye planker oppå de gamle steinmurene. */
const NYBYGD: Tid = {
    ...KONGENS,
    vegg: ['#8b8690', '#94877f', '#7f8590'],
    tak: ['#7a5a44', '#6a4c3c', '#85664a'],
    dor: '#6a4a30',
    spiss: false,
    lys: 0.62,
    spikret: 0.35,
    ruin: 7,
    saltak: true,
};
const TIDER: Record<Bydel, Tid> = {
    torget: KONGENS,
    // Eldst, fra før kongen: lave, skakke tømmerhus med mose på taket.
    krokene: {
        ...KONGENS,
        vegg: ['#6b5342', '#77604c', '#5f4c40', '#7d6a58'],
        tak: ['#4c5236', '#575a3c', '#5a4d38'],
        kant: '#3e2f28',
        spiss: false,
        lys: 0.5,
        spikret: 0.5,
        ruin: 11,
        saltak: true,
    },
    // Vampyrenes tid: nesten svart stein, vinrødt glass og figurer på taket.
    hagene: {
        ...KONGENS,
        vegg: ['#4f4a58', '#574c56', '#474a58'],
        tak: ['#1f2029', '#271f2a'],
        kant: '#33303c',
        dor: '#4a1f26',
        glass: ['*#8a2418', '*#a83a1c', '*#701a1c'],
        lys: 0.22,
        spikret: 0.25,
        ruin: 6,
    },
    bryggene: { ...NYBYGD, vegg: ['#6d6a72', '#77706e'], tak: ['#33302f', '#3f3833'] },
    smiene: NYBYGD,
    // Lyktevaktene: lys, hel stein, grønne tak og lys i alle vinduene.
    hoyden: {
        ...KONGENS,
        vegg: ['#d8cfc0', '#cfc9c4', '#ddd0b8'],
        tak: ['#3f7466', '#4a7f6e', '#386a62'],
        kant: '#f0e8d6',
        dor: '#2f6152',
        glass: ['*#e0a03a', '*#eab04a', '*#d89430'],
        lys: 0.86,
        spikret: 0,
        ruin: 1e9,
    },
};
const tidI = (h: Byhus) => (h.hoved ? KONGENS : TIDER[h.bydel]);
/** Tiden til huset som bygges akkurat nå. */
let N: Tid = KONGENS;
/** Nye bord i forskjellig alder. */
const BORD = ['#b0804f', '#9c7046', '#bd8f5e'],
    TJAERE = ['#4a3c36', '#564439', '#40383a'];
/** Stearinlys bak gammelt glass. */
export const GLASS = { gull: ['*#c8791a', '*#dc9626', '*#b0620f'] } as const;

/** Glasset er blåst for hånd: noen steder lyser det sterkt, andre steder er det mørkere. */
export const blaastGlass = (g: T.BufferGeometry) => {
    const { position: p, color: c, tint: t } = g.attributes;
    for (let i = 0; i < p.count; i++) {
        if (t.getX(i) !== -2) continue;
        const h =
                Math.sin(
                    Math.round(p.getX(i) * 5) * 12.99 +
                        Math.round(p.getY(i) * 5) * 78.23 +
                        Math.round(p.getZ(i) * 5) * 37.72
                ) * 43758.55,
            k = 0.42 + (h - Math.floor(h)) * 0.95;
        // Det sterkeste lyset er gulere, det svakeste er dypere i fargen.
        c.setXYZ(i, c.getX(i) * k, c.getY(i) * k * (0.75 + k * 0.25), c.getZ(i) * k * 0.85);
    }
    return g;
};
/** En boks som er smalere øverst enn nederst. `y` er bunnen. */
export const kloss4 = (
    b: Bygg,
    [w0, d0]: [number, number],
    [w1, d1]: [number, number],
    h: number,
    f: string,
    x: number,
    y: number,
    z: number,
    ry = 0
) => {
    const g = new T.BoxGeometry(1, 1, 1).toNonIndexed(),
        p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const o = p.getY(i) > 0;
        p.setXYZ(i, p.getX(i) * (o ? w1 : w0), o ? h : 0, p.getZ(i) * (o ? d1 : d0));
    }
    g.computeVertexNormals();
    return b.legg(g, f, x, y, z, 0, ry);
};
/** En lykt av glass med kobberhatt, som henger i et punkt. `s` er bredden. */
export const papirlykt = (b: Bygg, x: number, y: number, z: number, s: number, f: string) => {
    const n = K.fin ? 6 : 4;
    b.ror(s * 0.5, s * 0.34, s * 0.9, n, f, x, y - s * 0.95, z);
    b.kjegle(s * 0.62, s * 0.45, n, JERN, x, y - s * 0.28, z);
    if (K.fin) b.ror(s * 0.36, s * 0.3, s * 0.12, 5, JERN, x, y - s * 1.45, z);
};

const nr = (h: Byhus, n: number) => Math.abs(Math.round(h.x * 7.3 + h.z * 13.1)) % n;
export const lyktefarge = (h: Byhus) => {
    const { vegg } = tidI(h);
    return vegg[nr(h, vegg.length)];
};

/** Fargen på hjørnene, trappene og listene. */
export const lyktekant = (h: Byhus) => tidI(h).kant;

/** Et spisst vindu. Lys betyr at noen har flyttet inn igjen. De andre er spikret igjen eller knust. */
const vindu = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    slag: 'lys' | 'spikret' | 'tomt',
    r = 0,
    fin = K.fin
) => {
    const c = Math.cos(r),
        s = Math.sin(r),
        q = (
            dx: number,
            dy: number,
            dz: number,
            a: number,
            e: number,
            d: number,
            g: string,
            rz = 0
        ) => b.boks(a, e, d, g, x + dx * c + dz * s, y + dy, z - dx * s + dz * c, 0, r, rz),
        f = slag === 'lys' ? N.glass[Math.round(Math.abs(x * 3 + y * 7)) % 3] : '#15151c',
        // En firkant på høykant gir den spisse toppen.
        d = w * 0.7071;
    if (fin) {
        q(0, 0, 0, w + 0.3, h, 0.12, N.kant);
        if (N.spiss) q(0, h / 2, 0, d + 0.22, d + 0.22, 0.12, N.kant, Math.PI / 4);
        if (!N.spiss) q(0, h / 2 + 0.12, 0.03, w + 0.4, 0.24, 0.16, N.kant);
        q(0, -h / 2 - 0.06, 0.12, w + 0.5, 0.16, 0.34, N.kant);
    }
    q(0, 0, 0.05, w, h, 0.08, f);
    if (N.spiss && (fin || slag === 'lys')) q(0, h / 2, 0.05, d, d, 0.08, f, Math.PI / 4);
    if (!fin) return;
    if (slag === 'spikret')
        for (const [dy, v] of [
            [-0.28, 0.12],
            [0.06, -0.16],
            [0.36, 0.09],
        ])
            q(0, dy * h, 0.14, w + 0.35, 0.24, 0.06, PLANKE, v);
    else {
        q(0, 0.1, 0.11, 0.06, h + 0.3, 0.05, JERN);
        q(0, h * 0.18, 0.11, w, 0.05, 0.05, JERN);
    }
};
/** Tre lange risp i steinen, der noe med klør har klatret. */
const klor = (b: Bygg, x: number, y: number, z: number) => {
    for (const k of [-1, 0, 1])
        b.boks(0.09, 2.3 - Math.abs(k) * 0.5, 0.04, '#b9b2b4', x + k * 0.34, y, z, 0, 0, 0.32);
};
/** En steinfigur med vinger som sitter ytterst på en kant og ser ned. */
export const gargoyle = (b: Bygg, x: number, y: number, z: number, ry: number, s = 1) => {
    const d = ny();
    d.boks(0.5, 0.7, 0.6, KANT, 0, 0.35, 0, -0.35)
        .boks(0.36, 0.34, 0.44, KANT, 0, 0.8, 0.3)
        .kjegle(0.07, 0.3, 4, KANT, -0.13, 1.06, 0.2)
        .kjegle(0.07, 0.3, 4, KANT, 0.13, 1.06, 0.2);
    for (const k of [-1, 1]) vinge(d, k * 0.2, 0.55, -0.2, k, 1.15, KANT);
    b.del(d, x, y, z, ry, s);
};
/** En flaggermusvinge: tre felter spent ut fra skulderen. `k` er siden, `s` lengden. */
export const vinge = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    k: number,
    s: number,
    f: string,
    felt = 3
) => {
    const spiss: V3[] = [
        [0.5, 1.4, -0.25],
        [1.2, 0.95, -0.4],
        [1.35, 0.15, -0.4],
        [0.85, -0.75, -0.25],
    ];
    const pkt = (q: V3): V3 => [x + k * q[0] * s, y + q[1] * s, z + q[2] * s];
    for (let i = 0; i < felt; i++) {
        const a = spiss[i],
            c = spiss[i + 1],
            // Duken buer inn mellom fingrene.
            m: V3 = [(a[0] + c[0]) * 0.455, (a[1] + c[1]) * 0.455, (a[2] + c[2]) * 0.5],
            o: V3 = [0, 0, 0],
            g = new T.BufferGeometry(),
            t = [o, a, m, o, m, c].map(pkt);
        g.setAttribute(
            'position',
            new T.Float32BufferAttribute([...t.flat(), ...[...t].reverse().flat()], 3)
        );
        g.computeVertexNormals();
        b.legg(g, f);
        stang(b, pkt(o), pkt(a), 0.07 * s, 0.03 * s, f, 4);
    }
    stang(b, pkt([0, 0, 0]), pkt(spiss[felt]), 0.06 * s, 0.03 * s, f, 4);
};
/** Fanen til dem som tok byen tilbake: ei hvit flamme på slitt, grønn duk. */
export const fane = (b: Bygg, x: number, y: number, z: number, ry: number, l = 1.3, h = 3.4) => {
    const d = ny();
    d.boks(l + 0.4, 0.1, 0.1, JERN, 0, 0, 0);
    for (let i = 0; i < 4; i++)
        d.boks(
            l / 4 - 0.01,
            h - [0.1, 0.5, 0, 0.7][i],
            0.04,
            FANE,
            ((i + 0.5) / 4 - 0.5) * l,
            -(h - [0.1, 0.5, 0, 0.7][i]) / 2,
            0
        );
    d.boks(l * 0.34, l * 0.34, 0.04, '#e8e0cc', 0, -h * 0.42, 0.03, 0, 0, Math.PI / 4);
    d.kjegle(l * 0.18, l * 0.55, 4, '#e8e0cc', 0, -h * 0.42 + l * 0.32, 0.03);
    b.del(d, x, y, z, ry);
};

/** Huset langt borte: bare taket og noen lys i vinduene. Veggene står der alt. */
export const lyktefjern = (h: Byhus): Bygg => {
    N = tidI(h);
    const b = ny(),
        { l, b: br, h: H } = h,
        slag = nr(h, 13) % 3,
        ruin = !h.navn && !h.aapen && nr(h, 23) % N.ruin === 0,
        f = N.tak[nr(h, 11) % N.tak.length];
    if (N.saltak)
        b.gavl(l + 0.9, br + 1.2, br * (h.bydel === 'krokene' ? 0.55 : 0.65), f, 0, H, 0.2);
    else if (!ruin) {
        if (slag === 1)
            b.gavl(br + 0.9, l + 0.7, Math.min(l * 1.25, 15), f, 0, H, 0.2, Math.PI / 2);
        else {
            kloss4(b, [l + 0.9, br + 1.3], [l * 0.62, br * 0.62], 2, f, 0, H, 0.2);
            const hs = (slag ? 8.5 : 6) * (h.bydel === 'hagene' ? 1.35 : 1);
            b.kjegle(l * 0.42, hs, 4, f, 0, H + 2 + hs / 2, 0.2, 0, Math.PI / 4);
        }
    }
    const n = h.lykt!,
        etg = (H - 0.5) / n,
        kant = lyktekant(h),
        // En flate utenpå veggen, midt på siden `a`: 0 er fronten.
        flate = (a: number, w: number, hh: number, f: string, x: number, y: number) => {
            const ut = (a % 2 ? l : br) / 2 + 0.06,
                v = (a * Math.PI) / 2;
            b.legg(
                new T.PlaneGeometry(w, hh),
                f,
                Math.sin(v) * ut + Math.cos(v) * x,
                y,
                Math.cos(v) * ut - Math.sin(v) * x,
                0,
                v
            );
        };
    // Bjelker og hjørnestolper, så veggene ikke er blanke når du ser byen utenfra.
    for (let a = 0; a < 4; a++) {
        const w = a % 2 ? br : l;
        for (let e = 1; e <= n; e++) flate(a, w, 0.3, kant, 0, e * etg - (e === n ? 0.2 : 0));
        for (const x of [-w / 2 + 0.15, w / 2 - 0.15]) flate(a, 0.3, H, kant, x, H / 2);
        for (let e = 0; e < n; e++)
            for (const x of a % 2 ? [0] : a ? [-l * 0.28, l * 0.28] : [])
                flate(
                    a,
                    0.9,
                    1.3,
                    (nr(h, 53) + e * 3 + a + (x > 0 ? 2 : 0)) % 3 ? '#1e1b22' : N.glass[e % 3],
                    x,
                    (e + 0.45) * etg
                );
    }
    for (let e = 0; e < n; e++)
        for (const s of [-1, 1]) {
            const g = new T.PlaneGeometry(1, 1.5);
            if ((nr(h, 97) + e * 5 + s) % 10 < N.lys * 11)
                b.legg(
                    g,
                    N.glass[(e + (s > 0 ? 1 : 0)) % 3],
                    s * l * 0.28,
                    (e + 0.45) * etg,
                    br / 2 + 0.65
                );
        }
    return b;
};

/** Alt utenpå et av de høye husene, i husets egne mål: fronten er mot +z, gulvet på 0. */
export const lyktepynt = (h: Byhus): Bygg => {
    N = tidI(h);
    const b = ny(),
        r = lagTilfeldig(nr(h, 9973) + 5),
        { l, b: br } = h,
        n = h.lykt!,
        H = h.h,
        etg = (H - 0.5) / n,
        front = br / 2,
        vf = lyktefarge(h),
        takf = N.tak[nr(h, 11) % N.tak.length],
        bydel = h.hoved ? 'torget' : h.bydel,
        gjenreist = bydel === 'smiene' || bydel === 'bryggene',
        /** Etasjene over er av nye bord der folk har bygd opp igjen. */
        bord = bydel === 'bryggene' ? TJAERE : BORD,
        vo = gjenreist ? bord[nr(h, 7) % 3] : vf,
        // Noen hus ble ødelagt i kampen, og står fortsatt uten tak.
        ruin = !h.navn && !h.aapen && nr(h, 23) % N.ruin === 0,
        ov = (e: number) => Math.min(2, e) * (bydel === 'krokene' ? 0.45 : 0.28),
        hva = () => {
            const q = r();
            return q < N.lys ? 'lys' : q < N.lys + (1 - N.lys) * N.spikret ? 'spikret' : 'tomt';
        };

    // Grunnetasjen av grov stein.
    for (const s of [-1, 1]) {
        kloss4(b, [0.95, 0.9], [0.6, 0.5], etg, N.kant, s * (l / 2 - 0.3), 0, front + 0.05);
        if (h.aapen) continue;
        const w = Math.min(1.3, l / 2 - 1.9);
        if (w > 0.6)
            vindu(
                b,
                s * (1.05 + w / 2 + 0.15),
                1.55,
                front + 0.03,
                w,
                1.5,
                ruin ? 'spikret' : 'lys'
            );
    }
    if (h.aapen)
        for (const s of [-1, 1]) b.boks(0.3, 3.1, 0.24, N.kant, s * 1.4, 1.55, front + 0.04);
    else {
        b.boks(1.7, 2.1, 0.14, N.kant, 0, 1.05, front + 0.04);
        if (N.spiss) b.boks(1.2, 1.2, 0.14, N.kant, 0, 2.1, front + 0.04, 0, 0, Math.PI / 4);
        b.boks(1.3, 2.1, 0.12, N.dor, 0, 1.05, front + 0.09);
        if (N.spiss) b.boks(0.92, 0.92, 0.12, N.dor, 0, 2.1, front + 0.09, 0, 0, Math.PI / 4);
        for (const y of [0.6, 1.7]) b.boks(1.3, 0.12, 0.04, JERN, 0, y, front + 0.17);
        b.boks(1.9, 0.18, 1, N.kant, 0, 0.02, front + 0.5);
    }

    // Etasjene over stikker litt ut, og bæres av steinknekter.
    for (let e = 1; e < n; e++) {
        const y = e * etg,
            u = ov(e),
            z = front + u,
            knust = ruin && e === n - 1;
        if (!knust) b.boks(l, etg, u, vo, 0, y + etg / 2, front + u / 2);
        b.boks(l + 0.16, 0.26, 0.36, N.kant, 0, y + 0.02, z);
        if (K.fin && e < 3)
            for (let i = 0; i < 5; i++)
                b.boks(0.3, 0.55, 0.45, N.kant, (i / 4 - 0.5) * (l - 0.4), y - 0.32, z - 0.25);
        if (knust) break;
        const w = l > 7.6 ? 1.05 : 0.9;
        for (const s of l > 6 ? [-1, 0, 1] : [-1, 1])
            vindu(b, s * (l > 6 ? l * 0.31 : l * 0.24), y + etg * 0.44, z + 0.04, w, 1.5, hva());
        for (const s of [-1, 1]) {
            b.boks(0.42, etg, 0.36, N.kant, s * (l / 2 - 0.16), y + etg / 2, z);
            if (e % 2)
                vindu(
                    b,
                    s * (l / 2 + 0.03),
                    y + etg * 0.44,
                    -br * 0.15,
                    0.85,
                    1.4,
                    hva(),
                    (s * Math.PI) / 2,
                    false
                );
        }
        if (e % 2 === 0)
            vindu(b, 0, y + etg * 0.44, -front - 0.03, 0.9, 1.4, hva(), Math.PI, false);
    }
    if (!ruin && gjenreist)
        for (const s of [-1, 1])
            b.boks(0.12, H - etg, br, bord[nr(h, 5) % 3], s * (l / 2 + 0.02), (H + etg) / 2, 0);
    // Sidene: ingen vegg får stå glatt. Tømmerhusene har stolper og sviller, og steinhusene støttepilarer.
    for (const s of [-1, 1]) {
        const x = s * (l / 2 + 0.05);
        if (N.saltak) {
            for (const z of [-0.47, -0.16, 0.16, 0.47])
                b.boks(
                    0.26,
                    H - (gjenreist ? etg : 0),
                    0.28,
                    N.kant,
                    x,
                    (H + (gjenreist ? etg : 0)) / 2,
                    z * br
                );
            for (let e = 1; e <= n; e++) b.boks(0.24, 0.24, br, N.kant, x, e * etg - 0.1, 0);
            if (K.fin)
                for (let e = gjenreist ? 1 : 0; e < n; e++)
                    b.boks(
                        0.16,
                        etg * 1.12,
                        0.2,
                        N.kant,
                        x,
                        (e + 0.5) * etg,
                        s * br * 0.31,
                        s * 0.62
                    );
        } else {
            for (const z of [-0.36, 0.1]) {
                kloss4(
                    b,
                    [0.95, 0.9],
                    [0.3, 0.6],
                    Math.min(H * 0.7, etg * 2),
                    N.kant,
                    x,
                    0,
                    z * br
                );
            }
            for (let e = 1; e < n; e++) b.boks(0.22, 0.22, br, N.kant, x, e * etg, 0);
        }
        vindu(b, s * (l / 2 + 0.04), 1.7, br * 0.32, 0.85, 1.3, hva(), (s * Math.PI) / 2);
        if (N.saltak)
            vindu(
                b,
                s * (l / 2 + (gjenreist ? 0.1 : 0.04)),
                etg * 1.5,
                0,
                0.85,
                1.2,
                hva(),
                (s * Math.PI) / 2
            );
    }
    // Baksida får også litt: ei bakdør, et par vinduer og list mellom etasjene.
    for (let e = 1; e < n; e++) b.boks(l, 0.22, 0.2, N.kant, 0, e * etg, -front - 0.03);
    b.boks(1.2, 2.2, 0.14, N.kant, l * 0.2, 1.1, -front - 0.02).boks(
        0.95,
        2,
        0.16,
        N.dor,
        l * 0.2,
        1.05,
        -front - 0.04
    );
    vindu(b, -l * 0.22, 1.7, -front - 0.03, 0.9, 1.2, hva(), Math.PI);
    if (K.fin && bydel === 'krokene')
        // Bindingsverket: skråstilte bjelker mellom vinduene.
        for (let e = 1; e < n; e++)
            for (const s of [-1, 1])
                b.boks(
                    0.22,
                    etg * 0.98,
                    0.12,
                    N.kant,
                    s * l * 0.155,
                    (e + 0.5) * etg,
                    front + ov(e) + 0.03,
                    0,
                    0,
                    s * 0.22
                );
    const u = ov(n - 1),
        L = l + 0.4,
        B = br + u + 0.5,
        zc = u / 2;
    if (K.fin) {
        if (N.spiss && N.spikret && nr(h, 4) === 1)
            klor(b, l * 0.14, etg * 1.9, front + ov(1) + 0.06);
        // Nye, lyse planker der folk har lappet veggen.
        if (N.spikret && !gjenreist && nr(h, 3) === 1)
            for (let i = 0; i < 5; i++)
                b.boks(
                    1.9 + r() * 0.7,
                    0.3,
                    0.08,
                    PLANKE,
                    -l * 0.16,
                    etg * 2 - 0.9 + i * 0.32,
                    front + ov(1) + 0.1 + (i % 2) * 0.03,
                    0,
                    0,
                    (r() - 0.5) * 0.12
                );
    }
    if (bydel === 'hoyden' || (bydel !== 'krokene' && nr(h, 3) === 0) || h.navn)
        fane(b, l * 0.16, Math.min(etg * 2.75, H - 0.3), front + ov(n - 1) + 0.24, 0);

    if (ruin) {
        // Øverst står bare taggete biter av veggen igjen, og svidde bjelker.
        for (let i = 0; i < 7; i++) {
            const x = ((i + 0.5) / 7 - 0.5) * l,
                t = 0.4 + r() * 2.4;
            kloss4(b, [l / 7 + 0.02, 0.5], [l / 9, 0.4], t, vf, x, H, front - 0.25);
            if (i % 2)
                kloss4(b, [l / 6, 0.5], [l / 10, 0.4], 0.5 + r() * 2.6, vf, x, H, -front + 0.25);
        }
        for (let i = 0; i < 4; i++) {
            const x = ((i + 0.5) / 4 - 0.5) * (l - 1);
            stang(
                b,
                [x, H, front - 0.6],
                [x + (r() - 0.5), H + 2 + r() * 2, (r() - 0.7) * 2],
                0.16,
                0.1,
                SVIDD,
                4
            );
        }
        b.boks(l - 0.4, 0.2, br - 0.4, SVIDD, 0, H + 0.05, 0);
        // Stillaset der noen er i gang med å bygge opp igjen.
        if (nr(h, 2)) {
            for (const s of [-1, 1])
                b.boks(0.16, 4.4, 0.16, PLANKE, s * (l / 2 - 0.7), H - 0.2, front + u + 0.9);
            for (const y of [H - 2, H + 0.4])
                b.boks(l - 0.8, 0.12, 1.1, PLANKE, 0, y, front + u + 0.6);
        }
    } else {
        const slag = nr(h, 13) % 3,
            tf: Farger = N === KONGENS ? SKIFER : [takf, N.tak[0], N.tak[1]];
        b.boks(L, 0.4, B, N.kant, 0, H + 0.1, zc);
        if (N.saltak) {
            // Mønet følger gata. Taket er gammelt og slitt i Krokene, og nytt der folk har bygd opp igjen.
            const hh = bydel === 'krokene' ? br * 0.52 : br * 0.62;
            tak(b, { l: L + 0.5, b: B + 0.5, h: hh, y: H + 0.2, z: zc, f: tf });
            for (const s of [-1, 1]) {
                b.gavl(0.3, B - 0.1, hh - 0.15, vo, s * (l / 2 - 0.15), H + 0.2, zc);
                vindu(
                    b,
                    s * (l / 2 + 0.02),
                    H + hh * 0.36,
                    zc,
                    0.8,
                    1,
                    hva(),
                    (s * Math.PI) / 2,
                    false
                );
            }
            if (bydel === 'bryggene' && nr(h, 2)) {
                // Heisebom med tau og last, fra loftet og ut over gata.
                b.boks(0.24, 0.24, 2.6, PLANKE, l * 0.3, H + 0.75, front + u + 0.9);
                b.boks(
                    0.06,
                    etg * 1.1,
                    0.06,
                    '#c9b48a',
                    l * 0.3,
                    H + 0.7 - etg * 0.55,
                    front + u + 1.9
                );
                b.boks(0.8, 0.7, 0.8, PLANKE, l * 0.3, H + 0.5 - etg * 1.1, front + u + 1.9);
            }
            if (bydel === 'smiene' && nr(h, 2)) {
                // Pipa fra essa er stor og gløder i toppen.
                b.boks(1.7, hh + 3, 1.7, N.kant, l * 0.3, H + hh / 2 + 1, -br * 0.22);
                b.boks(2, 0.35, 2, '#8f9bab', l * 0.3, H + hh + 2.5, -br * 0.22);
                b.boks(1.1, 0.3, 1.1, '*#c8501a', l * 0.3, H + hh + 2.65, -br * 0.22);
            }
        } else if (slag === 1) {
            // Høy, spiss gavl mot gata, med et rundt vindu.
            const hh = Math.min(l * 1.25, 15);
            tak(b, { l: B, b: L + 0.3, h: hh, y: H + 0.25, z: zc, ry: Math.PI / 2, f: tf });
            b.gavl(0.4, L - 0.2, hh - 0.2, vf, 0, H + 0.25, zc + B / 2 - 0.15, Math.PI / 2);
            b.gavl(0.4, L - 0.2, hh - 0.2, vf, 0, H + 0.25, zc - B / 2 + 0.15, Math.PI / 2);
            vindu(b, 0, H + hh * 0.3, zc + B / 2 + 0.08, 1, 1.6, hva());
            b.kjegle(0.16, 1.8, 4, JERN, 0, H + hh + 0.9, zc + B / 2 - 0.2);
            if (K.fin) b.boks(0.8, 0.1, 0.1, JERN, 0, H + hh + 0.8, zc + B / 2 - 0.2);
        } else {
            // Nålespiss spir. På noen er toppen knekt.
            const knekt = !!N.spikret && nr(h, 7) === 2,
                hs = (slag ? 8.5 : 6) * (bydel === 'hagene' ? 1.35 : 1);
            kloss4(b, [L + 0.5, B + 0.5], [L * 0.62, B * 0.62], 1.8, takf, 0, H + 0.3, zc);
            kloss4(
                b,
                [L * 0.62, B * 0.62],
                knekt ? [L * 0.26, B * 0.26] : [0.12, 0.12],
                knekt ? hs * 0.55 : hs,
                takf,
                0,
                H + 2.1,
                zc
            );
            if (knekt) {
                for (const k of [-1, 1])
                    stang(
                        b,
                        [k * 0.5, H + 2 + hs * 0.5, zc],
                        [k * 0.9, H + 2.6 + hs * 0.7, zc + k * 0.5],
                        0.1,
                        0.06,
                        SVIDD,
                        4
                    );
            } else b.kjegle(0.12, 1.6, 4, JERN, 0, H + 2.8 + hs, zc);
            // Fire små spir i hjørnene.
            for (const p of [-1, 1])
                for (const q of [-1, 1]) {
                    if (knekt && p * q < 0) continue;
                    b.boks(
                        0.7,
                        1.5,
                        0.7,
                        N.kant,
                        p * (L / 2 - 0.2),
                        H + 0.9,
                        zc + q * (B / 2 - 0.2)
                    );
                    kloss4(
                        b,
                        [0.95, 0.95],
                        [0.05, 0.05],
                        2.3,
                        takf,
                        p * (L / 2 - 0.2),
                        H + 1.6,
                        zc + q * (B / 2 - 0.2)
                    );
                }
        }
        if (N.spiss && N.spikret && (bydel === 'hagene' || nr(h, 3) === 2))
            gargoyle(b, l / 2 - 0.4, H + 0.2, front + u + 0.45, 0.3, 1.25);
        // Skjev pipe med røyksvart topp.
        if (slag !== 1 && bydel !== 'smiene')
            b.boks(0.9, 3.4, 0.9, vf, -l * 0.28, H + 2.6, zc - B * 0.24, 0, 0, 0.05).boks(
                1.1,
                0.3,
                1.1,
                SVIDD,
                -l * 0.28 - 0.08,
                H + 4.3,
                zc - B * 0.24,
                0,
                0,
                0.05
            );
    }
    // En jernlykt ved døra.
    const arm = r() < 0.5 ? -1 : 1;
    if (!ruin) {
        stang(
            b,
            [arm * (l / 2 - 0.6), 3.5, front],
            [arm * (l / 2 - 0.6), 3.7, front + 1.3],
            0.06,
            0.05,
            JERN,
            4
        );
        papirlykt(b, arm * (l / 2 - 0.6), 3.7, front + 1.2, 0.6, N.glass[1]);
    }
    if (h.navn === 'Vertshuset')
        skiltarm(b, 2.2, 4.1, front, '#c9a96a', (q, x, y, z) => {
            q.boks(0.2, 0.42, 0.36, '#c98a3c', x, y, z).boks(
                0.2,
                0.14,
                0.42,
                '#fff1d0',
                x,
                y + 0.27,
                z
            );
        });
    if (h.navn === 'Banken')
        skiltarm(b, 2.2, 4.1, front, '#aab4c4', (q, x, y, z) => {
            q.ror(0.28, 0.28, 0.2, 14, '#ffcf5a', x, y, z, 0, 0, Math.PI / 2);
        });
    return b;
};

/** Kongens katedral i enden av gata: to tårn, det ene knekt, og et rundt vindu der glasset er knust. */
export const katedral = (h: Byhus): Bygg => {
    N = KONGENS;
    const b = ny(),
        { l, b: br, h: H } = h,
        z = br / 2,
        vf = '#7f788a',
        t = 7.4;
    for (const s of [-1, 1]) {
        const x = s * (l / 2 - t / 2 + 0.9),
            topp = s < 0 ? 41 : 29;
        b.boks(t, topp, t, vf, x, topp / 2, z - t / 2 + 1.2);
        // Støttepilarer som smalner oppover.
        for (const q of [-1, 1]) {
            kloss4(b, [1.7, 2.2], [0.9, 0.9], topp - 2, KANT, x + q * (t / 2 - 0.2), 0, z + 1.3);
            kloss4(
                b,
                [1.2, 1.2],
                [0.05, 0.05],
                3.4,
                KANT,
                x + q * (t / 2 - 0.2),
                topp - 2,
                z + 1.3
            );
        }
        for (let e = 0; e < Math.floor(topp / 9); e++) {
            const y = 9 + e * 8.6;
            if (y + 4 > topp) break;
            for (const q of [-1, 1]) vindu(b, x + q * 1.25, y, z + 1.25, 1.3, 4.6, 'tomt');
            b.boks(t + 0.5, 0.5, t + 0.5, KANT, x, y + 5, z - t / 2 + 1.2);
        }
        if (s < 0) {
            kloss4(b, [t + 1, t + 1], [0.15, 0.15], 17, '#2b2f3a', x, topp, z - t / 2 + 1.2);
            for (const p of [-1, 1])
                for (const q of [-1, 1])
                    kloss4(
                        b,
                        [1.5, 1.5],
                        [0.05, 0.05],
                        6,
                        '#2b2f3a',
                        x + (p * t) / 2,
                        topp,
                        z - t / 2 + 1.2 + (q * t) / 2
                    );
            b.kjegle(0.3, 3.5, 4, JERN, x, topp + 18.5, z - t / 2 + 1.2);
        } else {
            // Dette tårnet falt den natta byen ble tatt tilbake.
            for (let i = 0; i < 9; i++) {
                const a = (i / 9) * Math.PI * 2;
                kloss4(
                    b,
                    [2.6, 1.2],
                    [1.2, 0.8],
                    1.5 + ((i * 7) % 5) * 1.1,
                    vf,
                    x + Math.sin(a) * (t / 2 - 0.6),
                    topp,
                    z - t / 2 + 1.2 + Math.cos(a) * (t / 2 - 0.6),
                    a
                );
            }
            for (let i = 0; i < 4; i++)
                stang(
                    b,
                    [x - 2 + i * 1.3, topp - 1, z - 2],
                    [x - 3 + i * 1.9, topp + 5 - i, z - 4 + i],
                    0.25,
                    0.14,
                    SVIDD,
                    4
                );
        }
        gargoyle(b, x, 21, z + 2.1, 0, 2.6);
    }
    // Midtskipet med den høye gavlen.
    const w = l - 2 * t + 3;
    b.gavl(1.2, w + 1, 9, vf, 0, H, z - 0.4, Math.PI / 2);
    tak(b, { l: br - 1, b: w + 1.6, h: 9.4, y: H, z: -0.6, ry: Math.PI / 2, f: SKIFER });
    // Rosevinduet: bare noen av rutene er hele, og bak dem ulmer det rødt.
    const y = 15.5,
        R = Math.min(4.3, w * 0.46);
    b.ror(R + 0.5, R + 0.5, 0.7, 20, KANT, 0, y, z + 0.1, Math.PI / 2);
    b.ror(R, R, 0.8, 20, '#120f16', 0, y, z + 0.12, Math.PI / 2);
    for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2,
            hel = i % 5 !== 1 && i !== 9;
        if (hel)
            kloss4(
                b,
                [0.5, 0.1],
                [R * 0.44, 0.1],
                R * 0.55,
                ['*#d0282a', '*#e0502a', '*#a81c48'][i % 3],
                Math.sin(a) * R * 0.36,
                y + Math.cos(a) * R * 0.36,
                z + 0.54,
                0
            );
        stang(
            b,
            [0, y, z + 0.6],
            [Math.sin(a + 0.26) * R, y + Math.cos(a + 0.26) * R, z + 0.6],
            0.12,
            0.09,
            KANT,
            4
        );
    }
    b.ror(R * 0.3, R * 0.3, 0.9, 10, '*#b8401c', 0, y, z + 0.2, Math.PI / 2);
    // Døra er sprengt og sperret med grove planker utenfra.
    for (const [k, f] of [
        [0, KANT],
        [0.6, '#4a434f'],
        [1.2, '#120f16'],
    ] as const) {
        const e = 5.6 - k * 1.5;
        b.boks(e, 6, 0.5, f, 0, 3, z + 1 - k * 0.45);
        b.boks(e * 0.7071, e * 0.7071, 0.5, f, 0, 6, z + 1 - k * 0.45, 0, 0, Math.PI / 4);
    }
    for (const [py, v] of [
        [1.6, 0.1],
        [3.2, -0.14],
        [4.7, 0.07],
        [6, -0.05],
    ])
        b.boks(5.4, 0.6, 0.2, PLANKE, 0, py, z + 1.3, 0, 0, v);
    return b;
};
