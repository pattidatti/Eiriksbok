// Brygga ved elva, rett utenfor byen: der båten fra øya legger til, og der den ligger etterpå.

import * as T from 'three';
import { bakke, linjene, vannflate } from '../regler/kart';
import type { Flate, Former, Vegg } from '../regler/flater';
import { GLO, fro, stoff, tilf } from './bygg';
import { myk, slange, toner } from './funnmodeller';

/** Midten av brygga, der den går over i elva. */
const FOT = { x: -206.4, z: 4 };
/** Elva der brygga står: retningen båten ligger, med baugen mot strømmen. */
export const LIGGER = (() => {
    const { elva: e } = linjene();
    let i = 1;
    for (let k = 1; k < e.x.length - 1; k++)
        if (Math.hypot(e.x[k] - FOT.x, e.z[k] - FOT.z) < Math.hypot(e.x[i] - FOT.x, e.z[i] - FOT.z))
            i = k;
    return { r: Math.atan2(e.x[i - 1] - e.x[i + 1], e.z[i - 1] - e.z[i + 1]), punkt: i };
})();
const S = Math.sin(LIGGER.r),
    C = Math.cos(LIGGER.r),
    /** Dekket ligger så høyt at du går rett inn på det fra land. */
    DEKK = bakke(FOT.x + 2.6, FOT.z) + 0.04;
/** Fra bryggas egne mål til verden: `ut` er mot elva, `opp` er oppover langs den. */
export const paaBrygga = (ut: number, opp: number) => ({
    x: FOT.x + C * ut + S * opp,
    z: FOT.z - S * ut + C * opp,
});
/** Kanten du hopper opp på når du går i land. */
export const KANT = { ...paaBrygga(3.1, 0.6), y: DEKK };
/** Der båten ligger fortøyd, og der kapteinen står. */
export const PLASS = { ...paaBrygga(5.75, 0.3), r: LIGGER.r };
export const KAPTEIN = { ...paaBrygga(2.3, 2.5), r: LIGGER.r + Math.PI * 0.62 };

const TRE = '#b08455',
    TRE2 = '#93683f',
    MORK = '#5f422e',
    TAU = '#e0c58c';
const DELER = { stilk: { ut: [-3.4, 2], b: 1.15 }, hode: { ut: [1.2, 4], b: 3.7 } } as const;

const modell = () => {
    fro(77);
    const b = myk(),
        bunn = vannflate(PLASS.x, PLASS.z) - 1.5 - DEKK;
    // Plankene ligger litt ujevnt, slik gamle brygger gjør.
    const dekk = (fra: number, til: number, halv: number) => {
        for (let u = fra; u < til - 0.05; u += 0.27) {
            const l = halv * 2 + tilf() * 0.16 - 0.04;
            b.fas(0.02).boks(
                0.255,
                0.075,
                l,
                tilf() > 0.5 ? TRE : tilf() > 0.5 ? '#a4794c' : '#bd9364',
                u + 0.13,
                -0.04 + tilf() * 0.012,
                (tilf() - 0.5) * 0.08,
                (tilf() - 0.5) * 0.012,
                (tilf() - 0.5) * 0.02
            );
        }
        b.fas(0);
    };
    dekk(DELER.stilk.ut[0], DELER.hode.ut[0], DELER.stilk.b);
    dekk(DELER.hode.ut[0], DELER.hode.ut[1], DELER.hode.b);
    for (const z of [-0.85, 0.85]) b.boks(4.9, 0.17, 0.16, TRE2, -1, -0.17, z);
    for (const x of [1.45, 3.75]) b.boks(0.16, 0.17, 7.1, TRE2, x, -0.17, 0);
    // Stolpene går ned i elva, mørke der de er våte.
    const stolpe = (x: number, z: number, h: number) => {
        b.mal(
            new T.CylinderGeometry(0.115, 0.14, h - bunn, 8, 4),
            (_, y) => toner(MORK, TRE2, (y - bunn - 1.3) * 1.3),
            x,
            (h + bunn) / 2,
            z,
            (tilf() - 0.5) * 0.05,
            tilf() * 3,
            (tilf() - 0.5) * 0.05
        );
        b.kule(0.13, '#c39a68', x, h, z, 0, 0, 0, [1, 0.35, 1], 1);
    };
    for (const [x, z, h] of [
        [3.92, -3.6, 0.95],
        [3.92, 3.6, 0.95],
        [3.92, 0, 0.5],
        [1.25, -3.6, 0.42],
        [1.25, 3.6, 1.05],
        [-1.2, -1.2, 0.95],
        [-1.2, 1.2, 0.95],
        [-3.3, -1.2, 0.95],
        [-3.3, 1.2, 0.95],
    ])
        stolpe(x, z, h);
    // Tau som rekkverk langs stilken.
    for (const z of [-1.2, 1.2])
        slange(
            b,
            [
                [-3.3, 0.82, z],
                [-2.25, 0.6, z],
                [-1.2, 0.82, z],
                [0, 0.62, z * (z < 0 ? 2 : 2)],
                [1.25, z < 0 ? 0.36 : 0.86, z * 3],
            ],
            0.026,
            0.026,
            TAU,
            20,
            5
        );
    // Fortøyningene: to tau rundt hver sin stolpe, og ned til båten.
    for (const [z, til] of [
        [3.6, 3.3],
        [-3.6, -2.9],
    ]) {
        for (const y of [0.52, 0.6, 0.68])
            b.legg(new T.TorusGeometry(0.15, 0.033, 5, 12), TAU, 3.92, y, z, Math.PI / 2, 0, 0.06);
        slange(
            b,
            [
                [4.02, 0.6, z],
                [4.6, 0.06, (z + til) / 2],
                [5.35, -0.16, til],
            ],
            0.028,
            0.028,
            TAU,
            10,
            5
        );
    }
    // Lykta på den høyeste stolpen.
    b.ror(0.055, 0.075, 2.5, 7, TRE2, 1.25, 1.35, -3.6);
    slange(
        b,
        [
            [1.25, 2.5, -3.6],
            [1.45, 2.78, -3.5],
            [1.75, 2.72, -3.35],
        ],
        0.045,
        0.03,
        TRE2,
        7,
        6
    );
    b.ror(0.012, 0.012, 0.2, 4, MORK, 1.75, 2.62, -3.35);
    b.kjegle(0.17, 0.14, 6, MORK, 1.75, 2.48, -3.35);
    b.ror(0.1, 0.1, 0.2, 6, GLO, 1.75, 2.31, -3.35);
    b.ror(0.14, 0.14, 0.04, 6, MORK, 1.75, 2.19, -3.35);
    // Last og fangst: tønner, ei kasse, tau i kveil og et garn til tørk.
    for (const [x, z, s] of [
        [-0.2, -1.75, 1],
        [0.55, -2.35, 0.86],
    ]) {
        b.ror(0.29 * s, 0.29 * s, 0.7 * s, 12, TRE2, x, -1 + 0.35 * s + 1, z);
        b.ror(0.325 * s, 0.325 * s, 0.34 * s, 12, '#a4744a', x, 0.35 * s, z);
        for (const y of [0.14, 0.56])
            b.legg(new T.TorusGeometry(0.31 * s, 0.021, 4, 14), MORK, x, y * s, z, Math.PI / 2);
        b.ror(0.26 * s, 0.26 * s, 0.03, 12, '#c09566', x, 0.71 * s, z);
    }
    for (let i = 0; i < 5; i++)
        b.legg(
            new T.TorusGeometry(0.3 - i * 0.02, 0.04, 5, 16),
            i % 2 ? '#cfb27a' : TAU,
            3.2,
            0.04 + i * 0.066,
            -2.3,
            Math.PI / 2
        );
    b.fas(0.02).boks(0.8, 0.5, 0.6, '#a87848', 1.95, 0.25, 3.05, 0, 0.18);
    for (const y of [0.1, 0.4]) b.boks(0.83, 0.07, 0.63, MORK, 1.95, y, 3.05, 0, 0.18);
    b.fas(0);
    for (let i = 0; i < 6; i++)
        // Fisk i kassa.
        b.kule(
            0.1,
            i % 2 ? '#a9c8d8' : '#d3e2e6',
            1.72 + (i % 3) * 0.22,
            0.53,
            2.93 + (i > 2 ? 0.22 : 0),
            0,
            0.5 + i,
            0,
            [0.7, 0.45, 2],
            1
        );
    return b.geo(0.26);
};
/** Et sted til å stå på, og det du støter borti. */
const former = (): Former => {
    const flater: Flate[] = [],
        vegger: Vegg[] = [],
        flate = (fra: number, til: number, halv: number, y = DEKK) => {
            const p = paaBrygga((fra + til) / 2, 0);
            flater.push({ ...p, r: LIGGER.r, hl: (til - fra) / 2, hb: halv, y });
        },
        kloss = (ut: number, opp: number, r: number, h: number) =>
            vegger.push({
                ...paaBrygga(ut, opp),
                hl: r,
                hb: r,
                r: 0,
                rund: true,
                y0: DEKK - 1,
                y1: DEKK + h,
                hopp: true,
            });
    flate(DELER.stilk.ut[0], DELER.hode.ut[0], DELER.stilk.b);
    flate(DELER.hode.ut[0], DELER.hode.ut[1], DELER.hode.b);
    kloss(-0.2, -1.75, 0.32, 0.72);
    kloss(0.55, -2.35, 0.28, 0.62);
    kloss(1.95, 3.05, 0.44, 0.5);
    kloss(1.25, -3.6, 0.1, 2.4);
    kloss(3.92, 3.6, 0.14, 0.9);
    kloss(3.92, -3.6, 0.14, 0.9);
    return { flater, vegger };
};
export class Brygge {
    readonly m: T.Mesh;
    readonly former = former();
    /** Lykta, til lampene i spillet. */
    readonly lykt: T.Vector3;
    constructor(til: T.Object3D) {
        this.m = new T.Mesh(modell(), stoff({}, 'fast', 0.8));
        this.m.position.set(FOT.x, DEKK, FOT.z);
        // Modellen er bygd med x ut mot elva og z oppover langs den.
        this.m.rotation.y = LIGGER.r;
        this.m.castShadow = this.m.receiveShadow = true;
        this.m.updateMatrixWorld();
        this.lykt = this.m.localToWorld(new T.Vector3(1.75, 2.31, -3.35));
        til.add(this.m);
    }
    dispose() {
        this.m.geometry.dispose();
        (this.m.material as T.Material).dispose();
        this.m.removeFromParent();
    }
}
