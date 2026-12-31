// Når eleven flytter til en ny tomt, blir alt med: klossene, møblene, kassa og navnet.

import { bakke } from './kart';
import { bunn, pakk, pakkOpp, plass, yFor } from './klosser';
import type { Teig } from './teig';
import { GRENDER, grendVed, hvorforIkkeTa, iVeienFor } from './tomter';

export const FLYTTEPRIS = 60;
/** Står en gammel tomt i veien for noe viktig, får du den nærmeste ledige plassen med alt på. Ellers svaret null.
 * `andre` er de andre som bor. Er alt tatt, blir huset stående. */
export const flyttBort = <T extends Teig>(t: T, andre: readonly { x: number; z: number }[]) => {
    if (grendVed(t.x, t.z) || !iVeienFor(t.x, t.z)) return null;
    const langt = (p: { x: number; z: number }) => Math.hypot(p.x - t.x, p.z - t.z),
        p = GRENDER.flatMap((g) => g.tomter)
            .filter((q) => !hvorforIkkeTa(q.x, q.z, andre))
            .sort((a, b) => langt(a) - langt(b))[0];
    return p ? { ...flyttTeig(t, p.x, p.z), fra: { x: t.x, z: t.z } } : null;
};
/** Den samme teigen på et nytt sted. Den gamle endres ikke. */
export const flyttTeig = <T extends Teig>(t: T, x: number, z: number): T => {
    const ny: T = { ...t, x, z, fra: undefined },
        l = pakkOpp(t.klosser);
    // Klossene følger høyden midt på tomta. Er bakken skrå på en annen måte her, løftes eller senkes hele huset, så ingen
    // rom havner under jorda. Grunnmuren under kommer av seg selv.
    const lavest = new Map<string, (typeof l)[number]>();
    for (const k of l) {
        const n = `${k.i},${k.j}`,
            q = lavest.get(n);
        if (!q || k.h < q.h) lavest.set(n, k);
    }
    let loft = -1e9;
    for (const k of lavest.values()) {
        const a = plass(t, k),
            b = plass(ny, k);
        for (const [u, v] of [
            [0, 0],
            [-1.5, -1.5],
            [1.5, -1.5],
            [-1.5, 1.5],
            [1.5, 1.5],
        ]) {
            const luft = Math.min(yFor(t, k.h) - bakke(a.x + u, a.z + v), 0.2);
            loft = Math.max(loft, bakke(b.x + u, b.z + v) + luft - yFor(ny, k.h));
        }
    }
    const steg = l.length
            ? Math.min(
                  Math.max(Math.ceil(loft * 2 - 0.01), -Math.min(...l.map((k) => k.h))),
                  127 - Math.max(...l.map((k) => k.h))
              )
            : 0,
        opp = bunn(ny) - bunn(t) + steg / 2;
    if (l.length) ny.klosser = pakk(l.map((k) => ({ ...k, h: k.h + steg })));
    ny.bygg = t.bygg.map((b) => ({
        ...b,
        x: b.x + x - t.x,
        z: b.z + z - t.z,
        ...(b.y === undefined ? {} : { y: b.y + opp }),
    }));
    return ny;
};
