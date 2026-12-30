// Setter sammen de fire borgene etter grunnplanen i regler/borgplan.ts: hvilke deler de er bygd av, hvor hver del
// står, og hva du støter borti. Alt måles i planen, der +z er ut mot den som kommer, og flyttes til kartet her.

import type * as T from 'three';
import {
    HULEROM,
    KJERNE,
    LAVA,
    TAARN,
    fraPlan,
    isTak,
    skrogbredde,
    taarnhoyde,
    tilBre,
    tilHula,
    tilPlan,
    type Borgplass,
    type Linje,
} from '../regler/borgplan';
import type { Flate, Vegg } from '../regler/flater';
import { bakke } from '../regler/kart';
import * as is from './festis';
import * as pynt from './festpynt';
import { baalmodell } from './leirmodeller';
import * as slagg from './festslagg';
import * as vev from './festvev';
import * as vrak from './festvrak';
import type { Lavaflate } from './lava';

export type Plass = {
    x: number;
    y: number;
    z: number;
    r: number;
    s: number | [number, number, number];
    /** Hellingen framover og til siden. */
    rx?: number;
    rz?: number;
};
/** Delene en borg er bygd av, og hvor hver av dem står. */
export type Del = { form: () => T.BufferGeometry; plasser: Plass[]; naer?: boolean };
export type Borgbygg = {
    deler: Record<string, Del>;
    vegger: Vegg[];
    flater: Flate[];
    baal: Plass[];
    /** Der den store kista står. */
    kiste: Plass;
    /** Skjæret rundt lyktene, vinduene og krystallene: størrelsen i meter og fargen. */
    skjaer: { x: number; y: number; z: number; s: number; farge: string }[];
    /** Steder det kommer ordentlig lys fra, i tillegg til bålene. */
    lys: { x: number; y: number; z: number }[];
    /** Blanke flekker på gulvet: vann i skipet og is i hula. */
    flekker: { x: number; y: number; z: number; s: number }[];
    lava: Lavaflate[];
};
/** Hvor det lyser på hver del, målt i delen selv: x, y, z og størrelsen på skjæret. */
type Lyspunkt = [navn: string, x: number, y: number, z: number, s: number];
const GRONN = '#5dffb8',
    LYSPUNKT: Record<string, { farge: string; p: Lyspunkt[] }> = {
        kyst: {
            farge: GRONN,
            p: [
                ['skott', 0, 5, 0.9, 1.5],
                ['skott', 0, 5, -0.9, 1.5],
                ['last', -0.5, 4.3, 0, 1.3],
                ['rift', 3.4, 4.5, 1.7, 2.2],
                ['rift', -3.4, 4.5, 1.7, 2.2],
                ['soyler', 0.1, 4.2, 1, 1.9],
                ['mast', 0, 8, 1.35, 1.7],
                ['baater', 0.75, 1.2, 2.2, 1.1],
                ['akter', -12.4, 20, 1.6, 5],
                ['akter', 12.4, 20, 1.6, 5],
                ['akter', 0, 18.2, 1.6, 5.5],
            ],
        },
        fjell: {
            farge: '#7fdcff',
            p: [
                ['soyler', 0, 2.6, 0, 3.4],
                ['port', 1.15, 8, 1.4, 1.2],
                ['port', -1.15, 8, 1.4, 1.2],
            ],
        },
        ild: {
            farge: '#ff7a2a',
            p: [
                ['kjernemur', 0.5, 8.4, 0.9, 1.9],
                ['kjernemur', 0.5, 8.4, -0.9, 1.9],
                ['port', 4.1, 2.2, 1.1, 2],
                ['port', -4.1, 2.2, 1.1, 2],
                ['indreport', 4.1, 2.2, 1.1, 2],
                ['indreport', -4.1, 2.2, 1.1, 2],
                ['smier', 0, 0.8, 2, 1.7],
                ['soyler', 0, 5.2, 0, 2],
                ['trone', 0, 2.5, -0.8, 3.6],
                ['piper', 0, 9.6, 0, 2.6],
                ['malmvogner', 0, 1.5, 0, 1.9],
                ['kullhauger', 0, 0.7, 0, 1.9],
                ['kraner', 0, 3.2, 3.7, 1.8],
            ],
        },
        taake: {
            farge: '#a56bff',
            p: [
                ['silkelykter', 0.1, 2.72, 1.05, 1.9],
                ['smaaegg', 0, 0.4, 0, 1.2],
                ['egg', 0, 0.8, 0, 1.8],
                ['soyler', 0, 3.6, 0.8, 1.8],
            ],
        },
    };
type Sted = [
    x: number,
    z: number,
    r?: number,
    s?: Plass['s'],
    y?: number,
    rx?: number,
    rz?: number,
];

export const byggBorg = (b: Borgplass): Borgbygg => {
    const { plan } = b,
        base = bakke(b.x, b.z),
        /** Fra planen til kartet. Uten `y` står den på gulvet. */
        sett = ([x, z, r = 0, s = 1, y, rx, rz]: Sted): Plass => ({
            ...fraPlan(b, x, z),
            y: base + (y ?? plan.loft(x, z)),
            r: b.vend + r,
            s,
            rx,
            rz,
        }),
        del = (form: () => T.BufferGeometry, l: Sted[], naer = false): Del => ({
            form,
            plasser: l.map(sett),
            naer,
        }),
        vegger: Vegg[] = [],
        flater: Flate[] = [],
        boks = (x: number, z: number, r: number, hl: number, hb: number, y1: number, y0 = -3) =>
            void vegger.push({
                ...fraPlan(b, x, z),
                r: b.vend + r,
                hl,
                hb,
                y0: base + y0,
                y1: base + y1,
                // Ingen klatrer forbi vaktene.
                glatt: true,
            }),
        midt = ({ a, b: c }: Linje) => ({
            x: (a[0] + c[0]) / 2,
            z: (a[1] + c[1]) / 2,
            l: Math.hypot(c[0] - a[0], c[1] - a[1]),
            /** Retningen vinkelrett på veggen. */
            r: Math.atan2(-(c[1] - a[1]), c[0] - a[0]),
        }),
        /** Veggen snudd så framsida vender ut fra punktet. */
        utfra = (q: { x: number; z: number; r: number }, x0 = 0, z0 = 0) =>
            Math.sin(q.r) * (q.x - x0) + Math.cos(q.r) * (q.z - z0) < 0 ? q.r + Math.PI : q.r,
        /** Fyller en vegg med stykker som er omtrent `bred` meter. */
        stykker = (
            l: Linje,
            bred: number,
            hoy: (x: number, z: number) => number = () => 1,
            snu = true
        ): Sted[] => {
            const m = midt(l),
                n = Math.max(1, Math.round(m.l / bred));
            return Array.from({ length: n }, (_, i): Sted => {
                const t = (i + 0.5) / n,
                    x = l.a[0] + (l.b[0] - l.a[0]) * t,
                    z = l.a[1] + (l.b[1] - l.a[1]) * t;
                return [
                    x,
                    z,
                    snu ? utfra({ x, z, r: m.r }) : m.r,
                    [m.l / n / bred, hoy(x, z), 1],
                    0,
                ];
            });
        },
        h = plan.hall,
        iSal = (v: number, d: number): [number, number] => [
            h.x + Math.sin(h.dor + v) * d,
            h.z + Math.cos(h.dor + v) * d,
        ],
        kiste = sett([...iSal(Math.PI - 0.5, h.r - 3), h.dor, 1.5]);
    let deler: Record<string, Del> = {},
        baal: Sted[] = [],
        lys: Sted[] = [],
        vaate: [x: number, z: number, s: number][] = [];
    const lava: Lavaflate[] = [];
    const saler: Sted[] = [];
    if (b.id === 'kyst') {
        const side = plan.vegger.filter(
                (l) =>
                    Math.abs(l.a[0]) > 0.3 &&
                    Math.sign(l.a[0]) === Math.sign(l.b[0]) &&
                    l.a[1] !== l.b[1]
            ),
            tvers = plan.vegger.filter((l) => l.a[1] === l.b[1] && l.a[1] > -49 && l.a[1] < 50),
            last = tvers.filter((l) => l.a[1] === 4 || l.a[1] === -7),
            skott = tvers.filter((l) => !last.includes(l)),
            /** Der skipet knakk, er sidene bare stubber. */
            hoy = (_: number, z: number) => (z < 26 && z > 14 ? 0.42 : 1),
            spant: Sted[] = [];
        for (let z = 47; z > -48; z -= 4.2)
            if (z > 27 || z < 13)
                spant.push([0, z, 0, [skrogbredde(z) - 0.2, 1, 9 + skrogbredde(z) * 0.55], 0]);
        for (const x of [-10.5, 10.5])
            for (const z of [-25, -43]) saler.push([x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2]);
        deler = {
            skrog: del(
                vrak.skrog,
                side.flatMap((l) => stykker(l, 4.2, hoy))
            ),
            spant: del(vrak.spant, spant),
            bjelker: del(
                vrak.bjelke,
                spant
                    .filter((_, i) => i % 3 === 1)
                    .map(([x, z]): Sted => [x, z, 0, [skrogbredde(z) - 0.4, 1, 1], 0])
            ),
            last: del(
                vrak.last,
                last.flatMap((l) => stykker(l, 4.8, () => 1, false))
            ),
            skott: del(
                vrak.skott,
                skott.flatMap((l) => stykker(l, 5, () => 1, false))
            ),
            baug: del(vrak.baug, [[0, 52.6, 0, 1, 0]]),
            rift: del(vrak.rift, [[8.7, 38.6, Math.atan2(7, 2.6), 1, 0]]),
            akter: del(vrak.akter, [[0, -50.2, Math.PI, 1, 0]]),
            dekk: del(vrak.dekk, [[0, 0, 0, 1, 0]]),
            mast: del(vrak.mast, [
                [-1, 4.4, 0.3, 2.1, 0, 0.05, -0.05],
                [4, -7.4, 2.2, 1.9, 0, -0.06, 0.08],
                [0, -20.2, 1.2, 1.5, 0, 0.04, 0.02],
            ]),
            vrakmast: del(vrak.vrakmast, [[-11, 20, 1.9, 1, 0.6]]),
            baater: del(
                vrak.telt,
                [
                    [21, 30, 2.4, 1.1],
                    [24, 42, 0.7, 1],
                    [-19, 40, 1.4, 1.15],
                    [-24, 8, 2, 1],
                    [23, -14, 5.2, 1.2],
                ],
                true
            ),
            trone: del(vrak.trone, [[...iSal(Math.PI, 13.2), h.dor, 1.05]]),
            soyler: del(vrak.soyle, saler),
            kanoner: del(
                pynt.kanon,
                [
                    [-1, 30],
                    [1, 30.5],
                    [-1, 1.5],
                    [1, 12],
                    [1, -13],
                    [-1, -16],
                    [-1, -31],
                    [1, -34],
                ].map(([k, z]): Sted => [k * (skrogbredde(z) - 1.9), z, (k * Math.PI) / 2, 1.15]),
                true
            ),
            tauverk: del(
                pynt.tauverk,
                [
                    [-6.4, 40.6, 2.2],
                    [11.2, 12.2, 3.6],
                    [-12.6, 12.4, 2.6],
                    [12.6, -5.4, 0],
                    [-13.4, -9, 1.2],
                    [13, -20.4, 3.4],
                    [-12.6, -20.6, 2.8],
                    [12.2, -46.6, -0.8],
                ],
                true
            ),
            garn: del(
                pynt.garn,
                [
                    [-1, 34.6],
                    [-1, 7.5],
                    [1, 6.5],
                    [1, -2],
                    [-1, -4.5],
                    [-1, -24],
                    [1, -28],
                    [1, -39.5],
                ].map(([k, z]): Sted => [k * (skrogbredde(z) - 0.75), z, (-k * Math.PI) / 2, 1.1]),
                true
            ),
            hengekoyer: del(
                pynt.hengekoye,
                [
                    [-12.6, 9.2, 1.57],
                    [13, 1.2, 1.62],
                    [-13.2, -12.6, 1.57],
                    [-9.6, 27.4, 1.7],
                ],
                true
            ),
            gull: del(
                pynt.gull,
                [
                    [-10, -45.6, 0.4, 1.2],
                    [-1.6, -47.4, 2, 1.1],
                    [2.6, -46.6, 1.2, 0.8],
                    [-12.3, -40.8, 0.9, 0.7],
                ],
                true
            ),
            vimpler: del(
                pynt.vimpler,
                [36, 8, -4.5, -13, -26, -37].map((z): Sted => [
                    0,
                    z,
                    0,
                    [skrogbredde(z) - 0.5, 1, 1],
                    plan.loft(0, z),
                ])
            ),
        };
        lys = [
            [8.6, 38.4, 0, 1, 3.6],
            [-6, 13, 0, 1, 4],
            [9.6, 3, 0, 1, 3.4],
            [-9, -8, 0, 1, 3.4],
            [8, -17, 0, 1, 4],
            [-9.4, -25, 0, 1, 5],
            [9.4, -43, 0, 1, 5],
        ];
        baal = [
            [-1, 35],
            [4.5, 22.5],
            [...iSal(0, 0.01), 0, 1.5],
        ];
        for (const l of plan.vegger) {
            const m = midt(l),
                y = last.includes(l) ? 3.4 : hoy(0, m.z) < 1 ? 3.6 : 9;
            boks(m.x, m.z, m.r, m.l / 2 + 0.2, last.includes(l) ? 0.8 : 0.45, y);
        }
        for (const [x, z] of deler.baater.plasser.map((p): [number, number] => [p.x, p.z]))
            vegger.push({ x, z, r: 0, hl: 1.7, hb: 1.7, rund: true, y0: base - 9, y1: base + 2.3 });
    } else if (b.id === 'fjell') {
        const spir: Sted[] = [],
            heng: Sted[] = [],
            krystall: Sted[] = [],
            tilf = (i: number) => Math.abs(Math.sin(i * 91.7) * 437.5) % 1;
        for (let i = 0; i < 26; i++) {
            const v = i * 2.4,
                d = 12 + tilf(i) * 36,
                x = Math.sin(v) * d,
                z = Math.cos(v) * d,
                q = tilBre(x, z);
            // Spissene står på breen, ikke utenfor den, og ikke rett over lysningen i taket.
            if (q > -4 || Math.hypot(x - h.x, z - h.z) < 9 || (Math.abs(x - 8) < 7 && z > 33))
                continue;
            spir.push([
                x,
                z,
                i,
                1 + tilf(i + 50) * 1.1,
                is.brehoyde(x, z) - 1.2,
                Math.sin(v) * 0.08,
                0,
            ]);
        }
        for (const [n, q] of HULEROM.entries())
            for (let i = 0; i < (n < 3 ? 9 : 3); i++) {
                const t = tilf(i + n * 20),
                    v = i * 2.4 + n,
                    d = q.r * (0.25 + 0.5 * tilf(i * 3 + n)),
                    x = q.a[0] + (q.b[0] - q.a[0]) * t + Math.sin(v) * d,
                    z = q.a[1] + (q.b[1] - q.a[1]) * t + Math.cos(v) * d;
                if (Math.hypot(x - h.x, z - h.z) > 5.5)
                    heng.push([x, z, i, 0.6 + tilf(i + 9) * 0.6, isTak(x, z) - 0.4]);
            }
        // Krystaller langs veggene lyser opp hula. De står aldri i gangene.
        for (const [x, z] of [
            [21.5, 18],
            [-9.5, 33.5],
            [2, 16.5],
            [18, 32],
            [-32.5, 8.5],
            [-35, -5],
            [-17, -8.5],
            [-29, -20.5],
        ])
            krystall.push([x, z, x, 0.75]);
        for (const v of [0.75, 1.55, 2.35, -0.75, -1.55, -2.35])
            saler.push([...iSal(v, h.r - 1.9), v, 1.15]);
        deler = {
            bre: del(is.bre, [[0, 0, 0, 1, 0]]),
            port: del(() => is.port(true), [[8, 46, 0, 1.08, 0]]),
            spir: del(is.spir, spir),
            heng: del(is.heng, heng),
            soyler: del(is.soyle, [...krystall, ...saler]),
            hi: del(
                is.telt,
                [
                    [-33, 7, 2.2, 0.8],
                    [18.5, 16, -0.6, 0.8],
                    [-13, 33, 2.6, 0.75],
                ],
                true
            ),
            trone: del(is.trone, [[...iSal(Math.PI, 12.6), h.dor, 1.1]]),
            issoyler: del(
                pynt.issoyle,
                ISSOYLER.map(([x, z]): Sted => [x, z, x, [1, (isTak(x, z) + 0.7) / 6.4, 1]])
            ),
            frosne: del(
                pynt.frossen,
                [
                    [20.6, 27.4, -1.9, 1.1],
                    [-6.6, 35.2, 2.6, 1],
                    [-14.4, 1.5, -1.5, 1.1],
                    [-35, -9.4, 1.4, 1.15],
                    [...iSal(1.17, 14.4), h.dor + 1.17 + Math.PI, 1.35],
                    [...iSal(-1.17, 14.4), h.dor - 1.17 + Math.PI, 1.35],
                    [...iSal(1.95, 14.6), h.dor + 1.95 + Math.PI, 1.25],
                    [...iSal(-1.95, 14.6), h.dor - 1.95 + Math.PI, 1.25],
                ],
                true
            ),
            bein: del(
                pynt.beinhaug,
                [
                    [10.5, 16.6, 0.4],
                    [-10.6, 30.5, 2],
                    [-31.6, 3.6, 1.2, 1.2],
                    [-20, -14.4, 2.6],
                    [...iSal(0.62, 11.5), 1, 1.3],
                    [...iSal(-0.5, 12), 2.4, 1.1],
                    [...iSal(2.7, 9.6), 0.3, 1.2],
                ],
                true
            ),
            fonner: del(pynt.fonn, fonner(), true),
        };
        lys = [
            [21.5, 18, 0, 1, 3],
            [-9.5, 33.5, 0, 1, 3],
            [-32.5, 8.5, 0, 1, 3],
            [-17, -8.5, 0, 1, 3],
            [-14, 16.5, 0, 1, 4],
            ...saler.map(([x, z]): Sted => [x, z, 0, 1, 3.4]),
        ];
        vaate = [
            [8, 38, 2.2],
            [11, 29.5, 3.4],
            [-1.5, 23.5, 2.8],
            [15, 21, 2.2],
            [-18, 12, 1.9],
            [-25.5, 3.5, 3.4],
            [-26, -9.5, 3],
            [-10, -16, 2],
            [5, -22.5, 3.2],
            [15.5, -12, 3],
            [17, -26, 3.4],
        ];
        for (const [x, z] of ISSOYLER)
            vegger.push({
                ...fraPlan(b, x, z),
                r: 0,
                hl: 0.95,
                hb: 0.95,
                rund: true,
                y0: base - 3,
                y1: base + 9,
                glatt: true,
            });
        baal = [
            [4, 28, 0, 0.9],
            [-26, -3, 0, 0.9],
            [...iSal(0, 0.01), 0, 1.5],
        ];
        // Isen er tett: en rekke bokser langs kanten, både inne i hula og rundt breen.
        const M = plan.masse!,
            ST = 2;
        for (let x = -56; x < 56; x += ST)
            for (let z = -56; z < 60; z += ST) {
                const d = M(x, z);
                if (Math.abs(d) > ST * 0.75) continue;
                const gx = M(x + 0.1, z) - M(x - 0.1, z),
                    gz = M(x, z + 0.1) - M(x, z - 0.1),
                    l = Math.hypot(gx, gz) || 1;
                // Boksen ligger rett innenfor kanten, og er så lang at den møter den neste. Ved et framspring
                // er den kortere. Ellers stakk enden ut i gangen, og du gikk deg fast i luft.
                const nx = gx / l,
                    nz = gz / l,
                    bx = x - nx * (d + 0.75),
                    bz = z - nz * (d + 0.75),
                    ut = (hl: number) =>
                        Math.max(
                            ...[-1, 1].map((k) =>
                                M(bx + nx * 0.75 + nz * hl * k, bz + nz * 0.75 - nx * hl * k)
                            )
                        );
                let hl = 1.55;
                while (hl > 0.55 && ut(hl) > 0.3) hl -= 0.2;
                boks(bx, bz, Math.atan2(gx, gz), hl, 0.75, 14);
            }
        for (let x = -52; x < 52; x += 3)
            for (let z = -52; z < 46; z += 3) {
                const y = isTak(x, z);
                if (y > 2.8 && Math.hypot(x - h.x, z - h.z) > 4.6)
                    flater.push({
                        ...fraPlan(b, x, z),
                        r: b.vend,
                        hl: 1.55,
                        hb: 1.55,
                        y: base + y - 0.1,
                    });
                if (tilBre(x, z) < -1)
                    flater.push({
                        ...fraPlan(b, x, z),
                        r: b.vend,
                        hl: 1.55,
                        hb: 1.55,
                        y: base + is.brehoyde(x, z) - 0.2,
                    });
            }
    } else if (b.id === 'ild') {
        const ytre = plan.vegger.filter(
                (l) => !l.lav && Math.max(Math.abs(l.a[0]), Math.abs(l.b[0])) === 34 && !kjernen(l)
            ),
            K = KJERNE,
            indre: Linje[] = [
                ...plan.vegger.filter((l) => !l.lav && kjernen(l)),
                // Kjernetårnet deler to av veggene med ringmuren. Der står den høye muren rett innenfor.
                { a: [33.2, -3.5], b: [33.2, -33.2] },
                { a: [3.5, -33.2], b: [33.2, -33.2] },
            ];
        for (const [x, z] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
        ])
            saler.push([K.x + x * 10.6, K.z + z * 10.6, Math.atan2(x, z) + Math.PI]);
        deler = {
            ringmur: del(
                slagg.ringmur,
                ytre.flatMap((l) => stykker(l, 4.25))
            ),
            kjernemur: del(
                slagg.kjernemur,
                indre.flatMap((l) => {
                    const m = midt(l),
                        r = utfra(m, K.x, K.z);
                    return stykker(l, 4.35).map(([x, z, , s]): Sted => [x, z, r, s, 0]);
                })
            ),
            hjorne: del(slagg.hjorne, [
                [-34, 34],
                [-34, -34],
                [34, 34],
                [-8.6, 34.4, 0, [0.72, 0.92, 0.72], 0],
                [8.6, 34.4, 0, [0.72, 0.92, 0.72], 0],
                [3.4, -3.4, 0, [0.62, 1.22, 0.62], 0],
                [33.8, -3.4, 0, [0.62, 1.22, 0.62], 0],
                [3.4, -33.8, 0, [0.62, 1.22, 0.62], 0],
                [33.8, -33.8, 0, [1.05, 1.5, 1.05], 0],
            ]),
            port: del(() => slagg.port(true), [[0, 34, 0, 1, 0]]),
            indreport: del(() => slagg.port(false), [[3.4, -22, -Math.PI / 2, 0.86, 1.6]]),
            gulvet: del(slagg.gulvet, [[0, 0, 0, 1, 0]]),
            piper: del(slagg.pipe, [
                [-29, -7, 0, 1.1],
                [-29, -31, 1, 1.2],
                [-29, 30, 2, 0.9],
            ]),
            smier: del(
                slagg.telt,
                [
                    [-28.5, -13, 1.57, 1.2],
                    [-29, 1.5, 1.57, 1.1],
                    [-7, -30, 0, 1.2],
                    [-12, 30, Math.PI, 1.1],
                    [12, 30, Math.PI, 1.1],
                    [30, 27, -1.57, 1.1],
                ],
                true
            ),
            soyler: del(slagg.soyle, saler),
            trone: del(slagg.trone, [[...iSal(Math.PI, 12.4), h.dor, 1.05]]),
            tuter: del(pynt.tut, [
                [-33.1, 9, Math.PI / 2, 1, 0],
                [33.1, 9, -Math.PI / 2, 1, 0],
            ]),
            malmvogner: del(
                pynt.malmvogn,
                [
                    [-26.5, 14.4, 0],
                    [8.5, 14.6, 0.04],
                    [-26, 4, 0.03],
                    [-31.2, -18.5, 1.6],
                ],
                true
            ),
            ambolter: del(
                pynt.ambolt,
                [
                    [-9.2, 26.8, 0.4, 1.15],
                    [14.8, 26.8, 2.2, 1.15],
                    [26.4, 24.6, 1.2, 1.15],
                    [-25.4, -1.2, 2.8, 1.15],
                    [-25, -10.4, 1, 1.15],
                    [-4.4, -27.4, 0.6, 1.15],
                    [...iSal(2.2, 12.4), 1, 1.4],
                ],
                true
            ),
            stativer: del(
                pynt.stativ,
                [
                    [-20.5, 32.6, Math.PI],
                    [20.5, 32.6, Math.PI],
                    [32.6, 20.4, -Math.PI / 2],
                    [-32.6, 19.6, Math.PI / 2],
                    [-15.5, -32.6, 0],
                    [K.x - 4.4, K.z - 13.4, 0],
                    [K.x + 4.4, K.z - 13.4, 0],
                    [K.x - 4.4, K.z + 13.6, Math.PI],
                ],
                true
            ),
            kullhauger: del(
                pynt.kull,
                [
                    [-31.4, 24.6, 1, 1.1],
                    [31, 31, 2, 1.2],
                    [31.4, 15.4, 3, 0.9],
                    [-20.6, -31.4, 0, 1.2],
                    [-32, -24, 1, 1],
                    [0.6, -31.4, 2, 1],
                    [K.x + 12.6, K.z + 12.4, 0, 1],
                    [K.x - 12.4, K.z - 12.6, 1, 1],
                ],
                true
            ),
            bannere: del(
                pynt.banner,
                [
                    [10.5, -2.2, 0, 1.35, 4.6],
                    [19, -2.2, 0, 1.35, 4.6],
                    [27.5, -2.2, 0, 1.35, 4.6],
                    [2.3, -14.6, -Math.PI / 2, 1.35, 5.4],
                    [2.3, -29.6, -Math.PI / 2, 1.35, 5.4],
                    [-15.8, 33, Math.PI, 1, 1.4],
                    [25.5, 33, Math.PI, 1, 1.4],
                    [K.x - 9, 32.2 - 64.3, 0, 1.5, 5],
                    [K.x, 32.2 - 64.3, 0, 1.5, 5],
                    [K.x + 9, 32.2 - 64.3, 0, 1.5, 5],
                    [K.x - 6, -4.7, Math.PI, 1.5, 5],
                    [K.x + 6, -4.7, Math.PI, 1.5, 5],
                    [-5.3, 36.6, 0, 1, 2.6],
                    [5.3, 36.6, 0, 1, 2.6],
                ],
                true
            ),
            kraner: del(pynt.kran, [
                [-13, 4, 0, 1],
                [11.5, 14, Math.PI, 1],
            ]),
        };
        lys = [
            [-26, 9, 0, 1, 1.6],
            [-15, 9, 0, 1, 1.6],
            [-4, 9, 0, 1, 1.6],
            [8, 9, 0, 1, 1.6],
            [17, 9, 0, 1, 1.6],
            [28, 9, 0, 1, 1.6],
            [-4.1, 36.4, 0, 1, 2.4],
            [4.1, 36.4, 0, 1, 2.4],
            [1, -18.6, 0, 1, 4.4],
            [1, -25.6, 0, 1, 4.4],
            ...deler.smier.plasser.map((p): Sted => {
                const [x, z] = tilPlan(b, p.x + Math.sin(p.r) * 3, p.z + Math.cos(p.r) * 3);
                return [x, z, 0, 1, 1.6];
            }),
            ...saler.map(([x, z]): Sted => [x, z, 0, 1, K.h + 4]),
        ];
        {
            const p = (x: number, z: number) => fraPlan(b, x, z);
            lava.push({ ...p(0, 9), y: base + 0.12, r: b.vend, l: 66.6, b: LAVA.til - LAVA.fra });
            for (const s of [-1, 1])
                lava.push({
                    ...p(s * 32.6, 9),
                    y: base + 0.05,
                    r: b.vend - (s * Math.PI) / 2,
                    l: 4.6,
                    b: 5,
                    fall: true,
                });
        }
        baal = [
            [-20, 22.5, 0, 0.9],
            [-19, -7, 0, 0.9],
            [-21, -24, 0, 0.9],
            [...iSal(0, 0.01), 0, 1.5],
        ];
        for (const l of plan.vegger) {
            const m = midt(l),
                iKjernen = !l.lav && kjernen(l),
                // Langs rampa går det en lav kant som følger med oppover.
                rampe = l.lav && m.z < 0;
            boks(
                m.x,
                m.z,
                m.r,
                m.l / 2 + 0.3,
                l.lav ? 0.35 : 0.7,
                iKjernen ? 14 : l.lav ? (rampe ? K.h + 0.9 : 0.75) : 7
            );
        }
        // Hjørnetårnene er bredere enn murene som møtes i dem.
        for (const p of deler.hjorne.plasser) {
            const m = 3.25 * (Array.isArray(p.s) ? p.s[0] : p.s);
            vegger.push({
                x: p.x,
                z: p.z,
                r: b.vend,
                hl: m,
                hb: m,
                y0: base - 3,
                y1: base + 14,
                glatt: true,
            });
        }
        for (const p of [...deler.piper.plasser, ...deler.smier.plasser])
            vegger.push({
                x: p.x,
                z: p.z,
                r: 0,
                hl: 2.1,
                hb: 2.1,
                rund: true,
                y0: base - 3,
                y1: base + 5,
            });
    } else {
        const T0 = TAARN,
            hoyest = (l: Linje) => {
                const m = midt(l),
                    n = [Math.sin(m.r), Math.cos(m.r)];
                return Math.max(
                    ...[-0.7, 0.7].flatMap((s) =>
                        [l.a, l.b].map((p) =>
                            plan.loft(
                                p[0] + (m.x - p[0]) * 0.1 + n[0] * s,
                                p[1] + (m.z - p[1]) * 0.1 + n[1] * s
                            )
                        )
                    )
                );
            },
            rundt = (n: number, d: number, y: number, s: number, skjev = 0): Sted[] =>
                Array.from({ length: n }, (_, i): Sted => {
                    const v = ((i + 0.5) / n) * Math.PI * 2 + skjev;
                    return [Math.sin(v) * d, Math.cos(v) * d, v, s, y];
                });
        /** På den ytre eller indre runden, `opp` meter over veien, med ryggen mot tårnet. */
        const paa = (v: number, d: number, runde: number, opp: number, snu = 0): Sted => [
            Math.sin(v) * d,
            Math.cos(v) * d,
            v + snu,
            1,
            taarnhoyde(v, runde) + opp,
        ];
        for (const v of [0.8, 1.7, 2.6, -0.8, -1.7, -2.6])
            saler.push([...iSal(v, 14.6), h.dor + v + Math.PI]);
        deler = {
            taarnet: del(vev.taarnet, [[0, 0, 0, 1, 0]]),
            rekkverk: del(
                vev.rekkverk,
                plan.vegger.map((l): Sted => {
                    const m = midt(l),
                        a = hoyest({ a: l.a, b: l.a }),
                        c = hoyest({ a: l.b, b: l.b });
                    return [
                        m.x,
                        m.z,
                        m.r,
                        [m.l / 5.2, 1, 1],
                        Number.isFinite(a + c) ? hoyest(l) - 0.05 : 0,
                    ];
                })
            ),
            klor: del(vev.klo, [
                // Ved porten er det fritt.
                ...rundt(13, T0.ute + 0.3, -0.3, 0.95).filter(
                    ([x, z]) => !(z > 25 && x > -4 && x < 16)
                ),
                ...rundt(8, T0.midt + 0.25, 10, 0.95, 0.5).filter(([, z]) => z < 20),
            ]),
            port: del(
                () => vev.port(true),
                [
                    [4.9, 36.2, 0.135, 0.95, 0],
                    // På toppen står det en svær stein-edderkopp over hele salen.
                    [0, 0, h.dor, 4.1, 21.4],
                ]
            ),
            smaaporter: del(
                () => vev.port(false),
                [
                    [Math.sin(-0.18) * T0.midt, Math.cos(-0.18) * T0.midt, -0.18, 0.88],
                    [Math.sin(h.dor) * T0.topp, Math.cos(h.dor) * T0.topp, h.dor, 0.8],
                ]
            ),
            runesteiner: del(vev.runestein, [
                [-9, 44, 0.3, 1],
                [18, 43, -0.3, 1.1],
                [38, 18, 1, 0.9],
                [-40, -8, 2, 1.1],
                [14, -42, 0, 1],
            ]),
            egg: del(
                vev.egg,
                [
                    [-14, 40, 0, 0.9],
                    [23, 38, 1, 1],
                    [41, 6, 2, 0.8],
                    [-37, 18, 0, 0.9],
                ],
                true
            ),
            soyler: del(vev.soyle, saler),
            trone: del(vev.trone, [[...iSal(Math.PI, 14), h.dor, 1]]),
            veggvev: del(
                pynt.veggvev,
                [
                    ...[1.25, 2.2, 3.35, 4.3, 5.35].map((v) => paa(v, T0.midt + 0.35, 0, 4)),
                    ...[1.3, 2.45, 3.5, 4.65].map((v) => paa(v, T0.topp + 0.35, 1, 4)),
                ],
                true
            ),
            spenn: del(pynt.spenn, [
                ...[0.75, 1.6, 2.65, 3.75, 4.75, 5.55].map((v) => paa(v, T0.midt + 0.1, 0, 0)),
                ...[0.7, 1.85, 2.95, 4.05, 5.1].map((v) => paa(v, T0.topp + 0.1, 1, 0)),
            ]),
            silkelykter: del(
                pynt.silkelykt,
                [
                    ...[0.45, 1.05, 1.85, 2.45, 3.05, 4, 4.55, 5.1, 5.8].map((v) =>
                        paa(v, T0.ute - 0.75, 0, 0, Math.PI)
                    ),
                    ...[0.35, 1.05, 1.6, 2.2, 3.2, 3.8, 4.4, 5.35].map((v) =>
                        paa(v, T0.midt - 0.75, 1, 0, Math.PI)
                    ),
                    ...[0.45, -0.45].map((v): Sted => [...iSal(v, 16.4), h.dor + v + Math.PI, 1.1]),
                    [2.4, 38, 0, 1.1],
                    [8, 37.2, -0.3, 1.1],
                ],
                true
            ),
            smaaegg: del(
                pynt.smaaegg,
                [
                    ...[0.95, 1.95, 2.75, 3.55, 4.6, 5.25].map((v) => paa(v, T0.midt + 0.95, 0, 0)),
                    ...[0.85, 1.75, 2.65, 3.85, 4.9].map((v) => paa(v, T0.topp + 0.95, 1, 0)),
                    ...[1.2, 2.1, 2.75, -1.2, -2.1, -2.75].map((v): Sted => [
                        ...iSal(v, 16.2),
                        h.dor + v + Math.PI,
                        1.25,
                    ]),
                ],
                true
            ),
        };
        lys = [
            ...[0.45, 1.05, 1.85, 2.45, 3.05, 4, 4.55, 5.1, 5.8].map((v) =>
                paa(v, T0.ute - 2, 0, 2.8)
            ),
            ...[0.35, 1.05, 1.6, 2.2, 3.2, 3.8, 4.4, 5.35].map((v) => paa(v, T0.midt - 2, 1, 2.8)),
            ...saler.map(([x, z]): Sted => [x, z, 0, 1, T0.stig * 2 + 3.6]),
        ];
        baal = [[...iSal(0, 0.01), 0, 1.5]];
        for (const l of plan.vegger) {
            const m = midt(l);
            boks(m.x, m.z, m.r, m.l / 2 + 0.15, 0.4, hoyest(l) + 1.15);
        }
        for (const p of deler.runesteiner.plasser)
            vegger.push({
                x: p.x,
                z: p.z,
                r: 0,
                hl: 1.5,
                hb: 1.5,
                rund: true,
                y0: base - 3,
                y1: base + 9,
            });
    }
    deler.baal = { form: baalmodell, plasser: baal.map(sett), naer: true };
    for (const [x, z] of saler) boks(x, z, 0, 0.65, 0.65, plan.loft(x, z) + 5, plan.loft(x, z) - 2);
    const t = iSal(Math.PI, 12.9);
    boks(t[0], t[1], h.dor, 1.9, 1.5, plan.loft(...t) + 3, plan.loft(...t) - 2);
    vegger.push({
        x: kiste.x,
        z: kiste.z,
        r: kiste.r,
        hl: 0.9,
        hb: 0.7,
        y0: kiste.y - 2,
        y1: kiste.y + 1.2,
    });
    const { farge, p: punkter } = LYSPUNKT[b.id],
        skjaer = punkter.flatMap(([navn, x, y, z, s]) =>
            deler[navn].plasser.map((q) => {
                const [sx, sy, sz] = Array.isArray(q.s) ? q.s : [q.s, q.s, q.s],
                    si = Math.sin(q.r),
                    co = Math.cos(q.r);
                return {
                    x: q.x + x * sx * co + z * sz * si,
                    y: q.y + y * sy,
                    z: q.z - x * sx * si + z * sz * co,
                    s: s * Math.min(sy, 1.4),
                    farge,
                };
            })
        );
    return {
        deler,
        vegger,
        flater,
        baal: deler.baal.plasser,
        kiste,
        skjaer,
        lys: lys.map(sett),
        flekker: vaate.map(([x, z, s]) => ({ ...sett([x, z]), s })),
        lava,
    };
};
/** Søylene av is, fra gulv til tak. De står nær veggen, der ingen går. */
const ISSOYLER: [number, number][] = [
    [-11.4, 33],
    [21.4, 30.2],
    [15.6, 14.9],
    [-1.8, 17.8],
    [-33.6, 4.4],
    [-15.8, -3.4],
    [-34.6, -13],
    [-21, -19.4],
];
/** Snøfonner langs alle veggene i hula. */
const fonner = (): Sted[] => {
    const ut: Sted[] = [];
    for (const [n, q] of HULEROM.entries()) {
        if (n > 2) continue;
        for (let i = 0; i < 9; i++) {
            const v = i * 0.698 + n,
                k = Math.sin(v) > 0 === q.b[0] > q.a[0] ? q.b : q.a,
                x = k[0] + Math.sin(v) * (q.r - 0.5),
                z = k[1] + Math.cos(v) * (q.r - 0.5);
            // Bare der det er vegg. Åpningene mellom rommene skal være fri.
            if (tilHula(x + Math.sin(v) * 1.6, z + Math.cos(v) * 1.6) < 0.4) continue;
            ut.push([x, z, v, 0.8 + ((i * 7) % 5) * 0.13]);
        }
    }
    return ut;
};
/** Hører veggen til kjernetårnet i Slaggverket? */
const kjernen = ({ a, b }: Linje) =>
    a[0] >= 3.5 &&
    b[0] >= 3.5 &&
    a[1] < 0 &&
    b[1] < 0 &&
    !(a[0] === 34 && b[0] === 34) &&
    !(a[1] === -34 && b[1] === -34);
