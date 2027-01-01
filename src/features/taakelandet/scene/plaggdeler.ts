// Plaggene som ikke er rustning: skinn på skuldrene, støvler, hansker, belte og kappe. Tegnet rett på Hogd, så
// ingenting her sys om. Nullpunktene er som i figur.ts: skulderleddet, kneet, albuen og hofta.
//
// Buksene, votten og kappa er bare til bildene i sekken. På figuren er det beina, hendene og kappa som får fargen.

import * as T from 'three';
import { ny, type Bygg } from './bygg';
import { GROV, ball, dreid, ring, slange, stang, toy } from './former';
import { TAU, antall, type V3 } from './stasform';
import { SKINN, SKINN2, SKINN3, SOM } from './rustning';

const PELS = ['#e2d6c6', '#c9b9a6', '#efe6d9'],
    GULL = '#f2c04e',
    /** Silke fra edderkoppene i Storskogen, farget med mose. */
    SILKE = '#3f7d5c',
    SILKE2 = '#2f6148';
export const KAPPEFARGE = [null, SILKE],
    HANSKEFARGE = [null, '#4c8f6b'];
/** En krans av pels rundt en åpning. */
const pels = (b: Bygg, y: number, rx: number, rz: number, s: number, n: number, z = 0) => {
    n = antall(n, 0.7);
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        ball(
            b,
            s,
            PELS[i % 3],
            Math.sin(a) * rx,
            y,
            Math.cos(a) * rz + z,
            a,
            a * 2,
            0,
            [1.1, 0.9, 1],
            1
        );
    }
    return b;
};

const skulder1 = () => {
    const b = ny(),
        lag = (r: number, f: string, x: number, y: number, rz: number) =>
            b.legg(
                new T.SphereGeometry(r, GROV.paa ? 7 : 11, GROV.paa ? 3 : 5, 0, TAU, 0, 1.45),
                f,
                x,
                y,
                0,
                0,
                0,
                rz,
                [1, 0.8, 1.05]
            );
    lag(0.142, SKINN3, 0.04, -0.036, -0.66);
    lag(0.144, SKINN, 0.012, 0.006, -0.42);
    // Sømmen som holder de to lagene sammen.
    for (let i = 0; !GROV.paa && i < 5; i++) {
        const a = (i / 4 - 0.5) * 2.2 + Math.PI / 2;
        ball(b, 0.012, SOM, Math.sin(a) * 0.135 + 0.03, 0.02, Math.cos(a) * 0.15, 0, 0, 0, 1, 0);
    }
    return b;
};
/** Høye støvler med pels øverst. De dekker de vanlige skoene helt. */
const stovel1 = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.07, -0.42],
            [0.086, -0.4],
            [0.082, -0.32],
            [0.105, -0.17],
            [0.112, -0.075],
            [0.09, -0.06],
        ],
        10,
        (_, y) => (y > -0.12 ? SKINN2 : SKINN)
    );
    ball(b, 0.1, SKINN, 0, -0.392, 0.062, 0, 0, 0, [0.86, 0.62, 1.42], 2);
    // Sålen.
    b.boks(0.15, 0.03, 0.27, SKINN3, 0, -0.438, 0.056);
    for (const y of [-0.22, -0.31]) ring(b, 0.1, 0.012, SKINN3, TAU, 10, 0, y, 0, Math.PI / 2);
    if (!GROV.paa) ball(b, 0.018, GULL, 0, -0.22, 0.106, 0, 0, 0, [1.2, 1, 0.5], 1);
    return pels(b, -0.075, 0.1, 0.1, 0.034, 10);
};
const mansjett = (b: Bygg, y = 0) =>
    dreid(
        b,
        [
            [0.05, y - 0.262],
            [0.058, y - 0.25],
            [0.072, y - 0.2],
            [0.09, y - 0.15],
            [0.08, y - 0.146],
        ],
        9,
        (_, q) => (q > y - 0.172 ? GULL : SILKE)
    );
const hanske1 = () => mansjett(ny());
const vott1 = () => {
    const b = mansjett(ny(), 0.2);
    ball(b, 0.062, SILKE, 0, -0.115, 0, 0, 0, 0, [1, 1.1, 0.62], 2);
    for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.029,
            l = [0.07, 0.085, 0.08, 0.06][i];
        stang(b, [x, -0.15, 0], [x * 1.12, -0.16 - l, 0.006], 0.0165, 0.013, SILKE, 6);
        ball(b, 0.0135, SILKE, x * 1.12, -0.16 - l, 0.006, 0, 0, 0, 1, 1);
    }
    stang(b, [0.045, -0.1, 0], [0.098, -0.165, 0.02], 0.019, 0.015, SILKE, 6);
    ball(b, 0.0155, SILKE, 0.098, -0.165, 0.02, 0, 0, 0, 1, 1);
    // Søm over håndbaken.
    for (const x of [-0.022, 0, 0.022])
        stang(b, [x, -0.085, 0.037], [x, -0.135, 0.037], 0.004, 0.004, GULL, 4);
    return b;
};
/** Beltet med to vesker og en løkke til en krukke. `Utrustning` gjør det videre utenpå tykke rustninger. */
const belte1 = () => {
    const b = ny(),
        [X, Z, Y] = [0.206, 0.166, 0.125];
    b.legg(new T.CylinderGeometry(1, 1.03, 0.06, GROV.paa ? 9 : 18, 1), SKINN2, 0, Y, 0, 0, 0, 0, [
        X,
        1,
        Z,
    ]);
    ring(b, 0.036, 0.01, GULL, TAU, 9, 0, Y, Z + 0.012, 0, 0, 0, [1.2, 1, 1]);
    for (const s of [-1, 1]) {
        const a = s * 0.85,
            x = Math.sin(a) * (X + 0.028),
            z = Math.cos(a) * (Z + 0.028);
        b.boks(0.085, 0.09, 0.05, SKINN, x, Y - 0.035, z, 0, a);
        b.boks(0.092, 0.04, 0.056, SKINN3, x, Y + 0.002, z, 0, a);
        if (!GROV.paa) {
            const u = 0.03;
            ball(b, 0.01, GULL, x + Math.sin(a) * u, Y - 0.018, z + Math.cos(a) * u, 0, 0, 0, 1, 0);
        }
    }
    return b;
};
/** Nøstebeltet: flettet garn i rødt og gult, med et lite nøste foran og fire løkker til krukker. */
const belte2 = () => {
    const b = ny(),
        [X, Z, Y] = [0.21, 0.17, 0.125],
        N = GROV.paa ? 12 : 24;
    for (const [f, fase] of [
        ['#c8432f', 0],
        ['#e8b04a', Math.PI],
    ] as const)
        slange(
            b,
            Array.from({ length: N + 1 }, (_, i): V3 => {
                const a = (i / N) * TAU,
                    u = Math.sin(a * 8 + fase);
                return [
                    Math.sin(a) * (X + 0.008 * Math.cos(a * 8 + fase)),
                    Y + u * 0.018,
                    Math.cos(a) * (Z + 0.008 * Math.cos(a * 8 + fase)),
                ];
            }),
            0.021,
            0.021,
            f,
            GROV.paa ? 18 : 48,
            4
        );
    ball(b, 0.045, '#c8432f', 0, Y, Z + 0.02, 0, 0, 0, 1, GROV.paa ? 0 : 1);
    ring(b, 0.044, 0.009, '#efeaf6', TAU, 9, 0, Y, Z + 0.024, 0.4);
    for (const a of [-1.25, -0.7, 0.7, 1.25]) {
        const x = Math.sin(a) * (X + 0.026),
            z = Math.cos(a) * (Z + 0.026);
        b.boks(0.062, 0.085, 0.045, SKINN, x, Y - 0.045, z, 0, a);
        if (!GROV.paa) b.boks(0.068, 0.03, 0.05, '#efeaf6', x, Y - 0.012, z, 0, a);
    }
    return b;
};
const kappe1 = () => {
    const b = ny(),
        form = (u: number, v: number): V3 => {
            const a = (u - 0.5) * (2.1 + 0.5 * v),
                fold = Math.sin(u * 6 * TAU) * 0.022 * v,
                r = 0.13 + 0.2 * v ** 0.8 + fold;
            return [Math.sin(a) * r * 1.35, 0.3 - v * 0.95, -Math.cos(a) * r];
        };
    toy(b, 24, 9, form, (_, y) => (y < -0.56 ? GULL : SILKE));
    // Innsida, så den ikke er tom når den ses forfra.
    toy(
        b,
        24,
        9,
        (u, v) => {
            const [x, y, z] = form(1 - u, v);
            return [x * 0.985, y, z * 0.985];
        },
        SILKE2
    );
    ring(b, 0.15, 0.024, GULL, 3.6, 12, 0, 0.3, 0, Math.PI / 2, 0, Math.PI / 2 + 0.23 + 2.9);
    return b;
};
/** Et par bukser, brettet ut. Fargen er stoffet mellom platene. */
const bukse = (f: string, kant: string) => () => {
    const b = ny();
    dreid(
        b,
        [
            [0.15, 0.2],
            [0.185, 0.02],
            [0.15, -0.05],
            [0, -0.06],
        ].reverse() as [number, number][],
        12,
        (_, y) => (y > 0.13 ? kant : f),
        0,
        0,
        0,
        0,
        0,
        0,
        [1, 1, 0.68]
    );
    for (const s of [-1, 1])
        dreid(
            b,
            [
                [0, -0.7],
                [0.068, -0.7],
                [0.072, -0.66],
                [0.082, -0.35],
                [0.108, 0.02],
                [0, 0.05],
            ],
            10,
            (_, y) => (y < -0.655 ? kant : f),
            s * 0.095
        );
    ring(b, 0.03, 0.009, GULL, TAU, 9, 0, 0.165, 0.108, 0, 0, 0, [1.2, 1, 1]);
    return b;
};
export const PLAGGDELER = {
    skulder1,
    stovel1,
    hanske1,
    vott1,
    belte1,
    belte2,
    kappe1,
    bukse1: bukse(SKINN, SKINN3),
    bukse2: bukse('#7a5a46', SKINN3),
    bukse3: bukse('#5d6577', '#3f4656'),
    bukse4: bukse('#2b252e', '#1d1922'),
    bukse5: bukse('#26346f', '#f2c04e'),
    // De sydde, i samme farger som vestene i rustning.ts.
    bukse6: bukse('#86553a', '#3d2418'),
    bukse7: bukse('#4f8a57', '#21402a'),
    bukse8: bukse('#a23c30', '#33191a'),
    bukse9: bukse('#3a4f9e', '#171f45'),
};
export const PLAGGFLEST: Partial<Record<string, number>> = {
    skulder1: 36,
    stovel1: 40,
    hanske1: 16,
    belte1: 36,
    belte2: 36,
};
/** Hvor mye videre beltet må være for å ligge utenpå brynja, for hvert trinn av den. */
export const BELTEVIDDE = [1, 1.12, 1.1, 1.12, 1.2, 1.2, 1.12, 1.12, 1.12, 1.12];
