// Verktøy til Rwanda-filmen: akvarell og blekk. Fargen flyter fritt mellom naboene. Blekket er det noen har skrevet ned.
import { klem, myk, bland, tilf, TAU } from '/stiler/kunst.js'; import { Ark, kurve, flate, penn, punkter } from '/stiler/akvarell.js'; import { kamera, hast } from '/motor/kamera.js';
import * as N from '/filmer/lofotfisket-akvarell/natur.js'; export { N, klem, myk, bland, tilf, TAU, kurve, flate, penn, punkter };
export const { lin, rad, ell, pol, lukk, REKT } = N, { sin, cos, PI, abs, min, max, floor } = Math, W = 1920, H = 1080;
export let T, TL, ORD, KART, SL = 1; const smaa = +(new URLSearchParams(globalThis.location?.search ?? '').get('w') || 1920) < 900, hent = async (f) => (await fetch('/filmer/rwanda/data/' + f)).json();
export const C = { rod: '#b5472f', gronn: '#6f9a4e', gronn2: '#4d7a45', bla: '#4a7fb0', bla2: '#2f5a88', gul: '#e3ac38', brun: '#96704c', brun2: '#6b4a36', jord: '#b5653f', krem: '#f3e8cf', hvit: '#faf5e9', svart: '#3a3540', gull: '#dfa938', lilla: '#7d6688', papir: '#f6ecd2', hud: '#8a5a3c', khaki: '#c8ae7c' };
export async function last() {
    [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt; T = new Ark(smaa ? .5 : 1);
    for (const [n, u] of [['Skrift', '/filmer/lofotfisket-akvarell/fonter/skrift.woff2'], ['Slab', '/stiler/fonter/slab.woff2']]) { const f = new FontFace(n, `url(${u})`); await f.load(); document.fonts.add(f); }
    settBlek();
}
// ---------- bleking. blek(k, fn): k = 0 er full farge, 1 er bare papir og blekk
let BL = 0; const HUSK = {}, PAP = [250, 246, 236];
const vask = (c, k) => { const n = c + '|' + k; if (HUSK[n]) return HUSK[n]; let r, g, b, a = 1; if (c[0] === '#') { const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join('') : c.slice(1); [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); } else [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number); const m = [r, g, b].map((v, i) => Math.round(v + (PAP[i] - v) * k)); return (HUSK[n] = `rgba(${m},${+(a * (a < 1 ? 1 - k : 1)).toFixed(3)})`); };
export const blek = (k, fn) => { const f = BL; BL = Math.round((1 - (1 - f) * (1 - klem(k))) * 40) / 40; fn(); BL = f; };
export function settBlek() { const op = T.op.bind(T); T.op = (h, p, c, ...r) => { if (BL && !h && !T.rec) c = typeof c === 'string' ? vask(c, BL) : { ...c, s: c.s.map((v) => (Array.isArray(v) ? [v[0], vask(v[1], BL)] : vask(v, BL))) }; return op(h, p, c, ...r); }; }
const ops = {}; export const fast = (k, fn) => T.spill((ops[k] ??= T.opptak(fn)));
export const S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (i, w, k = 0) => { let q = 0; for (const [o, s] of ORD[i]) if (o === w && q++ === k) return S(i) + s; throw new Error(`Fant ikke «${w}» i replikk ${i}`); };
export const inn = (t, a, d = .5) => { const u = klem((t - a) / d) - 1; return t < a ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; };
export const mel = (t, a, b, d = .4) => myk(a, a + d, t) * (1 - myk(b, b + d, t));
export const kv = (t, K, d = .4) => K.reduce((q, [s, x, e]) => (q === null ? x : bland(q, x, myk(s, s + (e ?? d), t))), null);
/** Punkt over tid: [[tid, [x, y], varighet], ...] */
export const kp = (t, K, d = .4) => [kv(t, K.map(([s, x, e]) => [s, x[0], e]), d), kv(t, K.map(([s, x, e]) => [s, x[1], e]), d)];
export const blunk = (t, f = 0) => { const q = 3.4, k = floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.2 - f; return 1 - klem(abs(t - b) / .1); };
export const gli = (t, a, b) => { const x = klem((t - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };
export const G = (x, y, s, r, fn, sx = 1) => T.gr(x, y, s, r, fn, sx);
/** Fargen renner ut: k = 1 er full farge, 0 er bare blekk. */
export const farge = (k, fn) => { if (T.rec) return fn(); const a = T.A.globalAlpha; T.A.globalAlpha = a * klem(k); fn(); T.A.globalAlpha = a; };
/** Gjennomsiktig, både farge og blekk */
export const al = (k, fn) => { if (k <= .01) return; if (k > .99) return fn(); const a = T.A.globalAlpha, b = T.B.globalAlpha; T.A.globalAlpha = a * k; T.B.globalAlpha = b * k; fn(); T.A.globalAlpha = a; T.B.globalAlpha = b; };
export const klipp = (d, fn) => { const p = flate(d); for (const g of [T.A, T.B]) { g.save(); g.setTransform(T.M); g.clip(p); } fn(); for (const g of [T.A, T.B]) g.restore(); T.sett(); };
/** Tekst som følger flytting og skalering */
export const skriv = (x, y, s, px, o = {}) => T.tekst(x, y, s, px, { fet: px * .016, ...o });
export function lem(p, w, c, sk = 'rgba(60,40,60,.3)') { const d = flate([kurve(p, 0, 8)]); T.op(1, d, '#f00', w + 4.6); T.op(1, d, '#000', w); T.op(0, d, c, w); if (sk) T.op(0, flate([kurve(p.map(([x, y]) => [x - w * .22, y + w * .1]), 0, 8)]), sk, w * .4); }
/** Skygge på bakken under noen */
export const bakkeskygge = (x, y, b, k = .26) => T.op(0, flate(ell(x, y, b, b * .16, 20)), { r: [x, y, b * .2, b], s: [[0, `rgba(60,44,70,${k})`], [1, 'rgba(60,44,70,0)']] });
/** En papirlapp eller et skilt med tekst */
export function lapp(x, y, s, r, tekst, px, o = {}) { if (s <= .02) return; G(x, y, s, r, () => { const L = Array.isArray(tekst) ? tekst : [tekst]; T.B.save(); T.B.font = `${px}px ${o.font ?? 'Skrift'}`; const b = max(...L.map((q) => T.B.measureText(q).width)) / 2 + px * .45, h = L.length * px * .56 + px * .22; T.B.restore(); const P = [kurve([[-b, -h], [0, -h - 5], [b, -h + 3], [b + 4, 0], [b - 2, h], [0, h + 4], [-b + 3, h - 2], [-b - 4, 0]], 1, 5)]; T.op(0, flate([P[0].map(([a, c]) => [a + 7, c + 9])]), 'rgba(50,40,70,.25)'); T.f(P, o.bg ?? C.papir, 3); L.forEach((q, i) => skriv(0, (i - (L.length - 1) / 2) * px * 1.1 + px * .32, q, px, { farge: o.farge, font: o.font, hvit: o.hvit })); }); }
export let KAM = [960, 540, 1], TR = 0; // TR: tida uten 12 bilder i sekundet, til store lysskifter
/** Lag i dybden: d = 1 følger papiret, mindre er lenger bak */
export const lag = (d, fn) => G((KAM[0] - 960) * (1 - d), (KAM[1] - 540) * (1 - d), 1, 0, fn);
export const kam = (P) => { for (const h of hast(P)) console.warn('Kamera haster', JSON.stringify(h)); return P.length < 2 ? () => P[0].slice(1) : kamera(P); };
/** Scener: {f: når den begynner, inn: [type, x, y, varighet, etter], kam(t), tegn(t)}. type: 0 fra et punkt, 1 mot høyre, 2 mot venstre, 3 ned, 4 opp. etter: hvor lenge fargen ligger bak blekket */
export function spiller(K) {
    const rendre = (i, t, forrige) => {
        const k = K[i], l = t - k.f, t12 = floor(t * 12 + 1e-6) / 12; KAM = k.kam(t); TR = t; T.ny('#fff'); T.M = T.M.translate(960, 540).scale(KAM[2]).translate(-KAM[0], -KAM[1]); T.sett(); k.tegn(t12, t12 - k.f);
        const [ty, x, y, d, e] = k.inn, R = (v) => -420 + (ty === 0 ? 2500 : ty < 3 ? 3000 : 2150) * v * (.35 + .65 * v), fr = (q, dd) => (d ? [x, y, l >= dd + q ? 9999 : R(klem((l - q) / dd)), ty] : [960, 540, 9999, 0]);
        return T.ferdig({ T: t, kam: KAM, blekk: fr(0, d), farge: k.fargeInn ? [x, y, l > k.fargeInn[1] ? 9999 : -420 + 2900 * gli(l, ...k.fargeInn), 0] : fr(e, d), forrige, ramme: 34 });
    };
    return (t) => { let i = K.length - 1; while (i && K[i].f > t + 1e-6) i--; let f = null; if (i && t - K[i].f < K[i].inn[3] + K[i].inn[4]) { rendre(i - 1, t, null); f = T.kopi(); } return rendre(i, t, f); };
}
