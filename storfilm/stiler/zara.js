// Samfunn speedrun: byggeklosser i skrå fugleperspektiv, som et modellspill. Ingen strek, ingen runde former og ingen 3D: hver kloss er tre flate firkanter.
// Zara, Odd og alle andre er samme figur() med ulike farger. Klossene ordnes bakfra og fram av ordne(), så armer og hodeplagg alltid havner riktig.
import { W, H, til, kl, mix, myk, lerret, lastFonter } from '/stiler/vlogg.js';
export { W, H, til, kl, mix, myk, lerret, lastFonter };
export const MORK = '#2b2140', ROSA = '#ff4f79', GUL = '#ffd84a', GRONN = '#35c46b', LILLA = '#7a6be0', BLA = '#58b7e0', ORANSJE = '#ff9d2e';
const LAGER = new Map();
/** Lysere (k > 1) eller mørkere farge. */
export const tone = (f, k) => { const n = f + k; let r = LAGER.get(n); if (!r) LAGER.set(n, r = '#' + [1, 3, 5].map((i) => Math.round(Math.min(255, Math.max(0, parseInt(f.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')); return r; };
export const blandf = (a, b, u) => '#' + [1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), kl(u))).toString(16).padStart(2, '0')).join('');
export const sprett = (u) => (u <= 0 ? 0 : 1 - Math.exp(-6 * u) * Math.cos(9 * u));

/** Et sted i verden. (ox, oy) er nullpunktet på lerretet, a er størrelsen på én klosseenhet. x går mot høyre ned, y mot venstre ned, z opp. */
export class Sted {
    constructor(ox, oy, a, speil = false) { this.ox = ox; this.oy = oy; this.a = a; this.v = speil ? .64 : .86; this.h = speil ? .86 : .64; }
    p(x, y, z = 0) { return [this.ox + (x - y) * this.a, this.oy + (x + y) * this.a / 2 - z * this.a]; }
    flate(g, P, f) { g.fillStyle = g.strokeStyle = f; g.lineWidth = 1; g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i < P.length; i++) g.lineTo(...P[i]); g.closePath(); g.fill(); g.stroke(); }
    /** Én kloss: [x, y, z, bredde, dybde, høyde, farge, maling?]. maling(sted, kloss) males rett etter klossen. */
    kloss(g, k) {
        const [x, y, z, b, d, h, f, m] = k; if (h <= 0 || b <= 0 || d <= 0) return; const { a, ox, oy } = this, X = (u, v) => ox + (u - v) * a, Y = (u, v, w) => oy + (u + v) * a / 2 - w * a, t = z + h;
        const A = [X(x, y + d), Y(x, y + d, t)], B = [X(x + b, y + d), Y(x + b, y + d, t)], C = [X(x + b, y), Y(x + b, y, t)], D = [X(x, y), Y(x, y, t)], hh = h * a;
        this.flate(g, [[A[0], A[1] + hh], [B[0], B[1] + hh], B, A], tone(f, this.v)); this.flate(g, [[B[0], B[1] + hh], [C[0], C[1] + hh], C, B], tone(f, this.h)); this.flate(g, [D, C, B, A], tone(f, 1.12)); m?.(this, k);
    }
    /** Klossene ordnes først. Skal lista brukes mange ganger, ordner du den selv én gang og bruker rad(). */
    bygg(g, L) { this.rad(g, ordne(L)); }
    rad(g, L) { for (const k of L) this.kloss(g, k); }
    /** Male rett på en klosseside. fn får g der én enhet er én kloss, og null er øverst til venstre på siden. side: 'v' (mot venstre), 'h' (mot høyre) eller 't' (oversiden). */
    paa(g, k, side, fn) { const [x, y, z, b, d, h] = k, a = this.a, [px, py] = side === 't' ? this.p(x, y, z + h) : this.p(side === 'v' ? x : x + b, y + d, z + h); g.save(); g.transform(...(side === 'v' ? [a, a / 2, 0, a] : side === 'h' ? [a, -a / 2, 0, a] : [a, a / 2, -a, a / 2]), px, py); fn(g); g.restore(); }
    /** Skygger på bakken. L: [x, y, bredde, dybde, høyde]. Alle i én form, så de ikke blir mørkere der de møtes. */
    skygger(g, L, z = 0, styrke = .22) { g.fillStyle = `rgba(30,20,60,${styrke})`; g.beginPath(); for (const [x, y, b, d, h] of L) { const u = h * .5, v = h * .22; [[x, y + d], [x + b, y + d], [x + b + u, y + d - v], [x + b + u, y - v], [x + u, y - v], [x, y]].forEach(([i, j], n) => (n ? g.lineTo(...this.p(i, j, z)) : g.moveTo(...this.p(i, j, z)))); g.closePath(); } g.fill(); }
}
const e = 1e-6, bak = (A, B) => (A[0] + A[3] <= B[0] + e ? 1 : B[0] + B[3] <= A[0] + e ? -1 : A[1] + A[4] <= B[1] + e ? 1 : B[1] + B[4] <= A[1] + e ? -1 : A[2] + A[5] <= B[2] + e ? 1 : B[2] + B[5] <= A[2] + e ? -1 : 0);
/** Bakfra og fram, også når klossene er lange eller henger over hverandre. For høyst noen hundre klosser. */
export function ordne(L) { // to klosser trenger bare rekkefølge når de dekker hverandre på skjermen (målt i de tre retningene klossene har)
    const n = L.length, S = L.map(([x, y, z, b, d, h]) => [x - y - d, x + b - y, x - z - h, x + b - z, y - z - h, y + d - z]), under = L.map(() => []);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = S[i], b = S[j]; if (a[1] <= b[0] || b[1] <= a[0] || a[3] <= b[2] || b[3] <= a[2] || a[5] <= b[4] || b[5] <= a[4]) continue; const r = bak(L[i], L[j]); if (r > 0) under[j].push(i); else if (r < 0) under[i].push(j); }
    const sett = new Uint8Array(n), ut = [], ta = (i) => { if (sett[i]) return; sett[i] = 1; for (const j of under[i]) ta(j); ut.push(L[i]); }; [...L.keys()].sort((i, j) => L[i][0] + L[i][1] - L[j][0] - L[j][1] || L[i][2] - L[j][2]).forEach(ta); return ut;
}

// ---------- figuren ----------
// Armene er klosser som glir fra den ene stillingen til den andre: [erme, hånd]. Figuren er 4 bred og rundt 9 høy.
const ARM = {
    ned: [[-.9, 1, 2.2, .9, 1.4, 2.2], [-.8, 1.2, 1.5, .7, 1, .7]], spill: [[-.9, 1, 2.2, .9, 1.4, 2.2], [-.7, 2.4, 2.4, .7, 1.7, .7]], opp: [[-1.55, 1, 3.5, .95, 1.4, 2.6], [-1.5, 1.2, 6.1, .85, 1, .9]],
    fram: [[-.9, 1, 3.2, .9, 2, 1.1], [-.85, 3, 3.3, .8, 1.5, .85]], ut: [[-2.5, 1.2, 3.3, 2.5, 1.1, 1.1], [-3.7, 1.3, 3.4, 1.2, .9, .9]], ore: [[-1.7, .8, 3.6, .95, 1.4, 2], [-1.45, .9, 5.6, .9, 1.3, 1.3]], hake: [[-.9, 1, 2.6, .9, 2.4, 1], [.3, 3.4, 3.2, .9, .8, 1.1]],
};
const FRI = { opp: 1.1, ore: .6 }; // den bakerste armen må lenger ut for å synes bak hodet
const armer = (P, hoyre) => { // P: 'ned' eller ['ned', 'opp', 0..1]
    const [a, b, u] = Array.isArray(P) ? P : [P, P, 0]; return ARM[a].map((k, i) => { const r = k.map((v, j) => mix(v, ARM[b][i][j], u)); if (hoyre) r[0] = 3.8 - r[0] - r[3]; else r[0] -= mix(FRI[a] ?? 0, FRI[b] ?? 0, u); return r; });
};
export const FOLK = {
    zara: { hud: '#b9794e', haar: MORK, genser: ORANSJE, bukse: '#34467c', hode: 'headset', plate: ROSA },
    odd: { hud: '#f0c09a', haar: '#c9c4d6', genser: '#2fa58c', bukse: '#23705f', hode: 'lue', plate: '#ffb52e', bart: '#c9c4d6' },
    finnmark: { hud: '#f0c09a', haar: '#b5532c', genser: '#3c6fd1', bukse: '#2c3558', hode: 'haar', briller: true },
};
export const krone = (x, y, z, s = 1, f = '#ffc933') => [[x, y, z, 3 * s, 2.4 * s, .55 * s, f], ...[[0, 0], [2.3, 0], [0, 1.7], [2.3, 1.7], [1.15, 1.7]].map(([i, j]) => [x + i * s, y + j * s, z + .55 * s, .7 * s, .7 * s, .75 * s, f]), [x + 1.2 * s, y + 2.4 * s, z + .1 * s, .6 * s, .08 * s, .36 * s, ROSA]];
/** Ansiktet males på forsiden av hodet, med firkanter. f: munn 0..1, smil -1..1, bryn [v, h] eller ett tall (-1 sint .. 1 løftet), blikk [x, y], lukk 0..1, rod 0..1, taare 0..1 */
function ansikt(g, f, o) {
    f = { munn: 0, smil: .5, bryn: 0, blikk: [0, 0], lukk: 0, ...f }; const r = (x, y, b, d, c) => { g.fillStyle = c; g.fillRect(x, y, b, d); }, br = Array.isArray(f.bryn) ? f.bryn : [f.bryn, f.bryn], [bx, by] = f.blikk, stor = Math.max(0, Math.max(...br) - .75) * .8;
    [.75, 2.45].forEach((x, i) => {
        const h = Math.max(.1, (.85 + stor * .5) * (1 - f.lukk)), y = 1.05 + (.85 - h) * .5 - stor * .1; r(x, y, .8, h, f.lukk > .85 ? o.haar : '#fff'); if (f.lukk <= .85) r(x + kl(.175 + bx * .175, 0, .35), y + kl((h - .66) * (.5 + by * .5), 0, 1), .45, Math.min(h, .66), MORK);
        if (o.briller) { g.strokeStyle = '#2b2140'; g.lineWidth = .13; g.strokeRect(x - .14, .92, 1.08, 1.12); }
        const b = br[i], inn = i ? 0 : 1, y0 = .62 - kl(b, -.2, 1) * .28; for (let k = 0; k < 4; k++) { const mot = inn ? k / 3 : 1 - k / 3; r(x - .1 + k * .25, y0 + (b < 0 ? -b * .42 * mot : 0), .26, .2, o.haar); }
    });
    if (o.briller) r(1.65, 1.35, .7, .12, MORK);
    const rd = .55 + .45 * (f.rod ?? 0); g.globalAlpha = rd; r(.15, 2.05, .5, .32, '#e0705a'); r(3.35, 2.05, .5, .32, '#e0705a'); g.globalAlpha = 1;
    const s = f.smil, a = Math.round(f.munn * 5) / 5, b = 1.1 + .6 * Math.max(0, s) - .35 * a * (s < 0 ? 1 : .2), h = .2 + a * .8, x = 2 - b / 2, y = 2.38; r(x, y, b, h, '#6d1f35'); if (a > .15) { r(x, y, b, .2, '#fff'); if (a > .5) r(x + b * .25, y + h - .2, b * .5, .2, '#f0788c'); }
    if (Math.abs(s) > .25) { const q = s > 0 ? -.18 : .16; r(x - .18, y + q, .2, .2, '#6d1f35'); r(x + b - .02, y + q, .2, .2, '#6d1f35'); }
    if (o.bart) { r(.95, 2.02, 2.1, .3, o.bart); r(.8, 2.2, .4, .3, o.bart); r(2.8, 2.2, .4, .3, o.bart); }
    if (f.svette) r(3.45, .5 + ((f.svette * 1.7) % 1) * .9, .2, .34, '#8fdcff');
}
/** En figur. (x, y): midt under føttene på lerretet. s: størrelsen på én enhet (46 er stor). o: hvem (FOLK), speil, hopp, v og h (armstillinger), kontroll, plate, f (ansiktet), nikk, vri, hode, gaa, over (egne klosser) */
export function figur(g, x, y, s, o = {}) {
    const q = { ...o.hvem, ...o }, S = new Sted(x - .1 * s, y - 1.85 * s, s, q.speil), z = q.hopp ?? 0, nz = -.16 * (q.nikk ?? 0), hx = .22 * (q.vri ?? 0), L = [], ny = (...k) => L.push(k), HO = q.hode, D = 4.6 + z + nz, plate = q.plate && !q.uten;
    g.save(); if (q.speil) { g.translate(x, 0); g.scale(-1, 1); g.translate(-x, 0); }
    if (plate) { const f = .12 * Math.sin((q.t ?? 0) * 9); S.rad(g, [[.4, .4, -1.75 - f, 1.1, 1.1, .75, '#ffe9a8'], [2.6, .4, -1.75 + f, 1.1, 1.1, .75, '#ffe9a8'], [.4, 2.6, -1.75 + f, 1.1, 1.1, .75, '#ffe9a8'], [2.6, 2.6, -1.75 - f, 1.1, 1.1, .75, '#ffe9a8'], [-.8, -.8, -1, 5.6, 5.6, 1, q.plate]]); }
    if (!q.svev) S.skygger(g, [[.2, .8, 3.4, 2, 6]], 0, .2 * kl(1 - z * .12, .3, 1));
    const ga = q.gaa ? Math.sin(q.gaa * Math.PI * 2) : 0; ny(.4, 1 + .5 * ga, z + Math.max(0, ga) * .5, 1.2, 1.6, 2, q.bukse); ny(2.2, 1 - .5 * ga, z + Math.max(0, -ga) * .5, 1.2, 1.6, 2, q.bukse); ny(0, .8, z + 2, 3.8, 2, 2.6, q.genser);
    for (const [P, h] of [[q.v ?? 'ned', false], [q.h ?? 'ned', true]]) { const [E, N] = armer(P, h); ny(E[0], E[1], E[2] + z, ...E.slice(3), tone(q.genser, .92)); ny(N[0], N[1], N[2] + z, ...N.slice(3), q.hud); }
    if (q.kontroll) ny(-.2 + 0, 4.12, z + 2.35, 4.2, .7, 1.1, '#f4f4fa', (S, k) => S.paa(g, k, 'v', (g) => { const r = (x, y, b, d, c) => { g.fillStyle = c; g.fillRect(x, y, b, d); }; r(.55, .22, .24, .66, MORK); r(.34, .43, .66, .24, MORK); r(3, .24, .34, .34, ROSA); r(3.5, .52, .34, .34, GRONN); }));
    const hb = HO === 'haar' ? 1.2 : 0; // langt hår går ned bak
    ny(-.5 + hx, -.2, D - hb, 4.8, .5, 3.6 + hb, q.haar); ny(-.1 + hx, .3, D, 4, 3, 3.6, q.hud, (S, k) => S.paa(g, k, 'v', (g) => ansikt(g, q.f, q))); if (HO !== 'lue') ny(3.9 + hx, .3, D + (HO === 'haar' ? -.6 : 1.4), .4, HO === 'haar' ? 1.8 : 2.2, HO === 'haar' ? 3.9 : 1.9, q.haar);
    if (HO === 'lue') { ny(-.45 + hx, -.2, D + 2.95, 4.7, 3.75, 1, '#ffd84a'); ny(-.1 + hx, .1, D + 3.95, 4, 3, .9, '#f2b52c'); ny(1.4 + hx, 1.1, D + 4.85, 1, 1, .8, '#fff'); }
    else { ny(-.5 + hx, .3, D + 3.3, 4.8, 3.2, .9, q.haar); ny(-.5 + hx, 3.3, D + 2.3, .8, .25, 1, q.haar); if (HO === 'haar') ny(-.5 + hx, .3, D - .6, .4, 1.8, 3.9, q.haar); }
    if (HO === 'headset') { ny(-.9 + hx, .8, D + 4.2, 5.7, 1, .5, ROSA); ny(4.3 + hx, .6, D + 1, .7, 1.5, 2, ROSA); ny(4.35 + hx, .8, D + 3, .45, 1, 1.2, ROSA); }
    if (q.krone !== undefined) for (const k of krone(.4 + hx, .7, D + (HO === 'lue' ? 4.85 : 4.7) + q.krone)) L.push(k);
    if (q.over) L.push(...q.over(z, D)); S.bygg(g, L); g.restore();
}
/** Liten figur i mengden: tre klosser. */
export const mini = (x, y, z, klaer, i, s = 1) => [[x, y, z, 1.15 * s, 1.15 * s, 1.2 * s, klaer], [x + .12 * s, y + .12 * s, z + 1.2 * s, .9 * s, .9 * s, .85 * s, HUD[Math.floor(til(i + 2) * 3)]], [x + .08 * s, y + .08 * s, z + 2.05 * s, 1 * s, 1 * s, .3 * s, HAAR[Math.floor(til(i + 9) * 4)]]];
const HUD = ['#f0c09a', '#b9794e', '#7c4b30'], HAAR = ['#2a2030', '#e0b04a', '#7a3f26', '#d8d2e4'];

// ---------- himmel, skilt og klokke ----------
/** Himmel med klosseskyer. kx, ky: der kameraet er, så skyene glir saktere enn øyene. */
export function himmel(g, t, topp = '#6fd6f2', bunn = '#d8f6e6', kx = 0, ky = 0, sky = '#ffffff') {
    const h = g.createLinearGradient(0, 0, 0, H); h.addColorStop(0, topp); h.addColorStop(1, bunn); g.fillStyle = h; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 11; i++) { const d = .18 + .22 * til(i + 40), b = 2700, x = ((til(i) * b - kx * d + t * (5 + 9 * d)) % b + b) % b - 380, y = ((til(i + 20) * 1500 - ky * d) % 1500 + 1500) % 1500 - 180, S = new Sted(x, y, 9 + 26 * d); S.rad(g, [[0, 0, 0, 9, 4, 2, sky], [2, 1, 2, 4 + 2 * til(i + 7), 2.4, 1.6, sky]]); }
}
// Bitte små skrifter (på klossene) tegnes i 100 px og krympes: nettleseren hos GitHub runder ellers bredden på bokstavene, så de havner oppå hverandre.
export const tekst = (g, s, x, y, px, c = '#fff', m = 'center') => { if (px < 20) { g.save(); g.translate(x, y); g.scale(px / 100, px / 100); tekst(g, s, 0, 0, 100, c, m); g.restore(); return; } g.font = `${px * .86}px Outfit`; g.textAlign = m; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
/** Flatt skilt med hard skygge, som i et spill. u: 0 borte, 1 framme. Midten er (x, y). */
export function skilt(g, s, x, y, px, u = 1, o = {}) { const k = sprett(u * 1.4) * (o.ned ?? 1); if (k < .01) return; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(o.r ?? 0); g.font = `${px * .86}px Outfit`; const b = o.b ?? g.measureText(s).width + px * .9, h = px * 1.55, f = o.farge ?? MORK; g.fillStyle = tone(f, .6); g.fillRect(-b / 2 + 12, -h / 2 + 12, b, h); g.fillStyle = f; g.fillRect(-b / 2, -h / 2, b, h); tekst(g, s, 0, px * .05, px, o.t ?? '#fff'); g.restore(); }
export const tid = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(Math.floor((s % 60) * 10 + 1e-6) / 10).toFixed(1).padStart(4, '0')}`;
/** Klosser som spretter ut og faller, som konfetti. */
export function gnist(g, t, x, y, n = 40, o = {}) { if (t <= 0 || t > (o.l ?? 3)) return; const F = o.farger ?? [ROSA, GUL, GRONN, BLA, '#fff']; for (let i = 0; i < n; i++) { const v = til(i + (o.fro ?? 0)) * Math.PI * 2, f = (o.kraft ?? 520) * (.35 + .65 * til(i + 60)), px = x + Math.cos(v) * f * t ** .8, py = y + Math.sin(v) * f * .5 * t - (o.opp ?? 620) * t + 480 * t * t, s = 11 * (1 + til(i + 5)) * kl(((o.l ?? 3) - t) * 2); new Sted(px, py, s).kloss(g, [0, 0, 0, 1, 1, .6 + .4 * Math.sin(t * 9 + i), F[i % F.length]]); } }
