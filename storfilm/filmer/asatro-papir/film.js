// Åsatru som utbrettsbok. Manuset er rutinens eget (replikk 0-5 og 13-18). Tidene kommer fra den innspilte stemmen.
import { LUKKER, myk, mykere, klem, bland, bland3 } from '../../motor/kjerne.js';
import { Bok, Oppslag, lagBord, foerBilde, sprett, LYS } from '../../motor/papir.js';
import { gruppe, lastSkrift } from '../../motor/papirtegning.js';
import { T as D, TITTEL } from './tegninger.js';
const TL = await (await fetch('/filmer/asatro-papir/data/tidslinje.json')).json(), R = TL.replikker, s = (i) => R[i].start, e = (i) => R[i].slutt;
export const SLUTT = TL.slutt; LUKKER.v = 0.3;
await lastSkrift();
const speil = (t) => ({ ...t, svg: gruppe(t.svg, { sx: -1, sy: 1 }), boks: [-t.boks[2], t.boks[1], -t.boks[0], t.boks[3]] });
const [O1, O2, O3, O4] = ['treet', 'tittel', 'gudene', 'blotet'].map((n) => new Oppslag(n));
/** Klipp ut en tegning. sk er størrelsen i boka, og oppløsningen følger med. */
const lag = async (opp, navn, x, z, { sk = 1, ppu = 135, sp = 0, forelder = null, ...o } = {}) => { let t = D[navn](); if (sp) t = speil(t); const k = await opp.klippUt(gruppe(t.svg, { sx: sk }), t.boks.map((v) => v * sk), { x, z, ppu, forelder, kant: 8, ...(t.o ?? {}), ...o }); k.sx = sk; return k; };

// ---------- oppslag 1: treet ----------
await O1.trykk(D.side1().svg);
const himmel = await lag(O1, 'himmel', 0, -5.9, { ppu: 95, lag: 6 });
const sol = await lag(O1, 'sol', -8.3, 9.6, { sk: 0.86, forelder: himmel, dz: -0.25 }), mane = await lag(O1, 'mane', 8.3, 9.6, { sk: 0.95, forelder: himmel, dz: -0.25 });
const stamme = await lag(O1, 'stamme', 0, -2.7, { sk: 0.92, lag: 4 });
const GREIN = [['greinD', 0.25, 5.5, 0, 0.3], ['greinD', -0.25, 5.5, 1, 0.3], ['greinB', 0.3, 4.6, 0, -0.32], ['greinB', -0.3, 4.6, 1, -0.32], ['greinC', 0.2, 6.6, 0, -0.18], ['greinC', -0.2, 6.6, 1, -0.18], ['greinA', 0.06, 5.55, 0, 0.64], ['greinA', -0.06, 5.6, 1, 0.5]];
const greiner = []; for (const [n, x, y, sp, dz] of GREIN) { const k = await lag(O1, n, x, y, { sk: 0.92, sp, forelder: stamme, dz, ppu: 125, kant: 6 }); k.m = sp ? -1 : 1; greiner.push(k); }
const krone = await lag(O1, 'krone', 0, 7.6, { sk: 0.98, forelder: stamme, dz: 0.8, ppu: 125, kant: 6 }), ekorn = await lag(O1, 'ekorn', 0.62, 1.8, { sk: 0.62, forelder: stamme, dz: 0.22, ppu: 180 });
const skyer = [await lag(O1, 'skyLys', -8.0, 6.6, { sk: 0.7, forelder: himmel, dz: 0.9 }), await lag(O1, 'skyLys2', 8.1, 6.2, { sk: 0.7, forelder: himmel, dz: 0.9 })];
const navn = await lag(O1, 'navn', 0, 0.9, { sk: 0.98, ppu: 170, lag: 3 });
const hus = await lag(O1, 'langhus', -5.0, 0.2, { sk: 0.92, lag: 3 }), hus2 = await lag(O1, 'hus2', 6.0, -0.4, { sk: 0.98, lag: 3 }), hjort = await lag(O1, 'hjort', 2.9, 0.4, { sk: 0.62, lag: 3 });
const mann = await lag(O1, 'mann', -2.2, 2.0, { sk: 0.44, ppu: 190, lag: 2 }), kvinne = await lag(O1, 'kvinne', -0.55, 2.3, { sk: 0.43, ppu: 190, lag: 2 }), barn = await lag(O1, 'barn', 0.9, 2.5, { sk: 0.31, ppu: 210, lag: 2 });
const bA = await lag(O1, 'bolgeA', 0, 4.35, { lag: 1 }), skip1 = await lag(O1, 'skip', 6.6, 4.9, { sk: 0.46, ppu: 190, lag: 1 }), bB = await lag(O1, 'bolgeB', 0, 5.4, { lag: 0 });

// ---------- oppslag 2: tittelen ----------
await O2.trykk(D.side2().svg);
const portal = await lag(O2, 'portal', 0, -5.2, { ppu: 105, lag: 5, sk: 1.06 });
const bokst = []; { const g = 0.2, sk = 1.12, br = TITTEL.map((_, i) => (D['bokstav' + i]().w / 100) * sk), tot = br.reduce((a, b) => a + b + g, -g); let x = -tot / 2; for (let i = 0; i < 6; i++) { bokst.push(await lag(O2, 'bokstav' + i, x + br[i] / 2, 5.15, { sk, forelder: portal, dz: 0.45, tykk: 0.16, kant: 7 })); x += br[i] + g; } }
const under = await lag(O2, 'undertittel', 0, 4.0, { sk: 1.12, forelder: portal, dz: 0.62, ppu: 160 });
const smaa = [['odin', -5.6, -0.6, 0.6], ['tor', -7.35, 0.3, 0.58], ['froy', -3.9, 0.3, 0.57]], guder2 = []; for (const [n, x, z, sk] of smaa) guder2.push(await lag(O2, n, x, z, { sk, ppu: 170, lag: z < 0 ? 4 : 3 }));
const gArm = [await lag(O2, 'odinArm', -0.92 * 0.6, 4.24 * 0.6, { sk: 0.6, forelder: guder2[0], dz: 0.12, ppu: 170 }), await lag(O2, 'torArm', -1.18 * 0.58, 4.24 * 0.58, { sk: 0.58, forelder: guder2[1], dz: 0.12, ppu: 170 }), await lag(O2, 'froyArm', 0.92 * 0.57, 4.24 * 0.57, { sk: 0.57, forelder: guder2[2], dz: 0.12, ppu: 170 })];
const jotun = await lag(O2, 'jotun', 0.3, 1.0, { sk: 0.58, ppu: 160, lag: 3 }), norner = await lag(O2, 'norner', 5.5, 0.2, { sk: 0.66, ppu: 180, lag: 3 });
const bC = await lag(O2, 'bolgeA', 0, 3.6, { lag: 2 }), skip2 = await lag(O2, 'skip', 0, 4.2, { sk: 0.72, ppu: 165, lag: 1 }), bD = await lag(O2, 'bolgeB', 0, 4.9, { lag: 0, sk: 1 });
const vakt = [await lag(O2, 'kriger1', -7.1, 1.6, { sk: 0.62, ppu: 170, lag: 3 }), await lag(O2, 'kriger2', 7.1, 1.6, { sk: 0.62, ppu: 170, lag: 3 })];

// ---------- oppslag 3: gudene ----------
await O3.trykk(D.side3().svg);
const ulv = await lag(O3, 'ulv', 0, -6.5, { sk: 1.12, ppu: 85, lag: 7 });
const felt = []; for (const [n, x] of [['feltTor', -6.25], ['feltOdin', 0], ['feltFroy', 6.25]]) felt.push(await lag(O3, n, x, -4.4, { ppu: 125, lag: 5 }));
const uv = [await lag(O3, 'skyMork', -0.3, 7.0, { sk: 0.8, forelder: felt[0], dz: 0.45 }), await lag(O3, 'skyMork2', 0.6, 6.1, { sk: 0.72, forelder: felt[0], dz: 1.0 })];
const lyn = [await lag(O3, 'lyn', -1.75, 2.6, { sk: 1.0, forelder: felt[0], dz: 0.7 }), await lag(O3, 'lyn', 2.0, 3.0, { sk: 0.72, sp: 1, forelder: felt[0], dz: 0.3 })];
const ravn = [await lag(O3, 'ravn', 1.75, 6.6, { sk: 0.62, forelder: felt[1], dz: 1.5, ppu: 160 }), await lag(O3, 'ravn', -1.6, 7.3, { sk: 0.54, sp: 1, forelder: felt[1], dz: 1.0, ppu: 170 })];
const sol3 = await lag(O3, 'sol', -1.35, 7.0, { sk: 0.72, forelder: felt[2], dz: 0.4 });
const tor = await lag(O3, 'tor', -6.1, -0.9, { sk: 0.95, ppu: 165, lag: 4 }), odin = await lag(O3, 'odin', 0, -0.9, { sk: 0.95, ppu: 165, lag: 4 }), froy = await lag(O3, 'froy', 6.1, -0.9, { sk: 0.95, ppu: 165, lag: 4 });
const torArm = await lag(O3, 'torArm', -1.2 * 0.95, 4.26 * 0.95, { sk: 0.95, forelder: tor, dz: 0.16, ppu: 165 }), odinArm = await lag(O3, 'odinArm', -0.92 * 0.95, 4.24 * 0.95, { sk: 0.95, forelder: odin, dz: 0.16, ppu: 165 }), froyArm = await lag(O3, 'froyArm', 0.92 * 0.95, 4.24 * 0.95, { sk: 0.95, forelder: froy, dz: 0.16, ppu: 165 });
const hird = []; for (const [n, x, z] of [['kriger1', -2.15, 1.2], ['kriger2', 2.0, 1.2], ['kriger3', -1.0, 2.3], ['kriger1', 0.95, 2.3]]) hird.push(await lag(O3, n, x, z, { sk: z > 2 ? 0.36 : 0.42, ppu: 200, lag: z > 2 ? 2 : 3 }));
const aker = [await lag(O3, 'akerA', 6.15, 0.7, { sk: 0.95, lag: 3, ppu: 160 }), await lag(O3, 'akerB', 6.15, 1.9, { sk: 0.9, lag: 2, ppu: 160 }), await lag(O3, 'akerC', 8.1, 3.4, { sk: 0.56, lag: 1, ppu: 180 })], galte = await lag(O3, 'galte', 5.2, 3.3, { sk: 0.72, lag: 0, ppu: 190 });

// ---------- oppslag 4: blotet ----------
await O4.trykk(D.side4().svg);
const lund = await lag(O4, 'lund', 0, -5.6, { ppu: 95, lag: 5 }), stotte = await lag(O4, 'stotte', 0, -2.6, { sk: 0.98, ppu: 140, lag: 4 });
const bal = await lag(O4, 'bal', 0, 1.0, { sk: 0.95, ppu: 160, lag: 1 }), fl = [await lag(O4, 'flammeA', 0, 0.4, { sk: 0.95, forelder: bal, dz: -0.16, glod: 0.4, rim: [1, 0.7, 0.3] }), await lag(O4, 'flammeB', 0, 0.4, { sk: 0.9, forelder: bal, dz: -0.06, glod: 0.5, rim: [1, 0.8, 0.4] }), await lag(O4, 'flammeC', 0, 0.4, { sk: 0.85, forelder: bal, dz: 0.06, glod: 0.6, rim: [1, 0.9, 0.6] })];
const folk = [await lag(O4, 'kneler', -4.0, 1.7, { sk: 0.74, ppu: 175, lag: 3 }), await lag(O4, 'blotKvinne', 2.95, 2.2, { sk: 0.62, ppu: 180, lag: 2 }), await lag(O4, 'blotMann', -6.5, 2.9, { sk: 0.62, ppu: 180, lag: 2 }), await lag(O4, 'kneler2', 7.0, 1.2, { sk: 0.7, sp: 1, ppu: 175, lag: 3 })];

const BLAD = [[e(2) + 0.72, 1.7], [e(5) + 0.42, 1.7], [e(10) + 0.5, 1.7]];
const bok = new Bok(await lagBord(D.tre().svg, D.perm().svg), [O1, O2, O3, O4], BLAD);

/** Et klipp reiser seg ved a og legger seg ved b. */
const reis = (t, k, a, b = 1e9, d = 1.15) => { k.vipp = t < b ? sprett(t, a, d) : 1 - myk(b, b + 0.72, t) ; k.synlig = true; };
const slisse = (t, k, a, h, d = 1.1) => { const u = mykere(a, a + d, t); k.synlig = u > 0.001; k.dy = -h * (1 - u); return u; };
const svai = (t, f, a, p = 0) => a * Math.sin(t * f + p);
const kombi = (P, t) => { let i = 0; while (i < P.length - 1 && t >= P[i + 1][0]) i++; const a = P[i], b = P[i + 1]; if (!b) return a.slice(1); const u = mykere(a[4] ?? a[0], b[0], t); return [bland3(a[1], b[1], u), bland3(a[2], b[2], u), bland(a[3], b[3], u)]; };

// [ferdig framme ved, posisjon, ser på, synsvinkel, (starter videre ved)]
const KAM = [
    [0, [0, 17, 33], [0, 2.4, 0], 30, 0.6], [6.6, [0, 10.5, 29], [0, 5.7, -1.8], 26, 6.9], [9.2, [-3.6, 8.2, 17.5], [-2.2, 5.9, -2.5], 25, 10.2],
    [12.0, [0, 6.6, 21], [0, 3.5, -1.5], 25, 13.4], [15.4, [-0.9, 6.0, 18.5], [-0.8, 2.3, 0], 25, 17.6], [21.3, [0, 9.8, 31], [0, 5.6, -1], 27, 22.4],
    [23.9, [0, 16.5, 27.5], [0, 2.0, 0.2], 26, 24.6], [26.4, [0, 7.8, 24.5], [0, 5.0, -4], 25.5, 28.0], [33.4, [0, 7.6, 25], [0, 4.6, -2], 26.5, 33.5], [36.0, [0, 6.4, 25.4], [0, 4.4, -1], 26.5, 39.0],
    [40.5, [0, 16.0, 27.5], [0, 2.0, 0], 26.5, 41.3], [43.9, [0, 9.2, 27], [0, 4.4, -2], 26, 44.05], [45.25, [-5.0, 6.4, 20.4], [-5.5, 4.4, -2], 26, 46.95], [48.15, [0, 6.4, 20.6], [0, 4.5, -2], 26, 49.35], [50.5, [5.0, 6.4, 20.6], [5.5, 4.4, -2], 26, 52.2], [55.6, [5.0, 5.8, 18.8], [5.6, 3.9, -1], 26, 56.6],
    [60.4, [0, 8.0, 36.5], [0, 7.3, -3], 27, 60.5], [62.9, [0, 7.4, 35.2], [0, 7.4, -3], 27, 63.2], [64.7, [0, 16.0, 27.5], [0, 1.9, 0], 26, 65.2], [67.0, [0, 8.4, 24.5], [0, 4.0, -1.8], 26, 67.2], [69.6, [0, 6.0, 21], [0, 4.0, -2], 26, 69.8], [73.4, [0, 5.4, 19.8], [0, 4.4, -2.4], 26],
];
function ett(t) {
    // --- 1
    const f1 = e(2) - 0.35; reis(t, himmel, 0.5, f1 + 0.36, 1.35); reis(t, stamme, 1.1, f1 + 0.24, 1.45); krone.skala = 0.02 + 0.98 * sprett(t, 1.75, 1.3); krone.synlig = t > 1.75;
    greiner.forEach((g, i) => { const a = 3.2 + (i >> 1) * 0.6 + (i % 2) * 0.12, u = sprett(t, a, 1.35); g.rot = g.m * (1.55 * (1 - u) + 0.02 - 0.05 * mykere(20.4, 21.9, t)) * 1 + svai(t, 0.9, 0.006, i); g.synlig = t > a; g.skala = bland(0.35, 1, klem(u)); });
    himmel.barn.forEach((b, i) => (b.synlig = t > 1.2)); sol.rot = svai(t, 0.6, 0.12); const op = mykere(18.9, 20.6, t) - mykere(f1 - 0.1, f1 + 0.45, t); sol.dy = -4.4 * (1 - op); sol.dx = 2.4 * (1 - op); mane.dy = -4.4 * (1 - op); mane.dx = -2.4 * (1 - op); skyer[0].dx = -0.5 + t * 0.05; skyer[1].dx = 0.7 - t * 0.05;
    ekorn.dy = 3.4 * mykere(7.4, 9.4, t) - 3.0 * mykere(15.6, 17.4, t); ekorn.rot = svai(t, 9, 0.05) * (myk(7.4, 7.7, t) - myk(9.1, 9.4, t)); ekorn.synlig = t > 1.5;
    reis(t, navn, 11.45, 13.55, 0.95); if (t > 14) navn.synlig = false;
    [[hus, 14.0], [hus2, 14.35], [mann, 15.0], [kvinne, 15.3], [barn, 15.6]].forEach(([k, a], i) => reis(t, k, a, f1 + 0.06 + (5 - i) * 0.04)); slisse(t, hjort, 14.7, 2.8); if (t > f1) { const u = mykere(f1 + 0.1, f1 + 0.6, t); hjort.dy = -2.8 * u; hjort.synlig = u < 0.99; } [[bA, 17.6], [bB, 17.8]].forEach(([k, a], i) => reis(t, k, a, f1 - 0.02 + i * 0.02)); bA.dx = svai(t, 0.9, 0.16); bB.dx = svai(t, 0.9, 0.16, 2.2); { const u = slisse(t, skip1, 18.0, 3.6, 1.0) - mykere(f1 - 0.2, f1 + 0.4, t); skip1.dy = -3.6 * (1 - u); skip1.synlig = u > 0.01; } skip1.dx = 0.6 - 1.7 * mykere(17.9, 23.5, t); skip1.dy += 0.28; skip1.rot = svai(t, 1.5, 0.018);
    // --- 2
    const f2 = e(5) - 0.62; reis(t, portal, 24.5, f2 + 0.3, 1.2); bokst.forEach((b, i) => { const a = 25.15 + i * 0.13; b.vipp = sprett(t, a, 0.75); b.synlig = t > a; }); under.skala = Math.max(0.01, sprett(t, 26.35, 0.8)); under.synlig = t > 26.35;
    const bort = 33.15; reis(t, guder2[0], 28.2, bort + 0.1); reis(t, guder2[1], 28.4, bort); reis(t, guder2[2], 28.6, bort); gArm[0].rot = 0; gArm[1].rot = -0.15 + 0.35 * sprett(t, 29.1, 0.8); gArm[2].rot = 0.1; reis(t, jotun, 29.3, bort + 0.25, 1.1); reis(t, norner, 30.25, bort + 0.1); [...guder2, jotun, norner].forEach((k) => (k.synlig = t < bort + 1.1));
    reis(t, bC, 33.75, f2 + 0.1); { const u = mykere(33.9, 35.0, t) - mykere(f2 - 0.1, f2 + 0.5, t); skip2.synlig = u > 0.01; skip2.sj = -5.2 * (1 - u); } reis(t, bD, 33.85, f2); bC.dx = svai(t, 1.0, 0.2); bD.dx = svai(t, 1.0, 0.2, 2.2); skip2.dx = -3.4 + 4.6 * mykere(33.2, 40.5, t); skip2.rot = svai(t, 1.6, 0.022); skip2.dy = 0.32 + skip2.sj + svai(t, 1.6, 0.05, 1); vakt.forEach((k, i) => { if (t < f2) slisse(t, k, 37.5 + i * 0.3, 5.4, 0.9); else { const u = mykere(f2, f2 + 0.6, t); k.dy = -5.4 * u; k.synlig = u < 0.99; } });
    // --- 3
    const f3 = e(10) - 0.5; felt.forEach((k, i) => { reis(t, k, 41.3 + i * 0.75, f3 + 0.35, 1.0); k.dy = -3.2 * (mykere(58.5, 60.0, t) - mykere(f3 + 0.1, f3 + 0.5, t)); }); reis(t, tor, 44.6, f3 + 0.12); reis(t, odin, 47.45, f3 + 0.12); reis(t, froy, 49.65, f3 + 0.12);
    const slag = 45.95, up = sprett(t, 45.2, 0.7), hugg = mykere(slag - 0.12, slag + 0.12, t) - mykere(slag + 0.3, slag + 1.2, t), mek = sprett(t, 57.5, 0.9); torArm.rot = 1.35 * (1 - up) - 0.22 * up + 0.62 * hugg - 0.10 * mek + 0.75 * mykere(59.4, 61.2, t) + 0.6 * mykere(f3 - 0.4, f3 + 0.2, t); odinArm.rot = -0.10 * (1 - sprett(t, 48.1, 0.8)) + 0.05 * mek; odinArm.dy = 0.35 * sprett(t, 48.35, 0.7) - 0.35 * mykere(59.4, 61.2, t); froyArm.rot = -1.3 * (1 - sprett(t, 51.1, 0.9)) + 0.12 * sprett(t, 55.5, 0.9) - 0.75 * mykere(59.4, 61.2, t) - 0.55 * mykere(f3 - 0.4, f3 + 0.2, t);
    uv[0].dx = 3.4 * (1 - mykere(44.9, 46.4, t)) + svai(t, 0.5, 0.12); uv[1].dx = -4.2 * (1 - mykere(45.0, 46.7, t)) + svai(t, 0.5, 0.12, 1); uv.forEach((k) => (k.synlig = t > 44.9 && t < f3 + 0.3)); lyn.forEach((k, i) => { const a = slag + i * 0.72, u = mykere(a, a + 0.13, t); k.synlig = u > 0 && t < f3 + 0.3; k.dy = 3.2 * (1 - u); k.glod = 0.25 + 1.6 * Math.exp(-Math.max(0, t - a) * 3.2); k.skala = 0.4 + 0.6 * u; });
    ravn.forEach((k, i) => { const u = mykere(47.7 + i * 0.3, 49.3 + i * 0.3, t); k.synlig = t > 47.7 && t < f3 + 0.3; k.dx = (i ? -1 : 1) * 3.2 * (1 - u); k.dy = 1.2 * Math.sin(u * 3.1) - 0.8 * (1 - u) + svai(t, 1.1, 0.07, i); k.rot = (i ? 1 : -1) * 0.35 * (1 - u) + svai(t, 1.4, 0.03, i); k.skala = 0.3 + 0.7 * u; });
    hird.forEach((k, i) => reis(t, k, 48.45 + i * 0.13, f3 + 0.02, 0.75)); sol3.synlig = t > 50.7 && t < f3 + 0.3; sol3.dy = -4.6 * (1 - mykere(50.7, 52.2, t)); sol3.rot = svai(t, 0.6, 0.12); aker.forEach((k, i) => { reis(t, k, 52.7 + i * 0.7, f3 + 0.02 - i * 0.02, 1.0); k.rot = svai(t, 1.1, 0.012, i); }); reis(t, galte, 54.6, f3); galte.dx = -0.7 + 0.9 * mykere(54.6, 57.5, t);
    ulv.synlig = t > 58.6 && t < f3 + 1.4; ulv.dy = -12 + 17.0 * mykere(58.75, 60.7, t) - 17.0 * mykere(f3 - 0.2, f3 + 0.7, t); ulv.dz = -0.3; ulv.rot = svai(t, 0.7, 0.012);
    // --- 4
    reis(t, lund, 65.2, 1e9, 1.2); reis(t, stotte, 65.5, 1e9, 1.3); reis(t, bal, 65.8); [2, 1, 3, 0].forEach((i, n) => reis(t, folk[i], 65.95 + n * 0.25)); const frykt = mykere(68.5, 69.5, t); stotte.vipp -= 0.10 * frykt; folk.forEach((k, i) => (k.vipp -= (i === 0 || i === 3 ? 0.10 : 0.07) * mykere(66.7 + i * 0.1, 67.5 + i * 0.1, t)));
    const blaff = 0.86 + 0.14 * Math.sin(t * 11.3) * Math.sin(t * 7.1), ild = sprett(t, 66.4, 0.8) * (1 - 0.62 * frykt); fl.forEach((k, i) => { k.synlig = t > 66.4; k.skala = Math.max(0.02, ild * (0.95 + 0.05 * Math.sin(t * (7 + i * 2) + i * 2))); k.rot = 0.045 * Math.sin(t * (5 + i * 1.7) + i); k.dx = 0.03 * Math.sin(t * 6 + i * 2); });
    // --- lys
    const blink = [0, 0.72].reduce((a, d) => a + (t > slag + d ? Math.exp(-(t - slag - d) * 5) * (0.7 + 0.3 * Math.cos((t - slag - d) * 38)) : 0), 0), dim = 1 - 0.5 * mykere(58.5, 60.4, t) + 0.5 * mykere(f3 + 0.2, f3 + 1.6, t) - 0.36 * mykere(65, 66.4, t) - 0.44 * frykt, lampe = 1 + 0.012 * Math.sin(t * 5.1) + 0.01 * Math.sin(t * 8.7 + 1);
    LYS.farge.set(1.0, 0.80, 0.55).multiplyScalar(dim * lampe); const kald = 1 - dim; LYS.amb.set(0.21 + 0.02 * kald, 0.25 + 0.05 * kald, 0.32 + 0.14 * kald).multiplyScalar(1 - 0.62 * frykt);
    if (t > 63) { LYS.punkt.set(0.1 * Math.sin(t * 9), 1.7 - 0.6 * frykt, 1.5); LYS.punktF.set(1.0, 0.46, 0.13).multiplyScalar(2.8 * sprett(t, 66.4, 0.8) * (1 + 1.1 * frykt) * blaff); } else { LYS.punkt.set(-7.4, 6.0, 1.6); LYS.punktF.set(0.6, 0.8, 1.2).multiplyScalar(3.4 * blink); }
    bok.sett(t); const [pos, se, fov] = kombi(KAM, t), fokus = Math.hypot(pos[0] - se[0], pos[1] - se[1], pos[2] - se[2]);
    return { scene: bok.scene, kam: { pos, se, fov }, foer: foerBilde(0.075, fokus), himmel: false, papir: true, eks: 1.0, glod: 0.05, tekster: [{ s: 'Etter artikkelen «Åsatru: En verden av lureri og skjebne»  ·  bok.haaland.de', x: 960, y: 1046, px: 40, al: 1 * myk(70.4, 71.1, t) * (1 - myk(SLUTT - 1.1, SLUTT - 0.4, t)) }] };
}
export const KLIPP = [[0, ett]];
