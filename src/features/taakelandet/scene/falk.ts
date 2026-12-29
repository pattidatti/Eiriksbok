// Verkstedet til Falk på Utkikken, vingen dere bygger på, det du har gitt ham, og ørnereirene i Fjellet.
// Verkstedet er likt for alle. Vingen på stativet er din egen, så hver elev ser hvor langt hen selv har kommet.

import * as T from 'three';
import { bakke } from '../regler/kart';
import { lagTilfeldig } from '../regler/tall';
import type { Tingen } from '../regler/ting';
import { DELENE, ORNEREIR, RINGENE, VINGEDELER, VINGEN, type Vingedel } from '../regler/vinge';
import { Mange, felles, fro, ny, rent, stoff } from './bygg';
import { ornefjaer, vingeduk, vingefjaer, vingeramme } from './folkdeler';
import { lysstoff, soylen } from './funn';
import { ball, ring, stang, toy } from './former';
import { K } from './hus';

const HOYDE = 0.72,
    HELLER = -0.87,
    STOR = 1.22,
    /** Forkanten opp og bort fra deg. */
    SNUDD = -Math.PI / 2;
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
    // To lag med hver sin side ut, for du ser den både ovenfra og nedenfra.
    for (const under of [0, 1])
        toy(
            b,
            fin ? 20 : 10,
            fin ? 8 : 3,
            (u, v) => {
                const x = (under ? 0.5 - u : u - 0.5) * (2 * L + 0.7),
                    z = BAK - 0.35 + v * (FRAM - BAK + 0.95),
                    t = (z - BAK) / (FRAM - BAK),
                    kant = v > 0.99 ? 0.13 + 0.09 * Math.abs(Math.sin(u * Math.PI * 7)) : 0;
                return [
                    x,
                    hoyBak +
                        (hoyFram - hoyBak) * Math.min(1.05, t) +
                        0.1 -
                        0.13 *
                            Math.sin(Math.max(0, Math.min(1, t)) * Math.PI) *
                            Math.sin(u * Math.PI) -
                        kant -
                        under * 0.02,
                    z - kant * 0.2,
                ];
            },
            (x) => (Math.floor((x + 3.05) / 0.61) % 2 ? '#3f8a99' : '#f6ead2')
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
    const g = b.geo(0.25);
    g.userData.under = true;
    return g;
};
export const VERKSTEDLYKT = { x: 1.5, y: 2.5, z: 1.35 };
/** Stativet vingen står på, som et staffeli: den lener seg bakover, så du ser hele oversida. */
export const stativ = () => {
    fro(312);
    const b = ny(),
        rund = K.fin ? 7 : 4;
    for (const x of [-1, 1]) {
        stang(b, [x, -0.15, -0.86], [x, 1.86, 0.82], 0.055, 0.045, TRE, rund);
        stang(b, [x * 0.94, -0.15, 1.15], [x, 1.8, 0.76], 0.05, 0.04, TRE2, rund);
        stang(b, [x * 0.97, 0.7, 0.96], [x, 0.7, -0.14], 0.03, 0.03, TRE2, 4);
        // Pinnen den hviler på.
        stang(b, [x, 0.34, -0.42], [x, 0.52, -0.64], 0.035, 0.03, TRE3, 5);
    }
    for (const [y, z] of [
        [0.42, -0.36],
        [1.62, 0.64],
    ])
        stang(b, [-1.2, y, z], [1.2, y, z], 0.04, 0.04, TRE3, rund);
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
const fjaeren = () => ornefjaer(ny(), 1.5, 0, 0, 0).geo(0);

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
    private delene: Record<Vingedel, Mange>;
    private stativet: Mange;
    private bit: Mange;
    private ring: Mange;
    private reir: Mange;
    private fjaer: Mange;
    /** En søyle av lys over reiret, så du finner det mellom trærne der oppe. */
    private lys: Mange;
    constructor(til: T.Object3D) {
        const fast = stoff(),
            tosidig = stoff({ side: T.DoubleSide }),
            del = (geo: T.BufferGeometry, mat: T.Material) => new Mange(til, geo, 1, mat).hvert();
        this.stativet = del(stativ(), fast);
        this.delene = {
            ramma: del(vingeramme(ny()).geo(0.1), fast),
            duken: del(vingeduk(ny()).geo(0), tosidig),
            fjaer: del(vingefjaer(ny()).geo(0), tosidig),
        };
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
        const lys = lysstoff(soylen());
        lys.opacity = 0.6;
        this.lys = new Mange(
            til,
            new T.PlaneGeometry(1, 1).translate(0, 0.5, 0),
            ORNEREIR.length,
            lys,
            false
        );
    }
    /**
     * Vingen på stativet. `del` er den dere holder på med, og `ferdig` går fra 0 til 1 mens dere bygger den.
     * `borte` er når du har den på ryggen.
     */
    vingen(
        gjort: Record<string, number | undefined>,
        avstand: number,
        del: Vingedel | null,
        ferdig: number,
        borte: boolean,
        /** Den som skal fly med den, kjenner igjen fargen. */
        farge: T.Color
    ) {
        const naer = avstand < 170;
        const { x, z } = VINGEN,
            y = bakke(x, z),
            alle = [this.stativet, this.bit, ...Object.values(this.delene)];
        for (const m of alle) m.tom();
        if (!naer) return alle.forEach((m) => m.ferdig());
        this.stativet.legg(x, y, z, SNUDD);
        for (const d of DELENE) {
            const har = !!gjort[`vinge:${d}`],
                bygges = del === d && ferdig > 0;
            if (borte || !(har || bygges)) continue;
            // Delen vokser fram fra midten mens dere arbeider.
            const k = har || !bygges ? 1 : 0.15 + 0.85 * ferdig;
            this.delene[d].legg(
                x + 0.3,
                y + HOYDE,
                z,
                SNUDD,
                [STOR * k, STOR * (0.6 + 0.4 * k), STOR * k],
                HELLER,
                0,
                farge
            );
        }
        // Det du har gitt ham, ligger i en haug ved siden av til det er brukt.
        if (del && avstand < 60) {
            const x0 = VINGEN.x + 0.9,
                z0 = VINGEN.z + 4.4,
                igjen = 1 - ferdig;
            for (const [t, n] of VINGEDELER[del].trengs) {
                const h = HAUGER[t];
                if (!h) continue;
                const gitt = Math.min(n, gjort[`falk:${t}`] ?? 0),
                    biter = Math.ceil((gitt / h.per) * igjen);
                for (let i = 0; i < biter; i++) {
                    const [a, y, c, r] = h.ved(i),
                        // Haugen går på langs av stien.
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
        for (const m of alle) m.ferdig();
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
    reirene(x: number, z: number, kamera: T.Vector3, har: (id: string) => boolean) {
        for (const m of [this.reir, this.fjaer, this.lys]) m.tom();
        const t = felles.tid.value;
        for (const r of ORNEREIR) {
            if (Math.hypot(r.x - x, r.z - z) > 260) continue;
            const y = bakke(r.x, r.z);
            this.reir.legg(r.x, y - 0.05, r.z, r.x);
            if (har(r.id)) continue;
            this.fjaer.legg(
                r.x + 0.2,
                y + 0.42,
                r.z + 0.1,
                t * 0.9,
                1,
                0.12,
                0.1 * Math.sin(t * 1.3)
            );
            this.lys.legg(
                r.x,
                y + 0.3,
                r.z,
                Math.atan2(kamera.x - r.x, kamera.z - r.z),
                [2.4, 15 + Math.sin(t * 1.6), 1],
                0,
                0,
                F.set('#ffe9a8')
            );
        }
        for (const m of [this.reir, this.fjaer, this.lys]) m.ferdig();
    }
    dispose() {
        for (const m of [
            this.stativet,
            ...Object.values(this.delene),
            this.bit,
            this.ring,
            this.reir,
            this.fjaer,
            this.lys,
        ]) {
            m.m.removeFromParent();
            m.m.geometry.dispose();
        }
    }
}
