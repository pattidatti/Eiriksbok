// Gatene i Mørkvard. Hver bydel har sitt eget dekke, som ligger tynt oppå bakken: runde kuppelsteiner i Krokene,
// sprukne gravheller i Gravhagen, tjærede planker på kaia, tegl og sot i Sølvsmiene og lyse heller på Kongshøyden.

import * as T from 'three';
import { HOYDEN, PLASSER, TORG, bydelVed, tilGate, utenfor, type Bydel } from '../regler/nyby';
import { jevn, klem, stoy } from '../regler/tall';
import { kobleDis, kvalitet } from './bygg';

type RGB = [number, number, number];
/** Så mange meter ett bilde dekker, og så mange piksler det er bredt. */
const METER = 4;
const hex = (h: string): RGB => {
    const n = parseInt(h.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
};
const tall = (a: number, b: number, c = 0) => {
    const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return h - Math.floor(h);
};
const rest = (a: number, n: number) => ((a % n) + n) % n;
/** Det nærmeste punktet i et rutenett der hvert punkt er flyttet litt. Svarer med steinen og avstanden til kanten. */
const celle = (u: number, v: number, n: number, rot: number) => {
    const i = Math.floor(u * n),
        j = Math.floor(v * n);
    let a = 9,
        b = 9,
        id = 0;
    for (let q = -1; q <= 1; q++)
        for (let p = -1; p <= 1; p++) {
            const x = rest(i + p, n),
                y = rest(j + q, n),
                dx = i + p + 0.5 + (tall(x, y, 1) - 0.5) * rot - u * n,
                dy = j + q + 0.5 + (tall(x, y, 2) - 0.5) * rot - v * n,
                d = Math.hypot(dx, dy);
            if (d < a) {
                b = a;
                a = d;
                id = tall(x, y, 3);
            } else if (d < b) b = d;
        }
    return { id, kant: (b - a) * 0.5, midt: a };
};
/** En rad med steiner, annenhver forskjøvet. Målene er i ruter. */
const mur = (u: number, v: number, nx: number, ny: number, skift = 0.5) => {
    const j = Math.floor(v * ny),
        x = u * nx + (j % 2) * skift,
        i = Math.floor(x),
        fx = x - i,
        fy = v * ny - j;
    return {
        id: tall(rest(i, nx), j),
        kant: Math.min((Math.min(fx, 1 - fx) * METER) / nx, (Math.min(fy, 1 - fy) * METER) / ny),
        fx,
        fy,
    };
};
type Flekk = { f: RGB; lys: number };
type Maler = (u: number, v: number, korn: number) => Flekk;
const velg = (l: RGB[], t: number) => l[Math.floor(t * l.length) % l.length];
const F = (...h: string[]) => h.map(hex);
const TORGST = F('#8c8590', '#77717f', '#958c8c', '#6d6877'),
    KUPPEL = F('#8a8078', '#746c68', '#9a8d7e', '#665f60', '#7f7a72'),
    GRAV = F('#5d5966', '#4f4c5a', '#67626c', '#565260'),
    BORD = F('#7d6350', '#6b5546', '#8a6f59', '#5f4c42'),
    TEGL = F('#8a6156', '#775248', '#94705f', '#6a4c48', '#7a6a68'),
    LYS = F('#bfb4a2', '#aea598', '#c9bda8', '#b5a996', '#a69d94'),
    [JORD, MOSE, SOT, NATT, SAND, GRONN, RUST] = F(
        '#4a4038',
        '#454a36',
        '#2f2c30',
        '#2a2830',
        '#857b6e',
        '#5d6f68',
        '#77757a'
    );
const MALERE: Record<Bydel, Maler> = {
    torget: (u, v) => {
        const m = mur(u, v, 4, 6);
        return m.kant < 0.035
            ? { f: NATT, lys: 0.9 }
            : { f: velg(TORGST, m.id), lys: 0.82 + 0.2 * jevn(m.kant, 0.03, 0.1) };
    },
    krokene: (u, v, k) => {
        const c = celle(u, v, 10, 0.62);
        // Steinene er runde og slitte, og det vokser mose i skitten mellom dem.
        return c.kant < 0.09
            ? { f: k > 0.56 ? MOSE : JORD, lys: 0.85 }
            : { f: velg(KUPPEL, c.id), lys: 1.18 - c.midt * 0.75 };
    },
    hagene: (u, v, k) => {
        const c = celle(u, v, 4, 0.8),
            s = celle(u + 0.13, v + 0.37, 7, 0.9);
        if (c.kant < 0.045) return { f: k > 0.4 ? MOSE : NATT, lys: 0.8 };
        // Mange av hellene er sprukket i to.
        if (c.id > 0.45 && s.kant < 0.018) return { f: NATT, lys: 0.9 };
        return { f: velg(GRAV, c.id), lys: 0.86 + 0.26 * jevn(c.kant, 0.04, 0.12) };
    },
    bryggene: (u, v) => {
        const j = Math.floor(v * 13),
            fy = v * 13 - j,
            x = u * 2 + tall(j, 4) * 1,
            i = Math.floor(x),
            fx = x - i,
            id = tall(rest(i, 2), j, 5),
            spiker = Math.hypot(
                Math.min(fx, 1 - fx) * 2 - 0.08,
                (Math.abs(fy - 0.5) - 0.28) * 0.31
            );
        if (Math.min(fy, 1 - fy) * 0.31 < 0.016 || Math.min(fx, 1 - fx) * 2 < 0.014)
            return { f: SOT, lys: 0.7 };
        if (spiker < 0.018) return { f: SOT, lys: 0.8 };
        return {
            f: velg(BORD, id),
            lys: 0.88 + 0.16 * Math.sin((fy * 9 + id * 20 + Math.sin(u * 25 + id * 9)) * 1.7),
        };
    },
    smiene: (u, v, k) => {
        // Små teglsteiner satt på skrå, og jernplater der de tyngste vognene går.
        const px = u * 4,
            py = v * 4;
        if (px > 1.1 && px < 2.1 && py > 2.2 && py < 3.2) {
            const e = Math.min(px - 1.1, 2.1 - px, py - 2.2, 3.2 - py),
                n = Math.hypot(Math.abs(px - 1.6) - 0.4, Math.abs(py - 2.7) - 0.4);
            return e < 0.03 || n < 0.045
                ? { f: SOT, lys: 0.8 }
                : { f: RUST, lys: 0.72 + 0.07 * Math.sign(Math.sin(px * 40) * Math.sin(py * 40)) };
        }
        const m = mur(u, v, 10, 20);
        if (m.kant < 0.022) return { f: SOT, lys: 0.9 };
        // Soten ligger i sølet der det går mest folk, stein for stein.
        return {
            f: velg(TEGL, m.id),
            lys: (0.86 + 0.2 * jevn(m.kant, 0.02, 0.07)) * (k + m.id * 0.35 > 0.78 ? 0.62 : 1),
        };
    },
    hoyden: (u, v) => {
        // Store, lyse heller med en liten grønn stein i hvert hjørne.
        const x = u * 4,
            y = v * 4,
            i = Math.floor(x),
            j = Math.floor(y),
            fx = Math.min(x - i, 1 - x + i),
            fy = Math.min(y - j, 1 - y + j),
            d = fx + fy;
        if (Math.abs(d - 0.17) < 0.018) return { f: SAND, lys: 0.8 };
        if (d < 0.17) return { f: GRONN, lys: 1 };
        if (Math.min(fx, fy) < 0.016) return { f: SAND, lys: 0.8 };
        return { f: velg(LYS, tall(i, j)), lys: 0.94 + 0.08 * jevn(Math.min(fx, fy), 0.02, 0.08) };
    },
};
/** Maler et bilde litt av gangen, så ingen merker det mens de går. */
export function* gatebilde(id: Bydel): Generator<void, T.DataTexture> {
    const N = kvalitet.niva > 1 ? 512 : 256,
        d = new Uint8Array(N * N * 4),
        mal = MALERE[id];
    for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
            const u = i / N,
                v = j / N,
                korn =
                    0.5 +
                    0.22 * Math.sin(u * 12.566 + 2 * Math.sin(v * 6.283)) +
                    0.22 * Math.sin(v * 18.85 + 2 * Math.sin(u * 12.566)),
                { f, lys } = mal(u, v, korn),
                s = lys * (0.94 + 0.12 * tall(i, j, 7)) * (0.93 + 0.14 * korn),
                o = (j * N + i) * 4;
            for (let q = 0; q < 3; q++) d[o + q] = klem(f[q] * s, 0, 255);
            d[o + 3] = 255;
        }
        if (j % 12 === 0) yield;
    }
    const t = new T.DataTexture(d, N, N, T.RGBAFormat);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.anisotropy = kvalitet.hoy ? 4 : 1;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
}
/** Hvor mye dekke det er i et punkt. Hele gata er dekket, og det løser seg opp mot husveggene og bakgårdene. */
const dekning = (x: number, z: number) => {
    if (utenfor(x, z) > 1) return 0;
    const torg = Math.hypot(x - TORG.x, z - TORG.z) - TORG.r,
        ute = Math.min(
            tilGate(x, z),
            Math.hypot(x - HOYDEN.x, z - HOYDEN.z) - HOYDEN.r + 1,
            ...PLASSER.map((p) => Math.hypot(p.x - x, p.z - z) - p.r)
        );
    if (torg < -1.5) return 0;
    const gard = bydelVed(x, z) === 'hagene' ? 0 : 0.42;
    return Math.max(jevn(-ute, -1.7, -0.4), gard * jevn(-ute - 3 * stoy(x / 7, z / 7), -7, -1));
};
/** Hvor mye mønsteret er dreid i hver bydel. På kaia ligger plankene på tvers av gata. */
const DREID: Partial<Record<Bydel, number>> = { bryggene: 1.27, torget: 0.4, smiene: 0.78 };
const RUTE = 1.5;
/** Flata til hver bydel, i byens egne mål. `y` er høyden på bakken. */
export function* gateflater(
    y: (x: number, z: number) => number
): Generator<void, Map<Bydel, T.BufferGeometry>> {
    const N = 300,
        fra = -225,
        a = new Float32Array(N * N),
        b: (Bydel | null)[] = new Array(N * N).fill(null);
    for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
            const x = fra + i * RUTE,
                z = fra + j * RUTE,
                k = j * N + i;
            a[k] = dekning(x, z);
            if (a[k] > 0.02) b[k] = bydelVed(x, z);
        }
        if (j % 4 === 0) yield;
    }
    const ut = new Map<Bydel, T.BufferGeometry>();
    for (const id of Object.keys(MALERE) as Bydel[]) {
        const p: number[] = [],
            c: number[] = [],
            uv: number[] = [],
            n: number[] = [],
            ix: number[] = [],
            nr = new Map<number, number>(),
            v = DREID[id] ?? 0,
            [co, si] = [Math.cos(v) / METER, Math.sin(v) / METER],
            punkt = (k: number) => {
                let q = nr.get(k);
                if (q !== undefined) return q;
                q = p.length / 3;
                nr.set(k, q);
                const x = fra + (k % N) * RUTE,
                    z = fra + Math.floor(k / N) * RUTE,
                    h = y(x, z);
                p.push(x, h + 0.05, z);
                const nx = y(x - 1, z) - y(x + 1, z),
                    nz = y(x, z - 1) - y(x, z + 1),
                    l = Math.hypot(nx, 2, nz);
                n.push(nx / l, 2 / l, nz / l);
                uv.push(x * co + z * si, z * co - x * si);
                c.push(1, 1, 1, b[k] === id ? a[k] : 0);
                return q;
            };
        for (let j = 0; j < N - 1; j++) {
            for (let i = 0; i < N - 1; i++) {
                const k = j * N + i,
                    h = [k, k + 1, k + N, k + N + 1];
                if (!h.some((q) => b[q] === id)) continue;
                const [q0, q1, q2, q3] = h.map(punkt);
                ix.push(q0, q2, q1, q1, q2, q3);
            }
            if (j % 20 === 0) yield;
        }
        if (!ix.length) continue;
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        g.setAttribute('color', new T.Float32BufferAttribute(c, 4));
        g.setIndex(ix);
        ut.set(id, g);
        yield;
    }
    return ut;
}
export const gatestoff = (map: T.Texture) => {
    const m = new T.MeshLambertMaterial({
        map,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
    });
    m.onBeforeCompile = kobleDis;
    m.customProgramCacheKey = () => 'taake-gate';
    return m;
};
