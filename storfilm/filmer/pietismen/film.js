// Pietismen: da kongen bestemte over søndagen. Alt er malt på én lang vegg av Delfter fliser, langs én vei.
// Gull er det kongen setter i gang: hjertet, lyset, boka og sporene vi fortsatt går i.
import { klem, bland, W, H, tilf } from '/stiler/kunst.js'; import { delft, B, boks } from '/stiler/delft.js'; import { fonter } from '/motor/miniatyr.js'; import { kamera, hast } from '/motor/kamera.js';
import { A, E, O, SL, KART } from './verktoy.js'; import * as X1 from './scener1.js'; import * as X2 from './scener2.js'; import { natur } from './ting.js';
const F = { ...X1, ...X2 }, DX = 2400, DY = 3000; let D;
// sted: [navn, plass langs veien, rad, inne eller ute]
const STED = [['bygd', 0, 0, 'ute'], ['gape', 1, 0, 'ute'], ['kart', 0, 1, 'hel'], ['stue', 0, 2, 'hel'], ['slott', 0, 3, 'inne'], ['kirken', 1, 3, 'inne'], ['boka', 2, 3, 'ute'], ['dal', 3, 3, 'ute'], ['vei', 4, 3, 'ute'], ['klasse', 0, 4, 'hel'], ['moete', 0, 5, 'inne'], ['bom', 1, 5, 'ute'], ['jorde', 2, 5, 'ute'], ['norge', 0, 6, 'hel'], ['fengsel', 0, 7, 'natt'], ['moella', 0, 8, 'ute'], ['ting', 1, 8, 'inne'], ['kirkeidag', 0, 9, 'ute'], ['butikk', 1, 9, 'ute'], ['bibliotek', 0, 10, 'hel']];
const P = (n, x = 990, y = 540, z = 1) => { const [, c, r] = STED.find((q) => q[0] === n); return [c * DX + x, r * DY + y, z]; };
/** Ledd i historien. Mellom dem males, snus eller åpnes bildet. pkt: der sirkelen åpner seg på skjermen, i feltet som var */
const LEDD = [], ledd = (start, slutt, type, pkt, forst, ...flytt) => { const K = [[start, ...forst]]; for (const [t, d, m] of flytt) { if (t < K.at(-1)[0] - 0.01) console.warn('Kamera overlapper', t.toFixed(1), JSON.stringify(m)); if (t > K.at(-1)[0]) K.push([t, ...K.at(-1).slice(1)]); K.push([Math.max(t, K.at(-1)[0]) + d, ...m]); } if (K.length < 2) K.push([start + 1, ...forst]); for (const h of hast(K)) console.warn('Kamera haster', JSON.stringify(h)); LEDD.push({ start, slutt, type, pkt, kam: kamera(K) }); };
const S = KART.st, tysk = [S.frankfurt[0] - 30, S.frankfurt[1] - 20], kbh = [S.kbh[0] - 30, S.kbh[1] - 40], GAR = 3.35;
ledd(0, 1, null, null, P('bygd', 560, 640, 1.42), [O(0, 'låven') - 1.1, 1.8, P('bygd', 960, 660, 1.42)], [A[1] - 0.5, 1.7, P('bygd')], [E[1] - 0.35, GAR, P('gape')]);
ledd(O(3, 'svaret') - 0.9, O(3, 'svaret') + 0.3, 'snu', null, P('kart'), [O(3, 'tyskland') + 1.2, 2.4, P('kart', 960, 700, 1.45)]);
ledd(A[4] - 1.0, A[4] + 0.1, 'sirkel', [960, 660], P('stue'));
ledd(E[5] + 0.1, E[5] + 1.2, 'lukk', tysk, P('kart'));
ledd(E[6] - 0.1, E[6] + 0.9, 'sirkel', kbh, P('slott', 880, 560, 1.12), [O(7, 'egen') - 1.0, 2.0, P('slott', 1010, 540, 1)], [O(8, 'konfirmeres') + 0.3, GAR, P('kirken')], [E[9] - 0.2, GAR, P('boka')], [O(11, 'bygdene') - 1.6, GAR, P('dal')], [E[12] - 0.5, GAR, P('vei')]);
ledd(O(13, 'stua') - 0.35, O(13, 'stua') + 0.75, 'sirkel', [1690, 760], P('klasse'));
ledd(A[15] - 1.1, A[15] + 0.2, 'snu', null, P('moete'), [E[16] - 0.4, GAR, P('bom')], [E[17] - 0.9, GAR, P('jorde')]);
ledd(A[19] - 1.0, A[19] + 0.2, 'pensel', null, P('norge'));
ledd(E[19] - 0.2, E[19] + 0.9, 'sirkel', [900, 560], P('fengsel'));
ledd(E[20] + 0.1, E[20] + 1.2, 'pensel', null, P('moella'), [O(21, 'handel') + 0.2, GAR, P('ting')]);
ledd(E[21] + 1.6, E[21] + 2.9, 'snu', null, P('kirkeidag'), [E[22] - 1.6, GAR, P('butikk')], [E[24] - 0.6, 2.0, P('butikk', 860, 520, 1.3)]);
ledd(A[26] - 0.9, A[26] + 0.2, 'pensel', null, P('bibliotek', 640, 610, 1.4), [A[27] - 0.6, 3.6, P('bibliotek')]);
export const KAM = LEDD, rute = STED;
export async function start() { await fonter(); D = delft(); }
const synlig = ([x, y, z], X, Y, b, h) => X < x + W / 2 / z && X + b > x - W / 2 / z && Y < y + H / 2 / z && Y + h > y - H / 2 / z;
function bilde(k, t) {
    D.kam(...k); const S = STED.filter(([, c, r]) => synlig(k, c * DX - 210, r * DY, 2400, 1080));
    for (const [n, c, r, type] of S) if (type !== 'hel') D.i(c * DX, r * DY, 1, () => D.klipp(boks(-211, 0, 2402, 1080), () => natur(D, t, { natt: type === 'natt' ? 1 : 0 }))); // landskapet først, så folk kan gå fra sted til sted
    for (const [n, c, r, type] of S) D.i(c * DX, r * DY, 1, () => { if (type === 'inne') { D.klipp(boks(0, 0, 1980, 1080), () => F[n](D, t)); for (const x of [-30, 1960]) { D.f(boks(x, -10, 50, 1100), B[4], { w: 6 }); D.s(`M${x + 16},0 V1080`, 3, B[2]); } } else D.klipp(boks(type === 'hel' ? -210 : -420, 0, type === 'hel' ? 2400 : 2820, 1080), () => F[n](D, t)); });
}
const kopi = (c = document.createElement('canvas')) => { c.width = W; c.height = H; c.getContext('2d').drawImage(D.M, 0, 0); return c; };
/** Brede penselstrøk som maler det nye bildet fram, ett strøk om gangen */
function pensel(u, a, b, k) { const m = D.g, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.lineCap = 'round'; const n = 6, bh = H / n; for (let i = 0; i < n; i++) { const v = klem((u * 1.55 - i * 0.11)), e = v * v * (3 - 2 * v), v0 = i % 2; if (e <= 0) continue; const L = (W + 500) * e; g.lineWidth = bh * 1.5; g.beginPath(); g.moveTo(v0 ? W + 200 : -200, (i + 0.5) * bh + 30); g.quadraticCurveTo(v0 ? W + 200 - L / 2 : -200 + L / 2, (i + 0.5) * bh - 40, v0 ? W + 200 - L : -200 + L, (i + 0.5) * bh + 10); g.stroke(); g.lineWidth = 5; const r = tilf(i + 3); for (let q = 0; q < 16; q++) { const y = (i + 0.5) * bh + (r() - 0.5) * bh * 1.62, l = L * (0.9 + r() * 0.16); g.beginPath(); g.moveTo(v0 ? W + 200 : -200, y); g.lineTo(v0 ? W + 200 - l : -200 + l, y - 8); g.stroke(); } } g.globalCompositeOperation = 'source-in'; g.drawImage(b, 0, 0); m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.drawImage(a, 0, 0); m.drawImage(c, 0, 0); return D.ferdig(k); }
/** Flisene snur seg, én etter én */
function snu(u, a, b, k) { const m = D.g, f = 180, bak = 'rgba(47,87,171,'; m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.fillStyle = '#9dbae3'; m.fillRect(0, 0, W, H); for (let j = 0; j < 6; j++) for (let i = 0; i < 11; i++) { const X = i * f - 30, Y = j * f, v = klem((u * 1.75 - ((X + Y * 0.4) / 2500) * 0.95) / 0.7), q = Math.abs(Math.cos(v * Math.PI)); if (q < 0.01) continue; m.drawImage(v < 0.5 ? a : b, X, Y, f, f, X + (f * (1 - q)) / 2, Y, f * q, f); m.fillStyle = `${bak}${0.3 * (1 - q)})`; m.fillRect(X + (f * (1 - q)) / 2, Y, f * q, f); } return D.ferdig(k); }
/** Et rundt hull med gullkant vokser fram. lukk: det gamle bildet krymper i stedet */
function sirkel(u, a, b, k, [x, y], lukk) { const m = D.g, v = lukk ? 1 - u : u, e = v * v * (3 - 2 * v), R = 20 + e * 1900; m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.drawImage(lukk ? b : a, 0, 0); m.save(); m.beginPath(); m.arc(x, y, R, 0, 7); m.clip(); const s = 0.35 + 0.65 * e; m.drawImage(lukk ? a : b, bland(x, 0, e) - (W / 2) * s * (1 - e), bland(y, 0, e) - (H / 2) * s * (1 - e), W * (e + s * (1 - e)), H * (e + s * (1 - e))); m.restore(); m.strokeStyle = '#5c2408'; m.lineWidth = 26; m.beginPath(); m.arc(x, y, R, 0, 7); m.stroke(); m.strokeStyle = '#f6b93b'; m.lineWidth = 16; m.stroke(); return D.ferdig(k); }
export function scene(t) {
    let n = 0; while (n + 1 < LEDD.length && t >= LEDD[n + 1].start) n++; const L = LEDD[n], k = L.kam(t); if (!L.type || t >= L.slutt) { bilde(k, t); return D.ferdig(k); }
    const u = (t - L.start) / (L.slutt - L.start); bilde(LEDD[n - 1].kam(t), t); const a = kopi(); bilde(k, t); const b = kopi(); return L.type === 'pensel' ? pensel(u, a, b, k) : L.type === 'snu' ? snu(u, a, b, k) : sirkel(u, a, b, k, L.pkt, L.type === 'lukk');
}
export function tegn(t) { const c = scene(t), s = klem((t - SL + 1.0) / 0.95); if (s > 0) { const g = c.getContext('2d'); g.fillStyle = `rgba(6,8,20,${s})`; g.fillRect(0, 0, W, H); } return c; }
