// Øvingsplassen til vaktene, rett innenfor vestporten: to halmdukker, et stativ med våpen, og Sigrun.

import { fro, ny, tilf } from './bygg';
import { ball, dreid, ring, slange, stang } from './former';
import { kanter } from './hus';

const TRE = '#9a6838',
    TRE2 = '#7a4f2e',
    HALM = ['#e8c66a', '#dcb454', '#f0d584'],
    STAAL = '#c3cbdc',
    ROD = '#c8503a',
    LIN = '#fbf1d8',
    GULL = '#f2c04e';

/** En mann av halm med ei blink på magen. Han er slått mange ganger. */
export const halmmann = () => {
    fro(141);
    const b = ny();
    stang(b, [0, 0, 0], [0, 1.5, 0], 0.075, 0.065, TRE2, 7);
    for (const v of [0, 1.57]) b.boks(0.9, 0.1, 0.14, TRE, 0, 0.05, 0, 0, v, 0);
    // Kroppen: en bunt halm med tau rundt.
    dreid(
        b,
        [
            [0.0, 0.52],
            [0.3, 0.5],
            [0.34, 0.6],
            [0.25, 0.85],
            [0.36, 1.12],
            [0.33, 1.4],
            [0.12, 1.52],
            [0, 1.52],
        ],
        kanter(12),
        (x, _, z) => HALM[Math.floor(((Math.atan2(x, z) + 4) / 6.283) * 24) % 3]
    );
    ring(b, 0.26, 0.026, TRE2, 6.284, 12, 0, 0.85, 0, Math.PI / 2);
    // Armene er en stokk med halm rundt, og håndfull strå i endene.
    stang(b, [-0.72, 1.28, 0], [0.72, 1.32, 0], 0.04, 0.04, TRE, 6);
    for (const s of [-1, 1]) {
        stang(b, [s * 0.25, 1.29, 0], [s * 0.6, 1.31, 0], 0.13, 0.1, HALM[1], 8);
        ring(b, 0.105, 0.018, TRE2, 6.284, 9, s * 0.57, 1.31, 0, 0, Math.PI / 2);
        for (let i = 0; i < 6; i++)
            stang(
                b,
                [s * 0.6, 1.31, 0],
                [s * (0.74 + tilf() * 0.08), 1.31 + (tilf() - 0.5) * 0.2, (tilf() - 0.5) * 0.2],
                0.02,
                0.006,
                HALM[i % 3],
                4
            );
    }
    // Hodet er en sekk, med en gammel hjelm på skakke.
    ball(b, 0.21, '#e8d8b4', 0, 1.72, 0, 0, 0, 0, [1, 1.08, 1], 2);
    for (const s of [-1, 1])
        for (const r of [-0.75, 0.75])
            b.boks(0.085, 0.02, 0.02, '#5b4a4a', s * 0.075, 1.74, 0.2, 0, s * 0.3, r);
    dreid(
        b,
        [
            [0.25, 0],
            [0.235, 0.03],
            [0.2, 0.13],
            [0.1, 0.2],
            [0, 0.215],
        ],
        kanter(12),
        (_, y) => (y < 1.82 ? '#8d97ad' : STAAL),
        0.02,
        1.78,
        -0.01,
        -0.1,
        0,
        -0.2
    );
    // Blinken.
    for (const [r, f, z] of [
        [0.2, LIN, 0.335],
        [0.14, ROD, 0.345],
        [0.075, LIN, 0.355],
        [0.035, ROD, 0.365],
    ] as const)
        dreid(
            b,
            [
                [r, -0.02],
                [r, 0.01],
                [0, 0.012],
            ],
            kanter(14),
            f,
            0,
            1.14,
            z,
            Math.PI / 2 - 0.03
        );
    // Ei pil som ble sittende.
    stang(b, [0.06, 1.17, 0.36], [0.2, 1.33, 0.86], 0.014, 0.012, TRE, 5);
    for (const v of [0, 1.05, 2.1]) b.boks(0.1, 0.012, 0.13, ROD, 0.19, 1.315, 0.82, -0.3, 0.27, v);
    return b.geo();
};
/** Et stativ med spyd, sverd og to skjold. */
export const vaapenstativ = () => {
    fro(142);
    const b = ny();
    for (const s of [-1, 1]) {
        stang(b, [s * 1.05, 0, 0.28], [s * 1.0, 1.35, 0], 0.06, 0.05, TRE2, 6);
        stang(b, [s * 1.05, 0, -0.28], [s * 1.0, 1.35, 0], 0.06, 0.05, TRE2, 6);
    }
    stang(b, [-1.15, 1.3, 0], [1.15, 1.3, 0], 0.055, 0.055, TRE, 7);
    stang(b, [-1.05, 0.5, 0.16], [1.05, 0.5, 0.16], 0.045, 0.045, TRE, 6);
    for (let i = 0; i < 3; i++) {
        const x = -0.8 + i * 0.26;
        stang(b, [x, 0.04, 0.42], [x + 0.03, 2.05, -0.08], 0.024, 0.022, TRE, 6);
        b.kjegle(0.05, 0.26, 5, STAAL, x + 0.035, 2.17, -0.11, -0.24, 0, 0);
    }
    for (let i = 0; i < 2; i++) {
        const x = 0.12 + i * 0.24;
        b.boks(0.08, 0.86, 0.022, STAAL, x, 0.72, 0.21, -0.17);
        b.boks(0.26, 0.05, 0.06, GULL, x, 1.17, 0.13, -0.17);
        stang(b, [x, 1.18, 0.13], [x, 1.4, 0.09], 0.026, 0.024, TRE2, 6);
        ball(b, 0.042, GULL, x, 1.42, 0.085, 0, 0, 0, 1, 1);
    }
    dreid(
        b,
        [
            [0.36, 0],
            [0.36, 0.03],
            [0.3, 0.05],
            [0.09, 0.07],
            [0.08, 0.13],
            [0, 0.14],
        ],
        kanter(18),
        (x, y) => {
            const l = Math.hypot(x - 0.82, y - 0.62);
            return l > 0.31 || l < 0.1 ? GULL : x - 0.82 > 0 === y - 0.62 > 0 ? '#3a63ad' : LIN;
        },
        0.82,
        0.62,
        0.24,
        Math.PI / 2 - 0.2
    );
    slange(
        b,
        [
            [0.95, 1.32, 0.05],
            [1.05, 1.1, 0.1],
            [0.98, 0.95, 0.12],
        ],
        0.02,
        0.02,
        TRE2,
        6,
        5
    );
    return b.geo();
};
/** Hvor alt står. Porten er vestporten, og plassen ligger på gresset til venstre når du kommer inn. */
export const VAKTPLASS = {
    sjef: { x: -47.6, z: 24.8, r: 0.35 },
    sone: { x: -46.6, z: 26.6, r: 2.8 },
    dukker: [
        [-52.2, 21.4, 1.15],
        [-49.4, 17.6, 0.75],
    ] as [number, number, number][],
    skilt: [-44.6, 22.6] as [number, number],
    stativ: [-53.6, 25.2, 1.95] as [number, number, number],
};
