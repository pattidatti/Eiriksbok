// Jordene slik de ser ut: fargene på åkrene, steingjerdene mellom dem og ballene på de slåtte jordene.
// Fargene ligger i ett lite bilde som bakken slår opp i. Da er de skarpe også fra lufta, uansett hvor
// grov bakken er, og de koster nesten ingenting på en svak maskin.

import * as T from 'three';
import { bakke } from '../regler/kart';
import {
    JORDRAND,
    dyrkbart,
    jordVed,
    jordalt,
    nyJord,
    type Gjerdebit,
    type Vokster,
} from '../regler/jorder';
import { bland, jevn, rutetall, stoy } from '../regler/tall';
import type { Teig } from '../regler/teig';
import { Mange, fro, ny, stoff, tilf } from './bygg';
import type { Former } from '../regler/flater';
import { stilfarge } from './stil';
import { berg, mosete, nyv } from './vekster';

/** Fargene på hvert slag: selve åkeren og stripene i den, og hvor brede stripene er i meter. */
const FARGE: Record<Vokster, [akrer: string, stripe: string, bred: number]> = {
    korn: ['#e2b148', '#c9953a', 5.2],
    havre: ['#d2cd85', '#b9b56c', 5.2],
    raps: ['#ecd449', '#d3bd3c', 5.2],
    lavendel: ['#9a86d6', '#6f8f5c', 4.6],
    klover: ['#dd8fae', '#8fb05e', 9],
    bar: ['#3f8450', '#86a856', 5],
    ployd: ['#8d5f43', '#754a36', 4.6],
    slaatt: ['#b3cc6c', '#90b557', 7.5],
    hage: ['#7fb552', '#6ba348', 7.2],
};
const TO = Object.fromEntries(
    Object.entries(FARGE).map(([k, [a, b, bred]]) => {
        const f = [a, b].map((h) => new T.Color(stilfarge(h)));
        return [k, { f: f.map((q) => [q.r, q.g, q.b]), bred }];
    })
) as Record<Vokster, { f: number[][]; bred: number }>;
/** Åkeren `jordfarge` sist ble spurt om. */
export const J = { ...nyJord(), /** 0 er selve raden, og 1 er stripa mellom to rader. */ rad: 0 };
/** Fargen på åkeren i punktet, i `ut`. Svarer med hvor mye av bakken den dekker, 0-1. */
export const jordfarge = (x: number, z: number, ut: number[]) => {
    if (x * x + z * z > JORDRAND * JORDRAND) return 0;
    // Det raskeste spørsmålet først. Det meste av landet er ikke åker.
    const god = dyrkbart(x, z);
    if (god < 0.02) return 0;
    jordVed(x, z, J);
    const { lapp, kant } = J;
    if (!lapp.slag || kant < 0.7) return 0;
    const t = god * jevn(kant, 0.7, 2.1);
    if (t < 0.02) return 0;
    const { f, bred } = TO[lapp.slag],
        // Radene bukter seg litt, som om noen har kjørt dem med hest.
        paa = x * Math.cos(lapp.r) - z * Math.sin(lapp.r) + 1.6 * stoy(x / 34, z / 34 + 7),
        // Langs kanten går den siste runden rundt hele åkeren.
        rad = kant < bred ? 0 : jevn(Math.abs(((((paa / bred) % 1) + 1) % 1) - 0.5), 0.18, 0.32),
        flekk =
            1 +
            0.17 * stoy(x / 19 + lapp.nr, z / 19) +
            0.08 * (rutetall(lapp.nr & 255, 3, 4) - 0.5);
    J.rad = rad;
    for (let k = 0; k < 3; k++) ut[k] = bland(f[0][k], f[1][k], rad) * flekk;
    return t;
};

/** Så mange punkter er det langs siden av bildet. */
const PUNKT = 460;
let bilde: T.DataTexture | null = null;
/** Bildet av alle jordene. Den fjerde kanalen er hvor mye av bakken åkeren dekker. */
export const jordbilde = () => {
    if (bilde) return bilde;
    const d = new Uint8Array(PUNKT * PUNKT * 4),
        f = [0, 0, 0],
        c = new T.Color(),
        m = (JORDRAND * 2) / PUNKT;
    for (let j = 0; j < PUNKT; j++)
        for (let i = 0; i < PUNKT; i++) {
            const t = jordfarge((i + 0.5) * m - JORDRAND, (j + 0.5) * m - JORDRAND, f);
            if (!t) continue;
            const o = (j * PUNKT + i) * 4;
            c.setRGB(f[0], f[1], f[2]).convertLinearToSRGB();
            d[o] = Math.min(255, c.r * 255);
            d[o + 1] = Math.min(255, c.g * 255);
            d[o + 2] = Math.min(255, c.b * 255);
            d[o + 3] = t * 255;
        }
    // Fargen må rekke litt utenfor åkeren, ellers blir kanten mørk.
    for (const [di, dj] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
    ])
        for (let j = 1; j < PUNKT - 1; j++)
            for (let i = 1; i < PUNKT - 1; i++) {
                const o = (j * PUNKT + i) * 4,
                    n = o + (dj * PUNKT + di) * 4;
                if (!d[o + 3] && !d[o + 1] && d[n + 3]) d.copyWithin(o, n, n + 3);
            }
    bilde = new T.DataTexture(d, PUNKT, PUNKT, T.RGBAFormat);
    bilde.colorSpace = T.SRGBColorSpace;
    bilde.magFilter = T.LinearFilter;
    bilde.minFilter = T.LinearMipmapLinearFilter;
    bilde.generateMipmaps = true;
    bilde.needsUpdate = true;
    return bilde;
};
/** Det bakken trenger for å tegne jordene. `f` er navnet på fargen som skal males over. */
export const JORDHODE = 'uniform sampler2D jordT;\n';
export const jordmaling = (f: string, stoyR: string) => `
 vec2 jordP = vVerden.xz * ${(1 / (JORDRAND * 2)).toFixed(7)} + .5;
 if (max(abs(jordP.x - .5), abs(jordP.y - .5)) < .499) {
  vec4 jordF = textureGrad(jordT, jordP, dFdx(vSyn.xz) * ${(1 / (JORDRAND * 2)).toFixed(7)}, dFdy(vSyn.xz) * ${(1 / (JORDRAND * 2)).toFixed(7)});
  // Der det vokser blomster, er bakken grønn når du står på den. Fargen kommer fra blomstene selv.
  jordF.a *= 1. - .93 * smoothstep(.0, .12, jordF.b - jordF.g) * smoothstep(46., 12., length(vSyn));
  ${f} = mix(${f}, jordF.rgb * (.84 + .32 * ${stoyR}), jordF.a);
 }`;

/* ---------- modellene ---------- */
/** Tre meter steingjerde. Enkelt langt borte: en rygg med ujevn topp. */
const enkeltGjerde = () => {
    fro(911);
    const p: number[] = [],
        N = 4,
        topp = Array.from({ length: N + 1 }, () => 0.7 + tilf() * 0.24),
        ute = Array.from({ length: N + 1 }, () => 0.36 + tilf() * 0.1),
        pkt = (i: number, k: number) => {
            const z = (i / N - 0.5) * 3.06;
            return k === 0
                ? [-ute[i], -0.5, z]
                : k === 1
                  ? [-0.2, topp[i], z]
                  : k === 2
                    ? [0.2, topp[i] - 0.04, z]
                    : [ute[i], -0.5, z];
        };
    for (let i = 0; i < N; i++)
        for (let k = 0; k < 3; k++) {
            const [a, b, c, e] = [pkt(i, k), pkt(i + 1, k), pkt(i + 1, k + 1), pkt(i, k + 1)];
            p.push(...a, ...b, ...c, ...a, ...c, ...e);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    return ny()
        .legg(g, (x, y, z) => {
            const n = rutetall(Math.round(z * 2.4), Math.round(y * 3 + x * 2), 12);
            return y > 0.68 && n < 0.4
                ? '#8aa356'
                : ['#a7a0a8', '#8d8794', '#b9b1b2'][Math.floor(n * 3)];
        })
        .geo();
};
/** Nær deg ser du steinene, lagt oppå hverandre for hånd, med mose på toppen. */
const fintGjerde = () => {
    fro(912);
    const b = ny(),
        v = nyv(),
        f = mosete('#aaa4ae', '#7f7988', 0.84);
    for (const [y, n, s] of [
        [0.1, 5, 0.42],
        [0.5, 5, 0.33],
        [0.82, 6, 0.22],
    ])
        for (let i = 0; i < n; i++) {
            const z = ((i + 0.5 + (y > 0.3 && y < 0.6 ? 0.5 : 0)) / n - 0.5) * 3;
            berg(
                b,
                s * (0.86 + tilf() * 0.3),
                [(tilf() - 0.5) * 0.14, y, z],
                [0.92, 0.78, 1.12],
                f,
                y > 0.3 ? 1 : 0,
                6
            );
        }
    return v.fast(b, 0.4).geo();
};
/** En rund ball med høy, rullet lag på lag. Den ligger på siden, og du kan stå på den. */
const ball = (hoy: boolean) => {
    const R = 0.78,
        side = [
            [0.02, 0.6],
            ...(hoy ? [0.2, 0.36, 0.52].map((r, i) => [r, i % 2 ? 0.6 : 0.64]) : []),
            [R - 0.05, 0.6],
            [R, 0.5],
        ],
        profil = [...side.map(([r, y]) => [r, -y]), ...side.reverse()],
        g = new T.LatheGeometry(
            profil.map(([r, y]) => new T.Vector2(r, y)),
            hoy ? 18 : 9
        );
    g.rotateZ(Math.PI / 2);
    return ny()
        .legg(
            g,
            (x, y0, z) => {
                const y = y0 + 0.06,
                    r = Math.hypot(y - R, z);
                if (Math.abs(x) > 0.55) return Math.floor(r / 0.17) % 2 ? '#c99f46' : '#e6c76f';
                return ['#e0bc5e', '#d3ad50', '#e8c86c'][
                    Math.floor(Math.atan2(y - R, z) * 5 + 40) % 3
                ];
            },
            0,
            R - 0.06,
            0
        )
        .geo();
};

const M = new T.Matrix4(),
    P = new T.Vector3(),
    Q = new T.Quaternion(),
    E = new T.Euler(0, 0, 0, 'YXZ'),
    S = new T.Vector3(1, 1, 1);
type Ting = { b: Gjerdebit; m: number[]; y: number; stig: number; ball: boolean };
/** Så nær må du være for å se hver enkelt stein i gjerdet. */
const NAER = 34;
export class Jordene {
    private ting: Ting[] = [];
    private gjerde: Mange;
    private fint: Mange | null = null;
    private baller: Mange;
    private bort = new Set<Ting>();
    private ny = true;
    private x = 1e9;
    private z = 1e9;
    private sjekk = 0;
    /** Tomtene til elevene. Der står det ingen gjerder i veien. */
    teiger: (() => Teig[]) | null = null;
    private antall = -1;

    constructor(til: T.Object3D, hoy: boolean) {
        const { gjerder, baller } = jordalt(),
            mat = stoff();
        for (const [l, ball_] of [
            [gjerder, false],
            [baller, true],
        ] as const)
            for (const b of l) {
                const [x, z, r, lengde] = b,
                    dx = (Math.sin(r) * lengde) / 2,
                    dz = (Math.cos(r) * lengde) / 2,
                    a = bakke(x - dx, z - dz),
                    c = bakke(x + dx, z + dz),
                    y = (a + c) / 2;
                E.set(ball_ ? 0 : -Math.atan2(c - a, lengde), r, 0);
                M.compose(P.set(x, y - 0.03, z), Q.setFromEuler(E), S);
                this.ting.push({ b, m: M.toArray(), y, stig: c - a, ball: ball_ });
            }
        this.gjerde = new Mange(til, enkeltGjerde(), gjerder.length, mat).faste();
        this.gjerde.m.name = 'gjerde';
        if (hoy) this.fint = new Mange(til, fintGjerde(), 60, mat).faste();
        this.baller = new Mange(til, ball(hoy), baller.length, mat).faste();
        this.baller.m.name = 'baller';
    }
    /** Noe skal stå her for godt. Da må gjerdet vike. */
    rydd(x: number, z: number, d: number) {
        for (const t of this.ting)
            if (!this.bort.has(t) && Math.hypot(t.b[0] - x, t.b[1] - z) < d + 1.7) {
                this.bort.add(t);
                this.ny = true;
            }
    }
    /** Svarer true når formene du kan stå på, må legges på nytt. */
    oppdater(x: number, z: number, naa: number) {
        if (naa - this.sjekk > 1500 || naa < this.sjekk) {
            this.sjekk = naa;
            const t = this.teiger?.() ?? [];
            if (t.length !== this.antall) {
                this.antall = t.length;
                for (const q of t)
                    if (Math.hypot(q.x, q.z) < JORDRAND + 40) this.rydd(q.x, q.z, 25);
            }
        }
        const endret = this.ny;
        if (endret || Math.hypot(x - this.x, z - this.z) > 5) {
            this.ny = false;
            this.x = x;
            this.z = z;
            for (const q of [this.gjerde, this.fint, this.baller]) q?.tom();
            for (const t of this.ting) {
                if (this.bort.has(t)) continue;
                const naer = Math.hypot(t.b[0] - x, t.b[1] - z) < NAER,
                    m = t.ball ? this.baller : naer && this.fint ? this.fint : this.gjerde;
                if (m.m.count < m.maks) m.leggMange(new Float32Array(t.m));
            }
            for (const q of [this.gjerde, this.fint, this.baller]) q?.ferdig();
        }
        return endret;
    }
    /** Det du kan stå på og går rundt i ei rute. */
    former(i: number, j: number, rute: number, ut: Required<Former>) {
        for (const t of this.ting) {
            const [x, z, r, l] = t.b;
            if (Math.floor(x / rute) !== i || Math.floor(z / rute) !== j || this.bort.has(t))
                continue;
            const topp = t.ball ? 1.42 : 0.8,
                hl = t.ball ? 0.62 : 0.3,
                hb = t.ball ? 0.62 : l / 2;
            ut.flater.push({
                x,
                z,
                r,
                hl: hl + 0.05,
                hb,
                y: t.y - t.stig / 2 + topp,
                stig: t.ball ? 0 : t.stig,
            });
            ut.vegger.push({ x, z, r, hl, hb, y0: t.y - 2, y1: t.y + topp - 0.12 });
        }
    }
    dispose() {
        for (const q of [this.gjerde, this.fint, this.baller]) q?.m.geometry.dispose();
    }
}
