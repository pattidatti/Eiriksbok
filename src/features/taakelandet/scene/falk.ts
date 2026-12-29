// Verkstedet til Falk på Utkikken, vingen dere bygger på, det du har gitt ham, og ørnereirene i Fjellet.
// Verkstedet er likt for alle. Vingen på bukkene er din egen, så hver elev ser hvor langt hen selv har kommet.

import * as T from 'three';
import { bakke } from '../regler/kart';
import { lagTilfeldig } from '../regler/tall';
import type { Tingen } from '../regler/ting';
import { DELENE, ORNEREIR, RINGENE, VINGEDELER, type Vingedel } from '../regler/vinge';
import { Mange, felles, fro, ny, rent, stoff } from './bygg';
import { ornefjaer, vingeduk, vingefjaer, vingeramme } from './folkdeler';
import { ball, ring, stang, toy } from './former';
import { K } from './hus';

/** Verkstedet står på vestsida, med åpningen mot stien. Vingen ligger på bukker foran. */
export const VERKSTED = { x: 14.3, z: 324.4, r: Math.PI / 2 };
export const VINGEN = { x: 18.2, z: 324.4, r: Math.PI / 2, h: 0.78, s: 1.22 };
/** Der Falk står og arbeider. */
export const FALKPLASS = { x: 20.6, z: 322.6 };
const TRE = '#a8744a',
    TRE2 = '#7d5236',
    TRE3 = '#c79560',
    LAER = '#8a5a3a',
    MESSING = '#d9a441';

/** Taket av seilduk, benken, veggen med verktøy og tegninger, og små vinger som henger til tørk. */
export const verksted = () => {
    fro(311);
    const b = ny(),
        { fin } = K,
        L = 2.7,
        BAK = -1.3,
        FRAM = 1.35,
        hoyBak = 2.35,
        hoyFram = 3.05;
    // Fire stolper og bjelkene mellom dem.
    for (const x of [-L, L]) {
        stang(b, [x, -0.2, BAK], [x, hoyBak, BAK], 0.1, 0.085, TRE2, fin ? 8 : 5);
        stang(b, [x, -0.2, FRAM], [x, hoyFram, FRAM], 0.1, 0.085, TRE2, fin ? 8 : 5);
        stang(b, [x, hoyBak, BAK - 0.25], [x, hoyFram, FRAM + 0.3], 0.07, 0.07, TRE, fin ? 7 : 4);
        if (fin) {
            b.kule(0.24, '#9a94a6', x, 0.02, BAK, 0, 1, 0, [1, 0.6, 1]);
            b.kule(0.24, '#a9a2b8', x, 0.02, FRAM, 0, 2, 0, [1, 0.6, 1]);
            stang(
                b,
                [x, hoyFram - 0.75, FRAM],
                [x * 0.72, hoyFram - 0.05, FRAM],
                0.05,
                0.05,
                TRE,
                5
            );
        }
    }
    stang(b, [-L - 0.25, hoyFram, FRAM], [L + 0.25, hoyFram, FRAM], 0.075, 0.075, TRE, fin ? 7 : 4);
    stang(b, [-L - 0.25, hoyBak, BAK], [L + 0.25, hoyBak, BAK], 0.075, 0.075, TRE, fin ? 7 : 4);
    // Duken over: den siger litt mellom stolpene, og kanten framme henger i buer.
    toy(
        b,
        fin ? 20 : 8,
        fin ? 8 : 3,
        (u, v) => {
            const x = (u - 0.5) * (2 * L + 0.7),
                z = BAK - 0.35 + v * (FRAM - BAK + 0.95),
                t = (z - BAK) / (FRAM - BAK),
                kant = v > 0.99 ? 0.13 + 0.09 * Math.abs(Math.sin(u * Math.PI * 7)) : 0;
            return [
                x,
                hoyBak +
                    (hoyFram - hoyBak) * Math.min(1.05, t) +
                    0.1 -
                    0.13 * Math.sin(Math.max(0, Math.min(1, t)) * Math.PI) * Math.sin(u * Math.PI) -
                    kant,
                z - kant * 0.2,
            ];
        },
        (x) => (Math.floor((x + 20) / 0.61) % 2 ? '#3f8a99' : '#f6ead2')
    );
    // Bakveggen, med hyller, en tegning av vingen og verktøy på rad.
    b.fas(fin ? 0.03 : 0);
    for (let i = 0; i < 6; i++)
        b.boks(L * 2 - 0.15, 0.3, 0.06, i % 2 ? TRE : '#b5814e', 0, 0.35 + i * 0.33, BAK + 0.02);
    b.fas(0);
    b.boks(1.5, 0.95, 0.02, '#f3e4c0', -0.95, 1.5, BAK + 0.08, 0, 0, 0.03);
    for (const s of [-1, 1]) {
        stang(
            b,
            [-0.95, 1.62, BAK + 0.1],
            [-0.95 + s * 0.6, 1.42, BAK + 0.1],
            0.014,
            0.01,
            '#7a4b34',
            3
        );
        stang(
            b,
            [-0.95, 1.36, BAK + 0.1],
            [-0.95 + s * 0.6, 1.4, BAK + 0.1],
            0.009,
            0.009,
            '#7a4b34',
            3
        );
        stang(
            b,
            [-0.95 + s * 0.3, 1.52, BAK + 0.1],
            [-0.95 + s * 0.28, 1.35, BAK + 0.1],
            0.009,
            0.009,
            '#7a4b34',
            3
        );
    }
    if (fin) {
        // Hammer, sag, saks og ei rull med tråd.
        stang(b, [0.55, 1.2, BAK + 0.1], [0.55, 1.62, BAK + 0.1], 0.022, 0.022, TRE3, 5);
        b.boks(0.2, 0.09, 0.08, '#7d8494', 0.55, 1.64, BAK + 0.1);
        b.boks(0.5, 0.12, 0.02, '#aab2c0', 1.15, 1.5, BAK + 0.1, 0, 0, 0.2);
        b.boks(0.15, 0.18, 0.05, TRE3, 0.85, 1.43, BAK + 0.1, 0, 0, 0.2);
        for (const s of [-1, 1]) {
            stang(
                b,
                [1.75, 1.45, BAK + 0.1],
                [1.75 + s * 0.08, 1.75, BAK + 0.1],
                0.018,
                0.008,
                '#aab2c0',
                4
            );
            ring(b, 0.05, 0.014, LAER, 6.28, 8, 1.75 + s * 0.06, 1.38, BAK + 0.1);
        }
        // Lerret på rull i hjørnet.
        for (const [x, z, h, f] of [
            [2.25, -0.85, 1.5, '#f6ead2'],
            [2.42, -0.6, 1.3, '#ffcf4a'],
            [2.1, -0.6, 1.15, '#c8503a'],
        ] as const)
            b.ror(0.09, 0.09, h, 9, f, x, h / 2, z, 0.07, 0, -0.06);
    }
    // Benken med kopp, bok og en liten prøvevinge.
    b.fas(fin ? 0.03 : 0)
        .boks(2.9, 0.12, 0.8, TRE3, -0.7, 0.92, -0.75)
        .fas(0);
    for (const x of [-1.95, 0.55])
        for (const z of [-1.05, -0.45]) stang(b, [x, -0.1, z], [x, 0.9, z], 0.06, 0.06, TRE2, 5);
    b.boks(0.42, 0.06, 0.3, '#8c3b34', -1.7, 1.01, -0.7, 0, 0.3);
    b.boks(0.38, 0.05, 0.27, '#f6ead2', -1.7, 1.05, -0.7, 0, 0.3);
    b.ror(0.06, 0.05, 0.13, 8, '#4f7f8c', -1.15, 1.05, -0.55);
    for (const s of [-1, 1]) {
        stang(b, [0, 1.12, -0.55], [s * 0.42, 1.1, -0.72], 0.012, 0.007, TRE2, 4);
        toy(
            b,
            fin ? 5 : 3,
            3,
            (u, v) => [
                s * u * 0.42,
                1.12 + 0.03 * Math.sin(v * 3) - u * 0.02,
                -0.55 - u * 0.17 - v * 0.24 * (1 - u * 0.6),
            ],
            '#f6ead2'
        );
    }
    // Lykta under bjelken.
    if (fin) stang(b, [1.5, hoyFram, FRAM], [1.5, hoyFram - 0.4, FRAM], 0.012, 0.012, LAER, 3);
    b.ror(0.09, 0.11, 0.24, 8, '*#ffd777', 1.5, hoyFram - 0.54, FRAM);
    b.ror(0.02, 0.13, 0.09, 8, MESSING, 1.5, hoyFram - 0.38, FRAM);
    return b.geo(0.25);
};
export const VERKSTEDLYKT = { x: 1.5, y: 2.5, z: 1.35 };
/** Bukkene vingen ligger på. */
export const bukker = () => {
    fro(312);
    const b = ny();
    for (const x of [-0.95, 0.95]) {
        b.fas(0.02).boks(0.1, 0.1, 1.5, TRE3, x, 0.98, -0.05).fas(0);
        for (const z of [-0.6, 0.5])
            for (const s of [-1, 1])
                stang(b, [x + s * 0.32, -0.1, z + s * 0.02], [x, 0.98, z], 0.045, 0.04, TRE, 5);
        if (K.fin) stang(b, [x, 0.42, -0.6], [x, 0.42, 0.5], 0.03, 0.03, TRE2, 4);
    }
    return b.geo(0.25);
};
/** Et reir av greiner, så stort at du kan sitte i det, med to egg. */
const reir = () => {
    fro(313);
    const b = ny(),
        r = lagTilfeldig(313),
        n = K.fin ? 46 : 20;
    b.ror(1.0, 0.75, 0.3, 14, '#7a5a3c', 0, 0.12, 0);
    for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 * 3 + r() * 0.3,
            lag = Math.floor((i / n) * 3),
            R = 1.02 + lag * 0.1 + r() * 0.08,
            y = 0.1 + lag * 0.16 + r() * 0.07,
            l = 0.42 + r() * 0.3,
            v = a + 1.57 + (r() - 0.5) * 0.7,
            x = Math.sin(a) * R,
            z = Math.cos(a) * R;
        stang(
            b,
            [x - Math.sin(v) * l, y - 0.05, z - Math.cos(v) * l],
            [x + Math.sin(v) * l, y + 0.06 + r() * 0.12, z + Math.cos(v) * l],
            0.05,
            0.025,
            ['#8d6a49', '#6f5138', '#a5815c', '#94826c'][i % 4],
            4
        );
    }
    b.kule(0.8, '#cdb98a', 0, 0.16, 0, 0, 0, 0, [1, 0.28, 1], K.fin ? 2 : 1);
    for (const [x, z] of [
        [-0.28, 0.1],
        [0.12, -0.3],
    ])
        ball(b, 0.17, '#efe6d2', x, 0.42, z, 0.3, 0, 0.2, [1, 1.28, 1]);
    return b.geo(0.3);
};
const fjaeren = () => ornefjaer(ny(), 1.15, 0, 0, 0).geo(0);

/** Hvordan én av tingene ligger i haugen: størrelse, farge, hvor mange du ga per bit, og plassen til bit `i`. */
type Haug = {
    farge: string;
    per: number;
    s: [number, number, number];
    ved: (i: number) => [x: number, y: number, z: number, r: number];
};
const HAUGER: Partial<Record<Tingen, Haug>> = {
    tre: {
        farge: '#c08a55',
        per: 4,
        s: [0.13, 0.1, 1.9],
        ved: (i) => [(i % 4) * 0.17 - 0.25, 0.06 + Math.floor(i / 4) * 0.11, (i % 3) * 0.05, 0],
    },
    jernbarre: {
        farge: '#aeb6c6',
        per: 1,
        s: [0.17, 0.11, 0.42],
        ved: (i) => [1.0 + (i % 3) * 0.2, 0.06 + Math.floor(i / 3) * 0.12, 0.2, 0.03 * i],
    },
    silke: {
        farge: '#fbf7ff',
        per: 3,
        s: [0.62, 0.1, 0.46],
        ved: (i) => [(i % 2) * 0.72 - 0.3, 0.06 + Math.floor(i / 2) * 0.11, 0, 0.05 * (i % 3)],
    },
    skinn: {
        farge: '#a06a42',
        per: 2,
        s: [0.72, 0.07, 0.55],
        ved: (i) => [1.15, 0.05 + i * 0.075, 0.1, 0.14 * ((i * 2) % 3) - 0.1],
    },
};
const F = new T.Color(),
    NESTE = new T.Color('#fff0b0'),
    GULL = new T.Color('#ffd95e');

export class Falkbygg {
    private g = new T.Group();
    private delene: Record<Vingedel, T.Mesh>;
    private bukk: T.Mesh;
    private bit: Mange;
    private ring: Mange;
    private reir: Mange;
    private fjaer: Mange;
    constructor(til: T.Object3D) {
        const fast = stoff(),
            tosidig = stoff({ side: T.DoubleSide }),
            del = (geo: T.BufferGeometry, mat: T.Material) => {
                const m = new T.Mesh(geo, mat);
                m.castShadow = m.receiveShadow = true;
                this.g.add(m);
                return m;
            };
        this.bukk = del(bukker(), fast);
        this.delene = {
            ramma: del(vingeramme(ny()).geo(0.1), fast),
            duken: del(vingeduk(ny()).geo(0), tosidig),
            fjaer: del(vingefjaer(ny()).geo(0), tosidig),
        };
        for (const m of Object.values(this.delene)) {
            m.position.y = VINGEN.h;
            m.scale.setScalar(VINGEN.s);
        }
        this.g.position.set(VINGEN.x, bakke(VINGEN.x, VINGEN.z), VINGEN.z);
        this.g.rotation.y = VINGEN.r;
        this.bit = new Mange(til, ny().fas(0.12).boks(1, 1, 1, '!#ffffff').geo(0.1), 40, fast);
        this.ring = new Mange(
            til,
            new T.TorusGeometry(3.6, 0.24, 8, 44),
            RINGENE.length,
            rent({ transparent: true, opacity: 0.9, fog: false, depthWrite: false }),
            false
        );
        this.reir = new Mange(til, reir(), ORNEREIR.length, fast).hvert();
        this.fjaer = new Mange(til, fjaeren(), ORNEREIR.length, tosidig).hvert();
        til.add(this.g);
    }
    /**
     * Vingen på bukkene. `del` er den dere holder på med, og `ferdig` går fra 0 til 1 mens dere bygger den.
     * `borte` er når du har den på ryggen.
     */
    vingen(
        gjort: Record<string, number | undefined>,
        avstand: number,
        del: Vingedel | null,
        ferdig: number,
        borte: boolean
    ) {
        const naer = avstand < 170;
        this.g.visible = naer;
        this.bit.tom();
        if (!naer) return this.bit.ferdig();
        for (const d of DELENE) {
            const har = !!gjort[`vinge:${d}`],
                bygges = del === d && ferdig > 0;
            this.delene[d].visible = !borte && (har || bygges);
            // Delen vokser fram fra midten mens dere arbeider.
            const k = har || !bygges ? 1 : 0.15 + 0.85 * ferdig;
            this.delene[d].scale.set(VINGEN.s * k, VINGEN.s * (0.6 + 0.4 * k), VINGEN.s * k);
        }
        // Det du har gitt ham, ligger i en haug foran benken til det er brukt.
        if (del && avstand < 60) {
            const x0 = VERKSTED.x + 1.4,
                z0 = VERKSTED.z - 3.1,
                igjen = 1 - ferdig;
            for (const [t, n] of VINGEDELER[del].trengs) {
                const h = HAUGER[t];
                if (!h) continue;
                const gitt = Math.min(n, gjort[`falk:${t}`] ?? 0),
                    biter = Math.ceil((gitt / h.per) * igjen);
                for (let i = 0; i < biter; i++) {
                    const [a, y, c, r] = h.ved(i),
                        // Lengden på haugen går langs verkstedet.
                        x = x0 + c,
                        z = z0 - a;
                    this.bit.legg(
                        x,
                        bakke(x, z) + y,
                        z,
                        Math.PI / 2 + r,
                        h.s,
                        0,
                        0,
                        F.set(h.farge)
                    );
                }
            }
        }
        this.bit.ferdig();
    }
    /** Ringene ned til enga. `neste` er den du skal gjennom nå. -1 når ingen skal synes. */
    ringene(neste: number) {
        this.ring.tom();
        const t = felles.tid.value;
        if (neste >= 0)
            RINGENE.forEach((q, i) => {
                if (i < neste) return;
                this.ring.legg(
                    q.x,
                    q.y,
                    q.z,
                    q.r,
                    i === neste ? 1.06 + 0.07 * Math.sin(t * 5) : 1,
                    0,
                    t * 0.4 + i,
                    i === neste ? NESTE : GULL
                );
            });
        this.ring.ferdig();
    }
    /** Reirene du er nær nok til å se. Fjæra står i dem til du har tatt den. */
    reirene(x: number, z: number, har: (id: string) => boolean) {
        this.reir.tom();
        this.fjaer.tom();
        const t = felles.tid.value;
        for (const r of ORNEREIR) {
            if (Math.hypot(r.x - x, r.z - z) > 260) continue;
            const y = bakke(r.x, r.z);
            this.reir.legg(r.x, y - 0.05, r.z, r.x);
            if (!har(r.id))
                this.fjaer.legg(
                    r.x + 0.2,
                    y + 0.42,
                    r.z + 0.1,
                    t * 0.7,
                    1,
                    0.12,
                    0.1 * Math.sin(t * 1.3)
                );
        }
        this.reir.ferdig();
        this.fjaer.ferdig();
    }
    dispose() {
        this.g.removeFromParent();
        this.bukk.geometry.dispose();
        for (const m of Object.values(this.delene)) m.geometry.dispose();
        for (const m of [this.bit, this.ring, this.reir, this.fjaer]) {
            m.m.removeFromParent();
            m.m.geometry.dispose();
        }
    }
}
/** Stedet midt i verkstedet et punkt i modellen havner. */
export const iVerkstedet = (x: number, z: number) => ({
    x: VERKSTED.x + Math.cos(VERKSTED.r) * x + Math.sin(VERKSTED.r) * z,
    z: VERKSTED.z - Math.sin(VERKSTED.r) * x + Math.cos(VERKSTED.r) * z,
});
