// Stallen til Ragna: tre åpne båser ut mot torget, med høy, halvdører og vanntrau. Dyrene du eier, står her og
// ser ut når du kommer (se `Staldyr`). Eier du ingen ennå, står fjordhesten og kua der og venter på noen.

import { RIDEDYR, harDyr, type Ridedyrid } from '../regler/ridedyr';
import { klem, vinkel } from '../regler/tall';
import type { Spill } from '../spill';
import { fro, ny, tilf } from './bygg';
import { stang } from './former';
import { K, STEIN, STEIN2, TAKENE, TRE, TRE2, TRE3, lanterne, tak, type V3 } from './hus';
import { Kropping } from './ri';

/** Halve lengden, bak- og framkanten, høyden der taket begynner, og hvor høyt selve taket er. */
const L = 4.45,
    BAK = -2.75,
    FRAM = 1.9,
    TOPP = 3.05,
    TAK = 1.75,
    /** Midten av hver bås. */
    BAASER = [-2.95, 0, 2.95],
    HOY = ['#e8c868', '#d9b450', '#f2d67c'];
export const stallhus = () => {
    fro(311);
    const b = ny(),
        fin = K.fin,
        midt = (BAK + FRAM) / 2,
        d = FRAM - BAK;
    // Gulvet: heller foran, og halm innover i båsene.
    b.boks(L * 2, 0.1, d + 0.5, STEIN, 0, 0.03, midt + 0.1);
    for (const x of BAASER) b.boks(2.6, 0.08, d - 0.6, '#dcbc62', x, 0.1, midt - 0.1);
    if (fin)
        for (let i = 0; i < 46; i++) {
            const x = (tilf() - 0.5) * L * 1.9,
                z = BAK + 0.4 + tilf() * (d + 0.3),
                a = tilf() * 6.28;
            stang(
                b,
                [x, 0.13, z],
                [x + Math.sin(a) * 0.45, 0.16 + tilf() * 0.08, z + Math.cos(a) * 0.45],
                0.02,
                0.012,
                HOY[i % 3],
                3
            );
        }
    // Veggene er av liggende planker på en fot av stein.
    const vegg = (x: number, z: number, l: number, ry: number, h: number) => {
        const co = Math.cos(ry),
            si = Math.sin(ry);
        b.boks(l, 0.42, 0.34, STEIN2, x, 0.21, z, 0, ry);
        if (!fin) return void b.boks(l, h - 0.4, 0.16, TRE, x, 0.4 + (h - 0.4) / 2, z, 0, ry);
        const n = Math.round((h - 0.42) / 0.34);
        for (let i = 0; i < n; i++) {
            const f = [TRE, '#9b6a3c', '#b27d4b'][Math.floor(tilf() * 3)],
                ut = tilf() * 0.025;
            b.fas(0.03).boks(
                l - 0.02,
                (h - 0.42) / n - 0.02,
                0.14 + ut,
                f,
                x + si * ut,
                0.42 + ((i + 0.5) * (h - 0.42)) / n,
                z + co * ut,
                0,
                ry
            );
        }
        b.fas(0);
    };
    vegg(0, BAK + 0.1, L * 2, 0, TOPP);
    for (const s of [-1, 1]) vegg(s * (L - 0.1), midt, d - 0.2, Math.PI / 2, TOPP);
    // Skilleveggene er lavere, så dyrene kan hilse på hverandre.
    for (const s of [-1, 1]) {
        const x = s * 1.47;
        b.boks(0.12, 1.25, d - 0.5, '#9b6a3c', x, 0.72, midt - 0.1);
        b.fas(0.04)
            .boks(0.2, 0.14, d - 0.4, TRE2, x, 1.38, midt - 0.1)
            .fas(0);
    }
    // Stolpene foran, med skråbånd opp til bjelken.
    for (const x of [-L + 0.12, -1.47, 1.47, L - 0.12]) {
        b.fas(0.04).boks(0.26, TOPP, 0.26, TRE2, x, TOPP / 2, FRAM);
        b.boks(0.38, 0.28, 0.38, STEIN, x, 0.14, FRAM).fas(0);
        if (fin)
            for (const s of [-1, 1])
                if (Math.abs(x + s * 0.6) < L)
                    stang(
                        b,
                        [x, TOPP - 0.75, FRAM],
                        [x + s * 0.62, TOPP - 0.1, FRAM],
                        0.07,
                        0.07,
                        TRE2,
                        5
                    );
    }
    b.fas(0.05)
        .boks(L * 2 + 0.3, 0.28, 0.3, TRE2, 0, TOPP - 0.02, FRAM)
        .fas(0);
    // Halvdørene. Dyrene ser ut over dem.
    for (const x of BAASER) {
        for (const y of [0.38, 0.72, 1.02])
            b.fas(0.03).boks(2.62, 0.2, 0.08, y > 1 ? TRE2 : '#b5814e', x, y, FRAM + 0.02);
        for (const s of [-1, 1]) b.boks(0.12, 1.0, 0.12, TRE2, x + s * 1.2, 0.6, FRAM + 0.05);
        b.fas(0);
        if (!fin) continue;
        // Et kryss i døra, og en hestesko i midten.
        for (const s of [-1, 1])
            stang(
                b,
                [x - s * 1.12, 0.36, FRAM + 0.1],
                [x + s * 1.12, 0.96, FRAM + 0.1],
                0.045,
                0.045,
                TRE3,
                4
            );
        const v: V3[] = [-1, -0.5, 0, 0.5, 1].map((t) => [
            x + Math.sin(t * 2.3) * 0.13,
            0.7 - Math.cos(t * 2.3) * 0.15,
            FRAM + 0.16,
        ]);
        for (let i = 1; i < 5; i++) stang(b, v[i - 1], v[i], 0.028, 0.028, '#8f93a5', 5);
    }
    // Høy bakerst i hver bås.
    for (const x of BAASER) {
        b.kule(0.62, HOY[0], x + 0.5, 0.32, BAK + 0.75, 0, 0, 0, [1.4, 0.75, 0.7], fin ? 1 : 0);
        if (fin) b.kule(0.4, HOY[1], x - 0.2, 0.28, BAK + 0.62, 0, 0, 0, [1.4, 0.7, 0.8], 1);
    }
    // Trauet med vann, og ei bøtte med gulrøtter ved Ragna.
    b.fas(0.03).boks(1.5, 0.42, 0.55, TRE2, 1.5, 0.27, FRAM + 0.62);
    b.boks(1.32, 0.04, 0.38, '#7fd0e0', 1.5, 0.47, FRAM + 0.62).fas(0);
    b.ror(0.2, 0.16, 0.32, 9, '#a97c4c', -2.45, 0.16, FRAM + 0.55);
    if (fin)
        for (let i = 0; i < 6; i++)
            b.kjegle(
                0.05,
                0.3,
                6,
                '#f08a34',
                -2.45 + Math.sin(i * 2.3) * 0.09,
                0.4,
                FRAM + 0.55 + Math.cos(i * 2.3) * 0.09,
                Math.PI + Math.cos(i) * 0.3,
                0,
                Math.sin(i) * 0.3
            );
    // Gavlene er kledd med stående planker.
    const n = fin ? 9 : 3;
    for (const s of [-1, 1])
        for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n,
                h = TAK * (1 - Math.abs(t * 2 - 1)) * 0.86 + 0.16;
            b.boks(
                0.1,
                h,
                d / n - 0.02,
                i % 2 ? TRE : '#9b6a3c',
                s * (L - 0.1),
                TOPP + h / 2 - 0.06,
                BAK + t * d
            );
        }
    tak(b, { l: L * 2 + 0.9, b: d + 1.5, h: TAK, y: TOPP + 0.02, z: midt, f: TAKENE.straa });
    lanterne(b, -1.47, 2.1, FRAM + 0.13, 0);
    lanterne(b, 1.47, 2.1, FRAM + 0.13, 0);
    return b.geo(0.2);
};
/** Lyktene, det du støter borti, og taket du kan gå på. Alt i stallens egne mål. */
export const STALL = {
    lykter: [
        [-1.47, 2.1, FRAM + 0.5],
        [1.47, 2.1, FRAM + 0.5],
    ] as V3[],
    boks: { l: L * 2, b: FRAM - BAK, z: (BAK + FRAM) / 2, topp: TOPP + TAK },
    tak: [1, -1].map((s) => ({
        x: 0,
        z: (BAK + FRAM) / 2 + (s * (FRAM - BAK + 1.5)) / 4,
        r: s > 0 ? 0 : Math.PI,
        hl: L + 0.45,
        hb: (FRAM - BAK + 1.5) / 4,
        y: TOPP + 0.02 + TAK,
        stig: -TAK,
    })),
};

/** Dyrene som står i båsene. */
export class Staldyr {
    private s: Spill;
    private plass: { x: number; z: number; r: number };
    private dyr: (Kropping & { f: number })[] = [];
    private hvem = '';
    constructor(s: Spill, plass: { x: number; z: number; r: number }) {
        this.s = s;
        this.plass = plass;
    }
    /** De tre du fikk sist, unntatt det du har ute. Mangler det noen, står hesten og kua der. */
    private velg(): Ridedyrid[] {
        const { sp } = this.s,
            { ute } = this.s.funn.dyr.ri,
            mine = Object.keys(sp.gjort)
                .filter((k) => k.startsWith('dyr:'))
                .map((k) => k.slice(4) as Ridedyrid)
                .filter((id) => id in RIDEDYR && harDyr(sp, id) && id !== ute)
                .slice(-3);
        for (const id of ['hest', 'ku'] as Ridedyrid[])
            if (mine.length < 2 && !harDyr(sp, id)) mine.push(id);
        return mine;
    }
    tegn(dt: number) {
        const { s, plass: p } = this,
            j = s.jeg,
            a = Math.hypot(j.x - p.x, j.z - p.z);
        if (a > 62 || s.hule) return;
        const l = this.velg(),
            hvem = l.join();
        if (hvem !== this.hvem) {
            this.hvem = hvem;
            this.dyr = l.map((id, i) => {
                const k = Object.assign(new Kropping(id, null), { f: i * 2.1 }),
                    bx = BAASER[[1, 0, 2][i]],
                    z = 0.1;
                k.x = p.x + Math.cos(p.r) * bx + Math.sin(p.r) * z;
                k.z = p.z - Math.sin(p.r) * bx + Math.cos(p.r) * z;
                k.y = s.gulv(k.x, k.z) + 0.12;
                k.r = p.r;
                return k;
            });
        }
        for (const k of this.dyr) {
            k.f += dt;
            // De ser på deg når du er nær, og tygger høy når du ikke er det.
            const ser = klem(vinkel(k.r, Math.atan2(j.x - k.x, j.z - k.z)), -0.7, 0.7);
            k.ser = a < 14 ? ser : 0.3 * Math.sin(k.f * 0.3);
            k.gress = a < 14 ? 0 : klem(Math.sin(k.f * 0.45) * 2, 0, 0.45);
            k.fart = 0;
            k.lev(dt, null);
            s.funn.dyr.ri.gjest(k);
        }
    }
}
