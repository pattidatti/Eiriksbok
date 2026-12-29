// Nødsårene i broderi. Ett langt ullteppe uten klipp, der veien går fra venstre til høyre: stua og skogen i innlandet, kirka, brygga, havet, og kornlagrene i Danmark.
// Kornveien er en gulltråd gjennom teppet. Over teppet ligger to runde broderier: kartet og Eidsvoll. Alt følger ordene i data/ord.json.
import { linduk, gruppe, Deler, toem } from '/stiler/broderi.js'; import { noling, hast, kamera } from '/motor/kamera.js';
import * as X from './ting.js'; import { T, C } from './folk.js'; import { N, E, O, SLUTT, P12, u, myk, bland, puls, klem, lerret, tilf, TAU, W, H, DEL, bar } from './verktoy.js';
import { skog, stua, kirken } from './scener1.js'; import { kyst, sjo, danmark, BRUDD } from './scener2.js'; import { kartet, eidsvoll, KART, EID, startRunde } from './scener3.js';
const X0 = -3600, X1 = 7900;
export const KP = [
    [0, -780, 640, 1.42], [N(1) - 0.6, -780, 640, 1.42], [N(1) + 2.0, -120, 610, 1.42], [N(2) - 0.4, -120, 610, 1.42], [N(2) + 2.8, -360, 540, 1.0], [O(2, 'men') - 0.3, -360, 540, 1.0], [O(2, 'men') + 3.5, 3300, 540, 0.6], [N(3) - 0.2, 6350, 560, 0.84],
    [E(3) - 0.4, 6350, 560, 0.84], [E(3) + 2.5, 4500, 540, 0.62], [N(4) + 3.9, 2880, 560, 0.98], [E(5) + 0.1, 2880, 560, 0.98], [N(6) + 3.0, 3950, 520, 0.86], [E(6) - 0.1, 3950, 520, 0.86], [N(7) + 2.9, ...KART, 0.8], [N(8) + 0.5, ...KART, 0.8], [N(8) + 4.0, 6750, 540, 0.9],
    [O(9, 'og', 1) - 1.0, 6750, 540, 0.9], [O(9, 'og', 1) + 2.8, 4150, 520, 0.84], [N(11) - 1.6, 4150, 520, 0.84], [N(11) + 1.3, 2970, 560, 1.02], [O(12, 'men') - 0.6, 2970, 560, 1.02], [O(12, 'men') + 2.4, 50, 540, 0.6], [N(13) + 0.8, -2510, 545, 1.0],
    [E(13) - 0.2, -2510, 545, 1.0], [N(14) + 1.2, -2250, 620, 1.36], [E(14) + 2.4, -2250, 620, 1.36], [O(15, 'i') + 0.35, -500, 550, 0.72], [O(15, 'to') + 0.5, 1330, 580, 1.0], [N(16) - 1.9, 1330, 580, 1.0], [N(16) + 0.7, 3500, 540, 0.62], [O(16, 'korn') + 0.6, 5100, 560, 0.95],
    [O(16, 'seiler'), 5100, 560, 0.95], [E(16) + 0.2, 3950, 535, 0.82], [E(17) + 0.4, 3950, 535, 0.82], [N(18) + 2.9, 4000, 640, 1.3], [E(18) + 0.1, 4000, 640, 1.3], [N(19) + 2.3, 3480, 540, 0.82], [N(22) - 1.6, 3480, 540, 0.82], [N(22) + 1.2, 2700, 570, 1.16],
    [E(22) - 1.2, 2700, 570, 1.16], [N(23) + 3.0, ...KART, 0.8], [E(23) - 0.2, ...KART, 0.8], [N(24) + 2.6, ...EID, 0.86], [E(25) + 0.1, ...EID, 0.86], [N(26) + 2.8, 1410, 600, 1.12], [E(26) + 0.7, 1410, 600, 1.12], [N(27) + 2.4, 3700, 545, 0.86], [SLUTT + 1, 3700, 545, 0.86],
];
let KAM, BORD, VIG, KORN_; const mal = [];
export async function start() {
    KAM = kamera(KP); for (const h of hast(KP)) console.warn('Kamera haster', JSON.stringify(h)); for (const n of noling(KP)) console.warn('nøling', JSON.stringify(n));
    const g0 = lerret(1, 1)[1]; linduk().forEach(([c, s]) => { const p = g0.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(s)); mal.push(p); });
    { const [c, g] = lerret(1200, 1200), r = tilf(5); for (let i = 0; i < 6; i++) { g.fillStyle = ['#3a2a20', '#403025', '#36271e'][i % 3]; g.fillRect(0, i * 200, 1200, 200); for (let k = 0; k < 70; k++) { g.strokeStyle = r() < 0.5 ? 'rgba(20,12,8,.22)' : 'rgba(150,110,76,.10)'; g.lineWidth = 1 + r() * 2; const y = i * 200 + r() * 200, a = r() * 6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(400, y + a, 800, y - a, 1200, y); g.stroke(); } g.fillStyle = 'rgba(10,6,4,.7)'; g.fillRect(0, i * 200, 1200, 4); } BORD = g0.createPattern(c, 'repeat'); }
    { const [v, V] = lerret(); VIG = v; const q = V.createRadialGradient(W * 0.5, H * 0.46, 560, W / 2, H / 2, 1260); q.addColorStop(0, 'rgba(18,20,34,0)'); q.addColorStop(0.6, 'rgba(18,20,34,.10)'); q.addColorStop(1, 'rgba(12,12,24,.5)'); V.fillStyle = q; V.fillRect(0, 0, W, H); }
    await startRunde();
}
const komp = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return `rgb(${c.map((x, i) => Math.min(255, Math.round((x * 255) / [215, 200, 165][i])))})`; };
/** Duken: indigofarget ull i nord, som går over i varmt lin i sør. */
function duk(g, z) {
    g.fillStyle = BORD; g.fillRect(X0 - 2500, -2400, X1 - X0 + 5000, 5600); g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40 * z; g.shadowOffsetY = 16 * z; g.fillStyle = '#5d7488'; g.fillRect(X0, 0, X1 - X0, 1080); g.restore();
    g.fillStyle = z > 1.2 ? mal[0] : z > 0.7 ? mal[1] : mal[2]; g.fillRect(X0, 0, X1 - X0, 1080); g.save(); g.globalCompositeOperation = 'multiply'; const q = g.createLinearGradient(X0, 0, X1, 0), s = (x, c) => q.addColorStop((x - X0) / (X1 - X0), komp(c)); s(X0, '#5b7088'); s(400, '#6b859c'); s(2700, '#7f9dad'); s(4100, '#93a9ab'); s(5300, '#c9b98f'); s(X1, '#dcc594'); g.fillStyle = q; g.fillRect(X0, 0, X1 - X0, 1080); g.restore();
}
/** Bordene: åttebladsroser oppe, kornaks nede. Kornet rakner når blokaden kommer, ett aks om gangen ut fra havet. */
function border(g, t, a, b) {
    const d = new Deler(), tomt = new Deler(); for (let x = Math.floor(a / 120) * 120; x < b; x += 120) { if (x < X0 || x >= X1) continue; const i = Math.round(x / 120), dod = t < N(3) - 3.2 ? x < 3600 : t > BRUDD + 0.4 + Math.abs(x - 4150) / 900 && t < N(27) + 1.5 + Math.abs(x - 4150) / 900 && x < 5300;
        d.ny(`rose|${i & 1}`, () => X.rose(i & 1), T(x + 60, 50, 0.92)); for (const y of [100, 980]) d.ny('blinje', () => X.blinje(), T(x, y)); (dod ? tomt : d).ny('aksbit', () => X.aksbit(), T(x + 60, 1030)); }
    gruppe(g, d); bar(g, (e) => { e.l.push(...tomt.l); }, 0.5);
}
function snodd(g, t, k, cam) { if (k <= 0) return; g.setTransform(1, 0, 0, 1, 0, 0); const d = new Deler(); for (let i = 0; i < 46; i++) { const r = tilf(i * 91 + 3), dyb = 0.6 + r() * 0.9, x = (((r() * 2400 - cam.x * cam.z * dyb * 0.9 + 30 * Math.sin(t * (0.5 + r()) + i)) % 2100) + 2100) % 2100 - 80, y = ((r() * 1300 + P12(t) * (70 + 70 * dyb)) % 1200) - 60; d.ny('nfnugg', () => X.fnuggF(), T(x, y, dyb * 1.15)); } g.save(); g.globalAlpha = k; gruppe(g, d); g.restore(); }
const [ut, U] = lerret();
export function tegn(t) {
    const [cx, cy, z] = KAM(t), g = U, cam = { x: cx, y: cy, z }; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); const a = cx - W / 2 / z, b = cx + W / 2 / z, oppe = cy - H / 2 / z, nede = cy + H / 2 / z;
    duk(g, z); if (nede > 0) { g.save(); g.beginPath(); g.rect(X0, 104, X1 - X0, 872); g.clip();
        if (a < 650 && b > -1950) skog(g, t); if (a < -1600) stua(g, t); if (a < 2110 && b > 630) kirken(g, t); if (b > 2500 && a < 5500) sjo(g, t, 0); if (a < 3500 && b > 2000) kyst(g, t); if (b > 5300) danmark(g, t); if (b > 2500 && a < 5500) sjo(g, t, 1); g.restore(); border(g, t, a - 130, b + 10); }
    if (oppe < -500 && b > KART[0] - 760 && a < KART[0] + 760) kartet(g, t); if (oppe < -500 && b > EID[0] - 760 && a < EID[0] + 760) eidsvoll(g, t);
    snodd(g, t, Math.max(1 - myk(O(2, 'men') + 0.6, O(2, 'men') + 2.4, t), myk(O(12, 'men') + 0.5, O(12, 'men') + 1.6, t) * (1 - myk(N(13) - 0.6, N(13) + 0.3, t)), myk(O(15, 'i') - 0.6, O(15, 'i') + 0.8, t) * (1 - myk(N(16) - 1.4, N(16) + 0.2, t))), cam);
    g.setTransform(1, 0, 0, 1, 0, 0); const natt = myk(N(16) - 1.4, N(16) + 2.4, t) * (1 - myk(E(17) - 0.2, N(18) + 2.2, t)); if (natt > 0) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.86 * natt; g.fillStyle = '#4a5f9c'; g.fillRect(0, 0, W, H); g.restore(); lys(g, t, natt, cam); }
    g.drawImage(VIG, 0, 0); return ut;
}
/** Lyktene om natta, tegnet oppå mørket. */
function lys(g, t, k, c) {
    const S = (x, y) => [W / 2 + (x - c.x) * c.z, H / 2 + (y - c.y) * c.z], glod = (x, y, r, a, f = '255,214,120') => { const [X_, Y] = S(x, y), R = r * c.z; if (X_ < -R || X_ > W + R) return; const q = g.createRadialGradient(X_, Y, 0, X_, Y, R); q.addColorStop(0, `rgba(${f},${a})`); q.addColorStop(1, `rgba(${f},0)`); g.fillStyle = q; g.fillRect(X_ - R, Y - R, 2 * R, 2 * R); }; g.save(); g.globalCompositeOperation = 'lighter'; const f = 0.9 + 0.1 * Math.sin(P12(t) * 9);
    for (const [x, y, r, a] of LYKTER(t)) glod(x, y, r, a * k * f); const L = KJEGLE(t); if (L) { const [x, y] = S(L[0], L[1]), [p, q] = S(L[2], L[3]), v = Math.atan2(q - y, p - x), l = Math.hypot(p - x, q - y) * 1.35, gr = g.createRadialGradient(x, y, 0, x, y, l); gr.addColorStop(0, `rgba(255,226,150,${0.5 * k})`); gr.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.arc(x, y, l, v - 0.17, v + 0.17); g.fill(); } g.restore();
}
import { LYKTER, KJEGLE } from './scener2.js';
