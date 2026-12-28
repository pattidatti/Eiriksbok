// Gjør delene eleven drar opp om til steiner, og finner ut hvor flater møtes. Ingen DOM.

import type { Del, Poly, Punkt } from './typer';

/** Tykkelsen veggene på brettet har fra før. */
export const VEGG = 0.8;

const pluss = (p: Punkt, q: Punkt, k = 1): Punkt => ({ x: p.x + q.x * k, y: p.y + q.y * k });
export const avstand = (p: Punkt, q: Punkt) => Math.hypot(p.x - q.x, p.y - q.y);
const enhet = (p: Punkt): Punkt => {
    const l = Math.hypot(p.x, p.y) || 1;
    return { x: p.x / l, y: p.y / l };
};

/** Alltid fra venstre mot høyre (eller nedenfra), så «opp» betyr det samme hver gang. */
const ordnet = (d: Del): [Punkt, Punkt] => {
    const dx = d.b.x - d.a.x;
    return dx > 1e-6 || (Math.abs(dx) <= 1e-6 && d.b.y >= d.a.y) ? [d.a, d.b] : [d.b, d.a];
};

export const loddrett = (d: Del) => Math.abs(d.b.x - d.a.x) < 0.15 * Math.abs(d.b.y - d.a.y);

/** Punktet s (0-1) på streken eleven drog, og retningen der. */
export const paaStreken = (d: Del, s: number): { p: Punkt; tangent: Punkt; normal: Punkt } => {
    const [a, b] = ordnet(d);
    const korde = { x: b.x - a.x, y: b.y - a.y };
    const u = enhet(korde);
    const opp = { x: -u.y, y: u.x };
    const tangent = enhet(pluss(korde, opp, 4 * d.bue * (1 - 2 * s)));
    return {
        p: pluss(pluss(a, korde, s), opp, 4 * d.bue * s * (1 - s)),
        tangent,
        normal: { x: -tangent.y, y: tangent.x },
    };
};

/** Et snitt på tvers av delen: undersiden, oversiden og retningen langs delen. */
interface Snitt {
    under: Punkt;
    over: Punkt;
    tangent: Punkt;
}

const snitt = (d: Del, s: number): Snitt => {
    const { p, tangent, normal } = paaStreken(d, s);
    const [a, b] = ordnet(d);
    // Streken er undersiden av en liggende stein, men midten av en vegg.
    const loft = (d.t / 2) * Math.abs(enhet({ x: b.x - a.x, y: b.y - a.y }).x);
    const midt = pluss(p, normal, loft);
    midt.x += (d.fast ?? 0) * ((d.t - (d.t0 ?? VEGG)) / 2);
    return {
        under: pluss(midt, normal, -d.t / 2),
        over: pluss(midt, normal, d.t / 2),
        tangent,
    };
};

export interface Oppdelt {
    snitt: Snitt[];
    steiner: Poly[];
}

/** Deler en del i steiner med like lange sider. Fugene står på tvers, som i en ekte bue. */
export const delOpp = (d: Del): Oppdelt => {
    const N = 60;
    const lengder = [0];
    for (let i = 1; i <= N; i++) {
        lengder.push(
            lengder[i - 1] + avstand(paaStreken(d, (i - 1) / N).p, paaStreken(d, i / N).p)
        );
    }
    const lengde = lengder[N];
    const antall = Math.max(2, Math.round(lengde / Math.min(0.8, Math.max(0.5, d.t * 0.9))));
    const alle: Snitt[] = [];
    let j = 0;
    for (let i = 0; i <= antall; i++) {
        const maal = (lengde * i) / antall;
        while (j < N - 1 && lengder[j + 1] < maal) j++;
        const rest = (maal - lengder[j]) / (lengder[j + 1] - lengder[j] || 1);
        alle.push(snitt(d, Math.min(1, (j + rest) / N)));
    }
    return {
        snitt: alle,
        steiner: alle
            .slice(1)
            .map((s, i) => [alle[i].under, s.under, s.over, alle[i].over].map((p) => ({ ...p }))),
    };
};

export const areal = (p: Poly) => {
    let sum = 0;
    for (let i = 0; i < p.length; i++) {
        const q = p[(i + 1) % p.length];
        sum += p[i].x * q.y - q.x * p[i].y;
    }
    return sum / 2;
};

export const tyngdepunkt = (p: Poly): Punkt => {
    let x = 0;
    let y = 0;
    let sum = 0;
    for (let i = 0; i < p.length; i++) {
        const q = p[(i + 1) % p.length];
        const k = p[i].x * q.y - q.x * p[i].y;
        x += (p[i].x + q.x) * k;
        y += (p[i].y + q.y) * k;
        sum += k;
    }
    return { x: x / (3 * sum), y: y / (3 * sum) };
};

const steinI = (d: Del) => delOpp(d).steiner.reduce((s, p) => s + Math.abs(areal(p)), 0);

/** Hvor mye stein en del bruker. Det som sto der fra før, er gratis. */
export const steinbruk = (d: Del) =>
    d.laast ? 0 : d.t0 ? Math.max(0, steinI(d) - steinI({ ...d, t: d.t0 })) : steinI(d);

export const innenfor = (poly: Poly, p: Punkt) => {
    for (let i = 0; i < poly.length; i++) {
        const a = poly[i];
        const b = poly[(i + 1) % poly.length];
        if ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) < 0) return false;
    }
    return true;
};

/** Nærmeste punkt på omrisset, med normalen ut av flata. Avstanden er negativ innenfor. */
export const naermestPaa = (poly: Poly, p: Punkt) => {
    let best = { d: Infinity, p, n: { x: 0, y: 1 } };
    for (let i = 0; i < poly.length; i++) {
        const a = poly[i];
        const b = poly[(i + 1) % poly.length];
        const ab = { x: b.x - a.x, y: b.y - a.y };
        const l2 = ab.x * ab.x + ab.y * ab.y;
        if (l2 < 1e-9) continue;
        const k = Math.min(1, Math.max(0, ((p.x - a.x) * ab.x + (p.y - a.y) * ab.y) / l2));
        const q = pluss(a, ab, k);
        const d = avstand(p, q);
        if (d < best.d) best = { d, p: q, n: enhet({ x: ab.y, y: -ab.x }) };
    }
    return innenfor(poly, p) ? { ...best, d: -best.d } : best;
};

/** Høyeste flate i polygonet ved en gitt x, eller null når det ikke er der. */
export const toppVed = (poly: Poly, x: number): number | null => {
    let topp: number | null = null;
    for (let i = 0; i < poly.length; i++) {
        const a = poly[i];
        const b = poly[(i + 1) % poly.length];
        if ((a.x - x) * (b.x - x) > 0 || Math.abs(a.x - b.x) < 1e-9) continue;
        const y = a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y);
        if (topp === null || y > topp) topp = y;
    }
    return topp;
};

export interface Flate {
    /** Fra a mot b. */
    n: Punkt;
    punkter: { p: Punkt; dybde: number }[];
}

/** Der to steiner tar borti hverandre: retningen og opptil to punkter. Negativ dybde er en glipe. */
export const beroring = (a: Poly, b: Poly, glipe: number): Flate | null => {
    let beste = -Infinity;
    let ref = a;
    let annen = b;
    let kant = 0;
    let snudd = false;
    for (let runde = 0; runde < 2; runde++) {
        const p = runde ? b : a;
        const q = runde ? a : b;
        for (let i = 0; i < p.length; i++) {
            const u = p[i];
            const v = p[(i + 1) % p.length];
            const l = Math.hypot(v.x - u.x, v.y - u.y);
            if (l < 1e-6) continue;
            const nx = (v.y - u.y) / l;
            const ny = (u.x - v.x) / l;
            let minst = Infinity;
            for (const w of q) minst = Math.min(minst, (w.x - u.x) * nx + (w.y - u.y) * ny);
            if (minst > glipe) return null;
            // Litt fordel til den første, så retningen ikke flimrer.
            if (minst > beste + (runde ? 1e-4 : 0)) {
                beste = minst;
                ref = p;
                annen = q;
                kant = i;
                snudd = runde === 1;
            }
        }
    }
    const u = ref[kant];
    const v = ref[(kant + 1) % ref.length];
    const lengde = Math.hypot(v.x - u.x, v.y - u.y);
    const tx = (v.x - u.x) / lengde;
    const ty = (v.y - u.y) / lengde;
    const nx = ty;
    const ny = -tx;
    // Kanten på den andre steinen som peker mest imot.
    let mot = 0;
    let minst = Infinity;
    for (let i = 0; i < annen.length; i++) {
        const p = annen[i];
        const q = annen[(i + 1) % annen.length];
        const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        const k = ((q.y - p.y) * nx + (p.x - q.x) * ny) / l;
        if (k < minst) {
            minst = k;
            mot = i;
        }
    }
    const p = annen[mot];
    const q = annen[(mot + 1) % annen.length];
    const sp = (p.x - u.x) * tx + (p.y - u.y) * ty;
    const sq = (q.x - u.x) * tx + (q.y - u.y) * ty;
    const fra = Math.max(0, Math.min(sp, sq));
    const til = Math.min(lengde, Math.max(sp, sq));
    if (til - fra < 1e-4) return null;
    const punkter: Flate['punkter'] = [];
    for (const s of [fra, til]) {
        const k = Math.abs(sq - sp) < 1e-9 ? 0 : (s - sp) / (sq - sp);
        const w = { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k };
        const dybde = -((w.x - u.x) * nx + (w.y - u.y) * ny);
        if (dybde > -glipe) punkter.push({ p: w, dybde });
    }
    if (!punkter.length) return null;
    return { n: snudd ? { x: -nx, y: -ny } : { x: nx, y: ny }, punkter };
};

/** Høyden på bakken ved x, eller null over elva. */
export const underlagPoly = (bakke: Poly[], x: number): number | null => {
    for (const b of bakke) {
        const y = toppVed(b, x);
        if (y !== null) return y;
    }
    return null;
};
