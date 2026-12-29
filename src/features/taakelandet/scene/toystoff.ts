// Alt som henger og blafrer: flagg, bannere, vimpler, snorer og klesvask. Ett tegnekall.

import * as T from 'three';
import { felles, stoff } from './bygg';
import { stilfarge } from './stil';

type P3 = [number, number, number];
const F = new T.Color(),
    A = new T.Vector3(),
    B = new T.Vector3(),
    C = new T.Vector3();

export class Toystoff {
    private p: number[] = [];
    private n: number[] = [];
    private c: number[] = [];
    private s: number[] = [];

    private flate(a: P3, b: P3, c: P3, sa: number, sb: number, sc: number, farge: string) {
        A.set(...a);
        B.set(...b).sub(A);
        C.set(...c).sub(A);
        B.cross(C).normalize();
        F.set(stilfarge(farge));
        for (const [q, s] of [
            [a, sa],
            [b, sb],
            [c, sc],
        ] as [P3, number][]) {
            this.p.push(...q);
            this.n.push(B.x, B.y, B.z);
            this.c.push(F.r, F.g, F.b);
            this.s.push(s);
        }
    }
    /** Et rutenett av tøy. `f(u, v)` gir plassen, `slakk(u, v)` hvor fritt det henger, 0 til 1. */
    duk(
        nu: number,
        nv: number,
        f: (u: number, v: number) => P3,
        slakk: (u: number, v: number) => number,
        farge: (u: number, v: number) => string
    ) {
        for (let i = 0; i < nu; i++)
            for (let j = 0; j < nv; j++) {
                const u0 = i / nu,
                    u1 = (i + 1) / nu,
                    v0 = j / nv,
                    v1 = (j + 1) / nv,
                    a = f(u0, v0),
                    b = f(u1, v0),
                    c = f(u1, v1),
                    d = f(u0, v1),
                    g = farge((u0 + u1) / 2, (v0 + v1) / 2);
                this.flate(a, d, c, slakk(u0, v0), slakk(u0, v1), slakk(u1, v1), g);
                this.flate(a, c, b, slakk(u0, v0), slakk(u1, v1), slakk(u1, v0), g);
            }
    }
    /** Et flagg på en stang. Vinden kommer alltid fra vest. */
    flagg(x: number, y: number, z: number, l: number, h: number, f: string, f2 = '#fff4dc') {
        this.duk(
            6,
            3,
            (u, v) => [
                x + u * l * 0.95,
                y - v * h * (1 - u * 0.12) - u * u * h * 0.1,
                z + u * l * 0.3,
            ],
            (u) => u,
            (_, v) => (v > 0.34 && v < 0.67 ? f2 : f)
        );
    }
    /** Et banner som henger ned foran en vegg. `r` er veien det vender. */
    banner(
        x: number,
        y: number,
        z: number,
        r: number,
        b: number,
        h: number,
        f: string,
        f2: string
    ) {
        const co = Math.cos(r),
            si = Math.sin(r);
        this.duk(
            4,
            6,
            (u, v) => {
                // To tunger nederst.
                const t = v === 1 ? -0.16 * h * (1 - Math.abs(((u * 2) % 1) - 0.5) * 2) : 0,
                    d = (u - 0.5) * b;
                return [x + d * co, y - v * h * 0.86 + t, z - d * si];
            },
            (_, v) => v * 0.55,
            (u, v) =>
                Math.abs(u - 0.5) > 0.3 || v < 0.12 ? f2 : Math.abs(v - 0.45) < 0.12 ? f2 : f
        );
    }
    private snorbit(a: P3, b: P3, t: number, f: string) {
        this.flate([a[0], a[1] + t, a[2]], [b[0], b[1] + t, b[2]], b, 0, 0, 0, f);
        this.flate([a[0], a[1] + t, a[2]], b, a, 0, 0, 0, f);
    }
    /** En snor som henger mellom to punkter, med noe på. `ting(p, i)` får plassen og retningen. */
    snor(
        a: P3,
        b: P3,
        sig: number,
        n: number,
        ting: (p: P3, i: number, r: number) => void,
        fra = 1,
        til = n - 1
    ) {
        const plass = (t: number): P3 => [
                a[0] + (b[0] - a[0]) * t,
                a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sig,
                a[2] + (b[2] - a[2]) * t,
            ],
            r = Math.atan2(b[0] - a[0], b[2] - a[2]);
        for (let i = 0; i < n; i++)
            this.snorbit(plass(i / n), plass((i + 1) / n), 0.035, '#6b4a35');
        for (let i = fra; i <= til; i++) ting(plass(i / n), i, r);
    }
    vimpler(a: P3, b: P3, sig: number, n: number, farger: string[], str = 0.42) {
        this.snor(a, b, sig, n, ([x, y, z], i, r) => {
            const dx = Math.sin(r) * str * 0.46,
                dz = Math.cos(r) * str * 0.46;
            this.flate(
                [x - dx, y, z - dz],
                [x, y - str * 1.25, z],
                [x + dx, y, z + dz],
                0,
                0.42,
                0,
                farger[i % farger.length]
            );
        });
    }
    /** Klær til tørk: laken, skjorter, bukser og sokker. */
    vask(a: P3, b: P3, n: number, farger: string[], fro: number) {
        this.snor(a, b, 0.4, n, ([x, y, z], i, r) => {
            const k = (i * 7 + fro) % 4,
                f = farger[(i * 3 + fro) % farger.length],
                s = Math.sin(r),
                c = Math.cos(r),
                bit = (b0: number, b1: number, h0: number, h1: number, g = f) =>
                    this.duk(
                        2,
                        3,
                        (u, v) => {
                            const d = b0 + (b1 - b0) * u;
                            return [x + s * d, y - h0 - (h1 - h0) * v, z + c * d];
                        },
                        (_, v) => (h0 + (h1 - h0) * v) * 0.5,
                        () => g
                    );
            if (k === 0) bit(-0.5, 0.5, 0, 1.25);
            else if (k === 1) {
                bit(-0.26, 0.26, 0, 0.85);
                bit(-0.52, -0.26, 0.02, 0.32);
                bit(0.26, 0.52, 0.02, 0.32);
            } else if (k === 2) {
                bit(-0.24, 0.24, 0, 0.25);
                bit(-0.24, -0.03, 0.25, 0.95);
                bit(0.03, 0.24, 0.25, 0.95);
            } else for (const d of [-0.24, 0.05]) bit(d, d + 0.15, 0, 0.42);
        });
    }
    /** Lager én form av alt. */
    lag() {
        const g = new T.BufferGeometry(),
            a = (l: number[], n: number) => new T.Float32BufferAttribute(l, n);
        g.setAttribute('position', a(this.p, 3));
        g.setAttribute('normal', a(this.n, 3));
        g.setAttribute('color', a(this.c, 3));
        g.setAttribute('tint', a(new Array(this.s.length).fill(0), 1));
        g.setAttribute('slakk', a(this.s, 1));
        this.p = this.n = this.c = this.s = [];
        return g;
    }
}
/** Stoffet til alt tøy. Det blafrer på langs av sin egen flate, mest der det henger løst. */
export const blafrestoff = () => {
    const m = stoff({ side: T.DoubleSide }, 'fast', 0),
        vanlig = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
        vanlig.call(m, s, r);
        s.uniforms.vindU = felles.vind;
        s.vertexShader =
            'attribute float slakk;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
 float tak = position.x * .37 + position.z * .29 + position.y * .8;
 float blaf = sin(tidU * 3.4 + tak - slakk * 3.6) * .42 + sin(tidU * 5.9 + tak * 2.3 - slakk * 5.) * .16 + .12;
 transformed += normal * slakk * blaf * (.55 + .45 * vindU);`
            );
    };
    m.customProgramCacheKey = () => 'taake-blafre';
    return m;
};
