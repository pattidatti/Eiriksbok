// Alt som gjør byen til en by: muren du kan gå på, tårnene, portene, klokketårnet, torget med bodene,
// og alt rotet folk har stående ute.

import * as T from 'three';
import { GLO, fro, ny, tilf, type Bygg } from './bygg';
import { ball, dreid, lokk, ring, slange, stang } from './former';
import {
    K,
    STEIN,
    STEIN2,
    STEIN3,
    TAKENE,
    TRE,
    TRE2,
    TRE3,
    dor,
    efoy,
    kanter,
    lanterne,
    vindu,
} from './hus';

const JERN = '#4a4660',
    GULL = '#f2c04e',
    STEINER = [STEIN, STEIN2, STEIN3, '#c6c0d0'];
const fin = (f: () => void) => {
    if (K.fin) f();
};
/** Løse steiner malt inn på en rett vegg som vender mot +z (s = 1) eller -z. */
const steinflekker = (
    b: Bygg,
    n: number,
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    z: number,
    s = 1
) =>
    fin(() => {
        for (let i = 0; i < n; i++)
            b.boks(
                0.45 + tilf() * 0.5,
                0.24 + tilf() * 0.16,
                0.1,
                STEINER[Math.floor(tilf() * 4)],
                x0 + tilf() * (x1 - x0),
                y0 + tilf() * (y1 - y0),
                z + s * 0.01
            );
    });
/** Hjørnesteiner annenhver vei oppover. */
const hjorner = (b: Bygg, hx: number, hz: number, y0: number, y1: number, x = 0, z = 0) =>
    fin(() => {
        for (const s of [-1, 1])
            for (const e of [-1, 1])
                for (let k = 0; k < (y1 - y0) / 0.52; k++)
                    b.boks(
                        k % 2 ? 0.75 : 0.46,
                        0.46,
                        k % 2 ? 0.46 : 0.75,
                        k % 2 ? STEIN : '#c6c0d0',
                        x + s * (hx - 0.14),
                        y0 + 0.24 + k * 0.52,
                        z + e * (hz - 0.14)
                    );
    });
/** Et kjegletak av takstein, med knekk nederst. */
const spisstak = (
    b: Bygg,
    r: number,
    h: number,
    y: number,
    f: [string, string, string],
    n = 14,
    x = 0,
    z = 0,
    ry = 0
) => {
    const rader = K.fin ? 7 : 3,
        k = n > 6 ? kanter(n) : n;
    for (let i = 0; i < rader; i++) {
        const t0 = i / rader,
            t1 = (i + 1) / rader,
            R = (t: number) => r * Math.pow(1 - t, 0.9) * (1 + 0.12 * (1 - t) * (1 - t) * (1 - t)),
            H = (t: number) => y + h * t;
        b.legg(
            new T.CylinderGeometry(
                R(t1),
                R(t0) + (K.fin ? 0.07 : 0),
                H(t1) - H(t0) + 0.04,
                k,
                1,
                true
            ),
            (px, _, pz) =>
                f[
                    Math.abs(
                        Math.floor(
                            Math.sin(
                                Math.round((Math.atan2(px - x, pz - z) / 6.283) * k) * 7.7 + i * 3.1
                            ) * 3
                        )
                    ) % 3
                ],
            x,
            (H(t0) + H(t1)) / 2,
            z,
            0,
            ry
        );
    }
    b.legg(new T.CylinderGeometry(r * 1.1, r * 0.9, 0.12, k), TRE2, x, y - 0.02, z, 0, ry);
};
/** Stang med gullknapp og et sted å feste flagget. */
const flaggstang = (b: Bygg, y: number, h: number, x = 0, z = 0) => {
    stang(b, [x, y, z], [x, y + h, z], 0.07, 0.045, TRE3, 5);
    ball(b, 0.13, GULL, x, y + h + 0.08, z, 0, 0, 0, 1, 0);
};

/* ---------- muren ---------- */
/** Hvor høyt gangveien på muren ligger. */
export const MURHOYDE = 4.6;
export const MUR = { l: 4.24, ut: 0.9, inn: -1.35 };
export const mur = (nr: number) => () => {
    fro(80 + nr);
    const b = ny(),
        { l, ut, inn } = MUR,
        d = ut - inn,
        m = (ut + inn) / 2;
    b.boks(l, 1.1, d + 0.5, STEIN2, 0, 0.2, m).boks(
        l,
        MURHOYDE - 0.3,
        d,
        STEIN3,
        0,
        (MURHOYDE - 0.3) / 2,
        m
    );
    steinflekker(b, 15, -l / 2 + 0.3, l / 2 - 0.3, 0.9, 4, inn, -1);
    steinflekker(b, 11, -l / 2 + 0.3, l / 2 - 0.3, 0.9, 4, ut);
    // Gangveien av planker på bjelker, og brystningen ytterst.
    fin(() => {
        for (let i = 0; i < 9; i++)
            b.boks(
                0.45,
                0.1,
                d + 0.2,
                i % 3 ? TRE : '#9a6a3d',
                -l / 2 + 0.235 + i * 0.471,
                MURHOYDE - 0.05,
                m - 0.15
            );
        for (const x of [-1.4, 0, 1.4])
            b.boks(0.2, 0.22, 0.75, TRE2, x, MURHOYDE - 0.24, inn - 0.1);
    });
    b.boks(l, 0.24, d + 0.12, TRE2, 0, MURHOYDE - 0.2, m - 0.1);
    b.boks(l, 0.75, 0.5, STEIN3, 0, MURHOYDE + 0.33, ut - 0.2);
    for (const x of [-1.42, 0, 1.42]) {
        b.boks(0.86, 0.62, 0.54, STEIN, x, MURHOYDE + 0.98, ut - 0.2);
        fin(() => void b.boks(0.96, 0.13, 0.64, STEIN2, x, MURHOYDE + 1.33, ut - 0.2));
    }
    if (nr === 1) efoy(b, 0.5, inn - 0.02, Math.PI, 3.9, 2.6, 26);
    if (nr === 2) {
        // Støttepilar og en fakkel.
        b.boks(0.9, 3.4, 0.9, STEIN2, 0, 1.7, inn - 0.35).boks(
            1.05,
            0.3,
            1.05,
            STEIN,
            0,
            3.45,
            inn - 0.35
        );
        lanterne(b, 0, 2.7, inn - 0.8, Math.PI);
    }
    return b.geo(0.26);
};
/** Rundt tårn på utsiden av muren. */
export const murtaarn = () => {
    fro(84);
    const b = ny(),
        n = kanter(16);
    dreid(
        b,
        [
            [3.7, -0.6],
            [3.45, 0.6],
            [3.15, 0.9],
            [3.0, 8.2],
            [3.5, 8.8],
            [3.55, 9.4],
        ],
        n,
        (_, y) => (y < 0.8 ? STEIN2 : y > 8.2 ? STEIN2 : STEIN3)
    );
    fin(() => {
        for (let i = 0; i < 46; i++) {
            const a = i * 2.39996,
                y = 1.2 + (i / 46) * 6.8;
            b.boks(0.72, 0.36, 0.12, STEINER[i % 4], Math.sin(a) * 3.1, y, Math.cos(a) * 3.1, 0, a);
        }
        for (let i = 0; i < 14; i++)
            b.boks(
                0.24,
                0.5,
                0.5,
                STEIN2,
                Math.sin(i * 0.449) * 3.3,
                8.45,
                Math.cos(i * 0.449) * 3.3,
                0,
                i * 0.449
            );
    });
    for (let i = 0; i < 6; i++) {
        const a = i * 1.0472 + 0.3;
        b.boks(0.34, 1.7, 0.34, TRE2, Math.sin(a) * 3.05, 10.1, Math.cos(a) * 3.05, 0, a);
    }
    b.legg(new T.CylinderGeometry(2.7, 2.7, 0.1, n), TRE, 0, 9.35, 0);
    spisstak(b, 4.05, 5.6, 10.9, TAKENE.rod, 16);
    flaggstang(b, 16.1, 2.6);
    for (const a of [0, 1.9, -1.9])
        vindu(b, Math.sin(a) * 3.05, 5.4, Math.cos(a) * 3.05, a, 0.5, 1.3, { skodder: false });
    return b.geo(0.2);
};
/** Porten: to firkanttårn ute, og gangveien rett over åpningen. */
export const PORT = { halv: 3.1, taarn: 4.75, bak: 2.55, l: 11.4 };
export const port = () => {
    fro(85);
    const b = ny(),
        { ut, inn } = MUR,
        m = (ut + inn) / 2,
        d = ut - inn;
    for (const s of [-1, 1]) {
        const x = s * PORT.taarn,
            z = PORT.bak;
        // Murstykket bak tårnet.
        b.boks(
            PORT.l / 2 - PORT.halv,
            MURHOYDE - 0.1,
            d,
            STEIN3,
            s * (PORT.halv + (PORT.l / 2 - PORT.halv) / 2),
            (MURHOYDE - 0.1) / 2,
            m
        );
        steinflekker(b, 9, s > 0 ? 3.5 : -5.3, s > 0 ? 5.3 : -3.5, 0.5, 4, inn, -1);
        // Tårnet foran.
        b.boks(3.7, 1.3, 3.7, STEIN2, x, 0.2, z).boks(3.3, 8.8, 3.3, STEIN3, x, 4.4, z);
        hjorner(b, 1.65, 1.65, 0.8, 8.6, x, z);
        steinflekker(b, 16, x - 1.2, x + 1.2, 1, 8.2, z + 1.65);
        b.boks(3.9, 0.5, 3.9, STEIN2, x, 8.9, z);
        for (const e of [-1, 1])
            for (const g of [-1, 1]) b.boks(0.36, 1.3, 0.36, TRE2, x + e * 1.45, 9.7, z + g * 1.45);
        b.boks(3.4, 0.7, 3.4, STEIN3, x, 9.3, z);
        spisstak(b, 3.05, 4.4, 10.3, TAKENE.bla, 4, x, z, Math.PI / 4);
        flaggstang(b, 14.5, 2, x, z);
        for (const y of [3.3, 6.5]) vindu(b, x, y, z + 1.66, 0, 0.5, 1.2, { skodder: false });
        lanterne(b, x - s * 1.2, 3.1, z + 1.68, 0);
        lanterne(b, s * 3.6, 3, inn - 0.02, Math.PI);
        // Portdøra står åpen inn mot siden.
        b.boks(0.22, 3.4, 2.6, '#8a5a34', s * 2.92, 1.75, 2.3);
        fin(() => {
            for (const y of [0.7, 1.75, 2.8]) b.boks(0.28, 0.2, 2.62, JERN, s * 2.9, y, 2.3);
            for (let i = 0; i < 12; i++)
                ball(
                    b,
                    0.06,
                    GULL,
                    s * 2.76,
                    0.7 + Math.floor(i / 4) * 1.05,
                    1.3 + (i % 4) * 0.66,
                    0,
                    0,
                    0,
                    1,
                    0
                );
        });
    }
    // Buen over åpningen, stein for stein.
    const N = K.fin ? 11 : 7;
    for (let i = 0; i < N; i++) {
        const a = ((i + 0.5) / N) * Math.PI,
            c = Math.cos(a),
            s = Math.sin(a);
        b.boks(
            (Math.PI * 3.2) / N + 0.08,
            0.62,
            d + 0.24,
            i % 2 ? STEIN : '#c6c0d0',
            c * 3.15,
            2.45 + s * 1.62,
            m,
            0,
            0,
            a - Math.PI / 2
        );
    }
    for (const s of [-1, 1])
        for (let i = 0; i < 3; i++)
            b.boks(
                1.7 - i * 0.55,
                0.62,
                d,
                STEIN3,
                s * (PORT.halv - 0.65 + i * 0.28),
                4.15 - i * 0.5,
                m
            );
    b.boks(6.4, 0.5, d + 0.1, STEIN3, 0, MURHOYDE - 0.35, m);
    b.boks(PORT.l, 0.16, d + 0.2, TRE, 0, MURHOYDE - 0.08, m - 0.05);
    fin(() => {
        // Fallgitteret henger oppe i buen.
        for (let i = 0; i < 7; i++)
            b.boks(0.13, 1.15, 0.13, JERN, -2.1 + i * 0.7, 3.75, 0.55).kjegle(
                0.1,
                0.3,
                4,
                JERN,
                -2.1 + i * 0.7,
                3.05,
                0.55,
                Math.PI
            );
        b.boks(4.7, 0.12, 0.16, JERN, 0, 3.6, 0.55);
    });
    // Brystning over porten med byens skjold: et gyllent tre på blått.
    b.boks(6.2, 0.8, 0.5, STEIN3, 0, MURHOYDE + 0.35, ut - 0.2);
    for (const x of [-2.3, -0.8, 0.8, 2.3])
        b.boks(0.9, 0.6, 0.54, STEIN, x, MURHOYDE + 1.0, ut - 0.2);
    b.legg(
        new T.CylinderGeometry(0.95, 0.95, 0.14, kanter(16)),
        GULL,
        0,
        4.95,
        ut + 0.15,
        Math.PI / 2
    );
    b.legg(
        new T.CylinderGeometry(0.8, 0.8, 0.18, kanter(16)),
        '#4d7fb5',
        0,
        4.95,
        ut + 0.17,
        Math.PI / 2
    );
    b.boks(0.13, 0.75, 0.06, GULL, 0, 4.75, ut + 0.28);
    for (const [x, y, r] of [
        [0, 5.3, 0.3],
        [-0.3, 5.08, 0.22],
        [0.3, 5.08, 0.22],
    ])
        ball(b, r, GULL, x, y, ut + 0.27, 0, 0, 0, [1, 1, 0.25], 1);
    return b.geo(0.22);
};
/** Trappa opp til muren. Går langs egen x, fra bakken ved -x til gangveien ved +x. */
export const TRAPP = { l: 9.2, b: 1.9 };
export const murtrapp = () => {
    fro(86);
    const b = ny(),
        n = K.fin ? 17 : 6,
        { l, b: br } = TRAPP;
    for (let i = 0; i < n; i++) {
        const h = ((i + 1) / n) * MURHOYDE,
            x = -l / 2 + ((i + 0.5) / n) * l;
        b.boks(l / n + 0.02, h, br, i % 2 ? STEIN3 : STEIN, x, h / 2 - 0.02, 0);
        fin(
            () =>
                void b.boks(
                    l / n + 0.08,
                    0.1,
                    br + 0.1,
                    i % 2 ? '#c6c0d0' : STEIN,
                    x - 0.03,
                    h - 0.03,
                    0
                )
        );
    }
    b.boks(1.9, MURHOYDE, br, STEIN3, l / 2 + 0.95, MURHOYDE / 2 - 0.02, 0);
    // Rekkverket på innsiden av byen.
    const z = br / 2 - 0.08;
    for (let i = 0; i <= 5; i++) {
        const t = i / 5;
        b.boks(0.13, 1, 0.13, TRE2, -l / 2 + t * l, t * MURHOYDE + 0.5, z);
    }
    stang(b, [-l / 2 - 0.1, 0.98, z], [l / 2 + 0.1, MURHOYDE + 0.98, z], 0.07, 0.07, TRE2, 5);
    b.boks(1.9, 0.12, 0.12, TRE2, l / 2 + 0.95, MURHOYDE + 0.98, z).boks(
        0.13,
        1,
        0.13,
        TRE2,
        l / 2 + 1.85,
        MURHOYDE + 0.5,
        z
    );
    fin(() => {
        const p = (x: number, r: number) => {
            dreid(
                b,
                [
                    [r * 0.7, 0],
                    [r, r * 1.2],
                    [r * 0.9, r * 1.25],
                    [0, r * 1.1],
                ],
                8,
                '#c0714a',
                x,
                0,
                br / 2 + 0.5
            );
            for (let i = 0; i < 5; i++)
                ball(
                    b,
                    r * 0.62,
                    i % 2 ? '#6fa84a' : '#8cc061',
                    x + Math.sin(i * 1.26) * r * 0.5,
                    r * 1.5,
                    br / 2 + 0.5 + Math.cos(i * 1.26) * r * 0.5,
                    0,
                    0,
                    0,
                    1,
                    0
                );
            for (let i = 0; i < 6; i++)
                ball(
                    b,
                    r * 0.24,
                    ['#ff7f96', '#ffd35e', '#f4f0ff'][i % 3],
                    x + Math.sin(i) * r * 0.7,
                    r * 2,
                    br / 2 + 0.5 + Math.cos(i) * r * 0.7,
                    0,
                    0,
                    0,
                    1,
                    0
                );
        };
        p(l * 0.2, 0.42);
        p(l * 0.32, 0.32);
    });
    return b.geo(0.2);
};

/* ---------- klokketårnet ---------- */
/** Kjernen er firkantet, trappa går én gang rundt utenpå, og klokkerommet er øverst. */
export const KLOKKE = { halv: 2.7, trapp: 1.7, etasje: 4.25, gulv: 17 };
export const klokketaarn = () => {
    fro(87);
    const b = ny(),
        { halv: H, trapp: W, etasje: E, gulv: G } = KLOKKE,
        c = H + W / 2;
    b.boks(H * 2 + 0.7, 1.2, H * 2 + 0.7, STEIN2, 0, 0.1, 0);
    b.boks(H * 2, G - 0.1, H * 2, STEIN3, 0, G / 2, 0);
    hjorner(b, H, H, 0.6, G - 0.6);
    for (let k = 0; k < 4; k++) {
        const q = ny();
        steinflekker(q, 24, -H + 0.7, H - 0.7, 0.8, G - 1.2, H);
        // Høye buevinduer der trappa ikke går, og en rose øverst.
        const yv = ((k * E + 9.2) % 17) + (k === 3 ? 0 : 0);
        if (yv > 3 && yv < G - 2.5) vindu(q, 0, yv, H + 0.01, 0, 0.8, 1.9, { skodder: false });
        // Løpet: fra hjørnet ved -x til hjørnet ved +x på denne siden.
        const y0 = k * E,
            n = K.fin ? 13 : 4;
        for (let i = 0; i < n; i++) {
            const x = -H + ((i + 0.5) / n) * H * 2,
                y = y0 + ((i + 1) / n) * E;
            q.boks((H * 2) / n + 0.05, 0.22, W, i % 2 ? TRE : '#9a6a3d', x, y - 0.12, c);
        }
        stang(
            q,
            [-H, y0 - 0.2, c + W / 2 - 0.12],
            [H, y0 + E - 0.2, c + W / 2 - 0.12],
            0.13,
            0.13,
            TRE2,
            4
        );
        // Hjørnet øverst i løpet.
        q.boks(W, 0.22, W, TRE, c, y0 + E - 0.12, c);
        for (const [x, z] of [[c + W / 2 - 0.12, c + W / 2 - 0.12]] as [number, number][]) {
            stang(q, [H, y0 + E - 2.3, H], [x, y0 + E - 0.2, z], 0.12, 0.12, TRE2, 4);
            q.boks(0.16, 1.15, 0.16, TRE2, x, y0 + E + 0.5, z);
        }
        fin(() => {
            for (let i = 0; i <= 3; i++)
                q.boks(
                    0.1,
                    1,
                    0.1,
                    TRE2,
                    -H + (i / 3) * H * 2,
                    y0 + (i / 3) * E + 0.48,
                    c + W / 2 - 0.12
                );
            for (const x of [-1.6, 0, 1.6])
                stang(
                    q,
                    [x, y0 + ((x + H) / (H * 2)) * E - 1.7, H],
                    [x, y0 + ((x + H) / (H * 2)) * E - 0.25, c + W / 2 - 0.2],
                    0.09,
                    0.09,
                    TRE3,
                    4
                );
        });
        stang(
            q,
            [-H, y0 + 0.98, c + W / 2 - 0.12],
            [H, y0 + E + 0.98, c + W / 2 - 0.12],
            0.065,
            0.065,
            TRE2,
            5
        );
        stang(
            q,
            [H, y0 + E + 0.98, c + W / 2 - 0.12],
            [c + W / 2 - 0.12, y0 + E + 0.98, c + W / 2 - 0.12],
            0.065,
            0.065,
            TRE2,
            5
        );
        // Klokkerommet: et rekkverk mellom søylene.
        q.boks(0.75, 4.2, 0.75, STEIN, H - 0.38, G + 2.1, H - 0.38);
        if (k) {
            q.boks(H * 2 - 1.4, 0.14, 0.2, TRE2, 0, G + 0.92, H - 0.2);
            fin(() => {
                for (let i = 0; i < 7; i++)
                    q.boks(0.09, 0.9, 0.09, TRE2, -1.8 + i * 0.6, G + 0.46, H - 0.2);
            });
        }
        // Bue mellom søylene.
        const M2 = K.fin ? 7 : 3;
        for (let i = 0; i < M2; i++) {
            const a = ((i + 0.5) / M2) * Math.PI;
            q.boks(
                (Math.PI * 2.1) / M2 + 0.08,
                0.4,
                0.62,
                i % 2 ? STEIN : '#c6c0d0',
                Math.cos(a) * 2.05,
                G + 2.6 + Math.sin(a) * 1.3,
                H - 0.38,
                0,
                0,
                a - Math.PI / 2
            );
        }
        q.boks(H * 2, 0.45, 0.7, STEIN3, 0, G + 4.3, H - 0.38);
        // Urskiva, én på hver side.
        q.legg(
            new T.CylinderGeometry(1.25, 1.25, 0.2, kanter(20)),
            GULL,
            0,
            G + 6.1,
            H - 0.12,
            Math.PI / 2
        );
        q.legg(
            new T.CylinderGeometry(1.08, 1.08, 0.26, kanter(20)),
            '#fff4dc',
            0,
            G + 6.1,
            H - 0.1,
            Math.PI / 2
        );
        fin(() => {
            for (let i = 0; i < 12; i++)
                q.boks(
                    0.07,
                    i % 3 ? 0.14 : 0.26,
                    0.05,
                    '#5a4a6a',
                    Math.sin(i * 0.5236) * 0.88,
                    G + 6.1 + Math.cos(i * 0.5236) * 0.88,
                    H + 0.05,
                    0,
                    0,
                    -i * 0.5236
                );
        });
        q.boks(0.1, 0.85, 0.05, '#5a4a6a', 0.18, G + 6.42, H + 0.06, 0, 0, -0.5).boks(
            0.13,
            0.58,
            0.05,
            '#5a4a6a',
            -0.2,
            G + 6.0,
            H + 0.06,
            0,
            0,
            1.2
        );
        b.del(q, 0, 0, 0, (k * Math.PI) / 2);
    }
    // Balkongen der trappa ender. Herfra går du inn til klokka, eller tar sats og svever.
    b.boks(H * 2, 0.22, W, TRE, 0, G - 0.12, c);
    for (const x of [-1.6, 0, 1.6])
        stang(b, [x, G - 1.7, H], [x, G - 0.25, c + W / 2 - 0.2], 0.1, 0.1, TRE2, 4);
    b.boks(H * 2 + 0.1, 0.13, 0.13, TRE2, 0, G + 0.98, c + W / 2 - 0.12).boks(
        0.13,
        0.13,
        W,
        TRE2,
        -H,
        G + 0.98,
        c
    );
    for (let i = 0; i <= (K.fin ? 6 : 2); i++)
        b.boks(0.1, 1, 0.1, TRE2, -H + (i / (K.fin ? 6 : 2)) * H * 2, G + 0.48, c + W / 2 - 0.12);
    // Rommet med urverket, og det høye spiret.
    b.boks(H * 2 + 0.3, 0.3, H * 2 + 0.3, STEIN2, 0, G + 4.65, 0);
    b.boks(H * 2 - 0.3, 2.9, H * 2 - 0.3, '#f3e6cf', 0, G + 6.1, 0);
    for (const s of [-1, 1])
        for (const e of [-1, 1])
            b.boks(0.3, 2.9, 0.3, TRE2, s * (H - 0.18), G + 6.1, e * (H - 0.18));
    b.boks(H * 2 + 0.4, 0.3, H * 2 + 0.4, TRE2, 0, G + 7.65, 0);
    spisstak(b, 4.35, 9.5, G + 7.8, ['#4d93a6', '#418396', '#5fa6b7'], 4, 0, 0, Math.PI / 4);
    for (let k = 0; k < 4; k++) {
        const q = ny();
        q.boks(1.1, 1.1, 0.9, '#f3e6cf', 0, G + 9.1, 2.2);
        spisstak(q, 0.95, 1.5, G + 9.6, ['#4d93a6', '#418396', '#5fa6b7'], 4, 0, 2.2, Math.PI / 4);
        vindu(q, 0, G + 9.1, 2.66, 0, 0.45, 0.7, { skodder: false });
        b.del(q, 0, 0, 0, (k * Math.PI) / 2);
    }
    dreid(
        b,
        [
            [0.28, G + 16.4],
            [0.34, G + 16.7],
            [0.1, G + 17.2],
            [0.06, G + 19.4],
            [0, G + 19.6],
        ],
        7,
        GULL
    );
    // Gulvet i klokkerommet, bjelken klokka henger i.
    b.boks(H * 2, 0.2, H * 2, TRE, 0, G - 0.1, 0).boks(H * 2 - 1, 0.34, 0.4, TRE2, 0, G + 4.05, 0);
    for (const s of [-1, 1])
        for (const e of [-1, 1])
            lanterne(b, s * (H - 0.8), G + 2.2, e * (H - 1.1), e > 0 ? Math.PI : 0);
    dor(b, 0.3, 0.1, -H - 0.02, Math.PI, 1.2, 2, '#4f7a6a');
    efoy(b, H + 0.02, 1.2, Math.PI / 2, 6, 1.6, 22);
    return b.geo(0.16);
};
/** Selve klokka. Henger i bjelken og svinger når den slår. */
export const klokke = () => {
    const b = ny();
    dreid(
        b,
        [
            [1.0, -1.75],
            [1.02, -1.62],
            [0.82, -1.25],
            [0.66, -0.7],
            [0.55, -0.35],
            [0.3, -0.12],
            [0, -0.05],
        ],
        16,
        '#e0a83c'
    );
    ring(b, 0.99, 0.06, '#c48a2c', Math.PI * 2, 18, 0, -1.68, 0, Math.PI / 2);
    ring(b, 0.67, 0.03, '#c48a2c', Math.PI * 2, 14, 0, -0.75, 0, Math.PI / 2);
    b.boks(0.18, 0.3, 0.18, JERN, 0, 0, 0);
    ball(b, 0.2, JERN, 0, -1.75, 0, 0, 0, 0, 1, 1);
    return b.geo(0.1);
};

/* ---------- torget ---------- */
export const fontene = () => {
    fro(88);
    const b = ny(),
        n = kanter(20);
    dreid(
        b,
        [
            [2.9, -0.1],
            [2.85, 0.16],
            [2.6, 0.2],
        ],
        n,
        STEIN2
    );
    dreid(
        b,
        [
            [2.35, 0.1],
            [2.3, 0.62],
            [2.45, 0.7],
            [2.42, 0.86],
            [2.1, 0.88],
            [2.0, 0.6],
            [0, 0.5],
        ],
        n,
        STEIN
    );
    fin(() => {
        for (let i = 0; i < 14; i++)
            b.boks(
                0.8,
                0.3,
                0.1,
                STEINER[i % 4],
                Math.sin(i * 0.449) * 2.32,
                0.38,
                Math.cos(i * 0.449) * 2.32,
                0,
                i * 0.449
            );
    });
    dreid(
        b,
        [
            [0.42, 0.5],
            [0.3, 0.75],
            [0.24, 1.6],
            [0.4, 1.85],
            [1.15, 2.05],
            [1.22, 2.18],
            [1.05, 2.2],
            [0.2, 2.02],
        ],
        kanter(14),
        '#cfc8da'
    );
    dreid(
        b,
        [
            [0.2, 2.05],
            [0.14, 2.7],
            [0.5, 2.92],
            [0.54, 3.02],
            [0.1, 2.98],
        ],
        kanter(12),
        '#cfc8da'
    );
    // En liten fisk av gull på toppen, sprettende.
    ball(b, 0.24, GULL, 0, 3.35, 0, 0.5, 0, 0, [0.7, 1.5, 0.85], 1);
    b.kjegle(0.2, 0.34, 4, GULL, 0, 3.78, -0.16, -0.5, 0, 0, [1.2, 1, 0.3]);
    return b.geo(0.14);
};
export const bytre = () => {
    fro(39);
    const b = ny(),
        BARK = '#7c5a45',
        BARK2 = '#8d6850',
        n = kanter(12);
    // En rund benk av stein og tre rundt rota.
    dreid(
        b,
        [
            [3.0, -0.1],
            [2.95, 0.42],
            [2.3, 0.46],
            [2.25, 0.3],
            [0, 0.35],
        ],
        kanter(20),
        (x, y, z) => (Math.hypot(x, z) < 2.2 ? '#7fae48' : y > 0.4 ? STEIN : STEIN3)
    );
    fin(() => {
        for (let i = 0; i < 16; i++)
            b.boks(
                0.98,
                0.1,
                0.62,
                i % 2 ? TRE : '#9a6a3d',
                Math.sin(i * 0.3927) * 2.66,
                0.5,
                Math.cos(i * 0.3927) * 2.66,
                0,
                i * 0.3927
            );
    });
    slange(
        b,
        [
            [0.1, 0.1, 0],
            [-0.1, 1.6, 0.1],
            [0.12, 3.4, 0],
            [0, 5.4, -0.1],
            [0.1, 7, 0],
        ],
        1.05,
        0.42,
        BARK,
        7,
        n
    );
    for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + 0.2;
        slange(
            b,
            [
                [Math.sin(a) * 0.5, 1.5, Math.cos(a) * 0.5],
                [Math.sin(a) * 1.0, 0.62, Math.cos(a) * 1.0],
                [Math.sin(a + 0.2) * 1.95, 0.32, Math.cos(a + 0.2) * 1.95],
            ],
            0.4,
            0.12,
            i % 2 ? BARK : BARK2,
            4,
            6
        );
    }
    const klase: [number, number, number, number][] = [[0, 9.9, 0, 2.7]];
    for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.3,
            r = 3.1 + (i % 2) * 0.5,
            y = 7.5 + (i % 3) * 0.55;
        slange(
            b,
            [
                [0, 4.4 + (i % 3) * 0.5, 0],
                [Math.sin(a) * r * 0.45, 5.9 + (i % 3) * 0.4, Math.cos(a) * r * 0.45],
                [Math.sin(a) * r, y, Math.cos(a) * r],
            ],
            0.42,
            0.16,
            BARK2,
            4,
            6
        );
        klase.push([Math.sin(a) * r, y + 0.7, Math.cos(a) * r, 1.95 + (i % 2) * 0.3]);
    }
    // Lauvet er lagvis: mørkt under, lyst og gyllent på toppen, med småklaser utenpå.
    const farge = (y0: number) => (_: number, y: number) =>
        y > y0 + 1 ? '#ffd66e' : y > y0 ? '#f8bd55' : y > y0 - 0.9 ? '#ec9f42' : '#cf7a38';
    klase.forEach(([x, y, z, r], i) => {
        b.legg(
            new T.IcosahedronGeometry(r, K.fin ? 2 : 1),
            farge(y + r * 0.2),
            x,
            y,
            z,
            i,
            i * 2,
            0,
            [1, 0.78, 1]
        );
        fin(() => {
            for (let k = 0; k < 11; k++) {
                const a = k * 2.4 + i,
                    h = 0.85 - (k / 11) * 1.25,
                    q = Math.sqrt(Math.max(0, 1 - h * h));
                ball(
                    b,
                    r * 0.36,
                    farge(y + r * 0.2),
                    x + Math.sin(a) * q * r * 0.9,
                    y + h * r * 0.72,
                    z + Math.cos(a) * q * r * 0.9,
                    a,
                    0,
                    0,
                    [1, 0.75, 1],
                    0
                );
            }
        });
    });
    // Lykter i greinene.
    for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.75,
            x = Math.sin(a) * 2.7,
            z = Math.cos(a) * 2.7,
            y = 4.4 + (i % 2) * 0.7;
        stang(b, [x, y + 0.2, z], [x, 6.6, z], 0.02, 0.02, TRE3, 3);
        ball(b, 0.24, GLO, x, y, z, 0, 0, 0, [1, 1.15, 1], 1);
        for (const e of [-1, 1])
            dreid(
                b,
                [
                    [0.12, -0.03],
                    [0.12, 0.03],
                ],
                6,
                JERN,
                x,
                y + e * 0.25,
                z
            );
    }
    return b.geo(0.12);
};
type Vare = 'frukt' | 'brod' | 'fisk' | 'toy' | 'krukker';
/** En markedsbod. Den vender mot +z, der kundene står. */
export const bod = (vare: Vare) => () => {
    fro(90 + vare.length);
    const b = ny();
    for (const x of [-1.62, 1.62])
        for (const z of [-0.95, 0.95])
            stang(b, [x, 0, z], [x, z > 0 ? 2.45 : 3, z], 0.08, 0.07, TRE2, 6);
    // Duken over, i striper, med tunger foran.
    const n = K.fin ? 8 : 4;
    for (let i = 0; i < n; i++) {
        const w = 3.7 / n,
            x = -1.85 + (i + 0.5) * w,
            f = i % 2 ? '#fff4dc' : '!#ffffff';
        for (let k = 0; k < 2; k++)
            b.boks(
                w,
                0.06,
                1.32,
                f,
                x,
                2.86 - k * 0.34 - (k ? 0.03 : 0),
                -0.52 + k * 1.24,
                0.2 + k * 0.14
            );
        b.legg(
            new T.CylinderGeometry(w / 2, w / 2, 0.05, 8, 1, false, -Math.PI / 2, Math.PI),
            f,
            x,
            2.26,
            1.36,
            Math.PI / 2
        );
        b.boks(w, 0.2, 0.05, f, x, 2.34, 1.36);
    }
    // Disken av planker, med skrå hylle foran.
    b.boks(3.3, 0.85, 0.75, TRE, 0, 0.45, 0.45);
    fin(() => {
        for (let i = 0; i < 7; i++)
            b.boks(0.44, 0.88, 0.05, i % 2 ? '#9a6a3d' : '#b98350', -1.41 + i * 0.47, 0.46, 0.84);
    });
    b.boks(3.5, 0.09, 1.0, TRE2, 0, 0.92, 0.45);
    if (!K.fin)
        return b
            .boks(
                3,
                0.24,
                0.8,
                {
                    frukt: '#d8604a',
                    brod: '#d9a05a',
                    fisk: '#8fb3c8',
                    toy: '#8a63b8',
                    krukker: '#c0714a',
                }[vare],
                0,
                1.05,
                0.45
            )
            .geo();
    const kurv = (x: number, z: number, r: number, f: string[], rr: number) => {
        dreid(
            b,
            [
                [r * 0.8, 0],
                [r, 0.2],
                [r * 0.93, 0.22],
                [r * 0.75, 0.1],
                [0, 0.1],
            ],
            9,
            '#b98a4c',
            x,
            0.96,
            z
        );
        for (let i = 0; i < 7; i++) {
            const a = i * 1.047,
                q = i === 6 ? 0 : r * 0.58;
            ball(
                b,
                rr,
                f[i % f.length],
                x + Math.sin(a) * q,
                1.16 + (i === 6 ? rr * 0.9 : 0),
                z + Math.cos(a) * q,
                a,
                0,
                0,
                1,
                i % 2
            );
        }
    };
    if (vare === 'frukt') {
        [
            ['#d8433c', '#e4574a'],
            ['#f29a3a', '#f7b04a'],
            ['#86b84a', '#9bcb58'],
            ['#8a4f9e', '#7a4290'],
        ].forEach((f, i) => kurv(-1.2 + i * 0.8, 0.5, 0.36, f, 0.13));
        for (let i = 0; i < 3; i++) {
            ball(b, 0.27, '#e98a35', -1 + i * 1.0, 0.24, 1.3, 0, i, 0, [1, 0.75, 1], 1);
            stang(b, [-1 + i, 0.4, 1.3], [-0.95 + i, 0.55, 1.3], 0.04, 0.03, '#5c8a3f', 5);
        }
    } else if (vare === 'brod') {
        for (let i = 0; i < 7; i++)
            ball(
                b,
                0.17,
                i % 2 ? '#d8954a' : '#c67f3a',
                -1.35 + i * 0.42,
                1.06 + (i % 2) * 0.03,
                0.62,
                0,
                0.5,
                0,
                [1.7, 0.75, 0.9],
                1
            );
        for (let i = 0; i < 3; i++) {
            dreid(
                b,
                [
                    [0.26, 0],
                    [0.28, 0.06],
                    [0.28, 0.17],
                    [0.24, 0.22],
                    [0, 0.22],
                ],
                12,
                '#f4c84f',
                -1.1 + i * 0.62,
                0.96 + (i === 1 ? 0.0 : 0),
                0.2
            );
            stang(
                b,
                [0.9 + i * 0.2, 0.95, 0.15],
                [0.85 + i * 0.24, 1.75, -0.05],
                0.06,
                0.05,
                '#d8954a',
                6
            );
        }
        ring(b, 0.17, 0.055, '#c67f3a', Math.PI * 2, 10, -1.1, 2.0, 0.9);
        ring(b, 0.17, 0.055, '#c67f3a', Math.PI * 2, 10, -0.6, 1.95, 0.9);
        ring(b, 0.17, 0.055, '#c67f3a', Math.PI * 2, 10, 1.05, 2.0, 0.9);
    } else if (vare === 'fisk') {
        for (let i = 0; i < 6; i++) {
            const x = -1.3 + i * 0.52,
                f = i % 3 ? '#8fb3c8' : '#e08a6e';
            ball(b, 0.14, f, x, 1.03, 0.5, 0, 0.25, 0, [0.6, 0.6, 1.9], 1);
            b.kjegle(0.12, 0.2, 4, f, x - 0.07, 1.03, 0.2, Math.PI / 2, 0.25, 0, [1, 1, 0.3]);
            ball(b, 0.025, '#2a2438', x + 0.1, 1.07, 0.7, 0, 0, 0, 1, 0);
        }
        for (let i = 0; i < 4; i++) {
            stang(
                b,
                [-1.2 + i * 0.8, 2.4, 0.75],
                [-1.2 + i * 0.8, 2.1, 0.75],
                0.015,
                0.015,
                TRE3,
                3
            );
            ball(b, 0.1, '#a9c6d6', -1.2 + i * 0.8, 1.88, 0.75, 0, 0, 0, [0.5, 2.1, 0.9], 1);
        }
        dreid(
            b,
            [
                [0.34, 0],
                [0.4, 0.5],
                [0.36, 0.52],
                [0.34, 0.42],
                [0, 0.42],
            ],
            10,
            TRE2,
            1.2,
            0,
            1.4
        );
        ball(b, 0.16, '#8fb3c8', 1.2, 0.5, 1.4, 0.4, 0, 0, [0.6, 1.4, 0.8], 1);
    } else if (vare === 'toy') {
        ['#c8503a', '#ffcf5a', '#5f9a63', '#3f7fa8', '#8a63b8', '#fff4dc'].forEach((f, i) => {
            stang(
                b,
                [-1.4 + (i % 3) * 0.75, 1.03 + (i > 2 ? 0.17 : 0), 0.1],
                [-1.4 + (i % 3) * 0.75, 1.03 + (i > 2 ? 0.17 : 0), 0.85],
                0.11,
                0.11,
                f,
                9
            );
            b.boks(0.5, 0.75 - (i % 2) * 0.12, 0.04, f, -1.35 + i * 0.54, 1.98, -0.72, 0.03);
        });
        for (let i = 0; i < 3; i++)
            dreid(
                b,
                [
                    [0.16, 0],
                    [0.16, 0.05],
                    [0.09, 0.06],
                    [0.09, 0.26],
                    [0, 0.26],
                ],
                8,
                ['#d8604a', '#5fa6b7', '#f2c04e'][i],
                0.85 + i * 0.28,
                0.96,
                0.6
            );
    } else {
        for (let i = 0; i < 6; i++) {
            const f = ['#c0714a', '#6f9fb8', '#d9a05a', '#8a63b8', '#7da06a', '#c0714a'][i],
                h = 0.32 + (i % 3) * 0.1;
            dreid(
                b,
                [
                    [0.1, 0],
                    [0.18, h * 0.35],
                    [0.15, h * 0.7],
                    [0.08, h * 0.82],
                    [0.12, h],
                    [0.07, h],
                ],
                10,
                (_, y) => (y > 0.96 + h * 0.4 && y < 0.96 + h * 0.62 ? '#fff4dc' : f),
                -1.35 + i * 0.54,
                0.96,
                0.35 + (i % 2) * 0.3
            );
        }
        dreid(
            b,
            [
                [0.25, 0],
                [0.42, 0.4],
                [0.3, 0.75],
                [0.2, 0.82],
                [0.28, 0.95],
                [0.18, 0.95],
            ],
            11,
            '#b5623f',
            -1.25,
            0,
            1.4
        );
        dreid(
            b,
            [
                [0.2, 0],
                [0.33, 0.3],
                [0.25, 0.55],
                [0.15, 0.62],
                [0.2, 0.7],
                [0.13, 0.7],
            ],
            11,
            '#7a9fb5',
            1.1,
            0,
            1.35
        );
    }
    // En lykt og et skilt med prisen.
    stang(b, [1.62, 2.4, 0.95], [1.62, 2.1, 1.15], 0.02, 0.02, JERN, 3);
    lanterne(b, 1.62, 1.75, 0.8, 0);
    b.boks(0.5, 0.32, 0.05, '#fff4dc', 0.1, 0.62, 0.9, -0.1)
        .boks(0.3, 0.04, 0.02, TRE2, 0.1, 0.68, 0.94, -0.1)
        .boks(0.2, 0.04, 0.02, TRE2, 0.1, 0.57, 0.94, -0.1);
    return b.geo(0.16);
};
export const tavle = () => {
    fro(95);
    const b = ny();
    for (const s of [-1, 1]) {
        b.fas(0.04)
            .boks(0.24, 3, 0.24, TRE2, s * 1.45, 1.5, 0)
            .fas(0)
            .boks(0.5, 0.4, 0.5, STEIN2, s * 1.45, 0.12, 0);
        stang(b, [s * 1.45, 2.3, 0], [s * 0.9, 2.75, 0], 0.07, 0.07, TRE2, 4);
    }
    b.boks(2.9, 1.6, 0.12, TRE, 0, 1.75, 0);
    for (const y of [0.92, 2.56]) b.boks(3.05, 0.16, 0.2, TRE2, 0, y, 0);
    const lapper: [number, number, number, string][] = [
        [-1.0, 2.05, 0.1, '#fff4dc'],
        [-0.3, 2.12, -0.06, '#ffe6ae'],
        [0.42, 2.0, 0.05, '#fff4dc'],
        [1.05, 2.12, -0.09, '#f7d6c4'],
        [-0.75, 1.38, -0.05, '#ffe6ae'],
        [0.05, 1.42, 0.07, '#fff4dc'],
        [0.82, 1.4, 0.03, '#dfeccb'],
    ];
    lapper.forEach(([x, y, r, f], i) => {
        const h = 0.55 + (i % 3) * 0.08;
        b.boks(0.52, h, 0.03, f, x, y, 0.08, 0.02, 0, r);
        fin(() => {
            for (let k = 0; k < 3; k++)
                b.boks(
                    0.36 - k * 0.07,
                    0.035,
                    0.02,
                    '#8a7a92',
                    x,
                    y + 0.1 - k * 0.12,
                    0.1,
                    0,
                    0,
                    r
                );
            ball(b, 0.045, i % 2 ? '#d8433c' : '#3f7fa8', x, y + h / 2 - 0.05, 0.12, 0, 0, 0, 1, 0);
        });
    });
    for (const s of [-1, 1])
        for (let i = 0; i < (K.fin ? 7 : 2); i++) {
            const n = K.fin ? 7 : 2;
            b.boks(
                3.7 / n - 0.02,
                0.09,
                0.8,
                TAKENE.rod[i % 3],
                -1.85 + (i + 0.5) * (3.7 / n),
                3.02,
                s * 0.32,
                s * 0.62
            );
        }
    b.boks(3.8, 0.14, 0.14, TRE2, 0, 3.28, 0);
    lanterne(b, -1.45, 2.35, 0.12, 0);
    return b.geo(0.2);
};
export const lykt = () => {
    fro(96);
    if (!K.fin)
        return ny()
            .ror(0.08, 0.16, 2.7, 4, JERN, 0, 1.35, 0)
            .boks(0.36, 0.42, 0.36, GLO, 0, 2.9, 0)
            .kjegle(0.32, 0.32, 4, JERN, 0, 3.28, 0, 0, Math.PI / 4)
            .geo(0.12);
    const b = ny();
    dreid(
        b,
        [
            [0.3, 0],
            [0.26, 0.2],
            [0.12, 0.34],
            [0.085, 0.6],
            [0.07, 2.55],
            [0.12, 2.62],
            [0.2, 2.68],
        ],
        kanter(9),
        JERN
    );
    fin(() => {
        for (const s of [-1, 1]) {
            slange(
                b,
                [
                    [0, 2.2, 0],
                    [s * 0.3, 2.3, 0],
                    [s * 0.42, 2.12, 0],
                    [s * 0.32, 2.02, 0],
                ],
                0.03,
                0.02,
                JERN,
                6,
                4
            );
            stang(b, [s * 0.4, 2.1, 0], [s * 0.4, 1.95, 0], 0.012, 0.012, JERN, 3);
            // Blomsterkurver under lykta.
            ball(b, 0.2, '#7fb556', s * 0.4, 1.82, 0, 0, 0, 0, [1, 0.8, 1], 1);
            for (let i = 0; i < 6; i++)
                ball(
                    b,
                    0.065,
                    ['#ff7f96', '#ffd35e', '#f4f0ff'][i % 3],
                    s * 0.4 + Math.sin(i * 1.05) * 0.17,
                    1.85 + (i % 2) * 0.1,
                    Math.cos(i * 1.05) * 0.17,
                    0,
                    0,
                    0,
                    1,
                    0
                );
        }
    });
    dreid(
        b,
        [
            [0.15, 0],
            [0.23, 0.42],
        ],
        6,
        GLO,
        0,
        2.7,
        0
    );
    for (let i = 0; i < (K.fin ? 6 : 0); i++)
        stang(
            b,
            [Math.sin(i * 1.047) * 0.17, 2.68, Math.cos(i * 1.047) * 0.17],
            [Math.sin(i * 1.047) * 0.26, 3.14, Math.cos(i * 1.047) * 0.26],
            0.018,
            0.018,
            JERN,
            3
        );
    dreid(
        b,
        [
            [0.33, 0],
            [0.3, 0.05],
            [0.12, 0.24],
            [0.05, 0.3],
            [0.04, 0.42],
            [0, 0.44],
        ],
        kanter(8),
        JERN,
        0,
        3.12,
        0
    );
    return b.geo(0.12);
};

/* ---------- ting som står ute ---------- */
export const tonne = () => {
    fro(97);
    const b = ny();
    dreid(
        b,
        [
            [0.33, 0],
            [0.42, 0.22],
            [0.45, 0.5],
            [0.42, 0.78],
            [0.34, 1],
            [0.3, 1],
            [0.3, 0.95],
            [0, 0.95],
        ],
        kanter(12),
        (x, _, z) => (Math.floor(((Math.atan2(x, z) + 4) / 6.283) * 12) % 2 ? '#a87443' : '#9a6838')
    );
    fin(() => {
        for (const [y, r] of [
            [0.2, 0.425],
            [0.8, 0.425],
        ])
            ring(b, r, 0.03, JERN, Math.PI * 2, 13, 0, y, 0, Math.PI / 2, 0, 0, [1, 1, 1.6]);
    });
    return b.geo();
};
export const kasse = () => {
    fro(98);
    const b = ny()
        .fas(K.fin ? 0.03 : 0)
        .boks(0.95, 0.95, 0.95, '#b98350', 0, 0.475, 0)
        .fas(0);
    fin(() => {
        for (const s of [-1, 1])
            for (const e of [-1, 1]) {
                b.boks(0.12, 1, 0.12, TRE2, s * 0.44, 0.5, e * 0.44);
                b.boks(1, 0.12, 0.08, TRE2, 0, e > 0 ? 0.93 : 0.08, s * 0.47).boks(
                    0.08,
                    0.12,
                    1,
                    TRE2,
                    s * 0.47,
                    e > 0 ? 0.93 : 0.08,
                    0
                );
            }
        for (const s of [-1, 1])
            b.boks(0.1, 1.05, 0.05, TRE2, 0, 0.5, s * 0.48, 0, 0, 0.75).boks(
                0.05,
                1.05,
                0.1,
                TRE2,
                s * 0.48,
                0.5,
                0,
                0.75
            );
    });
    return b.geo();
};
export const saltsekker = () => {
    fro(99);
    if (!K.fin) return ny().boks(1.3, 0.6, 0.9, '#d2b782', 0, 0.3, 0.2).geo();
    const b = ny(),
        sekk = (x: number, y: number, z: number, r: number, rz = 0, f = '#d9c08f') => {
            dreid(
                b,
                [
                    [0.2, 0],
                    [0.33, 0.12],
                    [0.34, 0.36],
                    [0.22, 0.6],
                    [0.1, 0.68],
                    [0.17, 0.82],
                    [0.1, 0.8],
                ],
                kanter(9),
                f,
                x,
                y,
                z,
                0,
                r,
                rz,
                [1, 1, 0.85]
            );
            fin(
                () =>
                    void ring(
                        b,
                        0.11,
                        0.025,
                        TRE2,
                        Math.PI * 2,
                        8,
                        x - Math.sin(rz) * 0.68,
                        y + 0.68 * Math.cos(rz),
                        z,
                        Math.PI / 2,
                        0,
                        rz
                    )
            );
        };
    sekk(-0.4, 0, 0, 0.3);
    sekk(0.38, 0, 0.05, 1, 0, '#cdb07c');
    sekk(0.0, 0, 0.55, 2, 0.1);
    sekk(0.95, 0.22, 0.15, 0, -1.3, '#cdb07c');
    return b.geo(0.22);
};
export const hoy = () => {
    fro(100);
    if (!K.fin) return ny().boks(1.5, 0.85, 1.05, '#e3c05e', 0, 0.42, 0).geo(0.2);
    const b = ny();
    b.fas(0.1).boks(1.5, 0.85, 1.05, '#e3c05e', 0, 0.42, 0).fas(0);
    fin(() => {
        for (const x of [-0.4, 0.4]) b.boks(0.06, 0.9, 1.1, TRE2, x, 0.43, 0);
        for (let i = 0; i < 26; i++) {
            const a = tilf() * 6.28;
            stang(
                b,
                [(tilf() - 0.5) * 1.4, 0.2 + tilf() * 0.65, (tilf() < 0.5 ? -1 : 1) * 0.52],
                [(tilf() - 0.5) * 1.6, 0.1 + tilf() * 0.9, Math.sign(Math.sin(a)) * 0.64],
                0.02,
                0.008,
                i % 2 ? '#f2d67c' : '#cda645',
                3
            );
        }
    });
    return b.geo(0.2);
};
export const vedstabel = () => {
    fro(101);
    const b = ny();
    for (const s of [-1, 1]) b.boks(0.12, 1.3, 0.8, TRE2, s * 1.15, 0.65, 0);
    if (!K.fin) return b.boks(2.2, 1.05, 0.75, '#a5754a', 0, 0.55, 0).geo();
    for (let y = 0; y < 4; y++)
        for (let i = 0; i < 8 - (y % 2); i++)
            b.legg(
                new T.CylinderGeometry(0.135, 0.135, 0.8, 7),
                (_, _y, z) => (Math.abs(z) > 0.39 ? '#e6c08c' : i % 3 ? '#8a5f3e' : '#74492c'),
                -0.98 + i * 0.28 + (y % 2) * 0.14,
                0.15 + y * 0.25,
                0,
                Math.PI / 2
            );
    b.boks(2.7, 0.08, 1.05, TAKENE.straa[1], 0, 1.4, 0, 0.12);
    return b.geo(0.24);
};
const hjul = (b: Bygg, x: number, y: number, z: number, r: number) => {
    ring(b, r, 0.055, TRE2, Math.PI * 2, kanter(14), x, y, z, 0, Math.PI / 2, 0, [1, 1, 1.5]);
    fin(() => {
        for (let i = 0; i < 4; i++)
            stang(
                b,
                [x, y + Math.sin(i * 0.785) * r, z + Math.cos(i * 0.785) * r],
                [x, y - Math.sin(i * 0.785) * r, z - Math.cos(i * 0.785) * r],
                0.03,
                0.03,
                TRE,
                4
            );
    });
    b.legg(new T.CylinderGeometry(0.11, 0.11, 0.2, 7), JERN, x, y, z, 0, 0, Math.PI / 2);
};
export const vogn = () => {
    fro(102);
    if (!K.fin)
        return ny()
            .boks(1.6, 0.5, 2.6, TRE, 0, 1.1, 0)
            .boks(2, 0.95, 0.9, TRE2, 0, 0.5, 0.8)
            .boks(1.2, 0.5, 1.6, '#e3c05e', 0, 1.5, 0.2)
            .geo();
    const b = ny();
    b.boks(1.5, 0.12, 2.6, TRE, 0, 0.85, 0);
    for (const s of [-1, 1]) {
        fin(() => {
            for (let i = 0; i < 5; i++)
                b.boks(0.09, 0.62, 0.12, TRE2, s * 0.74, 1.15, -1.2 + i * 0.6);
        });
        b.boks(0.08, 0.2, 2.6, '#b98350', s * 0.78, 1.08, 0).boks(
            0.08,
            0.2,
            2.6,
            '#9a6a3d',
            s * 0.78,
            1.36,
            0
        );
        for (const z of [-0.8, 0.85]) hjul(b, s * 0.92, 0.55, z, 0.52);
        stang(b, [s * 0.45, 0.8, 1.2], [s * 0.3, 0.55, 2.6], 0.05, 0.045, TRE2, 5);
    }
    b.boks(1.5, 0.5, 0.08, '#b98350', 0, 1.2, -1.28);
    ball(b, 0.62, '#e3c05e', 0, 1.15, 0.2, 0, 0, 0, [1.05, 0.7, 1.6], 1);
    fin(() => {
        for (let i = 0; i < 3; i++)
            ball(
                b,
                0.26,
                '#e98a35',
                -0.35 + i * 0.36,
                1.55,
                -0.55 + (i % 2) * 0.3,
                0,
                i,
                0,
                [1, 0.75, 1],
                1
            );
        dreid(
            b,
            [
                [0.2, 0],
                [0.33, 0.12],
                [0.34, 0.36],
                [0.22, 0.6],
                [0.1, 0.68],
                [0.17, 0.8],
            ],
            8,
            '#d9c08f',
            0.3,
            0.95,
            -0.95
        );
    });
    return b.geo(0.24);
};
export const krakk = () => {
    fro(103);
    if (!K.fin)
        return ny()
            .boks(1.9, 0.1, 0.5, TRE, 0, 0.48, 0)
            .boks(1.9, 0.35, 0.08, TRE, 0, 0.88, -0.32)
            .geo();
    const b = ny().fas(K.fin ? 0.03 : 0);
    for (let i = 0; i < 3; i++)
        b.boks(1.9, 0.07, 0.15, i % 2 ? '#b98350' : TRE, 0, 0.5, -0.17 + i * 0.17);
    for (let i = 0; i < 2; i++)
        b.boks(1.9, 0.15, 0.06, i % 2 ? '#b98350' : TRE, 0, 0.78 + i * 0.2, -0.3 - i * 0.05, -0.2);
    b.fas(0);
    for (const s of [-1, 1])
        b.boks(0.12, 0.5, 0.5, JERN, s * 0.75, 0.25, 0).boks(
            0.1,
            0.6,
            0.08,
            JERN,
            s * 0.75,
            0.78,
            -0.32,
            -0.2
        );
    return b.geo();
};
export const blomsterkar = () => {
    fro(104);
    if (!K.fin)
        return ny()
            .ror(0.66, 0.5, 0.52, 5, STEIN, 0, 0.26, 0)
            .kule(0.55, '#7ab052', 0, 0.75, 0, 0, 0, 0, [1, 0.7, 1], 0)
            .geo(0.2);
    const b = ny();
    dreid(
        b,
        [
            [0.5, 0],
            [0.62, 0.45],
            [0.68, 0.5],
            [0.6, 0.55],
            [0, 0.5],
        ],
        kanter(12),
        STEIN
    );
    for (let i = 0; i < (K.fin ? 9 : 3); i++) {
        const a = i * 2.4,
            r = 0.14 + i * 0.04;
        ball(
            b,
            K.fin ? 0.24 : 0.42,
            i % 2 ? '#6fa84a' : '#85bb58',
            Math.sin(a) * r,
            0.68 + (i % 3) * 0.07,
            Math.cos(a) * r,
            0,
            a,
            0,
            [1, 0.85, 1],
            0
        );
    }
    fin(() => {
        for (let i = 0; i < 16; i++) {
            const a = i * 2.4,
                r = 0.1 + i * 0.03;
            ball(
                b,
                0.09,
                ['#ff7f96', '#ffd35e', '#f4f0ff', '#c78bff'][i % 4],
                Math.sin(a) * r,
                0.95 - i * 0.014,
                Math.cos(a) * r,
                0,
                0,
                0,
                1,
                0
            );
        }
    });
    lokk(b, 0.18, 0.75, '#5f9a4a', 0, 0.9, 0);
    return b.geo(0.2);
};
/** Et eple- eller kirsebærtre til hagene mellom husene. */
export const hagetre = () => () => {
    fro(105);

    const b = ny();
    slange(
        b,
        [
            [0, -0.1, 0],
            [0.08, 0.9, 0.04],
            [-0.05, 1.9, 0],
        ],
        0.24,
        0.14,
        '#7c5a45',
        4,
        kanter(8)
    );
    const kl: [number, number, number, number][] = [
        [0, 3.1, 0, 1.15],
        [0.85, 2.5, 0.3, 0.85],
        [-0.8, 2.6, 0.35, 0.85],
        [0.1, 2.5, -0.85, 0.85],
    ];
    kl.forEach(([x, y, z, r], i) => {
        slange(
            b,
            [
                [0, 1.5, 0],
                [x * 0.5, 2, z * 0.5],
                [x * 0.9, y - 0.2, z * 0.9],
            ],
            0.11,
            0.05,
            '#7c5a45',
            3,
            5
        );
        b.legg(
            new T.IcosahedronGeometry(r, K.fin ? 2 : 1),
            (_, py) =>
                py > y + r * 0.35 ? '!#ffffff' : py > y - r * 0.2 ? '!#e9dbe0' : '!#c7b3c4',
            x,
            y,
            z,
            i,
            i,
            0,
            [1, 0.82, 1]
        );
        fin(() => {
            for (let k = 0; k < 6; k++) {
                const a = k * 2.4 + i,
                    h = 0.7 - k * 0.2,
                    q = Math.sqrt(1 - h * h);
                ball(
                    b,
                    r * 0.36,
                    h > 0 ? '!#ffffff' : '!#d9c6d2',
                    x + Math.sin(a) * q * r * 0.92,
                    y + h * r * 0.76,
                    z + Math.cos(a) * q * r * 0.92,
                    a,
                    0,
                    0,
                    [1, 0.8, 1],
                    0
                );
            }
        });
    });
    return b.geo(0.12);
};
/** Planker og tau fra muren og over på et tak. Går langs egen z. */
export const planke = () => {
    fro(106);
    const b = ny();
    for (let i = 0; i < (K.fin ? 19 : 1); i++) {
        const n = K.fin ? 19 : 1,
            z = -4.1 + ((i + 0.5) / n) * 8.2;
        b.boks(
            1.35 + tilf() * 0.2,
            0.09,
            8.2 / n - 0.03,
            i % 3 ? TRE : '#9a6a3d',
            0,
            0.16 - (z / 4.1) * 0.2,
            z,
            0.048,
            K.fin ? (tilf() - 0.5) * 0.06 : 0
        );
    }
    for (const s of [-1, 1]) {
        stang(b, [s * 0.55, 0.28, -4.2], [s * 0.55, -0.1, 4.2], 0.08, 0.08, TRE2, 5);
        for (const z of [-3.9, 3.9]) b.boks(0.13, 1.2, 0.13, TRE2, s * 0.7, 0.7 - z * 0.05, z);
        slange(
            b,
            [
                [s * 0.7, 1.3, -3.9],
                [s * 0.7, 0.85, -1.3],
                [s * 0.7, 0.75, 1.3],
                [s * 0.7, 0.95, 3.9],
            ],
            0.035,
            0.035,
            '#d9c08f',
            K.fin ? 8 : 3,
            4
        );
    }
    return b.geo(0.1);
};

/** Gress og blomster inntil veggene. Finnes bare på nært hold. */
export const tust = (nr: number) => () => {
    fro(107 + nr);
    const b = ny();
    if (!K.fin) return b.geo();
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
            r = 0.05 + i * 0.035;
        b.legg(
            new T.ConeGeometry(0.05, 0.35 + tilf() * 0.3, 3, 1, true),
            ['#6da43c', '#82b949', '#9acb5a'][i % 3],
            Math.sin(a) * r,
            0.18,
            Math.cos(a) * r,
            Math.cos(a) * 0.35,
            0,
            -Math.sin(a) * 0.35
        );
    }
    for (let i = 0; i < 5; i++) {
        const a = i * 1.3 + nr,
            x = Math.sin(a) * 0.22,
            z = Math.cos(a) * 0.22,
            h = 0.4 + (i % 3) * 0.09;
        b.legg(new T.ConeGeometry(0.014, h, 3, 1, true), '#5f9440', x, h / 2, z);
        b.legg(
            new T.OctahedronGeometry(0.075, 0),
            nr ? ['#ffd35e', '#fff8ea'][i % 2] : ['#ff7f96', '#c78bff'][i % 2],
            x,
            h,
            z,
            0,
            a,
            0,
            [1, 0.55, 1]
        );
        b.legg(new T.OctahedronGeometry(0.03, 0), '#ffcf4a', x, h + 0.035, z);
    }
    return b.geo(0.35);
};

/** Landsbybrønnen: rund mur, vinde med tau og bøtte, og et lite tak. */
export const bronn = () => {
    fro(110);
    const b = ny(),
        n = kanter(14);
    dreid(
        b,
        [
            [1.45, -0.1],
            [1.4, 0.12],
            [1.2, 0.16],
            [1.16, 0.8],
            [1.3, 0.84],
            [1.3, 1],
            [0.95, 1],
            [0.92, 0.5],
            [0, 0.5],
        ],
        n,
        (x, y, z) => (Math.hypot(x, z) < 0.9 && y < 0.6 ? '#4f9fc0' : y > 0.8 ? STEIN : STEIN3)
    );
    fin(() => {
        for (let i = 0; i < 16; i++)
            b.boks(
                0.42,
                0.22,
                0.1,
                STEINER[i % 4],
                Math.sin(i * 0.785 + (i > 7 ? 0.4 : 0)) * 1.17,
                i > 7 ? 0.62 : 0.34,
                Math.cos(i * 0.785 + (i > 7 ? 0.4 : 0)) * 1.17,
                0,
                i * 0.785 + (i > 7 ? 0.4 : 0)
            );
    });
    for (const s of [-1, 1]) {
        b.boks(0.17, 2.3, 0.17, TRE2, s * 1.12, 1.95, 0);
        stang(b, [s * 1.12, 2.5, 0], [s * 0.6, 3, 0], 0.06, 0.06, TRE2, 4);
    }
    stang(b, [-1.3, 2.05, 0], [1.4, 2.05, 0], 0.1, 0.1, TRE, kanter(8));
    fin(() => {
        for (let i = 0; i < 6; i++)
            ring(
                b,
                0.115,
                0.03,
                '#d9c08f',
                Math.PI * 2,
                8,
                -0.2 + i * 0.06,
                2.05,
                0,
                0,
                Math.PI / 2
            );
        stang(b, [0, 2, 0.1], [0, 1.42, 0.1], 0.02, 0.02, '#d9c08f', 4);
        dreid(
            b,
            [
                [0.13, 0],
                [0.19, 0.28],
                [0.17, 0.3],
                [0, 0.22],
            ],
            9,
            TRE,
            0,
            1.08,
            0.1
        );
        slange(
            b,
            [
                [1.4, 2.05, 0],
                [1.55, 2.05, 0],
                [1.55, 1.75, 0],
                [1.7, 1.75, 0],
            ],
            0.035,
            0.035,
            JERN,
            5,
            4
        );
    });
    const del = ny();
    for (const s of [-1, 1])
        for (let i = 0; i < (K.fin ? 3 : 1); i++) {
            const m = K.fin ? 3 : 1;
            for (let k = 0; k < (K.fin ? 6 : 1); k++) {
                const q = K.fin ? 6 : 1;
                del.boks(
                    3.3 / q - 0.015,
                    0.08,
                    1.45 / m + 0.08,
                    TAKENE.rod[Math.floor(tilf() * 3)],
                    -1.65 + (k + 0.5) * (3.3 / q),
                    3.62 - ((i + 0.5) / m) * 0.95 - i * 0.012,
                    s * ((i + 0.5) / m) * 1.12,
                    s * 0.7
                );
            }
        }
    b.del(del).boks(3.5, 0.15, 0.15, TRE2, 0, 3.66, 0);
    return b.geo(0.2);
};
/** Veiskiltet: én pil for hver vei ut, på en stolpe med et lite tak og en lykt. */
export const veiskilt = (retninger: number[]) => {
    fro(131);
    const b = ny(),
        topp = 2.35 + retninger.length * 0.44;
    stang(b, [0, -0.3, 0], [0.04, topp, 0], 0.14, 0.1, '#7d5334', 9);
    for (let i = 0; i < 6; i++)
        ball(
            b,
            0.26 + (i % 3) * 0.05,
            i % 2 ? '#aaa3b8' : '#8a839b',
            Math.sin(i * 1.05) * 0.3,
            0.06,
            Math.cos(i * 1.05) * 0.3,
            0,
            i,
            0,
            [1.15, 0.8, 1],
            1
        );
    retninger.forEach((a, k) => {
        const q = ny(),
            y = topp - 0.42 - k * 0.46,
            f = ['#c08a58', '#a87443', '#d0a06c'][k % 3];
        // Pila er en planke som er spisset med øks.
        const form = new T.Shape();
        form.moveTo(-0.32, -0.17);
        form.lineTo(1.12, -0.19);
        form.lineTo(1.5, 0.01);
        form.lineTo(1.12, 0.2);
        form.lineTo(-0.3, 0.17);
        form.lineTo(-0.22, 0);
        q.legg(
            new T.ExtrudeGeometry(form, {
                depth: 0.07,
                bevelEnabled: true,
                bevelSize: 0.022,
                bevelThickness: 0.022,
                bevelSegments: 1,
            }),
            f,
            0,
            0,
            0.1,
            0,
            0,
            (k % 2 ? 1 : -1) * 0.035
        );
        for (let i = 0; i < 3; i++)
            q.boks(
                0.32 - i * 0.05,
                0.035,
                0.012,
                '#7d5334',
                0.28 + i * 0.32,
                0.03 - (i % 2) * 0.05,
                0.2
            );
        for (const e of [-0.09, 0.09]) ball(q, 0.028, '#4a4258', e, 0, 0.2, 0, 0, 0, 1, 0);
        b.del(q, 0.02, y, 0, a - Math.PI / 2);
    });
    for (const s of [-1, 1])
        b.fas(0.02).boks(0.62, 0.06, 0.42, '#c8503a', 0.04, topp + 0.12, s * 0.15, s * 0.62);
    b.fas(0);
    slange(
        b,
        [
            [0.05, topp - 0.12, 0],
            [-0.3, topp + 0.02, 0.02],
            [-0.46, topp - 0.16, 0.03],
        ],
        0.028,
        0.022,
        '#4a4258',
        6,
        5
    );
    dreid(
        b,
        [
            [0.03, -0.42],
            [0.1, -0.4],
            [0.115, -0.36],
            [0.1, -0.12],
            [0.13, -0.09],
            [0.05, 0],
            [0, 0.01],
        ],
        8,
        (_, y) => (y > -0.37 && y < -0.13 ? GLO : '#4a4258'),
        -0.46,
        topp - 0.16,
        0.03
    );
    return b.geo(0.12);
};
