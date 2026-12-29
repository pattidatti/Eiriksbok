// Bladene i de røffe stilene: samme ark og samme fire celler som i tegninger.ts, men med små blader
// på kvister, luft imellom og ujevne kanter. Granbaret er tegnet som ei hel grein sett ovenfra.

import * as T from 'three';
import { kvalitet } from './bygg';
import { klem, lagTilfeldig, type Tilfeldig } from '../regler/tall';

type G = CanvasRenderingContext2D;
const graa = (l: number, a = 1) => {
    const v = Math.round(klem(l, 0, 1) * 255);
    return `rgba(${v},${v},${v},${a})`;
};
const strek = (g: G, x0: number, y0: number, x1: number, y1: number, b: number, l: number) => {
    g.strokeStyle = graa(l);
    g.lineWidth = b;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
};
const blad = (g: G, x: number, y: number, l: number, b: number, r: number, lys: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.fillStyle = graa(lys);
    g.beginPath();
    g.moveTo(-l * 0.5, 0);
    g.quadraticCurveTo(-l * 0.05, -b, l * 0.5, 0);
    g.quadraticCurveTo(-l * 0.05, b, -l * 0.5, 0);
    g.fill();
    g.fillStyle = graa(lys + 0.13, 0.7);
    g.beginPath();
    g.moveTo(-l * 0.5, 0);
    g.quadraticCurveTo(-l * 0.05, -b, l * 0.5, 0);
    g.fill();
    g.restore();
};
/** Kvister fra midten og utover, med blader på begge sider. */
const kvister = (
    g: G,
    r: Tilfeldig,
    c: number,
    o: { n: number; blad: number; l: number; b: number; fyll: number; heng?: number }
) => {
    const m = c / 2,
        s = c / 256,
        lag: { x: number; y: number; r: number; l: number; b: number; v: number }[] = [];
    // Mørkt og tett innerst, så himmelen ikke skinner gjennom midten.
    for (let i = 0; i < o.fyll; i++) {
        const a = r() * 6.283,
            d = Math.sqrt(r()) * m * 0.55;
        blad(
            g,
            m + Math.cos(a) * d,
            m + Math.sin(a) * d,
            o.l * s * 1.5,
            o.b * s * 1.5,
            r() * 6.283,
            0.26 + r() * 0.1
        );
    }
    for (let i = 0; i < o.n; i++) {
        // Kvistene begynner spredt og peker litt hver sin vei, så klyngen ikke ser ut som en stjerne.
        const a = (i / o.n) * 6.283 + r() * 0.7,
            fra = Math.sqrt(r()) * m * 0.42,
            lengde = m * (0.42 + r() * 0.36),
            bue = (r() - 0.5) * 1.6;
        let x = m + Math.cos(a) * fra,
            y = m + Math.sin(a) * fra,
            v = a + (r() - 0.5) * 1.5;
        const steg = 14;
        for (let k = 0; k < steg; k++) {
            const nx = x + (Math.cos(v) * lengde) / steg,
                ny = y + (Math.sin(v) * lengde) / steg + (o.heng ?? 0) * s * k * 0.3;
            strek(g, x, y, nx, ny, (2.2 - k * 0.12) * s, 0.3);
            x = nx;
            y = ny;
            v += bue / steg;
            for (let q = 0; q < o.blad; q++) {
                const side = r() < 0.5 ? -1 : 1,
                    br = v + side * (0.5 + r() * 0.9),
                    l = o.l * s * (0.65 + r() * 0.6),
                    px = x + Math.cos(br) * l * 0.6,
                    py = y + Math.sin(br) * l * 0.6;
                if (Math.hypot(px - m, py - m) > m - l * 0.55) continue;
                lag.push({ x: px, y: py, r: br, l, b: o.b * s * (0.75 + r() * 0.5), v: r() });
            }
        }
    }
    lag.sort((p, q) => p.v - p.y / c - (q.v - q.y / c));
    lag.forEach((q, i) =>
        blad(g, q.x, q.y, q.l, q.b, q.r, 0.36 + (i / lag.length) * 0.42 + (q.v - 0.5) * 0.16)
    );
};
/** Ei grangrein. Festet til stammen er øverst i cella, og tuppen er nederst. */
const grangrein = (g: G, r: Tilfeldig, c: number) => {
    const m = c / 2,
        s = c / 256,
        nal = (x0: number, y0: number, x1: number, y1: number, tett: number, lys: number) => {
            const l = Math.hypot(x1 - x0, y1 - y0),
                a = Math.atan2(y1 - y0, x1 - x0),
                n = Math.floor(l / (1.35 * s));
            strek(g, x0, y0, x1, y1, 2.4 * s, 0.26);
            for (let i = 0; i < n; i++) {
                const t = i / n,
                    x = x0 + (x1 - x0) * t,
                    y = y0 + (y1 - y0) * t,
                    h = tett * s * (1 - t * 0.45) * (0.75 + r() * 0.5);
                for (const q of [-1, 1]) {
                    const v = a + q * (0.72 + r() * 0.35);
                    strek(
                        g,
                        x,
                        y,
                        x + Math.cos(v) * h,
                        y + Math.sin(v) * h,
                        1.5 * s,
                        lys + r() * 0.26 + t * 0.2
                    );
                }
            }
        };
    g.lineCap = 'round';
    for (let lag = 0; lag < 2; lag++)
        for (let i = 0; i < 15; i++) {
            const t = i / 15,
                y = (0.03 + t * 0.86) * c,
                // Bredest en tredel ut, smal i tuppen.
                bred =
                    m * 0.92 * Math.sin(Math.min(1, t * 1.7 + 0.32) * 1.571) * (1 - t * t * 0.72);
            for (const q of [-1, 1]) {
                const b = bred * (0.72 + r() * 0.32);
                nal(m, y, m + q * b, y + b * (0.5 + r() * 0.22), 13, lag ? 0.42 : 0.24);
            }
        }
    nal(m, 0, m, c * 0.985, 14, 0.5);
};
let ark: T.DataTexture | null = null;
export const barkark = () => {
    if (ark) return ark;
    const A = kvalitet.hoy ? 1024 : 512,
        C = A / 2,
        el = document.createElement('canvas');
    el.width = el.height = A;
    const g = el.getContext('2d', { willReadFrequently: true })!,
        celle = (n: number, f: (r: Tilfeldig) => void) => {
            g.save();
            g.beginPath();
            g.rect((n % 2) * C, Math.floor(n / 2) * C, C, C);
            g.clip();
            g.translate((n % 2) * C, Math.floor(n / 2) * C);
            f(lagTilfeldig(900 + n));
            g.restore();
        };
    celle(0, (r) => kvister(g, r, C, { n: 17, blad: 7, l: 13.5, b: 5, fyll: 150 }));
    celle(1, (r) => kvister(g, r, C, { n: 15, blad: 7, l: 9.5, b: 3.6, fyll: 150, heng: 0.5 }));
    celle(2, (r) => grangrein(g, r, C));
    celle(3, (r) => kvister(g, r, C, { n: 14, blad: 6, l: 17, b: 3.4, fyll: 90, heng: 1.4 }));
    const k = A * 0.0274;
    g.fillStyle = '#fff';
    g.fillRect(A - k, A - k, k, k);
    const d = g.getImageData(0, 0, A, A).data,
        ut = new Uint8Array(A * A * 4);
    for (let y = 0; y < A; y++)
        for (let x = 0; x < A; x++) {
            const i = (y * A + x) * 4,
                o = ((A - 1 - y) * A + x) * 4,
                a = d[i + 3];
            for (let q = 0; q < 3; q++) ut[o + q] = a > 40 ? d[i + q] : 120;
            ut[o + 3] = a;
        }
    ark = new T.DataTexture(ut, A, A, T.RGBAFormat);
    ark.colorSpace = T.NoColorSpace;
    ark.generateMipmaps = true;
    ark.minFilter = T.LinearMipmapLinearFilter;
    ark.magFilter = T.LinearFilter;
    ark.anisotropy = kvalitet.hoy ? 4 : 1;
    ark.needsUpdate = true;
    return ark;
};
