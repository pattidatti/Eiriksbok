// Små tegninger til korte øyeblikk: stråler rundt noe nytt, sekken som ligger igjen, og bålet.

import { FARGE as F } from './farger';
import { pkt, prikk, type G, type Punkt } from './lerret';
import { buen, gran, mykform, nyPenn, rn, strek } from './penn';

const bakken = (g: G, b: number, y: number) =>
    strek(
        g,
        Array.from({ length: 8 }, (_, i): Punkt => [(i / 7) * (b - 8) + 4, y + rn(-1.2, 1.2)]),
        1.5,
        F.krem
    );
/** Strålene rundt noe du har fått. */
export const straaler = (g: G, b: number, h: number) => {
    nyPenn(41);
    const x = b / 2,
        y = h / 2;
    for (let i = 0; i < 30; i++) {
        const v = (i / 30) * Math.PI * 2 + rn(-0.03, 0.03),
            fra = h * 0.47 * (i % 2 ? 1 : 1.08),
            // Lange til sidene, korte opp og ned, så de ikke tar plass i høyden.
            til = fra + (i % 3 ? 0.1 : 0.2) * h + Math.abs(Math.cos(v)) ** 3 * (b / 2 - h * 0.72);
        strek(
            g,
            [
                [x + Math.cos(v) * fra, y + Math.sin(v) * fra],
                [x + Math.cos(v) * til, y + Math.sin(v) * til * 0.94],
            ],
            i % 3 ? 1.1 : 1.7,
            i % 3 ? F.krem : F.gull,
            { skj: 0.3 }
        );
    }
};
/** Sekken din, alene mellom granene. */
export const sekkIgjen = (g: G, b: number, h: number) => {
    nyPenn(17);
    const y = h - 8,
        m = b / 2;
    for (const [u, k] of pkt('0.07,0.8 0.17,1 0.27,0.6 0.7,0.5 0.8,0.92 0.92,0.7'))
        gran(g, b * u, y, (h - 14) * k, F.krem, 0.7);
    // Månen, bak alt sammen.
    strek(g, buen(b * 0.6, h * 0.22, 0.9, 5, 9), 1.6, F.gull);
    strek(g, buen(b * 0.6 + 5, h * 0.22 - 1, 1.5, 4.5, 7.5), 1.2, F.gull);
    const s = h * 0.34;
    const p = (q: string) => pkt(q).map(([a, c]): Punkt => [m + a * s, y + c * s]);
    mykform(g, p('-0.55,0 -0.62,-0.5 -0.3,-1 0.3,-1 0.6,-0.45 0.55,0.02'), '#5b3b28');
    strek(g, p('-0.5,0 -0.62,-0.45 -0.4,-0.85 0,-1 0.42,-0.85 0.6,-0.4 0.5,0'), 1.9, F.krem);
    strek(g, p('-0.42,-0.8 -0.2,-0.55 0.16,-0.52 0.44,-0.8'), 1.5, F.krem);
    strek(g, p('-0.12,-0.98 -0.1,-1.25 0.12,-1.25 0.14,-0.98'), 1.6, F.krem);
    strek(g, p('-0.1,-0.6 0.1,-0.6 0.09,-0.3 -0.1,-0.32 -0.1,-0.6'), 1.3, F.gull);
    for (const u of [-0.9, -0.75, 0.78, 0.95])
        strek(g, p(`${u},0.02 ${u + 0.04},-0.28`), 1.1, F.krem);
    bakken(g, b, y);
};
/** Et bål som brenner. Alt er i orden. */
export const baal = (g: G, b: number, h: number) => {
    nyPenn(29);
    const y = h - 8,
        m = b / 2,
        s = h * 0.5,
        p = (q: string) => pkt(q).map(([a, c]): Punkt => [m + a * s, y + c * s]);
    for (const [u, k] of pkt('0.08,0.7 0.19,1 0.3,0.5 0.72,0.6 0.82,0.95 0.93,0.62'))
        gran(g, b * u, y, (h - 14) * k, F.krem, 0.7);
    const lys = g.createRadialGradient(m, y - s * 0.4, 1, m, y - s * 0.4, s * 1.5);
    lys.addColorStop(0, '#ffb04a80');
    lys.addColorStop(1, '#f5963a00');
    g.fillStyle = lys;
    g.fillRect(0, 0, b, h);
    mykform(
        g,
        p('-0.3,-0.12 -0.32,-0.5 -0.05,-1.1 0.05,-0.75 0.24,-0.85 0.32,-0.4 0.26,-0.1'),
        '#f08a2c'
    );
    mykform(g, p('-0.15,-0.12 -0.16,-0.4 0,-0.72 0.15,-0.4 0.14,-0.1'), '#ffe08a');
    strek(g, p('-0.55,0 0.4,-0.24'), 3.4, F.krem, { ut: false });
    strek(g, p('0.55,0 -0.4,-0.24'), 3.4, F.krem, { ut: false });
    for (const [u, v] of pkt('-0.4,-1.05 0.36,-1.2 0.1,-1.4'))
        prikk(g, m + u * s, y + v * s, 1.2, F.gull);
    bakken(g, b, y);
};
