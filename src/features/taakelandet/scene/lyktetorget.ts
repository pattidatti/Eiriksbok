// Torget og hovedgata i den gamle vampyrbyen: kongens krone som henger i kjettinger over torget, statuen som er veltet,
// galleriet i andre etasje, porten med steinkongene, og sporene etter kampen. Folk har tent lys og hengt opp faner.
// Hvor alt står, bestemmes i regler/nyby.ts.

import * as T from 'three';
import type { Flate, Vegg } from '../regler/flater';
import {
    BYMIDT,
    GALLERI,
    GALLERITRAPPER,
    KATEDRAL,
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
import { Ildsted } from './ild';
import { GLASS, blaastGlass, fane, gargoyle, kloss4, papirlykt, vinge } from './lyktehus';

const STEIN = '#928b98',
    LYS = '#958d92',
    MORK = '#6a6474',
    TRE = '#33262a',
    PLANKE = '#c08c55',
    SKIFER = '#2f323d',
    JERN = '%#24232b',
    RUST = '%#5a3a2c',
    GULL = '%#a8823f',
    FLAMME = '*#f0a830',
    ALLE = GLASS.gull;
/** Midten av krona over torget. */
const KRONE = 20;

type Glo = { x: number; y: number; z: number; f: string };
export class Lyktetorget {
    readonly gruppe = new T.Group();
    /** Lykter som lyser på bakken og folk, i verden. */
    readonly lykter: T.Vector3[] = [];
    readonly glo: Glo[] = [];
    /** De to største lyktene. De har et stort skinn som synes langveisfra. */
    readonly store: { p: T.Vector3; s: number }[] = [];
    /** Ild som brenner, i verden. */
    readonly baal: Ildsted[] = [];
    private skaar: T.Mesh;
    private flaggermus: T.InstancedMesh;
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
        this.flaggermus = this.flaggermusene();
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
    /** Mønsteret i steinen: store heller i mørk stein, med en rød stjerne som er slitt av tusen føtter. */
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
            FARGER = ['#8a8286', '#6f6a74', '#7d7678', '#645f6b'];
        for (let i = 1; i < BAAND.length; i++) {
            const tynn = BAAND[i] - BAAND[i - 1] < 1.2;
            for (let k = 0; k < N; k++)
                sektor(
                    BAAND[i - 1],
                    BAAND[i],
                    k * v,
                    (k + 1) * v,
                    tynn ? '#403c48' : FARGER[(k + i * (i % 2 ? 1 : 3)) % 4]
                );
        }
        for (let k = 0; k < 16; k++) {
            // Noen av strålene mangler. Steinen er brutt opp og båret bort.
            if (k % 7 === 3) continue;
            const a = (k / 16) * Math.PI * 2;
            sektor(
                4.6,
                k % 2 ? 11 : 26,
                a - 0.1,
                a + 0.1,
                k % 2 ? '#5a4a50' : '#7a3a3a',
                0.012,
                true
            );
        }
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
    /** Hovedgata: slitte heller, og en rød løper av stein som leder fra porten og rett mot krona. */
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
            // En rød løper av stein, rett mot krona. Mange heller mangler.
            if (s > -3 && this.r() > 0.22)
                helle(s, 0, 1.3, 2.1, i % 3 ? '#a04444' : '#8a3a40', 0.1);
            for (const k of [-1, 1]) helle(s, k * 5.5, 1.32, 0.5, MORK, 0.14);
        }
        this.modell(b, false);
        // Kjettinger over gata med jernlykter, og hvitløk som folk har hengt opp for sikkerhets skyld.
        const sn = ny();
        for (let s = 16, i = 0; s < lang - 4; s += 13, i++) {
            const h = 8.4 + (i % 3) * 1.1,
                k = i % 2 ? 1 : -1,
                [x0, z0] = P(s - 1.5, -6.2 * k),
                [x1, z1] = P(s + 1.5, 6.2 * k),
                A: V3 = [x0, this.bakke(x0, z0) + h, z0],
                C: V3 = [x1, this.bakke(x1, z1) + h, z1];
            this.snor(sn, A, C, 1.6, i % 2 ? 3 : 1, 0.95);
            this.hvitlok(sn, [A[0], A[1] - 2.6, A[2]], [C[0], C[1] - 2.2, C[2]]);
        }
        this.modell(sn, false);
        // Ildfat langs husene. Lyset på bakken viser veien inn.
        const il = ny();
        for (let s = 7, i = 0; s < lang - 4; s += 15, i++) {
            const [x, z] = P(s, (i % 2 ? 1 : -1) * 4.7);
            this.ildfat(il, x, z, 0.62);
        }
        // Sperringer av spisse stokker, dyttet til side etter kampen, og kister ingen vil ha i kjelleren.
        for (const [s, side, slag] of [
            [16, 1, 0],
            [33, -1, 1],
            [47, 1, 1],
            [66, 1, 0],
            [79, -1, 1],
            [99, -1, 0],
            [112, 1, 1],
        ]) {
            const [x, z] = P(s, side * 4.5);
            if (slag) this.kiste(il, x, z, r + side * 0.12, s % 2 === 1);
            else this.sperring(il, x, z, r + side * 0.1);
        }
        this.modell(il);
    }
    /** Et fat av jern på en fot, med ekte ild. */
    private ildfat(b: Bygg, x: number, z: number, s: number, y = this.bakke(x, z)) {
        b.kjegle(s * 0.75, 0.5, 6, MORK, x, y + 0.2, z);
        b.ror(0.11, 0.15, 1.3, 5, JERN, x, y + 0.7, z);
        b.ror(s, s * 0.45, 0.42, 8, JERN, x, y + 1.45, z);
        b.ror(s * 0.86, s * 0.86, 0.08, 8, GLASS.gull[2], x, y + 1.63, z);
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            b.kjegle(0.08, 0.5, 4, JERN, x + Math.sin(a) * s, y + 1.85, z + Math.cos(a) * s);
        }
        this.baal.push(new Ildsted(x + BYMIDT.x, y + 2, z + BYMIDT.z, 0.55 + s * 0.5, 0.34));
        this.glo.push({ x, y: y + 2.1, z, f: GLASS.gull[1] });
        this.vegg(x, z, s * 1.7, s * 1.7, 0, y - 0.5, y + 1.7, { rund: true });
    }
    private hvitlok(b: Bygg, a: V3, c: V3) {
        let f = a;
        for (let i = 1; i <= 9; i++) {
            const p = heng(a, c, 1.2, i / 9);
            stang(b, f, p, 0.035, 0.035, '#8a7a58', 3);
            f = p;
            if (i === 9) break;
            for (const d of [0, 0.24])
                ball(
                    b,
                    0.17 - d * 0.15,
                    '#e4dccb',
                    p[0] + d * 0.4,
                    p[1] - 0.14 - d,
                    p[2],
                    0,
                    0,
                    0,
                    1,
                    0
                );
        }
    }
    /** En sekskantet kiste. I de åpne har folk plantet roser. */
    private kiste(
        b: Bygg,
        x: number,
        z: number,
        r: number,
        roser: boolean,
        y = this.bakke(x, z) + 0.07
    ) {
        const c = Math.cos(r),
            s = Math.sin(r),
            P = (dx: number, dz: number): [number, number] => [
                x + dx * c + dz * s,
                z - dx * s + dz * c,
            ],
            HJORNER: [number, number][] = [
                [-0.36, -1.1],
                [0.36, -1.1],
                [0.6, -0.45],
                [0.33, 1.15],
                [-0.33, 1.15],
                [-0.6, -0.45],
            ];
        for (let i = 0; i < 6; i++) {
            const [a, e] = [HJORNER[i], HJORNER[(i + 1) % 6]],
                [m, n] = P((a[0] + e[0]) / 2, (a[1] + e[1]) / 2);
            b.boks(
                0.1,
                0.62,
                Math.hypot(e[0] - a[0], e[1] - a[1]) + 0.08,
                TRE,
                m,
                y + 0.31,
                n,
                0,
                r + Math.atan2(e[0] - a[0], e[1] - a[1])
            );
        }
        b.boks(0.72, 0.1, 2.2, roser ? '#33402f' : '#5a2430', x, y + (roser ? 0.5 : 0.12), z, 0, r);
        if (roser)
            for (let i = 0; i < 11; i++) {
                const [m, n] = P((this.r() - 0.5) * 0.7, (i / 10 - 0.5) * 1.9);
                ball(
                    b,
                    0.15,
                    i % 3 ? '#a8323c' : '#4a6a3e',
                    m,
                    y + 0.62 + this.r() * 0.2,
                    n,
                    0,
                    0,
                    0,
                    1,
                    0
                );
            }
        else {
            // Lokket er vippet av og ligger på skrå.
            const [m, n] = P(0.95, 0.1);
            b.boks(0.9, 0.08, 2.25, '#4a3436', m, y + 0.34, n, 0, r + 0.1, -0.62);
        }
        this.vegg(x, z, 1.2, 2.4, r, y - 0.4, y + 0.55);
    }
    private sperring(b: Bygg, x: number, z: number, r: number) {
        const y = this.bakke(x, z),
            c = Math.cos(r),
            s = Math.sin(r);
        stang(
            b,
            [x - s * 1.7, y + 0.65, z - c * 1.7],
            [x + s * 1.7, y + 0.65, z + c * 1.7],
            0.15,
            0.15,
            PLANKE,
            5
        );
        for (let i = 0; i < 7; i++) {
            const t = (i / 6 - 0.5) * 3,
                k = i % 2 ? 1 : -1,
                [m, n] = [x + s * t, z + c * t];
            stang(
                b,
                [m - c * k * 0.65, y, n + s * k * 0.65],
                [m + c * k * 0.55, y + 1.6, n - s * k * 0.55],
                0.1,
                0.02,
                i % 3 ? PLANKE : TRE,
                4
            );
        }
        this.vegg(x, z, 1, 3.5, r, y - 0.4, y + 1.1);
    }
    /** En kjetting med jernlykter. */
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
            stang(b, f, p, 0.05, 0.05, JERN, 3);
            f = p;
            if (i > n) break;
            const farge = farger[Math.floor(this.r() * farger.length)];
            papirlykt(b, p[0], p[1], p[2], s * (0.8 + this.r() * 0.5), farge);
            this.lys(p[0], p[1] - s, p[2], farge);
        }
    }

    /** Døde trær i kasser av stein. Noen har hengt en lykt eller to i greinene, og plantet roser under. */
    private lyktetraer() {
        const b = ny(),
            r = this.r;
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + 0.62,
                [x, z] = paaTorget(a, 23),
                y = this.y0;
            b.ror(1.7, 1.85, 0.55, 8, STEIN, x, y + 0.27, z);
            b.ror(1.4, 1.4, 0.14, 8, '#33402f', x, y + 0.56, z);
            for (let k = 0; k < 9; k++) {
                const q = r() * 6.3;
                ball(
                    b,
                    0.17,
                    k % 3 ? '#a8323c' : '#4a6a3e',
                    x + Math.sin(q) * 1.1,
                    y + 0.72,
                    z + Math.cos(q) * 1.1,
                    0,
                    0,
                    0,
                    1,
                    0
                );
            }
            const m: V3 = [x + 0.35, y + 2.6, z - 0.25],
                t: V3 = [x - 0.25, y + 4.6, z + 0.3];
            stang(b, [x, y + 0.4, z], m, 0.42, 0.26, TRE, 6);
            stang(b, m, t, 0.27, 0.16, TRE, 6);
            for (let k = 0; k < 8; k++) {
                const q = (k / 8) * Math.PI * 2 + r(),
                    ut = 1.4 + r() * 1.3,
                    fra: V3 = k % 2 ? m : t,
                    p: V3 = [
                        fra[0] + Math.sin(q) * ut * 0.6,
                        fra[1] + 0.7 + r() * 0.5,
                        fra[2] + Math.cos(q) * ut * 0.6,
                    ],
                    e: V3 = [
                        fra[0] + Math.sin(q + 0.3) * ut * 1.2,
                        p[1] + 0.2 + r() * 1.1,
                        fra[2] + Math.cos(q + 0.3) * ut * 1.2,
                    ];
                stang(b, fra, p, 0.14, 0.08, TRE, 4);
                stang(b, p, e, 0.08, 0.02, TRE, 4);
                if (k % 4 === i % 4) {
                    papirlykt(b, p[0], p[1] - 0.05, p[2], 0.6, GLASS.gull[1]);
                    this.lys(p[0], p[1] - 0.6, p[2], GLASS.gull[1], k < 4);
                }
            }
            this.vegg(x, z, 3.6, 3.6, 0, y - 0.5, y + 0.6, { rund: true });
            this.vegg(x, z, 0.8, 0.8, 0, y, y + 4, { rund: true });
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
            b.boks(bi, 0.12, 0.6, RUST, bx, y - 0.02, bz, 0, a1);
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
                b.kjegle(0.5, 0.45, 4, SKIFER, x, this.y0 + 2.8, z, 0, r + Math.PI / 4);
                this.vegg(x, z, 0.4, 0.4, r, this.y0, this.y0 + 2.6);
                this.lys(x, this.y0 + 2.3, z, GLASS.gull[1], true);
            }
        }
    }

    /* ---------- det som henger over torget ---------- */
    private topper: V3[] = [];
    /** Tre tårn holder kjettingene. Det fjerde festet er selve katedralen, og den kjettingen er røket. */
    private taarnene() {
        const b = ny();
        for (const [i, a] of LYKTETAARN.entries()) {
            const [x, z] = paaTorget(a, 51.5),
                h = 31 + (i % 2) * 5,
                g = this.bakke(x, z) - 1,
                y = g + h;
            kloss4(b, [5.8, 5.8], [3.6, 3.6], h, i % 2 ? '#5c5866' : '#655a62', x, g, z, a);
            for (const p of [-1, 1])
                for (const q of [-1, 1]) {
                    const dx = p * Math.cos(a) + q * Math.sin(a),
                        dz = q * Math.cos(a) - p * Math.sin(a);
                    stang(
                        b,
                        [x + dx * 3, g, z + dz * 3],
                        [x + dx * 1.9, y, z + dz * 1.9],
                        0.55,
                        0.4,
                        MORK,
                        4
                    );
                    kloss4(
                        b,
                        [1, 1],
                        [0.05, 0.05],
                        3.6,
                        SKIFER,
                        x + dx * 1.95,
                        y,
                        z + dz * 1.95,
                        a
                    );
                }
            for (const t of [0.4, 0.62, 0.84]) {
                const w = 5.8 - 2.2 * t;
                b.boks(w + 0.5, 0.5, w + 0.5, MORK, x, g + h * t, z, 0, a);
                for (let k = 0; k < 4; k++) {
                    const q = a + (k * Math.PI) / 2,
                        px = x + Math.sin(q) * (w / 2 - 0.05),
                        pz = z + Math.cos(q) * (w / 2 - 0.05),
                        f = (k + i + Math.round(t * 5)) % 3 === 0 ? GLASS.gull[1] : '#15151c';
                    b.boks(0.8, 2.2, 0.2, f, px, g + h * t + 2.2, pz, 0, q);
                    b.boks(0.57, 0.57, 0.2, f, px, g + h * t + 3.3, pz, 0, q, Math.PI / 4);
                }
            }
            b.boks(4.8, 0.6, 4.8, MORK, x, y, z, 0, a);
            kloss4(b, [4.6, 4.6], [0.1, 0.1], 13, SKIFER, x, y + 0.3, z, a);
            b.kjegle(0.2, 2.4, 4, JERN, x, y + 14, z);
            const [ax, az] = paaTorget(a, 48.2);
            gargoyle(b, ax, y - 1.2, az, a + Math.PI, 2);
            this.topper.push([ax, y - 0.6, az]);
        }
        this.modell(b);
    }
    private kjetting(b: Bygg, a: V3, c: V3, sig: number, n: number) {
        let f = a;
        for (let i = 1; i <= n; i++) {
            const q = heng(a, c, sig, i / n);
            stang(b, f, q, i % 2 ? 0.26 : 0.12, i % 2 ? 0.26 : 0.12, JERN, 4);
            f = q;
        }
    }
    /** Kongens krone, stor som et hus. Den henger skjevt, for en av kjettingene røk. Nå brenner lysene til folket på den. */
    private hjertelykta() {
        const b = ny(),
            { x, z } = TORG,
            y = this.y0 + KRONE,
            R = 9.5,
            N = 24,
            // Alt på krona er litt på skrå, lavest mot katedralen.
            SKRAA = 0.13,
            mot = 5.24,
            p = (a: number, r: number, h: number): V3 => [
                x + Math.sin(a) * r,
                y + h - Math.cos(a - mot) * r * SKRAA,
                z + Math.cos(a) * r,
            ];
        for (let k = 0; k < N; k++) {
            const a0 = (k / N) * Math.PI * 2,
                a1 = ((k + 1) / N) * Math.PI * 2,
                m = (a0 + a1) / 2,
                felt = (r0: number, h0: number, r1: number, h1: number, f: string) => {
                    const q = [p(a0, r0, h0), p(a1, r0, h0), p(a1, r1, h1), p(a0, r1, h1)],
                        g = new T.BufferGeometry(),
                        t = [q[0], q[1], q[2], q[0], q[2], q[3]];
                    g.setAttribute(
                        'position',
                        new T.Float32BufferAttribute([...t.flat(), ...[...t].reverse().flat()], 3)
                    );
                    g.computeVertexNormals();
                    b.legg(g, f);
                };
            // Ringen, med kanter av gammelt gull som er slitt av.
            felt(R - 0.5, -1.7, R, 1.3, '%#4a4038');
            stang(
                b,
                p(a0, R - 0.5, -1.7),
                p(a1, R - 0.5, -1.7),
                0.3,
                0.3,
                k % 5 === 2 ? RUST : GULL,
                5
            );
            stang(b, p(a0, R, 1.3), p(a1, R, 1.3), 0.26, 0.26, k % 7 === 3 ? RUST : GULL, 5);
            // Store steiner i ringen. Noen er brutt ut.
            if (k % 2 === 0) {
                const [gx, gy, gz] = p(a0, R + 0.02, -0.2);
                b.boks(1.15, 1.15, 0.5, GULL, gx, gy, gz, 0, a0, Math.PI / 4);
                b.boks(
                    0.8,
                    0.8,
                    0.7,
                    k % 6 === 4 ? '#17151c' : '*#8c1a22',
                    gx,
                    gy,
                    gz,
                    0,
                    a0,
                    Math.PI / 4
                );
            }
            // Taggene: annenhver høy og lav, og tre av dem er knekt.
            const hoy = k % 4 === 0,
                knekt = k === 5 || k === 12 || k === 13;
            if (k % 2 === 0) {
                const h = knekt || k === 12 ? 1.8 : hoy ? 6.8 : 3.9,
                    u = (Math.PI * 2) / N,
                    w = hoy ? 0.85 : 0.6;
                for (const s of [-1, 1]) {
                    stang(
                        b,
                        p(a0 + s * u * w, R, 1.3),
                        p(a0, R + (hoy ? 1.1 : 0.7), 1.3 + h),
                        0.3,
                        0.14,
                        GULL,
                        5
                    );
                }
                stang(
                    b,
                    p(a0, R, 1.3),
                    p(a0, R + (hoy ? 1.1 : 0.7), 1.3 + h),
                    0.34,
                    0.12,
                    '%#4a4038',
                    4
                );
                if (k !== 12) {
                    const [tx, ty, tz] = p(a0, R + (hoy ? 1.1 : 0.7), 1.6 + h);
                    ball(b, hoy ? 0.55 : 0.36, GULL, tx, ty, tz, 0, 0, 0, 1, 1);
                }
            }
            // Stearinlys på kanten, i alle lengder, med voks som har rent.
            for (const [q, r] of [
                [m, R + 0.75],
                [a0 + 0.06, R - 1.1],
            ]) {
                const h = 0.8 + this.r() * 1.3,
                    [lx, ly, lz] = p(q, r, -0.2);
                b.ror(0.5, 0.3, 0.2, 6, JERN, lx, ly, lz);
                b.ror(0.19, 0.27, h, 6, '#e6dcc4', lx, ly + h / 2, lz);
                b.kjegle(0.2, 0.75, 5, FLAMME, lx, ly + h + 0.42, lz);
                if (r > R) this.lys(lx, ly + h + 0.4, lz, GLASS.gull[1]);
            }
        }
        // Et kryss av bjelker inni, med en stor bolle av ild i midten.
        for (let k = 0; k < 4; k++) {
            const a = mot + (k * Math.PI) / 2;
            stang(b, p(a, 0, -1), p(a, R - 0.4, -0.4), 0.34, 0.3, JERN, 5);
        }
        const [mx, my, mz] = p(0, 0, 0);
        dreid(
            b,
            [
                [0, -2.8],
                [0.5, -2.3],
                [1.4, -1.7],
                [2.3, -0.6],
                [2.5, 0],
            ],
            10,
            JERN,
            mx,
            my,
            mz
        );
        b.ror(2.2, 2.2, 0.1, 10, GLASS.gull[1], mx, my - 0.1, mz);
        this.baal.push(new Ildsted(mx + BYMIDT.x, my + 0.8, mz + BYMIDT.z, 2.6, 0.7));
        // Tre kjettinger holder. Den fjerde henger ned fra katedralen.
        for (const [i, t] of this.topper.entries())
            this.kjetting(b, t, p(LYKTETAARN[i], R - 0.2, 1.6), 2.4, 13);
        const [kx, kz] = paaTorget(mot - 0.16, 41);
        this.kjetting(b, [kx, this.y0 + 30, kz], [kx + 0.3, this.y0 + 9.5, kz + 0.2], 0, 11);
        const ende = p(mot, R, 0.5);
        this.kjetting(b, ende, [ende[0] + 0.6, ende[1] - 7, ende[2] + 0.4], 0, 5);
        this.modell(b);
        this.store.push({ p: new T.Vector3(x + BYMIDT.x, y + 0.5, z + BYMIDT.z), s: 30 });
        for (const [dx, dz] of [
            [0, 0],
            [9, 5],
            [-9, 5],
            [0, -10],
        ])
            this.lykter.push(new T.Vector3(x + dx + BYMIDT.x, this.y0 + 7, z + dz + BYMIDT.z));
        const [rx, rz] = paaTorget(KATEDRAL.a, KATEDRAL.r - 1);
        this.store.push({ p: new T.Vector3(rx + BYMIDT.x, this.y0 + 15.5, rz + BYMIDT.z), s: 15 });
        this.statuen();
    }
    /** Hodet til kongen i stein: lukkede øyne, spisse ører og to tenner. */
    private kongehode() {
        const h = ny();
        ball(h, 1.7, LYS, 0, 0, 0, 0, 0, 0, [0.86, 1.18, 1], 2);
        kloss4(h, [0.95, 0.9], [2.2, 2.1], 1.5, LYS, 0, -2.35, 0.35);
        kloss4(h, [0.75, 1], [0.34, 0.5], 1.5, LYS, 0, -0.6, 1.72);
        for (const k of [-1, 1]) {
            h.boks(0.8, 0.34, 0.3, '#3a3540', k * 0.62, 0.32, 1.6, 0, k * 0.34, k * -0.1);
            h.boks(0.7, 0.1, 0.34, LYS, k * 0.62, 0.22, 1.66, 0, k * 0.34, k * -0.1);
            h.boks(0.95, 0.3, 0.55, LYS, k * 0.62, 0.68, 1.62, 0, k * 0.34, k * -0.28);
            kloss4(h, [0.3, 0.8], [0.05, 0.12], 1.9, LYS, k * 1.5, -0.1, -0.1, k * 0.3);
            // To spisse tenner.
            h.kjegle(0.15, 0.62, 4, '#efe8da', k * 0.36, -1.42, 1.72, Math.PI);
        }
        h.boks(1.25, 0.2, 0.3, '#221e28', 0, -1.08, 1.6);
        h.ror(1.62, 1.66, 0.4, 12, RUST, 0, 1.15, 0);
        return h;
    }
    /** Under krona sto kongen i stein. Nå er bare støvlene igjen på sokkelen, og hodet ligger på torget. */
    private statuen() {
        const b = ny(),
            { x, z } = TORG,
            y = this.y0,
            fram = PARADEN[1],
            r = Math.atan2(fram[0] - x, fram[1] - z);
        for (const [w, h, o] of [
            [6.4, 0.45, 0],
            [5.2, 0.45, 0.45],
            [3.8, 2.6, 0.9],
        ])
            b.boks(w, h, w, o ? STEIN : MORK, x, y + o + h / 2, z, 0, r);
        b.boks(4.3, 0.4, 4.3, MORK, x, y + 3.6, z, 0, r);
        this.flate(x, z, y + 0.45, 6.4, 6.4, r);
        this.flate(x, z, y + 0.9, 5.2, 5.2, r);
        this.vegg(x, z, 3.9, 3.9, r, y, y + 3.8);
        const c = Math.cos(r),
            s = Math.sin(r);
        for (const k of [-1, 1]) {
            const [fx, fz] = [x + k * 0.85 * c, z - k * 0.85 * s];
            kloss4(b, [1, 1.3], [0.85, 0.9], k < 0 ? 2.5 : 1.6, LYS, fx, y + 3.8, fz, r);
            b.boks(0.95, 0.6, 1.9, LYS, fx + s * 0.45, y + 4.1, fz + c * 0.45, 0, r);
            // Bruddet er taggete.
            for (let i = 0; i < 3; i++)
                kloss4(
                    b,
                    [0.4, 0.5],
                    [0.05, 0.1],
                    0.4 + i * 0.25,
                    LYS,
                    fx + (i - 1) * 0.28 * c,
                    y + (k < 0 ? 6.2 : 5.3),
                    fz - (i - 1) * 0.28 * s,
                    r
                );
        }
        // Fanen til folket er plantet mellom støvlene.
        stang(b, [x, y + 3.8, z], [x + 0.25, y + 10, z + 0.1], 0.12, 0.08, PLANKE, 5);
        fane(b, x + 0.25 + s * 0.12, y + 9.7, z + c * 0.12, r, 2, 3.6);
        // Lys som folk har satt på trinnene.
        for (let i = 0; i < 22; i++) {
            const a = (i / 22) * Math.PI * 2 + this.r() * 0.2,
                q = 2.75 + (i % 2) * 0.35,
                h = 0.2 + this.r() * 0.35,
                [lx, lz] = [x + Math.sin(a) * q, z + Math.cos(a) * q];
            b.ror(0.08, 0.1, h, 5, '#e6dcc4', lx, y + 0.9 + h / 2, lz);
            b.kjegle(0.07, 0.24, 4, FLAMME, lx, y + 1 + h, lz);
        }
        this.lys(x + s * 3, y + 1.6, z + c * 3, GLASS.gull[1], true);
        // Hodet, større enn en mann: kinnbein, lukkede øyne, spisse ører og en merket ring der krona satt.
        const h = this.kongehode();
        const v = r + 0.75,
            [hx, hz] = [x + Math.sin(v) * 8.4, z + Math.cos(v) * 8.4],
            m = new T.Matrix4().compose(
                new T.Vector3(hx, y + 1.6, hz),
                new T.Quaternion().setFromEuler(new T.Euler(-0.3, r - 0.1, 0.75, 'YXZ')),
                new T.Vector3(1.4, 1.4, 1.4)
            );
        b.ferdig(h, m);
        this.vegg(hx, hz, 3.9, 3.9, 0, y - 1, y + 2.6, { rund: true, glatt: true });
        // Hånda ligger et stykke unna, og biter av kappa.
        const w = r + 2.5,
            [px, pz] = [x + Math.sin(w) * 9.5, z + Math.cos(w) * 9.5];
        stang(b, [px - 1.6, y + 0.45, pz], [px + 0.6, y + 0.6, pz + 0.3], 0.62, 0.42, LYS, 7);
        b.boks(1, 0.45, 1, LYS, px + 1, y + 0.6, pz + 0.35, 0, 0.1);
        for (let i = 0; i < 4; i++)
            stang(
                b,
                [px + 1.4, y + 0.65, pz - 0.05 + i * 0.25],
                [px + 2.3, y + 0.35 + (i % 2) * 0.3, pz - 0.25 + i * 0.35],
                0.13,
                0.09,
                LYS,
                5
            );
        this.vegg(px + 0.2, pz + 0.2, 4, 1.3, 0, y - 1, y + 0.9);
        // Åpne kister og ildfat rundt på torget.
        for (const [a, q, d, roser] of [
            [0.35, 19, 0.4, 1],
            [0.5, 20.6, 0.7, 0],
            [3.3, 19, 1.9, 1],
            [4.75, 27, 0.1, 1],
            [4.9, 28.4, -0.2, 0],
        ]) {
            const [kx, kz] = paaTorget(a, q);
            this.kiste(b, kx, kz, d, !!roser, y + 0.05);
        }
        for (let i = 0; i < 6; i++) {
            const [ix, iz] = paaTorget((i / 6) * Math.PI * 2 + 0.1, 14.5);
            this.ildfat(b, ix, iz, 0.85, y);
        }
        this.modell(b);
    }

    /* ---------- porten ---------- */
    /** To steinkonger med vinger voktet porten. Den ene er knust, og den andre bærer nå ei lykt for folket. */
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
            const [x, , z] = P(k * 8, 0, 0),
                hel = k < 0;
            dreid(
                b,
                hel
                    ? [
                          [3.1, -1.5],
                          [3, 0.4],
                          [2.3, 5],
                          [1.9, 10],
                          [2.3, 12.6],
                          [1.7, 14],
                          [0.7, 14.9],
                      ]
                    : [
                          [3.1, -1.5],
                          [3, 0.4],
                          [2.3, 5],
                          [1.95, 9.2],
                          [1.3, 9.6],
                          [0, 9.3],
                      ],
                12,
                STEIN,
                x,
                g,
                z
            );
            for (let i = 0; i < 9; i++) {
                const a = (i / 9) * Math.PI * 2;
                stang(
                    b,
                    [x + Math.sin(a) * 3, g - 0.5, z + Math.cos(a) * 3],
                    [
                        x + Math.sin(a) * 1.85,
                        g + (hel ? 10.5 : 8 + (i % 3) * 0.8),
                        z + Math.cos(a) * 1.85,
                    ],
                    0.42,
                    0.16,
                    MORK,
                    5
                );
            }
            this.vegg(x, z, 5.6, 5.6, 0, g - 1, g + 12, { rund: true, glatt: true });
            const v = ny();
            if (hel) {
                vinge(v, 0.6, 0, 0, 1, 7.6, MORK);
                vinge(v, -0.6, 0, 0, -1, 7.6, MORK);
            } else {
                // Av vingene er det bare en stump igjen.
                vinge(v, 0.6, 0, 0, 1, 6.4, MORK, 1);
            }
            b.del(v, ...P(k * 8, hel ? 11.2 : 7.6, -1.5), q.r);
        }
        // Hodet med hette og krone. Under hetta er det bare mørke.
        const [hx, hy, hz] = P(-7.7, 15.9, 0.5);
        ball(b, 1.75, STEIN, hx, hy, hz, 0.25, q.r, 0.12, [1, 1.22, 1.08], 3);
        const [mx, my, mz] = P(-7.55, 15.65, 1.25);
        ball(b, 1.3, '#121017', mx, my, mz, 0, q.r, 0, [0.92, 1.12, 0.9], 3);
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2,
                [tx, ty, tz] = P(-7.7 + Math.sin(a) * 1.35, 17.1, 0.4 + Math.cos(a) * 1.35);
            b.kjegle(0.42, 1.7, 4, RUST, tx, ty + 0.5, tz, 0, q.r);
        }
        // Den ene armen rekker ut over veien og holder kjettingen med lykta.
        for (const dz of [-0.7, 0.7]) {
            const albue = P(-4.7, 13.6, dz + 0.5),
                haand = P(-1.6, 14.6, dz * 0.4 + 0.3);
            stang(b, P(-7, 12.8, dz), albue, 0.95, 0.75, STEIN, 7);
            stang(b, albue, haand, 0.95, 0.34, STEIN, 7);
        }
        ball(b, 0.62, LYS, ...P(-1.4, 14.6, 0.3), 0, 0, 0, 1, 1);
        const [lx, , lz] = P(-1.2, 0, 0.3),
            y = g + 14.4;
        this.kjetting(b, [lx, y, lz], [lx, y - 2.6, lz], 0, 4);
        const L = y - 6;
        b.ror(1.25, 0.95, 3, 6, GLASS.gull[1], lx, L + 1.5, lz, 0, q.r);
        for (let i = 0; i < 8; i++) {
            const a = q.r + (i / 8) * Math.PI * 2;
            stang(
                b,
                [lx + Math.sin(a) * 1.05, L, lz + Math.cos(a) * 1.05],
                [lx + Math.sin(a) * 1.4, L + 3.1, lz + Math.cos(a) * 1.4],
                0.12,
                0.12,
                JERN,
                4
            );
        }
        b.kjegle(2, 1.6, 6, JERN, lx, L + 3.8, lz, 0, q.r);
        b.kjegle(1.1, 0.9, 6, JERN, lx, L - 0.4, lz, Math.PI, q.r);
        this.store.push({ p: new T.Vector3(lx + BYMIDT.x, L + 1.5, lz + BYMIDT.z), s: 12 });
        this.lykter.push(new T.Vector3(lx + BYMIDT.x, g + 5, lz + BYMIDT.z));
        // Hodet til den andre ligger ved siden av veien, med krona på.
        const [fx, , fz] = P(12.5, 0, 6);
        const falt = this.kongehode();
        for (let i = 0; i < 9; i++) {
            const a = (i / 9) * Math.PI * 2;
            falt.kjegle(0.4, 1.5, 4, RUST, Math.sin(a) * 1.45, 2, Math.cos(a) * 1.45);
        }
        b.ferdig(
            falt,
            new T.Matrix4().compose(
                new T.Vector3(fx, this.bakke(fx, fz) + 1.2, fz),
                new T.Quaternion().setFromEuler(new T.Euler(-0.25, q.r - 0.35, -0.7, 'YXZ')),
                new T.Vector3(1.25, 1.25, 1.25)
            )
        );
        this.vegg(fx, fz, 3.6, 3.6, 0, g - 2, g + 2.4, { rund: true, glatt: true });
        // De store dørene ble slått inn. Den ene henger skjevt, den andre ligger på bakken.
        const dor = (d: Bygg) => {
            for (let i = 0; i < 5; i++)
                d.boks(0.92, 8 - (i % 2) * 0.7, 0.3, i % 2 ? TRE : '#403034', (i - 2) * 0.95, 4, 0);
            for (const h of [1.4, 5.8]) d.boks(4.9, 0.4, 0.4, JERN, 0, h, 0);
        };
        const d1 = ny();
        dor(d1);
        const [ax, , az] = P(-5.4, 0, -4.4);
        b.del(d1, ax, g - 0.2, az, q.r + Math.PI / 2 - 0.25);
        this.vegg(ax, az, 4.9, 0.6, q.r + Math.PI / 2 - 0.25, g - 1, g + 8);
        // Fanene til dem som tok byen tilbake, på tårnene ved porten.
        fane(b, ...P(5.6, 8.4, 2.7), q.r, 2.2, 5.2);
        for (const k of [-1, 1]) {
            const [ix, , iz] = P(k * 6.2, 0, 8);
            this.ildfat(b, ix, iz, 0.9);
        }
        this.modell(b);
        // Brystvern med tagger på muren nærmest porten.
        const t = ny();
        for (const k of [-1, 1])
            for (let i = 0; i < 9; i++) {
                const [wx, , wz] = P(k * (12 + i * 2.2), 0, -1.5);
                if ((i * 5 + (k > 0 ? 1 : 0)) % 7 === 3) continue;
                kloss4(t, [1.2, 1], [0.5, 0.5], 1.6, MORK, wx, this.bakke(wx, wz) + 6.2, wz, q.r);
            }
        this.modell(t, false);
    }

    /* ---------- lys og liv ---------- */
    /** Varmt lys fra krona på steinen under, med skyggene av ringen og taggene. */
    private lysskaar() {
        const c = document.createElement('canvas');
        c.width = c.height = 512;
        const p = c.getContext('2d')!;
        p.translate(256, 256);
        const varm = p.createRadialGradient(0, 0, 0, 0, 0, 256);
        varm.addColorStop(0, 'rgba(255,150,70,.8)');
        varm.addColorStop(0.3, 'rgba(255,135,60,.55)');
        varm.addColorStop(0.62, 'rgba(230,100,45,.24)');
        varm.addColorStop(1, 'rgba(200,70,40,0)');
        p.fillStyle = varm;
        p.fillRect(-256, -256, 512, 512);
        p.globalCompositeOperation = 'destination-out';
        p.strokeStyle = 'rgba(0,0,0,.5)';
        p.lineWidth = 14;
        p.filter = 'blur(5px)';
        p.beginPath();
        p.arc(0, 0, 118, 0, Math.PI * 2);
        p.stroke();
        for (let i = 0; i < 12; i++) {
            p.rotate(Math.PI / 6);
            p.beginPath();
            p.moveTo(-20, 122);
            p.lineTo(0, i % 2 ? 175 : 225);
            p.lineTo(20, 122);
            p.fillStyle = 'rgba(0,0,0,.45)';
            p.fill();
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
    /** Flaggermus rundt det høyeste tårnet på katedralen. De flakser, og kommer aldri ned. */
    private flaggermusene() {
        const g = new T.BufferGeometry();
        // To vinger av tre felt, med kroppen i midten.
        const v = [
            0, 0, 0.18, 0.5, 0.16, 0.12, 0, 0, -0.16, 0.5, 0.16, 0.12, 1, 0.02, 0.05, 0.45, 0.1,
            -0.22, 0, 0, -0.16, 0.5, 0.16, 0.12, 0.45, 0.1, -0.22,
        ];
        g.setAttribute(
            'position',
            new T.Float32BufferAttribute([...v, ...v.map((q, i) => (i % 3 ? q : -q))], 3)
        );
        const m = new T.InstancedMesh(
            g,
            new T.MeshBasicMaterial({ color: '#0d0b12', side: T.DoubleSide }),
            34
        );
        m.frustumCulled = false;
        this.gruppe.add(m);
        return m;
    }
    private M = new T.Matrix4();
    private Q = new T.Quaternion();
    private E = new T.Euler();
    private V = new T.Vector3();
    private S = new T.Vector3();
    steg() {
        const t = felles.tid.value,
            n = felles.natt.value;
        (this.skaar.material as T.MeshBasicMaterial).opacity =
            (0.72 + 0.05 * Math.sin(t * 5.1) + 0.04 * Math.sin(t * 8.3)) * n;
        const { M, Q, E, V, S, flaggermus: f } = this,
            [kx, kz] = paaTorget(KATEDRAL.a - 0.2, 48);
        for (let i = 0; i < f.count; i++) {
            const u = i * 2.399,
                stor = i % 4 === 0,
                fart = 0.22 + (i % 5) * 0.035,
                a = u + t * fart,
                r = stor ? 24 + (i % 7) * 3 : 8 + (i % 6) * 2.4,
                [mx, mz] = stor ? [TORG.x, TORG.z] : [kx, kz],
                slag = Math.sin(t * (8 + (i % 3)) + u);
            V.set(
                mx + Math.sin(a) * r,
                this.y0 + (stor ? 26 : 34) + (i % 8) * 1.7 + Math.sin(t * 0.7 + u) * 2,
                mz + Math.cos(a) * r
            );
            Q.setFromEuler(E.set(0, a + Math.PI / 2, 0.35));
            S.set(1.5, slag * 3.4, 1.6);
            f.setMatrixAt(i, M.compose(V, Q, S));
        }
        f.instanceMatrix.needsUpdate = true;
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
