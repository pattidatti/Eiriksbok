// Hva er en brøk? Ett sammenhengende torg i arkitektmodellen. Hver del av et brød er regnet ut som brøk av lengden, og 12 ruter er ett helt brød.
import { klamp, mix, E, sprett, farge, spor } from '/stiler/oya.js';
import { F, sett, pr, flate, strek3, boks, skrift, ved, maal, brod, delt, kniv, brok, tavle, flagg, folk, gang, byen, byliv, SELMA, GJERT, VENNER } from '/stiler/modell.js';
import { kamera, hast } from '/motor/kamera.js';
const D = '/filmer/matte-brok/data/', hent = async (f) => (await fetch(D + f)).json(), TL = await hent('tidslinje.json'), O = await hent('ord.json'), M = await hent('munn.json'), R = TL.replikker, SL = TL.slutt, SNR = [2, 4, 6, 10, 15, 19, 21, 23, 28, 33, 35, 38];
/** Når ordet blir sagt. n: hvilken forekomst. */
const W = (i, w, n = 0) => { const x = O[i].filter((o) => o[0] === w)[n]; if (!x) throw new Error(`Fant ikke «${w}» i replikk ${i}`); return R[i].start + x[1]; }, S = (i) => R[i].start, X = (i) => R[i].slutt;
const munn = (t) => { const r = R.find((q) => t >= q.start - 0.05 && t <= q.slutt + 0.1); return r && SNR.includes(r.nr) ? (+M[Math.round(t * 24)] || 0) / 9 : 0; };
const lerret = document.createElement('canvas'); lerret.width = 1920; lerret.height = 1080; const g = lerret.getContext('2d', { willReadFrequently: true }); let bak, by; const BY = { x: -1480, y: -640, w: 3360, h: 2620, k: 1.15 };
const puls = (t, a, d = 0.5) => { const u = (t - a) / d; return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u); }, inn = (t, a, b = 1e9, d = 0.45) => (t < a ? 0 : t < b ? Math.max(0, sprett(t, a, d)) : 1 - E(t, b, 0.3)), mellom = (t, a, b) => t >= a && t < b;

// ---------- Steder ----------
const L = 12, X0 = 5, DZ = 0.9, YA = 8.25, YB = 10.15, TV = [1.5, 8.5];
const KP = [[0, 195, 690, 0.56], [1.4, 195, 690, 0.56], [S(1) + 1.6, 320, 590, 0.92], [S(5) - 0.3, 320, 590, 0.92], [S(5) + 2.2, 600, 660, 1.25], [X(5), 600, 660, 1.25], [X(5) + 2.9, 320, 600, 0.92], [S(12) - 0.4, 320, 600, 0.92], [S(12) + 2.2, -60, 512, 0.92], [S(17) - 1.9, -60, 512, 0.92], [S(17) + 0.6, -390, 280, 1.4], [X(17) + 0.5, -390, 280, 1.4], [S(18) + 2.3, 80, 592, 0.8], [S(25) + 0.2, 80, 592, 0.8],
    [S(25) + 3.2, 100, 710, 0.87], [S(30) - 0.3, 100, 710, 0.87], [S(30) + 1.9, -130, 690, 0.86], [X(30) + 0.5, -130, 690, 0.86], [X(30) + 3, 20, 600, 0.9], [S(34) - 0.3, 20, 600, 0.9], [S(34) + 1.9, -230, 520, 1.06], [X(35) - 0.4, -230, 520, 1.06], [X(35) + 1.6, 20, 610, 0.9], [S(38) - 0.3, 20, 610, 0.9], [S(38) + 1.8, -230, 500, 1.02], [X(39) - 1.3, -230, 500, 1.02], [SL - 0.1, 195, 680, 0.62]];
for (const h of hast(KP)) console.warn('Kamera haster', JSON.stringify(h)); const kam = kamera(KP);

// ---------- Småting ----------
const merke = (x, y, z, f, w, a = 1) => { if (a <= 0) return; g.save(); g.globalAlpha *= klamp(a); strek3([-1, -0.92, -0.7, -0.4, 0, 0.4, 0.7, 0.92, 1].map((q) => [x, y + q * 0.8, z + 1.04 * (1 - q ** 4) ** 0.6]), f, w); g.restore(); };
const tallknapp = (x, y, z, s, k, f = F.blekk) => { if (k <= 0.01) return; ved(x, y, z, () => { g.fillStyle = f; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); skrift(s, 0, 18, 52, '#fff'); }, k); };
const hakk = (t, a, x, y, z = DZ) => { const u = t - a; if (u < -0.28 || u > 0.5) return; kniv(x, y, z + (u < 0 ? 2.2 * (u / -0.28) : 0.05 + 2.4 * E(t, a + 0.14, 0.36)), klamp((u + 0.28) * 8) * (1 - E(t, a + 0.24, 0.24))); };
const smuler = (t, a, x, y, z) => { const u = t - a; if (u < 0 || u > 0.7) return; const [A, B] = pr(x, y, z + 0.8); for (let i = 0; i < 9; i++) { const v = -1.57 + ((i * 0.618) % 1 - 0.5) * 2.6, s = 200 + ((i * 0.37) % 1) * 200; g.fillStyle = i % 2 ? F.smule : F.brod; g.beginPath(); g.arc(A + Math.cos(v) * s * u, B + Math.sin(v) * s * u + 620 * u * u, 7 * (1 - u / 0.7), 0, 7); g.fill(); } };
const boble = (x, y, s, k, f = F.mur) => { if (k <= 0.01) return; g.save(); g.translate(x, y); g.scale(k, k); skrift(s, 0, 0, 170, f); g.restore(); };
/** Tegner et brødstykke med midten av undersiden på et punkt på skjermen, for eksempel i hendene. */
const iHand = (px, py, x, y, z, fn, u) => { const [A, B] = pr(x, y, z); g.save(); g.translate((px - A) * u, (py - B) * u); fn(); g.restore(); };
const faller = (t, a, h = 6) => { const u = klamp((t - a + 0.4) / 0.4); return u < 1 ? h * (1 - u * u) : 0.22 * puls(t, a, 0.28); };

// ---------- Rutene på gulvet: samme brøk en gang til, malt rett foran brødet ----------
const felt = (x0, x1, y0, y1, f, a, u = 1) => { if (a <= 0.01 || u <= 0.01) return; const e = mix(x0, x1, klamp(u)); g.save(); g.globalAlpha *= klamp(a); flate([pr(x0 + 0.06, y0), pr(e - 0.06, y0), pr(e - 0.06, y1), pr(x0 + 0.06, y1)], f); g.globalAlpha *= 0.35; for (let i = Math.ceil(x0 + 0.1); i < e - 0.1; i++) strek3([[i, y0, 0], [i, y1, 0]], '#fff', 3); for (let j = Math.ceil(y0 + 0.1); j < y1 - 0.1; j++) strek3([[x0 + 0.06, j, 0], [e - 0.06, j, 0]], '#fff', 3); g.restore(); };
function gulvfelt(t) {
    if (t > S(8) && t < S(18)) { // tredeler
        const ut = 1 - E(t, X(17) + 0.3, 0.5); for (let i = 0; i < 3; i++) {
            const a = X0 + i * 4, b = a + 4, ord = ['mange', 'like', 'deler'][i], inne = E(t, W(8, 'lik') - 0.1 + i * 0.28, 0.4), rod = E(t, W(11, ['teller', 'like', 'deler'][i]) - 0.1, 0.3) * (1 - E(t, S(12) + 0.3, 0.5)), blaa = E(t, W(13, ord) - 0.05, 0.3), har = E(t, W(14, 'én') - 0.1, 0.35), ny = Math.max(puls(t, W(15, 'kuttene') + i * 0.12, 0.7), puls(t, W(16, 'tre') + i * 0.2, 0.5));
            felt(a, b, 9.45, 11.7, farge(farge(farge('#c9d2dc', F.mur, rod), F.blekk, blaa * (1 - (i === 0 ? har : 0))), F.mur, i === 0 ? har : 0), (0.65 + 0.2 * Math.max(rod, blaa) - (i ? 0.45 * har : 0) + 0.45 * ny * (i ? 1 : 0) + 0.3 * puls(t, W(9, 'alle') + i * 0.22, 0.5)) * ut, inne);
        }
    }
    if (t > S(19) && t < PLANKE + 0.3) { // firedeler
        const ut = 1 - E(t, PLANKE - 0.5, 0.5); for (let i = 0; i < 4; i++) { const a = X0 + i * 3, inne = E(t, i ? K4[i - 1] + 0.05 : K4[0] - 0.05, 0.35), fylt = E(t, PAKK[i] + 0.3, 0.35), tell = puls(t, W(21, 'fire') + i * 0.13, 0.5), hel = puls(t, W(24, 'fire') + i * 0.13, 0.45), sist = i === 3 ? puls(t, W(22, 'siste'), 0.7) + puls(t, W(22, 'biten'), 0.6) + puls(t, W(22, 'firedel'), 0.8) : 0; felt(a, a + 3, 11.25, 13.3, farge(farge('#c9d2dc', F.mur, Math.max(fylt, 0.8 * klamp(sist))), F.blekk, Math.max(tell, hel)), (0.65 + 0.2 * Math.max(fylt, tell, klamp(sist)) + 0.1 * tell) * ut, inne); }
    }
    if (t > S(26) && t < PLUT + 0.4) { // tallinja: feltet er like langt som tallet
        const ut = 1 - E(t, PLUT - 0.1, 0.4), flg = [['null', 3, F.bla], ['én', 4, '#5f8a5c'], ['plass', 6, F.gull], ['tall', 10.5, '#7a5f9a']].map(([w, l, f]) => [W(29, w) - 0.1, l, f]), n29 = flg.filter((q) => t >= q[0]);
        const borte = E(t, flg[0][0] - 0.1, 0.25), igjen = E(t, S(30) - 0.2, 0.5); for (let i = 0; i < 4; i++) { const a = X0 + i * 3, opp = E(t, W(26, 'én') - 0.4 + i * 0.12, 0.3), del = E(t, W(27, ['fire', 'like', 'lange', 'steg'][i]) - 0.1, 0.25), rod = i < 3 ? E(t, W(28, ['ett', 'to', 'tre'][i]) + 0.1, 0.3) : 0; felt(a, a + 3, 11.35, 13.4, farge(farge('#a9b8c9', F.blekk, del * (1 - 0.55 * E(t, S(28) - 0.4, 0.4))), F.mur, rod), (0.75 + 0.15 * Math.max(rod, del)) * ut * (1 - borte * (1 - igjen)), opp); }
        if (n29.length && igjen < 1) { const [a, l, f] = n29.at(-1), fra = n29.length > 1 ? n29.at(-2)[1] : 0; felt(X0, X0 + 12, 11.35, 13.4, '#c9d2dc', 0.4 * ut * (1 - igjen)); felt(X0, X0 + mix(fra, l, E(t, a, 0.3)), 11.35, 13.4, f, 0.95 * ut * (1 - igjen)); }
    }
}

// ---------- Disken ----------
const LAGT = S(25) + 0.5, OPP2 = X(30) + 0.7;
function disk(t) {
    const h = DZ * (t < OPP2 - 0.2 ? 1 - E(t, LAGT, 0.7) : E(t, OPP2, 0.7)); if (h < 0.01) return; const to = t > OPP2 - 0.3;
    boks(4.5, 7.3, 0, 12.9, to ? 3.85 : 1.95, h, F.krem, { sk: 1, fin: 1 }); if (h > 0.5) { const y = to ? 11.15 : 9.25; for (let i = 0; i < 12; i++) strek3([[X0 + i + 0.5, y, h * 0.24], [X0 + i + 0.5, y, h * 0.76]], 'rgba(150,130,100,.28)', 3); }
    if (t < OPP2 && t > W(7, 'målebåndet') - 0.1) { const a = W(7, 'målebåndet'), u = E(t, a, 0.45) * (1 - E(t, S(9), 0.4)); if (u > 0.02) { const e = 17 - 12 * u; strek3([[17, 9.1, h + 0.02], [e, 9.1, h + 0.02]], F.gull, 24); for (let i = 0; i <= 24; i++) { const q = 17 - i * 0.5; if (q >= e) strek3([[q, 9.1 - (i % 2 ? 0.05 : 0.13), h + 0.03], [q, 9.1 + 0.13, h + 0.03]], F.blekk, 4); } boks(16.9, 8.9, h, 0.5, 0.42, 0.42, F.mur); } }
}

// ---------- Rad A: brødene på disken fram til replikk 24 ----------
const UJ = [0, 0.52, 0.92, 1], K1 = W(3, 'kutter'), K2 = W(3, 'to') + 0.42, NYTT = W(8, 'nytt'), K3 = W(9, 'kutter'), NYTT4 = W(19, 'nytt'), K4 = [W(19, 'fire') - 0.1, W(19, 'like'), W(19, 'deler') + 0.05];
const EIER = [[-70, 395], [345, 640], [655, 640]];
function ulike(t) {
    const bort = E(t, NYTT - 0.35, 0.5); if (t > NYTT + 0.3) return; const z = DZ + faller(t, W(0, 'brødet')), n = t < K1 ? 0 : t < K2 ? 1 : 2, gap = E(t, W(3, 'tre'), 0.35) * (1 - E(t, S(4) - 0.1, 0.3)) + E(t, S(7), 0.5);
    if (t < W(0, 'brødet') - 0.4) return; const gjor = (i, a, b) => { const mx = X0 + ((a + b) / 2) * L, u = i === undefined ? 0 : E(t, W(4, ['se', 'en', 'tredel'][i]) - 0.15, 0.5) * (1 - E(t, S(7) - 0.4, 0.6)), hopp = i === undefined ? 1.3 * puls(t, W(2, 'deler') - 0.2, 0.5) : 1.5 * puls(t, W(3, 'tre') + i * 0.16, 0.5) + 0.35 * puls(t, W(6, 'tre') + i * 0.2, 0.3); if (i === 2 && mellom(t, S(5) - 0.4, S(7) - 0.4)) return; const e = EIER[i] ?? [0, 0]; iHand(e[0], e[1] + (i === 0 ? -16 * puls(t, W(4, 'hver'), 0.4) : 0), mx, YA, DZ, () => brod(X0 + (i === undefined ? 0 : (i - 1) * 0.5 * gap), YA, z + hopp + bort * 5, L, a, b, { a: 1 - bort, loft: z - DZ + hopp + bort * 5, sk: u > 0.05 ? 0 : 1 }), u); };
    if (n === 0) gjor(undefined, 0, 1); else if (n === 1) { gjor(undefined, 0, UJ[1]); gjor(undefined, UJ[1], 1); } else for (let i = 0; i < 3; i++) gjor(i, UJ[i], UJ[i + 1]);
    hakk(t, K1, X0 + UJ[1] * L, YA); hakk(t, K2, X0 + UJ[2] * L, YA); smuler(t, K1, X0 + UJ[1] * L, YA, DZ); smuler(t, K2, X0 + UJ[2] * L, YA, DZ);
}
const LYS = ['teller', 'like', 'deler'];
function treLike(t) {
    if (t < NYTT - 0.1 || t > NYTT4 + 0.4) return; const bort = E(t, NYTT4 - 0.4, 0.5), z = DZ + faller(t, NYTT + 0.35) + bort * 5, kutt = t >= K3 + 0.4 ? 3 : 1;
    if (kutt === 1) { const n = t < K3 ? 1 : 0; if (n) brod(X0, YA, z, L, 0, 1, { loft: z - DZ }); else { brod(X0, YA, z, L, 0, 1 / 3); brod(X0, YA, z, L, 1 / 3, 1); } }
    else {
        const ST = W(9, 'alle') - 0.2, SB = S(10) - 0.55, gap = 0.32 * E(t, K3 + 0.45, 0.4), har = E(t, W(14, 'har') - 0.15, 0.4);
        delt(X0, YA, z, L, 3, (i) => {
            const u = E(t, ST + i * 0.22, 0.5) * (1 - E(t, SB + (2 - i) * 0.16, 0.45)), hopp = 1.1 * puls(t, W(10, 'like') + i * 0.12, 0.5) + 0.9 * puls(t, W(13, ['mange', 'like', 'deler'][i]), 0.42) + 0.7 * puls(t, W(11, LYS[i]) - 0.1, 0.4) + 0.9 * puls(t, W(16, 'bitene') + i * 0.17, 0.4) + 0.9 * puls(t, W(16, 'tre') + i * 0.2, 0.4) + 1.2 * puls(t, W(15, 'kuttene') + i * 0.14, 0.5) * (i > 0), lofta = i === 0 ? 1.9 * har * (1 - E(t, W(16, 'nesten'), 0.4)) + 1.3 * puls(t, W(15, 'øverst'), 0.6) + 0.9 * puls(t, W(15, 'spise'), 0.5) - 0.7 * har * puls(t, W(14, 'én') + 0.1, 0.5) : 0;
            const l = E(t, W(11, LYS[i]) - 0.1, 0.2) * (1 - E(t, S(12) + 0.4, 0.6)), m = Math.max(l, i === 0 ? har : 0), lo = i * 1.02 * u + 0.7 * puls(t, ST + i * 0.22, 0.5) * (i > 0) + hopp + lofta;
            return { dx: mix((i - 1) * gap, -gap - (i * L) / 3, u), dz: lo, f: farge(F.brod, F.mur, m), loft: lo + bort * 5, a: 1 - bort, sk: u > 0.4 && i ? 0 : 1 };
        });
        const v = E(t, ST + 0.9, 0.3) * (1 - E(t, SB, 0.2)); if (v > 0.02) { g.save(); g.globalAlpha = v; for (const x of [X0 - 0.32, X0 + 3.68]) strek3([[x, YA + 0.85, DZ], [x, YA + 0.85, DZ + 3.7]], F.mur, 5, [4, 14]); g.restore(); }
    }
    const mk = E(t, W(8, 'merker') - 0.1, 0.2) * (1 - E(t, K3 - 0.1, 0.2)), mk2 = E(t, W(8, 'lik') - 0.35, 0.2) * (1 - E(t, K3 + 0.3, 0.2)); merke(X0 + 4, YA, DZ, F.blekk, 9, mk); merke(X0 + 8, YA, DZ, F.blekk, 9, mk2);
    for (const a of [W(15, 'kuttene') - 0.05, W(16, 'kutt') - 0.35]) for (let i = 0; i < 2; i++) { const q = puls(t, a + i * 0.3, 0.75); if (q > 0) { const x = X0 + 4 * (i + 1) + (i - 0.5) * 0.32, h = DZ + 1.5 + 0.7 * (1 - q); g.save(); g.globalAlpha = q; flate([pr(x, YA - 0.95, DZ), pr(x, YA + 0.95, DZ), pr(x, YA + 0.95, h + 0.5), pr(x, YA - 0.95, h + 0.5)], 'rgba(63,110,165,.55)'); g.restore(); } }
    for (let i = 0; i < 3; i++) { const x = X0 + 2 + i * 4 + (i - 1) * 0.32, k = Math.max(inn(t, W(13, ['mange', 'like', 'deler'][i]), S(14)), inn(t, W(16, 'tre') + i * 0.2, S(17) + 0.4)); tallknapp(x, YA, DZ + 2.1, String(i + 1), k); }
    if (t > S(8) && t < S(12) + 0.9) for (let i = 0; i < 3; i++) { const u = E(t, W(8, 'lik') + i * 0.28, 0.35) * (1 - E(t, S(12) + 0.2, 0.4)); g.save(); g.globalAlpha = klamp(u * 2); maal(X0 + i * 4, X0 + i * 4 + 4, 9.95, '4 ruter', t > W(11, LYS[i]) ? '#ffffff' : F.blekk, u); g.restore(); }
    hakk(t, K3, X0 + 4, YA); hakk(t, K3 + 0.4, X0 + 8, YA); smuler(t, K3, X0 + 4, YA, DZ); smuler(t, K3 + 0.4, X0 + 8, YA, DZ);
}
const PAKK = [W(20, 'pakker'), W(20, 'av'), W(20, 'kurven') - 0.05, W(23, 'kurven') - 0.25], KURV = S(20) - 0.7, PLANKE = W(25, 'bit');
function kurv(t, foran) {
    const u = E(t, KURV, 0.6), ut = E(t, PLANKE - 0.6, 0.4); if (u < 0.01 || ut > 0.99) return; g.save(); g.globalAlpha = u * (1 - ut); g.translate(-160 * (1 - u), 92 * (1 - u)); const x = 4.45, w = 13.1, y = 9.42, d = 1.62;
    if (!foran) { boks(x, y, 0, w, d, 0.1, '#d8bd92', { sk: 1 }); boks(x, y, 0.1, w, 0.08, 0.42, '#c9a877'); for (let i = 1; i < 4; i++) { const q = X0 + i * 3 + (i - 2) * 0.16; strek3([[q, y + 0.1, 0.11], [q, y + d, 0.11]], '#fff7e6', 6); } }
    else { boks(x, y + d - 0.08, 0.1, w, 0.08, 0.42, '#d8bd92'); boks(x + w - 0.08, y, 0.1, 0.08, d, 0.42, '#d8bd92'); for (let i = 0; i < 26; i++) strek3([[x + 0.25 + i * 0.5, y + d, 0.1], [x + 0.5 + i * 0.5, y + d, 0.5]], 'rgba(120,88,48,.45)', 5); } g.restore();
}
function fireLike(t) {
    if (t < NYTT4 - 0.1 || t > PLANKE + 1.4) return; const z = DZ + faller(t, NYTT4 + 0.35), n = K4.filter((a) => t >= a).length, FL = PLANKE - 0.35, flat = E(t, FL, 0.8);
    if (n < 3) { for (let i = 0; i <= n; i++) brod(X0, YA, z, L, i / 4, i === n ? 1 : (i + 1) / 4, { loft: z - DZ }); }
    else {
        const tett = E(t, W(24, 'hele') - 0.4, 0.4), gap = 0.16 * E(t, K4[2] + 0.1, 0.35) * (1 - tett), hel = 1.5 * puls(t, W(24, 'hele') - 0.05, 0.6), H = mix(1, 0.32, flat), Wb = mix(1.5, 0.95, flat);
        const bit = (i) => { const u = E(t, PAKK[i], 0.6), y = mix(YA, YB, u), h = 1.5 * puls(t, PAKK[i], 0.6), siste = i === 3 ? 2.2 * (puls(t, W(22, 'siste'), 0.55) + puls(t, W(22, 'biten'), 0.4) + puls(t, W(22, 'firedel') + 0.1, 0.5)) : 0, lo = mix(DZ, 0.12 * (1 - flat), u) + h + siste + hel + 1.5 * puls(t, W(21, 'tre') + i * 0.12, 0.5) * (i < 3) + 1.3 * puls(t, W(23, 'fire') + i * 0.17, 0.42) * (i < 3 || u > 0.9) + 0.35 * puls(t, W(24, 'fire') + i * 0.13, 0.3), m = Math.max(u, i === 3 ? E(t, W(22, 'siste'), 0.2) * 0.45 : 0); if (t > FL + 0.85) return; brod(X0 + (i - 1.5) * gap, y, lo, L, i / 4, (i + 1) / 4, { f: farge(farge(F.brod, F.mur, m), '#cf9a62', flat), h: H, w: Wb, loft: Math.min(1.4, h + siste + hel) }); };
        for (let i = 0; i < 4; i++) if (E(t, PAKK[i], 0.6) < 0.4) bit(i); for (let i = 0; i < 4; i++) if (E(t, PAKK[i], 0.6) >= 0.4) bit(i);
        flagg(X0 + 10.6, YA - 0.3, DZ + 0.9 + 0.55 * puls(t, W(22, 'firedel') + 0.1, 0.5), 250, '1', '4', F.gull, inn(t, W(22, 'én') - 0.1, PAKK[3] - 0.25), { t });
    }
    K4.forEach((a, i) => { hakk(t, a, X0 + 3 * (i + 1), YA); smuler(t, a, X0 + 3 * (i + 1), YA, DZ); });
}

// ---------- Tallinja ----------
const PLUT = X(30) + 0.35;
function planke(t) {
    const FL = PLANKE + 0.35; if (t < FL || t > PLUT + 0.6) return; const u = E(t, FL, 0.35), ut = E(t, PLUT, 0.5), Z = 0.32 * (1 - ut); g.save(); g.globalAlpha = u * (1 - ut); boks(X0, YB - 0.48, 0, 12, 0.96, Math.max(0.02, Z), '#cf9a62', { sk: 1, fin: 1 }); for (const y of [-0.25, 0.02, 0.28]) strek3([[X0 + 0.4, YB + y, Z], [X0 + 11.5, YB + y + 0.03, Z]], 'rgba(120,78,40,.28)', 3);
    const strek = (x, a, w = 9) => { const k = inn(t, a, 1e9, 0.35); if (k > 0.01) strek3([[x, YB - 0.48 * k, Z + 0.01], [x, YB + 0.48, Z + 0.01], [x, YB + 0.48, 0], [x, YB + 0.48 + 0.4 * k, 0]], F.blekk, w); };
    strek(5, W(26, 'null') - 0.2, 11); strek(17, W(26, 'én') - 0.1, 11); [['fire', 8], ['like', 11], ['lange', 14]].forEach(([w, x]) => strek(x, W(27, w) - 0.05));
    for (const [s, x, a] of [['0', 4.05, W(26, 'null') - 0.15], ['1', 17.95, W(26, 'én') - 0.05]]) { const k = inn(t, a); if (k > 0.01) { g.save(); const [A, B] = pr(x, YB); g.translate(A, B + 46 - 260 * (1 - E(t, a, 0.3))); g.scale(k, k); skrift(s, 0, 0, 150, F.blekk); g.restore(); } }
    for (let i = 0; i < 4; i++) { const a = W(27, 'steg') - 0.35 + i * 0.16, v = E(t, a, 0.3), dekk = mellom(t, S(28), 1e9) ? 0 : 1; if (v < 0.02) continue; const farget = i < 3 ? E(t, W(28, ['ett', 'to', 'tre'][i]), 0.2) : 0; g.save(); g.globalAlpha *= 0.55 + 0.45 * Math.max(dekk, farget); strek3(Array.from({ length: 13 }, (_, j) => j / 12).filter((q) => q <= v).map((q) => [X0 + i * 3 + 0.15 + q * 2.7, YB, Z + 0.1 + 1.0 * Math.sin(Math.PI * q)]), farge(F.graa, F.mur, farget), 7); g.restore(); }
    g.restore();
}
const plankeflagg = (t) => { const ut = PLUT - 0.1; flagg(14, YB, 0.32, 390, '3', '4', F.mur, inn(t, W(28, 'bor') - 0.1, ut), { t, w: 130, h: 160, px: 64 }); [[8, '1', '4', F.bla, 'null', 230, 1], [9, '1', '3', '#5f8a5c', 'én', 330], [11, '1', '2', F.gull, 'plass', 230, 1], [15.5, '7', '8', '#7a5f9a', 'tall', 250]].forEach(([x, a, b, f, w, h, v]) => flagg(x, YB - 0.2, 0.32, h, a, b, f, inn(t, W(29, w) - 0.1, ut), { t, venstre: v })); };
function mobil(t) {
    const k = inn(t, S(30) - 0.1, X(30) + 0.4, 0.55); if (k < 0.01) return; const [A, B] = pr(5.6, 15.1); g.save(); g.translate(A, B); g.fillStyle = 'rgba(88,70,48,.18)'; g.beginPath(); g.ellipse(50, 0, 210 * k, 26, 0.1, 0, 7); g.fill(); g.scale(k, k); g.fillStyle = '#1f2b3d'; g.beginPath(); g.roundRect(-150, -604, 312, 604, 44); g.fill(); g.fillStyle = F.blekk; g.beginPath(); g.roundRect(-160, -604, 310, 604, 44); g.fill(); g.fillStyle = '#fffdf8'; g.beginPath(); g.roundRect(-142, -586, 274, 568, 30); g.fill(); g.translate(-5, -300);
    const bt = inn(t, W(30, 'batteriet') - 0.15); g.save(); g.translate(0, -40); g.scale(bt, bt); g.fillStyle = F.blekk; g.beginPath(); g.roundRect(-30, -232, 60, 30, 8); g.fill(); g.beginPath(); g.roundRect(-84, -210, 168, 364, 24); g.fill(); g.fillStyle = '#fffdf8'; g.beginPath(); g.roundRect(-72, -198, 144, 340, 14); g.fill();
    for (let i = 0; i < 4; i++) { const u = i < 3 ? inn(t, W(30, 'tre') - 0.05 + i * 0.3, 1e9, 0.3) : 0, y = 140 - (i + 1) * 84 + 2; g.fillStyle = '#ece3d3'; g.beginPath(); g.roundRect(-64, y, 128, 76, 8); g.fill(); if (u > 0) { g.fillStyle = F.mur; g.beginPath(); g.roundRect(-64 * u, y + 38 - 38 * u, 128 * u, 76 * u, 8); g.fill(); } } g.restore();
    const b = inn(t, W(30, 'tre', 1) - 0.1); if (b > 0) { g.save(); g.translate(0, 196); g.scale(b, b); brok(0, 0, '3', '4', 74); g.restore(); } g.restore();
}

// ---------- Din tur: to rader på samme disk, med venstre ende på linje ----------
const PRIKK = W(34, 'siden') - 0.2, A5 = S(36) - 0.2, VIS = W(37, 'disken') - 0.3, LINJE8 = W(38, 'akkurat') - 0.1;
const hjelpelinje = (x, a, f = F.mur, y1 = 11.1) => { if (a <= 0.02) return; g.save(); g.globalAlpha = klamp(a); strek3([[x, 7.4, DZ + 0.01], [x, mix(7.4, y1, klamp(a)), DZ + 0.01]], f, 6, [5, 15]); g.restore(); };
function dintur(t) {
    if (t < OPP2 + 0.4) return; const zA = DZ + faller(t, W(31, 'din')), zB = DZ + faller(t, W(31, 'tur') + 0.1), kA = W(32, 'tredel') - 0.05, kB = W(32, 'firedel') - 0.05, borte = E(t, PRIKK, 0.5);
    hjelpelinje(5, E(t, PRIKK + 0.2, 0.4) * (1 - E(t, A5, 0.3)) + E(t, LINJE8, 0.3)); hjelpelinje(8, E(t, PRIKK + 0.4, 0.4) * (1 - E(t, A5, 0.3)) + E(t, LINJE8 + 0.15, 0.3), F.bla); hjelpelinje(9, E(t, PRIKK + 0.6, 0.4) * (1 - E(t, A5, 0.3)));
    if (t < A5 + 0.4) { // tredelen
        const ut = E(t, A5, 0.35), vent = mellom(t, X(32) + 0.3, S(33)) ? 0.45 * puls((t - X(32) - 0.3) % 1.6, 0, 0.5) : 0, st = 2.0 * puls(t, W(35, 'størst'), 0.6) + 0.9 * puls(t, W(35, 'færre'), 0.5);
        if (t < kA) brod(X0, YA, zA, L, 0, 1, { loft: zA - DZ }); else { const g0 = 0.3 * E(t, kA + 0.1, 0.3) * (1 - borte); delt(X0, YA, DZ, L, 3, (i) => ({ f: i ? F.brod : farge(F.brod, F.mur, E(t, kA, 0.25)), dx: i ? g0 : 0, dz: i ? ut * 3 : vent + st + ut * 3 + 2.2 * puls(t, W(32, 'tredel') + 0.35, 0.6), a: (i ? 1 - borte : 1) * (1 - ut) })); }
        hakk(t, kA, X0 + 4, YA); smuler(t, kA, X0 + 4, YA, DZ);
        const e = E(t, W(35, 'størst') - 0.1, 0.3) * (1 - ut); if (e > 0.02) { g.save(); g.globalAlpha = e; flate([pr(8, YB - 0.72, DZ), pr(9, YB - 0.72, DZ), pr(9, YB + 0.72, DZ), pr(8, YB + 0.72, DZ)], 'rgba(233,169,58,.75)'); g.restore(); }
    }
    if (t < A5 + 0.4) { // firedelen
        const ut = E(t, A5, 0.35), vent = mellom(t, X(32) + 1.1, S(33)) ? 0.45 * puls((t - X(32) - 1.1) % 1.6, 0, 0.5) : 0, tatt = E(t, W(33, 'firedelen') - 0.45, 0.45) * (1 - E(t, W(34, 'legg') - 0.1, 0.6)), g0 = 0.3 * E(t, kB + 0.1, 0.3) * (1 - borte);
        if (t < kB) brod(X0, YB, zB, L, 0, 1, { loft: zB - DZ }); else for (let i = 3; i >= 0; i--) { const tegn = () => brod(X0 + (i ? g0 : 0), YB, DZ + (i ? 0 : vent + 2.2 * puls(t, W(32, 'firedel') + 0.35, 0.6)) + ut * 0.5, L, i / 4, (i + 1) / 4, { f: i ? F.brod : farge(F.brod, F.bla, E(t, kB, 0.25)), a: (i ? 1 - borte : 1) * (i ? 1 - ut : 1), sk: !i && tatt > 0.05 ? 0 : 1 }); if (i) tegn(); else if (t < A5 + 0.05) iHand(158, 395, X0 + 1.5, YB, DZ, tegn, tatt); }
        hakk(t, kB, X0 + 3, YB); smuler(t, kB, X0 + 3, YB, DZ);
    }
    const D16 = [W(36, 'flere') + 0.1, W(36, 'gir') - 0.1, W(36, 'mindre')], bort = E(t, VIS - 0.2, 0.35);
    if (mellom(t, A5 + 0.05, VIS + 0.2)) { const n = t < D16[1] ? 4 : t < D16[2] ? 8 : 16, a = n === 4 ? D16[0] : n === 8 ? D16[1] : D16[2], q = inn(t, A5 + 0.05, 1e9, 0.4), gp = 0.16 * E(t, a, 0.25); delt(X0, YB, DZ, L, n, (i) => ({ f: i ? F.brod : F.bla, dx: (i - (n - 1) / 2) * gp * (i ? 1 : 1), dz: (i ? 0 : 0.55 * puls(t, a + 0.05, 0.4)) + bort * 4 + (1 - q) * 1.5, a: klamp(q) * (1 - bort) }), { snitt: n === 16 ? 0 : 12 }); }
    if (t > VIS - 0.05) { // to åttedeler og en firedel
        const q = E(t, VIS, 0.35), vekk = E(t, W(38, 'åttedeler'), 0.5), h2 = 0.6 * puls(t, W(38, 'firedel'), 0.45), at = W(37, 'åtte') - 0.15, to = W(37, 'to') - 0.1, zf = faller(t, VIS + 0.25, 4), lik = E(t, W(38, 'like') - 0.5, 0.4);
        delt(X0, YA, DZ, L, 4, (i) => ({ f: i ? F.brod : F.bla, dx: i ? 0.28 * (1 - vekk) : 0, dz: zf + (i ? 0 : h2), a: q * (i ? 1 - vekk : 1) }));
        if (t < at) brod(X0, YB, DZ + zf, L, 0, 1, { a: q, snitt: 8, loft: zf }); else { const gp = 0.2 * E(t, at, 0.3); delt(X0, YB, DZ, L, 8, (i) => ({ f: farge(F.brod, F.mur, i < 2 ? E(t, to + i * 0.18, 0.2) : 0), dx: i < 2 ? i * gp * (1 - lik) : i * gp + 0.2, dz: i < 2 ? 0.55 * puls(t, to + i * 0.18, 0.35) + h2 : 0, a: i < 2 ? 1 : 1 - vekk }), { snitt: 0 }); }
        if (t > at) merke(X0 + 1.5, YB, DZ, '#a83320', 7, E(t, W(38, 'like') - 0.3, 0.3));
        for (let i = 1; i < 8; i++) { hakk(t, at + (i - 4) * 0.05, X0 + 1.5 * i, YB); }
    }
}
const smaaskilt = (t) => { const ut = S(39) - 0.5, B = (x, y, a, b, f, k) => tavle(x, y, 150, 186, 44, () => brok(0, -2, a, b, 82, { ft: f, fn: f }), { k }); if (t < OPP2 || t > ut + 0.5) return; B(3.55, 7.7, t < VIS - 0.1 ? '1' : '1', t < VIS - 0.1 ? '3' : '4', t < VIS - 0.1 ? F.mur : F.bla, t < VIS - 0.1 ? inn(t, W(32, 'tredel'), A5) : inn(t, VIS, ut)); };
const smaaskiltB = (t) => { const ut = S(39) - 0.5, n = t < W(36, 'gir') - 0.1 ? '4' : t < W(36, 'mindre') ? '8' : t < W(37, 'to') - 0.1 ? '16' : '8', tel = t < W(37, 'to') - 0.1 ? '1' : '2'; if (t < OPP2 || t > ut + 0.5) return; tavle(3.3, 10.75, 150, 186, 44, () => brok(0, -2, tel, n, 82, { ft: tel === '2' ? F.mur : F.bla, fn: tel === '2' ? F.mur : F.bla }), { k: t < W(37, 'to') - 0.1 ? inn(t, W(32, 'firedel'), VIS - 0.1) : inn(t, W(37, 'to') - 0.05, ut) }); };

// ---------- Det store skiltet ----------
const MAL = W(12, 'maler') - 0.3, N3 = W(13, 'tre') - 0.1, T1 = W(14, 'én') - 0.05, VASK = S(19) + 0.1, N4 = W(21, 'fire') - 0.1, T3 = W(21, 'tre') - 0.05, T4 = W(23, 'fire') - 0.1, HEL = W(24, 'én') - 0.1, SLUTT = S(39) - 0.1, SNU = W(39, 'hvordan') + 0.1;
function skiltet(t) {
    const k = t < 100 ? inn(t, W(12, 'skiltet') - 0.45, S(25) + 0.4) : inn(t, SLUTT); if (k <= 0.01) return; const vask = E(t, VASK, 0.5), snu = Math.cos(Math.PI * E(t, SNU, 0.7)), rist = 0.05 * Math.sin((t - S(16)) * 34) * (mellom(t, S(16), S(16) + 0.55) ? 1 : 0) - 0.06 * puls(t, HEL, 0.4);
    tavle(...TV, 340, 400, 110, () => {
        if (t > SLUTT - 0.2) { if (snu > 0) { brok(-88, -4, '2', '8', 128, { ft: F.mur, fn: F.mur }); skrift('=', 0, 26, 92, F.blekk); brok(88, -4, '1', '4', 128, { ft: F.bla, fn: F.bla }); } else { skrift('Åpner', 0, -30, 88, F.blekk); skrift('i morgen', 0, 62, 72, F.mur); } return; }
        const us = E(t, MAL, 0.6), hel = E(t, HEL - 0.15, 0.25); g.save(); g.globalAlpha *= 1 - hel;
        if (t < VASK + 0.5) { g.globalAlpha *= 1 - vask; brok(0, 0, '1', '3', 190, { us, un: E(t, N3, 0.5), ut: E(t, T1, 0.4), fs: F.blekk }); g.globalAlpha = 1 - hel; if (vask > 0) brok(0, 0, '', '', 190, { us: 1 }); }
        else { const sp = mellom(t, X(20) - 0.3, N4) ? 1 : 0; brok(0, 0, sp || t < N4 ? '' : t < T4 ? '3' : '4', t < N4 ? '' : '4', 190, { us: 1, un: E(t, N4, 0.4), ut: t < T4 ? E(t, T3, 0.4) : E(t, T4, 0.35) }); const q = inn(t, W(20, 'hvor'), N4 - 0.1); if (q > 0.01) { g.save(); g.scale(q, q); skrift('?', 0, -40, 150, F.mur); skrift('?', 0, 172, 150, F.blekk); g.restore(); } }
        g.restore(); if (hel > 0) { g.save(); g.globalAlpha *= hel; const q = 1 + 0.25 * puls(t, HEL, 0.4); g.scale(q, q); skrift('1', 0, 115, 320, F.mur); g.restore(); }
        for (const [s, y, a, f] of [['nevner', 108, W(17, 'nevner') - 0.15, F.blekk], ['teller', -100, W(17, 'teller') - 0.15, F.mur]]) { const q = inn(t, a, S(19)); if (q > 0.01) { g.save(); g.translate(176, y); g.scale(q, 1); g.fillStyle = f; g.beginPath(); g.moveTo(-34, 0); g.lineTo(0, -42); g.lineTo(218, -42); g.lineTo(218, 42); g.lineTo(0, 42); g.closePath(); g.fill(); skrift(s, 106, 19, 58, '#fff'); g.restore(); } }
    }, { k, snu, r: rist });
}

// ---------- Folk ----------
const fart = (T, t) => (spor(t + 0.04, T).x - spor(t - 0.04, T).x) / 0.08, HV = { hh: [40, -133], vh: [-40, -133], hf: [0, 0], vf: [0, 0], len: 0, hode: 0, blikk: [0, 0], smil: 1, bryn: 0, stor: 0, lukket: 0, hopp: 0, huk: 0 }, JUBEL = { hh: [82, -372], vh: [-82, -372] };
const blunk = (t, i) => ((t * 0.37 + i * 0.41) % 1 < 0.035 ? 1 : 0), HOPP = [[W(2, 'ta'), 26], [W(10, 'å') + 0.02, 70], [W(10, 'like'), 40], [W(21, 'firedeler'), 44], [W(23, 'firedeler') - 0.05, 40], [W(35, 'tredelen'), 40], [W(38, 'firedel') - 0.05, 70]];
const SX = [[0, { x: 3.1, y: 6.5 }], [S(1) - 0.5, { x: 5.6 }, 1.1], [S(8) - 0.4, { x: 6.6 }, 0.6], [S(25) + 0.3, { x: 4.3, y: 8.9 }, 1.0], [S(28) - 0.75, { x: 5, y: YB }, 0.5], [W(28, 'ett') - 0.1, { x: 8 }, 0.4], [W(28, 'to') - 0.1, { x: 11 }, 0.4], [W(28, 'tre') - 0.1, { x: 14 }, 0.4], [W(28, 'her') - 0.05, { x: 13.15 }, 0.35], [PLUT - 0.35, { x: 8.6, y: 6.5 }, 1.1]], STEG = [S(28) - 0.75, W(28, 'ett') - 0.1, W(28, 'to') - 0.1, W(28, 'tre') - 0.1];
const SP = [[0, { ...HV }], [W(1, 'sultne') - 0.2, { hh: [16, -190], vh: [-16, -186], len: 0.1, bryn: 5, smil: -1 }, 0.3], [S(2) - 0.15, { hh: [84, -262], vh: [-84, -262], len: 0, bryn: 0, smil: 2 }, 0.3], [W(2, 'deler') - 0.2, { hh: [70, -362], vh: [-46, -146] }, 0.3], [K1 - 0.35, { ...HV, hh: [70, -330], bryn: -3 }, 0.25], [K1 - 0.05, { hh: [92, -150], len: 0.1 }, 0.1], [K2 - 0.25, { hh: [80, -310] }, 0.18], [K2 - 0.04, { hh: [96, -150] }, 0.1], [W(3, 'biter'), { ...HV, smil: 2 }, 0.3],
    [W(4, 'se') - 0.1, { hh: [88, -122], vh: [-88, -176], smil: 3, bryn: 2 }, 0.4], [S(5) + 0.4, { blikk: [6, 2], smil: 1 }, 0.4], [S(6), { smil: -1, bryn: 5, blikk: [4, 4] }, 0.3], [W(6, 'tre'), { blikk: [6, 3], hode: 0.08 }, 0.3], [W(6, 'galt') - 0.4, { hh: [58, -318], hode: 0.12, blikk: [0, -4], bryn: 6 }, 0.35], [S(7), { ...HV, blikk: [7, 1], stor: 0.6 }, 0.4], [W(8, 'lik'), { hh: [40, -254], blikk: [5, 4], hode: 0.08, stor: 0 }, 0.4], [K3 - 0.1, { stor: 0.8, blikk: [6, 4] }, 0.2], [W(9, 'alle'), { ...HV, blikk: [2, 1], hode: -0.06 }, 0.4],
    [S(10) - 0.12, { ...JUBEL, stor: 1, smil: 3 }, 0.2], [W(10, 'det'), { ...HV, hh: [84, -230], vh: [-84, -230], smil: 1 }, 0.35], [W(10, 'like') - 0.1, { ...JUBEL, smil: 3 }, 0.25], [S(11), { ...HV, smil: 2, blikk: [5, 4] }, 0.4], [S(12), { blikk: [-7, -2], hode: -0.08 }, 0.4], [W(14, 'har'), { blikk: [0, 5], hode: 0.05, smil: 2 }, 0.3],
    [W(15, 'nederst') - 0.1, { vh: [-104, -190], blikk: [-7, 2] }, 0.3], [W(15, 'kuttene'), { hh: [92, -140], blikk: [6, 5] }, 0.3], [W(15, 'øverst') - 0.1, { vh: [-100, -300], hh: [40, -133], blikk: [-7, -4] }, 0.3], [W(15, 'spise') - 0.2, { ...HV, hh: [28, -186], smil: 3, blikk: [0, 5], lukket: 1 }, 0.3], [S(16), { ...HV, stor: 0.8, smil: -1, blikk: [-6, 0] }, 0.25], [W(16, 'to'), { stor: 0, blikk: [6, 4], hh: [90, -190] }, 0.3], [S(17), { ...HV, blikk: [-7, -1], smil: 1.6 }, 0.4],
    [S(18), { blikk: [7, 0], stor: 0.8, hode: 0.06 }, 0.3], [S(19) - 0.1, { ...HV, hh: [80, -340], smil: 2, bryn: -2 }, 0.3], ...K4.flatMap((a) => [[a - 0.2, { hh: [80, -320] }, 0.12], [a - 0.04, { hh: [96, -152] }, 0.1]]), [X(19) + 0.1, { ...HV, smil: 2 }, 0.3], ...PAKK.slice(0, 3).flatMap((a) => [[a - 0.15, { hh: [70, -240], vh: [-70, -240], len: 0 }, 0.15], [a + 0.15, { hh: [86, -130], vh: [-50, -130], len: 0.12 }, 0.2]]), [W(20, 'hvor'), { ...HV, hh: [40, -254], blikk: [-6, -3], hode: -0.08, bryn: 4 }, 0.4],
    [S(21), { ...HV, vh: [-100, -200], blikk: [-7, 1] }, 0.3], [W(21, 'jeg'), { vh: [-40, -133], hh: [84, -170], blikk: [4, 6] }, 0.3], [W(21, 'firedeler') - 0.15, { ...JUBEL, smil: 3, blikk: [0, 0] }, 0.25], [S(22), { ...HV, blikk: [7, 4], smil: 1 }, 0.4], [PAKK[3] - 0.3, { hh: [104, -220], vh: [-50, -170] }, 0.25], [PAKK[3] + 0.15, { hh: [96, -140], len: 0.1 }, 0.25], [W(23, 'fire') - 0.1, { ...JUBEL, len: 0, smil: 3, blikk: [0, 0] }, 0.3], [S(24), { ...HV, smil: 2, blikk: [2, 6] }, 0.4], [W(24, 'én'), { blikk: [-7, -2], hode: -0.08 }, 0.3],
    [S(25), { stor: 0.7, blikk: [5, 5], hode: 0 }, 0.3], [W(26, 'null'), { stor: 0, blikk: [3, 6] }, 0.3], [W(26, 'én'), { blikk: [7, 2] }, 0.3], [W(27, 'steg') - 0.3, { hh: [90, -230], smil: 2 }, 0.3], [S(28), { ...HV, hh: [74, -230], vh: [-74, -230], smil: 2 }, 0.3], [W(28, 'bor') - 0.25, { hh: [48, -240], vh: [-82, -340], smil: 3 }, 0.25], [S(29), { vh: [-40, -133], blikk: [-6, 2], stor: 0.5 }, 0.3], [S(30), { blikk: [-7, 0], stor: 0 }, 0.4], [W(31, 'din') - 0.2, { ...HV, hh: [96, -250], blikk: [0, 0], smil: 2 }, 0.3],
    [W(32, 'tredel'), { ...HV, blikk: [-4, 5] }, 0.4], [X(32) + 0.4, { hh: [40, -254], hode: 0.1, blikk: [-4, 6], bryn: 3 }, 0.4], [X(32) + 2, { hode: -0.08, blikk: [3, 6] }, 0.4], [W(33, 'fire') - 0.1, { ...HV, hh: [78, -300], smil: 2, bryn: -3 }, 0.3], [W(33, 'firedelen') - 0.2, { hh: [60, -120], vh: [-60, -164], smil: 3 }, 0.35], [W(34, 'legg'), { ...HV, blikk: [-4, 6], smil: 0 }, 0.4], [PRIKK + 0.5, { stor: 0.9, bryn: 3 }, 0.3], [W(35, 'tredelen') - 0.1, { ...HV, hh: [92, -300], vh: [-92, -300], smil: 3, blikk: [-2, 5] }, 0.3], [W(35, 'færre') - 0.3, { ...HV, smil: 2, hh: [84, -200], vh: [-84, -200] }, 0.3],
    [W(36, 'flere'), { ...HV, blikk: [-4, 6], stor: 0.3 }, 0.3], [W(36, 'mindre'), { stor: 1, hh: [22, -196], smil: -1 }, 0.25], [S(37), { ...HV, blikk: [-7, 2] }, 0.4], [W(38, 'vent') - 0.1, { hh: [88, -288], vh: [-40, -133], stor: 0.7, blikk: [-4, 6] }, 0.3], [W(38, 'åttedeler'), { hh: [60, -140], len: 0.08, stor: 0 }, 0.3], [W(38, 'firedel') - 0.15, { ...JUBEL, len: 0, smil: 3, stor: 0.5, blikk: [0, 0] }, 0.25], [S(39), { ...HV, blikk: [-7, -1], smil: 1.5 }, 0.4], [W(39, 'hvordan'), { hh: [58, -318], hode: 0.12, bryn: 5, smil: 0.5, blikk: [-6, -3] }, 0.4]];
function selma(t) {
    const p = spor(t, SX), v = fart(SX, t), q = spor(t, SP), paaPlanke = mellom(t, S(28) - 0.4, PLUT - 0.3); let hopp = 0; for (const [a, h] of HOPP) hopp += h * puls(t, a, 0.42); for (const a of STEG) hopp += 62 * puls(t, a, 0.4); const rist = mellom(t, W(1, 'sultne'), X(1)) ? Math.sin(t * 40) * 0.03 : 0;
    const knivhand = mellom(t, W(2, 'deler') - 0.3, X(3)) || mellom(t, S(19) - 0.1, X(19) + 0.2);
    folk(SELMA, { ...q, ...(mellom(t, S(28) - 0.8, S(29)) ? {} : gang(p.x, v)), x: p.x + rist, y: p.y, z: paaPlanke ? 0.32 : 0, hopp, munn: munn(t), lukket: Math.max(q.lukket, blunk(t, 0)), ih: knivhand ? ([a, b]) => { g.save(); g.translate(a, b); g.rotate(-0.5 + (q.len ?? 0) * 6); g.fillStyle = F.blekk; g.fillRect(-7, -34, 14, 48); g.fillStyle = '#dfe5ea'; g.beginPath(); g.moveTo(-10, -34); g.lineTo(-10, -128); g.quadraticCurveTo(14, -118, 14, -34); g.fill(); g.restore(); } : undefined });
    const m = inn(t, W(6, 'galt') - 0.15, S(7) + 0.2); if (m > 0) { const [A, B] = pr(p.x, p.y); boble(A - 105, B - 440, '?', m); }
}
const VX = [[[0, { x: 21.5 }], [W(1, 'to') - 0.9, { x: 10.8 }, 1.4], [S(8) - 0.4, { x: 11.4 }, 0.5], [S(25) + 0.3, { x: 24 }, 2.6]], [[0, { x: 23.5 }], [W(1, 'to') - 0.7, { x: 14.75 }, 1.4], [S(25) + 0.2, { x: 26 }, 2.6]], [[0, { x: 25 }], [W(18, 'fjerde') - 0.5, { x: 18.1 }, 1.3], [S(25), { x: 28 }, 2.6]]];
function venn(t, i) {
    const p = spor(t, VX[i]); if (p.x > 21.4) return; const v = fart(VX[i], t), sulten = mellom(t, W(1, 'sultne') - 0.1, S(2)), gl = Math.max(puls(t, W(10, 'like') + i * 0.1, 0.45), puls(t, W(24, 'hele') + i * 0.1, 0.5), puls(t, W(21, 'firedeler') + i * 0.1, 0.45)); let q = { ...HV, blikk: [-5, 3] };
    if (sulten) q = { ...q, hh: [14, -188], vh: [-14, -184], len: 0.12, smil: -2, bryn: 6 }; else if (mellom(t, S(4) - 0.2, S(5))) q = { ...q, hh: [76, -128], vh: [-76, -176], smil: i ? -1 : 1.5, stor: 0.5, blikk: i ? [0, 5] : [-3, 4] };
    else if (mellom(t, S(5) - 0.4, S(7)) && i === 1) q = { ...q, vh: [-72, -338], hh: [78, -318], smil: -2, bryn: 6, blikk: [-3, -6], stor: 0.5, hode: -0.08 }; else if (mellom(t, S(5) - 0.4, S(7))) q = { ...q, hh: [76, -128], vh: [-76, -176], blikk: [7, 1], smil: 0, bryn: 4 }; else if (gl > 0) q = { ...q, ...JUBEL, smil: 3 }; else if (i === 2 && mellom(t, S(18), S(19) + 1.5)) q = { ...q, hh: [20, -186], len: 0.14, smil: 0, munn: 0.4 + 0.3 * Math.sin(t * 14) };
    const e = E(t, S(5) - 0.4, 0.4), paa5 = i === 1 && mellom(t, S(5) - 0.4, S(7) - 0.4), y = 6.5;
    folk(VENNER[i], { ...q, ...gang(p.x, v), x: p.x + (sulten ? Math.sin(t * 42 + i) * 0.03 : 0), y, hopp: 46 * gl, lukket: blunk(t, i + 1), foran: paa5 ? ([a, b], [c, d]) => { g.save(); g.scale(1 / 1.36, 1 / 1.36); iHand(c * 1.36 - 4, d * 1.36 - 4 + 20 * (1 - e), X0 + 0.96 * L, YA, 0, () => brod(X0, YA, 0, L, 0.92, 1, { sk: 0, snitt: 0 }), 1); const u = inn(t, W(5, 'tommel') - 0.5); if (u > 0) { const col = '#74472f'; g.translate(a * 1.36 + 8, b * 1.36 - 4); g.scale(u, u); g.fillStyle = col; g.beginPath(); g.roundRect(-34, -20, 60, 54, 18); g.fill(); g.beginPath(); g.roundRect(-32, -80, 28, 84, 14); g.fill(); g.strokeStyle = '#5d3825'; g.lineWidth = 4; for (const yy of [-4, 9, 22]) { g.beginPath(); g.moveTo(2, yy); g.lineTo(24, yy); g.stroke(); } g.fillStyle = '#a77457'; g.beginPath(); g.roundRect(-27, -76, 18, 22, 8); g.fill(); } g.restore(); } : undefined });
    if (sulten) { const [A, B] = pr(p.x, y); g.strokeStyle = F.mur; g.lineWidth = 6; g.lineCap = 'round'; for (let j = 0; j < 3; j++) { const u = (t * 1.8 + j / 3) % 1; g.globalAlpha = Math.sin(Math.PI * u); g.beginPath(); for (let k = -5; k <= 5; k++) { const a = k * 0.14; g.lineTo(A + 62 + u * 46 + Math.sin(k * 2.2) * 6, B - 235 + k * 9); } g.stroke(); } g.globalAlpha = 1; }
}
const GX = [[0, { x: 24, y: 6.7 }], [W(7, 'gjert') - 0.75, { x: 18.2 }, 1.3], [S(11) + 0.3, { x: 23 }, 1.4], [S(11) + 2.2, { x: -1.5, y: 10.3 }, 0.02], [S(12) - 0.7, { x: 0.3 }, 1.0], [S(25) + 0.2, { x: -2.6 }, 1.0], [S(25) + 1.4, { x: 23, y: 8.5 }, 0.02], [S(26) - 0.8, { x: 18.4 }, 1.1], [S(30), { x: 24 }, 1.8], [S(30) + 2.4, { x: -2.6, y: 10.3 }, 0.02], [S(31) - 0.2, { x: 0.2 }, 1.2], [SLUTT - 0.4, { x: 0.05, y: 10.8 }, 0.5]];
const GP = [[0, { ...HV, blikk: [-5, 3] }], [W(7, 'han'), { hh: [40, -180], vh: [-30, -160] }, 0.4], [W(7, 'målebåndet') - 0.15, { vh: [-104, -160], hh: [38, -176], len: -0.08 }, 0.25], [NYTT - 0.2, { ...HV, vh: [-90, -300], blikk: [-6, 0] }, 0.3], [NYTT + 0.35, { vh: [-90, -150] }, 0.2], [W(8, 'merker') - 0.1, { vh: [-104, -190] }, 0.25], [K3 - 0.25, { vh: [-86, -300] }, 0.2], [K3, { vh: [-100, -150] }, 0.12], [K3 + 0.18, { vh: [-86, -290] }, 0.15], [K3 + 0.4, { vh: [-100, -150] }, 0.12], [W(9, 'like') + 0.1, { ...HV, blikk: [-6, 1] }, 0.4],
    [S(12), { ...HV, hh: [70, -250], blikk: [7, -2] }, 0.4], [MAL - 0.2, { hh: [84, -262] }, 0.2], [MAL, { hh: [142, -262] }, 0.6], [MAL + 0.7, { hh: [62, -190] }, 0.4], [N3 - 0.2, { hh: [118, -214] }, 0.2], [N3, { hh: [146, -176] }, 0.45], [N3 + 0.6, { hh: [62, -190] }, 0.4], [T1 - 0.2, { hh: [128, -330] }, 0.2], [T1, { hh: [138, -286] }, 0.35], [T1 + 0.6, { ...HV, blikk: [7, 0] }, 0.4], [S(16), { hh: [100, -300], blikk: [7, 0] }, 0.25], [W(16, 'bitene'), { hh: [112, -200] }, 0.3], [S(17), { hh: [130, -190] }, 0.3], [W(17, 'øverst') - 0.2, { hh: [120, -320] }, 0.3], [X(17) + 0.2, { ...HV, blikk: [6, 0] }, 0.4],
    [VASK - 0.15, { hh: [130, -320] }, 0.2], [VASK + 0.1, { hh: [140, -190] }, 0.4], [X(19), { ...HV, blikk: [6, 2] }, 0.4], [W(20, 'hvor'), { hh: [120, -270], blikk: [0, 0] }, 0.3], [N4 - 0.1, { hh: [138, -180], blikk: [7, 1] }, 0.25], [T3 - 0.2, { hh: [132, -310] }, 0.25], [T3 + 0.7, { ...HV, blikk: [6, 2] }, 0.4], [T4 - 0.15, { hh: [132, -310] }, 0.2], [T4 + 0.6, { ...HV, blikk: [6, 0] }, 0.4], [HEL - 0.2, { hh: [136, -250] }, 0.2], [HEL + 0.5, { ...HV }, 0.3], [S(26), { ...HV, vh: [-104, -200], blikk: [-7, 3] }, 0.3], [W(26, 'én') - 0.1, { vh: [-92, -140], blikk: [-5, 6] }, 0.3], [W(27, 'fire') - 0.1, { vh: [-104, -240], blikk: [-7, 2] }, 0.3], [S(28), { ...HV, blikk: [-7, 0] }, 0.4], [W(28, 'bor'), { hh: [76, -360], vh: [-40, -133] }, 0.3], [S(29), { ...HV, blikk: [-7, 1] }, 0.4],
    [W(31, 'din'), { hh: [100, -250], blikk: [6, 0] }, 0.3], [S(33), { ...HV, blikk: [7, 0] }, 0.4], [W(33, 'firedelen'), { hh: [62, -330], hode: 0.08 }, 0.3], [W(34, 'legg'), { ...HV, hh: [110, -200], blikk: [7, 3] }, 0.3], [S(36), { ...HV, blikk: [7, 3] }, 0.3], [W(37, 'gjert') - 0.2, { hh: [116, -220], blikk: [7, 2] }, 0.3], [W(37, 'åtte') - 0.4, { hh: [100, -320] }, 0.2], [W(37, 'åtte') - 0.1, { hh: [112, -170] }, 0.2], [W(37, 'to') - 0.1, { hh: [116, -240] }, 0.25], [S(38), { ...HV, blikk: [7, 2] }, 0.4], [SLUTT - 0.1, { hh: [50, -140], blikk: [7, -1] }, 0.3], [SNU - 0.15, { hh: [140, -240] }, 0.2], [SNU + 0.2, { hh: [80, -240] }, 0.4], [SNU + 0.8, { hh: [40, -133], blikk: [0, 0] }, 0.4]];
const pensel = (t) => mellom(t, S(12) - 0.2, S(18)) || mellom(t, N4 - 0.4, S(25));
const gjert = (t) => { const p = spor(t, GX); if (p.x > 21.6 || p.x < 0) return; const q = spor(t, GP); folk(GJERT, { ...q, ...gang(p.x, fart(GX, t)), x: p.x, y: p.y, lukket: blunk(t, 5), ih: pensel(t) ? ([a, b]) => { g.save(); g.translate(a, b); g.rotate(0.9); g.fillStyle = '#b98a55'; g.fillRect(-4, -44, 8, 56); g.fillStyle = F.mur; g.beginPath(); g.roundRect(-9, -66, 18, 26, 6); g.fill(); g.restore(); } : undefined }); };

export async function start() {
    const f = new FontFace('Outfit', 'url(/stiler/fonter/outfit.woff2)', { weight: '100 900' }); await f.load(); document.fonts.add(f);
    by = document.createElement('canvas'); by.width = BY.w * BY.k; by.height = BY.h * BY.k; const q = by.getContext('2d', { willReadFrequently: true }); q.setTransform(BY.k, 0, 0, BY.k, -BY.x * BY.k, -BY.y * BY.k); sett(q); byen();
    bak = document.createElement('canvas'); bak.width = 1920; bak.height = 1080; const k = bak.getContext('2d', { willReadFrequently: true }), G = k.createRadialGradient(820, 380, 80, 960, 540, 1250); G.addColorStop(0, '#fbf4e6'); G.addColorStop(0.55, '#efe2cb'); G.addColorStop(1, '#d8c3a2'); k.fillStyle = G; k.fillRect(0, 0, 1920, 1080);
}
export function tegn(t) {
    sett(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(bak, 0, 0); const [x, y, z] = kam(t); g.setTransform(z, 0, 0, z, 960 - x * z, 540 - y * z); g.imageSmoothingQuality = 'high'; g.drawImage(by, BY.x, BY.y, BY.w, BY.h); byliv(t);
    const foran = mellom(t, S(28) - 0.5, PLUT - 0.1); gulvfelt(t);
    skiltet(t); if (!foran) selma(t); for (let i = 0; i < 3; i++) venn(t, i); smaaskilt(t); if (spor(t, GX).y < 9) gjert(t); disk(t); ulike(t); treLike(t); kurv(t, 0); fireLike(t); kurv(t, 1); dintur(t); planke(t); plankeflagg(t); if (foran) selma(t); if (spor(t, GX).y >= 9) gjert(t); smaaskiltB(t); mobil(t);
    if (mellom(t, W(6, 'tre') - 0.1, S(7) + 0.2)) for (let i = 0; i < 3; i++) { const [A, B] = i === 2 ? [525, 640] : EIER[i]; g.save(); g.translate(A, B - 150); g.scale(1, 1); tallknapp(0, 0, 0, String(i + 1), inn(t, W(6, 'tre') + i * 0.2, S(7) - 0.1)); g.restore(); }
    g.setTransform(1, 0, 0, 1, 0, 0); return lerret;
}
