// Verktøy til Korona: plakatark, overganger, viruset, kvitteringen og blokka alle bor i.
import { klem, bland, W, H, TAU, tilf } from '/stiler/kunst.js'; import { Ark, straaler, smett } from '/stiler/plakat.js'; import { STREK, HUD } from '/filmer/kommunen/figurer.js';
export { klem, bland, W, H, TAU, tilf, Ark, straaler, smett, STREK, HUD };
export const a = new Ark(), sin = Math.sin, cos = Math.cos, n1 = (x) => +x.toFixed(2);
export const NATT = '#1c2350', MARINE = '#24305a', BLAA = '#3f6fae', LYS = '#a9d3dc', KREM = '#fbeccb', KREMM = '#d9b98c', GUL = '#f6bd4b', GULM = '#b87a24', KORALL = '#ea5a47', KORALLM = '#a63230', MINT = '#6fbfa5', MINTM = '#3f8a78', ROSA = '#f0a59a', SMITT = '#e8415a';
export const inn = (t, x, d = 0.6) => { const u = klem((t - x) / d); return u * u * (3 - 2 * u); }, ut = (t, x, d = 0.6) => 1 - inn(t, x, d), pop = (t, x, d = 0.4, o = 1.3) => (t <= x ? 0 : smett(t, x, d, o)), g5 = (t, x, y) => { const u = klem((t - x) / (y - x)); return u * u * u * (u * (u * 6 - 15) + 10); };
export const rund = (x, y, r) => `M${n1(x - r)},${n1(y)} a${n1(r)},${n1(r)} 0 1 0 ${n1(2 * r)},0 a${n1(r)},${n1(r)} 0 1 0 ${n1(-2 * r)},0Z`;
export const boks = (x, y, b, h, r = 0) => (r ? `M${n1(x + r)},${n1(y)} h${n1(b - 2 * r)} q${r},0 ${r},${r} v${n1(h - 2 * r)} q0,${r} ${-r},${r} h${n1(-(b - 2 * r))} q${-r},0 ${-r},${-r} v${n1(-(h - 2 * r))} q0,${-r} ${r},${-r}Z` : `M${n1(x)},${n1(y)} h${n1(b)} v${n1(h)} h${n1(-b)}Z`);
export const ramme = boks(0, 0, W, H);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); export const miks = (p, q, u) => { u = klem(u); if (u <= 0) return p; if (u >= 1) return q; const [x, y] = [rgb(p), rgb(q)]; return '#' + x.map((v, i) => Math.round(bland(v, y[i], u)).toString(16).padStart(2, '0')).join(''); };
export const flate = (f) => a.f(boks(-60, -60, 2040, 1200), f);
/** Tid for et ord: O(replikk, 'ord', hvilken gang). O.s og O.e er start og slutt på replikken. */
export let TL, ORD, SL = 1; const ren = (w) => w.toLowerCase().replace(/[^a-zæøåé0-9]/g, '');
export async function last() { TL = await (await fetch('/filmer/korona/data/tidslinje.json')).json(); ORD = await (await fetch('/filmer/korona/data/ord.json')).json(); SL = TL.slutt; }
export const O = (i, w, k = 0) => { const r = TL.replikker[i]; let n = 0; for (const [o, s] of ORD[i]) if (ren(o) === w && n++ === k) return r.start + s; throw new Error(`Fant ikke «${w}» i replikk ${i}`); }, S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
// ---- overganger
export const skyv = (u, A, B, dx, dy) => { a.i({ x: dx * W * u, y: dy * H * u, klipp: ramme }, A); a.i({ x: -dx * W * (1 - u), y: -dy * H * (1 - u), klipp: ramme }, B); };
/** Går inn i flata r = [x, y, bredde] (16:9) i det ytre bildet. */
export function dykk(u, ytre, r, indre) { const Z = W / r[2], z = Z ** u, fx = r[0] * Z / (Z - 1), fy = r[1] * Z / (Z - 1); a.i({ x: fx * (1 - z), y: fy * (1 - z), s: z }, () => ytre(z)); a.i({ x: fx * (1 - z) + r[0] * z, y: fy * (1 - z) + r[1] * z, s: z * r[2] / W, klipp: ramme }, indre); }
// ---- småting
export const skilt = (s, x, y, u, o = {}) => u > 0.01 && a.i({ x, y, s: u * (o.s ?? 1), r: o.r ?? 0 }, () => { const b = o.b ?? s.length * 34 + 70, k = /[ÅÖ]/.test(s) ? 16 : 0; a.f(boks(-b / 2, -56 - k, b, 92 + k, 12), o.bg ?? KREM, { mork: o.bm ?? KREMM, d: [0, -9] }); a.tekst(s, 0, 14, 62, o.f ?? STREK, 'Anton', { sperr: 4 }); });
export const stempel = (s, x, y, t, t0, r = -0.09, S_ = 1, f = [KORALL, KORALLM]) => { if (t < t0) return; const u = klem((t - t0) / 0.16), b = s.length * 60 + 90, k = bland(1.6, 1, u * u) * S_; a.i({ x, y: y - 90 * (1 - u * u), r, s: k }, () => { a.f(boks(-b / 2, -92, b, 164, 18), f[0], { mork: f[1], d: [0, -12] }); a.s(boks(-b / 2 + 14, -78, b - 28, 136, 10), KREM, 7); a.tekst(s, 0, 40, 124, KREM, 'Anton', { sperr: 6 }); }); };
export const stor = (s, x, y, px, f, u = 1, o = {}) => u > 0.01 && a.i({ x, y, s: u, r: o.r ?? 0 }, () => a.tekst(s, 0, px * 0.36, px, f, 'Anton', { kant: o.kant ?? STREK, kw: o.kw ?? px * 0.09, sperr: o.sperr ?? 4 }));
/** Viruset. humor -1 sur, 1 glad */
export function virus(x, y, r, t, o = {}) {
    a.i({ x, y, s: r / 100, r: o.vri ?? 0.12 * sin(t * 2.1 + x) }, () => { const f = o.f ?? [SMITT, '#a3203f'];
        for (let i = 0; i < 11; i++) { const v = (i / 11) * TAU + t * 0.25, k = 1 + 0.06 * sin(t * 5 + i * 2); a.s(`M${n1(80 * cos(v))},${n1(80 * sin(v))} L${n1(126 * k * cos(v))},${n1(126 * k * sin(v))}`, f[1], 13); a.f(rund(130 * k * cos(v), 130 * k * sin(v), 17), f[0], { mork: f[1], d: [3, -4] }); }
        a.f(rund(0, 0, 100), f[0], { mork: f[1], d: [14, -12], sk: [-90, 80, 10, -20, 0.5], ly: [40, -50, 70, 0.5] }); if (o.ansikt === 0) return;
        const h = o.humor ?? 0.6, b = o.blikk ?? [0, 0]; for (const s of [-1, 1]) { a.f(rund(34 * s, -14, 23), KREM); a.f(rund(34 * s + 9 * b[0], -14 + 9 * b[1], 11), STREK); a.s(`M${34 * s - 24},${-46 + (h < 0.3 ? 10 * s * -1 * s : 0) - 4 * h} L${34 * s + 24},${-46 - 4 * h}`, STREK, 8); }
        a.s(`M-34,${40 - 8 * h} Q0,${40 + 34 * h} 34,${40 - 8 * h}`, STREK, 9); });
}
export const viruslett = (x, y, r, t = 0, f = SMITT, m = '#a3203f') => { let d = ''; for (let i = 0; i < 8; i++) { const v = (i / 8) * TAU + t * 0.5; d += `M${n1(x + r * 0.7 * cos(v))},${n1(y + r * 0.7 * sin(v))} L${n1(x + r * 1.4 * cos(v))},${n1(y + r * 1.4 * sin(v))} `; } a.s(d, m, r * 0.28); a.f(rund(x, y, r), f, { mork: m, d: [r * 0.12, -r * 0.12] }); };
/** Kvittering som ruller ut fra (x, y) og nedover. L er lengden. linjer: [[tekst, beløp], ...] */
export function kvittering(x, y, b, L, o = {}) {
    if (L < 4) return; const k = b / 400; a.i({ x, y, r: o.r ?? 0, s: k }, () => { const l = L / k, sv = o.sving ?? 0; let d = `M-200,0 H200 C${200 + sv},${n1(l * 0.33)} ${200 - sv},${n1(l * 0.66)} 200,${n1(l)} `; for (let i = 0; i < 10; i++) d += `L${180 - i * 40},${n1(l - 16)} L${160 - i * 40},${n1(l)} `; d += `C${-200 - sv},${n1(l * 0.66)} ${-200 + sv},${n1(l * 0.33)} -200,0Z`;
        a.f(d, '#fff7e4', { mork: '#dcc6a0', d: [-14, 0], sk: [0, 0, 0, 90, 0.4] }); a.i({ klipp: d }, () => { a.tekst(o.topp ?? 'REGNING', 0, 104, 74, STREK, 'Anton', { sperr: 6 }); a.s('M-160,136 H160', STREK, 5); const n = Math.min(60, Math.ceil(l / 62)); for (let i = 0; i < n; i++) { const Y = 190 + i * 62, q = o.linjer?.[i]; if (q) { a.tekst(q[0], -165, Y + 8, 44, STREK, 'Anton', { a: 'left' }); q[1] && a.tekst(q[1], 165, Y + 8, 44, KORALL, 'Anton', { a: 'right' }); } else if (!o.tom) { a.s(`M-165,${Y - 8} h${120 + ((i * 53) % 90)}`, '#8b86a0', 9); a.s(`M100,${Y - 8} h65`, KORALL, 9); } } }); });
}
export const sky = (x, y, s, f = KREM, sk = 0.35) => a.i({ x, y, s }, () => a.f('M-150,30 C-190,30 -190,-20 -140,-22 C-130,-70 -60,-84 -34,-46 C-10,-90 70,-80 76,-32 C120,-44 160,-10 140,30Z', f, { sk: [0, 40, 0, -30, sk] }));
export const tre = (x, y, s, kr, km, blad = 1) => a.i({ x, y, s }, () => { a.f('M-13,4 L-9,-120 H9 L13,4Z', '#5a3440'); a.s('M0,-90 L-46,-150 M0,-100 L44,-164 M0,-110 V-200', '#5a3440', 9); if (blad > 0.02) a.i({ y: -170, s: blad }, () => a.f('M0,-96 C70,-90 100,-30 78,14 C90,60 34,90 0,84 C-34,90 -90,60 -78,14 C-100,-30 -70,-90 0,-96Z', kr, { mork: km, d: [16, -14], sk: [-70, 70, 20, -20, 0.5], ly: [40, -60, 60, 0.5] })); });
/** Liten figur til vide bilder: hode og skuldre. p = [hud, hår, klær] */
export const mini = (x, y, s, p, o = {}) => a.i({ x, y, s }, () => { a.f('M-42,60 C-44,14 -24,2 0,2 C24,2 44,14 42,60Z', p[2]); a.f(rund(0, -20, 23), p[0]); a.f('M-25,-18 C-30,-56 30,-56 25,-18 C14,-34 -10,-36 -25,-18Z', p[1]); if (o.arm) a.s(`M34,20 L${50 + 8 * sin(o.arm)},${-30}`, p[2], 13); });
export const MINI = [['#eeb58a', '#5a3426', KORALL], ['#a5673f', '#2a1c22', GUL], ['#f3c19a', '#d9a24a', MINT], ['#6f3d29', '#1c1a26', '#f0a59a'], ['#e6a679', '#b9b4ae', '#7a78b8'], ['#8a4f32', '#2a1c22', BLAA], ['#f3c19a', '#b5512a', '#8a5a9a'], ['#eeb58a', '#3a2a2e', '#4f9a94']];
/** Hel liten figur som går. */
export const gaar = (x, y, s, p, f, o = {}) => a.i({ x, y, s, sx: o.speil ? -1 : 1 }, () => { const g = sin(f) * 22 * (o.g ?? 1); a.s(`M-8,-56 L${n1(-8 + g)},0 M8,-56 L${n1(8 - g)},0`, STREK, 16); a.f('M-32,-50 C-38,-120 -22,-138 0,-138 C22,-138 38,-120 32,-50Z', p[2], { sk: [-34, -60, 10, -90, 0.4] }); o.opp ? a.s(`M-28,-118 L-50,-176 M28,-118 L${n1(50 + 5 * sin(f))},-176`, p[2], 14) : a.s(`M-28,-116 L${n1(-34 - g * 0.8)},-66 M28,-116 L${n1(34 + g * 0.8)},-66`, p[2], 14); a.f(rund(0, -162, 25), p[0]); a.f('M-27,-160 C-32,-200 32,-200 27,-160 C14,-176 -10,-178 -27,-160Z', p[1]); });
