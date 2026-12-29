// Hvor lauvet sitter på de store trærne du kan finne. Bare tall: både tråden som lager modellene og
// scenen som tegner bladene bruker dem, så den mørke kjernen alltid ligger inni bladene.

import type { Funnslag } from '../regler/funn';
import { lagTilfeldig } from '../regler/tall';

export type Dott = [x: number, y: number, z: number, r: number];
export type Lauvtre = 'hultre' | 'trehytte' | 'himmeloy' | 'svevestein' | 'rothule' | 'foss';
/** En kuppel av runde klumper: `n` klumper innenfor `bred` meter, `hoy` meter opp på midten. */
const kuppel = (
    fro: number,
    n: number,
    x: number,
    y: number,
    z: number,
    bred: number,
    hoy: number
): Dott[] => {
    const r = lagTilfeldig(fro);
    return Array.from({ length: n }, (_, i): Dott => {
        const a = i * 2.4 + r() * 0.7,
            d = Math.sqrt((i + 0.4) / n) * bred;
        return [
            x + Math.sin(a) * d,
            y + (1 - (d / bred) ** 2) * hoy * (0.6 + r() * 0.4),
            z + Math.cos(a) * d,
            bred * (0.33 + r() * 0.14),
        ];
    });
};
/** Klumper i ring som henger litt ned rundt kanten, så krona ikke er flat under. */
const skjort = (fro: number, n: number, y: number, ut: number, s: number): Dott[] => {
    const r = lagTilfeldig(fro);
    return Array.from({ length: n }, (_, i): Dott => {
        const a = (i / n) * 6.283 + 0.9 + r() * 0.3,
            d = ut * (0.92 + r() * 0.16);
        return [Math.sin(a) * d, y + (r() - 0.5) * 1.1, Math.cos(a) * d, s * (0.85 + r() * 0.35)];
    });
};
type Krone = {
    d: Dott[];
    f: [string, string, string];
    /** Buskene på fossen står hver for seg. Ellers er alle klumpene én krone. */
    hver?: boolean;
};
export const KRONER: Record<Lauvtre, Krone> = {
    // Bestefartreet er noe av det første du ser fra lufta: bredt, tungt og gyllent i toppen.
    hultre: {
        d: [...kuppel(77, 15, 0, 11, 0, 6.6, 5.2), ...skjort(78, 8, 10.5, 7, 1.9)],
        f: ['#3a7638', '#8cc044', '#fff08c'],
    },
    trehytte: {
        d: [...kuppel(79, 11, -4, 11.2, 0, 4.4, 3.2), ...kuppel(80, 10, 5.2, 10, -1.2, 3.6, 3)],
        f: ['#316b42', '#6cae4d', '#d6e676'],
    },
    himmeloy: {
        d: kuppel(81, 12, -3.7, 37.3, -2.1, 2.5, 2.1),
        f: ['#d97fa9', '#f9b0cb', '#fff4f2'],
    },
    svevestein: {
        d: kuppel(83, 7, -1.1, 15.3, -0.7, 1.25, 1),
        f: ['#d97fa9', '#f9b0cb', '#fff4f2'],
    },
    rothule: { d: kuppel(82, 17, 0, 9.7, 0, 4.7, 3.7), f: ['#33703d', '#79b647', '#e8ee7c'] },
    foss: {
        d: [
            [-2.9, 8.3, 0.1, 0.85],
            [-4.2, 7.3, 0.2, 1.05],
            [-5.9, 5, 0.9, 0.95],
            [3.1, 8.1, 0, 0.9],
            [4.6, 7.4, -0.4, 1.1],
            [6.6, 4.6, 0.6, 0.9],
            [-1.6, 9, -3, 1.2],
            [2.2, 8.9, -3.6, 1.3],
            [-7.6, 1.4, 1.9, 0.9],
            [7.9, 1.5, 1.7, 1],
            [-5.8, 6.6, -3.4, 1.3],
            [6.4, 5.9, -3.8, 1.3],
        ],
        f: ['#2f6f3c', '#72b047', '#d6e670'],
        hver: true,
    },
};
export const harKrone = (slag: Funnslag): slag is Lauvtre => slag in KRONER;
