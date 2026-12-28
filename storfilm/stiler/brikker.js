// Sjakkbrikker i hvalrosstann, tre og gull (laget til «Borgerkrigstiden»). Alt er flate tegninger som får høyde, og høyden får lys: ekte relieff uten 3D.
// skjaer(navn, w, h, lag) lager en del én gang og husker den. Bildene tegnes så bare ved å flytte delene, så filmen går fort.
// Et lag: { p: 'SVG-sti' eller (q) => tegn flaten, c: farge, m: 'bein' | 'tre' | 'gull' | 'jern' | 'mal', R: hvor rund kanten er, h: hvor høyt det ligger, k: [[sti, bredde, dybde]] (risset inn) }
import { tilf } from '/stiler/kunst.js';
export const FARGE = { bein: '#efdcb4', bein2: '#d9bf90', rod: '#b03a2c', rod2: '#7d2320', bla: '#3c618f', gronn: '#4c7f62', lilla: '#75508a', mork: '#5a4238', tre: '#a06a3c', tre2: '#6d4427', gull: '#e2a83a', jern: '#8d949c', bjork: '#ead9bd', hvit: '#f7ecd6', oker: '#c98b3a', gra: '#9c968c' };
const hex = (f) => { const x = FARGE[f] ?? f; return [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)); };
const ny = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
// Fast støy, lik på alle maskiner
const NS = 256, ST = (() => { const r = tilf(41), a = new Float32Array(NS * NS); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })();
const stoy = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (a, b) => ST[(b & 255) * NS + (a & 255)]; return (q(X, Y) * (1 - u) + q(X + 1, Y) * u) * (1 - v) + (q(X, Y + 1) * (1 - u) + q(X + 1, Y + 1) * u) * v; };
/** Avstand til kanten, i piksler */
function kant(M, w, h) {
    const D = new Float32Array(w * h), n = Math.max(w, h) + 2, f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1), INF = 1e9;
    const en = (hent, sett, N) => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 0; q < N; q++) f[q] = hent(q); for (let q = 1; q < N; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; sett(q, (q - v[k]) ** 2 + f[v[k]]); } };
    for (let i = 0; i < D.length; i++) D[i] = M[i] > 127 ? 1e6 : 0;
    for (let x = 0; x < w; x++) en((y) => D[y * w + x], (y, d) => (D[y * w + x] = d), h);
    for (let y = 0; y < h; y++) { const o = y * w; en((x) => D[o + x], (x, d) => (D[o + x] = d), w); }
    for (let i = 0; i < D.length; i++) D[i] = Math.sqrt(D[i]); return D;
}
function slor(A, w, h, r, ganger = 2) { // boksuskarphet
    r = Math.max(1, Math.round(r)); const B = new Float32Array(A.length); for (let g = 0; g < ganger; g++) {
        for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += A[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { B[o + x] = s / (2 * r + 1); s += A[o + Math.min(w - 1, x + r + 1)] - A[o + Math.max(0, x - r)]; } }
        for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += B[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { A[y * w + x] = s / (2 * r + 1); s += B[Math.min(h - 1, y + r + 1) * w + x] - B[Math.max(0, y - r) * w + x]; } }
    } return A;
}
const L = (() => { const u = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }; return { a: u([-.5, -.68, .62]), b: u([.8, .15, .45]), h: u([-.28, -.4, 1.1]) }; })();
const HUSK = new Map();
/** Lager (eller henter) en del. ox, oy er nullpunktet i lerretet, s er oppløsningen. Gir { c, sk, ox, oy, s, w, h }. */
export function skjaer(navn, w, h, ox, oy, lag, o = {}) {
    if (HUSK.has(navn)) return HUSK.get(navn); const s = o.s ?? 1.5, W = Math.ceil(w * s), Hh = Math.ceil(h * s), N = W * Hh, H = new Float32Array(N), C = new Float32Array(N * 3), A = new Float32Array(N), MT = new Uint8Array(N), RI = new Float32Array(N), [, q] = ny(W, Hh), fro = [...navn].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
    const mal = (fn) => { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, Hh); q.setTransform(s, 0, 0, s, ox * s, oy * s); q.fillStyle = q.strokeStyle = '#000'; q.lineCap = q.lineJoin = 'round'; fn(q); const d = q.getImageData(0, 0, W, Hh).data, m = new Uint8Array(N); for (let i = 0; i < N; i++) m[i] = d[i * 4 + 3]; return m; };
    for (const l of typeof lag === 'function' ? lag() : lag) {
        const M = mal((g) => (typeof l.p === 'string' ? g.fill(new Path2D(l.p)) : l.p(g))), D = kant(M, W, Hh), R = (l.R ?? 26) * s, m = { bein: 0, tre: 1, gull: 2, jern: 3, mal: 4 }[l.m ?? 'bein'], f = hex(l.c ?? 'bein'), hh = (l.h ?? 0) * s, P = new Float32Array(N); let any = 0;
        for (let i = 0; i < N; i++) if (M[i]) { const d = Math.min(1, D[i] / R), v = 1 - d; P[i] = Math.sqrt(Math.max(0, 1 - v * v)) * R * (l.f ?? .8); any = 1; } if (!any) continue; slor(P, W, Hh, Math.max(1, R * .12), 2);
        const K = l.k?.length ? l.k.map(([sti, b = 3, dyp = 3]) => [mal((g) => { g.lineWidth = b; typeof sti === 'string' ? g.stroke(new Path2D(sti)) : sti(g); }), dyp * s]) : [];
        for (let i = 0; i < N; i++) { const a = M[i] / 255; if (!a) continue; if (a > .5) { H[i] = hh + P[i]; MT[i] = m; RI[i] = 0; } C[i * 3] += (f[0] - C[i * 3]) * a; C[i * 3 + 1] += (f[1] - C[i * 3 + 1]) * a; C[i * 3 + 2] += (f[2] - C[i * 3 + 2]) * a; A[i] = Math.max(A[i], a); for (const [k, dyp] of K) if (k[i]) { const u = k[i] / 255; H[i] -= u * dyp; RI[i] = Math.max(RI[i], u * Math.min(1, dyp / (3 * s))); } }
    }
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (MT[i] === 1 && A[i]) { const u = x / s, v = y / s, k = o.liggende ? stoy(u * .012 + fro, v * .22) : stoy(u * .22 + fro, v * .012); H[i] += (k - .5) * 2.4 * s * (o.aring ?? 1); } }
    const lav = slor(Float32Array.from(H), W, Hh, 9 * s), vid = slor(Float32Array.from(H), W, Hh, 26 * s, 1); slor(H, W, Hh, 1, 1); const [c, g] = ny(W, Hh), ut = g.createImageData(W, Hh), U = ut.data, kr = o.krapp ?? 1;
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; if (!A[i]) continue; const v = (xx, yy) => { const j = yy * W + xx; return xx < 0 || yy < 0 || xx >= W || yy >= Hh || !A[j] ? H[i] - 1.4 * s : H[j]; };
        let gx = (v(x + 1, y) - v(x - 1, y)) * .5 * kr, gy = (v(x, y + 1) - v(x, y - 1)) * .5 * kr; const gl = Math.hypot(gx, gy); if (gl > 2.6) { gx *= 2.6 / gl; gy *= 2.6 / gl; }
        const e = 1 / Math.sqrt(gx * gx + gy * gy + 1), nx = -gx * e, ny_ = -gy * e, nz = e, m = MT[i], da = Math.max(0, (nx * L.a[0] + ny_ * L.a[1] + nz * L.a[2] + .28) / 1.28), db = Math.max(0, nx * L.b[0] + ny_ * L.b[1] + nz * L.b[2]), hh = Math.max(0, nx * L.h[0] + ny_ * L.h[1] + nz * L.h[2]);
        const grop = Math.min(1, Math.max(0, (lav[i] - H[i]) / (9 * s)) + Math.max(0, (vid[i] - H[i]) / (40 * s))), ao = 1 - .5 * grop, u = x / s, w_ = y / s; let r = C[i * 3], gg = C[i * 3 + 1], b = C[i * 3 + 2], sp = 0, ly = .34 + .86 * da;
        if (m === 2) { const k = Math.min(1, Math.max(0, .5 + .62 * (nx * L.a[0] + ny_ * L.a[1]) + .32 * (nz - .7))), t = k * k * (3 - 2 * k); r = 74 + (255 - 74) * t; gg = 38 + (226 - 38) * t; b = 8 + (128 - 8) * t * t; ly = .8 + .3 * da; sp = Math.pow(hh, 30) * .75; }
        else if (m === 3) { const k = stoy(u * .5, w_ * .5) * .12; ly = .24 + .95 * da - k; sp = Math.pow(hh, 26) * .6; }
        else if (m === 1) { const k = o.liggende ? stoy(u * .012 + fro, w_ * .22) * .6 + stoy(u * .03, w_ * .8 + fro) * .4 : stoy(u * .22 + fro, w_ * .012) * .6 + stoy(u * .8, w_ * .03 + fro) * .4; ly *= .72 + .5 * k; sp = Math.pow(hh, 18) * .10; }
        else { const k = stoy(u * .035 + fro, w_ * .008) * .6 + stoy(u * .3, w_ * .05 + fro) * .4; ly *= .92 + .15 * k; sp = Math.pow(hh, m === 4 ? 14 : 24) * (m === 4 ? .08 : .22); if (m === 0) { gg -= 9 * (1 - k); b -= 20 * (1 - k); const v = Math.max(0, .72 - da); r += v * 26; b -= v * 46; } }
        ly *= ao; const sk = Math.min(1, RI[i] * .62 + grop * .32); r *= ly * (1 - sk * .55); gg *= ly * (1 - sk * .7); b *= ly * (1 - sk * .8); // mørkt smuss i rissene
        const blaa = db * (m === 0 ? .05 : .11) * (1 - sk); r += blaa * 90 + sp * 255; gg += blaa * 150 + sp * 238; b += blaa * 215 + sp * 200;
        U[i * 4] = r; U[i * 4 + 1] = gg; U[i * 4 + 2] = b; U[i * 4 + 3] = A[i] * 255;
    }
    g.putImageData(ut, 0, 0); const D = { c, ox, oy, s, w, h, navn }; HUSK.set(navn, D); return D;
}
/** Mykt skyggebilde av en del (halv oppløsning) */
export const skyggeAv = (D, r = 9) => D.sk ?? (() => { const k = .35, [c, g] = ny(Math.ceil(D.w * k + r * 4), Math.ceil(D.h * k + r * 4)); g.filter = `blur(${r}px)`; g.drawImage(D.c, r * 2, r * 2, D.w * k, D.h * k); g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0d0508'; g.fillRect(0, 0, c.width, c.height); return (D.sk = { c, k, r }); })();
/** Tegner en del med nullpunktet i (0, 0) */
export const legg = (g, D) => g.drawImage(D.c, -D.ox, -D.oy, D.c.width / D.s, D.c.height / D.s);
/** Skyggen av en del, forskjøvet som når den ligger litt over underlaget */
export const leggSkygge = (g, D, dx = 8, dy = 12, a = .45) => { const S = skyggeAv(D); g.save(); g.globalAlpha *= a; g.drawImage(S.c, -D.ox - (S.r * 2) / S.k + dx, -D.oy - (S.r * 2) / S.k + dy, S.c.width / S.k, S.c.height / S.k); g.restore(); };
/** Bokstaver som flate: til plater med navn og årstall */
export const skrift = (s, x, y, px, font = 'Slab') => (q) => { q.font = `${px}px ${font}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s, x, y); };
