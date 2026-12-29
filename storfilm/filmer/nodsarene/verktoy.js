// Felles for Nødsårene: tider knyttet til ord, duken, gulltråden og halvsydde ting.
import { Deler, gruppe, former, spiss, naal, syForm, strek, skrift } from '/stiler/broderi.js'; import { W, H, TAU, klem, myk, bland, lerret, tilf } from '/stiler/kunst.js';
export { klem, myk, bland, TAU, tilf, lerret, W, H };
const tl = await (await fetch('/filmer/nodsarene/data/tidslinje.json')).json(), ord = await (await fetch('/filmer/nodsarene/data/ord.json')).json();
export const SLUTT = tl.slutt, N = (i) => tl.replikker[i].start, E = (i) => tl.replikker[i].slutt;
/** Når et ord blir sagt. nr: hvilken gang ordet kommer i replikken. */
export const O = (i, w, nr = 0) => { const h = ord[i].filter(([x]) => x === w)[nr]; if (!h) throw new Error(`Ordet «${w}» finnes ikke i replikk ${i}: ${ord[i].map((x) => x[0]).join(' ')}`); return N(i) + h[1]; };
export const P12 = (t) => Math.floor(t * 12 + 1e-6) / 12, u = (a, b, t) => klem((t - a) / (b - a)), blunk = (t, f = 0) => ((t + f) % 3.7 < 0.13 ? 1 : 0), puls = (a, b, t, inn = 0.4, ut = 0.4) => myk(a, a + inn, t) * (1 - myk(b, b + ut, t));
export const DEL = (g, f, o) => { const d = new Deler(); f(d); gruppe(g, d, o); };
/** Ting som mangler: bare opptegnet på duken, med prikker rundt. */
export function bar(g, lag, a = 1, farge = '#f3ead2', w = 2.6) { if (a <= 0) return; const d = new Deler(); lag(d); g.save(); const B = g.getTransform(); for (const [n, f, m] of d.l) { g.setTransform(m ? B.multiply(m) : B); for (const x of former(n, f)) { if (x.type === 'satin') continue; const p = new Path2D(); x.pts.forEach(([X, Y], i) => (i ? p.lineTo(X, Y) : p.moveTo(X, Y))); g.globalAlpha = a; g.lineWidth = w; g.setLineDash([9, 7]); g.strokeStyle = farge; g.stroke(p); } } g.restore(); }
/** Tekst som blir sydd med nål mellom a og b. */
export function tekst(g, t, s, x, y, h, farger, a, b, w = 12, slutt = 1e9) {
    if (t < a || t > slutt + 1.4) return; const d = new Deler(), br = skrift(null, s, 0, 0, h, farger, w); skrift(d, s, x - br / 2, y, h, farger, w); const q = klem((t - a) / (b - a)); if (t > slutt) return gruppe(g, d, { q: 1 - (t - slutt) / 1.4, tegnet: 0, over: 3 }); if (q >= 1) return gruppe(g, d); const n = d.l.reduce((k, [n_, l]) => k + former(n_, l).length, 0), pos = q * n; let i = 0, sp;
    for (const [n_, l, m] of d.l) for (const f of former(n_, l)) { const v = klem(pos - i); if (v > 0) { g.save(); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); syForm(g, f, v); g.restore(); const p = spiss(f, v), P = m.transformPoint(new DOMPoint(p[0], p[1])); sp = [P.x, P.y, f.farge]; } i++; }
    if (sp) { const [X, Y, c] = sp, k = Math.abs(Math.sin(t * 8.5)), nx = X + 30 * k, ny = Y - 30 * k; naal(g, nx, ny, 2.35, 0.8, [[nx + 140, ny - 20], [nx + 80, ny + 90], [X + 20, Y + 40], [X, Y]], c); }
}
export const navn = (g, s, x, y, h, farge = '#f3ead2', q = 1, w = 13) => { if (q <= 0) return; const b = skrift(null, s, 0, 0, h, [farge], w); DEL(g, (d) => skrift(d, s, x - b / 2, y, h, [farge], w), { q, tegnet: 0, over: 3 }); };
/** Gulltråden. pkt: punkter den går gjennom. q: hvor mye som er sydd. dirr: hvor mye den skjelver. */
export function gulltraad(g, pkt, t, o = {}) {
    const { q = 1, w = 9, dirr = 0, c = '#eab53a', fra = 0 } = o; if (q <= fra) return; const P = []; for (let i = 0; i < pkt.length - 1; i++) { const a = pkt[Math.max(0, i - 1)], b = pkt[i], e = pkt[i + 1], f = pkt[Math.min(pkt.length - 1, i + 2)], n = Math.max(6, Math.round(Math.hypot(e[0] - b[0], e[1] - b[1]) / 24)); for (let k = 0; k < n; k++) { const s = k / n; P.push([0, 1].map((j) => 0.5 * (2 * b[j] + (e[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * e[j] - f[j]) * s * s + (3 * b[j] - a[j] - 3 * e[j] + f[j]) * s * s * s))); } } P.push(pkt.at(-1));
    const M = P.length - 1, L = P.slice(Math.floor(fra * M), Math.max(2, Math.ceil(q * M) + 1)).map(([x, y], i) => [x, y + dirr * Math.sin(i * 0.5) * Math.sin(t * 34)]); if (L.length < 2) return; g.save(); g.lineCap = 'round'; const f = strek(L, c, w)[0]; f.seed = 7; syForm(g, f, 1); g.restore(); return L;
}
/** Avrevet trådende som krøller seg. x, y er festet, vei er 1 mot høyre og -1 mot venstre. */
export function ende(g, x, y, vei, l, t, a) { if (l < 6) return; const P = []; for (let i = 0; i <= 26; i++) { const s = i / 26, k = s * s; P.push([x + vei * l * s * (1 - 0.35 * k), y + 60 * k * a + 24 * k * Math.sin(s * 9 + t * 5) * a - 90 * k * k * a * Math.sin(s * 4)]); } const f = strek(P, '#eab53a', 9)[0]; f.seed = 9; g.save(); syForm(g, f, 1); g.restore(); }
/** Tegner noe halvt gjennomsiktig: hele gruppa får samme styrke, så ingen deler skinner gjennom hverandre. */
const [slor, SL_] = lerret();
export function toning(g, a, f) { if (a <= 0) return; if (a >= 1) return f(g); SL_.setTransform(1, 0, 0, 1, 0, 0); SL_.clearRect(0, 0, W, H); SL_.setTransform(g.getTransform()); f(SL_); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(slor, 0, 0); g.restore(); }
