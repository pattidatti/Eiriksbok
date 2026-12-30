// Finner veien mellom husene for noen som skal vise deg vei. Leter i ruter på én meter, og svarer med
// hjørnene på veien, så den som går, går rett der det er rett.

import type { Spill } from './spill';

type P = [number, number];
const NABO: P[] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
];
/** Fra a til b, eller null hvis det ikke går. `rekke` er hvor langt fra midten av byen den får gå. */
export const finnSti = (
    s: Spill,
    a: P,
    b: P,
    rekke: number,
    /** Rutene som er sjekket før. Send med det samme kartet flere ganger der ingenting flytter seg. */
    fritt = new Map<string, boolean>()
): P[] | null => {
    const n = (i: number, j: number) => `${i},${j}`,
        kan = (x: number, z: number) => {
            const k = n(x, z);
            let f = fritt.get(k);
            if (f === undefined) {
                const p = { x, z };
                s.kolliderer(p, 0.7);
                f = Math.hypot(p.x - x, p.z - z) < 0.06 && Math.hypot(x, z) < rekke;
                fritt.set(k, f);
            }
            return f;
        },
        A: P = [Math.round(a[0]), Math.round(a[1])],
        B: P = [Math.round(b[0]), Math.round(b[1])],
        fra = new Map<string, P | null>([[n(...A), null]]),
        g = new Map<string, number>([[n(...A), 0]]),
        rest = (p: P) => Math.hypot(p[0] - B[0], p[1] - B[1]);
    // Så få ruter at en enkel liste er rask nok.
    const ko: { p: P; f: number }[] = [{ p: A, f: rest(A) }];
    let slutt: P | null = null;
    for (let t = 0; ko.length && t < 9000; t++) {
        let m = 0;
        for (let i = 1; i < ko.length; i++) if (ko[i].f < ko[m].f) m = i;
        const { p } = ko.splice(m, 1)[0];
        if (rest(p) < 1.5) {
            slutt = p;
            break;
        }
        const gp = g.get(n(...p))!;
        for (const [dx, dz] of NABO) {
            const q: P = [p[0] + dx, p[1] + dz],
                k = n(...q);
            if (!kan(...q) || (dx && dz && (!kan(p[0] + dx, p[1]) || !kan(p[0], p[1] + dz))))
                continue;
            const ny = gp + Math.hypot(dx, dz);
            if (ny >= (g.get(k) ?? 1e9)) continue;
            g.set(k, ny);
            fra.set(k, p);
            ko.push({ p: q, f: ny + rest(q) });
        }
    }
    if (!slutt) return null;
    const alle: P[] = [b];
    for (let p: P | null = slutt; p; p = fra.get(n(...p)) ?? null) alle.unshift(p);
    // Rett ut så langt det er fritt.
    const ser = (p: P, q: P) => {
            const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
            for (let d = 0.5; d < l; d += 0.5)
                if (
                    !kan(
                        Math.round(p[0] + ((q[0] - p[0]) * d) / l),
                        Math.round(p[1] + ((q[1] - p[1]) * d) / l)
                    )
                )
                    return false;
            return true;
        },
        ut: P[] = [];
    for (let i = 0; i < alle.length - 1;) {
        let j = i + 1;
        while (j + 1 < alle.length && ser(alle[i], alle[j + 1])) j++;
        ut.push(alle[j]);
        i = j;
    }
    return ut;
};
