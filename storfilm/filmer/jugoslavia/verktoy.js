// Felles for Jugoslavia: tider knyttet til ord, sying, rakning, løse tråder og tekst.
import { Deler, gruppe, former, spiss, naal, syForm, strek, skrift } from '/stiler/broderi.js'; import { W, H, TAU, klem, myk, bland, lerret, tilf } from '/stiler/kunst.js';
export { klem, myk, bland, TAU, tilf, lerret, W, H };
const tl = await (await fetch('/filmer/jugoslavia/data/tidslinje.json')).json(), ord = await (await fetch('/filmer/jugoslavia/data/ord.json')).json();
export const SLUTT = tl.slutt, N = (i) => tl.replikker[i].start, E = (i) => tl.replikker[i].slutt;
/** Når et ord blir sagt. nr: hvilken gang ordet kommer i replikken. */
export const O = (i, w, nr = 0) => { const h = ord[i].filter(([x]) => x === w)[nr]; if (!h) throw new Error(`Ordet «${w}» finnes ikke i replikk ${i}: ${ord[i].map((x) => x[0]).join(' ')}`); return N(i) + h[1]; };
export const P12 = (t) => Math.floor(t * 12 + 1e-6) / 12, u = (a, b, t) => klem((t - a) / (b - a)), blunk = (t, f = 0) => ((t + f) % 3.7 < 0.13 ? 1 : 0), puls = (a, b, t, inn = 0.4, ut = 0.4) => myk(a, a + inn, t) * (1 - myk(b, b + ut, t));
export const DEL = (g, f, o) => { const d = new Deler(); f(d); gruppe(g, d, o); };
/** Syr fram fra a til b. ut: rakner opp igjen fra det tidspunktet, på ut_d sekunder. */
export const SY = (g, t, a, b, f, o = {}) => { const { ut = 1e9, ud = 1.4, over = 5 } = o; if (t < a || t > ut + ud) return; const q = t > ut ? 1 - u(ut, ut + ud, t) : u(a, b, t); if (q > 0) DEL(g, f, { q, tegnet: 0, over }); };
/** Bare opptegnet på duken: de som er borte. */
export function bar(g, lag, a = 1, farge = '#f3ead2', w = 2.6) { if (a <= 0) return; const d = new Deler(); lag(d); g.save(); const B = g.getTransform(); for (const [n, f, m] of d.l) { g.setTransform(m ? B.multiply(m) : B); for (const x of former(n, f)) { if (x.type === 'satin') continue; const p = new Path2D(); x.pts.forEach(([X, Y], i) => (i ? p.lineTo(X, Y) : p.moveTo(X, Y))); g.globalAlpha = a; g.lineWidth = w; g.setLineDash([9, 7]); g.strokeStyle = farge; g.stroke(p); } } g.restore(); }
/** Tekst som blir sydd med nål mellom a og b, og raknet fra slutt. */
export function tekst(g, t, s, x, y, h, farger, a, b, w = 12, slutt = 1e9) {
    if (t < a || t > slutt + 1.2) return; const d = new Deler(), br = skrift(null, s, 0, 0, h, farger, w); skrift(d, s, x - br / 2, y, h, farger, w); const q = klem((t - a) / (b - a)); if (t > slutt) return gruppe(g, d, { q: 1 - (t - slutt) / 1.2, tegnet: 0, over: 3 }); if (q >= 1) return gruppe(g, d); const n = d.l.reduce((k, [n_, l]) => k + former(n_, l).length, 0), pos = q * n; let i = 0, sp;
    for (const [n_, l, m] of d.l) for (const f of former(n_, l)) { const v = klem(pos - i); if (v > 0) { g.save(); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); syForm(g, f, v); g.restore(); const p = spiss(f, v), P = m.transformPoint(new DOMPoint(p[0], p[1])); sp = [P.x, P.y, f.farge]; } i++; }
    if (sp) nal(g, sp[0], sp[1], t, sp[2], h / 110);
}
export function nal(g, X, Y, t, c = '#c8402f', s = 0.8) { const k = Math.abs(Math.sin(t * 8.5)), nx = X + 30 * k * s, ny = Y - 30 * k * s; naal(g, nx, ny, 2.35, Math.max(0.5, s), [[nx + 140 * s, ny - 20 * s], [nx + 80 * s, ny + 90 * s], [X + 20 * s, Y + 40 * s], [X, Y]], c); }
/** Tekst uten nål. q er hvor mye som er sydd. */
export const navn = (g, s, x, y, h, farge = '#f3ead2', q = 1, w = 13) => { if (q <= 0) return; const b = skrift(null, s, 0, 0, h, [farge], w); DEL(g, (d) => skrift(d, s, x - b / 2, y, h, [farge], w), { q, tegnet: 0, over: 3 }); };
/** Tråd gjennom punkter, sydd så langt som q. */
export function traad(g, pkt, c = '#1f1d22', w = 8, q = 1, seed = 7, fra = 0) {
    if (q <= fra) return null; const P = []; for (let i = 0; i < pkt.length - 1; i++) { const a = pkt[Math.max(0, i - 1)], b = pkt[i], e = pkt[i + 1], f = pkt[Math.min(pkt.length - 1, i + 2)], n = Math.max(5, Math.round(Math.hypot(e[0] - b[0], e[1] - b[1]) / 16)); for (let k = 0; k < n; k++) { const s = k / n; P.push([0, 1].map((j) => 0.5 * (2 * b[j] + (e[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * e[j] - f[j]) * s * s + (3 * b[j] - a[j] - 3 * e[j] + f[j]) * s * s * s))); } } P.push(pkt.at(-1));
    const M = P.length - 1, L = P.slice(Math.floor(fra * M), Math.max(2, Math.ceil(q * M) + 1)); if (L.length < 2) return null; const f = strek(L, c, w)[0]; f.seed = seed; g.save(); syForm(g, f, 1); g.restore(); return L.at(-1);
}
/** Løs trådende som krøller seg. */
export function ende(g, x, y, r, l, t, c = '#c8402f', w = 6, f = 0) { const P = []; let a = r, X = x, Y = y; for (let i = 0; i <= 22; i++) { P.push([X, Y]); a += 0.16 * Math.sin(i * 0.55 + t * 2.2 + f) + 0.05; X += Math.cos(a) * l / 22; Y += Math.sin(a) * l / 22; } const s = strek(P, c, w)[0]; s.seed = 9; syForm(g, s, 1); }
/** Hele gruppa får samme styrke, så ingen deler skinner gjennom hverandre. */
const [slor, SL_] = lerret();
export function toning(g, a, f) { if (a <= 0) return; if (a >= 1) return f(g); SL_.setTransform(1, 0, 0, 1, 0, 0); SL_.clearRect(0, 0, W, H); SL_.setTransform(g.getTransform()); f(SL_); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(slor, 0, 0); g.restore(); }
/** Farger alt som er tegnet i feltet (multiply). */
export const toneflate = (g, farge, a, x = -1150, y = -650, w = 2300, h = 1300) => { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.fillStyle = farge; g.fillRect(x, y, w, h); g.restore(); };
export const glod = (g, x, y, r, a, f = '255,206,120') => { if (a <= 0.01) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${f},${a})`); q.addColorStop(1, `rgba(${f},0)`); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
/** Bare omrisset av et menneske, stiplet og uten ansikt. De som er borte. */
const [om, OM] = lerret();
export function omriss(g, lag, a = 1, farge = '#f7f1e2', w = 3.4) {
    if (a <= 0) return; const d = new Deler(); lag(d); const B = g.getTransform(), F = []; for (const [n, f, m] of d.l) for (const x of former(n, f)) if (x.type === 'flate' && Math.max(x.b[2] - x.b[0], x.b[3] - x.b[1]) > 44) { const p = new Path2D(); x.pts.forEach(([X, Y], i) => (i ? p.lineTo(X, Y) : p.moveTo(X, Y))); F.push([p, m ? B.multiply(m) : B]); }
    OM.setTransform(1, 0, 0, 1, 0, 0); OM.globalCompositeOperation = 'source-over'; OM.clearRect(0, 0, W, H); OM.lineJoin = 'round'; OM.strokeStyle = farge; OM.lineWidth = 2 * w; for (const [p, m] of F) { OM.setTransform(m); OM.stroke(p); } OM.globalCompositeOperation = 'destination-out'; OM.fillStyle = '#000'; for (const [p, m] of F) { OM.setTransform(m); OM.fill(p); }
    // klipper linja opp i sting
    OM.setTransform(B); OM.lineWidth = 5; OM.beginPath(); for (let y = -700; y < 700; y += 17) { OM.moveTo(-1200, y); OM.lineTo(1200, y + 0.01); } OM.stroke(); OM.setTransform(1, 0, 0, 1, 0, 0); OM.globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(om, 0, 0); g.restore();
}
