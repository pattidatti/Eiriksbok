// Farger og plagg flere av stilene deler.

import type { Bygg } from '../bygg';
import { toy } from '../former';
import { loft, paaKropp, spiss, type Snitt } from './felles';
import { bland } from '../../regler/tall';

export const LAER = '#7a5136',
    LAER2 = '#5c3b28',
    GULL = '#f2c04e',
    LIN = '#f6e9c8';

/** Et forkle som følger kroppen. */
export const forkle = (
    b: Bygg,
    s: Snitt[],
    f: string,
    kant: string,
    o: { n: number; topp: number; bunn: number; livet?: number; ut?: number }
) => {
    const { n, topp, bunn, livet = 0.14, ut = 0.022 } = o;
    toy(
        b,
        n,
        3,
        (u, v) => paaKropp(s, (u - 0.5) * 2.4, bland(livet, bunn + 0.05, v), ut + v * 0.01),
        f
    );
    toy(b, n, 1, (u, v) => paaKropp(s, (u - 0.5) * 2.4, bunn + 0.05 * (1 - v), ut + 0.011), kant);
    toy(
        b,
        Math.max(2, n - 2),
        2,
        (u, v) => paaKropp(s, (u - 0.5) * bland(0.95, 1.4, v), bland(topp, livet, v), ut),
        f
    );
    toy(
        b,
        n + 2,
        1,
        (u, v) => paaKropp(s, (u - 0.5) * 6.2, livet + 0.03 - v * 0.055, ut + 0.012),
        kant
    );
    for (const z of [-1, 1])
        toy(
            b,
            1,
            3,
            (u, v) => {
                const [x, y, d] = paaKropp(
                    s,
                    z * (0.42 + v * 0.35),
                    bland(topp, s[s.length - 1][0] - 0.015, v),
                    ut
                );
                return [x + (u - 0.5) * 0.04, y, d];
            },
            kant
        );
};
/** Kurven til kona på markedet. Færre kanter gir et grovere uttrykk. */
export const kurven = (b: Bygg, n: number, s = 1) => {
    loft(
        b,
        [
            [-0.15 * s, 0.12 * s, 0.12 * s],
            [0, 0.17 * s, 0.17 * s],
        ],
        n,
        '#c8924f',
        {},
        0,
        0,
        0.07
    );
    loft(
        b,
        [
            [-0.02 * s, 0.185 * s, 0.185 * s],
            [0.015 * s, 0.185 * s, 0.185 * s],
        ],
        n,
        '#a8733e',
        {},
        0,
        0,
        0.07
    );
    const d = n > 9 ? 2 : 1;
    b.kule(0.065 * s, '#d9483b', 0.07 * s, 0.035 * s, 0.12, 0, 0, 0, 1, d);
    b.kule(0.065 * s, '#e6b03c', -0.06 * s, 0.035 * s, 0.13, 0, 0, 0, 1, d);
    b.kule(0.065 * s, '#8fbf4f', 0.01, 0.04 * s, 0.02, 0, 0, 0, 1, d);
    spiss(b, 0.03 * s, 0.17 * s, '#f08a3a', 5, -0.09 * s, 0.03, 0.03, -0.3, 0, 0.5);
};
