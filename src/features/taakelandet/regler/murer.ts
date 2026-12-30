// Palisadene ute i landet: den ene rundt en stor leir, og de tre i Barkeborgen. De andre borgene har sine egne vegger i borgplan.ts. De er tette for blikk og slag,
// og monstrene finner veien gjennom portene. Tjeneren regner med de samme.

import { borgVed, planSperret, planUt, planVei, tilPlan, fraPlan } from './borgplan';
import { FESTNINGER, PORT, type Festning } from './festninger';
import { AAPNING, PALISADE, aapninger, storleirNaer } from './storleirer';
import { klem, vinkel } from './tall';

export type Ring = { r: number; porter: number[]; halv: number };
/** Ringene rundt samme midte, den ytterste først. */
export type Mur = { x: number; z: number; ringer: Ring[] };

export const festningsmur = (f: Festning): Mur => ({
    x: f.x,
    z: f.z,
    ringer: f.palisader!.map((q) => ({
        r: q.r,
        porter: q.porter.map((v) => f.vend + v),
        halv: PORT / q.r,
    })),
});
const FASTE = FESTNINGER.filter((f) => f.palisader).map(festningsmur),
    LEIRER = new WeakMap<object, Mur>();
const murNaer = (x: number, z: number, d: number): Mur | null => {
    for (const m of FASTE) if (Math.hypot(m.x - x, m.z - z) < m.ringer[0].r + d) return m;
    const l = storleirNaer(x, z, PALISADE + d);
    if (!l) return null;
    let m = LEIRER.get(l);
    if (!m) {
        m = { x: l.x, z: l.z, ringer: [{ r: PALISADE, porter: aapninger(l), halv: AAPNING }] };
        LEIRER.set(l, m);
    }
    return m;
};
const iPort = (q: Ring, v: number) => q.porter.some((p) => Math.abs(vinkel(p, v)) < q.halv);

/** Skyver punktet ut av palisaden, til den siden det kom fra. */
export const utAvMurene = (p: { x: number; z: number }, rad: number) => {
    const b = borgVed(p.x, p.z, 3);
    if (b) {
        const q = tilPlan(b, p.x, p.z),
            u = planUt(b.plan, q, rad);
        if (u[0] !== q[0] || u[1] !== q[1]) Object.assign(p, fraPlan(b, ...u));
        return;
    }
    const m = murNaer(p.x, p.z, 2);
    if (!m) return;
    const dx = p.x - m.x,
        dz = p.z - m.z,
        d = Math.hypot(dx, dz),
        luft = 0.35 + rad;
    for (const q of m.ringer) {
        const fra = d - q.r;
        if (Math.abs(fra) >= luft || d < 1 || iPort(q, Math.atan2(dx, dz))) continue;
        const ny = q.r + (fra < 0 ? -luft : luft);
        p.x = m.x + (dx / d) * ny;
        p.z = m.z + (dz / d) * ny;
        return;
    }
};
const krysser = (m: Mur, ax: number, az: number, bx: number, bz: number) => {
    const x = ax - m.x,
        z = az - m.z,
        dx = bx - ax,
        dz = bz - az,
        a = dx * dx + dz * dz,
        b = x * dx + z * dz;
    if (a < 1e-6) return false;
    return m.ringer.some((q) => {
        const rot = b * b - a * (x * x + z * z - q.r * q.r);
        if (rot <= 0) return false;
        return [-1, 1].some((s) => {
            const t = (-b + s * Math.sqrt(rot)) / a;
            return t > 0 && t < 1 && !iPort(q, Math.atan2(x + dx * t, z + dz * t));
        });
    });
};
/** Går en rett linje mellom punktene gjennom en palisade? */
export const sperretUte = (ax: number, az: number, bx: number, bz: number) => {
    const b = borgVed(ax, az, 45);
    if (b) return planSperret(b.plan, tilPlan(b, ax, az), tilPlan(b, bx, bz), true);
    const m = murNaer(ax, az, 45);
    return !!m && krysser(m, ax, az, bx, bz);
};
/** Neste punkt på veien ute i landet. Står det palisader imellom, går den gjennom portene, én ring om gangen. */
export const veienUte = (ax: number, az: number, bx: number, bz: number) => {
    const b = borgVed(ax, az, 32);
    if (b) return fraPlan(b, ...planVei(b.plan, tilPlan(b, ax, az), tilPlan(b, bx, bz)));
    const rett = { x: bx, z: bz },
        m = murNaer(ax, az, 32);
    if (!m || !krysser(m, ax, az, bx, bz)) return rett;
    const punkt = (v: number, d: number) => ({
            x: m.x + Math.sin(v) * d,
            z: m.z + Math.cos(v) * d,
        }),
        da = Math.hypot(ax - m.x, az - m.z),
        db = Math.hypot(bx - m.x, bz - m.z),
        va = Math.atan2(ax - m.x, az - m.z),
        R = m.ringer,
        // Hvor mange ringer hver av dem står innenfor.
        ia = R.filter((q) => da < q.r).length,
        ib = R.filter((q) => db < q.r).length;
    /** Rett dit, eller et stykke rundt i den samme ringen når den innerste palisaden er i veien. */
    const mot = (v: number, d: number) => {
        const p = punkt(v, d);
        if (!krysser(m, ax, az, p.x, p.z)) return p;
        const ytre = ia ? R[ia - 1].r : R[0].r + 8,
            indre = ia < R.length ? R[ia].r : 0;
        return punkt(va + klem(vinkel(va, v), -0.5, 0.5), (ytre + indre) / 2);
    };
    if (ia === ib) return mot(Math.atan2(bx - m.x, bz - m.z), db);
    const inn = ib > ia,
        q = R[inn ? ia : ia - 1];
    let port = 0,
        kortest = 1e9;
    for (const v of q.porter) {
        const p = punkt(v, q.r),
            d = Math.hypot(p.x - ax, p.z - az) + Math.hypot(p.x - bx, p.z - bz);
        if (d < kortest) {
            kortest = d;
            port = v;
        }
    }
    const skjevt = Math.abs(vinkel(port, va)) > q.halv * 0.6;
    return skjevt ? mot(port, q.r + (inn ? 2 : -2)) : punkt(port, q.r + (inn ? -2 : 2));
};
