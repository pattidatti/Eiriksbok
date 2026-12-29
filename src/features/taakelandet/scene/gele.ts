// Myke, levende former av klumper som flyter i hverandre: kropper uten skjøter.
// Hver klump hører til et bein i skjelettet. Der to klumper møtes, deler huden seg mellom beina deres,
// så alt bøyer seg mykt når skapningen går.

import * as T from 'three';

type P3 = [number, number, number];
/** En pølse fra `a` til `b` som er `ra` tykk i den ene enden og `rb` i den andre. `s` klemmer den flat. */
export type Klump = {
    a: P3;
    b?: P3;
    ra: number;
    rb?: number;
    bein: number;
    /** Nummeret på fargen, som `farge` får blandet. */
    f?: number;
    s?: P3;
};
export type Geleform = {
    klumper: Klump[];
    /** Størrelsen på rutene huden lages av, i meter. Små ruter gir fin hud og mange trekanter. */
    celle: number;
    /** Hvor mye klumpene flyter i hverandre, i meter. */
    myk: number;
    /** Bulker og riller i huden, i meter ut (pluss) eller inn (minus). */
    ujevn?: (x: number, y: number, z: number) => number;
    /** Fargen i et punkt. `andel` er hvor mye av hver farge klumpene rundt gir, og `ny` er hvor mye huden vender opp. */
    farge: (x: number, y: number, z: number, ny: number, andel: number[]) => T.Color;
    farger: number;
};
export type Deler = {
    p: number[];
    n: number[];
    c: number[];
    t: number[];
    /** Opptil to bein for hvert hjørne, og hvor mye hvert av dem drar. */
    si: number[];
    sw: number[];
};
export const nyeDeler = (): Deler => ({ p: [], n: [], c: [], t: [], si: [], sw: [] });

/** Lager huden rundt klumpene og legger den i `ut`. */
export const gele = (o: Geleform, ut: Deler) => {
    const { celle: h, klumper, myk } = o,
        k = 2.2 / myk,
        // Så langt utenfor en klump merkes den fortsatt.
        rekke = myk * 1.9,
        lav = [1e9, 1e9, 1e9],
        hoy = [-1e9, -1e9, -1e9];
    for (const q of klumper)
        for (const [e, r] of [
            [q.a, q.ra],
            [q.b ?? q.a, q.rb ?? q.ra],
        ] as const)
            for (let i = 0; i < 3; i++) {
                const m = r * (q.s?.[i] ?? 1) + rekke;
                lav[i] = Math.min(lav[i], e[i] - m);
                hoy[i] = Math.max(hoy[i], e[i] + m);
            }
    const nx = Math.ceil((hoy[0] - lav[0]) / h) + 2,
        ny = Math.ceil((hoy[1] - lav[1]) / h) + 2,
        nz = Math.ceil((hoy[2] - lav[2]) / h) + 2,
        N = nx * ny * nz,
        sum = new Float32Array(N),
        // De to sterkeste klumpene i hvert punkt.
        en = new Int16Array(N).fill(-1),
        to = new Int16Array(N).fill(-1),
        sEn = new Float32Array(N),
        sTo = new Float32Array(N);
    klumper.forEach((q, nr) => {
        const b = q.b ?? q.a,
            rb = q.rb ?? q.ra,
            s = q.s ?? [1, 1, 1],
            minst = Math.min(...s),
            fra = [0, 0, 0],
            til = [0, 0, 0];
        for (let i = 0; i < 3; i++) {
            const m = Math.max(q.ra, rb) * s[i] + rekke;
            fra[i] = Math.max(0, Math.floor((Math.min(q.a[i], b[i]) - m - lav[i]) / h));
            til[i] = Math.min(
                [nx, ny, nz][i] - 1,
                Math.ceil((Math.max(q.a[i], b[i]) + m - lav[i]) / h)
            );
        }
        const [mx, my, mz] = [0, 1, 2].map((i) => (q.a[i] + b[i]) / 2),
            [ax, ay, az] = [(q.a[0] - mx) / s[0], (q.a[1] - my) / s[1], (q.a[2] - mz) / s[2]],
            [dx, dy, dz] = [
                (b[0] - mx) / s[0] - ax,
                (b[1] - my) / s[1] - ay,
                (b[2] - mz) / s[2] - az,
            ],
            l2 = dx * dx + dy * dy + dz * dz || 1;
        for (let j = fra[1]; j <= til[1]; j++)
            for (let l = fra[2]; l <= til[2]; l++)
                for (let i = fra[0]; i <= til[0]; i++) {
                    const x = (lav[0] + i * h - mx) / s[0] - ax,
                        y = (lav[1] + j * h - my) / s[1] - ay,
                        z = (lav[2] + l * h - mz) / s[2] - az,
                        t = Math.max(0, Math.min(1, (x * dx + y * dy + z * dz) / l2)),
                        d =
                            (Math.hypot(x - dx * t, y - dy * t, z - dz * t) -
                                q.ra -
                                (rb - q.ra) * t) *
                            minst;
                    if (d > rekke) continue;
                    const v = Math.exp(-k * d),
                        c = i + nx * (l + nz * j);
                    sum[c] += v;
                    if (v > sEn[c]) {
                        // Hører de to til det samme beinet, teller de som én.
                        if (en[c] >= 0 && klumper[en[c]].bein !== q.bein) {
                            to[c] = en[c];
                            sTo[c] = sEn[c];
                        }
                        en[c] = nr;
                        sEn[c] = v;
                    } else if (v > sTo[c] && klumper[en[c]].bein !== q.bein) {
                        to[c] = nr;
                        sTo[c] = v;
                    }
                }
    });
    const f = new Float32Array(N);
    for (let c = 0; c < N; c++) f[c] = sum[c] > 0 ? -Math.log(sum[c]) / k : rekke;
    if (o.ujevn)
        for (let j = 0, c = 0; j < ny; j++)
            for (let l = 0; l < nz; l++)
                for (let i = 0; i < nx; i++, c++)
                    if (Math.abs(f[c]) < h * 3)
                        f[c] -= o.ujevn(lav[0] + i * h, lav[1] + j * h, lav[2] + l * h);
    // Ett hjørne i hver rute der huden går gjennom, midt mellom der den krysser kantene.
    const hj = new Int32Array(N).fill(-1),
        P: number[] = [],
        G: number[] = [],
        R: number[] = [],
        sy = nx * nz;
    for (let j = 0; j < ny - 1; j++)
        for (let l = 0; l < nz - 1; l++)
            for (let i = 0; i < nx - 1; i++) {
                const c = i + nx * (l + nz * j);
                let x = 0,
                    y = 0,
                    z = 0,
                    n = 0;
                const g = (a: number, b: number, c_: number) => f[c + a + b * sy + c_ * nx];
                let inne = 0;
                for (let q = 0; q < 8; q++) if (g(q & 1, (q >> 1) & 1, q >> 2) < 0) inne++;
                if (!inne || inne === 8) continue;
                for (let a = 0; a < 2; a++)
                    for (let b = 0; b < 2; b++) {
                        const [u0, u1] = [g(0, a, b), g(1, a, b)],
                            [v0, v1] = [g(a, 0, b), g(a, 1, b)],
                            [w0, w1] = [g(a, b, 0), g(a, b, 1)];
                        if (u0 < 0 !== u1 < 0) {
                            x += u0 / (u0 - u1);
                            y += a;
                            z += b;
                            n++;
                        }
                        if (v0 < 0 !== v1 < 0) {
                            x += a;
                            y += v0 / (v0 - v1);
                            z += b;
                            n++;
                        }
                        if (w0 < 0 !== w1 < 0) {
                            x += a;
                            y += b;
                            z += w0 / (w0 - w1);
                            n++;
                        }
                    }
                hj[c] = P.length / 3;
                P.push(
                    lav[0] + (i + x / n) * h,
                    lav[1] + (j + y / n) * h,
                    lav[2] + (l + z / n) * h
                );
                // Huden kan gå gjennom en rute der det ene hjørnet er for langt unna alle klumpene. Da hører
                // den ikke til noe bein, og trekanten strekkes helt ned til føttene. Bruk det nærmeste hjørnet.
                let naer = c;
                for (let q = 1; !sEn[c] && q < 8; q++) {
                    const v = c + (q & 1) + ((q >> 1) & 1) * sy + (q >> 2) * nx;
                    if (sEn[v] > sEn[naer]) naer = v;
                }
                R.push(naer);
                // Normalen er retningen ut av formen.
                let [gx, gy, gz] = [0, 0, 0];
                for (let a = 0; a < 2; a++)
                    for (let b = 0; b < 2; b++) {
                        gx += g(1, a, b) - g(0, a, b);
                        gy += g(a, 1, b) - g(a, 0, b);
                        gz += g(a, b, 1) - g(a, b, 0);
                    }
                const m = Math.hypot(gx, gy, gz) || 1;
                G.push(gx / m, gy / m, gz / m);
            }
    const C = new Float32Array(P.length),
        andel: number[] = Array(o.farger).fill(0);
    for (let q = 0; q < R.length; q++) {
        const c = R[q],
            a = sEn[c],
            b = sTo[c],
            s = a + b || 1;
        andel.fill(0);
        if (en[c] >= 0) andel[klumper[en[c]].f ?? 0] += a / s;
        if (to[c] >= 0) andel[klumper[to[c]].f ?? 0] += b / s;
        const w = o.farge(P[q * 3], P[q * 3 + 1], P[q * 3 + 2], G[q * 3 + 1], andel);
        C[q * 3] = w.r;
        C[q * 3 + 1] = w.g;
        C[q * 3 + 2] = w.b;
    }
    const tri = (a: number, b: number, c: number) => {
        for (const q of [a, b, c]) {
            for (let u = 0; u < 3; u++) {
                ut.p.push(P[q * 3 + u]);
                ut.n.push(G[q * 3 + u]);
                ut.c.push(C[q * 3 + u]);
            }
            ut.t.push(0);
            const r = R[q],
                s = sEn[r] + sTo[r] || 1;
            ut.si.push(klumper[Math.max(0, en[r])].bein, to[r] >= 0 ? klumper[to[r]].bein : 0);
            ut.sw.push(sEn[r] / s, to[r] >= 0 ? sTo[r] / s : 0);
        }
    };
    for (let j = 1; j < ny - 1; j++)
        for (let l = 1; l < nz - 1; l++)
            for (let i = 1; i < nx - 1; i++) {
                const c = i + nx * (l + nz * j),
                    inn = f[c] < 0;
                // For hver kant huden krysser: en firkant mellom de fire rutene rundt kanten.
                for (const [ut_, u, v] of [
                    [1, sy, nx],
                    [sy, nx, 1],
                    [nx, 1, sy],
                ]) {
                    if (f[c + ut_] < 0 === inn) continue;
                    const [a, b, d, e] = [hj[c - u - v], hj[c - v], hj[c], hj[c - u]];
                    if (a < 0 || b < 0 || d < 0 || e < 0) continue;
                    if (inn) {
                        tri(a, b, d);
                        tri(a, d, e);
                    } else {
                        tri(a, d, b);
                        tri(a, e, d);
                    }
                }
            }
    return ut;
};

/** Legger en ferdig, stiv del til beinet den sitter på. */
export const stiv = (g: T.BufferGeometry, bein: number, ut: Deler) => {
    const n = g.attributes.position.count;
    for (const v of g.attributes.position.array) ut.p.push(v);
    for (const v of g.attributes.normal.array) ut.n.push(v);
    for (const v of g.attributes.color.array) ut.c.push(v);
    for (const v of g.attributes.tint.array) ut.t.push(v);
    for (let i = 0; i < n; i++) {
        ut.si.push(bein, 0);
        ut.sw.push(1, 0);
    }
    g.dispose();
    return ut;
};
export const skinngeo = (d: Deler) => {
    const g = new T.BufferGeometry(),
        n = d.t.length,
        si = new Uint8Array(n * 4),
        sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
        si[i * 4] = d.si[i * 2];
        si[i * 4 + 1] = d.si[i * 2 + 1];
        sw[i * 4] = d.sw[i * 2];
        sw[i * 4 + 1] = d.sw[i * 2 + 1];
    }
    g.setAttribute('position', new T.Float32BufferAttribute(d.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(d.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(d.c, 3));
    g.setAttribute('tint', new T.Float32BufferAttribute(d.t, 1));
    g.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
    return g;
};
