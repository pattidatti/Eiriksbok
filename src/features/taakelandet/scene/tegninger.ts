// Teksturene, malt på lerret når spillet starter: bladklynger, granbar og støy til bakken og skyene.

import * as T from 'three';
import { bland, jevn, klem, lagTilfeldig, type Tilfeldig } from '../regler/tall';

/**
 * Bladarket er delt i seksten: løv, bjørkeløv, granbar, tåkeløv, grangrein, furubar, bark, never,
 * bregneblad, skjegglav, tåkevifte og mose. Hjørnet nederst til høyre er helhvitt, til det som bare har farge.
 */
const ARK = 1024,
    KOL = 4,
    CELLE = ARK / KOL;
export type Celle = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export const CE = {
    lov: 0,
    bjork: 1,
    bar: 2,
    taake: 3,
    grangrein: 4,
    furu: 5,
    bark: 6,
    never: 7,
    bregne: 8,
    lav: 9,
    vifte: 10,
    mose: 11,
} as const;
/** Fra punkt i cella (0-1, y opp) til punkt i arket. */
export const iArket = (c: Celle, u: number, v: number): [number, number] => [
    ((c % KOL) + 0.012 + u * 0.976) / KOL,
    1 - (Math.floor(c / KOL) + 0.012 + (1 - v) * 0.976) / KOL,
];
export const HVITT: [number, number] = [0.996, 0.004];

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
/** Én grein av ei gran, sett ovenfra: rota til venstre, spissen til høyre, med kvister som peker framover. */
const grangrein = (g: CanvasRenderingContext2D, r: Tilfeldig) => {
    g.lineCap = 'round';
    const m = CELLE / 2,
        kvist = (x: number, y: number, a: number, l: number, lys: number) => {
            const n = Math.max(3, Math.round(l / 5));
            for (let i = 0; i <= n; i++) {
                const t = i / n,
                    px = x + Math.cos(a) * l * t,
                    py = y + Math.sin(a) * l * t,
                    nl = 15 * (1 - t * 0.45);
                g.strokeStyle = graa(lys + t * 0.2 + r() * 0.08);
                g.lineWidth = 3.1;
                for (const s of [-1, 1]) {
                    g.beginPath();
                    g.moveTo(px, py);
                    g.lineTo(px + Math.cos(a + s * 0.62) * nl, py + Math.sin(a + s * 0.62) * nl);
                    g.stroke();
                }
            }
        };
    // Mørkt inn mot stammen, så greina har tykkelse.
    g.fillStyle = graa(0.42);
    g.beginPath();
    g.moveTo(0, m - 16);
    g.quadraticCurveTo(m, m - 34, CELLE * 0.9, m);
    g.quadraticCurveTo(m, m + 34, 0, m + 16);
    g.fill();
    for (let lag = 0; lag < 2; lag++)
        for (let i = 0; i < 12; i++) {
            const t = (i + r() * 0.6) / 12,
                x = 4 + t * CELLE * 0.86,
                bred = Math.sin(Math.min(1, t * 1.5 + 0.22) * Math.PI * 0.62) * (1 - t * 0.72);
            for (const s of [-1, 1])
                kvist(
                    x,
                    m,
                    s * (0.95 - t * 0.35 + (r() - 0.5) * 0.24),
                    (m * 1.02 * bred + 12) * (lag ? 0.72 : 1),
                    0.46 + lag * 0.16 + t * 0.1
                );
        }
    kvist(CELLE * 0.7, m, 0, CELLE * 0.24, 0.8);
};
/** Dusker av furunåler som stråler ut fra kvistene. */
const furubar = (g: CanvasRenderingContext2D, r: Tilfeldig) => {
    const m = CELLE / 2,
        dusker: [number, number, number][] = [];
    // Bare litt mørke bak. Mellom duskene skal du se himmelen.
    g.fillStyle = graa(0.34);
    for (let i = 0; i < 5; i++) {
        const a = i * 1.26 + 0.4;
        g.beginPath();
        g.arc(m + Math.cos(a) * m * 0.36, m + 8 + Math.sin(a) * m * 0.3, m * 0.17, 0, 7);
        g.fill();
    }
    for (let i = 0; i < 25; i++) {
        const a = i * 2.39996 + r() * 0.5,
            d = Math.sqrt((i + 0.4) / 25) * (m - 38);
        dusker.push([m + Math.cos(a) * d, m + 6 + Math.sin(a) * d * 0.86, r()]);
    }
    dusker.sort((p, q) => q[1] - p[1] + (p[2] - q[2]) * 40);
    g.lineCap = 'round';
    dusker.forEach(([x, y, v], i) => {
        const lys = 0.4 + (i / dusker.length) * 0.3,
            // Duskene ytterst peker litt utover, resten rett opp.
            mot = -Math.PI / 2 + ((x - m) / m) * 0.7;
        for (let k = 0; k < 19; k++) {
            const u = k / 18 - 0.5,
                a = mot + u * 3.5 + (r() - 0.5) * 0.12,
                l = (31 + v * 9) * (1 - 0.42 * Math.abs(u) * Math.abs(u) * 4) + r() * 4,
                q = [x + Math.cos(a) * l, y + Math.sin(a) * l];
            g.strokeStyle = graa(lys + 0.05 * (k % 3));
            g.lineWidth = 3.4;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(q[0], q[1]);
            g.stroke();
            // Lyse tupper, så hver dusk synes for seg.
            g.strokeStyle = graa(Math.min(1, lys + 0.28));
            g.lineWidth = 2.2;
            g.beginPath();
            g.moveTo(bland(x, q[0], 0.62), bland(y, q[1], 0.62));
            g.lineTo(q[0], q[1]);
            g.stroke();
        }
    });
};
/** Bark med dype furer på langs. Går i ring nedover, og speiles bortover. */
const bark = (g: CanvasRenderingContext2D, r: Tilfeldig) => {
    g.fillStyle = graa(0.7);
    g.fillRect(-2, -2, CELLE + 4, CELLE + 4);
    // Tegnes tre ganger, så det som går ut nede, kommer inn oppe.
    const strek = (x: number, y: number, l: number, b: number, lys: number, a: number) => {
        const v = r() * 6;
        for (const o of [-CELLE, 0, CELLE]) {
            g.fillStyle = graa(lys, a);
            g.beginPath();
            g.moveTo(x, y + o);
            g.bezierCurveTo(
                x + b + Math.sin(v) * 7,
                y + o + l * 0.3,
                x + b * 0.7,
                y + o + l * 0.7,
                x + Math.sin(v + 2) * 9,
                y + o + l
            );
            g.bezierCurveTo(
                x - b * 0.8,
                y + o + l * 0.7,
                x - b + Math.sin(v) * 7,
                y + o + l * 0.3,
                x,
                y + o
            );
            g.fill();
        }
    };
    for (let i = 0; i < 46; i++)
        strek(r() * CELLE, r() * CELLE, 60 + r() * 90, 7 + r() * 9, 0.78 + r() * 0.2, 0.75);
    for (let i = 0; i < 58; i++)
        strek(r() * CELLE, r() * CELLE, 50 + r() * 120, 2 + r() * 4.5, 0.26 + r() * 0.16, 0.8);
    for (let i = 0; i < 40; i++)
        strek(r() * CELLE, r() * CELLE, 14 + r() * 26, 2 + r() * 3, 0.95, 0.5);
};
/** Never på bjørka: lys, med mørke arr på tvers. */
const never = (g: CanvasRenderingContext2D, r: Tilfeldig) => {
    g.fillStyle = graa(0.93);
    g.fillRect(-2, -2, CELLE + 4, CELLE + 4);
    for (let i = 0; i < 34; i++) {
        const x = r() * CELLE,
            y = r() * CELLE,
            l = 14 + r() * 50,
            stor = i < 7;
        for (const o of [-CELLE, 0, CELLE]) {
            g.fillStyle = graa(stor ? 0.17 : 0.45 + r() * 0.2, stor ? 0.95 : 0.7);
            g.beginPath();
            g.ellipse(x, y + o, stor ? l * 0.9 : l * 0.5, stor ? 6 + (l % 7) : 1.8, 0, 0, 7);
            g.fill();
            if (!stor) continue;
            g.beginPath();
            g.moveTo(x - l * 0.7, y + o);
            g.quadraticCurveTo(x, y + o - 26, x + l * 0.7, y + o);
            g.fill();
        }
    }
    for (let i = 0; i < 26; i++) {
        g.fillStyle = graa(1, 0.6);
        g.fillRect(r() * CELLE, r() * CELLE, 12 + r() * 40, 2.4);
    }
};
/** Ett bregneblad: rota nederst, spissen øverst. */
const bregneblad = (g: CanvasRenderingContext2D, r: Tilfeldig) => {
    const m = CELLE / 2,
        n = 17;
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
            y = CELLE * (0.93 - t * 0.88),
            l = m * 0.94 * Math.pow(Math.sin(Math.min(1, t * 0.78 + 0.26) * Math.PI), 0.85) + 5;
        for (const s of [-1, 1]) {
            const a = s * (0.32 + t * 0.35);
            // Hvert finneblad er en rad med små avrundede fliker.
            for (let k = 0; k < 7; k++) {
                const q = (k + 0.5) / 7,
                    px = m + s * Math.cos(a) * l * q,
                    py = y - Math.abs(Math.sin(a)) * l * q * 0.7 + 3;
                g.fillStyle = graa(0.5 + t * 0.2 + q * 0.22 + r() * 0.06);
                g.beginPath();
                g.ellipse(px, py, (l / 7) * 0.86, 10.5 * (1 - q * 0.62) * (1 - t * 0.45), -a, 0, 7);
                g.fill();
            }
        }
    }
    g.strokeStyle = graa(0.86);
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(m, CELLE);
    g.lineTo(m, CELLE * 0.06);
    g.stroke();
};
/** Skjegglav og hengemose: lange tråder som henger fra toppen. */
const skjegg = (g: CanvasRenderingContext2D, r: Tilfeldig) => {
    g.lineCap = 'round';
    for (let i = 0; i < 74; i++) {
        const x = CELLE * (0.06 + 0.88 * r()),
            midt = 1 - Math.abs(x / CELLE - 0.5) * 1.5,
            l = CELLE * (0.22 + 0.74 * r() * midt);
        g.strokeStyle = graa(0.5 + r() * 0.42);
        g.lineWidth = 3 + r() * 4;
        g.beginPath();
        // Trådene starter i ulik høyde, ellers ser det ut som et forheng.
        g.moveTo(x, r() * r() * CELLE * (0.05 + 0.5 * Math.abs(x / CELLE - 0.5)));
        g.quadraticCurveTo(x + (r() - 0.5) * 30, l * 0.5, x + (r() - 0.5) * 22, l);
        g.stroke();
    }
};
/** Tåkevifte: brede fliker som åpner seg som en hånd. Ingenting annet i landet ser slik ut. */
const vifte = (g: CanvasRenderingContext2D, r: Tilfeldig) => {
    const m = CELLE / 2;
    for (let lag = 0; lag < 3; lag++)
        for (let i = 0; i < 9; i++) {
            const a = -Math.PI / 2 + (i / 8 - 0.5) * (4.4 - lag * 0.5) + (r() - 0.5) * 0.2,
                l = (m - 8) * (1 - lag * 0.24) * (0.86 + r() * 0.14),
                b = 25 - lag * 4;
            g.save();
            g.translate(m, m + 12);
            g.rotate(a);
            g.fillStyle = graa(0.5 + lag * 0.16 + (i % 2) * 0.07);
            g.beginPath();
            g.moveTo(0, 0);
            g.bezierCurveTo(l * 0.4, -b, l * 0.75, -b, l, 0);
            g.bezierCurveTo(l * 0.75, b, l * 0.4, b, 0, 0);
            g.fill();
            g.strokeStyle = graa(0.96, 0.75);
            g.lineWidth = 2.6;
            g.beginPath();
            g.moveTo(8, 0);
            g.lineTo(l * 0.9, 0);
            g.stroke();
            g.restore();
        }
};
/** Mose og små blader i en flat pute, til tuer, blokker og stokker. */
const mose = (g: CanvasRenderingContext2D, r: Tilfeldig) => {
    const m = CELLE / 2;
    for (let i = 0; i < 520; i++) {
        const a = r() * 6.283,
            d = Math.pow(r(), 0.5) * (m - 14),
            lys = 0.5 + r() * 0.42;
        g.fillStyle = graa(lys);
        g.beginPath();
        g.arc(m + Math.cos(a) * d, m + Math.sin(a) * d, 4 + r() * 7, 0, 7);
        g.fill();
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
        g.rect((n % KOL) * CELLE, Math.floor(n / KOL) * CELLE, CELLE, CELLE);
        g.clip();
        g.translate((n % KOL) * CELLE, Math.floor(n / KOL) * CELLE);
        f(lagTilfeldig(700 + n));
        g.restore();
    };
    celle(0, (r) => klynge(g, r, 150, 40, 25, 0.62));
    celle(1, (r) => klynge(g, r, 170, 26, 17, 0.45));
    celle(2, (r) => bar(g, r));
    celle(3, (r) => klynge(g, r, 120, 46, 15, 0.4));
    celle(4, (r) => grangrein(g, r));
    celle(5, (r) => furubar(g, r));
    celle(6, (r) => bark(g, r));
    celle(7, (r) => never(g, r));
    celle(8, (r) => bregneblad(g, r));
    celle(9, (r) => skjegg(g, r));
    celle(10, (r) => vifte(g, r));
    celle(11, (r) => mose(g, r));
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

/**
 * Fire store godværsskyer, malt av runde dotter. Rødt, grønt og blått er lyset fra venstre, ovenfra og fra høyre,
 * så skyen kan lyses av sola der den står akkurat nå. Resten er hvor tett skyen er.
 */
let skyen: T.DataTexture | null = null;
export const skyark = () => {
    if (skyen) return skyen;
    const B = 512,
        H = 256,
        ut = new Uint8Array(B * H * 4),
        CB = 256,
        CH = 128,
        r = lagTilfeldig(909);
    for (let n = 0; n < 4; n++) {
        const bred = [112, 100, 114, 84][n],
            hoy = [80, 100, 56, 66][n],
            topper = [
                [-0.35, 0.7],
                [0.12, 1],
                [0.52, 0.55],
            ],
            dotter: [x: number, y: number, r: number, z: number][] = [];
        for (let i = 0; i < 90; i++) {
            const u = r() * 2 - 1,
                h =
                    Math.max(
                        ...topper.map(([c, t]) => t * Math.exp(-(((u - c) / 0.34) ** 2))),
                        0.18
                    ) *
                    (1 - Math.abs(u) ** 5),
                // Jevnt fordelt oppover, så ingen dott blir stående alene på toppen.
                v = Math.pow(((i % 10) + r()) / 10, 0.8) * h,
                rad = (8 + 17 * r()) * (1 - v * 0.3) * (1 - Math.abs(u) * 0.45);
            dotter.push([CB / 2 + u * (bred - 16), 5 + rad * 0.5 + v * (hoy - 18), rad, r() * 9]);
        }
        // Skyen som et landskap: hvor langt den buler ut mot deg i hvert punkt. Lyset regnes ut fra det.
        let z = new Float32Array(CB * CH);
        for (const [x, y, rad, dz] of dotter)
            for (let q = Math.max(0, Math.floor(y - rad)); q < Math.min(CH, y + rad); q++)
                for (let p = Math.max(0, Math.floor(x - rad)); p < Math.min(CB, x + rad); p++) {
                    const d = rad * rad - (p - x) ** 2 - (q - y) ** 2;
                    if (d <= 0) continue;
                    const k = q * CB + p,
                        ny = Math.sqrt(d) + dz,
                        m = Math.max(0, 1 - Math.abs(ny - z[k]) / 9);
                    // Myk overgang der to dotter møtes.
                    z[k] = Math.max(ny, z[k]) + m * m * 2.2;
                }
        // Snitt av de fire naboene, tre ganger. Kanten er tom og kan stå urørt.
        for (let n = 0; n < 3; n++) {
            const ny = new Float32Array(CB * CH);
            for (let q = 1; q < CH - 1; q++)
                for (let p = 1, k = q * CB + 1; p < CB - 1; p++, k++)
                    ny[k] = z[k] * 0.3 + (z[k - 1] + z[k + 1] + z[k - CB] + z[k + CB]) * 0.175;
            z = ny;
        }
        const v = (p: number, q: number) => z[klem(q, 0, CH - 1) * CB + klem(p, 0, CB - 1)];
        for (let q = 0; q < CH; q++)
            for (let p = 0; p < CB; p++) {
                const dx = (v(p + 1, q) - v(p - 1, q)) / 2,
                    dy = (v(p, q + 1) - v(p, q - 1)) / 2,
                    l = Math.hypot(dx, dy, 1.1),
                    nx = -dx / l,
                    ny = -dy / l,
                    nz = 1.1 / l,
                    // Mørkere nede i skyen og i søkkene mellom dottene.
                    dyp = 0.62 + 0.38 * jevn(q / hoy, 0, 0.75),
                    o = ((Math.floor(n / 2) ? 0 : 1) * CH + q) * B * 4 + ((n % 2) * CB + p) * 4,
                    lys = (x: number, y: number) =>
                        klem((0.5 + 0.5 * (nx * x + ny * y + nz * 0.35)) * dyp, 0, 1) * 255;
                ut[o] = lys(-0.85, 0.42);
                ut[o + 1] = lys(0, 0.95);
                ut[o + 2] = lys(0.85, 0.42);
                ut[o + 3] = klem(v(p, q) / 13, 0, 1) * jevn(q, 0, 15) * 255;
            }
    }
    skyen = new T.DataTexture(ut, B, H, T.RGBAFormat);
    skyen.colorSpace = T.NoColorSpace;
    skyen.minFilter = T.LinearMipmapLinearFilter;
    skyen.magFilter = T.LinearFilter;
    skyen.generateMipmaps = true;
    skyen.needsUpdate = true;
    return skyen;
};
