// Lyktehusene i Lyktestad: smale og høye, med etasjer som stikker ut over gata, et karnapp av farget glass og et
// lyktrom på taket. Ingen andre steder i landet er bygd slik. Veggene du støter borti, lages i nyby.ts.

import * as T from 'three';
import { lagTilfeldig } from '../regler/tall';
import type { Byhus } from '../regler/nyby';
import { ny, type Bygg } from './bygg';
import { K, TAKENE, skiltarm, tak } from './hus';
import { ball, stang } from './former';

const TRE = '#3a2a2c',
    STEINFOT = '#6d6674',
    LIST = '%#c79a4b',
    JERN = '%#2c2a33';
/** Mørke, fulle farger. Klokkeheim er lys puss og bindingsverk. */
export const LYKTEVEGG = ['#4a94ad', '#b85a6e', '#d99a4e', '#55a083', '#7a68b8', '#c9654a'];
const LYKTETAK = ['#2d5f63', '#3b3f6e', '#5f3553', '#2d5f63'];
/** Glasset i karnappene og lyktene. Det lyser hele kvelden. */
export const GLASS = {
    gull: ['*#c8791a', '*#dc9626', '*#b0620f'],
    rose: ['*#c8474a', '*#d0702c', '*#a83358'],
    sjo: ['*#25a0a8', '*#36b890', '*#2a78bc'],
    fiol: ['*#8a52d0', '*#b45cbc', '*#5c62d8'],
} as const;
const GLASSENE = Object.values(GLASS);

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
export const lyktefarge = (h: Byhus) => LYKTEVEGG[nr(h, LYKTEVEGG.length)];

/** Et vindu med bue, listverk i messing og varmt lys bak. Noen er mørke, for ikke alle er hjemme. */
const vindu = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    f: string,
    r = 0,
    fin = K.fin
) => {
    const c = Math.cos(r),
        s = Math.sin(r),
        q = (dx: number, dy: number, dz: number, a: number, e: number, d: number, g: string) =>
            b.boks(a, e, d, g, x + dx * c + dz * s, y + dy, z - dx * s + dz * c, 0, r);
    if (K.fin) q(0, 0, 0, w + 0.24, h + 0.24, 0.08, TRE);
    q(0, 0, 0.05, w, h, 0.06, f);
    if (!fin) return;
    q(0, h / 2 + 0.2, 0.1, w + 0.5, 0.14, 0.3, LIST);
    q(0, -h / 2 - 0.16, 0.12, w + 0.4, 0.12, 0.3, TRE);
    q(0, 0, 0.09, 0.05, h, 0.05, TRE);
    q(0, h * 0.16, 0.09, w, 0.05, 0.05, TRE);
};

/** Alt utenpå lyktehuset, i husets egne mål: fronten er mot +z, gulvet på 0. */
export const lyktepynt = (h: Byhus): Bygg => {
    const b = ny(),
        r = lagTilfeldig(nr(h, 9973) + 5),
        { l, b: br } = h,
        n = h.lykt!,
        H = h.h,
        etg = (H - 0.5) / n,
        front = br / 2,
        vf = lyktefarge(h),
        glass = GLASSENE[nr(h, 7) % 4],
        varm = GLASS.gull,
        takf = LYKTETAK[nr(h, 11) % 4],
        trinn = 0.3,
        ov = (e: number) => Math.min(3, e) * trinn;

    // Grunnetasjen av stein, med butikkvindu på hver side av døra.
    for (const s of [-1, 1]) {
        b.boks(0.5, etg, 0.5, STEINFOT, s * (l / 2 - 0.25), etg / 2, front + 0.02);
        if (h.aapen) continue;
        const w = l / 2 - 1.75;
        if (w > 0.7) {
            b.boks(w + 0.2, 0.9, 0.3, STEINFOT, s * (0.95 + w / 2 + 0.1), 0.45, front + 0.08);
            vindu(b, s * (0.95 + w / 2 + 0.1), 1.85, front + 0.03, w, 1.6, varm[nr(h, 3)]);
        }
    }
    if (h.aapen) for (const s of [-1, 1]) b.boks(0.26, 3.1, 0.2, TRE, s * 1.38, 1.55, front + 0.04);
    else {
        b.boks(1.5, 2.5, 0.12, TRE, 0, 1.25, front + 0.04);
        b.boks(1.15, 2.2, 0.1, LYKTEVEGG[nr(h, 5)], 0, 1.12, front + 0.09);
        b.boks(0.6, 0.55, 0.06, varm[1], 0, 1.7, front + 0.14);
        b.boks(1.8, 0.16, 1, STEINFOT, 0, 0.02, front + 0.5);
    }
    // Stripet duk over butikken.
    if (K.fin && !h.aapen) {
        const farger = [vf, '#e9d9bb'],
            m = Math.round(l / 0.62);
        for (let i = 0; i < m; i++)
            b.boks(
                l / m,
                0.07,
                1.25,
                farger[i % 2],
                ((i + 0.5) / m - 0.5) * l,
                3,
                front + 0.6,
                0.38
            );
    }

    // Etasjene stikker ut over gata, hver litt lenger enn den under.
    for (let e = 1; e < n; e++) {
        const y = e * etg,
            u = ov(e),
            z = front + u;
        b.boks(l, etg, u, vf, 0, y + etg / 2, front + u / 2);
        b.boks(l + 0.12, 0.3, 0.3, TRE, 0, y + 0.05, z + 0.02);
        if (K.fin)
            for (let i = 0; i < 5; i++)
                b.boks(0.2, 0.3, 0.5, TRE, (i / 4 - 0.5) * (l - 0.3), y - 0.2, z - 0.2);
        for (const s of [-1, 1]) {
            b.boks(0.24, etg, 0.24, TRE, s * (l / 2 - 0.1), y + etg / 2, z + 0.02);
            const w = Math.min(1.1, (l - 3) / 2 - 0.5);
            vindu(
                b,
                s * (1.45 + (l / 2 - 1.45) / 2),
                y + etg * 0.52,
                z + 0.04,
                w,
                1.75,
                r() < 0.22 ? '#2b3350' : varm[Math.floor(r() * 3)]
            );
            // På sida og bak ser du dem fra smugene.
            if (e % 2)
                vindu(
                    b,
                    s * (l / 2 + 0.03),
                    y + etg * 0.52,
                    -br * 0.15,
                    0.9,
                    1.5,
                    varm[1],
                    (s * Math.PI) / 2,
                    false
                );
        }
        if (e % 2 === 0)
            vindu(b, 0, y + etg * 0.52, -front - 0.03, 0.9, 1.5, varm[2], Math.PI, false);
    }
    // Karnappet: en søyle av farget glass fra andre etasje og opp til taket.
    {
        const z = front + ov(1) + 0.15,
            y0 = etg + 0.35,
            y1 = H - 0.1,
            ut = ov(n - 1) - ov(1),
            rader = K.fin ? Math.round((y1 - y0) / 0.82) : (n - 1) * 2,
            rh = (y1 - y0) / rader;
        for (let i = 0; i < rader; i++) {
            const y = y0 + (i + 0.5) * rh;
            for (const s of K.fin ? [-1, 0, 1] : [0]) {
                const f = glass[Math.floor(r() * 3)];
                b.boks(
                    K.fin ? 1.02 : 2,
                    rh * 0.93,
                    0.12,
                    f,
                    s * 0.86,
                    y,
                    z + ut + 0.75 - Math.abs(s) * 0.3,
                    0,
                    s * 0.68
                );
            }
            if (K.fin) b.boks(2.5, 0.08, 0.9, LIST, 0, y - rh / 2, z + ut + 0.33);
        }
        b.boks(1.9, y1 - y0, 0.9, TRE, 0, (y0 + y1) / 2, z + ut + 0.1);
        if (K.fin)
            for (const s of [-1.26, -0.44, 0.44, 1.26])
                b.boks(
                    0.09,
                    y1 - y0,
                    0.09,
                    LIST,
                    s,
                    (y0 + y1) / 2,
                    z + ut + (Math.abs(s) > 1 ? 0.3 : 0.76)
                );
        kloss4(b, [0.3, 0.2], [2.5, 1.4], 0.9, TRE, 0, y0 - 0.95, z + ut + 0.15);
        kloss4(b, [2.8, 1.7], [0.2, 0.2], 1.7, '%#3f8a80', 0, y1, z + ut + 0.2);
    }

    // Taket. Tre slag, så rekka av tak blir takkete mot himmelen.
    const u = ov(n - 1),
        L = l + 0.5,
        B = br + u + 0.6,
        zc = u / 2,
        slag = nr(h, 13) % 3;
    b.boks(L, 0.35, B, TRE, 0, H + 0.1, zc);
    if (slag === 1 && l > 5.5) {
        // Bratt gavl mot gata, trappet, med et rundt vindu av glass.
        const hh = l * 0.95;
        tak(b, {
            l: B,
            b: L + 0.3,
            h: hh,
            y: H + 0.25,
            z: zc,
            ry: Math.PI / 2,
            f: TAKENE[nr(h, 2) ? 'bla' : 'plomme'],
        });
        for (const s of [1, -1]) {
            const z = zc + s * (B / 2 - 0.25),
                m = 6;
            for (let i = 0; i < m; i++)
                b.boks(
                    L * (1 - i / m) + 0.25,
                    hh / m + 0.14,
                    0.4,
                    i % 2 ? vf : vf,
                    0,
                    H + 0.25 + ((i + 0.5) * hh) / m,
                    z
                );
            b.ror(0.85, 0.85, 0.5, 8, TRE, 0, H + hh * 0.36, z + s * 0.05, Math.PI / 2);
            b.ror(0.68, 0.68, 0.62, 8, glass[1], 0, H + hh * 0.36, z + s * 0.05, Math.PI / 2);
        }
        papirlykt(b, 0, H + hh + 2.1, zc + B / 2 - 0.25, 1, varm[1]);
        b.boks(0.1, 1.2, 0.1, JERN, 0, H + hh + 0.8, zc + B / 2 - 0.25);
    } else {
        // Spir med svai, og et lyktrom høyt oppe.
        const s0 = slag ? 0.5 : 0.62,
            h1 = slag ? 1.5 : 2.6,
            w1 = L * s0,
            d1 = B * s0;
        kloss4(b, [L + 0.5, B + 0.5], [L * 0.82, B * 0.82], 0.8, takf, 0, H + 0.25, zc);
        kloss4(b, [L * 0.82, B * 0.82], [w1, d1], h1, takf, 0, H + 1.05, zc);
        const y = H + 1.05 + h1,
            w = Math.min(w1, d1, 3.4),
            hr = slag ? 2.6 : 2;
        b.boks(w1 + 0.4, 0.2, d1 + 0.4, LIST, 0, y, zc);
        b.boks(w - 0.35, hr, w - 0.35, glass[nr(h, 3)], 0, y + hr / 2, zc);
        for (const p of [-1, 1])
            for (const q of [-1, 1])
                b.boks(
                    0.24,
                    hr,
                    0.24,
                    TRE,
                    (p * w) / 2 - p * 0.12,
                    y + hr / 2,
                    zc + (q * w) / 2 - q * 0.12
                );
        if (K.fin)
            for (const t of [0.33, 0.67]) b.boks(w - 0.2, 0.08, w - 0.2, TRE, 0, y + hr * t, zc);
        kloss4(b, [w + 1, w + 1], [w * 0.45, w * 0.45], 1.1, '%#3f8a80', 0, y + hr, zc);
        kloss4(
            b,
            [w * 0.45, w * 0.45],
            [0.08, 0.08],
            slag ? 2.2 : 4.2,
            '%#3f8a80',
            0,
            y + hr + 1.1,
            zc
        );
        if (K.fin) ball(b, 0.22, LIST, 0, y + hr + (slag ? 3.3 : 5.3), zc, 0, 0, 0, 1, 0);
        // Kvister med lys i det nederste taket.
        if (!slag)
            for (const s of [1, -1])
                (kloss4(b, [1.3, 1.2], [1.3, 1.2], 1.2, vf, 0, H + 0.9, zc + s * (B / 2 - 1)),
                    b.boks(0.8, 0.8, 0.1, varm[1], 0, H + 1.5, zc + s * (B / 2 - 0.36)),
                    kloss4(b, [1.8, 1.7], [0.1, 1.7], 0.9, takf, 0, H + 2.1, zc + s * (B / 2 - 1)));
    }
    // En lykt på en arm ut over gata.
    const arm = r() < 0.5 ? -1 : 1,
        ay = etg * 2 - 0.5;
    stang(
        b,
        [arm * (l / 2 - 0.5), ay, front + ov(1)],
        [arm * (l / 2 - 0.5), ay + 0.25, front + 2.3],
        0.06,
        0.05,
        JERN,
        4
    );
    papirlykt(b, arm * (l / 2 - 0.5), ay + 0.2, front + 2.2, 0.8, glass[0]);
    if (h.navn === 'Vertshuset')
        skiltarm(b, 2.2, 4.1, front, '#f6d98a', (q, x, y, z) => {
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
        skiltarm(b, 2.2, 4.1, front, '#dfe7f2', (q, x, y, z) => {
            q.ror(0.28, 0.28, 0.2, 14, '#ffcf5a', x, y, z, 0, 0, Math.PI / 2);
        });
    return b;
};
