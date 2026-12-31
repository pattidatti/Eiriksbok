// Mosaikk: alt er lagt av små steiner i fuge, slik romerne la gulv og vegger. Laget til `romerriket`.
// Steinene følger kantene i tegningen rad for rad, og store flater fylles med rette rader. Hver ting legges én gang og lagres, så steinene står i ro når tingen flytter seg.
//   const M = verksted(() => g)
//   M.st('krukke', [x, y, b, h], (L) => { L.f(bane, farge); L.s(bane, farge, bredde); }, { s: 11, res: 1 })     s er størrelsen på steinene
//   M.los('krukke', ..., (i, st) => [dx, dy, vinkel, skala])                                                  tegner stein for stein, så tingen kan falle fra hverandre eller bygges
import { tilf, klem } from './kunst.js';
export const FUGE = '#4b4038', KONTUR = '#2b2430';
const nytt = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext('2d', { willReadFrequently: true })]; };
export const P = (d) => (d instanceof Path2D ? d : new Path2D(d));
const rgb = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
/** Finner plassen til hver stein. Gir [x, y, vinkel, størrelse, r, g, b, tilfeldig] i piksler. */
export function legg(d, W, H, S, fro, rett = 3.2) {
    const N = W * H, inne = new Uint8Array(N), D = new Float32Array(N), r = tilf(fro), ut = [];
    for (let i = 0; i < N; i++) inne[i] = d[i * 4 + 3] > 120 ? 1 : 0;
    const ulik = (i, j) => inne[i] !== inne[j] || (inne[i] && Math.abs(d[i * 4] - d[j * 4]) + Math.abs(d[i * 4 + 1] - d[j * 4 + 1]) + Math.abs(d[i * 4 + 2] - d[j * 4 + 2]) > 34);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; D[i] = !inne[i] || !x || !y || x === W - 1 || y === H - 1 || ulik(i, i - 1) || ulik(i, i - W) ? 0 : 1e6; }
    for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (D[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - W] + 1, D[i - W - 1] + 1.414, D[i - W + 1] + 1.414); }
    for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; if (D[i]) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + W] + 1, D[i + W + 1] + 1.414, D[i + W - 1] + 1.414); }
    const tatt = new Uint8Array(N), I = (x, y) => (y | 0) * W + (x | 0), inn = (x, y) => x >= 1 && y >= 1 && x < W - 1 && y < H - 1;
    const grad = (x, y, k) => { x |= 0; y |= 0; if (x < k || y < k || x >= W - k || y >= H - k) return [0, -1]; const i = y * W + x, a = D[i + k] - D[i - k] + .5 * (D[i + k - k * W] - D[i - k - k * W] + D[i + k + k * W] - D[i - k + k * W]), b = D[i + k * W] - D[i - k * W] + .5 * (D[i + k * W - k] - D[i - k * W - k] + D[i + k * W + k] - D[i - k * W + k]), l = Math.hypot(a, b); return l < .2 ? [0, -1] : [a / l, b / l]; };
    const prov = (x, y, v, s, tol) => {
        if (!inn(x, y) || !inne[I(x, y)] || tatt[I(x, y)]) return false; const c = Math.cos(v), q = Math.sin(v), h = s * .45; let feil = 0;
        for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const X = x + (a * c - b * q) * h / 2, Y = y + (a * q + b * c) * h / 2; if (!inn(X, Y) || !inne[I(X, Y)] || tatt[I(X, Y)]) if (++feil > tol) return false; }
        const R = Math.ceil(s * .74), hh = s * .5; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) if (Math.abs(a * c + b * q) < hh && Math.abs(-a * q + b * c) < hh && inn(x + a, y + b)) tatt[I(x + a, y + b)] = 1;
        const i = I(x, y) * 4; ut.push([x, y, v, s, d[i], d[i + 1], d[i + 2], r()]); return true;
    };
    const maks = rett * S, rader = Math.ceil(rett), K = Array.from({ length: rader }, () => []); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const q = D[y * W + x]; if (!q || q >= maks) continue; const k = Math.floor(q / S); if (Math.abs(q - (k + .5) * S) < .6) K[k].push(x, y); }
    const kk = Math.max(1, Math.round(S / 4));
    for (let k = 0; k < rader; k++) { const mal = (k + .5) * S, L = K[k]; for (let j = 0; j < L.length; j += 2) for (const vei of [1, -1]) { let x = L[j], y = L[j + 1]; for (let n = 0; n < 900; n++) { const [a, b] = grad(x, y, kk), v = Math.atan2(b, a) + Math.PI / 2; if (n || vei > 0) { if (!prov(x, y, v, S, 3)) break; } else if (tatt[I(x, y)] === 0) break; x += -b * vei * S * 1.03; y += a * vei * S * 1.03; for (let e = 0; e < 2; e++) if (inn(x, y)) { const q = D[I(x, y)] - mal, [A, B] = grad(x, y, kk); if (Math.abs(q) < S * .8) { x -= A * q; y -= B * q; } } if (!inn(x, y) || Math.abs(D[I(x, y)] - mal) > S * .4) break; } } }
    for (let y = S * .5, n = 0; y < H; y += S * 1.02, n++) for (let x = (n % 2) * S * .5 + r() * S * .3; x < W; x += S * 1.02) if (inn(x, y) && D[I(x, y)] >= maks - S * .6) prov(x, y + (r() - .5) * S * .1, (r() - .5) * .07, S, 3);
    for (const [f, tol] of [[.72, 4], [.5, 5]]) { const s = S * f, st = Math.max(1.5, s * .34); if (s < 2.4) continue; for (let y = 1; y < H; y += st) for (let x = 1; x < W; x += st) { const i = I(x, y); if (inne[i] && !tatt[i] && D[i] > s * .22) { const [a, b] = grad(x, y, 1); prov(x, y, Math.atan2(b, a) + Math.PI / 2, s, tol); } } }
    return ut;
}
/** Tegner én stein, på (0,0) i kvadrat med side s. Små skjevheter, lys kant oppe til venstre og mørk kant nede til høyre. */
function stein(q, s, R, G, B, f, k = 1) {
    const u = (n) => (((f * 9973 * n) % 1) - .5) * s * .13, h = s * .46, gull = R > 175 && G > 120 && G < 205 && B < 95, v = (f - .5) * (gull ? .5 : .2) + (f > .93 ? .12 : 0), L = (c) => klem(c * (1 + v) + v * 22, 0, 255) * k;
    q.fillStyle = rgb(L(R), L(G), L(B)); q.beginPath(); const p = [[-h + u(1), -h + u(2)], [h + u(3), -h + u(5)], [h + u(7), h + u(11)], [-h + u(13), h + u(17)]]; p.forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b))); q.closePath(); q.fill(); if (s < 5) return;
    q.lineWidth = s * .1; q.strokeStyle = gull ? 'rgba(255,244,190,.5)' : 'rgba(255,250,235,.26)'; q.beginPath(); q.moveTo(...p[3]); q.lineTo(...p[0]); q.lineTo(...p[1]); q.stroke(); q.strokeStyle = 'rgba(20,10,20,.3)'; q.beginPath(); q.moveTo(...p[1]); q.lineTo(...p[2]); q.lineTo(...p[3]); q.stroke();
}
export function verksted(gfn) {
    const lager = new Map();
    function lag([x, y, w, h], tegn, o, fro) {
        const res = o.res ?? 1, W = Math.ceil(w * res) + 4, H = Math.ceil(h * res) + 4, [c, k] = nytt(W, H), ox = -x * res + 2, oy = -y * res + 2; k.setTransform(res, 0, 0, res, ox, oy); k.lineJoin = k.lineCap = 'round';
        const L = { g: k, r: tilf(fro + 5), f(d, farge) { k.fillStyle = farge; k.fill(P(d)); return L; }, s(d, farge, br, cap = 'round') { k.strokeStyle = farge; k.lineWidth = br; k.lineCap = cap; k.stroke(P(d)); return L; },
            /** Fylt form med mørk kontur av stein rundt. */ k(d, farge, br = 11, kf = KONTUR) { const p = P(d); k.strokeStyle = kf; k.lineWidth = br * 2; k.stroke(p); k.fillStyle = farge; k.fill(p); return L; },
            /** Bare inni formen. */ i(d, fn) { k.save(); k.clip(P(d)); fn(L); k.restore(); return L; }, t(s, X, Y, px, farge, font = 'Slab') { k.font = `${px}px ${font}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = farge; k.fillText(s, X, Y); return L; } };
        tegn(L); const S = (o.s ?? 12) * res, b = k.getImageData(0, 0, W, H), T = legg(b.data, W, H, S, fro, o.rett); k.setTransform(1, 0, 0, 1, 0, 0);
        // fugen: tegningen selv, mye mørkere, så tynne streker ikke blir borte
        k.globalCompositeOperation = 'source-atop'; k.globalAlpha = o.fuge ?? .62; k.fillStyle = FUGE; k.fillRect(0, 0, W, H); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over';
        for (const [X, Y, v, s, R, G, B, f] of T) { k.setTransform(Math.cos(v), Math.sin(v), -Math.sin(v), Math.cos(v), X, Y); stein(k, s, R, G, B, f); }
        return { c, x: x - 2 / res, y: y - 2 / res, w: W / res, h: H / res, T: T.map((t) => [(t[0] - ox) / res, (t[1] - oy) / res, t[2], t[3] / res, ...t.slice(4)]) };
    }
    let rec = null; const M = {
        hent(navn, boks, tegn, o = {}) { let s = lager.get(navn); if (!s) { let h = 7; for (const c of navn) h = (h * 31 + c.charCodeAt(0)) | 0; lager.set(navn, (s = lag(boks, tegn, o, Math.abs(h) % 99991 + 1))); } return s; },
        st(navn, boks, tegn, o) { const s = M.hent(navn, boks, tegn, o); if (rec) { const m = gfn().getTransform(), v = Math.atan2(m.b, m.a), k = Math.hypot(m.a, m.b), sp = m.a * m.d - m.b * m.c < 0 ? -1 : 1; for (const q of s.T) rec.push([m.a * q[0] + m.c * q[1] + m.e, m.b * q[0] + m.d * q[1] + m.f, v + sp * q[2], q[3] * k, ...q.slice(4)]); return s; } gfn().drawImage(s.c, s.x, s.y, s.w, s.h); return s; },
        /** Stein for stein. fn(tilfeldig, stein, nr) gir [dx, dy, ekstra vinkel, skala], null (borte) eller 0 (på plass). bak: vis fugen under */
        los(navn, boks, tegn, o, fn) { const s = M.hent(navn, boks, tegn, o), g = gfn(), m = g.getTransform(); s.T.forEach((t, i) => { const q = fn(t[7], t, i); if (q === null) return; const [dx, dy, v, k] = q || [0, 0, 0, 1]; if (k <= .02) return; g.setTransform(m); g.translate(t[0] + dx, t[1] + dy); g.rotate(t[2] + v); if (k !== 1) g.scale(k, k); stein(g, t[3], t[4], t[5], t[6], t[7]); }); g.setTransform(m); return s; },
        /** Alle steinene i det fn tegner, der de ligger på lerretet: [x, y, vinkel, størrelse, r, g, b, tilfeldig]. Slik kan et helt bilde falle fra hverandre og bli til et nytt. */ opptak(fn) { rec = []; const g = gfn(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); fn(); g.restore(); const r = rec; rec = null; return r; }, stein(x, y, v, s, r, G, b, f) { const g = gfn(); g.save(); g.translate(x, y); g.rotate(v); stein(g, s, r, G, b, f); g.restore(); },
        /** Enkeltstein, for eksempel støv eller gnister. */ en(x, y, s, v, farge, f = .5) { const g = gfn(); g.save(); g.translate(x, y); g.rotate(v); const h = parseInt(farge.slice(1), 16); stein(g, s, h >> 16, (h >> 8) & 255, h & 255, f); g.restore(); },
        antall: () => lager.size };
    return M;
}
/** Overgang: steinene snur seg i en bølge, og på baksiden ligger det neste bildet. a og b er lerreter, u går fra 0 til 1. */
export function vend(g, a, b, u, o = {}) {
    const S = o.s ?? 40, W = 1920, H = 1080, br = o.bredde ?? .34, [rx, ry] = o.retning ?? [1, .25], r = tilf(o.fro ?? 11), kort = Math.min(0, rx * W) + Math.min(0, ry * H), lang = Math.abs(rx * W) + Math.abs(ry * H); g.drawImage(a, 0, 0);
    for (let y = 0; y < H; y += S) for (let x = 0; x < W; x += S) { const n = r(), q = klem((u * (1 + br) - ((x + S / 2) * rx + (y + S / 2) * ry - kort) / lang * .72 - n * .28) / br); if (q <= 0) continue; const h = Math.min(S, H - y); if (q >= 1) { g.drawImage(b, x, y, S, h, x, y, S, h); continue; }
        const c = Math.cos(q * Math.PI), w = Math.max(.02, Math.abs(c)); g.fillStyle = FUGE; g.fillRect(x, y, S, h); const d = S * (1 - w) / 2, e = h * (1 - w) / 2; g.drawImage(c > 0 ? a : b, x, y, S, h, x + d, y + e, S * w, h * w); g.fillStyle = `rgba(20,10,20,${.4 * (1 - w)})`; g.fillRect(x + d, y + e, S * w, h * w); }
}
