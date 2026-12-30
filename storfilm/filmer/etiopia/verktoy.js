// Felles for filmen om Etiopia: tid, kamera, vinduene på rekke, skilt, steinstøtta og kartet. Stilen er glassmaleri i etiopisk drakt: jordfarger, hvite kapper med bord og store øyne.
import { verksted, lagGlod } from '/stiler/glass.js'; import { folk } from '/filmer/klostrene/folk.js'; import { felles, kl, myk, mix, sin, cos, PI, til, blF } from '/filmer/klostrene/hjelp.js';
export { kl, myk, mix, sin, cos, PI, til, blF };
export const C = { teg: '#c2572e', oker: '#dd9a3a', gull: '#f9c235', sand: '#ecd29a', krem: '#f8ecca', rod: '#cf2635', vin: '#8a1a2e', gronn: '#2f9e58', mork: '#17633f', lys: '#93c95a', bla: '#2a5fc4', natt: '#1b2f7c', asur: '#57a8e2', is: '#c3e2f0', lilla: '#7a3f9c', stein: '#a99a8c', stein2: '#7f7268', fjell: '#b5673f', fjell2: '#8b4530', brun: '#8a5330', brun2: '#5e3722', kaki: '#bfa265', kaki2: '#8f7643', hvit: '#efe9da', gra: '#8f93a6' };
export let v, f, T, glod, R, W, SL, KART, S = [], E = [];
const ren = (s) => s.toLowerCase().replace(/[^a-zæøåé0-9]/g, '');
/** Når ordet w blir sagt i replikk i (k = hvilken gang) */
export const O = (i, w, k = 0) => { const q = W[i].filter(([o]) => o === ren(w))[k]; if (!q) throw new Error(`Fant ikke «${w}» i replikk ${i}`); return S[i] + q[1]; };
export async function last() {
    const j = async (n) => (await fetch(`/filmer/etiopia/data/${n}.json`)).json(), d = await j('tidslinje'); W = await j('ord'); R = d.replikker; SL = d.slutt; R.forEach((r, i) => { S[i] = r.start; E[i] = r.slutt; });
    v = verksted(); f = folk(v); T = felles(v); glod = lagGlod(); const k = await j('kart'); KART = {}; for (const n in k) { const p = new Path2D(); for (const r of k[n]) { r.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); } KART[n] = p; }
}
/** 0 -> 1 fra tida a, over d sekunder */
export const inn = (t, a, d = .6) => myk(a, a + d, t);
/** 0 -> 1 med litt overslag, for ting som dukker opp */
export const popp = (t, a, d = .5) => { const u = kl((t - a) / d); return u <= 0 ? 0 : 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2); };
export const PITCH = 2100, X = (k) => k * PITCH;
/** Ett vindu: innholdet klippes, og rundt står en ramme med flettet mønster slik det er i gamle etiopiske bøker */
export function vindu(k, fn) {
    const [kx, , ] = v.K.KAM, z = v.K.ZOOM; if (Math.abs(kx - X(k)) > 960 / z + PITCH / 2 + 60) return;
    v.i(X(k), 0, 1, 0, () => { v.klipp('M-985,-600 h1970 v1200 h-1970 Z', fn); for (const s of [-1, 1]) flette(s * 1050, s); });
}
function flette(x, s) { v.hel(() => { T.rekt(x - 66, -620, 132, 1240, C.gull, 8); T.rekt(x - 50, -620, 100, 1240, C.vin, 5); for (let y = -600; y < 620; y += 100) { const p = `M${x - 48},${y} C${x - 48},${y + 45} ${x + 48},${y + 55} ${x + 48},${y + 100} M${x + 48},${y} C${x + 48},${y + 45} ${x - 48},${y + 55} ${x - 48},${y + 100}`; v.strek(p, '#000000', 27); v.strek(p, C.gronn, 17); v.strek(`M${x + 48},${y} C${x + 48},${y + 45} ${x - 48},${y + 55} ${x - 48},${y + 100}`, C.gull, 17); v.sirk(x, y, 13, C.rod, 4); } }); }
/** himmel i bølgende bånd som sakte driver, og bakke i lag */
export function himmel(t, F, y0 = -560, y1 = 260) { const n = F.length, h = (y1 - y0) / n; T.rekt(-1000, -620, 2000, 1300, F[0], 0); for (let i = 1; i < n; i++) { const y = y0 + i * h, a = 34 * sin(t * .5 + i * 1.9), b = 34 * cos(t * .42 + i); v.fl(`M-1000,${y + a} C-600,${y - 60 + b} -300,${y + 60 - a} 0,${y + b} C330,${y - 60 + a} 640,${y + 60 - b} 1000,${y + a} V700 H-1000 Z`, F[i], 5); } }
export function sol(x, y, r, t, a = C.gull, b = C.oker) { v.lyser(.3, () => { for (let i = 0; i < 14; i++) { const q = i / 14 * 2 * PI + t * .16, l = i % 2 ? 1.55 : 2.0 + .12 * sin(t * 1.5 + i); v.poly([[x + cos(q - .19) * r, y + sin(q - .19) * r], [x + cos(q) * r * l, y + sin(q) * r * l], [x + cos(q + .19) * r, y + sin(q + .19) * r]], i % 2 ? b : a, 4); } }); v.lyser(.5, () => v.hel(() => v.sirk(x, y, r, a, 6))); }
export function sky(x, y, s, f = C.krem) { v.i(x, y, s, 0, () => v.fl('M-110,30 C-160,20 -140,-40 -86,-34 C-70,-90 20,-94 38,-44 C70,-76 132,-40 112,2 C140,14 124,34 100,32 Z', f, 5)); }
/** ambaer: de flate fjellene i Nord-Etiopia */
export const FJELL = 'M-1000,60 L-930,-60 L-860,-66 L-820,-150 L-640,-158 L-600,-40 L-520,-30 L-470,-210 L-420,-216 L-300,-210 L-260,-60 L-150,-20 L-60,-110 L40,-120 L90,-10 L210,0 L260,-180 L330,-250 L450,-246 L490,-90 L600,-50 L660,-140 L820,-150 L870,-20 L1000,20 V700 H-1000 Z';
export const FJELL2 = 'M-1000,-10 L-880,-90 L-760,-90 L-700,10 L-560,40 L-500,-70 L-340,-76 L-290,40 L-120,60 L-40,-40 L130,-46 L190,50 L380,60 L440,-60 L600,-66 L660,30 L800,50 L860,-50 L1000,-60 V700 H-1000 Z';
export const fjell = (y, f, p = FJELL, x = 0) => v.i(x, y, 1, 0, () => v.fl(p, f, 6));
export const bakke = (y, f, a = 24) => v.fl(`M-1000,${y} C-600,${y - a} -260,${y + a} 80,${y} C420,${y - a} 720,${y + a * .6} 1000,${y - a * .4} V700 H-1000 Z`, f, 6);
/** skilt med tekst. u = 0..1 hvor langt det er kommet */
export function skilt(s, x, y, px = 60, u = 1, o = {}) { if (u <= .02) return; const w = (o.w ?? s.length * px * .53 + px * 1.1), h = px * 1.5; v.hel(() => v.i(x, y, u, o.r ?? 0, () => { v.lyser(o.lys ?? .22, () => v.fl(`M${-w / 2},${-h / 2} H${w / 2} L${w / 2 + h * .34},0 L${w / 2},${h / 2} H${-w / 2} L${-w / 2 - h * .34},0 Z`, o.f ?? C.krem, 6)); v.tekst(s, 0, px * .32, `500 ${px}px Cor`, 1, 'center'); if (o.strek) v.mal(`M${-w * .46},${px * .1} L${mix(-w * .46, w * .46, o.strek)},${-px * .06}`, px * .13, 1); })); }
// ---- steinstøtta: 0,0 er foten, og den er 640 høy. fra/til er hvilken del av høyden som tegnes (0..1)
const HO = 640, B = (y) => mix(62, 47, y / HO), TOPP = 72;
export function stotte(x, y, s, r = 0, o = {}) {
    const a = (o.fra ?? 0) * HO, b = (o.til ?? 1) * HO, st = o.f ?? C.stein, lys = o.lys ?? 0; v.hel(() => v.i(x, y, s, r, () => {
        const topp = b >= HO - 1, p = [`M${-B(a)},${-a}`, topp ? `L${-B(HO)},${-(HO - TOPP)} C${-B(HO) - 8},${-(HO - TOPP) - 26} ${-30},${-HO + 34} ${-26},${-HO + 24} C-20,${-HO - 4} 20,${-HO - 4} 26,${-HO + 24} C30,${-HO + 34} ${B(HO) + 8},${-(HO - TOPP) - 26} ${B(HO)},${-(HO - TOPP)}` : `L${-B(b)},${-b} L${-B(b) * .45},${-b - 11} L${-B(b) * .05},${-b + 5} L${B(b) * .5},${-b - 9} L${B(b)},${-b + 4}`, `L${B(a)},${-a}`, a > 1 ? `L${B(a) * .5},${-a - 9 + 4} L${-B(a) * .05},${-a + 5} L${-B(a) * .45},${-a - 7}` : '', 'Z'].join(' ');
        v.lyser(o.glo ?? 0, () => v.fl(p, st, 5)); v.klipp(p, () => { v.fl(`M${B(0) * .5},0 L${B(HO) * .5},${-HO} H90 V0 Z`, C.stein2, 0);
            // dør
            const vin = (cx, cy, w, h, i) => { const l = kl(lys * 9.6 - i); v.lyser(l * .85, () => T.rekt(cx - w / 2, cy - h / 2, w, h, l > .02 ? blF('#5b5560', C.gull, l) : '#5b5560', 3)); v.mal(`M${cx - w / 2},${cy} h${w} M${cx},${cy - h / 2} v${h}`, 2.4, .7); };
            T.rekt(-21, -66, 42, 66, C.stein2, 3); vin(0, -31, 27, 50, 0);
            for (let i = 0; i < 9; i++) { const cy = -106 - i * 53, w = B(-cy); v.mal(`M${-w},${cy + 27} H${w}`, 3, .75); for (const q of [-.62, -.22, .22, .62]) v.malf(`M${q * w - 3.5},${cy + 27} a3.5,3.5 0 1 0 7,0 a3.5,3.5 0 1 0 -7,0`, .8); for (const q of [-.5, .5]) vin(q * w, cy - 2, w * .5, 30, i + 1); } });
        v.fl(p, null, 5); })); }
// ---- kartet
/** o.farge(navn) gir fargen på landet. Tegnes i egne mål, 0,0 = 40° øst, 10° nord */
export function kart(t, o = {}) { T.rekt(-1900, -1100, 3800, 2300, o.hav ?? '#2f6fc0', 0); for (let i = 0; i < 30; i++) { const y = -1000 + i * 70, p = []; for (let x = -1900; x <= 1900; x += 50) p.push(`${x},${y + 12 * sin(x * .014 + i * 1.7 + t * 1.3)}`); v.fl('M' + p.join(' L'), null, 2.2); } let i = 0; for (const n in KART) v.fl(KART[n], o.farge?.(n) ?? ['#cda25a', '#d9b56c', '#c08d4e', '#d2a672', '#b99a5c'][i++ % 5], 3); }
export const P = (l, b) => [(l - 40) * 17, -(b - 10) * 17 * 1.06];
export const skriv = (s, x, y, px, a = 1, j = 'center') => v.hel(() => v.tekst(s, x, y, `500 ${px}px Cor`, a, j));
/** seilskip */
export const skip = (x, y, s, t, d = 1, seil = C.krem, last) => v.i(x, y + sin(t * 2 + x * .02) * 4, s, sin(t * 1.7 + x * .01) * .05, () => v.hel(() => { v.fl('M-5,-10 h10 v-150 h-10 Z', C.brun2, 3); v.fl(`M8,-150 C${84 + 8 * sin(t * 2)},-128 ${84 + 8 * sin(t * 2)},-50 8,-30 Z`, seil, 4); v.fl('M-8,-140 C-50,-110 -56,-60 -8,-34 Z', C.rod, 4); last?.(); v.fl('M-92,-22 C-44,-8 44,-8 96,-30 C88,16 58,30 0,30 C-58,30 -82,14 -92,-22 Z', C.brun, 4); v.mal('M-76,4 C-30,16 40,14 80,-2', 2.5, .6); }), d);
export const boelger = (y, t, F, h = 30) => F.forEach((c, i) => { const p = [], yy = y + i * h; for (let x = -1000; x <= 1000; x += 40) p.push(`${x},${yy + 11 * sin(x * .017 + t * (1.6 + i * .15) + i * 2)}`); v.fl('M' + p.join(' L') + ' V700 H-1000 Z', c, 5); });
