// Trollet som bøyer seg over den lille med fakkelen. Bildet på lasteskjermen og nederst i boka.

import { FARGE as F } from './farger';
import type { G, Punkt } from './lerret';
import { buen, gran, mykform, nyPenn, rn, strek, taake } from './penn';

/** Trollet som bøyer seg over den lille med fakkelen. Tegnet 200 høyt, føttene i (0, 0), nesa mot høyre. */
export const troll = (g: G, x: number, y: number, h: number) => {
    const L = '#8a705a',
        b = F.blekk;
    g.save();
    g.translate(x, y);
    g.scale(h / 200, h / 200);
    // Skogen på ryggen vokser bak kroppen.
    for (const [a, c, k] of [
        [-150, -92, 52],
        [-128, -118, 74],
        [-104, -136, 92],
        [-80, -148, 66],
        [-60, -156, 84],
        [-34, -170, 44],
        [-164, -66, 36],
    ])
        gran(g, a, c + 12, k, b, 0.8);
    mykform(
        g,
        [
            [-170, 6],
            [-186, -40],
            [-178, -84],
            [-150, -116],
            [-112, -140],
            [-70, -156],
            [-44, -168],
            [-20, -188],
            [18, -196],
            [50, -186],
            [66, -168],
            [64, -158],
            [82, -154],
            [112, -138],
            [134, -112],
            [138, -84],
            [122, -66],
            [98, -66],
            [82, -84],
            [74, -90],
            [84, -72],
            [104, -60],
            [98, -48],
            [80, -44],
            [88, -34],
            [70, -18],
            [40, -20],
            [46, 6],
        ],
        b
    );
    // Øret, og håret som henger nedover ryggen.
    mykform(
        g,
        [
            [-14, -140],
            [-70, -172],
            [-60, -146],
            [-26, -118],
        ],
        b
    );
    strek(
        g,
        [
            [-22, -138],
            [-54, -158],
            [-40, -138],
        ],
        1.6,
        L,
        { skj: 0.3 }
    );
    for (let i = 0; i < 46; i++) {
        const q = rn(-46, 24),
            v = -190 + Math.abs(q) * 0.42 + rn(0, 14);
        strek(
            g,
            [
                [q, v],
                [q - rn(6, 22), v + rn(18, 34)],
                [q - rn(16, 40), v + rn(40, 74)],
            ],
            rn(1.2, 2.6),
            i % 4 ? b : L,
            { skj: 0.8 }
        );
    }
    // Lys i pelsen, tettest der månen treffer.
    for (let i = 0; i < 120; i++) {
        const q = rn(-172, 24),
            v = rn(-120, -6);
        if (v < -150 - q * 0.5) continue;
        strek(
            g,
            [
                [q, v],
                [q + rn(2, 7), v + rn(9, 24)],
            ],
            rn(0.7, 1.4),
            rn(0, 1) < 0.7 ? '#6b5442' : L,
            {
                skj: 0.4,
            }
        );
    }
    // Armen og den store hånda.
    g.strokeStyle = b;
    g.lineWidth = 34;
    g.beginPath();
    g.moveTo(-58, -92);
    g.quadraticCurveTo(-24, -34, 46, -18);
    g.lineTo(96, -10);
    g.stroke();
    strek(
        g,
        [
            [-72, -104],
            [-40, -46],
            [16, -26],
            [70, -24],
        ],
        1.8,
        L,
        { skj: 0.6 }
    );
    strek(
        g,
        [
            [-40, -92],
            [-14, -52],
            [40, -36],
            [80, -28],
        ],
        1.2,
        L,
        { skj: 0.6 }
    );
    for (let i = 0; i < 4; i++) {
        g.strokeStyle = b;
        g.lineWidth = 12;
        g.beginPath();
        g.moveTo(92 + i * 5, -16 + i * 3);
        g.quadraticCurveTo(116 + i * 6, -14 + i * 2, 122 + i * 5, 0);
        g.stroke();
        strek(
            g,
            [
                [100 + i * 6, -17 + i * 3],
                [114 + i * 6, -13 + i * 2],
                [119 + i * 5, -4],
            ],
            1,
            L,
            {
                skj: 0.2,
            }
        );
    }
    // Ansiktet: tungt bryn, gult øye, svær nese med en vorte, og ei tann.
    strek(
        g,
        [
            [24, -168],
            [48, -170],
            [70, -158],
        ],
        5,
        '#6b5442',
        { skj: 0.6 }
    );
    strek(
        g,
        [
            [22, -172],
            [48, -175],
            [72, -162],
        ],
        1.8,
        L,
        { skj: 0.6 }
    );
    g.fillStyle = '#ffd36a';
    g.shadowColor = '#f0a030';
    g.shadowBlur = 12;
    g.beginPath();
    g.ellipse(50, -152, 9, 6, 0.15, 0, 7);
    g.fill();
    g.shadowBlur = 0;
    g.fillStyle = b;
    g.beginPath();
    g.arc(54, -150.5, 3, 0, 7);
    g.fill();
    strek(
        g,
        [
            [82, -146],
            [112, -130],
            [128, -104],
            [128, -88],
        ],
        1.6,
        L,
        { skj: 0.5 }
    );
    strek(g, buen(114, -78, 0.3, 2.9, 9, 7), 1.6, L, { skj: 0.2 });
    strek(g, buen(116, -124, 2.6, 6, 5, 4), 1.4, L, { skj: 0.1 });
    strek(
        g,
        [
            [62, -72],
            [78, -62],
            [98, -58],
        ],
        1.8,
        L,
        { skj: 0.4 }
    );
    g.fillStyle = F.papirlys;
    g.beginPath();
    g.moveTo(80, -60);
    g.lineTo(84, -74);
    g.lineTo(90, -59);
    g.fill();
    for (let i = 0; i < 9; i++)
        strek(
            g,
            [
                [52 + i * 4, -30 + rn(-6, 4)],
                [50 + i * 4.4, -14],
                [54 + i * 4, rn(-6, 4)],
            ],
            1.4,
            b
        );
    // Halen.
    strek(
        g,
        [
            [-168, -6],
            [-204, 4],
            [-232, -6],
            [-244, -20],
        ],
        6,
        b,
        { ut: false }
    );
    for (let i = 0; i < 7; i++)
        strek(
            g,
            [
                [-244, -20],
                [-256 + i * 4, -36 + rn(-4, 4)],
            ],
            1.8,
            b
        );
    g.restore();
};
/** Den lille med fakkelen. `h` er høyden. */
export const lillen = (g: G, x: number, y: number, h: number) => {
    g.save();
    g.translate(x, y);
    g.scale(-h / 24, h / 24);
    const s = g.createRadialGradient(10, -27, 1, 10, -27, 62);
    s.addColorStop(0, '#ffb04acc');
    s.addColorStop(0.3, '#f5963a55');
    s.addColorStop(1, '#f5963a00');
    g.fillStyle = s;
    g.fillRect(-54, -92, 130, 130);
    mykform(
        g,
        [
            [-5, -5],
            [-4, -15],
            [0, -17],
            [4, -15],
            [5, -5],
            [0, -4],
        ],
        '#8c2d22'
    );
    strek(
        g,
        [
            [-2, -6],
            [-3, 0],
        ],
        2.2,
        F.blekk,
        { skj: 0, ut: false }
    );
    strek(
        g,
        [
            [2, -6],
            [4, 0],
        ],
        2.2,
        F.blekk,
        { skj: 0, ut: false }
    );
    mykform(
        g,
        [
            [-7, -7],
            [-7.5, -14],
            [-4, -15.5],
            [-3, -7],
        ],
        '#6b4a35'
    );
    g.fillStyle = F.blekk;
    g.beginPath();
    g.arc(0.4, -19.4, 3.5, 0, 7);
    g.fill();
    strek(
        g,
        [
            [2, -14],
            [8, -17],
        ],
        1.8,
        F.blekk,
        { skj: 0, ut: false }
    );
    strek(
        g,
        [
            [7, -12],
            [10, -24],
        ],
        1.4,
        F.blekk,
        { skj: 0, ut: false }
    );
    mykform(
        g,
        [
            [7.6, -24],
            [7.4, -28],
            [10, -35],
            [12.8, -28],
            [12.2, -24],
        ],
        '#f08a2c'
    );
    mykform(
        g,
        [
            [9, -24.6],
            [9, -27.4],
            [10.2, -31],
            [11.5, -27.4],
            [11.2, -24.6],
        ],
        '#ffe08a'
    );
    g.restore();
};
/** Hvor alt står i tegningen, så fakkelen kan lyse på rett sted. */
export const trollplass = (b: number, h: number) => {
    const hoyt = h > b * 1.1,
        bakke = h * (hoyt ? 0.9 : 0.93),
        t = Math.min(h * 0.52, b * (hoyt ? 0.62 : 0.4)),
        tx = b * (hoyt ? 0.3 : 0.52),
        lille = Math.max(20, t * 0.13);
    return { hoyt, bakke, t, tx, lille, lx: tx + t * 0.86 };
};
/** Skogen med trollet og den lille, i den størrelsen skjermen har. Brukes på lasteskjermen og baksida av kartet. */
export const trollskogen = (g: G, b: number, h: number, papirfarge = '217,194,148') => {
    nyPenn(23);
    const { hoyt, bakke, t, tx, lille, lx } = trollplass(b, h),
        m = Math.min(b, h * 1.6);
    for (let i = 0; i < b / 22; i++)
        gran(g, rn(0, b), bakke - h * rn(0.05, 0.1), h * rn(0.12, 0.3), '#2a1c1826', 0.55);
    taake(g, -b * 0.1, bakke - h * 0.32, b * 1.2, h * 0.26, 0.75, papirfarge);
    for (let i = 0; i < b / 40; i++)
        gran(g, rn(0, b), bakke - h * rn(0.02, 0.05), h * rn(0.1, 0.22), '#2a1c1866', 0.7);
    taake(g, -b * 0.1, bakke - h * 0.17, b * 1.2, h * 0.2, 0.7, papirfarge);
    strek(
        g,
        Array.from({ length: 12 }, (_, i): Punkt => [(i / 11) * b, bakke + rn(-3, 3)]),
        1.6
    );
    troll(g, tx, bakke + 2, t);
    lillen(g, lx, bakke + 3, lille);
    for (const [u, k] of [
        [0.015, 0.78],
        [0.065, 0.56],
        [0.115, 0.4],
        [0.16, 0.26],
    ].slice(0, hoyt ? 2 : 4))
        for (const v of [0, 1])
            gran(
                g,
                v ? b - u * m * 0.92 : u * m,
                bakke + 5,
                h * k * (v ? 0.94 : 1) * (hoyt ? 0.62 : 1)
            );
    for (let i = 0; i < b / 9; i++) {
        const x = rn(0, b);
        strek(
            g,
            [
                [x, bakke + rn(0, 6)],
                [x + rn(-3, 3), bakke - rn(3, 11)],
            ],
            rn(0.8, 1.5)
        );
    }
};
