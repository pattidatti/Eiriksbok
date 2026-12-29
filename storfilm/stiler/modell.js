// Arkitektmodellen: Mattebyen som hvit bymodell sett skrått ovenfra. Bare det vi regner på, har sterk farge.
// Gulvet har ruter: x går ned mot høyre, y ned mot venstre, z rett opp. Én rute er 90 enheter. Lengder langs samme akse kan derfor sammenlignes på bildet.
import { sett as settOya, klamp, mix, farge } from '/stiler/oya.js';
export const F = { mur: '#e8553a', blekk: '#2c3e57', krem: '#fbf8f1', gulv: '#efe7d8', brod: '#e6b97c', smule: '#fbeccd', varm: '#ffcf8a', graa: '#6b7280', knapp: '#d9b98a', gull: '#e9a93a', bla: '#3f6ea5', gronn: '#aebf98' };
export const S = 90, C = 0.8660254, pr = (x, y, z = 0) => [(x - y) * C * S, (x + y) * 0.5 * S - z * S];
let g; export const sett = (c) => { g = c; settOya(c); };
export const tone = (h, m) => '#' + [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).map((q) => Math.round(m > 0 ? q + (255 - q) * m : q * (1 + m)).toString(16).padStart(2, '0')).join('');
export const flate = (Q, f) => { g.beginPath(); Q.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = f; g.fill(); g.strokeStyle = f; g.lineWidth = 1; g.lineJoin = 'round'; g.stroke(); };
/** Linje gjennom punkter i rommet: [[x, y, z], ...]. */
export const strek3 = (A, f, w, stiplet) => { g.strokeStyle = f; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; if (stiplet) g.setLineDash(stiplet); g.beginPath(); A.forEach((q, i) => (i ? g.lineTo(...pr(...q)) : g.moveTo(...pr(...q)))); g.stroke(); if (stiplet) g.setLineDash([]); };
/** Skygge på gulvet uten uskarphet: tre flater oppå hverandre. h er høyden på det som kaster skyggen. */
export const skygge = (x, y, w, d, h = 1, z = 0, a = 1) => { for (const [u, s] of [[0.16, 0.07], [0.08, 0.08], [0, 0.1]]) { const q = h * 0.4 + u; flate([pr(x - u * 0.5, y + d + u, z), pr(x + w + u, y + d + u, z), pr(x + w + q, y + d - q * 0.25, z), pr(x + w + q, y - q * 0.2, z), pr(x + w, y - u, z)], `rgba(88,70,48,${s * a})`); } };
export const boks = (x, y, z, w, d, h, f = F.krem, o = {}) => { if (o.sk) skygge(x, y, w, d, Math.min(h, 3), z); const A = (a, b, c) => pr(x + a * w, y + b * d, z + c * h); let v = tone(f, -0.12); if (o.fin) { v = g.createLinearGradient(...A(0, 1, 1), ...A(0, 1, 0)); v.addColorStop(0, tone(f, -0.09)); v.addColorStop(1, tone(f, -0.17)); } flate([A(0, 1, 0), A(1, 1, 0), A(1, 1, 1), A(0, 1, 1)], v); flate([A(1, 0, 0), A(1, 1, 0), A(1, 1, 1), A(1, 0, 1)], tone(f, -0.27)); flate([A(0, 0, 1), A(1, 0, 1), A(1, 1, 1), A(0, 1, 1)], f); };
export const skrift = (s, x, y, px, f, o = {}) => { g.fillStyle = f; g.font = `${o.w ?? 600} ${px}px Outfit`; g.textAlign = o.a ?? 'center'; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); };
/** Skrift som ligger på gulvet, langs x-retningen. */
export const gulvskrift = (s, x, y, px, f, z = 0) => { const [X, Y] = pr(x, y, z); g.save(); g.transform(C, 0.5, -C, 0.5, X, Y); skrift(s, 0, 0, px, f); g.restore(); };
export const ved = (x, y, z, fn, k = 1, r = 0) => { const [X, Y] = pr(x, y, z); g.save(); g.translate(X, Y); if (r) g.rotate(r); if (k !== 1) g.scale(k, k); fn(); g.restore(); };
/** Målestrek på gulvet fra x0 til x1 med tekst under. u: hvor mye som er tegnet, 0 til 1. */
export const maal = (x0, x1, y, s, f, u = 1, z = 0) => { if (u <= 0.02) return; const e = mix(x0, x1, u) - 0.05; x0 += 0.05; strek3([[x0, y, z], [e, y, z]], f, 5); for (const q of [x0, e]) strek3([[q, y - 0.22, z], [q, y + 0.22, z]], f, 5); if (u > 0.6 && s) gulvskrift(s, (x0 + e) / 2, y + 0.92, 52, f, z); };

// ---------- Brødet: lag på lag, så det blir rundt ----------
const LAG = Array.from({ length: 21 }, (_, i) => { const v = (i / 20) * Math.PI * 0.5; return [Math.sin(v), i < 1 ? 0.95 : Math.cos(v) ** 0.42]; }); // [høyde, bredde]
/** Én del av et brød som er L ruter langt. fra og til er brøker av hele brødet, regnet ut, aldri på øyemål. (x, y) er venstre ende og midten av bredden. */
export function brod(x, y, z, L, fra, til, o = {}) {
    if (til - fra < 0.0005) return; const f = o.f ?? F.brod, W = (o.w ?? 1.5) / 2, H = o.h ?? 1, R = Math.min(1.1, L * 0.2), a0 = fra * L, a1 = til * L, k = o.k ?? 1, mx = (a0 + a1) / 2;
    const px = (u) => x + mx + (u - mx) * k, bredde = (u, s) => { const r = R, i = (1 - s) * 0.6, e = Math.min(u - i, L - i - u); return e <= 0 ? 0 : W * k * s * (e >= r ? 1 : Math.sqrt(1 - ((r - e) / r) ** 2)); };
    g.save(); g.globalAlpha *= o.a ?? 1; if (o.sk !== 0) skygge(px(a0), y - W * 0.9, (a1 - a0) * k, W * 1.8, 0.7 + (o.loft ?? 0) * 0.5, z - (o.loft ?? 0), 0.8);
    const n = Math.max(4, Math.ceil((a1 - a0) * 3)), U = []; for (let i = 0; i <= n; i++) U.push(a0 + ((a1 - a0) * i) / n); if (a0 < R) for (const q of [0.03, 0.12, 0.25, 0.42, 0.65, 0.9]) q * R > a0 && q * R < a1 && U.push(q * R); if (a1 > L - R) for (const q of [0.03, 0.12, 0.25, 0.42, 0.65, 0.9]) L - q * R < a1 && L - q * R > a0 && U.push(L - q * R); U.sort((p, q) => p - q);
    if (a0 > 0.01) { const Q = LAG.map(([h, s]) => pr(px(a0), y + bredde(a0, s), z + h * H * k)), v = g.createLinearGradient(0, Q[0][1], 0, Q.at(-1)[1]); v.addColorStop(0, tone(f, -0.25)); v.addColorStop(1, tone(f, 0.04)); flate([...Q, pr(px(a0) + 0.1, y, z + H * k), pr(px(a0) + 0.1, y, z)], v); } // glatt kant der biten begynner
    LAG.forEach(([h, s], i) => { const i2 = (1 - s) * 0.6, V = U.filter((u) => u >= i2 && u <= L - i2); if (a0 < i2 && a1 > i2) V.unshift(i2 + 0.001); if (a1 > L - i2 && a0 < L - i2) V.push(L - i2 - 0.001); if (V.length < 2) return; const zz = z + h * H * k; flate([...V.map((u) => pr(px(u), y - bredde(u, s), zz)), ...V.reverse().map((u) => pr(px(u), y + bredde(u, s), zz))], tone(f, -0.26 + 0.34 * (i / 20) ** 1.2)); });
    if (til < 0.999) { const Q = LAG.map(([h, s]) => [px(a1), bredde(a1, s), z + h * H * k]), K = (m) => [...Q.map(([X, b, Z]) => pr(X, y + b * m, z + (Z - z) * m)), ...[...Q].reverse().map(([X, b, Z]) => pr(X, y - b * m, z + (Z - z) * m))]; flate(K(1), tone(f, -0.3)); flate(K(0.9), o.smule ?? F.smule); }
    const m = o.snitt ?? 12, lys = tone(f, 0.42); if (k > 0.6) for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m) * L; if (u < a0 + 0.12 || u > a1 - 0.12 || bredde(u, 0.8) < W * 0.5) continue; strek3([-1, -0.5, 0, 0.5, 1].map((q) => [px(u) + q * 0.13, y + q * W * 0.52 * k, z + H * k * (0.985 - 0.09 * q * q)]), lys, 9 * k); }
    g.restore();
}
/** Hele brødet delt i n like deler. del(i) gir { f, dx, dy, dz, a } for hver bit. */
export const delt = (x, y, z, L, n, del, o = {}) => { for (let i = 0; i < n; i++) { const d = del?.(i) ?? {}; if ((d.a ?? 1) > 0.01) brod(x + (d.dx ?? 0), y + (d.dy ?? 0), z + (d.dz ?? 0), L, i / n, (i + 1) / n, { ...o, ...d, loft: d.loft ?? d.dz ?? 0 }); } };
/** Kniv som står på tvers av brødet ved x. dz er høyden over disken. */
export const kniv = (x, y, z, a = 1) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; flate([pr(x, y - 1.1, z + 0.1), pr(x, y + 1.0, z), pr(x, y + 1.25, z + 0.55), pr(x, y + 1.1, z + 0.75), pr(x, y - 1.1, z + 0.75)], '#c9d2da'); flate([pr(x, y - 1.1, z + 0.55), pr(x, y + 1.15, z + 0.6), pr(x, y + 1.1, z + 0.75), pr(x, y - 1.1, z + 0.75)], '#eef2f5'); flate([pr(x, y - 2.3, z + 0.32), pr(x, y - 1.1, z + 0.28), pr(x, y - 1.1, z + 0.78), pr(x, y - 2.3, z + 0.74)], F.blekk); g.restore(); };

/** Brøk rett forfra. teller og nevner kan være tomme. ut, us, un: hvor mye av teller, strek og nevner som er malt (0 til 1). */
export function brok(x, y, teller, nevner, px, o = {}) {
    const mal = (s, X, Y, f, u) => { if (u <= 0.01 || s === '') return; g.save(); g.beginPath(); g.rect(X - px, Y - px, px * 2 * u, px * 1.3); g.clip(); skrift(s, X, Y, px, f); g.restore(); }, b = px * (Math.max(teller.length, nevner.length) > 1 ? 1.3 : 0.92), us = o.us ?? 1;
    mal(teller, x, y - px * 0.2, o.ft ?? F.mur, o.ut ?? 1); if (us > 0.01) { g.fillStyle = o.fs ?? F.blekk; g.beginPath(); g.roundRect(x - b / 2, y - px * 0.04, b * us, px * 0.08, px * 0.04); g.fill(); } mal(nevner, x, y + px * 0.92, o.fn ?? F.blekk, o.un ?? 1);
}
/** Tavle som står på gulvet. (0, 0) for fn er midt på tavla. snu: 1 er rett forfra, 0 er på kant. */
export const tavle = (x, y, w, h, bein, fn, o = {}) => { const [X, Y] = pr(x, y, 0), k = o.k ?? 1; if (k <= 0.01) return; flate([pr(x - w / 170, y + w / 170, 0), pr(x + w / 170, y - w / 170, 0), pr(x + w / 170 + 1.5 * k, y - w / 170 + 0.1, 0), pr(x - w / 170 + 1.5 * k, y + w / 170 + 0.1, 0)], 'rgba(88,70,48,.13)'); g.save(); g.translate(X, Y); g.scale(k, k); if (o.r) g.rotate(o.r); g.fillStyle = '#a8957a'; for (const s of [-1, 1]) g.fillRect(s * w * 0.34 - 6, -bein, 12, bein); g.translate(0, -bein - h / 2); g.scale(Math.max(0.03, Math.abs(o.snu ?? 1)), 1); g.fillStyle = '#cdbfa6'; g.beginPath(); g.roundRect(-w / 2 + 9, -h / 2 - 5, w, h, 14); g.fill(); g.fillStyle = '#fffdf8'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 14); g.fill(); g.strokeStyle = '#e2d7c2'; g.lineWidth = 4; g.stroke(); fn(); g.restore(); };
export const flagg = (x, y, z, h, teller, nevner, f, k = 1, o = {}) => { if (k <= 0.01) return; ved(x, y, z, () => { g.scale(k, k); g.fillStyle = F.blekk; g.fillRect(-4, -h, 8, h); if (o.venstre) g.translate(-(o.w ?? 104) - 4, 0); const w = o.w ?? 104, H = o.h ?? 128, v = Math.sin((o.t ?? 0) * 3 + x) * 5; g.fillStyle = f; g.beginPath(); g.moveTo(4, -h); g.quadraticCurveTo(w / 2, -h + v, w, -h); g.lineTo(w - 16, -h + H / 2); g.lineTo(w, -h + H); g.quadraticCurveTo(w / 2, -h + H + v, 4, -h + H); g.closePath(); g.fill(); brok(w / 2 - 4, -h + H / 2 - 3, teller, nevner, o.px ?? 50, { ft: '#fff', fs: '#fff', fn: '#fff' }); }); };

// ---------- Folk: slanke, rette forfra, med ledd ----------
const HUD = { brun: ['#a86c47', '#8d5737'], lys: ['#e2b694', '#c9976f'], mork: ['#74472f', '#5d3825'], oliven: ['#c99468', '#ab7950'] };
export const SELMA = { hud: 'brun', haar: '#2a1f22', topp: F.mur, topp2: '#cc4329', bukse: F.blekk, sko: '#1f2836', knuter: 1 }, GJERT = { hud: 'lys', haar: '#8a8580', topp: '#3a4e6b', topp2: '#2c3e57', bukse: '#6a6f79', sko: '#2b2f36', hjelm: 1, bred: 1 };
export const VENNER = [{ hud: 'lys', haar: '#a5673a', topp: '#7f97ab', topp2: '#67809a', bukse: '#565c66', sko: '#2b2f36', kort: 1 }, { hud: 'mork', haar: '#1f1719', topp: '#d8b26a', topp2: '#bd9650', bukse: '#4b5563', sko: '#efe7d8', kroll: 1 }, { hud: 'oliven', haar: '#33262a', topp: '#8fa88a', topp2: '#75906f', bukse: '#5a5048', sko: '#2b2f36', langt: 1 }];
const lem = (a, b, L, s) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(L * 1.998, Math.hypot(dx, dy) || 1), u = Math.atan2(dy, dx), h = Math.sqrt(Math.max(0, L * L - (d * d) / 4)), e = [a[0] + dx / (Math.hypot(dx, dy) || 1) * d, a[1] + dy / (Math.hypot(dx, dy) || 1) * d]; return [[a[0] + Math.cos(u) * d / 2 - Math.sin(u) * h * s, a[1] + Math.sin(u) * d / 2 + Math.cos(u) * h * s], e]; };
const Pf = new Map(), P = (d, f) => { let q = Pf.get(d); if (!q) { q = new Path2D(d); d.length < 160 && Pf.size < 400 && Pf.set(d, q); } g.fillStyle = f; g.fill(q); }, sir = (x, y, r, f, ry = r) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); };
const bein3 = (a, e, b, w0, w1, f) => { g.strokeStyle = f; g.lineCap = g.lineJoin = 'round'; g.lineWidth = w0; g.beginPath(); g.moveTo(...a); g.lineTo(...e); g.stroke(); g.lineWidth = w1; g.beginPath(); g.moveTo(...e); g.lineTo(...b); g.stroke(); };
/** q: x, y (gulvet), z, k, sp (-1 snur), hh og vh (hender, målt fra føttene), hf og vf (føtter), len, hode, blikk, smil, bryn, munn, lukket, stor, hopp, i (ting i hånda: funksjon). */
export function folk(M, q) {
    const [X, Y] = pr(q.x, q.y, q.z ?? 0), [h, m] = HUD[M.hud], k = q.k ?? 1.36, br = M.bred ? 1.16 : 1, hopp = q.hopp ?? 0, huk = q.huk ?? 0;
    g.save(); g.translate(X, Y); g.globalAlpha *= q.a ?? 1; g.save(); g.scale(k, k); g.fillStyle = 'rgba(88,70,48,.2)'; g.beginPath(); g.ellipse(26, 2, 58 / (1 + hopp / 120), 11, 0.1, 0, 7); g.fill(); g.restore();
    g.scale(k * (q.sp ?? 1), k); g.translate(0, -hopp);
    const HX = 0, HY = -166 + huk, dreid = (x, y) => { const c = Math.cos(q.len ?? 0), s = Math.sin(q.len ?? 0), yy = y + 166; return [HX + x * c - yy * s, HY + x * s + yy * c]; };
    const arm = (s, maal) => { const a = dreid(29 * s * br, -247), A = lem(a, maal, 59, -1), B = lem(a, maal, 59, 1), vekt = (q) => q[0][1] * 0.75 + q[0][0] * s, d = vekt(A) - vekt(B), [e0, b] = d > 0 ? A : B, m = d > 0 ? B : A, u = klamp(0.5 - Math.abs(d) / 24, 0, 0.5), e = [mix(e0[0], m[0][0], u), mix(e0[1], m[0][1], u)]; // albuen peker ut og ned
        bein3(a, e, b, 19, 15, M.topp2); sir(b[0], b[1], 9.5, h); return b; };
    const v = arm(-1, q.vh ?? [-40, -133]); q.iv?.(v);
    for (const [s, f] of [[-1, q.vf], [1, q.hf]]) { const [fx, fy] = f ?? [0, 0], fot = [21 * s + fx, -10 + fy], [e, b] = lem([11 * s, HY + 4], fot, 76.7, -s); bein3([11 * s, HY + 2], e, b, 25, 19, M.bukse); g.save(); g.translate(b[0], b[1]); P(s > 0 ? 'M-12 -4H12Q24 -3 25 10H-12Z' : 'M12 -4H-12Q-24 -3 -25 10H12Z', M.sko); g.restore(); }
    g.save(); g.translate(HX, HY); g.rotate(q.len ?? 0); g.translate(0, 166);
    P('M-8 -288H8V-254H-8Z', m); g.save(); g.scale(br, 1); P('M-32 -257Q0 -273 32 -257C38 -226 36 -190 34 -152Q0 -142 -34 -152C-36 -190 -38 -226 -32 -257Z', M.topp); g.restore(); if (M.hjelm) P('M-12 -268L0 -238L12 -268Z', '#f3efe6'); q.kropp?.();
    g.translate(0, -276); g.rotate(q.hode ?? 0); g.scale(1.28, 1.28);
    if (M.langt) P('M-25 -36C-30 -4 -26 14 -20 18H20C26 14 30 -4 25 -36Z', M.haar); if (M.knuter) { sir(-18, -57, 12, M.haar); sir(18, -57, 12, M.haar); } if (M.kroll) for (const [a, b] of [[-20, -44], [20, -44], [-24, -32], [24, -32], [-10, -56], [10, -56], [0, -59]]) sir(a, b, 11, M.haar);
    sir(-21, -27, 4.5, h); sir(21, -27, 4.5, h); P('M-21 -30C-22 -58 22 -58 21 -30C21 -10 11 0 0 0C-11 0 -21 -10 -21 -30Z', h);
    const [bx, by] = q.blikk ?? [0, 0], st = 1 + (q.stor ?? 0) * 0.5, bn = q.bryn ?? 0, au = q.munn ?? 0, sm = q.smil ?? 1, BL = '#1d1518', lin = (d, f, w) => { g.strokeStyle = f; g.lineWidth = w; g.lineCap = 'round'; g.stroke(new Path2D(d)); };
    if ((q.lukket ?? 0) > 0.5) lin('M-12 -25Q-8 -22 -4 -25M4 -25Q8 -22 12 -25', BL, 2); else { sir(-8 + bx * 0.5, -26 + by * 0.5, 2.5 * st, BL, 3.4 * st); sir(8 + bx * 0.5, -26 + by * 0.5, 2.5 * st, BL, 3.4 * st); }
    const ly = -(q.stor ?? 0) * 3; lin(`M-13 ${-34 + bn * 0.3 + ly}Q-9 ${-36.5 + ly} -4.5 ${-34 - bn * 0.3 + ly}M4.5 ${-34 - bn * 0.3 + ly}Q9 ${-36.5 + ly} 13 ${-34 + bn * 0.3 + ly}`, M.haar, 2.4);
    if (!M.hjelm) { if (au > 0.12) { sir(0.5, -10.5, 4.5 + 1.5 * au, '#6b2c22', 1.2 + 4.6 * au); if (au > 0.55) sir(0.5, -7.6, 3, '#d47a6a', 1.5); } else lin(`M-6 ${-11 - sm * 0.6}Q0.5 ${-10.5 + sm * 3} 7 ${-11 - sm * 0.6}`, '#7d3428', 2.2); }
    if (M.hjelm) { P('M-1 -19C6 -25 18 -23 24 -11C14 -5 6 -8 -1 -12C-8 -8 -16 -5 -26 -11C-20 -23 -8 -25 -1 -19Z', '#a09a93'); P('M-24 -37C-25 -70 25 -70 24 -37Z', '#fdfcf8'); P('M-31 -34Q0 -44 31 -34L29 -40Q0 -51 -29 -40Z', '#e3dccd'); }
    else P(M.kort ? 'M-23 -30C-30 -66 30 -66 23 -30C20 -42 10 -46 0 -45C-12 -44 -20 -40 -23 -30Z' : 'M-22 -27C-28 -66 28 -66 22 -27C18 -39 8 -45 -4 -45C-14 -43 -20 -37 -22 -27Z', M.haar);
    q.hodet?.(); g.restore();
    const b = arm(1, q.hh ?? [40, -133]); q.ih?.(b); q.foran?.(b, v); g.restore();
}
/** Gange: føttene følger avstanden. s er meter gått, v farten. */
export const gang = (s, v) => { const a = klamp(Math.abs(v) / 1.2), f = s * 2.6; return a < 0.02 ? {} : { hf: [Math.sin(f) * 26 * a, -Math.max(0, Math.cos(f)) * 20 * a], vf: [-Math.sin(f) * 26 * a, -Math.max(0, -Math.cos(f)) * 20 * a], huk: 5 * a * Math.abs(Math.sin(f)) }; };

// ---------- Byen. Tegnes én gang ----------
const slisser = (x, y, w, d, h, n, lys) => { let q = Math.round(x * 7 + y * 13); for (let i = 1; i < n; i++) { const z = (h * i) / n; strek3([[x + 0.18, y + d, z], [x + w - 0.18, y + d, z]], 'rgba(96,84,70,.36)', 8); strek3([[x + w, y + d - 0.18, z], [x + w, y + 0.18, z]], 'rgba(62,52,44,.36)', 8); q = (q * 31 + 17) % 97; if (lys && q % 3 !== 0) { const a = (q % 5) / 7; strek3([[x + 0.2 + a * (w - 0.8), y + d, z], [x + 0.62 + a * (w - 0.8), y + d, z]], F.varm, 8); } } };
const hus = (x, y, w, d, h, n) => { boks(x, y, 0, w, d, h, F.krem, { sk: 1, fin: 1 }); slisser(x, y, w, d, h, n, 1); boks(x + w * 0.2, y + d * 0.2, h, w * 0.35, d * 0.35, 0.22); };
const saltak = (x, y, w, d, h, t) => { boks(x, y, 0, w, d, h, F.krem, { sk: 1, fin: 1 }); const A = pr(x, y + d / 2, h + t), B = pr(x + w, y + d / 2, h + t); flate([pr(x, y + d, h), pr(x + w, y + d, h), B, A], tone(F.krem, -0.045)); flate([pr(x + w, y, h), pr(x + w, y + d, h), B], tone(F.krem, -0.27)); for (let i = 0; i < Math.round(w); i++) { const a = x + 0.3 + i * (w - 0.3) / Math.round(w); flate([pr(a, y + d, h * 0.35), pr(a + 0.42, y + d, h * 0.35), pr(a + 0.42, y + d, h * 0.75), pr(a, y + d, h * 0.75)], i % 2 ? 'rgba(96,84,70,.3)' : F.varm); } };
const tre = (x, y, k = 1) => { skygge(x - 0.2, y - 0.2, 0.4, 0.4, 1.4 * k, 0, 0.7); strek3([[x, y, 0], [x, y, 0.9 * k]], '#a8957a', 7); const [X, Y] = pr(x, y, 1.35 * k), R = 52 * k, q = g.createRadialGradient(X - R * 0.35, Y - R * 0.4, R * 0.1, X, Y, R * 1.05); q.addColorStop(0, '#dfe6d0'); q.addColorStop(1, '#a3b28d'); g.fillStyle = q; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); };
const torgbod = (x, y, f) => { skygge(x, y, 2, 1.3, 1.6); boks(x, y, 0, 2, 1.3, 0.75); for (const [a, b] of [[0.05, 1.25], [1.95, 1.25], [1.95, 0.05]]) strek3([[x + a, y + b, 0.7], [x + a, y + b, 2.1]], '#a8957a', 6); for (let i = 0; i < 6; i++) flate([pr(x - 0.15 + i * 0.384, y - 0.1, 2.5), pr(x - 0.15 + (i + 1) * 0.384, y - 0.1, 2.5), pr(x - 0.15 + (i + 1) * 0.384, y + 1.6, 1.95), pr(x - 0.15 + i * 0.384, y + 1.6, 1.95)], i % 2 ? F.krem : f); };
export const BRETT = [22, 17], HJUL = [19.6, 1.1, 2.35, 1.75], KRAN = [6.1, 0.7];
export function byen() {
    g.save(); g.filter = 'blur(38px)'; flate([pr(0, 17.6, -1.6), pr(22.6, 17.6, -1.6), pr(22.6, 0, -1.6)], 'rgba(96,74,46,.42)'); g.restore(); boks(0, 0, -0.55, 22, 17, 0.55, F.gulv); for (let i = 0; i <= 22; i++) strek3([[i, 0, 0], [i, 17, 0]], 'rgba(150,130,100,.24)', 2.4); for (let i = 0; i <= 17; i++) strek3([[0, i, 0], [22, i, 0]], 'rgba(150,130,100,.24)', 2.4);
    // havna
    flate([pr(0, 13.6, 0), pr(3.4, 14.4, 0), pr(4.4, 17, 0), pr(0, 17, 0)], '#b7cbd1'); flate([pr(0, 14.1, 0), pr(3, 14.8, 0), pr(3.8, 17, 0), pr(0, 17, 0)], '#c6d7da');
    // observatoriet
    boks(0.5, 0.5, 0, 2.2, 2.2, 2.4, F.krem, { sk: 1, fin: 1 }); slisser(0.5, 0.5, 2.2, 2.2, 2.4, 4, 1); { const [X, Y] = pr(1.6, 1.6, 2.4), q = g.createRadialGradient(X - 34, Y - 60, 8, X, Y - 20, 110); q.addColorStop(0, '#fff'); q.addColorStop(1, '#cbbfaa'); g.fillStyle = q; g.beginPath(); g.ellipse(X, Y, 84, 46, 0, 0, Math.PI); g.ellipse(X, Y, 84, 88, 0, Math.PI, 0); g.fill(); strek3([[1.6, 1.6, 3], [2.5, 1.1, 4]], '#8b7d68', 22); strek3([[2.4, 1.15, 3.9], [2.6, 1.04, 4.12]], F.blekk, 28); }
    hus(3.4, 0.5, 1.8, 2, 3.4, 7);
    boks(KRAN[0] - 0.2, KRAN[1] - 0.2, 0, 0.4, 0.4, 5.6, '#ecd9b4', { sk: 1 }); for (let i = 0; i < 9; i++) strek3([[KRAN[0] - 0.2, KRAN[1] + 0.2, i * 0.6], [KRAN[0] + 0.2, KRAN[1] + 0.2, i * 0.6 + 0.6]], 'rgba(150,118,70,.7)', 4); boks(KRAN[0] - 1.6, KRAN[1] - 0.12, 5.6, 5, 0.24, 0.26, '#ecd9b4'); boks(KRAN[0] - 1.6, KRAN[1] - 0.25, 5.2, 0.7, 0.5, 0.5, '#c9b48c');
    saltak(7.2, 0.8, 2.3, 1.9, 1.5, 0.9);
    // klokketårnet
    boks(10, 0.6, 0, 1.6, 1.6, 4.3, F.krem, { sk: 1, fin: 1 }); { const A = pr(10.8, 1.4, 6); flate([pr(9.85, 2.35, 4.3), pr(11.75, 2.35, 4.3), A], tone(F.krem, -0.07)); flate([pr(11.75, 0.45, 4.3), pr(11.75, 2.35, 4.3), A], tone(F.krem, -0.27)); const [X, Y] = pr(10.8, 2.2, 3.5); g.save(); g.transform(C, 0.5, 0, 1, X, Y); sir(0, 0, 50, '#fffdf8'); g.strokeStyle = F.blekk; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.moveTo(0, -34); g.lineTo(0, 0); g.lineTo(24, 12); g.stroke(); g.restore(); }
    hus(12.3, 0.5, 1.9, 1.9, 2.6, 5); saltak(14.8, 0.7, 2.4, 1.9, 1.9, 1);
    saltak(0.5, 3.4, 1.9, 2.2, 1.6, 0.9); tre(3.2, 3.7, 0.9); tre(4.1, 3.3); torgbod(6.4, 3.3, '#e9c9a2'); torgbod(10.6, 3.3, '#c9d3b6'); tre(9.4, 3.5, 0.85); tre(13.8, 3.6); hus(20, 4.4, 1.6, 1.8, 2.6, 5); tre(20.7, 7.2, 0.9); tre(21.2, 8.2);
}
/** Det som lever i byen: hjulet går rundt, krana svinger, en båt vugger og noen trekker over torget. */
export function byliv(t) {
    const [hx, hy, hz, hr] = HJUL, P3 = (a, r = hr) => pr(hx + r * Math.cos(a), hy, hz + r * Math.sin(a)); strek3([[hx - 0.9, hy, 0], [hx, hy, hz], [hx + 0.9, hy, 0]], '#b9a88b', 11); g.strokeStyle = '#d9cbb0'; g.lineWidth = 11; g.beginPath(); for (let i = 0; i <= 48; i++) { const q = P3((i / 48) * Math.PI * 2); i ? g.lineTo(...q) : g.moveTo(...q); } g.stroke(); for (let i = 0; i < 8; i++) { const a = t * 0.22 + (i * Math.PI) / 4, q = P3(a); g.strokeStyle = 'rgba(185,168,139,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(...P3(0, 0)); g.lineTo(...q); g.stroke(); g.fillStyle = i % 2 ? '#c9d3b6' : '#e9c9a2'; g.beginPath(); g.roundRect(q[0] - 17, q[1] - 4, 34, 28, 8); g.fill(); }
    const u = KRAN[0] + 2.3 + 0.7 * Math.sin(t * 0.25), zz = 3.9 + 0.5 * Math.sin(t * 0.31); strek3([[u, KRAN[1], 5.6], [u, KRAN[1], zz + 0.5]], '#8b7d68', 4); boks(u - 0.3, KRAN[1] - 0.3, zz, 0.6, 0.6, 0.45, '#d9b98a');
    ved(1.5, 15.4, 0, () => { g.rotate(Math.sin(t * 1.2) * 0.05); P('M-52 -18H58L40 8H-34Z', '#fffdf8'); g.fillStyle = '#8b7d68'; g.fillRect(-2, -128, 5, 112); P('M8 -124Q60 -70 50 -28H8Z', '#e9c9a2'); P('M-8 -112L-44 -28H-8Z', '#fffdf8'); });
}


// ---------- Kutt, smuler, tall og malte ruter. Brukes av alle mattefilmene ----------
const puls_ = (t, a, d) => { const u = (t - a) / d; return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u); }, EE = (t, a, d) => { const u = klamp((t - a) / d); return u * u * (3 - 2 * u); };
/** Kniven slår ned på a og går opp igjen. */
export const hakk = (t, a, x, y, z) => { const u = t - a; if (u < -0.28 || u > 0.5) return; kniv(x, y, z + (u < 0 ? 2.2 * (u / -0.28) : 0.05 + 2.4 * EE(t, a + 0.14, 0.36)), klamp((u + 0.28) * 8) * (1 - EE(t, a + 0.24, 0.24))); };
export const smuler = (t, a, x, y, z) => { const u = t - a; if (u < 0 || u > 0.7) return; const [A, B] = pr(x, y, z + 0.8); for (let i = 0; i < 9; i++) { const v = -1.57 + ((i * 0.618) % 1 - 0.5) * 2.6, s = 200 + ((i * 0.37) % 1) * 200; g.fillStyle = i % 2 ? F.smule : F.brod; g.beginPath(); g.arc(A + Math.cos(v) * s * u, B + Math.sin(v) * s * u + 620 * u * u, 7 * (1 - u / 0.7), 0, 7); g.fill(); } };
export const tallknapp = (x, y, z, s, k, f = F.blekk) => { if (k <= 0.01) return; ved(x, y, z, () => { g.fillStyle = f; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); skrift(s, 0, 18, 52, '#fff'); }, k); };
/** Høyden til noe som faller ned og lander på a. */
export const faller = (t, a, h = 6) => { const u = klamp((t - a + 0.4) / 0.4); return u < 1 ? h * (1 - u * u) : 0.22 * puls_(t, a, 0.28); };
/** Malte ruter på gulvet fra x0 til x1. a: hvor tydelig, u: hvor mye som er malt. */
export const felt = (x0, x1, y0, y1, f, a, u = 1) => { if (a <= 0.01 || u <= 0.01) return; const e = x0 + (x1 - x0) * klamp(u); g.save(); g.globalAlpha *= klamp(a); flate([pr(x0 + 0.06, y0), pr(e - 0.06, y0), pr(e - 0.06, y1), pr(x0 + 0.06, y1)], f); g.globalAlpha *= 0.35; for (let i = Math.ceil(x0 + 0.1); i < e - 0.1; i++) strek3([[i, y0, 0], [i, y1, 0]], '#fff', 3); for (let j = Math.ceil(y0 + 0.1); j < y1 - 0.1; j++) strek3([[x0 + 0.06, j, 0], [e - 0.06, j, 0]], '#fff', 3); g.restore(); };
