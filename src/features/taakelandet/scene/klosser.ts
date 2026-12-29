// Tegner byggeklossene. Stolper i hjørnene, grunnmur og tak kommer av seg selv,
// så selv et lite skur ser gjennomført ut.

import * as T from 'three';
import { bakke } from '../regler/kart';
import {
    ETASJE,
    KLOSS,
    RUTE,
    erGulv,
    pakkOpp,
    plass,
    rutene,
    takene,
    x0,
    yFor,
    z0,
    type Kloss,
    type Klosslag,
    type Tomt,
} from '../regler/klosser';
import { rutetall } from '../regler/tall';
import type { Teig } from '../regler/teig';
import { stilfarge } from './stil';
import { GLO, Mange, fro, kvalitet, ny, rent, stoff, tilf, type Bygg, type Plass } from './bygg';

const TRE = '#7a4f2f',
    TRE2 = '#93653d',
    PUSS = '#efe3c8',
    STEIN = '#b3aba6',
    STEIN2 = '#a39a9c',
    STEIN3 = '#c3b9ad';
const sten = () => [STEIN, STEIN2, STEIN3][Math.floor(tilf() * 3)];
const planke = () => ['#a87848', '#b38352', '#9b6d40', '#ad7d4d'][Math.floor(tilf() * 4)];

/**
 * Steinene som stikker litt ut av en mur, på begge sider. De ligger i rader og aldri oppå
 * hverandre. Hull holdes fri. Side, bredde, høyde, farge, x og y.
 */
const RADER = 6;
const steinplan = (fri: (x: number, y: number) => boolean, n: number) => {
    const l: [number, number, number, string, number, number][] = [];
    for (const s of [-1, 1]) {
        const start = tilf();
        for (let i = 0; i < n; i++) {
            // Annenhver rad først, så resten. Den andre steinen i en rad havner et stykke fra den første.
            const rad = (i * 5) % RADER,
                w = 0.44 + tilf() * 0.4,
                x =
                    (((start + rad * 0.38 + Math.floor(i / RADER) * 0.5 + tilf() * 0.1) % 1) -
                        0.5) *
                    2.1,
                y = 0.29 + rad * 0.46,
                f = sten();
            if (fri(x, y)) l.push([s, w, 0.37 + tilf() * 0.05, f, x, y]);
        }
    }
    return l;
};
const steiner = (b: Bygg, fri: (x: number, y: number) => boolean, n = 9) => {
    for (const [s, w, h, f, x, y] of steinplan(fri, n)) b.boks(w, h, 0.12, f, x, y, s * 0.23);
    return b;
};
/** To rader stein i ulik lengde, lagt i forband. Bredde, høyde, farge, x og y. */
const grunnsteiner = () => {
    const l: [number, number, string, number, number][] = [];
    for (let rad = 0; rad < (kvalitet.hoy ? 2 : 1); rad++)
        for (let x = -1.49; x < 1.3;) {
            let w = 0.42 + tilf() * 0.42;
            if (x + w > 1.15) w = 1.49 - x;
            l.push([
                w - 0.06,
                0.37 + tilf() * 0.05,
                sten(),
                x + w / 2,
                -0.24 - rad * 0.46 + (tilf() - 0.5) * 0.03,
            ]);
            x += w;
        }
    return l;
};
const ramme = (b: Bygg) => b.boks(3, 0.2, 0.3, TRE, 0, 0.1, 0).boks(3, 0.22, 0.3, TRE, 0, 2.89, 0);
/** En kasse med blader som henger utover kanten, og blomster som står opp av dem. */
const blomsterkasse = (b: Bygg, y: number, z: number) => {
    b.boks(1.15, 0.2, 0.24, '#8a5a34', 0, y, z).boks(1.19, 0.05, 0.28, '#9f6b40', 0, y + 0.1, z);
    const GRONT = ['#5f9a44', '#77b050', '#8fc060', '#69a34a'],
        BLOM = ['#ff7f96', '#ffd35e', '#fff6f0', '#c78bff', '#ff9d6b'];
    for (let i = 0; i < 14; i++) {
        // Annethvert blad henger framover, resten står opp.
        const heng = i % 2,
            l = 0.24 + tilf() * 0.1;
        b.legg(
            new T.ConeGeometry(0.075, l, 3, 1, true).translate(0, l / 2, 0),
            GRONT[i % 4],
            -0.52 + i * 0.08,
            y + 0.08,
            z + (heng ? 0.08 : -0.02),
            heng ? 1.5 + tilf() * 0.7 : tilf() * 0.6 - 0.2,
            0,
            (tilf() - 0.5) * 0.9
        );
    }
    for (let i = 0; i < 7; i++) {
        const x = -0.47 + i * 0.157,
            h = y + 0.24 + (i % 2) * 0.07 + tilf() * 0.04,
            ut = z + 0.06 + (i % 3) * 0.035;
        // Fem kronblad i en skål, og en gul prikk i midten.
        b.legg(
            new T.ConeGeometry(0.088, 0.05, 5, 1).rotateX(-Math.PI / 2).rotateY(Math.PI),
            BLOM[(i * 3) % 5],
            x,
            h,
            ut,
            -0.5,
            (tilf() - 0.5) * 0.8,
            i
        ).legg(new T.OctahedronGeometry(0.03), '#ffcf4a', x, h + 0.012, ut + 0.03);
    }
    return b;
};
const trinn = (b: Bygg, stein: boolean) => {
    for (let i = 0; i < 8; i++) {
        const y = (i + 1) * 0.375,
            z = -1.5 + (i + 0.5) * 0.375;
        if (stein) b.boks(2.9, 0.42 + i * 0.1, 0.4, sten(), 0, y - 0.21 - i * 0.05, z);
        else b.boks(2.7, 0.1, 0.42, planke(), 0, y - 0.05, z);
    }
    if (!stein)
        for (const s of [-1, 1])
            b.boks(0.14, 0.34, 4.3, TRE, s * 1.38, 1.36, -0.02, -Math.PI / 4, 0, 0);
    return b;
};
type Del = Klosslag | 'stolpe' | 'hjorne' | 'grunnmur';
const MODELL: Record<Del, () => Bygg> = {
    gulv: () => {
        const b = ny();
        for (let i = 0; i < 6; i++) b.boks(3, 0.12, 0.485, planke(), 0, -0.06, -1.25 + i * 0.5);
        return b.boks(3, 0.16, 0.2, TRE, 0, -0.2, -1.4).boks(3, 0.16, 0.2, TRE, 0, -0.2, 1.4);
    },
    vegg: () =>
        ramme(ny())
            .boks(3, 2.7, 0.16, PUSS, 0, 1.5, 0)
            .boks(0.18, 2.6, 0.26, TRE, 0, 1.5, 0)
            .boks(0.16, 2.2, 0.22, TRE2, -0.765, 1.1, 0, 0, 0, 0.657)
            .boks(0.16, 2.2, 0.22, TRE2, 0.765, 1.1, 0, 0, 0, -0.657),
    dor: () => {
        const b = ramme(ny())
            .boks(0.72, 2.7, 0.16, PUSS, -1.14, 1.5, 0)
            .boks(0.72, 2.7, 0.16, PUSS, 1.14, 1.5, 0)
            .boks(1.6, 0.46, 0.16, PUSS, 0, 2.6, 0)
            .boks(0.18, 2.4, 0.32, TRE, -0.8, 1.2, 0)
            .boks(0.18, 2.4, 0.32, TRE, 0.8, 1.2, 0)
            .boks(1.9, 0.2, 0.34, TRE, 0, 2.4, 0)
            .boks(1.7, 0.16, 0.7, STEIN3, 0, -0.02, 0.5);
        // Døra står på gløtt, i fargen til teigen.
        const c = Math.cos(1.25),
            s = Math.sin(1.25);
        for (let i = 0; i < 4; i++)
            b.boks(
                0.35,
                2.25,
                0.08,
                '!#ffffff',
                -0.68 + c * (0.18 + i * 0.35),
                1.18,
                -s * (0.18 + i * 0.35),
                0,
                1.25
            );
        return b
            .kule(0.06, '#ffcf4a', -0.68 + c * 1.24 + 0.08, 1.15, -s * 1.24, 0, 0, 0, 1, 0)
            .boks(0.08, 0.08, 0.34, '#3a3340', 1.2, 2.05, 0.24)
            .boks(0.2, 0.28, 0.2, GLO, 1.2, 1.84, 0.4)
            .kjegle(0.2, 0.14, 4, '#3a3340', 1.2, 2.04, 0.4);
    },
    vindu: () => {
        const b = ramme(ny())
            .boks(3, 1, 0.16, PUSS, 0, 0.6, 0)
            .boks(3, 0.6, 0.16, PUSS, 0, 2.55, 0)
            .boks(0.92, 1.2, 0.16, PUSS, -1.04, 1.68, 0)
            .boks(0.92, 1.2, 0.16, PUSS, 1.04, 1.68, 0)
            .boks(1.16, 1.2, 0.05, GLO, 0, 1.68, 0)
            .boks(1.34, 0.12, 0.26, TRE, 0, 1.06, 0)
            .boks(1.34, 0.12, 0.26, TRE, 0, 2.3, 0)
            .boks(0.12, 1.2, 0.24, TRE, -0.61, 1.68, 0)
            .boks(0.12, 1.2, 0.24, TRE, 0.61, 1.68, 0)
            .boks(0.07, 1.2, 0.12, TRE, 0, 1.68, 0)
            .boks(1.2, 0.07, 0.12, TRE, 0, 1.68, 0);
        for (const s of [-1, 1])
            b.boks(0.5, 1.2, 0.07, '!#ffffff', s * 0.94, 1.68, 0.15, 0, s * -0.2);
        return blomsterkasse(b, 0.9, 0.24);
    },
    trapp: () => trinn(ny(), false),
    rekkverk: () => {
        const b = ny().boks(3, 0.12, 0.16, TRE2, 0, 0.98, 0).boks(3, 0.08, 0.1, TRE, 0, 0.18, 0);
        for (let i = 0; i < 7; i++)
            b.boks(0.09, 0.8, 0.09, i % 3 ? planke() : TRE, -1.35 + i * 0.45, 0.55, 0);
        return b;
    },
    steingulv: () => {
        const b = ny().boks(3, 0.2, 3, STEIN2, 0, -0.14, 0);
        for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++)
                b.boks(0.94, 0.08, 0.94, sten(), -1 + i, -0.04, -1 + j, 0, (tilf() - 0.5) * 0.03);
        return b;
    },
    steinvegg: () =>
        steiner(ny().boks(3, 3, 0.46, STEIN, 0, 1.5, 0), () => true, kvalitet.hoy ? 9 : 4).boks(
            3,
            0.16,
            0.56,
            STEIN3,
            0,
            2.92,
            0
        ),
    steindor: () => {
        const b = ny()
            .boks(0.72, 3, 0.46, STEIN, -1.14, 1.5, 0)
            .boks(0.72, 3, 0.46, STEIN, 1.14, 1.5, 0)
            .boks(1.6, 0.5, 0.46, STEIN, 0, 2.75, 0)
            .boks(3, 0.16, 0.56, STEIN3, 0, 2.92, 0);
        for (let i = 0; i < 7; i++) {
            const a = (i / 6) * Math.PI;
            b.boks(
                0.3,
                0.34,
                0.6,
                sten(),
                Math.cos(a) * 0.86,
                1.68 + Math.sin(a) * 0.86,
                0,
                0,
                0,
                a
            );
        }
        return steiner(b, (x) => Math.abs(x) > 1, 6);
    },
    steinvindu: () =>
        steiner(
            ny()
                .boks(1.32, 3, 0.46, STEIN, -0.84, 1.5, 0)
                .boks(1.32, 3, 0.46, STEIN, 0.84, 1.5, 0)
                .boks(0.4, 0.9, 0.46, STEIN, 0, 0.45, 0)
                .boks(0.4, 0.7, 0.46, STEIN, 0, 2.65, 0)
                .boks(0.8, 0.16, 0.6, STEIN3, 0, 0.92, 0)
                .boks(0.8, 0.16, 0.6, STEIN3, 0, 2.32, 0)
                .boks(3, 0.16, 0.56, STEIN3, 0, 2.92, 0),
            (x) => Math.abs(x) > 0.5,
            7
        ),
    steintrapp: () => trinn(ny(), true),
    murkrone: () => {
        const b = ny().boks(3, 0.34, 0.5, STEIN, 0, 0.17, 0);
        for (const x of [-1.05, 0.45])
            b.boks(0.9, 0.7, 0.5, STEIN3, x + 0.1, 0.66, 0).boks(
                0.98,
                0.1,
                0.58,
                STEIN2,
                x + 0.1,
                1.02,
                0
            );
        return b;
    },
    spir: () => {
        const b = ny();
        for (let i = 0; i < 5; i++)
            b.ror(
                1.95 - i * 0.39 - 0.36,
                2.12 - i * 0.39,
                0.92,
                8,
                '!#ffffff',
                0,
                0.36 + i * 0.86,
                0,
                0,
                Math.PI / 8
            );
        return b
            .ror(0.05, 0.05, 1.5, 6, TRE, 0, 5, 0)
            .boks(0.9, 0.5, 0.03, '!#ffffff', 0.48, 5.45, 0)
            .kule(0.12, '#ffcf4a', 0, 5.78, 0, 0, 0, 0, 1, 1);
    },
    tak: () => ny().boks(2.9, 0.2, 2.9, '!#ffffff', 0, 0.1, 0),
    stolpe: () => ny().boks(0.34, 3, 0.34, TRE, 0, 1.5, 0),
    hjorne: () => {
        const b = ny();
        for (let i = 0; i < 5; i++)
            b.boks(i % 2 ? 0.62 : 0.74, 0.58, i % 2 ? 0.74 : 0.62, sten(), 0, 0.3 + i * 0.6, 0);
        return b;
    },
    grunnmur: () => {
        const b = ny().boks(3.04, 1, 0.4, STEIN2, 0, -0.5, 0);
        for (const [w, h, f, x, y] of grunnsteiner()) b.boks(w, h, 0.1, f, x, y, 0.2);
        return b;
    },
};
const mur = (b: Bygg) =>
    b.boks(3, 3, 0.48, STEIN, 0, 1.5, 0).boks(3, 0.16, 0.56, STEIN3, 0, 2.92, 0);
/** De samme klossene sett på avstand: noen få bokser i de samme fargene. */
const ENKEL: Record<Del, () => Bygg> = {
    gulv: () => ny().boks(3, 0.2, 3, '#a87848', 0, -0.1, 0),
    vegg: () =>
        ny()
            .boks(3, 2.7, 0.18, PUSS, 0, 1.5, 0)
            .boks(0.2, 2.6, 0.26, TRE, 0, 1.5, 0)
            .legg(new T.PlaneGeometry(0.16, 2.2), TRE2, -0.765, 1.1, 0.12, 0, 0, 0.657)
            .legg(new T.PlaneGeometry(0.16, 2.2), TRE2, 0.765, 1.1, 0.12, 0, 0, -0.657)
            .boks(3, 0.22, 0.3, TRE, 0, 0.1, 0)
            .boks(3, 0.22, 0.3, TRE, 0, 2.89, 0),
    dor: () =>
        ny()
            .boks(3, 2.7, 0.18, PUSS, 0, 1.5, 0)
            .boks(1.5, 2.4, 0.26, '#3a2a24', 0, 1.2, 0)
            .boks(3, 0.22, 0.3, TRE, 0, 2.89, 0),
    vindu: () =>
        ny()
            .boks(3, 2.7, 0.18, PUSS, 0, 1.5, 0)
            .boks(1.3, 1.3, 0.22, TRE, 0, 1.68, 0)
            .boks(1.05, 1.05, 0.26, GLO, 0, 1.68, 0)
            .boks(0.5, 1.2, 0.24, '!#ffffff', -0.94, 1.68, 0.02)
            .boks(0.5, 1.2, 0.24, '!#ffffff', 0.94, 1.68, 0.02)
            .boks(3, 0.22, 0.3, TRE, 0, 0.1, 0)
            .boks(3, 0.22, 0.3, TRE, 0, 2.89, 0),
    tak: MODELL.tak,
    trapp: () => ny().boks(2.7, 0.2, 4.2, '#a87848', 0, 1.4, 0, -Math.PI / 4, 0, 0),
    rekkverk: () => ny().boks(3, 0.12, 0.16, TRE2, 0, 0.98, 0).boks(3, 0.3, 0.06, TRE, 0, 0.45, 0),
    steingulv: () => ny().boks(3, 0.24, 3, STEIN2, 0, -0.12, 0),
    steinvegg: () => mur(ny()),
    steindor: () =>
        ny()
            .boks(0.72, 3, 0.48, STEIN, -1.14, 1.5, 0)
            .boks(0.72, 3, 0.48, STEIN, 1.14, 1.5, 0)
            .boks(1.6, 0.6, 0.48, STEIN, 0, 2.7, 0),
    steinvindu: () => mur(ny()).boks(0.34, 1.3, 0.52, '#3a3340', 0, 1.62, 0),
    steintrapp: () => ny().boks(2.9, 0.4, 4.2, STEIN, 0, 1.3, 0, -Math.PI / 4, 0, 0),
    murkrone: () =>
        ny()
            .boks(3, 0.34, 0.5, STEIN, 0, 0.17, 0)
            .boks(0.94, 0.76, 0.52, STEIN3, -0.95, 0.68, 0)
            .boks(0.94, 0.76, 0.52, STEIN3, 0.55, 0.68, 0),
    spir: () =>
        ny()
            .kjegle(2.05, 4.6, 8, '!#ffffff', 0, 2.3, 0, 0, Math.PI / 8)
            .boks(0.9, 0.5, 0.03, '!#ffffff', 0.48, 5.45, 0),
    stolpe: MODELL.stolpe,
    hjorne: () => ny().boks(0.7, 3, 0.7, STEIN3, 0, 1.5, 0),
    grunnmur: () => ny().boks(3.04, 1, 0.44, STEIN2, 0, -0.5, 0),
};
/** En flis eller planke som bare er malt på: én flate, rett utenpå det som er under. */
const malt = (b: Bygg, w: number, h: number, f: string, ...r: Plass) =>
    b.legg(new T.PlaneGeometry(w, h), f, ...r);
/** En stein malt på en mur, med skyggen den ville kastet. Fargene er litt tydeligere enn på ekte steiner. */
const TYDELIG: Record<string, string> = {
    [STEIN]: '#a59c94',
    [STEIN2]: '#968c90',
    [STEIN3]: '#cdc3b6',
};
type Malt = [w: number, h: number, x: number, y: number, z: number];
const maltStein = (b: Bygg, w: number, h: number, f: string, x: number, y: number, z: number) => {
    malt(b, w, h, TYDELIG[f], x, y, z * 1.03, 0, z < 0 ? Math.PI : 0);
    return [w, h, x, y, z] as Malt;
};
/** Skyggene kommer til slutt, så steinene får samme plass og farge som de ekte når du kommer nær. */
const maltSkygge = (b: Bygg, l: Malt[]) => {
    for (const [w, h, x, y, z] of l)
        malt(b, w + 0.02, h + 0.02, '#7d7478', x + 0.015, y - 0.035, z, 0, z < 0 ? Math.PI : 0);
    return b;
};
/** De samme steinene som `steiner` legger, men malt på. */
const malteSteiner = (b: Bygg, fri: (x: number) => boolean, n: number) =>
    maltSkygge(
        b,
        steinplan(fri, n).map(([s, w, h, f, x, y]) => maltStein(b, w, h, f, x, y, s * 0.25))
    );
const STEINER = () => (kvalitet.hoy ? 9 : 4);
/**
 * Klossene noen steg unna. Steiner og planker er malt på i stedet for å stikke ut, og det ser du
 * ikke forskjell på herfra. En borg har mange hundre klosser, så det sparer mye.
 */
const MELLOM: Partial<Record<Del, () => Bygg>> = {
    gulv: () => {
        const b = ny();
        for (let i = 0; i < 6; i++)
            malt(b, 3, 0.47, planke(), 0, -0.004, -1.25 + i * 0.5, -Math.PI / 2);
        return b.boks(3, 0.16, 3, '#9b6d40', 0, -0.1, 0);
    },
    steingulv: () => {
        const b = ny().boks(3, 0.22, 3, STEIN2, 0, -0.13, 0);
        for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++) {
                const f = sten();
                tilf();
                malt(b, 0.94, 0.94, f, -1 + i, -0.004, -1 + j, -Math.PI / 2);
            }
        return b;
    },
    steinvegg: () =>
        malteSteiner(ny().boks(3, 3, 0.48, STEIN, 0, 1.5, 0), () => true, STEINER()).boks(
            3,
            0.16,
            0.56,
            STEIN3,
            0,
            2.92,
            0
        ),
    steinvindu: () => {
        const b = ny()
            .boks(1.32, 3, 0.48, STEIN, -0.84, 1.5, 0)
            .boks(1.32, 3, 0.48, STEIN, 0.84, 1.5, 0)
            .boks(0.4, 1, 0.6, STEIN3, 0, 0.5, 0)
            .boks(0.4, 0.76, 0.6, STEIN3, 0, 2.62, 0)
            .boks(3, 0.16, 0.56, STEIN3, 0, 2.92, 0);
        // Den fine har to deler til før steinene kommer.
        tilf();
        tilf();
        return malteSteiner(b, (x) => Math.abs(x) > 0.5, 7);
    },
    hjorne: () => {
        const b = ny();
        for (let i = 0; i < 5; i++) {
            const f = sten();
            if (i % 2) tilf();
            else b.boks(0.74, 0.58, 0.72, f, 0, 0.3 + i * 0.6, 0);
        }
        return b.boks(0.64, 3, 0.64, STEIN2, 0, 1.5, 0);
    },
    grunnmur: () => {
        const b = ny().boks(3.04, 1, 0.44, STEIN2, 0, -0.5, 0),
            l: Malt[] = [];
        for (const [w, h, f, x, y] of grunnsteiner()) l.push(maltStein(b, w, h, f, x, y, 0.235));
        return maltSkygge(b, l);
    },
};
const DELER = Object.keys(MODELL) as Del[];
const minne = new Map<string, T.BufferGeometry>();
/** `trinn` er 0 for den fine, 1 for den som er malt på, og 2 for den enkleste. */
export const klossmodell = (d: Del, trinn: 0 | 1 | 2 = 0) => {
    const n = d + trinn;
    let g = minne.get(n);
    if (!g) {
        fro(DELER.indexOf(d) * 7 + 5);
        minne.set(n, (g = [MODELL[d], MELLOM[d] ?? MODELL[d], ENKEL[d]][trinn]().geo(0.16)));
    }
    return g;
};
/** Noen klosser har ingen mellomform. De bruker den fine litt lenger. */
const formtrinn = (d: Del, trinn: 0 | 1 | 2) => (trinn === 1 && !MELLOM[d] ? 0 : trinn);
export const TEIGFARGE = ['#4a8fc0', '#d2583f', '#5fa468', '#9a70c8', '#e6b13f'];
export const teigfarge = (t: Tomt) => TEIGFARGE[Math.abs(t.x + t.z) % TEIGFARGE.length];

/* ---------- taket ---------- */
const NED = new T.Color();
/** Overlappende takstein i rader, med utstikk og gavl. */
export const takgeo = (t: Tomt, l: Kloss[], bare?: Kloss) => {
    const p: number[] = [],
        n: number[] = [],
        c: number[] = [],
        ti: number[] = [];
    const A = new T.Vector3(),
        U = new T.Vector3(),
        V = new T.Vector3();
    type P3 = [number, number, number];
    const tri = (a: P3, b: P3, d: P3, f: string, tint: number, lys: number) => {
        A.set(...a);
        U.set(...b).sub(A);
        V.set(...d).sub(A);
        U.cross(V).normalize();
        NED.set(tint ? f : stilfarge(f)).multiplyScalar(lys);
        for (const q of [a, b, d]) {
            p.push(...q);
            n.push(U.x, U.y, U.z);
            c.push(NED.r, NED.g, NED.b);
            ti.push(tint);
        }
    };
    const fire = (a: P3, b: P3, d: P3, e: P3, f: string, tint = 0, lys = 1) => {
        tri(a, b, d, f, tint, lys);
        tri(a, d, e, f, tint, lys);
    };
    const X = x0(t),
        Z = z0(t),
        S = RUTE / 2;
    for (const q of takene(l)) {
        if (bare && !(q.h === bare.h && q.halve.has(bare.i * 2 * 64 + bare.j * 2))) continue;
        const Y = yFor(t, q.h),
            har = (a: number, b: number) => a >= 0 && b >= 0 && q.halve.has(a * 64 + b);
        for (const [k, h] of q.hoyder) {
            const a = Math.floor(k / 64),
                b = k % 64,
                gx = (h[1] + h[3] - h[0] - h[2]) / 2,
                gz = (h[2] + h[3] - h[0] - h[1]) / 2,
                // Utstikk der taket slutter.
                ux0 = har(a - 1, b) ? 0 : 0.42,
                ux1 = har(a + 1, b) ? 0 : 0.42,
                uz0 = har(a, b - 1) ? 0 : 0.42,
                uz1 = har(a, b + 1) ? 0 : 0.42;
            // Høyden inni halvruta, og videre utover utstikket.
            const y = (u: number, v: number) =>
                h[0] * (1 - u) * (1 - v) + h[1] * u * (1 - v) + h[2] * (1 - u) * v + h[3] * u * v;
            const pkt = (u: number, v: number, loft: number): P3 => [
                X + (a + u) * S,
                Y + 0.14 + y(u, v) + loft,
                Z + (b + v) * S,
            ];
            const u0 = -ux0 / S,
                u1 = 1 + ux1 / S,
                v0 = -uz0 / S,
                v1 = 1 + uz1 / S,
                langsZ = Math.abs(gz) >= Math.abs(gx),
                opp = (langsZ ? gz : gx) >= 0,
                RADER = 3;
            for (let r = 0; r < RADER; r++) {
                // Radene ligger på tvers av fallet, og hver rad ligger litt over den under.
                const f0 = r / RADER,
                    f1 = (r + 1) / RADER,
                    del = (f: number) =>
                        langsZ
                            ? v0 + (v1 - v0) * (opp ? f : 1 - f)
                            : u0 + (u1 - u0) * (opp ? f : 1 - f),
                    l0 = del(f0),
                    l1 = del(f1),
                    lys = 0.86 + rutetall(a * 3 + r, b * 5, 2) * 0.2;
                const w = (m: number, s: number, loft: number): P3 =>
                    langsZ ? pkt(m, s, loft) : pkt(s, m, loft);
                const m0 = langsZ ? u0 : v0,
                    m1 = langsZ ? u1 : v1;
                const e0 = w(m0, l0, 0.12),
                    e1 = w(m1, l0, 0.12),
                    e2 = w(m1, l1, 0.02),
                    e3 = w(m0, l1, 0.02);
                const snudd = langsZ === opp;
                if (snudd) fire(e0, e3, e2, e1, '#ffffff', 1, lys);
                else fire(e0, e1, e2, e3, '#ffffff', 1, lys);
                // Den lille kanten under hver rad.
                const k0 = w(m0, l0, -0.02),
                    k1 = w(m1, l0, -0.02);
                if (snudd) fire(k0, e0, e1, k1, '#ffffff', 1, lys * 0.6);
                else fire(k1, e1, e0, k0, '#ffffff', 1, lys * 0.6);
            }
            // Undersiden, så det ikke er hull når du ser opp.
            fire(
                pkt(u0, v0, -0.03),
                pkt(u1, v0, -0.03),
                pkt(u1, v1, -0.03),
                pkt(u0, v1, -0.03),
                '#8a6238',
                0,
                0.9
            );
            // Gavlen: veggen mellom muren og taket.
            const gavl = (
                p0: [number, number],
                p1: [number, number],
                a0: number,
                a1: number,
                utX: number,
                utZ: number
            ) => {
                if (a0 < 0.05 && a1 < 0.05) return;
                const g = (q: [number, number], h: number, d: number): P3 => [
                    X + (a + q[0]) * S + utX * d,
                    h,
                    Z + (b + q[1]) * S + utZ * d,
                ];
                for (const d of [0.08, -0.08]) {
                    const a_ = g(p0, Y - 0.02, d),
                        b_ = g(p1, Y - 0.02, d),
                        c_ = g(p1, Y + 0.13 + a1, d),
                        d_ = g(p0, Y + 0.13 + a0, d);
                    if (d > 0) fire(a_, b_, c_, d_, PUSS);
                    else fire(b_, a_, d_, c_, PUSS);
                }
                // Bjelken langs taket, og en midt på.
                const e = 0.14,
                    k0 = g(p0, Y + 0.12 + a0, e),
                    k1 = g(p1, Y + 0.12 + a1, e),
                    k2 = g(p1, Y - 0.12 + a1, e),
                    k3 = g(p0, Y - 0.12 + a0, e);
                fire(k3, k2, k1, k0, TRE);
                // Stolper der to ruter møtes, og en skråbjelke der det er plass til den.
                const paa = (u: number, h: number): P3 =>
                        g([p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u], Y + h, 0.105),
                    hoyde = (u: number) => a0 + (a1 - a0) * u,
                    halv = 0.06;
                for (const [v0, v1] of [
                    [0, halv],
                    [1 - halv, 1],
                ])
                    if (Math.min(hoyde(v0), hoyde(v1)) > 0.3)
                        fire(paa(v0, 0), paa(v1, 0), paa(v1, hoyde(v1)), paa(v0, hoyde(v0)), TRE);
                const lavest = Math.min(a0, a1);
                if (lavest > 0.9) {
                    const [h0, h1] = a0 > a1 ? [0, lavest - 0.1] : [lavest - 0.1, 0];
                    fire(paa(0, h0), paa(1, h1), paa(1, h1 + 0.22), paa(0, h0 + 0.22), TRE);
                }
            };
            if (ux0) gavl([0, 0], [0, 1], h[0], h[2], -1, 0);
            if (ux1) gavl([1, 1], [1, 0], h[3], h[1], 1, 0);
            if (uz0) gavl([1, 0], [0, 0], h[1], h[0], 0, -1);
            if (uz1) gavl([0, 1], [1, 1], h[2], h[3], 0, 1);
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setAttribute('tint', new T.Float32BufferAttribute(ti, 1));
    return g;
};

type Hus = {
    t: Teig;
    tekst: string;
    l: Kloss[];
    farge: T.Color;
    tak: T.InstancedMesh | null;
    /** Alt som skal stå der, regnet ut én gang. Så velges bare formen etter hvor langt unna du er. */
    plan: Bit[] | null;
};
type Bit = {
    d: Del;
    x: number;
    y: number;
    z: number;
    r: number;
    s: [number, number, number];
    farge?: T.Color;
};
/** Så langt unna byttes klossene til den malte og den enkleste formen. */
const TRINN = () => (kvalitet.hoy ? [17, 62] : [9, 36]);
const nokkel = (t: Tomt, k: Kloss) => `${t.x},${t.z}:${k.t}${k.i},${k.j},${k.h},${k.r % 2}`;
const I = new T.Matrix4();
export class Klossbygg {
    private hus = new Map<Teig, Hus>();
    private del: Partial<Record<Del, Mange>>[] = [{}, {}, {}];
    private her = { x: 1e9, z: 1e9 };
    private get alle() {
        return this.del.flatMap((q) => Object.values(q));
    }
    private mat = stoff({}, 'vegg');
    private takmat = stoff({ side: T.DoubleSide }, 'vegg');
    private til: T.Object3D;
    private nye = new Map<string, number>();
    private spokelse: T.Mesh;
    private spokstoff: T.MeshBasicMaterial;
    private spoktak = '';
    constructor(til: T.Object3D) {
        this.til = til;
        this.spokstoff = rent({
            color: '#8effa0',
            transparent: true,
            opacity: 0.42,
            depthWrite: false,
        });
        this.spokelse = new T.Mesh(new T.BufferGeometry(), this.spokstoff);
        this.spokelse.visible = false;
        this.spokelse.renderOrder = 5;
        til.add(this.spokelse);
    }
    private hent(d: Del, trinn: 0 | 1 | 2) {
        const k = formtrinn(d, trinn);
        // Lages først når noen har bygd noe, så en tom verden ikke koster noe.
        return (this.del[k][d] ??= new Mange(
            this.til,
            klossmodell(d, k),
            d === 'stolpe' ? 2400 : 1200,
            this.mat
        ).faste());
    }
    private legg() {
        const alle = this.alle,
            { x, z } = this.her,
            [a, b] = TRINN();
        for (const m of alle) m.tom();
        for (const h of this.hus.values())
            for (const q of (h.plan ??= this.planlegg(h))) {
                const d = Math.hypot(q.x - x, q.z - z),
                    trinn = d < a ? 0 : d < b ? 1 : 2;
                if (q.d !== 'grunnmur' || trinn === 2) {
                    this.hent(q.d, trinn).legg(q.x, q.y, q.z, q.r, q.s, 0, 0, q.farge);
                    continue;
                }
                // Muren legges i skift, så steinene er like store enten muren er lav eller høy.
                const n = Math.max(1, Math.round(q.s[1] / 1.3)),
                    skift = q.s[1] / n,
                    fine = kvalitet.hoy ? n : Math.min(n, 2);
                for (let i = 0; i < fine; i++)
                    this.hent('grunnmur', trinn).legg(q.x, q.y - i * skift, q.z, q.r, [
                        1,
                        skift,
                        1,
                    ]);
                if (fine < n)
                    this.hent('grunnmur', 2).legg(q.x, q.y - fine * skift, q.z, q.r, [
                        1,
                        q.s[1] - fine * skift,
                        1,
                    ]);
            }
        for (const m of this.alle) m.ferdig();
    }
    /** Viser klossene på teigene i nærheten. Svarer ja når noe er endret. */
    vis(teiger: Teig[], x: number, z: number) {
        let nytt = false;
        for (const [t, h] of this.hus)
            if (!teiger.includes(t)) {
                this.fjernTak(h);
                this.hus.delete(t);
                nytt = true;
            }
        for (const t of teiger) {
            const h = this.hus.get(t),
                tekst = t.klosser ?? '';
            if (h ? h.tekst === tekst : !tekst) continue;
            const l = pakkOpp(tekst);
            if (h) {
                // Bare det som er nytt siden sist, spretter opp.
                const for_ = new Set(h.l.map((k) => nokkel(t, k)));
                if (l.length - h.l.length < 12)
                    for (const k of l) if (!for_.has(nokkel(t, k))) this.nye.set(nokkel(t, k), 0);
                this.fjernTak(h);
            }
            const ny: Hus = {
                t,
                tekst,
                l,
                farge: new T.Color(teigfarge(t)),
                tak: null,
                plan: null,
            };
            this.lagTak(ny);
            this.hus.set(t, ny);
            nytt = true;
        }
        // Fint der du står, og enklere jo lenger unna klossen er.
        const { her } = this,
            naer = [...this.hus.keys()].some(
                (t) => Math.max(Math.abs(t.x - x), Math.abs(t.z - z)) < TRINN()[1] + 26
            );
        if (nytt || (naer && Math.hypot(her.x - x, her.z - z) > 4)) {
            her.x = x;
            her.z = z;
            this.legg();
        }
        return nytt;
    }
    klosser(t: Teig) {
        return this.hus.get(t)?.l ?? pakkOpp(t.klosser);
    }
    private lagTak(h: Hus) {
        if (!h.l.some((k) => k.t === 'tak')) return;
        const m = new T.InstancedMesh(takgeo(h.t, h.l), this.takmat, 1);
        m.setMatrixAt(0, I);
        m.setColorAt(0, h.farge);
        m.castShadow = m.receiveShadow = true;
        this.til.add(m);
        h.tak = m;
    }
    private fjernTak(h: Hus) {
        if (!h.tak) return;
        h.tak.removeFromParent();
        h.tak.geometry.dispose();
        h.tak.dispose();
        h.tak = null;
    }
    /** Regner ut alt som skal stå: klossene, stolpene i hjørnene og grunnmuren under. */
    private planlegg({ t, l, farge }: Hus) {
        const plan: Bit[] = [],
            sett = (
                d: Del,
                x: number,
                y: number,
                z: number,
                r = 0,
                s: Bit['s'] = [1, 1, 1],
                farge?: T.Color
            ) => plan.push({ d, x, y, z, r, s, farge });
        const stolper = new Set<string>(),
            hjorner = new Map<string, number>(),
            gulv = new Set(l.filter((k) => erGulv(k.t)).map((k) => `${k.i},${k.j},${k.h}`)),
            lavest = new Map<string, number>(),
            // Borgen på høyden står i en skråning, og murene går helt ned.
            dypt = 'fast' in t ? 11 : 2.6,
            X = x0(t),
            Z = z0(t);
        for (const k of l) {
            const n = `${k.i},${k.j}`;
            if (erGulv(k.t)) lavest.set(n, Math.min(lavest.get(n) ?? 999, k.h));
        }
        for (const k of l) {
            const v = KLOSS[k.t],
                p = plass(t, k),
                a = this.nye.get(nokkel(t, k)),
                s = a === undefined ? 1 : sprett(a);
            if (k.t !== 'tak')
                sett(k.t, p.x, p.y, p.z, p.r, [0.6 + 0.4 * s, s, 0.6 + 0.4 * s], farge);
            // En vegg rett på bakken får grunnmur, så den ikke svever i en bakke.
            if (v.sort === 'kant') {
                const langs = k.r % 2 ? [0, 1.5] : [1.5, 0],
                    lav = Math.min(
                        bakke(p.x + langs[0], p.z + langs[1]),
                        bakke(p.x - langs[0], p.z - langs[1])
                    ),
                    [a1, b1] = rutene(k.i, k.j, k.r);
                if (
                    p.y - lav > 0.04 &&
                    p.y - lav < dypt &&
                    !gulv.has(`${a1},${k.h}`) &&
                    !gulv.has(`${b1},${k.h}`) &&
                    !l.some(
                        (q) =>
                            q !== k &&
                            KLOSS[q.t].sort === 'kant' &&
                            q.i === k.i &&
                            q.j === k.j &&
                            q.r % 2 === k.r % 2 &&
                            q.h < k.h
                    )
                )
                    sett('grunnmur', p.x, p.y, p.z, p.r, [1, p.y - lav + 0.4, 1]);
            }
            if (v.sort === 'kant' && v.hoy >= ETASJE) {
                const ender =
                    k.r % 2
                        ? [
                              [k.i, k.j],
                              [k.i, k.j + 1],
                          ]
                        : [
                              [k.i, k.j],
                              [k.i + 1, k.j],
                          ];
                for (const [i, j] of ender) {
                    const n = `${i},${j},${k.h}`;
                    if (v.stein)
                        hjorner.set(
                            n,
                            (hjorner.get(n) ?? 0) | (k.r % 2 ? 1 : 2) | (hjorner.has(n) ? 0 : 4)
                        );
                    else stolper.add(n);
                }
            }
            if (erGulv(k.t) && lavest.get(`${k.i},${k.j}`) === k.h) {
                const mitt = bakke(p.x, p.z);
                if (p.y - mitt < dypt)
                    for (const [di, dj, r] of [
                        [0, -1, Math.PI],
                        [0, 1, 0],
                        [-1, 0, -Math.PI / 2],
                        [1, 0, Math.PI / 2],
                    ]) {
                        if (gulv.has(`${k.i + di},${k.j + dj},${k.h}`)) continue;
                        const x = p.x + di * 1.5,
                            z = p.z + dj * 1.5,
                            dyp =
                                p.y -
                                Math.min(
                                    bakke(x + dj * 1.5, z + di * 1.5),
                                    bakke(x - dj * 1.5, z - di * 1.5),
                                    bakke(x, z)
                                ) +
                                0.5;
                        sett('grunnmur', x, p.y - 0.02, z, r, [1, Math.max(0.6, dyp), 1]);
                    }
                else
                    // Høyt oppe står gulvet på stolper.
                    for (const [u, w] of [
                        [0, 0],
                        [1, 0],
                        [0, 1],
                        [1, 1],
                    ]) {
                        const i = k.i + u,
                            j = k.j + w;
                        if (
                            [
                                [0, 0],
                                [-1, 0],
                                [0, -1],
                                [-1, -1],
                            ].every(([q, r]) => gulv.has(`${i + q},${j + r},${k.h}`))
                        )
                            continue;
                        const x = X + i * RUTE,
                            z = Z + j * RUTE,
                            b = bakke(x, z) - 0.5,
                            nn = `${i},${j},b`;
                        if (
                            stolper.has(nn) ||
                            l.some(
                                (q) =>
                                    KLOSS[q.t].sort === 'kant' &&
                                    q.i === i &&
                                    q.j === j &&
                                    q.h < k.h &&
                                    q.h >= k.h - 7
                            )
                        )
                            continue;
                        stolper.add(nn);
                        sett('stolpe', x, b, z, 0, [0.9, (p.y - b) / 3, 0.9]);
                    }
            }
        }
        for (const n of stolper) {
            const [i, j, h] = n.split(',');
            if (h === 'b') continue;
            sett('stolpe', X + +i * RUTE, yFor(t, +h) - 0.02, Z + +j * RUTE);
        }
        for (const [n, f] of hjorner) {
            // Bare i hjørner og ender, ikke midt på en rett mur.
            if (f === 1 || f === 2) continue;
            const [i, j, h] = n.split(',');
            sett('hjorne', X + +i * RUTE, yFor(t, +h) - 0.02, Z + +j * RUTE);
        }
        return plan;
    }
    steg(dt: number) {
        if (!this.nye.size) return;
        for (const [k, a] of this.nye) {
            if (a > 0.32) this.nye.delete(k);
            else this.nye.set(k, a + dt);
        }
        for (const h of this.hus.values())
            if (Math.hypot(h.t.x - this.her.x, h.t.z - this.her.z) < 60) h.plan = null;
        this.legg();
    }
    /** Klossen du holder på å sette ned. */
    skygge(t: Teig | null, k: Kloss | null, ok = true, riv = false) {
        const m = this.spokelse;
        m.visible = !!t && !!k;
        if (!t || !k) return;
        this.spokstoff.color.set(riv ? '#ff6a5a' : ok ? '#8effa0' : '#ffb35a');
        if (k.t === 'tak') {
            const l = [
                    ...this.klosser(t).filter(
                        (q) => q.t === 'tak' && !(q.i === k.i && q.j === k.j && q.h === k.h)
                    ),
                    k,
                ],
                n = nokkel(t, k) + k.r + (t.klosser ?? '').length;
            if (n !== this.spoktak) {
                this.spoktak = n;
                if (m.userData.eget) m.geometry.dispose();
                m.geometry = takgeo(t, l, k);
                m.userData.eget = true;
            }
            m.position.set(0, 0.04, 0);
            m.rotation.y = 0;
            m.scale.setScalar(1);
            return;
        }
        if (m.userData.eget) m.geometry.dispose();
        m.userData.eget = false;
        this.spoktak = '';
        const p = plass(t, k);
        m.geometry = klossmodell(k.t);
        m.position.set(p.x, p.y, p.z);
        m.rotation.y = p.r;
        m.scale.setScalar(1.015);
    }
    dispose() {
        for (const h of this.hus.values()) this.fjernTak(h);
        for (const m of this.alle) m.m.dispose();
        this.mat.dispose();
        this.takmat.dispose();
        this.spokstoff.dispose();
    }
}
/** Vokser fort, går litt for langt, og faller til ro. */
const sprett = (a: number) => {
    const u = Math.min(1, a / 0.3);
    return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
};
