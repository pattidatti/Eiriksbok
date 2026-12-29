// Lauvet på de store trærne du kan finne: Bestefartreet, Rotkammeret, trehytta og det rosa treet på
// øya i lufta. De samme bladkortene som i skogen, så de store trærne passer sammen med de små.

import type * as T from 'three';
import { bladstoff, fro, kvalitet } from './bygg';
import { KRONER, type Lauvtre } from './kronedotter';
import { krone, nyv } from './vekster';

/** Bladene er like store som på trærne rundt, uansett hvor stort treet er. */
export const funnkrone = (slag: Lauvtre, naer: boolean): T.BufferGeometry => {
    fro(slag.length * 17 + 5);
    const { d, f, hver } = KRONER[slag],
        v = nyv(),
        // Halve bredden på ett bladkort, i meter. På avstand er kortene færre og større.
        kort =
            (naer ? (kvalitet.hoy ? 0.98 : 1.3) : 1.75) *
            (slag === 'svevestein' ? 0.5 : slag === 'himmeloy' || slag === 'foss' ? 0.62 : 1),
        per = (r: number) => Math.round(Math.max(naer ? 10 : 6, (6.2 * r * r) / (kort * kort)));
    for (const l of hver ? d.map((q) => [q]) : [d])
        krone(v, l, per, f, { kort, t: 0, flat: 0.8, glatt: 0.45 });
    return v.geo();
};
export const kronestoff = () => bladstoff(kvalitet.hoy);
