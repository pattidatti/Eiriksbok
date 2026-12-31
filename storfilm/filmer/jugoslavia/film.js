// Jugoslavia i broderi: hele filmen er ett lappeteppe. Hver lapp er et sted, og kelimborden holder dem sammen. Vi går fra lapp til lapp uten klipp, og ser hele teppet til slutt.
import { linduk, toem, Deler, gruppe } from '/stiler/broderi.js'; import { noling, hast, kamera } from '/motor/kamera.js'; import { kelim } from './ting.js'; import { T } from './folk.js';
import { N, E, SLUTT, lerret, W, H, tilf } from './verktoy.js'; import { sarajevo, tunnel } from './scener1.js'; import { kart, startKart } from './scener2.js'; import { torget, landsby, srebrenica, minnet } from './scener3.js';
const PX = 2420, PY = 1420, A = [0, 0], B = [0, -PY], C1 = [PX - 270, 90], C2 = [PX + 270, 90], V = [PX, -PY], D = [0, PY], S = [-PX, 0], M = [-PX, -PY], NAR = [0, 262, 1.5], v = 0.86;
export const LAPPER = [[A, sarajevo, '#9db7c9'], [B, kart, '#5f88a6'], [[PX, 0], torget, '#d2c0a0'], [V, landsby, '#a5b5b4'], [D, tunnel, '#a9bcc6'], [S, srebrenica, '#aebfc0'], [M, minnet, '#2f5447'], [[PX, PY], null, '#a65a42'], [[-PX, PY], null, '#a65a42']];
const fra = (P) => P.reduce((ut, [a, b, m]) => { const f = ut.at(-1).slice(1); return [...ut, [a, ...f], [b, ...m]]; }, [[0, ...A, v]]);
export const KP = [...fra([[N(3) - 1.3, N(3) + 1.3, [...B, v]], [N(6) - 0.9, N(6) + 2.1, NAR], [E(7) + 0.1, N(8) + 1.5, [...C1, 1.1]], [N(10) - 0.5, N(10) + 1.3, [...C2, 1.1]], [E(11) - 0.2, N(12) + 2.9, NAR], [N(14) - 1.6, N(14) + 1.5, [...B, v]], [N(16) - 0.4, N(16) + 3.1, [-75, -PY - 60, 2]], [E(17) - 0.1, N(18) + 2.2, [...V, v]], [E(19) - 0.1, N(20) + 2.2, [...A, v]], [N(21) - 0.4, N(21) + 1.6, [...D, v]], [N(22) - 0.6, N(22) + 1.5, [...A, v]], [N(23) - 1.6, N(23) + 1.3, [...S, v]], [N(26) - 0.9, N(26) + 1.2, [...M, v]], [N(28) - 1.6, N(28) + 1.3, [...B, v]], [N(31) - 0.7, N(31) + 2.3, NAR], [N(33) + 0.3, N(33) + 8.4, [0, 0, 0.238]]]), [SLUTT + 1, 0, 0, 0.238]];
let KAM, VIG, ULL; const mal = [];
export async function start() {
    KAM = kamera(KP); for (const h of hast(KP)) console.warn('Kamera haster', JSON.stringify(h)); for (const n of noling(KP)) console.warn('nøling', JSON.stringify(n));
    const g0 = lerret(1, 1)[1]; linduk().forEach(([c0, s]) => { const [c, q] = lerret(c0.width, c0.height); q.filter = 'grayscale(1) brightness(1.2)'; q.drawImage(c0, 0, 0); const p = g0.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(s)); mal.push(p); });
    { const [c, g] = lerret(600, 600), r = tilf(8); g.fillStyle = '#25222b'; g.fillRect(0, 0, 600, 600); for (let i = 0; i < 5200; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(12,10,16,.35)' : 'rgba(120,112,130,.13)'; g.lineWidth = 1 + r() * 2; const x = r() * 600, y = r() * 600, a = r() * 6.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12 * Math.cos(a), y + 12 * Math.sin(a)); g.stroke(); } ULL = g0.createPattern(c, 'repeat'); }
    { const [c, q] = lerret(); VIG = c; const l = q.createRadialGradient(W * 0.5, H * 0.46, 600, W / 2, H / 2, 1260); l.addColorStop(0, 'rgba(18,16,28,0)'); l.addColorStop(1, 'rgba(14,10,22,.42)'); q.fillStyle = l; q.fillRect(0, 0, W, H); }
    await startKart();
}
const komp = (h) => h;
function pynt(g, side) { const d = new Deler(); for (let x = -2; x <= 2; x++) for (let y = -1; y <= 1; y++) kelim(d, T(x * 500, y * 460, 4.1), (x + y + 9) % 2); gruppe(g, d); }
const [ut, U] = lerret();
export function tegn(t) {
    const g = U, [cx, cy, z] = KAM(t), a = cx - W / 2 / z, b = cx + W / 2 / z, o = cy - H / 2 / z, n = cy + H / 2 / z; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; const kam = () => g.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); kam(); g.fillStyle = ULL; g.fillRect(a - 10, o - 10, b - a + 20, n - o + 20);
    if (z < 0.6) { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 60 * z; g.shadowOffsetY = 26 * z; g.fillStyle = '#33303a'; g.fillRect(-3700, -2200, 7400, 4400); g.restore(); }
    for (const [[x, y], f, c] of LAPPER) {
        if (x + 1160 < a || x - 1160 > b || y + 660 < o || y - 660 > n) continue; kam(); g.save(); g.translate(x, y); g.beginPath(); g.rect(-1150, -650, 2300, 1300); g.clip(); g.fillStyle = z > 1.2 ? mal[0] : z > 0.7 ? mal[1] : mal[2]; g.fillRect(-1150, -650, 2300, 1300); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = komp(c); g.fillRect(-1150, -650, 2300, 1300); g.restore();
        f ? f(g, t) : pynt(g, x); g.restore(); toem(g);
    }
    kam(); const d = new Deler(); for (let k = -2; k <= 1; k++) { const X = (k + 0.5) * PX, Y = (k + 0.5) * PY; if (X > a - 70 && X < b + 70) for (let i = Math.floor(o / 112) - 1; i <= n / 112 + 1; i++) { const y = i * 112 + 56; if (Math.abs(y) < 2190) kelim(d, T(X, y), i & 1); } if (Y > o - 70 && Y < n + 70) for (let i = Math.floor(a / 122) - 1; i <= b / 122 + 1; i++) { const x = i * 122 + 61; if (Math.abs(x) < 3690) kelim(d, T(x, Y), i & 1); } } gruppe(g, d);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(VIG, 0, 0); return ut;
}
