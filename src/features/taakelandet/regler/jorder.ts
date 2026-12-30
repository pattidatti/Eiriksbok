// Jordene rundt byen: åkrer og blomstermarker i mange farger, med steingjerder, trerekker og alleer
// imellom. De gjør landet vakkert ovenfra, for dette er det første du flyr over. Regnes ut likt for alle.

import { FUNNSLAG, funnRundt } from './funn';
import { GARDER, GARDSRAD } from './gardene';
import { GRUVERAD } from './gruver';
import { BYRADIUS, LEIRTAKET, UTKIKKEN, elvVed, hoyde, landIPunkt, linjene, veiVed } from './kart';
import { tjernVed } from './former';
import { KNAUSEN } from './malm';
import type { Vekst } from './natur';
import { ENGA, FASTE, RUTE, apent, ledig, linjeavstand, tetthetI } from './skog';
import { jevn, rutetall } from './tall';

export type Vokster =
    | 'korn'
    | 'havre'
    | 'raps'
    | 'lavendel'
    | 'klover'
    | 'bar'
    | 'ployd'
    /** Gress som er slått og rullet sammen til baller. */
    | 'slaatt'
    /** Små frukttrær på rekke og rad. */
    | 'hage';
/** Så langt fra byen er det jorder, i meter. */
export const JORDRAND = 336;
/** En åker er omtrent så lang og så bred. Rutenettet er dreid litt, så kantene ikke går rett nord. */
const LANG = 60,
    BRED = 44,
    VRI = 0.32,
    CV = Math.cos(VRI),
    SV = Math.sin(VRI);
// Rekkefølgen gjør at to like åkrer nesten aldri ligger inntil hverandre.
// prettier-ignore
const SORTER: Vokster[] = ['korn', 'slaatt', 'lavendel', 'havre', 'ployd', 'klover', 'korn', 'bar', 'raps', 'slaatt', 'hage'];

export type Lapp = {
    x: number;
    z: number;
    /** Null der det er vanlig eng. */
    slag: Vokster | null;
    /** Retningen radene går i. */
    r: number;
    nr: number;
};
const lapper = new Map<number, Lapp>(),
    w = new Float32Array(6),
    tj = { d: 0, y: 0 };

/* ---------- hvor det kan dyrkes ---------- */
// Alt regnes ut i et rutenett første gang noen spør, og jevnes ut imellom. Det sparer mye tid.
const STEG = 6,
    HALV = Math.ceil(JORDRAND / STEG) + 2,
    NN = HALV * 2 + 1,
    /** Høyden i punktet, hvor mange meter det er til nærmeste hinder, og hvor god jorda er. */
    hoyder = new Float32Array(NN * NN).fill(NaN),
    fritt = new Float32Array(NN * NN).fill(NaN),
    god = new Float32Array(NN * NN);
const hoydeI = (i: number, j: number) => {
    const k = j * NN + i;
    if (Number.isNaN(hoyder[k])) hoyder[k] = hoyde((i - HALV) * STEG, (j - HALV) * STEG);
    return hoyder[k];
};
const regnUt = (i: number, j: number, k: number) => {
    const x = (i - HALV) * STEG,
        z = (j - HALV) * STEG,
        by = Math.hypot(x, z);
    god[k] = 0;
    // Veier, vann, byen og stedene: så langt er det til kanten av det nærmeste.
    const v = veiVed(x, z),
        e = elvVed(x, z);
    let d = Math.min(
        by - BYRADIUS - 8,
        JORDRAND - 8 - by,
        Math.hypot(x - ENGA.x, z - ENGA.z) - 39,
        Math.hypot(x - UTKIKKEN.x, z - UTKIKKEN.z) - 40,
        Math.hypot(x - LEIRTAKET.x, z - LEIRTAKET.z) - 23,
        Math.hypot(x - KNAUSEN.x, z - KNAUSEN.z) - GRUVERAD - 1,
        v.d - (v.bred < 2 ? 3.6 : 5.2),
        e.d - e.bred - 8
    );
    for (const [kx, kz] of FASTE) d = Math.min(d, Math.hypot(x - kx, z - kz) - 25);
    for (const g of GARDER) d = Math.min(d, Math.hypot(x - g.x, z - g.z) - GARDSRAD - 3);
    fritt[k] = d;
    if (d < -STEG * 1.5) return;
    landIPunkt(x, z, w);
    if (w[0] < 0.75) return;
    const h = hoydeI(i, j);
    if (h < 3) return;
    const bratt =
            i > 0 && j > 0 && i < NN - 1 && j < NN - 1
                ? Math.hypot(
                      hoydeI(i + 1, j) - hoydeI(i - 1, j),
                      hoydeI(i, j + 1) - hoydeI(i, j - 1)
                  ) /
                  (2 * STEG)
                : 1,
        t =
            (1 - jevn(bratt, 0.18, 0.3)) *
            (1 - jevn(tetthetI(w, x, z, h) * apent(x, z), 0.16, 0.34));
    if (t < 0.01) return;
    d = Math.min(d, tjernVed(x, z, tj).d - 6);
    for (const f of funnRundt(x, z, 22))
        d = Math.min(d, Math.hypot(x - f.x, z - f.z) - FUNNSLAG[f.slag].rad - 1.5);
    fritt[k] = d;
    god[k] = t;
};
/** Hvor godt stedet egner seg til åker, 0-1. Veier, vann, skog, bratte bakker og steder går foran. */
export const dyrkbart = (x: number, z: number) => {
    const u = x / STEG + HALV,
        v = z / STEG + HALV,
        i = Math.floor(u),
        j = Math.floor(v);
    if (i < 0 || j < 0 || i >= NN - 1 || j >= NN - 1) return 0;
    const k = j * NN + i;
    for (let q = 0; q < 4; q++) {
        const n = k + (q & 1) + (q >> 1) * NN;
        if (Number.isNaN(fritt[n])) regnUt(i + (q & 1), j + (q >> 1), n);
    }
    const a = u - i,
        b = v - j,
        mellom = (l: Float32Array) =>
            (l[k] * (1 - a) + l[k + 1] * a) * (1 - b) +
            (l[k + NN] * (1 - a) + l[k + NN + 1] * a) * b;
    const t = mellom(god);
    return t < 0.01 ? 0 : t * jevn(mellom(fritt), 0, 1.6);
};
const lagLapp = (i: number, j: number): Lapp => {
    const u = (i + 0.5 + (rutetall(i, j, 71) - 0.5) * 0.5) * LANG,
        v = (j + 0.5 + (rutetall(i, j, 72) - 0.5) * 0.5) * BRED,
        x = u * CV - v * SV,
        z = u * SV + v * CV,
        nr = i * 4 + j * 3 + Math.floor(rutetall(i, j, 73) * 2),
        // Lenger ute er det mer vanlig eng mellom åkrene.
        eng = rutetall(i, j, 74) < 0.1 + 0.35 * jevn(Math.hypot(x, z), 210, 320);
    let snitt = 0;
    if (!eng)
        for (let k = 0; k < 7; k++)
            snitt +=
                dyrkbart(
                    x + (k ? Math.sin(k * 1.047) * 14 : 0),
                    z + (k ? Math.cos(k * 1.047) * 14 : 0)
                ) / 7;
    return {
        x,
        z,
        slag: snitt > 0.42 ? SORTER[((nr % 11) + 11) % 11] : null,
        // Radene følger den lange sida, men ikke helt likt på hvert jorde.
        r:
            Math.PI / 2 -
            VRI +
            (rutetall(i, j, 75) - 0.5) * 0.5 +
            (rutetall(i, j, 76) < 0.3 ? 1.57 : 0),
        nr: (i + 512) * 1024 + j + 512,
    };
};
const lappI = (i: number, j: number) => {
    const k = (i + 512) * 1024 + j + 512;
    let l = lapper.get(k);
    if (!l) lapper.set(k, (l = lagLapp(i, j)));
    return l;
};
export type Jord = { lapp: Lapp; kant: number };
/** Åkeren du står på, og hvor mange meter det er til kanten av den. */
export const jordVed = (x: number, z: number, ut: Jord) => {
    const i = Math.floor((x * CV + z * SV) / LANG),
        j = Math.floor((z * CV - x * SV) / BRED);
    let best = 1e9,
        a = ut.lapp;
    for (let q = -1; q <= 1; q++)
        for (let p = -1; p <= 1; p++) {
            const l = lappI(i + p, j + q),
                d = (l.x - x) ** 2 + (l.z - z) ** 2;
            if (d < best) {
                best = d;
                a = l;
            }
        }
    ut.kant = 1e9;
    for (let q = -1; q <= 1; q++)
        for (let p = -1; p <= 1; p++) {
            const l = lappI(i + p, j + q);
            if (l === a) continue;
            const d = (l.x - x) ** 2 + (l.z - z) ** 2;
            ut.kant = Math.min(ut.kant, (d - best) / (2 * Math.hypot(l.x - a.x, l.z - a.z)));
        }
    ut.lapp = a;
    return ut;
};
export const nyJord = (): Jord => ({ lapp: lappI(0, 0), kant: 0 });
const J: Jord = { lapp: null as never, kant: 0 };
/** Står du midt ute på en åker? Der vokser det ingen ville trær. */
export const paaJordet = (x: number, z: number) =>
    x * x + z * z < JORDRAND * JORDRAND &&
    !!jordVed(x, z, J).lapp.slag &&
    J.kant > 0.8 &&
    dyrkbart(x, z) > 0.3;

/* ---------- det som står langs kantene ---------- */
/** x, z, retning og lengde på hver bit av et steingjerde. */
export type Gjerdebit = [x: number, z: number, r: number, l: number];
export type Jordtre = [slag: Vekst, x: number, z: number, s: number];
type Alt = { gjerder: Gjerdebit[]; traer: Map<string, Jordtre[]>; baller: Gjerdebit[] };
const GJERDEBIT = 3;
let alt: Alt | null = null;

/** Kanten mellom to åkrer: midtlinja mellom dem, kuttet der en tredje tar over. */
const kantMellom = (a: Lapp, b: Lapp, rundt: Lapp[]) => {
    const mx = (a.x + b.x) / 2,
        mz = (a.z + b.z) / 2,
        l = Math.hypot(b.x - a.x, b.z - a.z),
        dx = -(b.z - a.z) / l,
        dz = (b.x - a.x) / l;
    let t0 = -80,
        t1 = 80;
    for (const c of rundt) {
        if (c === a || c === b) continue;
        // Punktet m + t * d skal være nærmere a enn c.
        const n = 2 * ((c.x - a.x) * dx + (c.z - a.z) * dz),
            m =
                c.x ** 2 +
                c.z ** 2 -
                a.x ** 2 -
                a.z ** 2 -
                2 * ((c.x - a.x) * mx + (c.z - a.z) * mz);
        if (Math.abs(n) < 1e-6) {
            if (m < 0) return null;
        } else if (n > 0) t1 = Math.min(t1, m / n);
        else t0 = Math.max(t0, m / n);
    }
    return t1 - t0 > 9 ? { mx, mz, dx, dz, t0, t1 } : null;
};
const lagAlt = (): Alt => {
    const gjerder: Gjerdebit[] = [],
        baller: Gjerdebit[] = [],
        traer = new Map<string, Jordtre[]>(),
        plant = (slag: Vekst, x: number, z: number, s: number) => {
            const stort = slag === 'lauv' || slag === 'bjork',
                k = `${Math.floor(x / RUTE)},${Math.floor(z / RUTE)}`,
                fly = z > 90 ? linjeavstand(x, z) : 1e9;
            // Svevet ned fra stupet skal være fritt, og enga du lander på skal være åpen.
            if (fly < (stort ? 17 : 11)) return;
            if (Math.hypot(x - ENGA.x, z - ENGA.z) < (stort ? 37 : 33)) return;
            const h = hoyde(x, z);
            if (!ledig(x, z, h, stort ? 1.6 : 1, 0.5)) return;
            if (
                funnRundt(x, z, 18).some(
                    (f) => Math.hypot(f.x - x, f.z - z) < FUNNSLAG[f.slag].rad + 4
                )
            )
                return;
            let l = traer.get(k);
            if (!l) traer.set(k, (l = []));
            l.push([slag, x, z, s]);
        };

    /* alleene: to rader med trær langs veiene inn til byen */
    linjene().veier.forEach((v, n) => {
        const slag: Vekst = n % 2 ? 'bjork' : 'lauv';
        let igjen = 0;
        for (let i = 0; i < v.x.length - 1; i++) {
            const dx = v.x[i + 1] - v.x[i],
                dz = v.z[i + 1] - v.z[i],
                l = Math.hypot(dx, dz);
            for (; igjen < l; igjen += 13) {
                const x = v.x[i] + (dx * igjen) / l,
                    z = v.z[i] + (dz * igjen) / l,
                    by = Math.hypot(x, z);
                if (by < BYRADIUS + 16 || by > 225) continue;
                for (const s of [-1, 1])
                    plant(
                        slag,
                        x - (dz / l) * 6.6 * s,
                        z + (dx / l) * 6.6 * s,
                        0.74 + rutetall(Math.round(x), Math.round(z), 3 + s) * 0.14
                    );
            }
            igjen -= l;
        }
    });

    /* lunden rundt kjempetreet på jordene */
    const [lx, lz] = FASTE[0];
    for (let k = 0; k < 11; k++) {
        const a = k * 2.4,
            d = 14 + rutetall(k, 5, 77) * 9;
        plant(
            k % 3 ? 'bjork' : 'lauv',
            lx + Math.sin(a) * d,
            lz + Math.cos(a) * d,
            0.7 + rutetall(k, 6, 77) * 0.3
        );
    }

    /* åkrene og kantene mellom dem */
    const n = Math.ceil(JORDRAND / BRED) + 1;
    for (let j = -n; j <= n; j++)
        for (let i = -n; i <= n; i++) {
            const a = lappI(i, j);
            if (Math.hypot(a.x, a.z) > JORDRAND + LANG) continue;
            const rundt: Lapp[] = [];
            for (let q = -2; q <= 2; q++)
                for (let p = -2; p <= 2; p++) rundt.push(lappI(i + p, j + q));
            for (const [p, q] of [
                [1, 0],
                [0, 1],
                [1, 1],
                [-1, 1],
            ]) {
                const b = lappI(i + p, j + q);
                if (!a.slag && !b.slag) continue;
                const k = kantMellom(a, b, rundt);
                if (!k) continue;
                const v = rutetall(a.nr & 1023, b.nr & 1023, 78 + p + q * 2),
                    r = Math.atan2(k.dx, k.dz),
                    paa = (t: number) => [k.mx + k.dx * t, k.mz + k.dz * t] as const;
                if (v < 0.42) {
                    // Et steingjerde med åpning på midten, så du kommer gjennom.
                    const led = (k.t0 + k.t1) / 2;
                    for (let t = k.t0 + 2.5; t < k.t1 - 2.5; t += GJERDEBIT) {
                        if (Math.abs(t - led) < 3.4) continue;
                        const [x, z] = paa(t);
                        if (dyrkbart(x, z) > 0.45) gjerder.push([x, z, r, GJERDEBIT]);
                    }
                } else if (v < 0.86)
                    // En rekke med trær og busker. Noen rekker er bare bjørk, og noen er bare busker.
                    for (let t = k.t0 + 4, m = 0; t < k.t1 - 3; t += v < 0.7 ? 8.5 : 5, m++) {
                        const [x, z] = paa(t),
                            u = rutetall(Math.round(x), Math.round(z), 79);
                        if (dyrkbart(x, z) < 0.3) continue;
                        if (v > 0.7) plant('busk', x, z, 0.75 + u * 0.4);
                        else if (v > 0.6) plant('bjork', x, z, 0.72 + u * 0.24);
                        else plant(m % 3 === 1 ? 'busk' : 'lauv', x, z, 0.62 + u * 0.3);
                    }
            }
            const s = Math.sin(a.r),
                c = Math.cos(a.r);
            if (a.slag === 'hage' || a.slag === 'slaatt') {
                const D = a.slag === 'hage' ? 7.2 : 12;
                for (let q = -5; q <= 5; q++)
                    for (let p = -5; p <= 5; p++) {
                        const u = rutetall(a.nr + p, q, 80),
                            f = p * D + (a.slag === 'hage' ? 0 : (u - 0.5) * 6),
                            x = a.x + s * f + c * q * D,
                            z = a.z + c * f - s * q * D;
                        if (jordVed(x, z, J).lapp !== a || J.kant < 4 || dyrkbart(x, z) < 0.8)
                            continue;
                        if (a.slag === 'hage') plant('ung', x, z, 0.8 + u * 0.35);
                        else if (u < 0.42) baller.push([x, z, a.r + (u - 0.2) * 1.4, 1.3]);
                    }
            }
        }
    return { gjerder, traer, baller };
};
export const jordalt = () => (alt ??= lagAlt());
/** Trærne på jordene i ei rute: alleer, trerekker, frukthager og lunden. */
export const jordtraer = (i: number, j: number): Jordtre[] =>
    Math.hypot((i + 0.5) * RUTE, (j + 0.5) * RUTE) > JORDRAND + RUTE
        ? []
        : (jordalt().traer.get(`${i},${j}`) ?? []);
