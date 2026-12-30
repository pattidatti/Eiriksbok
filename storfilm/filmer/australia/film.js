// Australia: landet som ble kalt tomt. Malt med blå og jordfarget pensel på hvit glasur. En bred pensel maler det neste stedet over det forrige.
import { klem, bland, W, H, tilf } from '/stiler/kunst.js'; import { delft } from '/stiler/delft.js'; import { fonter } from '/motor/miniatyr.js'; import { kamera, hast } from '/motor/kamera.js'; import * as S1 from './scener1.js'; import * as S2 from './scener2.js'; import { mix } from './verktoy.js';
let D, A, E, O, SL, DEL; const ny = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; }; let L1, l1, L2, l2;
export function lagD() { // delft med runde, jevne streker i tillegg (armer og bein), som blekner sammen med resten
    const d = delft(), blek = d.blek; let u0 = 0; d.blek = (u, fn) => { const f = u0; u0 = u; blek(u, fn); u0 = f; }; d.rund = (q, w, f) => { d.g.strokeStyle = mix(f, '#f4f7fa', u0); d.g.lineWidth = w; d.g.lineCap = d.g.lineJoin = 'round'; d.g.stroke(q); }; return d; }
export async function start() {
    await fonter(); const hent = async (n) => (await fetch(`/filmer/australia/data/${n}.json`)).json(), [d, w, k] = [await hent('tidslinje'), await hent('ord'), await hent('kart')]; A = d.replikker.map((r) => r.start); E = d.replikker.map((r) => r.slutt); SL = d.slutt;
    O = (i, o, n = 0) => { const x = w[i].filter(([q]) => q === o)[n]; if (!x) throw new Error(`Fant ikke «${o}» i replikk ${i}: ${w[i].map((q) => q[0]).join(' ')}`); return A[i] + x[1]; }; S1.sett(A, E, O, k); S2.sett(A, E, O); D = lagD(); [L1, l1] = ny(); [L2, l2] = ny();
    // [scene, når den begynner, kamera]. Kamera: [tid, x, y, zoom], og kameraet står stille mellom punktene.
    const P = [[S1.lunsj, 0, [[0, 930, 560, 1.14], [A[1] - 1.0, 2.3, 985, -770, 0.93], [E[1] - 0.5, 2.3, 930, 555, 1.08]]],
        [S1.bukt, E[3] + 0.35, [[0, 2900, 540, 0.98], [A[6] - 1.2, 2.4, 1330, 560, 1], [O(6, 'skogkanten') - 0.9, 1.9, 330, 600, 1.16]]],
        [S1.land, A[8] - 1.8, [[0, 960, 540, 1], [O(11, 'gang') - 0.3, 2.4, 1420, 740, 1.42], [E[11] - 0.5, 3.0, 3010, 800, 1.3]]],
        [S1.kart, A[13] - 1.3, [[0, 960, 540, 1]]], [S2.gjerder, A[15] - 1.4, [[0, 960, 540, 1], [E[16] - 0.6, 3.4, 850, 700, 1.75]]], [S2.tatt, A[17] - 1.5, [[0, 960, 540, 1]]],
        [S2.barna, A[18] - 1.3, [[0, 940, 580, 1.08], [O(18, 'mange') + 0.5, 4.2, 2850, 560, 0.98]]], [S2.retten, A[20] - 1.5, [[0, 960, 560, 1.04]]], [S2.hagen, A[21] - 1.2, [[0, 940, 580, 1.06]]], [S2.retten, A[22] - 1.1, [[0, 640, 505, 1.2], [A[23] - 1.6, 2.2, 960, 540, 1]]],
        [S2.gjerder, A[24] - 1.5, [[0, 960, 540, 1]]], [S1.kart, A[25] - 1.2, [[0, 960, 540, 1]]], [S2.hagen, A[26] - 1.4, [[0, 900, 640, 1.3], [E[26] - 0.6, 4.2, 960, 540, 0.98]]]];
    DEL = P.map(([fn, t0, K]) => { const Q = [[t0, ...K[0].slice(1)]]; for (const [t, d, ...m] of K.slice(1)) { Q.push([t, ...Q.at(-1).slice(1)]); Q.push([t + d, ...m]); } if (Q.length < 2) Q.push([t0 + 1, ...Q[0].slice(1)]); for (const h of hast(Q)) console.warn('Kamera haster', JSON.stringify(h)); return { fn, t0, kam: kamera(Q) }; }); }
export const data = () => ({ A, E, SL, D, DEL });
const VAR = 1.35;
/** Bred pensel: seks strøk legges etter hverandre, annenhver gang fra hver side */
function strok(g, u, nr) { const n = 6, h = H / n; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const r = tilf(i * 17 + nr * 5 + 3), v = klem((u * 1.9 - i * 0.18) / 1.0), q = v * v * (3 - 2 * v), v0 = (i + nr) % 2; if (q <= 0) continue; const L = q * (W + 520), y0 = i * h - 16, T = 24, P = new Path2D(), X = (x) => (v0 ? W + 130 - x : -130 + x); P.moveTo(X(-200), y0 - 6); P.lineTo(X(L - 260), y0 - 6); for (let j = 0; j <= T; j++) P.lineTo(X(L - 260 + r() * 130 - Math.abs(j / T - 0.45) * 120), y0 + (h + 34) * (j / T)); P.lineTo(X(-200), y0 + h + 34); P.closePath(); g.fill(P); } }
function mal(del, t) { const [x, y, z] = del.kam(t); D.kam(x, y, z); del.fn(D, t); return [x, y, z]; }
export function tegn(t) {
    let i = 0; while (i < DEL.length - 1 && t >= DEL[i + 1].t0) i++; const u = i ? (t - DEL[i].t0) / VAR : 1; let k;
    let c; if (u < 1) { // glasuren følger kameraet i hver scene, så begge gjøres ferdige før de males sammen
        k = mal(DEL[i - 1], t); l1.drawImage(D.ferdig(k), 0, 0); k = mal(DEL[i], t); l2.globalCompositeOperation = 'source-over'; l2.clearRect(0, 0, W, H); l2.fillStyle = '#000'; strok(l2, u, i); l2.globalCompositeOperation = 'source-in'; l2.drawImage(D.ferdig(k), 0, 0); c = D.ferdig(k); const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(L1, 0, 0); g.save(); g.filter = 'brightness(.5) blur(6px)'; g.globalAlpha = 0.45; g.drawImage(L2, 0, 6); g.restore(); g.drawImage(L2, 0, 0); }
    else { k = mal(DEL[i], t); c = D.ferdig(k); }
    const s = klem((t - SL + 1.0) / 0.95); if (s > 0) { const g = c.getContext('2d'); g.fillStyle = `rgba(16,10,8,${s})`; g.fillRect(0, 0, W, H); } return c; }
