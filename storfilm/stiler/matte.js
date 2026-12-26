// Mattebyen: samme klippede papir som Øya, med egne farger, figurer og steder. Skissene ligger i docs/serier/mattebyen/.
// Alt som skal vise et tall (brød, tallinje), tegnes ut fra tallet: del nummer i av n går alltid fra i/n til (i+1)/n av lengden.
import { F as OF, p, l, c, b, paa, skriv, folk, sky } from './oya.js';
export { sett, spor, E, sprett, mix, klamp, myk, farge, p, l, c, b, paa, skriv, sky, sprut, korn, gang } from './oya.js';
export const F = { ...OF, himmel: '#a9dbd3', himmel2: '#d6eee4', korall: '#ef7f68', korall2: '#d9664f', turkis: '#1d8587', turkis2: '#166b70', rosa: '#f4b9a7', plomme: '#4b3557', stein1: '#eadfcb', stein2: '#d8c9ae', skorpe: '#c98744', skorpe2: '#a9682f', krumme: '#f6dca6', snor: '#f2c14e' };

// ---------- Folk ----------
const SELMA = { hud: 'brun', haar: '#3a2426', topp: F.korall, topp2: F.korall2, bukse: F.turkis, sko: F.plomme, kort: 1 };
const GJERT = { hud: 'lys', haar: '#8f8b88', topp: '#5a6f9c', topp2: '#495c85', bukse: '#4a4550', sko: F.mork, kort: 1 };
/** Selma spør, prøver og gjør feilen det er lett å gjøre. Samme q som folk() i oya.js. */
export const selma = (q) => folk(SELMA, { ...q, tegn: { ...q.tegn,
    hodebak: () => { for (const s of [-1, 1]) { c(s * 36, -50, 23, SELMA.haar, 1); c(s * 26, -36, 9, F.snor); } },
    kropp: () => { p('M-29 -184H29L49 -90Q0 -76 -49 -90Z', F.turkis, 1); l('M-25 -182L-31 -226M25 -182L31 -226', F.turkis, 10); c(-25, -178, 5, F.snor); c(25, -178, 5, F.snor); b(-17, -160, 34, 26, F.turkis2, 4); q.tegn?.kropp?.(); },
    hode: () => { for (const [x, y] of [[-27, 9], [-20, 12], [22, 12], [29, 9]]) c(x, y, 1.7, '#8a5132'); paa(41, -10, () => { b(-4, -34, 8, 44, F.snor, 1, 1); p('M-4 -34L0 -44L4 -34Z', F.krumme); p('M-1.6 -40L0 -44L1.6 -40Z', F.blekk); }, { r: 0.35 }); q.tegn?.hode?.(); } } });
/** Byggmester Gjert sier aldri noe. Barten dekker munnen, så han snakker med bryn, blikk og hender. */
export const gjert = (q) => paa(q.x, q.y, () => folk(GJERT, { ...q, x: 0, y: 0, k: 1, sp: 1, r: 0, tegn: { ...q.tegn,
    kropp: () => { p('M-38 -221L-12 -232L-8 -84L-49 -90C-46 -150 -52 -186 -38 -221ZM38 -221L12 -232L8 -84L49 -90C46 -150 52 -186 38 -221Z', F.oransje, 1); p('M-49 -142L-9 -138V-122L-48 -126ZM49 -142L9 -138V-122L48 -126Z', '#fbe9a8'); b(-49, -101, 98, 13, F.mork, 3, 1); b(-8, -103, 16, 17, F.snor, 3); q.tegn?.kropp?.(); },
    hode: () => { p('M0 17C10 9 30 12 45 32C30 44 12 40 0 31C-12 40 -30 44 -45 32C-30 12 -10 9 0 17Z', GJERT.haar, 1); const y = -(q.bryn2 ?? 0); l(`M-26 ${-13 + y}L-8 ${-15 + y}M10 ${-15 + y}L28 ${-13 + y}`, GJERT.haar, 8); p('M-45 -20C-46 -72 46 -72 45 -20Z', F.papir, 1); p('M-9 -58C-6 -62 6 -62 9 -58L8 -20H-8Z', F.stein2); p('M-54 -14Q0 -34 54 -14L51 -24Q0 -42 -51 -24Z', F.stein2, 1); q.tegn?.hode?.(); } } }), { kx: 1.17 * (q.k ?? 1), ky: q.k ?? 1, sp: q.sp, r: q.r });

// ---------- Ting som viser tall ----------
/** Langt brød delt i n nøyaktig like deler. gap: avstand mellom delene. lys: hvor mange deler som er løftet fram. loft: hvor høyt. */
export function brod(x, y, L, n = 1, o = {}) {
    const h = o.h ?? 74, w = L / n, G = o.gap ?? 0, R = h * 0.48; for (let i = 0; i < n; i++) { const X = x + i * w + (i - (n - 1) / 2) * G, Y = y - (i < (o.lys ?? 0) ? o.loft ?? 0 : 0), v = i === 0 ? R : 3, u = i === n - 1 ? R : 3, blek = o.lys !== undefined && i >= o.lys;
        paa(0, 0, () => { b(X, Y - h, w, h, blek ? '#dcb98a' : F.skorpe, [v, u, u * 0.7, v * 0.7], 1); if (i > 0) b(X, Y - h + 4, 9, h - 8, F.krumme, 3); if (i < n - 1) b(X + w - 9, Y - h + 4, 9, h - 8, F.krumme, 3); });
        const S = Math.max(1, Math.round(w / 95)); for (let j = 0; j < S; j++) { const m = X + (w * (j + 0.5)) / S; l(`M${m - 14} ${Y - h * 0.76}L${m + 12} ${Y - h * 0.34}`, blek ? '#eed6ae' : '#f0c98c', 9); } }
}
/** Klamme med mål, som viser at en lengde er like lang som en annen. */
export const klamme = (x, y, w, f = F.plomme) => l(`M${x + 5} ${y - 13}V${y}H${x + w - 5}V${y - 13}`, f, 5);
/** Brøk med strek. teller og nevner er tall eller tekst. */
export const brok = (x, y, teller, nevner, px, f = F.plomme, f2 = f) => { const o = { w: 700, font: 'Outfit' }; skriv(teller, x, y - px * 0.24, px, f, o); b(x - px * 0.44, y - px * 0.06, px * 0.88, px * 0.1, F.plomme, px * 0.05); skriv(nevner, x, y + px * 0.86, px, f2, o); };
/** Skilt på to bein. fn tegner inni, med (0, 0) midt på plata. */
export const skilt = (x, y, w, h, fn, r = 0, bein = 130) => paa(x, y, () => { b(-w * 0.32, -20, 15, bein, F.tre, 3, 1); b(w * 0.32 - 15, -20, 15, bein, F.tre, 3, 1); paa(0, -h / 2, () => { b(-w / 2, -h / 2, w, h, F.tre, 10, 2); b(-w / 2 + 13, -h / 2 + 13, w - 26, h - 26, F.papir, 5); fn?.(); }); }, { r });
/** Planke som tallinje fra 0 til 1 med n like steg. flagg: hvilket merke som har flagg. */
export function tallinje(x, y, L, n, o = {}) { b(x - 46, y, L + 92, 48, F.tre, 5, 1); l(`M${x - 28} ${y + 15}H${x + L * 0.4}M${x + L * 0.5} ${y + 35}H${x + L + 26}`, '#00000022', 3); for (let i = 0; i <= n; i++) { const X = x + (L * i) / n, e = i === 0 || i === n; b(X - 4, y - (e ? 20 : 10), 8, e ? 42 : 30, F.papir, 3, 1); if (e) skriv(i ? '1' : '0', X, y + 104, 54, F.plomme, { w: 700, font: 'Outfit' }); }
    if (o.flagg !== undefined) { const X = x + (L * o.flagg) / n; b(X - 4, y - 138, 8, 146, F.plomme, 3, 1); p(`M${X + 4} ${y - 138}H${X + 96}L${X + 74} ${y - 92}L${X + 96} ${y - 46}H${X + 4}Z`, F.korall, 1); brok(X + 40, y - 94, o.flagg, n, 38, F.papir, F.papir); } }
export const maalebaand = (x1, y1, x2, y2) => { l(`M${x1} ${y1}L${x2} ${y2}`, F.snor, 13, 1); const D = Math.hypot(x2 - x1, y2 - y1), n = Math.floor(D / 16); for (let i = 1; i < n; i++) { const u = i / n, X = x1 + (x2 - x1) * u, Y = y1 + (y2 - y1) * u; l(`M${X} ${Y - 6}V${Y - (i % 5 ? 1 : -4)}`, F.blekk, 2); } b(x1 - 24, y1 - 22, 42, 42, F.korall, 9, 1); c(x1 - 3, y1 - 1, 9, F.papir); };
export const kniv = (x, y, r = 0) => paa(x, y, () => { p('M8 -7L104 -15Q118 -4 108 8L8 8Z', '#cfd6da', 1); b(-30, -9, 42, 18, F.mork, 6, 1); }, { r });

// ---------- Byen ----------
export function bod(x, y, f, w = 300, varer) { const n = 6, s = w / n; b(x - w / 2 + 8, y - 262, 12, 262, F.mork, 2, 1); b(x + w / 2 - 20, y - 262, 12, 262, F.mork, 2, 1); varer?.(); b(x - w / 2 - 8, y - 96, w + 16, 18, F.tre, 3, 1); b(x - w / 2, y - 80, w, 80, '#b9824f', 3, 1); for (let i = 1; i < 6; i++) l(`M${x - w / 2 + (w * i) / 6} ${y - 76}V${y - 4}`, '#00000022', 3); for (let i = 0; i < n; i++) p(`M${x - w / 2 + 10 + i * (s - 3.3)} ${y - 300}h${s - 3.3}L${x - w / 2 - 14 + (i + 1) * (s + 4.7)} ${y - 232}q${-(s + 4.7) / 2} 34 ${-(s + 4.7)} 0Z`, i % 2 ? F.papir : f, 1); }
export function hus(x, y, w, h, f, tak, o = {}) { b(x - w / 2, y - h, w, h, f, 2, 1); if (o.trapp) { const s = w / 7; p(`M${x - w / 2 - 4} ${y - h + 2}v${-s}h${s}v${-s}h${s}v${-s}h${s}v${-s}h${s + 8}v${s}h${s}v${s}h${s}v${s}h${s}v${s}Z`, f, 1); } else p(`M${x - w / 2 - 12} ${y - h + 2}L${x} ${y - h - w * 0.44}L${x + w / 2 + 12} ${y - h + 2}Z`, tak, 1); const R = Math.floor((h - 60) / 62), n = o.n ?? 3; for (let r = 0; r < R; r++) for (let i = 0; i < n; i++) b(x - w / 2 + (w * (i + 0.5)) / n - 13, y - h + 24 + r * 62, 26, 36, i + r * 2 === (o.lys ?? 1) ? '#ffe3a0' : F.papir, 3); }
const hjul = (x, y, R, v = 0) => { l(`M${x} ${y}L${x - R * 0.6} ${y + R * 1.35}M${x} ${y}L${x + R * 0.6} ${y + R * 1.35}`, F.plomme, 9, 1); l(`M${x - R} ${y}A${R} ${R} 0 1 1 ${x + R} ${y}A${R} ${R} 0 1 1 ${x - R} ${y}`, F.korall, 8, 1); for (let i = 0; i < 12; i++) { const a = v + (i * Math.PI) / 6, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R; l(`M${x} ${y}L${X} ${Y}`, '#ffffffaa', 3); b(X - 11, Y, 22, 20, [F.snor, F.turkis, F.papir][i % 3], 5, 1); } c(x, y, 11, F.plomme); };
/** Byen bak torget: hver bydel har sitt landemerke. Observatoriet, Byggeplassen, Verkstedet, Tivoliet og Havna. */
export function byen(t = 0) {
    b(-400, -300, 2720, 1600, F.himmel); p('M-400 420C100 330 500 470 1000 390S1800 360 2320 420V1300H-400Z', F.himmel2, 2); c(1330, 215, 70, '#fff3c9', 1); sky(720 + t * 5, 170, 1); sky(1650 + t * 4, 130, 0.8); sky(1090 + t * 6, 300, 0.55);
    p('M-400 640C-160 500 20 372 230 366S560 520 800 640Z', '#8fbf9a', 1); p('M-400 700C-100 600 260 520 560 610S800 680 900 700Z', '#74aa86', 1);
    b(150, 300, 160, 86, F.papir, 3, 1); p('M140 304A90 90 0 0 1 320 304Z', F.turkis, 1); p('M214 214L300 128L322 150L244 236Z', F.plomme, 1); b(212, 338, 36, 48, F.mork, 2);
    b(560, 262, 16, 420, F.snor, 0, 1); l('M560 300L576 340M576 340L560 380M560 380L576 420M576 420L560 460M560 460L576 500', F.oransje, 4); b(486, 250, 330, 14, F.snor, 0, 1); l('M568 206L486 252M568 206L812 252', F.mork, 4); b(556, 200, 24, 54, F.oransje, 2, 1); l(`M768 262V${352 + Math.sin(t) * 8}`, F.mork, 4); b(738, 352 + Math.sin(t) * 8, 60, 34, F.korall2, 2, 1);
    hjul(1560, 420, 138, t * 0.12); p('M1700 640H2320V540H1700Z', F.sjolys, 1); l('M1812 560V404M1812 420L1868 520', F.mork, 7, 1); p('M1818 412C1868 440 1880 500 1874 528H1818Z', F.papir, 1); p('M1752 548H1886Q1868 590 1820 590T1752 548Z', F.korall2, 1);
    const H = [[60, 190, 250, F.rosa, F.korall2, { n: 3 }], [236, 150, 300, F.turkis, F.turkis2, { trapp: 1, n: 2, lys: 3 }], [400, 160, 236, F.snor, F.mork, { n: 2 }], [690, 176, 270, F.korall, F.plomme, { n: 3, lys: 4 }], [1290, 170, 250, F.papir, F.turkis2, { n: 3, lys: 2 }], [1455, 140, 300, F.rosa, F.plomme, { trapp: 1, n: 2 }], [2050, 210, 244, F.korall, F.turkis2, { n: 3, lys: 3 }]]; for (const [x, w, h, f, k, o] of H) hus(x, 740, w, h, f, k, o);
    b(905, 330, 150, 410, F.stein1, 2, 1); p('M888 334L980 214L1072 334Z', F.turkis2, 1); c(980, 412, 52, F.papir, 1); for (let i = 0; i < 12; i++) paa(980, 412, () => b(-2, -46, 4, i % 3 ? 7 : 12, F.plomme), { r: (i * Math.PI) / 6 }); l('M980 412L980 376M980 412L1004 424', F.plomme, 6); p('M945 740V640A35 35 0 0 1 1015 640V740Z', F.mork); b(928, 508, 104, 92, F.plomme, 8, 1); for (const [x, y, r] of [[960, 546, 22], [1000, 570, 17]]) { for (let i = 0; i < 8; i++) paa(x, y, () => b(-4, -r - 6, 8, 10, F.snor, 1), { r: (i * Math.PI) / 4 + (r > 20 ? t : -t * 1.3) }); c(x, y, r, F.snor); c(x, y, r * 0.38, F.plomme); }
    b(-400, 736, 2720, 700, F.stein1, 0, 1); for (let r = 0; r < 6; r++) { const y = 736 + r * r * 9 + r * 22; l(`M-400 ${y}H2320`, F.stein2, 3 + r * 0.7); }
}
