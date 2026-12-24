// Broderi: ullgarn på lin, som Bayeuxteppet. Skipet sys på duken mens vi ser på, og rører seg i små rykk.
import * as K from './kunst.js'; const { W, H, TAU, lerret, tilf } = K;
const F = { hud: '#d9b48f', strek: '#2a2723', jern: '#7f8f8c', gull: '#c9963a', tau: '#3a342c', mast: '#7a5230', kant: '#2a2723', seil1: '#a8402c', seil2: '#d8b25e', vimpel: '#a8402c', skrog1: '#2f5a52', skrog2: '#c08a35', nagle: '#e6d9b8', drage: '#a8402c', rod: '#a8402c', haar1: '#b06a2c', haar2: '#d9c79a', haar3: '#4b3a2c', kappe1: '#a8402c', kappe2: '#2f5a52', kappe3: '#c08a35', kjortel: '#5f7f8c', laer: '#4b3a2c', skjold1: '#a8402c', skjold2: '#d8b25e', skjold3: '#2f5a52' };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), farge = (c, k) => `rgb(${hex(c).map((x) => Math.round(Math.min(255, x * k)))})`;
const boks = lerret(8, 8)[1];
/** Leggsøm: tette tråder i én retning, festet med korte sting på tvers. */
function fyll(g, p, c, dir, r, b, avst = 3.1) {
    g.save(); g.clip(p); g.fillStyle = farge(c, 0.62); g.fill(p); const [x0, y0, x1, y1] = b, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0) / 2 + 8; g.translate(mx, my); g.rotate(dir); g.lineCap = 'round'; const kurver = [0.86, 0.95, 1.03, 1.13].map((k) => [k, new Path2D()]), lys = new Path2D();
    for (let y = -L; y < L; y += avst) { const k = kurver[(r() * 4) | 0][1]; let x = -L - r() * 40; while (x < L) { const l = 34 + r() * 50, d = (r() - 0.5) * 0.9; k.moveTo(x, y + d); k.lineTo(x + l, y - d); lys.moveTo(x + 3, y - 0.8 + d); lys.lineTo(x + l - 3, y - 0.8 - d); x += l + 1.5; } }
    g.lineWidth = avst * 0.95; for (const [k, q] of kurver) { g.strokeStyle = farge(c, k); g.stroke(q); } g.lineWidth = 0.7; g.strokeStyle = 'rgba(255,244,214,.22)'; g.stroke(lys);
    const tv = new Path2D(); for (let x = -L; x < L; x += 21) for (let y = -L + ((x / 21) & 1) * 7; y < L; y += 14) { tv.moveTo(x, y); tv.lineTo(x + 0.6, y + 8); } g.lineWidth = 1.7; g.strokeStyle = farge(c, 0.72); g.globalAlpha = 0.7; g.stroke(tv); g.restore();
}
/** Kontursting: en tvunnet snor. */
function kontur(g, p, c, w = 4) { g.save(); g.lineCap = 'round'; g.setLineDash([]); g.strokeStyle = farge(c, 0.7); g.lineWidth = w; g.stroke(p); g.setLineDash([w * 1.7, w * 1.15]); g.strokeStyle = farge(c, 1.35); g.lineWidth = w * 0.62; g.stroke(p); g.restore(); }
/** Omkrets av en Path2D, funnet ved å tegne den lite. */
const [mc, mg] = (() => { const c = document.createElement('canvas'); c.width = 240; c.height = 180; return [c, c.getContext('2d', { willReadFrequently: true })]; })();
function omkrets(p, x0, y0, w, h) { mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, 240, 180); mg.setTransform(240 / w, 0, 0, 180 / h, (-x0 * 240) / w, (-y0 * 180) / h); mg.fill(p); const d = mg.getImageData(0, 0, 240, 180).data; let a = 240, b = 180, c = 0, e = 0; for (let y = 0; y < 180; y++) for (let x = 0; x < 240; x++) if (d[(y * 240 + x) * 4 + 3]) { a = Math.min(a, x); c = Math.max(c, x + 1); b = Math.min(b, y); e = Math.max(e, y + 1); } return [x0 + ((a - 1) * w) / 240, y0 + ((b - 1) * h) / 180, x0 + ((c + 1) * w) / 240, y0 + ((e + 1) * h) / 180]; }
const lin = lerret()[0], ramme = lerret()[0], skipA = [], sjoA = [], fjA = lerret()[0], SX = 1300, SY = 900;
export function start() {
    const g = lin.getContext('2d'), r = tilf(3); g.fillStyle = '#d9c9a3'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 3) { g.strokeStyle = `rgba(${r() < 0.5 ? '110,88,52' : '255,246,220'},${0.1 + r() * 0.16})`; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + r() * 2 - 1); g.stroke(); } for (let x = 0; x < W; x += 3) { g.strokeStyle = `rgba(${r() < 0.5 ? '110,88,52' : '255,246,220'},${0.1 + r() * 0.16})`; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + r() * 2 - 1, H); g.stroke(); }
    for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, s = 80 + r() * 260, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, `rgba(120,86,40,${0.05 + r() * 0.08})`); q.addColorStop(1, 'rgba(120,86,40,0)'); g.fillStyle = q; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
    // bordene oppe og nede
    const R = ramme.getContext('2d'); for (const y of [96, H - 96]) { kontur(R, K.linje([[0, y], [W, y]]), F.skrog1, 6); } for (const [y0, s] of [[14, 1], [H - 82, 1]]) for (let i = 0; i < 13; i++) { const x = i * 156 - 20; kontur(R, K.linje([[x, y0 + 70], [x + 40, y0]]), i % 2 ? F.seil1 : F.gull, 5); kontur(R, K.linje([[x + 14, y0 + 70], [x + 54, y0]]), i % 2 ? F.seil1 : F.gull, 5);
        const p = new Path2D(K.flytt(K.ravn(0, 0, 0.62, i * 1.3), 0, 0)); const q = K.flytt(p, x + 104, y0 + 44, 1, 0, i % 2 ? -1 : 1); fyll(R, q, [F.skrog1, F.seil1, F.gull][i % 3], 0.3, r, omkrets(q, x, y0 - 30, 210, 130)); kontur(R, q, F.strek, 2.6); }
    R.font = '86px Cor'; R.textAlign = 'center'; R.letterSpacing = '13px'; for (const [c, w, d] of [[farge(F.strek, 1), 7, []], [farge(F.skrog1, 1.5), 4, [8, 5]]]) { R.setLineDash(d); R.lineWidth = w; R.strokeStyle = c; R.strokeText('HER SEILER SKIPET MOT VEST', W / 2, 184); }
    // fjell som tre konturer i ull
    const G = fjA.getContext('2d'); const f = K.fjell(21, 740, 250, 300); f.p = K.linje([[-200, 760], ...f.t, [2300, 760]], true); fyll(G, f.p, '#8c9a6a', 0.9, r, [0, 440, W, 760], 3.6); f.sno.forEach((p) => { fyll(G, p, '#efe6cc', 1.2, r, omkrets(p, 0, 300, W, 500)); }); kontur(G, f.p, F.skrog1, 5);
    for (let v = 0; v < 3; v++) { // tre utgaver av hvert broderi gir liv i trådene
        const [c, S] = lerret(SX, SY); S.translate(610, 720); S.scale(0.98, 0.98); const D = K.skip([0, 0.5, -0.4][v]); for (const d of D) { if (d.strek) { kontur(S, d.p, F[d.rolle], Math.max(d.strek * 0.95, 2.4)); continue; } const b = omkrets(d.p, -620, -700, 1300, 900); fyll(S, d.p, F[d.rolle], d.dir + (d.rolle.startsWith('skrog') ? 0.01 : 0), r, b, b[2] - b[0] < 60 ? 2.5 : 3.1); if (d.rolle !== 'nagle') kontur(S, d.p, F.strek, b[2] - b[0] < 60 ? 2.1 : 3); } skipA.push(c);
        const rad = []; for (let i = 0; i < 4; i++) { const [q, Q] = lerret(W + 400, 260), l = 330; for (let k = 0; k < 4; k++) { const y0 = 40 + k * 19, pts = []; for (let x = 0; x <= W + 400; x += 7) pts.push([x, y0 + 22 * Math.sin((x / l) * TAU + i) + 6 * Math.sin((x / l) * TAU * 2 + v * 0.25)]); if (k === 0) { const p = K.linje([...pts, ...[...pts].reverse().map(([x, y]) => [x, y + 80])], true); fyll(Q, p, ['#5f7f8c', '#2f5a52', '#5f7f8c', '#35606b'][i], 0.0, r, [0, 0, W + 400, 160], 3.4); } kontur(Q, K.linje(pts), [F.strek, '#d8cfae', '#2f5a52', F.strek][k], 5); } rad.push(q); } sjoA.push(rad);
    }
}
const [ut, U] = lerret();
export function tegn(t) {
    const t8 = Math.floor(t * 8) / 8, v = Math.floor(t * 8) % 4, i3 = [0, 1, 0, 2][v]; U.drawImage(lin, 0, 0); U.save(); U.shadowColor = 'rgba(50,34,14,.5)'; U.shadowBlur = 5; U.shadowOffsetY = 4; U.drawImage(fjA, -t8 * 5, 0); U.drawImage(ramme, 0, 0); const sj = (i, y, f) => U.drawImage(sjoA[i3][i], -200 + 60 * Math.sin(t8 * 0.8 + f), y); sj(0, 690, 0); const n = K.nivaa(880, 868, t8, 0.9), front = K.klem((t + 0.6) / 3.4) * 1300;
    U.save(); U.translate(n.x + t8 * 6, n.y); U.rotate(n.r); if (front < 1300) U.drawImage(skipA[i3], 0, 0, front, SY, -610, -720, front, SY); else U.drawImage(skipA[i3], -610, -720);
    if (front < 1300) { const y = -250 + 190 * Math.sin(t * 9), x = front - 610; U.strokeStyle = '#a8402c'; U.lineWidth = 3; U.beginPath(); U.moveTo(x, y); U.quadraticCurveTo(x + 60, y + 90 * Math.cos(t * 9), x + 100, y - 40); U.stroke(); U.strokeStyle = '#8f979c'; U.lineWidth = 7; U.beginPath(); U.moveTo(x + 96, y - 36); U.lineTo(x + 196, y - 104); U.stroke(); U.strokeStyle = '#eef2f3'; U.lineWidth = 2.4; U.beginPath(); U.moveTo(x + 98, y - 40); U.lineTo(x + 192, y - 104); U.stroke(); } U.restore();
    sj(1, 790, 2); sj(2, 850, 4); U.restore(); const q = U.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1200); q.addColorStop(0, 'rgba(60,36,10,0)'); q.addColorStop(1, 'rgba(60,36,10,.42)'); U.fillStyle = q; U.fillRect(0, 0, W, H); return ut;
}

// ===================== Verktøykasse for hele filmer i broderi =====================
// Alt er former i punkter: flate (leggsøm med kontur), strek (konturting) og satin (tett søm på tvers av en strek).
// Former samles i deler med en nøkkel. En del sys én gang og gjenbrukes som bilde. gruppe() kan også vise den halvferdig:
// q = 0 er bare tegnet opp på duken, q = 1 er ferdig sydd. Slik kan alt sys fram, eller rakne.
export const G = { strek: '#2a2723', hud: '#e2bd95', kinn: '#cf8a6b', rod: '#a8402c', gull: '#cf9d40', blaa: '#4f7486', dyp: '#2e4358', gronn: '#2f5a52', salvie: '#8c9a6a', sand: '#d9be86', brun: '#6b4a30', hvit: '#efe6cc', graa: '#8a9694', rust: '#b5683a', lin: '#d9c9a3' };
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const NS = 'http://www.w3.org/2000/svg', bane = document.createElementNS(NS, 'path');
/** SVG-bane til punkter, én liste per delbane. */
export function punkter(d, tett = 3.5) {
    if (typeof d !== 'string') return [d];
    return d.split(/(?=M)/).filter((x) => x.trim()).map((x) => { bane.setAttribute('d', x); const L = bane.getTotalLength(), n = Math.max(2, Math.ceil(L / tett)), ut = []; for (let i = 0; i <= n; i++) { const p = bane.getPointAtLength((L * i) / n); ut.push([p.x, p.y]); } return ut; });
}
const ferdig = (f) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of f.pts) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); } const m = (f.w ?? 3) + 5; f.b = [a - m, b - m, c + m, d + m]; f.seed = hash(`${f.type}${f.farge}${f.pts.length}`) ^ ((Math.abs(f.pts[0][0] * 31 + f.pts[f.pts.length >> 1][1] * 17) * 10) | 0); let L = 0; f.len = f.pts.map((p, i) => (i ? (L += Math.hypot(p[0] - f.pts[i - 1][0], p[1] - f.pts[i - 1][1])) : 0)); f.L = L; return f; };
/** Fylt flate. dir er retningen på trådene, avst hvor tett de ligger, kant er fargen på konturen (null = ingen). */
export const flate = (d, farge_, o = {}) => { const pts = punkter(d)[0]; return ferdig({ type: 'flate', pts: [...pts, pts[0]], farge: farge_, dir: 0, avst: 3, kant: G.strek, w: 3.2, ...o }); };
export const strek = (d, farge_ = G.strek, w = 3.2) => punkter(d).map((pts) => ferdig({ type: 'strek', pts, farge: farge_, w }));
export const satin = (d, farge_, w = 9, o = {}) => punkter(d).map((pts) => ferdig({ type: 'satin', pts, farge: farge_, w, ...o }));
export const sirkel = (x, y, r, ry = r) => `M${x - r},${y} A${r},${ry} 0 1 1 ${x + r},${y} A${r},${ry} 0 1 1 ${x - r},${y}Z`;
/** Et rør gjennom punktene, w0 bredt i starten og w1 i slutten. Til armer, bein og haler. */
export function ror(ledd, w0, w1, n = 9) {
    const P = [ledd[0], ...ledd, ledd[ledd.length - 1]], m = []; for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < n; k++) { const u = k / n, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]]; m.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u * u))); } m.push(ledd[ledd.length - 1]);
    const A = [], B = []; m.forEach((p, i) => { const a = m[Math.max(0, i - 1)], b = m[Math.min(m.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (w0 + ((w1 - w0) * i) / (m.length - 1)) / 2, nx = (-(b[1] - a[1]) / l) * w, ny = ((b[0] - a[0]) / l) * w; A.push([p[0] + nx, p[1] + ny]); B.unshift([p[0] - nx, p[1] - ny]); }); return [...A, ...B];
}
const ved = (f, s) => { s = K.klem(s, 0, f.L); let a = 0, b = f.len.length - 1; while (b - a > 1) { const m = (a + b) >> 1; f.len[m] <= s ? (a = m) : (b = m); } const u = (s - f.len[a]) / (f.len[b] - f.len[a] || 1), p = f.pts[a], q = f.pts[b], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, (q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
/** Punkt på formen når den er sydd så langt som u (0 til 1). Til å feste nåla. */
export const spiss = (f, u) => ved(f, f.L * u);
const mal = (f, n = 1e9) => { const p = new Path2D(); f.pts.forEach(([x, y], i) => i <= n && (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; };
/** Kontursting: korte sting som ligger litt over hverandre, som en tvunnet snor. */
function snor(g, f, c, w, u, r) {
    const N = f.L * u; if (N < 1) return; const bunn = new Path2D(), k = [0.8, 1.02, 1.26].map((x) => [x, new Path2D()]), l = Math.max(5, w * 2.6), steg = l * 0.62;
    for (let s = 0; s < N; s += steg) { const a = ved(f, s), b = ved(f, Math.min(N, s + l)), v = w * 0.24; bunn.moveTo(a[0], a[1]); bunn.lineTo(b[0], b[1]); const q = k[(r() * 3) | 0][1]; q.moveTo(a[0] + a[3] * v, a[1] - a[2] * v); q.lineTo(b[0] - b[3] * v, b[1] + b[2] * v); }
    g.lineCap = 'round'; g.lineWidth = w * 1.15; g.strokeStyle = farge(c, 0.55); g.stroke(bunn); g.lineWidth = w * 0.6; for (const [x, q] of k) { g.strokeStyle = farge(c, x * (c === G.strek ? 1.5 : 1)); g.stroke(q); }
}
function satinsom(g, f, u, r) {
    const N = f.L * u, h = f.w / 2, k = [0.84, 0.97, 1.08, 1.2].map((x) => [x, new Path2D()]), under = new Path2D(), lys = new Path2D(), skraa = 0.28; if (N < 1) return;
    for (let s = 0; s < N; s += 2.3) { const [x, y, dx, dy] = ved(f, s), smal = f.spiss ? Math.sin(Math.PI * K.klem(0.08 + (0.92 * s) / f.L)) ** 0.6 : 1, a = h * smal * (0.94 + r() * 0.12), nx = -dy + dx * skraa, ny = dx + dy * skraa, q = k[(r() * 4) | 0][1]; q.moveTo(x + nx * a, y + ny * a); q.lineTo(x - nx * a, y - ny * a); under.moveTo(x + nx * (a + 1.3), y + ny * (a + 1.3)); under.lineTo(x - nx * (a + 1.3), y - ny * (a + 1.3)); lys.moveTo(x - nx * a * 0.1, y - ny * a * 0.1); lys.lineTo(x - nx * a * 0.62, y - ny * a * 0.62); }
    g.lineCap = 'round'; g.lineWidth = 3.4; g.strokeStyle = farge(f.farge, 0.45); g.stroke(under); g.lineWidth = 2.25; for (const [x, q] of k) { g.strokeStyle = farge(f.farge, x); g.stroke(q); } g.lineWidth = 0.8; g.strokeStyle = 'rgba(255,244,214,.32)'; g.stroke(lys);
}
function leggsom(g, f, u, r) {
    const { farge: c, dir, avst } = f, p = mal(f), cs = Math.cos(dir), sn = Math.sin(dir), mx = (f.b[0] + f.b[2]) / 2, my = (f.b[1] + f.b[3]) / 2; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of f.pts) { const a = (x - mx) * cs + (y - my) * sn, b = -(x - mx) * sn + (y - my) * cs; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    const slutt = y0 + (y1 - y0) * u + 1, stor = Math.min(x1 - x0, y1 - y0) > 26; g.save(); g.clip(p); g.save(); g.translate(mx, my); g.rotate(dir); g.fillStyle = farge(c, f.fin ? 0.8 : 0.62); g.fillRect(x0 - 4, y0 - 4, x1 - x0 + 8, slutt - y0 + 4); g.lineCap = 'round'; const kurver = (f.fin ? [0.94, 0.985, 1.02, 1.055] : [0.85, 0.95, 1.04, 1.14]).map((k) => [k, new Path2D()]), lys = new Path2D();
    for (let y = y0; y < slutt; y += avst) { const q = kurver[(r() * 4) | 0][1]; let x = x0 - r() * 40; while (x < x1 + 4) { const l = 34 + r() * 50, d = (r() - 0.5) * 0.9; q.moveTo(x, y + d); q.lineTo(x + l, y - d); lys.moveTo(x + 3, y - avst * 0.25 + d); lys.lineTo(x + l - 3, y - avst * 0.25 - d); x += l + 1.5; } }
    g.lineWidth = avst * 0.95; for (const [k, q] of kurver) { g.strokeStyle = farge(c, k); g.stroke(q); } g.lineCap = 'butt'; g.setLineDash([4.5, 2.2]); g.lineWidth = avst * 0.26; g.strokeStyle = 'rgba(255,244,214,.27)'; g.stroke(lys); g.setLineDash([]);
    if (stor && !f.fin) { const tv = new Path2D(); for (let x = x0 + 9, i = 0; x < x1; x += 21, i++) for (let y = y0 + (i & 1) * 7; y < slutt - 6; y += 14) { tv.moveTo(x, y); tv.lineTo(x + 0.6, y + 8); } g.lineWidth = 1.7; g.strokeStyle = farge(c, 0.7); g.globalAlpha = 0.6; g.stroke(tv); g.globalAlpha = 1; } g.restore();
    if (u >= 1) { g.lineJoin = 'round'; for (const [w, a] of [[15, 0.07], [9, 0.09]]) { g.lineWidth = w; g.strokeStyle = `rgba(38,20,6,${a})`; g.stroke(p); } if (f.ringer) { g.lineWidth = 1.7; for (let y = f.b[1], i = 0; y < f.b[3]; y += 7.5, i++) for (let x = f.b[0] + (i & 1) * 5; x < f.b[2]; x += 10) { g.strokeStyle = (i + ((x * 7) | 0)) % 3 ? 'rgba(28,34,38,.75)' : 'rgba(236,240,232,.7)'; g.beginPath(); g.arc(x, y, 4, 0.3, 5.4); g.stroke(); } } } g.restore();
}
/** Syr én form så langt som q (0 til 1): konturen først, så fyllet. */
export function syForm(g, f, q = 1) {
    if (q <= 0) return; const r = tilf(f.seed); g.lineJoin = 'round';
    if (q >= 1) { g.save(); g.translate(1.6, 2.8); const p = mal(f); if (f.type === 'flate') { g.fillStyle = 'rgba(46,28,8,.3)'; g.fill(p); } else { g.lineCap = 'round'; g.lineWidth = f.w; g.strokeStyle = 'rgba(46,28,8,.26)'; g.stroke(p); } g.restore(); }
    if (f.type === 'strek') return snor(g, f, f.farge, f.w, q, r); if (f.type === 'satin') return satinsom(g, f, q, r);
    const u = f.kant ? K.klem((q - 0.35) / 0.65) : q; if (u > 0) leggsom(g, f, u, r); if (f.kant) snor(g, f, f.kant, f.w, K.klem(q / 0.45), r);
}
const FORM = new Map(), LAGER = new Map(); let lagret = 0; const TRINN = [0.35, 0.6, 1, 1.5, 2, 3, 4];
export const former = (n, lag) => { let f = FORM.get(n); if (!f) { f = lag().flat(3); if (FORM.size > 4000) FORM.delete(FORM.keys().next().value); FORM.set(n, f); } return f; };
function bilde(n, F, s) {
    const k = `${n}@${s}`; let b = LAGER.get(k); if (b) { LAGER.delete(k); LAGER.set(k, b); return b; }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const f of F) { x0 = Math.min(x0, f.b[0]); y0 = Math.min(y0, f.b[1]); x1 = Math.max(x1, f.b[2]); y1 = Math.max(y1, f.b[3]); }
    const [c, g] = lerret(Math.max(1, Math.ceil((x1 - x0) * s)), Math.max(1, Math.ceil((y1 - y0) * s))); g.scale(s, s); g.translate(-x0, -y0); for (const f of F) syForm(g, f); b = { c, x: x0, y: y0, w: c.width / s, h: c.height / s, px: c.width * c.height }; LAGER.set(k, b); lagret += b.px;
    while (lagret > 1.5e8 && LAGER.size > 1) { const [e, v] = LAGER.entries().next().value; LAGER.delete(e); lagret -= v.px; v.c.width = 0; } return b;
}
const legg = (g, n, F) => { const m = g.getTransform(), z = Math.hypot(m.a, m.b), s = TRINN.find((x) => x >= z * 0.96) ?? 4, b = bilde(n, F, s); g.drawImage(b.c, b.x, b.y, b.w, b.h); };
const [skisse, SK] = lerret();
/** Samler deler: d.ny(nøkkel, () => [former], DOMMatrix). */
export class Deler { constructor() { this.l = []; } ny(n, lag, m) { this.l.push([n, lag, m]); return this; } }
const synlig = (m, F) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const f of F) for (const [x, y] of [[f.b[0], f.b[1]], [f.b[2], f.b[1]], [f.b[0], f.b[3]], [f.b[2], f.b[3]]]) { const X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y); } return c > 0 && a < W && d > 0 && b < H; };
/** Tegner delene. o.q: hvor mye som er sydd. o.tegnet: hvor synlig opptegningen er. o.over: hvor mange former som sys samtidig. o.hull: nålehull langs strekene. */
export function gruppe(g, deler, o = {}) {
    const { q = 1, tegnet = 0.75, over = 9, hull = 0 } = o, B = g.getTransform(), L = deler.l.map(([n, lag, m]) => [n, former(n, lag), m ? B.multiply(m) : B]).filter((x) => synlig(x[2], x[1]));
    if (q >= 1) { for (const [n, F, m] of L) { g.setTransform(m); legg(g, n, F); } g.setTransform(B); return; }
    const alle = deler.l.map(([n, lag]) => former(n, lag).length), N = alle.reduce((a, b) => a + b, 0); if (tegnet > 0) { SK.setTransform(1, 0, 0, 1, 0, 0); SK.clearRect(0, 0, W, H); for (const [, F, m] of L) { SK.setTransform(m); for (const f of F) { const p = mal(f); if (f.type === 'flate') { SK.globalCompositeOperation = 'destination-out'; SK.fillStyle = '#000'; SK.fill(p); SK.globalCompositeOperation = 'source-over'; } SK.lineWidth = f.type === 'flate' ? 2 : 1.7; SK.strokeStyle = 'rgba(74,52,34,.8)'; SK.stroke(p); SK.lineWidth = 0.9; SK.strokeStyle = 'rgba(74,52,34,.35)'; SK.save(); SK.translate(1.4, -1); SK.stroke(p); SK.restore(); if (hull) { SK.fillStyle = `rgba(48,30,14,${0.75 * hull})`; for (let s = 4; s < f.L; s += 11) { const v = ved(f, s); SK.fillRect(v[0] - 1.2, v[1] - 1.2, 2.4, 2.4); } } } } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = tegnet; g.drawImage(skisse, 0, 0); g.globalAlpha = 1; }
    let i = 0; const start = new Map(); deler.l.forEach(([n, , m], j) => { start.set(j, i); i += alle[j]; }); const front = q * (N + over); deler.l.forEach(([n, lag, m0], j) => { const F = former(n, lag), m = m0 ? B.multiply(m0) : B, a = start.get(j); if (front <= a || !synlig(m, F)) return; g.setTransform(m); if (front >= a + F.length + over) return legg(g, n, F); F.forEach((f, k) => { const u = K.klem((front - a - k) / over); if (u >= 1) legg(g, `${n}#${k}`, [f]); else syForm(g, f, u); }); }); g.setTransform(B);
}
/** Linduken: vevde tråder over og under hverandre. Flis på 900 enheter, i to størrelser. */
export function linduk(side = 900) {
    const s = 2, n = side * s, [c, g] = lerret(n, n), D = g.createImageData(n, n), r = tilf(77), T = 180, st = n / T, A = Array.from({ length: T }, () => [0.93 + r() * 0.13, r() * TAU, 1 + (r() * 3 | 0)]), B = Array.from({ length: T }, () => [0.93 + r() * 0.13, r() * TAU, 1 + (r() * 3 | 0)]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (x / st) | 0, j = (y / st) | 0, a = A[i], b = B[j], u = (x / st) % 1, v = (y / st) % 1, over = (i + j) & 1, tv = over ? u : v, lg = over ? v : u, rund = 1 - (2 * tv - 1) ** 2, bue = 1 - 0.5 * (2 * lg - 1) ** 2, tr = over ? a[0] * (1 + 0.05 * Math.sin((y / n) * TAU * a[2] + a[1])) : b[0] * (1 + 0.05 * Math.sin((x / n) * TAU * b[2] + b[1])), l = (0.79 + 0.27 * rund * bue) * tr + (((x * 7919 + y * 104729) % 97) / 97 - 0.5) * 0.05, k = (y * n + x) * 4; D.data[k] = Math.min(255, 229 * l); D.data[k + 1] = Math.min(255, 213 * l); D.data[k + 2] = Math.min(255, 176 * l); D.data[k + 3] = 255; }
    g.putImageData(D, 0, 0); const [c1, g1] = lerret(side, side); g1.imageSmoothingQuality = 'high'; g1.drawImage(c, 0, 0, side, side); const [c0, g0] = lerret(side / 2, side / 2); g0.imageSmoothingQuality = 'high'; g0.drawImage(c1, 0, 0, side / 2, side / 2); return [[c, 0.5], [c1, 1], [c0, 2]];
}
/** Nål med tråd. (x,y) er spissen, a retningen den peker, traad er punkter tråden går gjennom. */
export function naal(g, x, y, a, s = 1, traad = null, c = G.rod) {
    g.save(); g.lineCap = g.lineJoin = 'round'; const L = 150 * s, ox = x - Math.cos(a) * L * 0.95, oy = y - Math.sin(a) * L * 0.95;
    if (traad) { const p = new Path2D(), P = [[ox, oy], ...traad]; p.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) { const m = i === P.length - 2 ? P[i + 1] : [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; p.quadraticCurveTo(...P[i], ...m); } if (P.length === 2) p.lineTo(...P[1]); g.save(); g.translate(5 * s, 9 * s); g.strokeStyle = 'rgba(40,24,8,.28)'; g.lineWidth = 4 * s; g.stroke(p); g.restore(); g.strokeStyle = farge(c, 0.62); g.lineWidth = 4.2 * s; g.stroke(p); g.setLineDash([5 * s, 3.4 * s]); g.strokeStyle = farge(c, 1.2); g.lineWidth = 2.5 * s; g.stroke(p); g.setLineDash([]); }
    g.translate(x, y); g.rotate(a); const p = new Path2D(`M0,0 C${-40 * s},${-3.4 * s} ${-110 * s},${-5 * s} ${-L},${-4.4 * s} C${-L - 7 * s},${-3 * s} ${-L - 7 * s},${3 * s} ${-L},${4.4 * s} C${-110 * s},${5 * s} ${-40 * s},${3.4 * s} 0,0Z`); g.save(); g.setTransform(new DOMMatrix([1, 0, 0, 1, 7 * s, 13 * s]).multiply(g.getTransform())); g.fillStyle = 'rgba(40,24,8,.3)'; g.fill(p); g.restore(); const q = g.createLinearGradient(0, -5 * s, 0, 5 * s); q.addColorStop(0, '#f8fafa'); q.addColorStop(0.45, '#aeb7bb'); q.addColorStop(1, '#4d565b'); g.fillStyle = q; g.fill(p); g.fillStyle = '#3a3026'; g.beginPath(); g.ellipse(-L * 0.95, 0, 6 * s, 1.5 * s, 0, 0, TAU); g.fill(); g.restore();
}
// Store bokstaver i satinsøm, tegnet med enkle strøk som i Bayeuxteppet. Høyden er 100.
const BOK = { A: ['M2,100 L30,0 L58,100', 'M12,66 H48', 'M18,0 H38', 60], D: ['M8,0 V100', 'M0,0 H26 C64,2 64,98 26,100 H0', 60], E: ['M8,0 V100', 'M0,0 H46 V10', 'M8,50 H36', 'M0,100 H46 V90', 50], F: ['M8,0 V100', 'M0,0 H46 V10', 'M8,48 H36', 'M0,100 H18', 48], H: ['M8,0 V100', 'M50,0 V100', 'M8,50 H50', 'M0,0 H16', 'M42,0 H58', 'M0,100 H16', 'M42,100 H58', 60], I: ['M8,0 V100', 'M0,0 H16', 'M0,100 H16', 18], K: ['M8,0 V100', 'M50,0 L10,54', 'M22,40 L52,100', 'M0,0 H16', 'M0,100 H16', 54], L: ['M8,0 V100', 'M0,0 H18', 'M0,100 H44 V86', 46], M: ['M8,100 L12,0 L38,66 L64,0 L68,100', 'M0,100 H16', 'M60,100 H76', 76], N: ['M8,100 V0 L52,100 V0', 'M0,100 H16', 'M44,0 H60', 60], O: ['M32,0 C-10,2 -10,98 32,100 C74,98 74,2 32,0', 64], P: ['M8,0 V100', 'M0,0 H26 C58,2 58,54 26,56 H8', 'M0,100 H18', 50], R: ['M8,0 V100', 'M0,0 H26 C56,2 56,50 26,52 H8', 'M26,52 L52,100', 'M0,100 H16', 54], S: ['M46,14 C38,-4 4,-4 6,24 C8,50 46,46 46,74 C46,104 6,104 2,84', 50], T: ['M26,0 V100', 'M0,10 V0 H52 V10', 'M18,100 H34', 52], U: ['M8,0 V66 C8,112 52,112 52,66 V0', 'M0,0 H16', 'M44,0 H60', 60], 1: ['M6,18 L20,0 V100', 'M8,100 H32', 34], 9: ['M44,34 C40,-10 4,-8 4,26 C4,60 42,58 44,30 C46,66 34,92 12,100', 48], '?': ['M4,24 C6,-8 54,-8 50,26 C48,46 28,44 28,72', 'M27,96 L29,98', 54], '·': ['M6,50 L8,52', 14] };
/** Tekst som deler. Hver bokstav er en egen del, så den kan sys bokstav for bokstav. Gir bredden. */
export function skrift(d, tekst, x, y, h, farger, w = 11, sperr = 18) { const s = h / 100; let bx = 0; [...tekst].forEach((b, i) => { if (b === ' ') return void (bx += 34 + sperr); const B = BOK[b], c = farger[i % farger.length]; if (d) d.ny(`bok${b}${c}${w}`, () => B.slice(0, -1).map((q) => satin(q, c, w)), new DOMMatrix().translate(x + bx * s, y).scale(s)); bx += B[B.length - 1] + sperr; }); return (bx - sperr) * s; }
