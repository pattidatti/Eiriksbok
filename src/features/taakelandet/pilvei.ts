// Hvor pila skal peke når noe stort står i veien: rundt muren, gjennom porten og mellom husene i byen. Er det
// fritt fram, peker den rett på målet.

import { BYRADIUS } from './regler/kart';
import { forbiMuren, type Neste } from './regler/pilvei';
import { finnSti } from './sti';
import type { Spill } from './spill';

type P = { x: number; z: number };
/** Rutene du kan gå i byen. De er de samme hele tida, så de regnes bare ut én gang. */
let fritt = new Map<string, boolean>(),
    by: unknown = null;
const vei = { til: { x: 1e9, z: 1e9 }, l: [] as P[], tid: -9 };
/** Den fjerneste svingen du ser herfra. `null` når veien er fri. */
const mellomHusene = (s: Spill, m: P): Neste | null => {
    const j = s.jeg,
        ser = (p: P, rest = 0.6) => !s.hoyder.stengt(j.x, j.z, p.x, p.z, j.y + 1.5, rest);
    if (ser(m, 2.6)) return null;
    if (by !== s.by) {
        by = s.by;
        fritt = new Map();
        vei.tid = -9;
    }
    const svingen = () => {
            for (let i = vei.l.length - 1; i >= 0; i--) if (ser(vei.l[i])) return i;
            return -1;
        },
        nytt = Math.hypot(vei.til.x - m.x, vei.til.z - m.z) > 1.5;
    let i = nytt ? -1 : svingen();
    if (i < 0 && (nytt || s.naa - vei.tid > 1.2 || s.naa < vei.tid)) {
        const l = finnSti(s, [j.x, j.z], [m.x, m.z], BYRADIUS - 1, fritt);
        Object.assign(vei, {
            til: { x: m.x, z: m.z },
            tid: s.naa,
            // Finnes det ingen vei, går den om torget. Derfra ser du alt.
            l: l?.map(([x, z]) => ({ x, z })) ?? [{ x: 0, z: -7 }, m],
        });
        i = svingen();
    }
    if (i < 0) i = 0;
    let videre = 0;
    for (let k = i; k + 1 < vei.l.length; k++)
        videre += Math.hypot(vei.l[k].x - vei.l[k + 1].x, vei.l[k].z - vei.l[k + 1].z);
    // Er det siste du ser, målet selv, peker pila på det.
    return i === vei.l.length - 1 ? null : { ...vei.l[i], videre };
};
/** Neste sted på veien, eller null når det bare er å gå rett på. */
export const nesteSving = (s: Spill, m: P): Neste | null => {
    if (s.kropp.modus === 'sveve') return null;
    const q = forbiMuren(s.jeg, m, s.by.portene);
    if (Math.hypot(s.jeg.x, s.jeg.z) > BYRADIUS - 1) return q;
    const n = mellomHusene(s, q ?? m);
    return n ? { ...n, videre: n.videre + (q?.videre ?? 0) } : q;
};
