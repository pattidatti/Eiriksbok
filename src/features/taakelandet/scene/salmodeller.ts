// Salen, bisselet og dekkenet i fem trinn, sydd etter målene på hvert dyr (se `Rigg`). Dekkenet har fargen på
// klærne dine, metallet er det samme som på resten av utstyret ditt, og alt bøyer seg med dyret.

import * as T from 'three';
import { klem } from '../regler/tall';
import type { Ridedyrid } from '../regler/ridedyr';
import { METALL, type Trinn } from '../regler/ting';
import { fg, myk, slange, toner, type MykBygg, type P3 } from './funnmodeller';
import { Kropp, LEDD, finhet, leddform } from './dyrekropp';
import { rigg } from './ridedyrmodeller';

type Lister = { c: number[]; t: number[]; p: number[] };
const LAER = ['#8b6a4a', '#9a6238', '#7d4a2e', '#5f3a2b', '#3b2a30', '#2f3468'],
    LAER2 = ['#6d5038', '#6f4327', '#58321f', '#3f261e', '#241a20', '#1f2347'],
    /** Kanten på dekkenet. */
    KANT = ['#e9ddc4', '#efe2c4', '#f0dcb0', '#f3e6c8', '*#ff8a3c', '*#9fe0ff'];

/** Tøyet får fargen på klærne dine. `f` er hvor lyst det er på hvert sted. */
const toy = (b: MykBygg, g: T.BufferGeometry, f: (x: number, y: number, z: number) => number) => {
    const l = b as unknown as Lister,
        fra = l.t.length;
    b.legg(g, '!#ffffff');
    for (let i = fra; i < l.t.length; i++) {
        const k = f(l.p[i * 3], l.p[i * 3 + 1], l.p[i * 3 + 2]);
        for (let q = 0; q < 3; q++) l.c[i * 3 + q] = k;
    }
};

export const salform = (id: Ridedyrid, trinn: Trinn, fin: number) => {
    const r = rigg(id);
    finhet.v = fin;
    const b = myk(),
        k = r.kropp,
        h = r.hode,
        u = (z: number) => k.ved(z),
        s = r.sete,
        M = METALL[Math.max(2, trinn)],
        L = LAER[trinn],
        D = LAER2[trinn],
        kant = KANT[trinn],
        // Et bredt dyr får et bredere sete, men aldri bredere enn at du rekker rundt.
        [, , bred, dyp] = k.snitt(u(s)),
        b0 = klem(bred, 0.24, 0.36);
    const g = leddform(b, (del) => {
        /* dekkenet */
        const lang = [0.26, 0.3, 0.36, 0.44, 0.48, 0.52][trinn],
            ned = [0.36, 0.42, 0.5, 0.64, 0.7, 0.76][trinn] * (0.55 + bred * 1.25),
            foran = u(s + lang * 0.78),
            bak = u(s - lang * 1.05),
            hjorne = (t: number) => {
                // Runde hjørner, og en flik som er lengst bak på de fineste.
                const v = Math.min(t, 1 - t) * 5;
                return (0.86 + 0.14 * Math.min(1, v) ** 0.6) * (trinn > 2 ? 1.08 - t * 0.14 : 1);
            },
            brem = trinn > 2 ? 0.05 : 0.032,
            folder = trinn > 2 ? 0.016 : 0.006,
            du = u(s + brem) - u(s);
        // Kanten er et litt større teppe under det andre.
        const kantform = k.teppe(bak - du, foran + du, ned + brem, 0.014, 14, 18, folder, hjorne);
        b.legg(kantform, kant);
        toy(b, k.teppe(bak, foran, ned, 0.024, 14, 18, folder, hjorne), (_, y, z) =>
            trinn === 0
                ? // Ullteppet har striper.
                  0.78 + 0.24 * (Math.sin((z - s) * 48) > 0.2 ? 1 : 0)
                : 0.9 + 0.12 * klem((y - r.rygg + 0.5) * 2, 0, 1)
        );
        if (trinn > 2) {
            // En stripe langs kanten, og et merke på hver side.
            const [, y0, rx] = [0, k.snitt(u(s - lang * 0.62))[0], k.snitt(u(s - lang * 0.62))[2]];
            for (const q of [-1, 1]) {
                const x = q * (rx + 0.045),
                    z = s - lang * 0.66,
                    y = y0 - 0.02;
                if (trinn === 3)
                    b.legg(new T.TorusGeometry(0.062, 0.014, 5, 12), M, x, y, z, 0, Math.PI / 2);
                else
                    for (let i = 0; i < 4; i++)
                        b.legg(
                            new T.OctahedronGeometry(trinn > 4 ? 0.1 : 0.075, 0),
                            kant,
                            x,
                            y,
                            z,
                            (i * Math.PI) / 4,
                            0,
                            0,
                            [0.12, 1, 0.2]
                        );
            }
            // Dusker nederst på dekkenet.
            const n = Math.round(7 * Math.max(0.6, fin));
            for (let i = 0; i < n; i++) {
                const t = (i + 0.5) / n,
                    uu = bak + (foran - bak) * t,
                    [, , a, c] = k.snitt(uu),
                    e = (a + c) / 2,
                    l = (ned + brem) * hjorne(t),
                    rest = Math.max(0, l - e * 1.42),
                    v = Math.min(l, e * 1.42) / e;
                for (const q of [-1, 1]) {
                    const p = k.punkt(uu, q * v, 0.02);
                    b.kjegle(
                        0.022,
                        0.075,
                        5,
                        trinn > 3 ? kant : M,
                        p[0] + q * rest * 0.12,
                        p[1] - rest - 0.02,
                        p[2],
                        Math.PI
                    );
                }
            }
        }
        /* gjorden og remmene */
        const rem = (z: number, w: number, f: string, ut = 0.012, a0 = -Math.PI, a1 = Math.PI) =>
            b.legg(k.flate(u(z - w), u(z + w), a0, a1, ut, 1, 22), f);
        rem(s + 0.07, 0.028, D, 0.032);
        if (!trinn) return void 0;
        /* setet */
        const y = r.rygg + 0.028,
            hoy = trinn > 2 ? 0.2 : trinn > 1 ? 0.15 : 0.115,
            sete = new Kropp([
                [y + hoy * 0.95, s + 0.27, 0.035, 0.03],
                [y + hoy * 0.86, s + 0.235, b0 * 0.34, 0.052],
                [y + 0.062, s + 0.15, b0 * 0.5, 0.05],
                [y + 0.046, s, b0 * 0.64, 0.05],
                [y + 0.062, s - 0.14, b0 * 0.76, 0.055],
                [y + hoy * 0.8, s - 0.235, b0 * 0.7, 0.058],
                [y + hoy * 1.06, s - 0.275, b0 * 0.42, 0.03],
            ]);
        b.mal(sete.geo(13, 14), (_, yy) => toner(D, L, (yy - y - 0.02) * 11 + 0.35));
        // Sømmen langs kanten av setet.
        if (trinn > 1)
            b.legg(sete.flate(0.06, 0.94, 1.36, 1.6, 0.004, 10, 1), trinn > 3 ? kant : M);
        if (trinn > 1)
            b.legg(sete.flate(0.06, 0.94, -1.6, -1.36, 0.004, 10, 1), trinn > 3 ? kant : M);
        // Knappen foran, til å holde i.
        b.mal(
            new T.SphereGeometry(1, 8, 6),
            () => fg(trinn > 1 ? M : D),
            0,
            y + hoy * 1.08,
            s + 0.262,
            0,
            0,
            0,
            [0.036, 0.036, 0.036]
        );
        for (const q of [-1, 1]) {
            // Klaffene under beina dine, og stigbøylene.
            const klaff = k.flate(
                u(s - 0.12),
                u(s + 0.17),
                q * 0.32,
                q * 1.2,
                0.042,
                6,
                7,
                (t) => 0.8 + 0.2 * Math.sin(t * Math.PI) ** 0.5
            );
            b.mal(klaff, (_, yy) => toner(D, L, (yy - r.rygg + dyp * 0.7) * 3));
            const topp = k.punkt(u(s + 0.1), q * 0.75, 0.055),
                bunn: P3 = [q * (bred + 0.07), r.rygg - 0.5 * (0.7 + dyp * 0.8), s + 0.13];
            slange(
                b,
                [topp, [bunn[0], (topp[1] + bunn[1]) / 2, s + 0.12], bunn],
                0.013,
                0.013,
                D,
                5,
                4
            );
            b.legg(
                new T.TorusGeometry(0.062, 0.013, 5, 10, Math.PI * 1.1),
                trinn > 1 ? M : D,
                bunn[0],
                bunn[1] - 0.055,
                bunn[2],
                0,
                0,
                -0.16
            );
            b.boks(0.125, 0.016, 0.07, trinn > 1 ? M : D, bunn[0], bunn[1] - 0.075, bunn[2]);
        }
        if (trinn > 1) {
            // Teppet du sover under, rullet sammen bak setet.
            const z = s - 0.36,
                yy = k.punkt(u(z), 0)[1] + 0.085;
            toy(
                b,
                new T.CylinderGeometry(0.07, 0.07, b0 * 1.9, 10, 1)
                    .rotateZ(Math.PI / 2)
                    .translate(0, yy, z),
                () => 0.8
            );
            for (const q of [-1, 1]) {
                b.legg(
                    new T.CylinderGeometry(0.076, 0.076, 0.035, 10, 1).rotateZ(Math.PI / 2),
                    D,
                    q * b0 * 0.5,
                    yy,
                    z
                );
                b.legg(
                    new T.CylinderGeometry(0.045, 0.045, 0.01, 9, 1).rotateZ(Math.PI / 2),
                    '#e9ddc4',
                    q * b0 * 0.955,
                    yy,
                    z
                );
            }
            // Bringereima, med et spenne foran.
            const zb = r.maal.foran.z - 0.06;
            rem(zb, 0.022, D, 0.016);
            for (const q of [-1, 1])
                b.legg(
                    new T.TorusGeometry(0.034, 0.01, 5, 9),
                    M,
                    ...k.punkt(u(zb), q * 1.35, 0.026),
                    0,
                    Math.PI / 2
                );
        }
        if (trinn > 2) {
            // Reima bakover, med små skjold på.
            for (const q of [-1, 1])
                for (let i = 0; i < 3; i++) {
                    const p = k.punkt(u(s - lang * 1.05) * (1 - i * 0.24), q * 0.62, 0.02);
                    b.kule(0.028, i === 1 && trinn > 3 ? kant : M, ...p, 0, 0, 0, [0.7, 0.7, 1], 1);
                }
            b.legg(k.flate(0.06, u(s - lang), 0.56, 0.68, 0.012, 7, 1), D);
            b.legg(k.flate(0.06, u(s - lang), -0.68, -0.56, 0.012, 7, 1), D);
        }

        /* bisselet */
        const m = r.mule,
            p = r.panne;
        del(LEDD.hode, r.om, () => {
            const ring = (v: number, w: number, f: string, ut = 0.01) =>
                b.legg(h.flate(v - w, v + w, -Math.PI, Math.PI, ut, 1, 18), f);
            ring(m, 0.022, D);
            ring(p, 0.02, D);
            for (const q of [-1, 1]) {
                b.legg(h.flate(p, m, q * 1.42, q * 1.6, 0.009, 6, 1), D);
                const [x, yy, z] = h.punkt(m, q * 1.5, 0.018);
                b.legg(
                    new T.TorusGeometry(0.03, 0.008, 5, 10),
                    trinn > 1 ? M : D,
                    x,
                    yy,
                    z,
                    0,
                    Math.PI / 2
                );
                if (trinn > 1)
                    b.kule(0.022, M, ...h.punkt(p, q * 1.5, 0.014), 0, 0, 0, [0.5, 1, 1], 1);
            }
            if (trinn > 1) b.legg(h.flate(p, m, -0.09, 0.09, 0.011, 6, 1), trinn > 2 ? M : D);
            if (trinn > 3) {
                // Panserplata i panna, med noe som lyser midt på.
                b.mal(
                    h.flate(p - 0.06, m - 0.1, -0.85, 0.85, 0.02, 7, 7, (t) => 1 - t * 0.62),
                    (x) => toner(trinn > 4 ? '#5a78c8' : '#5a3030', M, 1.1 - Math.abs(x) * 9)
                );
                const e = h.punkt((p + m) / 2 - 0.08, 0, 0.03);
                b.legg(
                    new T.OctahedronGeometry(trinn > 4 ? 0.06 : 0.045, 0),
                    kant,
                    ...e,
                    0.6,
                    0,
                    0,
                    [1, 1.4, 0.5]
                );
            }
        });
        // Tøylene: ytterst følger de hodet, og innerst ligger de på salen.
        const f0 = h.punkt(m, 1.5, 0.02),
            slutt: P3 = [0.05, y + hoy * 0.9, s + 0.3],
            dz = f0[2] - slutt[2];
        del(
            LEDD.hode,
            r.om,
            () => {
                for (const q of [-1, 1]) {
                    const a: P3 = [q * f0[0], f0[1], f0[2]],
                        e: P3 = [q * slutt[0], slutt[1], slutt[2]],
                        // Halsen er i veien, så tøylene går utenom.
                        w = q * (k.snitt(u(r.maal.foran.z))[2] * 0.62 + 0.05);
                    slange(
                        b,
                        [
                            a,
                            [w * 0.8, a[1] * 0.62 + e[1] * 0.38 - 0.09, a[2] * 0.66 + e[2] * 0.34],
                            [w, a[1] * 0.25 + e[1] * 0.75 - 0.07, a[2] * 0.3 + e[2] * 0.7],
                            e,
                        ],
                        0.011,
                        0.011,
                        D,
                        10,
                        4
                    );
                }
            },
            (_, __, z) => klem((z - slutt[2]) / dz, 0, 1) ** 1.5
        );
        if (trinn > 4) {
            // Stjerner på dekkenet, sydd med lys.
            for (let i = 0; i < 14; i++) {
                const uu = bak + (foran - bak) * (0.1 + ((i * 0.618) % 1) * 0.8),
                    a = (i % 2 ? 1 : -1) * (0.75 + ((i * 0.37) % 1) * 0.62);
                b.legg(
                    new T.OctahedronGeometry(0.014 + 0.012 * ((i * 0.41) % 1), 0),
                    '*#dff4ff',
                    ...k.punkt(uu, a, 0.03)
                );
            }
        }
    });
    finhet.v = 1;
    return g;
};
