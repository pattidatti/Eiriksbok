// Små regnefunksjoner som både spillet, testene og tjeneren bruker.

export const klem = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const jevn = (v: number, a: number, b: number) => {
    const t = klem((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};
export const bland = (a: number, b: number, t: number) => a + (b - a) * t;
export const avstand = (ax: number, az: number, bx: number, bz: number) =>
    Math.hypot(ax - bx, az - bz);
/** Korteste vei rundt sirkelen fra vinkel a til b. */
export const vinkel = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export type Tilfeldig = () => number;
/** Samme frø gir samme rekke, på alle maskiner. */
export const lagTilfeldig = (fro: number): Tilfeldig => {
    let s = (Math.abs(Math.floor(fro)) % 2147483646) + 1;
    return () => (s = (s * 48271) % 2147483647) / 2147483647;
};
/** Et tall mellom 0 og 1 som bare avhenger av ruta. */
export const rutetall = (x: number, y: number, n = 0) => {
    let h = (x * 374761393 + y * 668265263 + n * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const P = new Uint8Array(512);
{
    const r = lagTilfeldig(4711),
        p = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [p[i], p[j]] = [p[j], p[i]];
    }
    for (let i = 0; i < 512; i++) P[i] = p[i & 255];
}
const GX = [1, 0.707, 0, -0.707, -1, -0.707, 0, 0.707],
    GY = [0, 0.707, 1, 0.707, 0, -0.707, -1, -0.707];
/** Myk støy mellom omtrent -1 og 1. */
export const stoy = (x: number, y: number) => {
    const xi = Math.floor(x),
        yi = Math.floor(y),
        fx = x - xi,
        fy = y - yi,
        u = fx * fx * fx * (fx * (fx * 6 - 15) + 10),
        v = fy * fy * fy * (fy * (fy * 6 - 15) + 10),
        X = xi & 255,
        Y = yi & 255,
        a = P[P[X] + Y] & 7,
        b = P[P[X + 1] + Y] & 7,
        c = P[P[X] + Y + 1] & 7,
        d = P[P[X + 1] + Y + 1] & 7,
        n0 = GX[a] * fx + GY[a] * fy,
        n1 = GX[b] * (fx - 1) + GY[b] * fy,
        n2 = GX[c] * fx + GY[c] * (fy - 1),
        n3 = GX[d] * (fx - 1) + GY[d] * (fy - 1),
        p = n0 + (n1 - n0) * u;
    return (p + (n2 + (n3 - n2) * u - p) * v) * 1.5;
};
