// Trærne i landet, i full størrelse. Lauvtrær på 10-18 meter, graner og furuer på 18-30, og kjemper
// på 35-55 med røtter du kan gå under. Krona begynner høyt, så kameraet ser inn under den.
// Hver form finnes i to utgaver: `fin` til det som er nær, og en enklere med samme omriss lenger unna.

import * as T from 'three';
import { bland, jevn, klem, stoy } from '../regler/tall';
import { fro, kvalitet, ny, tilf } from './bygg';
import { CE, type Celle } from './tegninger';
import {
    krone,
    nyv,
    type Barkfarge,
    type Dott,
    type Farger,
    type P3,
    type Vekstmodell,
} from './vekster';

const A = new T.Color(),
    B = new T.Color(),
    TAU = 6.28318;
const mix = (a: string, b: string, t: number) => A.set(a).lerp(B.set(b), klem(t, 0, 1));
/** Hvor mye mer lauv trærne får på de høyeste bildevalgene. */
const ekstra = () => [0.7, 1, 1.35, 1.8][kvalitet.hoy ? Math.max(1, kvalitet.niva) : 0];

/* ---------- stammer ---------- */
const MOSE = '#7f9a45';
/** Bark som er mørk nederst og inne i krona, med mose på den ene sida nær bakken. */
const barkfarge =
    (lys: string, mork: string, H: number, mose = 0.75, mosehoyde = 3): Barkfarge =>
    (y, a, t) => {
        mix(mork, lys, 0.25 + 0.6 * jevn(y, 0.2, 3.4) + 0.18 * Math.sin(a * 3 + y * 1.3));
        const m =
            mose *
            (1 - jevn(y, mosehoyde * 0.35, mosehoyde * (1 + 0.4 * Math.sin(a * 2 + 1)))) *
            jevn(Math.cos(a - 1.9) + 0.35 * Math.sin(y * 2.3 + a), -0.5, 0.7);
        if (m > 0.01) A.lerp(B.set(MOSE), m);
        A.multiplyScalar((0.62 + 0.38 * jevn(y, -0.4, 1.1)) * (1 - 0.42 * jevn(t, 0.6, 0.95)));
        return y > H ? A.multiplyScalar(0.8) : A;
    };
/** Stammen blir bredere mot bakken, med tydelige røtter som stikker ut. */
const rotbuk =
    (n: number, hoyt: number, ut: number, vri = 0) =>
    (y: number, a: number) => {
        const k = 1 - jevn(y, -0.3, hoyt);
        return 1 + k * k * (ut * 0.35 + ut * Math.pow(0.5 + 0.5 * Math.cos(a * n + vri), 2.2));
    };
/** Midten av stammen i høyden `y`. */
const paa = (sti: P3[], y: number): P3 => {
    for (let i = 1; i < sti.length; i++)
        if (y <= sti[i][1] || i === sti.length - 1) {
            const [a, b] = [sti[i - 1], sti[i]],
                t = klem((y - a[1]) / (b[1] - a[1] || 1), 0, 1);
            return [bland(a[0], b[0], t), y, bland(a[2], b[2], t)];
        }
    return sti[0];
};
/** Fra under bakken til toppen, med litt sving. `skjev` er hvor langt til siden toppen havner. */
const stammesti = (H: number, skjev: [number, number], bue: number): P3[] => {
    const v = tilf() * TAU,
        s = (t: number): P3 => [
            skjev[0] * t * t + Math.sin(v) * bue * Math.sin(t * Math.PI * 1.4),
            t * H,
            skjev[1] * t * t + Math.cos(v) * bue * Math.sin(t * Math.PI * 1.4),
        ];
    return [[0, -1.1, 0], [0, 0.25, 0], [...s(0.09)] as P3, s(0.34), s(0.64), s(1)];
};
const stamme = (
    v: Vekstmodell,
    sti: P3[],
    r: number,
    f: string | Barkfarge,
    fin: boolean,
    o: {
        rot?: number;
        ut?: number;
        hoyt?: number;
        topp?: number;
        celle?: Celle;
        n?: number;
        /** Tykkelsen i hvert punkt, når stammen skal være jevntykk et stykke opp. */
        rad?: number[];
    } = {}
) => {
    const { rot = 5, ut = 0.75, hoyt = 1.7, topp = 0.16, celle = CE.bark, n = 10 } = o;
    v.ror(
        sti,
        (o.rad ?? [1.08, 1, 0.93, 0.74, 0.46, topp]).map((q) => q * r),
        fin ? n : 5,
        f,
        fin
            ? { ledd: 13, celle, buk: rotbuk(rot, hoyt, ut, tilf() * 6) }
            : { ledd: 4, celle: null, buk: rotbuk(3, hoyt, ut * 0.6) }
    );
};

/* ---------- lauvkroner ---------- */
type Kronemal = {
    /** Høyden på toppen, hvor krona begynner, og hvor bred den er (radius). */
    H: number;
    y0: number;
    R: number;
    /** Hvor mange greiner med lauv ytterst, og hvor store lauvskyene er. */
    n: number;
    sky: [number, number];
    /** Bredden fra bunn (0) til topp (1) av krona. */
    form: (t: number) => number;
    flat?: number;
    vri?: number;
    /** Hvor ofte en grein får ei mindre sky ved siden av. */
    side?: number;
    kjerne?: number;
};
type Kronebygg = { grener: { fra: P3; til: P3; r: number }[]; dotter: Dott[] };
/** Setter lauvskyer ytterst på greinene. Mellom dem er det luft, så du ser himmel gjennom krona. */
const lagKrone = (sti: P3[], m: Kronemal): Kronebygg => {
    const ut: Kronebygg = { grener: [], dotter: [] },
        h = m.H - m.y0,
        flat = m.flat ?? 0.85;
    for (let i = 0; i < m.n; i++) {
        const t = m.n > 1 ? i / (m.n - 1) : 0.5,
            a = i * 2.39996 + (tilf() - 0.5) * 0.7 + (m.vri ?? 0),
            rd = bland(m.sky[0], m.sky[1], tilf()) * (1 - 0.22 * t),
            l = Math.max(0.15, m.form(t) * m.R - rd * 0.6) * (0.84 + tilf() * 0.26),
            y = m.y0 + rd * flat * 0.75 + t * (h - rd * flat * 1.5) + (tilf() - 0.5) * 0.7,
            c = paa(sti, y),
            e: P3 = [c[0] + Math.cos(a) * l, y, c[2] + Math.sin(a) * l];
        ut.dotter.push([...e, rd]);
        ut.grener.push({
            fra: paa(sti, Math.max(m.y0 * 0.72, y - l * 0.62 - 0.4)),
            til: e,
            r: 0.035 + rd * 0.055 + (1 - t) * 0.03,
        });
        if (tilf() < (m.side ?? 0.55)) {
            const b = a + (tilf() < 0.5 ? 1 : -1) * (0.45 + tilf() * 0.4),
                q = l * (0.62 + tilf() * 0.3);
            ut.dotter.push([
                c[0] + Math.cos(b) * q,
                y - rd * 0.35 + (tilf() - 0.4) * rd,
                c[2] + Math.sin(b) * q,
                rd * (0.55 + tilf() * 0.2),
            ]);
        }
    }
    // Mørkt lauv inne ved stammen, så krona har dybde.
    for (let i = 0; i < (m.kjerne ?? 2); i++) {
        const y = m.y0 + h * (0.42 + (0.4 * i) / Math.max(1, (m.kjerne ?? 2) - 1 || 1)),
            c = paa(sti, y);
        ut.dotter.push([c[0], y, c[2], m.R * 0.36]);
    }
    return ut;
};
/** Hvor mange kort ei sky trenger når kortet er `kort` meter fra midten til kanten. */
const kortfor = (kort: number, tett: number) => (r: number) =>
    Math.max(5, Math.round((tett * r * r) / (kort * kort)));
const kledKrone = (
    v: Vekstmodell,
    k: Kronebygg,
    f: Farger,
    fin: boolean,
    o: {
        kort: number;
        celle?: Celle;
        flat?: number;
        t?: number;
        bark?: string | Barkfarge;
        tett?: number;
        grov?: number;
        barkcelle?: Celle;
        glatt?: number;
    }
) => {
    const hoy = kvalitet.hoy,
        kort = fin
            ? o.kort * (hoy ? 1 / Math.sqrt(ekstra()) ** 0.5 : 1.35)
            : o.kort * (o.grov ?? 1.95),
        tett = (o.tett ?? 4.4) * (fin ? Math.sqrt(ekstra()) : 0.82);
    k.grener.forEach(({ fra, til, r }, i) => {
        if (!fin && i % 3) return;
        const m: P3 = [
            bland(fra[0], til[0], 0.55),
            bland(fra[1], til[1], 0.38),
            bland(fra[2], til[2], 0.55),
        ];
        v.ror([fra, m, til], [r, r * 0.7, r * 0.22], fin ? (hoy ? 5 : 4) : 3, o.bark ?? '#5b4335', {
            ledd: fin && hoy ? 4 : 2,
            celle: fin ? (o.barkcelle ?? CE.bark) : null,
        });
    });
    krone(v, k.dotter, kortfor(kort, tett), f, {
        celle: o.celle ?? CE.lov,
        kort,
        t: o.t ?? 2,
        flat: o.flat ?? 0.85,
        glatt: o.glatt ?? 0.4,
    });
};
const EIK: Farger = ['#1f4d2b', '#5c9438', '#c3d65c'],
    ASK: Farger = ['#1d4f38', '#4c9146', '#a8cf62'],
    LIND: Farger = ['#2a5a2a', '#76a53a', '#dbe26e'],
    EIKBARK = ['#a88265', '#5e4536'] as const,
    ASKBARK = ['#a89684', '#645648'] as const;
/** Fire lauvtrær: høy eik, slank ask, bred gammel eik, og to stammer fra samme rot. */
const lauv = (n: number, fin: boolean) => {
    fro(1500 + n);
    const v = nyv();
    if (n === 3) {
        for (const s of [-1, 1]) {
            const H = s > 0 ? 14.5 : 12.2,
                sti = stammesti(H * 0.92, [s * 2.3, s * 0.8], 0.25).map(([x, y, z]): P3 => [
                    x + s * 0.28,
                    y,
                    z,
                ]),
                bark = barkfarge(ASKBARK[0], ASKBARK[1], H * 0.7);
            stamme(v, sti, 0.36, bark, fin, { rot: 4, ut: 0.6, n: 8 });
            kledKrone(
                v,
                lagKrone(sti, {
                    H,
                    y0: 5.6,
                    R: 3.5,
                    n: 7,
                    sky: [1.15, 1.75],
                    form: (t) => Math.sin(Math.PI * (0.24 + 0.62 * t)),
                    vri: s,
                    kjerne: 1,
                }),
                LIND,
                fin,
                { kort: 0.95, bark }
            );
        }
        return v.geo();
    }
    const [H, y0, R, r, f, b] = (
        [
            [15.5, 5.6, 5.2, 0.5, EIK, EIKBARK],
            [17.6, 6.4, 3.7, 0.42, ASK, ASKBARK],
            [13, 4.7, 6.9, 0.8, EIK, EIKBARK],
        ] as const
    )[n];
    const sti = stammesti(H * (n === 2 ? 0.74 : 0.92), n === 1 ? [0.5, 0.3] : [1, -0.6], 0.3),
        bark = barkfarge(b[0], b[1], H * 0.7);
    stamme(v, sti, r, bark, fin, { rot: n === 2 ? 6 : 5, ut: n === 2 ? 0.95 : 0.8 });
    kledKrone(
        v,
        lagKrone(sti, {
            H,
            y0,
            R,
            n: [11, 11, 13][n],
            sky: [
                [1.45, 2.2],
                [1.2, 1.75],
                [1.5, 2.25],
            ][n] as [number, number],
            form: [
                (t: number) => Math.pow(Math.sin(Math.PI * (0.22 + 0.62 * t)), 0.8),
                (t: number) => Math.pow(Math.sin(Math.PI * (0.16 + 0.74 * t)), 0.7),
                (t: number) => Math.pow(Math.sin(Math.PI * (0.3 + 0.55 * t)), 0.75),
            ][n],
            flat: n === 2 ? 0.7 : 0.85,
            kjerne: n === 1 ? 3 : 2,
        }),
        f,
        fin,
        { kort: n === 1 ? 0.92 : 1.05, flat: n === 2 ? 0.7 : 0.85, bark }
    );
    return v.geo();
};

/* ---------- bjørk ---------- */
const BJ: Farger = ['#48803a', '#97c04c', '#ecf094'];
const neverfarge: Barkfarge = (y, a, t) => {
    mix('#4a4048', '#fbf6ee', jevn(y + 0.25 * Math.sin(a * 3), 0.15, 1.5));
    return A.multiplyScalar(1 - 0.3 * jevn(t, 0.55, 0.95));
};
/** Slanke, bøyde stammer og ei lett krone med kvister som henger. */
const bjork = (n: number, fin: boolean) => {
    fro(1520 + n);
    const v = nyv(),
        stammer: [number, number, number, number][] = [
            [
                // Høyde, skjevhet i x og z, og hvor den står.
                [16.5, 2.1, 0.6, 0],
            ],
            [
                [14.6, 1.9, 0.9, 0.2],
                [12.2, -2.4, 0.2, -0.22],
            ],
            [[12.4, -3.2, 1.4, 0]],
        ][n] as [number, number, number, number][];
    stammer.forEach(([H, sx, sz, x0], i) => {
        const sti = stammesti(H * 0.95, [sx, sz], 0.42).map(([x, y, z]): P3 => [
                x + x0,
                y,
                z + x0 * 0.4,
            ]),
            r = 0.2 + H * 0.0045;
        stamme(v, sti, r, neverfarge, fin, {
            rot: 4,
            ut: 0.5,
            hoyt: 0.9,
            topp: 0.14,
            celle: CE.never,
            n: 8,
        });
        const k = lagKrone(sti, {
            H,
            y0: H * 0.36,
            R: H * 0.165,
            n: 10,
            sky: [0.75, 1.2],
            form: (t) => Math.pow(Math.sin(Math.PI * (0.2 + 0.72 * t)), 0.75),
            vri: i * 2,
            side: 0.7,
            kjerne: 1,
        });
        kledKrone(v, k, BJ, fin, {
            kort: 0.78,
            celle: CE.bjork,
            tett: 4,
            bark: '#cfc4be',
            grov: 1.8,
            barkcelle: CE.never,
        });
        // Kvister som henger rett ned under skyene.
        if (fin)
            for (const [x, y, z, rd] of k.dotter.slice(0, 11)) {
                A.set(BJ[1]).lerp(B.set(BJ[2]), tilf() * 0.4);
                v.kort(
                    [x + (tilf() - 0.5) * rd, y - rd * 0.95, z + (tilf() - 0.5) * rd],
                    [0.2, 0.6, 0.4],
                    0.95 + tilf() * 0.35,
                    A,
                    CE.bjork,
                    0,
                    2,
                    0.42
                );
            }
    });
    return v.geo();
};

/* ---------- gran ---------- */
type Granmal = {
    H: number;
    /** Der de levende greinene begynner, og hvor lange de er nederst. */
    y0: number;
    B: number;
    r: number;
    kranser: number;
    skjev?: [number, number];
    /** Toppen er knekt av i denne høyden. */
    knekt?: number;
    sno?: boolean;
    /** Greiner som mangler, 0-1. */
    glissen?: number;
};
const GRANFARGE = ['#12362f', '#2f7449', '#8fbf68'],
    SNOFARGE = ['#294a4c', '#a9c4cc', '#fbfdff'],
    GRANBARK = ['#8a6650', '#4b382e'] as const;
/** Greinene ligger i kranser og henger mer jo lenger nede de er. Under dem henger det kvister. */
const granbar = (v: Vekstmodell, sti: P3[], m: Granmal, fin: boolean) => {
    const hoy = kvalitet.hoy,
        f = m.sno ? SNOFARGE : GRANFARGE,
        n = fin
            ? hoy
                ? m.kranser
                : Math.round(m.kranser * 0.72)
            : Math.round(m.kranser * (hoy ? 0.62 : 0.5)),
        topp = m.knekt ?? m.H;
    // En mørk kjerne, så du ikke ser tvers gjennom.
    for (let i = 0; i < (fin ? 4 : 3); i++) {
        const t = i / (fin ? 4 : 3),
            y = bland(m.y0 + 0.6, topp, t),
            c = paa(sti, y);
        v.skjort(
            y,
            // Den øverste er smal og kort, så kvistene i toppen synes utenpå den.
            ((topp - m.y0) / (fin ? 4 : 3)) * (t > 0.6 && !m.knekt ? 0.86 : 1.15),
            0.06,
            m.B *
                Math.pow(1 - t * (topp / m.H), 0.9) *
                (fin ? 0.5 : 0.62) *
                (t > 0.6 && fin ? 0.66 : 1),
            6,
            i + m.H,
            '#0c2622',
            m.sno ? '#4d6f74' : ['#1b4537', '#20503d', '#265b43', '#2c6549'][i],
            0,
            [c[0], c[2]]
        );
    }
    for (let i = 0; i < n; i++) {
        const t0 = i / n,
            y = bland(m.y0, m.H - 0.5, t0) + (tilf() - 0.5) * 0.4;
        if (y > topp) break;
        const t = klem((y - m.y0) / (m.H - m.y0), 0, 1),
            L =
                m.B * Math.pow(1 - t, 0.74) * (0.9 + 0.25 * tilf()) +
                bland(0.32, 0.62, jevn(m.H, 5, 20)),
            antall = fin ? Math.round(bland(7, 4, t)) : t > 0.7 ? 4 : 5,
            c = paa(sti, y),
            vri = tilf() * 6;
        for (let k = 0; k < antall; k++) {
            if (tilf() < (m.glissen ?? 0.06)) continue;
            const a = vri + ((k + (tilf() - 0.5) * 0.5) / antall) * TAU,
                l = L * (0.78 + tilf() * 0.36),
                heng = bland(0.78, 0.12, Math.pow(t, 1.3)) + (tilf() - 0.5) * 0.18,
                [ca, sa] = [Math.cos(a), Math.sin(a)],
                pt = (q: number, ned: number): P3 => [
                    c[0] + ca * l * q,
                    y - ned * l,
                    c[2] + sa * l * q,
                ],
                lys = klem(0.18 + t * 0.55 + (tilf() - 0.5) * 0.3, 0, 1),
                rot = mix(f[0], f[1], lys * 0.6).clone(),
                spiss = mix(f[1], f[2], lys * (m.sno ? 1.4 : 1)).clone(),
                p = fin
                    ? [pt(0.02, 0), pt(0.52, heng * 0.42), pt(1, heng * 0.78)]
                    : [pt(0.02, 0), pt(1, heng * 0.78)],
                bred = l * (fin ? 0.36 : 0.5) + 0.12;
            v.blad(
                p,
                fin ? [bred * 0.7, bred, bred * 0.55] : [bred * 0.9, bred * 0.8],
                [-sa, 0, ca],
                [ca * 0.72, 0.69, sa * 0.72],
                CE.grangrein,
                rot,
                spiss
            );
            // Gardinen av kvister som henger ned fra greina. Den gir fylde når du ser treet fra siden.
            if (l > 0.9 && (fin || k % 2 === 0)) {
                const hh = l * (fin ? 0.19 : 0.25) + 0.16,
                    kort = p.map((_, q) => hh * (q === 0 ? 0.75 : q === p.length - 1 ? 0.3 : 1));
                v.blad(
                    p.map(([x, yy, z], q): P3 => {
                        // Ikke helt ut til spissen, ellers får greina en firkantet ende.
                        const siste = q === p.length - 1;
                        return [
                            siste ? bland(c[0], x, 0.86) : x,
                            yy + (siste ? heng * 0.1 * l : 0) - kort[q] * 0.86,
                            siste ? bland(c[2], z, 0.86) : z,
                        ];
                    }),
                    kort,
                    [0, 1, 0],
                    [ca * 0.8 - sa * 0.3, 0.35, sa * 0.8 + ca * 0.3],
                    CE.bar,
                    rot,
                    mix(f[0], f[1], lys + 0.35).clone()
                );
            }
        }
    }
};
/** Tørre, korte greiner nede på stammen, med skjegglav som henger. */
const kvister = (
    v: Vekstmodell,
    sti: P3[],
    n: number,
    fra: number,
    til: number,
    l: number,
    lav: number,
    f = '#75604f'
) => {
    for (let i = 0; i < n; i++) {
        const y = bland(fra, til, (i + tilf() * 0.6) / n),
            a = i * 2.4 + tilf(),
            c = paa(sti, y),
            q = l * (0.55 + tilf() * 0.7),
            e: P3 = [c[0] + Math.cos(a) * q, y + q * (0.12 - tilf() * 0.4), c[2] + Math.sin(a) * q];
        v.ror([c, e], [0.035 + l * 0.022, 0.012], 3, f, { ledd: 1, celle: null });
        if (tilf() < lav) {
            const h = 0.5 + l * 0.4 * tilf();
            v.blad(
                [
                    [bland(c[0], e[0], 0.35), e[1] - h * 0.85, bland(c[2], e[2], 0.35)],
                    [e[0], e[1] - h * 0.95, e[2]],
                ],
                [h, h * 0.8],
                [0, 1, 0],
                [Math.cos(a), 0.4, Math.sin(a)],
                CE.lav,
                '#6f8f6a',
                '#a9bd8c'
            );
        }
    }
};
const GRANER: Granmal[] = [
    { H: 24, y0: 4.4, B: 4.3, r: 0.42, kranser: 17 },
    { H: 28.5, y0: 7.2, B: 5, r: 0.56, kranser: 17, skjev: [0.8, -0.5], glissen: 0.16 },
    { H: 20, y0: 5.4, B: 3, r: 0.32, kranser: 15, skjev: [-0.5, 0.6] },
    { H: 13.5, y0: 1.5, B: 2.9, r: 0.3, kranser: 12, sno: true },
];
const gran = (n: number, fin: boolean) => {
    fro(1540 + n);
    const m = GRANER[n],
        v = nyv(),
        sti = stammesti(m.H * 0.97, m.skjev ?? [0, 0], 0.1),
        bark = barkfarge(GRANBARK[0], GRANBARK[1], m.H, m.sno ? 0.2 : 0.8, 4);
    stamme(v, sti, m.r, bark, fin, { rot: 5, ut: 0.95, hoyt: 1.5, topp: 0.05, n: 9 });
    if (fin && m.y0 > 3)
        kvister(v, sti, kvalitet.hoy ? 13 : 6, 1.9, m.y0 + 0.6, m.B * 0.34, n === 1 ? 0.6 : 0.3);
    granbar(v, sti, m, fin);
    return v.geo();
};

/* ---------- furu ---------- */
const FURU: Farger = ['#153f38', '#3f8052', '#b4cf6e'];
const furubark =
    (H: number): Barkfarge =>
    (y, a, t) => {
        const rod = jevn(y + Math.sin(a * 2) * 0.8, H * 0.22, H * 0.46);
        mix('#6b4c3e', '#9a6a4e', jevn(y, 0, H * 0.25) + 0.2 * Math.sin(a * 3 + y));
        A.lerp(B.set('#e08a52'), rod * 0.85);
        return A.multiplyScalar((0.66 + 0.34 * jevn(y, -0.4, 1.3)) * (1 - 0.3 * jevn(t, 0.8, 1)));
    };
/** Høy og naken, rød øverst, med krona som flate skyer langt over hodet ditt. */
const furu = (n: number, fin: boolean) => {
    fro(1560 + n);
    const v = nyv(),
        H = [23, 19, 26][n],
        sti = stammesti(
            H * 0.93,
            [
                [1.2, 0.5],
                [-3, 1.2],
                [0.6, -0.9],
            ][n] as [number, number],
            n === 1 ? 0.8 : 0.35
        ),
        bark = furubark(H);
    stamme(v, sti, [0.46, 0.44, 0.54][n], bark, fin, { rot: 5, ut: 0.7, topp: 0.2 });
    if (fin) kvister(v, sti, 7, H * 0.3, H * 0.56, 1.5, 0.12, '#8d6a55');
    kledKrone(
        v,
        lagKrone(sti, {
            H,
            y0: H * [0.6, 0.5, 0.64][n],
            R: [4.6, 4.7, 4.9][n],
            n: [9, 8, 10][n],
            sky: [1.45, 2.25],
            form: (t) => 0.62 + 0.38 * Math.sin(Math.PI * (0.1 + 0.8 * t)) - 0.3 * jevn(t, 0.75, 1),
            flat: 0.42,
            side: 0.8,
            kjerne: 1,
        }),
        FURU,
        fin,
        { kort: 0.74, celle: CE.furu, flat: 0.42, t: 0, bark, tett: 5.4, glatt: 0.55, grov: 2.18 }
    );
    return v.geo();
};
/** Ved havet: lav, seig og bøyd av vinden. Alle lener seg samme vei. */
const kystfuru = (n: number, fin: boolean) => {
    fro(1570 + n);
    const v = nyv(),
        H = n ? 8.6 : 10.8,
        sti: P3[] = [
            [0, -1, 0],
            [0, 0.2, 0],
            [0.25, 1.3, 0.05],
            [n ? 1.7 : 1, H * 0.42, 0.3],
            [n ? 3.1 : 2.4, H * 0.68, n ? -0.4 : 0.2],
            [n ? 5 : 4.3, H * 0.9, 0],
        ],
        bark = furubark(H * 1.4);
    stamme(v, sti, 0.44, bark, fin, { rot: 6, ut: 1.1, topp: 0.2 });
    if (fin) kvister(v, sti, 5, H * 0.3, H * 0.7, 1.3, 0, '#a08d80');
    const k = lagKrone(sti, {
        H: H * 0.97,
        y0: H * 0.55,
        R: 3.3,
        n: 7,
        sky: [1.2, 1.9],
        form: () => 0.8,
        flat: 0.34,
        side: 0.6,
        kjerne: 0,
    });
    // Vinden har dratt krona bortover.
    for (const d of k.dotter) d[0] += (d[1] - H * 0.5) * 0.35;
    for (const g of k.grener) g.til[0] += (g.til[1] - H * 0.5) * 0.3;
    kledKrone(v, { ...k, grener: k.grener.filter((_, i) => i % 2 === 0) }, FURU, fin, {
        kort: 0.5,
        celle: CE.furu,
        flat: 0.34,
        t: 0,
        bark,
        tett: 5.6,
        glatt: 0.6,
        grov: 2.9,
    });
    return v.geo();
};
/** Oppe ved tregrensa: krokete bjørk med flere stammer og liten krone. */
const fjellbjork = (n: number, fin: boolean) => {
    fro(1580 + n);
    const v = nyv();
    for (let i = 0; i < (n ? 2 : 3); i++) {
        const a = i * 2.2 + n,
            H = (n ? 6.4 : 4.9) * (1 - i * 0.16),
            [c, s] = [Math.cos(a), Math.sin(a)],
            sti: P3[] = [
                [c * 0.1, -0.8, s * 0.1],
                [c * 0.12, 0.2, s * 0.12],
                [c * 0.9, H * 0.22, s * 0.7],
                [c * 0.7 + 0.5, H * 0.48, s * 1.3],
                [c * 1.7, H * 0.7, s * 1.4 - 0.4],
                [c * 1.5, H * 0.94, s * 1.8],
            ];
        stamme(v, sti, 0.17, neverfarge, fin, {
            rot: 3,
            ut: 0.4,
            hoyt: 0.7,
            celle: CE.never,
            n: 7,
        });
        kledKrone(
            v,
            lagKrone(sti, {
                H,
                y0: H * 0.5,
                R: 1.35,
                n: 4,
                sky: [0.6, 0.95],
                form: () => 0.85,
                flat: 0.7,
                side: 0.4,
                kjerne: 1,
                vri: a,
            }),
            ['#4d6f34', '#a3a844', '#ecd36a'],
            fin,
            { kort: 0.6, celle: CE.bjork, bark: '#c9beb8', tett: 4, grov: 1.7, flat: 0.7 }
        );
    }
    return v.geo();
};

/* ---------- døde trær ---------- */
/** Nakne greiner som deler seg én gang. */
const nakneGreiner = (
    v: Vekstmodell,
    sti: P3[],
    n: number,
    fra: number,
    til: number,
    l: number,
    f: string | Barkfarge,
    fin: boolean
) => {
    for (let i = 0; i < n; i++) {
        const t = i / n,
            y = bland(fra, til, t),
            a = i * 2.4 + tilf() * 0.8,
            c = paa(sti, y),
            q = l * (1 - t * 0.55) * (0.7 + tilf() * 0.5),
            m: P3 = [c[0] + Math.cos(a) * q * 0.6, y + q * 0.3, c[2] + Math.sin(a) * q * 0.6],
            e: P3 = [
                c[0] + Math.cos(a + 0.35) * q * 1.05,
                y + q * (0.55 + tilf() * 0.45),
                c[2] + Math.sin(a + 0.35) * q * 1.05,
            ],
            r = 0.05 + q * 0.035;
        v.ror([c, m, e], [r, r * 0.6, 0.015], fin ? 5 : 3, f, {
            ledd: fin ? 4 : 2,
            celle: fin ? CE.bark : null,
        });
        if (fin && q > 1)
            v.ror(
                [
                    m,
                    [
                        m[0] + Math.cos(a - 0.8) * q * 0.45,
                        m[1] + q * 0.42,
                        m[2] + Math.sin(a - 0.8) * q * 0.45,
                    ],
                ],
                [r * 0.45, 0.01],
                3,
                f,
                { ledd: 1, celle: null }
            );
    }
};
/** Spisse fliser der stammen har knekt. */
const brudd = (v: Vekstmodell, [x, y, z]: P3, r: number, n: number, h: number, f: string) => {
    const b = ny();
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
            hh = h * (0.4 + tilf() * 0.8);
        b.legg(
            new T.ConeGeometry(r * 0.42, hh, 3, 1, true),
            f,
            x + Math.cos(a) * r * 0.66,
            y + hh * 0.36,
            z + Math.sin(a) * r * 0.66,
            Math.sin(a) * 0.14,
            a,
            -Math.cos(a) * 0.14
        );
    }
    v.fast(b, 0);
};
/** Gadd: sølvgrått tre som døde for lenge siden, og en høy stubbe der stormen tok toppen. */
const gadd = (n: number, fin: boolean) => {
    fro(1590 + n);
    const v = nyv(),
        graa: Barkfarge = (y, a, t) => {
            mix('#6d6660', '#b9b2a6', 0.3 + jevn(y, 0, 4) * 0.5 + 0.25 * Math.sin(a * 3 + y * 0.8));
            const m = (1 - jevn(y, 1, 3.6)) * jevn(Math.cos(a - 2), -0.4, 0.6);
            A.lerp(B.set(MOSE), m * 0.7);
            return A.multiplyScalar(0.66 + 0.34 * jevn(y, -0.3, 1.2) - 0.1 * t);
        };
    if (n === 0) {
        const sti = stammesti(18.5, [1.6, 0.7], 0.5);
        stamme(v, sti, 0.44, graa, fin, { rot: 5, ut: 0.9, topp: 0.12 });
        nakneGreiner(v, sti, fin ? 11 : 6, 5, 17, 3.1, '#a39c91', fin);
        if (fin) kvister(v, sti, 6, 4, 13, 1.8, 0.9, '#a39c91');
    } else {
        const H = 7.2,
            sti = stammesti(H, [0.4, -0.3], 0.1);
        stamme(v, sti, 0.62, graa, fin, { rot: 6, ut: 0.8, topp: 0.72 });
        brudd(v, sti[5], 0.42, fin ? 8 : 5, 1.5, '#d9b489');
        // Kjuker: harde sopper i trapp oppover stammen.
        const b = ny();
        for (let i = 0; i < (fin ? 7 : 3); i++) {
            const a = 0.6 + i * 0.5,
                y = 1.3 + i * 0.72,
                r = 0.62 - y * 0.03;
            b.legg(
                new T.SphereGeometry(0.34 - i * 0.02, 8, 4, 0, 6.3, 0, 1.57),
                i % 2 ? '#d99a5e' : '#efc58c',
                Math.cos(a) * r,
                y,
                Math.sin(a) * r,
                0,
                0,
                0,
                [1, 0.42, 1]
            );
        }
        v.fast(b, 0);
        if (fin) nakneGreiner(v, sti, 3, 4, 6.4, 1.5, '#958d82', true);
    }
    return v.geo();
};
const kullfarge =
    (H: number): Barkfarge =>
    (y, a) => {
        const s = stoy(a * 1.3 + 4, y * 0.9 + H);
        mix('#2a1d24', '#57444a', 0.45 + s * 0.9);
        return A.multiplyScalar(0.7 + 0.45 * jevn(y, -0.3, H * 0.5));
    };
/** Glør som gløder i sprekker oppover en svartbrent stamme. `sti` og `r` er stammen den ligger på. */
const glor = (
    v: Vekstmodell,
    sti: P3[],
    r: (y: number) => number,
    n: number,
    til: number,
    l: number,
    bred: number
) => {
    const b = ny();
    for (let i = 0; i < n; i++) {
        const y0 = 0.15 + ((i * 0.618) % 1) * til,
            lang = l * (0.6 + tilf() * 0.8),
            a0 = i * 2.1 + tilf();
        for (const [w, ut, farge] of [
            [bred, 1.015, '*#e2501c'],
            [bred * 0.42, 1.04, '*#ffc061'],
        ] as const) {
            const p: number[] = [],
                rad = (k: number, side: number) => {
                    const y = y0 + (k / 7) * lang,
                        [x, , z] = paa(sti, y),
                        q = r(y) * ut,
                        a =
                            a0 +
                            Math.sin(k * 2.3 + i * 1.7) * 0.2 +
                            (side * w * Math.sin((k / 7) * Math.PI)) / q;
                    return [x + Math.sin(a) * q, y, z + Math.cos(a) * q];
                };
            for (let k = 0; k < 7; k++)
                p.push(
                    ...rad(k, -1),
                    ...rad(k, 1),
                    ...rad(k + 1, 1),
                    ...rad(k, -1),
                    ...rad(k + 1, 1),
                    ...rad(k + 1, -1)
                );
            const g = new T.BufferGeometry();
            g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
            g.computeVertexNormals();
            b.legg(g, farge);
        }
    }
    v.fast(b, 0);
};
/** Forkullede trær i Ildlandet: ett høyt og spisst, og ett som er kløvd av varmen. */
const dod = (n: number, fin: boolean) => {
    fro(1600 + n);
    const v = nyv(),
        H = n ? 9.5 : 15,
        sti = stammesti(H, n ? [2.2, 0.6] : [-1.4, 0.8], 0.5),
        f = kullfarge(H),
        r = n ? 0.6 : 0.46;
    stamme(v, sti, r, f, fin, { rot: 5, ut: 1.1, hoyt: 1.8, topp: n ? 0.5 : 0.1 });
    if (n) brudd(v, sti[5], r * 0.5, fin ? 7 : 4, 1.7, '#3a2a30');
    nakneGreiner(
        v,
        sti,
        fin ? (n ? 6 : 10) : 5,
        H * 0.3,
        H * (n ? 0.85 : 0.94),
        n ? 2.6 : 3.2,
        '#3d2d34',
        fin
    );
    glor(
        v,
        sti,
        (y) => r * bland(1.12, 0.62, jevn(y, 0.4, H * 0.7)),
        fin ? 8 : 3,
        H * 0.42,
        1.7,
        0.085
    );
    return v.geo();
};

/* ---------- Tåkelandet ---------- */
const TAAKE: Farger[] = [
    ['#2b2f74', '#6470d8', '#a6f2f0'],
    ['#46307f', '#9468d8', '#f7b8ea'],
];
const taakebark =
    (H: number): Barkfarge =>
    (y, a) => {
        mix(
            '#2c2148',
            '#7a62a8',
            0.3 + 0.5 * jevn(y, 0, H * 0.6) + 0.25 * Math.sin(a * 2 + y * 1.1)
        );
        return A.multiplyScalar(0.7 + 0.3 * jevn(y, -0.4, 1.5));
    };
/** Etasjer av vifter, som skjermer over hverandre, med lysende tråder under kanten. */
const skjerm = (
    v: Vekstmodell,
    [x, y, z]: P3,
    R: number,
    f: Farger,
    fin: boolean,
    o: { kort: number; traader: number; lang: number }
) => {
    const d: Dott[] = [[x, y + R * 0.16, z, R * 0.52]],
        n = Math.max(5, Math.round(R * 1.5));
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + tilf() * 0.4,
            q = R * (0.6 + tilf() * 0.14);
        d.push([
            x + Math.cos(a) * q,
            y - R * 0.05 + tilf() * R * 0.07,
            z + Math.sin(a) * q,
            R * 0.36,
        ]);
    }
    krone(v, d, kortfor(o.kort * (fin ? 1 : 1.7), fin ? 4.6 * Math.sqrt(ekstra()) : 3.4), f, {
        celle: CE.vifte,
        kort: o.kort * (fin ? 1 : 1.7),
        t: 0,
        flat: 0.24,
        glatt: 0.6,
    });
    const m = fin ? o.traader : Math.round(o.traader / 3);
    for (let i = 0; i < m; i++) {
        const a = (i / m) * TAU + tilf(),
            q = R * (0.45 + tilf() * 0.5),
            l = o.lang * (0.5 + tilf() * 0.7),
            [ca, sa] = [Math.cos(a), Math.sin(a)];
        v.blad(
            [
                [x + ca * q - sa * l * 0.16, y - l * 0.36, z + sa * q + ca * l * 0.16],
                [x + ca * q + sa * l * 0.16, y - l * 0.36, z + sa * q - ca * l * 0.16],
            ],
            [l * 0.52, l * 0.52],
            [0, 1, 0],
            [ca, 0.3, sa],
            CE.lav,
            f[2],
            f[2],
            { t: -2 }
        );
    }
};
/** Tåketrær: to stammer som har snodd seg rundt hverandre, og et som bøyer seg som en krok. */
const taake = (n: number, fin: boolean) => {
    fro(1620 + n);
    const v = nyv(),
        H = n ? 13.5 : 17,
        f = TAAKE[n],
        bark = taakebark(H);
    if (n === 0) {
        for (const s of [0, Math.PI]) {
            const p: P3[] = [];
            for (let i = 0; i <= 7; i++) {
                const t = i / 7,
                    a = s + t * 5.2,
                    r = 0.75 * Math.sin(Math.PI * (0.18 + t * 0.7)) + 0.1;
                p.push([Math.cos(a) * r, -0.8 + t * (H * 0.88 + 0.8), Math.sin(a) * r]);
            }
            v.ror(p, [0.44, 0.38, 0.32, 0.28, 0.2, 0.12], fin ? 8 : 4, bark, {
                ledd: fin ? 15 : 7,
                celle: fin ? CE.bark : null,
                buk: rotbuk(3, 1.6, 1.1, s),
            });
        }
        skjerm(v, [0.2, H * 0.94, 0], 4.1, f, fin, { kort: 0.95, traader: 9, lang: 3.2 });
        skjerm(v, [0.9, H * 0.68, 0.5], 3.4, f, fin, { kort: 0.9, traader: 8, lang: 2.6 });
        skjerm(v, [-0.9, H * 0.46, -0.6], 2.6, f, fin, { kort: 0.85, traader: 6, lang: 2 });
    } else {
        const p: P3[] = [
            [0, -0.9, 0],
            [0.1, 0.4, 0],
            [-1, H * 0.34, 0.2],
            [-1.2, H * 0.68, 0],
            [0.9, H * 0.95, -0.2],
            [3.7, H * 0.9, 0],
            [4.9, H * 0.7, 0.2],
        ];
        v.ror(p, [0.62, 0.55, 0.45, 0.36, 0.26, 0.17, 0.08], fin ? 9 : 4, bark, {
            ledd: fin ? 18 : 8,
            celle: fin ? CE.bark : null,
            buk: rotbuk(5, 1.8, 1, 1),
        });
        skjerm(v, [0.7, H * 0.99, 0], 3.7, f, fin, { kort: 0.95, traader: 7, lang: 2.6 });
        skjerm(v, [4.6, H * 0.77, 0.2], 2.6, f, fin, { kort: 0.85, traader: 12, lang: 4.2 });
    }
    return v.geo();
};

/* ---------- unge trær ---------- */
/** Unge trær du rekker nesten opp til: lauv, bjørk og gran. De faller på få slag. */
const ung = (n: number, fin: boolean) => {
    fro(1640 + n);
    const v = nyv();
    if (n === 2) {
        const m: Granmal = { H: 4.6, y0: 0.35, B: 1.45, r: 0.09, kranser: 9 },
            sti = stammesti(4.5, [0.1, 0.1], 0.03);
        stamme(v, sti, m.r, GRANBARK[1], fin, { rot: 3, ut: 0.4, hoyt: 0.4, topp: 0.1, n: 5 });
        granbar(v, sti, m, fin);
        return v.geo();
    }
    const H = n ? 5.8 : 4.6,
        sti = stammesti(H * 0.92, n ? [0.7, 0.3] : [0.25, -0.2], 0.12);
    stamme(
        v,
        sti,
        n ? 0.085 : 0.1,
        n ? neverfarge : barkfarge(EIKBARK[0], EIKBARK[1], 3, 0.2),
        fin,
        {
            rot: 3,
            ut: 0.4,
            hoyt: 0.5,
            topp: 0.2,
            celle: n ? CE.never : CE.bark,
            n: 6,
        }
    );
    kledKrone(
        v,
        lagKrone(sti, {
            H,
            y0: n ? 1.9 : 1.5,
            R: n ? 0.95 : 1.35,
            n: n ? 7 : 6,
            sky: n ? [0.42, 0.62] : [0.55, 0.85],
            form: (t) => Math.sin(Math.PI * (0.25 + 0.62 * t)),
            side: 0.3,
            kjerne: 1,
        }),
        n ? BJ : LIND,
        fin,
        { kort: n ? 0.46 : 0.56, celle: n ? CE.bjork : CE.lov, tett: 4, bark: '#7a6353' }
    );
    return v.geo();
};

/* ---------- kjempene ---------- */
/** Røtter som buer seg ut fra stammen i brysthøyde og ned i jorda. Du kan gå under dem. */
const bueroetter = (v: Vekstmodell, r: number, n: number, f: string | Barkfarge, fin: boolean) => {
    for (const [x, , z, rr, k] of rotbein(r, n)) {
        const l = Math.hypot(x, z),
            [c, s] = [x / l, z / l],
            pt = (d: number, y: number, vri = 0): P3 => [
                c * r * d - s * vri * r,
                y,
                s * r * d + c * vri * r,
            ],
            opp = k % 2 ? 1 : 0.72;
        v.ror(
            [
                pt(0.55, r * 2.1 * opp),
                pt(1.35, r * 1.85 * opp, 0.08),
                pt(2.1, r * 1.35 * opp, 0.2),
                pt(l / r, r * 0.42, 0.1),
                pt(l / r + 0.5, -1.4, -0.1),
            ],
            [rr * 1.35, rr * 1.15, rr, rr * 0.92, rr * 0.5],
            fin ? 7 : 4,
            f,
            { ledd: fin ? 9 : 4, celle: fin ? CE.bark : null }
        );
        // En mindre rot som klorer seg fast ved siden av.
        if (fin)
            v.ror(
                [pt(0.8, r * 0.6, 0.5), pt(1.7, r * 0.34, 0.95), pt(3.1, -0.7, 1.3)],
                [rr * 0.7, rr * 0.5, rr * 0.14],
                5,
                f,
                { ledd: 5 }
            );
    }
};
/** Der røttene møter bakken, sett fra midten av treet: x, y, z, tykkelse og nummer. Du støter borti dem. */
export const rotbein = (r: number, n: number): [number, number, number, number, number][] =>
    Array.from({ length: n }, (_, k) => {
        const a = (k / n) * TAU + 0.35 * Math.sin(k * 5.1),
            d = r * (2.75 + 0.45 * Math.sin(k * 3.7 + 1));
        return [Math.cos(a) * d, 0, Math.sin(a) * d, r * (0.21 + 0.05 * Math.sin(k * 2.9)), k];
    });
export const KJEMPER = {
    /** Halve bredden på stammen, antall røtter du kan gå under, og høyden der de store greinene begynner. */
    dal: { r: 2.1, rotter: 6, hylle: 12.5 },
    skog: { r: 2, rotter: 7, hylle: 15.5 },
    ild: { r: 2.1, rotter: 5, hylle: 11 },
    taake: { r: 2.2, rotter: 6, hylle: 13.5 },
} as const;
/** Svære sopper i en krans rundt stammen. Klatrer du helt opp hit, kan du stå på dem og se utover. */
const hyllesopp = (v: Vekstmodell, [x, y, z]: P3, r: number, n: number, fin: boolean) => {
    const b = ny(),
        [topp, kant] = [
            ['#f0cf98', '#c9793f'],
            ['#e8c08a', '#a85f38'],
            ['#4a363c', '#2c1f26'],
            ['*#8ff0e6', '#5a48a0'],
        ][n],
        antall = fin ? 7 : 5;
    for (let i = 0; i < antall; i++) {
        const a = (i / antall) * TAU + n,
            s = r * (0.66 + 0.14 * Math.sin(i * 2.3)),
            [px, pz] = [x + Math.cos(a) * r * 0.9, z + Math.sin(a) * r * 0.9],
            ned = i % 2 ? 0 : 0.12;
        b.legg(
            new T.CylinderGeometry(s, s * 0.55, 0.55, fin ? 11 : 7, 1, true),
            kant,
            px,
            y - 0.3 - ned,
            pz
        );
        b.legg(new T.ConeGeometry(s, 0.1, fin ? 11 : 7, 1, true), topp, px, y + 0.02 - ned, pz);
    }
    v.fast(b, 0);
};
/** Kjempene: urgammel eik i Dalen, mosegrodd kjempegran i Storskogen, svartbrent i Ildlandet, og skjermtreet i Tåkelandet. */
const kjempe = (n: number, fin: boolean) => {
    fro(1660 + n);
    const v = nyv();
    if (n === 0) {
        const H = 39,
            { r, rotter, hylle } = KJEMPER.dal,
            sti = stammesti(H * 0.62, [1.6, -1.2], 0.5),
            bark = barkfarge('#a28066', '#57402f', 26, 0.9, 9);
        stamme(v, sti, r, bark, fin, {
            rot: 7,
            ut: 0.42,
            hoyt: 5.5,
            n: 14,
            rad: [1.06, 1, 0.98, 0.95, 0.8, 0.36],
        });
        hyllesopp(v, paa(sti, hylle), r, 0, fin);
        bueroetter(v, r, rotter, bark, fin);
        const k = lagKrone(sti, {
            H,
            y0: hylle + 1.5,
            R: 15.5,
            n: 19,
            sky: [3, 4.7],
            form: (t) => Math.pow(Math.sin(Math.PI * (0.26 + 0.58 * t)), 0.7),
            flat: 0.68,
            side: 0.6,
            kjerne: 2,
        });
        for (const g of k.grener) g.r *= 1.5;
        kledKrone(v, k, ['#1a4427', '#4f8a34', '#bcd156'], fin, {
            kort: 1.75,
            flat: 0.68,
            bark,
            tett: 4.6,
            grov: 1.6,
        });
        if (fin)
            for (const [x, y, z, rd] of k.dotter.slice(0, 13)) {
                const h = 2.2 + tilf() * 2.4,
                    a = tilf() * 6;
                v.blad(
                    [
                        [
                            x * 0.8 - Math.cos(a) * 0.9,
                            y - rd * 0.5 - h,
                            z * 0.8 - Math.sin(a) * 0.9,
                        ],
                        [
                            x * 0.8 + Math.cos(a) * 0.9,
                            y - rd * 0.5 - h,
                            z * 0.8 + Math.sin(a) * 0.9,
                        ],
                    ],
                    [h, h],
                    [0, 1, 0],
                    [0.3, 0.5, 0.5],
                    CE.lav,
                    '#5d8250',
                    '#93ad68'
                );
            }
    } else if (n === 1) {
        const H = 52,
            { r, rotter } = KJEMPER.skog,
            sti = stammesti(H * 0.96, [1.6, 1], 0.4),
            bark = barkfarge('#8c6a53', '#45342b', H, 0.95, 13);
        stamme(v, sti, r, bark, fin, {
            rot: 8,
            ut: 0.4,
            hoyt: 6,
            n: 14,
            rad: [1.06, 1, 0.98, 0.92, 0.55, 0.08],
        });
        hyllesopp(v, paa(sti, KJEMPER.skog.hylle), r, 1, fin);
        bueroetter(v, r, rotter, bark, fin);
        if (fin) kvister(v, sti, 15, 7, 18, 4.6, 0.75);
        granbar(v, sti, { H, y0: 15, B: 9.6, r, kranser: 19, glissen: 0.13, knekt: 48.5 }, fin);
    } else if (n === 2) {
        const H = 37,
            { r, rotter } = KJEMPER.ild,
            sti = stammesti(H, [-3.4, 2], 1.4),
            f = kullfarge(H);
        stamme(v, sti, r, f, fin, {
            rot: 7,
            ut: 0.45,
            hoyt: 5,
            n: 13,
            rad: [1.06, 1, 0.98, 0.92, 0.66, 0.34],
        });
        hyllesopp(v, paa(sti, KJEMPER.ild.hylle), r, 2, fin);
        bueroetter(v, r, rotter, f, fin);
        brudd(v, sti[5], r * 0.36, fin ? 9 : 5, 5, '#2f2228');
        nakneGreiner(v, sti, fin ? 13 : 7, 11, H * 0.93, 9.5, f, fin);
        glor(v, sti, (y) => r * bland(1.1, 0.5, jevn(y, 2, H * 0.8)), fin ? 16 : 6, 17, 5.5, 0.19);
    } else {
        const H = 44,
            { r, rotter } = KJEMPER.taake,
            bark = taakebark(H);
        for (let s = 0; s < 3; s++) {
            const p: P3[] = [];
            for (let i = 0; i <= 8; i++) {
                const t = i / 8,
                    a = (s / 3) * TAU + t * 4.4,
                    q =
                        bland(1.15, 0.5, t) +
                        1.1 * Math.pow(Math.sin(Math.PI * klem(t * 1.15 - 0.12, 0, 1)), 2);
                p.push([Math.cos(a) * q, -1.2 + t * (H * 0.9 + 1.2), Math.sin(a) * q]);
            }
            v.ror(p, [1.45, 1.2, 0.95, 0.8, 0.62, 0.34], fin ? 10 : 5, bark, {
                ledd: fin ? 20 : 9,
                celle: fin ? CE.bark : null,
            });
        }
        bueroetter(v, r, rotter, bark, fin);
        hyllesopp(v, [0, KJEMPER.taake.hylle, 0], r, 3, fin);
        skjerm(v, [0, H * 0.93, 0], 13, TAAKE[0], fin, { kort: 2, traader: 20, lang: 9 });
        skjerm(v, [2.6, H * 0.68, 1.4], 9.6, TAAKE[1], fin, { kort: 1.7, traader: 15, lang: 7 });
        skjerm(v, [-3, H * 0.47, -1.6], 6.6, TAAKE[0], fin, { kort: 1.4, traader: 11, lang: 5 });
    }
    return v.geo();
};

/**
 * Vakttreet på Utkikken, det første treet en ny elev ser: tre stammer som har vridd seg om hverandre i
 * hundrevis av år, og en lang grein som strekker seg ut over stupet. Det finnes bare ett.
 */
export const vakttre = (fin: boolean) => {
    fro(1712);
    const v = nyv(),
        hoy = kvalitet.hoy,
        bark: Barkfarge = (y, a, t) => {
            mix('#4e3a30', '#b08a6c', 0.3 + 0.5 * jevn(y, 0, 3) + 0.26 * Math.sin(a * 4 + y * 2.1));
            const m =
                (1 - jevn(y, 1.2, 4.4 + Math.sin(a * 2))) *
                jevn(Math.cos(a - 1.4), -0.1, 0.8) *
                0.8;
            if (m > 0) A.lerp(B.set('#8aa548'), m);
            return A.multiplyScalar((0.6 + 0.4 * jevn(y, -0.3, 0.9)) * (1 - 0.3 * jevn(t, 0.7, 1)));
        },
        /** Hver grein: punktene den går gjennom, tykkelsen, og hvor lauvet sitter ytterst. */
        greiner: { p: P3[]; r: number[] }[] = [
            // Den lange, ut til siden og fram over kanten.
            {
                p: [
                    [0.2, 2.6, 0],
                    [1, 3.9, -0.4],
                    [2.5, 4.7, -0.5],
                    [3.7, 5.9, -1.3],
                    [5.5, 6.2, -1.7],
                    [7, 7, -2.6],
                ],
                r: [0.42, 0.36, 0.3, 0.22, 0.14, 0.05],
            },
            {
                p: [
                    [-0.2, 2.6, 0.1],
                    [-0.7, 4.1, 0.5],
                    [-0.2, 5.6, 0.9],
                    [0.9, 6.9, 0.6],
                    [1.2, 8.7, 0.9],
                ],
                r: [0.42, 0.34, 0.26, 0.18, 0.05],
            },
            {
                p: [
                    [-0.1, 2.5, -0.2],
                    [-1.3, 3.7, -0.9],
                    [-2.7, 4.3, -0.7],
                    [-3.6, 5.7, -1.5],
                    [-5.1, 6.3, -1.4],
                ],
                r: [0.4, 0.32, 0.25, 0.17, 0.05],
            },
            {
                p: [
                    [3, 5.1, -0.8],
                    [3.4, 6.4, 0.2],
                    [4.6, 7.5, 0.6],
                ],
                r: [0.19, 0.13, 0.04],
            },
            {
                p: [
                    [-0.3, 5.3, 0.8],
                    [-1.6, 6.6, 1.3],
                    [-2.4, 8.2, 0.7],
                ],
                r: [0.2, 0.13, 0.04],
            },
            {
                p: [
                    [-0.6, 3.9, 0.5],
                    [-1.6, 4.8, 1.9],
                    [-3, 5.6, 2.6],
                ],
                r: [0.2, 0.14, 0.04],
            },
        ];
    // Stammene har tvunnet seg om hverandre, og hver av dem fortsetter ut i en grein.
    [2, 1, 0].forEach((nr, s) => {
        const g = greiner[nr],
            p: P3[] = [];
        for (let i = 0; i <= 5; i++) {
            const t = i / 5,
                a = (s / 3) * TAU + t * 2.9,
                q = 0.34 - 0.1 * t + 0.42 * (1 - t) ** 4;
            p.push([Math.cos(a) * q + 0.3 * Math.sin(t * 3), -0.7 + t * 3.5, Math.sin(a) * q]);
        }
        g.p = [...p, ...g.p.slice(1)];
        g.r = [0.62, 0.47, 0.4, 0.38, 0.38, 0.4, ...g.r.slice(1)];
    });
    // Røttene klorer seg fast i berget.
    const rotter = fin ? 9 : 6;
    for (let k = 0; k < rotter; k++) {
        const a = (k / rotter) * TAU + 0.3 * Math.sin(k * 4.1),
            l = 2.1 + 1.1 * Math.abs(Math.sin(k * 2.3 + 1)),
            b = a + 0.45 * Math.sin(k * 3.3),
            pt = (d: number, y: number, w: number): P3 => [Math.cos(w) * d, y, Math.sin(w) * d];
        v.ror(
            [
                pt(0.35, 1.05, a),
                pt(0.85, 0.44, a),
                pt(l * 0.6, 0.2 + 0.1 * (k % 3), b),
                pt(l, -0.02, (a + b) / 2),
                pt(l + 0.5, -0.6, b),
            ],
            [0.3, 0.27, 0.19, 0.13, 0.05],
            fin ? 7 : 4,
            bark,
            { ledd: fin ? 9 : 4, celle: fin ? CE.bark : null }
        );
    }
    const dotter: Dott[] = [];
    greiner.forEach(({ p, r }, nr) => {
        const tykk = nr < 3;
        v.ror(p, r, fin ? (tykk ? 10 : 7) : tykk ? 5 : 4, bark, {
            ledd: (p.length - 1) * (fin ? 3 : 1),
            celle: fin ? CE.bark : null,
            // Knuter og kuler etter greiner som falt av for lenge siden.
            buk: tykk
                ? (y, a) =>
                      1 +
                      0.12 * Math.sin(y * 3.1 + a * 2 + nr) +
                      0.32 *
                          Math.max(0, Math.cos(a - nr * 2)) ** 6 *
                          Math.max(0, Math.sin(y * 2.2 + nr)) ** 4
                : undefined,
        });
        const kurve = new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q))),
            antall = nr === 0 ? 6 : nr < 3 ? 4 : 3;
        for (let i = 0; i < antall; i++) {
            const t = 1 - (i / antall) * (nr === 0 ? 0.36 : nr < 3 ? 0.3 : 0.55),
                c = kurve.getPoint(t),
                rd = (nr === 0 ? 1.12 : 1.3) * (0.8 + 0.45 * tilf()),
                a = tilf() * TAU;
            dotter.push([
                c.x + Math.cos(a) * 0.5,
                c.y + 0.4 + tilf() * 0.5,
                c.z + Math.sin(a) * 0.5,
                rd,
            ]);
            dotter.push([
                c.x + Math.cos(a + 2.2) * rd,
                c.y + 0.15 + (tilf() - 0.4) * 0.8,
                c.z + Math.sin(a + 2.2) * rd,
                rd * 0.68,
            ]);
            // Kvister som henger ned under lauvet, med mose på.
            if (fin && i < 3) {
                const h = 0.7 + tilf() * 0.9;
                v.blad(
                    [
                        [c.x - 0.5, c.y - h * 0.8, c.z],
                        [c.x + 0.5, c.y - h * 0.9, c.z + 0.2],
                    ],
                    [h, h * 0.8],
                    [0, 1, 0],
                    [0.3, 0.5, 0.6],
                    CE.lav,
                    '#6d8f50',
                    '#a6bd74'
                );
            }
        }
    });
    const kort = fin ? (hoy ? 0.56 : 0.82) / ekstra() ** 0.25 : 1.15;
    return krone(
        v,
        dotter,
        kortfor(kort, fin ? 4.6 * Math.sqrt(ekstra()) : 3.4),
        ['#2c5a2b', '#7da33a', '#eadb6c'],
        {
            celle: CE.lov,
            kort,
            t: 0,
            flat: 0.68,
            glatt: 0.45,
        }
    ).geo();
};

export type Treform = { naer: () => T.BufferGeometry; mellom: () => T.BufferGeometry };
const former = (f: (n: number, fin: boolean) => T.BufferGeometry, n: number): Treform[] =>
    Array.from({ length: n }, (_, i) => ({ naer: () => f(i, true), mellom: () => f(i, false) }));
/** Alle treformene, ordnet etter hvor de vokser. */
export const TREFORMER = {
    lauv: former(lauv, 4),
    bjork: former(bjork, 3),
    gran: former(gran, 4),
    furu: former(furu, 3),
    kystfuru: former(kystfuru, 2),
    fjellbjork: former(fjellbjork, 2),
    gadd: former(gadd, 2),
    dod: former(dod, 2),
    taake: former(taake, 2),
    ung: former(ung, 3),
    kjempe: former(kjempe, 4),
};
