// De voksne er skygger. Kopiert fra finnmark-skygge, med farget silke i klærne og nye typer (kvinne, mann med hatt, lege, prest). Krigsbarna er lyse papirdukker og ligger i barn.js.
// Leddukker klipt i svart papir, i profil mot høyre. Føttene står i (0,0), en voksen er rundt 410 høy.
import { kurve, huskKurve as husk, S } from '../../stiler/skygge.js';
const TAU = Math.PI * 2, sin = Math.sin, max = Math.max;
export const OKER = 'rgba(226,160,48,.92)';
// ---- ansikter, i hodets eget mål: nakken i (0,0), issen rundt y=-102
const NAKKE = [[-20, 10, 1]], FJES = {
    kvinne: [[8, 12, 1], [7, -8], [13, -14], [22, -16.5], [27.5, -21], [26.5, -28], [28, -32.5], [25.8, -36, 1], [29.6, -39.5], [27.8, -43.5], [29, -46, 1], [36.5, -48.5], [35, -53], [29, -61], [26, -67], [27, -74], [25, -86], [15, -97], [-4, -102], [-24, -94], [-35, -74], [-34, -52], [-26, -34], [-20, -16]],
    mann: [[13, 12, 1], [12, -8], [16, -12], [25, -13], [32, -19], [30, -27.5], [31.5, -32], [28.5, -35.5, 1], [32, -39], [29.5, -43], [31, -46, 1], [39.5, -48.5], [38.5, -54], [32, -63], [28.5, -68], [32, -74], [28, -87], [16, -98], [-4, -102], [-26, -94], [-37, -74], [-36, -50], [-27, -32], [-24, -14]],
    gammel: [[8, 12, 1], [5, -6], [12, -11], [22, -13], [28.5, -18], [27.5, -25], [27, -30], [24, -33.5, 1], [27.5, -37.5], [26, -41], [29, -44.5, 1], [36.5, -46.5], [36, -52], [30, -61], [26.5, -67], [29, -74], [25, -87], [14, -97], [-4, -101], [-26, -94], [-37, -74], [-35, -52], [-28, -34], [-22, -14]],
    barn: [[6, 10, 1], [4, -8], [10, -13], [19, -15.5], [24, -20], [22.5, -26.5], [25, -30.5], [22.8, -33.5, 1], [26, -36.5], [24.5, -40.5], [26, -43, 1], [31, -46], [29, -50.5], [24.5, -56], [25, -64], [29, -76], [26, -92], [13, -104], [-8, -107], [-30, -98], [-41, -76], [-39, -50], [-28, -30], [-17, -12]] };
const fjes = (n) => husk('fjes-' + n, () => kurve([...FJES[n], ...NAKKE]));
function oye(k, n, blunk, blikk, sorg) {
    const y = n === 'barn' ? -54 : -61, x = n === 'mann' ? 3 : n === 'barn' ? -2 : n === 'gammel' ? 1 : 0, h = 1 - blunk, g = k.g;
    k.ta(() => { g.beginPath(); g.moveTo(11.5 + x, y + 1); g.quadraticCurveTo(17 + x, y - 5.4 * h + 1, 23.5 + x, y); g.quadraticCurveTo(18 + x, y + 3.2 * h + 1, 11.5 + x, y + 1); g.fill(); if (blunk > 0.75) { g.lineWidth = 1.5; g.stroke(); } });
    if (h > 0.3) { g.fillStyle = k.blekk; g.save(); g.beginPath(); g.ellipse(18.3 + x + blikk * 2, y - 0.3, 2.2, 2.7 * h, 0, 0, TAU); g.fill(); g.restore(); }
    k.snitt(S(`M${9 + x},${y - 9 + sorg * 1.5} Q${17 + x},${y - 13.5} ${25 + x},${y - 11 - sorg * 2.5}`), 1.7, 0.9);
}
/** Hodet. o: blunk, blikk (-1 bak, 1 fram), sorg (0-1), vind (fletter og knuter). */
export function hode(k, type, { blunk = 0, blikk = 0.3, sorg = 0.7, t = 0, vind = 1, enkel = false } = {}) {
    const v = vind * (sin(t * 1.6) * 0.6 + sin(t * 2.7 + 1) * 0.4), F = { far: 'mann', mor: 'kvinne', bestemor: 'gammel', jente: 'barn', soldat: 'mann', gammel: 'gammel', gutt: 'barn', kone: 'kvinne', smaa: 'barn', fisker: 'mann', offiser: 'mann', kvinne: 'kvinne', herre: 'mann', lege: 'mann', prest: 'mann', gammelmann: 'gammel', elev: 'barn', elevj: 'barn' }[type], u = enkel ? 0 : 1;
    if (type === 'jente') for (const [x, d] of [[-30, 0.6]]) k.med(x, -44, 0.22 + v * 0.05 + d * 0.1, 1, 1, () => flette(k, v)); // fletta bak
    k.fyll(fjes(F)); k.snitt(S(F === 'mann' ? 'M28.5,-35.5 Q23,-35 19,-33.5' : F === 'barn' ? 'M22.8,-33.5 Q19,-33.4 17,-32' : F === 'gammel' ? 'M24,-33.5 Q19,-33 16,-31' : 'M25.8,-36 Q21,-35.6 18,-34'), 1.6); if (type !== 'soldat' && type !== 'offiser') oye(k, F, blunk, blikk, sorg);
    if (u) k.snitt(S(F === 'mann' ? 'M36,-47 Q32,-49 31.5,-52' : F === 'barn' ? 'M27,-45 Q25,-46 25,-48' : 'M32,-47 Q29,-48.5 28.5,-51'), 1.1, 0.8);
    if (F === 'gammel') { k.snitt(S('M24,-45 Q18,-40 17,-33'), 1.3, 0.9); k.snitt(S('M10,-56 Q16,-52 22,-54'), 1.1, 0.8); k.snitt(S('M5,-62 L9,-60 M5,-65 L9,-63 M6,-58 L9,-58'), 1, 0.8); }
    const ore = () => k.snitt(S('M-8,-62 C-16,-64 -17,-50 -11,-46 C-7,-45 -6,-49 -8,-51 M-8,-57 Q-12,-57 -11,-52'), 1.5);
    const har = () => { k.snitt(S('M6,-80 L5,-62 Q2,-59 0,-62 L-2,-66 M-13,-45 Q-20,-38 -28,-34'), 1.5); if (u) k.snitt(S('M-20,-66 Q-26,-54 -24,-44 M-27,-68 Q-32,-56 -29,-46 M-1,-78 L-2,-70'), 1, 0.7); };
    if (type === 'far' || type === 'fisker') { ore(); har(); if (type === 'far') { k.snitt(S('M22,-24 l2,3 M17,-22 l2,3 M12,-20 l1,3 M25,-19 l2,2 M19,-17 l2,2'), 0.9, 0.6); } }
    if (type === 'gammel') { ore(); k.fyll(husk('gskjegg', () => kurve([[33, -38, 1], [22, -40], [8, -50], [2, -62, 1], [-4, -58], [-4, -34], [6, -10], [20, 6], [30, -2], [34, -16], [33, -30]])), 1.6); k.snitt(S('M28,-34 Q22,-33 18,-30 M10,-40 Q10,-20 20,-4 M17,-34 Q17,-18 25,-6 M25,-26 Q25,-16 29,-8 M3,-44 Q3,-28 10,-14'), 1.1, 0.85); }
    if (type === 'far' || type === 'gutt') { // sixpence
        k.fyll(S('M20,-85 C30,-86 42,-82 47,-76 C47,-73 43,-73 40,-74 C32,-77 24,-78 18,-78Z'), 1.6); k.fyll(husk('sixp', () => kurve([[27, -80, 1], [31, -92], [20, -106], [-6, -113], [-34, -104], [-43, -86], [-37, -74, 1], [-10, -79]])), 1.8); k.snitt(S('M-6,-113 Q8,-98 22,-83 M-6,-113 Q-16,-96 -28,-78 M-36,-80 Q-10,-85 26,-85'), 1.2, 0.85); if (type === 'gutt') { ore(); }
    }
    if (type === 'fisker') { // sydvest
        k.fyll(husk('sydv', () => kurve([[36, -78, 1], [27, -84], [22, -102], [0, -113], [-24, -105], [-34, -86], [-52, -62], [-56, -50, 1], [-34, -58], [-6, -72], [20, -78]])), 1.8); k.snitt(S('M27,-84 Q0,-90 -34,-84 M0,-113 Q-6,-100 -4,-89 M-10,-111 Q-20,-100 -22,-87'), 1.3, 0.85);
    }
    if (type === 'gammel') { k.fyll(husk('pelslue', () => kurve([[28, -74, 1], [32, -90], [24, -110], [0, -118], [-28, -111], [-42, -90], [-41, -62], [-30, -44], [-18, -44], [-14, -64, 1], [4, -76]])), 1.8); k.snitt(S('M-16,-64 L-40,-74 M29,-80 Q0,-90 -40,-80'), 1.2); if (u) for (let i = 0; i < 9; i++) k.snitt(S(`M${24 - i * 7},${-88 - (i % 2) * 7} l-3,-6`), 1.1, 0.7); }
    if (type === 'jente') { // strikket lue med mønster, skjerfet legges av kroppen
        k.fyll(husk('jlue', () => kurve([[31, -80, 1], [30, -96], [16, -113], [-8, -118], [-34, -108], [-47, -82], [-46, -58], [-36, -44], [-24, -42, 1], [-14, -58], [-6, -68], [10, -76]])), 1.8); k.snitt(S('M31,-84 Q8,-83 -4,-74 Q-18,-62 -27,-45'), 1.5); k.snitt(S('M30,-94 Q8,-94 -10,-84 Q-26,-72 -36,-50'), 1.2, 0.85);
        const N = 11; for (let i = 0; i < N; i++) { const w = i / (N - 1), a = (1 - w) ** 2, b = 2 * w * (1 - w), c = w * w, X = a * 28 + b * 0 + c * -33, Y = a * -89 + b * -92 + c * -48; k.med(X, Y, -0.1 - w * 1.0, 1, 1, () => k.hull(S('M0,-3 L2.2,0 L0,3 L-2.2,0Z'))); }
        for (let i = 0; i < 8; i++) { const w = i / 7, X = 22 - w * 60, Y = -100 - sin(w * 3.0 + 0.25) * 9 + w * 20; k.snitt(S(`M${X.toFixed(1)},${Y.toFixed(1)} l2,-3 l2,3`), 1.1, 0.75); }
        k.fyll(S('M-10,-117 m-8,0 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0'), 1.5); k.snitt(S('M22,-79 Q26,-74 25,-70 M17,-78 Q20,-72 18,-67 M12,-76 Q13,-71 10,-66'), 1.2, 0.8);
        k.med(-20, -42, 0.02 + v * 0.07, 1.1, 1.1, () => flette(k, v)); }
    if (type === 'mor' || type === 'bestemor' || type === 'kone' || type === 'smaa') skaut(k, v, type, u);
    if (type === 'elevj') k.med(-24, -48, 0.05 + v * 0.06, 1.05, 1.05, () => flette(k, v));
    if (type === 'elev' || type === 'elevj') { ore(); k.fyll(husk('helev', () => kurve([[30, -78, 1], [27, -98], [12, -111], [-12, -113], [-36, -102], [-47, -76], [-40, -44, 1], [-24, -42, 1], [-19, -62], [-6, -72], [4, -84], [18, -84]])), 1.8); k.snitt(S('M22,-94 Q-8,-104 -36,-70 M8,-90 Q-18,-86 -34,-56'), 1.3, 0.8); }
    if (type === 'kvinne') { k.fyll(husk('hrull', () => kurve([[28, -80, 1], [30, -96], [18, -114], [-6, -116], [-32, -106], [-46, -84], [-48, -56], [-42, -34], [-26, -26], [-14, -36], [-14, -54, 1], [-6, -68], [8, -84]])), 1.8); k.snitt(S('M26,-92 Q6,-108 -10,-92 M-12,-104 Q-34,-90 -34,-58 Q-34,-44 -26,-38 M-22,-62 Q-22,-46 -30,-36'), 1.4, 0.8); }
    if (type === 'herre' || type === 'gammelmann') { ore(); har(); k.fyll(S('M-46,-78 Q-4,-66 46,-80 Q50,-74 40,-70 Q-4,-56 -48,-68 Q-54,-74 -46,-78Z'), 1.6); k.fyll(S('M-34,-78 C-38,-110 -28,-124 -8,-118 C4,-126 30,-118 30,-80 Q-4,-70 -34,-78Z'), 1.6); k.snitt(S('M-35,-88 Q-4,-78 31,-90'), 2.2, 0.8); }
    if (type === 'lege' || type === 'prest') { ore(); k.fyll(husk('hkort', () => kurve([[29, -78, 1], [27, -95], [14, -107], [-8, -111], [-32, -102], [-43, -78], [-38, -42, 1], [-22, -42, 1], [-19, -62], [-6, -70], [0, -84], [16, -86]])), 1.8); k.ta(() => { const g = k.g; g.lineWidth = 2.2; g.beginPath(); g.ellipse(22, -61, 9.5, 8.6, 0, 0, TAU); g.moveTo(12, -62); g.lineTo(-9, -60); g.stroke(); }); }
    if (type === 'soldat') { k.fyll(husk('hjelm', () => kurve([[38, -76, 1], [31, -82], [27, -101], [6, -115], [-20, -110], [-35, -92], [-40, -70], [-46, -50], [-45, -46, 1], [-26, -44], [-8, -47], [0, -58], [9, -70], [36, -73, 1]])), 1.8); k.snitt(S('M31,-83 Q-2,-84 -40,-68'), 1.3, 0.8); k.snitt(S('M3,-60 Q8,-34 20,-15'), 1.5); k.prikk(-6, -80, 1.6); }
    if (type === 'offiser') { ore(); k.fyll(S('M22,-84 C34,-84 44,-76 46,-70 C38,-73 28,-75 20,-76Z'), 1.5); k.fyll(husk('offlue', () => kurve([[29, -77, 1], [31, -88], [38, -100, 1], [22, -112], [-8, -112], [-38, -102, 1], [-36, -86], [-37, -74, 1], [-6, -78]])), 1.8); k.snitt(S('M30,-88 Q0,-92 -36,-86'), 1.4); }
}
function flette(k, v) { for (let i = 0; i < 6; i++) { const y = i * 9.5, x = v * i * i * 0.18; k.fyll(S(`M${(x - 6 + i * 0.4).toFixed(1)},${y} q6,-5 12,0 q-1,9 -6,11 q-5,-2 -6,-11Z`), 1.2); } const x = v * 6.5; k.fyll(S(`M${(x - 4).toFixed(1)},56 l8,0 l3,13 l-7,-3 l-7,3Z`), 1.2); k.snitt(S(`M${(x - 4).toFixed(1)},57.5 l8,0`), 1.6); }
function skaut(k, v, type, u) {
    const b = type === 'bestemor';
    k.fyll(husk('skaut' + b, () => kurve([[18, -99, 1], [2, -110], [-24, -105], [-41, -84], [-44, -58], [-40, -34], [-46, -8], [-52, 14, 1], [-24, 12], [2, 6], [15, -7], [17, -12, 1], [7, -26], [2, -46], [4, -70], [12, -88]])), 1.8);
    k.snitt(husk('skautkant', () => kurve([[12, -99], [5, -86], [-3, -68], [-5, -46], [0, -26], [11, -9]], false)), 1.5); if (u) { for (let i = 0; i < 12; i++) { const w = i / 11, X = 10 - 17.5 * sin(w * 3.0 + 0.1) - w * 1.5 - 2, Y = -96 + w * 84; k.prikk(X, Y, 1.25); }
        k.snitt(S('M10,-6 Q-14,-22 -39,-36 M6,-3 Q-16,-10 -44,-10'), 1.3, 0.85); k.snitt(S('M-8,-104 Q-22,-88 -26,-60 Q-26,-44 -18,-28'), 1.1, 0.5);
        for (const [x, y, s] of b ? [] : [[-22, -90, 1], [-33, -68, 1], [-20, -66, 0.8], [-34, -46, 0.9], [-19, -44, 0.8], [-34, -20, 0.9], [-12, -80, 0.7]]) k.med(x, y, 0.3, s, s, () => { for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; k.prikk(Math.cos(a) * 3.4, sin(a) * 3.4, 1.35); } }); }
    k.med(14, -8, 0.1 + v * 0.06, 1, 1, () => { k.fyll(S('M-2,2 C2,10 4,20 2,30 L10,27 C12,16 8,6 4,0Z'), 1.3); k.fyll(S('M2,0 C10,6 16,14 18,24 L24,18 C20,8 12,0 6,-3Z'), 1.3); }); k.fyll(S('M8,-10 C9,-16 19,-16 20,-9 C20,-2 10,-1 8,-10Z'), 1.3);
    if (!b && type !== 'smaa') k.snitt(S('M22,-93 Q16,-88 13,-80 M19,-96 Q12,-90 9,-82'), 1.1, 0.8);
}
// ---- lemmer
const OVERARM = 'M-17,-6 C-15,-19 15,-19 17,-4 C18,24 15,54 13,80 C6,90 -8,90 -13,80 C-16,54 -18,24 -17,-6Z', UNDERARM = 'M-13,-3 C-12,-14 12,-14 13,-3 C13,22 11,44 10,64 L-10,64 C-12,44 -13,22 -13,-3Z', VOTT = 'M-10,0 L10,0 C14,10 14,22 9,29 C4,34 -5,33 -8,26 C-11,18 -11,8 -10,0Z M9,3 C16,5 19,12 17,18 C14,21 11,18 9,13Z', HAAND = 'M-8,0 L8,0 C11,8 12,15 11,22 L10,34 C8,38 4,37 3,34 C2,38 -3,38 -4,33 C-9,24 -10,10 -8,0Z M8,3 C14,6 17,14 16,21 C13,24 10,19 8,14Z';
/** En arm fra skulderen. a: overarm, b: albue (radianer, positivt er framover). ting tegnes i hånda. */
export function arm(k, a, b, { s = 1, vott = true, ting, h = 0, stripe = true } = {}) {
    k.g.save(); k.g.rotate(-a); k.g.scale(s, s); k.g.save(); k.g.translate(0, 77); k.g.rotate(-b); k.g.save(); k.g.translate(0, 62); k.g.rotate(-h); if (ting) { k.g.save(); k.g.translate(1, 20); k.g.rotate(a + b + h); k.g.scale(1 / s, 1 / s); ting(); k.g.restore(); } k.fyll(S(vott ? VOTT : HAAND)); if (vott) k.snitt(S('M-6,9 L7,9 M-6,13 l3,3 l3,-3 l3,3 l3,-3'), 1.2, 0.85); else k.snitt(S('M3,34 L3,22 M-3,33 L-3,23'), 1, 0.8); k.g.restore(); k.fyll(S(UNDERARM)); if (k.erme) farg(k, S(UNDERARM), k.erme); if (stripe) k.snitt(S('M-11,56 L11,56'), 1.6); k.g.restore(); k.fyll(S(OVERARM)); if (k.erme) farg(k, S(OVERARM), k.erme); k.prikk(0, 78, 1.7); k.prikk(0, 0, 1.9); k.g.restore();
}
function bein(k, hofte, kne, { bukse = true, s = 1 } = {}) {
    const g = k.g; g.save(); g.scale(s, s); g.rotate(-hofte); g.save(); g.translate(0, 92); g.rotate(kne); g.save(); g.translate(0, 82); g.rotate(-kne * 0.35 + hofte * 0.6);
    k.fyll(S('M-15,-34 L13,-34 C13,-22 14,-14 18,-8 C28,-4 38,-2 40,8 L40,14 L-17,14 C-19,4 -17,-14 -15,-34Z')); k.snitt(S('M-17,9 L40,9'), 1.4); k.snitt(S('M12,-22 L4,-20 M14,-14 L6,-11'), 1.2, 0.8); g.restore();
    k.fyll(S(bukse ? 'M-17,-4 C-16,-16 16,-16 17,-4 C17,20 17,38 16,54 L-17,54 C-18,34 -18,16 -17,-4Z' : 'M-12,-4 C-11,-14 11,-14 12,-4 C12,16 11,38 10,54 L-11,54 C-14,34 -13,16 -12,-4Z')); g.restore(); if (bukse) { k.fyll(S('M-20,-10 C-18,-22 18,-22 21,-10 C21,30 19,66 17,92 C10,102 -10,102 -16,92 C-20,66 -22,30 -20,-10Z')); k.prikk(0, 93, 1.7); } g.restore();
}
// ---- kropper, voksenmål. Halsen i (0,-338), skuldrene i y=-312, hofta i y=-192
const KROPP = {
    far: [[16, -340, 1], [30, -318], [38, -288], [37, -240], [38, -164, 1], [-37, -164, 1], [-36, -230], [-40, -290], [-34, -322], [-20, -340, 1]],
    mor: [[12, -340, 1], [24, -318], [37, -288], [33, -262], [27, -228], [36, -170], [45, -100, 1], [-46, -100, 1], [-40, -170], [-25, -228], [-32, -280], [-30, -318], [-18, -340, 1]],
    bestemor: [[14, -340, 1], [34, -306], [44, -272], [40, -232], [45, -160], [52, -72, 1], [-50, -72, 1], [-44, -160], [-32, -230], [-42, -282], [-38, -320], [-18, -340, 1]],
    soldat: [[17, -340, 1], [32, -322], [42, -292], [36, -240], [34, -226], [46, -120], [50, -70, 1], [-46, -70, 1], [-42, -130], [-32, -226], [-36, -250], [-42, -296], [-36, -324], [-20, -340, 1]] };
KROPP.lege = KROPP.prest = [[17, -340, 1], [32, -322], [40, -292], [37, -240], [44, -130], [46, -74, 1], [-44, -74, 1], [-40, -130], [-37, -240], [-41, -294], [-35, -324], [-20, -340, 1]];
/** Farget silke inni et stykke svart papir, med smal svart kant. */
export const farg = (k, p, c) => { const g = k.g; g.save(); g.clip(p); g.globalCompositeOperation = 'source-atop'; g.fillStyle = c; g.fill(p); g.strokeStyle = k.blekk; g.lineWidth = 7; g.stroke(p); g.restore(); };
const kropp = (n) => husk('kropp-' + n, () => kurve(KROPP[n]));
const KNAPP = (x, y0, dy, n) => { let d = ''; for (let i = 0; i < n; i++) d += `M${x},${y0 + i * dy} m-2.4,0 a2.4,2.4 0 1,0 4.8,0 a2.4,2.4 0 1,0 -4.8,0 `; return d; };
/** En hel person. o: x, y, s, snu, gange (fase), hode (rotasjon), arm1/arm2 [a, b, h], ting1/ting2, lut, ansikt {blunk, blikk, sorg}. arm2 er den bakerste. */
export function folk(k, type, { x = 0, y = 0, s = 1, snu = 1, gange = null, hodet = 0, arm1 = [0.05, 0.12], arm2 = [0.12, 0.2], ting1, ting2, lut = 0, pust = 0, ansikt = {}, t = 0, bak, foran, enkel = false, vott, skjerf = OKER, silke } = {}) {
    k.erme = silke; const g = k.g, T = { far: 'far', fisker: 'far', gammel: 'far', gutt: 'far', mor: 'mor', kone: 'mor', jente: 'mor', bestemor: 'bestemor', soldat: 'soldat', offiser: 'soldat', kvinne: 'mor', herre: 'far', lege: 'lege', prest: 'prest', gammelmann: 'far', elev: 'far', elevj: 'mor' }[type], barn = type.startsWith('elev') || type === 'jente' || type === 'gutt', kv = T === 'mor' || T === 'bestemor', gm = type === 'bestemor' || type === 'gammel';
    const p = gange ?? 0, G = gange === null ? 0 : 1, A = (gm ? 0.2 : T === 'soldat' ? 0.34 : 0.3) * G, h1 = sin(p) * A + (G ? 0 : 0.02), h2 = -sin(p) * A - (G ? 0 : 0.05), k1 = G * max(0, Math.cos(p)) * 0.62 + 0.03, k2 = G * max(0, -Math.cos(p)) * 0.62 + 0.05, bob = G * (Math.abs(sin(p)) * -5 + 3);
    g.save(); g.translate(x, y); g.scale(s * snu, s); if (barn) g.scale(0.62, 0.62); g.translate(0, bob);
    const L = (gm ? 0.13 : 0) + lut + G * 0.03;
    for (const [h, kn] of [[h2, k2], [h1, k1]]) k.med(h === h1 ? 2 : -3, -190, 0, 1, 1, () => bein(k, h * (kv ? 0.8 : 1), kn, { bukse: !kv && T !== 'soldat' && T !== 'prest' }));
    g.translate(0, -190); g.rotate(L * 0.7); g.translate(0, 190); if (pust) { g.translate(0, -340); g.scale(1, 1); g.translate(0, 340 - pust); }
    bak?.(); k.med(6, -308, 0, 1, 1, () => arm(k, arm2[0], arm2[1], { h: arm2[2] ?? 0, ting: ting2, vott: vott ?? T !== 'soldat' }));
    k.fyll(kropp(T)); if (silke) farg(k, kropp(T), silke);
    if (T === 'far') { k.snitt(S('M22,-326 L25,-166'), 1.8); k.snitt(S(KNAPP(15, -300, 30, 5)), 1.5); k.snitt(S('M-36,-172 L37,-172'), 1.4, 0.9); k.snitt(S('M-6,-214 L14,-216 L14,-196'), 1.4, 0.85); if (type === 'gammel') k.snitt(S('M-20,-180 l6,-10 l6,10 l6,-10 l6,10'), 1.2, 0.8); }
    if (T === 'mor') { k.snitt(S('M22,-324 Q34,-290 26,-228 Q32,-170 37,-102'), 1.8); k.snitt(S(KNAPP(17, -296, 26, 3)), 1.5); k.snitt(S('M-25,-231 L28,-231 M-26,-221 L28,-221'), 1.5); k.snitt(S('M-44,-112 L44,-112'), 1.5); k.snitt(S('M-10,-216 Q-14,-170 -18,-116 M8,-216 Q10,-170 10,-116'), 1.2, 0.6); if (type === 'jente') { let d = ''; for (let i = 0; i < 10; i++) d += `M${-40 + i * 8.6},-122 l4,-7 l4,7 `; k.snitt(S(d), 1.7, 0.9); } }
    if (T === 'bestemor') { k.snitt(S('M-48,-84 L50,-84 M-47,-92 L49,-92'), 1.5); k.snitt(S('M-14,-200 Q-20,-150 -24,-96 M6,-200 Q8,-150 8,-96 M26,-200 Q30,-150 32,-96'), 1.2, 0.6); }
    if (T === 'soldat') { k.snitt(S('M24,-324 Q36,-290 28,-236 L38,-74'), 1.8); k.snitt(S(KNAPP(18, -304, 24, 3)), 1.4); k.snitt(S('M-33,-238 L36,-238 M-32,-222 L35,-222'), 1.7); k.hull(S('M21,-235 h10 v10 h-10Z')); k.snitt(S('M-10,-216 L-14,-74'), 1.4, 0.7); k.snitt(S('M-4,-196 L18,-196 L18,-180 L-4,-180'), 1.2, 0.8); if (type === 'soldat') { k.strek(S('M-22,-332 Q-2,-290 -26,-238'), 5, 1.6); } }
    if (type === 'soldat') k.med(-34, -250, -0.09, 1, 1, () => { k.fyll(S('M-5,150 L10,146 C12,120 9,96 5,80 L6,-70 L3,-128 L-1,-128 L-3,-70 L-5,20 L-9,30 L-6,40 C-8,80 -10,110 -5,150Z'), 2); k.snitt(S('M4,-60 L-1,-60 M5,-20 L-2,-20 M-4,34 L5,34'), 1.4); k.fyll(S('M4,34 L16,38 L16,42 L4,41Z'), 1); });
    k.med(type === 'bestemor' ? 6 : 0, -334, hodet - L * 0.45, barn ? 1.12 : 0.76, undefined, () => hode(k, type, { t, enkel, ...ansikt }));
    if (type === 'bestemor') { k.fyll(husk('sjal', () => kurve([[8, -346, 1], [30, -318], [50, -268], [44, -222, 1], [4, -214], [-46, -200, 1], [-54, -262], [-44, -318], [-20, -346, 1], [-6, -340]])), 2.4); k.snitt(S('M45,-232 Q6,-226 -47,-212 M46,-239 Q6,-234 -48,-221'), 1.4); let d = ''; for (let i = 0; i < 12; i++) d += `M${41 - i * 7.6},${(-229 + i * 1.6).toFixed(1)} l-1,11 `; k.snitt(S(d), 1.5, 0.9); k.snitt(S('M6,-336 Q12,-290 2,-240 M-8,-334 Q-14,-290 -26,-232'), 1.2, 0.55); for (const [X, Y] of [[26, -262], [28, -288], [-8, -262], [-34, -262], [-32, -292], [-8, -292], [10, -308]]) { k.med(X, Y, 0, 1, 1, () => { k.hull(S('M0,-6 L2.4,-2.4 L6,0 L2.4,2.4 L0,6 L-2.4,2.4 L-6,0 L-2.4,-2.4Z')); }); } }
    if (type === 'jente' && skjerf) { const v = sin(t * 1.9) * 0.1 + sin(t * 3.1) * 0.05; k.med(-14, -326, 0.75 + v, 1, 1, () => { k.fyll(S('M-10,-4 L12,-6 L16,78 L-12,80Z'), 1.6); k.silke(S('M-6,0 L8,-1 L12,66 L-8,67Z'), skjerf); k.snitt(S('M-9,70 L-10,82 M-3,70 L-3,82 M4,70 L4,82 M10,70 L11,82'), 1.5); }); k.fyll(S('M-27,-344 C-18,-354 22,-352 30,-338 C34,-326 28,-314 18,-312 C-4,-306 -26,-312 -30,-324 C-33,-332 -31,-340 -27,-344Z'), 2); k.silke(S('M-23,-340 C-14,-347 18,-346 25,-335 C28,-326 23,-319 14,-317 C-4,-313 -21,-317 -25,-325 C-27,-331 -26,-337 -23,-340Z'), skjerf); g.strokeStyle = k.blekk; g.lineWidth = 2; g.stroke(S('M-20,-330 Q2,-318 24,-328 M-16,-340 Q4,-330 25,-336')); }
    else if (T === 'far') { k.fyll(S('M-24,-344 C-16,-352 14,-351 22,-341 C26,-332 22,-323 12,-321 C-6,-317 -22,-321 -26,-330Z'), 1.8); k.snitt(S('M-22,-334 Q0,-324 22,-333'), 1.4, 0.8); }
    else if (T === 'soldat') { k.fyll(S('M-26,-350 L-4,-336 L20,-346 L30,-322 L2,-316 L-34,-322Z'), 1.8); }
    if (T === 'lege') { k.g.strokeStyle = k.blekk; k.g.lineWidth = 2.4; k.g.stroke(S('M20,-336 L30,-290 L34,-80 M-10,-210 H12 V-180 H-10Z')); }
    if (T === 'prest') { for (const [w, y] of [[40, -338], [44, -330], [40, -322]]) { const p = S(`M${-w},${y} Q0,${y + 14} ${w},${y} Q${w + 6},${y + 9} ${w - 4},${y + 12} Q0,${y + 24} ${-w + 4},${y + 12} Q${-w - 6},${y + 9} ${-w},${y}Z`); k.fyll(p, 1.2); k.g.fillStyle = 'rgba(250,246,234,.97)'; k.g.fill(p); } k.g.strokeStyle = k.blekk; k.g.lineWidth = 1.4; k.g.stroke(S('M-34,-326 l4,9 M-22,-323 l3,9 M-10,-321 v9 M2,-321 v9 M14,-321 l-1,9 M26,-323 l-3,9 M36,-327 l-4,9')); }
    foran?.(); k.med(-2, -308, 0, 1, 1, () => arm(k, arm1[0], arm1[1], { h: arm1[2] ?? 0, ting: ting1, vott: vott ?? T !== 'soldat' })); g.restore();
}
// ---- det de bærer
export const sekk = (k, s = 1) => k.med(0, 0, 0, s, s, () => { k.fyll(husk('sekk', () => kurve([[-8, 0, 1], [-14, -16], [-4, -12], [2, -18], [8, -12], [16, -15], [9, 0, 1], [30, 22], [42, 62], [36, 98], [2, 106], [-36, 98], [-42, 60], [-28, 22]])), 2); k.snitt(S('M-9,1 L10,1 M-8,4 L9,4'), 1.5); k.snitt(S('M-6,12 Q-20,34 -26,56 M4,12 Q8,30 8,48 M12,12 Q24,34 28,50'), 1.2, 0.7); k.snitt(S('M8,62 h20 v20 h-20Z'), 1.4); k.snitt(S('M12,59 v6 M20,59 v6 M25,68 h6 M25,76 h6 M12,79 v6 M20,79 v6 M5,68 h6 M5,76 h6'), 1.1, 0.8); });
/** Ei sammenrullet dyne med striper, bundet med tau. Midten er i (0,0). */
export const dyne = (k, s = 1) => k.med(0, 0, 0, s, s, () => { k.fyll(husk('dyne', () => kurve([[-70, -20], [-52, -33], [-26, -29], [-20, -31], [0, -36], [20, -31], [27, -29], [52, -33], [70, -18], [72, 10], [56, 30], [28, 27], [20, 30], [0, 34], [-20, 30], [-27, 27], [-54, 31], [-72, 12]])), 2); let d = ''; for (const y of [-20, -13, -2, 5, 16]) d += `M-68,${y * 0.7} Q-46,${y * 1.2} -28,${y * 0.95} M-20,${y} Q0,${y * 1.2} 20,${y} M28,${y * 0.95} Q48,${y * 1.2} 69,${y * 0.7} `; k.snitt(S(d), 1.7, 0.85); k.snitt(S('M-25,-30 Q-21,0 -25,28 M25,-30 Q29,0 25,28'), 2.4); k.fyll(S('M-60,-12 C-66,-4 -66,6 -60,12 C-54,8 -54,-6 -60,-12Z'), 1.2); });
/** Småbarnet i ullteppe på armen. Hodet er i (0,0). */
export const bylt = (k, t = 0, blunk = 0.9) => { k.fyll(husk('bylt', () => kurve([[-18, 2, 1], [-26, 30], [-30, 66], [-14, 92], [16, 94], [36, 72], [34, 34], [20, 6, 1]])), 2); k.snitt(S('M-24,44 L34,48 M-26,51 L34,55 M-27,70 L30,75'), 1.4, 0.85); k.med(0, 8, 0.12, 0.52, undefined, () => hode(k, 'smaa', { t, blunk, sorg: 0, vind: 0.4 })); };
