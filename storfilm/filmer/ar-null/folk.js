// Folkene i filmen: skyggedukker skåret i skinn, slik de lages i Kambodsja, med rader av små hull i klærne. Profil mot høyre.
// Føttene står i (0,0), en voksen er rundt 410 høy. Jenta har alltid det jadegrønne skjerfet (krama), og nøkkelen i en snor.
import { kurve, huskKurve as husk, S } from '../../stiler/skygge.js';
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, max = Math.max;
export const JADE = 'rgba(52,196,160,.95)', ROD = 'rgba(188,44,34,.92)', GULL = 'rgba(255,214,110,1)';
const NAKKE = [[-20, 12, 1]], FJES = {
    kvinne: [[8, 12, 1], [6, -8], [12, -13], [22, -15.5], [28, -20], [28.5, -26.5], [31, -31], [27.5, -35, 1], [32, -39], [29, -43.5], [29.5, -46, 1], [34, -47.6], [33.4, -51.6], [28.2, -60], [26, -66], [28, -74], [25.5, -87], [14, -97], [-5, -102], [-25, -94], [-36, -74], [-34, -52], [-26, -34], [-20, -14]],
    mann: [[13, 12, 1], [11, -8], [15, -12], [25, -13], [32, -18.5], [31, -26.5], [33.5, -31], [29.5, -35, 1], [34, -39], [30.5, -43], [31, -46, 1], [35.8, -47.6], [35, -52.5], [30.4, -62], [28.5, -67], [31.5, -74], [28, -88], [15, -98], [-5, -102], [-26, -94], [-37, -74], [-36, -50], [-27, -32], [-24, -12]],
    gammel: [[8, 12, 1], [4, -6], [11, -11], [21, -13], [28, -18], [27, -25], [28, -30], [24, -33.5, 1], [28.5, -37.5], [27, -41], [29, -44.5, 1], [36, -46.5], [35.5, -52], [29, -61], [26, -67], [29, -74], [25, -87], [13, -97], [-5, -101], [-26, -94], [-37, -74], [-35, -52], [-28, -34], [-22, -12]],
    barn: [[6, 10, 1], [3, -8], [9, -13], [19, -15], [25, -19.5], [24, -26], [27, -30], [23.5, -33.5, 1], [27.5, -37], [25.5, -40.5], [26, -43, 1], [31, -45.5], [29.5, -50], [24.5, -56], [25, -64], [29, -76], [26, -92], [12, -104], [-9, -107], [-31, -98], [-42, -76], [-39, -50], [-28, -30], [-17, -10]] };
const TYPE = { far: 'mann', mor: 'kvinne', jente: 'barn', soldat: 'mann', munk: 'mann', bonde: 'mann', kone: 'kvinne', gammel: 'gammel', gutt: 'barn', bestemor: 'gammel', viet: 'mann', barnebarn: 'barn', mann: 'mann', dommer: 'mann' };
const fjes = (n) => husk('kfjes-' + n, () => kurve([...FJES[n], ...NAKKE]));
function oye(k, n, blunk, blikk, sorg) {
    const y = n === 'barn' ? -54 : -61, x = n === 'mann' ? 3 : n === 'barn' ? -2 : n === 'gammel' ? 1 : 0, h = 1 - blunk, g = k.g;
    k.ta(() => { g.beginPath(); g.moveTo(10.5 + x, y + 0.6); g.quadraticCurveTo(17 + x, y - 4.8 * h + 1, 24 + x, y - 1.4); g.quadraticCurveTo(18 + x, y + 3 * h + 1, 10.5 + x, y + 0.6); g.fill(); if (blunk > 0.7) { g.lineWidth = 1.5; g.stroke(); } });
    if (h > 0.35) { g.fillStyle = k.blekk; g.beginPath(); g.ellipse(18.4 + x + blikk * 2, y - 0.5, 2.3, 2.6 * h, 0, 0, TAU); g.fill(); }
    k.snitt(S(`M${8 + x},${y - 9 + sorg * 2} Q${16 + x},${y - 13} ${25 + x},${y - 10 - sorg * 2.5}`), 1.8, 0.9);
}
/** Ruter i et skjerf: to sett linjer over silken. */
function ruter(k, p, f, b, dx = 7) { const g = k.g; k.silke(p, f); g.save(); g.clip(p); g.strokeStyle = 'rgba(255,240,210,.72)'; g.lineWidth = 1.6; g.beginPath(); for (let i = -b; i < b; i += dx) { g.moveTo(i, -130); g.lineTo(i + 40, 130); g.moveTo(-130, i); g.lineTo(130, i + 26); } g.stroke(); g.restore(); }
export function hode(k, type, { blunk = 0, blikk = 0.3, sorg = 0.4, smil = 0, t = 0, enkel = false, briller = type === 'far', skjerf } = {}) {
    const F = TYPE[type], v = sin(t * 1.6) * 0.6 + sin(t * 2.7 + 1) * 0.4, u = !enkel;
    if (type === 'mor') k.fyll(S('M-34,-62 m-17,0 a17,19 0 1,0 34,0 a17,19 0 1,0 -34,0'), 2);
    k.fyll(fjes(F)); const m = { mann: [29.5, -35, 22], kvinne: [27.5, -35, 20], gammel: [24, -33.5, 16], barn: [23.5, -33.5, 17] }[F];
    k.snitt(S(`M${m[0]},${m[1]} Q${(m[0] + m[2]) / 2},${m[1] + 1 + smil * 2.5} ${m[2]},${m[1] + 1.5 - smil * 5 + sorg * 1.6}`), 1.8);
    if (type !== 'viet' || u) oye(k, F, blunk, blikk, sorg);
    if (u) k.snitt(S(F === 'barn' ? 'M27,-44.5 Q25,-46 25.5,-48' : 'M32,-46.5 Q29,-48.5 29,-51'), 1.1, 0.8);
    const ore = () => k.snitt(S('M-8,-62 C-16,-64 -17,-50 -11,-46 C-7,-45 -6,-49 -8,-51 M-8,-57 Q-12,-57 -11,-52'), 1.5);
    if (F === 'gammel' && u) k.snitt(S('M24,-45 Q18,-40 17,-32 M10,-55 Q16,-51 22,-53 M4,-62 L8,-60 M4,-65 L8,-63 M5,-58 L8,-58'), 1.1, 0.85);
    if (['far', 'mann', 'gutt', 'gammel', 'dommer'].includes(type)) { ore(); const gr = type === 'gammel' || type === 'dommer';
        k.fyll(husk('khar-' + (F === 'barn') + gr, () => kurve(F === 'barn' ? [[28, -80, 1], [22, -99], [4, -112], [-20, -108], [-40, -94], [-46, -72], [-38, -46, 1], [-20, -44, 1], [-18, -64], [-4, -72], [4, -84], [18, -84]] : [[30, -80, 1], [27, -95], [14, -106], [-8, -110], [-32, -101], [-43, -78], [-38, -44, 1], [-22, -42, 1], [-19, -62], [-6, -70], [0, -84], [16, -86]])), 1.8);
        if (u) k.snitt(S(gr ? 'M22,-92 Q0,-102 -30,-84 M18,-88 Q-4,-94 -32,-70 M8,-88 Q-10,-86 -28,-60 M0,-82 Q-16,-76 -30,-50' : 'M20,-93 Q-6,-98 -30,-72 M4,-90 Q-20,-82 -30,-52'), 1.1, gr ? 0.9 : 0.6); }
    if (type === 'mor') { k.fyll(husk('kmor', () => kurve([[24, -84, 1], [20, -99], [2, -108], [-24, -103], [-42, -82], [-44, -62], [-34, -44, 1], [-14, -46], [-10, -62], [4, -78]])), 1.8); k.snitt(S('M18,-92 Q-6,-92 -36,-64 M8,-98 Q-16,-98 -40,-72 M4,-82 Q-14,-72 -30,-54'), 1.1, 0.65); k.snitt(S('M-46,-70 Q-34,-60 -42,-50 M-38,-76 Q-26,-62 -34,-46'), 1.1, 0.6); k.prikk(-9, -44, 2.2); }
    if (type === 'jente' || type === 'barnebarn') { k.fyll(husk('kjente', () => kurve([[31, -76, 1], [27, -98], [8, -113], [-16, -113], [-40, -98], [-50, -70], [-47, -36], [-40, -20, 1], [-12, -24, 1], [-11, -44], [-7, -62], [2, -72, 1], [16, -74]])), 1.8); if (u) k.snitt(S('M-4,-110 Q14,-98 24,-79 M-8,-110 Q-2,-90 8,-76 M-14,-108 Q-20,-70 -20,-26 M-24,-104 Q-36,-70 -34,-24'), 1.1, 0.7); if (type === 'barnebarn') k.snitt(S('M-46,-78 Q-10,-96 24,-90'), 3, 0.95); }
    if (type === 'bestemor') { k.fyll(husk('kbest', () => kurve([[28, -78, 1], [24, -96], [8, -107], [-14, -108], [-36, -96], [-46, -72], [-42, -42, 1], [-18, -38, 1], [-15, -58], [-4, -70], [8, -80]])), 1.8); for (let i = 0; i < 7; i++) k.snitt(S(`M${22 - i * 7},${-94 - sin(i / 2) * 7} Q${-6 - i * 4},${-92 + i * 4} ${-20 - i * 3},${-46 - i * 3}`), 1.5, 0.9); }
    if (type === 'munk') { ore(); if (u) for (let i = 0; i < 16; i++) k.prikk(12 - (i % 8) * 6 - (i > 7 ? 3 : 0), -92 + (i > 7 ? 8 : 0) + (i % 8) * 2.4, 0.9); }
    if (type === 'soldat') { ore(); k.fyll(S('M-34,-60 L-22,-62 L-12,-74 L-30,-84 L-39,-72Z'), 1); k.fyll(S('M20,-80 C32,-82 45,-77 49,-71 C41,-73 30,-74 18,-73Z'), 1.6); k.fyll(husk('kcap', () => kurve([[29, -76, 1], [31, -90], [25, -106], [4, -115], [-22, -112], [-40, -98], [-42, -80], [-38, -70, 1], [-6, -76]])), 1.8); k.snitt(S('M29,-85 Q-4,-90 -40,-80 M25,-105 Q0,-98 -38,-98'), 1.2, 0.8); }
    if (type === 'viet') { ore(); k.fyll(S('M-52,-66 C-50,-80 -34,-84 -30,-92 C-26,-112 -10,-120 0,-120 C14,-119 24,-108 26,-92 C30,-86 46,-82 48,-74 C20,-82 -20,-80 -52,-66Z'), 1.8); k.snitt(S('M-31,-88 Q0,-96 27,-90'), 1.3, 0.85); k.prikk(18, -100, 2.6); }
    if (type === 'bonde' || type === 'kone') { const f = skjerf ?? (type === 'bonde' ? 'rgba(226,150,70,.85)' : 'rgba(210,104,74,.85)'), p = husk('kturb', () => kurve([[30, -78, 1], [30, -96], [14, -112], [-12, -116], [-38, -104], [-48, -82], [-42, -62, 1], [-14, -70]])); if (type === 'kone') k.fyll(S('M-44,-74 C-52,-50 -50,-20 -46,4 L-24,0 C-26,-20 -26,-44 -18,-64Z'), 1.8); k.fyll(p, 2); if (u) { k.g.save(); k.g.translate(-4, -92); k.g.scale(0.84, 0.76); k.g.translate(4, 92); ruter(k, p, f, 130, 9); k.g.restore(); } k.fyll(S(`M-40,-76 q-16,${6 + v} -22,${20 + v * 3} l10,4 q6,-10 18,-14Z`), 1.4); ore(); }
    if (briller) { const g = k.g; k.ta(() => { g.lineWidth = 2; g.beginPath(); g.ellipse(21, -61, 9.5, 8.6, 0, 0, TAU); g.moveTo(11.5, -62); g.lineTo(-9, -60); g.stroke(); }); g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = 1; g.stroke(S('M17,-65 L22,-68')); }
}
// ---- lemmer
const OVERARM = 'M-16,-6 C-14,-18 14,-18 16,-4 C16,24 13,54 11,80 C5,88 -7,88 -11,80 C-14,54 -17,24 -16,-6Z', UNDERARM = 'M-11,-3 C-10,-12 10,-12 11,-3 C11,22 9,44 7.5,64 L-7.5,64 C-9,44 -11,22 -11,-3Z', HAAND = 'M-7,0 L7,0 C10,8 11,15 10,22 L9,35 C7,39 4,38 3,34 C2,39 -3,39 -4,33 C-9,24 -9,10 -7,0Z M7,3 C14,6 17,15 15,22 C12,24 9,19 7,14Z', ERME = 'M-22,-8 C-19,-24 19,-24 22,-6 C24,14 24,30 23,46 L-22,48 C-24,30 -24,14 -22,-8Z', LANGT = 'M-14,-4 C-13,-15 13,-15 14,-3 C15,22 15,42 15,58 L-15,58 C-15,42 -15,22 -14,-4Z';
export function arm(k, a, b, { ting, h = 0, lang = false, bar = false } = {}) {
    const g = k.g; g.save(); g.rotate(-a); g.save(); g.translate(0, 77); g.rotate(-b); g.save(); g.translate(0, 62); g.rotate(-h);
    if (ting) { g.save(); g.translate(1, 22); g.rotate(a + b + h); ting(); g.restore(); } k.fyll(S(HAAND), 2); k.snitt(S('M3,34 L3,23 M-3,33 L-3,24'), 1, 0.8); g.restore();
    k.fyll(S(lang ? LANGT : UNDERARM), 2); if (lang) k.snitt(S('M-13,50 L13,50'), 1.4); g.restore(); k.fyll(S(OVERARM), 2); if (!bar) { k.fyll(S(lang ? ERME.replace(/46|48/g, '82').replace(/30/g, '50') : ERME), 2); k.snitt(S(lang ? 'M-18,70 L18,70' : 'M-20,40 L20,38'), 1.5); } k.prikk(0, 0, 2); k.prikk(0, 78, 1.6); g.restore();
}
function bein(k, hofte, kne, { bukse = true, kort = false } = {}) {
    const g = k.g; g.save(); g.rotate(-hofte); g.save(); g.translate(0, 92); g.rotate(kne); g.save(); g.translate(0, 84); g.rotate(-kne * 0.35 + hofte * 0.6);
    k.fyll(S('M-9,-20 L9,-20 C9,-10 12,-4 20,0 C28,3 36,5 37,10 L36,13 L-13,13 C-16,6 -10,-6 -9,-20Z'), 2); k.snitt(S('M-13,10.5 L36,10.5 M18,0 L10,9'), 1.4); g.restore();
    k.fyll(S('M-11,-4 C-10,-14 10,-14 11,-4 C12,20 9,50 8,74 L-8,74 C-13,46 -14,20 -11,-4Z'), 2); if (bukse) { k.fyll(S('M-18,-6 C-17,-18 17,-18 19,-6 C20,20 21,40 21,58 L-21,60 C-21,38 -19,16 -18,-6Z'), 2); k.snitt(S('M-19,52 L19,50'), 1.4); } g.restore();
    k.fyll(S(kort ? 'M-14,-10 C-13,-20 13,-20 15,-10 C14,30 13,66 11,92 C6,100 -7,100 -11,92 C-14,66 -15,30 -14,-10Z' : 'M-21,-10 C-19,-22 19,-22 22,-10 C22,30 20,66 18,94 C10,102 -11,102 -17,94 C-20,66 -22,30 -21,-10Z'), 2); k.prikk(0, 92, 1.6); g.restore();
}
const KROPP = {
    skjorte: [[15, -340, 1], [30, -320], [38, -290], [38, -240], [42, -168, 1], [-38, -166, 1], [-36, -230], [-39, -290], [-34, -322], [-20, -340, 1]],
    bluse: [[11, -340, 1], [23, -318], [36, -286], [31, -258], [27, -226], [34, -186, 1], [-34, -184, 1], [-27, -226], [-31, -280], [-29, -318], [-17, -340, 1]],
    kappe: [[14, -340, 1], [32, -316], [42, -282], [42, -220], [50, -120], [54, -34, 1], [-48, -30, 1], [-46, -120], [-40, -220], [-41, -286], [-36, -322], [-20, -340, 1]] };
const kropp = (n) => husk('kkropp-' + n, () => kurve(KROPP[n]));
/** Rad med små hull, slik skinndukkene er pyntet. */
const rad = (k, x0, y0, x1, y1, n, r = 1.7) => { for (let i = 0; i < n; i++) { const u = i / (n - 1); k.prikk(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sin(u * Math.PI) * 3, r); } };
function skjort(k, langt, sv, stil) { // sampot: skjørt som følger skrittet
    const n = langt ? -34 : -104, b = langt ? 40 : 42, p = new Path2D(); p.moveTo(-32, -198); p.quadraticCurveTo(-44, -160, -b - max(0, sv) * 0.6, n); p.quadraticCurveTo(0, n + 9, b + Math.abs(sv), n - 3); p.quadraticCurveTo(44, -160, 32, -200); p.closePath(); k.fyll(p, 2.4);
    if (stil) { const v = b + Math.abs(sv), w = -b - max(0, sv) * 0.6; rad(k, w + 6, n - 9, v - 6, n - 10, 11, 1.8); rad(k, w + 6, n - 34, v - 8, n - 35, 11, 1.8); for (let i = 0; i < 6; i++) { const x = w + 11 + ((v - w - 22) * i) / 5; k.hull(S(`M${x.toFixed(1)},${n - 30} l5,8.5 l-5,8.5 l-5,-8.5Z`)); } k.snitt(S(`M6,-196 Q12,-120 ${(8 + sv * 0.4).toFixed(1)},${n - 40}`), 1.3, 0.7); } else k.snitt(S(`M-10,-192 L${-16},${n - 4} M8,-192 L${12 + sv * 0.3},${n - 4} M24,-190 L${30 + sv * 0.6},${n - 6}`), 1.3, 0.75);
    k.snitt(S('M-32,-190 L32,-191'), 1.6);
}
export function krama(k, f, t = 0, enkel = false) { // skjerfet rundt halsen
    const v = sin(t * 1.9) * 0.07 + sin(t * 3.1) * 0.03, e = S('M-9,-4 L11,-5 L15,86 L-13,88Z'), h = S('M-29,-346 C-18,-357 20,-354 30,-340 C35,-327 28,-313 17,-311 C-4,-305 -27,-311 -32,-324 C-35,-333 -33,-341 -29,-346Z');
    k.med(-10, -324, 0.3 + v, 1, 1, () => { k.fyll(e, 1.8); if (enkel) k.silke(S('M-7,-2 L9,-3 L12,80 L-10,82Z'), f); else ruter(k, S('M-7,-2 L9,-3 L12,80 L-10,82Z'), f, 130, 9); k.snitt(S('M-9,83 L-10,94 M-2,83 L-2,94 M5,83 L6,94 M11,82 L13,93'), 1.6); });
    k.fyll(h, 2); const i = S('M-25,-342 C-14,-351 17,-348 25,-337 C29,-327 23,-317 14,-316 C-4,-311 -23,-316 -27,-325 C-29,-332 -28,-338 -25,-342Z'); k.g.save(); if (enkel) k.silke(i, f); else { k.g.translate(0, -330); const j = new Path2D(); j.addPath(i, new DOMMatrix().translate(0, 330)); ruter(k, j, f, 130, 8); } k.g.restore();
}
/** Nøkkelen. Midten av ringen i (0,0), den henger nedover. */
export function nokkel(g, s = 1, glod = 0) { g.save(); g.scale(s, s); if (glod > 0) { const q = g.createRadialGradient(0, 14, 1, 0, 14, 60); q.addColorStop(0, `rgba(255,226,140,${0.75 * glod})`); q.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = q; g.fillRect(-60, -46, 120, 120); } g.globalCompositeOperation = 'source-over'; g.strokeStyle = g.fillStyle = '#ffe6a0'; g.lineWidth = 4.4; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.stroke(); g.lineWidth = 4.8; g.beginPath(); g.moveTo(0, 8); g.lineTo(0, 38); g.moveTo(0, 36); g.lineTo(9, 36); g.moveTo(0, 27); g.lineTo(7, 27); g.stroke(); g.restore(); }
/** En hel person. o: x, y, s, snu, gange (fase), hodet, arm1/arm2 [a, b, h] (arm2 bakerst), ting1/ting2, lut, ansikt, skjerf, noekkel. */
export function folk(k, type, { x = 0, y = 0, s = 1, snu = 1, gange = null, hodet = 0, arm1, arm2, ting1, ting2, lut = 0, pust = 0, ansikt = {}, t = 0, bak, foran, enkel = false, skjerf, noekkel = 0, kne = 0, sitt = 0 } = {}) {
    const g = k.g, barn = TYPE[type] === 'barn', kv = ['mor', 'kone', 'jente', 'bestemor', 'barnebarn'].includes(type), kappe = type === 'munk' || type === 'dommer', langt = type === 'mor' || type === 'kone' || type === 'bestemor', lang = type === 'soldat' || type === 'viet' || type === 'dommer', G = gange === null ? 0 : 1, p = gange ?? 0;
    const A = (TYPE[type] === 'gammel' ? 0.2 : langt || kappe ? 0.22 : 0.32) * G, h1 = sin(p) * A + (G ? 0 : 0.03), h2 = -sin(p) * A - (G ? 0 : 0.06), k1 = G * max(0, cos(p)) * 0.6 + 0.03, k2 = G * max(0, -cos(p)) * 0.6 + 0.05, bob = G * (Math.abs(sin(p)) * -5 + 3), sw = sin(p) * 0.3 * G;
    arm1 ??= [0.06 - sw, 0.16 + 0.1 * G]; arm2 ??= [0.1 + sw, 0.2 + 0.1 * G];
    g.save(); g.translate(x, y); g.scale(s * snu, s); if (barn) g.scale(0.64, 0.64); g.translate(0, bob);
    if (sitt) kne = 1; if (kne > 0) { g.translate(0, sitt ? 92 : 150 * kne); const b = (hx, r1, r2) => { g.save(); g.translate(hx, -190); g.rotate(-r1); g.save(); g.translate(0, 92); g.rotate(r2); k.fyll(S('M-14,-8 C-13,-18 13,-18 15,-8 L12,86 L-10,86Z'), 2); g.restore(); k.fyll(S('M-21,-10 C-19,-22 19,-22 22,-10 L18,94 C10,102 -11,102 -17,94Z'), 2); g.restore(); }; sitt ? b(-6, 1.4, 1.38) : b(-3, 0.1 * kne, 1.55 * kne); b(2, 1.35 * kne, 1.45 * kne); } else if (!kappe || G) for (const [h, kn] of [[h2, k2], [h1, k1]]) k.med(h === h1 ? 2 : -3, -190, 0, 1, 1, () => bein(k, h, kn, { bukse: !kv, kort: kv }));
    else k.fyll(S('M-20,-30 h20 v26 h16 v8 h-36Z M4,-30 h18 v24 h16 v8 h-34Z'), 2);
    if (kv && !kne) skjort(k, langt, sin(p) * (langt ? 26 : 14) * G, type !== 'jente' && type !== 'barnebarn');
    const L = (TYPE[type] === 'gammel' ? 0.1 : 0) + lut + G * 0.03; g.translate(0, -190); g.rotate(L * (Math.abs(lut) > 0.5 ? 1 : 0.7)); g.translate(0, 190 - pust);
    bak?.(); k.med(6, -308, 0, 1, 1, () => arm(k, arm2[0], arm2[1], { h: arm2[2] ?? 0, ting: ting2, lang, bar: type === 'munk' }));
    k.fyll(kropp(kappe ? 'kappe' : kv ? 'bluse' : 'skjorte'));
    if (!enkel || s > 0.45) {
        if (kappe && type === 'munk') { k.snitt(S('M24,-330 Q-10,-250 -38,-200 M36,-296 Q0,-200 -42,-140 M42,-240 Q10,-140 -44,-70 M48,-160 Q30,-90 -10,-34'), 2, 0.9); rad(k, 30, -318, -40, -214, 14, 1.6); rad(k, 50, -44, -46, -42, 14, 1.9); }
        else if (type === 'dommer') { k.snitt(S('M20,-326 L26,-60 M4,-326 L2,-60'), 1.8); }
        else if (kv) { k.snitt(S('M20,-322 Q32,-288 26,-250 L27,-190'), 1.7); rad(k, 16, -300, 15, -205, 5, 2); if (type !== 'jente') rad(k, -26, -194, 28, -196, 9, 1.4); }
        else if (type === 'soldat' || type === 'viet') { k.snitt(S('M22,-324 Q34,-290 30,-240 L34,-172 M-35,-232 L38,-232 M-35,-220 L38,-220'), 1.6); k.snitt(S('M-6,-286 L16,-288 L16,-262 L-5,-262Z'), 1.3, 0.85); }
        else { k.snitt(S('M21,-324 L27,-170 M-10,-272 L10,-274 L10,-250 L-10,-250'), 1.6); rad(k, 15, -302, 17, -186, 5, 2); k.snitt(S('M-20,-338 L4,-322 L18,-336'), 1.4); } }
    k.med(kv ? -1 : 0, -334, hodet - L * 0.45, barn ? 1.14 : 0.78, undefined, () => hode(k, type, { t, enkel, ...ansikt }));
    const sk = skjerf ?? (type === 'jente' ? JADE : type === 'soldat' ? ROD : null); if (sk && type !== 'bonde' && type !== 'kone') k.med(0, barn ? 4 : 0, 0, 1, 1, () => krama(k, sk, t, enkel && s < 0.8));
    foran?.(); k.med(-2, -308, 0, 1, 1, () => arm(k, arm1[0], arm1[1], { h: arm1[2] ?? 0, ting: ting1, lang }));
    if (noekkel) { k.snitt(S('M12,-314 Q26,-270 33,-248 Q36,-276 24,-314'), 1.6); k.med(33, -240, sin(t * 2.2) * 0.08 + sin(p) * 0.12, 1, 1, () => nokkel(g, 1.05, noekkel)); }
    g.restore();
}
// ---- det de bærer
export const bylt = (k, s = 1) => k.med(0, 0, 0, s, s, () => { k.fyll(husk('kbylt', () => kurve([[-6, 0, 1], [-20, -16], [-6, -12], [2, -20], [8, -12], [22, -16], [9, 0, 1], [36, 20], [46, 52], [36, 84], [0, 92], [-36, 84], [-44, 52], [-32, 20]])), 2); k.snitt(S('M-8,2 L10,2 M-6,8 Q-24,34 -28,66 M4,8 Q8,40 6,78 M10,8 Q28,34 32,62'), 1.4, 0.8); for (let i = 0; i < 6; i++) k.prikk(-26 + i * 10.5, 72 + sin(i) * 2, 1.7); });
export const koffert = (k, s = 1) => k.med(0, 0, 0, s, s, () => { k.fyll(S('M-10,0 q10,-10 20,0 l0,8 l34,0 q5,0 5,6 l0,54 q0,6 -5,6 l-88,0 q-5,0 -5,-6 l0,-54 q0,-6 5,-6 l34,0Z'), 2); k.snitt(S('M-32,8 L-32,74 M32,8 L32,74 M-49,40 L49,40'), 1.5); });
export const gevaer = (k) => k.med(-32, -250, -0.14, 1, 1, () => { k.fyll(S('M-5,130 L9,126 C11,104 8,84 5,70 L6,-60 L3,-112 L-1,-112 L-3,-60 L-5,20 L-9,30 L-6,40 C-8,72 -9,96 -5,130Z'), 1.8); k.fyll(S('M4,18 Q20,26 24,48 L15,50 Q12,36 3,32Z'), 1.4); });
/** Et ansikt rett forfra, til bildene i arkivet. v velger ansikt. Skuldrene er i bunnen, y = 0. */
export function portrett(k, v) {
    const f = (n) => { const q = sin(v * 127.1 + n * 311.7) * 43758.5; return q - Math.floor(q); }, b = 33 + f(1) * 7, h = 46 + f(2) * 7, cy = -108, ung = f(3) < 0.25, kv = f(4) < 0.42, gm = !ung && f(5) < 0.25, sk = 58 + f(6) * 16, g = k.g, s = ung ? 0.88 : 1; g.save(); g.scale(s, s);
    k.fyll(S(`M${-sk - 14},4 C${-sk - 10},-34 ${-sk + 8},-46 -20,-56 L20,-56 C${sk - 8},-46 ${sk + 10},-34 ${sk + 14},4Z`), 2); k.snitt(S(kv ? 'M-20,-54 Q0,-34 20,-54 M0,-44 L0,2' : 'M-20,-55 L0,-34 L20,-55 M0,-34 L0,2'), 1.8, 0.9); k.fyll(S('M-15,-76 L15,-76 L17,-50 Q0,-40 -17,-50Z'), 1.4);
    if (kv) k.fyll(S(f(7) < 0.5 ? `M${-b - 9},${cy - 6} C${-b - 14},${cy + 30} ${-b - 6},${cy + 54} ${-b + 2},${cy + 56} L${b - 2},${cy + 56} C${b + 6},${cy + 54} ${b + 14},${cy + 30} ${b + 9},${cy - 6}Z` : `M${-b - 6},${cy - 6} L${-b + 2},${cy + 26} L${b - 2},${cy + 26} L${b + 6},${cy - 6}Z`), 1.6);
    if (!kv) k.fyll(S(`M${-b - 6},${cy - 4} q-6,2 -3,14 q3,9 8,8Z M${b + 6},${cy - 4} q6,2 3,14 q-3,9 -8,8Z`), 1.2); k.fyll(S(`M0,${cy - h} C${b * 0.8},${cy - h} ${b + 2},${cy - h * 0.6} ${b},${cy} C${b - 1},${cy + h * 0.45} ${b * 0.55},${cy + h * 0.86} 0,${cy + h * 0.9} C${-b * 0.55},${cy + h * 0.86} ${-b + 1},${cy + h * 0.45} ${-b},${cy} C${-b - 2},${cy - h * 0.6} ${-b * 0.8},${cy - h} 0,${cy - h}Z`), 1.8);
    const hl = kv ? -h * 0.42 : -h * 0.5, sd = (f(8) - 0.5) * b; k.fyll(S(`M${-b - 5},${cy + (kv ? 6 : -8)} C${-b - 10},${cy - h * 0.8} ${-b * 0.6},${cy - h - 13} 0,${cy - h - 12} C${b * 0.6},${cy - h - 13} ${b + 10},${cy - h * 0.8} ${b + 5},${cy + (kv ? 6 : -8)} C${b - 2},${cy - 14} ${b * 0.6},${cy + hl} ${sd},${cy + hl - 6} C${-b * 0.6},${cy + hl} ${-b + 2},${cy - 14} ${-b - 5},${cy + (kv ? 6 : -8)}Z`), 1.8);
    const hs = f(11), topp = cy - h - 8; k.snitt(S(kv ? `M${sd},${cy + hl - 6} Q${sd * 0.6},${topp + 14} ${sd * 0.3},${topp} M${sd - 8},${cy + hl - 8} Q${-b * 0.7},${cy - h * 0.7} ${-b - 1},${cy - 6} M${sd + 8},${cy + hl - 8} Q${b * 0.7},${cy - h * 0.7} ${b + 1},${cy - 6}` : hs < 0.35 ? `M${-b * 0.7},${cy - h * 0.72} Q0,${topp + 2} ${b * 0.8},${cy - h * 0.66} M${-b * 0.5},${cy - h * 0.62} Q0,${topp + 16} ${b * 0.7},${cy - h * 0.55}` : hs < 0.7 ? `M${sd},${cy + hl - 6} Q${sd - 14},${topp + 16} ${-b * 0.6},${cy - h * 0.86} M${sd + 4},${cy + hl - 6} Q${b * 0.4},${topp + 14} ${b * 0.8},${cy - h * 0.62} M${sd - 8},${cy + hl - 3} Q${-b * 0.6},${cy - h * 0.7} ${-b - 1},${cy - 16}` : `M${-b * 0.5},${cy + hl} l3,-14 M${-b * 0.2},${cy + hl - 4} l2,-16 M${b * 0.12},${cy + hl - 4} l0,-16 M${b * 0.44},${cy + hl - 1} l-2,-14`), 1.2, 0.75);
    const oy = cy + 1, ox = b * 0.46; for (const q of [-1, 1]) { k.hull(S(`M${q * ox - 8.5},${oy} Q${q * ox},${oy - 6} ${q * ox + 8.5},${oy} Q${q * ox},${oy + 4.5} ${q * ox - 8.5},${oy}Z`)); g.fillStyle = k.blekk; g.beginPath(); g.arc(q * ox, oy - 0.7, 3, 0, TAU); g.fill(); k.snitt(S(`M${q * ox - 9},${oy - 10 - (q < 0 ? 0 : 1.5)} Q${q * ox},${oy - 14} ${q * ox + 9},${oy - 10 - (q > 0 ? 0 : 1.5)}`), 1.9, 0.9); }
    k.snitt(S(`M-2,${oy + 4} Q-4,${oy + 14} -6,${oy + 17} Q0,${oy + 21} 6,${oy + 17}`), 1.5, 0.85); k.snitt(S(`M-9,${oy + 29} Q0,${oy + 27 + f(9) * 3} 9,${oy + 29}`), 2, 0.95); if (gm) k.snitt(S(`M${-ox - 4},${oy + 12} Q${-ox},${oy + 22} ${-ox + 4},${oy + 26} M${ox + 4},${oy + 12} Q${ox},${oy + 22} ${ox - 4},${oy + 26} M-10,${cy - 18} L10,${cy - 18}`), 1.1, 0.8); if (!kv && f(10) < 0.16) for (const q of [-1, 1]) k.snitt(S(`M${q * ox - 11},${oy} a11,10 0 1,0 22,0 a11,10 0 1,0 -22,0`), 1.6);
    g.restore();
}
