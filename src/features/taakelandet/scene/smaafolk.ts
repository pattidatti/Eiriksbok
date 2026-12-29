// Kroppen til dem du ser på litt avstand, bygd for hånd med så få trekanter som mulig. En maskin som bare slår
// sammen hjørner, gjør øyne til hvite prikker og sko til spisser. Her er det som gjør en figur til et menneske, med.

import * as T from 'three';
import { ny, type Bygg, type Farge } from './bygg';
import { hodeform } from './folkdeler';

const LAER = '#7a5136',
    LAER2 = '#5c3b28',
    MANSJETT = '#c79a6a',
    GULL = '#f2c04e',
    LIN = '#f6e9c8',
    HUD = '!#ffffff',
    MORK = '#2c1e22';

/** Et rør med `n` sider. `profil` er [radius, høyde] nedenfra og opp. */
const ror = (b: Bygg, n: number, f: Farge, ...profil: [number, number][]) =>
    b.legg(
        new T.LatheGeometry(
            profil.map(([r, y]) => new T.Vector2(r, y)),
            n
        ),
        f
    );
/** En flat, rund flekk utenpå hodet, som ser litt til siden. */
const flekk = (b: Bygg, n: number, r: number, f: Farge, x: number, y: number, z: number, h = 1) =>
    b.legg(new T.CircleGeometry(r, n), f, x, y, z, 0, x * 3.6, 0, [1, h, 1]);

/** `liten` er til dem som er under 60 piksler høye. */
const DELER = {
    laar: (liten: boolean) =>
        liten
            ? ror(ny(), 4, HUD, [0.07, -0.3], [0.088, 0.04])
            : ror(ny(), 5, HUD, [0.068, -0.29], [0.092, -0.04], [0.04, 0.07]),
    legg: (liten: boolean) => {
        const b = ny();
        if (liten) {
            ror(b, 4, LAER, [0.07, -0.26], [0.088, -0.03]);
            return b.boks(0.135, 0.09, 0.235, LAER2, 0, -0.295, 0.042);
        }
        ror(
            b,
            5,
            (_, y) => (y > -0.09 ? MANSJETT : LAER),
            [0.068, -0.25],
            [0.086, -0.09],
            [0.102, -0.07],
            [0.075, -0.03]
        );
        return b.legg(
            new T.SphereGeometry(0.082, 5, 3),
            (_, y) => (y < -0.31 ? LAER2 : LAER),
            0,
            -0.28,
            0.044,
            0,
            0,
            0,
            [0.95, 0.8, 1.6]
        );
    },
    overarm: (liten: boolean) =>
        liten
            ? ror(ny(), 4, HUD, [0.064, -0.25], [0.08, 0.04])
            : ror(ny(), 5, HUD, [0.062, -0.25], [0.084, -0.01], [0.03, 0.08]),
    underarm: (liten: boolean) =>
        ror(
            ny(),
            liten ? 4 : 5,
            (_, y) => (y < -0.1 ? LAER : HUD),
            [0.05, -0.212],
            [0.066, -0.1],
            [0.055, 0.05]
        ),
    haand: (liten: boolean) =>
        ny().legg(
            new T.SphereGeometry(0.062, liten ? 4 : 5, liten ? 2 : 3),
            HUD,
            0,
            -0.055,
            0.012,
            0,
            0,
            0,
            [0.85, 1.2, 1.1]
        ),
    kropp: (liten: boolean) => {
        const b = ny(),
            f: Farge = (_, y) => (y < -0.1 ? GULL : y > 0.19 && y < 0.25 ? LAER2 : HUD),
            oval: [number, number, number] = [1, 1, 0.78];
        b.legg(
            new T.LatheGeometry(
                (liten
                    ? [
                          [0.29, -0.14],
                          [0.205, 0.195],
                          [0.205, 0.25],
                          [0.228, 0.47],
                          [0.07, 0.67],
                      ]
                    : [
                          [0.292, -0.14],
                          [0.296, -0.095],
                          [0.262, 0.03],
                          [0.205, 0.195],
                          [0.205, 0.25],
                          [0.23, 0.47],
                          [0.195, 0.61],
                          [0.07, 0.67],
                      ]
                ).map(([r, y]) => new T.Vector2(r, y)),
                liten ? 6 : 9
            ),
            f,
            0,
            0,
            0,
            0,
            0,
            0,
            oval
        );
        // Snøringa i halsen.
        return liten ? b : b.legg(new T.PlaneGeometry(0.05, 0.14), LIN, 0, 0.53, 0.194, -0.05);
    },
    hode: (liten: boolean) => {
        const b = ny();
        b.legg(hodeform(liten ? 6 : 9, liten ? 5 : 6), HUD, 0, 0.27, 0);
        if (liten) return b;
        ror(b, 5, '!#e9dede', [0.065, -0.06], [0.075, 0.08]);
        b.legg(new T.OctahedronGeometry(0.036), '!#ffd2c2', 0, 0.226, 0.246);
        for (const s of [-1, 1]) flekk(b, 5, 0.05, '!#ffcfbf', s * 0.142, 0.19, 0.202, 0.75);
        // Smilet.
        return b.legg(new T.PlaneGeometry(0.075, 0.014), '#7d3330', 0, 0.146, 0.246, 0.35);
    },
    oyne: (liten: boolean) => {
        const b = ny();
        for (const s of [-1, 1]) {
            if (!liten) flekk(b, 7, 0.05, '#fffaf2', s * 0.099, 0, 0.24, 1.16);
            flekk(b, liten ? 6 : 7, 0.038, MORK, s * 0.095, 0, 0.249, 1.24);
            if (!liten) flekk(b, 3, 0.014, '#ffffff', s * 0.093 - 0.013, 0.019, 0.256);
        }
        return b;
    },
} satisfies Record<string, (liten: boolean) => Bygg>;

/** Hvor lyst det som farges for hver enkelt er, i snitt over hele flaten. */
const lyshet = (g: T.BufferGeometry) => {
    const { position: p, color: c, tint: t } = g.attributes;
    let sum = 0,
        flate = 0;
    for (let i = 0; i < p.count; i += 3) {
        if (t.getX(i) < 0.5) continue;
        A.fromBufferAttribute(p, i);
        const f = B.fromBufferAttribute(p, i + 1)
            .sub(A)
            .cross(C.fromBufferAttribute(p, i + 2).sub(A))
            .length();
        flate += f;
        for (let q = 0; q < 3; q++)
            sum += ((c.getX(i + q) + c.getY(i + q) + c.getZ(i + q)) / 9) * f;
    }
    return flate ? sum / flate : 0;
};
const A = new T.Vector3(),
    B = new T.Vector3(),
    C = new T.Vector3();
/** Delen bygd for hånd, like lys som `ekte`. Null når den ikke finnes her. */
export const smaadel = (k: string, liten: boolean, ekte: T.BufferGeometry) => {
    if (!(k in DELER)) return null;
    const g = DELER[k as keyof typeof DELER](liten).geo(k === 'oyne' ? 0 : 0.12),
        m = lyshet(ekte) / (lyshet(g) || 1),
        { color: c, tint: t } = g.attributes;
    if (m)
        for (let i = 0; i < c.count; i++)
            if (t.getX(i) > 0.5) c.setXYZ(i, c.getX(i) * m, c.getY(i) * m, c.getZ(i) * m);
    return g;
};
