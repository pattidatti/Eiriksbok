// Setter sammen de fire borgene etter grunnplanen i regler/borgplan.ts: hvilke deler de er bygd av, hvor hver del
// står, og hva du støter borti. Alt måles i planen, der +z er ut mot den som kommer, og flyttes til kartet her.

import type * as T from 'three';
import {
    HULEROM,
    KJERNE,
    TAARN,
    fraPlan,
    isTak,
    skrogbredde,
    tilBre,
    type Borgplass,
    type Linje,
} from '../regler/borgplan';
import type { Flate, Vegg } from '../regler/flater';
import { bakke } from '../regler/kart';
import * as is from './festis';
import { baalmodell } from './leirmodeller';
import * as slagg from './festslagg';
import * as vev from './festvev';
import * as vrak from './festvrak';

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
        baal: Sted[] = [];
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
        };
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
        };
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
                // Boksen ligger rett innenfor kanten, og er så lang at den møter den neste.
                boks(
                    x - (gx / l) * (d + 0.75),
                    z - (gz / l) * (d + 0.75),
                    Math.atan2(gx, gz),
                    1.55,
                    0.75,
                    14
                );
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
        };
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
        };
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
    return { deler, vegger, flater, baal: deler.baal.plasser, kiste };
};
/** Hører veggen til kjernetårnet i Slaggverket? */
const kjernen = ({ a, b }: Linje) =>
    a[0] >= 3.5 &&
    b[0] >= 3.5 &&
    a[1] < 0 &&
    b[1] < 0 &&
    !(a[0] === 34 && b[0] === 34) &&
    !(a[1] === -34 && b[1] === -34);
