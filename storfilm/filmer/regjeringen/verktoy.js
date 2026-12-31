// Verktøy til Regjeringen: et dukkehus i utklippet papir, der hvert rom er et sted i filmen. Bygger på verktøyene til eneveldet, og papiret kommer fra klipp-tvbytte.
import { lerret, klem, myk, bland, tilf } from '/stiler/kunst.js'; import { Papir, rund, boks } from '/filmer/klipp-tvbytte/figurer.js'; import { kamera, hast } from '/motor/kamera.js';
export { klem, myk, bland, tilf, rund, boks, lerret };
export const W = 1920, H = 1080, sin = Math.sin, cos = Math.cos, PI = Math.PI, n = (x) => +x.toFixed(1);
export const C = { natt: '#20233f', blekk: '#2d2b45', krem: '#fdf1d8', krem2: '#ecd9b2', sennep: '#eaa92f', sennep2: '#c07f16', korall: '#ee6a50', rod: '#d23c3f', rod2: '#9d2533', tur: '#249393', tur2: '#17686b', mint: '#9ed3c0', oliven: '#8f9440', oliven2: '#646a2a', bla: '#3b6ea5', bla2: '#274b78', himmel: '#bfe0e2', rosa: '#f4b3a6', lilla: '#7b5a94', tre: '#bd8250', tre2: '#8f5b34', tre3: '#5f3a22', gra: '#a8a6b2', gra2: '#7c7b8c', gra3: '#55566c', hvit: '#fffaf0', gull: '#f4c044', gull2: '#c98f1f', hud: '#f5cba7', sno: '#eef4f8' };
export let TL, ORD, KART, SL = 1; const hent = async (f) => (await fetch('/filmer/regjeringen/data/' + f)).json();
export const [LER, G0] = lerret(); export let g = G0; export const p = new Papir(g); let korn;
export async function last() {
    [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt;
    const [k, q] = lerret(960, 540), r = tilf(7), d = q.createImageData(960, 540); for (let i = 0; i < d.data.length; i += 4) { const v = 240 + r() * 15 - (r() > .985 ? 18 : 0); d.data[i] = v; d.data[i + 1] = v - 2; d.data[i + 2] = v - 5; d.data[i + 3] = 255; } q.putImageData(d, 0, 0);
    const [K, Q] = lerret(); Q.drawImage(k, 0, 0, W, H); Q.globalCompositeOperation = 'multiply'; const v = Q.createRadialGradient(960, 520, 620, 960, 540, 1280); v.addColorStop(0, '#fff'); v.addColorStop(.6, '#f7f1e8'); v.addColorStop(1, '#bfae9c'); Q.fillStyle = v; Q.fillRect(0, 0, W, H); korn = K;
}
export const ferdig = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(korn, 0, 0); g.globalCompositeOperation = 'source-over'; };
export const S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (i, w, k = 0) => { let q = 0; for (const [o, s] of ORD[i]) if (o === w && q++ === k) return S(i) + s; throw new Error(`Fant ikke «${w}» i replikk ${i}`); };
export const inn = (t, a, d = .5) => { const u = klem((t - a) / d) - 1; return t < a ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; };
export const ut = (t, a, d = .45) => { const u = klem((t - a) / d); return u * u; };
export const mel = (t, a, b, d = .4) => myk(a, a + d, t) * (1 - myk(b, b + d, t));
export const paa = (t, a, b, d = .5) => (t < a || t > b + .45 ? 0 : inn(t, a, d) - ut(t, b));
export const kv = (t, K, d = .4) => K.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null);
export const kp = (t, K, d = .4) => [kv(t, K.map(([s, x]) => [s, x[0]]), d), kv(t, K.map(([s, x]) => [s, x[1]]), d)];
export const blunk = (t, f) => { const q = 3.4, k = Math.floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.2 - f; return 1 - klem(Math.abs(t - b) / .09); };
export const rist = (t, a, k = 1) => (t < a ? 0 : k * 14 * Math.exp(-(t - a) * 5) * sin((t - a) * 60));
export const I = (x, y, s, r, fn, sx = 1) => { if (Math.abs(s) > .004) p.i(x, y, s, r, fn, sx); };
export const al = (a, fn) => { if (a <= .01) return; g.save(); g.globalAlpha *= klem(a); fn(); g.restore(); };
export const kam = (P) => { for (const h of hast(P)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(P); };
export const poly = (P) => 'M' + P.map((q) => q.map(n).join(',')).join('L') + 'Z';
export const glo = (x, y, r, f, k = 1) => { if (k <= .01) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${f},${k})`); q.addColorStop(1, `rgba(${f},0)`); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
/** Mørkner det som er tegnet i rommet (0,0 til 1920,1080) */
export const mork = (f, k, w = W, h = H) => { if (k <= .01) return; const c = f.split(',').map((x) => Math.round(255 - (255 - x) * klem(k))); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${c})`; g.fillRect(-10, -10, w + 20, h + 20); g.restore(); };
export const gli = (t, K, d = .8) => { const x = kv(t, K, d), v = (kv(t + .04, K, d) - kv(t - .04, K, d)) / .08, f = klem(Math.abs(v) / 260); return { x, hopp: Math.abs(sin(t * 11)) * 16 * f, r: klem(v / 7000, -.09, .09), gaa: sin(t * 11) * f, v }; };
export const snakk = (t, a, b) => mel(t, a, b, .15) * (.34 + .3 * sin(t * 15));
export const bue = (a, b, u, h) => [bland(a[0], b[0], u), bland(a[1], b[1], u) - h * sin(PI * u)];
/** Egne tilfeldige tall til ting nummer i. Små frø rett etter hverandre gir ellers nesten like tall. */
export const spredt = (i) => tilf(Math.imul(i + 1, 2654435761) | 0);
/** Fall: [forskyvning nedover, fart] fra tida a, lander på h med et lite sprett */
export const fall = (t, a, h, G = 2600) => { if (t < a) return 0; const T = Math.sqrt(2 * h / G), q = t - a; if (q < T) return G * q * q / 2; const v = q - T, T2 = .34; return v < T2 ? h - 46 * sin(PI * v / T2) : h; };
/** Tegner noe én gang og bruker bildet igjen. Alt som skiller to figurer, må stå i nøkkelen. */
const LAGER = new Map(); export function fast(nokkel, w, h, ox, oy, fn, op = 1) {
    let c = LAGER.get(nokkel); if (!c) { const [k, q] = lerret(Math.ceil(w * op), Math.ceil(h * op)), gml = g; g = p.g = q; q.setTransform(op, 0, 0, op, ox * op, oy * op); fn(); g = p.g = gml; LAGER.set(nokkel, (c = k)); } // egen flate, så utsnittet til rommet ikke klipper i det som lagres
    return (x = 0, y = 0, s = 1) => g.drawImage(c, x - ox * s, y - oy * s, w * s, h * s);
}
export const skilt = (x, y, s, tekst, f = C.krem, tf = C.blekk, px = 54, r = 0) => { if (s <= .01) return; I(x, y, s, r, () => { g.font = `${px}px Slab`; g.letterSpacing = '0px'; const w = g.measureText(tekst).width + px * .95; p.f(boks(-w / 2, -px * .8, w, px * 1.52, px * .2), f, 8); p.t(tekst, 0, px * .32, px, tf, 'Slab'); }); };
/** Snakkeboble i klippet papir. (hx,hy) er munnen. */
export function boble(x, y, w, h, hx, hy, k, tekst, f = C.hvit, px = 54, tf = C.blekk) { if (k <= .01) return; I(hx, hy, k, 0, () => { const a = x - hx, b = y - hy, l = Math.hypot(a, b) || 1, nx = -b / l * 22, ny = a / l * 22; p.f(poly([[a * .75 + nx, b * .75 + ny], [0, 0], [a * .75 - nx, b * .75 - ny]]), f, 6); p.f(boks(a - w / 2, b - h / 2, w, h, 30), f, 8); p.f(poly([[a * .75 + nx * .8, b * .75 + ny * .8], [a * .25, b * .25], [a * .75 - nx * .8, b * .75 - ny * .8]]), f, 0); if (typeof tekst === 'function') I(a, b, 1, 0, tekst); else { const L = [].concat(tekst); L.forEach((s, i) => p.t(s, a, b + px * .33 + (i - (L.length - 1) / 2) * px * 1.12, px, tf, 'Slab')); } }); }
