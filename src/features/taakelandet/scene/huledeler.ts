// Alt som står og henger i hula: fakler, stiger, dryppstein, sopp, røtter, krystaller og spindelvev.
// Farger med «*» lyser i mørket, og «!» får fargen til den delen av hula de står i.

import * as T from 'three';
import { fro, ny, tilf } from './bygg';
import { ball, dreid, ring, slange, stang } from './former';

type V3 = [number, number, number];
const TRE = '#96683e',
    TRE2 = '#6b472e',
    TAU = '#d2b27a',
    JERN = '#4a4660',
    BEIN = '#f2e8d2',
    BEIN2 = '#d9ccb2',
    F1 = '!#ffffff',
    F2 = '!#d8d2e2';

export const fakkel = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.2, -0.1],
            [0.24, 0.05],
            [0.12, 0.14],
            [0.075, 0.3],
            [0.06, 1.5],
        ],
        8,
        (_, y) => (y < 0.2 ? '#7d7290' : TRE2)
    );
    for (let i = 0; i < 3; i++)
        stang(
            b,
            [Math.sin(i * 2.09) * 0.42, -0.05, Math.cos(i * 2.09) * 0.42],
            [0, 0.55, 0],
            0.045,
            0.035,
            TRE,
            5
        );
    dreid(
        b,
        [
            [0.07, 1.45],
            [0.17, 1.68],
            [0.21, 1.86],
            [0.17, 1.87],
            [0.05, 1.7],
        ],
        9,
        JERN
    );
    for (let i = 0; i < 4; i++)
        stang(
            b,
            [Math.sin(i * 1.57) * 0.18, 1.8, Math.cos(i * 1.57) * 0.18],
            [Math.sin(i * 1.57) * 0.22, 2.05, Math.cos(i * 1.57) * 0.22],
            0.02,
            0.012,
            JERN,
            4
        );
    ball(b, 0.14, '*#ff8a3a', 0, 1.86, 0, 0, 0, 0, [1, 0.6, 1], 1);
    ring(b, 0.085, 0.022, TAU, Math.PI * 2, 8, 0, 1.4, 0, Math.PI / 2);
    return b.geo(0.1);
};
export const stige = () => {
    fro(61);
    const b = ny();
    for (const s of [-1, 1])
        stang(b, [s * 0.36, 0, 0.1], [s * 0.33, 9, -0.25], 0.065, 0.055, TRE, 7);
    for (let i = 0; i < 17; i++) {
        const y = 0.38 + i * 0.52,
            z = 0.1 - (y / 9) * 0.35;
        stang(
            b,
            [-0.42, y, z],
            [0.42, y + (tilf() - 0.5) * 0.05, z],
            0.04,
            0.04,
            i % 3 ? '#c08a58' : '#a9764a',
            6
        );
        for (const s of [-1, 1])
            if (i % 2) ring(b, 0.075, 0.018, TAU, Math.PI * 2, 6, s * 0.35, y, z, 0, Math.PI / 2);
    }
    // Et tau som henger ved siden av. Ingenting på golvet, for det blir liggende når stigen løses opp.
    slange(
        b,
        [
            [0.62, 9, -0.3],
            [0.66, 4, -0.1],
            [0.58, 1.6, 0.12],
            [0.62, 0.7, 0.16],
        ],
        0.03,
        0.03,
        TAU,
        12,
        5
    );
    return b.geo(0.1);
};
/** En dryppsteinsøyle: smal på midten, der steinen fra taket møtte steinen fra gulvet. */
export const soyle = () => {
    fro(62);
    const b = ny(),
        prof: [number, number][] = [];
    for (let i = 0; i <= 13; i++) {
        const y = -0.2 + i * 0.45,
            m = (y - 2.4) / 2.6;
        prof.push([0.56 + m * m * 0.86 + (i % 2) * 0.07 + tilf() * 0.05, y]);
    }
    // Øverst går den over i mørket, så du ikke ser at den slutter.
    const rad = (y: number) => Math.floor((y + 0.2) / 0.45);
    dreid(b, prof, 14, (_, y) =>
        rad(y) > 11 ? '#17111f' : rad(y) > 9 ? '#3a3048' : rad(y) % 3 === 1 ? F2 : F1
    );
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
            h = 0.6 + tilf() * 1.1,
            d = 0.85 + tilf() * 0.35;
        dreid(
            b,
            [
                [0.24, -0.1],
                [0.17, h * 0.35],
                [0.08, h * 0.8],
                [0, h],
            ],
            7,
            i % 2 ? F1 : F2,
            Math.sin(a) * d,
            0,
            Math.cos(a) * d
        );
        // De som henger, sett oppe på søylen.
        dreid(
            b,
            [
                [0, 4.4 - h * 1.1],
                [0.07, 4.5 - h * 0.8],
                [0.2, 4.9],
            ],
            7,
            F2,
            Math.sin(a + 1) * 0.92,
            0,
            Math.cos(a + 1) * 0.92
        );
    }
    for (let i = 0; i < 4; i++)
        b.legg(
            new T.OctahedronGeometry(0.14, 0),
            '*#8fe6ff',
            Math.sin(i * 1.7) * 1.05,
            0.35 + (i % 2) * 0.5,
            Math.cos(i * 1.7) * 1.05,
            0.5,
            i,
            0.4,
            [0.8, 2, 0.8]
        );
    return b.geo(0.3);
};
/** Lysende sopper i en klynge. */
export const sopp = () => {
    fro(63);
    const b = ny();
    for (const [x, z, s, r] of [
        [0, 0, 1, 0],
        [0.42, 0.18, 0.62, 0.25],
        [-0.34, 0.3, 0.5, -0.2],
        [0.1, -0.4, 0.42, 0.1],
        [-0.42, -0.18, 0.3, -0.3],
    ]) {
        slange(
            b,
            [
                [x, -0.05, z],
                [x + r * 0.15, 0.32 * s, z],
                [x + r * 0.3, 0.62 * s, z],
            ],
            0.13 * s,
            0.075 * s,
            '#f1e8f4',
            4,
            7
        );
        const X = x + r * 0.3,
            Y = 0.6 * s;
        dreid(
            b,
            [
                [0.07 * s, 0],
                [0.38 * s, -0.05 * s],
                [0.4 * s, 0.03 * s],
                [0.31 * s, 0.17 * s],
                [0.14 * s, 0.27 * s],
                [0, 0.29 * s],
            ],
            11,
            (_, y) => (y < Y ? '*#9ffff0' : y < Y + 0.12 * s ? '*#4fd8c4' : '*#38b8b4'),
            X,
            Y,
            z,
            0,
            0,
            -r * 0.5
        );
        for (let i = 0; i < 4; i++)
            ball(
                b,
                0.045 * s,
                '*#d8fff6',
                X + Math.sin(i * 1.7) * 0.2 * s,
                Y + 0.2 * s,
                z + Math.cos(i * 1.7) * 0.2 * s,
                0,
                0,
                0,
                [1, 0.5, 1],
                0
            );
    }
    return b.geo(0.1);
};
/** Hyllesopp som vokser ut av veggen. Veggen er bak, mot −z. */
export const hyllesopp = () => {
    fro(64);
    const b = ny();
    for (let i = 0; i < 5; i++) {
        const s = 0.55 - i * 0.07;
        b.legg(
            new T.SphereGeometry(s, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2),
            i % 2 ? '*#b98cff' : '*#8f6cf0',
            (i % 2 ? 1 : -1) * 0.26 * (i > 0 ? 1 : 0),
            i * 0.34,
            -0.1,
            0.15,
            0,
            0,
            [1, 0.38, 0.75]
        );
        b.legg(
            new T.CircleGeometry(s * 0.97, 9),
            '*#e6d4ff',
            (i % 2 ? 1 : -1) * 0.26 * (i > 0 ? 1 : 0),
            i * 0.34,
            -0.1,
            Math.PI / 2 + 0.15,
            0,
            0,
            [1, 0.75, 1]
        );
    }
    return b.geo();
};
export const stein = () => {
    fro(65);
    const b = ny();
    for (const [x, y, z, r] of [
        [0, 0.24, 0, 0.55],
        [0.58, 0.12, 0.2, 0.3],
        [-0.42, 0.08, 0.38, 0.22],
        [0.2, 0.05, 0.52, 0.16],
    ])
        b.legg(
            new T.DodecahedronGeometry(r, 0),
            (_, h) => (h > y + r * 0.45 ? F1 : F2),
            x,
            y,
            z,
            x * 3,
            x * 5 + 1,
            z * 2,
            [1.1, 0.85, 1]
        );
    return b.geo(0.2);
};
/** Én avrundet blokk, til kanten øverst og store steiner ved foten av veggen. */
export const blokk = () => {
    fro(74);
    const b = ny(),
        g = new T.IcosahedronGeometry(1, 1),
        p = g.attributes.position,
        v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const k =
            1 +
            0.16 * Math.sin(v.x * 4.1 + 1) * Math.cos(v.z * 3.7) +
            0.1 * Math.sin(v.y * 5 + v.x * 2);
        // Noen sider er kappet flate, som stein som har sprukket.
        p.setXYZ(i, klem1(v.x * k, 0.78), klem1(v.y * k, 0.7), klem1(v.z * k, 0.82));
    }
    g.computeVertexNormals();
    b.legg(g, (_, y) => (y > 0.35 ? F1 : F2), 0, 0, 0);
    return b.geo(0.3);
};
const klem1 = (a: number, m: number) => Math.max(-m, Math.min(m, a));
/** Et kranium med ribbein og knokler. Noen har prøvd før deg. */
export const bein = () => {
    fro(66);
    const b = ny();
    ball(b, 0.2, BEIN, 0, 0.19, 0, -0.1, 0.2, 0.15, [1, 0.95, 1.12], 2);
    b.boks(0.2, 0.1, 0.16, BEIN, 0.02, 0.06, 0.13, 0.05, 0.2);
    for (const s of [-1, 1])
        ball(b, 0.055, '#2a1c30', 0.045 + s * 0.075, 0.19, 0.185, 0, 0.2, 0, [1, 1.15, 0.6], 1);
    b.legg(new T.ConeGeometry(0.025, 0.06, 3), '#2a1c30', 0.045, 0.12, 0.215, 0, 0.2);
    for (let i = 0; i < 4; i++)
        ring(
            b,
            0.2 - i * 0.018,
            0.02,
            i % 2 ? BEIN : BEIN2,
            Math.PI,
            8,
            0.62,
            0.0,
            0.18 - i * 0.12,
            0,
            0.12,
            0
        );
    stang(b, [0.62, 0.19, 0.28], [0.6, 0.17, -0.3], 0.03, 0.03, BEIN2, 5);
    const knokkel = (a: V3, c: V3) => {
        stang(b, a, c, 0.03, 0.03, BEIN, 5);
        for (const p of [a, c]) ball(b, 0.05, BEIN, p[0], p[1], p[2], 0, 0, 0, 1, 0);
    };
    knokkel([-0.4, 0.05, 0.3], [-0.05, 0.05, 0.52]);
    knokkel([-0.5, 0.06, -0.1], [-0.2, 0.1, -0.4]);
    // Et rustent sverd som står i bakken.
    b.boks(0.075, 0.75, 0.02, '#8f8296', -0.42, 0.42, -0.3, 0.12, 0.5, 0.25)
        .boks(0.26, 0.05, 0.06, '#b98a3c', -0.51, 0.8, -0.26, 0.12, 0.5, 0.25)
        .boks(0.05, 0.2, 0.05, TRE2, -0.545, 0.92, -0.245, 0.12, 0.5, 0.25);
    return b.geo(0.1);
};
/** Store krystaller på en steinsokkel. `f` er fargene fra mørk til lys. */
export const krystall = (f: [string, string, string], n = 7, nr = 67) => {
    fro(nr);
    const b = ny();
    ball(b, 0.42, F2, 0, 0.02, 0, 0, 0, 0, [1.15, 0.5, 1.1], 1);
    for (let i = 0; i < n; i++) {
        const a = i * 2.4,
            d = i ? 0.24 + (i % 3) * 0.08 : 0,
            h = i ? 0.55 + tilf() * 0.55 : 1.35,
            r = i ? 0.1 + tilf() * 0.05 : 0.18,
            L = i ? 0.55 : 0.06,
            rx = Math.cos(a) * L,
            rz = -Math.sin(a) * L,
            x = Math.sin(a) * d,
            z = Math.cos(a) * d;
        const g = new T.CylinderGeometry(r * 0.86, r, h, 6);
        b.legg(
            g,
            (_, y) => (y < h * 0.4 ? f[0] : f[1]),
            x + Math.sin(a) * L * h * 0.45,
            h * 0.45,
            z + Math.cos(a) * L * h * 0.45,
            rx,
            0,
            rz
        );
        b.legg(
            new T.ConeGeometry(r * 0.86, r * 1.9, 6),
            f[2],
            x + Math.sin(a) * L * (h * 0.95 + r),
            h * 0.45 + Math.cos(L) * (h * 0.5 + r * 0.95),
            z + Math.cos(a) * L * (h * 0.95 + r),
            rx,
            0,
            rz
        );
    }
    return b.geo(0.1);
};
/** Dryppstein som vokser opp fra gulvet inntil veggen. */
export const spiss = () => {
    fro(68);
    const b = ny();
    for (const [x, z, h, r] of [
        [0, 0, 1.7, 0.36],
        [0.5, 0.12, 0.95, 0.25],
        [-0.42, 0.2, 1.2, 0.27],
        [0.16, 0.44, 0.5, 0.17],
        [-0.74, -0.02, 0.55, 0.19],
    ])
        dreid(
            b,
            [
                [r * 1.5, -0.12],
                [r, h * 0.12],
                [r * 0.62, h * 0.42],
                [r * 0.34, h * 0.75],
                [0.03, h * 0.98],
                [0, h],
            ],
            8,
            (_, y) => (Math.sin(y * 9) > 0.2 ? F1 : F2),
            x,
            0,
            z
        );
    return b.geo(0.25);
};
/** Røtter som henger ned over veggen. Festet øverst, i origo, og veggen er mot −z. */
export const rot = () => {
    fro(69);
    const b = ny();
    for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 0.3 + (tilf() - 0.5) * 0.2,
            l = 1.1 + tilf() * 1.8,
            v = (tilf() - 0.5) * 0.6;
        slange(
            b,
            [
                [x, 0.35, -0.4],
                [x + v * 0.2, 0, 0.14],
                [x + v * 0.7, -l * 0.5, 0.2 + tilf() * 0.12],
                [x + v, -l, 0.1],
            ],
            0.085,
            0.014,
            i % 2 ? '#7a5638' : '#8f6947',
            8,
            5
        );
        if (i % 2)
            for (let k = 0; k < 4; k++)
                ball(
                    b,
                    0.1 + tilf() * 0.04,
                    k % 2 ? '#6f9a4a' : '#8ab85a',
                    x + v * (k / 5) + (tilf() - 0.5) * 0.16,
                    -0.05 - k * 0.32 * (l / 1.6),
                    0.26,
                    0.5,
                    k,
                    0,
                    [1, 1.25, 0.35],
                    0
                );
    }
    // Mose som bikker ut over kanten, i ujevne tuer.
    for (let i = 0; i < 8; i++) {
        const u = (i - 3.5) / 3.5,
            ned = tilf() * 0.3 * (1 - u * u);
        ball(
            b,
            0.17 + tilf() * 0.1,
            ['#5f8a44', '#6f9a4a', '#56803f'][i % 3],
            u * 0.95 + (tilf() - 0.5) * 0.12,
            0.12 - ned,
            -0.3 + ned * 1.3,
            0.5 * ned,
            i,
            0,
            [1.35, 0.72, 1.15],
            1
        );
    }
    return b.geo(0.1);
};
/** Istapper langs kanten av veggen. */
export const istapp = () => {
    fro(70);
    const b = ny();
    for (let i = 0; i < 8; i++) {
        const l = 0.5 + tilf() * 1.3,
            x = (i - 3.5) * 0.26;
        dreid(
            b,
            [
                [0, -l],
                [0.05, -l * 0.7],
                [0.11, -l * 0.2],
                [0.17, 0.12],
            ],
            6,
            (_, y) => (y < -l * 0.5 ? '*#e2fbff' : '*#a9e2fa'),
            x,
            0,
            0.05 + tilf() * 0.12
        );
    }
    for (let i = 0; i < 4; i++)
        ball(b, 0.42, '#eef8ff', (i - 1.5) * 0.55, 0.12, -0.42, 0, 0, 0, [1.15, 0.42, 1.5], 1);
    return b.geo(0.05);
};
/** Spindelvev i et hjørne. Trådene er tynne stenger, så de ikke trenger gjennomsiktighet. */
export const vev = () => {
    fro(71);
    const b = ny(),
        E = 8,
        f = '*#cfc8e6';
    const p = (i: number, r: number): V3 => {
        const a = (i / E) * Math.PI * 2 + 0.2,
            q = r * (1.15 + 0.25 * Math.sin(i * 2.3));
        return [Math.cos(a) * q, Math.sin(a) * q, 0.06 * Math.sin(i * 3 + r * 4)];
    };
    for (let i = 0; i < E; i++) {
        stang(b, [0, 0, 0], p(i, 1.15), 0.012, 0.009, f, 3);
        for (let k = 1; k < 5; k++) {
            const a = p(i, k * 0.235),
                c = p(i + 1, k * 0.235),
                m: V3 = [((a[0] + c[0]) / 2) * 0.9, ((a[1] + c[1]) / 2) * 0.9, 0];
            stang(b, a, m, 0.008, 0.008, f, 3);
            stang(b, m, c, 0.008, 0.008, f, 3);
        }
    }
    ball(b, 0.09, '#d8d0ea', 0.35, -0.3, 0.05, 0, 0, 0.5, [1, 1.7, 1], 1);
    return b.geo();
};
/** Bjelkene som holder taket oppe der en gang begynner. Går på tvers, langs egen x. */
export const bjelker = () => {
    fro(72);
    const b = ny();
    for (const s of [-1, 1]) {
        b.fas(0.04).boks(0.34, 3.7, 0.34, TRE, s * 1, 1.75, 0, 0, 0, s * 0.05);
        b.boks(0.24, 1.1, 0.24, TRE2, s * 0.72, 3.0, 0, 0, 0, s * 0.8).fas(0);
        b.legg(new T.DodecahedronGeometry(0.34, 0), '#8a7f98', s * 1.12, 0.05, 0.2, s, 1);
        ring(b, 0.25, 0.035, TAU, Math.PI * 2, 8, s * 0.95, 3.22, 0, Math.PI / 2, 0, 0, [1, 1, 1]);
    }
    b.fas(0.05).boks(2.9, 0.4, 0.42, '#a87443', 0, 3.62, 0, 0, 0, 0.02).fas(0);
    // Et merke skåret inn i bjelken, og en liten lykt.
    b.boks(0.05, 0.22, 0.03, '*#8fe0ff', 0, 3.62, 0.24).boks(
        0.15,
        0.05,
        0.03,
        '*#8fe0ff',
        0.04,
        3.68,
        0.22,
        0,
        0,
        0.7
    );
    return b.geo(0.1);
};
/** En pil risset i steingulvet og fylt med noe som lyser svakt. Peker mot +z. */
export const pil = () => {
    fro(79);
    const b = ny(),
        F = '*#ffcf7a';
    for (const s of [-1, 1])
        b.boks(0.15, 0.03, 0.95, F, s * 0.29, 0, 0.12, 0, s * -0.72)
            // Risset er ujevnt, for det er gjort med en stein.
            .boks(0.09, 0.03, 0.3, F, s * 0.66, 0, -0.27, 0, s * -0.55);
    b.boks(0.13, 0.03, 1.15, F, 0.02, 0, -0.32, 0, 0.05);
    return b.geo(0);
};
/** Tronen til Haugkallen, med ruvende steiner og gullet hans. Ser mot +z. */
export const trone = () => {
    fro(73);
    const b = ny().fas(0.14),
        S = ['#7f8fb0', '#93a3c2', '#6f7fa2'],
        IS = '*#8ff0ff',
        GULL = '#f3c350';
    b.boks(7.2, 0.5, 4.4, S[2], 0, 0.1, 0).boks(5.6, 0.5, 3.4, S[0], 0, 0.5, -0.2);
    b.boks(3.4, 1.2, 2, S[1], 0, 1.3, -0.6).boks(3.8, 4.4, 0.9, S[0], 0, 3.2, -1.6);
    for (const s of [-1, 1]) {
        b.boks(0.8, 1.7, 2.1, S[2], s * 1.95, 1.7, -0.5).boks(
            1,
            0.35,
            2.3,
            S[1],
            s * 1.95,
            2.65,
            -0.45
        );
        b.boks(0.9, 5.6, 0.8, S[1], s * 1.7, 3.6, -1.75, 0, 0, s * -0.05);
        b.boks(
            1.15,
            4.6 + (s + 1) * 0.4,
            0.7,
            S[0],
            s * 3.5,
            2.2,
            -1.1,
            -0.06,
            s * -0.3,
            s * -0.07
        );
        b.boks(0.95, 3.2, 0.6, S[2], s * 4.9, 1.4, -0.4, -0.05, s * -0.5, s * -0.13);
    }
    b.fas(0);
    const rune = (x: number, y: number, z: number, h: number, v: number, ry = 0) =>
        void b
            .boks(0.09, h, 0.1, IS, x, y, z, 0, ry)
            .boks(0.42, 0.08, 0.1, IS, x + 0.1, y + h * 0.2, z, 0, ry, v)
            .boks(0.36, 0.08, 0.1, IS, x - 0.06, y - h * 0.15, z, 0, ry, -v);
    rune(0, 4.2, -1.08, 1.3, 0.7);
    rune(3.42, 2.9, -0.72, 1.2, -0.7, -0.3);
    rune(-3.42, 2.6, -0.72, 1.2, 0.7, 0.3);
    b.boks(4, 0.16, 1, GULL, 0, 5.4, -1.6)
        .boks(1.1, 0.1, 0.1, GULL, 1.95, 2.86, 0.6)
        .boks(1.1, 0.1, 0.1, GULL, -1.95, 2.86, 0.6);
    for (let i = 0; i < 9; i++) {
        const x = (i - 4) * 0.5;
        b.legg(
            new T.OctahedronGeometry(0.24, 0),
            i % 2 ? '*#c9f6ff' : IS,
            x,
            5.42 + 0.19 * (3 - Math.abs(i - 4) * 0.25),
            -1.6,
            0,
            i,
            x * -0.12,
            [0.9, 3 - Math.abs(i - 4) * 0.25, 0.9]
        );
    }
    // Skinnet i setet, og hauger av gull og juveler foran.
    b.fas(0.06).boks(2.6, 0.18, 1.7, '#efeaf6', 0, 1.96, -0.45).fas(0);
    for (let i = 0; i < 10; i++)
        ball(
            b,
            0.26,
            i % 2 ? '#ffffff' : '#ded8ec',
            (i - 4.5) * 0.29,
            1.9,
            0.42,
            0,
            i,
            0,
            [1, 0.8, 0.6],
            0
        );
    for (const s of [-1, 1]) {
        dreid(
            b,
            [
                [1.3, 0.3],
                [0.95, 0.62],
                [0.45, 0.95],
                [0, 1.08],
            ],
            12,
            '*#d89a2c',
            s * 2.9,
            0,
            1.3
        );
        for (let i = 0; i < 26; i++) {
            const a = tilf() * 6.28,
                d = tilf() * 1.35;
            b.legg(
                new T.CylinderGeometry(0.13, 0.13, 0.04, 8),
                i % 3 ? '*#f0bc44' : '*#ffe690',
                s * 2.9 + Math.sin(a) * d,
                0.35 + Math.max(0, 1.15 - d) * 0.66,
                1.3 + Math.cos(a) * d,
                tilf() - 0.5,
                0,
                tilf() - 0.5
            );
        }
        for (let i = 0; i < 5; i++)
            b.legg(
                new T.OctahedronGeometry(0.15, 0),
                ['*#ff6f88', '*#6fd6ff', '*#8ff0a0'][i % 3],
                s * 2.9 + Math.sin(i * 1.4) * 0.7,
                0.85,
                1.3 + Math.cos(i * 1.4) * 0.7,
                0.3,
                i
            );
    }
    return b.geo(0.3);
};
/** Tre staker med ei gryte i kjetting, over bålet foran porten. Noen har kokt suppe til deg. */
export const gryte = () => {
    fro(91);
    const b = ny();
    for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + 0.5;
        slange(
            b,
            [
                [Math.sin(a) * 1.02, -0.05, Math.cos(a) * 1.02],
                [Math.sin(a) * 0.5, 1.12, Math.cos(a) * 0.5],
                [Math.sin(a) * -0.09, 2.22, Math.cos(a) * -0.09],
            ],
            0.055,
            0.038,
            i % 2 ? TRE : TRE2,
            4,
            6
        );
    }
    ring(b, 0.1, 0.03, TAU, Math.PI * 2, 10, 0, 2.02, 0, Math.PI / 2);
    for (let i = 0; i < 4; i++)
        ring(b, 0.045, 0.014, JERN, Math.PI * 2, 6, 0, 1.93 - i * 0.075, 0, 0, i * 1.57);
    // Hanken, gryta og suppa.
    ring(b, 0.36, 0.02, JERN, Math.PI, 12, 0, 1.28, 0);
    dreid(
        b,
        [
            [0, 0.82],
            [0.24, 0.85],
            [0.38, 1.0],
            [0.4, 1.16],
            [0.35, 1.27],
            [0.41, 1.31],
            [0.41, 1.35],
            [0.33, 1.34],
            [0.32, 1.27],
        ],
        14,
        (_, y) => (y < 0.95 ? '#2f2a38' : JERN)
    );
    dreid(
        b,
        [
            [0.335, 1.27],
            [0.2, 1.285],
            [0, 1.29],
        ],
        12,
        '#a85f26'
    );
    for (let i = 0; i < 6; i++)
        ball(
            b,
            0.045 + (i % 3) * 0.012,
            ['#d8622c', '#7fa23e', '#d9b98a'][i % 3],
            Math.sin(i * 2.1) * 0.19,
            1.3,
            Math.cos(i * 2.1) * 0.19,
            0,
            i,
            0,
            [1, 0.5, 1],
            1
        );
    stang(b, [0.1, 1.27, 0.12], [0.34, 1.78, 0.3], 0.024, 0.02, TRE, 5);
    // Stokker å sitte på, og en stabel med boller.
    for (const [x, z, v] of [
        [-1.75, 0.5, 0.15],
        [-0.7, -1.75, 1.35],
    ] as V3[]) {
        const c = Math.cos(v) * 0.7,
            s = Math.sin(v) * 0.7;
        stang(b, [x - s, 0.22, z - c], [x + s, 0.24, z + c], 0.23, 0.21, TRE2, 9);
        for (const k of [-1, 1])
            ball(
                b,
                0.19,
                '#c89a68',
                x + s * k * 1.01,
                0.23,
                z + c * k * 1.01,
                0,
                v,
                0,
                [1, 1, 0.12],
                1
            );
    }
    for (let i = 0; i < 3; i++)
        dreid(
            b,
            [
                [0.06, 0.46 + i * 0.06],
                [0.15, 0.53 + i * 0.06],
                [0.13, 0.53 + i * 0.06],
                [0, 0.48 + i * 0.06],
            ],
            9,
            i % 2 ? '#c08a54' : '#a8703e',
            -1.72,
            0,
            0.72
        );
    return b.geo(0.2);
};
/**
 * Porten inn til Haugkallen: to skakke steiner med runer, og hodeskallen til et beist han har slått.
 * Laget til en gang som er tre meter bred til hver side. Ser mot +z.
 */
export const port = () => {
    fro(92);
    const b = ny().fas(0.12),
        S = ['#8d97b8', '#a3adca', '#76809f'],
        IS = '*#8ff0ff',
        IS2 = '*#c9f6ff';
    for (const s of [-1, 1]) {
        // Hver side er tre steiner oppå hverandre, litt skjevt.
        b.boks(1.7, 1.5, 1.7, S[2], s * 3.5, 0.6, 0, 0, s * 0.12, s * 0.03)
            .boks(1.4, 2.1, 1.35, S[0], s * 3.42, 2.3, 0.02, 0.02, s * -0.16, s * 0.05)
            .boks(1.22, 1.9, 1.2, S[1], s * 3.28, 4.1, 0, -0.02, s * 0.1, s * 0.09)
            .boks(0.9, 3.4, 0.7, S[2], s * 4.7, 1.5, -0.35, -0.06, s * -0.4, s * -0.16);
        b.fas(0);
        // Runene lyser kaldt. De kan leses fra bålet.
        const rune = (y: number, h: number, v: number) =>
            void b
                .boks(0.12, h, 0.12, IS, s * 3.42, y, 0.7, 0, s * -0.16, s * 0.05)
                .boks(0.5, 0.11, 0.12, IS, s * 3.42 + 0.12, y + h * 0.22, 0.71, 0, s * -0.16, v)
                .boks(0.42, 0.11, 0.12, IS2, s * 3.42 - 0.08, y - h * 0.16, 0.71, 0, s * -0.16, -v);
        rune(2.35, 1.35, s * 0.7);
        b.boks(0.34, 0.34, 0.12, IS, s * 3.26, 4.1, 0.63, 0, 0, 0.78);
        b.fas(0.12);
        // Istapper som peker innover fra begge sider, som tenner.
        for (let i = 0; i < 3; i++)
            b.legg(
                new T.ConeGeometry(0.2 - i * 0.03, 1.15 - i * 0.2, 6),
                i % 2 ? '#dff6ff' : '#b8e4f6',
                s * (2.62 - i * 0.12),
                1.2 + i * 1.25,
                0.12,
                0,
                0,
                s * (1.45 + i * 0.1)
            );
        // Filler i Haugkallens rødt, og skaller i tau.
        b.fas(0).legg(
            new T.ConeGeometry(0.42, 1.9, 4, 1, true),
            '#9c2a40',
            s * 2.5,
            3.75,
            0.6,
            Math.PI,
            0.4,
            s * 0.05,
            [1, 1, 0.25]
        );
        stang(b, [s * 4.1, 4.8, 0.75], [s * 4.15, 3.7, 0.95], 0.025, 0.025, TAU, 4);
        ball(b, 0.26, BEIN, s * 4.15, 3.45, 0.97, 0, 0, 0, [1, 0.95, 1], 2);
        for (const k of [-1, 1])
            ball(b, 0.07, '#2a1c30', s * 4.15 + k * 0.1, 3.45, 1.19, 0, 0, 0, [1, 1.2, 0.6], 1);
        b.fas(0.12);
    }
    b.boks(8.6, 1.15, 1.6, S[0], 0, 5.45, 0, 0.02, 0, 0.02)
        .boks(6.4, 0.6, 1.3, S[1], 0.15, 6.2, -0.05, 0, 0.02, -0.02)
        .fas(0);
    for (let i = 0; i < 9; i++) {
        const x = (i - 4) * 0.72 + (tilf() - 0.5) * 0.2,
            h = 0.5 + tilf() * 0.85;
        b.legg(
            new T.ConeGeometry(0.13, h, 6),
            i % 2 ? '#dff6ff' : '#b8e4f6',
            x,
            4.88 - h / 2,
            0.45,
            Math.PI
        );
    }
    // Hodeskallen midt over porten, med horn som bøyer seg ut til hver side.
    ball(b, 0.86, BEIN, 0, 5.75, 0.95, 0, 0, 0, [1.05, 0.92, 0.95], 2);
    ball(b, 0.6, BEIN, 0, 5.1, 1.35, 0.4, 0, 0, [0.95, 1.05, 0.85], 2);
    for (const s of [-1, 1]) {
        ball(b, 0.26, '#241a30', s * 0.36, 5.72, 1.62, 0, 0, s * 0.4, [1, 1.1, 0.5], 1);
        ball(b, 0.13, '*#8ff0ff', s * 0.36, 5.7, 1.74, 0, 0, 0, 1, 1);
        ball(b, 0.08, '#241a30', s * 0.13, 5.06, 1.84, 0, 0, 0, [1, 1.5, 0.5], 0);
        slange(
            b,
            [
                [s * 0.7, 6.1, 0.9],
                [s * 1.7, 6.55, 1.05],
                [s * 2.6, 6.3, 1.4],
                [s * 3.0, 5.6, 1.9],
            ],
            0.3,
            0.05,
            (_, y) => (y < 5.95 ? '#5f4a44' : Math.sin(y * 22) > 0.5 ? '#a8927a' : BEIN2),
            12,
            8
        );
        for (let i = 0; i < 3; i++)
            b.legg(
                new T.ConeGeometry(0.075, 0.34 - i * 0.05, 5),
                '#fff6e2',
                s * (0.12 + i * 0.16),
                4.55 + i * 0.03,
                1.55 - i * 0.12,
                Math.PI
            );
    }
    // Terskelen er slitt av tunge steg.
    b.fas(0.1).boks(6.6, 0.24, 1.5, S[2], 0, 0.02, 0, 0, 0.02).fas(0);
    return b.geo(0.3);
};
