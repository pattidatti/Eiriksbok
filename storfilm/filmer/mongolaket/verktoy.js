// Verktøy til Mongolåket: tidene, duken, bordene, overgangene der duken rulles videre, og skrift som sys.
import { G, Deler, gruppe, linduk, skrift, former, spiss, naal, flate, strek, satin, sirkel, syForm, toem, ror } from '/stiler/broderi.js'; import { W, H, TAU, klem, myk, bland, lerret, tilf } from '/stiler/kunst.js'; import { kamera, hast } from '/motor/kamera.js';
export { G, Deler, gruppe, skrift, former, spiss, naal, flate, strek, satin, sirkel, syForm, toem, ror, W, H, TAU, klem, myk, bland, lerret, tilf };
export let TL, ORD, KART, SL = 1; const hent = async (f) => (await fetch('/filmer/mongolaket/data/' + f)).json();
export async function last() { [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt; }
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (i, w, k = 0) => { let n = 0; for (const [o, s] of ORD[i]) if (o === w && n++ === k) return TL.replikker[i].start + s; throw new Error(`Fant ikke «${w}» i replikk ${i}`); }, S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
export const T = (x = 0, y = 0, s = 1, r = 0, sx = 1) => new DOMMatrix().translate(x, y).rotate((r * 180) / Math.PI).scale(s * sx, s);
export const D = (g, f, o) => { const d = new Deler(); f(d); gruppe(g, d, o); };
export const P12 = (t) => Math.floor(t * 12 + 1e-6) / 12, q = (x, n = 1) => Math.round(x * n) / n, u = (t, a, d = 0.5) => klem((t - a) / d), blunk = (t, f = 0) => ((t + f) % 3.4 < 0.13 ? 1 : 0);
/** Myk vei fra 0 til 1, med litt overslag når ting dumper på plass. */
export const pop = (t, a, d = 0.45, o = 1.7) => { const x = klem((t - a) / d) - 1; return t < a ? 0 : 1 + (o + 1) * x * x * x + o * x * x; }, inn = (t, a, d = 0.6) => myk(a, a + d, t), dunk = (t, a, k = 1) => (t < a ? 0 : k * Math.exp(-(t - a) * 6) * Math.sin((t - a) * 42));
export const kam = (P) => { for (const h of hast(P)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(P); };
export const verden = (g, k, fn) => { g.save(); g.translate(W / 2, H / 2); g.scale(k[2], k[2]); g.translate(-k[0], -k[1]); fn(); g.restore(); };
// ---------------------------------------------------------------- duk
const DUK = {}, FARGE = { lin: null, is: '#a6c4ea', natt: '#5a6c9c', gull: '#f0c878', hav: '#4d7ba6', rod: '#d98a70', gress: '#cfd59a' }; let VIG;
export function startDuk() {
    const L = linduk(), g0 = lerret(1, 1)[1]; for (const [n, f] of Object.entries(FARGE)) DUK[n] = L.map(([c, s]) => { let k = c; if (f) { const [b, B] = lerret(c.width, c.height); B.drawImage(c, 0, 0); B.globalCompositeOperation = 'multiply'; B.fillStyle = f; B.fillRect(0, 0, c.width, c.height); k = b; } const p = g0.createPattern(k, 'repeat'); p.setTransform(new DOMMatrix().scale(s)); return p; });
    const [v, V] = lerret(); VIG = v; const r = V.createRadialGradient(W / 2, H * 0.46, 560, W / 2, H / 2, 1230); r.addColorStop(0, 'rgba(40,26,12,0)'); r.addColorStop(0.6, 'rgba(40,26,12,.08)'); r.addColorStop(1, 'rgba(24,14,8,.42)'); V.fillStyle = r; V.fillRect(0, 0, W, H);
}
export const vignett = (g) => g.drawImage(VIG, 0, 0);
export function duk(g, navn = 'lin', a = 1, b = [-400, -400, W + 800, H + 800]) { if (a <= 0) return; const z = Math.hypot(g.getTransform().a, g.getTransform().b); g.save(); g.globalAlpha *= a; g.fillStyle = DUK[navn][z > 1.5 ? 0 : z > 0.7 ? 1 : 2]; g.fillRect(...b); g.restore(); }
/** Kryssøm-border oppe og nede, som på russiske håndklær: ruter, stjerner og haner. */
export function bord(g, x0 = 0, x1 = W, rull = 0) {
    const F = Math.floor((x0 - rull) / 240) * 240; D(g, (d) => { for (let a = F; a + rull < x1; a += 240) for (const [y, s] of [[46, 1], [1034, -1]]) { const m = Math.abs(Math.round(a / 240)) % 2; d.ny(`mbord|${m}`, () => { const c = m ? G.rod : G.blaa, F_ = [satin('M-2,44 H242', G.rod, 9), satin('M-2,-40 H242', G.gull, 7)]; for (const [x, k] of [[0, 34], [240, 34]]) F_.push(flate(`M${x - k},0 L${x},${-k + 4} L${x + k},0 L${x},${k - 4}Z`, G.rod, { dir: 0.8, avst: 2.6, w: 2.4 }), flate(`M${x - 14},0 L${x},-13 L${x + 14},0 L${x},13Z`, G.gull, { avst: 2.3, w: 2 }));
        F_.push(flate('M78,14 C70,-4 84,-14 104,-10 C116,-8 124,-14 128,-28 C140,-36 152,-28 150,-18 L162,-14 L149,-8 C150,10 136,22 116,22 C104,24 90,22 78,14Z', c, { dir: 0.2, avst: 2.4, w: 2.2 }), satin('M84,10 C64,8 58,-14 72,-26 M88,4 C76,-4 78,-20 88,-26', G.gull, 7), strek('M110,22 V34 M122,22 V34', G.strek, 2.4), flate(sirkel(140, -20, 2.6), '#f3ead0', { avst: 1.4, w: 1.2 }), satin('M176,-18 L196,18 M196,-18 L176,18', G.gronn, 6)); return F_; }, T(a + rull, y, 1, 0, 1).multiply(T(0, 0, 1, 0, 1).scale(1, s))); } });
}
/** Navn som sys bokstav for bokstav. x er midten. */
export function navn(g, s, x, y, h, qq = 1, farge = G.rod, w = 13) { if (qq <= 0) return; const f = Array.isArray(farge) ? farge : [farge], b = skrift(null, s, 0, 0, h, f, w); D(g, (d) => skrift(d, s, x - b / 2, y, h, f, w), { q: klem(qq), tegnet: 0, over: 3 }); }
/** Lapp av lin bak et navn, så det kan leses oppå mønster. */
export function lapp(g, s, x, y, h, qq = 1, farge = G.rod, w = 13) { if (qq <= 0) return; const b = skrift(null, s, 0, 0, h, [farge], w), k = klem(qq * 3); D(g, (d) => d.ny(`lapp|${s}|${h}`, () => { const a = b / 2 + h * 0.5, c = h * 0.42; return [flate(`M${-a},${-c} L${a},${-c - 3} L${a - 3},${h + c} L${-a + 4},${h + c - 2}Z`, '#efe4c4', { fin: 1, avst: 3, w: 3, dir: 0 })]; }, T(x, y, 0.6 + 0.4 * k)), k < 1 ? { q: k, tegnet: 0 } : {}); navn(g, s, x, y, h, qq * 1.4 - 0.3, farge, w); }
// ---------------------------------------------------------------- overganger
const som = (g, x) => D(g, (d) => { for (let y = -10; y < H; y += 60) d.ny('skjot', () => [satin('M-13,0 L13,30 L-13,60', G.rod, 7), strek('M0,0 V60', '#8a7a58', 3)], T(x, y)); });
/** Duken rulles videre. dx, dy er retningen det nye kommer inn fra. */
export function rull(g, v, fra, til, dx, dy) {
    const X = -dx * W * v, Y = -dy * H * v, del = (x, y, f) => { if (Math.abs(x) >= W || Math.abs(y) >= H) return; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); f(g); g.restore(); };
    del(X, Y, fra); del(X + dx * W, Y + dy * H, til); if (dx && v > 0 && v < 1) som(g, dx > 0 ? X + W : X); if (dy && v > 0 && v < 1) { g.save(); g.translate(0, dy > 0 ? Y + H : Y); g.rotate(-Math.PI / 2); g.translate(0, 0); for (let k = 0; k < 2; k++) { som(g, 0); g.translate(0, H - 20); } g.restore(); }
}
const [LM, GM] = lerret();
/** Nytt bilde vokser fram i en rund medaljong fra punktet (px, py). ut = 1: det gamle bildet krymper til en medaljong og blir borte i punktet. */
export function dykk(g, x, fra, til, px, py, ut = 0) {
    const v = ut ? 1 - x : x, e = v * v * (3 - 2 * v), r = 1110 * e, s = Math.min(1, Math.max(r / 545, 0.02)), k = myk(0, 0.8, v), cx = bland(px, W / 2, k), cy = bland(py, H / 2, k); (ut ? til : fra)(g); if (r < 6) return;
    GM.setTransform(1, 0, 0, 1, 0, 0); GM.clearRect(0, 0, W, H); GM.save(); GM.translate(cx, cy); GM.scale(s, s); GM.translate(-W / 2, -H / 2); (ut ? fra : til)(GM); GM.restore();
    g.save(); g.beginPath(); g.arc(cx, cy, r + 14, 0, TAU); g.fillStyle = 'rgba(40,24,8,.35)'; g.fill(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip(); g.drawImage(LM, 0, 0); g.restore();
    D(g, (d) => d.ny('medring', () => [satin(sirkel(0, 0, 500), G.gull, 26), strek(sirkel(0, 0, 515), G.rod, 6), strek(sirkel(0, 0, 485), G.rod, 6)], T(cx, cy, Math.max(0.02, r / 500))));
}
