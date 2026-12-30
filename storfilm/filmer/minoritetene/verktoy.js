// Verktøy til De nasjonale minoritetene. Utklippet papir i ny drakt: hvert folk har sitt eget mønsterpapir, staten er grått skjemapapir, og de som blir borte, etterlater seg hull i arket.
import { lerret, klem, myk, bland, tilf } from '/stiler/kunst.js'; import { Papir, rund, boks } from '/filmer/klipp-tvbytte/figurer.js';
export { klem, myk, bland, tilf, rund, boks, lerret };
export const W = 1920, H = 1080, sin = Math.sin, cos = Math.cos, PI = Math.PI, n = (x) => +x.toFixed(1);
export const C = { natt: '#2b2f3f', blekk: '#33384a', krem: '#f4ead6', ark: '#ece0c8', papp: '#d8c4a0', stat: '#b9bec4', stat2: '#979ea8', stat3: '#747c89', stat4: '#555d6b', rust: '#b4553a', rust2: '#8a3c29', oker: '#d49b3f', oker2: '#a87426', mose: '#6f8054', mose2: '#4f5f3f', gran: '#3f5b4c', gran2: '#2e4539', tegl: '#c4714f', bla: '#4d7390', bla2: '#345368', himmel: '#c9d8d6', sjo: '#7fa3a8', sjo2: '#587f88', plomme: '#7a4a5e', plomme2: '#59334a', rosa: '#d99a8c', hud: '#ecc7a4', hud2: '#d9a27e', tre: '#a87a4f', tre2: '#7d5636', tre3: '#573b27', hvit: '#fbf6ea' };
export let TL, ORD, KART, SL = 1; const hent = async (f) => (await fetch('/filmer/minoritetene/data/' + f)).json();
export const [LER, g] = lerret(); let korn;
/** Mønsterpapir: små ruter som gjentas */
const M = {};
function rute(navn, w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); fn(q, w, h); M[navn] = g.createPattern(c, 'repeat'); }
function monstre() {
    const l = (q, f, b, ...P) => { q.strokeStyle = f; q.lineWidth = b; q.lineCap = 'round'; q.beginPath(); for (const [a, c, d, e] of P) { q.moveTo(a, c); q.lineTo(d, e); } q.stroke(); }, r = (q, f, x, y, a, b = a) => { q.fillStyle = f; q.beginPath(); q.ellipse(x, y, a, b, 0, 0, 7); q.fill(); };
    const L = 'rgba(255,250,232,.5)', D = 'rgba(40,28,40,.28)';
    rute('stripe', 22, 22, (q) => { q.fillStyle = L; q.fillRect(0, 0, 5, 22); q.fillStyle = D; q.fillRect(12, 0, 3, 22); });
    rute('ruter', 34, 34, (q) => { q.fillStyle = D; q.fillRect(0, 0, 12, 34); q.fillRect(0, 0, 34, 12); q.fillStyle = L; q.fillRect(21, 0, 3, 34); q.fillRect(0, 21, 34, 3); });
    rute('blomst', 46, 46, (q) => { for (const [x, y] of [[12, 12], [35, 35]]) { for (let i = 0; i < 5; i++) r(q, L, x + 6 * cos(i * 1.257), y + 6 * sin(i * 1.257), 4.4); r(q, 'rgba(120,40,40,.6)', x, y, 3); } l(q, D, 3, [30, 8, 38, 14], [6, 34, 14, 40]); });
    rute('strikk', 24, 20, (q) => l(q, L, 3.4, [0, 4, 12, 14], [12, 14, 24, 4]));
    rute('fiskebein', 28, 16, (q) => { l(q, D, 3, [0, 0, 14, 12], [14, 12, 28, 0]); l(q, L, 2, [0, 6, 14, 18], [14, 18, 28, 6], [0, -10, 14, 2], [14, 2, 28, -10]); });
    rute('prikk', 26, 26, (q) => { r(q, L, 7, 7, 4); r(q, L, 20, 20, 4); });
    rute('never', 60, 22, (q) => l(q, D, 3.4, [6, 6, 22, 6], [36, 16, 50, 16]));
    rute('vev', 40, 40, (q) => { q.fillStyle = L; for (const [x, y] of [[20, 20], [0, 0], [40, 0], [0, 40], [40, 40]]) { q.beginPath(); q.moveTo(x, y - 12); q.lineTo(x + 9, y); q.lineTo(x, y + 12); q.lineTo(x - 9, y); q.fill(); } l(q, D, 2.6, [20, 16, 20, 24]); });
    rute('skjema', 120, 34, (q) => { l(q, 'rgba(60,70,90,.34)', 2, [0, 30, 120, 30]); q.fillStyle = 'rgba(60,70,90,.26)'; q.fillRect(8, 17, 34, 5); q.fillRect(50, 17, 52, 5); });
    rute('linje', 30, 26, (q) => l(q, 'rgba(60,70,90,.2)', 2, [0, 20, 30, 20])); rute('tapet', 90, 90, (q) => { for (const [x, y] of [[22, 22], [67, 67]]) { q.fillStyle = 'rgba(255,250,232,.22)'; q.beginPath(); q.ellipse(x, y, 8, 17, 0, 0, 7); q.fill(); r(q, 'rgba(255,250,232,.22)', x - 13, y + 9, 5); r(q, 'rgba(255,250,232,.22)', x + 13, y + 9, 5); } });
    rute('plank', 200, 46, (q) => { l(q, 'rgba(60,34,20,.28)', 3, [0, 44, 200, 44]); l(q, 'rgba(60,34,20,.14)', 2.4, [20, 15, 90, 13], [120, 28, 180, 30]); });
    rute('fiber', 130, 110, (q) => { const t = tilf(5); for (let i = 0; i < 26; i++) { const x = t() * 130, y = t() * 110, a = t() * 6; l(q, i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(70,50,30,.12)', 1.4, [x, y, x + 13 * cos(a), y + 13 * sin(a)]); } });
}
/** Papiret. mono: alt blir én farge (til hull og omriss). gra: 0-1, hvor mye av klærne som er blitt skjemapapir. */
class Ark extends Papir {
    f(d, farge, h = 7) { if (this.mono) { g.fillStyle = this.mono; g.fill(typeof d === 'string' ? new Path2D(d) : d); return d; } return super.f(d, farge, h); }
    s(d, farge, w, h = 5) { if (this.mono) { g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = this.mono; g.stroke(typeof d === 'string' ? new Path2D(d) : d); return; } super.s(d, farge, w, h); }
    /** Ark med mønster */
    m(d, farge, monster, h = 7) { const q = this.f(d, farge, h); if (!this.mono && M[monster]) { g.fillStyle = M[monster]; g.fill(q); } return q; }
}
export const p = new Ark(g);
export async function last() {
    [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt; monstre();
    const [k, q] = lerret(960, 540), r = tilf(7), d = q.createImageData(960, 540); for (let i = 0; i < d.data.length; i += 4) { const v = 236 + r() * 19 - (r() > .985 ? 18 : 0); d.data[i] = v; d.data[i + 1] = v - 1; d.data[i + 2] = v - 4; d.data[i + 3] = 255; } q.putImageData(d, 0, 0);
    const [K, Q] = lerret(); Q.drawImage(k, 0, 0, W, H); Q.globalCompositeOperation = 'multiply'; const v = Q.createRadialGradient(960, 500, 560, 960, 540, 1280); v.addColorStop(0, '#fff'); v.addColorStop(.6, '#f4efe6'); v.addColorStop(1, '#a89e94'); Q.fillStyle = v; Q.fillRect(0, 0, W, H); korn = K;
}
export const ferdig = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(korn, 0, 0); g.globalCompositeOperation = 'source-over'; };
export const S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (i, w, k = 0) => { let q = 0; for (const [o, s] of ORD[i]) if (o === w && q++ === k) return S(i) + s; throw new Error(`Fant ikke «${w}» i replikk ${i}`); };
export const inn = (t, a, d = .6) => { const u = klem((t - a) / d) - 1; return t < a ? 0 : 1 + 2 * u * u * u + u * u; };
export const ut = (t, a, d = .5) => { const u = klem((t - a) / d); return u * u; };
export const mel = (t, a, b, d = .4) => myk(a, a + d, t) * (1 - myk(b, b + d, t));
export const paa = (t, a, b, d = .6) => (t < a || t > b + .5 ? 0 : inn(t, a, d) - ut(t, b));
export const kv = (t, K, d = .5) => K.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null);
export const kp = (t, K, d = .5) => [kv(t, K.map(([s, x]) => [s, x[0]]), d), kv(t, K.map(([s, x]) => [s, x[1]]), d)];
export const blunk = (t, f) => { const q = 3.9, k = Math.floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.6 - f; return 1 - klem(Math.abs(t - b) / .1); };
export const I = (x, y, s, r, fn, sx = 1) => { if (s > .005) p.i(x, y, s, r, fn, sx); };
export const al = (a, fn) => { if (a <= .01) return; g.save(); g.globalAlpha *= klem(a); fn(); g.restore(); };
export const poly = (P) => 'M' + P.map((q) => q.map(n).join(',')).join('L') + 'Z';
export const glo = (x, y, r, f, k = 1) => { if (k <= .01) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${f},${k})`); q.addColorStop(1, `rgba(${f},0)`); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
export const tone = (f, k) => { if (k <= .01) return; const c = f.split(',').map((x) => Math.round(255 - (255 - x) * k)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${c})`; g.fillRect(0, 0, W, H); g.restore(); };
export const blandf = (a, b, u) => { const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((x, i) => Math.round(bland(x, B[i], klem(u))).toString(16).padStart(2, '0')).join(''); };
/** Revet kant fra x0 til x1. fn(x) gir høyden. Gir to baner: fiberkanten og fargen. */
export const revet = (x0, x1, fn, bunn = 1400, fro = 3, steg = 13) => { const r = tilf(fro), P = []; for (let x = x0; x <= x1; x += steg) { const y = fn(x); P.push([x, y + (r() - .5) * 7, y + 7 + r() * 8]); } const d = (k) => new Path2D(`M${x0},${bunn} L` + P.map((q) => n(q[0]) + ',' + n(q[k])).join('L') + ` L${n(P.at(-1)[0])},${bunn}Z`); return [d(1), d(2)]; };
export const lagpapir = ([a, b], f, h = 11, mo = 'fiber', kant = '#fffaf0') => { p.f(a, kant, h); p.m(b, f, mo, 0); };
export const ground = (f) => { g.fillStyle = f; g.fillRect(-200, -200, W + 400, H + 400); g.fillStyle = M.fiber; g.fillRect(-200, -200, W + 400, H + 400); };
export const monster = (navn, x, y, w, h) => { g.fillStyle = M[navn]; g.fillRect(x, y, w, h); };
export const skilt = (x, y, s, tekst, f = C.krem, tf = C.blekk, px = 54, r = 0) => { if (s <= .01) return; I(x, y, s, r, () => { g.font = `${px}px Slab`; g.letterSpacing = '0px'; const w = g.measureText(tekst).width + px * .95; p.f(boks(-w / 2, -px * .8, w, px * 1.52, 5), f, 8); p.t(tekst, 0, px * .32, px, tf, 'Slab'); }); };
/** Snakkeboble i klippet papir. (hx,hy) er munnen. */
export function boble(x, y, w, h, hx, hy, k, tekst, f = C.hvit, px = 54, mo) { if (k <= .01) return; I(hx, hy, k, 0, () => { const a = x - hx, b = y - hy, l = Math.hypot(a, b) || 1, nx = -b / l * 22, ny = a / l * 22; p.f(poly([[a * .75 + nx, b * .75 + ny], [0, 0], [a * .75 - nx, b * .75 - ny]]), f, 6); p.m(boks(a - w / 2, b - h / 2, w, h, 26), f, mo, 7); p.f(poly([[a * .75 + nx * .8, b * .75 + ny * .8], [a * .25, b * .25], [a * .75 - nx * .8, b * .75 - ny * .8]]), f, 0); if (typeof tekst === 'function') I(a, b, 1, 0, tekst); else p.t(tekst, a, b + px * .33, px, C.blekk, 'Slab'); }); }
/** Klippelinja: stiplet strek som løper rundt noe. k: 0-1 */
export const klippelinje = (d, k, f = C.stat4, L = 1600, w = 6) => { if (k <= .01) return; const q = new Path2D(d); g.save(); g.lineCap = 'butt'; g.lineWidth = w; g.strokeStyle = f; const r = L * klem(k), D = []; let s = 0; while (s < r) { D.push(Math.min(20, r - s), 14); s += 34; } if (D.length % 2) D.push(0); D[D.length - 1] += L * 4; g.setLineDash(D); g.stroke(q); g.restore(); };
/** Saksa. aapen 0-1 */
export const saks = (x, y, s, r, aapen = .5) => I(x, y, s, r, () => { for (const k of [-1, 1]) I(0, 0, 1, k * .34 * aapen, () => { p.f(`M-9,8 L9,8 L${k * 5 + 3},-150 Q${k * 2},-164 ${k * -4},-150Z`, k > 0 ? '#cfd5da' : '#aeb6be', 5); p.s(rund(k * -22, 66, 24, 34, k * .3), C.stat4, 13, 5); p.s('M0,6 L' + k * -14 + ',34', C.stat4, 14, 3); }); p.f(rund(0, 0, 8), C.stat4, 2); });
/** Tegner noe én gang og bruker bildet igjen. ox, oy: der nullpunktet ligger i ruta. */
const LAGER = new Map(); export function fast(nokkel, w, h, ox, oy, fn, op = 1.5) {
    let c = LAGER.get(nokkel); if (!c) { const M0 = g.getTransform(), A = g.globalAlpha; const [k, q] = lerret(Math.ceil(w * op), Math.ceil(h * op)); const [bak, bq] = lerret(); bq.drawImage(LER, 0, 0); for (let y = 0; y < h * op; y += H) for (let x = 0; x < w * op; x += W) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.setTransform(op, 0, 0, op, ox * op - x, oy * op - y); fn(); g.restore(); q.drawImage(LER, x, y); } g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.drawImage(bak, 0, 0); g.restore(); g.setTransform(M0); g.globalAlpha = A; c = k; LAGER.set(nokkel, c); }
    return { tegn: () => g.drawImage(c, -ox, -oy, w, h), c };
}
/** Hull i arket med formen til det fn tegner. Varmt: 0-1, lys gjennom hullet. */
export function hull(nokkel, w, h, ox, oy, fn, varm = 0, op = 1.3) {
    const lag = (v) => fast(`${nokkel}|hull${v}`, w, h, ox, oy, () => {
        const form = (f, dx, dy) => { g.save(); g.translate(dx, dy); p.mono = f; fn(); p.mono = null; g.restore(); };
        const [a, A] = lerret(), M0 = g.getTransform(); for (let i = 0; i < 12; i++) form('#fffaf0', 4 * cos(i * PI / 6), 4 * sin(i * PI / 6)); form('#2d2a33', 0, 0);
        const [b, B] = lerret(); B.drawImage(LER, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.restore(); form('#000', 0, 0); A.drawImage(LER, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.restore();
        form(v ? '#ffdf9a' : '#494652', 7, 11); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(a, 0, 0); g.globalCompositeOperation = 'destination-over'; g.drawImage(b, 0, 0); g.restore(); g.setTransform(M0);
    }, op);
    lag(0).tegn(); if (varm > .01) al(varm, () => lag(1).tegn());
}
