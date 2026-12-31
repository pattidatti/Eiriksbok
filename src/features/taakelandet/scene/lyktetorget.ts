// Torget og Paradegata i Lyktestad: Hjertelykta som henger i kjettinger over torget, galleriet i andre etasje,
// steinkjempene ved porten, lyktesnorene, og de små lyktene som stiger mot himmelen.
// Hvor alt står, bestemmes i regler/nyby.ts.

import * as T from 'three';
import type { Flate, Vegg } from '../regler/flater';
import {
    BYMIDT,
    GALLERI,
    GALLERITRAPPER,
    LYKTETAARN,
    PARADEN,
    PORTER,
    TORG,
    paaTorget,
    vedInngang,
} from '../regler/nyby';
import { lagTilfeldig } from '../regler/tall';
import { felles, ny, undertak, type Bygg } from './bygg';
import { ball, dreid, stang } from './former';
import { heng, type V3 } from './hus';
import { GLASS, blaastGlass, kloss4, papirlykt } from './lyktehus';

const STEIN = '#a8a0b0',
    LYS = '#b9ad9c',
    MORK = '#7a7286',
    TRE = '#3a2a2c',
    KOBBER = '%#3f8a80',
    MESSING = '%#c79a4b',
    JERN = '%#2c2a33',
    ALLE = [...GLASS.gull, ...GLASS.gull, GLASS.rose[0], GLASS.sjo[0], GLASS.fiol[0]];
/** Midten av Hjertelykta over torget. */
const HJERTE = 20;

type Glo = { x: number; y: number; z: number; f: string };
export class Lyktetorget {
    readonly gruppe = new T.Group();
    /** Lykter som lyser på bakken og folk, i verden. */
    readonly lykter: T.Vector3[] = [];
    readonly glo: Glo[] = [];
    /** De to største lyktene. De har et stort skinn som synes langveisfra. */
    readonly store: { p: T.Vector3; s: number }[] = [];
    private ringer: T.Mesh[] = [];
    private skaar: T.Mesh;
    private himmellykter: T.Points;
    private bakke: (x: number, z: number) => number;
    private vegger: Vegg[];
    private flater: Flate[];
    private mat: T.Material;
    private y0: number;
    private r = lagTilfeldig(41);

    constructor(
        bakke: (x: number, z: number) => number,
        vegger: Vegg[],
        flater: Flate[],
        mat: T.Material
    ) {
        this.bakke = bakke;
        this.vegger = vegger;
        this.flater = flater;
        this.mat = mat;
        this.y0 = bakke(TORG.x, TORG.z);
        this.gruppe.position.set(BYMIDT.x, 0, BYMIDT.z);
        this.dekke();
        this.gata();
        this.lyktetraer();
        this.galleriet();
        this.taarnene();
        this.porten();
        this.hjertelykta();
        this.skaar = this.lysskaar();
        this.himmellykter = this.stigende();
    }
    private modell(b: Bygg, skygge = true) {
        const g = blaastGlass(b.geo(0));
        undertak(g, 1e9);
        const m = new T.Mesh(g, this.mat);
        m.castShadow = skygge;
        m.receiveShadow = true;
        this.gruppe.add(m);
        return m;
    }
    private vegg(
        x: number,
        z: number,
        l: number,
        b: number,
        r: number,
        y0: number,
        y1: number,
        o: Partial<Vegg> = {}
    ) {
        this.vegger.push({
            x: x + BYMIDT.x,
            z: z + BYMIDT.z,
            hl: l / 2,
            hb: b / 2,
            r,
            y0,
            y1,
            ...o,
        });
    }
    private flate(x: number, z: number, y: number, l: number, b: number, r: number, stig?: number) {
        this.flater.push({ x: x + BYMIDT.x, z: z + BYMIDT.z, r, hl: l / 2, hb: b / 2, y, stig });
    }
    private lys(x: number, y: number, z: number, f: string, ekte = false) {
        this.glo.push({ x, y, z, f });
        if (ekte) this.lykter.push(new T.Vector3(x + BYMIDT.x, y, z + BYMIDT.z));
    }

    /* ---------- bakken ---------- */
    /** Mønsteret i steinen: en sol med lysende årer rundt midten. */
    private dekke() {
        const b = ny(),
            y = this.y0 + 0.05,
            sektor = (
                r0: number,
                r1: number,
                a0: number,
                a1: number,
                f: string,
                dy = 0,
                spiss = false
            ) => {
                const p = (a: number, r: number): V3 => {
                        const [x, z] = paaTorget(a, r);
                        return [x, y + dy, z];
                    },
                    m = (a0 + a1) / 2,
                    k = spiss
                        ? [p(a0, r0), p(a1, r0), p(m, r1)]
                        : [p(a0, r0), p(a1, r0), p(a1, r1), p(a0, r0), p(a1, r1), p(a0, r1)],
                    g = new T.BufferGeometry();
                // Vender alltid opp.
                const ut: number[] = [];
                for (let i = 0; i < k.length; i += 3) ut.push(...k[i], ...k[i + 2], ...k[i + 1]);
                g.setAttribute('position', new T.Float32BufferAttribute(ut, 3));
                g.computeVertexNormals();
                if (g.attributes.normal.getY(0) < 0) {
                    for (let i = 0; i < ut.length; i += 9)
                        for (let q = 0; q < 3; q++)
                            [ut[i + q], ut[i + 3 + q]] = [ut[i + 3 + q], ut[i + q]];
                    g.setAttribute('position', new T.Float32BufferAttribute(ut, 3));
                    g.computeVertexNormals();
                }
                b.legg(g, f);
            },
            N = 48,
            v = (Math.PI * 2) / N,
            BAAND = [0.01, 3.2, 6, 9, 12, 13, 16.5, 20, 23.5, 27, 28, 31, 34.5, 39.4],
            FARGER = ['#a49a92', '#7d7684', '#958c8a', '#6f6877'];
        for (let i = 1; i < BAAND.length; i++) {
            const tynn = BAAND[i] - BAAND[i - 1] < 1.2;
            for (let k = 0; k < N; k++)
                sektor(
                    BAAND[i - 1],
                    BAAND[i],
                    k * v,
                    (k + 1) * v,
                    tynn ? '#4b4656' : FARGER[(k + i * (i % 2 ? 1 : 3)) % 4]
                );
        }
        // Strålene i sola, og to ringer av lys.
        for (let k = 0; k < 16; k++) {
            const a = (k / 16) * Math.PI * 2,
                lang = k % 2 ? 11 : 26;
            sektor(3.4, lang, a - 0.1, a + 0.1, k % 2 ? '#3f7f86' : '#b8863c', 0.012, true);
            sektor(
                3.4,
                lang * 0.93,
                a - 0.022,
                a + 0.022,
                k % 2 ? '*#1c7f86' : '*#a8620e',
                0.024,
                true
            );
        }
        for (const [r, f] of [
            [3.2, '*#a8620e'],
            [12.4, '*#8f5410'],
            [27.4, '*#8f5410'],
        ] as const)
            for (let k = 0; k < N; k++)
                if (r < 5 || k % 4) sektor(r, r + 0.2, k * v, (k + 1) * v, f, 0.02);
        const m = this.modell(b, false);
        m.receiveShadow = true;
        this.flater.push({
            x: TORG.x + BYMIDT.x,
            z: TORG.z + BYMIDT.z,
            r: 0,
            hl: 39,
            hb: 39,
            y,
            rund: true,
        });
    }
    /** Paradegata: store heller, og en renne av lys i midten som leder fra porten og inn til torget. */
    private gata() {
        const b = ny(),
            [, a, c] = PARADEN,
            lang = Math.hypot(c[0] - a[0], c[1] - a[1]),
            dx = (c[0] - a[0]) / lang,
            dz = (c[1] - a[1]) / lang,
            r = Math.atan2(dx, dz),
            P = (s: number, t: number): [number, number] => [
                a[0] + dx * s - dz * t,
                a[1] + dz * s + dx * t,
            ],
            helle = (s: number, t: number, l: number, w: number, f: string, opp: number) => {
                const [x, z] = P(s, t),
                    y1 = this.bakke(x + (dx * l) / 2, z + (dz * l) / 2),
                    y2 = this.bakke(x - (dx * l) / 2, z - (dz * l) / 2);
                b.boks(w, 0.3, l, f, x, (y1 + y2) / 2 + opp - 0.15, z, Math.atan2(y2 - y1, l), r);
            },
            FARGER = ['#8f8790', '#7d7684', '#9b9290', '#746d7a'];
        for (let s = -4, i = 0; s < lang + 2; s += 1.3, i++) {
            for (let t = 0; t < 7; t++) {
                const q = (t - 3) * 1.5;
                helle(s + (t % 2) * 0.55, q, 1.25, 1.44, FARGER[Math.floor(this.r() * 4)], 0.07);
            }
            if (s > -3) helle(s, 0, 1.32, 0.26, '*#c8791a', 0.1);
            for (const k of [-1, 1]) helle(s, k * 5.5, 1.32, 0.5, MORK, 0.14);
        }
        this.modell(b, false);
        // Snorer med lykter på kryss og tvers over gata, høyt nok til å se under dem.
        const sn = ny();
        for (let s = 14, i = 0; s < lang - 2; s += 8.5, i++) {
            const h = 8.6 + (i % 3) * 0.9,
                k = i % 2 ? 1 : -1,
                [x0, z0] = P(s - 2.5, -6.2 * k),
                [x1, z1] = P(s + 2.5, 6.2 * k);
            this.snor(
                sn,
                [x0, this.bakke(x0, z0) + h, z0],
                [x1, this.bakke(x1, z1) + h, z1],
                1.5,
                6,
                0.62
            );
            // Et ekte lys under hver snor.
            const [mx, mz] = P(s, 0);
            this.lykter.push(new T.Vector3(mx + BYMIDT.x, this.bakke(mx, mz) + 5, mz + BYMIDT.z));
        }
        this.modell(sn, false);
    }
    /** En snor med lykter i alle farger. */
    private snor(
        b: Bygg,
        a: V3,
        c: V3,
        sig: number,
        n: number,
        s: number,
        farger: readonly string[] = ALLE
    ) {
        let f = a;
        for (let i = 1; i <= n + 1; i++) {
            const p = heng(a, c, sig, i / (n + 1));
            stang(b, f, p, 0.025, 0.025, JERN, 3);
            f = p;
            if (i > n) break;
            const farge = farger[Math.floor(this.r() * farger.length)];
            papirlykt(b, p[0], p[1], p[2], s * (0.8 + this.r() * 0.5), farge);
            this.lys(p[0], p[1] - s, p[2], farge);
        }
    }

    /** Åtte trær med lykter i greinene, i runde kasser med benk rundt. De deler torget i en åpen midte og en gang rundt. */
    private lyktetraer() {
        const b = ny(),
            r = this.r;
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + 0.36,
                [x, z] = paaTorget(a, 22),
                y = this.y0,
                f = [GLASS.gull, GLASS.rose, GLASS.sjo, GLASS.fiol][i % 4];
            b.ror(1.7, 1.8, 0.55, 12, STEIN, x, y + 0.27, z);
            b.ror(1.95, 1.95, 0.12, 12, TRE, x, y + 0.55, z);
            b.ror(1.35, 1.35, 0.14, 12, '#3f5a3c', x, y + 0.62, z);
            for (let k = 0; k < 9; k++) {
                const q = r() * 6.3;
                b.boks(
                    0.16,
                    0.24,
                    0.16,
                    f[k % 3],
                    x + Math.sin(q) * 1.05,
                    y + 0.78,
                    z + Math.cos(q) * 1.05,
                    0,
                    q
                );
            }
            // Mørk, vridd stamme og greiner som bøyer seg ut under lyktene.
            stang(b, [x, y + 0.5, z], [x + 0.15, y + 2.4, z - 0.1], 0.34, 0.22, TRE, 6);
            stang(b, [x + 0.15, y + 2.4, z - 0.1], [x - 0.1, y + 4.2, z + 0.1], 0.23, 0.15, TRE, 6);
            for (let k = 0; k < 8; k++) {
                const q = (k / 8) * Math.PI * 2 + r() * 0.5,
                    ut = 1.5 + r() * 0.9,
                    h = 3.3 + (k % 3) * 0.75,
                    p: V3 = [
                        x + Math.sin(q) * ut * 0.65,
                        y + h + 0.95,
                        z + Math.cos(q) * ut * 0.65,
                    ],
                    e: V3 = [
                        x + Math.sin(q) * ut * 1.15,
                        y + h + 0.75,
                        z + Math.cos(q) * ut * 1.15,
                    ];
                stang(b, [x, y + h - 0.6, z], p, 0.12, 0.07, TRE, 4);
                stang(b, p, e, 0.07, 0.03, TRE, 4);
                papirlykt(b, e[0], e[1], e[2], 0.52, f[k % 3]);
            }
            this.lys(x, y + 3.6, z, f[0], true);
            this.vegg(x, z, 3.6, 3.6, 0, y - 0.5, y + 0.6, { rund: true });
            this.vegg(x, z, 0.7, 0.7, 0, y, y + 4, { rund: true });
        }
        this.modell(b);
    }

    /* ---------- galleriet ---------- */
    private galleriet() {
        const b = ny(),
            { inn, ut, h, fra, til } = GALLERI,
            n = Math.round(((til - fra) * 37) / 4.4),
            v = (til - fra) / n,
            m = (inn + ut) / 2,
            y = this.y0 + h;
        for (let i = 0; i <= n; i++) {
            const a = fra + i * v,
                over = vedInngang(a, -0.02);
            // Søylene, med ei lykt i hver bue.
            if (!over && i % 2 === 0) {
                const [x, z] = paaTorget(a, inn + 0.35);
                b.ror(0.3, 0.36, h - 0.9, 8, LYS, x, this.y0 + h / 2 - 0.1, z);
                kloss4(b, [1, 1], [0.7, 0.7], 0.5, STEIN, x, this.y0, z, a);
                kloss4(b, [0.6, 0.6], [1.3, 1], 0.6, STEIN, x, y - 1, z, a);
                this.vegg(x, z, 0.8, 0.8, a, this.y0, y - 0.4);
            }
            if (i === n) break;
            const a1 = a + v / 2,
                [x, z] = paaTorget(a1, m),
                bred = 2 * ut * Math.tan(v / 2) + 0.06;
            b.boks(bred, 0.35, ut - inn, '#7a5a3c', x, y - 0.18, z, 0, a1);
            const [bx, bz] = paaTorget(a1, inn + 0.1),
                bi = 2 * inn * Math.tan(v / 2) + 0.06;
            b.boks(bi, 0.6, 0.5, STEIN, bx, y - 0.35, bz, 0, a1);
            b.boks(bi, 0.12, 0.6, MESSING, bx, y - 0.02, bz, 0, a1);
            this.flate(x, z, y, bred, ut - inn, a1);
            const trapp = GALLERITRAPPER.some(([, t], k) => {
                const ret = Math.sign(t - GALLERITRAPPER[k][0]),
                    d = (a1 - (t + (ret * 1.5) / 33)) % (Math.PI * 2);
                return Math.min(Math.abs(d), Math.abs(Math.abs(d) - Math.PI * 2)) < 0.062;
            });
            if (!trapp) this.rekkverk(b, a1, inn + 0.15, bi, y, i % 2 === 0);
            // Over gatene trengs rekkverk også på den andre sida.
            if (vedInngang(a1, 0.04)) this.rekkverk(b, a1, ut - 0.15, bred, y, true);
            else if (i % 4 === 1) {
                const [px, pz] = paaTorget(a1, m + 0.6),
                    f = ALLE[Math.floor(this.r() * ALLE.length)];
                papirlykt(b, px, y - 0.35, pz, 0.75, f);
                this.lys(px, y - 1.1, pz, f, true);
            }
        }
        // Endene mot markedet.
        for (const a of [fra, til]) {
            const [x, z] = paaTorget(a, m);
            b.boks(0.16, 1.05, ut - inn, STEIN, x, y + 0.5, z, 0, a);
            this.vegg(x, z, 0.3, ut - inn, a, y - 0.3, y + 1.1, { glatt: true });
        }
        this.trappene(b, y);
        this.modell(b);
    }
    private rekkverk(b: Bygg, a: number, r: number, l: number, y: number, lykt: boolean) {
        const [x, z] = paaTorget(a, r);
        b.boks(l, 0.14, 0.2, TRE, x, y + 1.02, z, 0, a);
        for (let k = 0; k < 5; k++) {
            const q = ((k + 0.5) / 5 - 0.5) * l;
            b.boks(0.09, 0.95, 0.09, TRE, x + Math.cos(a) * q, y + 0.5, z - Math.sin(a) * q);
        }
        this.vegg(x, z, l, 0.25, a, y - 0.3, y + 1.05, { glatt: true });
        if (!lykt) return;
        const f = ALLE[Math.floor(this.r() * ALLE.length)];
        b.boks(0.34, 0.5, 0.34, f, x, y + 1.36, z, 0, a);
        b.kjegle(0.36, 0.3, 4, JERN, x, y + 1.76, z, 0, a + Math.PI / 4);
        this.lys(x, y + 1.4, z, f);
    }
    private trappene(b: Bygg, y: number) {
        const R = 33.1,
            bred = 2.7;
        for (const [a0, a1] of GALLERITRAPPER) {
            // Rett trapp langs galleriet, og en liten avsats øverst.
            const [x0, z0] = paaTorget(a0, R),
                [x1, z1] = paaTorget(a1, R),
                l = Math.hypot(x1 - x0, z1 - z0),
                r = Math.atan2(x1 - x0, z1 - z0),
                h = y - this.y0,
                n = 18,
                ux = (x1 - x0) / l,
                uz = (z1 - z0) / l;
            for (let i = 0; i < n; i++) {
                const t = (i + 0.5) / n,
                    o = (h * (i + 1)) / n;
                b.boks(
                    bred,
                    o,
                    l / n + 0.01,
                    i % 2 ? LYS : STEIN,
                    x0 + ux * l * t,
                    this.y0 + o / 2,
                    z0 + uz * l * t,
                    0,
                    r
                );
            }
            this.flate((x0 + x1) / 2, (z0 + z1) / 2, this.y0 + 0.05, bred, l, r, h - 0.05);
            // Fast under trinnene, litt lavere enn der du går.
            for (let i = 1; i < 6; i++) {
                const t = (i + 0.5) / 6;
                this.vegg(
                    x0 + ux * l * t,
                    z0 + uz * l * t,
                    bred - 0.3,
                    l / 6,
                    r,
                    this.y0 - 1,
                    this.y0 + (h * i) / 6 - 0.15
                );
            }
            const [mx, mz] = [x1 + ux * 1.5, z1 + uz * 1.5];
            b.boks(bred + 0.5, h, 3, STEIN, mx, this.y0 + h / 2, mz, 0, r);
            this.flate(mx, mz, y, bred + 0.9, 3, r);
            this.vegg(mx, mz, bred, 2.8, r, this.y0 - 1, y - 0.3);
            // To lykter ved foten.
            for (const s of [-1, 1]) {
                const x = x0 + uz * s * (bred / 2 + 0.3) - ux * 0.3,
                    z = z0 - ux * s * (bred / 2 + 0.3) - uz * 0.3;
                b.ror(0.16, 0.22, 1.9, 6, STEIN, x, this.y0 + 0.95, z);
                b.boks(0.5, 0.7, 0.5, GLASS.gull[1], x, this.y0 + 2.25, z, 0, r);
                b.kjegle(0.5, 0.45, 4, KOBBER, x, this.y0 + 2.8, z, 0, r + Math.PI / 4);
                this.vegg(x, z, 0.4, 0.4, r, this.y0, this.y0 + 2.6);
                this.lys(x, this.y0 + 2.3, z, GLASS.gull[1], true);
            }
        }
    }

    /* ---------- det som henger over torget ---------- */
    private topper: V3[] = [];
    private taarnene() {
        const b = ny();
        for (const [i, a] of LYKTETAARN.entries()) {
            const [x, z] = paaTorget(a, 51.5),
                h = 31 + (i % 2) * 4,
                g = this.bakke(x, z) - 1;
            kloss4(b, [5.4, 5.4], [3.2, 3.2], h, i % 2 ? '#5d5a78' : '#6b5a6c', x, g, z, a);
            for (const t of [0.42, 0.62, 0.82]) {
                const w = 5.4 - 2.2 * t;
                b.boks(w + 0.5, 0.45, w + 0.5, MESSING, x, g + h * t, z, 0, a);
                for (let k = 0; k < 4; k++) {
                    const q = a + (k * Math.PI) / 2;
                    b.boks(
                        0.8,
                        2.6,
                        0.2,
                        GLASS.gull[k % 3],
                        x + Math.sin(q) * (w / 2 - 0.08),
                        g + h * t + 2.6,
                        z + Math.cos(q) * (w / 2 - 0.08),
                        0,
                        q
                    );
                }
            }
            const y = g + h;
            b.boks(4.6, 0.5, 4.6, MESSING, x, y, z, 0, a);
            b.boks(
                3,
                3.6,
                3,
                [GLASS.sjo, GLASS.rose, GLASS.fiol, GLASS.gull][i][0],
                x,
                y + 2,
                z,
                0,
                a
            );
            for (const p of [-1, 1])
                for (const q of [-1, 1])
                    b.boks(
                        0.34,
                        3.6,
                        0.34,
                        TRE,
                        x + (p * Math.cos(a) + q * Math.sin(a)) * 1.5,
                        y + 2,
                        z + (q * Math.cos(a) - p * Math.sin(a)) * 1.5,
                        0,
                        a
                    );
            kloss4(b, [5.6, 5.6], [2, 2], 2, KOBBER, x, y + 3.8, z, a);
            kloss4(b, [2, 2], [0.1, 0.1], 6.5, KOBBER, x, y + 5.8, z, a);
            // Armen kjettingen henger i.
            const [ax, az] = paaTorget(a, 48.5);
            stang(b, [x, y - 1.5, z], [ax, y - 0.3, az], 0.4, 0.28, TRE, 6);
            this.topper.push([ax, y - 0.4, az]);
            this.lys(x, y + 2, z, GLASS.gull[1]);
        }
        this.modell(b);
    }
    /** Et stort glasshjerte i en ramme av messing. To ringer med lykter går sakte rundt det. */
    private hjertelykta() {
        const b = ny(),
            { x, z } = TORG,
            y = this.y0 + HJERTE,
            // Radius og høyde i glasset, nedenfra og opp.
            PROFIL: [number, number][] = [
                [1.1, -6.2],
                [3.6, -3.6],
                [4.9, -0.2],
                [4.5, 2.8],
                [2.9, 5],
            ],
            N = 10,
            G = [...GLASS.gull, GLASS.gull[0], GLASS.rose[1], GLASS.rose[0], GLASS.gull[1]];
        const p = (a: number, r: number, h: number): V3 => [
            x + Math.sin(a) * r,
            y + h,
            z + Math.cos(a) * r,
        ];
        for (let i = 1; i < PROFIL.length; i++)
            for (let k = 0; k < N; k++) {
                const a0 = (k / N) * Math.PI * 2,
                    a1 = ((k + 1) / N) * Math.PI * 2,
                    [r0, h0] = PROFIL[i - 1],
                    [r1, h1] = PROFIL[i],
                    q = [p(a0, r0, h0), p(a1, r0, h0), p(a1, r1, h1), p(a0, r1, h1)],
                    g = new T.BufferGeometry();
                g.setAttribute(
                    'position',
                    new T.Float32BufferAttribute(
                        [...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]],
                        3
                    )
                );
                g.computeVertexNormals();
                b.legg(g, G[Math.floor(this.r() * G.length)]);
                stang(b, q[0], q[3], 0.13, 0.13, JERN, 4);
                stang(b, q[0], q[1], 0.11, 0.11, JERN, 4);
                if (i === PROFIL.length - 1) stang(b, q[3], q[2], 0.16, 0.16, MESSING, 4);
            }
        dreid(
            b,
            [
                [4.6, 0],
                [3.1, 1],
                [2.6, 2.2],
                [1.1, 3],
                [0.7, 4.6],
                [0.25, 7.2],
                [0, 7.4],
            ],
            10,
            KOBBER,
            x,
            y + 5,
            z
        );
        dreid(
            b,
            [
                [0, -2.6],
                [0.35, -2],
                [0.5, -1],
                [1.35, 0],
                [1.2, 0.3],
            ],
            8,
            MESSING,
            x,
            y - 6.2,
            z
        );
        // Kjettingene inn fra tårnene, og snorer med lykter ned til galleriet.
        const feste: V3 = [x, y + 8.4, z];
        for (const t of this.topper) {
            let f = t;
            for (let i = 1; i <= 14; i++) {
                const q = heng(t, feste, 3.2, i / 14);
                stang(b, f, q, i % 2 ? 0.2 : 0.11, i % 2 ? 0.2 : 0.11, JERN, 4);
                f = q;
            }
        }
        this.modell(b);
        const sn = ny(),
            antall = 12;
        for (let i = 0; i < antall; i++) {
            const a = (i / antall) * Math.PI * 2 + 0.13,
                [gx, gz] = paaTorget(a, 38.6),
                [hx, hz] = paaTorget(a, 5.2);
            this.snor(sn, [gx, this.y0 + 11, gz], [hx, y + 3.5, hz], 3, 9, 0.72);
        }
        this.modell(sn, false);
        this.store.push({ p: new T.Vector3(x + BYMIDT.x, y, z + BYMIDT.z), s: 34 });
        for (const [dx, dz] of [
            [0, 0],
            [9, 5],
            [-9, 5],
            [0, -10],
        ])
            this.lykter.push(new T.Vector3(x + dx + BYMIDT.x, this.y0 + 6, z + dz + BYMIDT.z));
        for (const [i, [r, n]] of [
            [8.2, 10],
            [11.4, 14],
        ].entries()) {
            const c = ny();
            c.legg(new T.TorusGeometry(r, 0.13, 4, 40), MESSING, 0, 0, 0, Math.PI / 2);
            for (let k = 0; k < n; k++) {
                const a = (k / n) * Math.PI * 2,
                    f = [GLASS.sjo, GLASS.rose, GLASS.fiol, GLASS.gull][(k + i) % 4][k % 3];
                papirlykt(c, Math.sin(a) * r, 0, Math.cos(a) * r, 1.05, f);
            }
            const m = this.modell(c, false);
            m.position.set(x, y + (i ? -1.4 : 1.2), z);
            m.rotation.set(i ? 0.16 : -0.2, 0, i ? -0.12 : 0.14, 'YXZ');
            this.ringer.push(m);
        }
    }

    /* ---------- porten ---------- */
    /** To kjemper av stein bærer ei lykt sammen over veien inn. */
    private porten() {
        const b = ny(),
            q = PORTER[0],
            gx = q.x + Math.sin(q.r) * 1.5,
            gz = q.z + Math.cos(q.r) * 1.5,
            g = this.bakke(gx, gz),
            c = Math.cos(q.r),
            s = Math.sin(q.r),
            P = (dx: number, y: number, dz: number): V3 => [
                gx + dx * c + dz * s,
                g + y,
                gz - dx * s + dz * c,
            ];
        for (const k of [-1, 1]) {
            const [x, , z] = P(k * 8, 0, 0);
            dreid(
                b,
                [
                    [3.1, -1.5],
                    [3, 0.4],
                    [2.3, 4],
                    [1.9, 8],
                    [2.2, 10.2],
                    [1.7, 11.4],
                    [0.7, 12.2],
                ],
                12,
                STEIN,
                x,
                g,
                z
            );
            // Folder i kappa.
            for (let i = 0; i < 9; i++) {
                const a = (i / 9) * Math.PI * 2;
                stang(
                    b,
                    [x + Math.sin(a) * 3, g - 0.5, z + Math.cos(a) * 3],
                    [x + Math.sin(a) * 1.85, g + 8.5, z + Math.cos(a) * 1.85],
                    0.42,
                    0.16,
                    MORK,
                    5
                );
            }
            // Hetta er bøyd inn mot lykta. Inni er det mørkt, med to øyne av lys.
            const [hx, hy, hz] = P(k * 7.4, 13, 0.5);
            ball(b, 1.75, STEIN, hx, hy, hz, 0.25, q.r, k * -0.12, [1, 1.22, 1.08], 2);
            const [mx, my, mz] = P(k * 7.1, 12.8, 1.35);
            ball(b, 1.2, '#17151f', mx, my, mz, 0, q.r, 0, [0.95, 1.15, 0.9], 2);
            for (const e of [-0.38, 0.38]) {
                const [ex, ey, ez] = P(k * 7.05 + e, 13, 2.38);
                b.boks(0.3, 0.13, 0.12, GLASS.gull[1], ex, ey, ez, 0, q.r);
            }
            // Armene rekker opp og inn, med vide ermer.
            for (const dz of [-0.9, 0.9]) {
                const skulder = P(k * 6.9, 10.6, dz),
                    albue = P(k * 4.6, 12.2, dz * 1.1 + 0.4),
                    haand = P(k * 1.9, 14.3, dz * 0.5);
                stang(b, skulder, albue, 0.85, 0.75, STEIN, 7);
                stang(b, albue, haand, 0.95, 0.34, STEIN, 7);
                ball(b, 0.45, LYS, ...haand, 0, 0, 0, 1, 1);
            }
            this.vegg(x, z, 5.6, 5.6, 0, g - 1, g + 12, { rund: true, glatt: true });
        }
        const [lx, , lz] = P(0, 0, 0),
            y = g + 14.2;
        b.ror(0.16, 0.16, 4, 6, JERN, lx, y, lz, 0, q.r, Math.PI / 2);
        // Lykta: åttekantet glass med ribber og kobberhatt.
        b.ror(1.75, 1.25, 3.6, 8, GLASS.gull[1], lx, y - 3.4, lz, 0, q.r);
        for (let i = 0; i < 8; i++) {
            const a = q.r + (i / 8) * Math.PI * 2;
            stang(
                b,
                [lx + Math.sin(a) * 1.3, y - 5.2, lz + Math.cos(a) * 1.3],
                [lx + Math.sin(a) * 1.82, y - 1.6, lz + Math.cos(a) * 1.82],
                0.1,
                0.1,
                JERN,
                4
            );
        }
        b.kjegle(2.4, 1.6, 8, KOBBER, lx, y - 0.8, lz, 0, q.r);
        b.kjegle(1.4, 1, 8, KOBBER, lx, y - 5.7, lz, Math.PI, q.r);
        this.store.push({
            p: new T.Vector3(lx + BYMIDT.x, y - 3.4, lz + BYMIDT.z),
            s: 13,
        });
        this.lykter.push(new T.Vector3(lx + BYMIDT.x, g + 5, lz + BYMIDT.z));
        this.modell(b);
    }

    /* ---------- lys som beveger seg ---------- */
    /** Fargene i glasset faller som flekker på steinen, og går sakte rundt. */
    private lysskaar() {
        const c = document.createElement('canvas');
        c.width = c.height = 512;
        const p = c.getContext('2d')!,
            r = lagTilfeldig(9),
            F = [
                '255,176,64',
                '255,120,60',
                '70,200,190',
                '190,110,255',
                '255,90,120',
                '255,200,110',
            ];
        p.translate(256, 256);
        // Et varmt lys rett under Hjertelykta, og flekkene oppå.
        const varm = p.createRadialGradient(0, 0, 0, 0, 0, 256);
        varm.addColorStop(0, 'rgba(255,150,60,.85)');
        varm.addColorStop(0.35, 'rgba(255,130,50,.42)');
        varm.addColorStop(1, 'rgba(255,110,40,0)');
        p.fillStyle = varm;
        p.fillRect(-256, -256, 512, 512);
        for (let i = 0; i < 90; i++) {
            const a = r() * Math.PI * 2,
                d = 40 + r() * 200,
                l = 12 + d * 0.15 * (0.6 + r()),
                g = p.createRadialGradient(0, 0, 0, 0, 0, l),
                f = F[Math.floor(r() * F.length)],
                styrke = 1 - d / 290;
            g.addColorStop(0, `rgba(${f},${styrke})`);
            g.addColorStop(0.55, `rgba(${f},${styrke * 0.7})`);
            g.addColorStop(1, `rgba(${f},0)`);
            p.save();
            p.rotate(a);
            p.translate(d, 0);
            p.scale(1.5, 0.62);
            p.fillStyle = g;
            p.beginPath();
            p.moveTo(-l, 0);
            p.lineTo(0, -l);
            p.lineTo(l, 0);
            p.lineTo(0, l);
            p.fill();
            p.restore();
        }
        const m = new T.Mesh(
            new T.CircleGeometry(33, 40),
            new T.MeshBasicMaterial({
                map: new T.CanvasTexture(c),
                transparent: true,
                depthWrite: false,
                blending: T.AdditiveBlending,
                fog: false,
            })
        );
        m.rotation.x = -Math.PI / 2;
        m.position.set(TORG.x, this.y0 + 0.1, TORG.z);
        this.gruppe.add(m);
        return m;
    }
    /** Små himmellykter som slippes fra torget og stiger til de forsvinner. */
    private start: Float32Array = new Float32Array(0);
    private stigende() {
        const N = 54,
            p = new Float32Array(N * 3),
            c = document.createElement('canvas');
        c.width = c.height = 64;
        const q = c.getContext('2d')!,
            g = q.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(255,190,90,.5)');
        g.addColorStop(0.4, 'rgba(255,150,50,.16)');
        g.addColorStop(1, 'rgba(255,140,40,0)');
        q.fillStyle = g;
        q.fillRect(0, 0, 64, 64);
        const k = q.createLinearGradient(0, 18, 0, 46);
        k.addColorStop(0, '#f08a30');
        k.addColorStop(1, '#ffe6a0');
        q.fillStyle = k;
        q.beginPath();
        q.roundRect(23, 18, 18, 26, [8, 8, 3, 3]);
        q.fill();
        this.start = new Float32Array(N * 4).map(() => this.r());
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.BufferAttribute(p, 3));
        geo.boundingSphere = new T.Sphere(new T.Vector3(TORG.x, this.y0 + 45, TORG.z), 110);
        const m = new T.Points(
            geo,
            new T.PointsMaterial({
                size: 3.4,
                map: new T.CanvasTexture(c),
                transparent: true,
                depthWrite: false,
                blending: T.AdditiveBlending,
                fog: false,
            })
        );
        this.gruppe.add(m);
        return m;
    }
    steg() {
        const t = felles.tid.value,
            n = felles.natt.value;
        this.ringer[0].rotation.y = t * 0.09;
        this.ringer[1].rotation.y = -t * 0.06;
        this.skaar.rotation.z = t * 0.03;
        (this.skaar.material as T.MeshBasicMaterial).opacity = 0.9 * n;
        this.himmellykter.visible = n > 0.05;
        const p = this.himmellykter.geometry.attributes.position as T.BufferAttribute,
            s = this.start;
        for (let i = 0; i < p.count; i++) {
            const u = (s[i * 4] + t * (0.007 + s[i * 4 + 1] * 0.005)) % 1,
                a = s[i * 4 + 2] * Math.PI * 2,
                r = 7 + s[i * 4 + 3] * 26 + u * 30;
            p.setXYZ(
                i,
                TORG.x + Math.sin(a + u) * r - u * 22,
                this.y0 + 7 + u * 85,
                TORG.z + Math.cos(a + u) * r + Math.sin(t * 0.4 + i) * 0.8
            );
        }
        p.needsUpdate = true;
        (this.himmellykter.material as T.PointsMaterial).opacity = Math.min(1, n * 1.4);
    }
    dispose() {
        this.gruppe.removeFromParent();
        this.gruppe.traverse((o) => {
            if (o instanceof T.Mesh || o instanceof T.Points) {
                o.geometry.dispose();
                if (o.material !== this.mat) {
                    (o.material as T.MeshBasicMaterial).map?.dispose();
                    (o.material as T.Material).dispose();
                }
            }
        });
    }
}
