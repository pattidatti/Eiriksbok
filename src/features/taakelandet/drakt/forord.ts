// Oppslaget eleven møter først: ei side i boka med et hull i. Gjennom hullet ser du landet, og
// når du går inn, vokser det til det fyller hele skjermen.

import { lerret, pkt, type G, type Punkt } from './lerret';
import { gran, klatt, mykform, nyPenn, papir, rn, strek } from './penn';

export type Oppslag = {
    hoyt: boolean;
    /** Hullet i sida: x, y, bredde og høyde. */
    hull: [number, number, number, number];
    /** Der føttene står, og hvor høy figuren er. */
    figur: [number, number, number];
};
export const oppslag = (b: number, h: number): Oppslag => {
    const hoyt = h > b * 0.92,
        hull: Oppslag['hull'] = hoyt
            ? [b * 0.045, h * 0.025, b * 0.91, h * 0.39]
            : [b * 0.03, h * 0.055, b * 0.462, h * 0.845];
    return {
        hoyt,
        hull,
        figur: [hull[0] + hull[2] * 0.66, hull[1] + hull[3] * 1.01, hull[3] * (hoyt ? 0.9 : 0.78)],
    };
};
export const sida = (g: G, b: number, h: number) => {
    const {
            hoyt,
            hull: [x, y, B, H],
        } = oppslag(b, h),
        m = Math.min(B, H),
        bunn = y + H;
    nyPenn(19);
    const flis = g.createPattern(
        lerret(300, 300, (q) => papir(q, 300, 300), 1),
        'repeat'
    )!;
    g.fillStyle = flis;
    g.fillRect(0, 0, b, h);
    const kant = g.createRadialGradient(
        b / 2,
        h * 0.45,
        m * 0.3,
        b / 2,
        h * 0.45,
        Math.hypot(b, h) * 0.6
    );
    kant.addColorStop(0, '#7a4a2000');
    kant.addColorStop(1, '#6a3f1c70');
    g.fillStyle = kant;
    g.fillRect(0, 0, b, h);
    // Hullet har våte malingskanter.
    g.globalCompositeOperation = 'destination-out';
    for (const [inn, a, uro] of [
        [-0.012, 0.35, 0.016],
        [0.006, 0.55, 0.013],
        [0.02, 1, 0.01],
    ])
        mykform(
            g,
            klatt(x + m * inn, y + m * inn, B - m * inn * 2, H - m * inn * 2, m * uro, 11, 90),
            `rgba(0,0,0,${a})`
        );
    g.globalCompositeOperation = 'source-over';
    // Bakken figuren står på: jord og gress i penn, foran bildet.
    const jord = Array.from({ length: 26 }, (_, i): Punkt => {
        const t = i / 25;
        return [
            x - m * 0.05 + t * (B + m * 0.1),
            bunn - m * 0.035 + Math.sin(t * 9 + 1) * m * 0.012 + Math.sin(t * 23) * m * 0.006,
        ];
    });
    g.save();
    g.beginPath();
    jord.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
    g.lineTo(x + B + m * 0.05, bunn + m * 0.03);
    g.lineTo(x - m * 0.05, bunn + m * 0.03);
    g.clip();
    g.fillStyle = flis;
    g.fillRect(0, 0, b, h);
    g.fillStyle = kant;
    g.fillRect(0, 0, b, h);
    g.restore();
    if (!hoyt) {
        // Ryggen i boka. Skyggen faller bare på papiret.
        g.globalCompositeOperation = 'source-atop';
        const R = b * 0.527,
            v = b * 0.05,
            s = g.createLinearGradient(R - v, 0, R + v, 0);
        for (const [t, f] of [
            [0, '#5a341a00'],
            [0.34, '#5a341a38'],
            [0.49, '#42230f94'],
            [0.5, '#2e1608b3'],
            [0.51, '#42230f94'],
            [0.66, '#5a341a38'],
            [1, '#5a341a00'],
        ] as const)
            s.addColorStop(t, f);
        g.fillStyle = s;
        g.fillRect(R - v, 0, v * 2, h);
        g.globalCompositeOperation = 'source-over';
    }
    strek(g, jord, 2.2);
    for (let i = 0; i < B / 5; i++) {
        const t = rn(0, 1),
            [X, Y] = jord[Math.round(t * 25)];
        strek(
            g,
            [
                [X + rn(-6, 6), Y + 1],
                [X + rn(-9, 9), Y - rn(0.02, 0.055) * m],
            ],
            rn(0.8, 1.7)
        );
    }
    for (let i = 0; i < B / 16; i++) {
        const X = x + rn(0, B),
            Y = bunn + rn(0, m * 0.05),
            l = rn(4, 20);
        strek(
            g,
            [
                [X, Y],
                [X + l, Y + rn(-1, 1)],
            ],
            rn(0.6, 1.2),
            '#2a1c1899'
        );
    }
    for (const [u, k] of pkt('0.005,0.62 0.075,0.4 0.13,0.25 0.965,0.44 0.915,0.28 0.99,0.2'))
        gran(g, x + u * B, bunn + m * 0.01, m * k * (hoyt ? 0.9 : 1));
};
