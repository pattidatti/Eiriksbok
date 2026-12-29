// Teksturene, malt på lerret når spillet starter: bladklynger, granbar og støy til bakken og skyene.

import * as T from 'three';
import { klem, lagTilfeldig, type Tilfeldig } from '../regler/tall';

/** Bladarket er delt i fire: løv, bjørkeløv, granbar og tåkeløv. Hjørnet nederst til høyre er helhvitt, til stammer. */
const ARK = 512,
    CELLE = ARK / 2;
export type Celle = 0 | 1 | 2 | 3;
/** Fra punkt i cella (0-1, y opp) til punkt i arket. */
export const iArket = (c: Celle, u: number, v: number): [number, number] => [
    ((c % 2) + 0.012 + u * 0.976) / 2,
    1 - (Math.floor(c / 2) + 0.012 + (1 - v) * 0.976) / 2,
];
export const HVITT: [number, number] = [0.992, 0.008];

const graa = (l: number, a = 1) => {
    const v = Math.round(klem(l, 0, 1) * 255);
    return `rgba(${v},${v},${v},${a})`;
};
const blad = (
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    l: number,
    b: number,
    r: number,
    lys: number
) => {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.fillStyle = graa(lys);
    g.beginPath();
    g.moveTo(-l / 2, 0);
    g.quadraticCurveTo(-l * 0.1, -b * 0.75, l / 2, 0);
    g.quadraticCurveTo(-l * 0.1, b * 0.75, -l / 2, 0);
    g.fill();
    // Lys side og mørk side, så hvert blad har form.
    g.fillStyle = graa(lys + 0.12, 0.65);
    g.beginPath();
    g.moveTo(-l / 2, 0);
    g.quadraticCurveTo(-l * 0.1, -b * 0.7, l / 2, 0);
    g.closePath();
    g.fill();
    g.restore();
};
/** En klynge med blader. Tett i midten, løse blader ytterst. */
const klynge = (
    g: CanvasRenderingContext2D,
    r: Tilfeldig,
    n: number,
    l: number,
    b: number,
    fyll: number
) => {
    const m = CELLE / 2,
        liste: [number, number, number][] = [];
    for (let i = 0; i < n; i++) {
        const a = r() * 6.283,
            d = Math.pow(r(), 0.62) * (m - l * 0.62);
        liste.push([Math.cos(a) * d, Math.sin(a) * d, r()]);
    }
    g.fillStyle = graa(0.52);
    for (let i = 0; i < 9; i++) {
        const a = i * 0.7;
        g.beginPath();
        g.arc(
            m + Math.cos(a) * m * fyll * 0.5,
            m + Math.sin(a) * m * fyll * 0.5,
            m * fyll * 0.62,
            0,
            7
        );
        g.fill();
    }
    // De mørke først, de lyse øverst og ytterst.
    liste.sort((p, q) => p[2] - p[1] / m - (q[2] - q[1] / m));
    liste.forEach(([x, y, v], i) => {
        const t = i / n;
        blad(
            g,
            m + x,
            m + y,
            l * (0.75 + v * 0.5),
            b * (0.8 + v * 0.4),
            Math.atan2(y, x) + (v - 0.5) * 2.2,
            0.55 + t * 0.36
        );
    });
};
/** Granbar: greiner som henger ut og ned fra stammen. */
const bar = (g: CanvasRenderingContext2D, r: Tilfeldig) => {
    const nal = (x: number, y: number, a: number, l: number, lys: number) => {
        g.strokeStyle = graa(lys);
        g.lineWidth = 3.4;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(
            x + Math.cos(a) * l * 0.6,
            y + Math.sin(a) * l * 0.6,
            x + Math.cos(a) * l,
            y + Math.sin(a) * l + 5
        );
        g.stroke();
    };
    g.lineCap = 'round';
    g.fillStyle = graa(0.5);
    g.fillRect(-2, -2, CELLE + 4, CELLE * 0.5);
    for (let lag = 0; lag < 3; lag++) {
        const n = 9;
        for (let i = -1; i <= n; i++) {
            const x = ((i + 0.5 + (r() - 0.5) * 0.5 + lag * 0.33) / n) * CELLE,
                topp = CELLE * (0.02 + lag * 0.05),
                bunn = CELLE * (0.72 + r() * 0.26 - lag * 0.13),
                skra = (r() - 0.5) * 22;
            for (let y = topp; y < bunn; y += 6.5) {
                const t = (y - topp) / (bunn - topp),
                    l = 30 * (1 - t * 0.72) + 5,
                    lys = 0.5 + lag * 0.12 + t * 0.28 + r() * 0.08,
                    px = x + skra * t;
                nal(px, y, Math.PI / 2 - 0.85 - r() * 0.3, l, lys);
                nal(px, y, Math.PI / 2 + 0.85 + r() * 0.3, l, lys);
            }
            nal(x + skra, bunn, Math.PI / 2, 12, 0.95);
        }
    }
};
const lerret = (b: number, h: number) => {
    const c = document.createElement('canvas');
    c.width = b;
    c.height = h;
    return c;
};
let ark: T.DataTexture | null = null;
export const bladark = () => {
    if (ark) return ark;
    const c = lerret(ARK, ARK),
        g = c.getContext('2d', { willReadFrequently: true })!;
    const celle = (n: Celle, f: (r: Tilfeldig) => void) => {
        g.save();
        g.beginPath();
        g.rect((n % 2) * CELLE, Math.floor(n / 2) * CELLE, CELLE, CELLE);
        g.clip();
        g.translate((n % 2) * CELLE, Math.floor(n / 2) * CELLE);
        f(lagTilfeldig(700 + n));
        g.restore();
    };
    celle(0, (r) => klynge(g, r, 150, 40, 25, 0.62));
    celle(1, (r) => klynge(g, r, 170, 26, 17, 0.45));
    celle(2, (r) => bar(g, r));
    celle(3, (r) => klynge(g, r, 120, 46, 15, 0.4));
    g.fillStyle = '#fff';
    g.fillRect(ARK - 14, ARK - 14, 14, 14);
    const d = g.getImageData(0, 0, ARK, ARK).data,
        ut = new Uint8Array(ARK * ARK * 4);
    // Der det er gjennomsiktig, ligger det likevel en middels farge. Ellers får bladene svarte kanter langt borte.
    for (let y = 0; y < ARK; y++)
        for (let x = 0; x < ARK; x++) {
            const i = (y * ARK + x) * 4,
                o = ((ARK - 1 - y) * ARK + x) * 4,
                a = d[i + 3];
            for (let k = 0; k < 3; k++) ut[o + k] = a > 40 ? d[i + k] : 185;
            ut[o + 3] = a;
        }
    ark = new T.DataTexture(ut, ARK, ARK, T.RGBAFormat);
    ark.colorSpace = T.NoColorSpace;
    ark.generateMipmaps = true;
    ark.minFilter = T.LinearMipmapLinearFilter;
    ark.magFilter = T.LinearFilter;
    ark.anisotropy = 2;
    ark.needsUpdate = true;
    return ark;
};

/**
 * Støy som går i ring uten skjøt, regnet ut én gang. r: myke skyer, g: finkornet, b: sprekker og celler, a: store flekker.
 * Mye billigere å slå opp i enn å regne ut for hver piksel.
 */
let stoyen: T.DataTexture | null = null;
export const stoyark = () => {
    if (stoyen) return stoyen;
    const N = 256,
        r = lagTilfeldig(5150),
        ut = new Uint8Array(N * N * 4);
    const lag = (rute: number) => {
        const v = Float32Array.from({ length: rute * rute }, () => r());
        return (x: number, y: number) => {
            const fx = (x / N) * rute,
                fy = (y / N) * rute,
                i = Math.floor(fx),
                j = Math.floor(fy),
                a = fx - i,
                b = fy - j,
                u = a * a * (3 - 2 * a),
                w = b * b * (3 - 2 * b),
                p = (q: number, s: number) => v[(s % rute) * rute + (q % rute)];
            return (
                (p(i, j) * (1 - u) + p(i + 1, j) * u) * (1 - w) +
                (p(i, j + 1) * (1 - u) + p(i + 1, j + 1) * u) * w
            );
        };
    };
    const grov = [4, 8, 16, 32].map(lag),
        fin = [32, 64, 128].map(lag),
        store = [3, 6, 13].map(lag),
        CE = 14,
        px = Array.from({ length: CE * CE }, () => [r(), r()]);
    for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
            const i = (y * N + x) * 4,
                a =
                    grov[0](x, y) * 0.5 +
                    grov[1](x, y) * 0.26 +
                    grov[2](x, y) * 0.15 +
                    grov[3](x, y) * 0.09,
                b = fin[0](x, y) * 0.45 + fin[1](x, y) * 0.33 + fin[2](x, y) * 0.22,
                c = store[0](x, y) * 0.55 + store[1](x, y) * 0.3 + store[2](x, y) * 0.15;
            // Avstanden til de to nærmeste punktene gir sprekker mellom steiner.
            const cx = (x / N) * CE,
                cy = (y / N) * CE,
                gi = Math.floor(cx),
                gj = Math.floor(cy);
            let d1 = 9,
                d2 = 9;
            for (let q = -1; q <= 1; q++)
                for (let s = -1; s <= 1; s++) {
                    const p = px[((gj + s + CE) % CE) * CE + ((gi + q + CE) % CE)],
                        dd = Math.hypot(gi + q + p[0] - cx, gj + s + p[1] - cy);
                    if (dd < d1) {
                        d2 = d1;
                        d1 = dd;
                    } else if (dd < d2) d2 = dd;
                }
            ut[i] = klem((a - 0.2) / 0.6, 0, 1) * 255;
            ut[i + 1] = klem((b - 0.2) / 0.6, 0, 1) * 255;
            ut[i + 2] = klem((d2 - d1) * 1.9, 0, 1) * 255;
            ut[i + 3] = klem((c - 0.2) / 0.6, 0, 1) * 255;
        }
    stoyen = new T.DataTexture(ut, N, N, T.RGBAFormat);
    stoyen.wrapS = stoyen.wrapT = T.RepeatWrapping;
    stoyen.colorSpace = T.NoColorSpace;
    stoyen.generateMipmaps = true;
    stoyen.minFilter = T.LinearMipmapLinearFilter;
    stoyen.magFilter = T.LinearFilter;
    stoyen.anisotropy = 4;
    stoyen.needsUpdate = true;
    return stoyen;
};
