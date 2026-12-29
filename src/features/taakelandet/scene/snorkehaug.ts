// Snorkehaugen: en haug som viser seg å være et ansikt. Øynene er lukket, nesa er en stein på størrelse med
// ei bod, og munnen er veien inn. Haugen puster. Åpningen er i nullpunktet og vender mot +z.

import * as T from 'three';
import type { Former } from '../regler/flater';
import { bland, jevn, klem, stoy } from '../regler/tall';
import { fro, kvalitet, tilf } from './bygg';
import { dreid, slange, stang } from './former';
import { berg, medMose, myk, mykt } from './funnmodeller';
import { blomst, bregne, gran, sopp } from './stasform';

const TAU = Math.PI * 2,
    /** Midten av haugen, og hvor brei, dyp og høy den er. */
    MZ = -7.4,
    BRED = 8.8,
    DYP = 7.9,
    HOY = 6.1,
    STEIN = ['#8f8898', '#a19aa8', '#7c768a'],
    MOSE = '#7fa84a',
    MORK = '#0d0818';
/** Hvor høyt haugen er over et punkt. Fronten er bratt, som et ansikt. */
const haugen = (x: number, z: number) => {
    const u = x / BRED,
        v = (z - MZ) / DYP,
        // Kinnene buler litt ut på hver side av munnen.
        d = Math.hypot(u, v) * (1 + 0.05 * Math.sin(Math.atan2(u, v) * 3 + 0.6));
    if (d >= 1) return 0;
    return (
        HOY *
        bland(1 - d ** 2.1, (1 - d ** 2.6) ** 0.62, jevn(v, -0.35, 0.55)) *
        (0.94 + 0.09 * stoy(x * 0.34, z * 0.34))
    );
};
const klump = (
    b: ReturnType<typeof myk>,
    nr: number,
    x: number,
    y: number,
    z: number,
    s: [number, number, number],
    ry = 0,
    mose = 0.45,
    f = STEIN[nr % 3],
    rx = 0,
    rz = 0
) =>
    b.mal(
        berg(900 + nr, kvalitet.hoy && Math.max(...s) > 0.6 ? 2 : 1, 0.28),
        medMose(f, mose, MOSE),
        x,
        y,
        z,
        rx,
        ry,
        rz,
        s
    );
/** Haugen med gress, trær til hår, og ansiktet med lukkede øyne. */
export const haugkropp = () => {
    fro(311);
    const b = myk(),
        n = kvalitet.hoy ? 40 : 26,
        m = kvalitet.hoy ? 13 : 8,
        l: number[] = [],
        p = (i: number, j: number): [number, number, number] => {
            const a = ((i % n) / n) * TAU,
                d = (1 - j / m) ** 0.72 * 1.03,
                x = Math.sin(a) * d * BRED,
                z = MZ + Math.cos(a) * d * DYP,
                // Fronten er flatet ut, så ansiktet får plass.
                zz = z > -1.1 ? -1.1 + (z + 1.1) * 0.35 : z;
            return [x, j ? haugen(x, z) : -0.5, zz];
        };
    for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
            const [q, r, s, t] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
            l.push(...q, ...r, ...s);
            if (j < m - 1) l.push(...q, ...s, ...t);
        }
    const g = new T.BufferGeometry(),
        gress = [new T.Color('#5f9a35'), new T.Color('#86b94a')],
        jord = new T.Color('#8a7262'),
        F = new T.Color();
    g.setAttribute('position', new T.Float32BufferAttribute(l, 3));
    b.mal(mykt(g, 0.12), (x, y, z, ny) => {
        F.copy(gress[0]).lerp(gress[1], klem(0.45 + stoy(x * 0.5, z * 0.5) * 0.9 + y * 0.03, 0, 1));
        // Bratt og rundt munnen er det bar jord.
        const bar = jevn(0.62 - ny + stoy(x, y) * 0.2, 0, 0.35) * jevn(z, -3.4, -1);
        return F.lerp(jord, bar * 0.8);
    });

    /* munnen */
    b.legg(new T.CircleGeometry(2.05, 18, -0.35, Math.PI + 0.7), MORK, 0, 0.6, -0.55);
    const natt = new T.Color(MORK),
        varm = new T.Color('#ffb45c');
    // Mange tynne ringer, så skinnet innerst blir mykt og ikke stripete.
    for (let i = 1; i <= 16; i++)
        b.legg(
            new T.CircleGeometry(1.8 - i * 0.092, 18),
            '#' +
                natt
                    .clone()
                    .lerp(varm, (i / 16) ** 2.1 * 0.8)
                    .getHexString(),
            0,
            1.0 - i * 0.02,
            -0.55 + i * 0.012
        );
    // Leppene: en bue av runde steiner, tykkest nederst.
    for (let i = 0; i < 11; i++) {
        const a = -0.42 + (i / 10) * (Math.PI + 0.84),
            ned = klem(1 - Math.sin(a), 0, 1),
            r = 0.52 + ned * 0.24 + tilf() * 0.08;
        klump(
            b,
            i,
            Math.cos(a) * 2.35,
            0.72 + Math.sin(a) * 1.98,
            -0.12 + ned * 0.12,
            [r * 1.12, r * 0.86, r * 1.1],
            tilf() * 6,
            0.75,
            i % 2 ? '#b08a86' : '#a47d7c'
        );
    }
    // Tenner: to skjeve øverst og to hoggtenner nederst, godt til siden for der du går.
    const tann = (x: number, y: number, h: number, opp: 1 | -1, v: number) =>
        dreid(
            b,
            [
                [0.24, 0],
                [0.25, h * 0.3],
                [0.16, h * 0.75],
                [0.05, h],
                [0, h * 1.02],
            ],
            7,
            (_, q) => (q > h * 0.6 ? '#fff6dc' : '#e6d6ac'),
            x,
            y,
            opp > 0 ? 0.52 : 0.1,
            opp > 0 ? 0 : Math.PI,
            0,
            v
        );
    tann(-1.7, 0, 1.35, 1, 0.12);
    tann(1.76, 0, 1.15, 1, -0.14);
    tann(-0.82, 2.62, 0.78, -1, -0.12);
    tann(0.7, 2.66, 0.56, -1, 0.1);

    /* øynene, lukket */
    for (const s of [-1, 1]) {
        klump(b, 20 + s, s * 2.45, 4.02, -0.95, [1.22, 0.86, 0.78], 0, 1.2, '#b79a90');
        // Sprekken der øyelokket møter kinnet, med vipper av gress.
        slange(
            b,
            [
                [s * 1.36, 3.72, -0.2],
                [s * 2.45, 3.4, 0.02],
                [s * 3.52, 3.74, -0.3],
            ],
            0.1,
            0.07,
            '#3b2c3c',
            10,
            5
        );
        for (let i = 0; i < 5; i++) {
            const u = i / 4,
                x = s * bland(1.55, 3.35, u),
                y = 3.7 - Math.sin(u * Math.PI) * 0.28;
            stang(
                b,
                [x, y, -0.12],
                [x + s * (u - 0.3) * 0.34, y - 0.42, 0.16],
                0.055,
                0.014,
                '#4f7d2f',
                4
            );
        }
        // Buskete øyebryn av mose og bregner.
        for (let i = 0; i < 6; i++)
            klump(
                b,
                30 + i + s * 7,
                s * (1.2 + i * 0.5),
                4.98 + Math.sin(i * 0.65) * 0.32 + tilf() * 0.1,
                -0.85 - i * 0.06,
                [0.52, 0.34 + tilf() * 0.12, 0.52],
                tilf() * 6,
                1,
                '#5d8a33'
            );
        for (let i = 0; i < 3; i++)
            bregne(b, [s * (1.4 + i * 0.95), 5.2, -0.8], [s * (0.4 + i * 0.35), 0.75, 0.55], 1.15);
        // Ørene: flate heller som stikker ut på hver side.
        klump(
            b,
            50 + s,
            s * 8.2,
            3.5,
            -5.2,
            [1.9, 1.35, 0.42],
            s * 0.5,
            0.55,
            '#9a8f98',
            0,
            s * 0.5
        );
        klump(
            b,
            52 + s,
            s * 8.15,
            3.45,
            -4.92,
            [1.25, 0.8, 0.3],
            s * 0.5,
            0.1,
            '#6f6072',
            0,
            s * 0.5
        );
    }
    // Rynker i panna.
    for (let i = 0; i < 2; i++)
        slange(
            b,
            [
                [-1.7 + i * 0.3, 5.42 + i * 0.34, -1.75 - i * 0.75],
                [0, 5.6 + i * 0.32, -1.62 - i * 0.75],
                [1.6 - i * 0.2, 5.4 + i * 0.34, -1.78 - i * 0.75],
            ],
            0.09,
            0.05,
            '#6d5a4c',
            10,
            5
        );

    /* håret: små trær, og et par store sopper */
    for (const [x, z, h] of [
        [-0.6, -6.6, 3.1],
        [1.4, -7.9, 2.5],
        [-2.6, -7.9, 2.2],
        [0.5, -9.4, 2.7],
        [3.4, -6.5, 1.7],
        [-4.2, -6, 1.6],
        [2.6, -10, 1.9],
    ])
        gran(b, x, haugen(x, z) - 0.15, z, h);
    for (const [x, z, r] of [
        [4.9, -4.2, 0.62],
        [5.5, -5, 0.42],
        [-5.4, -4, 0.5],
    ])
        sopp(b, x, haugen(x, z) - 0.05, z, r, '#d8432c');
    // Gress og blomster, så haugen ikke ser klippet ut.
    const LOV = ['#5f9440', '#76ab4c', '#9ac95c', '#6a9f45'],
        BLOMST = ['#fff3da', '#f2b84a', '#c9a0ea', '#ff9fae'];
    for (let i = 0; i < (kvalitet.hoy ? 150 : 14); i++) {
        const a = i * 2.39996,
            d = Math.sqrt((i + 6) / 160) * 0.96,
            x = Math.sin(a) * d * BRED,
            z = MZ + Math.cos(a) * d * DYP;
        if (z > -2) continue;
        const y = haugen(x, z) - 0.06,
            nx = Math.sin(a) * d * 0.5,
            nz = Math.cos(a) * d * 0.5;
        for (let k = 0; k < 4; k++) {
            const v = k * 1.7 + i,
                h = 0.32 + ((i * 7 + k * 5) % 5) * 0.09;
            stang(
                b,
                [x + Math.sin(v) * 0.09, y, z + Math.cos(v) * 0.09],
                [x + Math.sin(v) * 0.26 + nx * h, y + h, z + Math.cos(v) * 0.26 + nz * h],
                0.05,
                0.006,
                LOV[(i + k) % 4],
                3
            );
        }
        if (i % 6 === 0)
            blomst(
                b,
                [x + nx * 0.4, y + 0.45, z + nz * 0.4],
                [nx, 1, nz],
                0.2,
                6,
                BLOMST[(i / 6) % 4]
            );
    }
    for (let i = 0; i < 16; i++) {
        const a = 0.9 + (i / 15) * (TAU - 1.8);
        klump(
            b,
            60 + i,
            Math.sin(a) * (BRED + tilf() * 0.6),
            0.08,
            MZ + Math.cos(a) * (DYP + tilf() * 0.6),
            [0.5 + tilf() * 0.5, 0.36 + tilf() * 0.35, 0.5 + tilf() * 0.4],
            tilf() * 6
        );
    }
    return b.geo(0.24);
};
/** Nesa for seg selv, for den rører på seg når haugen puster. Midten er der den sitter fast. */
export const haugnese = () => {
    fro(312);
    const b = myk();
    klump(b, 80, 0, 0, 0.55, [1.02, 0.94, 1.16], 0.3, 0.35, '#b98f88');
    klump(b, 81, 0, 0.95, -0.1, [0.62, 0.9, 0.7], 0, 0.7, '#a98b88');
    for (const s of [-1, 1]) {
        klump(b, 82 + s, s * 0.82, -0.26, 0.42, [0.56, 0.5, 0.66], 0, 0.3, '#b08580');
        b.legg(
            new T.SphereGeometry(0.23, 10, 8),
            MORK,
            s * 0.5,
            -0.62,
            0.98,
            0.4,
            0,
            0,
            [1, 0.7, 1]
        );
    }
    // En vorte med et hår.
    klump(b, 84, 0.62, 0.42, 1.28, [0.2, 0.2, 0.2], 0, 0, '#c99a90');
    stang(b, [0.66, 0.5, 1.4], [0.9, 0.86, 1.6], 0.018, 0.008, '#3b2c3c', 3);
    return b.geo(0.22);
};
/** Der nesa sitter, målt fra åpningen. */
export const NESE: [number, number, number] = [0, 3.62, -0.35];

/** Det du kan stå på og støter borti. Haugen er rund og slak bak, så du kan gå opp på den. */
export const haugformer = (x0: number, y0: number, z0: number, r: number): Former => {
    const c = Math.cos(r),
        s = Math.sin(r),
        ut = (x: number, z: number) => ({ x: x0 + c * x + s * z, z: z0 - s * x + c * z }),
        flater = [];
    // Tynne skiver oppå hverandre, lave nok til å gå på.
    for (let y = 0.45; y < HOY - 0.15; y += 0.5) {
        const u = y / HOY,
            foran = (1 - u ** (1 / 0.62)) ** (1 / 2.6),
            bak = (1 - u) ** (1 / 2.1),
            hl = ((foran + bak) / 2) * DYP * 0.98;
        flater.push({
            ...ut(0, MZ + ((foran - bak) / 2) * DYP - 0.3),
            r,
            hl,
            hb: hl,
            y: y0 + y,
            rund: true,
        });
    }
    return {
        flater,
        vegger: [
            // Munnen er glatt innvendig: du går inn i den, og klatrer på kinnene.
            { ...ut(0, -1.55), r: 0, hl: 1.95, hb: 1.95, rund: true, y1: y0 + 5, glatt: true },
            { ...ut(2.9, -0.9), r: 0, hl: 1.05, hb: 1.05, rund: true, y1: y0 + 4 },
            { ...ut(-2.9, -0.9), r: 0, hl: 1.05, hb: 1.05, rund: true, y1: y0 + 4 },
        ],
    };
};
