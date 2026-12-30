// Lager en enklere form av en som er for tung til å tegnes langt unna.

import * as T from 'three';

/**
 * Den enkle utgaven: hjørner som ligger tett, slås sammen til ett, og fargene blandes slik øyet
 * uansett gjør på den avstanden. Rutene vokser til det er få nok trekanter igjen.
 */
export const forenkle = (g: T.BufferGeometry, flest: number): T.BufferGeometry => {
    const p = g.attributes.position.array as Float32Array,
        n = g.attributes.normal.array as Float32Array,
        c = g.attributes.color.array as Float32Array,
        t = g.attributes.tint.array as Float32Array,
        antall = p.length / 3,
        lav = [1e9, 1e9, 1e9],
        hoy = [-1e9, -1e9, -1e9];
    if (antall / 3 <= flest) return g.clone();
    for (let i = 0; i < p.length; i++) {
        lav[i % 3] = Math.min(lav[i % 3], p[i]);
        hoy[i % 3] = Math.max(hoy[i % 3], p[i]);
    }
    const midt = lav.map((v, i) => (v + hoy[i]) / 2),
        rute = new Int32Array(antall);
    type Punkt = { v: number; p: number[]; n: number[]; c: number[]; ut: number[]; d: number };
    let punkter: Punkt[] = [],
        flater: number[] = [];
    for (let str = Math.hypot(...hoy.map((v, i) => v - lav[i])) / 32; ; str *= 1.12) {
        const nr = new Map<number, number>(),
            sett = new Set<string>();
        punkter = [];
        flater = [];
        for (let i = 0; i < antall; i++) {
            // Det som lyser, blandes ikke med det som ikke gjør det.
            const k =
                (Math.floor((p[i * 3] - lav[0]) / str) * 512 +
                    Math.floor((p[i * 3 + 1] - lav[1]) / str)) *
                    512 +
                Math.floor((p[i * 3 + 2] - lav[2]) / str) +
                (t[i] < -0.5 ? 1 << 28 : 0);
            let q = nr.get(k);
            if (q === undefined) nr.set(k, (q = nr.size));
            rute[i] = q;
        }
        for (let i = 0; i < antall; i += 3) {
            const [a, b, d] = [rute[i], rute[i + 1], rute[i + 2]];
            if (a === b || b === d || a === d) continue;
            const navn = [a, b, d].sort((x, y) => x - y).join();
            if (sett.has(navn)) continue;
            sett.add(navn);
            flater.push(i);
        }
        if (flater.length > flest) continue;
        for (let i = 0; i < nr.size; i++)
            punkter.push({ v: 0, p: [0, 0, 0], n: [0, 0, 0], c: [0, 0, 0], ut: [0, 0, 0], d: -1 });
        break;
    }
    for (let i = 0; i < antall; i += 3) {
        // Store flater bestemmer mest over fargen.
        const [ax, ay, az] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]],
            [bx, by, bz] = [p[i * 3 + 3] - ax, p[i * 3 + 4] - ay, p[i * 3 + 5] - az],
            [cx, cy, cz] = [p[i * 3 + 6] - ax, p[i * 3 + 7] - ay, p[i * 3 + 8] - az],
            v = Math.hypot(by * cz - bz * cy, bz * cx - bx * cz, bx * cy - by * cx) + 1e-7;
        for (let h = i; h < i + 3; h++) {
            const q = punkter[rute[h]];
            let d = 0;
            q.v += v;
            for (let k = 0; k < 3; k++) {
                q.p[k] += p[h * 3 + k] * v;
                q.n[k] += n[h * 3 + k] * v;
                q.c[k] += c[h * 3 + k] * v;
                d += (p[h * 3 + k] - midt[k]) ** 2;
            }
            if (d > q.d) {
                q.d = d;
                for (let k = 0; k < 3; k++) q.ut[k] = p[h * 3 + k];
            }
        }
    }
    const P: number[] = [],
        N: number[] = [],
        C: number[] = [],
        L: number[] = [],
        // Hvilket hjørne hvert nye hjørne kommer fra.
        fra: number[] = [];
    for (const i of flater) {
        const h = [i, i + 1, i + 2].map((k) => punkter[rute[k]]),
            // Spissene får være med ut, ellers krymper tingen.
            s = h.map((q) => q.p.map((x, k) => (x / q.v) * 0.45 + q.ut[k] * 0.55)),
            u = s[1].map((x, k) => x - s[0][k]),
            w = s[2].map((x, k) => x - s[0][k]),
            f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
            l = Math.hypot(...f) || 1,
            for_ = [0, 1, 2].reduce((a, k) => a + f[k] * (n[i * 3 + k] + n[i * 3 + 3 + k]), 0) < 0,
            snu = for_ ? -1 : 1;
        for (const k of for_ ? [0, 2, 1] : [0, 1, 2]) {
            const q = h[k],
                nl = Math.hypot(...q.n) || 1,
                e = q.n.map((x, j) => x / nl + ((snu * f[j]) / l) * 0.6),
                el = Math.hypot(...e) || 1;
            P.push(...s[k]);
            N.push(...e.map((x) => x / el));
            // Mest av sin egen farge, så striper og bånd holder seg skarpe.
            C.push(...q.c.map((x, j) => (x / q.v) * 0.35 + c[i * 3 + j] * 0.65));
            L.push(t[i]);
            fra.push(i + k);
        }
    }
    const ut = new T.BufferGeometry();
    ut.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    ut.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    ut.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    ut.setAttribute('tint', new T.Float32BufferAttribute(L, 1));
    // Alt annet, som beina i et skjelett, følger med fra det gamle hjørnet.
    for (const navn in g.attributes) {
        if (ut.hasAttribute(navn)) continue;
        const a = g.attributes[navn] as T.BufferAttribute,
            l = new (a.array.constructor as Float32ArrayConstructor)(fra.length * a.itemSize);
        fra.forEach((i, nr) => {
            for (let k = 0; k < a.itemSize; k++)
                l[nr * a.itemSize + k] = a.array[i * a.itemSize + k];
        });
        ut.setAttribute(navn, new T.BufferAttribute(l, a.itemSize));
    }
    return ut;
};
