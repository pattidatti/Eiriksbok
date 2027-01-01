// Modellene til severdighetene, og formene du kan klatre, stå og støte på.
// Alt er bygd rundt origo. Nederste del går under bakken, så modellen tåler at lia er ujevn.

import * as T from 'three';
import { KRONER, type Lauvtre } from './kronedotter';
import { Hoyder, type Flate, type Vegg } from '../regler/flater';
import type { Funnslag } from '../regler/funn';
import { jevn, bland, klem, lagTilfeldig } from '../regler/tall';
import { Bygg as Grunnbygg, GLO, emneAv, fro } from './bygg';
import { EMNE } from './emner';
import { stilfarge } from './stil';

type P3 = [number, number, number];
export type Mal = {
    geo: T.BufferGeometry;
    /** Formen til skallet, når modellen har et rom. */
    skallgeo: T.BufferGeometry | null;
    /** Noe som går rundt: vinger på mølla, lyset i fyret, steiner som svever. */
    roter?: { geo: T.BufferGeometry; plass: P3; akse: 'z' | 'y'; fart: number };
    flater: Flate[];
    vegger: Vegg[];
    /** Hvor kista står, og hvilken vei den vender. */
    kiste?: [...P3, number];
    /** Gjemmestedet til lysfrøet. */
    fro?: P3;
    /** Lykter lyser om kvelden, bål hele døgnet. */
    lys: P3[];
    baal: P3[];
    /** Røyk eller damp: hvor, hvor mye og hvilken farge. */
    royk: { p: P3; stor: number; c: string }[];
    /** Runde vannflater: x, y, z og radius. */
    vann: [...P3, number][];
    /** Plassene som hører til en gåte. */
    merker: P3[];
    /** Vind som løfter: x, z, radius og hvor høyt den når. */
    vind: [x: number, z: number, r: number, topp: number][];
    /** Vann som faller: midten nederst, bredden, høyden og hvilken vei det vender. */
    fall: { p: P3; b: number; h: number; r: number; ut: number }[];
    /** Flekker der det ikke skal vokse gress: x, z og radius. Vannet er med av seg selv. */
    bart: [x: number, z: number, r: number][];
    /** Lyspunkter som bare synes når du er inne i rommet. */
    gl: [x: number, y: number, z: number, s: number][];
    /** Det som står over og rundt et rom. Det tas bort mens eleven er inne. */
    skall: Bygg | null;
    /** Rommet: midten, radien og taket. Døra vender langs egen z, med fortegnet `dor`. */
    rom: { x: number; z: number; r: number; tak: number; dor: 1 | -1; ut: number } | null;
};
type Ut = Omit<Mal, 'geo' | 'roter' | 'skallgeo'> & { roter?: Mal['roter'] };
const nyUt = (): Ut => ({
    flater: [],
    vegger: [],
    lys: [],
    baal: [],
    royk: [],
    vann: [],
    merker: [],
    vind: [],
    fall: [],
    bart: [],
    gl: [],
    skall: null,
    rom: null,
});

const TAU = Math.PI * 2,
    STEIN = '#b9b2bd',
    STEIN2 = '#9d95a6',
    STEIN3 = '#cfc8cd',
    MOSE = '#86ad4c',
    MOSE2 = '#a5c45c',
    TRE = '#a9764a',
    TRE2 = '#7c5033',
    TRE3 = '#5f3c28',
    HALM = '#e6c069',
    BEIN = '#f0e6d2',
    BEIN2 = '#d9cbb2';

/* ---------- byggesteinene ---------- */
const kantboks = (w: number, h: number, d: number, k: number) => {
    // Seks flater, tolv skrå kanter og åtte hjørner: 44 trekanter som fanger lyset.
    const p: number[] = [],
        n: number[] = [],
        H = [w / 2, h / 2, d / 2],
        punkt = (a: number, s: number[]) => {
            // Hjørnet slik flata på akse `a` ser det: helt ute på sin egen akse, trukket inn på de andre.
            const q = [0, 0, 0];
            for (let i = 0; i < 3; i++) q[i] = s[i] * (i === a ? H[i] : H[i] - k);
            return q;
        },
        tri = (a: number[], b: number[], c: number[], na: number[], nb: number[], nc: number[]) => {
            const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
                v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
                x = [
                    u[1] * v[2] - u[2] * v[1],
                    u[2] * v[0] - u[0] * v[2],
                    u[0] * v[1] - u[1] * v[0],
                ];
            const ut =
                x[0] * (na[0] + nb[0] + nc[0]) +
                    x[1] * (na[1] + nb[1] + nc[1]) +
                    x[2] * (na[2] + nb[2] + nc[2]) >
                0;
            p.push(...a, ...(ut ? [...b, ...c] : [...c, ...b]));
            n.push(...na, ...(ut ? [...nb, ...nc] : [...nc, ...nb]));
        },
        akse = (a: number, s: number) => {
            const q = [0, 0, 0];
            q[a] = s;
            return q;
        };
    for (let a = 0; a < 3; a++) {
        const [b, c] = [(a + 1) % 3, (a + 2) % 3];
        for (const s of [-1, 1]) {
            const f = (u: number, v: number) => {
                    const q = [0, 0, 0];
                    q[a] = s;
                    q[b] = u;
                    q[c] = v;
                    return punkt(a, q);
                },
                m = akse(a, s);
            tri(f(-1, -1), f(1, -1), f(1, 1), m, m, m);
            tri(f(-1, -1), f(1, 1), f(-1, 1), m, m, m);
            // Kanten mellom flata på akse a og flata på akse b.
            for (const t of [-1, 1]) {
                const g = (e: number, v: number) => {
                        const q = [0, 0, 0];
                        q[a] = s;
                        q[b] = t;
                        q[c] = v;
                        return punkt(e, q);
                    },
                    na = akse(a, s),
                    nb = akse(b, t);
                tri(g(a, -1), g(a, 1), g(b, 1), na, na, nb);
                tri(g(a, -1), g(b, 1), g(b, -1), na, nb, nb);
            }
        }
    }
    for (const x of [-1, 1])
        for (const y of [-1, 1])
            for (const z of [-1, 1]) {
                const q = [x, y, z];
                tri(punkt(0, q), punkt(1, q), punkt(2, q), akse(0, x), akse(1, y), akse(2, z));
            }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    return g;
};
type Lister = { p: number[]; n: number[]; c: number[]; t: number[]; e: number[] };
type Plassert = [
    x?: number,
    y?: number,
    z?: number,
    rx?: number,
    ry?: number,
    rz?: number,
    s?: number | P3,
];
/** Byggesettet med billigere skråkanter, og med farger som glir over i hverandre. */
class Bygg extends Grunnbygg {
    private fasen = 0;
    override fas(n: number) {
        this.fasen = n;
        return this;
    }
    override boks(
        w: number,
        h: number,
        d: number,
        f: string | ((x: number, y: number, z: number) => string),
        ...r: Plassert
    ) {
        const k = Math.min(this.fasen, Math.min(w, h, d) * 0.42);
        return this.legg(k > 0.004 ? kantboks(w, h, d, k) : new T.BoxGeometry(w, h, d), f, ...r);
    }
    /** Legger inn en form og maler hvert hjørne for seg. `f` får plassen og normalen, og svarer med en farge. */
    mal(
        geo: T.BufferGeometry,
        f: (x: number, y: number, z: number, ny: number) => T.Color,
        ...r: Plassert
    ) {
        const l = this as unknown as Lister,
            fra = l.t.length;
        this.legg(geo, '#ffffff', ...r);
        for (let i = fra; i < l.t.length; i++) {
            const c = f(l.p[i * 3], l.p[i * 3 + 1], l.p[i * 3 + 2], l.n[i * 3 + 1]);
            l.c[i * 3] = c.r;
            l.c[i * 3 + 1] = c.g;
            l.c[i * 3 + 2] = c.b;
            if (i % 3 === 0) {
                // Det som er malt slik, er grodd eller slitt av været: brunt er bark og ikke planker.
                const e = emneAv('#' + c.getHexString(), geo.type);
                for (let k = 0; k < 3; k++) l.e[(i + k) * 3 + 2] = e === EMNE.tre ? EMNE.bark : e;
            }
        }
        return this;
    }
}
const ny = () => new Bygg();
/** Får fargen sin fra stedet, og lyser av seg selv når det blir mørkt. Mørkest ved foten. */
const glodende = (b: Bygg, geo: T.BufferGeometry, y0: number, y1: number, ...r: Plassert) => {
    const l = b as unknown as Lister,
        fra = l.t.length;
    b.legg(geo, '!#ffffff', ...r);
    for (let i = fra; i < l.t.length; i++) {
        const t = klem((l.p[i * 3 + 1] - y0) / (y1 - y0), 0, 1),
            k = 0.62 + 0.5 * t + 0.14 * Math.abs(l.n[i * 3]);
        l.t[i] = 2;
        for (let q = 0; q < 3; q++) l.c[i * 3 + q] *= k;
    }
};
const FG = new Map<string, T.Color>(),
    fg = (h: string) => {
        let c = FG.get(h);
        if (!c) FG.set(h, (c = new T.Color(stilfarge(h))));
        return c;
    },
    BL = new T.Color();
/** Fra `a` til `b`, der `t` er 0-1. */
const toner = (a: string, b: string, t: number) =>
    BL.copy(fg(a)).lerp(fg(b), t < 0 ? 0 : t > 1 ? 1 : t);
/** Mose der det vender opp, litt ujevnt i kanten. */
const medMose =
    (c: string, mengde = 0.5, mose = MOSE) =>
    (x: number, y: number, z: number, n: number) =>
        toner(c, mose, (n - (1 - mengde) + 0.16 * Math.sin(x * 2.1 + y) * Math.cos(z * 2.4)) * 4);
/** Et rør som bøyer seg mykt gjennom punktene, tykkest først. */
const slange = (
    b: Bygg,
    p: P3[],
    r0: number,
    r1: number,
    f: string | ((x: number, y: number, z: number, n: number) => T.Color),
    n = 0,
    kant = 8
) => {
    const k = new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q))),
        ledd = n || (p.length - 1) * 3,
        g = new T.TubeGeometry(k, ledd, 1, kant, false),
        a = g.attributes.position,
        m = g.attributes.normal;
    for (let i = 0; i <= ledd; i++) {
        const c = k.getPointAt(i / ledd),
            r = bland(r0, r1, i / ledd);
        for (let q = 0; q <= kant; q++) {
            const j = i * (kant + 1) + q;
            a.setXYZ(j, c.x + m.getX(j) * r, c.y + m.getY(j) * r, c.z + m.getZ(j) * r);
        }
    }
    return typeof f === 'string' ? b.legg(g, f) : b.mal(g, f);
};
const V = new T.Vector3(),
    A = new T.Vector3(),
    B = new T.Vector3();
/** En hogd stein: rund i grunnen, men med flater slått av. Kantene er myke. */
export const berg = (fr: number, detalj = 1, hardt = 0.35, kutt = 9) => {
    const g = new T.IcosahedronGeometry(1, detalj),
        p = g.attributes.position,
        r = lagTilfeldig(fr * 131 + 7),
        plan: [T.Vector3, number][] = [];
    for (let i = 0; i < kutt; i++)
        plan.push([
            new T.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(),
            0.6 + r() * 0.26,
        ]);
    for (let i = 0; i < p.count; i++) {
        V.fromBufferAttribute(p, i).normalize();
        let t = 1;
        for (const [n, c] of plan) {
            const d = V.dot(n);
            if (d > c) t = Math.min(t, c / d);
        }
        p.setXYZ(i, V.x * t, V.y * t, V.z * t);
    }
    return mykt(g, hardt);
};
/** Regner ut normaler som går jevnt over fra flate til flate. `hardt` 1 er kantete, 0 er helt mykt. */
export const mykt = (g: T.BufferGeometry, hardt = 0.35) => {
    const p = g.attributes.position,
        n = new Float32Array(p.count * 3),
        m = new Map<string, T.Vector3>(),
        k = (i: number) =>
            `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`,
        fl: T.Vector3[] = [];
    for (let i = 0; i < p.count; i += 3) {
        V.fromBufferAttribute(p, i);
        A.fromBufferAttribute(p, i + 1).sub(V);
        B.fromBufferAttribute(p, i + 2).sub(V);
        const f = A.clone().cross(B);
        for (let q = 0; q < 3; q++) {
            const s = m.get(k(i + q));
            if (s) s.add(f);
            else m.set(k(i + q), f.clone());
        }
        fl.push(f.normalize());
    }
    for (const v of m.values()) v.normalize();
    for (let i = 0; i < p.count; i++) {
        V.copy(m.get(k(i))!)
            .lerp(fl[Math.floor(i / 3)], hardt)
            .normalize();
        n.set([V.x, V.y, V.z], i * 3);
    }
    g.setAttribute('normal', new T.BufferAttribute(n, 3));
    return g;
};
/** En stor knaus: slitt berg i lag, med hyller og sprekker. */
const knaus = (fr: number, detalj = 4) => {
    const g = new T.IcosahedronGeometry(1, detalj),
        p = g.attributes.position,
        r = lagTilfeldig(fr * 97 + 3),
        plan: [T.Vector3, number][] = [];
    for (let i = 0; i < 8; i++)
        plan.push([
            new T.Vector3(r() * 2 - 1, r() * 1.4 - 0.7, r() * 2 - 1).normalize(),
            0.68 + r() * 0.2,
        ]);
    const f = [r() * 6, r() * 6, r() * 6];
    for (let i = 0; i < p.count; i++) {
        V.fromBufferAttribute(p, i).normalize();
        let t = 1;
        for (const [n, c] of plan) {
            const d = V.dot(n);
            if (d > c) t = Math.min(t, bland(1, c / d, 0.85));
        }
        const lag = V.y * 4.6 + 0.35 * Math.sin(V.x * 3 + f[0]) + 0.3 * Math.sin(V.z * 3.4 + f[1]),
            u = lag - Math.floor(lag);
        // Hvert lag stikker litt lenger ut enn det over, og er rundet i kanten.
        t *= 1 + (Math.min(1, u * 5) * (1 - u) - 0.4) * 0.13 * (1 - V.y * V.y);
        t *=
            1 +
            0.05 * Math.sin(V.x * 7 + f[2]) * Math.sin(V.z * 8 + f[0]) +
            0.03 * Math.sin(V.x * 15 - V.y * 9 + V.z * 13);
        p.setXYZ(i, V.x * t, V.y * t, V.z * t);
    }
    return mykt(g, 0.22);
};
/** Stein med mose på toppen. */
const steinen = (
    b: Bygg,
    fr: number,
    x: number,
    y: number,
    z: number,
    s: P3,
    c = STEIN,
    mose = 0.62,
    ry = 0,
    rx = 0,
    d = 1
) => {
    return b.mal(
        berg(fr, d),
        mose > 1 ? () => fg(c) : medMose(c, 0.95 - mose * 0.75),
        x,
        y,
        z,
        rx,
        ry,
        0,
        s
    );
};
/** En stang mellom to punkter. */
const stang = (b: Bygg, a: P3, c: P3, r0: number, r1: number, n: number, f: string) => {
    const dx = c[0] - a[0],
        dy = c[1] - a[1],
        dz = c[2] - a[2],
        l = Math.hypot(dx, dy, dz) || 1e-3;
    return b.ror(
        r1,
        r0,
        l * 1.03,
        n,
        f,
        (a[0] + c[0]) / 2,
        (a[1] + c[1]) / 2,
        (a[2] + c[2]) / 2,
        Math.acos(dy / l),
        Math.atan2(dx, dz)
    );
};
/** Et tau som henger litt mellom to punkter. Gir tilbake punktene langs tauet. */
const tau = (b: Bygg, a: P3, c: P3, heng: number, n: number, r = 0.035, f = '#c9a878') => {
    const p: P3[] = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        p.push([
            bland(a[0], c[0], t),
            bland(a[1], c[1], t) - Math.sin(t * Math.PI) * heng,
            bland(a[2], c[2], t),
        ]);
    }
    for (let i = 0; i < n; i++) stang(b, p[i], p[i + 1], r, r, 4, f);
    return p;
};
const paa = (a: number, d: number): [number, number] => [Math.sin(a) * d, Math.cos(a) * d];
/** En liten hengende lykt. */
const lykta = (b: Bygg, ut: Ut, x: number, y: number, z: number, s = 1) => {
    b.boks(0.22 * s, 0.26 * s, 0.22 * s, GLO, x, y, z);
    b.kjegle(0.24 * s, 0.2 * s, 4, '#4a2d22', x, y + 0.22 * s, z, 0, 0.785);
    b.boks(0.27 * s, 0.05 * s, 0.27 * s, '#4a2d22', x, y - 0.15 * s, z);
    ut.lys.push([x, y, z]);
};
/** Trapp som går rundt noe rundt. Trinnene er en skråning å gå på. */
const vindeltrapp = (
    b: Bygg,
    ut: Ut,
    o: {
        inn: number;
        bredde: number;
        y0: number;
        y1: number;
        a0: number;
        runder: number;
        n: number;
        c: (i: number) => string;
        tykk?: number;
        hull?: number[];
        fas?: number;
    }
) => {
    const R = o.inn + o.bredde / 2,
        steg = (o.runder * TAU) / o.n,
        l = R * steg,
        h = (o.y1 - o.y0) / o.n;
    for (let i = 0; i < o.n; i++) {
        if (o.hull?.includes(i)) continue;
        const a = o.a0 + (i + 0.5) * steg,
            [x, z] = paa(a, R),
            y = o.y0 + (i + 1) * h;
        b.fas(o.fas ?? 0).boks(
            o.bredde,
            o.tykk ?? 0.26,
            l * 1.16,
            o.c(i),
            x,
            y - (o.tykk ?? 0.26) / 2,
            z,
            0,
            a + Math.PI / 2,
            0
        );
        ut.flater.push({
            x,
            z,
            r: a + Math.PI / 2,
            hl: o.bredde / 2,
            hb: l * 0.56,
            y: y - h,
            stig: h * 1.05,
        });
        // Nederst henger trinnene i hodehøyde. Ytterkanten og enden stenges, så ingen går tvers gjennom
        // trappa. Midt på trinnet står det ingenting, så den som går opp, går fritt.
        const opp = y - o.y0;
        if (opp > 0.66 && opp < 2.4) {
            const [ux, uz] = paa(a, o.inn + o.bredde - 0.05);
            vegg(ut, ux, uz, 0.05, l * 0.56, o.y0 - 1, y - 0.55, a + Math.PI / 2);
            ut.vegger[ut.vegger.length - 1].lav = true;
            if (opp - h < 1.25 && opp >= 1.25) {
                const [ex, ez] = paa(a + steg / 2, R);
                vegg(ut, ex, ez, o.bredde / 2, 0.05, o.y0 - 1, y - 0.75, a + Math.PI / 2);
                ut.vegger[ut.vegger.length - 1].lav = true;
            }
        }
    }
    b.fas(0);
};
const gulv = (ut: Ut, x: number, z: number, hl: number, hb: number, y: number, r = 0, stig = 0) =>
    ut.flater.push({ x, z, r, hl, hb, y, stig });
const plate = (ut: Ut, x: number, z: number, rad: number, y: number) =>
    ut.flater.push({ x, z, r: 0, hl: rad, hb: rad, y, rund: true });
const vegg = (
    ut: Ut,
    x: number,
    z: number,
    hl: number,
    hb: number,
    y0: number,
    y1: number,
    r = 0
) => ut.vegger.push({ x, z, hl, hb, r, y0, y1 });
const stolpe = (ut: Ut, x: number, z: number, rad: number, y0: number, y1: number) =>
    ut.vegger.push({ x, z, hl: rad, hb: rad, r: 0, y0, y1, rund: true });
/**
 * Den mørke kjernen i krona på et stort tre, så himmelen ikke skinner gjennom.
 * Selve bladene er bladkort som i skogen, og ligger i funnkroner.ts.
 */
const kjerne = (b: Bygg, slag: Lauvtre) => {
    const { d, f } = KRONER[slag];
    for (const [x, y, z, s] of d)
        b.mal(
            // Liten nok til at bladene skjuler den fra alle kanter.
            new T.IcosahedronGeometry(s * 0.54, 1),
            (_, __, ___, n) => toner(f[0], f[1], n * 0.45 + 0.12),
            x,
            y,
            z,
            x,
            z,
            0,
            [1, 0.78, 1]
        );
};
/** Et nett av punkter, `n` bortover og `m` nedover, til én form uten felles hjørner. */
const duk = (n: number, m: number, p: (i: number, j: number) => P3) => {
    const l: number[] = [];
    for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
            const [a, c, d, e] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
            l.push(...a, ...d, ...c, ...a, ...e, ...d);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(l, 3));
    return g;
};
/** Fargen på slitt berg i lag, med mose der det vender opp. */
const lagdelt = (mose: number) => (x: number, y: number, z: number, n: number) => {
    const m = (n - (1 - mose) + 0.16 * Math.sin(x * 2.1 + y) * Math.cos(z * 2.4)) * 4;
    return m > 0.5
        ? toner('#a99b97', MOSE, m - 0.2)
        : toner('#978a92', '#c3b3a8', 0.5 + 0.5 * Math.sin(y * 2.5 + Math.sin(x * 1.3 + z) * 0.9));
};
/** Hvor langt et lag stikker ut i høyden `y`. Kanten er rund, og laget under går lenger inn. */
const hylle = (y: number, x: number, z: number) => {
    const l = y * 0.62 + 0.3 * Math.sin(x * 0.9 + 1) + 0.25 * Math.sin(z * 1.1),
        u = l - Math.floor(l);
    return Math.min(1, u * 4) * (1 - u) - 0.4;
};
/** En søyle av berg, slitt i lag. Øverst er den like bred som gulvet du står på. */
const bergsoyle = (
    b: Bygg,
    x: number,
    z: number,
    r0: number,
    r1: number,
    h: number,
    fr: number
) => {
    const n = 22,
        m = 18;
    b.mal(
        mykt(
            duk(n, m, (i, j) => {
                const a = ((i % n) / n) * TAU,
                    y = h - (j / m) * (h + 1.6),
                    ned = (h - y) / h,
                    bulk =
                        1 +
                        0.05 * Math.sin(a * 3 + fr) * ned +
                        0.05 * Math.sin(a * 7 + fr * 2 + y * 0.5) * Math.min(1, ned * 4) +
                        hylle(y, x + a * 2, fr) * 0.17 * Math.min(1, ned * 6),
                    r = (r0 + (r1 - r0) * ned ** 1.6) * bulk;
                return [Math.sin(a) * r, y, Math.cos(a) * r];
            }),
            0.35
        ),
        lagdelt(0.3),
        x,
        0,
        z
    );
};
const LOVGRONT = ['#5f9440', '#76ab4c', '#8dbd58', '#6a9f45'];
/** Gress på toppen av en søyle, som henger ujevnt utover kanten. */
const gresstak = (b: Bygg, x: number, y: number, z: number, r: number, fr: number, n = 24) => {
    const lengde = Math.min(1, 0.35 + r * 0.25);
    b.mal(
        mykt(
            duk(n, 4, (i, j) => {
                const q = i % n,
                    a = (q / n) * TAU,
                    kant = 1 + 0.03 * Math.sin(a * 5 + fr),
                    d = [0, 0.55, 0.93, 1.04, 1.03][j] * r * kant,
                    ned =
                        lengde *
                        [0, 0, 0, 0.13, 0.34 + (q % 2) * 0.26 + 0.14 * Math.sin(a * 4 + fr)][j];
                return [Math.sin(a) * d, -ned, Math.cos(a) * d];
            }),
            0.2
        ),
        (u, q, v, m) =>
            toner(
                '#739a40',
                MOSE2,
                m * 0.75 + (q - y) * 0.6 + 0.22 * Math.sin(u * 1.9 + fr) * Math.cos(v * 2.3)
            ),
        x,
        y,
        z
    );
    // Noen tuster, så det ikke ser klippet ut.
    for (let i = 0; i < Math.round(r * r * 1.7); i++) {
        const [u, v] = paa(i * 2.4 + fr, r * 0.9 * Math.sqrt(((i * 0.618) % 1) * 0.6 + 0.4));
        for (let k = 0; k < 4; k++) {
            const [p, q] = paa(k * 1.7 + i, 0.05 + k * 0.02),
                h = 0.2 + ((i * 7 + k * 5) % 4) * 0.06;
            b.legg(
                new T.ConeGeometry(0.035, h, 3, 1, true).translate(0, h / 2, 0),
                LOVGRONT[(i + k) % 4],
                x + u + p,
                y - 0.02,
                z + v + q,
                q * 5,
                k,
                -p * 5
            );
        }
    }
};
/** Planker over en rund plattform. `y` er golvet du står på, og `ry` er retningen plankene ligger i. */
const plankegolv = (b: Bygg, x: number, y: number, z: number, r: number, ry = 0) => {
    const F = ['#a9764a', '#bb8856', '#9a683f', '#b27e4f', '#a3713f'],
        n = Math.round((r * 2) / 0.46),
        w = (r * 2) / n;
    for (let i = 0; i < n; i++) {
        const d = -r + (i + 0.5) * w,
            l = Math.sqrt(Math.max(0.1, r * r - d * d)) * 2 + 0.05 + ((i * 7) % 4) * 0.035;
        b.boks(
            l,
            0.07,
            w - 0.045,
            F[(i * 3) % 5],
            x + Math.sin(ry) * d,
            y - 0.02,
            z + Math.cos(ry) * d,
            0,
            ry
        );
    }
};
/** Heller i ring rundt en rund plattform. */
const hellegolv = (b: Bygg, x: number, y: number, z: number, r: number, fr: number) => {
    const F = ['#cbbfae', '#b9ab9d', '#d6cab8', '#c0b1a4'],
        q = lagTilfeldig(fr),
        ringer = Math.max(2, Math.round(r / 0.85)),
        d = r / ringer;
    b.ror(r, r, 0.05, 24, '#85797c', x, y - 0.02, z);
    for (let k = 0; k < ringer; k++) {
        const n = k ? 4 + k * 5 : 5,
            v0 = q() * TAU,
            r0 = k * d + 0.03,
            r1 = (k + 1) * d - 0.03;
        for (let i = 0; i < n; i++) {
            const a0 = v0 + (i / n) * TAU + 0.03 / (r1 * 0.8),
                a1 = v0 + ((i + 1) / n) * TAU - 0.03 / (r1 * 0.8),
                p = (a: number, e: number): P3 => [Math.sin(a) * e, 0, Math.cos(a) * e],
                m = (a0 + a1) / 2,
                g = new T.BufferGeometry();
            g.setAttribute(
                'position',
                new T.Float32BufferAttribute(
                    [
                        ...p(a0, r0),
                        ...p(a0, r1),
                        ...p(m, r1),
                        ...p(a0, r0),
                        ...p(m, r1),
                        ...p(a1, r1),
                        ...p(a0, r0),
                        ...p(a1, r1),
                        ...p(a1, r0),
                    ],
                    3
                )
            );
            g.computeVertexNormals();
            b.legg(g, F[Math.floor(q() * 4)], x, y + 0.012, z);
        }
    }
};
/** Et blad med brett på midten. Det henger ned fra festet og vender ut mot `a`. */
const blad = (b: Bygg, p: P3, a: number, s: number, f: string, ut = 0.35, begge = false) => {
    const o: P3 = [0, 0, 0],
        v: P3 = [-0.44, -0.4, 0.02],
        h: P3 = [0.44, -0.4, 0.02],
        t: P3 = [0, -1.05, 0.02],
        m: P3 = [0, -0.42, 0.17],
        l = [...o, ...v, ...m, ...o, ...m, ...h, ...v, ...t, ...m, ...m, ...t, ...h];
    if (begge) l.push(...o, ...h, ...v, ...v, ...h, ...t);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(l, 3));
    g.computeVertexNormals();
    b.legg(g, f, ...p, -ut, a, 0, s);
};
/** En ranke som henger rett ned, med blader hele veien. */
const ranke = (b: Bygg, [x, y, z]: P3, l: number, r: () => number) => {
    stang(b, [x, y, z], [x + 0.05, y - l, z], 0.035, 0.015, 3, '#6b7a3a');
    for (let d = 0.1, i = 0; d < l; d += 0.26, i++)
        blad(
            b,
            [x, y - d, z],
            i * 2.3 + r(),
            0.42 - (d / l) * 0.16,
            LOVGRONT[(i + Math.floor(r() * 2)) % 4],
            0.6,
            true
        );
};
const toppkrans = (
    b: Bygg,
    R: number,
    y: number,
    n: number,
    c: string,
    borte: (i: number) => boolean
) => {
    for (let i = 0; i < n; i++) {
        if (borte(i)) continue;
        const a = (i / n) * TAU,
            [x, z] = paa(a, R);
        b.boks(0.8, 0.75 + (i % 3) * 0.12, 0.5, c, x, y + 0.36, z, 0, a, (i % 2) * 0.04);
    }
};

/* ---------- Dalen og ellers ---------- */
const taarn = (b: Bygg, ut: Ut) => {
    const r = lagTilfeldig(41),
        R = 2.7,
        H = 8.8;
    b.ror(R * 0.98, R * 1.12, H + 2.5, 18, STEIN, 0, H / 2 - 1.25, 0);
    b.ror(R * 1.22, R * 1.34, 3.2, 18, STEIN2, 0, -1.05, 0);
    b.ror(R * 1.1, R * 1.02, 0.36, 18, STEIN3, 0, H - 0.1, 0);
    hellegolv(b, 0, H + 0.15, 0, R * 1.09, 12);
    // Løse steiner i muren, så den ser lagt ut for hånd.
    for (let i = 0; i < 64; i++) {
        const a = r() * TAU,
            y = 0.5 + r() * (H - 1),
            k = R * (1.12 - 0.14 * ((y + 2.5) / (H + 2.5))),
            [x, z] = paa(a, k - 0.06);
        b.boks(
            0.5 + r() * 0.5,
            0.3 + r() * 0.12,
            0.24,
            [STEIN2, STEIN3, '#aca4b2', '#c4b9b4'][i % 4],
            x,
            y,
            z,
            0,
            a
        );
    }
    toppkrans(b.fas(0.07), R * 1.0, H + 0.14, 13, STEIN2, (i) => i > 3 && i < 8);
    b.fas(0);
    // Steinene som falt ned, ligger ved foten.
    for (let i = 0; i < 7; i++) {
        const [x, z] = paa(3.6 + i * 0.27, 4.9 + r() * 1.8);
        steinen(b, i + 3, x, 0.12, z, [0.5 + r() * 0.35, 0.42, 0.5], STEIN2, 0.5, r() * 3);
    }
    vindeltrapp(b, ut, {
        inn: R * 1.02,
        bredde: 1.35,
        y0: 0,
        y1: H + 0.1,
        a0: 0.5,
        runder: 1.32,
        n: 24,
        c: (i) => (i % 3 ? STEIN3 : STEIN),
        tykk: 0.5,
        hull: [15],
    });
    for (let i = 1; i < 24; i += 2) {
        if (i === 15) continue;
        const a = 0.5 + ((i + 0.5) * 1.32 * TAU) / 24,
            [x, z] = paa(a, R * 1.08 + 0.35);
        b.kjegle(0.42, 1, 5, STEIN2, x, ((i + 1) * (H + 0.1)) / 24 - 0.95, z, Math.PI, a);
    }
    // Døra er borte, og eføyen har tatt over.
    b.boks(1.3, 2.2, 0.3, '#3b2c35', 0, 1, R * 1.04, 0.05);
    b.fas(0.06)
        .boks(1.9, 0.34, 0.5, STEIN3, 0, 2.25, R * 1.02)
        .fas(0);
    for (let i = 0; i < 26; i++) {
        const a0 = 4.4 + Math.sin(i * 0.9) * 0.36 + r() * 0.24,
            y = 0.5 + i * 0.27;
        r();
        r();
        r();
        // Små klynger av blader, tettest nederst.
        for (let k = 0; k < (i < 14 ? 6 : 4); k++) {
            const a = a0 + (((k * 0.618) % 1) - 0.5) * 0.5,
                h = y + (((k * 0.37) % 1) - 0.5) * 0.7,
                [x, z] = paa(a, R * 1.075 - h * 0.012 + (k % 2) * 0.05);
            blad(b, [x, h, z], a, 0.62 - i * 0.008, LOVGRONT[(i + k) % 4], 0.25);
        }
    }
    for (const [a, y] of [
        [2.5, 4.4],
        [5.6, 6.2],
    ]) {
        const [x, z] = paa(a, R * 1.03);
        b.boks(0.5, 0.95, 0.24, '#3b2c35', x, y, z, 0, a);
        b.boks(0.72, 0.16, 0.34, STEIN3, x, y - 0.55, z, 0, a);
    }
    stang(b, [0.9, H, -1.4], [0.8, H + 3.6, -1.5], 0.07, 0.05, 6, TRE2);
    b.boks(0.05, 0.8, 1.25, '!#ffffff', 0.8, H + 3.05, -0.86, 0, 0, 0.06);
    b.boks(0.05, 0.42, 0.7, '!#f2e2d2', 0.8, H + 2.9, 0.02, 0.3, 0, 0.1);
    stolpe(ut, 0, 0, R * 1.02, -3, H + 0.1);
    plate(ut, 0, 0, R * 1.1, H + 0.16);
    ut.kiste = [0.1, H + 0.16, -0.7, 0];
    ut.fro = [paa(2.2, 6.2)[0], 0.5, paa(2.2, 6.2)[1]];
    ut.fro = [-1.9, H + 0.95, -1.5];
};
const steinring = (b: Bygg, ut: Ut) => {
    const r = lagTilfeldig(17),
        R = 6.2;
    b.ror(R + 1.1, R + 1.6, 0.3, 28, '#a9a98a', 0, 0.02, 0);
    b.ror(R - 1.2, R - 1.2, 0.1, 28, '#c3bba8', 0, 0.2, 0);
    // Åtte står. Den niende er borte, og hullet lyser svakt.
    for (let i = 1; i < 9; i++) {
        const a = (i / 9) * TAU,
            [x, z] = paa(a, R),
            h = [3, 4, 6, 7].includes(i) ? 3.05 : 2.5 + r() * 0.9,
            l = 0.62 + r() * 0.12;
        b.mal(
            berg(i + 20, 1, 0.4, 7),
            (u, y, v) =>
                toner(
                    MOSE,
                    i % 2 ? STEIN : STEIN2,
                    (y - 0.1 - Math.sin(u * 5 + v * 3) * 0.3) * 1.6
                ),
            x,
            h * 0.42,
            z,
            (r() - 0.5) * 0.12,
            a,
            (r() - 0.5) * 0.12,
            [l, h * 0.68, 0.42]
        );
        // Runer som lyser om natta.
        for (let k = 0; k < 3; k++)
            b.boks(
                0.07,
                0.24,
                0.05,
                GLO,
                x - Math.sin(a) * 0.41 + Math.cos(a) * (k - 1) * 0.16,
                h * 0.5 + (k % 2) * 0.16,
                z - Math.cos(a) * 0.41 - Math.sin(a) * (k - 1) * 0.16,
                0,
                a,
                k * 0.5 - 0.5
            );
        vegg(ut, x, z, l * 0.9, 0.4, -1, h * 1.08, a);
        plate(ut, x, z, 0.55, h * 1.06);
    }
    for (const i of [3, 6]) {
        const a = ((i + 0.5) / 9) * TAU,
            [x, z] = paa(a, R * 0.985);
        b.fas(0.12).boks(4.9, 0.55, 0.85, STEIN3, x, 3.42, z, 0, a, 0.01).fas(0);
        gulv(ut, x, z, 2.4, 0.42, 3.7, a);
    }
    b.fas(0.1)
        .boks(2.3, 0.3, 1.35, STEIN3, 0, 0.72, 0)
        .boks(1.7, 0.5, 0.9, STEIN2, 0, 0.36, 0)
        .fas(0);
    gulv(ut, 0, 0, 1.15, 0.68, 0.87);
    vegg(ut, 0, 0, 1.05, 0.6, -1, 0.87);
    b.ror(0.85, 0.95, 0.12, 14, '#5b4a55', 0, 0.24, R);
    b.ror(0.62, 0.62, 0.13, 14, '#3f3140', 0, 0.25, R);
    ut.merker.push([0, 0.2, R]);
    ut.kiste = [0, 0.88, 0, 0];
    ut.fro = [paa(((3.5 + 0) / 9) * TAU, R * 0.985)[0], 4, paa((3.5 / 9) * TAU, R * 0.985)[1]];
};
/** Den løse steinen som hører hjemme i ringen. */
export const losStein = () =>
    ny()
        .legg(berg(29, 1, 0.4, 7), STEIN3, 0, 0.34, 0, 1.45, 0.4, 0, [0.5, 1.25, 0.36])
        .boks(0.07, 0.05, 0.24, GLO, 0.1, 0.72, 0.1, 0, 0.4)
        .boks(0.07, 0.05, 0.24, GLO, -0.1, 0.71, 0.2, 0, 0.9)
        .geo(0.15);
const molle = (b: Bygg, ut: Ut) => {
    const r = lagTilfeldig(8);
    b.ror(2.55, 3, 5.4, 18, STEIN, 0, 0.7, 0);
    for (let i = 0; i < 34; i++) {
        const a = r() * TAU,
            y = 0.3 + r() * 2.8,
            [x, z] = paa(a, 2.86 - y * 0.085);
        b.boks(0.6 + r() * 0.4, 0.32, 0.2, i % 2 ? STEIN2 : STEIN3, x, y, z, 0, a);
    }
    // Balkongen rundt, med rekkverk.
    b.ror(3.9, 3.9, 0.2, 20, TRE, 0, 3.36, 0);
    b.ror(3.95, 3.95, 0.1, 20, TRE2, 0, 3.26, 0);
    plankegolv(b, 0, 3.46, 0, 3.92);
    for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU,
            [x, z] = paa(a, 3.72);
        if (i % 2 === 0)
            stang(
                b,
                [...paa(a, 2.6), 0].slice(0, 1).concat([1.9, paa(a, 2.6)[1]]) as P3,
                [x, 3.2, z],
                0.09,
                0.09,
                5,
                TRE2
            );
        if (i === 3 || i === 4) continue;
        b.ror(0.055, 0.055, 0.95, 5, TRE2, x, 3.9, z);
        const [x2, z2] = paa(((i + 1) / 16) * TAU, 3.72);
        if (i !== 2) stang(b, [x, 4.3, z], [x2, 4.3, z2], 0.05, 0.05, 5, TRE);
    }
    // Kroppen: åtte sider, malt hvit og litt flasset.
    b.ror(1.75, 2.45, 4.9, 8, '#f4e8d2', 0, 5.85, 0);
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.393;
        stang(
            b,
            [paa(a, 2.46)[0], 3.42, paa(a, 2.46)[1]],
            [paa(a, 1.77)[0], 8.3, paa(a, 1.77)[1]],
            0.09,
            0.08,
            5,
            TRE2
        );
    }
    b.kule(1.95, '#c8573f', 0, 8.35, 0, 0, 0, 0, [1.04, 0.86, 1.04], 2);
    b.ror(2.02, 2.06, 0.26, 16, TRE2, 0, 8.3, 0);
    stang(b, [0, 8.7, 1], [0, 8.85, 2.75], 0.2, 0.17, 8, TRE3);
    b.fas(0.05);
    for (const [a, y, s] of [
        [0.4, 6, 1],
        [2.4, 5.4, 0.9],
        [4.4, 6.4, 0.8],
    ]) {
        const [x, z] = paa(a, 2.12 - (y - 5.4) * 0.12);
        b.boks(0.72 * s, 0.86 * s, 0.14, GLO, x, y, z, -0.14, a);
        b.boks(0.95 * s, 0.14, 0.24, TRE2, x, y - 0.5 * s, z, 0, a);
        b.boks(0.07, 0.86 * s, 0.18, TRE2, x, y, z, -0.14, a);
    }
    b.boks(1.25, 2.1, 0.2, TRE2, 0, 1.05, 2.86, -0.05);
    b.boks(1.6, 0.22, 0.34, TRE, 0, 2.18, 2.84);
    b.boks(1, 1.8, 0.24, '#8a5a38', 0, 1, 2.87, -0.05).fas(0);
    vindeltrapp(b, ut, {
        inn: 2.95,
        bredde: 1.15,
        y0: 0,
        y1: 3.46,
        a0: -0.55,
        runder: 0.36,
        n: 11,
        c: (i) => (i % 2 ? TRE : '#b9865a'),
        tykk: 0.14,
    });
    // Sekker og et hjul ved døra.
    for (const [x, z, s] of [
        [1.6, 3.5, 0.42],
        [2.25, 3.2, 0.36],
        [1.95, 3.35, 0.3],
    ])
        b.kule(s, '#e2cfa4', x, s * (s < 0.31 ? 2.4 : 0.8), z, 0, 0, 0, [1, 0.95, 0.85], 1);
    b.legg(new T.TorusGeometry(0.75, 0.2, 7, 16), STEIN2, -2.5, 0.72, 2.4, -0.25, 0.7);
    stolpe(ut, 0, 0, 2.65, -3, 3.3);
    stolpe(ut, 0, 0, 2.15, 3.2, 8.4);
    plate(ut, 0, 0, 3.9, 3.46);
    plate(ut, 0, 0, 1.35, 9.85);
    ut.kiste = [paa(3.4, 2.98)[0], 3.46, paa(3.4, 2.98)[1], 3.4];
    ut.fro = [0, 10.7, 0];
    ut.lys.push([0, 3, 3.6]);
    const v = fro(3) && ny();
    v.ror(0.3, 0.3, 0.5, 10, TRE3, 0, 0, 0.05, 1.5708).kule(
        0.3,
        '#c8573f',
        0,
        0,
        0.34,
        0,
        0,
        0,
        1,
        1
    );
    for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4,
            c = Math.cos(a),
            s = Math.sin(a),
            q = (x: number, y: number): [number, number] => [x * c - y * s, x * s + y * c];
        const [mx, my] = q(0, 2.7);
        v.boks(0.16, 5.1, 0.14, TRE2, mx, my, 0, 0, 0, a);
        for (let k = 0; k < 8; k++) {
            const [x, y] = q(0.5, 1.1 + k * 0.56);
            v.boks(0.98, 0.06, 0.07, TRE, x, y, 0.02, 0, 0, a);
        }
        for (const kx of [0.36, 0.7, 0.99]) {
            const [x, y] = q(kx, 3.05);
            v.boks(0.05, 4.1, 0.06, TRE, x, y, 0.03, 0, 0, a);
        }
        // Seil på to av vingene. De andre er slitt av vinden.
        const [sx, sy] = q(0.54, i % 2 ? 3.7 : 3.05);
        v.boks(
            0.86,
            i % 2 ? 2.4 : 3.9,
            0.035,
            i % 2 ? '#efe0c2' : '#fff4dd',
            sx,
            sy,
            0.075,
            0,
            0,
            a
        );
    }
    ut.roter = { geo: v.geo(0), plass: [0, 8.84, 2.72], akse: 'z', fart: 0.55 };
};
const halmball = (b: Bygg, ut: Ut, x: number, z: number, s = 1, a = 0) => {
    b.ror(0.85 * s, 0.85 * s, 1.35 * s, 16, HALM, x, 0.8 * s, z, 0, a, 1.5708);
    for (const q of [-1, 1])
        b.legg(
            new T.TorusGeometry(0.5 * s, 0.05, 4, 16),
            '#c99a45',
            x + Math.cos(a) * 0.68 * s * q,
            0.8 * s,
            z - Math.sin(a) * 0.68 * s * q,
            0,
            a + 1.5708
        );
    vegg(ut, x, z, 0.66 * s, 0.7 * s, -1, 1.6 * s, a);
    gulv(ut, x, z, 0.7 * s, 0.6 * s, 1.62 * s, a);
};
const gaard = (b: Bygg, ut: Ut) => {
    const L = 7.6,
        W = 5.4,
        H = 2.9,
        T_ = 2.5;
    b.fas(0.08).boks(L + 0.3, 2.4, W + 0.3, STEIN2, 0, -0.75, -2);
    b.fas(0.04).boks(L, H, W, '#b5493c', 0, H / 2 + 0.3, -2);
    for (let i = 0; i <= 10; i++)
        for (const s of [-1, 1])
            b.boks(
                0.1,
                H,
                0.08,
                '#9c3b33',
                -L / 2 + (i * L) / 10,
                H / 2 + 0.3,
                -2 + (s * W) / 2 + s * 0.02
            );
    for (const x of [-1, 1])
        for (const z of [-1, 1])
            b.boks(0.26, H + 0.1, 0.26, '#f4e8d2', (x * L) / 2, H / 2 + 0.3, -2 + (z * W) / 2);
    b.fas(0).gavl(L - 0.1, W, T_, '#a94237', 0, H + 0.3, -2);
    // Halmtaket går ut over veggene.
    const hel = Math.atan2(T_, W / 2),
        sl = Math.hypot(T_, W / 2) + 0.65;
    for (const s of [-1, 1]) {
        for (let k = 0; k < 4; k++)
            b.fas(0.1).boks(
                L + 1 - k * 0.04,
                0.3,
                sl / 3.6,
                k % 2 ? '#d9b05a' : HALM,
                0,
                H + 0.42 + T_ - (Math.sin(hel) * (sl * (k + 0.5))) / 4 + 0.05 * k,
                -2 + s * Math.cos(hel) * ((sl * (k + 0.5)) / 4),
                s * hel,
                0,
                0
            );
        gulv(
            ut,
            0,
            -2 + s * (W / 4 + 0.22),
            L / 2 + 0.5,
            W / 4 + 0.24,
            H + 0.15,
            s > 0 ? Math.PI : 0,
            T_ + 0.45
        );
    }
    b.fas(0.09).boks(L + 1.05, 0.26, 0.7, '#c1974a', 0, H + T_ + 0.55, -2);
    b.boks(2, 2.3, 0.16, '#7d2f2a', 0, 1.45, -2 + W / 2 + 0.05);
    b.boks(2.3, 0.2, 0.22, '#f4e8d2', 0, 2.66, -2 + W / 2 + 0.06);
    for (const s of [-1, 1]) {
        b.boks(0.18, 2.4, 0.2, '#f4e8d2', s * 1.07, 1.5, -2 + W / 2 + 0.08);
        b.boks(0.14, 2.6, 0.1, '#f4e8d2', s * 0.5, 1.45, -2 + W / 2 + 0.16, 0, 0, s * 0.72);
        b.boks(0.8, 0.8, 0.12, GLO, s * 2.6, 1.9, -2 + W / 2 + 0.03);
        b.boks(1, 0.12, 0.2, '#f4e8d2', s * 2.6, 1.42, -2 + W / 2 + 0.06);
        b.boks(0.09, 0.8, 0.16, '#f4e8d2', s * 2.6, 1.9, -2 + W / 2 + 0.06);
    }
    b.fas(0);
    lykta(b, ut, 1.4, 2.5, 0.95);
    vegg(ut, 0, -2, L / 2, W / 2, -2, H + 0.2);
    vegg(ut, 0, -2, L / 2 - 0.2, W / 2 - 1.5, H, H + T_ - 0.6);
    halmball(b, ut, -5, 0.2, 1, 0.3);
    halmball(b, ut, -5.2, -1.9, 1.35, 1.35);
    halmball(b, ut, 4.6, 2.6, 0.95, -0.7);
    // Gjerdet rundt tunet, åpent mot sør.
    const R = 10;
    for (let i = 0; i < 26; i++) {
        const a = 0.42 + (i / 26) * (TAU - 0.84),
            a2 = 0.42 + ((i + 1) / 26) * (TAU - 0.84),
            [x, z] = paa(a, R),
            [x2, z2] = paa(a2, R);
        b.ror(
            0.08,
            0.1,
            1.9,
            5,
            TRE2,
            x,
            0.15,
            z,
            0.05 * Math.sin(i * 3),
            0,
            0.05 * Math.cos(i * 5)
        );
        for (const y of [0.45, 0.88])
            stang(
                b,
                [x, y + Math.sin(i * 7) * 0.05, z],
                [x2, y + Math.sin(i * 7 + 7) * 0.05, z2],
                0.055,
                0.045,
                5,
                i % 3 ? TRE : '#b98a5e'
            );
        vegg(
            ut,
            (x + x2) / 2,
            (z + z2) / 2,
            Math.hypot(x2 - x, z2 - z) / 2,
            0.08,
            -1,
            1.05,
            (a + a2) / 2
        );
    }
    // Kjøkkenhagen: kål og gresskar på rad.
    b.fas(0.08).boks(4.2, 0.24, 2.6, '#7a5238', 5.2, 0.05, -3.2, 0, 0.2).fas(0);
    for (let i = 0; i < 12; i++) {
        const x = 3.6 + (i % 4) * 1.05,
            z = -4 + Math.floor(i / 4) * 0.8 - (i % 4) * 0.2;
        if (i % 3)
            b.kule(0.24, '#8fc25a', x, 0.3, z, 0, i, 0, [1, 0.75, 1], 1).kule(
                0.13,
                '#c4e07c',
                x,
                0.42,
                z
            );
        else
            b.kule(0.3, '#e8893a', x, 0.32, z, 0, i, 0, [1, 0.76, 1], 1).ror(
                0.03,
                0.04,
                0.16,
                4,
                '#5d7a3a',
                x,
                0.58,
                z
            );
    }
    // Fugleskremselet.
    stang(b, [7.2, -0.4, 0.4], [7.2, 1.9, 0.4], 0.06, 0.05, 5, TRE2);
    stang(b, [6.4, 1.4, 0.4], [8, 1.45, 0.4], 0.05, 0.05, 5, TRE2);
    b.kule(0.26, '#ecd9a8', 7.2, 1.95, 0.4, 0, 0, 0, 1, 1)
        .kjegle(0.42, 0.42, 9, '#7c5033', 7.2, 2.28, 0.4, 0.1, 0, 0.12)
        .fas(0.05)
        .boks(0.8, 0.75, 0.28, '#5a83a8', 7.2, 1.2, 0.4)
        .fas(0);
    // Troa og vedstabelen.
    b.fas(0.05)
        .boks(1.9, 0.5, 0.7, TRE, -3.2, 0.32, 4.6, 0, 0.3)
        .boks(1.6, 0.1, 0.46, '#6fb4c9', -3.2, 0.56, 4.6, 0, 0.3)
        .fas(0);
    vegg(ut, -3.2, 4.6, 0.95, 0.35, -1, 0.6, 0.3);
    for (let i = 0; i < 9; i++)
        b.ror(
            0.17,
            0.17,
            1.1,
            7,
            i % 2 ? TRE : '#c49363',
            3.1 + (i % 4) * 0.34 + (i > 3 ? 0.17 : 0) + (i > 6 ? 0.17 : 0),
            0.18 + (i > 6 ? 0.6 : i > 3 ? 0.3 : 0),
            1.2,
            1.5708
        );
    ut.kiste = [0, 0, 7.2, 0];
    ut.kiste = [-6.6, 0, -4.6, 0.8];
    ut.fro = [0, H + T_ + 1.2, -2];
    ut.royk.push({ p: [2.4, H + T_ + 1.5, -2.6], stor: 0.7, c: '#ffffff' });
    b.fas(0.06)
        .boks(0.8, 1.7, 0.8, STEIN, 2.4, H + T_ + 0.4, -2.9)
        .boks(0.95, 0.2, 0.95, STEIN3, 2.4, H + T_ + 1.25, -2.9)
        .fas(0);
};
const hultre = (b: Bygg, ut: Ut) => {
    const r = lagTilfeldig(77),
        BARK = '#8d6a4c',
        BARK2 = '#73543d',
        bark = (x: number, y: number, z: number, n: number) =>
            toner(
                toner(
                    BARK2,
                    BARK,
                    0.5 + 0.5 * Math.sin(Math.atan2(x, z) * 13 + y * 0.7)
                ).getStyle(),
                MOSE,
                (n - 0.15) * 1.3 - y * 0.12
            );
    // Røttene står i ring rundt et rom du kan gå inn i.
    for (let i = 1; i < 11; i++) {
        const a = (i / 11) * TAU,
            [x, z] = paa(a, 2.35),
            [fx, fz] = paa(a + 0.1, 4.6 + r() * 1.2);
        slange(
            b,
            [
                [x * 1.2, -0.6, z * 1.2],
                [x * 1.08, 1.6, z * 1.08],
                [x * 0.92, 3.6, z * 0.92],
                [x * 0.7, 5.8, z * 0.7],
            ],
            0.98,
            0.8,
            bark,
            6,
            9
        );
        slange(
            b,
            [
                [x * 1.0, 2.2, z * 1.0],
                [x * 1.32, 0.9, z * 1.32],
                [fx, -0.35, fz],
            ],
            0.56,
            0.14,
            bark,
            6,
            7
        );
        stolpe(ut, x, z, 0.78, -1, 5);
    }
    b.mal(new T.CylinderGeometry(2.05, 2.5, 2.4, 22, 3), bark, 0, 5.6, 0);
    b.mal(new T.CylinderGeometry(1.35, 2.05, 3.6, 22, 3), bark, 0, 8.5, 0);
    b.kule(1.1, BARK2, 0.5, 5.2, 2, 0, 0, 0, [1.5, 0.7, 0.7], 1);
    stolpe(ut, 0, 0, 2.1, 4.4, 9.4);
    b.ror(1.9, 1.9, 0.12, 14, '#5d4330', 0, 0.06, 0);
    // Greinene bærer krona.
    for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + 0.4,
            [x, z] = paa(a, 4.6);
        slange(
            b,
            [
                [x * 0.12, 7.6, z * 0.12],
                [x * 0.4, 9.6, z * 0.4],
                [x, 11.6 + (i % 2), z],
            ],
            0.8,
            0.24,
            bark,
            5,
            8
        );
    }
    kjerne(b, 'hultre');
    // Små lykter som noen har hengt i greinene. De lyser når det blir kveld.
    for (let i = 0; i < 11; i++) {
        const [x, z] = paa(i * 2.4 + 0.5, 3.9 + (i % 4) * 0.75),
            y = 7.1 + ((i * 0.618) % 1) * 2;
        b.ror(0.02, 0.02, 11.2 - y, 3, TRE3, x, (11.2 + y) / 2, z);
        b.ror(0.05, 0.2, 0.14, 7, TRE3, x, y + 0.22, z);
        b.kule(0.19, GLO, x, y, z, 0, 0, 0, [1, 1.15, 1], 1);
    }
    // Kjuker som trinn opp til et rede.
    for (let i = 0; i < 9; i++) {
        const a = 0.75 + i * 0.62,
            y = 0.95 + i * 0.92,
            k = y < 5 ? 3 - y * 0.06 : 2.75 - (y - 5) * 0.12,
            [x, z] = paa(a, k);
        b.ror(1.02, 0.5, 0.34, 12, i % 2 ? '#e39a5a' : '#d98548', x, y - 0.17, z);
        b.ror(0.86, 1.02, 0.1, 12, '#f7d9a8', x, y + 0.02, z);
        plate(ut, x, z, 0.98, y + 0.08);
    }
    const [nx, nz] = paa(0.75 + 9 * 0.62, 3.1);
    stang(b, [nx * 0.3, 8.2, nz * 0.3], [nx * 1.15, 9, nz * 1.15], 0.55, 0.4, 8, BARK2);
    b.ror(1.75, 1.3, 0.55, 14, '#a98552', nx, 9.3, nz);
    b.legg(new T.TorusGeometry(1.6, 0.3, 7, 18), '#8c6a3f', nx, 9.6, nz, 1.5708);
    for (let i = 0; i < 12; i++) {
        const a = i * 0.52;
        stang(
            b,
            [nx + Math.sin(a) * 1.4, 9.5, nz + Math.cos(a) * 1.4],
            [nx + Math.sin(a + 0.8) * 2, 9.9, nz + Math.cos(a + 0.8) * 2],
            0.05,
            0.03,
            4,
            '#7a5a35'
        );
    }
    for (const [x, z] of [
        [0.5, -0.6],
        [-0.5, -0.5],
    ])
        b.kule(0.32, '#cfe6ef', nx + x, 9.85, nz + z, 0.3, 0, 0, [1, 1.25, 1], 1);
    plate(ut, nx, nz, 1.7, 9.58);
    for (let i = 0; i < 9; i++) {
        const [x, z] = paa(i * 0.9 + 0.4, 5 + r() * 1.6);
        b.kjegle(0.03, 0.02, 3, MOSE, x, 0, z);
        b.ror(0.07, 0.09, 0.34, 6, '#f4ead8', x, 0.16, z).kule(
            0.2,
            '#d9503f',
            x,
            0.36,
            z,
            0,
            0,
            0,
            [1, 0.62, 1],
            1
        );
    }
    lykta(b, ut, 0.2, 3.3, 2.5, 1.1);
    ut.kiste = [0, 0.12, -0.7, 0];
    ut.fro = [nx + 0.1, 10.3, nz + 0.6];
};
const bue = (b: Bygg, ut: Ut) => {
    const r = lagTilfeldig(5);
    // Ett stykke berg, slitt ut av vind og vann. Oversiden følger ryggen du kan gå på.
    b.mal(
        mykt(
            duk(38, 18, (i, j) => {
                const t = -0.24 + (i / 38) * (Math.PI + 0.48),
                    a = (j / 18) * TAU,
                    c = Math.cos(a),
                    q = Math.sin(a),
                    fot = 1 - Math.max(0, Math.sin(t)),
                    ut = 0.5 + 0.5 * Math.sign(c) * Math.abs(c) ** 0.5,
                    x1 = -Math.cos(t) * (7.6 + fot ** 2 * 1.3),
                    y1 = Math.sin(t) * 7.7 - 0.42,
                    x0 = -Math.cos(t) * (4.7 - fot ** 2 * 1.1 + 0.3 * Math.sin(t * 9)),
                    y0 = Math.sin(t) * (4.9 + 0.4 * Math.sin(t * 7 + 1)) - 0.4,
                    x = x0 + (x1 - x0) * ut,
                    y = y0 + (y1 - y0) * ut,
                    // Lagene synes på sidene, ikke der du går.
                    z =
                        Math.sign(q) *
                        Math.abs(q) ** 0.62 *
                        (1.5 + fot * 1.4 + 0.22 * Math.sin(t * 6 + 2)) *
                        (1 + hylle(y * 1.3, x, q) * 0.42 * (1 - c ** 4));
                return [x, y, z];
            }),
            0.3
        ),
        lagdelt(0.42)
    );
    // Gresset oppå, som henger ned på begge sider.
    b.mal(
        mykt(
            duk(30, 6, (i, j) => {
                const t = 0.62 + (i / 30) * (Math.PI - 1.24),
                    q = j - 3,
                    kant = Math.abs(q),
                    tynn = Math.min(1, Math.min(i, 30 - i) / 5),
                    z =
                        [0, 0.8, 1.45, 1.6][kant] *
                        (0.35 + 0.65 * tynn) *
                        (1 + 0.05 * Math.sin(i * 1.7 + q)),
                    ned =
                        [0, 0.02, 0.2, 0.5 + (i % 2) * 0.3 + 0.18 * Math.sin(i * 0.9 + q)][kant] *
                        (0.3 + 0.7 * tynn);
                return [-Math.cos(t) * 7.62, Math.sin(t) * 7.7 - 0.38 - ned, Math.sign(q) * z];
            }),
            0.2
        ),
        (_, __, ___, m) => toner('#739a40', MOSE2, m * 1.1 - 0.1)
    );
    // Steiner som har falt ned og lagt seg ved føttene.
    for (const [x, z, k] of [
        [6.6, 2.7, 1.1],
        [8.7, 0.7, 1.2],
        [-5.4, 2.9, 0.9],
        [5.2, -2.6, 0.8],
    ])
        steinen(
            b,
            Math.round(x * 9 + 90),
            x,
            0.1,
            z,
            [k, k * 0.75, k * 0.9],
            '#b0a1a0',
            0.5,
            x,
            0,
            2
        );
    // En vei opp på den ene siden, av blokker.
    const trinn: [number, number, number, number][] = [
        [-9.6, 1.9, 1.5, 1],
        [-8.9, -0.4, 1.5, 2.1],
        [-7.9, 1.6, 1.4, 3.3],
        [-6.9, -0.6, 1.4, 4.5],
    ];
    for (const [x, z, s, y] of trinn) {
        steinen(
            b,
            Math.round(x * -7),
            x,
            y / 2 - 0.6,
            z,
            [s, y / 2 + 0.75, s * 0.95],
            '#b0a1a0',
            0.7,
            x
        );
        gresstak(b, x, y + 0.05, z, s * 0.84, x, 16);
        plate(ut, x, z, s * 0.86, y + 0.06);
        stolpe(ut, x, z, s * 0.78, -2, y);
    }
    // Ryggen du kan gå på.
    for (let i = 0; i < 9; i++) {
        const x0 = -5 + i * 1.25,
            f = (x: number) => Math.sqrt(Math.max(0, 1 - (x / 7.6) ** 2)) * 7.7 - 0.42,
            a = f(x0 - 0.63),
            c = f(x0 + 0.63);
        gulv(ut, x0, 0, 1.15, 0.66, a, Math.PI / 2, c - a);
    }
    for (const s of [-1, 1]) {
        vegg(ut, s * 6.1, 0, 1.6, 1.5, -2, 4.2);
        vegg(ut, s * 4.9, 0, 1.2, 1.2, 4, 6);
    }
    vegg(ut, 0, 0, 4.2, 1, 5.4, 7.2);
    for (let i = 0; i < 9; i++) {
        const x = -3.6 + i * 0.9 + r() * 0.3;
        ranke(
            b,
            [x, 4.75 - (x / 4.4) ** 2 * 1.35, (i % 2 ? 1 : -1) * (0.3 + r() * 0.8)],
            0.8 + r() * 1.5,
            r
        );
    }
    for (let i = 0; i < 6; i++) {
        const [x, z] = paa(r() * 6, 7 + r() * 2);
        steinen(b, i + 80, x, 0.1, z, [0.6, 0.5, 0.7], '#a99a9a', 0.4, r() * 3);
    }
    ut.kiste = [0.2, 7.28, 0, 0];
    ut.fro = [3.6, 7.2, 0];
};
const svevestein = (b: Bygg, ut: Ut) => {
    const r = lagTilfeldig(63);
    // Grunnsteinen og en ring av brosteiner under.
    b.ror(3.2, 3.6, 0.5, 20, STEIN2, 0, 0.05, 0).ror(2.4, 2.4, 0.1, 20, STEIN3, 0, 0.34, 0);
    plate(ut, 0, 0, 3.2, 0.36);
    for (let i = 0; i < 6; i++)
        b.boks(0.1, 0.05, 0.6, GLO, ...ligg(i * 1.047, 1.9, 0.4), 0, i * 1.047);
    let y = 0.4;
    const n = 12;
    for (let i = 0; i < n; i++) {
        const siste = i === n - 1,
            a = i * 0.78,
            d = siste ? 0 : 4.3 - i * 0.12,
            [x, z] = paa(a, d),
            s = siste ? 2.7 : 1.05 + r() * 0.35;
        y += siste ? 1.15 : 1.08;
        gresstak(b, x, y + 0.02, z, s * 0.98, i, siste ? 24 : 16);
        // Berget under er bredest rett under gresset og spisser seg nedover i lag.
        const lang = s * 0.75 + 1.4 + s * 0.85,
            kant = siste ? 20 : 13;
        b.mal(
            mykt(
                duk(kant, siste ? 11 : 8, (p, q) => {
                    const v = ((p % kant) / kant) * TAU,
                        ned = q / (siste ? 11 : 8),
                        k =
                            (1 - ned) ** 0.62 *
                            (1 +
                                0.09 * Math.sin(v * 3 + i * 2 + ned * 4) +
                                hylle(-ned * lang * 1.7, v * 2, i) * 0.3 * Math.min(1, ned * 6));
                    return [
                        Math.sin(v) * s * 0.95 * k,
                        -0.12 - ned * lang,
                        Math.cos(v) * s * 0.95 * k,
                    ];
                }),
                0.4
            ),
            (_, h) => {
                const ned = (y - h) / lang;
                return ned < 0.22
                    ? toner('#a9825f', i % 2 ? '#93879a' : '#a89ca8', ned * 5)
                    : toner(i % 2 ? '#93879a' : '#a89ca8', '#665c7a', ned * 1.15 - 0.2);
            },
            x,
            y,
            z
        );
        b.legg(
            new T.OctahedronGeometry(0.16 + 0.05 * s),
            GLO,
            x,
            y - 1.4 - s * 1.6,
            z,
            0,
            i,
            0,
            [1, 1.9, 1]
        );
        for (let k = 0; k < 3; k++) {
            const [u, v] = paa(k * 2.1 + i, s * 0.94);
            ranke(b, [x + u, y - 0.16, z + v], 0.6 + r(), () => k * 0.31);
        }
        plate(ut, x, z, s * 1.02, y + 0.03);
        ut.vegger.push({ x, z, hl: s * 0.8, hb: 1, r: 0, y0: y - 1.6, y1: y - 0.2, rund: true });
    }
    // Øverst står et lite tre.
    stang(b, [-1.4, y, -0.9], [-1.1, y + 1.9, -0.7], 0.16, 0.09, 7, '#8d6a4c');
    kjerne(b, 'svevestein');
    ut.kiste = [0.6, y + 0.03, 0.3, 0.4];
    const [fx, fz] = paa(5 * 0.78 + Math.PI, 4);
    ut.fro = [fx, 7.4, fz];
    b.mal(berg(33, 1), medMose(STEIN, 0.6), fx, 6.3, fz, 0, 0, 0, [0.68, 0.6, 0.68]);
    plate(ut, fx, fz, 0.62, 6.82);
};
const ligg = (a: number, d: number, y: number): P3 => [Math.sin(a) * d, y, Math.cos(a) * d];

/* ---------- kysten ---------- */
const vrak = (b: Bygg, ut: Ut) => {
    // Skroget ligger på siden i sanda. Det krenger mot høyre.
    const n = 9,
        prof = (t: number) => Math.sin(Math.min(1, 0.16 + t * 0.95) * Math.PI) ** 0.6,
        K = 0.2;
    for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
            z = -6.2 + t * 12.4,
            w = 2.3 * prof(t) + 0.12,
            h = 2.3 + 1.6 * (2 * t - 1) ** 4 * 1.1;
        for (const s of [-1, 1]) {
            if (s > 0 && (i === 4 || i === 5)) continue;
            const p: P3[] = [
                [0, -0.5, z],
                [s * w * 0.72, 0.1, z],
                [s * w * 1.02, h * 0.55, z],
                [s * w * 1.06, h, z],
            ];
            for (let k = 0; k < 3; k++)
                stang(b, tipp(p[k], K), tipp(p[k + 1], K), 0.13, 0.11, 6, TRE3);
            if (i === n - 1) continue;
            const t2 = (i + 1) / (n - 1),
                w2 = 2.3 * prof(t2) + 0.12,
                h2 = 2.3 + 1.6 * (2 * t2 - 1) ** 4 * 1.1,
                z2 = z + 12.4 / (n - 1);
            for (let k = 0; k < 6; k++) {
                if (s > 0 && i > 2 && i < 6 && k > 0) continue;
                if (s < 0 && i > 5 && k > 3) continue;
                const f = (q: number, ww: number, hh: number, zz: number): P3 =>
                    tipp([s * ww * (0.62 + 0.45 * Math.sqrt(q)), 0.05 + (hh - 0.1) * q, zz], K);
                plank(
                    b,
                    f((k + 0.5) / 6, w, h, z),
                    f((k + 0.5) / 6, w2, h2, z2),
                    0.43 * (h / 2.4),
                    k % 2 ? '#9a7352' : '#87603f',
                    s
                );
            }
        }
        if (i > 0 && i < n - 1)
            for (const s of [-1, 1])
                vegg(
                    ut,
                    tipp([s * w * 0.95, 1, z], K)[0],
                    z,
                    0.16,
                    0.8,
                    -1,
                    s > 0 ? (i === 4 || i === 5 ? -0.5 : 1.7) : 2.7
                );
    }
    // Dekket, halvt råttent, med hull i midten.
    for (let i = 0; i < 11; i++) {
        if (i === 5 || i === 6) continue;
        const z = -4.6 + i * 0.92,
            w = 2 * prof((z + 6.2) / 12.4),
            [x, y] = tipp([0, 1.5, 0], K);
        b.fas(0.03)
            .boks(w * 2, 0.13, 0.82, i % 2 ? TRE : '#b98a5e', x, y, z, 0, 0, -K)
            .fas(0);
    }
    const dy = tipp([0, 1.58, 0], K)[1];
    for (const [z, l] of [
        [-2.76, 2.2],
        [2.95, 1.5],
    ])
        gulv(ut, 0.15, z, l, 1.45, dy + 0.29, Math.PI / 2, -0.58);
    // Masta har knekt og ligger som en bru opp til utkikkstønna.
    stang(b, [0.4, 0.2, -1.2], [-6.4, 6.2, -2.2], 0.24, 0.13, 8, TRE2);
    for (let i = 0; i < 6; i++) {
        const t0 = 0.12 + i * 0.145,
            x = bland(0.4, -6.4, t0 + 0.0725),
            y = bland(0.2, 6.2, t0),
            z = bland(-1.2, -2.2, t0 + 0.0725);
        gulv(ut, x, z, 0.42, 0.52, y + 0.2, Math.atan2(-6.8, -1), 0.9);
    }
    stang(b, [-2.6, 4.1, 0.6], [-3.6, 2.6, -4.4], 0.09, 0.09, 6, TRE2);
    b.ror(0.95, 0.8, 0.85, 12, TRE, -6.5, 6.5, -2.2).ror(
        1.02,
        1.02,
        0.12,
        12,
        TRE2,
        -6.5,
        6.95,
        -2.2
    );
    stang(b, [-6.5, 6, -2.2], [-6.5, 7.9, -2.2], 0.06, 0.05, 5, TRE2);
    b.boks(0.9, 0.5, 0.04, '!#ffffff', -6.05, 7.6, -2.2);
    plate(ut, -6.5, -2.2, 0.95, 6.98);
    // Taustigen opp til utkikkstønna.
    for (const u of [-0.3, 0.3])
        slange(
            b,
            [
                [-7.45 + u * 0.2, 7, -2.2 + u],
                [-7.6, 3.6, -2.2 + u],
                [-7.5, -0.4, -2.2 + u * 1.1],
            ],
            0.05,
            0.05,
            '#c9a878',
            6,
            5
        );
    for (let i = 0; i < 13; i++)
        b.ror(
            0.05,
            0.05,
            0.72,
            5,
            TRE2,
            -7.58 + Math.abs(i - 6) * 0.012,
            0.2 + i * 0.54,
            -2.2,
            Math.PI / 2
        );
    vegg(ut, -7.35, -2.2, 0.16, 0.4, -1, 6.94);
    // Seilet er revet, og henger over ripa.
    for (let i = 0; i < 5; i++)
        b.boks(
            0.62,
            2.1 - (i % 2) * 0.6,
            0.05,
            i % 2 ? '#efe2c8' : '#e2d2b2',
            -3.1 - i * 0.12,
            2.6 - (i % 2) * 0.3,
            0.1 - i * 0.95,
            0.1,
            1.45,
            0.06 * i
        );
    // Dragehodet foran.
    const h0 = tipp([0, 3.8, 6.3], K);
    stang(b, h0, [h0[0] - 0.2, 5.4, 6.9], 0.3, 0.22, 8, TRE2);
    b.kule(0.42, TRE2, h0[0] - 0.2, 5.6, 7.05, 0.3, 0, 0, [0.7, 0.8, 1.35], 1);
    b.kjegle(0.12, 0.5, 5, HALM, h0[0] - 0.4, 6, 6.8, -0.5).kjegle(
        0.12,
        0.5,
        5,
        HALM,
        h0[0],
        6,
        6.8,
        -0.5
    );
    // Tønner og kasser skylt ut.
    for (const [x, z, a] of [
        [4.4, 1.2, 0.4],
        [5.2, -0.4, 1.8],
        [3.9, 3.2, 2.6],
    ]) {
        b.ror(0.42, 0.42, 0.95, 11, TRE, x, 0.38, z, 1.5708, a);
        b.ror(
            0.45,
            0.45,
            0.1,
            11,
            '#5a4a4a',
            x + Math.sin(a) * 0.26,
            0.38,
            z + Math.cos(a) * 0.26,
            1.5708,
            a
        );
        b.ror(
            0.45,
            0.45,
            0.1,
            11,
            '#5a4a4a',
            x - Math.sin(a) * 0.26,
            0.38,
            z - Math.cos(a) * 0.26,
            1.5708,
            a
        );
    }
    b.kule(0.9, '#ecdcb0', 1.2, -0.1, 2, 0, 0, 0, [2.6, 0.6, 3], 1).kule(
        0.8,
        '#ecdcb0',
        -2.6,
        -0.1,
        3.6,
        0,
        0,
        0,
        [2, 0.6, 2.4],
        1
    );
    ut.kiste = [0.75, 0.2, 0.6, 1.57];
    ut.fro = [-6.5, 7.6, -2.2];
};
/** Krenger et punkt rundt kjølen. */
const tipp = ([x, y, z]: P3, a: number): P3 => [
    x * Math.cos(a) + y * Math.sin(a),
    -x * Math.sin(a) + y * Math.cos(a),
    z,
];
const plank = (b: Bygg, a: P3, c: P3, h: number, f: string, s: number) => {
    const dx = c[0] - a[0],
        dy = c[1] - a[1],
        dz = c[2] - a[2],
        l = Math.hypot(dx, dy, dz);
    b.boks(
        0.09,
        h,
        l * 1.03,
        f,
        (a[0] + c[0]) / 2,
        (a[1] + c[1]) / 2,
        (a[2] + c[2]) / 2,
        -Math.asin(dy / l),
        Math.atan2(dx, dz),
        -s * 0.2
    );
};
const beina = (drage: boolean) => (b: Bygg, ut: Ut) => {
    const n = 15,
        L = 17,
        y = (t: number) =>
            drage
                ? 0.5 + 3.9 * Math.sin(Math.min(1, t * 1.05) * Math.PI) ** 0.8
                : 0.4 + 2.7 * Math.sin(t * Math.PI),
        x = (t: number) => (drage ? Math.sin(t * 5.2) * 1.9 : Math.sin(t * 2.4) * 0.8);
    const P = (t: number): P3 => [x(t), y(t), -L / 2 + t * L];
    for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
            p = P(t),
            q = P(Math.min(1, t + 0.5 / n)),
            s = 0.36 + 0.42 * Math.sin(Math.min(1, t * 1.15 + 0.06) * Math.PI),
            a = Math.atan2(q[0] - p[0], q[2] - p[2]);
        b.legg(berg(i + 3, 1, 0.2, 5), i % 2 ? BEIN : BEIN2, p[0], p[1], p[2], 0, a, 0, [
            s * 1.1,
            s * 0.8,
            s * 0.95,
        ]);
        b.kjegle(s * 0.34, s * 1.35, 6, BEIN2, p[0], p[1] + s * 0.95, p[2], -0.35, a);
        // Ribbeina bøyer seg ned mot bakken.
        if (t > 0.18 && t < 0.78)
            for (const k of [-1, 1]) {
                if (!drage && k > 0 && i === 6) continue;
                const w = (drage ? 2.6 : 2.9) * Math.sin(((t - 0.12) / 0.72) * Math.PI) + 0.5,
                    c = Math.cos(a) * k,
                    d = -Math.sin(a) * k,
                    v: P3[] = [
                        p,
                        [p[0] + c * w * 0.75, p[1] + 0.25, p[2] + d * w * 0.75],
                        [p[0] + c * w * 1.12, p[1] * 0.55, p[2] + d * w * 1.12],
                        [p[0] + c * w * 0.86, -0.5, p[2] + d * w * 0.86],
                    ];
                slange(b, v, 0.21, 0.07, (_, h) => toner(BEIN2, BEIN, h * 0.35), 9, 6);
                stolpe(ut, v[3][0], v[3][2], 0.24, -1, 1.8);
            }
        if (i < n - 1) {
            const e = P((i + 1) / (n - 1)),
                l = Math.hypot(e[0] - p[0], e[2] - p[2]);
            gulv(
                ut,
                (p[0] + e[0]) / 2,
                (p[2] + e[2]) / 2,
                0.55,
                l / 2 + 0.12,
                p[1] + 0.34,
                Math.atan2(e[0] - p[0], e[2] - p[2]),
                e[1] - p[1]
            );
        }
    }
    // Ryggraden holder virvlene sammen, tykkest på midten.
    const rygg = (fra: number, til: number, r0: number, r1: number) =>
        slange(
            b,
            Array.from({ length: 7 }, (_, i) => P(fra + ((til - fra) * i) / 6)),
            r0,
            r1,
            (_, h) => toner('#b9a78f', BEIN2, h * 0.4),
            14,
            6
        );
    rygg(0, 0.5, 0.13, 0.36);
    rygg(0.5, 1, 0.36, 0.3);
    // Hodet.
    const [hx, , hz] = P(1);
    if (drage) {
        b.kule(1.15, BEIN, hx, 1.15, hz + 1.2, 0.1, 0.1, 0, [1, 0.78, 1.25], 2);
        b.fas(0.14)
            .boks(1.25, 0.62, 1.9, BEIN, hx + 0.1, 0.95, hz + 2.8, 0.12, 0.1)
            .boks(1.05, 0.3, 2.2, BEIN2, hx + 0.1, 0.25, hz + 2.6, 0.24, 0.1)
            .fas(0);
        for (const s of [-1, 1]) {
            b.kule(0.3, '#3a2a35', hx + s * 0.62, 1.4, hz + 1.95, 0, 0, 0, [0.8, 1, 0.8], 1);
            b.kule(0.12, GLO, hx + s * 0.66, 1.4, hz + 2.12, 0, 0, 0, 1, 1);
            slange(
                b,
                [
                    [hx + s * 0.6, 1.6, hz + 0.9],
                    [hx + s * 1.45, 2.5, hz - 0.2],
                    [hx + s * 1.75, 3.6, hz - 0.5],
                    [hx + s * 1.4, 4.4, hz + 0.1],
                ],
                0.28,
                0.03,
                (_, h) => toner(BEIN2, '#6f5f58', (h - 2) * 0.5),
                9,
                8
            );
            for (let k = 0; k < 4; k++)
                b.kjegle(
                    0.1,
                    0.36,
                    5,
                    '#fff8e8',
                    hx + s * 0.5 + 0.1,
                    0.55,
                    hz + 2.1 + k * 0.46,
                    Math.PI
                );
        }
    } else {
        b.kule(1.3, BEIN, hx, 0.7, hz + 0.9, 0, 0, 0, [1.1, 0.7, 1.2], 2);
        // Snuten er lang og smal, og øynene sitter langt ute på sidene.
        slange(
            b,
            [
                [hx, 1, hz + 1.2],
                [hx, 0.95, hz + 2.8],
                [hx + 0.05, 0.55, hz + 4.6],
            ],
            0.72,
            0.16,
            (_, h) => toner(BEIN2, BEIN, h * 1.2),
            8,
            8
        );
        for (const s of [-1, 1]) {
            b.kule(0.32, '#4a3a42', hx + s * 1.24, 0.78, hz + 1.35, 0, 0, 0, [0.5, 0.8, 1], 1);
            slange(
                b,
                [
                    [hx + s * 0.9, 0.6, hz + 0.9],
                    [hx + s * 1.25, 0.4, hz + 2.4],
                    [hx + s * 0.85, 0.25, hz + 4],
                    [hx + s * 0.1, 0.12, hz + 5.2],
                ],
                0.34,
                0.1,
                BEIN,
                9,
                8
            );
        }
    }
    plate(ut, hx, hz + 1.2, 1.1, drage ? 2 : 1.6);
    vegg(ut, hx, hz + 1.8, 0.8, 1.6, -1, drage ? 1.5 : 1.2);
    ut.kiste = [P(0.5)[0], 0, P(0.5)[2], 1.57];
    ut.fro = drage ? [hx + 0.1, 0.9, hz + 4.4] : [P(0.5)[0], P(0.5)[1] + 1.1, P(0.5)[2]];
};
const fyr = (b: Bygg, ut: Ut) => {
    const H = 12.5;
    for (let i = 0; i < 9; i++) {
        const [x, z] = paa(i * 0.7, 3.6);
        steinen(b, i + 11, x, -0.1, z, [1.25, 0.9, 1.1], '#a79aa0', 0.7, i);
    }
    b.ror(3.1, 3.7, 3, 20, STEIN2, 0, -0.9, 0).ror(3.15, 3.15, 0.16, 20, STEIN3, 0, 0.62, 0);
    plate(ut, 0, 0, 3.15, 0.7);
    const rad = (y: number) => 2.05 - (y / H) * 0.62;
    for (let i = 0; i < 5; i++) {
        const y = 0.6 + (i * (H - 0.6)) / 5,
            h = (H - 0.6) / 5;
        b.ror(rad(y + h), rad(y), h, 20, i % 2 ? '#d1503f' : '#fbf3e4', 0, y + h / 2, 0);
    }
    // Trappa: hvor den starter, og hvor mange runder den går til den er oppe.
    const A0 = 0.6,
        RUNDER = 1.95,
        TOPP = H + 0.42,
        opp = A0 + RUNDER * TAU,
        // Over de øverste trinnene er det et hull i galleriet, så du får med deg hodet.
        hull = (a: number) => (((opp - a) % TAU) + TAU) % TAU < 2.2;
    b.ror(2.05, 1.6, 0.4, 20, STEIN2, 0, H + 0.1, 0).ror(2.1, 2.1, 0.14, 20, TRE2, 0, H + 0.34, 0);
    plankegolv(b, 0, TOPP, 0, 2.05);
    plate(ut, 0, 0, 2.05, TOPP);
    const BITER = 24,
        dA = TAU / BITER;
    for (let i = 0; i < BITER; i++) {
        const a = opp + (i + 0.5) * dA,
            [x, z] = paa(a, 2.55);
        if (hull(a)) continue;
        b.boks(
            1.15,
            0.14,
            2.55 * dA * 1.12,
            i % 2 ? '#a9744b' : '#96653f',
            x,
            TOPP - 0.07,
            z,
            0,
            a + Math.PI / 2
        );
        gulv(ut, x, z, 0.6, 2.55 * dA * 0.6, TOPP, a + Math.PI / 2);
    }
    b.ror(1.05, 1.05, 1.8, 12, GLO, 0, H + 1.3, 0);
    for (let i = 0; i < 8; i++) {
        const [x, z] = paa((i / 8) * TAU, 1.12);
        b.ror(0.06, 0.06, 1.9, 5, '#4a3b45', x, H + 1.3, z);
    }
    // Gjerdet går rundt hele galleriet, utenfor trappehullet, med én åpning på motsatt side.
    const R = 3.08,
        LEDD = 14;
    for (let i = 0; i < LEDD; i++) {
        const a = opp + (i / LEDD) * TAU,
            a1 = opp + ((i + 1) / LEDD) * TAU,
            [u, v] = paa(a, R),
            [u2, v2] = paa(a1, R);
        // Stolpen står også der gelenderet slutter, så ingenting henger i lufta.
        b.ror(0.05, 0.05, 1, 5, '#4a3b45', u, TOPP + 0.45, v);
        if (i === LEDD / 2) continue;
        stang(b, [u, TOPP + 0.92, v], [u2, TOPP + 0.92, v2], 0.045, 0.045, 5, '#4a3b45');
        stang(b, [u, TOPP + 0.5, v], [u2, TOPP + 0.5, v2], 0.03, 0.03, 4, '#4a3b45');
        const am = (a + a1) / 2,
            [mx, mz] = paa(am, R * Math.cos(Math.PI / LEDD));
        vegg(
            ut,
            mx,
            mz,
            0.07,
            R * Math.sin(Math.PI / LEDD),
            TOPP - 0.3,
            TOPP + 0.9,
            am + Math.PI / 2
        );
    }
    // Og et kort gjerde der hullet begynner, så du ikke går ut i lufta.
    const kant = opp - 2.2,
        [ix, iz] = paa(kant, 2.1),
        [yx, yz] = paa(kant, R);
    stang(b, [ix, TOPP + 0.92, iz], [yx, TOPP + 0.92, yz], 0.045, 0.045, 5, '#4a3b45');
    b.ror(0.05, 0.05, 1, 5, '#4a3b45', ix, TOPP + 0.45, iz);
    const [kx, kz] = paa(kant, (2.1 + R) / 2);
    vegg(ut, kx, kz, 0.07, (R - 2.1) / 2, TOPP - 0.3, TOPP + 0.9, kant);
    b.ror(0.2, 1.55, 1.15, 14, '#d1503f', 0, H + 2.75, 0).kule(
        0.24,
        HALM,
        0,
        H + 3.45,
        0,
        0,
        0,
        0,
        1,
        1
    );
    vindeltrapp(b, ut, {
        inn: 2.02,
        bredde: 1.12,
        y0: 0.68,
        y1: H + 0.42,
        a0: A0,
        runder: RUNDER,
        n: 40,
        c: (i) => (i % 2 ? '#d9cdbd' : '#c9bcae'),
        tykk: 0.2,
        hull: [27, 28],
    });
    b.fas(0.05)
        .boks(1.15, 2, 0.2, TRE2, 0, 1.65, 2.02)
        .boks(1.45, 0.2, 0.32, STEIN3, 0, 2.7, 2.0)
        .fas(0);
    for (const [a, y] of [
        [1.4, 4.4],
        [3.4, 7],
        [5.2, 9.6],
    ]) {
        const [x, z] = paa(a, rad(y) + 0.01);
        b.boks(0.44, 0.72, 0.12, GLO, x, y, z, 0, a);
    }
    stolpe(ut, 0, 0, 1.95, -3, H + 0.2);
    stolpe(ut, 0, 0, 1.05, H, H + 3);
    ut.kiste = [paa(3.6, 1.85)[0], H + 0.42, paa(3.6, 1.85)[1], 3.6];
    ut.fro = [0, H + 3.95, 0];
    ut.lys.push([0, H + 1.3, 0]);
    // To lyskjegler som går rundt.
    const v = ny();
    for (const s of [0, Math.PI]) {
        const g = new T.CylinderGeometry(0.4, 4.2, 34, 14, 1, true);
        g.translate(0, -17.4, 0);
        v.legg(g, '#fff2c0', 0, 0, 0, -1.5, s);
    }
    ut.roter = { geo: v.geo(0), plass: [0, H + 1.4, 0], akse: 'y', fart: 0.5 };
};

/* ---------- små og store steder ---------- */
const helligsted = (b: Bygg, ut: Ut) => {
    b.fas(0.1);
    for (let i = 0; i < 3; i++) {
        const s = 6 - i * 1.15;
        b.boks(s, i ? 0.36 : 2.6, s, i % 2 ? STEIN3 : STEIN, 0, i ? 0.34 + i * 0.34 : -0.78, 0);
        gulv(ut, 0, 0, s / 2, s / 2, 0.52 + i * 0.34);
    }
    const y = 1.2,
        c = '#6d3f2c',
        t1 = '#4a3344';
    for (const x of [-1, 1])
        for (const z of [-1, 1]) {
            b.boks(0.3, 2.9, 0.3, c, x * 1.2, y + 1.45, z * 1.2);
            b.boks(0.46, 0.24, 0.46, '#8f5a3a', x * 1.2, y + 0.14, z * 1.2).boks(
                0.46,
                0.2,
                0.46,
                '#8f5a3a',
                x * 1.2,
                y + 2.8,
                z * 1.2
            );
            stolpe(ut, x * 1.2, z * 1.2, 0.2, 0, y + 3);
        }
    b.fas(0);
    // To tak over hverandre, som på en stavkirke.
    for (const [h, l, w, d] of [
        [y + 2.95, 4.5, 4.2, 1.35],
        [y + 4.15, 2.7, 2.4, 1.5],
    ]) {
        const v = Math.atan2(d, w / 2),
            s = Math.hypot(d, w / 2) + 0.3;
        b.gavl(l * 0.8, w * 0.86, d * 0.9, c, 0, h, 0);
        for (const q of [-1, 1])
            for (let k = 0; k < 3; k++)
                b.fas(0.05).boks(
                    l - k * 0.05,
                    0.14,
                    s / 2.7,
                    k % 2 ? '#5c4153' : t1,
                    0,
                    h + d + 0.12 - (Math.sin(v) * s * (k + 0.5)) / 3 + k * 0.03,
                    (q * Math.cos(v) * s * (k + 0.5)) / 3,
                    q * v
                );
        b.fas(0);
        for (const q of [-1, 1]) {
            // Dragehoder i gavlene.
            stang(
                b,
                [q * (l / 2 - 0.1), h + d, 0],
                [q * (l / 2 + 0.5), h + d + 0.75, 0],
                0.13,
                0.08,
                6,
                '#8f5a3a'
            );
            b.kule(0.15, HALM, q * (l / 2 + 0.6), h + d + 0.8, 0, 0, 0, 0, [1.6, 0.8, 0.8], 1);
        }
        for (const q of [-1, 1])
            gulv(ut, 0, (q * w) / 4, l / 2, w / 4 + 0.1, h - 0.02, q > 0 ? Math.PI : 0, d + 0.2);
    }
    // Alteret med skåla.
    b.fas(0.07)
        .boks(1.2, 0.75, 0.75, STEIN3, 0, y + 0.37, -0.35)
        .fas(0);
    b.ror(0.34, 0.2, 0.2, 14, HALM, 0, y + 0.86, -0.35).kule(
        0.16,
        GLO,
        0,
        y + 1.02,
        -0.35,
        0,
        0,
        0,
        [1, 1.3, 1],
        1
    );
    vegg(ut, 0, -0.35, 0.6, 0.38, 0, y + 0.8);
    ut.lys.push([0, y + 1.2, -0.35]);
    // Snorer med lykter ut til to stolper.
    for (const s of [-1, 1]) {
        const e: P3 = [s * 4.4, 3, 4.2];
        b.ror(0.1, 0.15, 4.6, 7, TRE2, e[0], 0.9, e[2]);
        stolpe(ut, e[0], e[2], 0.16, -1, 3.2);
        const p = tau(b, e, [s * 1.4, y + 2.9, 1.4], 0.55, 6);
        for (const k of [0, 2, 4]) lykta(b, ut, p[k][0], p[k][1] - 0.32, p[k][2], 0.95);
    }
    for (let i = 0; i < 10; i++) {
        const a = i * 0.63 + 0.3,
            [x, z] = paa(a, 4.6);
        if (Math.abs(x) < 1.4 && z > 0) continue;
        b.kule(0.42, i % 2 ? '#7fae48' : '#98c155', x, 0.2, z, 0, i, 0, [1.1, 0.8, 1], 1);
        for (let k = 0; k < 3; k++)
            b.kule(
                0.09,
                ['#fff4f4', '#ffd36b', '#ff9fb0'][k],
                x + Math.sin(k * 2) * 0.3,
                0.52,
                z + Math.cos(k * 2) * 0.3
            );
    }
    ut.kiste = [0, y - 0.02, 1.0, 0];
    ut.kiste = [2.6, 0.5, -2, 0.8];
    ut.fro = [0, y + 6.3, 0];
};
const kilde = (b: Bygg, ut: Ut) => {
    // Kalken har rent over kanten i tusen år og lagt seg i folder, lys øverst og rustrød nederst.
    const kum = (x: number, z: number, rad: number, y: number) => {
        const n = Math.round(rad * 14),
            folder = Math.round(rad * 5),
            kant = [
                [0.86, -0.4],
                [0.9, -0.02],
                [0.97, 0.07],
                [1.05, 0.02],
            ];
        b.mal(
            mykt(
                duk(n, 11, (i, j) => {
                    const a = ((i % n) / n) * TAU,
                        fold = Math.abs(Math.sin((a * folder) / 2 + rad)),
                        skjev = 1 + 0.03 * Math.sin(a * 3 + x);
                    if (j < 4) {
                        const [r, h] = kant[j];
                        return [
                            Math.sin(a) * rad * r * skjev,
                            y + h,
                            Math.cos(a) * rad * r * skjev,
                        ];
                    }
                    const t = (j - 3) / 8,
                        ned = t * (y + 0.6),
                        // Hyller som buler ut og trekker seg inn igjen, mest der foldene er.
                        bul = Math.abs(Math.sin(ned * 3.4 + Math.sin(a * 2 + z) * 0.5)),
                        r = rad * skjev * (1.03 + 0.13 * t) + 0.16 * fold * bul + 0.1 * bul;
                    return [Math.sin(a) * r, y - ned, Math.cos(a) * r];
                }),
                0.12
            ),
            (u, h, v) =>
                toner(
                    '#fdf6e8',
                    '#d9a078',
                    (y - h) * 0.42 + 0.16 * Math.sin(h * 7 + Math.sin(u * 2 + v) * 0.8) - 0.12
                ),
            x,
            0,
            z
        );
        ut.vann.push([x, y - 0.1, z, rad * 0.9]);
        plate(ut, x, z, rad * 1.02, y - 0.24);
        stolpe(ut, x, z, rad * 1, -2, y - 0.3);
    };
    kum(0, 3.6, 2.4, 0.5);
    kum(-3.2, 1.6, 2, 1.05);
    kum(3, 1.1, 2.1, 0.8);
    kum(-1.2, -0.9, 2.1, 1.75);
    kum(1.9, -2.2, 1.7, 2.5);
    kum(-0.9, -3.7, 1.4, 3.3);
    for (const [x, z, s, y] of [
        [-3.9, -2.9, 1.8, 1.4],
        [0.6, -5.4, 1.9, 2],
        [4.4, -3.6, 1.6, 1.2],
        [-2.4, -5.4, 1.3, 2.2],
    ])
        steinen(b, Math.round(x * 9 + 60), x, y * 0.5, z, [s, y * 1.05, s], '#b5a7a6', 0.7, x);
    ut.royk.push(
        { p: [0, 0.8, 3.4], stor: 0.6, c: '#ffffff' },
        { p: [-1.2, 2, -0.9], stor: 0.8, c: '#ffffff' },
        { p: [-0.9, 3.5, -3.6], stor: 0.7, c: '#ffffff' }
    );
    ut.kiste = [4.6, 0, 3.6, -0.8];
    ut.fro = [-0.9, 4.1, -3.7];
    ut.merker.push(
        [0, 0.4, 3.6],
        [-3.2, 0.9, 1.6],
        [3, 0.7, 1.1],
        [-1.2, 1.6, -0.9],
        [1.9, 2.4, -2.2],
        [-0.9, 3.2, -3.7]
    );
};
const bronn = (b: Bygg, ut: Ut) => {
    b.ror(2.3, 2.5, 0.4, 20, '#b0a798', 0, 0.02, 0).ror(1.32, 1.42, 2.4, 16, STEIN, 0, -0.25, 0);
    for (let i = 0; i < 24; i++) {
        const a = (i / 12) * TAU + (i > 11 ? 0.26 : 0),
            [x, z] = paa(a, 1.32);
        b.fas(0.05).boks(
            0.66,
            0.36,
            0.3,
            [STEIN2, STEIN3, STEIN][i % 3],
            x,
            0.42 + (i > 11 ? 0.4 : 0),
            z,
            0,
            a
        );
    }
    b.fas(0).ror(1.12, 1.12, 0.1, 16, '#3a4c63', 0, 0.86, 0);
    b.legg(new T.TorusGeometry(1.3, 0.16, 7, 20), STEIN3, 0, 1, 0, 1.5708);
    for (const s of [-1, 1])
        b.fas(0.04)
            .boks(0.2, 2.6, 0.2, TRE2, s * 1.3, 2, 0)
            .fas(0);
    b.ror(0.09, 0.09, 2.6, 7, TRE, 0, 2.5, 0, 0, 0, 1.5708).ror(
        0.2,
        0.2,
        0.7,
        9,
        '#c9a878',
        0,
        2.5,
        0,
        0,
        0,
        1.5708
    );
    stang(b, [0, 2.4, 0.1], [0, 1.45, 0.1], 0.03, 0.03, 4, '#c9a878');
    b.ror(0.24, 0.18, 0.36, 10, TRE, 0, 1.3, 0.1);
    b.gavl(3.1, 2.1, 1, '#8f5a3a', 0, 3.2, 0);
    for (const s of [-1, 1])
        for (let k = 0; k < 3; k++)
            b.fas(0.04)
                .boks(
                    3.4,
                    0.12,
                    0.62,
                    k % 2 ? '#c8573f' : '#d9694d',
                    0,
                    4.24 - k * 0.4,
                    s * (0.24 + k * 0.42),
                    s * 0.76
                )
                .fas(0);
    lykta(b, ut, 1.3, 2.9, 0.4);
    for (let i = 0; i < 7; i++) {
        const [x, z] = paa(i * 0.9 + 0.5, 2.5);
        b.kule(0.3, i % 2 ? MOSE : MOSE2, x, 0.14, z, 0, i, 0, [1.2, 0.7, 1], 1)
            .kule(0.08, '#ffd36b', x, 0.38, z)
            .kule(0.07, '#fff4f4', x + 0.16, 0.34, z + 0.1);
    }
    for (let i = 0; i < 6; i++)
        b.ror(
            0.1,
            0.1,
            0.03,
            9,
            '#ffcf4a',
            Math.sin(i * 2.2) * 1.8,
            0.24,
            Math.cos(i * 1.7) * 1.8,
            0.1 * i
        );
    stolpe(ut, 0, 0, 1.45, -1, 1.05);
    plate(ut, 0, 0, 2.4, 0.22);
    ut.merker.push([0, 1, 0]);
    ut.fro = [0, 4.9, 0];
};
const vogn = (b: Bygg, ut: Ut) => {
    b.fas(0.04);
    b.boks(2.1, 0.16, 3.6, TRE, 0, 0.92, 0, 0, 0, 0.16);
    for (const s of [-1, 1])
        for (let k = 0; k < 2; k++)
            b.boks(
                0.1,
                0.34,
                3.6,
                k ? '#b98a5e' : TRE2,
                s * 1.02,
                1.22 + k * 0.38 - s * 0.17,
                0,
                0,
                0,
                0.16
            );
    b.boks(2.1, 0.7, 0.1, TRE2, 0, 1.36, -1.78, 0, 0, 0.16).fas(0);
    const hjul = (x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
        b.legg(new T.TorusGeometry(0.78, 0.1, 6, 20), TRE2, x, y, z, rx, ry, rz);
        b.ror(0.16, 0.16, 0.26, 9, '#5a4a4a', x, y, z, rx + 1.5708, ry, rz);
        const q = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
        for (let i = 0; i < 8; i++) {
            const a = (i * TAU) / 8;
            V.set(Math.cos(a) * 0.74, Math.sin(a) * 0.74, 0).applyQuaternion(q);
            stang(b, [x, y, z], [x + V.x, y + V.y, z + V.z], 0.05, 0.045, 5, TRE);
        }
    };
    hjul(-1.24, 0.9, -1.1, 0, 1.5708, 0.1);
    hjul(-1.24, 0.9, 1.2, 0, 1.5708, 0.4);
    hjul(1.24, 0.62, -1.1, 0, 1.5708, 0);
    hjul(2.5, 0.16, 2, 1.5, 0.4, 0);
    // Duken står på bøyler, og er revet på den ene siden.
    for (const z of [-1.5, 0, 1.4])
        b.legg(new T.TorusGeometry(1.08, 0.05, 5, 14, Math.PI), TRE2, 0.05, 1.6, z, 0, 0, -0.16);
    const d = new T.CylinderGeometry(1.14, 1.14, 2.9, 18, 1, true, Math.PI * 0.52, Math.PI * 0.8);
    b.legg(d, (_, y) => (y > 2.4 ? '#fbf0da' : '#e8d8b8'), 0.02, 1.6, -0.25, 1.5708, 0, 0);
    const d2 = new T.CylinderGeometry(1.12, 1.12, 2.9, 18, 1, true, Math.PI * 0.52, Math.PI * 0.8);
    d2.scale(-1, 1, 1);
    b.legg(d2, '#cdbb98', 0.02, 1.6, -0.25, 1.5708, 0, Math.PI);
    stang(b, [0.3, 0.8, 1.8], [0.9, 0.14, 4.4], 0.08, 0.07, 6, TRE2);
    stang(b, [-0.5, 0.95, 1.8], [-0.3, 0.14, 4.5], 0.08, 0.07, 6, TRE2);
    // Epler og kasser som trillet av.
    b.fas(0.05)
        .boks(0.85, 0.7, 0.85, '#b98a5e', 2.3, 0.34, -0.3, 0, 0.5)
        .boks(0.95, 0.1, 0.95, TRE2, 2.3, 0.72, -0.3, 0, 0.5)
        .boks(0.6, 0.5, 0.6, TRE, 2.9, 0.22, 0.7, 0.3, 1.1)
        .fas(0);
    for (let i = 0; i < 9; i++)
        b.kule(
            0.11,
            i % 3 ? '#d9483b' : '#e8b93a',
            1.6 + Math.sin(i * 2.7) * 1.2,
            0.1,
            1.2 + Math.cos(i * 1.9) * 1.3,
            0,
            0,
            0,
            1,
            1
        );
    vegg(ut, 0, 0, 1.15, 1.85, -1, 1.5);
    gulv(ut, 0, 0, 1, 1.7, 1.06);
    vegg(ut, 2.3, -0.3, 0.45, 0.45, -1, 0.75, 0.5);
    gulv(ut, 2.3, -0.3, 0.45, 0.45, 0.78, 0.5);
    ut.kiste = [-2.4, 0, 1.9, -0.6];
    ut.fro = [0, 1.5, -0.9];
};
const leir = (b: Bygg, ut: Ut) => {
    // Teltet: et skinn over to kryss av stokker.
    const h = 2.3,
        w = 1.75,
        l = 1.9;
    for (const s of [-1, 1]) {
        const g = new T.BufferGeometry(),
            p: number[] = [],
            q = (u: number, v: number): P3 => [
                bland(0, s * w, v),
                bland(h, 0.02, v) -
                    Math.sin(v * Math.PI) * 0.16 -
                    Math.sin(u * Math.PI) * 0.1 * (1 - v),
                bland(-l, l, u) - 2.6,
            ];
        for (let i = 0; i < 6; i++)
            for (let k = 0; k < 5; k++) {
                const a = q(i / 6, k / 5),
                    c = q((i + 1) / 6, k / 5),
                    d = q(i / 6, (k + 1) / 5),
                    e = q((i + 1) / 6, (k + 1) / 5);
                if (s > 0)
                    p.push(...a, ...d, ...c, ...c, ...d, ...e, ...a, ...c, ...d, ...c, ...e, ...d);
                else p.push(...a, ...c, ...d, ...c, ...e, ...d, ...a, ...d, ...c, ...c, ...d, ...e);
            }
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.computeVertexNormals();
        b.legg(g, (_, y, z) =>
            Math.abs(((z + 9) * 1.2) % 1.6) < 0.35 ? '!#ffffff' : y > 1.9 ? '#d9b98c' : '#c79a6b'
        );
        gulv(ut, (s * w) / 2, -2.6, l, w / 2, 0.02, s > 0 ? -Math.PI / 2 : Math.PI / 2, h);
    }
    vegg(ut, 0, -2.6, 0.5, l - 0.2, -1, 1.5);
    for (const z of [-4.55, -0.65])
        for (const s of [-1, 1])
            stang(b, [s * 1.72, -0.2, z], [-s * 0.24, h + 0.45, z], 0.07, 0.05, 6, TRE2);
    b.kule(0.6, '#a9764a', 0, 0.16, -2.4, 0, 0, 0, [1.3, 0.3, 2.2], 1);
    // Bålet med stokker å sitte på.
    for (let i = 0; i < 9; i++) {
        const [x, z] = paa(i * 0.698, 0.72);
        b.legg(berg(i, 1), STEIN2, x, 0.08, z + 2, 0, i, 0, [0.24, 0.2, 0.22]);
    }
    for (let i = 0; i < 5; i++)
        stang(
            b,
            [Math.sin(i * 1.26) * 0.5, 0.04, 2 + Math.cos(i * 1.26) * 0.5],
            [0, 0.55, 2],
            0.08,
            0.06,
            6,
            i % 2 ? TRE3 : '#3c2a28'
        );
    ut.baal.push([0, 0.35, 2]);
    ut.royk.push({ p: [0, 1.3, 2], stor: 1, c: '#e9e4ee' });
    for (const [a, d] of [
        [1.35, 2.3],
        [-1.45, 2.3],
        [0.05, 2.5],
    ]) {
        const [x, z] = paa(a, d);
        b.ror(0.3, 0.32, 1.9, 10, '#8d6a4c', x, 0.24, z + 2, 0, a, 1.5708);
        for (const s of [-1, 1])
            b.ror(
                0.27,
                0.27,
                0.03,
                10,
                '#e2bd8a',
                x + Math.cos(a) * s * 0.96,
                0.24,
                z + 2 - Math.sin(a) * s * 0.96,
                0,
                a,
                1.5708
            );
        vegg(ut, x, z + 2, 0.95, 0.28, -1, 0.54, a);
        gulv(ut, x, z + 2, 0.95, 0.3, 0.56, a);
    }
    // Stativet der fisken tørker.
    for (const x of [3.2, 5.2])
        for (const s of [-1, 1])
            stang(b, [x, -0.2, -0.8 + s * 0.6], [x, 1.9, -0.8 - s * 0.1], 0.06, 0.05, 5, TRE2);
    stang(b, [3, 1.75, -0.8], [5.4, 1.75, -0.8], 0.05, 0.05, 5, TRE);
    for (let i = 0; i < 6; i++) {
        const x = 3.35 + i * 0.36;
        b.kule(
            0.13,
            i % 2 ? '#8fb3c4' : '#c4957a',
            x,
            1.34,
            -0.8,
            0,
            0,
            0,
            [0.5, 1.9, 1],
            1
        ).kjegle(0.12, 0.2, 4, '#7f9fb0', x, 1.02, -0.8, 0, 0, 0, [0.4, 1, 1]);
    }
    // Skiva for bue og pil.
    b.ror(0.85, 0.85, 0.18, 18, '#e8d9b5', -4.6, 1.25, 0.6, 1.4, 1.2)
        .ror(0.56, 0.56, 0.2, 18, '#d1503f', -4.6, 1.25, 0.6, 1.4, 1.2)
        .ror(0.26, 0.26, 0.22, 14, HALM, -4.6, 1.25, 0.6, 1.4, 1.2);
    for (const s of [-1, 1])
        stang(b, [-4.9 + s * 0.2, -0.1, 0.5 - s * 0.6], [-4.65, 1.9, 0.6], 0.06, 0.05, 5, TRE2);
    stang(b, [-4.5, 1.3, 0.7], [-3.9, 1.5, 1], 0.02, 0.02, 4, TRE3);
    ut.kiste = [2.6, 0, -3.2, -0.5];
    ut.fro = [0, h + 0.7, -4.2];
    lykta(b, ut, 0, 1.75, -0.7, 0.85);
};
const sopp = (
    b: Bygg,
    ut: Ut,
    x: number,
    z: number,
    h: number,
    s: number,
    c: string,
    lys: string,
    helning = 0
) => {
    const tx = x + Math.sin(helning) * h * 0.12;
    slange(
        b,
        [
            [x, -0.8, z],
            [x + (tx - x) * 0.1, h * 0.3, z],
            [tx, h * 0.72, z],
            [tx, h - s * 0.2, z],
        ],
        s * 0.36,
        s * 0.2,
        (_, y) => toner('#c9b592', '#fbf2e0', y / Math.max(1, h * 0.6)),
        7,
        10
    );
    b.ror(s * 0.42, s * 0.26, s * 0.18, 14, '#ead8bd', tx, h - s * 0.36, z);
    const g = new T.SphereGeometry(s, 20, 8, 0, TAU, 0, Math.PI * 0.52);
    b.legg(g, c, tx, h - s * 0.42, z, 0, x, 0, [1, 0.62, 1]);
    b.ror(s * 0.99, s * 0.4, s * 0.16, 20, '#f6dfc2', tx, h - s * 0.5, z);
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
            d = 0.25 + (i % 4) * 0.2,
            u = Math.sin(a) * d,
            v = Math.cos(a) * d,
            y = Math.sqrt(Math.max(0, 1 - u * u - v * v)) * 0.62;
        b.kule(
            s * 0.14,
            lys,
            tx + u * s,
            h - s * 0.42 + y * s,
            z + v * s,
            Math.cos(a) * d,
            0,
            -Math.sin(a) * d,
            [1, 0.4, 1],
            1
        );
    }
    // Hatten spretter: den er en flate som kaster deg opp igjen.
    ut.flater.push({
        x: tx,
        z,
        r: 0,
        hl: s * 0.94,
        hb: s,
        y: h + s * 0.08,
        rund: true,
        sprett: 8.5 + s * 0.9,
    });
    stolpe(ut, x, z, s * 0.27, -1, h - s * 0.4);
};
const sopper = (b: Bygg, ut: Ut) => {
    const F = ['!#ffffff', '!#f1e4dc'];
    sopp(b, ut, 3.6, 3, 1.1, 1.25, F[0], '#fff6e4');
    sopp(b, ut, 0.4, 4.2, 2, 1.45, F[1], '#fff6e4', 1);
    sopp(b, ut, -3.4, 2.4, 3.2, 1.75, F[0], '#fff6e4', -1);
    sopp(b, ut, -3.8, -2.2, 4.8, 1.85, F[1], '#fff6e4');
    sopp(b, ut, 0.6, -2.4, 6.9, 2.7, F[0], '#fff6e4', 1);
    sopp(b, ut, 4.6, -2, 2.4, 1.3, F[1], '#fff6e4', -1);
    for (let i = 0; i < 13; i++) {
        const [x, z] = paa(i * 1.31, 3 + (i % 5) * 1.1),
            s = 0.16 + (i % 3) * 0.08;
        b.ror(s * 0.3, s * 0.36, s * 2, 6, '#f7ecd8', x, s, z).kule(
            s,
            F[i % 2],
            x,
            s * 2,
            z,
            0,
            0,
            0,
            [1, 0.66, 1],
            1
        );
    }
    ut.kiste = [0.9, 7.12, -2.4, 0];
    ut.fro = [-3.6, 0.6, -4.4];
};
const varde = (b: Bygg, ut: Ut) => {
    const r = lagTilfeldig(12);
    let y = -0.7;
    for (let i = 0; i < 11; i++) {
        const s = 1.75 * (1 - i * 0.078),
            h = 0.4 - i * 0.012;
        b.legg(
            berg(i + 60, 1, 0.45, 6),
            [STEIN, STEIN2, STEIN3][i % 3],
            (r() - 0.5) * 0.22,
            y + h * 0.5,
            (r() - 0.5) * 0.22,
            0,
            i * 1.7,
            0,
            [s, h * 0.86, s * 0.92]
        );
        y += h * 1.16;
    }
    stolpe(ut, 0, 0, 1.1, -2, y - 0.4);
    plate(ut, 0, 0, 0.9, y - 0.12);
    stang(b, [0.8, -0.5, -0.8], [0.75, 5.2, -0.8], 0.09, 0.06, 7, TRE2);
    // Bånd i alle farger, knyttet fast av dem som har vært her.
    const F = ['#d1503f', '#ffcf5a', '#5a83a8', '#6fa35a', '#b07ac0', '#fff4dc'];
    for (let i = 0; i < 6; i++) {
        const a = i * 1.05;
        const p = tau(
            b,
            [0.75, 5 - i * 0.05, -0.8],
            [0.75 + Math.sin(a) * 3.6, 0.2, -0.8 + Math.cos(a) * 3.6],
            0.35,
            6,
            0.018
        );
        for (let k = 1; k < 6; k++)
            b.boks(
                0.3,
                0.34,
                0.02,
                F[(i + k) % 6],
                p[k][0],
                p[k][1] - 0.18,
                p[k][2],
                0,
                a + 1.57,
                0.15 * Math.sin(k * 3 + i)
            );
    }
    ut.merker.push([0, y, 0]);
    ut.kiste = [-2, 0, 1.4, -0.6];
    ut.fro = [0, y + 0.5, 0];
};
const hengebru = (b: Bygg, ut: Ut) => {
    const D = 9.5,
        H = 6.4,
        r = lagTilfeldig(31);
    for (const s of [-1, 1]) {
        const x = s * D;
        bergsoyle(b, x, 0, 2.6, 3.35, H - 0.05, s + 3);
        for (let i = 0; i < 5; i++) {
            const a = r() * TAU,
                [u, v] = paa(a, 3.3);
            steinen(
                b,
                i + 7 * (s + 2),
                x + u,
                0.15,
                v,
                [0.75, 0.6, 0.65],
                i % 2 ? '#b8a8a6' : '#998a92',
                0.5,
                a
            );
        }
        gresstak(b, x, H + 0.1, 0, 2.62, s + 2);
        for (let i = 0; i < 4; i++) {
            const [u, v] = paa(1.1 + i * 1.7, 2.78);
            ranke(b, [x + u, H - 0.1, v], 1.1 + r() * 1.4, r);
        }
        plate(ut, x, 0, 2.65, H + 0.1);
        stolpe(ut, x, 0, 2.55, -3, H);
        for (const z of [-0.85, 0.85]) b.ror(0.13, 0.16, 1.9, 7, TRE2, x - s * 2.1, H + 0.95, z);
    }
    // Trinn av stein opp til den ene pilaren.
    for (let i = 0; i < 6; i++) {
        const a = 2.6 - i * 0.56,
            [u, z] = paa(a, 3.7 - i * 0.12),
            y = 0.95 + i * 1.02,
            x = D + u;
        steinen(
            b,
            i + 140,
            x,
            y - 0.42,
            z,
            [0.98, 0.5, 0.95],
            i % 2 ? '#a3979f' : '#b0a3a3',
            1.1,
            a
        );
        gresstak(b, x, y + 0.05, z, 0.88, i, 14);
        b.kjegle(0.72, 1.2, 8, STEIN2, x - u * 0.12, y - 1, z - z * 0.06, Math.PI);
        plate(ut, x, z, 0.94, y + 0.06);
    }
    // Brua.
    const n = 20,
        a0 = -D + 2.2,
        l = (2 * (D - 2.2)) / n,
        y = (x: number) => H + 0.05 - (1 - (x / (D - 2.2)) ** 2) * 1.15;
    for (let i = 0; i < n; i++) {
        const x = a0 + (i + 0.5) * l,
            p = y(x - l / 2),
            q = y(x + l / 2);
        if (i !== 7 && i !== 13)
            b.fas(0.03)
                .boks(
                    l * 0.78,
                    0.09,
                    1.5,
                    i % 3 ? TRE : '#b98a5e',
                    x,
                    (p + q) / 2,
                    0,
                    0,
                    (r() - 0.5) * 0.08,
                    Math.atan2(q - p, l)
                )
                .fas(0);
        gulv(ut, x, 0, 0.78, l / 2 + 0.05, p + 0.06, Math.PI / 2, q - p);
        for (const z of [-0.8, 0.8]) {
            stang(b, [x - l / 2, p, z], [x + l / 2, q, z], 0.035, 0.035, 4, '#c9a878');
            stang(
                b,
                [x - l / 2, p + 1.05 + 0.25 * (x / D) ** 2, z],
                [x + l / 2, q + 1.05 + 0.25 * (x / D) ** 2, z],
                0.035,
                0.035,
                4,
                '#c9a878'
            );
            if (i % 2)
                stang(b, [x, (p + q) / 2, z], [x, (p + q) / 2 + 1.06, z], 0.02, 0.02, 4, '#c9a878');
        }
    }
    b.fas(0.06)
        .boks(0.3, 2.9, 0.3, '#8f3f34', -D - 1, H + 1.5, -1.1)
        .boks(0.3, 2.9, 0.3, '#8f3f34', -D - 1, H + 1.5, 1.1)
        .boks(0.4, 0.3, 3.4, '#a94a3a', -D - 1, H + 2.9, 0)
        .boks(0.3, 0.2, 2.8, '#8f3f34', -D - 1, H + 2.4, 0)
        .fas(0);
    lykta(b, ut, -D - 1, H + 2.05, 0);
    ut.kiste = [-D - 0.2, H + 0.1, 0, 1.57];
    ut.fro = [0, 1.2, 0];
};
const krystaller = (
    b: Bygg,
    x: number,
    z: number,
    h: number,
    s: number,
    rx: number,
    ry: number,
    y0 = -0.3
) => {
    // Seks sider og en spiss. Lys i kantene.
    const e = new T.CylinderGeometry(s, s * 0.78, h, 6);
    e.translate(0, h / 2, 0);
    const k = new T.ConeGeometry(s, s * 1.7, 6);
    k.translate(0, h + s * 0.85, 0);
    for (const g of [e, k]) {
        const u = g.toNonIndexed();
        u.computeVertexNormals();
        glodende(b, u, y0, y0 + h, x, y0, z, rx, ry, 0);
        g.dispose();
    }
};
const krystall = (b: Bygg, ut: Ut) => {
    const r = lagTilfeldig(55);
    for (let i = 0; i < 12; i++) {
        const [x, z] = paa(i * 0.52, 3.2 + (i % 3) * 0.7);
        steinen(b, i + 40, x, -0.05, z, [1.05, 0.55, 0.95], '#8f86a2', 2, i);
    }
    for (let i = 0; i < 10; i++) {
        const a = 0.55 + (i / 10) * (TAU - 0.75),
            [x, z] = paa(a, 3.5 + (i % 2) * 0.7),
            h = [2.2, 3.9, 1.6, 5.2, 2.8, 4.4, 2, 3.3, 1.7, 2.6][i],
            s = 0.34 + h * 0.085;
        krystaller(b, x, z, h, s, 0.14 + r() * 0.14, a);
        stolpe(ut, x, z, s * 0.95, -1, h);
        for (let k = 0; k < 2; k++) {
            const [u, v] = paa(a + 0.24 * (k ? 1 : -1), 3.1 + r() * 1.6);
            krystaller(b, u, v, 0.5 + r() * 0.8, 0.17, 0.5, a + (k ? 1 : -1), -0.1);
        }
    }
    // Den største har veltet og er en vei opp.
    const g = new T.CylinderGeometry(0.75, 0.75, 6.4, 6).toNonIndexed();
    g.computeVertexNormals();
    glodende(b, g, -0.4, 3.4, -1.6, 1.75, 5.2, 1.5708 - 0.5, 1.9 + Math.PI, 0);
    const lx = Math.sin(1.9),
        lz = Math.cos(1.9);
    gulv(ut, -1.6, 5.2, 0.55, 2.75, 0.95, 1.9 + Math.PI, 3.05);
    // Stabelen den lener seg mot: store steiner oppå hverandre, med ei flat helle på toppen.
    const tx = -1.6 - lx * 4.4,
        tz = 5.2 - lz * 4.4;
    steinen(b, 71, tx, 0.35, tz, [2, 1.25, 1.85], '#857b9a', 2, 0.4);
    steinen(b, 72, tx + 0.15, 1.65, tz - 0.1, [1.6, 1.05, 1.55], '#9b92ae', 2, 1.9);
    steinen(b, 73, tx - 0.1, 2.85, tz + 0.1, [1.45, 0.95, 1.4], '#857b9a', 2, 3.1);
    steinen(b, 74, tx, 3.42, tz, [1.85, 0.42, 1.8], '#a89fb8', 2, 0.9);
    b.ror(1.35, 1.6, 0.14, 13, '#bdb4cc', tx, 3.75, tz);
    // Små krystaller i sprekkene, så du ser trinnene om natta.
    for (const [q, y, h] of [
        [0.2, 3.5, 0.55],
        [2.9, 3.5, 0.7],
        [4.9, 3.5, 0.5],
        [1.4, 2.1, 0.6],
        [3.6, 2.2, 0.5],
        [5.6, 0.9, 0.8],
    ])
        krystaller(b, tx + Math.sin(q) * 1.5, tz + Math.cos(q) * 1.5, h, 0.12, 0.75, q, y);
    for (const [q, h] of [
        [0.5, 1.3],
        [2.4, 0.9],
        [4.4, 1.6],
    ])
        krystaller(b, tx + Math.sin(q) * 1.7, tz + Math.cos(q) * 1.7, h, 0.2, 0.35, q, -0.1);
    plate(ut, -1.6 - lx * 4.4, 5.2 - lz * 4.4, 1.65, 3.82);
    stolpe(ut, -1.6 - lx * 4.4, 5.2 - lz * 4.4, 1, -1, 3.78);
    b.ror(1.9, 2.2, 0.5, 14, '#a89fb8', 0, 0.05, 0);
    plate(ut, 0, 0, 1.95, 0.32);
    ut.kiste = [0, 0.32, 0, 0.1];
    ut.fro = [-1.6 - lx * 4.4, 4.4, 5.2 - lz * 4.4];
};
const iskjempe = (b: Bygg, ut: Ut) => {
    const I = '#a9c9de',
        I2 = '#8bb1cf',
        I3 = '#d5e8f2';
    const sno = (c: string) => (x: number, y: number, z: number, n: number) =>
            toner(c, '#fbfdff', (n - 0.42 + 0.12 * Math.sin(x * 3 + z * 2 + y)) * 4),
        klump = (n: number, x: number, y: number, z: number, s: P3, c = I, ry = 0, rx = 0) =>
            b.mal(berg(n, 2, 0.22, 8), sno(c), x, y, z, rx, ry, 0, s);
    // En kjempe som sitter med hendene på knærne, dekket av is.
    klump(1, 0, 1.3, -1.6, [2.6, 2.1, 2.1], I2);
    klump(2, 0, 3.7, -1.7, [2.3, 2.1, 1.7], I);
    klump(3, 0, 6.3, -1, [1.5, 1.35, 1.35], I);
    b.mal(new T.IcosahedronGeometry(0.52, 2), sno(I2), 0, 6.05, 0.42, 0, 0, 0, [0.85, 0.95, 1.15]);
    for (const s of [-1, 1])
        b.mal(
            new T.IcosahedronGeometry(0.4, 1),
            sno(I2),
            s * 1.5,
            6.3,
            -0.9,
            0,
            0,
            s * 0.3,
            [0.5, 1.1, 0.8]
        );
    // Skjegget er istapper.
    b.mal(new T.IcosahedronGeometry(0.95, 2), sno(I3), 0, 5.35, -0.05, 0, 0, 0, [1.1, 0.5, 0.6]);
    for (const s of [-1, 1]) {
        klump(4 + s, s * 2.35, 4.6, -1.4, [1.05, 1, 1.05], I2);
        slange(
            b,
            [
                [s * 2.4, 4.7, -1.4],
                [s * 3.1, 3.7, -0.6],
                [s * 2.75, 2.75, 1],
            ],
            0.82,
            0.55,
            sno(I),
            7,
            10
        );
        klump(8 + s, s * 2.5, 2.7, 1.4, [0.8, 0.55, 0.85], I3);
        slange(
            b,
            [
                [s * 1.1, 1.2, -1],
                [s * 1.8, 2.1, 0.6],
                [s * 2.15, 1.9, 1.9],
                [s * 2.05, 0.8, 2.3],
                [s * 2, 0, 2.5],
            ],
            1.05,
            0.72,
            sno(I2),
            10,
            10
        );
        klump(12 + s, s * 2, 0.25, 2.9, [0.95, 0.6, 1.35], I2);
        // Øynene lyser svakt når det blir mørkt.
        b.kule(0.2, GLO, s * 0.6, 6.5, 0.2, 0, 0, 0, [1, 0.62, 0.6], 1);
        b.mal(
            new T.IcosahedronGeometry(0.5, 1),
            sno(I2),
            s * 0.6,
            6.85,
            0.12,
            0.3,
            0,
            -s * 0.22,
            [1.2, 0.4, 0.75]
        );
        stolpe(ut, s * 2.05, 1.9, 0.85, -1, 2.3);
        stolpe(ut, s * 2.35, -1.4, 0.8, 2, 5);
        plate(ut, s * 2, 3, 0.95, 0.88);
        plate(ut, s * 2.4, 1.4, 0.95, 3.05);
        plate(ut, s * 2.4, -1.4, 1.05, 5.5);
    }
    for (let i = 0; i < 9; i++)
        b.kjegle(
            0.17,
            0.9 + (4 - Math.abs(i - 4)) * 0.22,
            6,
            i % 2 ? I3 : '#eef7fc',
            -0.88 + i * 0.22,
            4.95 - (4 - Math.abs(i - 4)) * 0.1,
            0.2 - Math.abs(i - 4) * 0.07,
            Math.PI
        );
    for (let i = 0; i < 16; i++) {
        const [x, z] = paa(i * 0.39, 3.3 + (i % 4) * 0.7);
        if (z > 2 && Math.abs(x) < 3.4) continue;
        krystaller(b, x, z, 0.6 + (i % 5) * 0.35, 0.2 + (i % 3) * 0.06, 0.3, i * 0.39, -0.2);
    }
    steinen(b, 71, -4.1, 0.6, 1.4, [1, 1.1, 1], '#b9c4d2', 0.5);
    plate(ut, -4.1, 1.4, 0.9, 1.66);
    stolpe(ut, -4.1, 1.4, 0.8, -1, 1.5);
    plate(ut, 0, 0.6, 1.4, 2.9);
    b.fas(0.2).boks(3, 0.7, 1.9, '#eef6fb', 0, 2.55, 0.4, 0.06).fas(0);
    stolpe(ut, 0, -1.7, 1.9, -1, 5);
    stolpe(ut, 0, -1.1, 1, 5, 7.2);
    plate(ut, 0, -1.6, 1.55, 5.6);
    plate(ut, 0, -1.1, 0.95, 7.5);
    ut.kiste = [0, 2.92, 0.7, 0];
    ut.fro = [0, 8.2, -1.1];
    ut.lys.push([0, 6.4, 0.6]);
};
const soyle = (
    b: Bygg,
    ut: Ut,
    x: number,
    z: number,
    s: number,
    y: number,
    c: string,
    topp = '#7a5a62'
) => {
    b.ror(s, s, y + 2, 5, c, x, y / 2 - 1, z, 0, x);
    const g = new T.CylinderGeometry(s, s * 1.02, y + 2, 6).toNonIndexed();
    g.computeVertexNormals();
    b.legg(g, c, x, y / 2 - 1, z, 0, x);
    b.ror(s * 0.93, s, 0.12, 5, topp, x, y + 0.02, z, 0, x);
    plate(ut, x, z, s * 0.97, y + 0.07);
    stolpe(ut, x, z, s * 0.9, -2, y - 0.02);
};
const damphull = (b: Bygg, ut: Ut) => {
    const L1 = '#5b4350',
        L2 = '#6d5058',
        r = lagTilfeldig(3);
    for (const [x, z, s] of [
        [0, 2.6, 1.6],
        [-4, -0.6, 1.3],
        [3.8, -1.4, 1.35],
    ]) {
        b.ror(s * 0.62, s * 1.5, 1.5, 13, L1, x, 0.1, z);
        b.legg(new T.TorusGeometry(s * 0.62, 0.17, 7, 16), '#8a4a3e', x, 0.86, z, 1.5708);
        b.ror(s * 0.55, s * 0.55, 0.1, 14, '#ff8a3c', x, 0.72, z).ror(
            s * 0.34,
            s * 0.34,
            0.12,
            12,
            GLO,
            x,
            0.73,
            z
        );
        for (let i = 0; i < 7; i++) {
            const [u, v] = paa(i * 0.9 + x, s * 1.3);
            b.legg(berg(i, 1), i % 2 ? L1 : L2, x + u, 0.1, z + v, 0, i, 0, [0.42, 0.34, 0.4]);
        }
        ut.merker.push([x, 0.8, z]);
        ut.baal.push([x, 1.2, z]);
        ut.royk.push({ p: [x, 1, z], stor: 1.1, c: '#f3dfe0' });
    }
    // Søyler av størknet lava, som en trapp opp.
    let n = 0;
    for (const [x, z, y] of [
        [2.4, -5, 0.9],
        [0.9, -5.7, 1.9],
        [-0.8, -5.5, 2.9],
        [-2.2, -4.6, 3.9],
        [-1.4, -3.1, 5],
        [0.3, -2.9, 6.1],
    ])
        soyle(b, ut, x, z, n++ === 5 ? 1.35 : 0.92, y, n % 2 ? L1 : L2);
    for (let i = 0; i < 14; i++)
        soyle(
            b,
            ut,
            -3.4 + (i % 7) * 1.05 + r() * 0.2,
            -6.7 - Math.floor(i / 7) * 0.95,
            0.62,
            0.5 + r() * 2.6,
            i % 2 ? L1 : L2
        );
    ut.kiste = [0.3, 6.18, -2.9, 0];
    ut.fro = [0, 9.6, 2.6];
};
const obelisk = (b: Bygg, ut: Ut) => {
    const M1 = '#4d3f6e',
        M2 = '#5d4d82';
    b.fas(0.14);
    for (let i = 0; i < 3; i++) {
        const s = 6.4 - i * 1.5;
        b.boks(s, i ? 0.55 : 2.8, s, i % 2 ? M2 : M1, 0, i ? 0.3 + i * 0.5 : -0.8, 0, 0, i * 0.785);
        gulv(ut, 0, 0, s / 2, s / 2, 0.6 + i * 0.5, i * 0.785);
        vegg(ut, 0, 0, s / 2 - 0.1, s / 2 - 0.1, -2, 0.55 + i * 0.5, i * 0.785);
    }
    b.fas(0);
    const g = new T.CylinderGeometry(0.62, 1.3, 9.4, 4).toNonIndexed();
    g.computeVertexNormals();
    b.legg(g, (_, y) => (y > 7.5 ? '#7565a0' : M2), 0, 6, 0, 0, 0.785);
    const t = new T.ConeGeometry(0.62, 1.3, 4).toNonIndexed();
    t.computeVertexNormals();
    b.legg(t, '#c9b6ff', 0, 11.35, 0, 0, 0.785);
    for (let s = 0; s < 4; s++)
        for (let k = 0; k < 6; k++) {
            const a = (s * TAU) / 4,
                y = 2.6 + k * 1.15,
                d = 0.92 - (y - 1.3) * 0.05,
                [x, z] = paa(a, d);
            b.boks(0.09, 0.46, 0.06, GLO, x, y, z, 0.05, a, (k % 3) - 1);
            b.boks(
                0.09,
                0.3,
                0.06,
                GLO,
                x + Math.cos(a) * 0.16,
                y + 0.1,
                z - Math.sin(a) * 0.16,
                0.05,
                a,
                1 - (k % 2) * 2
            );
        }
    stolpe(ut, 0, 0, 0.95, 0, 9);
    // Biter som svever rundt, og fire å hoppe på.
    for (let i = 0; i < 7; i++) {
        const [x, z] = paa(i * 0.9, 3.6),
            y = 2.6 + i * 1.05;
        b.fas(0.1)
            .boks(1.6, 0.42, 1.6, i % 2 ? M1 : M2, x, y, z, 0, i)
            .fas(0);
        b.boks(1.2, 0.05, 0.08, GLO, x, y + 0.22, z, 0, i).legg(
            berg(i, 1),
            M1,
            x,
            y - 0.5,
            z,
            0,
            i,
            0,
            [0.6, 0.5, 0.6]
        );
        gulv(ut, x, z, 0.8, 0.8, y + 0.22, i);
    }
    const v = ny();
    for (let i = 0; i < 9; i++) {
        const [x, z] = paa(i * 0.698, 2 + (i % 3) * 0.35);
        v.legg(
            berg(i + 4, 1),
            i % 2 ? '#7565a0' : M2,
            x,
            Math.sin(i * 2) * 0.8,
            z,
            i,
            i,
            0,
            [0.22, 0.42, 0.2]
        );
    }
    ut.roter = { geo: v.geo(0), plass: [0, 10.4, 0], akse: 'y', fart: 0.35 };
    ut.kiste = [0, 1.62, 1.35, 0];
    ut.fro = [paa(6 * 0.9, 3.6)[0], 9.9, paa(6 * 0.9, 3.6)[1]];
    ut.lys.push([0, 4, 1.6], [0, 7, -1.4]);
};
const runeport = (b: Bygg, ut: Ut) => {
    const M1 = '#6a5a92',
        M2 = '#8272ac';
    b.ror(4.4, 4.9, 2.6, 24, M1, 0, -0.95, 0).ror(3.9, 3.9, 0.12, 24, M2, 0, 0.36, 0);
    plate(ut, 0, 0, 4.4, 0.42);
    for (let i = 0; i < 17; i++) {
        const a = (i / 17) * TAU,
            x = Math.sin(a) * 2.75,
            y = 3.1 - Math.cos(a) * 2.75;
        b.fas(0.09)
            .boks(1.06, 0.78, 0.95, i % 2 ? M1 : M2, x, y, 0, 0, 0, a)
            .fas(0);
        for (const s of [-1, 1])
            b.boks(0.09, 0.36, 0.05, GLO, x, y, s * 0.49, 0, 0, a + (i % 3) * 0.5);
    }
    for (const s of [-1, 1]) {
        vegg(ut, s * 2.8, 0, 0.5, 0.45, 0, 4.55);
        // Over buen kan du gå, fra begge sider.
        gulv(ut, s * 2.4, 0, 0.45, 0.55, 4.55, (-s * Math.PI) / 2, 1.1);
        gulv(ut, s * 1.4, 0, 0.45, 0.55, 5.6, (-s * Math.PI) / 2, 0.6);
        b.fas(0.12)
            .boks(1.2, 1.1, 1.5, M1, s * 2.9, 0.85, 0)
            .fas(0);
        vegg(ut, s * 2.9, 0, 0.6, 0.75, 0, 1.4);
        gulv(ut, s * 2.9, 0, 0.6, 0.75, 1.42);
    }
    gulv(ut, 0, 0, 1, 0.45, 6.25);
    for (let i = 0; i < 6; i++) {
        const [x, z] = paa(i * 1.047 + 0.5, 4.2);
        b.legg(berg(i, 1, 0.4), i % 2 ? M1 : M2, x, 0.8, z, 0, i, 0, [
            0.36,
            0.9 + (i % 3) * 0.3,
            0.34,
        ]);
    }
    const v = ny();
    // Virvelen i porten.
    for (let i = 0; i < 5; i++)
        for (let k = 0; k < 14; k++) {
            const a = (i * TAU) / 5 + k * 0.24,
                d = 0.15 + k * 0.155;
            v.kule(
                0.3 - Math.abs(k - 7) * 0.016,
                k % 3 ? '#b9a2ff' : '#8fe0ff',
                Math.cos(a) * d,
                Math.sin(a) * d,
                0,
                0,
                0,
                0,
                [1, 1, 0.12],
                1
            );
        }
    ut.roter = { geo: v.geo(0), plass: [0, 3.1, 0], akse: 'z', fart: -0.7 };
    ut.merker.push([0, 0.42, 0]);
    ut.kiste = [3, 0.42, -2.6, 0.6];
    ut.fro = [0, 7, 0];
    ut.lys.push([0, 3, 0.8], [0, 3, -0.8]);
};
const trehytte = (b: Bygg, ut: Ut) => {
    const H = 6,
        BARK = '#8f6b50',
        bark = (x: number, y: number, z: number, n: number) =>
            toner(
                toner('#6d4f3c', BARK, 0.5 + 0.5 * Math.sin((x + z) * 9 + y * 0.9)).getStyle(),
                MOSE,
                n * 0.9 - y * 0.35
            );
    const tre = (x: number, z: number, h: number, bred: number) => {
        b.mal(new T.CylinderGeometry(0.62, 1, h + 1.4, 16, 4), bark, x, h / 2 - 0.7, z);
        for (let i = 0; i < 6; i++) {
            const [u, v] = paa(i * 1.047, 2);
            slange(
                b,
                [
                    [x + u * 0.3, 1.5, z + v * 0.3],
                    [x + u * 0.5, 0.5, z + v * 0.5],
                    [x + u, -0.3, z + v],
                ],
                0.4,
                0.1,
                bark,
                5,
                6
            );
        }
        for (let i = 0; i < 5; i++) {
            const [u, v] = paa(i * 1.26 + x, bred * 0.62);
            slange(
                b,
                [
                    [x, h - 2, z],
                    [x + u * 0.35, h - 0.6, z + v * 0.35],
                    [x + u, h + 1.1, z + v],
                ],
                0.45,
                0.14,
                bark,
                5,
                7
            );
        }
        stolpe(ut, x, z, 0.85, -1, h);
    };
    tre(-4, 0, 10.6, 4.4);
    tre(5.2, -1.2, 9.4, 3.6);
    kjerne(b, 'trehytte');
    // Plattingen med hytta.
    b.ror(3, 3, 0.2, 18, TRE, -4, H, 0).ror(3.05, 3.05, 0.12, 18, TRE2, -4, H - 0.14, 0);
    for (let i = 0; i < 6; i++) {
        const [u, v] = paa(i * 1.047 + 0.3, 2.6);
        stang(b, [-4 + u * 0.3, H - 2, v * 0.3], [-4 + u, H - 0.15, v], 0.11, 0.1, 6, TRE2);
    }
    plankegolv(b, -4, H + 0.11, 0, 3.02, 0.5);
    plate(ut, -4, 0, 3, H + 0.1);
    b.fas(0.05)
        .boks(2.3, 2.1, 2.2, '#b98a5e', -4.9, H + 1.15, -1.1)
        .fas(0);
    for (let i = 0; i < 5; i++) b.boks(2.36, 0.05, 2.26, TRE2, -4.9, H + 0.35 + i * 0.42, -1.1);
    b.gavl(2.3, 2.3, 1.15, '#a9764a', -4.9, H + 2.2, -1.1);
    for (const s of [-1, 1])
        for (let k = 0; k < 3; k++)
            b.fas(0.05)
                .boks(
                    2.8,
                    0.13,
                    0.72,
                    k % 2 ? '!#ffffff' : '!#ead9cf',
                    -4.9,
                    H + 3.36 - k * 0.45,
                    -1.1 + s * (0.26 + k * 0.46),
                    s * 0.76
                )
                .fas(0);
    b.boks(0.6, 0.6, 0.1, GLO, -4.3, H + 1.35, 0.02).boks(
        0.75,
        1.5,
        0.1,
        TRE3,
        -5.3,
        H + 0.85,
        0.02
    );
    vegg(ut, -4.9, -1.1, 1.1, 1.05, H - 0.4, H + 2.2);
    for (const s of [-1, 1])
        gulv(ut, -4.9, -1.1 + s * 0.72, 1.35, 0.72, H + 2.1, s > 0 ? Math.PI : 0, 1.35);
    // Trapp rundt stammen.
    const T0: Ut = nyUt();
    const bb = ny();
    vindeltrapp(bb, T0, {
        inn: 0.85,
        bredde: 1.25,
        y0: 0,
        y1: H + 0.08,
        a0: 1.2,
        runder: 1.72,
        n: 27,
        c: (i) => (i % 2 ? TRE : '#b98a5e'),
        tykk: 0.12,
    });
    b.del(bb, -4, 0, 0);
    ut.flater.push(...T0.flater.map((f) => ({ ...f, x: f.x - 4 })));
    // Plattingen på det andre treet, og taubrua over.
    b.ror(2.1, 2.1, 0.2, 16, TRE, 5.2, H + 0.7, -1.2).ror(
        2.15,
        2.15,
        0.12,
        16,
        TRE2,
        5.2,
        H + 0.56,
        -1.2
    );
    plankegolv(b, 5.2, H + 0.81, -1.2, 2.12, 0.5);
    plate(ut, 5.2, -1.2, 2.1, H + 0.8);
    const p0: P3 = [-1.15, H + 0.08, -0.35],
        p1: P3 = [3.2, H + 0.78, -0.95],
        n = 9,
        ry = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]);
    for (let i = 0; i < n; i++) {
        const q = (t: number): P3 => [
                bland(p0[0], p1[0], t),
                bland(p0[1], p1[1], t) - Math.sin(t * Math.PI) * 0.45,
                bland(p0[2], p1[2], t),
            ],
            a = q(i / n),
            c = q((i + 1) / n);
        b.fas(0.02)
            .boks(
                1.15,
                0.08,
                0.38,
                i % 2 ? TRE : '#b98a5e',
                (a[0] + c[0]) / 2,
                (a[1] + c[1]) / 2,
                (a[2] + c[2]) / 2,
                0,
                ry
            )
            .fas(0);
        gulv(ut, (a[0] + c[0]) / 2, (a[2] + c[2]) / 2, 0.6, 0.3, a[1] + 0.05, ry, c[1] - a[1]);
        for (const s of [-0.6, 0.6])
            stang(
                b,
                [a[0] + Math.cos(ry) * s, a[1] + 0.95, a[2] - Math.sin(ry) * s],
                [c[0] + Math.cos(ry) * s, c[1] + 0.95, c[2] - Math.sin(ry) * s],
                0.03,
                0.03,
                4,
                '#c9a878'
            );
    }
    const s0 = tau(b, [-3.4, H + 3.4, 1.2], [5, H + 3.2, 0], 0.9, 8);
    for (const k of [1, 3, 5, 7]) lykta(b, ut, s0[k][0], s0[k][1] - 0.3, s0[k][2], 0.8);
    ut.kiste = [5.9, H + 0.8, -2.2, 0.5];
    ut.fro = [-4.9, H + 4.3, -1.1];
    ut.royk.push({ p: [-5.6, H + 4, -1.5], stor: 0.5, c: '#ffffff' });
};
/** Skroget til en liten båt, med bord utenpå, ripe og mørk innside. Baugen peker langs egen z. */
const skroget = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    ry: number,
    l: number,
    bred: number,
    h: number
) => {
    const N = 14,
        K = 8,
        p = (i: number, k: number, inn: number): P3 => {
            const u = i / N,
                v = (k / K) * 2 - 1,
                w = (bred / 2 - inn) * Math.pow(Math.sin(Math.PI * bland(0.03, 0.97, u)), 0.55),
                loft = (2 * u - 1) ** 2 * 0.24;
            return [
                Math.sin((v * Math.PI) / 2) * w,
                -Math.cos((v * Math.PI) / 2) * (h - inn) * (0.75 + 0.25 * Math.sin(Math.PI * u)) +
                    loft +
                    0.32,
                (u - 0.5) * (l - inn * 2),
            ];
        };
    for (const inne of [false, true]) {
        const q: number[] = [];
        for (let i = 0; i < N; i++)
            for (let k = 0; k < K; k++) {
                const a = p(i, k, inne ? 0.05 : 0),
                    c = p(i + 1, k, inne ? 0.05 : 0),
                    d = p(i + 1, k + 1, inne ? 0.05 : 0),
                    e = p(i, k + 1, inne ? 0.05 : 0);
                q.push(
                    ...(inne
                        ? [...a, ...e, ...d, ...a, ...d, ...c]
                        : [...a, ...d, ...e, ...a, ...c, ...d])
                );
            }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(q, 3));
        const gg = mykt(g, 0.1);
        b.mal(
            gg,
            (_, hy) =>
                inne
                    ? toner('#6d4a33', '#a9764a', (hy - y + 0.2) * 1.6)
                    : Math.floor((hy - y + 1) * 7) % 2
                      ? fg('#c8573f')
                      : fg('#b5493c'),
            x,
            y,
            z,
            0,
            ry,
            0
        );
    }
    const c = Math.cos(ry),
        s = Math.sin(ry);
    for (const side of [0, K])
        slange(
            b,
            Array.from({ length: 8 }, (_, i) => {
                const [u, v, w] = p((i / 7) * N, side, 0);
                return [x + u * c + w * s, y + v, z - u * s + w * c] as P3;
            }),
            0.055,
            0.055,
            '#f1dcb0',
            12,
            6
        );
};
const dam = (b: Bygg, ut: Ut) => {
    const r = lagTilfeldig(23);
    // En lav voll av jord og stein holder på vannet.
    b.ror(6.6, 7.9, 1.6, 30, '#9aa85a', 0, -0.5, 0)
        .ror(6.35, 6.5, 0.1, 30, '#d9c593', 0, 0.3, 0)
        .ror(5.95, 5.95, 0.1, 30, '#4f8f98', 0, 0.36, 0);
    ut.vann.push([0, 0.44, 0, 6]);
    for (let i = 0; i < 30; i++) {
        const a = i * 0.21 + r() * 0.1,
            [x, z] = paa(a, 6.3 + r() * 0.35),
            s = 0.28 + r() * 0.42;
        if (Math.abs(x) < 1 && z > 0) continue;
        steinen(b, i, x, 0.28, z, [s, s * 0.7, s * 0.9], i % 2 ? STEIN2 : STEIN, 0.5, a);
    }
    for (let i = 0; i < 26; i++) {
        const a = 2 + (i % 13) * 0.17 + (i > 12 ? 2.4 : 0),
            d = 5.3 + r() * 0.9,
            [x, z] = paa(a, d),
            h = 1.1 + r() * 0.9;
        stang(
            b,
            [x, 0.2, z],
            [x + (r() - 0.5) * 0.3, h + 0.3, z + (r() - 0.5) * 0.3],
            0.035,
            0.02,
            4,
            '#7fa04a'
        );
        if (i % 2) b.ror(0.075, 0.075, 0.34, 7, '#7c5033', x, h + 0.25, z);
    }
    for (let i = 0; i < 11; i++) {
        const [x, z] = paa(3.4 + i * 0.37, 2.4 + (i % 4) * 0.72);
        b.ror(0.36 + (i % 3) * 0.08, 0.3, 0.04, 10, i % 2 ? '#6fa04a' : '#86b552', x, 0.5, z, 0, i);
        if (i % 3 === 0) {
            for (let k = 0; k < 6; k++)
                b.kule(
                    0.13,
                    '#ffb8cf',
                    x + Math.sin(k * 1.05) * 0.12,
                    0.6,
                    z + Math.cos(k * 1.05) * 0.12,
                    0.6,
                    k * 1.05,
                    0,
                    [0.6, 0.4, 1.2],
                    0
                );
            b.kule(0.08, '#ffe07a', x, 0.66, z);
        }
    }
    // Brygga.
    for (let i = 0; i < 9; i++)
        b.fas(0.03)
            .boks(
                1.5,
                0.12,
                0.46,
                i % 2 ? TRE : '#b98a5e',
                0,
                0.86,
                7.1 - i * 0.52,
                0,
                (r() - 0.5) * 0.06
            )
            .fas(0);
    for (const z of [6.9, 5, 3.1])
        for (const s of [-1, 1])
            b.ror(0.12, 0.13, z < 4 ? 2.1 : 1.6, 7, TRE2, s * 0.78, z < 4 ? 0.75 : 0.5, z);
    gulv(ut, 0, 5.05, 0.78, 2.3, 0.93);
    // Den ytterste planken ligger på skrå, så du kan gå rett opp fra land.
    b.fas(0.03).boks(1.5, 0.1, 1.15, TRE2, 0, 0.58, 7.78, 0.53).fas(0);
    gulv(ut, 0, 7.8, 0.78, 0.5, 0.93, 0, -0.6);
    lykta(b, ut, 0.78, 2, 3.1, 0.8);
    // Robåten.
    const bx = 2.3,
        bz = 3.4;
    skroget(b, bx, 0.52, bz, 0.5, 3.1, 1.25, 0.62);
    b.boks(1.1, 0.07, 0.3, TRE, bx - 0.3, 0.86, bz - 0.55, 0, 0.5);
    for (const q of [-1, 1])
        stang(
            b,
            [bx + q * 0.75, 1.02, bz - q * 0.4],
            [bx + q * 0.2, 0.86, bz + 1.1 - q * 0.1],
            0.035,
            0.03,
            5,
            '#c79a62'
        );
    b.boks(0.95, 0.07, 0.3, TRE, bx, 0.78, bz, 0, 0.5);
    ut.kiste = [-5.4, 0.3, -5.6, 0.7];
    ut.fro = [-2.9, 0.95, -2.4];
    ut.merker.push([0, 0.93, 3.1]);
};
const blomsterring = (b: Bygg, ut: Ut) => {
    const F = ['#ff9fb0', '#fff4f4', '#ffd36b', '#d9b8ff', '#9fd0ff'];
    for (let i = 0; i < 44; i++) {
        const a = (i / 44) * TAU,
            [x, z] = paa(a, 3.3 + Math.sin(i * 5) * 0.22),
            h = 0.5 + (i % 4) * 0.1;
        stang(b, [x, -0.1, z], [x + 0.05, h, z], 0.03, 0.025, 4, '#6da545');
        for (let k = 0; k < 5; k++)
            b.kule(
                0.13,
                F[i % 5],
                x + 0.05 + Math.sin(k * 1.257) * 0.12,
                h + 0.03,
                z + Math.cos(k * 1.257) * 0.12,
                0.3,
                k * 1.257,
                0,
                [0.8, 0.35, 1.2],
                0
            );
        b.kule(0.075, i % 5 === 2 ? '#e8893a' : '#ffe07a', x + 0.05, h + 0.08, z, 0, 0, 0, 1, 0);
    }
    for (let i = 0; i < 12; i++) {
        const [x, z] = paa(i * 0.524 + 0.2, 3.9);
        b.ror(0.05, 0.07, 0.26, 7, '#f7ecd8', x, 0.12, z).kule(
            0.17,
            '#e0604f',
            x,
            0.28,
            z,
            0,
            0,
            0,
            [1, 0.62, 1],
            1
        );
    }
    b.ror(1.1, 1.3, 0.12, 18, MOSE2, 0, 0.02, 0);
    ut.merker.push([0, 0, 0]);
    ut.fro = [0, 0.7, 0];
};
const heller = (b: Bygg, ut: Ut) => {
    // Fem heller. Prikkene forteller rekkefølgen.
    const P: [number, number][] = [
        [-3.6, 3.4],
        [2.8, 2.6],
        [-0.6, -0.4],
        [3.9, -2.4],
        [-3.4, -3.2],
    ];
    b.ror(1.7, 1.9, 0.5, 18, STEIN2, 0, 0, -6.2);
    b.legg(
        berg(3, 2, 0.4, 7),
        (_, y) => (y > 2.6 ? MOSE : STEIN),
        0,
        1.3,
        -6.4,
        0.04,
        0,
        0,
        [1, 2.1, 0.5]
    );
    for (let i = 0; i < 5; i++) b.ror(0.12, 0.12, 0.08, 9, GLO, 0, 0.55 + i * 0.42, -5.9, 1.5708);
    vegg(ut, 0, -6.4, 0.9, 0.45, -1, 3.1);
    P.forEach(([x, z], i) => {
        b.ror(1.02, 1.16, 0.62, 16, i % 2 ? STEIN : STEIN3, x, 0.05, z);
        for (let k = 0; k <= i; k++) {
            const a = (k / (i + 1)) * TAU,
                d = i ? 0.5 : 0;
            b.ror(0.14, 0.14, 0.05, 10, '#5b4a55', x + Math.sin(a) * d, 0.37, z + Math.cos(a) * d);
        }
        plate(ut, x, z, 1.05, 0.38);
        ut.merker.push([x, 0.38, z]);
    });
    ut.kiste = [0, 0.27, -4.9, 0];
    ut.fro = [0, 3.8, -6.4];
};
const klokker = (b: Bygg, ut: Ut) => {
    for (let i = 0; i < 3; i++) {
        const a = i * 2.094,
            [x, z] = paa(a, 5),
            c = Math.cos(a),
            s = -Math.sin(a);
        b.fas(0.05);
        for (const q of [-1, 1]) {
            b.boks(0.26, 3.4, 0.26, TRE2, x + c * q * 0.95, 1.4, z + s * q * 0.95, 0, a, q * 0.05);
            stolpe(ut, x + c * q * 0.95, z + s * q * 0.95, 0.18, -1, 3.1);
        }
        b.boks(2.7, 0.28, 0.34, TRE, x, 3.05, z, 0, a)
            .boks(2.3, 0.16, 0.24, TRE2, x, 2.7, z, 0, a)
            .fas(0);
        for (const q of [-1, 1])
            b.fas(0.05)
                .boks(
                    1.65,
                    0.14,
                    0.9,
                    i % 2 ? '#c8573f' : '#d9694d',
                    x + c * q * 0.72,
                    3.5,
                    z + s * q * 0.72,
                    0,
                    a,
                    -q * 0.5
                )
                .fas(0);
        ut.merker.push([x, 1.75, z]);
        gulv(ut, x, z, 1.4, 0.3, 3.4, a);
    }
    b.ror(1.7, 1.9, 0.6, 18, STEIN2, 0, 0, 0).ror(1.4, 1.4, 0.08, 18, STEIN3, 0, 0.33, 0);
    plate(ut, 0, 0, 1.75, 0.36);
    ut.kiste = [0, 0.37, 0, 0];
    ut.fro = [ut.merker[1][0], 4.2, ut.merker[1][2]];
};
/** Klokka henger for seg, så den kan svinge. */
export const klokka = () =>
    fro(4) &&
    ny()
        .legg(
            new T.LatheGeometry(
                [
                    [0.02, 0.9],
                    [0.2, 0.88],
                    [0.28, 0.7],
                    [0.32, 0.4],
                    [0.42, 0.12],
                    [0.52, 0],
                    [0.46, 0],
                    [0.36, 0.14],
                ].map(([x, y]) => new T.Vector2(x, y)),
                18
            ),
            '#f0b545',
            0,
            -0.95,
            0
        )
        .ror(0.43, 0.43, 0.06, 18, '#c98a2c', 0, -0.8, 0)
        .kule(0.12, '#a86f24', 0, -0.98, 0, 0, 0, 0, 1, 1)
        .geo(0.15);
const ildskaaler = (b: Bygg, ut: Ut) => {
    b.ror(6.4, 6.9, 0.5, 30, '#a9a093', 0, -0.02, 0).ror(5.6, 5.6, 0.08, 30, '#c2b7a6', 0, 0.26, 0);
    for (let i = 0; i < 8; i++)
        b.boks(0.16, 0.04, 2.6, '#8d8478', ...ligg(i * 0.785, 3.4, 0.31), 0, i * 0.785);
    b.ror(1.35, 1.35, 0.06, 20, '#8d8478', 0, 0.31, 0);
    plate(ut, 0, 0, 6.4, 0.24);
    for (let i = 0; i < 4; i++) {
        const [x, z] = paa(i * 1.571 + 0.785, 4.7);
        b.fas(0.06).boks(1.1, 0.3, 1.1, STEIN2, x, 0.38, z, 0, i).fas(0);
        b.ror(0.28, 0.42, 1.15, 12, STEIN, x, 1, z).ror(0.78, 0.32, 0.5, 16, '#6b4c52', x, 1.75, z);
        b.legg(new T.TorusGeometry(0.76, 0.09, 6, 18), '#c98a2c', x, 2, z, 1.5708);
        b.ror(0.66, 0.66, 0.06, 14, '#2f2430', x, 1.95, z);
        for (let k = 0; k < 4; k++)
            b.legg(
                berg(k + i, 1),
                '#3f3036',
                x + Math.sin(k * 1.6) * 0.32,
                2,
                z + Math.cos(k * 1.6) * 0.32,
                0,
                k,
                0,
                [0.2, 0.13, 0.2]
            );
        stolpe(ut, x, z, 0.62, -1, 2);
        ut.merker.push([x, 2.05, z]);
    }
    ut.kiste = [0, 0.33, 0, 0];
    ut.fro = [paa(2.356, 4.7)[0], 2.6, paa(2.356, 4.7)[1]];
    ut.fro = [0, 0.9, -8.4];
};
const lyktemann = (b: Bygg, ut: Ut) => {
    b.ror(0.9, 1.15, 0.7, 12, STEIN2, 0, 0.02, 0);
    for (let i = 0; i < 6; i++) {
        const [x, z] = paa(i * 1.047, 1.15);
        steinen(b, i, x, 0.08, z, [0.42, 0.34, 0.4], STEIN, 0.5, i);
    }
    stang(b, [0, 0.2, 0], [0.15, 3.3, 0.05], 0.16, 0.11, 8, TRE3);
    stang(b, [0.15, 3.2, 0.05], [1, 3.55, 0.1], 0.09, 0.06, 6, TRE3);
    stang(b, [0.12, 2.6, 0.05], [0.6, 3.3, 0.08], 0.06, 0.05, 5, TRE3);
    lykta(b, ut, 1, 3, 0.1, 1.35);
    stolpe(ut, 0, 0, 0.7, -1, 3);
    ut.kiste = [-1.9, 0, 0.8, -0.8];
    ut.fro = [0.1, 3.9, 0];
};

/* ---------- høyt oppe og godt gjemt ---------- */
/** Små blader i utakt nedover en ranke. `r0` er veien de vender. */
const rankeblader = (b: Bygg, r: () => number, n: number, p: (u: number) => P3, r0: number) => {
    for (let k = 0; k < n; k++) {
        const [x, y, z] = p((k + 0.5) / n),
            e = (r() - 0.5) * 0.3,
            c = ['#5d8f3c', '#7fae48', '#6a9a3e'][k % 3];
        b.mal(
            new T.OctahedronGeometry(0.2 - (k / n) * 0.06 + r() * 0.05),
            (_, __, ___, ny_) => toner(c, '#b5d65f', ny_ * 0.7),
            x + e * Math.cos(r0),
            y,
            z - e * Math.sin(r0),
            r() * 0.6,
            r0 + (r() - 0.5),
            0.6 + r() * 0.5,
            [1.25, 0.9, 0.35]
        );
    }
};
/** Øya som svever. Vinden ved siden av løfter deg opp. */
const himmeloy = (b: Bygg, ut: Ut) => {
    const H = 34,
        r = lagTilfeldig(207),
        kant = (a: number) => 8.4 + 0.7 * Math.sin(a * 3 + 1) + 0.45 * Math.sin(a * 5 + 2.3);
    // Berget under: en kjegle av stein som er røft hogd til.
    const g = new T.CylinderGeometry(1, 0.05, 1, 44, 14, true).toNonIndexed(),
        p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) + 0.5,
            a = Math.atan2(p.getX(i), p.getZ(i)),
            lag = y * 6 + 0.4 * Math.sin(a * 3) + 0.25 * Math.sin(a * 5 + 1),
            u = lag - Math.floor(lag),
            full = y > 0.999 ? 1 : 0.1 + 0.9 * y ** 0.6,
            tagg =
                1 +
                (0.15 * Math.sin(a * 6 + y * 7) + 0.09 * Math.sin(a * 11 - y * 12)) * (1.05 - y) +
                (Math.min(1, u * 4) * (1 - u) - 0.4) * 0.16,
            q = (y > 0.999 ? 1 : Math.min(1.02, full * tagg)) * kant(a) * 0.98;
        p.setXYZ(i, Math.sin(a) * q, (y - 1) * 11 - 0.15, Math.cos(a) * q);
    }
    b.mal(
        mykt(g, 0.3),
        (x, y, z, n) =>
            y > H - 1.3
                ? toner('#8a6448', '#b0855f', 0.5 + 0.5 * Math.sin(x * 3 + z * 4))
                : toner(
                      '#8678a0',
                      '#cfc2c6',
                      (y - H + 11) * 0.085 + 0.25 * n + 0.1 * Math.sin(y * 4 + x)
                  ),
        0,
        H,
        0
    );
    // Gresset på toppen er ett teppe som bølger litt og henger over kanten.
    const RADER = [0, 0.3, 0.55, 0.78, 0.92, 1, 1.05, 1.04],
        N = 72,
        pkt = (i: number, k: number): P3 => {
            const a = (i / N) * TAU,
                q = RADER[k] * kant(a),
                x = Math.sin(a) * q,
                z = Math.cos(a) * q,
                heng =
                    0.5 +
                    0.35 * Math.sin(a * 17) +
                    0.4 * Math.max(0, Math.sin(a * 7 + 1)) +
                    0.25 * Math.sin(a * 29 + 2);
            return [
                x,
                k < 5
                    ? 0.07 * Math.sin(x * 0.9) * Math.sin(z * 0.8 + 1)
                    : k === 5
                      ? -0.03
                      : k === 6
                        ? -0.24
                        : -0.34 - Math.max(0.12, heng),
                z,
            ];
        },
        t: number[] = [];
    for (let k = 0; k < RADER.length - 1; k++)
        for (let i = 0; i < N; i++) {
            const a = pkt(i, k),
                c = pkt(i, k + 1),
                d = pkt(i + 1, k + 1),
                e = pkt(i + 1, k);
            t.push(...a, ...c, ...d);
            if (k) t.push(...a, ...d, ...e);
        }
    const teppe = new T.BufferGeometry();
    teppe.setAttribute('position', new T.Float32BufferAttribute(t, 3));
    b.mal(
        mykt(teppe, 0),
        (x, y, z) =>
            toner(
                '#5d9636',
                '#a9cf52',
                0.55 +
                    0.3 * Math.sin(x * 0.7 + 1) * Math.cos(z * 0.8) +
                    0.16 * Math.sin(x * 2.3 + z * 1.7) +
                    Math.min(0, y - H) * 0.55
            ),
        0,
        H,
        0
    );
    // Tuer av gress, og ranker som henger ned.
    for (let i = 0; i < 70; i++) {
        const [x, z] = paa(i * 2.4 + r(), Math.sqrt((i + 1) / 71) * 8.3);
        if (Math.hypot(x - 3.6, z - 3.9) < 1.9) continue;
        for (let k = 0; k < 3; k++)
            b.mal(
                new T.ConeGeometry(0.05, 0.42 + r() * 0.25, 3, 1, true),
                (_, y) => toner('#5f9a38', '#c3dc6a', (y - H) * 2),
                x + (r() - 0.5) * 0.35,
                H + 0.2,
                z + (r() - 0.5) * 0.35,
                (r() - 0.5) * 0.7,
                r() * 3,
                (r() - 0.5) * 0.7
            );
    }
    for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + 0.3,
            [x, z] = paa(a, kant(a) * 1.03),
            l = 2 + r() * 3.4,
            k = [0, 0.35, 0.7, 1].map(
                (u) =>
                    [
                        x * (1 + 0.03 * Math.sin(u * 5 + i)),
                        H - 0.3 - u * l,
                        z * (1 - 0.05 * u),
                    ] as P3
            );
        slange(b, k, 0.05, 0.02, '#5f8f3e', 6, 4);
        rankeblader(
            b,
            r,
            Math.round(l * 4),
            (u) => [x * (1.03 - 0.05 * u), H - 0.3 - u * l, z * (1.03 - 0.05 * u)],
            a
        );
    }
    // Krystaller i bunnen, så den synes om natta.
    for (let i = 0; i < 7; i++) {
        const [x, z] = paa(i * 0.9, i ? 1.9 + (i % 3) * 0.9 : 0),
            y = H - (i ? 6.2 - (i % 3) * 1.2 : 10.2);
        glodende(b, new T.OctahedronGeometry(0.5), y - 1.4, y + 1.2, x, y, z, 0, i, 0, [1, 2.4, 1]);
    }
    // Treet, buen og steinene oppå.
    slange(
        b,
        [
            [-3.6, H - 0.3, -2.4],
            [-3.3, H + 1.6, -2.3],
            [-3.7, H + 3.3, -2.1],
        ],
        0.5,
        0.24,
        (_, y, __, n) => toner(TRE3, '#a57a58', (y - H) * 0.25 + n * 0.3),
        6,
        9
    );
    kjerne(b, 'himmeloy');
    for (const s of [-1, 1]) {
        for (let k = 0; k < 4; k++)
            b.fas(0.07)
                .boks(
                    0.72 - k * 0.03,
                    0.72,
                    0.72,
                    k % 2 ? STEIN3 : STEIN,
                    3 + s * 1.35,
                    H + 0.35 + k * 0.72,
                    -3.6,
                    0,
                    0.35 + 0.05 * Math.sin(k * 3 + s)
                )
                .fas(0);
        stolpe(ut, 3 + s * 1.27, -3.6 - s * 0.46, 0.45, H - 0.5, H + 2.9);
    }
    b.fas(0.08)
        .boks(3.7, 0.55, 0.85, STEIN2, 3, H + 3.15, -3.6, 0, 0.35)
        .fas(0);
    gulv(ut, 3, -3.6, 1.85, 0.42, H + 3.42, 0.35);
    for (const [x, z, q] of [
        [5.4, 1.6, 0.8],
        [-5.6, 2.2, 1],
        [-0.8, 5.9, 0.6],
    ])
        steinen(b, x * 7, x, H + 0.15, z, [q, q * 0.8, q], STEIN, 0.6);
    for (let i = 0; i < 26; i++) {
        const [x, z] = paa(i * 2.4, 1.6 + r() * 5.6);
        b.kule(
            0.13,
            ['#fff4e0', '#ffd36b', '#ff9fb0', '#b9a2ff'][i % 4],
            x,
            H + 0.32,
            z,
            0,
            0,
            0,
            [1, 0.6, 1],
            0
        );
        stang(b, [x, H, z], [x, H + 0.3, z], 0.02, 0.02, 3, '#6da545');
    }
    // En liten dam som renner over kanten.
    b.ror(1.55, 1.6, 0.24, 18, STEIN3, 3.6, H + 0.04, 3.9);
    ut.vann.push([3.6, H + 0.2, 3.9, 1.4]);
    ut.fall.push({ p: [5.9, H - 19, 6.2], b: 1.5, h: 19.3, r: 0.76, ut: 0.6 });
    b.boks(1.3, 0.1, 1.9, '#7fd8e0', 4.9, H + 0.12, 5.2, 0, 0.76);
    plate(ut, 0, 0, 8.35, H);
    plate(ut, -3.6, -2.15, 1.5, H + 5.2);
    ut.vegger.push(
        { x: 0, z: 0, hl: 7.4, hb: 7.4, r: 0, y0: H - 3.4, y1: H - 0.12, rund: true },
        { x: 0, z: 0, hl: 4.4, hb: 4.4, r: 0, y0: H - 7, y1: H - 3.4, rund: true },
        { x: -3.5, z: -2.3, hl: 0.42, hb: 0.42, r: 0, y0: H - 1, y1: H + 3.4, rund: true }
    );
    // På bakken: en ring av steiner der vinden stiger.
    for (let i = 0; i < 8; i++) {
        const [x, z] = paa(i * 0.785, 3);
        steinen(
            b,
            i + 60,
            x,
            0.2,
            z + 13,
            [0.55, 0.5 + (i % 3) * 0.3, 0.42],
            i % 2 ? STEIN : STEIN2,
            0.5,
            i
        );
    }
    b.mal(
        new T.CircleGeometry(2.6, 24).rotateX(-Math.PI / 2),
        (x, _, z) => toner('#efe9d8', '#b5ad9b', Math.hypot(x, z - 13) * 0.4),
        0,
        0.12,
        13
    );
    for (let i = 0; i < 20; i++) {
        const [x, z] = paa(i * 0.5, 0.3 + i * 0.11);
        b.boks(0.13, 0.06, 0.5, '#7fc0c9', x, 0.14, z + 13, 0, i * 0.5 + 1.45);
    }
    ut.vind.push([0, 13, 6.5, H + 6]);
    ut.kiste = [2.7, H, -1.4, 0.35];
    ut.fro = [-3.7, H + 6.2, -2.1];
};
/** Bak vannet er det et rom. */
const foss = (b: Bygg, ut: Ut) => {
    const r = lagTilfeldig(311),
        C = ['#b4a8b6', '#c9bcc1', '#a196ad'];
    const blokk = (x: number, y: number, z: number, s: P3, i: number) =>
        b.mal(
            knaus(i + 400),
            medMose(C[i % 3], y + s[1] > 6 ? 0.55 : 0.42, '#7fae45'),
            x,
            y,
            z,
            0,
            i * 1.3,
            0,
            s
        );
    // Sidene, bakveggen og taket rundt et rom på fem ganger fem meter.
    [
        [-5.2, 1.6, -0.6, 2.9, 3.6, 3.4],
        [-4.6, 4.8, -1.6, 3, 3.1, 3.4],
        [5.2, 1.4, -0.8, 2.9, 3.5, 3.5],
        [4.7, 4.7, -1.8, 2.9, 3.2, 3.3],
        [-2.6, 1.8, -5.6, 3.2, 3.8, 2.3],
        [2.4, 1.8, -5.8, 3.3, 3.8, 2.3],
        [0, 5.9, -4.6, 4, 2.5, 3],
        [-2.2, 6.5, -1.2, 2.9, 2.1, 2.7],
        [2.3, 6.4, -1.4, 2.9, 2.2, 2.7],
        [0, 7.4, -3, 2.8, 1.6, 2.6],
        [-6.9, 0.6, 1.4, 1.7, 1.7, 1.6],
        [7, 0.6, 1.1, 1.6, 1.9, 1.7],
        [-3.1, 9, -4.2, 1.5, 1.1, 1.4],
        [6.6, 2.6, -4, 2, 2.4, 2.2],
        [-6.4, 2.4, -4.2, 2.2, 2.5, 2.2],
    ].forEach(([x, y, z, a, c, d], i) => blokk(x, y, z, [a, c, d], i));
    // Leppa vannet renner over.
    b.mal(knaus(431), medMose('#b8acb8', 0.3), 0, 7.45, 0.4, 0, 0, 0, [2.5, 0.85, 1.5]);
    // Busker langs kanten, så berget gror sammen med enga.
    kjerne(b, 'foss');
    for (const q of [-1, 1])
        b.mal(
            knaus(433 + q),
            medMose('#c2b5bd', 0.5, '#7fae45'),
            q * 2.2,
            7.95,
            0.55,
            0,
            q,
            0,
            [0.75, 0.55, 1.1]
        );
    ut.vann.push([0, 8.28, -0.3, 1.75]);
    b.mal(
        new T.SphereGeometry(1, 14, 6, 0, TAU, 0, 1.5),
        () => fg('#8fdfe6'),
        0,
        7.95,
        0.75,
        0,
        0,
        0,
        [1.6, 0.36, 0.95]
    );
    // Innsiden av rommet, så det er tett og mørkt.
    const hvelv = new T.SphereGeometry(1, 22, 11, 2.35, 4.72, 0, 1.75).toNonIndexed(),
        hp = hvelv.attributes.position;
    for (let i = 0; i < hp.count; i++) {
        V.fromBufferAttribute(hp, i);
        const k =
            1 + 0.05 * Math.sin(V.x * 7 + V.y * 5) * Math.sin(V.z * 6) + 0.03 * Math.sin(V.y * 17);
        hp.setXYZ(i, V.x * k, V.y * k, V.z * k);
    }
    for (let i = 0; i < hp.count; i += 3) {
        V.fromBufferAttribute(hp, i + 1);
        A.fromBufferAttribute(hp, i + 2);
        hp.setXYZ(i + 1, A.x, A.y, A.z);
        hp.setXYZ(i + 2, V.x, V.y, V.z);
    }
    b.mal(
        mykt(hvelv, 0.25),
        (x, y, z) => toner('#8f82b4', '#4d4570', y * 0.16 + 0.15 * Math.sin(x * 2 + z * 3)),
        0,
        1.1,
        -1.6,
        0,
        0,
        0,
        [3.75, 3.9, 3.75]
    );
    // Ranker som rammer inn vannet.
    for (let i = 0; i < 8; i++) {
        const q = i % 2 ? 1 : -1,
            x = q * (2.15 + i * 0.2),
            l = 1.6 + r() * 2,
            z = 1.35 - i * 0.06;
        slange(
            b,
            [
                [x, 7.3, z - 0.4],
                [x, 7 - l * 0.5, z],
                [x + 0.1 * q, 7 - l, z - 0.05],
            ],
            0.05,
            0.02,
            '#5f8f3e',
            6,
            4
        );
        rankeblader(b, r, Math.round(l * 5), (u) => [x + 0.1 * q * u, 7.2 - u * l, z + 0.08], 0);
    }
    // Dammen foran, med steiner å hoppe på.
    b.mal(new T.CylinderGeometry(4.6, 4.9, 0.5, 26), () => fg('#b8a88f'), 0, -0.05, 4.4);
    ut.vann.push([0, 0.3, 4.4, 4.25]);
    for (let i = 0; i < 17; i++) {
        const a = -2.2 + i * 0.275,
            [x, z] = paa(a, 4.6 + 0.3 * Math.sin(i * 3));
        steinen(b, i + 440, x, 0.15, z + 4.4, [0.7 + 0.2 * (i % 3), 0.5, 0.62], C[i % 3], 0.6, i);
    }
    for (const [x, z] of [
        [0.9, 7.4],
        [-0.5, 5.6],
        [0.6, 3.9],
        [-0.2, 2.2],
    ]) {
        b.mal(
            berg(x * 10 + 460, 1, 0.4),
            medMose('#a89ca9', 0.4),
            x,
            0.12,
            z,
            0,
            x * 4,
            0,
            [0.72, 0.42, 0.66]
        );
        plate(ut, x, z, 0.72, 0.5);
    }
    for (let i = 0; i < 9; i++) {
        const [x, z] = paa(-1.9 + (i % 2 ? 3.2 : 0) + i * 0.09, 4 + (i % 3) * 0.3);
        slange(
            b,
            [
                [x, 0, z + 4.4],
                [x + 0.05, 0.7, z + 4.4],
                [x + 0.16, 1.4 + r() * 0.5, z + 4.45],
            ],
            0.05,
            0.02,
            '#6da545',
            5,
            4
        );
        b.ror(0.07, 0.07, 0.32, 6, '#7c5033', x + 0.16, 1.6, z + 4.45);
    }
    // Inne: gulv, krystaller som lyser, og to rader med runer.
    b.mal(
        new T.CircleGeometry(3.6, 20).rotateX(-Math.PI / 2),
        (x, _, z) => toner('#6a5f7c', '#8f84a0', 0.5 + 0.5 * Math.sin(x * 2 + z * 3)),
        0,
        0.36,
        -1.4
    );
    for (const [x, z, h, q] of [
        [-2.5, -3, 1.7, 0.26],
        [-2.1, -3.5, 1.1, 0.2],
        [2.6, -2.8, 1.4, 0.24],
        [2.3, -3.6, 2, 0.28],
        [-2.7, -0.9, 0.8, 0.16],
        [2.8, -0.6, 0.9, 0.17],
    ])
        krystaller(b, x, z, h, q, 0.24, x * 2, 0.2);
    for (let i = 0; i < 5; i++)
        b.boks(
            0.09,
            0.42,
            0.06,
            GLO,
            -1.2 + i * 0.6,
            2.3 + 0.12 * Math.sin(i * 2),
            -3.72,
            0,
            0,
            i * 0.8
        );
    for (let i = 0; i < 6; i++)
        b.kule(
            0.12,
            GLO,
            -1.8 + i * 0.7,
            3.7 + 0.2 * Math.sin(i * 3),
            -1.6 + Math.sin(i * 5),
            0,
            0,
            0,
            [1, 1.7, 1],
            1
        );
    ut.royk.push({ p: [0, 0.4, 2.5], stor: 0.62, c: '#ffffff' });
    ut.bart.push([0, -1.4, 3.9]);
    ut.fall.push({ p: [0, 0.3, 1.9], b: 3.5, h: 7.85, r: 0, ut: 1.25 });
    ut.lys.push([0, 2.4, -2]);
    // Du kan gå inn mellom sidene, og klatre på utsiden.
    vegg(ut, -4.9, -1.2, 1.9, 3, -2, 5.4);
    vegg(ut, 4.9, -1.2, 1.9, 3, -2, 5.4);
    vegg(ut, 0, -5.6, 6.6, 1.7, -2, 5.6);
    vegg(ut, 0, -2.6, 3.9, 3.1, 4.1, 7.9);
    plate(ut, 0, -1.4, 3.6, 0.37);
    plate(ut, 0, -2.6, 2.6, 8.7);
    vegg(ut, 0, 0.5, 2, 1.1, 6.8, 8.1);
    ut.kiste = [0, 0.38, -2.9, 0];
    ut.fro = [0, 9.7, -3];
};
/** En kuppel som ser ut som `form` sier. `bort` svarer ja der det skal være hull, og `inn` snur den innover. */
const kuppel = (
    b: Bygg,
    N: number,
    K: number,
    form: (a: number, v: number) => P3,
    bort: (x: number, y: number, z: number) => boolean,
    f: (x: number, y: number, z: number, n: number) => T.Color,
    inn = false,
    hardt = 0.1
) => {
    const p: number[] = [];
    for (let i = 0; i < N; i++)
        for (let k = 0; k < K; k++) {
            const a = (i / N) * TAU,
                c = ((i + 1) / N) * TAU,
                q = [form(a, k / K), form(c, k / K), form(c, (k + 1) / K), form(a, (k + 1) / K)],
                m = [0, 1, 2].map((u) => (q[0][u] + q[1][u] + q[2][u] + q[3][u]) / 4);
            if (bort(m[0], m[1], m[2])) continue;
            const [d, e, g, h] = inn ? [q[1], q[0], q[3], q[2]] : q;
            p.push(...d, ...e, ...g);
            if (k < K - 1) p.push(...d, ...g, ...h);
            else if (Math.hypot(h[0] - g[0], h[2] - g[2]) > 0.02) p.push(...d, ...g, ...h);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    b.mal(mykt(g, hardt), f);
};
/** En sopp som lyser svakt, til mørke rom. */
const glosopp = (b: Bygg, x: number, y: number, z: number, h: number) => {
    slange(
        b,
        [
            [x, y, z],
            [x + h * 0.08, y + h * 0.5, z],
            [x, y + h, z],
        ],
        h * 0.13,
        h * 0.09,
        '#efe3d2',
        4,
        6
    );
    const c = new T.SphereGeometry(1, 11, 6, 0, TAU, 0, 1.75).toNonIndexed();
    c.computeVertexNormals();
    glodende(b, mykt(c, 0), y + h * 0.8, y + h * 1.4, x, y + h * 0.92, z, 0.1, x, 0.06, [
        h * 0.48,
        h * 0.4,
        h * 0.48,
    ]);
};
/** Et gammelt tre på en haug. Mellom røttene går det en dør inn. */
const rothule = (b: Bygg, ut: Ut) => {
    const s = (ut.skall = ny()),
        r = lagTilfeldig(521),
        sving = (a: number) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))),
        R = (a: number) => 6.3 + 0.3 * Math.sin(a * 3 + 1) + 0.22 * Math.sin(a * 5),
        dor = (x: number, y: number, z: number) => z > 2.5 && Math.abs(x) < 1.55 && y < 2.75;
    // Haugen utenpå, med hull til døra.
    kuppel(
        s,
        52,
        15,
        (a, v) => {
            const d = Math.cos((v * Math.PI) / 2),
                h = Math.sin((v * Math.PI) / 2),
                bul = 1 + 0.03 * Math.sin(a * 9 + v * 7) + 0.02 * Math.sin(a * 17 - v * 11);
            return [
                Math.sin(a) * R(a) * d ** 0.72 * bul,
                -0.35 + 4.85 * h ** 0.95 * bul,
                Math.cos(a) * R(a) * d ** 0.72 * bul,
            ];
        },
        dor,
        (x, y, z, n) =>
            toner(
                '#6d5a3a',
                n > 0.55 && Math.sin(x * 1.3 + 1) * Math.sin(z * 1.5) > 0.1 ? '#86b445' : '#6fa03c',
                (n - 0.1 + y * 0.12 + 0.2 * Math.sin(x * 2.2 + z) * Math.cos(z * 1.9 + y)) * 2.2
            )
    );
    // Tuer og blomster oppover haugen.
    for (let i = 0; i < 90; i++) {
        const a = i * 2.4,
            v = 0.06 + ((i * 0.618) % 1) * 0.72,
            d = Math.cos((v * Math.PI) / 2) ** 0.72 * R(a),
            x = Math.sin(a) * d,
            z = Math.cos(a) * d,
            y = -0.35 + 4.85 * Math.sin((v * Math.PI) / 2) ** 0.95;
        if (z > 3 && Math.abs(x) < 2.3) continue;
        const ut_ = (1 - v) * 0.6;
        for (let k = 0; k < 3; k++)
            s.mal(
                new T.ConeGeometry(0.07, 0.6 + r() * 0.3, 3, 1, true),
                (_, h) => toner('#5f9a38', '#b5d65f', (h - y) * 1.6),
                x + (r() - 0.5) * 0.4,
                y + 0.2,
                z + (r() - 0.5) * 0.4,
                Math.cos(a) * ut_ + (r() - 0.5) * 0.5,
                0,
                -Math.sin(a) * ut_ + (r() - 0.5) * 0.5
            );
        if (i % 4 === 0)
            s.kule(
                0.13,
                ['#fff4e0', '#ffd36b', '#ff9fb0'][i % 3],
                x + Math.sin(a) * 0.12,
                y + 0.42,
                z + Math.cos(a) * 0.12,
                0,
                0,
                0,
                [1, 0.6, 1],
                0
            );
    }
    // Rommet inni. Det er rundt, og blir trangt mot døra.
    const inne = (a: number) => bland(3.35, 6.35, 1 - jevn(sving(a), 0.24, 0.4));
    kuppel(
        b,
        44,
        10,
        (a, v) => {
            const d = Math.cos((v * Math.PI) / 2) ** 0.55,
                h = Math.sin((v * Math.PI) / 2),
                bul = 1 + 0.035 * Math.sin(a * 11 + v * 9),
                q = inne(a) * d * bul;
            return [
                Math.sin(a) * q,
                0.02 + (3.35 - 0.65 * jevn(inne(a), 3.6, 6)) * h,
                Math.cos(a) * q,
            ];
        },
        (_, y, z) => z > 4.6 && y < 2.5,
        (x, y, z) => toner('#8a6a58', '#4b3a4c', y * 0.26 + 0.14 * Math.sin(x * 3 + z * 2)),
        true,
        0.2
    );
    b.mal(
        new T.CircleGeometry(1, 30).rotateX(-Math.PI / 2),
        (x, _, z) => toner('#6c5140', '#a07c58', 0.5 + 0.4 * Math.sin(x * 1.7) * Math.sin(z * 2.1)),
        0,
        0.1,
        0,
        0,
        0,
        0,
        [3.5, 1, 3.5]
    );
    b.boks(3, 0.1, 4, '#8d6d50', 0, 0.05, 4.6);
    // Stammen og krona.
    const bark = (x: number, y: number, z: number, n: number) =>
        toner(
            '#5d4336',
            '#a07a5a',
            0.35 + n * 0.35 + 0.22 * Math.sin(Math.atan2(x, z) * 9 + y * 0.8)
        );
    slange(
        s,
        [
            [0, 3.6, 0],
            [0.15, 5.6, 0.1],
            [-0.1, 7.6, 0],
            [0.1, 9.6, 0.1],
        ],
        1.25,
        0.62,
        bark,
        12,
        14
    );
    for (const [x, y, z] of [
        [3, 9.8, 0.8],
        [-2.8, 9.4, 1.2],
        [0.4, 10, -2.9],
        [-1.4, 10.4, -1.8],
    ] as P3[])
        slange(
            s,
            [
                [0, 7.4, 0],
                [x * 0.45, 8.6, z * 0.45],
                [x, y, z],
            ],
            0.42,
            0.18,
            bark,
            6,
            7
        );
    kjerne(s, 'rothule');
    // Røttene renner ned over haugen. To av dem holder døra oppe.
    for (let i = 0; i < 11; i++) {
        const a = i < 2 ? (i ? 0.31 : -0.31) : 0.75 + ((i - 2) / 8) * (TAU - 1.5),
            vri = (r() - 0.5) * 0.3,
            p: P3[] = [];
        for (let k = 0; k < 7; k++) {
            const u = k / 6,
                d = 0.7 + u * 6.5,
                q = Math.min(1, d / 6.45),
                h = -0.35 + 4.95 * Math.max(0, 1 - q ** 2.9) ** 0.62,
                w = a * (i < 2 ? 1 + 0.12 * Math.sin(u * 3.1) : 1) + vri * u * (i < 2 ? 0 : 1);
            p.push([
                Math.sin(w) * (d + (i < 2 ? 0.15 : 0)),
                k === 6 ? -0.25 : h + 0.16 + 0.1 * Math.sin(k * 2 + i),
                Math.cos(w) * d,
            ]);
        }
        slange(s, p, i < 2 ? 0.5 : 0.42, i < 2 ? 0.33 : 0.13, bark, 18, 8);
    }
    // Overliggeren over døra, og mose som henger ned foran.
    slange(
        s,
        [
            [-2.1, 2.1, 5.3],
            [-0.9, 2.95, 5.55],
            [0.9, 2.95, 5.55],
            [2.1, 2.1, 5.3],
        ],
        0.34,
        0.34,
        bark,
        12,
        8
    );
    for (let i = 0; i < 9; i++) {
        const x = -1.45 + i * 0.36,
            l = 0.45 + r() * 0.75;
        slange(
            s,
            [
                [x, 2.85, 5.62],
                [x + 0.04, 2.85 - l * 0.5, 5.7],
                [x, 2.85 - l, 5.68],
            ],
            0.045,
            0.015,
            '#6d9a43',
            4,
            4
        );
        for (let k = 1; k < 4; k++)
            s.kule(
                0.12,
                k % 2 ? '#8dbb4e' : '#74a33f',
                x + (k % 2 ? 0.06 : -0.06),
                2.85 - (l * k) / 4,
                5.7,
                0,
                0,
                0,
                [1, 0.8, 0.5],
                0
            );
    }
    for (let i = 0; i < 12; i++) {
        const a = 0.6 + i * 0.44,
            [x, z] = paa(a, R(a) + 0.35);
        if (i % 3 === 0) steinen(s, i + 520, x, 0.1, z, [0.6, 0.45, 0.5], STEIN, 0.6, i);
        else {
            for (let k = 0; k < 3; k++) {
                const [u, w] = [x + (r() - 0.5) * 0.7, z + (r() - 0.5) * 0.7];
                stang(s, [u, -0.1, w], [u, 0.3, w], 0.05, 0.04, 5, '#f4ead8');
                s.kule(0.2, '#d8584a', u, 0.33, w, 0, 0, 0, [1, 0.6, 1], 1);
            }
        }
    }
    // Inne: sopper som lyser, røtter som henger fra taket, og et lite bord med ei lykt.
    for (const [x, z, h] of [
        [-2.5, -1.2, 0.9],
        [-2.8, -0.5, 0.55],
        [-2.1, -1.9, 0.5],
        [2.6, -1.1, 1.05],
        [2.2, -1.9, 0.6],
        [2.9, -0.3, 0.45],
        [-1, -2.8, 0.42],
        [1.2, -2.7, 0.5],
    ])
        glosopp(b, x, 0.08, z, h);
    for (let i = 0; i < 9; i++) {
        const [x, z] = paa(i * 2.4, 0.6 + (i % 4) * 0.55),
            l = 0.5 + r() * 0.7;
        slange(
            b,
            [
                [x, 3.2, z],
                [x + 0.12, 3.1 - l * 0.6, z],
                [x - 0.05, 3.1 - l, z + 0.1],
            ],
            0.09,
            0.02,
            '#8a6a50',
            5,
            5
        );
    }
    b.ror(0.42, 0.5, 0.5, 11, TRE3, 2.1, 0.33, 0.9).ror(
        0.41,
        0.42,
        0.05,
        11,
        '#d9b27c',
        2.1,
        0.6,
        0.9
    );
    lykta(b, ut, 2.1, 1.45, 0.9, 0.7);
    ut.lys.push([0, 1.9, -1.6]);
    for (let i = 0; i < 13; i++) {
        const a = 0.68 + (i / 12) * (TAU - 1.36),
            [x, z] = paa(a, 4.95);
        stolpe(ut, x, z, 1.5, -2, 2.75);
    }
    for (let i = 0; i < 8; i++) {
        const [x, z] = paa(i * 0.785 + 0.39, 3);
        stolpe(ut, x, z, 1.25, 2.95, 3.95);
    }
    plate(ut, 0, 0, 2.3, 4.45);
    vegg(ut, 0, 0, 0.72, 0.72, 4, 12.4);
    plate(ut, 0, 0, 2.7, 12.5);
    plate(ut, 0, 0, 3.4, 0.1);
    ut.rom = { x: 0, z: 0, r: 3.9, tak: 3.2, dor: 1, ut: 6.4 };
    ut.bart.push([0, 0, 6.3], [0, 5.6, 2.2]);
    ut.gl.push(
        [-2.5, 1, -1.2, 2.6],
        [2.6, 1.15, -1.1, 2.8],
        [1.2, 0.6, -2.7, 1.7],
        [-1, 0.5, -2.8, 1.6],
        [2.1, 1.5, 0.9, 2.2]
    );
    ut.kiste = [0, 0.1, -2.1, 0];
    ut.fro = [0, 13.6, 0];
};
/** En stor steinblokk fra gammel tid. Midt oppå er det ei sprukken helle, og bak rankene er det en dør. */
const hvelv = (b: Bygg, ut: Ut) => {
    const s = (ut.skall = ny()),
        r = lagTilfeldig(733),
        H = 3.6,
        C = ['#b6abb8', '#c6bac0', '#a397ae', '#beb2b6'];
    // Veggene av store blokker. Bak er det en åpning.
    for (let side = 0; side < 4; side++) {
        const a = (side * Math.PI) / 2;
        for (let lag = 0; lag < 4; lag++)
            for (let k = 0; k < 4; k++) {
                const u = -4.5 + (k + 0.5 + (lag % 2) * 0.5) * 2.25;
                if (u > 4.6) continue;
                if (side === 2 && lag < 3 && Math.abs(u) < 1.2) continue;
                const inn = (r() - 0.5) * 0.14,
                    d = 4.5 + inn,
                    bredd = u > 3.5 ? 1.2 : 2.2,
                    w = u > 3.5 ? 3.95 : u,
                    x = Math.sin(a) * d + Math.cos(a) * w,
                    z = Math.cos(a) * d - Math.sin(a) * w;
                s.fas(0.1).boks(
                    bredd,
                    0.87,
                    1.05,
                    C[Math.floor(r() * 4)],
                    x,
                    0.42 + lag * 0.9,
                    z,
                    0,
                    a + (r() - 0.5) * 0.03
                );
            }
    }
    s.fas(0);
    // Oppå: golv av heller, med hull i midten.
    for (let i = -2; i <= 2; i++)
        for (let k = -2; k <= 2; k++) {
            if (Math.abs(i) < 1 && Math.abs(k) < 1) continue;
            s.fas(0.07)
                .boks(
                    1.9,
                    0.34 + r() * 0.05,
                    1.9,
                    C[Math.floor(r() * 4)],
                    i * 1.95,
                    H - 0.17,
                    k * 1.95,
                    0,
                    (r() - 0.5) * 0.04
                )
                .fas(0);
        }
    for (let i = 0; i < 26; i++) {
        const [x, z] = [(r() - 0.5) * 9, (r() - 0.5) * 9];
        if (Math.max(Math.abs(x), Math.abs(z)) < 1.5) continue;
        s.mal(
            new T.IcosahedronGeometry(1, 1),
            (_, y) => toner('#5f9a38', '#a9cf52', (y - H) * 5 + 0.3),
            x,
            H,
            z,
            0,
            i,
            0,
            [0.35 + r() * 0.5, 0.09, 0.3 + r() * 0.4]
        );
    }
    // Trappa foran, og fire søyler. To av dem har falt.
    for (let i = 0; i < 9; i++)
        s.fas(0.05)
            .boks(2.5, 0.42 + i * 0.4, 0.62, C[i % 4], 0, (0.42 + i * 0.4) / 2 - 0.2, 9.9 - i * 0.6)
            .fas(0);
    gulv(ut, 0, 7.85, 1.25, 2.25, H, 0, -H);
    gulv(ut, 0, 5.3, 1.25, 0.4, H);
    ut.bart.push([0, 0, 5.6], [0, 7.2, 2.6], [0, -6, 1.8]);
    ut.gl.push(
        [-3.1, 0.9, 3.1, 2.6],
        [3.1, 0.8, 3.1, 2.4],
        [-3.2, 0.7, -3.1, 2.2],
        [3.1, 1, -3.1, 2.8]
    );
    for (const [x, z, h] of [
        [-3.7, 3.7, 3.3],
        [3.7, 3.7, 1.2],
        [-3.7, -3.7, 1.7],
        [3.7, -3.7, 3.3],
    ]) {
        s.boks(1.05, 0.25, 1.05, C[1], x, H + 0.12, z);
        for (let k = 0; k < Math.round(h / 0.62); k++)
            s.fas(0.04)
                .ror(
                    0.4,
                    0.42,
                    0.6,
                    12,
                    C[k % 3],
                    x,
                    H + 0.55 + k * 0.62,
                    z,
                    0.02 * Math.sin(k * 3),
                    k
                )
                .fas(0);
        if (h > 3)
            s.fas(0.06)
                .boks(1.05, 0.34, 1.05, C[1], x, H + h + 0.25, z)
                .fas(0);
        stolpe(ut, x, z, 0.45, H - 0.5, H + h + (h > 3 ? 0.4 : 0));
        if (h > 3) plate(ut, x, z, 0.55, H + h + 0.42);
    }
    s.ror(0.4, 0.42, 1.9, 12, C[0], 6.4, 0.3, 2.6, 1.57, 0.6);
    steinen(s, 611, -6.2, 0.2, -2, [0.9, 0.7, 0.8], STEIN, 0.6);
    steinen(s, 612, 5.9, 0.2, -3.4, [0.7, 0.6, 0.9], STEIN2, 0.6);
    // Ranker foran åpningen bak, og nedover langs veggene.
    for (let i = 0; i < 22; i++) {
        const bak = i < 9,
            a = bak ? Math.PI : (i % 3) * 1.57 - 1.57,
            u = bak ? -1.15 + i * 0.29 : -4 + r() * 8,
            l = bak ? 2.5 + r() * 0.5 : 1 + r() * 2,
            d = 5.1;
        if (!bak && a === 0 && Math.abs(u) < 1.6) continue;
        const p = (h: number, dd = 0): P3 => [
            Math.sin(a) * (d + dd) + Math.cos(a) * u,
            h,
            Math.cos(a) * (d + dd) - Math.sin(a) * u,
        ];
        slange(
            s,
            [p(H + 0.05, -0.35), p(H - 0.1, 0.03), p(H - l * 0.5, 0.05), p(H - l, 0)],
            0.055,
            0.02,
            '#5f8f3e',
            7,
            4
        );
        for (let k = 0; k < l * 4.2; k++) {
            const [x, y, z] = p(H - 0.05 - k * 0.24 - r() * 0.08, 0.06 + r() * 0.12),
                e = (r() - 0.5) * 0.3;
            s.mal(
                new T.IcosahedronGeometry(0.13 + r() * 0.12 - k * 0.004, 0),
                (_, __, ___, n) =>
                    toner(['#5d8f3c', '#7fae48', '#6a9a3e'][k % 3], '#b5d65f', n * 0.7),
                x + e * Math.cos(a),
                y,
                z - e * Math.sin(a),
                r() * 0.6,
                a + (r() - 0.5),
                0.6 + r() * 0.5,
                [1.25, 0.9, 0.35]
            );
        }
    }
    // Rommet: glatte vegger som er malt innover, med runer og en ring av lys.
    const q: number[] = [],
        B = 3.9;
    for (let side = 0; side < 4; side++)
        for (let k = 0; k < 8; k++)
            for (let l = 0; l < 4; l++) {
                const a = (side * Math.PI) / 2,
                    p = (e: number, f: number): P3 => {
                        const u = -B + (e / 8) * 2 * B;
                        return [
                            Math.sin(a) * B + Math.cos(a) * u,
                            (f / 4) * (H - 0.35),
                            Math.cos(a) * B - Math.sin(a) * u,
                        ];
                    };
                if (side === 2 && l < 3 && (k === 3 || k === 4)) continue;
                const [c, d, e, f] = [p(k, l), p(k + 1, l), p(k + 1, l + 1), p(k, l + 1)];
                q.push(...d, ...c, ...f, ...d, ...f, ...e);
            }
    const vg = new T.BufferGeometry();
    vg.setAttribute('position', new T.Float32BufferAttribute(q, 3));
    vg.computeVertexNormals();
    b.mal(vg, (x, y, z) => toner('#8c80a6', '#544b72', y * 0.24 + 0.1 * Math.sin(x * 2 + z * 3)));
    b.boks(7.9, 0.16, 7.9, '#7d7294', 0, 0.02, 0);
    for (let i = -1; i <= 1; i++)
        for (let k = -1; k <= 1; k++)
            b.fas(0.05)
                .boks(2.4, 0.1, 2.4, C[(i * 2 + k + 6) % 4], i * 2.5, 0.12, k * 2.5, 0, 0)
                .fas(0);
    b.ror(1.5, 1.6, 0.12, 22, '#efe3d2', 0, 0.17, 0)
        .ror(1.2, 1.2, 0.05, 22, '#7fc0c9', 0, 0.23, 0)
        .ror(0.9, 0.9, 0.05, 22, '#efe3d2', 0, 0.25, 0);
    for (let i = 0; i < 12; i++) {
        const sd = i % 3,
            u = -2.4 + (i >> 2) * 1.6 + sd * 0.5,
            a = [Math.PI / 2, -Math.PI / 2, 0][sd],
            x = Math.sin(a) * 3.84 + Math.cos(a) * u,
            z = Math.cos(a) * 3.84 - Math.sin(a) * u;
        for (const [h, v] of [
            [0.55, (i % 5) * 0.5],
            [0.34, 0.9 + (i % 4) * 0.6],
        ])
            b.legg(new T.PlaneGeometry(0.1, h), GLO, x, 1.75, z, 0, a + Math.PI, v);
    }
    for (const [x, z, h] of [
        [-3.2, 3.2, 1.6],
        [3.2, 3.2, 1.3],
        [-3.3, -3.2, 1.2],
        [3.2, -3.2, 1.8],
    ]) {
        krystaller(b, x, z, h, 0.24, 0.2, Math.atan2(-x, -z), 0.1);
        krystaller(b, x * 0.88, z * 1.02, h * 0.6, 0.17, 0.25, x, 0.1);
        stolpe(ut, x, z, 0.4, 0, 1.4);
    }
    ut.lys.push([0, 2.2, 0]);
    // Veggene du støter i. Åpningen bak er 2,2 meter brei.
    for (const [x, z, l, d] of [
        [0, 4.45, 5, 0.6],
        [4.45, 0, 0.6, 5],
        [-4.45, 0, 0.6, 5],
        [-3.05, -4.45, 1.95, 0.6],
        [3.05, -4.45, 1.95, 0.6],
    ])
        vegg(ut, x, z, l, d, -2, H - 0.06);
    vegg(ut, 0, -4.45, 1.1, 0.6, 2.8, H - 0.06);
    for (const [x, z, l, d] of [
        [0, 3.02, 5, 2.02],
        [0, -3.02, 5, 2.02],
        [3.02, 0, 2.02, 1.05],
        [-3.02, 0, 2.02, 1.05],
    ])
        gulv(ut, x, z, l, d, H);
    gulv(ut, 0, 0, 3.9, 3.9, 0.17);
    ut.merker.push([0, H, 0]);
    ut.rom = { x: 0, z: 0, r: 3.95, tak: H - 0.6, dor: -1, ut: 5.2 };
    ut.kiste = [0, 0.18, 2.6, Math.PI];
    ut.fro = [3.7, H + 4.5, -3.7];
};
/** Hella oppå hvelvet, i fem skår med lys mellom. */
export const helleform = () => {
    const b = ny();
    b.boks(2.05, 0.05, 2.05, GLO, 0, -0.2, 0);
    const P: [number, number][][] = [
        [
            [-1.05, -1.05],
            [0.1, -1.05],
            [0.15, -0.15],
            [-1.05, 0.2],
        ],
        [
            [0.1, -1.05],
            [1.05, -1.05],
            [1.05, 0.05],
            [0.15, -0.15],
        ],
        [
            [-1.05, 0.2],
            [0.15, -0.15],
            [0.05, 1.05],
            [-1.05, 1.05],
        ],
        [
            [0.15, -0.15],
            [1.05, 0.05],
            [1.05, 1.05],
            [0.05, 1.05],
        ],
    ];
    P.forEach((q, i) => {
        const m = [0, 1].map((u) => q.reduce((a, p) => a + p[u], 0) / 4),
            f = new T.Shape(
                q.map(([x, z]) => new T.Vector2((x - m[0]) * 0.93, -(z - m[1]) * 0.93))
            );
        const g = new T.ExtrudeGeometry(f, {
            depth: 0.2,
            bevelEnabled: true,
            bevelSize: 0.04,
            bevelThickness: 0.04,
            bevelSegments: 1,
        });
        g.rotateX(-Math.PI / 2);
        b.mal(g, () => fg(['#b6abb8', '#c6bac0', '#a397ae', '#beb2b6'][i]), m[0], -0.24, m[1]);
    });
    return b.geo(0.2);
};
const LAGE: Record<Funnslag, (b: Bygg, ut: Ut) => void> = {
    taarn,
    steinring,
    molle,
    gaard,
    hultre,
    bue,
    svevestein,
    vrak,
    skjelett: beina(true),
    hvalbein: beina(false),
    helligsted,
    kilde,
    bronn,
    vogn,
    leir,
    sopper,
    varde,
    hengebru,
    krystall,
    iskjempe,
    damphull,
    obelisk,
    runeport,
    trehytte,
    fyr,
    dam,
    blomsterring,
    heller,
    klokker,
    ildskaaler,
    lyktemann,
    himmeloy,
    foss,
    rothule,
    hvelv,
};
const ferdige = new Map<Funnslag, Mal>();
/** Modellen og formene til ett slag. Lages første gang noen trenger den. */
export const malen = (slag: Funnslag): Mal => {
    let m = ferdige.get(slag);
    if (!m) {
        fro(slag.length * 31 + slag.charCodeAt(1));
        const b = ny(),
            ut = nyUt();
        LAGE[slag](b, ut);
        // Står det et tak rett over en vegg, går veggen helt opp til taket. Da kommer du over kanten.
        const h = new Hoyder();
        h.sett('m', { flater: ut.flater });
        for (const v of ut.vegger) {
            if (v.lav) continue;
            const y = h.stotte(v.x, v.z, (v.y1 ?? 0) + 1.2, 0);
            if (y !== null && v.y1 !== undefined && y > v.y1) v.y1 = y - 0.04;
        }
        ferdige.set(slag, (m = { ...ut, geo: b.geo(0.26), skallgeo: ut.skall?.geo(0.26) ?? null }));
    }
    return m;
};
export const harMal = (slag: Funnslag) => ferdige.has(slag);
/** Hjørnene samlet i små kuber: hvilken kube hvert hjørne ligger i, og midten og normalen til hver kube. */
const kuber = (p: ArrayLike<number>, m: ArrayLike<number>, celle: number) => {
    const n = p.length / 3,
        nr = new Map<number, number>(),
        sum: number[] = [],
        id = new Int32Array(n);
    for (let i = 0; i < n; i++) {
        const k =
            (Math.floor(p[i * 3] / celle) + 512) * 1048576 +
            (Math.floor(p[i * 3 + 1] / celle) + 512) * 1024 +
            Math.floor(p[i * 3 + 2] / celle) +
            512;
        let q = nr.get(k);
        if (q === undefined) nr.set(k, (q = sum.push(0, 0, 0, 0, 0, 0, 0) / 7 - 1));
        for (let u = 0; u < 3; u++) {
            sum[q * 7 + u] += p[i * 3 + u];
            sum[q * 7 + 3 + u] += m[i * 3 + u];
        }
        sum[q * 7 + 6]++;
        id[i] = q;
    }
    return { id, sum };
};
/**
 * Den samme formen med færre trekanter, til å se på avstand.
 * Hjørner i samme lille kube slås sammen, og trekanter som da blir borte, tas ut.
 * Lange, tynne ting som stolper får mindre kuber, så de ikke forsvinner.
 */
export const forenkle = (g: T.BufferGeometry, celle: number) => {
    const p = g.attributes.position.array,
        m = g.attributes.normal.array,
        c = g.attributes.color.array,
        t = g.attributes.tint.array,
        n = p.length / 9,
        nett = [kuber(p, m, celle), kuber(p, m, celle * 0.38)],
        P: number[] = [],
        C: number[] = [],
        N: number[] = [],
        S: number[] = [],
        sett = new Set<string>(),
        V = [new T.Vector3(), new T.Vector3(), new T.Vector3()],
        e = new T.Vector3(),
        f = new T.Vector3(),
        lang = (i: number, a: number, b: number) =>
            Math.hypot(
                p[i * 9 + a * 3] - p[i * 9 + b * 3],
                p[i * 9 + a * 3 + 1] - p[i * 9 + b * 3 + 1],
                p[i * 9 + a * 3 + 2] - p[i * 9 + b * 3 + 2]
            );
    for (let i = 0; i < n; i++) {
        for (const [k, { id, sum }] of nett.entries()) {
            const h = [id[i * 3], id[i * 3 + 1], id[i * 3 + 2]];
            if (h[0] === h[1] || h[1] === h[2] || h[0] === h[2]) {
                if (Math.max(lang(i, 0, 1), lang(i, 1, 2), lang(i, 0, 2)) < 1.3) break;
                continue;
            }
            const navn = k + [...h].sort((x, y) => x - y).join();
            if (sett.has(navn)) break;
            sett.add(navn);
            h.forEach((q, u) =>
                V[u].set(sum[q * 7], sum[q * 7 + 1], sum[q * 7 + 2]).divideScalar(sum[q * 7 + 6])
            );
            e.subVectors(V[1], V[0]).cross(f.subVectors(V[2], V[0])).normalize();
            h.forEach((q, u) => {
                // Der formen er rund, beholdes den myke normalen.
                f.set(sum[q * 7 + 3], sum[q * 7 + 4], sum[q * 7 + 5]).normalize();
                const w = f.dot(e) > 0.75 ? f : e,
                    o = i * 3 + u;
                P.push(V[u].x, V[u].y, V[u].z);
                N.push(w.x, w.y, w.z);
                C.push(c[o * 3], c[o * 3 + 1], c[o * 3 + 2]);
                S.push(t[o]);
            });
            break;
        }
    }
    const ut = new T.BufferGeometry();
    ut.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    ut.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    ut.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    ut.setAttribute('tint', new T.Float32BufferAttribute(S, 1));
    return ut;
};
/** De største formene tåler de største kubene. */
const GROV: Partial<Record<Funnslag, number>> = {
    hultre: 1.8,
    trehytte: 1.8,
    svevestein: 1.7,
    himmeloy: 2.4,
    foss: 2.6,
    rothule: 2.3,
    hvelv: 1.7,
    hengebru: 1.4,
    iskjempe: 1.4,
    bue: 1.4,
    sopper: 1.4,
};
const enkle = new Map<Funnslag, T.BufferGeometry>();
/** To former i én. */
const samlet = (a: T.BufferGeometry, b: T.BufferGeometry) => {
    const g = new T.BufferGeometry();
    for (const n of ['position', 'normal', 'color', 'tint', 'emne']) {
        if (!a.attributes[n] || !b.attributes[n]) continue;
        const [p, q] = [a.attributes[n], b.attributes[n]],
            l = new Float32Array(p.array.length + q.array.length);
        l.set(p.array);
        l.set(q.array, p.array.length);
        g.setAttribute(n, new T.BufferAttribute(l, p.itemSize));
    }
    return g;
};
export const enkelMal = (slag: Funnslag, celle: number) => {
    let g = enkle.get(slag);
    if (!g) {
        const { geo, skallgeo } = malen(slag),
            alt = skallgeo ? samlet(geo, skallgeo) : geo;
        // De største gjøres grovere til de er billige nok. Svake maskiner får enda færre trekanter.
        const maks = celle > 0.5 ? 6600 : 8400;
        let k = celle * (GROV[slag] ?? 1);
        g = forenkle(alt, k);
        for (let i = 0; i < 4 && g.attributes.position.count > maks; i++) {
            g.dispose();
            g = forenkle(alt, (k *= 1.25));
        }
        enkle.set(slag, g);
        if (skallgeo) alt.dispose();
    }
    return g;
};
/** Legger inn en modell som er laget i en annen tråd. */
export const leggInnMal = (slag: Funnslag, m: Mal, enkel: T.BufferGeometry) => {
    ferdige.set(slag, m);
    enkle.set(slag, enkel);
};
export const slettMaler = () => {
    for (const m of ferdige.values()) {
        m.geo.dispose();
        m.skallgeo?.dispose();
        m.roter?.geo.dispose();
    }
    for (const g of enkle.values()) g.dispose();
    ferdige.clear();
    enkle.clear();
};

/* ---------- det som er felles for alle stedene ---------- */
/** Kista: kassa for seg, lokket for seg, så det kan åpnes. Hengslene er i origo på lokket. */
export const kistekasse = () =>
    fro(2) &&
    ny()
        .fas(0.05)
        .boks(1.25, 0.6, 0.82, '!#ffffff', 0, 0.34, 0)
        .boks(1.33, 0.12, 0.9, '#e0a63c', 0, 0.08, 0)
        .boks(1.31, 0.09, 0.88, '#e0a63c', 0, 0.62, 0)
        .boks(0.13, 0.62, 0.9, '#e0a63c', -0.46, 0.34, 0)
        .boks(0.13, 0.62, 0.9, '#e0a63c', 0.46, 0.34, 0)
        .fas(0)
        .boks(1.1, 0.02, 0.68, GLO, 0, 0.645, 0)
        .geo(0.18);
export const kistelokk = () => {
    fro(2);
    const b = ny(),
        hel = new T.CylinderGeometry(0.41, 0.41, 1.25, 16, 1, false, 0, Math.PI);
    b.legg(hel, '!#ffffff', 0, 0, 0.41, 0, 0, 1.5708, [0.85, 1, 1]);
    for (const x of [-0.46, 0.46])
        b.legg(
            new T.CylinderGeometry(0.445, 0.445, 0.13, 16, 1, false, 0, Math.PI),
            '#e0a63c',
            x,
            0,
            0.41,
            0,
            0,
            1.5708,
            [0.86, 1, 1]
        );
    b.fas(0.04)
        .boks(1.31, 0.09, 0.88, '#e0a63c', 0, 0.02, 0.41)
        .boks(0.26, 0.3, 0.1, '#ffd36b', 0, 0, 0.86)
        .fas(0);
    b.kule(0.05, '#5b3a26', 0, 0.01, 0.92);
    return b.geo(0.1);
};
/** Lysfrøet: en liten spire med et lysende hjerte. */
export const lysfro = () =>
    fro(6) &&
    ny()
        .legg(new T.SphereGeometry(0.2, 14, 10), GLO, 0, 0, 0, 0, 0, 0, [1, 1.25, 1])
        .legg(
            new T.SphereGeometry(0.21, 12, 6, 0, TAU, 0, 1.1),
            '#7fc95a',
            0,
            0.02,
            0,
            0,
            0,
            0,
            [1.06, 1.28, 1.06]
        )
        .ror(0.02, 0.03, 0.2, 5, '#5f9a43', 0, 0.34, 0)
        .kule(0.13, '#a5dc6a', 0.12, 0.45, 0, 0, 0, 0.6, [1.2, 0.3, 0.7], 1)
        .kule(0.13, '#8fd05c', -0.12, 0.45, 0, 0, 0, -0.6, [1.2, 0.3, 0.7], 1)
        .geo(0);
/** De myke byggesteinene, til de andre modellene i naturen. */
export { fg, glodende, medMose, ny as myk, paa, slange, stang, steinen, toner };
export type { Bygg as MykBygg, P3 };
