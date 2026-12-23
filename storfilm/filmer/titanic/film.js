// Titanic: manuset fra artikkelfilmen, ett klipp for hver ting stemmen peker på. Tidene kommer fra stemmen.
import { T, U, v3, klem, myk, mykere, bland, bland3, fast } from '/motor/kjerne.js';
import * as N from '/motor/scener.js'; import { toner } from '/motor/klipperom.js'; import * as G from './gjenbruk.js';
const { M, skip, stjerner, royk, berg, smaaberg, folk, baater, carp, ferje, carpLys, fjell, spor, scene, TILF, nullstill, sett, settRoyk, alle, settNatt, daggryLys, SETE, RIST, stov } = G;
const TL = await (await fetch('/filmer/titanic/data/tidslinje.json')).json(), KART = await (await fetch('/filmer/titanic/data/kart.json')).json();
export const SLUTT = TL.slutt; const R = TL.replikker, s = (i) => R[i].start, e = (i) => R[i].slutt, b = (i) => s(i) - 0.35;
const NF = M.N_FOLK, slukkFolk = (n = 0) => { for (let i = n; i < NF; i++) folk.farge(i, 0, 0, 0, 1); folk.ferdig(); };
/** Kjører et gammelt klipp i nytt tempo: punkter [ny tid, gammel tid]. */
const tempo = (t, ...p) => { let i = 0; while (i < p.length - 2 && t > p[i + 1][0]) i++; const [a, A] = p[i], [c, C] = p[i + 1]; return A + ((t - a) / (c - a)) * (C - A); };
const VARM = [1.55, 0.84, 0.32], KALD = [0.45, 0.62, 0.95]; const lys = (i, k, r, f = VARM) => folk.farge(i, f[0] * k, f[1] * k, f[2] * k, r);
const lampe = (i, p, f) => { U.uLysP.value[i].set(...p); U.uLysF.value[i].set(...f); };

// ---------- 1: natta ----------
function hav(t) { // stort hav, lite skip
    nullstill(); const u = t / b(1); alle(1.6, 1.5); settRoyk(t, 0.7); skip.obj.rotation.y = 0.25; const pos = [250, 9, bland(1010, 960, u)]; stjerner.sett(1.15, pos, t); U.uBolge.value = 0.5; U.uMelk.value = 0.009;
    const a = toner(t); return { scene: scene('n1', skip.obj, stjerner.obj, royk.obj), kam: { pos, se: [150, 95, 0], fov: 38 }, vann: true, eks: 1.55, glod: 0.17, tekster: [{ s: '14. april 1912', x: 960, y: 250, px: 74, sp: 3, al: a(2.8, b(1) - 0.2, 1.2) }] };
}
const klokke = (t, h, fra, til) => ({ s: h, x: 1770, y: 118, px: 64, just: 'right', sp: 4, al: toner(t)(fra, til) });
const langs = (t) => G.langs(tempo(t, [b(1), 44.4], [b(2), 54]));
const utkikk = (t) => ({ ...G.utkikk(tempo(t, [b(2), 56.5], [b(3), 64])), tekster: [klokke(t, '23.40', s(2) + 0.2, 1e9)] });
const skrap = (t) => ({ ...G.skrap(tempo(t, [b(3), 65.2], [b(4), 73.4])), tekster: [klokke(t, '23.40', 0, b(4) - 0.2)] });
const stille = (t) => G.stille(tempo(t, [b(4), 74.6], [s(5) - 1.4, 81.6]));
// ---------- 2: tittelen, og spørsmålet ----------
function tittel(t) {
    const x = G.apning(tempo(t, [s(5) - 2, 38], [b(6), 44])), a = toner(t), f = s(5) - 1.5; return { ...x, tekster: [{ s: 'TITANIC', x: 960, y: 262, px: 150, sp: 58 + 5 * (t - f) / 3, al: a(f, b(6), 1.4) }, { s: 'Skipet som ikke kunne synke', x: 960, y: 338, px: 44, sp: 3, al: a(f + 0.9, b(6), 1.2) * 0.9 }] };
}
const kart = N.lagKart(KART), KP = KART.steder, kyst = M.lagPunkter(kart.kyst.length), rute = M.lagPunkter(900), strom = M.lagPunkter(2400), bolger = N.lagBolger(5);
const bue = (a, c, u, h = 0, sv = 0) => { const dx = c[0] - a[0], dy = c[1] - a[1], k = Math.sin(u * Math.PI) * sv; return [a[0] + dx * u - dy * k, 1.2 + h * Math.sin(u * Math.PI), a[1] + dy * u + dx * k]; };
function kartbunn(t, k = 1, kk = 1) { nullstill(); sett('uNokkel', 0.05 * k, 0.065 * k, 0.09 * k); U.uNokkelDir.value.set(-0.5, 0.55, -0.6).normalize(); sett('uAmb', 0.02 * k, 0.028 * k, 0.04 * k); U.uBolge.value = 0.12; U.uMelk.value = 0; sett('uVann', 0.0035, 0.0155, 0.0275); U.uTaake.value = 0; sett('uRef', 0, 1, 0); kart.kyst.forEach(([x, y], i) => { kyst.sett(i, x, 1.15, y); const q = 0.10 * kk * (0.6 + 0.4 * Math.sin(i * 1.7)); kyst.farge(i, 0.5 * q, 0.85 * q, 1.2 * q, 0.35); }); kyst.ferdig(); }
const RUTE = (u) => (u < 0.08 ? bue(KP.southampton, [64, -8], u / 0.08) : bue([64, -8], KP.newyork, (u - 0.08) / 0.92, 0, -0.07));
function fraTil(t) { // England til New York
    kartbunn(t); const a = toner(t), u = mykere(b(6) + 0.2, e(6) - 0.3, t); for (let i = 0; i < 900; i++) { const q = i / 900, [x, y, z] = RUTE(q); rute.sett(i, x, y, z); const k = (q < u ? 0.6 : 0) + 5 * Math.exp(-Math.pow((q - u) * 160, 2)); rute.farge(i, VARM[0] * k, VARM[1] * k, VARM[2] * k, q < u && u - q < 0.004 ? 0.7 : 0.32); } rute.ferdig();
    return { scene: scene('k1', kart.obj, kyst.obj, rute.obj), kam: { pos: [-16, 165, 122], se: [-16, 0, 4], fov: 42 }, vann: true, eks: 1.6, glod: 0.15, tekster: [{ s: 'England', p: [KP.southampton[0], 0, KP.southampton[1]], dx: 60, dy: 62, px: 50, al: a(b(6) + 0.2) }, { s: 'New York', p: [KP.newyork[0], 0, KP.newyork[1]], dx: -30, dy: 70, px: 50, al: a(b(6) + 1.6) }] };
}
const FELT = Array.from({ length: NF }, (_, i) => { const kol = 74, r = Math.floor(i / kol), k = i % kol; return [(k - 36.5) * 1.55 + (TILF[i][0] - 0.5) * 0.9, 0.9, -r * 2.6 + 30 + (TILF[i][1] - 0.5) * 1.4]; }), DOD = TILF.map((q, i) => [q[2] + q[3] * 0.0001, i]).sort((a, c) => a[0] - c[0]).reduce((m, [, i], n) => ((m[i] = n / NF), m), []);
function regnskap(t) { // 2200 lys: 1500 slukner, 700 blir igjen
    nullstill(); const a = toner(t), f = s(7) + 4.4, g = s(7) + 6.7, q = b(8); U.uBolge.value = 0.4; for (let i = 0; i < NF; i++) { const p = FELT[i], x = TILF[i], reddet = DOD[i] > 0.681, sl = f + DOD[i] * 2.6; folk.sett(i, p[0], p[1] + 0.06 * Math.sin(t + x[0] * 6), p[2]); const inn = myk(b(7) + x[3] * 0.6, b(7) + 1.1 + x[3] * 0.6, t); if (reddet) lys(i, inn * (0.8 + 0.4 * x[1]) * bland(1, 1.5, myk(g, g + 1, t)), 0.2); else { const d = myk(sl, sl + 1.1, t); folk.farge(i, bland(1.55, 0.4, d) * inn * bland(0.95, 0.10, d), bland(0.84, 0.6, d) * inn * bland(0.95, 0.10, d), bland(0.32, 1, d) * inn * bland(0.95, 0.10, d), 0.18); } } folk.ferdig(); const pos = [0, 34, 78]; stjerner.sett(0.7, pos, t);
    return { scene: scene('n2', folk.obj, stjerner.obj), kam: { pos, se: [0, 9, -8], fov: 45 }, vann: true, eks: 1.5, glod: 0.15, tekster: [{ s: 'Rundt 1500 døde', x: 560, y: 190, px: 84, c: '205,220,245', al: a(f, q) }, { s: 'Rundt 700 ble reddet', x: 1360, y: 190, px: 84, al: a(g, q) }, { s: 'Hvorfor døde så mange?', x: 960, y: 200, px: 104, al: a(s(8) + 0.9, b(9), 1.2) }] };
}
// ---------- 3: skipet, i kveldslys ----------
const banerobj = [0, 1, 2].map(() => new T.Mesh(N.lagBane().geometry, fast)); banerobj.forEach((o) => (o.frustumCulled = false)); const maal = M.lagPunkter(300);
function kveld(k = 0.9) { daggryLys(k); sett('uTopp', 0.075, 0.15, 0.30); sett('uHor', 0.60, 0.40, 0.29); U.uSkyer.value = 0.7; sett('uSkyFarge', 0.9, 0.50, 0.34); sett('uNokkel', 1.0, 0.64, 0.40); U.uNokkelDir.value.set(0.52, 0.42, 0.75).normalize(); sett('uAmb', 0.16, 0.20, 0.29); sett('uAmbNed', 0.12, 0.10, 0.10); sett('uSol', ...v3(0.6, 0.1, 0.8).normalize().toArray()); U.uTaake.value = 0.00022; sett('uVann', 0.005, 0.022, 0.036); }
function lengde(t) {
    nullstill(); kveld(); alle(0.55, 0.25); const a = toner(t), v = mykere(s(9) + 1.9, s(9) + 3.4, t), opp = mykere(b(10) - 0.2, b(10) + 1.8, t); settRoyk(t, 0.9, 5); U.uBolge.value = 0.7; sett('uRef', 0, 14, 0);
    for (let i = 0; i < 300; i++) { const q = i / 299; maal.sett(i, bland(-134.5, 134.5, q), 3.2, 24); const k = q <= v && v > 0 ? 1.1 * (1 - opp * 0.5) : 0; maal.farge(i, 1.5 * k, 1.25 * k, 0.9 * k, 0.42); } maal.ferdig(); banerobj.forEach((o, i) => { const n = myk(b(10) + 0.5 + i * 0.75, b(10) + 1.3 + i * 0.75, t); o.visible = n > 0; o.position.set(-134.5 + 52.5 + i * 105, bland(-1.2, 0.1, n), 78); });
    const pos = bland3([0, 20, 400], [18, 175, 370], opp); return { scene: scene('d1', skip.obj, royk.obj, maal.obj, ...banerobj), kam: { pos, se: bland3([0, 24, 0], [18, 0, 38], opp), fov: 46 }, vann: true, eks: 1.1, glod: 0.08, tekster: [{ s: '269 meter', p: [0, 0, 24], dy: bland(105, 24, opp), px: 92, al: a(s(9) + 2.2, b(10) + 0.2) }, { s: 'Nesten tre fotballbaner', x: 960, y: 170, px: 72, al: a(b(10) + 1.6, b(11)) }] };
}
function ombord(t) {
    nullstill(); kveld(); alle(0.8, 0.3); settRoyk(t, 0.9, 5); const a = toner(t), u = (t - b(11)) / (b(12) - b(11)); U.uSkum.value = 0.9; sett('uVannOff', t * 8, 0); U.uBolge.value = 0.9; const pos = [bland(205, 196, u), 11, bland(92, 90, u)]; const tell = (n, f, d) => Math.round(n * mykere(f, f + d, t)).toString();
    return { scene: scene('a', skip.obj, stjernerAv(), royk.obj), kam: { pos, se: [58, 23, 0], fov: 42 }, vann: true, eks: 1.1, glod: 0.08, tekster: [{ s: tell(2435, s(11) + 0.2, 1.8), x: 500, y: 215, px: 118, al: a(s(11) + 0.2, b(12)) }, { s: 'plasser til passasjerer', x: 500, y: 270, px: 40, al: a(s(11) + 0.2, b(12)) * 0.95 }, { s: 'rundt ' + tell(900, s(11) + 4.0, 1.2), x: 500, y: 395, px: 84, al: a(s(11) + 4, b(12)) }, { s: 'i mannskapet', x: 500, y: 444, px: 40, al: a(s(11) + 4, b(12)) * 0.95 }] };
}
const stjernerAv = () => (stjerner.sett(0), stjerner.obj);
const fyr = N.lagFyrrom();
function fyrrom(t) {
    nullstill(); settNatt(0); sett('uAmb', 0.02, 0.017, 0.018); sett('uAmbNed', 0.03, 0.016, 0.009); const u = (t - b(12)) / (b(13) - b(12)); const fl = (i) => 0.82 + 0.18 * Math.sin(t * 7.3 + i * 2.1) * Math.sin(t * 4.1 + i); U.uKraft.value = 0.92 + 0.08 * Math.sin(t * 9) * Math.sin(t * 5.3); [[2.6, 1.6, 0], [-2.6, 1.6, -7.2], [2.6, 1.6, -14.4], [-2.6, 1.6, -21.6], [2.6, 1.6, -28.8], [-2.6, 1.6, -1.6]].forEach((p, i) => lampe(i, p, [7.5 * fl(i), 2.9 * fl(i), 0.75 * fl(i)]));
    for (let i = 0; i < 400; i++) { const q = TILF[i], y = (q[1] * 7 + t * (0.3 + q[2] * 0.5)) % 7; stov.sett(i, (q[0] - 0.5) * 6 + Math.sin(t * 0.7 + i) * 0.2, y, 4 - q[3] * 36); const k = 0.05 * q[2] * (1 - y / 7); stov.farge(i, 1.6 * k, 0.7 * k, 0.2 * k, 0.018); } stov.ferdig();
    return { scene: scene('r1', fyr, stov.obj), kam: { pos: [bland(0.35, 0.2, u), 1.9, bland(8.2, 6.6, u)], se: [0, 2.35, -14], fov: 50 }, vann: false, himmel: false, eks: 1.5, glod: 0.2 };
}
// ---------- 4: klassene ----------
const lugar = N.lagLugarer();
function lugarer(t) {
    nullstill(); settNatt(0); const a = toner(t); const paa = [0, 1, 2].map((i) => bland(0.32, 1, myk(s(14 + i) - 0.6, s(14 + i) + 0.6, t) * (1 - myk(b(15 + i) - 0.2, b(15 + i) + 0.8, t))) * (t < s(14) - 0.6 ? 1 : 1)); const H = bland(1, 0, myk(s(14) - 0.8, s(14) + 0.4, t)); const k = paa.map((x) => Math.max(x, 0.8 * H)); if (t > b(16) + 0.8) k[2] = 1;
    sett('uAmb', 0.10, 0.092, 0.082); sett('uAmbNed', 0.055, 0.045, 0.036); U.uKraft.value = 0.8; lampe(0, [-0.6, 12.6, 0.3], [6.4 * k[0], 4.3 * k[0], 2.3 * k[0]]); lampe(1, [4.6, 11.2, 0.6], [3.4 * k[0], 1.9 * k[0], 0.8 * k[0]]); lampe(2, [-3.6, 7.9, 1.0], [3.0 * k[1], 2.6 * k[1], 2.0 * k[1]]); lampe(3, [3.6, 7.9, 1.0], [3.0 * k[1], 2.6 * k[1], 2.0 * k[1]]); lampe(4, [0, 2.8, 0.2], [3.5 * k[2], 2.3 * k[2], 1.2 * k[2]]); lampe(5, [0, 1.8, 4.5], [1.1 * k[2], 0.95 * k[2], 0.8 * k[2]]);
    const Y = [11.75, 6.75, 1.75], u1 = mykere(b(14) - 0.7, b(14) + 1.0, t), u2 = mykere(b(15) - 0.5, b(15) + 1.0, t), u3 = mykere(b(16) - 0.5, b(16) + 1.0, t), y = bland(bland(bland(6.75, Y[0], u1), Y[1], u2), Y[2], u3), z = bland(27, 12.2, u1); const T3 = ['Første klasse', 'Andre klasse', 'Tredje klasse'];
    const tk = T3.map((n, i) => ({ s: n, x: 960, y: 118, px: 66, al: a(s(14 + i) + 0.2, i < 2 ? b(15 + i) - 0.2 : b(17) - 0.1) })); T3.forEach((n, i) => tk.push({ s: n, p: [-6.9, Y[i], 2.6], just: 'right', dx: -34, dy: 14, px: 50, al: a(s(13) + 1.6 + i * 0.35, b(14) - 0.1, 0.6, 0.6) }));
    return { scene: scene('r2', lugar), kam: { pos: [0, y + 0.35, z], se: [0, y, 0], fov: 37 }, vann: false, himmel: false, eks: 1.75, glod: 0.1, tekster: tk };
}
const rekke = N.lagFolkerekke(31, 10), kai = N.lagKai();
function kaia(t) { // 31 født i Norge
    nullstill(); kveld(0.9); sett('uNokkel', 0.85, 0.50, 0.29); U.uNokkelDir.value.set(-0.6, 0.35, 0.72).normalize(); sett('uAmb', 0.15, 0.19, 0.28); skip.obj.position.set(-52, -5, -40); alle(1.0, 0.5); settRoyk(t, 0.5, 1); const u = (t - b(17)) / (b(18) - b(17)), a = toner(t); U.uTaake.value = 0.0008; [rekke.a, rekke.b].forEach((o) => o.position.set(0, 0.6, -1.2)); kai.position.set(0, 0.6, 0); lampe(0, [-9, 5, -3.2], [5, 3, 1.4]); lampe(1, [9.6, 5, -3.2], [5, 3, 1.4]);
    return { scene: scene('d2', kai, rekke.a, rekke.b, skip.obj, royk.obj), kam: { pos: [bland(-1.2, -0.6, u), 2.8, bland(12.4, 11.8, u)], se: [0, 2.95, -4], fov: 40 }, vann: true, eks: 1.15, glod: 0.1, tekster: [{ s: '31 født i Norge', x: 960, y: 985, px: 92, al: a(s(17) + 2.0, b(18)) }] };
}
const HAVNER = ['oslo', 'kristiansand', 'stavanger', 'bergen', 'trondheim'];
function utvandring(t) {
    kartbunn(t, 1.1); const f = s(18) + 3.2, a = toner(t); for (let i = 0; i < 2400; i++) { const q = TILF[i % NF], h = KP[HAVNER[i % 5]], sv = -0.10 - 0.16 * q[1]; const u = ((t - f) * 0.085 + q[0] * 1.0 + i * 0.00041) % 1, start = f + ((q[0] * 1.0 + i * 0.00041) % 1) * 3.4; const [x, y, z] = bue(h, [KP.newyork[0] + 8 * q[2], KP.newyork[1] - 6 * q[3]], klem(u), 7 * q[2], sv); strom.sett(i, x, y, z); const k = myk(start, start + 0.8, t) * Math.sin(klem(u) * Math.PI) ** 0.5 * (0.35 + q[3] * 0.5); strom.farge(i, VARM[0] * k, VARM[1] * k, VARM[2] * k, 0.26); } strom.ferdig();
    return { scene: scene('k2', kart.obj, kyst.obj, strom.obj), kam: { pos: [-14, 140, 112], se: [-14, 0, -16], fov: 46 }, vann: true, eks: 1.6, glod: 0.16, tekster: [{ s: 'Norge', p: [KP.oslo[0], 0, KP.oslo[1]], dx: 90, dy: 20, px: 54, al: a(s(18) + 0.4) }, { s: 'Amerika', p: [KP.newyork[0], 0, KP.newyork[1]], dx: -80, dy: 80, px: 54, al: a(f) }] };
}
// ---------- 5: rommene ----------
const RP = [[b(19), 81.4], [b(20), 85.5], [e(20), 89]];
function skott(t) {
    const a = toner(t); let x; const fi = s(21) + 2.6, tom = s(22);
    if (t < b(23)) { // tegningen: fire rom kan fylles
        x = G.rom(tempo(t, ...RP)); const n = new Float32Array(16).fill(-99), f = myk(fi, fi + 2.6, t) * (1 - myk(tom - 0.4, tom + 0.8, t)); if (f > 0) for (let i = 0; i < 4; i++) n[i] = bland(-10.6, -0.2, f); G.snittMat.uniforms.uNiv.value = n; G.snittMat.uniforms.uRenn.value = new Float32Array(16); G.snittMat.uniforms.uRift.value = 0; skip.obj.position.y = G.snitt.position.y = -0.35 * f; skip.obj.rotation.z = G.snitt.rotation.z = -0.004 * f;
        const nr = mykere(tom, tom + 2, t); const p0 = x.kam.pos, s0 = x.kam.se; const l = bland(0, 1, mykere(s(20), s(20) + 3, t)); x.kam = { pos: bland3(p0[2] > 300 ? p0 : p0, [70, 6, 128], nr), se: bland3(bland3(s0, [2, 3.5, 0], l * 0), [68, 3.5, 0], nr), fov: 30 };
        x.tekster = [{ s: '16 rom', p: [0, -11, 15], dy: 96, px: 78, al: a(s(20) + 1.6, b(21) + 1.2) }, { s: 'Fire fulle rom gikk bra', p: [84, -11, 15], dy: 96, px: 78, al: a(fi + 0.8, tom - 0.2) }];
        const pil = a(s(22) + 2.4, b(23)); if (pil > 0) x.tekster.push({ s: 'Veggene går ikke helt opp', p: [70, -11, 15], dy: 110, px: 70, al: pil });
    } else { x = G.rom(tempo(t, [b(23), 91.4], [b(24), 96.2], [s(24) + 4.6, 99.4], [e(24) + 1, 109])); if (t < b(24)) { const q = mykere(b(23), b(23) + 2.6, t); x.kam = { pos: bland3([70, 6, 128], [70, 2.2, 170], q), se: bland3([68, 3.5, 0], [68, 0.5, 0], q), fov: 30 }; } x.tekster = [{ s: 'Hull i flere enn fire rom', p: [96, -11, 15], dy: 120, px: 66, al: a(s(23) + 0.6, b(24)) }]; }
    return x;
}
// ---------- 6: livbåtene ----------
const BRYT = [[b(25), 109], [s(26) + 1.0, 111.2], [e(26), 116.6], [b(28), 119.5], [b(29), 124.6]];
function plasser(t) {
    const x = G.plasser(tempo(t, ...BRYT)), a = toner(t), n = Math.round(1178 * mykere(s(26) + 2.2, e(26) - 0.6, t)).toString(), v = b(29) - 0.1; x.tekster = [{ s: n, x: 330, y: 180, px: 120, al: a(s(26) + 2.2, v) }, { s: 'plasser i livbåtene', x: 330, y: 232, px: 38, al: a(s(26) + 2.2, v) * 0.95 }, { s: 'rundt 2200', x: 1560, y: 180, px: 120, c: '214,232,255', al: a(s(27) + 0.6, v) }, { s: 'mennesker om bord', x: 1560, y: 232, px: 38, c: '214,232,255', al: a(s(27) + 0.6, v) * 0.95 }]; return x;
}
const buss = N.lagBuss(), inne = N.lagBarn(buss.sete, { sitt: true, seed: 3 }), ute = N.lagBarn(Array.from({ length: 14 }, (_, i) => [-5.0 + (i % 7) * 1.42 + (i > 6 ? 0.6 : 0), 0, 3.5 + (i > 6 ? 1.15 : 0)]), { seed: 8, dreie: Math.PI }), plass = new T.Mesh(new T.PlaneGeometry(1, 1), fast); { const d = new M.Deler(); d.legg(new T.PlaneGeometry(700, 700, 60, 60).rotateX(-Math.PI / 2), [0.105, 0.105, 0.115], { mat: 4 }); for (let i = -14; i < 15; i++) d.boks(i * 6, 0.012, -4.2, 3, 0.02, 0.16, [0.6, 0.6, 0.56]); d.boks(0, 0.07, 2.35, 200, 0.14, 0.24, [0.30, 0.30, 0.31]); plass.geometry = d.mesh().geometry; plass.frustumCulled = false; }
function skolebuss(t) {
    nullstill(); kveld(0.95); U.uNokkelDir.value.set(-0.45, 0.62, 0.65).normalize(); sett('uAmb', 0.22, 0.25, 0.33); U.uTaake.value = 0.0028; inne.visible = true; ute.visible = true; const u = (t - b(29)) / (b(30) - b(29));
    return { scene: scene('d3', plass, buss.obj, inne, ute, fjell[2]), kam: { pos: [bland(-0.6, 0.0, u), bland(4.7, 4.5, u), 14.6], se: [0.3, 1.35, 0], fov: 41 }, vann: false, eks: 1.05, glod: 0.06, tekster: [{ s: 'Seter til bare halve klassen', x: 960, y: 170, px: 72, al: toner(t)(s(29) + 1.8, b(30)) }] };
}
const tau = (() => { const d = new M.Deler(); for (const x of [-3.4, 3.4]) d.ror([x, 0, 0], [x, 26, 0], 0.045, [0.35, 0.3, 0.22]); return d.mesh(); })();
function laaring(t) { // halvtom båt ned langs skutesida
    nullstill(); alle(1.25, 0.7); const u = (t - b(30)) / (b(31) - b(30)), y = bland(17.5, 9.5, u), bo = baater[0], v = new T.Vector3(); bo.visible = true; bo.position.set(36, y, 16.4); bo.rotation.set(0, 0, 0.02 * Math.sin(t * 1.1)); bo.updateMatrixWorld(true); tau.position.set(36, y + 0.6, 16.4); for (let i = 0; i < 65; i++) { v.set(...SETE[i]).applyMatrix4(bo.matrixWorld); folk.sett(i, v.x, v.y, v.z); (TILF[i + 70][0] < 0.43 ? lys(i, 1.05, 0.10) : folk.farge(i, 0, 0, 0, 1)); } slukkFolk(65);
    const pos = [bland(58, 56.5, u), 11.5, 38]; stjerner.sett(1, pos, t); sett('uNokkel', 0.02, 0.028, 0.042); for (let i = 0; i < 5; i++) lampe(i, [16 + i * 11, 17.4, 17.5], [5.5, 3, 1.2]); sett('uRef', 36, 10, 14); return { scene: scene('n3', skip.obj, stjerner.obj, bo, tau, folk.obj), kam: { pos, se: [36, 13.2, 13], fov: 42 }, vann: true, eks: 1.5, glod: 0.14 };
}
const brukt = (t, a1, n, m) => [{ s: `${n} av ${m}`, x: 400, y: 850, px: 120, al: a1 }, { s: 'plasser er i bruk', x: 400, y: 906, px: 40, al: a1 * 0.95 }];
const forste = (t) => ({ ...G.forste(tempo(t, [b(31), 126.0], [b(32), 131.9])), tekster: brukt(t, toner(t)(s(31) + 2.6, b(32)), 28, 65) });
const andre = (t) => { const x = G.forste(tempo(t, [b(32), 127.6], [b(33), 131.9]), 40, 12); x.kam = { pos: [-4.6, 3.3, 10.4], se: [-0.4, 0.6, 0], fov: 38 }; x.tekster = brukt(t, toner(t)(s(32) + 1.6, b(33)), 12, 40); return x; };
const ville = (t) => G.forste(tempo(t, [b(33), 131.2], [b(34), 145.6]));
// ---------- 7: forliset ----------
const synk1 = (t) => G.synker(tempo(t, [b(34), 146.6], [b(35), 151]));
function telegraf(t) { // nødsignalet
    const x = G.synker(tempo(t, [b(35), 151], [b(36), 153.4])); skip.obj.updateMatrixWorld(true); const m = new T.Vector3(3, 59, 0).applyMatrix4(skip.obj.matrixWorld); bolger.sett([m.x, m.y, m.z], (t - b(35)) * 0.30, 330, 0.62 * myk(s(35) + 1.6, s(35) + 2.8, t) * (1 - myk(b(36) - 0.8, b(36), t)));
    const a = toner(t); return { ...x, scene: scene('n4', ...x.scene.children.filter((o) => o !== bolger.obj), bolger.obj), tekster: [{ s: 'SOS', x: 960, y: 210, px: 104, sp: 26, al: a(s(35) + 2.2, b(36) - 0.3) }] };
}
const synk2 = (t) => { const x = G.synker(tempo(t, [b(36), 153.4], [e(36) - 2.2, 162.2], [e(36) + 2.6, 169.8])); x.tekster = [klokke(t, '02.20', s(36) + 0.4, e(36) + 2.4)]; return x; };
const vannet = (t) => { const x = G.vannet(tempo(t, [e(36) + 1.6, 169.6], [s(37), 173.2], [s(38) - 1, 189.5])); return x; };
// ---------- 8: redningen ----------
function carpathia(t) {
    nullstill(); const u = (t - s(38)) / 5; carp.position.set(bland(-120, -70, u), 0, -150); carp.rotation.set(0, -0.62, 0); carp.updateMatrixWorld(true); const v = new T.Vector3(); for (let i = 0; i < 120; i++) { v.set(-38 + ((i % 60) / 60) * 74, i < 60 ? 10.8 : 13.4, 9.2).applyMatrix4(carp.matrixWorld); carpLys.sett(i, v.x, v.y, v.z); carpLys.farge(i, 1.7, 0.95, 0.38, 0.5); } carpLys.ferdig(); const m = new T.Vector3(0, 44, 0).applyMatrix4(carp.matrixWorld); bolger.sett([m.x - 520, 30, m.z - 420], (t - s(38)) * 0.22, 900, 0.30 * (1 - myk(e(38) - 0.4, e(38) + 0.6, t))); const pos = [18, 5, 40]; stjerner.sett(1.2, pos, t); U.uBolge.value = 1.1; sett('uNokkel', 0.03, 0.042, 0.06); sett('uRef', -80, 14, -150); fast.uniforms.uFarge.value.setScalar(1);
    const p0 = new T.Vector3(2, 32, 0).applyMatrix4(carp.matrixWorld); for (let i = 0; i < 90; i++) { const a = (i + ((t * 1.1) % 1)) / 90, al = a * 40; spor.sett(i, p0.x - al * 3.4 + Math.sin(i * 2.1) * al * 0.1, p0.y + 7 + 20 * (1 - Math.exp(-al * 0.08)), p0.z + Math.cos(i * 1.7) * al * 0.1, 3 + al * 0.8, [0.006, 0.0065, 0.008], 0.3 * Math.pow(1 - a, 1.2) * myk(0, 0.04, a)); } spor.ferdig();
    return { scene: scene('n5', carp, carpLys.obj, stjerner.obj, spor.obj, bolger.obj), kam: { pos, se: [-62, 27, -130], fov: 42 }, vann: true, eks: 1.6, glod: 0.16, tekster: [{ s: 'Carpathia', x: 960, y: 190, px: 92, al: toner(t)(s(38) + 0.3, b(39)) }] };
}
const daggry = (t) => ({ ...G.daggry(tempo(t, [b(39), 225.2], [b(41), 236.5])), tekster: [klokke(t, '04.10', s(39) + 3, s(40) + 3.4), klokke(t, '08.30', s(40) + 4.1, b(41))] });
function berget(t) { // én båt tett på i morgenlys; så tomt hav
    const x = G.daggry(236); const u = (t - b(41)) / 9.5; U.uTid.value = t; x.kam = { pos: [bland(1.5, 1.2, u), 2.6, bland(-1.4, -1.0, u)], se: [1.6, 1.5, -13], fov: 44 }; return x;
}
// ---------- 9: hvem overlevde ----------
const HOY = 23; function lagSoyler(gr, gap = 7) { const br = gr.map((k) => Math.ceil(k.t / HOY)); let x = -(br.reduce((p, q) => p + q) + gap * (gr.length - 1)) / 2; const P = []; gr.forEach((k, j) => { k.x0 = x; k.x1 = x + br[j] - 1; for (let i = 0; i < k.t; i++) P.push([x + Math.floor(i / HOY), 1.6 + (i % HOY), 0, j, i < k.r]); x += br[j] + gap; }); return P; }
const KL = [{ n: 'Første klasse', r: 202, t: 322, fra: s(43) + 0.6 }, { n: 'Andre klasse', r: 115, t: 277, fra: s(44) + 0.3 }, { n: 'Tredje klasse', r: 176, t: 709, fra: s(45) + 0.5 }, { n: 'Mannskapet', r: 210, t: 898, fra: s(46) + 0.1 }], KLP = lagSoyler(KL, 11);
const PAR = [{ n: 'Kvinner i første klasse', r: 139, t: 144, fra: s(47) + 2.6 }, { n: 'Menn i tredje klasse', r: 55, t: 454, fra: s(47) + 8.0 }], PARP = lagSoyler(PAR, 14);
function soyler(t, gr, P, kam, inn0) {
    nullstill(); const T_ = [], a = toner(t); for (let i = 0; i < NF; i++) { const p = P[i]; if (!p) { folk.farge(i, 0, 0, 0, 1); continue; } const K = gr[p[3]], q = TILF[i], st = K.fra + q[0] * 0.7, u = mykere(st - 0.2, st + 1.7, t), fr = [p[0] * 1.1 + (q[1] - 0.5) * 34, 0.7, -40 - q[2] * 130]; folk.sett(i, bland(fr[0], p[0], u), bland(fr[1], p[1], u) + Math.sin(u * 3.14) * 3 * q[3], bland(fr[2], p[2], u)); const inn = inn0 * 0.5; if (p[4]) lys(i, bland(inn, 1, u) * (0.85 + 0.3 * q[3]) * (1 + 0.05 * Math.sin(t * 2.4 + i)), 0.26); else lys(i, bland(inn * 0.5, 0.17, u), 0.24, KALD); } folk.ferdig(); stjerner.sett(0.3, kam.pos, t); U.uBolge.value = 0.4; sett('uRef', kam.se[0], 14, 0);
    gr.forEach((K) => { const al = a(K.fra + 1.0), f = kam.liten ?? 1; T_.push({ s: K.n, p: [(K.x0 + K.x1) / 2, 1.6 + HOY + 1.2, 0], dy: -56 * f, px: 56 * f, al }, { s: `${K.r} av ${K.t} reddet`, p: [(K.x0 + K.x1) / 2, 1.6 + HOY + 1.2, 0], dy: -8, px: 42 * f, al: al * 0.95 }); });
    return { scene: scene('n6', folk.obj, stjerner.obj), kam: { ...kam, fov: 38 }, vann: true, eks: 1.5, glod: 0.15, tekster: T_ };
}
function klasser(t) { const m = (j) => (KL[j].x0 + KL[j].x1) / 2, a = mykere(b(44) - 0.4, b(44) + 1.4, t), c = mykere(b(45) - 0.4, b(45) + 1.6, t), d = mykere(b(46) - 0.4, b(46) + 1.4, t); const x = bland(bland(bland(m(0) + 4, (KL[0].x0 + KL[1].x1) / 2, a), (KL[0].x0 + KL[2].x1) / 2, c), 0, d), z = bland(bland(bland(62, 74, a), 108, c), 134, d); return soyler(t, KL, KLP, { pos: [x * 0.96, bland(8, 11, d), z], se: [x, bland(13, 12.6, d), 0], liten: bland(bland(1, 0.9, c), 0.8, d) }, myk(b(42), b(42) + 2, t)); }
const sammenlign = (t) => soyler(t, PAR, PARP, { pos: [0, 9, 82], se: [0, 13, 0] }, 1.7);
const rekke2 = N.lagFolkerekke(31, 10, 5);
function norske(t) { // de 31: ti lys igjen
    nullstill(); const f = s(48) + 3.6, d = myk(f + 0.5, f + 1.8, t), inn = myk(b(48), b(48) + 1.2, t); sett('uNokkel', 0.10, 0.12, 0.17); U.uNokkelDir.value.set(-0.4, 0.5, 0.75).normalize(); sett('uAmb', 0.045, 0.058, 0.082); [rekke2.a, rekke2.b].forEach((o) => o.position.set(0, 0.02, 0)); rekke2.pos.forEach(([x, y, z, ti], i) => { folk.sett(i, x, y - 0.12, z + 0.30); if (ti) lys(i, inn * bland(0.75, 1.5, d), bland(0.075, 0.12, d)); else folk.farge(i, bland(1.55, 0.35, d) * bland(0.75, 0.02, d) * inn, bland(0.84, 0.6, d) * bland(0.75, 0.02, d) * inn, bland(0.32, 1, d) * bland(0.75, 0.02, d) * inn, 0.075); }); slukkFolk(31); const pos = [0, 2.6, 11.4]; stjerner.sett(0.8, pos, t); U.uBolge.value = 0.10; sett('uRef', 0, 1, 0); lampe(0, [0, 5, 6], bland3([13, 7.8, 3.8], [6, 4.6, 3.8], d)); const a = toner(t);
    return { scene: scene('n7', rekke2.a, rekke2.b, folk.obj, stjerner.obj), kam: { pos, se: [0, 2.0, 0], fov: 42 }, vann: true, eks: 1.5, glod: 0.16, tekster: [{ s: '10 overlevde', x: 640, y: 190, px: 88, al: a(f, b(49)) }, { s: '21 omkom', x: 1280, y: 190, px: 88, c: '205,220,245', al: a(f + 1.1, b(49)) }] };
}
function sov(t) { // høyt oppe, langt nede
    nullstill(); const f = s(49) + 0.8, u = myk(f, f + 3.2, t); skip.settLys((i, v) => { const y = v.pos[1], hoy = myk(6.5, 15.5, y); return bland(1, bland(0.05, 1.15, hoy), u); }, 1.5, 0.9); const pos = [70, 13, 104]; stjerner.sett(1, pos, t); U.uBolge.value = 0.6; sett('uNokkel', 0.018, 0.026, 0.04); sett('uRef', 20, 10, 12); const a = toner(t);
    return { scene: scene('n8', skip.obj, stjerner.obj), kam: { pos, se: [20, 11.5, 0], fov: 38 }, vann: true, eks: 1.6, glod: 0.15, tekster: [] };
}
// ---------- 10: nye regler ----------
function sjokk(t) { // nyheten går over havet
    kartbunn(t, 1.0, 1.0 + 5 * myk(b(50) + 1.4, b(50) + 3.6, t)); const p = KP.titanic; bolger.sett([p[0], 0, p[1]], (t - b(50)) * 0.26, 210, 0.75); lys(0, 4, 0.8); folk.sett(0, p[0], 1.5, p[1]); slukkFolk(1);
    return { scene: scene('k3', kart.obj, kyst.obj, bolger.obj, folk.obj), kam: { pos: [-20, 165, 128], se: [-20, 0, 2], fov: 44 }, vann: true, eks: 1.6, glod: 0.15, tekster: [] };
}
const BN = 35, KAPN = Array.from({ length: BN }, (_, i) => Math.floor(NF / BN) + (i < NF % BN ? 1 : 0)), RISTN = Array.from({ length: BN }, (_, i) => { const r = Math.floor(i / 12), k = i % 12, n = r === 2 ? 11 : 12; return [(k - (n - 1) / 2) * 11.6, 0, 14 - r * 15]; }), flere = Array.from({ length: BN }, () => { const m = new T.Mesh(G.baat.geometry, fast); m.frustumCulled = false; return m; }), PN = []; KAPN.forEach((n, j) => M.seter(n).forEach((q) => PN.push([RISTN[j][0] + q[0], q[1], RISTN[j][2] + q[2], j])));
function tilAlle(t) {
    nullstill(); const f = s(51) + 0.4; flere.forEach((o, i) => { o.position.set(RISTN[i][0], 0, RISTN[i][2]); o.rotation.set(0, 0, 0.012 * Math.sin(t * 0.8 + i)); }); for (let i = 0; i < NF; i++) { const p = PN[i], q = TILF[i], st = f + (p[3] / BN) * 1.3 + q[0] * 0.5, u = mykere(st, st + 1.3, t); folk.sett(i, bland(p[0] * 1.1 + (q[1] - 0.5) * 20, p[0], u), bland(1, p[1], u) + Math.sin(u * 3.14) * 6, bland(-55 - q[2] * 70, p[2], u)); lys(i, (0.75 + q[3] * 0.5) * myk(b(51) - 0.4, b(51) + 0.6, t), 0.17); } folk.ferdig(); for (let i = 0; i < 6; i++) lampe(i, [(i - 2.5) * 24, 7, 0], [3, 1.6, 0.65]); sett('uNokkel', 0.04, 0.052, 0.07); const pos = [0, 27, 88]; stjerner.sett(0.8, pos, t); U.uBolge.value = 0.35; sett('uRef', 0, 1, 0);
    return { scene: scene('n9', folk.obj, stjerner.obj, ...flere), kam: { pos, se: [0, 5, 0], fov: 50 }, vann: true, eks: 1.5, glod: 0.14, tekster: [{ s: 'Livbåtplass til alle', x: 960, y: 180, px: 92, al: toner(t)(s(51) + 1.4, b(52)) }] };
}
function dognet(t) { // natt blir dag, radioen er på
    nullstill(); const u = (t - b(52)) / (b(53) - b(52)), dag = myk(0.35, 0.85, u), v = new T.Vector3(); const nk = ['uTopp', 'uHor', 'uBand', 'uNokkel', 'uAmb', 'uAmbNed', 'uVann'], natt = nk.map((k) => U[k].value.clone()), mel = U.uMelk.value; daggryLys(0.85 * dag * dag); nk.forEach((k, i) => U[k].value.addScaledVector(natt[i], 1 - dag)); U.uMelk.value = mel * (1 - dag); U.uSkyer.value = 0.85 * dag; sett('uSol', ...v3(-0.35, bland(-0.02, 0.09, dag), -0.9).normalize().toArray()); carp.position.set(-10, 0, -120); carp.rotation.set(0, -0.5, 0); carp.updateMatrixWorld(true); for (let i = 0; i < 120; i++) { v.set(-38 + ((i % 60) / 60) * 74, i < 60 ? 10.8 : 13.4, 9.2).applyMatrix4(carp.matrixWorld); carpLys.sett(i, v.x, v.y, v.z); const k = bland(1.2, 0.5, dag); carpLys.farge(i, 1.7 * k, 0.95 * k, 0.38 * k, 0.4); } carpLys.ferdig(); v.set(31, 46, 0).applyMatrix4(carp.matrixWorld); bolger.sett([v.x, v.y, v.z], (t - b(52)) * 0.36, 210, bland(0.5, 1.3, dag), [1, 0.72, 0.42]); const pos = [0, 7, 34]; stjerner.sett(1.2 * (1 - myk(0.1, 0.55, u)), pos, t); sett('uRef', -10, 14, -120); U.uBolge.value = 0.7; const h = Math.floor(24 * klem((t - s(52)) / (e(52) - s(52) - 0.8))); 
    return { scene: scene('n10', carp, carpLys.obj, stjerner.obj, bolger.obj), kam: { pos, se: [-8, 32, -120], fov: 45 }, vann: true, eks: 1.4, glod: 0.12, tekster: [{ s: `${String(h).padStart(2, '0')}.00`, x: 1770, y: 118, px: 64, just: 'right', sp: 4, al: toner(t)(s(52) + 0.1, b(53) - 0.1) }, { s: 'Radio hele døgnet', x: 640, y: 170, px: 84, al: toner(t)(s(52) + 1.2, b(53)) }] };
}
function patrulje(t) {
    nullstill(); const u = (t - b(53)) / (b(54) - b(53)); daggryLys(0.8); sett('uTopp', 0.05, 0.12, 0.25); sett('uSol', ...v3(0.5, 0.06, -0.85).normalize().toArray()); U.uNokkelDir.value.set(0.75, 0.3, 0.3).normalize(); sett('uNokkel', 0.85, 0.52, 0.33); berg.position.set(34, 0, -120); berg.scale.set(1.25, 1.35, 1.2); berg.rotation.y = 0.8; carp.position.set(bland(-120, -92, u), 0, -250); carp.rotation.set(0, -0.15, 0); spor.obj.visible = true; for (let i = 0; i < 90; i++) spor.sett(i, 0, -50, 0, 1, [0, 0, 0], 0); spor.ferdig(); smaaberg.forEach((o, i) => { o.position.set([-420, 380, 210][i], 0, [-900, -760, -1200][i]); o.scale.setScalar([1.6, 1.3, 2.2][i]); }); const pos = [-6, 8, 32]; sett('uRef', 30, 15, -120); U.uBolge.value = 0.8;
    return { scene: scene('d5', berg, carp, ...smaaberg), kam: { pos, se: [2, 19, -120], fov: 45 }, vann: true, eks: 1.2, glod: 0.1, tekster: [{ s: 'Ispatrulje', x: 560, y: 190, px: 92, al: toner(t)(s(53) + 0.6, b(54)) }] };
}
const LANDP = [[79, -18], [84, -62], [74, -7], [92, -22], [98, -47], [98, 14], [66, -9], [-116, 10], [-104, -12], [62, 6], [120, -12], [112, -40]];
const PARL = []; for (let i = 0; i < LANDP.length; i++) for (let j = i + 1; j < LANDP.length; j++) if ((i * 7 + j * 3) % 3 !== 0) PARL.push([i, j]);
function solas(t) { // land blir enige
    kartbunn(t, 1.0, 1.8); const f = s(54) + 0.6, a = toner(t); let n = 0; LANDP.forEach((p, i) => { folk.sett(n, p[0], 2, p[1]); lys(n++, 3.2 * myk(f + i * 0.14, f + i * 0.14 + 0.6, t), 0.75); }); slukkFolk(n); const per = Math.floor(2400 / PARL.length); for (let i = 0; i < 2400; i++) { const c = Math.floor(i / per), q = (i % per) / per; if (c >= PARL.length) { strom.farge(i, 0, 0, 0, 1); continue; } const [A, B] = PARL[c].map((k) => LANDP[k]), p = bue(A, B, q, Math.hypot(A[0] - B[0], A[1] - B[1]) * 0.16); strom.sett(i, ...p); const k = 0.34 * myk(0, 0.05, mykere(f + 1.4 + c * 0.03, f + 3.4 + c * 0.03, t) - q); strom.farge(i, VARM[0] * k, VARM[1] * k, VARM[2] * k, 0.22); } strom.ferdig();
    return { scene: scene('k4', kart.obj, kyst.obj, folk.obj, strom.obj), kam: { pos: [-2, 160, 132], se: [-2, 0, -8], fov: 44 }, vann: true, eks: 1.6, glod: 0.16, tekster: [{ s: 'SOLAS', x: 960, y: 860, px: 120, sp: 18, al: a(s(54) + 3.2, b(55)) }, { s: 'sikkerhet til sjøs, siden 1914', x: 960, y: 925, px: 46, al: a(s(54) + 3.6, b(55)) }] };
}
const fjorden = (t) => { const x = G.fjorden(tempo(t, [b(55), 241.5], [b(56), 256.5])); x.tekster = []; return x; };
// ---------- 11: vraket ----------
const bunn = N.lagHavbunn(), topp = N.lagTopp(246.9), flatbunn = N.lagHavbunn(2600, 200);
function vrak(t, nr = 0) {
    nullstill(); const f = nr ? b(58) : b(56), u = (t - f) / 6; sett('uTopp', 0.0006, 0.003, 0.0055); sett('uHor', 0.0010, 0.0055, 0.0085); sett('uBand', 0, 0, 0); U.uMelk.value = 0; U.uTaake.value = 0.0105; sett('uAmb', 0.006, 0.026, 0.036); sett('uAmbNed', 0.002, 0.007, 0.01); sett('uNokkel', 0.010, 0.05, 0.065); U.uNokkelDir.value.set(-0.1, 1, 0.25).normalize(); fast.uniforms.uKutt.value = 18; fast.uniforms.uVrak.value = 1; skip.settLys(() => 0); skip.glo.visible = false; skip.obj.position.set(0, 3.4, 0); skip.obj.rotation.set(0.05, 0, 0.03);
    const pos = nr ? [bland(150, 146, u), 34, bland(56, 54, u)] : [bland(180, 175, u), bland(15, 16, u), bland(46, 44, u)]; const l = nr ? 900 : 620; lampe(0, [pos[0] - 14, pos[1] + 14, pos[2] - 10], [l * 0.85, l, l * 0.9]); lampe(1, [96, 40, 26], [420, 520, 480]); lampe(2, [146, 26, 6], [150, 200, 190]); for (let i = 0; i < 400; i++) { const q = TILF[i]; stov.sett(i, 60 + q[0] * 130, (q[1] * 45 - t * 0.12 * (0.5 + q[2]) + 90) % 45, -20 + q[2] * 80); const k = 0.05 * q[3]; stov.farge(i, k * 0.7, k, k, 0.045); } stov.ferdig();
    return { scene: scene('u1', skip.obj, bunn2(), stov.obj), kam: { pos, se: nr ? [88, 12, 0] : [108, 13, 0], fov: 46 }, vann: false, eks: 1.7, glod: 0.14, tekster: nr ? [] : [{ s: '3800 meters dyp', x: 1400, y: 190, px: 84, c: '222,240,250', al: toner(t)(s(56) + 2.4, b(57)) }] };
}
const bunn2 = () => ((bunn.position.set(90, 0, 0)), bunn);
const dybde = new T.Mesh(new T.PlaneGeometry(5000, 2400), new T.ShaderMaterial({ uniforms: { uTid: U.uTid }, depthWrite: false, vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: `varying vec3 vW;uniform float uTid;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float y=vW.y,d=(380.-y)/380.;vec3 c;if(d<0.)c=mix(vec3(.50,.33,.24),vec3(.12,.18,.30),clamp(-d*2.2,0.,1.));else{c=mix(vec3(.018,.15,.21),vec3(.0012,.008,.016),1.-exp(-d*3.4));float s=n(vec2(vW.x*.011-y*.004,uTid*.1))*n(vec2(vW.x*.03-y*.008,uTid*.15+4.));c+=vec3(.03,.13,.16)*pow(s*1.9,3.)*exp(-d*3.);c+=vec3(.2,.5,.55)*exp(-d*190.)*.6;}gl_FragColor=vec4(c,1.);}` })); dybde.position.set(0, 0, 0); dybde.frustumCulled = false; dybde.renderOrder = -2; const strek = M.lagPunkter(400);
function dypet(t) { // fjellet på havbunnen
    nullstill(); const f = s(57), opp = mykere(f + 1.2, f + 4.0, t), a = toner(t); sett('uTopp', 0.0015, 0.010, 0.018); sett('uHor', 0.0015, 0.010, 0.018); sett('uBand', 0, 0, 0); U.uMelk.value = 0; U.uTaake.value = 0.0006; sett('uAmb', 0.012, 0.05, 0.075); sett('uAmbNed', 0.004, 0.014, 0.02); sett('uNokkel', 0.13, 0.36, 0.42); U.uNokkelDir.value.set(-0.62, 0.62, 0.45).normalize(); topp.position.set(40, bland(-262, 0, opp), 0); flatbunn.position.set(0, 0, 0); const v = myk(f + 5.2, f + 7.2, t); for (let i = 0; i < 400; i++) { const q = i / 399; strek.sett(i, 40, bland(247, 380, q), 0); const k = q < v && i % 6 < 3 ? 0.9 : 0; strek.farge(i, 1.3 * k, 1.2 * k, 1 * k, 1.0); } strek.ferdig();
    return { scene: scene('u2', dybde, flatbunn, topp, strek.obj), kam: { pos: [0, 196, 640], se: [0, 196, 0], fov: 41 }, vann: false, himmel: true, eks: 1.35, glod: 0.08, tekster: [{ s: 'Havoverflaten', x: 250, y: 0, p: [-330, 380, 0], dy: 56, px: 46, al: a(b(57) + 0.6, b(58)) }, { s: 'Galdhøpiggen', p: [40, 247, 0], dx: -210, dy: 24, just: 'right', px: 60, al: a(f + 3.2, b(58)) }, { s: '2469 meter', p: [40, 247, 0], dx: -210, dy: 74, just: 'right', px: 42, al: a(f + 3.4, b(58)) }, { s: 'over 1000 meter vann', p: [40, 316, 0], dx: 40, dy: 14, just: 'left', px: 54, al: a(f + 6, b(58)) }] };
}
// ---------- 12: lærdommen ----------
function moderne(t) { nullstill(); alle(1.4, 0.8); settRoyk(t, 0.8, 2); const u = (t - b(59)) / 9; const pos = [bland(118, 112, u), 24, 46]; stjerner.sett(1.1, pos, t); sett('uNokkel', 0.03, 0.042, 0.062); for (let i = 0; i < 6; i++) lampe(i, [12 + i * 10, 21, 16], [4.2, 2.3, 0.95]); sett('uRef', 20, 12, 10); return { scene: scene('a', skip.obj, stjerner.obj, royk.obj), kam: { pos, se: [40, 24.5, 5], fov: 40 }, vann: true, eks: 1.55, glod: 0.15 }; }
function verst(t) { nullstill(); alle(1.5, 1.2); settRoyk(t, 0.8); skip.obj.rotation.y = 0.0; const u = (t - b(60)) / 8, a = toner(t); const pos = [bland(-262, -270, u), 10, 26]; stjerner.sett(1.35, pos, t); U.uMelk.value = 0.011; U.uSkum.value = 1; sett('uVannOff', t * 10, 0); sett('uRef', -134, 10, 0); return { scene: scene('a', skip.obj, stjerner.obj, royk.obj), kam: { pos, se: [-60, 36, -4], fov: 46 }, vann: true, eks: 1.55, glod: 0.15, tekster: [{ s: 'Hva om det verste skjer?', x: 960, y: 190, px: 96, al: a(s(60) + 5.2, b(61), 1) }] }; }
function samme(t) { const x = G.stille(tempo(t, [b(61), 75], [b(62), 81.4])); const u = (t - b(61)) / 7; x.kam = { pos: [bland(-480, -474, u), 20, 60], se: [-130, 42, -60], fov: 40 }; berg.position.set(-296, 0, -52); berg.scale.setScalar(1.35); sett('uNokkel', 0.035, 0.05, 0.075); U.uNokkelDir.value.set(-0.8, 0.45, 0.4).normalize(); return x; }
function sist(t) { // sju hundre lys, så ett
    nullstill(); const f = s(62), a = toner(t), g = e(62) + 0.4; for (let i = 0; i < NF; i++) { const p = FELT[i], q = TILF[i], en = i === 1072, r = DOD[i] > 0.681 || en; folk.sett(i, p[0] * (en ? 1 - myk(g, g + 3, t) : 1), p[1] + 0.06 * Math.sin(t + q[0] * 6), p[2]); const inn = myk(b(62) - 0.4, b(62) + 0.8, t); if (!r) { lys(i, 0.10 * inn * (1 - myk(g, g + 1.5, t)), 0.18, KALD); continue; } const ut = en ? 1 - myk(SLUTT - 1.7, SLUTT - 0.6, t) : 1 - myk(g + DOD[i] * 1.2 - 0.6, g + 0.8 + DOD[i] * 1.2, t); lys(i, inn * (en ? 1.5 : 0.8 + 0.5 * q[1]) * ut, en ? 0.26 : 0.2); } folk.ferdig(); const pos = [0, 26, 74]; stjerner.sett(0.8, pos, t); U.uBolge.value = 0.35; const v = g;
    const S_ = [['regler', 3.3], ['plassering', 4.05], ['penger', 5.0]]; const K = ['Etter artikkelen «Titanic: Skipet som ikke kunne synke»', 'Kilder: British Wreck Commissioner (1912) · Store norske leksikon · Encyclopaedia Britannica', 'Tegningene er forenklet. Tallene er fra artikkelen.', 'bok.haaland.de'];
    return { scene: scene('n2', folk.obj, stjerner.obj), kam: { pos, se: [0, 8, -8], fov: 45 }, vann: true, eks: 1.5, glod: 0.16, tekster: [...S_.map(([w, d], i) => ({ s: w, x: [520, 960, 1400][i], y: 220, px: 100, al: a(f + d, v + 0.6) })), ...K.map((w, i) => ({ s: w, x: 960, y: 200 + i * 56, px: i ? 34 : 44, al: a(v + 1.8, SLUTT - 1.2, 1) * (i ? 0.8 : 1) }))] };
}

export const KLIPP = [
    [0, hav], [b(1), langs, 1.0], [b(2), utkikk, 0.6], [b(3), skrap], [b(4), stille, 0.8], [s(5) - 1.9, tittel, 1.2], [b(6), fraTil, 0.9], [b(7), regnskap, 0.9],
    [b(9), lengde, 1.2], [b(11), ombord, 0.8], [b(12), fyrrom, 0.6], [b(13), lugarer, 0.9], [b(17), kaia, 0.9], [b(18), utvandring, 1.0], [b(19), skott, 1.0],
    [b(25), plasser, 1.0], [b(29), skolebuss, 0.8], [b(30), laaring, 0.8], [b(31), forste, 0.6], [b(32), andre, 0.6], [b(33), ville, 0.7],
    [b(34), synk1, 0.9], [b(35), telegraf], [b(36), synk2], [e(36) + 2.1, vannet, 1.4], [s(38) - 0.9, carpathia, 1.6], [b(39), daggry, 1.4], [b(41), berget, 1.0],
    [b(42), klasser, 1.2], [b(47), sammenlign, 1.0], [b(48), norske, 1.0], [b(49), sov, 1.0],
    [b(50), sjokk, 1.0], [b(51), tilAlle, 0.8], [b(52), dognet, 0.8], [b(53), patrulje, 0.8], [b(54), solas, 0.8], [b(55), fjorden, 1.0],
    [b(56), (t) => vrak(t), 1.4], [b(57), dypet, 0.9], [b(58), (t) => vrak(t, 1), 0.9], [b(59) - 0.3, moderne, 1.4], [b(60), verst, 0.9], [b(61), samme, 0.9], [b(62), sist, 1.2],
];
