// Våpnene, øksene, hakkene og skjoldene du lager, i fem trinn. Skaftet går langs z med hånda i nullpunktet, og
// eggen på øksa peker ned (-y). Skjoldet ser mot +z med håndtaket i nullpunktet bak.

import * as T from 'three';
import { ny, type Bygg } from './bygg';
import { GROV, ball, dreid, lokk, ring, slange, stang } from './former';
import {
    GLO,
    GLO2,
    GULL,
    GULL2,
    IRR,
    JERN,
    JERN2,
    JERN3,
    KOB,
    KOB2,
    KOB3,
    LYS,
    M,
    NATT,
    NATT2,
    PELS,
    SKINN2,
    SKINN3,
    SOT,
    STJ,
    STJ2,
    STJ3,
    flekker,
    kantet,
    lapp,
    slepet,
    stjernen,
    type P2,
} from './rustning';
import { TAU, antall, fjaer, flater, type V3 } from './stasform';

const PI = Math.PI,
    TRE = '#a9764a',
    TRE2 = '#8a5c38',
    TRE3 = '#c08c5a',
    REP = '#d9bd86',
    KJERNE = '*#fff7d6';

/* ---------- det de er satt sammen av ---------- */
/**
 * Ei klinge med rygg midt på. `profil` er [avstand fra hånda, halv bredde]. Ytterst er det ei egg i sin
 * egen farge, så den synes også når klinga er mørk.
 */
const klinge = (
    b: Bygg,
    profil: P2[],
    tykk: number,
    f1: string,
    f2: string,
    egg: string,
    andel = 0.26
) => {
    const lag: Record<string, number[]> = {},
        inn = 1 - andel;
    for (let i = 1; i < profil.length; i++) {
        const [z0, w0] = profil[i - 1],
            [z1, w1] = profil[i];
        for (const sx of [-1, 1])
            for (const sy of [-1, 1]) {
                const p = (z: number, w: number, k: number): V3 => [
                        sx * tykk * (1 - k * 0.72) * Math.min(1, w * 30),
                        sy * w * k,
                        z,
                    ],
                    felt = (k0: number, k1: number, f: string) => {
                        const [a, c, d, e] = [
                            p(z0, w0, k0),
                            p(z1, w1, k0),
                            p(z1, w1, k1),
                            p(z0, w0, k1),
                        ];
                        (lag[f] ??= []).push(...a, ...c, ...d, ...a, ...d, ...e);
                    };
                felt(0, inn, sy > 0 ? f1 : f2);
                const [a, c] = [p(z0, w0, inn), p(z1, w1, inn)],
                    d: V3 = [0, sy * w1, z1],
                    e: V3 = [0, sy * w0, z0];
                (lag[egg] ??= []).push(...a, ...c, ...d, ...a, ...d, ...e);
            }
    }
    for (const f in lag) flater(b, lag[f], f);
    return b;
};
/** Et øksehode: hjørnene er [langs skaftet, opp], og midten er tykkest. Likt på begge sider. */
const hode = (b: Bygg, hj: P2[], midt: P2, tykk: number, f1: string, f2: string) => {
    for (const s of [1, -1])
        slepet(
            b,
            hj,
            tykk,
            0,
            f1,
            f2,
            new T.Matrix4().makeBasis(
                new T.Vector3(0, 0, 1),
                new T.Vector3(0, 1, 0),
                new T.Vector3(s, 0, 0)
            ),
            midt
        );
    return b;
};
/** Eggen: ei lys list langs noen av hjørnene. */
const egg = (b: Bygg, p: P2[], f: string, r = 0.011) => {
    for (let i = 1; i < p.length; i++)
        stang(b, [0, p[i - 1][1], p[i - 1][0]], [0, p[i][1], p[i][0]], r, r, f, 4);
};
const skaft = (b: Bygg, l: number, r: number, f: string, vikling: string, n = 4) => {
    slange(
        b,
        [
            [0, 0, -0.17],
            [0, 0.014, 0.1],
            [0, -0.012, l * 0.6],
            [0, 0, l],
        ],
        r * 1.2,
        r,
        f,
        6,
        6
    );
    for (let i = 0; i < antall(n, 0.5); i++)
        ring(b, r * 1.22, 0.009, vikling, TAU, 7, 0, 0.005, -0.075 + i * 0.045);
    return ball(b, r * 1.55, vikling, 0, -0.002, -0.175, 0, 0, 0, 1, 1);
};
const vikling = (b: Bygg, r: number, z: number, n: number, f = REP, s: V3 = [1, 1.2, 1]) => {
    for (let i = 0; i < antall(n, 0.5); i++)
        ring(b, r, 0.013, f, TAU, 8, 0, 0, z + i * 0.026, 0, 0, 0, s);
};
const grep = (b: Bygg, f: string, f2: string, l = 0.1) => {
    stang(b, [0, 0, -l], [0, 0, 0.1], 0.027, 0.026, f, 7);
    for (let i = 0; i < antall(5, 0.5); i++)
        ring(b, 0.029, 0.009, f2, TAU, 7, 0, 0, -l + 0.02 + i * 0.038);
    return b;
};

/* ---------- våpnene ---------- */
const vaapen1 = () => {
    // Ei klubbe med kvist, skinn rundt håndtaket og tenner av stein.
    const b = ny();
    dreid(
        b,
        [
            [0.028, -0.15],
            [0.04, -0.11],
            [0.031, 0.1],
            [0.058, 0.36],
            [0.108, 0.58],
            [0.122, 0.7],
            [0.082, 0.8],
            [0, 0.83],
        ],
        8,
        (_, __, z) => (z > 0.64 ? TRE2 : TRE),
        0,
        0,
        0,
        PI / 2
    );
    for (let i = 0; i < antall(4, 0.5); i++)
        ring(b, 0.037, 0.011, SKINN3, TAU, 7, 0, 0, -0.07 + i * 0.042);
    vikling(b, 0.078, 0.43, 3, REP, [1, 1, 1]);
    for (let i = 0; i < antall(9, 0.6); i++) {
        const a = i * 2.4,
            z = 0.55 + ((i * 5) % 9) * 0.025;
        lokk(
            b,
            0.03,
            0.075,
            i % 2 ? '#a7acbb' : '#e9e0d0',
            Math.sin(a) * 0.1,
            Math.cos(a) * 0.1,
            z,
            PI / 2 - Math.cos(a) * (PI / 2),
            0,
            -Math.sin(a) * (PI / 2)
        );
    }
    return b;
};
const vaapen2 = () => {
    // Et bladformet sverd, som de aller første av metall.
    const b = grep(ny(), SKINN3, '#b98a58');
    klinge(
        b,
        [
            [0.12, 0.05],
            [0.2, 0.036],
            [0.4, 0.05],
            [0.64, 0.08],
            [0.8, 0.066],
            [0.94, 0.03],
            [1.02, 0],
        ],
        0.025,
        KOB,
        KOB3,
        KOB2,
        0.24
    );
    slange(
        b,
        [
            [0, 0.1, 0.17],
            [0, 0.075, 0.12],
            [0, 0, 0.1],
            [0, -0.075, 0.12],
            [0, -0.1, 0.17],
        ],
        0.026,
        0.026,
        KOB2,
        8,
        6
    );
    ball(b, 0.05, KOB2, 0, 0, -0.125, 0, 0, 0, [0.7, 1.05, 0.7], 1);
    for (const s of [-1, 1]) ball(b, 0.021, IRR, s * 0.026, 0, 0.115, 0, 0, 0, [0.6, 1, 1], 0);
    return b;
};
const vaapen3 = () => {
    const b = grep(ny(), '!#ffffff', '!#b5aeae', 0.115);
    klinge(
        b,
        [
            [0.13, 0.056],
            [0.5, 0.053],
            [0.96, 0.047],
            [1.08, 0.036],
            [1.2, 0],
        ],
        0.02,
        JERN,
        JERN2,
        '%#eef4ff',
        0.24
    );
    // Rillen midt på gjør klinga lettere.
    for (const s of [-1, 1])
        flater(
            b,
            [
                s * 0.0215,
                0.012,
                0.16,
                s * 0.0215,
                0.009,
                0.82,
                s * 0.0215,
                -0.009,
                0.82,
                s * 0.0215,
                0.012,
                0.16,
                s * 0.0215,
                -0.009,
                0.82,
                s * 0.0215,
                -0.012,
                0.16,
            ],
            JERN3
        );
    b.fas(GROV.paa ? 0 : 0.014).boks(0.05, 0.36, 0.044, GULL, 0, 0, 0.125);
    for (const s of [-1, 1]) ball(b, 0.032, GULL2, 0, s * 0.185, 0.13, 0, 0, 0, [0.9, 0.8, 1], 1);
    ball(b, 0.052, GULL, 0, 0, -0.145, 0, 0, 0, [0.62, 1.1, 1], 2);
    return ball(b, 0.026, '#d9483b', 0, 0, 0.128, 0, 0, 0, [1.3, 1, 1], 1);
};
const vaapen4 = () => {
    // Svart stein som ble til metall. Eggen gløder, og sprekkene i klinga også.
    const b = grep(ny(), '#2a2129', SOT[2], 0.13);
    klinge(
        b,
        [
            [0.13, 0.05],
            [0.24, 0.088],
            [0.4, 0.066],
            [0.6, 0.1],
            [0.72, 0.074],
            [0.92, 0.106],
            [1.08, 0.072],
            [1.3, 0],
        ],
        0.032,
        SOT[0],
        SOT[1],
        GLO,
        0.3
    );
    for (const s of [-1, 1]) {
        const x = s * 0.031;
        for (const [y0, z0, y1, z1] of [
            [0, 0.18, 0.02, 0.36],
            [0.02, 0.36, -0.018, 0.5],
            [-0.018, 0.5, 0.016, 0.7],
            [0.016, 0.7, -0.008, 0.98],
        ])
            stang(b, [x, y0, z0], [x * 0.92, y1, z1], 0.01, 0.008, GLO2, 4);
        // Parérstanga er to horn.
        slange(
            b,
            [
                [0, 0, 0.11],
                [0, s * 0.12, 0.115],
                [0, s * 0.2, 0.19],
                [0, s * 0.205, 0.3],
            ],
            0.036,
            0.008,
            SOT[2],
            7,
            5
        );
    }
    b.legg(kantet(new T.OctahedronGeometry(0.05)), GLO2, 0, 0, 0.12, 0, 0, 0, [0.9, 1, 1]);
    b.legg(kantet(new T.OctahedronGeometry(0.05)), SOT[2], 0, 0, -0.165);
    return ball(b, 0.026, GLO, 0, 0, -0.215, 0, 0, 0, 1, 0);
};
const vaapen5 = () => {
    const b = grep(ny(), NATT, STJ2, 0.13);
    klinge(
        b,
        [
            [0.15, 0.03],
            [0.27, 0.062],
            [0.38, 0.05],
            [0.9, 0.058],
            [1.06, 0.074],
            [1.16, 0.05],
            [1.42, 0],
        ],
        0.026,
        STJ,
        STJ3,
        LYS,
        0.26
    );
    // Lyset går som ei stripe gjennom klinga.
    for (const s of [-1, 1])
        flater(b, [s * 0.0275, 0.011, 0.2, s * 0.024, 0, 1.2, s * 0.0275, -0.011, 0.2], KJERNE);
    for (const s of [-1, 1]) {
        slepet(
            b,
            stjernen(4, 0.13, 0.036),
            0.03,
            0,
            STJ,
            STJ2,
            new T.Matrix4()
                .makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(s, 0, 0))
                .setPosition(s * 0.02, 0, 0.13)
        );
        ball(b, 0.024, KJERNE, s * 0.045, 0, 0.13, 0, 0, 0, [0.6, 1, 1], 1);
        for (const [l, u] of [
            [0.27, 0.35],
            [0.19, 0.05],
        ])
            for (const q of [-1, 1])
                fjaer(
                    b,
                    [q * 0.004, s * 0.05, 0.13],
                    [0, s, u],
                    [q, 0, 0],
                    l,
                    0.04,
                    STJ,
                    STJ2,
                    0,
                    0.25
                );
    }
    slepet(
        b,
        stjernen(4, 0.05, 0.022),
        0.03,
        0.03,
        STJ,
        LYS,
        new T.Matrix4().makeRotationY(PI / 2).setPosition(-0.01, 0, -0.165)
    );
    return b;
};

/* ---------- øksene ---------- */
const oks1 = () => {
    // En kløyvd stein, surret fast med snor.
    const b = skaft(ny(), 0.74, 0.03, TRE, SKINN3, 3);
    hode(
        b,
        [
            [0.54, 0.1],
            [0.68, 0.11],
            [0.72, -0.04],
            [0.755, -0.21],
            [0.65, -0.27],
            [0.52, -0.235],
            [0.53, -0.05],
        ],
        [0.625, -0.06],
        0.055,
        '#a3a7b6',
        '#868b9d'
    );
    egg(
        b,
        [
            [0.755, -0.21],
            [0.65, -0.27],
            [0.52, -0.235],
        ],
        '#cdd1dc',
        0.012
    );
    vikling(b, 0.055, 0.575, 4);
    return b;
};
const oks2 = () => {
    const b = skaft(ny(), 0.8, 0.029, TRE, SKINN2);
    hode(
        b,
        [
            [0.57, 0.09],
            [0.71, 0.09],
            [0.71, -0.06],
            [0.83, -0.26],
            [0.76, -0.32],
            [0.64, -0.345],
            [0.52, -0.32],
            [0.45, -0.26],
            [0.57, -0.06],
        ],
        [0.64, -0.06],
        0.046,
        KOB,
        KOB3
    );
    egg(
        b,
        [
            [0.83, -0.26],
            [0.76, -0.32],
            [0.64, -0.345],
            [0.52, -0.32],
            [0.45, -0.26],
        ],
        KOB2,
        0.014
    );
    ring(b, 0.044, 0.014, KOB2, TAU, 9, 0, 0, 0.545, 0, 0, 0, [1, 1.3, 1]);
    ring(b, 0.044, 0.014, KOB2, TAU, 9, 0, 0, 0.735, 0, 0, 0, [1, 1.3, 1]);
    return ball(b, 0.028, IRR, 0.036, 0.01, 0.64, 0, 0, 0, [0.6, 1, 1], 0);
};
const oks3 = () => {
    // Skjeggøks: eggen går langt nedenfor skaftet.
    const b = skaft(ny(), 0.88, 0.029, TRE2, '!#ffffff', 5);
    hode(
        b,
        [
            [0.62, 0.075],
            [0.79, 0.075],
            [0.8, -0.07],
            [0.91, -0.31],
            [0.8, -0.4],
            [0.62, -0.43],
            [0.42, -0.4],
            [0.36, -0.3],
            [0.5, -0.27],
            [0.61, -0.08],
        ],
        [0.7, -0.09],
        0.045,
        JERN,
        JERN2
    );
    egg(
        b,
        [
            [0.91, -0.31],
            [0.8, -0.4],
            [0.62, -0.43],
            [0.42, -0.4],
            [0.36, -0.3],
        ],
        '%#f2f7ff',
        0.013
    );
    b.fas(GROV.paa ? 0 : 0.014).boks(0.085, 0.1, 0.11, JERN3, 0, 0.1, 0.705);
    ring(b, 0.045, 0.015, GULL, TAU, 9, 0, 0, 0.6, 0, 0, 0, [1, 1.25, 1]);
    ring(b, 0.04, 0.015, GULL, TAU, 9, 0, 0, 0.82, 0, 0, 0, [1, 1.1, 1]);
    slepet(
        b,
        stjernen(4, 0.045, 0.016),
        0.012,
        0,
        GULL,
        GULL2,
        new T.Matrix4()
            .makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(1, 0, 0))
            .setPosition(0.034, -0.17, 0.7)
    );
    slepet(
        b,
        stjernen(4, 0.045, 0.016),
        0.012,
        0,
        GULL,
        GULL2,
        new T.Matrix4()
            .makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0))
            .setPosition(-0.034, -0.17, 0.7)
    );
    return b;
};
const oks4 = () => {
    const b = skaft(ny(), 0.92, 0.031, '#3a2c33', GLO, 4);
    for (const s of [1, -1]) {
        const k = s > 0 ? 0.78 : 1,
            q = (p: P2[]): P2[] => p.map(([z, y]) => [z, y * s * k]),
            ytre = q([
                [0.95, 0.27],
                [0.87, 0.31],
                [0.76, 0.38],
                [0.64, 0.3],
                [0.5, 0.34],
                [0.45, 0.24],
            ]);
        hode(
            b,
            [
                ...q([
                    [0.65, 0.0],
                    [0.82, 0.0],
                    [0.83, 0.09],
                ]),
                ...ytre,
                ...q([[0.62, 0.1]]),
            ],
            [0.73, 0.1 * s * k],
            0.058,
            SOT[0],
            SOT[1]
        );
        egg(b, ytre, GLO, 0.017);
        for (const x of [-1, 1])
            stang(
                b,
                [x * 0.05, 0.08 * s * k, 0.73],
                [x * 0.012, 0.27 * s * k, 0.68],
                0.012,
                0.006,
                GLO2,
                4
            );
    }
    b.legg(
        kantet(new T.ConeGeometry(0.036, 0.16, 5).translate(0, 0.08, 0)),
        SOT[2],
        0,
        0,
        0.9,
        PI / 2
    );
    b.legg(kantet(new T.OctahedronGeometry(0.06)), GLO2, 0, 0, 0.735, 0, 0, 0, [1.2, 0.9, 0.9]);
    return b;
};
const oks5 = () => {
    // Bladet er en halvmåne, og midt i står ei stjerne.
    const b = skaft(ny(), 0.94, 0.028, NATT, STJ2, 5),
        n = GROV.paa ? 6 : 11,
        maane = (r: number, m: number, i: number): P2 => {
            const a = -1.5 + (i / (n - 1)) * 3.0;
            return [0.74 + Math.sin(a) * r, -m - Math.cos(a) * r];
        },
        ytre = Array.from({ length: n }, (_, i) => maane(0.29, 0.1, i)),
        lag: number[] = [],
        lag2: number[] = [];
    for (let i = 1; i < n; i++)
        for (const s of [-1, 1]) {
            const p = (r: number, m: number, k: number, x: number): V3 => {
                    const [z, y] = maane(r, m, k);
                    return [x * s, y, z];
                },
                e = [Math.sin(((i - 1) / (n - 1)) * PI), Math.sin((i / (n - 1)) * PI)],
                inn = (k: number, j: number) => p(0.29 - 0.17 * e[j], 0.1 - 0.02 * e[j], k, 0.004),
                rygg = (k: number, j: number) => p(0.29 - 0.07 * e[j], 0.1, k, 0.032 * e[j]),
                ut = (k: number) => p(0.29, 0.1, k, 0);
            lag.push(
                ...ut(i - 1),
                ...ut(i),
                ...rygg(i, 1),
                ...ut(i - 1),
                ...rygg(i, 1),
                ...rygg(i - 1, 0)
            );
            lag2.push(
                ...rygg(i - 1, 0),
                ...rygg(i, 1),
                ...inn(i, 1),
                ...rygg(i - 1, 0),
                ...inn(i, 1),
                ...inn(i - 1, 0)
            );
        }
    flater(b, lag, STJ);
    flater(b, lag2, STJ2);
    egg(b, ytre, LYS, 0.011);
    for (const s of [-1, 1])
        stang(b, [0, 0, 0.74 + s * 0.06], [0, -0.2, 0.74 + s * 0.04], 0.022, 0.018, STJ3, 5);
    for (const s of [-1, 1]) {
        const m = new T.Matrix4().makeBasis(
            new T.Vector3(0, 0, 1),
            new T.Vector3(0, 1, 0),
            new T.Vector3(s, 0, 0)
        );
        slepet(
            b,
            stjernen(4, 0.13, 0.04),
            0.045,
            0,
            STJ,
            STJ3,
            m.clone().setPosition(s * 0.02, 0.02, 0.74)
        );
        ball(b, 0.027, KJERNE, s * 0.064, 0.02, 0.74, 0, 0, 0, [0.6, 1, 1], 1);
    }
    for (const q of [-1, 1])
        fjaer(b, [q * 0.004, 0.05, 0.74], [0, 1, -0.25], [q, 0, 0], 0.22, 0.05, STJ, LYS, 0, 0.25);
    return ball(b, 0.034, STJ, 0, 0, 0.96, 0, 0, 0, [0.8, 0.8, 1.6], 1);
};

/* ---------- hakkene ---------- */
/** Hodet på ei hakke: en bue med spiss i hver ende. `p` er halve buen, og den andre er i speil. */
const bue = (b: Bygg, p: V3[], r0: number, r1: number, f: string, sider = 5) => {
    for (const s of [-1, 1])
        slange(
            b,
            p.map(([x, y, z]): V3 => [x, y * s, z]),
            r0,
            r1,
            f,
            6,
            sider
        );
};
const hakke1 = () => {
    // Et gevir og en spiss stein.
    const b = skaft(ny(), 0.74, 0.03, TRE, SKINN3, 3);
    hode(
        b,
        [
            [0.58, 0.02],
            [0.72, 0.02],
            [0.7, -0.16],
            [0.585, -0.37],
            [0.56, -0.16],
        ],
        [0.645, -0.08],
        0.05,
        '#a3a7b6',
        '#868b9d'
    );
    slange(
        b,
        [
            [0, 0, 0.65],
            [0, 0.13, 0.665],
            [0, 0.24, 0.6],
            [0, 0.3, 0.5],
        ],
        0.042,
        0.01,
        PELS[1],
        7,
        6
    );
    slange(
        b,
        [
            [0, 0.14, 0.665],
            [0.0, 0.21, 0.72],
            [0, 0.25, 0.79],
        ],
        0.026,
        0.007,
        PELS[0],
        4,
        5
    );
    vikling(b, 0.054, 0.6, 4);
    return b;
};
const hakke2 = () => {
    const b = skaft(ny(), 0.8, 0.029, TRE, SKINN2);
    bue(
        b,
        [
            [0, 0, 0.7],
            [0, 0.16, 0.685],
            [0, 0.3, 0.62],
            [0, 0.4, 0.51],
        ],
        0.05,
        0.008,
        KOB
    );
    b.fas(GROV.paa ? 0 : 0.018).boks(0.105, 0.14, 0.12, KOB3, 0, 0, 0.69);
    for (const s of [-1, 1]) {
        ring(b, 0.047, 0.013, KOB2, TAU, 9, 0, s * 0.1, 0.692, PI / 2, 0, 0, [1, 1, 1]);
        ball(b, 0.021, KOB2, s * 0.055, 0, 0.69, 0, 0, 0, 1, 0);
    }
    return b;
};
const hakke3 = () => {
    const b = skaft(ny(), 0.88, 0.029, TRE2, '!#ffffff', 5);
    slange(
        b,
        [
            [0, 0, 0.76],
            [0, 0.18, 0.745],
            [0, 0.34, 0.67],
            [0, 0.46, 0.54],
        ],
        0.054,
        0.007,
        JERN,
        7,
        4
    );
    // Den andre enden er flat, til å bryte løs med.
    slange(
        b,
        [
            [0, 0, 0.76],
            [0, -0.16, 0.75],
            [0, -0.28, 0.7],
        ],
        0.054,
        0.04,
        JERN,
        5,
        4
    );
    b.legg(
        kantet(new T.CylinderGeometry(0.055, 0.12, 0.13, 4, 1).rotateY(PI / 4).scale(1, 1, 0.28)),
        '%#eef4ff',
        0,
        -0.34,
        0.655,
        PI - 0.62,
        PI / 2
    );
    b.fas(GROV.paa ? 0 : 0.02).boks(0.12, 0.16, 0.13, JERN2, 0, 0, 0.75);
    for (const s of [-1, 1]) ball(b, 0.03, GULL, s * 0.062, 0, 0.75, 0, 0, 0, [0.5, 1, 1], 1);
    ring(b, 0.042, 0.015, GULL, TAU, 9, 0, 0, 0.665);
    return ball(b, 0.036, JERN2, 0, 0, 0.88, 0, 0, 0, 1, 1);
};
const hakke4 = () => {
    const b = skaft(ny(), 0.9, 0.031, '#3a2c33', GLO, 4),
        sot = flekker(SOT);
    for (const s of [-1, 1]) {
        const p: P2[] = [
                [0.78, 0.03],
                [0.76, 0.2],
                [0.68, 0.36],
                [0.53, 0.5],
            ],
            r = [0.066, 0.056, 0.04, 0];
        for (let i = 1; i < p.length; i++) {
            const [z0, y0] = p[i - 1],
                [z1, y1] = p[i],
                v = Math.atan2(z1 - z0, (y1 - y0) * s),
                l = Math.hypot(z1 - z0, y1 - y0);
            b.legg(
                kantet(new T.CylinderGeometry(Math.max(0.001, r[i]), r[i - 1], l, 5, 1)),
                i > 2 ? GLO2 : sot,
                0,
                ((y0 + y1) / 2) * s,
                (z0 + z1) / 2,
                v,
                0,
                0
            );
            if (i < 3) ring(b, r[i] * 1.05, 0.012, GLO, TAU, 6, 0, y1 * s, z1, PI / 2 + v);
        }
    }
    b.legg(kantet(new T.OctahedronGeometry(0.1)), sot, 0, 0, 0.78);
    for (const s of [-1, 1])
        b.legg(
            kantet(new T.OctahedronGeometry(0.045)),
            GLO2,
            s * 0.062,
            0,
            0.78,
            0,
            0,
            0,
            [0.6, 1, 1]
        );
    return b.legg(
        kantet(new T.ConeGeometry(0.036, 0.14, 5).translate(0, 0.07, 0)),
        SOT[2],
        0,
        0,
        0.88,
        PI / 2
    );
};
const hakke5 = () => {
    const b = skaft(ny(), 0.92, 0.028, NATT, STJ2, 5),
        n = GROV.paa ? 4 : 7;
    for (const s of [-1, 1])
        for (const x of [-1, 1]) {
            const f1: number[] = [],
                f2: number[] = [];
            const p = (i: number, k: number): V3 => {
                const t = i / n,
                    a = t * 1.35,
                    R = 0.44,
                    w = 0.062 * (1 - t ** 1.6);
                return [
                    x * (k ? 0 : 0.03 * (1 - t)),
                    s * (Math.sin(a) * R + 0.02),
                    0.8 - (1 - Math.cos(a)) * R + k * w,
                ];
            };
            for (let i = 0; i < n; i++) {
                f1.push(
                    ...p(i, 0),
                    ...p(i + 1, 0),
                    ...p(i + 1, 1),
                    ...p(i, 0),
                    ...p(i + 1, 1),
                    ...p(i, 1)
                );
                f2.push(
                    ...p(i, 0),
                    ...p(i + 1, 0),
                    ...p(i + 1, -1),
                    ...p(i, 0),
                    ...p(i + 1, -1),
                    ...p(i, -1)
                );
            }
            flater(b, f1, STJ);
            flater(b, f2, STJ3);
        }
    for (const s of [-1, 1]) {
        ball(b, 0.024, LYS, 0, s * 0.455, 0.462, 0, 0, 0, [0.7, 1.3, 1.6], 1);
        slepet(
            b,
            stjernen(4, 0.125, 0.04),
            0.045,
            0,
            STJ,
            STJ2,
            new T.Matrix4()
                .makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(s, 0, 0))
                .setPosition(s * 0.022, 0, 0.8)
        );
        ball(b, 0.027, KJERNE, s * 0.066, 0, 0.8, 0, 0, 0, [0.6, 1, 1], 1);
    }
    ring(b, 0.036, 0.013, LYS, TAU, 9, 0, 0, 0.66);
    return b;
};

/* ---------- skjoldene ---------- */
const skjold1 = () => {
    const b = ny(),
        R = 0.3,
        n = 7,
        w = (R * 2) / n;
    // Sju fjøler side om side, holdt sammen av tau.
    for (let i = 0; i < n; i++) {
        const x = -R + w * (i + 0.5),
            h = 2 * Math.sqrt(R * R - Math.min(R * 0.9, Math.abs(x)) ** 2);
        b.boks(
            w * 0.95,
            h,
            0.03 + (i % 2) * 0.008,
            [TRE, TRE3, TRE2][i % 3],
            x,
            ((i * 7) % 3) * 0.004,
            0
        );
    }
    ring(b, R * 1.01, 0.026, REP, TAU, 20, 0, 0, 0.004);
    // Et malt kors i din farge.
    for (const v of [0.6, 0.6 + PI / 2])
        b.boks(0.062, R * 1.72, 0.012, '!#ffffff', 0, 0, 0.022, 0, 0, v);
    dreid(
        b,
        [
            [0.098, 0],
            [0.094, 0.028],
            [0.06, 0.06],
            [0, 0.072],
        ],
        11,
        SKINN2,
        0,
        0,
        0.02,
        PI / 2
    );
    for (let i = 0; i < antall(8, 0.01); i++) {
        const a = (i / 8) * TAU;
        if (!GROV.paa)
            ball(
                b,
                0.015,
                '#d7dbe6',
                Math.sin(a) * 0.083,
                Math.cos(a) * 0.083,
                0.05,
                0,
                0,
                0,
                1,
                0
            );
    }
    return b;
};
const skjold2 = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.335, -0.02],
            [0.35, 0],
            [0.335, 0.02],
            [0.305, 0.022],
            [0.262, 0.05],
            [0.25, 0.042],
            [0.195, 0.058],
            [0.184, 0.076],
            [0.12, 0.09],
            [0.108, 0.082],
            [0.098, 0.13],
            [0.06, 0.165],
            [0, 0.178],
        ],
        20,
        (x, y) => {
            const r = Math.hypot(x, y);
            return r > 0.315 ? KOB2 : r > 0.25 ? KOB : r > 0.19 ? IRR : r > 0.112 ? KOB : KOB2;
        },
        0,
        0,
        0,
        PI / 2
    );
    // Det grønne båndet har en bølge av blankt kobber, og ytterst er det nagler.
    const n = GROV.paa ? 8 : 12;
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        ball(
            b,
            0.021,
            KOB2,
            Math.sin(a) * 0.224,
            Math.cos(a) * 0.224,
            0.054,
            0,
            0,
            0,
            [1, 1, 0.6],
            0
        );
        if (!GROV.paa)
            ball(
                b,
                0.018,
                KOB3,
                Math.sin(a + 0.26) * 0.287,
                Math.cos(a + 0.26) * 0.287,
                0.036,
                0,
                0,
                0,
                1,
                0
            );
    }
    return b;
};
/** Bredden på ridderskjoldet nedover, fra 0 øverst til 1 i spissen. */
const RIDDER: P2[] = [
    [0, 0.17],
    [0.05, 0.25],
    [0.16, 0.3],
    [0.32, 0.31],
    [0.52, 0.27],
    [0.74, 0.165],
    [0.9, 0.065],
    [1, 0.0],
];
const ridder = (v: number) => {
    const i = Math.max(
            1,
            RIDDER.findIndex(([q]) => q >= v)
        ),
        [a, w0] = RIDDER[i - 1],
        [c, w1] = RIDDER[i];
    return w0 + ((w1 - w0) * (v - a)) / (c - a);
};
const skjold3 = () => {
    const b = ny(),
        H = 0.94,
        TOPP = 0.42,
        z = (x: number, v: number) => 0.09 - x * x * 1.25 - v * v * 0.03,
        p = (s: number, v: number, ut = 0): V3 => {
            const x = s * ridder(v);
            return [x, TOPP - v * H, z(x, v) + ut];
        };
    lapp(
        b,
        10,
        12,
        (u, v) => p((u - 0.5) * 2, v),
        (u, v) => (Math.abs(u - 0.5) < 0.1 || Math.abs(v - 0.3) < 0.05 ? '#f6ead0' : '!#ffffff')
    );
    const kant = RIDDER.map(([v]) => v);
    for (const s of [-1, 1])
        slange(b, [p(0, 0), ...kant.map((v) => p(s, v))], 0.021, 0.021, JERN, 16, 5);
    // Bukla og naglene.
    dreid(
        b,
        [
            [0.095, -0.01],
            [0.09, 0.014],
            [0.062, 0.05],
            [0, 0.068],
        ],
        12,
        JERN,
        0,
        TOPP - 0.3 * H,
        0.09,
        PI / 2
    );
    slepet(b, stjernen(4, 0.17, 0.042), 0.026, 0.004, GULL, GULL2, M(0, TOPP - 0.3 * H, 0.1));
    ball(b, 0.034, JERN, 0, TOPP - 0.3 * H, 0.14, 0, 0, 0, [1, 1, 0.7], 1);
    if (GROV.paa) return b;
    for (const s of [-1, 1])
        for (const v of [0.12, 0.45, 0.7])
            ball(b, 0.017, GULL, ...p(s * 0.8, v, 0.012), 0, 0, 0, 1, 0);
    return b;
};
const skjold4 = () => {
    const b = ny(),
        // Ei skive av størknet lava, sprukket fra midten og ut.
        hj: P2[] = [
            [0, 0.4],
            [0.16, 0.34],
            [0.31, 0.27],
            [0.33, 0.06],
            [0.27, -0.14],
            [0.15, -0.32],
            [0, -0.47],
            [-0.15, -0.32],
            [-0.27, -0.14],
            [-0.33, 0.06],
            [-0.31, 0.27],
            [-0.16, 0.34],
        ];
    slepet(
        b,
        hj.map(([x, y]): P2 => [x * 1.035, y * 1.035]),
        0.03,
        0.034,
        GLO,
        GLO,
        new T.Matrix4(),
        [0, 0],
        SOT[1]
    );
    // Hver bit for seg, med glør imellom.
    hj.forEach(([x, y], i) => {
        const [u, w] = hj[(i + 1) % hj.length],
            m: P2 = [(x + u) * 0.5, (y + w) * 0.5],
            krymp = (q: P2, k: number): P2 => [
                m[0] * 0.6 + (q[0] - m[0] * 0.6) * k,
                m[1] * 0.6 + (q[1] - m[1] * 0.6) * k,
            ],
            a = [
                krymp([x * 0.24, y * 0.24], 0.86),
                krymp([u * 0.24, w * 0.24], 0.86),
                krymp([u, w], 0.92),
                krymp([x, y], 0.92),
            ];
        slepet(b, a.reverse(), 0.085, 0.02, SOT[i % 3], SOT[(i + 1) % 3], M(0, 0, 0.026), [
            m[0] * 0.55,
            m[1] * 0.55,
        ]);
    });
    // Pigger i hjørnene.
    for (const i of [0, 2, 4, 6, 8, 10]) {
        const [x, y] = hj[i],
            v = -Math.atan2(x, y);
        b.legg(
            kantet(
                new T.ConeGeometry(0.038, i === 0 || i === 6 ? 0.2 : 0.14, 4).translate(0, 0.05, 0)
            ),
            SOT[2],
            x * 0.98,
            y * 0.98,
            0.005,
            0,
            0,
            v
        );
    }
    ring(b, 0.092, 0.024, SOT[2], TAU, 8, 0, 0, 0.1);
    return b.legg(
        kantet(new T.OctahedronGeometry(0.082, 0)),
        GLO2,
        0,
        0,
        0.1,
        0,
        0,
        0,
        [1, 1, 0.7]
    );
};
const skjold5 = () => {
    const b = ny();
    // Ei skive av natta, og ei stjerne som er større enn den.
    dreid(
        b,
        [
            [0.262, -0.014],
            [0.29, 0],
            [0.286, 0.022],
            [0.262, 0.026],
            [0.2, 0.036],
            [0, 0.05],
        ],
        20,
        (x, y) => (Math.hypot(x, y) > 0.255 ? STJ2 : Math.hypot(x, y) > 0.23 ? LYS : NATT2),
        0,
        0,
        0,
        PI / 2
    );
    slepet(b, stjernen(4, 0.33, 0.1, PI / 4), 0.07, 0.012, STJ3, STJ2, M(0, 0, 0.03));
    slepet(b, stjernen(4, 0.47, 0.09), 0.105, 0.012, STJ, STJ2, M(0, 0, 0.034));
    slepet(b, stjernen(8, 0.115, 0.062), 0.075, 0.01, STJ2, NATT, M(0, 0, 0.09));
    slepet(b, stjernen(4, 0.09, 0.034), 0.06, 0.004, KJERNE, LYS, M(0, 0, 0.13));
    for (let i = 0; i < antall(8, 0.5); i++) {
        const a = (i / 8) * TAU + PI / 8;
        ball(b, 0.013, KJERNE, Math.sin(a) * 0.2, Math.cos(a) * 0.2, 0.05, 0, 0, 0, 1, 0);
    }
    return b;
};

/* ---------- våpnene for to hender ---------- */
/** En stokk så tung at den må holdes i begge. */
const tohand1 = () => {
    const b = grep(ny(), SKINN3, '#b98a58', 0.22);
    stang(b, [0, 0, 0.08], [0, 0, 0.7], 0.038, 0.08, TRE, 8);
    stang(b, [0, 0, 0.7], [0, 0, 1.08], 0.14, 0.13, TRE2, 8);
    ball(b, 0.128, TRE3, 0, 0, 1.08);
    for (const z of [0.76, 1.0]) ring(b, 0.14, 0.022, '#6b6f80', TAU, 10, 0, 0, z);
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        stang(
            b,
            [Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.88],
            [Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0.88],
            0.03,
            0.003,
            '#9aa0b4',
            5
        );
    }
    return b;
};
/** Et stort slagsverd med brede tverrstenger. */
const slagsverd = (f1: string, f2: string, egg: string) => {
    const b = grep(ny(), SKINN3, '#b98a58', 0.24);
    ball(b, 0.045, f1, 0, 0, -0.27);
    stang(b, [0, -0.2, 0.12], [0, 0.2, 0.12], 0.032, 0.032, f1, 7);
    for (const s of [1, -1]) ball(b, 0.042, egg, 0, s * 0.2, 0.12);
    klinge(
        b,
        [
            [0.13, 0.07],
            [0.3, 0.064],
            [0.7, 0.078],
            [1.05, 0.082],
            [1.24, 0.05],
            [1.38, 0],
        ],
        0.028,
        f1,
        f2,
        egg,
        0.24
    );
    return b;
};
const tohand2 = () => slagsverd(KOB, KOB3, KOB2);
const tohand3 = () => slagsverd(JERN, JERN3, JERN2);

/* ---------- buen og pilene ---------- */
/**
 * Buen står på høykant i hånda: armene går langs z, grepet er i nullpunktet og strengen ligger mot +y, som er
 * inn mot den som skyter når armen er rett fram.
 */
const buen = (
    tre: string,
    tre2: string,
    surr: string,
    tupp: string,
    halv: number,
    tykk: number
) => {
    const b = grep(ny(), surr, tre2, 0.09);
    for (const s of [1, -1])
        slange(
            b,
            [
                [0, 0, s * 0.08],
                [0, 0.02, s * halv * 0.45],
                [0, 0.11, s * halv * 0.8],
                [0, 0.19, s * halv],
                [0, 0.17, s * (halv + 0.07)],
            ],
            tykk,
            tykk * 0.45,
            tre,
            10,
            5
        );
    for (const s of [1, -1]) ball(b, tykk * 0.9, tupp, 0, 0.19, s * halv);
    stang(b, [0, 0.185, -halv], [0, 0.185, halv], 0.007, 0.007, '#f1ead6', 4);
    return b;
};
const bue1 = () => buen(TRE, TRE2, SKINN3, REP, 0.56, 0.03);
const bue2 = () => buen(TRE2, TRE, '#3f5d46', JERN2, 0.7, 0.034);
const bue3 = () => buen('#4a3650', TRE3, '#d9cdf2', GULL, 0.66, 0.036);
/** Ei pil. Spissen peker mot +z, og midten er i nullpunktet. */
const pil0 = () => {
    const b = ny();
    stang(b, [0, 0, -0.36], [0, 0, 0.32], 0.014, 0.014, TRE3, 5);
    stang(b, [0, 0, 0.3], [0, 0, 0.44], 0.038, 0.002, '#9aa0b4', 5);
    for (const [x, y] of [
        [0.035, 0],
        [-0.035, 0],
        [0, 0.035],
    ])
        stang(b, [x, y, -0.36], [0, 0, -0.2], 0.016, 0.004, '#e2553d', 4);
    return b;
};
/** Koggeret på ryggen, med fjærene stikkende opp. */
const kogger = () => {
    const b = ny();
    stang(b, [0, -0.24, 0], [0, 0.2, 0], 0.06, 0.082, '#7a4e30', 8);
    for (const y of [-0.18, 0.17]) ring(b, 0.078, 0.014, REP, TAU, 8, 0, y, 0, PI / 2);
    for (const [x, z] of [
        [0.03, 0.01],
        [-0.03, 0.02],
        [0, -0.03],
    ]) {
        stang(b, [x, 0.15, z], [x * 1.6, 0.32, z * 1.6], 0.009, 0.009, TRE3, 4);
        stang(b, [x * 1.3, 0.24, z * 1.3], [x * 1.7, 0.35, z * 1.7], 0.032, 0.006, '#e2553d', 4);
    }
    return b;
};

export const VAAPENDELER = {
    tohand1,
    tohand2,
    tohand3,
    bue1,
    bue2,
    bue3,
    pil0,
    kogger,
    vaapen1,
    vaapen2,
    vaapen3,
    vaapen4,
    vaapen5,
    oks1,
    oks2,
    oks3,
    oks4,
    oks5,
    hakke1,
    hakke2,
    hakke3,
    hakke4,
    hakke5,
    skjold1,
    skjold2,
    skjold3,
    skjold4,
    skjold5,
};
/** Så mange trekanter får delen når den er langt unna. */
export const VAAPENFLEST: Partial<Record<string, number>> = Object.fromEntries(
    Object.keys(VAAPENDELER).map((k) => [k, k.startsWith('skjold') ? 90 : 60])
);
