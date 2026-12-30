// Det som står og ligger på skogbunnen og ute på enga: høyt gress, bregner, blomster så høye som deg,
// lyng, myrull, blokker med mose og kjemper som har veltet med rota i været.

import * as T from 'three';
import { bland, jevn, klem, stoy } from '../regler/tall';
import { fro, kvalitet, ny, rekkevidde, stoff, tilf } from './bygg';
import { CE } from './tegninger';
import { berg, grein, krone, mosete, nyv, straa, type Farger, type P3 } from './vekster';

const A = new T.Color(),
    B = new T.Color(),
    TAU = 6.28318;

/* ---------- gress og høye blomster ---------- */
/** Gress du vasser i. Tar fargen fra bakken, som det korte, men er lyst og tørt i toppen. */
export const hoygress = (hoy = true) =>
    straa({
        n: hoy ? 10 : 6,
        h: [0.6, 1.14],
        b: hoy ? 0.024 : 0.04,
        ut: 0.46,
        heng: 0.36,
        rot: '#a9b4a4',
        topp: '#fffbe0',
        tint: 1,
        ledd: hoy ? 3 : 2,
        fro: 261,
    });
/** Det samme gresset et stykke unna: seks brede strå i én trekant hver. Der ser ingen forskjell, og tua er 6 trekanter i stedet for 50. */
export const hoygressUte = () =>
    straa({
        n: 6,
        h: [0.6, 1.14],
        b: 0.06,
        ut: 0.46,
        heng: 0.36,
        rot: '#a9b4a4',
        topp: '#fffbe0',
        tint: 1,
        fro: 261,
    });
/** Det høye gresset bøyer seg unna linsa og for sikten til figuren, ellers så du bare strå. */
export const hoygresstoff = (ut: number) => {
    const m = rekkevidde(stoff({ side: T.DoubleSide }, 'gress'), ut),
        gammel = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
        gammel.call(m, s, r);
        s.vertexShader = s.vertexShader.replace(
            'float hoyG = max(0., transformed.y);',
            `vec2 fraK = rot.xz - cameraPosition.xz, tilJ = jegU.xz - cameraPosition.xz;
 float langs = clamp(dot(fraK, tilJ) / max(dot(tilJ, tilJ), .01), 0., 1.);
 float side = length(fraK - tilJ * langs) + max(0., langs - .82) * 9.;
 float fri = smoothstep(.4, 2.3, side) * smoothstep(1.7, 5.6, length(rot - cameraPosition));
 transformed.y *= mix(.16, 1., fri); transformed.xz *= mix(.45, 1., fri);
 float hoyG = max(0., transformed.y);`
        );
    };
    m.customProgramCacheKey = () => 'taake-hoygress';
    return m;
};
/** Strandrug: blågrønne, stive strå i sanden. */
export const strandgress = () =>
    straa({
        n: 11,
        h: [0.55, 1.05],
        b: 0.026,
        ut: 0.3,
        heng: 0.5,
        rot: '#7f9a68',
        topp: '#dfe3a4',
        tint: 0,
        ledd: 2,
        fro: 262,
    });
/** Geitrams: høye, rosa spir som står i flokk der sola slipper til. */
export const geitrams = () => {
    fro(263);
    const v = nyv(),
        b = ny();
    for (const [x, z, h] of [
        [0, 0, 1.5],
        [0.34, 0.16, 1.22],
        [-0.26, 0.3, 1.34],
        [0.08, -0.36, 1.08],
    ]) {
        grein(b, [x, -0.05, z], [x * 1.25, h * 0.96, z * 1.25], 0.016, 0.008, 3, '#7d5a4a');
        for (let i = 0; i < 4; i++) {
            const a = i * 2.4 + x * 9,
                y = h * (0.16 + i * 0.12),
                l = 0.24;
            v.blad(
                [
                    [x, y, z],
                    [x + Math.cos(a) * l, y + 0.1, z + Math.sin(a) * l],
                ],
                [0.07, 0.04],
                [-Math.sin(a), 0, Math.cos(a)],
                [0, 1, 0],
                CE.mose,
                '#3f7a3c',
                '#7fb054'
            );
        }
        const n = kvalitet.hoy ? 5 : 3;
        for (let i = 0; i < n; i++) {
            const t = i / n;
            A.set('#c9388e').lerp(B.set('#ff9ed2'), 0.25 + t * 0.4 + tilf() * 0.2);
            v.kort(
                [x * 1.2, h * bland(0.58, 0.98, t), z * 1.2],
                [x, 0.8, z + 0.3],
                bland(0.17, 0.07, t),
                A,
                CE.bjork,
                tilf() * 6,
                0
            );
        }
    }
    return v.fast(b, 0).geo();
};
/** Lavendel: en tue med grågrønne blader og lilla aks. */
export const lavendel = (hoy = true) => {
    fro(265);
    const v = nyv(),
        n = hoy ? 11 : 6;
    for (let i = 0; i < n; i++) {
        const a = i * 2.4,
            ut = 0.1 + 0.34 * Math.sqrt(i / n),
            h = 0.42 + tilf() * 0.24,
            [x, z] = [Math.cos(a), Math.sin(a)],
            bred: [number, number, number] = [-z, 0, x];
        v.blad(
            [
                [x * ut * 0.4, 0, z * ut * 0.4],
                [x * ut * 0.8, h * 0.62, z * ut * 0.8],
            ],
            [hoy ? 0.03 : 0.05, hoy ? 0.02 : 0.03],
            bred,
            [0, 1, 0],
            CE.mose,
            '#5d7f58',
            '#9ab882'
        );
        v.blad(
            [
                [x * ut * 0.76, h * 0.5, z * ut * 0.76],
                [x * ut, h * 1.1, z * ut],
            ],
            [hoy ? 0.075 : 0.11, 0.03],
            bred,
            [0, 1, 0],
            CE.mose,
            '#7d5fc4',
            '#c3a8f4'
        );
    }
    return v.geo();
};
/** Hundekjeks: hvite skjermer på tynne stilker. */
export const hundekjeks = () => {
    fro(264);
    const v = nyv(),
        b = ny();
    for (const [x, z, h] of [
        [0, 0, 1.12],
        [0.3, 0.12, 0.9],
        [-0.24, 0.24, 0.98],
        [0.04, -0.32, 0.76],
    ]) {
        grein(b, [x * 0.5, -0.05, z * 0.5], [x, h, z], 0.012, 0.007, 3, '#6f9a4a');
        for (let i = 0; i < 4; i++) {
            const a = i * 1.57 + x * 5,
                q = i ? 0.13 : 0,
                y = h + (i ? 0.03 : 0.08);
            v.blad(
                [
                    [x + Math.cos(a) * q - 0.1, y, z + Math.sin(a) * q],
                    [x + Math.cos(a) * q + 0.1, y + 0.02, z + Math.sin(a) * q],
                ],
                [0.1, 0.1],
                [0, 0.12, 0.99],
                [0, 1, 0],
                CE.mose,
                '#fffdf2',
                '#ffffff'
            );
        }
        const a = x * 7 + 1;
        v.blad(
            [
                [x * 0.6, h * 0.3, z * 0.6],
                [x * 0.6 + Math.cos(a) * 0.36, h * 0.42, z * 0.6 + Math.sin(a) * 0.36],
            ],
            [0.16, 0.15],
            [-Math.sin(a), 0, Math.cos(a)],
            [0, 1, 0],
            CE.bregne,
            '#4d8a3e',
            '#8fbf5a'
        );
    }
    return v.fast(b, 0).geo();
};
/** Myrull: hvite dotter over våt mark. */
export const myrull = () => {
    fro(265);
    const v = nyv(),
        b = ny();
    for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
            d = 0.1 + i * 0.055,
            x = Math.cos(a) * d,
            z = Math.sin(a) * d,
            h = 0.42 + tilf() * 0.3;
        grein(b, [x * 0.6, -0.05, z * 0.6], [x * 1.2, h, z * 1.2], 0.011, 0.007, 3, '#8f9a58');
        v.kort(
            [x * 1.2, h + 0.03, z * 1.2],
            [0.1, 0.9, 0.1],
            0.085,
            A.set('#fffef6'),
            CE.mose,
            a,
            0
        );
    }
    return v.fast(b, 0).geo();
};

/* ---------- bregner og bær ---------- */
/** Store bregner i en krans, som en trakt. Den største rekker deg til brystet. */
export const storbregne = (hoy = true, mork = '#1f5230', lys = '#86bd55') => {
    fro(266);
    const v = nyv(),
        n = hoy ? 9 : 6;
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + tilf() * 0.35,
            l = 0.72 + tilf() * 0.36,
            [c, s] = [Math.cos(a), Math.sin(a)],
            opp = 0.62 + tilf() * 0.26,
            p: P3[] = (hoy ? [0, 0.36, 0.7, 1] : [0, 0.5, 1]).map((q): P3 => [
                c * l * (0.06 + q * 0.94),
                opp * Math.sin(q * 2.15) * 0.98,
                s * l * (0.06 + q * 0.94),
            ]);
        A.set(mork).lerp(B.set(lys), 0.5 + tilf() * 0.5);
        v.blad(
            p,
            p.map(() => 0.25 * l + 0.05),
            [-s, 0, c],
            [c * 0.45, 0.88, s * 0.45],
            CE.bregne,
            mork,
            A.clone(),
            { staaende: true }
        );
    }
    return v.geo();
};
export const storTaakebregne = (hoy = true) => storbregne(hoy, '#322a72', '#c08df0');
/** Blåbærlyng: lave, tette puter med blå prikker. */
export const blaabaer = () => {
    fro(267);
    const v = nyv(),
        b = ny();
    krone(
        v,
        [
            [0, 0.12, 0, 0.36],
            [0.4, 0.09, 0.16, 0.28],
            [-0.34, 0.1, -0.2, 0.3],
        ],
        kvalitet.niva > 1 ? 7 : kvalitet.hoy ? 5 : 4,
        ['#23502f', '#4f8a3a', '#93b84e'] as Farger,
        { kort: 0.25, celle: CE.bjork, t: 0, flat: 0.55 }
    );
    if (kvalitet.hoy)
        for (let i = 0; i < 7; i++) {
            const a = i * 2.4,
                d = 0.16 + i * 0.05;
            v.kort(
                [Math.cos(a) * d, 0.27 - i * 0.012, Math.sin(a) * d],
                [Math.cos(a) * 0.4, 0.9, Math.sin(a) * 0.4],
                0.038,
                A.set(i % 3 ? '#3b4fa8' : '#6f86dc'),
                CE.mose,
                a,
                0
            );
        }
    return v.fast(b, 0).geo();
};
/** En tett busk så høy som to av deg: hassel og selje i skogbrynet. */
export const storbusk = (fin = true) => {
    fro(268);
    const v = nyv();
    const dotter: [number, number, number, number][] = [];
    for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
            d = i ? 0.95 + (i % 3) * 0.22 : 0.1,
            h = i ? 1.15 + ((i * 0.618) % 1) * 1.25 : 2.5;
        dotter.push([Math.cos(a) * d, h, Math.sin(a) * d, 0.62 + tilf() * 0.26]);
        v.ror(
            [
                [Math.cos(a) * 0.12, -0.2, Math.sin(a) * 0.12],
                [Math.cos(a) * d * 0.45, h * 0.5, Math.sin(a) * d * 0.45],
                [Math.cos(a) * d * 0.95, h, Math.sin(a) * d * 0.95],
            ],
            [0.055, 0.04, 0.015],
            3,
            '#7a6353',
            { ledd: 2, celle: null }
        );
    }
    dotter.push([0, 1.2, 0, 0.8]);
    return krone(v, dotter, fin && kvalitet.hoy ? 11 : 5, ['#24532c', '#5f9738', '#c0d662'], {
        kort: fin && kvalitet.hoy ? 0.42 : 0.62,
        t: 2,
    }).geo();
};

/* ---------- stein og veltede stammer ---------- */
/** Blokk med mose på toppen og bregner i sprekkene. `s` = 1 er halvannen meter høy. */
export const blokk = (n: number, d = 2) => {
    fro(270 + n);
    const b = ny(),
        v = nyv(),
        f =
            n === 2
                ? (_: number, y: number) =>
                      A.set('#2c2129')
                          .lerp(B.set('#6b5560'), jevn(y, 0.2, 1.7))
                          .clone()
                : n === 3
                  ? (x: number, y: number, z: number) =>
                        A.set('#4d4686')
                            .lerp(B.set('#8a80c4'), jevn(y, 0, 1.4))
                            .lerp(
                                B.set('#58d6c4'),
                                jevn(y + 0.4 * stoy(x * 2, z * 2), 1, 1.6) * 0.8
                            )
                            .clone()
                  : mosete('#a7a2b0', '#7d788c', 1.55);
    if (n % 2 === 0) {
        berg(b, 1.3, [0, 0.55, 0], [1.1, 0.92, 0.95], f, d, 11);
        berg(b, 0.6, [1.15, 0.2, 0.6], [1.1, 0.85, 1], f, d - 1, 7);
        if (d > 1) berg(b, 0.34, [-1.2, 0.1, 0.7], [1, 0.8, 1.1], '#9d98a8', 0, 6);
    } else {
        // To som ligger mot hverandre.
        berg(b, 1.15, [-0.35, 0.5, 0], [0.85, 1.15, 1.05], f, d, 10);
        berg(b, 0.95, [0.8, 0.35, 0.25], [1, 0.9, 1.1], f, d, 9);
    }
    v.fast(b, 0.4);
    if (d > 1) {
        const m = kvalitet.hoy ? 9 : 4;
        for (let i = 0; i < m; i++) {
            const a = i * 2.4 + n,
                q = 0.25 + (i / m) * 0.62;
            if (n === 2) break;
            if (n === 3) A.set('#2f9c98').lerp(B.set('#8ff0e6'), tilf());
            else A.set('#4f7a34').lerp(B.set('#a5c45a'), tilf());
            v.kort(
                [Math.cos(a) * q, 1.5 - q * q * 0.75, Math.sin(a) * q],
                [Math.cos(a) * 0.3, 0.9, Math.sin(a) * 0.3],
                0.24 + tilf() * 0.14,
                A,
                CE.mose,
                a,
                0
            );
        }
    }
    return v.geo();
};
/** Stubben etter et tre: radius 1 og en meter høy. Kuttet er lyst, med fliser der treet knakk. */
export const stubbe = () => {
    fro(271);
    const v = nyv(),
        b = ny();
    v.ror(
        [
            [0, -0.5, 0],
            [0, 0.12, 0],
            [0, 0.45, 0],
            [0, 0.92, 0],
        ],
        [1.7, 1.28, 1.04, 0.98],
        10,
        (y, a) =>
            A.set('#4d3a30')
                .lerp(B.set('#8d6d57'), klem(0.35 + y * 0.4 + 0.3 * Math.sin(a * 5), 0, 1))
                .clone(),
        { ledd: 4, celle: CE.bark }
    );
    for (let i = 0; i < 5; i++) {
        const a = i * 1.257 + 0.3,
            [c, s] = [Math.cos(a), Math.sin(a)];
        v.ror(
            [
                [c * 0.7, 0.42, s * 0.7],
                [c * 1.6, 0.12, s * 1.6],
                [c * 2.5, -0.25, s * 2.5],
            ],
            [0.42, 0.28, 0.08],
            5,
            '#6b5243',
            { ledd: 3, celle: null }
        );
    }
    b.ror(0.97, 0.97, 0.06, 10, '#f0cf9a', 0, 0.92, 0);
    b.ror(0.66, 0.66, 0.064, 10, '#dcb27c', 0, 0.922, 0);
    b.ror(0.3, 0.3, 0.068, 8, '#c99b66', 0, 0.924, 0);
    for (let i = 0; i < 4; i++)
        b.kjegle(
            0.14,
            0.5 + tilf() * 0.4,
            4,
            '#e8c48c',
            -0.55 + i * 0.32,
            1.1,
            -0.72 + tilf() * 0.2
        );
    return v.fast(b, 0.1).geo();
};
/** Visne blader og nåler som ligger strødd på bakken under trærne. */
export const lovdekke = () => {
    fro(272);
    const v = nyv(),
        n = kvalitet.hoy ? 15 : 9;
    for (let i = 0; i < n; i++) {
        const a = i * 2.4,
            d = Math.sqrt((i + 0.5) / n) * 1.05,
            r = tilf() * TAU,
            l = 0.085 + tilf() * 0.07,
            [x, z] = [Math.cos(a) * d, Math.sin(a) * d],
            y = 0.035 + tilf() * 0.03;
        A.set(['#c98a3c', '#a8632f', '#d9b04c', '#8a5a34'][i % 4]);
        v.blad(
            [
                [x - Math.cos(r) * l, y, z - Math.sin(r) * l],
                [x + Math.cos(r) * l, y + 0.03, z + Math.sin(r) * l],
            ],
            [l * 0.95, l * 0.95],
            [-Math.sin(r), 0.25, Math.cos(r)],
            [0, 1, 0],
            CE.bjork,
            A.clone(),
            A.clone()
        );
    }
    return v.geo();
};
/** En råtten stokk i skogbunnen, med mose på ryggen og sopp i sida. */
export const stokk = () => {
    fro(274);
    const v = nyv(),
        b = ny(),
        L = 2.1;
    v.ror(
        [
            [0.06, 0.24, -L],
            [-0.05, 0.2, -L * 0.3],
            [0.03, 0.22, L * 0.4],
            [0, 0.16, L],
        ],
        [0.31, 0.29, 0.26, 0.21],
        8,
        (y, a) => {
            A.set('#4c382d').lerp(B.set('#86654f'), 0.5 + 0.5 * Math.sin(a * 3));
            return A.lerp(B.set('#7da045'), jevn(y, 0.26, 0.46) * 0.9).clone();
        },
        { ledd: 6, celle: CE.bark }
    );
    for (const [z, r, y] of [
        [-L, 0.31, 0.24],
        [L, 0.21, 0.16],
    ])
        b.ror(r * 0.96, r * 0.96, 0.03, 9, '#c9a274', 0.02, y, z, Math.PI / 2);
    v.ror(
        [
            [0.1, 0.3, 0.5],
            [0.55, 0.62, 0.9],
        ],
        [0.09, 0.03],
        4,
        '#75594a',
        { ledd: 1, celle: null }
    );
    for (let i = 0; i < 4; i++)
        b.legg(
            new T.ConeGeometry(0.13 - i * 0.015, 0.07, 7),
            i % 2 ? '#e8b878' : '#d99a5c',
            -0.27,
            0.24 + (i % 2) * 0.1,
            -1.2 + i * 0.27
        );
    return v.fast(b, 0.1).geo();
};
/** Puter av mose, bløte og lysegrønne, som gror over røtter og stein. */
export const mosepute = () => {
    fro(273);
    const b = ny();
    for (const [x, z, r] of [
        [0, 0, 0.46],
        [0.5, 0.2, 0.32],
        [-0.36, 0.38, 0.3],
        [0.1, -0.48, 0.26],
    ])
        berg(
            b,
            r,
            [x, -r * 0.14, z],
            [1, 0.46, 1],
            (_, y) => A.set('#41702f').lerp(B.set('#a9c95a'), jevn(y, 0, r * 0.4)),
            kvalitet.niva > 1 && r > 0.4 ? 2 : 1,
            0
        );
    return b.geo();
};
/** Lengden på en veltet stamme, og hvor høyt den ligger. Du kan gå oppå den. */
export const VELT = { lengde: 15, r: 0.78, topp: 1.62, plate: 2.6 };
/** En kjempe som har gått over ende: rota står som en vegg, og stammen ligger bortover langs +z. */
export const velt = (fin = true) => {
    fro(280);
    const v = nyv(),
        { lengde: L, r } = VELT,
        bark = (_: number, a: number, t: number) => {
            const opp = Math.sin(a);
            A.set('#5d4637').lerp(B.set('#97745b'), 0.4 + 0.4 * Math.sin(a * 3 + t * 9));
            const m = jevn(opp + 0.3 * stoy(t * 9, a), -0.1, 0.55);
            A.lerp(B.set('#7f9f45'), m * 0.85);
            return A.multiplyScalar(0.6 + 0.4 * jevn(opp, -0.9, 0.3));
        },
        // Røret begynner med x-aksen, så her er opp der sinus er størst.
        rad = [r * 1.15, r, r * 0.9, r * 0.74, r * 0.6];
    v.ror(
        [
            [0, VELT.topp - r, 0.1],
            [0.12, VELT.topp - r - 0.02, L * 0.3],
            [-0.1, VELT.topp - r - 0.12, L * 0.62],
            [0.1, VELT.topp - r - 0.24, L],
        ],
        rad,
        fin ? 11 : 6,
        bark,
        { ledd: fin ? 11 : 4, celle: fin ? CE.bark : null }
    );
    const b = ny();
    // Bruddet i enden, og rotkaka med jord og stein.
    b.ror(r * 0.58, r * 0.58, 0.05, 9, '#d9b489', 0.1, VELT.topp - r - 0.24, L, Math.PI / 2);
    berg(
        b,
        1,
        [0, 1.35, -0.25],
        [2.25, 2.1, 0.62],
        (x, y, z) =>
            A.set('#4a3527').lerp(
                B.set('#7d5b42'),
                klem(0.5 + stoy(x * 1.6, y * 1.6 + z) * 1.2, 0, 1)
            ),
        fin ? 2 : 1,
        8
    );
    v.fast(b, 0.3);
    const n = fin ? 13 : 7;
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + tilf() * 0.3,
            l = 1.5 + tilf() * 1.4,
            [c, s] = [Math.cos(a), Math.sin(a)];
        if (s < -0.75) continue;
        v.ror(
            [
                [c * 0.7, 1.35 + s * 0.7, -0.3],
                [c * 1.7, 1.35 + s * 1.6, -0.65],
                [
                    c * (1.6 + l * 0.6) + tilf() * 0.4,
                    1.35 + s * (1.5 + l * 0.6),
                    -0.4 - tilf() * 0.9,
                ],
            ],
            [0.2, 0.12, 0.025],
            fin ? 5 : 3,
            i % 3 ? '#6b4f3d' : '#8a6a52',
            { ledd: fin ? 4 : 2, celle: fin ? CE.bark : null }
        );
    }
    // Knekte greiner, og ungt liv som har slått rot oppå stammen.
    for (let i = 0; i < (fin ? 7 : 3); i++) {
        const z = 5 + i * 1.35,
            a = 0.3 + ((i * 0.618) % 1) * 2.5,
            l = 0.7 + tilf() * 1.5;
        v.ror(
            [
                [Math.cos(a) * r * 0.6, VELT.topp - r + Math.sin(a) * r * 0.6, z],
                [Math.cos(a) * (r + l), VELT.topp - r + Math.sin(a) * (r + l * 0.8), z + l * 0.5],
            ],
            [0.11, 0.03],
            4,
            '#75594a',
            { ledd: 1, celle: null }
        );
    }
    if (fin)
        for (let i = 0; i < 4; i++) {
            const z = 2.2 + i * 2.9;
            for (let k = 0; k < 5; k++) {
                const a = (k / 5) * TAU + i,
                    l = 0.42 + tilf() * 0.2,
                    [c, s] = [Math.cos(a), Math.sin(a)];
                v.blad(
                    [
                        [0, VELT.topp - 0.04, z],
                        [c * l * 0.5, VELT.topp + 0.26, z + s * l * 0.5],
                        [c * l, VELT.topp + 0.16, z + s * l],
                    ],
                    [0.12, 0.13, 0.1],
                    [-s, 0, c],
                    [c * 0.3, 0.9, s * 0.3],
                    CE.bregne,
                    '#23582f',
                    '#86bd55',
                    { staaende: true }
                );
            }
        }
    return v.geo();
};

/** En pinne som ligger i sanda eller graset, med en liten kvist. */
export const pinne = () =>
    ny()
        .ror(0.05, 0.035, 0.95, 6, '#a87b4c', 0, 0.07, 0, 0, 0.4, 1.5708)
        .ror(0.026, 0.014, 0.34, 5, '#8f6540', 0.18, 0.16, 0.06, 0.5, 0.4, 0.9)
        .geo(0.1);
/** En løs stein som passer i hånda. */
export const smaastein = () =>
    ny()
        .kule(0.17, '#a9a4ba', 0, 0.1, 0, 0.2, 0.3, 0, [1.2, 0.8, 1], 1)
        .kule(0.09, '#c4bfd0', 0.2, 0.06, 0.1, 0, 0.9, 0, [1.1, 0.8, 1], 1)
        .geo(0.1);
/** Et knippe siv: lange strå, og noen med brun topp. */
export const siv = () => {
    const b = ny();
    for (let i = 0; i < 13; i++) {
        const a = i * 2.4,
            d = 0.05 + (i % 5) * 0.055,
            h = 1.15 + ((i * 7) % 5) * 0.13,
            lut = 0.05 + (i % 4) * 0.035;
        b.ror(
            0.02,
            0.008,
            h,
            4,
            i % 3 ? '#7fae4e' : '#a3c163',
            Math.sin(a) * d + (Math.sin(a) * lut * h) / 2,
            h / 2,
            Math.cos(a) * d + (Math.cos(a) * lut * h) / 2,
            Math.cos(a) * lut,
            0,
            -Math.sin(a) * lut
        );
        if (i % 3 === 0)
            b.ror(
                0.034,
                0.034,
                0.2,
                6,
                '#7a4a2a',
                Math.sin(a) * (d + lut * h),
                h - 0.02,
                Math.cos(a) * (d + lut * h),
                Math.cos(a) * lut,
                0,
                -Math.sin(a) * lut
            );
    }
    return b.geo(0.2);
};
