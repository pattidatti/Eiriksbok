// Åpningene inn til hulene. Går du mot en av dem, skal du inn. Ingen klatrer i berget rundt, for da
// havnet folk oppå hula og lette etter døra i mørket.

import { DALGROTTA } from './kart';
import { AAPNINGER, type Smaahule } from './huler';

export type Munning = {
    x: number;
    z: number;
    /** Retningen ut av hula. */
    r: number;
    /** Halve bredden på åpningen, og hvor langt inn i berget det går an å stå. */
    bred: number;
    dyp: number;
    /** Null er Dalgrotta. */
    sted: Smaahule | null;
};
export const MUNNINGER: Munning[] = [
    ...AAPNINGER.map((h) => ({
        x: h.x,
        z: h.z,
        r: h.r,
        bred: h.haug ? 2.9 : 2.2,
        dyp: 1.6,
        sted: h,
    })),
    { ...DALGROTTA, r: 0, bred: 3, dyp: 6, sted: null },
];
/** Så nær en åpning klatrer ingen, i meter. */
const RING = 7;

/** Hvor langt foran åpningen punktet er, og hvor langt til siden. */
export const foran = (m: Munning, x: number, z: number) => {
    const dx = x - m.x,
        dz = z - m.z,
        s = Math.sin(m.r),
        c = Math.cos(m.r);
    return { ut: dx * s + dz * c, side: dx * c - dz * s };
};
export const vedMunning = (x: number, z: number, ring = RING) =>
    MUNNINGER.find((m) => (m.x - x) ** 2 + (m.z - z) ** 2 < ring * ring) ?? null;

/**
 * Er du på vei inn? `vx` og `vz` er farten din. Det som teller, er om du går mot døra, ikke om du kommer rett
 * forfra. Står du bak åpningen allerede, holder det at du rører deg.
 */
export const paaVeiInn = (m: Munning, x: number, z: number, vx: number, vz: number) => {
    const { ut, side } = foran(m, x, z),
        fart = Math.hypot(vx, vz);
    if (fart < 0.8 || Math.abs(side) > m.bred + 0.5 || ut > 2.6 || ut < -m.dyp) return false;
    if (ut < 0) return true;
    // Et punkt litt inne i åpningen.
    const dx = m.x - Math.sin(m.r) * 0.6 - x,
        dz = m.z - Math.cos(m.r) * 0.6 - z;
    return (vx * dx + vz * dz) / (fart * Math.hypot(dx, dz)) > 0.55;
};
/** Trykker du mot berget ved siden av åpningen, glir du mot den. Svarer med retningen, eller null. */
export const motAapningen = (m: Munning, x: number, z: number) => {
    const { ut, side } = foran(m, x, z);
    if (ut < -1.5 || ut > 4 || Math.abs(side) > 6.5 || Math.abs(side) < 0.4) return null;
    // Først ut fra berget, så bortover.
    const mx = m.x + Math.sin(m.r) * 2.2 - x,
        mz = m.z + Math.cos(m.r) * 2.2 - z,
        l = Math.hypot(mx, mz) || 1;
    return { x: mx / l, z: mz / l };
};
/** Er punktet inne i steinene rundt åpningen? Der har ikke kameraet noe å gjøre. `opp` er over bakken. */
export const iSteinen = (x: number, z: number, opp: number) => {
    const m = vedMunning(x, z);
    if (!m || opp > 6) return false;
    const { ut, side } = foran(m, x, z);
    return ut < 1.9 && ut > -7 && Math.abs(side) < m.bred + 3;
};
