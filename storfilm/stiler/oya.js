// Øya: farget papir i lag. Figurer og ting til økonomikanalen, tegnet på lerret så de kan røre seg. Skissene ligger i docs/serier/oya/.
// Kall sett(g) før hvert bilde. Alt tegnes med (0, 0) mellom føttene, og skyggen faller alltid nedover på skjermen.
export const F = { sjo: '#2f7f8f', sjolys: '#5aa0a8', dyp: '#1f5f73', skum: '#d9ece6', sand: '#ecd29a', sand2: '#dfbf80', gress: '#8bab58', gress2: '#7a9c50', skog: '#4f7f4d', skog2: '#6a9a58', stein: '#8c8f98', tre: '#9a6238', mork: '#5d3a26', papir: '#f6ecd8', blekk: '#2b2a35', gul: '#f2b632', gul2: '#e5a622', rod: '#d14b38', rod2: '#b43c2c', bla: '#37638f', lilla: '#76558b', gronn: '#3f7a5c', oransje: '#e2823c', tang: '#4c5a2c' };
let g; const K = new Map(), P2 = (d) => K.get(d) ?? (K.size > 9000 && K.clear(), K.set(d, new Path2D(d)), K.get(d));
export const sett = (c) => { g = c; };
export const klamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u, myk = (u) => { u = klamp(u); return u * u * (3 - 2 * u); };
/** 0 til 1 fra tid a, over d sekunder. sprett: litt over målet og tilbake, som papir som smetter på plass. */
export const E = (t, a, d = 0.5) => myk((t - a) / d), sprett = (t, a, d = 0.45) => { const u = klamp((t - a) / d), s = 1.7; return 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2; };
export const farge = (a, b, u) => { const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return '#' + x.map((v, i) => Math.round(mix(v, y[i], klamp(u))).toString(16).padStart(2, '0')).join(''); };
const bland = (a, b, u) => (Array.isArray(b) ? b.map((v, i) => mix((a ?? b)[i], v, u)) : typeof b === 'number' ? mix(a ?? b, b, u) : u > 0.5 ? b : (a ?? b));
/** Nøkler: [[tid, {verdier}, varighet], ...]. Verdiene holdes til neste nøkkel begynner. */
export function spor(t, N) { const q = { ...N[0][1] }; for (let i = 1; i < N.length && t > N[i][0]; i++) { const [a, v, d = 0.45] = N[i], u = v.jevn ? klamp((t - a) / d) : E(t, a, d); for (const k in v) q[k] = bland(q[k], v[k], u); } return q; }
const skygge = (s) => { if (!s) { g.shadowColor = 'transparent'; return; } const m = g.getTransform(), z = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); g.shadowColor = `rgba(42,26,16,${s > 1 ? 0.4 : 0.36})`; g.shadowBlur = Math.min(40, (s > 1 ? 20 : 7) * z); g.shadowOffsetX = (s > 1 ? 5 : 2) * z; g.shadowOffsetY = (s > 1 ? 11 : 4) * z; };
export const p = (d, f, s = 0) => { skygge(s); g.fillStyle = f; g.fill(typeof d === 'string' ? P2(d) : d); if (s) skygge(0); };
export const l = (d, f, w, s = 0, strek = null) => { skygge(s); g.strokeStyle = f; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; if (strek) { g.setLineDash(strek.slice(0, 2)); g.lineDashOffset = strek[2] ?? 0; } g.stroke(typeof d === 'string' ? P2(d) : d); if (strek) g.setLineDash([]); if (s) skygge(0); };
export const c = (x, y, r, f, s = 0, ry = r) => { skygge(s); g.fillStyle = f; g.beginPath(); g.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, 0, 7); g.fill(); if (s) skygge(0); };
export const b = (x, y, w, h, f, r = 0, s = 0) => { skygge(s); g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); if (s) skygge(0); };
export const paa = (x, y, fn, o = {}) => { g.save(); g.translate(x, y); if (o.r) g.rotate(o.r); if (o.k || o.sp || o.kx || o.ky) g.scale((o.k ?? 1) * (o.sp ?? 1) * (o.kx ?? 1), (o.k ?? 1) * (o.ky ?? 1)); if (o.a !== undefined) g.globalAlpha *= klamp(o.a); fn(); g.restore(); };
export const skriv = (s, x, y, px, f = F.blekk, o = {}) => { g.fillStyle = f; g.font = `${o.w ?? 500} ${px}px ${o.font ?? 'Cor'}`; g.textAlign = o.a ?? 'center'; g.textBaseline = 'alphabetic'; skygge(o.s ?? 0); g.fillText(s, x, y); skygge(0); };

// ---------- Folk ----------
const lem = (a, h, L, ut, hvile = L) => { let dx = h[0] - a[0], dy = h[1] - a[1], d = Math.hypot(dx, dy) || 1; if (d > L) { h = [a[0] + dx / d * L, a[1] + dy / d * L]; dx = h[0] - a[0]; dy = h[1] - a[1]; d = L; } const bue = Math.sqrt(Math.max(0, (Math.max(hvile, Math.min(d, L)) / 2) ** 2 - (d / 2) ** 2)) * 1.25; return [h, `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${((a[0] + h[0]) / 2 - dy / d * bue * ut).toFixed(1)} ${((a[1] + h[1]) / 2 + dx / d * bue * ut).toFixed(1)} ${h[0].toFixed(1)} ${h[1].toFixed(1)}`]; };
const HUD = { lys: ['#f0c6a0', '#dba37c'], brun: ['#b9794f', '#9a5f3b'], mork: ['#7d4c33', '#633825'], oliven: ['#d9a578', '#bd8558'] };
export const LIV = { hud: 'oliven', haar: '#33262a', topp: F.gul, topp2: F.gul2, bukse: '#4a5a6b', sko: F.gronn, frakk: 1, flette: 1 };
export const ELEV = { hud: 'lys', haar: '#6a4230', topp: F.gul, topp2: F.gul2, bukse: F.bla, sko: F.rod, kort: 1 };
export const VENN = { hud: 'mork', haar: '#231a1c', topp: F.lilla, topp2: '#634676', bukse: '#4a3b52', sko: F.papir, kort: 1, kroll: 1 };
export const lua = (sx = 1, sy = 1) => paa(0, -20, () => { p('M-44 6C-50 -46 50 -46 44 6Q0 -8 -44 6Z', F.rod, 1); p('M-47 12Q0 -8 47 12L46 -4Q0 -22 -46 -4Z', F.rod2); c(0, -38, 11, F.rod2); }, { kx: sx, ky: sy });
/** q: x y k sp r, hip (hvor dypt den sitter, 0-85), len (lener seg), hh/vh (hender), hf/vf (føtter), hode (vinkel), hdy, blikk [x,y], smil, bryn, munn 0-1, lukket, lue, luay (høyden på lua, 1 = hel), gispe, tegn: {bak, hh, vh, foran, kropp, hodebak, hode} */
export function folk(M, q) {
    const [h, m] = HUD[M.hud], hip = q.hip ?? 0, len = q.len ?? 0, H = -112 + hip, dreie = (x, y) => { const X = x, Y = y + 112; return [X * Math.cos(len) - Y * Math.sin(len), X * Math.sin(len) + Y * Math.cos(len) + H]; };
    paa(q.x, q.y, () => {
        const kropp = (fn) => paa(0, H, () => paa(0, 112, fn), { r: len }), hodet = (fn) => kropp(() => paa(0, -290 + (q.hdy ?? 0), fn, { r: q.hode ?? 0 }));
        q.tegn?.bak?.();
        hodet(() => { p(M.kort ? 'M-42 -16C-48 10 -44 24 -36 30L36 30C44 24 48 10 42 -16Z' : 'M-40 -20C-52 26 -44 40 -34 44L34 44C44 40 52 26 40 -20Z', M.haar, 1); if (M.kroll) for (const [x, y] of [[-40, -20], [-46, 4], [40, -20], [46, 4], [-24, -44], [0, -52], [24, -44]]) c(x, y, 21, M.haar); q.tegn?.hodebak?.(); });
        for (const [s, f] of [[-1, q.vf], [1, q.hf]]) { const [fx, fy] = f ?? [0, 0], [fot, d] = lem(dreie(17 * s, -112), [22 * s + fx, -16 + fy], 118, -s, 97); l(d, M.bukse, 33, 1); const v = q.sokk === s; paa(fot[0], fot[1], () => { p(v ? 'M-15 -14H14L17 8Q17 15 10 15H-10Q-17 15 -17 8Z' : 'M-18 -18H17L20 8Q20 16 12 16H-12Q-20 16 -20 8Z', v ? F.papir : M.sko, 1); }, { r: q.fotr ?? 0 }); }
        const [vh, dv] = lem(dreie(-40, -212), q.vh ?? [-58, -128], 122, -1); l(dv, M.topp2, 25, 1); c(vh[0], vh[1], 12.5, h);
        q.tegn?.vh?.(vh);
        kropp(() => { b(-11, -260, 22, 42, m); const ny = M.frakk ? -84 : -92, v = M.frakk ? 16 : 2; p(`M-38 -220Q0 -244 38 -220C52 -186 46 -150 ${46 + v} ${ny}Q0 ${ny + 14} -${46 + v} ${ny}C-46 -150 -52 -186 -38 -220Z`, M.topp, 1); if (M.frakk) { l('M0 -232V-84', '#c98d17', 4); for (const y of [-200, -165, -130]) c(11, y, 4.4, F.papir); l('M-44 -118H-22M24 -118H46', '#c98d17', 4); } q.tegn?.kropp?.(); });
        hodet(() => {
            p('M-39 -14C-41 22 -24 46 0 46C24 46 41 22 39 -14C38 -50 -38 -50 -39 -14Z', h, 1); c(-40, 4, 8, h); c(40, 4, 8, h); const [bx, by] = q.blikk ?? [0, 0], bn = (q.bryn ?? 0), sm = q.smil ?? 1, au = q.munn ?? 0;
            paa(bx * 0.45, 0, () => { p('M0 -20C7 -2 13 7 9 13Q4 17 -2 14Z', m); });
            g.globalAlpha = 0.28; c(-23, 15, 8, F.rod, 0, 5.5); c(24, 15, 8, F.rod, 0, 5.5); g.globalAlpha = 1;
            if ((q.lukket ?? 0) > 0.5) l('M-23 1Q-16 6 -9 1M10 1Q17 6 24 1', F.blekk, 3.4); else { const s = 1 + (q.stor ?? 0) * 0.55; c(-15 + bx, by, 4 * s, F.blekk, 0, 5.4 * s); c(17 + bx, by, 4 * s, F.blekk, 0, 5.4 * s); }
            const y0 = -(q.stor ?? 0) * 7; l(`M-24 ${-14 + bn * 0.6 + y0}Q-16 ${-20 + y0} -8 ${-15 - bn * 0.6 + y0}M10 ${-15 - bn * 0.6 + y0}Q18 ${-20 + y0} 26 ${-14 + bn * 0.6 + y0}`, M.haar, 4.2);
            if (au > 0.12) { c(1, 29, 9 + 3 * au, '#6b2c22', 0, 2 + 11 * au); if (au > 0.5) c(1, 29 + 7 * au, 6, '#d47a6a', 0, 3); } else l(`M-10 ${27 - sm}Q1 ${28 + sm * 6} 13 ${27 - sm}`, '#8c3a30', 3.6);
            if (M.kroll) p('M-42 2C-52 -68 52 -68 42 2C40 -14 32 -24 0 -27C-14 -27 -36 -18 -42 2Z', M.haar, 1); else p(`M-42 2C-52 -68 52 -68 42 2C40 -14 32 -24 ${M.kort ? 14 : -4} -27C-14 -27 -36 -18 -42 2Z`, M.haar, 1);
            if (M.flette && q.lue !== 0) lua(1, q.luay ?? 1); q.tegn?.hode?.();
        });
        if (M.flette) hodet(() => paa(-36, 42, () => { l('M0 0C-10 20 -8 38 -2 50', M.haar, 15, 1); c(-1, 56, 6, F.rod); }, { r: q.flette ?? 0 }));
        const [hh, dh] = lem(dreie(40, -212), q.hh ?? [58, -130], 122, 1); q.tegn?.hh?.(hh); l(dh, M.topp2, 25, 1); c(hh[0], hh[1], 12.5, h); q.tegn?.foran?.(hh, vh);
    }, { r: q.r, k: q.k, sp: q.sp });
}
/** Gange: føttene følger avstanden, så de aldri glir. x er stedet, v farten i enheter per sekund. */
export const gang = (x, v, L = 105) => { const a = klamp(Math.abs(v) / 120), f = x / L * Math.PI, s = Math.sign(v) || 1; return a < 0.02 ? {} : { hf: [Math.sin(f) * 40 * a, -Math.max(0, Math.cos(f) * s) * 30 * a], vf: [-Math.sin(f) * 40 * a, -Math.max(0, -Math.cos(f) * s) * 30 * a], hip: 6 * a + 5 * a * Math.abs(Math.sin(f)) }; };

// ---------- Måkon ----------
/** q: x y k sp r, fly 0-1, slag (vingefase), hode [dx,dy], hr (hodevinkel), nebb 0-1, svelg 0-1, sur, stor, tegn(nebbspiss) */
export function maakon(q) {
    paa(q.x, q.y, () => {
        const fl = q.fly ?? 0, v = Math.sin(q.slag ?? 0), [hx, hy] = q.hode ?? [0, 0]; if (fl > 0.3) paa(2, -52, () => p('M-22 0C-30 -50 -60 -96 -104 -118C-62 -112 12 -70 24 -4Z', '#8f9aa5', 1), { r: 0.3 - v * 0.7, ky: 0.55 + 0.45 * v });
        if (fl < 0.6) { const s = q.steg ?? 0; l(`M-6 -14L${-6 + Math.sin(s) * 10} ${6 - Math.max(0, Math.cos(s)) * 8}h16M12 -14L${12 - Math.sin(s) * 10} ${6 - Math.max(0, -Math.cos(s)) * 8}h16`, F.oransje, 5); }
        p('M-92 -36C-52 -66 -8 -76 34 -62C54 -56 56 -30 40 -20C18 -6 -26 -8 -50 -22Z', '#fbf7ee', 1); const nx = 60 + hx, ny = -64 + hy;
        l(`M26 -42Q${(44 + hx * 0.4).toFixed(1)} ${(-44 + hy * 0.3).toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`, '#fbf7ee', 32); if (q.svelg > 0 && q.svelg < 1) c(mix(nx, 26, q.svelg) + 4, mix(ny, -42, q.svelg) + 6, 17, '#fbf7ee', 1);
        paa(nx, ny, () => { const n = q.nebb ?? 0; paa(18, 2, () => p('M-6 -2L32 4L-6 9Z', '#c96f2f'), { r: n * 0.5 }); c(0, 0, 23, '#fbf7ee'); paa(18, -2, () => { p('M-6 -8C10 -10 28 -6 36 3L-6 5Z', F.oransje); q.tegn?.(); }, { r: -n * 0.35 }); c(7, -5, 4.2 * (1 + (q.stor ?? 0) * 0.5), F.blekk); if (q.sur) l('M-1 -12L15 -9', F.blekk, 3.4); }, { r: q.hr ?? 0 });
        if (fl > 0.3) paa(-2, -54, () => p('M-34 6C-40 -46 -66 -104 -112 -132C-60 -130 26 -84 30 0Z', '#a9b3bd', 1), { r: -0.05 - v * 0.75, ky: 0.5 + 0.5 * v }); else p('M-92 -36C-54 -64 -10 -62 16 -40C-12 -24 -46 -24 -92 -36Z', '#a9b3bd', 1);
    }, { k: q.k, sp: q.sp, r: q.r });
}

// ---------- Ting ----------
export const fisk = (x, y, k = 1, r = 0, f = '#7fa3b8') => paa(x, y, () => { p('M-40 0L-72 -22L-64 0L-72 22Z', '#5f869d', 1); p('M-46 0C-26 -28 20 -26 44 0C20 26 -26 28 -46 0Z', f, 1); c(26, -5, 4, F.blekk); l('M10 -14Q4 0 10 14', '#5f869d', 3.4); }, { k, r });
export const planke = (x, y, r = 0, i = 0, L = 200) => paa(x, y, () => { b(-L / 2, -15, L, 30, ['#a56a3e', '#935c34', '#b07747'][i], 3, 1); l([`M${-L / 2 + 14} -4H${L / 2 - 40}M${-L / 2 + 50} 6H${L / 2 - 14}`, `M${-L / 2 + 30} 5H${L / 2 - 20}M${-L / 2 + 12} -6H10`, `M${-L / 2 + 14} 10H${L / 2 - 70}`][i], '#00000026', 3); for (const s of [-1, 1]) c(s * (L / 2 - 13), 0, 3.4, F.mork); if (i === 2) skriv('HÅP', 4, 9, 27, F.papir, { w: 500 }); }, { r });
export function treet(x, y, k = 1, t = 0) { const s = Math.sin(t * 0.9) * 0.012; paa(x, y, () => { p('M-24 10C-14 -40 -18 -90 -60 -130L-46 -140C-22 -118 -10 -110 -4 -130L-2 -180H12L14 -124C24 -112 40 -120 58 -146L70 -136C34 -92 20 -50 30 10Z', F.tre, 1); paa(0, -120, () => paa(0, 120, () => { p('M-120 -150C-140 -200 -90 -240 -60 -226C-50 -276 30 -290 52 -246C100 -262 140 -210 112 -172C124 -130 70 -112 48 -132C20 -104 -36 -108 -48 -130C-80 -110 -118 -120 -120 -150Z', F.skog, 2); paa(Math.sin(t * 1.1) * 2.5, 0, () => p('M-70 -176C-76 -210 -36 -226 -18 -212C0 -240 48 -228 48 -200C70 -196 66 -164 42 -164C20 -150 -58 -146 -70 -176Z', F.skog2, 1)); }), { r: s }); }, { k }); }
export const sky = (x, y, k, f = '#fffaf0') => paa(x, y, () => p('M-95 30C-100 0 -70 -14 -46 0C-38 -34 14 -40 28 -8C60 -22 96 -4 92 30Z', f, 2), { k });
export const kvist = (x, y, r, k = 1) => paa(x, y, () => { l('M-70 0Q0 -10 74 0', F.mork, 8, 1); for (const [a, bb, v] of [[-40, -4, -0.7], [-14, -6, 0.6], [14, -6, -0.6], [42, -4, 0.7], [70, 0, -0.1]]) paa(a, bb, () => p('M0 0C10 -20 34 -22 48 -12C36 4 14 8 0 0Z', v > 0 ? F.skog : F.skog2, 1), { r: v }); }, { r, k });
export const pinne = (hakk, x, y, r = 0, k = 1) => paa(x, y, () => { b(-6, -150, 12, 190, F.tre, 5, 1); for (let i = 0; i < hakk; i++) l(`M-6 ${-138 + i * 13}L5 ${-141 + i * 13}`, F.papir, 3.4); }, { r, k });
/** Vindstrimler: papirbånd som flyr fra venstre mot høyre. bane(x, y) kan bøye dem av rundt noe. */
export function vind(t, x0, x1, y0, y1, n, a, bane = (x, y) => y, fart = 900) {
    if (a < 0.01) return; g.save(); g.globalAlpha = klamp(a); for (let i = 0; i < n; i++) { const B = x1 - x0 + 500, L = 130 + (i * 53) % 150, x = x0 - 250 + ((i * 397.3 + t * fart * (0.8 + (i * 7 % 5) / 10)) % B), y = mix(y0, y1, ((i * 0.618) % 1)); let d = ''; for (let j = 0; j <= 8; j++) { const X = x - L + (L * j) / 8; d += `${j ? 'L' : 'M'}${X.toFixed(1)} ${(bane(X, y) + Math.sin(X / 60 + i) * 7).toFixed(1)}`; } l(new Path2D(d), i % 3 ? '#fffaf0' : F.skum, 7 + (i % 3) * 2, 1); } g.restore();
}
/** Biter som spruter ut fra et sted: sand, vann, fliser. */
export const sprut = (t, a, x, y, n, f, o = {}) => { const u = t - a, D = o.d ?? 0.9; if (u < 0 || u > D) return; for (let i = 0; i < n; i++) { const v = (o.v ?? -1.57) + ((i * 0.618) % 1 - 0.5) * (o.spre ?? 2.2), s = (o.s ?? 330) * (0.5 + ((i * 0.37) % 1) * 0.7); c(x + Math.cos(v) * s * u, y + Math.sin(v) * s * u + 620 * u * u, (o.r ?? 7) * (0.6 + (i % 3) * 0.3) * (1 - u / D * 0.6), Array.isArray(f) ? f[i % f.length] : f, 1); } };
let kornet; /** Papirkorn. Følger kameraet, så det ligger på papiret og ikke på linsa. */
export function korn(cx, cy, z) {
    if (!kornet) { kornet = document.createElement('canvas'); kornet.width = kornet.height = 512; const q = kornet.getContext('2d'), d = q.createImageData(512, 512); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const v = new Float32Array(512 * 512).map(r); for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const i = y * 512 + x, n = (v[i] + v[y * 512 + ((x + 1) & 511)] + v[((y + 1) & 511) * 512 + x] + v[((y + 1) & 511) * 512 + ((x + 1) & 511)]) / 4; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 246 + (n - 0.5) * 34; d.data[i * 4 + 3] = 255; } q.putImageData(d, 0, 0); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; const m = g.createPattern(kornet, 'repeat'); m.setTransform(new DOMMatrix([1, 0, 0, 1, Math.round(-cx * z) % 512, Math.round(-cy * z) % 512])); g.fillStyle = m; g.fillRect(0, 0, 1920, 1080); g.restore();
}

// ---------- Øya sett fra havet. Samme sted i alle episodene: vannkanten til venstre, det store treet til høyre ----------
const PKT = [[-2600, 1300], [-200, 1130], [600, 975], [1200, 890], [1800, 835], [2400, 780], [2800, 700], [3200, 628], [3500, 604], [3900, 606], [4300, 690], [4900, 860], [5500, 1010], [6400, 1300]];
/** Stedene: steinen, treet, tangstripa og horisonten. */
export const STED = { stein: 2200, tre: 3380, tang: 2060, horisont: 628 };
export const bakke = (x) => { if (x <= PKT[0][0]) return PKT[0][1]; if (x >= PKT.at(-1)[0]) return PKT.at(-1)[1]; let i = 0; while (x > PKT[i + 1][0]) i++; const [a, y0] = PKT[i], [q, y1] = PKT[i + 1], h = q - a, st = (j) => (j <= 0 || j >= PKT.length - 1 ? 0 : (PKT[j + 1][1] - PKT[j - 1][1]) / (PKT[j + 1][0] - PKT[j - 1][0])), u = (x - a) / h; return (2 * u ** 3 - 3 * u * u + 1) * y0 + (u ** 3 - 2 * u * u + u) * h * st(i) + (3 * u * u - 2 * u ** 3) * y1 + (u ** 3 - u * u) * h * st(i + 1); };
const flate = (f) => { let d = 'M-2600 1700'; for (let x = -2600; x <= 6400; x += 50) d += `L${x} ${f(x).toFixed(1)}`; return new Path2D(d + 'L6400 1700Z'); };
const LANDET = [[flate(bakke), F.gress, 1], [flate((x) => Math.max(bakke(x) + 46, 690 + 14 * Math.sin(x / 210))), '#96b563', 0], [flate((x) => Math.max(bakke(x), 772 + 16 * Math.sin(x / 260) + 8 * Math.sin(x / 97))), F.sand, 1], [flate((x) => Math.max(bakke(x) + 34, 862 + 14 * Math.sin(x / 330 + 1))), F.sand2, 1]];
/** En bølgekam fra x0 til x1. topp(x) løfter eller senker vannet, så en stor bølge kan gå gjennom. */
export const bolgekam = (t, y, x0, x1, a, Lb, fart, topp = () => 0) => { let d = `M${x0} 1700`, x = Math.floor((x0 - t * fart) / Lb) * Lb + t * fart; d += `L${x.toFixed(1)} ${(y + topp(x)).toFixed(1)}`; for (; x < x1; x += Lb) d += `Q${(x + Lb / 2).toFixed(1)} ${(y - a * 2 + topp(x + Lb / 2)).toFixed(1)} ${(x + Lb).toFixed(1)} ${(y + topp(x + Lb)).toFixed(1)}`; return new Path2D(d + `L${x1 + Lb} 1700Z`); };
/** Havet bak øya, åsen, treet, stranda, tangen og steinen. x0 og x1 er det kameraet ser. */
export function landskap(t, x0, x1, tang = true) {
    for (const [y, f, a, L, s] of [[628, F.sjolys, 8, 95, 14], [690, F.sjo, 11, 125, -20], [775, F.dyp, 13, 150, 26]]) p(bolgekam(t, y, x0 - 200, x1 + 200, a, L, s, () => Math.sin(t * 0.9 + y) * 6), f, 1);
    p('M2300 860C2700 560 3300 420 3900 470S4900 760 5200 900Z', F.gress2, 1); treet(STED.tre, bakke(STED.tre) + 8, 1.75, t); for (const q of LANDET) p(...q);
    for (let x = 2360; x < 4700; x += 173) paa(x, bakke(x) + 3, () => l(`M-10 0Q-14 -14 ${-18 + Math.sin(t * 2 + x) * 3} -22M0 0Q0 -18 ${Math.sin(t * 2 + x) * 4} -30M10 0Q14 -12 ${20 + Math.sin(t * 2 + x) * 3} -20`, F.skog2, 5));
    if (tang) for (let x = 1960, i = 0; x < 4900; x += 47, i++) paa(x, Math.max(bakke(x) + 2, 800 + 9 * Math.sin(x / 80)), () => p(['M-30 4C-20 -14 -6 -4 4 -12C16 -16 22 0 34 4Z', 'M-26 5C-16 -8 0 -16 10 -8C20 -10 26 2 30 5Z'][i % 2], i % 3 ? F.tang : '#65733a', 1));
    paa(STED.stein, bakke(STED.stein) + 12, () => { p('M-96 0C-100 -60 -60 -96 -6 -98C52 -100 92 -62 98 0Z', F.stein, 1); p('M-60 -50C-40 -84 10 -88 36 -76C10 -60 -30 -58 -60 -50Z', '#a5a8b0'); });
}
/** Vannet foran stranda. Tegnes etter folk og ting, så de kan stå i det. */
export function forvann(t, V, x0, x1, topp = () => 0) { p(bolgekam(t, V, x0 - 200, x1 + 200, 11, 135, 34, topp), F.skum, 2); p(bolgekam(t, V + 15, x0 - 200, x1 + 200, 11, 135, 34, topp), F.sjo); p(bolgekam(t, V + 84, x0 - 200, x1 + 200, 14, 170, -30, (x) => topp(x) * 0.5), F.dyp, 1); }
export const kniv = (x, y, r = 0) => paa(x, y, () => { b(-6, -2, 12, 32, F.mork, 4, 1); p('M-6 -2V-34Q-4 -48 6 -52V-2Z', '#cfd6da', 1); }, { r });
export const fiskebein = (x, y, k = 1, r = 0) => paa(x, y, () => { l('M-46 0H22', F.papir, 6, 1); for (let i = 0; i < 5; i++) l(`M${-28 + i * 11} ${-(8 + i * 2.6)}V${8 + i * 2.6}`, F.papir, 5, 1); p('M-44 0L-68 -20L-62 0L-68 20Z', F.papir, 1); p('M18 -20C38 -20 50 -6 52 2C44 14 30 20 18 20Z', F.papir, 1); c(34, -4, 4.5, F.blekk); }, { k, r });
/** Bølgene fra en mage som rumler. u: sekunder siden den begynte. */
export const rumling = (x, y, u) => { for (let i = 0; i < 3; i++) { const v = u - i * 0.13; if (v > 0 && v < 0.8) { g.save(); g.globalAlpha *= 1 - v / 0.8; for (const s of [-1, 1]) l(`M${x + s * (50 + v * 100)} ${y - 26}q${s * 18} 13 0 26t0 26`, F.oransje, 7, 1); g.restore(); } } };
/** Regn i verden. a: 0 til 1. */
export function regn(t, a, x0, x1, y0, y1) { const h = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }; for (let i = 0; i < 90 * a; i++) { const q = t * 1.25 + h(i + 1), u = q % 1, x = x0 + h(i * 7.3 + Math.floor(q) * 3.1 + 5) * (x1 - x0 + 80); g.globalAlpha = 0.7; l(`M${(x - u * 60).toFixed(0)} ${mix(y0 - 50, y1, u).toFixed(0)}l-7 44`, '#dbe9ee', 5); g.globalAlpha = 1; } }
