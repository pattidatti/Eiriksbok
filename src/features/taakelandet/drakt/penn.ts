// Penn og blekk: streker som skjelver litt, vask som har trukket ut, og alt vi tegner med dem.

import { FARGE as F } from './farger';
import { prikk, terning, type G, type Punkt } from './lerret';

let r = terning(23);
export const rn = (a: number, b: number) => a + r() * (b - a);
/** Samme tall gir samme tegning hver gang. */
export const nyPenn = (fro: number) => (r = terning(fro));

/** Så langt rekker blekket i pennen. Med lite blekk stopper tegningen på veien. */
let igjen = Infinity,
    brukt = 0;
/** Tegner bare så mye som blekket rekker til, og svarer hvor mye hele tegningen trenger. */
export const medBlekk = (blekk: number, tegn: () => void) => {
    igjen = blekk;
    brukt = 0;
    tegn();
    igjen = Infinity;
    return brukt;
};
/** Er det blekk igjen til noe som tar så mye? */
export const harBlekk = (n: number) => {
    brukt += n;
    igjen -= n;
    return igjen > 0;
};
/** En pennestrek gjennom punktene. Trykket går opp og ned, og tynnes ut i endene. */
export const strek = (
    g: G,
    P: Punkt[],
    w = 1.4,
    f: string = F.blekk,
    { skj = 0.35, ut = true } = {}
) => {
    const Q: Punkt[] = [];
    for (let i = 0; i < P.length - 1; i++) {
        const [a, b] = P[i],
            [c, d] = P[i + 1],
            n = Math.max(2, Math.ceil(Math.hypot(c - a, d - b) / 3));
        for (let k = 0; k < n; k++) Q.push([a + ((c - a) * k) / n, b + ((d - b) * k) / n]);
    }
    Q.push(P[P.length - 1]);
    const n = Q.length,
        s1 = r() * 6,
        s2 = r() * 6,
        p = (k: number): Punkt => [
            Q[k][0] + Math.sin(s2 + k * 0.55) * skj + Math.sin(k * 1.7) * skj * 0.4,
            Q[k][1] + Math.cos(s1 + k * 0.6) * skj,
        ];
    const rekker = Math.min(n - 1, igjen);
    brukt += n;
    igjen -= n;
    g.strokeStyle = f;
    for (let i = 0; i < rekker; i++) {
        const t = i / n;
        g.lineWidth =
            w *
            (ut ? Math.min(1, Math.min(t, 1 - t) * 7 + 0.25) : 1) *
            (0.75 + 0.25 * Math.sin(s1 + t * 9));
        g.beginPath();
        g.moveTo(...p(i));
        g.lineTo(...p(i + 1));
        g.stroke();
    }
};
export const buen = (x: number, y: number, a: number, b: number, rx: number, ry = rx, n = 14) =>
    Array.from({ length: n + 1 }, (_, i): Punkt => {
        const v = a + ((b - a) * i) / n;
        return [x + Math.cos(v) * rx, y + Math.sin(v) * ry];
    });
export const mykform = (g: G, p: Punkt[], f: string) => {
    g.fillStyle = f;
    g.beginPath();
    const m = (a: Punkt, b: Punkt): Punkt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    g.moveTo(...m(p[0], p[1]));
    for (let i = 1; i <= p.length; i++) {
        const a = p[i % p.length],
            b = p[(i + 1) % p.length];
        g.quadraticCurveTo(...a, ...m(a, b));
    }
    g.fill();
};
/** En ujevn flekk. `uro` er hvor mye kanten bukter seg, og høy `rund` gir rettere sider. */
export const klatt = (
    x: number,
    y: number,
    b: number,
    h: number,
    uro: number,
    rund = 5,
    n = 44
): Punkt[] => {
    const f1 = r() * 9,
        f2 = r() * 9;
    return Array.from({ length: n }, (_, i): Punkt => {
        const v = (i / n) * Math.PI * 2,
            c = Math.cos(v),
            s = Math.sin(v),
            q = (Math.abs(c) ** rund + Math.abs(s) ** rund) ** (-1 / rund),
            k =
                (Math.sin(v * 5 + f1) * 0.5 + Math.sin(v * 11 + f2) * 0.3 + (r() - 0.5) * 0.5) *
                uro;
        return [x + b / 2 + c * q * (b / 2 - k - uro), y + h / 2 + s * q * (h / 2 - k - uro)];
    });
};
/** Tynnet tusj som har trukket ut: gjennomsiktig, med mørkere kant der vannet stoppet. */
export const vask = (g: G, b: number, h: number, a: number, uro: number, rund?: number) => {
    nyPenn(Math.round(b * 7 + h));
    for (const [inn, del] of [
        [0, 0.26],
        [2.5, 0.3],
        [6, 0.5],
    ])
        mykform(
            g,
            klatt(inn, inn, b - inn * 2, h - inn * 2, uro, rund),
            `rgba(20,15,21,${a * del})`
        );
};
/** Ett drag med en bred, halvtørr pensel. Endene er rufsete, og bustene synes. */
export const drag = (g: G, b: number, h: number, a: number, f: string = F.natt) => {
    nyPenn(61);
    const n = Math.round(h / 1.9),
        bukt = (i: number) => Math.sin(i * 0.34 + 1) * 6 + Math.sin(i * 1.3) * 4;
    for (let i = 0; i < n; i++) {
        const y = 5 + ((h - 10) * (i + 0.5)) / n,
            // Midt på penselen er det mest tusj, og der når den lengst ut.
            q = Math.abs(i / (n - 1) - 0.5) * 2,
            v = 6 + q ** 3 * 24 + bukt(i) + rn(0, 14),
            w = 6 + q ** 3 * 18 + bukt(i + 31) + rn(0, 22);
        strek(
            g,
            [
                [Math.max(3, v), y + rn(-0.8, 0.8)],
                [b * 0.35, y + rn(-1, 1)],
                [b * 0.7, y + rn(-1, 1)],
                [b - Math.max(3, w), y + rn(-0.8, 0.8)],
            ],
            (h / n) * rn(1.5, 2.6),
            f,
            { skj: 0.4 }
        );
    }
    // Vann i tusjen: tynnest øverst og nederst.
    const tynn = g.createLinearGradient(0, 0, 0, h);
    tynn.addColorStop(0, `rgba(0,0,0,${1 - a * 0.55})`);
    tynn.addColorStop(0.3, `rgba(0,0,0,${1 - a})`);
    tynn.addColorStop(0.7, `rgba(0,0,0,${1 - a})`);
    tynn.addColorStop(1, `rgba(0,0,0,${1 - a * 0.55})`);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = tynn;
    g.fillRect(0, 0, b, h);
    g.globalCompositeOperation = 'source-over';
};
/** En runding tegnet med to raske penntak. */
export const runding = (g: G, s: number, f: string, w: number) => {
    nyPenn(9);
    const m = s / 2,
        R = m - w * 1.6;
    strek(g, buen(m, m, -2.2, 4.3, R, R * 0.985, 40), w, f, { skj: 0.5 });
    strek(g, buen(m + 0.6, m - 0.4, 0.4, 5.2, R - w * 0.9, R - w * 0.6, 40), w * 0.45, f, {
        skj: 0.6,
    });
};
/** En ring malt med en halvtørr pensel, tykkest der den begynner. */
export const malring = (g: G, s: number, f: string) => {
    nyPenn(14);
    const m = s / 2;
    for (let i = 0; i < 7; i++) {
        const R = m - 5 - i * 1.5;
        strek(g, buen(m, m, -1.45 + rn(0, 0.12), 4.62 - rn(0, 0.5), R, R, 46), rn(1.5, 2.4), f, {
            skj: 0.35,
        });
    }
};
/** Blekk som har sprutet: en flekk i midten, og dråper som fløy av. */
export const sprut = (g: G, s: number, a: number) => {
    nyPenn(41);
    const m = s / 2,
        n = 30,
        f = `rgba(20,15,21,${a})`;
    mykform(
        g,
        Array.from({ length: n }, (_, i): Punkt => {
            const v = (i / n) * Math.PI * 2,
                R = s * (i % 5 ? rn(0.19, 0.235) : rn(0.27, 0.41));
            return [m + Math.cos(v) * R * 1.12, m + Math.sin(v) * R * 0.86];
        }),
        f
    );
    g.fillStyle = f;
    for (let i = 0; i < 15; i++) {
        const v = rn(0, Math.PI * 2),
            R = s * rn(0.34, 0.47),
            r = s * rn(0.007, 0.024);
        g.beginPath();
        g.ellipse(m + Math.cos(v) * R, m + Math.sin(v) * R, r * rn(1.2, 2.4), r, v, 0, 7);
        g.fill();
    }
};
/** Ei ramme i blekk. Strekene går litt forbi hverandre i hjørnene. */
export const ramme = (g: G, s: number, f: string, w: number, dobbel = false) => {
    nyPenn(31);
    const i = 5,
        o = s - i;
    for (const [d, t] of dobbel
        ? [
              [0, w],
              [3.4, w * 0.6],
          ]
        : [[0, w]])
        for (const [a, b] of [
            [
                [i + d - 3, i + d],
                [o - d + 3, i + d + 0.6],
            ],
            [
                [o - d, i + d - 3],
                [o - d - 0.5, o - d + 3],
            ],
            [
                [o - d + 3, o - d],
                [i + d - 3, o - d - 0.6],
            ],
            [
                [i + d, o - d + 3],
                [i + d + 0.5, i + d - 3],
            ],
        ] as [Punkt, Punkt][])
            strek(g, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], t, f, { skj: 0.45 });
};
/** Rødt felt med graner i, der den første bokstaven i en tittel står. */
export const initialfelt = (g: G, s: number) => {
    nyPenn(52);
    mykform(g, klatt(1, 1, s - 2, s - 2, 1.1, 9), F.rod);
    const k = '#ecd3a8';
    for (const [d, w] of [
        [6, 1.5],
        [9.5, 0.7],
    ])
        for (const [a, b] of [
            [
                [d, d],
                [s - d, d],
            ],
            [
                [s - d, d],
                [s - d, s - d],
            ],
            [
                [s - d, s - d],
                [d, s - d],
            ],
            [
                [d, s - d],
                [d, d],
            ],
        ] as [Punkt, Punkt][])
            strek(g, [a, b], w, k, { ut: false, skj: 0.3 });
    g.globalAlpha = 0.75;
    for (const [x, h] of [
        [15, 26],
        [23, 17],
        [s - 16, 30],
        [s - 25, 18],
    ])
        gran(g, x, s - 11, h, k, 0.8);
    // Slitasje: bokplata har ikke trykket like hardt overalt.
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 90; i++)
        prikk(g, rn(0, s), rn(0, s), rn(0.2, 0.7), `rgba(0,0,0,${rn(0.2, 0.6)})`);
    g.globalCompositeOperation = 'source-over';
};
/** Papiret: fibrer, flekker og litt ujevn farge. Kan ligge flis ved flis. */
export const papir = (g: G, b: number, h: number) => {
    const q = terning(5);
    g.fillStyle = F.papir;
    g.fillRect(0, 0, b, h);
    for (let i = 0; i < 9; i++) {
        const x = q() * b,
            y = q() * h,
            R = 40 + q() * 70,
            lys = q() < 0.5;
        for (const dx of [-b, 0, b])
            for (const dy of [-h, 0, h]) {
                const s = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, R);
                s.addColorStop(0, lys ? '#fff0c82e' : '#94602a1a');
                s.addColorStop(1, lys ? '#fff0c800' : '#94602a00');
                g.fillStyle = s;
                g.fillRect(x + dx - R, y + dy - R, R * 2, R * 2);
            }
    }
    for (let i = 0; i < (b * h) / 60; i++) {
        g.fillStyle =
            q() < 0.5
                ? `rgba(110,70,30,${0.03 + q() * 0.11})`
                : `rgba(255,245,215,${0.04 + q() * 0.15})`;
        g.fillRect(q() * b, q() * h, 0.5 + q() * 2.2, 0.4 + q() * 0.5);
    }
};
/** Ei gammel gran med hengende greiner. */
export const gran = (g: G, x: number, y: number, h: number, f: string = F.blekk, tett = 1) => {
    strek(
        g,
        [
            [x + rn(-1, 1), y - h],
            [x + rn(-0.6, 0.6), y - h * 0.5],
            [x, y],
        ],
        Math.min(9, h * 0.026) + 0.5,
        f,
        { ut: false }
    );
    const n = Math.round((h / (3 + h * 0.022)) * tett);
    for (let i = 0; i < n; i++) {
        const t = (i + 0.6) / n,
            b = h * 0.27 * t ** 0.85 * rn(0.75, 1.15),
            v = y - h + t * h * 0.93;
        for (const s of [-1, 1]) {
            if (r() < 0.06) continue;
            strek(
                g,
                [
                    [x, v],
                    [x + s * b * 0.55, v + h * 0.03],
                    [x + s * b, v + h * 0.075 + rn(-1, 1)],
                ],
                Math.min(3.4, h * 0.015) + 0.55,
                f,
                { skj: 0.3 }
            );
            const kvister = h > 160 ? 7 : h > 30 ? 3 : 0;
            for (let k = 0; k < kvister; k++) {
                const u = h > 160 ? 0.2 + k * 0.12 : 0.35 + k * 0.25;
                strek(
                    g,
                    [
                        [x + s * b * u, v + h * 0.03 * u + 1],
                        [
                            x + s * b * (u + 0.05),
                            v + h * 0.03 * u + Math.min(20, h * rn(0.04, 0.08)),
                        ],
                    ],
                    Math.min(1.8, 0.5 + h * 0.003),
                    f,
                    { skj: 0.2 }
                );
            }
        }
    }
};
/** Tåke: myke drag. `f` er fargen som r,g,b. */
export const taake = (g: G, x: number, y: number, b: number, h: number, a: number, f: string) => {
    for (let i = 0; i < 40; i++) {
        const u = r(),
            m = Math.sin(Math.PI * (0.14 + 0.72 * u)),
            X = x + b * (0.06 + 0.88 * u),
            Y = y + h / 2 + rn(-1, 1) * h * 0.3 * m,
            R = Math.max(1, h * rn(0.28, 0.62) * m),
            q = g.createRadialGradient(0, 0, 0, 0, 0, R);
        q.addColorStop(0, `rgba(${f},${0.24 * a})`);
        q.addColorStop(1, `rgba(${f},0)`);
        g.fillStyle = q;
        g.save();
        g.translate(X, Y);
        g.scale(2.2, 1);
        g.fillRect(-R, -R, R * 2, R * 2);
        g.restore();
    }
};
/** Voksesegl. Brukes som merke og som lukkeknapp. */
export const segl = (g: G, x: number, y: number, R: number) => {
    nyPenn(77);
    const f = r() * 9,
        rundt = (k0: number) => {
            g.beginPath();
            for (let i = 0; i <= 30; i++) {
                const v = (i / 30) * Math.PI * 2,
                    k = R * k0 * (1 + Math.sin(v * 3 + f) * 0.05 + Math.sin(v * 7 + f) * 0.035);
                g[i ? 'lineTo' : 'moveTo'](x + Math.cos(v) * k, y + Math.sin(v) * k);
            }
            g.closePath();
        },
        q = g.createRadialGradient(x - R * 0.4, y - R * 0.5, R * 0.1, x, y, R * 1.1);
    q.addColorStop(0, '#b04436');
    q.addColorStop(0.5, '#7f1f19');
    q.addColorStop(1, '#4c0f0d');
    rundt(1);
    g.fillStyle = q;
    g.fill();
    g.strokeStyle = '#45100d';
    g.lineWidth = R * 0.1;
    g.beginPath();
    g.arc(x, y, R * 0.74, 0, 7);
    g.stroke();
    g.strokeStyle = '#ffffff2b';
    g.lineWidth = R * 0.06;
    g.beginPath();
    g.arc(x + 0.5, y + 1, R * 0.74, 0.3, 2.8);
    g.stroke();
};
