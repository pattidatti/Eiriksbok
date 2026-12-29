// Små portretter i penn, ett for hver frisyre. Fargene er dem eleven har valgt.

import { FARGE as F } from './farger';
import { prikk, type G, type Punkt } from './lerret';
import { buen, mykform, nyPenn, strek } from './penn';

const P = (s: string) =>
    s.split(' ').map((q): Punkt => {
        const [a, b] = q.split(',');
        return [+a, +b];
    });
/** Tegnet i et felt på 100 ganger 100. */
export const hodet = (g: G, b: number, h: number, frisyre: number, haar: string, hud: string) => {
    const s = Math.min(b, h) / 100,
        form = (p: Punkt[], f: string, w = 3.4) => {
            mykform(g, p, f);
            // Omrisset følger de samme myke buene.
            const l = p.flatMap((a, i): Punkt[] => {
                const c = p[(i + 1) % p.length],
                    d = p[(i + 2) % p.length];
                return [0, 0.34, 0.67].map((t): Punkt => {
                    const m = (u: number, v: number) => (u + v) / 2,
                        q = (n: 0 | 1) =>
                            (1 - t) ** 2 * m(a[n], c[n]) +
                            2 * t * (1 - t) * c[n] +
                            t * t * m(c[n], d[n]);
                    return [q(0), q(1)];
                });
            });
            strek(g, [...l, l[0]], w, F.blekk, { skj: 0.5, ut: false });
        };
    nyPenn(frisyre * 31 + 7);
    g.save();
    g.translate(b / 2 - 50 * s, h / 2 - 50 * s);
    g.scale(s, s);
    // Det som henger bak hodet.
    if (frisyre === 1) form(P('66,24 88,18 97,40 92,68 82,84 80,62 76,44'), haar);
    if (frisyre === 2)
        for (const v of [-1, 1])
            for (const [y, r] of [
                [58, 9],
                [71, 8],
                [83, 6.5],
            ])
                form(buen(50 + v * 37, y, 0, 5.4, r, r * 0.95, 6), y > 80 ? F.rod : haar, 2.6);
    if (frisyre === 3)
        form(P('50,6 74,8 90,24 94,46 86,64 74,60 26,60 14,64 6,46 10,24 26,8'), haar);
    // Ansiktet.
    form(P('24,34 34,22 66,22 76,34 78,54 70,74 58,86 42,86 30,74 22,54'), hud);
    for (const v of [-1, 1]) {
        prikk(g, 50 + v * 13, 54, 4.2, F.blekk);
        prikk(g, 50 + v * 13 + 1.4, 52.4, 1.4, '#fff8e4');
        prikk(g, 50 + v * 20, 66, 4.6, '#c4513c55');
        strek(
            g,
            buen(50 + v * 13, 47, v < 0 ? 3.6 : 4.3, v < 0 ? 5.1 : 5.8, 7, 5, 5),
            2.4,
            F.blekk
        );
    }
    prikk(g, 50, 62, 2.8, '#c4513c88');
    if (frisyre !== 4) strek(g, buen(50, 68, 0.5, 2.64, 7, 6, 8), 2.6, F.blekk, { skj: 0.1 });
    // Det som ligger foran.
    if (frisyre === 0)
        form(
            P('22,42 14,30 24,28 20,12 36,18 46,4 56,17 74,9 74,25 87,27 78,42 68,34 50,37 34,33'),
            haar
        );
    if (frisyre === 1 || frisyre === 2)
        form(P('20,48 20,24 36,10 64,10 80,24 80,48 72,34 52,24 44,32 28,36'), haar);
    if (frisyre === 3)
        for (const [x, y, r] of [
            [24, 36, 10],
            [76, 36, 10],
            [34, 23, 11],
            [66, 23, 11],
            [50, 18, 12],
        ])
            form(buen(x, y, 0, 5.6, r, r, 7), haar, 2.6);
    if (frisyre === 4) {
        form(P('20,44 20,24 36,12 64,12 80,24 80,44 70,30 50,26 30,30'), haar);
        form(P('22,54 34,64 50,60 66,64 78,54 80,74 68,92 58,90 50,99 42,90 32,92 20,74'), haar);
        strek(g, P('43,71 50,73 57,71'), 3, F.blekk, { skj: 0.1 });
    }
    g.restore();
};
