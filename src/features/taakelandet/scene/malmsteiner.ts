// Steinene du hakker malm av. Hver malm har sin egen form, slik den ligger i naturen: kobber i grønne årer, jern i
// skrå lag, varmestein i søyler, stjernemalm i en meteor, edelsteiner i en hul knoll og is i skarpe flak.
// `trinn` er hvor mye som er slått av: 0 er hel, 1 og 2 mangler biter, og der synes det friske inni.

import * as T from 'three';
import { stoy, jevn } from '../regler/tall';
import { fro, ny, stoffhint, tilf, type Bygg } from './bygg';
import { EMNE } from './emner';

type P3 = [number, number, number];
/** Så mange utseender har en stein: hel, og slått løs på to ganger. */
export const TRINN = 3;

const V = new T.Vector3(),
    A = new T.Vector3(),
    B = new T.Vector3(),
    C = new T.Vector3(),
    N = new T.Vector3(),
    F = new T.Color(),
    G = new T.Color();
export const mellom = (a: string | T.Color, b: string, t: number) =>
    F.set(a).lerp(G.set(b), Math.max(0, Math.min(1, t)));

/** Fargen i et punkt på en stein. `frisk` er flata der noe nettopp er slått av. */
export type Maling = (p: T.Vector3, n: T.Vector3, frisk: boolean) => T.Color;
type Flate = [x: number, y: number, z: number, ut: number];
/** En steinkropp: en kule kuttet av plan, med ujevn overflate. */
export class Klump {
    private plan: Flate[] = [];
    private friske = 0;
    private q = new T.Quaternion();
    private r: number;
    private p: P3;
    private s: P3;
    private ru: number;
    private nr = tilf() * 40;
    /** `ru` er hvor ujevn den er, `kutt` hvor mange flater den har. */
    constructor(r: number, p: P3, s: P3, ru: number, kutt: number, rx = 0, ry = 0, rz = 0) {
        this.r = r;
        this.p = p;
        this.s = s;
        this.ru = ru;
        this.q.setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
        for (let i = 0; i < kutt; i++) {
            const u = 1 - 2 * tilf(),
                a = tilf() * 6.283,
                k = Math.sqrt(1 - u * u);
            this.plan.push([Math.cos(a) * k, u, Math.sin(a) * k, 0.62 + tilf() * 0.26]);
        }
    }
    /** Slår av en bit. Flata som blir igjen, er frisk stein. */
    slaaAv(x: number, y: number, z: number, ut: number, paa = true) {
        if (!paa) return this;
        const l = Math.hypot(x, y, z);
        this.plan.unshift([x / l, y / l, z / l, ut]);
        this.friske++;
        return this;
    }
    private frisk = false;
    private punkt(d: T.Vector3, ut: T.Vector3) {
        let t = 1;
        this.frisk = false;
        this.plan.forEach(([x, y, z, l], i) => {
            const k = d.x * x + d.y * y + d.z * z;
            if (k * t > l) {
                t = l / k;
                this.frisk = i < this.friske;
            }
        });
        const g = this.nr;
        t *=
            1 +
            this.ru *
                (stoy(d.x * 2.3 + g, d.y * 2.3 + d.z * 1.7) +
                    0.5 * stoy(d.z * 5.1 - g, d.y * 4.7 + d.x * 3.9));
        return ut
            .set(d.x * this.s[0], d.y * this.s[1], d.z * this.s[2])
            .multiplyScalar(t * this.r)
            .applyQuaternion(this.q);
    }
    /** Punktet på overflata i en retning, og hvilken vei flata vender. */
    paa(d: T.Vector3, p: T.Vector3, n: T.Vector3) {
        const e = 0.05,
            u = Math.abs(d.y) > 0.9 ? A.set(1, 0, 0) : A.set(0, 1, 0),
            a = u.cross(d).normalize().clone(),
            b = B.crossVectors(d, a).normalize().clone();
        this.punkt(C.copy(d).addScaledVector(a, e).normalize(), n);
        const p1 = n.clone();
        this.punkt(C.copy(d).addScaledVector(b, e).normalize(), n);
        const p2 = n.clone();
        this.punkt(d, p);
        n.crossVectors(p1.sub(p), p2.sub(p)).normalize();
        if (n.dot(p) < 0) n.negate();
        p.x += this.p[0];
        p.y += this.p[1];
        p.z += this.p[2];
        return this.frisk;
    }
    /** `fin` er hvor mange biter hver kant av kula deles i. */
    legg(b: Bygg, f: Maling, fin: number) {
        const g = new T.IcosahedronGeometry(1, fin),
            p = g.attributes.position,
            n = g.attributes.normal,
            d = new T.Vector3(),
            farger: number[] = [];
        for (let i = 0; i < p.count; i++) {
            d.fromBufferAttribute(p, i).normalize();
            const frisk = this.paa(d, V, N);
            p.setXYZ(i, V.x, V.y, V.z);
            n.setXYZ(i, N.x, N.y, N.z);
            const c = f(V, N, frisk);
            farger.push(c.r, c.g, c.b);
        }
        const l = b as unknown as { c: number[] },
            fra = l.c.length;
        b.legg(g, '#ffffff');
        for (let i = 0; i < farger.length; i++) l.c[fra + i] *= farger[i];
        return this;
    }
}
/** Alt inni her får steinens egen struktur i overflata. `torr` holder mosen unna. Den ville skjult malmen. */
export const somBerg = (f: () => void, torr = true) => {
    const for_ = stoffhint.v;
    stoffhint.v = () => EMNE.berg + (torr ? 0.25 : 0);
    try {
        f();
    } finally {
        stoffhint.v = for_;
    }
};
const avBerg = (seed: number, f: (b: Bygg) => void, skygge = 0.36) => {
    fro(seed);
    const b = ny();
    somBerg(() => f(b));
    return b.geo(skygge);
};
const retning = (n: T.Vector3) =>
    new T.Euler().setFromQuaternion(
        new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n),
        'YXZ'
    );
/** Biter som har falt av og ligger rundt steinen. Det blir flere av dem for hvert trinn. */
const smuler = (b: Bygg, n: number, farger: string[], fra = 1.05) => {
    for (let i = 0; i < n; i++) {
        const a = i * 2.4 + 0.5,
            r = 0.07 + tilf() * 0.1,
            d = fra + tilf() * 0.4;
        b.legg(
            new T.DodecahedronGeometry(r),
            farger[i % farger.length],
            Math.cos(a) * d,
            r * 0.45,
            Math.sin(a) * d,
            i,
            i * 2,
            0,
            [1.2, 0.8, 1]
        );
    }
};
/** En sekskantet søyle som smalner av. `skjev` gjør toppen skrå, som om den er brukket. */
export const soyle = (r0: number, r1: number, h: number, sider: number, skjev: number) => {
    const g = new T.CylinderGeometry(r1, r0, h, sider, 1),
        p = g.attributes.position;
    for (let i = 0; i < p.count; i++)
        if (p.getY(i) > 0) p.setY(i, p.getY(i) + (p.getX(i) / r1) * skjev * r1);
    g.translate(0, h / 2, 0);
    // Harde flater. Ellers ser den ut som en rund stolpe.
    const q = g.toNonIndexed();
    q.computeVertexNormals();
    return q;
};
/** En krystall med spiss, som peker ut langs `n`. */
export const krystall = (
    b: Bygg,
    p: P3,
    n: T.Vector3,
    r: number,
    h: number,
    f: string,
    sider = 6
) => {
    const g = new T.LatheGeometry(
            [
                new T.Vector2(r * 0.8, 0),
                new T.Vector2(r, h * 0.66),
                new T.Vector2(r * 0.12, h),
                new T.Vector2(0.0001, h),
            ],
            sider
        ).toNonIndexed(),
        e = retning(n);
    g.computeVertexNormals();
    b.legg(g, f, p[0], p[1], p[2], e.x, e.y, e.z);
};

/** Hvor nær en åre punktet er. 0 er midt i åra. */
export const aare = (p: T.Vector3, g: number) =>
    Math.abs(stoy(p.x * 1.15 + p.z * 0.8 + g, p.y * 1.25 - p.z * 0.7 + g * 0.3));

/** Kobber: en brungrå knaus med grønn irr, og klumper av rødt metall langs årene. */
export const kobberstein = (d = 2, trinn = 0, nr = 0) =>
    avBerg(612 + nr * 7, (b) => {
        const g = 3.1 + nr * 5.7,
            f: Maling = (p, n, frisk) => {
                const a = aare(p, g),
                    irr = stoy(p.x * 1.6 + g, p.y * 0.7 + p.z * 1.6);
                mellom('#6d625d', '#9d8f86', 0.45 + stoy(p.x * 2, p.y * 3 + p.z) * 0.9 + n.y * 0.3);
                // Irren renner ned fra årene.
                mellom(F, '#3f9c86', (irr - 0.02) * 3.4 * (1 - jevn(a, 0.1, 0.34)) + 0.02);
                if (frisk) mellom(F, '#c4774c', 0.62);
                return a < 0.075 ? mellom(F, frisk ? '#ef9a5e' : '#b5623a', 1 - a * 6) : F;
            },
            fin = d > 1 ? 9 : 3,
            hoved = new Klump(1, [0, 0.42, 0], [1.16, 0.92, 1], 0.12, 7)
                .slaaAv(0.5, 0.9, 0.6, 0.32, trinn > 0)
                .slaaAv(-0.6, 0.7, 0.5, 0.3, trinn > 1);
        hoved.legg(b, f, fin);
        const side = new Klump(0.62, [0.92, 0.22, 0.3], [1.05, 0.88, 1], 0.12, 6);
        if (trinn < 2) side.legg(b, f, fin - 3);
        new Klump(0.48, [-0.86, 0.16, 0.42], [1.1, 0.84, 1], 0.12, 6).legg(b, f, fin - 3);
        // Klumpene sitter der åra kommer ut av steinen.
        const v = new T.Vector3(),
            p = new T.Vector3(),
            n = new T.Vector3();
        let lagt = 0;
        const mange = d > 1 ? 15 : 6;
        for (let i = 0; i < 900 && lagt < mange; i++) {
            const u = tilf() * 0.95,
                a = tilf() * 6.283,
                k = Math.sqrt(1 - u * u);
            v.set(Math.cos(a) * k, u, Math.sin(a) * k);
            hoved.paa(v, p, n);
            if (aare(p, g) > 0.03) continue;
            lagt++;
            const r = 0.07 + tilf() * 0.09,
                e = retning(n);
            b.legg(
                new T.IcosahedronGeometry(r, 1),
                ['#ee7a30', '#ffa658', '#cf5a22'][lagt % 3],
                p.x,
                p.y,
                p.z,
                e.x,
                e.y,
                e.z,
                [1.5, 0.5, 0.95]
            );
        }
        smuler(b, d > 1 ? 3 + trinn * 3 : 2, ['#8d8078', '#c9713f', '#4f9d89']);
    });

/** Jern: skrå lag av rust og blågrå malm, som bøker som har veltet. */
export const jernstein = (d = 2, trinn = 0, nr = 0) =>
    avBerg(641 + nr * 7, (b) => {
        const helling = 0.42,
            LAG = ['#54525c', '#8f4630', '#767b88', '#a65a38', '#5c5a66', '#8a4531'],
            antall = 6 - trinn,
            fin = d > 1 ? 6 : 2;
        for (let i = 0; i < antall; i++) {
            const u = i / 5,
                r = (1.22 - u * 0.62) * (0.92 + tilf() * 0.16),
                grunn = LAG[(i + nr) % LAG.length];
            new Klump(
                r,
                [-0.1 + u * 0.42 + (tilf() - 0.5) * 0.16, 0.06 + i * 0.235, (tilf() - 0.5) * 0.2],
                [1.05, 0.2 / r, 0.84],
                0.1,
                7,
                0.1,
                tilf() * 0.8 - 0.4,
                -helling
            ).legg(
                b,
                (p, n) => {
                    mellom(grunn, '#2f2b33', 0.22 - stoy(p.x * 3, p.z * 3 + i) * 0.9);
                    // Rusten samler seg på oversida, der regnet blir stående.
                    mellom(
                        F,
                        '#b8663a',
                        (n.y - 0.5) * 0.8 * (0.4 + stoy(p.x * 1.7 + i, p.z * 1.7))
                    );
                    // Striper av ren, blank malm.
                    const ren = Math.abs(stoy(p.x * 1.5 + i * 3.1, p.z * 2.6 + p.y * 2));
                    return ren < 0.05 ? mellom(F, '#c3cad6', 0.9 - ren * 9) : F;
                },
                fin
            );
        }
        smuler(b, d > 1 ? 4 + trinn * 3 : 2, ['#8f4630', '#767b88', '#54525c'], 1.15);
    });

/** Varmestein: svarte søyler av størknet lava, med glo i sprekkene mellom dem. */
export const varmestein = (d = 2, trinn = 0, nr = 0) =>
    avBerg(
        672 + nr * 7,
        (b) => {
            // Glohjertet. Det synes bare i sprekkene, til du slår søylene bort.
            const hjerte = [1, 0.62, 0.4][trinn];
            b.legg(soyle(0.84, 0.5, 1.02 * hjerte, 7, 0.1), '*#f2560f', 0, 0, 0, 0, 0.3);
            b.legg(soyle(0.5, 0.26, 1.34 * hjerte, 6, 0.1), '*#ffa632', 0.02, 0, 0.02);
            const plass: [number, number, number][] = [[0, 0, 1.62]];
            for (let i = 0; i < 6; i++)
                plass.push([
                    Math.cos(i * 1.047 + 0.52) * 0.5,
                    Math.sin(i * 1.047 + 0.52) * 0.5,
                    1.02 + tilf() * 0.5,
                ]);
            for (let i = 0; i < 9; i++)
                plass.push([
                    Math.cos(i * 0.698 + 0.2) * 0.94,
                    Math.sin(i * 0.698 + 0.2) * 0.94,
                    0.28 + tilf() * 0.52,
                ]);
            plass.forEach(([x, z, h], i) => {
                // Først ryker de høyeste foran, så de fleste rundt midten.
                const brukket = (trinn > 0 && z > -0.1 && i < 7) || (trinn > 1 && i < 12);
                if (brukket) h = 0.42 + (i % 3) * 0.13;
                const r = 0.262 + tilf() * 0.02,
                    kull = ['#2f272b', '#3b3134', '#27212a'][i % 3],
                    aske = ['#6f6261', '#7d6f6b', '#5f5455'][i % 3];
                b.legg(
                    soyle(r, r * 0.94, h, 6, (tilf() - 0.5) * 0.7),
                    (_, y) =>
                        y > h * 0.88 ? (brukket ? '*#ff8a30' : aske) : y < 0.22 ? '#4a2a22' : kull,
                    x,
                    -0.03,
                    z,
                    z * 0.13,
                    0.52,
                    -x * 0.13
                );
            });
            if (d > 1) smuler(b, 4 + trinn * 3, ['#3b3134', '*#ff7a28', '#5f5455'], 1.12);
        },
        0.16
    );

/** Stjernemalm: en meteor som sprakk da den slo ned. Inni lyser den. */
export const stjernemalm = (d = 2, trinn = 0, nr = 0) =>
    avBerg(
        701 + nr * 7,
        (b) => {
            const fin = d > 1 ? 9 : 3,
                groper = Array.from({ length: 13 }, () => {
                    const u = tilf() * 1.3 - 0.3,
                        a = tilf() * 6.283,
                        k = Math.sqrt(Math.max(0, 1 - u * u));
                    return new T.Vector3(Math.cos(a) * k, u, Math.sin(a) * k);
                }),
                midt = new T.Vector3(0, 0.55, 0),
                w = new T.Vector3(),
                f: Maling = (p, n) => {
                    w.copy(p).sub(midt).normalize();
                    const g = groper.reduce((m, q) => Math.max(m, q.dot(w)), 0);
                    // Brent skorpe, mørkest i gropene.
                    mellom('#4b4562', '#7c7399', 0.35 + n.y * 0.4 + stoy(p.x * 3, p.y * 3 + p.z));
                    return mellom(F, '#1f1b2e', jevn(g, 0.93, 0.985) * 0.85);
                };
            // To halvdeler med en sprekk imellom. Den ene ryker først.
            const halv = (side: number, r: number, vri: number) =>
                new Klump(r, [side * 0.56, 0.5, 0], [0.78, 1, 0.98], 0.1, 3, 0, 0, vri).slaaAv(
                    -side,
                    0,
                    0,
                    0.6
                );
            halv(-1, 1, 0.12).legg(b, f, fin);
            if (trinn < 1) halv(1, 0.96, -0.12).legg(b, f, fin);
            else if (trinn < 2) halv(1, 0.96, -0.12).slaaAv(0.3, 0.8, 0.5, 0.22).legg(b, f, fin);
            // Lyset inni.
            b.legg(
                new T.SphereGeometry(0.67, 14, 9),
                '*#4fd8d8',
                -0.02,
                0.52,
                0,
                0,
                0,
                0,
                [0.17, 1, 0.98]
            );
            const X = new T.Vector3();
            for (let i = 0; i < (d > 1 ? 30 : 9); i++) {
                const a = tilf() * 6.283,
                    q = Math.sqrt(tilf()) * 0.72;
                krystall(
                    b,
                    [0, 0.52 + Math.sin(a) * q, Math.cos(a) * q],
                    X.set(0.75 + tilf() * 0.4, Math.sin(a) * 0.75, Math.cos(a) * 0.75).normalize(),
                    0.06 + tilf() * 0.05,
                    0.16 + tilf() * 0.24,
                    ['*#b9fff6', '*#8fb8ff', '*#d9ccff'][i % 3],
                    5
                );
            }
            // Vollen av jord den kastet opp.
            for (let i = 0; i < 9; i++) {
                const a = i * 0.698 + tilf() * 0.3;
                new Klump(
                    0.3 + tilf() * 0.12,
                    [Math.cos(a) * 1.22, -0.02, Math.sin(a) * 1.22],
                    [1.2, 0.5, 1.2],
                    0.1,
                    4
                ).legg(b, (p) => mellom('#4c4462', '#6f668c', 0.4 + p.y * 2), 1);
            }
        },
        0.2
    );

const STEINER = [
    { ytre: '#7d7380', skall: '#e9d6dc', k: ['*#ff5f92', '*#e23f78', '*#ffa3c0'] },
    { ytre: '#6f7780', skall: '#d3e6e4', k: ['*#46c98a', '*#2fa8b8', '*#96f0c4'] },
];
/** Edelsteiner: en grå knoll som er sprukket opp. Inni er den hul og full av krystaller. */
export const edelsteinsaare = (d = 2, trinn = 0, nr = 0) =>
    avBerg(
        733 + nr * 7,
        (b) => {
            const S = STEINER[nr % 2],
                fin = d > 1 ? 11 : 4,
                apen = new T.Vector3(0.12, 0.5, 1).normalize(),
                ut = [0.42, 0.24, 0.08][trinn],
                midt = new T.Vector3(0, 0.56, 0);
            new Klump(1.02, [0, 0.56, 0], [1, 1, 1], 0.06, 0)
                .slaaAv(apen.x, apen.y, apen.z, ut)
                .legg(
                    b,
                    (p, n, frisk) => {
                        if (!frisk)
                            return mellom(
                                S.ytre,
                                '#4d4752',
                                0.45 - n.y * 0.35 - stoy(p.x * 2.6, p.y * 2.6 + p.z) * 1.1
                            );
                        // Bånd i ring rundt hulrommet, som i en agat.
                        const q = V.copy(p).sub(midt).addScaledVector(apen, -ut),
                            r = q.length() / Math.sqrt(1.04 - ut * ut);
                        return mellom(
                            S.skall,
                            S.k[1].slice(1),
                            r > 0.93
                                ? 0
                                : r < 0.72
                                  ? 1
                                  : (Math.sin(r * 46) * 0.5 + 0.5) * 0.45 + (1 - r) * 0.6
                        );
                    },
                    fin
                );
            const u = new T.Vector3(1, 0, 0).cross(apen).normalize(),
                v = apen.clone().cross(u),
                p = new T.Vector3(),
                n = new T.Vector3(),
                antall = d > 1 ? 54 : 14,
                bred = Math.sqrt(1 - ut * ut) * 0.74;
            // Du hakker deg innover fra midten, så de i kanten blir igjen til slutt.
            for (let i = Math.floor(trinn * antall * 0.3); i < antall; i++) {
                const a = i * 2.4,
                    q = Math.sqrt((i + 0.4) / antall);
                p.copy(midt)
                    .addScaledVector(apen, ut - 0.04)
                    .addScaledVector(u, Math.cos(a) * q * bred)
                    .addScaledVector(v, Math.sin(a) * q * bred);
                // De ytterste lener seg innover, så det ser ut som en hule.
                n.copy(apen)
                    .addScaledVector(u, -Math.cos(a) * q * 0.55 + (tilf() - 0.5) * 0.5)
                    .addScaledVector(v, -Math.sin(a) * q * 0.55 + (tilf() - 0.5) * 0.5)
                    .normalize();
                krystall(
                    b,
                    [p.x, p.y, p.z],
                    n,
                    0.062 + tilf() * 0.05,
                    0.2 + (1 - q) * 0.26 + tilf() * 0.16,
                    S.k[i % 3]
                );
            }
            new Klump(0.44, [-0.92, 0.14, 0.2], [1.1, 0.8, 1], 0.12, 6).legg(
                b,
                (q, m) => mellom(S.ytre, '#4d4752', 0.5 - m.y * 0.4 + q.y * 0.1),
                fin - 3
            );
            smuler(b, d > 1 ? 3 + trinn * 3 : 2, [S.ytre, S.k[2], '#5d5662'], 1.1);
        },
        0.24
    );

/** Is: skarpe flak som vinden har bikket samme vei, med snø rundt foten. */
export const iskrystall = (d = 2, trinn = 0, nr = 0) =>
    avBerg(
        764 + nr * 7,
        (b) => {
            const n = new T.Vector3(),
                flak = d > 1 ? 11 : 8;
            for (let i = 0; i < flak; i++) {
                const a = i * 2.4 + nr,
                    q = i ? 0.24 + (i / flak) * 0.62 : 0;
                let h = (1.95 - q * 1.35) * (0.82 + tilf() * 0.3);
                if (i < trinn * 2) h = 0.42;
                const r = 0.17 + tilf() * 0.13,
                    g = soyle(r * 1.25, r * 0.5, h, 5, 2.1 + tilf()),
                    e = retning(
                        n.set(Math.cos(a) * q * 0.5 + 0.34, 1, Math.sin(a) * q * 0.5).normalize()
                    );
                g.scale(1, 1, 0.68);
                g.computeVertexNormals();
                b.legg(
                    g,
                    (_, y) =>
                        y < h * 0.3
                            ? '#4e9fcf'
                            : y < h * 0.72
                              ? '#8fd0ee'
                              : i % 3
                                ? '#d9f3fc'
                                : '*#c4f0ff',
                    Math.cos(a) * q,
                    -0.05,
                    Math.sin(a) * q,
                    e.x,
                    e.y,
                    e.z
                );
            }
            new Klump(0.95, [0.05, -0.04, 0], [1.25, 0.3, 1.12], 0.16, 0).legg(
                b,
                (p, m) => mellom('#a9c9e2', '#f6fbff', m.y * 0.9 + p.y),
                d > 1 ? 6 : 2
            );
            if (d > 1) smuler(b, 3 + trinn * 4, ['#8fd0ee', '#e4f7ff', '#5fb0dc'], 1.05);
        },
        0.12
    );
