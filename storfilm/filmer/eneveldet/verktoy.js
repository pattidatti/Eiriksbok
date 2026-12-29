// Verktøy til Eneveldet: én lang verden i utklippet papir, fra København til Eidsvoll. Bygger på verktøyene til katarina, og papiret kommer fra klipp-tvbytte.
import { lerret, klem, myk, bland, tilf } from '/stiler/kunst.js'; import { Papir, rund, boks } from '/filmer/klipp-tvbytte/figurer.js'; import { kamera, hast } from '/motor/kamera.js';
export { klem, myk, bland, tilf, rund, boks, lerret };
export const W = 1920, H = 1080, GULV = 880, sin = Math.sin, cos = Math.cos, PI = Math.PI, n = (x) => +x.toFixed(1);
export const C = { natt: '#241a3c', bla: '#24507a', bla2: '#173a5c', himmel: '#f0c58a', himmel2: '#f9e2b8', rosa: '#f6b9a8', fersken: '#ffd9b0', krem: '#fff3da', gull: '#f3bb3c', gull2: '#c98a1e', rod: '#c8324a', rod2: '#8f1f3c', mint: '#7cc9ae', gronn: '#3f8a5f', gronn2: '#2c6449', tre: '#c08a52', tre2: '#8f5f35', tre3: '#6b4426', gra: '#a7a3b0', lilla: '#7a4d96', hud: '#f8d0ae', hud2: '#e6a37e', svart: '#2a2233', hav: '#3f92b8', hav2: '#2a6d97', sno: '#f4f7fb', russ: '#58a878' };
export let TL, ORD, KART, SL = 1; const hent = async (f) => (await fetch('/filmer/eneveldet/data/' + f)).json();
export const [LER, g] = lerret(); export const p = new Papir(g); let korn;
export async function last() {
    [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt;
    const [k, q] = lerret(960, 540), r = tilf(7), d = q.createImageData(960, 540); for (let i = 0; i < d.data.length; i += 4) { const v = 238 + r() * 17 - (r() > .985 ? 20 : 0); d.data[i] = v; d.data[i + 1] = v - 2; d.data[i + 2] = v - 6; d.data[i + 3] = 255; } q.putImageData(d, 0, 0);
    const [K, Q] = lerret(); Q.drawImage(k, 0, 0, W, H); Q.globalCompositeOperation = 'multiply'; const v = Q.createRadialGradient(960, 500, 520, 960, 540, 1250); v.addColorStop(0, '#fff'); v.addColorStop(.6, '#f3ece2'); v.addColorStop(1, '#b8a48e'); Q.fillStyle = v; Q.fillRect(0, 0, W, H); korn = K;
}
export const ferdig = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(korn, 0, 0); g.globalCompositeOperation = 'source-over'; };
export const S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (i, w, k = 0) => { let q = 0; for (const [o, s] of ORD[i]) if (o === w && q++ === k) return S(i) + s; throw new Error(`Fant ikke «${w}» i replikk ${i}`); };
/** Papir som spretter på plass (0 til 1, litt forbi) */
export const inn = (t, a, d = .5) => { const u = klem((t - a) / d) - 1; return t < a ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; };
export const ut = (t, a, d = .45) => { const u = klem((t - a) / d); return u * u; };
/** 0 til 1 og tilbake igjen */
export const mel = (t, a, b, d = .4) => myk(a, a + d, t) * (1 - myk(b, b + d, t));
/** Synlig fra a til b: inn med sprett, ut med fart */
export const paa = (t, a, b, d = .5) => (t < a || t > b + .45 ? 0 : inn(t, a, d) - ut(t, b));
/** Verdier over tid: [[tid, verdi], ...] */
export const kv = (t, K, d = .4) => K.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null);
export const kp = (t, K, d = .4) => [kv(t, K.map(([s, x]) => [s, x[0]]), d), kv(t, K.map(([s, x]) => [s, x[1]]), d)];
export const blunk = (t, f) => { const q = 3.4, k = Math.floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.2 - f; return 1 - klem(Math.abs(t - b) / .09); };
export const rist = (t, a, k = 1) => (t < a ? 0 : k * 14 * Math.exp(-(t - a) * 5) * sin((t - a) * 60));
let KAM = [960, 540, 1]; export const settKam = (k) => { KAM = k; };
/** Et lag i dybden. d: 1 er der skuespillerne står, mindre er lenger bak. */
export const lag = (d, fn) => { const z = Math.pow(KAM[2], d); g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-960 - (KAM[0] - 960) * d, -540 - (KAM[1] - 540) * d); fn(); g.restore(); };
export const I = (x, y, s, r, fn, sx = 1) => p.i(x, y, s, r, fn, sx);
export const al = (a, fn) => { if (a <= .01) return; g.save(); g.globalAlpha *= klem(a); fn(); g.restore(); };
export const kam = (P) => { for (const h of hast(P)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(P); };
export const poly = (P) => 'M' + P.map((q) => q.map(n).join(',')).join('L') + 'Z';
/** Lys: tegnes uten papirkant */
export const glo = (x, y, r, f, k = 1) => { if (k <= .01) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${f},${k})`); q.addColorStop(1, `rgba(${f},0)`); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
export const tone = (f, k) => { if (k <= .01) return; const c = f.split(',').map((x) => Math.round(255 - (255 - x) * k)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${c})`; g.fillRect(0, 0, W, H); g.restore(); };
/** En dukke på spor: [x, hopp, vipp]. Den vugger mens den glir. */
export const gli = (t, K, d = .8) => { const x = kv(t, K, d), v = (kv(t + .04, K, d) - kv(t - .04, K, d)) / .08; return { x, hopp: Math.abs(sin(t * 11)) * 14 * klem(Math.abs(v) / 260), r: klem(v / 7000, -.09, .09) }; };
/** Lagene i ett bilde: B bakerst, M kulisser, A skuespillere, F foran */
export const LAG = { B: [], M: [], A: [], F: [], T: [] };
/** Stedene langs den ene lange veien. ved(sted, dybde, fn): tegner med 0 til 1920 rundt stedet, også i lag som ligger lenger bak. */
export const STED = { by: 960, slott: 3360, sal: 5760, plass: 8160, bygd: 11400, eids: 13800 };
export const ved = (c, d, fn) => { g.save(); g.translate((STED[c] - 960) * d, 0); fn(); g.restore(); };
export const synlig = (a, b, d = 1) => { const x = 960 + (KAM[0] - 960), h = 1100 / KAM[2]; return a < x + h && b > x - h; };
export const kamx = () => KAM[0];
export const snakk = (t, a, b) => mel(t, a, b, .15) * (.32 + .28 * sin(t * 15));
export const bue = (a, b, u, h) => [bland(a[0], b[0], u), bland(a[1], b[1], u) - h * sin(PI * u)];
/** Tegner på et sted langs veien, med lokale tall fra 0 til 1920 */
export const her = (c, fn) => { g.save(); g.translate(STED[c] - 960, 0); fn(); g.restore(); };
