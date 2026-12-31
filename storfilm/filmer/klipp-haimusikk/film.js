// «Haien fikk nok av filmmusikken sin». Én lang mobilfilm fra stranda. Stedet er det samme hele veien, men fargene følger musikken.
import { myk, bland, klem, tilf } from '/stiler/kunst.js'; import { Ark, smett, straaler } from '/stiler/plakat.js'; import { lastFonter } from '/stiler/vlogg.js'; import { kamera, hast } from '/motor/kamera.js';
import { F, boks, rund, haidi, cellist, cello, bue, gjest, badeand, iskrem } from './figurer.js';
const D = '/filmer/klipp-haimusikk/data/', R = await (await fetch(D + 'tidslinje.json')).json(), M = await (await fetch(D + 'munn.json')).json(), A = R.replikker.map((r) => r.start), E = R.replikker.map((r) => r.slutt); export const SLUTT = R.slutt;
const HAI = new Set([0, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 22, 24]), sin = Math.sin, a = new Ark(), n = (x) => +x.toFixed(1);
const v = (t, h) => { let i = -1; while (i < A.length - 1 && t >= A[i + 1] - .05) i++; return i >= 0 && t < E[i] + .12 && HAI.has(i) === h ? +(M[Math.round(t * 24)] ?? 0) / 9 : 0; };
const kv = (t, K, d = .35) => K.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null), kp = (t, K, d = .35) => [kv(t, K.map(([s, x]) => [s, x[0]]), d), kv(t, K.map(([s, x]) => [s, x[1]]), d)];
const mel = (t, x, y, m = .3) => myk(x, x + m, t) * (1 - myk(y - m, y, t)), hopp = (t, t0, h = 40, d = .42) => { const u = (t - t0) / d; return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0; };
const blunk = (t, f = 0) => { const p = 3.3, k = Math.floor((t + f) / p), b = k * p + .6 + tilf((k * 13 + f * 50) | 0)() * 2 - f; return 1 - klem(Math.abs(t - b) / .08); };
// når musikken spiller: skummel, glad, skummel for cellisten, og stille
export const S1 = E[0] + .15, G1 = E[10] + .25, S2 = E[17] + .25, ST = E[20] - .2, PIP = E[22] + .95; const S1S = A[1] - .15, S2S = A[18] + .3;
const mork = (t) => Math.max(mel(t, S1, S1S + 1.3, .6), mel(t, S2, A[19] + .4, .6)), glad = (t) => mel(t, G1, A[15] - .2, .8), still = (t) => mel(t, ST, PIP + .1, .5);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), miks = (p, q, u) => { const x = hex(p), y = hex(q); return '#' + x.map((c, i) => Math.round(bland(c, y[i], u)).toString(16).padStart(2, '0')).join(''); };
const farge = (t, vanlig, m, g, s = vanlig) => miks(miks(miks(vanlig, m, mork(t)), g, glad(t)), s, still(t));

// ---------- stranda ----------
const HX = 545, HY = 905, HS = 1.12, CX = 1430, CY = 985, CS = 1.03;
const bolg = (y, h, L, t, x0, x1, bunn) => { let d = `M${x0},${bunn} L${x0},${n(y + h * sin(x0 / L + t))}`; for (let x = x0; x < x1; x += L * .7) d += ` Q${n(x + L * .35)},${n(y + h * sin((x + L * .35) / L + t) * 1.25)} ${n(x + L * .7)},${n(y + h * sin((x + L * .7) / L + t))}`; return d + ` L${x1},${bunn}Z`; };
const KANT = (t) => { const s = 12 * sin(t * .9); return `M-300,690 L-300,1400 L${n(930 + s)},1400 C${n(960 + s)},1180 ${n(1010 + s)},1060 ${n(960 + s)},950 C${n(910 + s)},850 ${n(800 + s)},800 ${n(860 + s)},735 C${n(960 + s)},680 1500,690 2300,664 L2300,600 L-300,600Z`; };
function strand(t) {
    const D2 = mork(t), G = glad(t); a.f(boks(-300, -300, 2600, 900), farge(t, '#8fd0c9', '#40325c', '#ffd98a', '#c8cfc6'));
    a.i({ x: 1010, y: 420 }, () => { straaler(a, 0, 0, 20, farge(t, '#a5dbd0', '#513b68', '#ffe7a8', '#d2d8cf'), farge(t, '#8fd0c9', '#40325c', '#ffcf6b', '#c8cfc6'), t * (.01 + 0) + .5 * myk(G1, A[15], t), 2100); });
    a.f(rund(1010, 330, 190 + 14 * G * sin(t * 6)), farge(t, '#fbe3a4', '#d5412c', '#fff3cf', '#e6e2d0')); a.f(rund(1010, 330, 142), farge(t, '#fff3cf', '#ef6a4a', '#ffffff', '#f2efe2'));
    // skyer
    for (const [x, y, s, f] of [[260, 190, 1, 9], [1580, 150, .8, 6], [760, 90, .55, 4]]) a.i({ x: x + t * f * .6, y, s }, () => { const c = farge(t, F.krem, '#6b4a76', '#fff8e6', '#e4e4da'), m = farge(t, F.krem2, '#452f58', '#ffe0a0', '#c9cbc2'); a.f('M-150,30 C-190,0 -150,-46 -104,-34 C-90,-86 -10,-92 14,-46 C50,-72 110,-50 104,-14 C150,-20 170,30 130,30Z', c, { mork: m, d: [4, -12] }); });
    const h1 = farge(t, '#1f8a8c', '#1d3350', '#2aa6a2', '#6f9b9b'), h2 = farge(t, '#2ba3a0', '#28456a', '#43c2b6', '#84adaa'), h3 = farge(t, '#4fbdb2', '#345a80', '#77dccb', '#9dbeb8');
    a.f(boks(-300, 470, 2600, 400), h1, { sk: [0, 480, 0, 560, .35] }); a.i({ x: 1010, y: 0 }, () => { for (let i = 0; i < 6; i++) a.f(boks(-120 + i * 12 + 20 * sin(t * 1.4 + i), 490 + i * 22, 240 - i * 24, 7, 4), farge(t, '#fbe3a4', '#ef6a4a', '#ffffff', '#e6e2d0')); });
    // en seilbåt langt ute
    a.i({ x: 1620 - t * 5, y: 486, s: .62, r: .03 * sin(t) }, () => { a.f('M-60,0 H60 L42,26 H-42Z', F.rod); a.f('M0,-6 V-120 L56,-14Z', F.krem); a.f('M-6,-6 V-96 L-44,-14Z', F.gull); });
    a.f(bolg(545, 6, 150, t * .8, -300, 2300, 900), h2); a.f(bolg(610, 7, 190, -t * .7, -300, 2300, 900), h3);
    a.f(boks(-300, 640, 2600, 900), farge(t, F.sand, '#8a6f78', '#ffe0a0', '#dccfb4'), { sk: [0, 1100, 0, 780, .3] });
    for (let i = 0; i < 26; i++) { const r = tilf(i * 91 + 7), x = 1000 + r() * 1100, y = 760 + r() * 330; a.f(rund(x, y, 5 + r() * 10, 3 + r() * 3), farge(t, F.sand2, '#6d5564', '#ecc070', '#c4b596')); }
    // vannet kommer inn fra venstre, med skumkant
    a.i({ x: 26, y: 6 }, () => a.f(KANT(t), farge(t, F.sand2, '#6d5564', '#ecc070', '#c4b596'))); a.f(KANT(t), h2); a.s(KANT(t).replace(/^M-300,690 L-300,1400 L/, 'M').replace(/ L2300,600.*$/, ''), farge(t, '#fffaf0', '#a7b6cc', '#ffffff', '#f2f0ea'), 13);
    for (let i = 0; i < 5; i++) { const y = 740 + i * 74; a.s(`M${n(-60 + i * 30 + 40 * sin(t * .7 + i))},${y} q60,-16 120,0 t120,0`, h3, 8); if (i > 1) a.s(`M${n(660 + 30 * sin(t * .8 + i * 2))},${y + 20} q40,-12 80,0 t80,0`, h3, 8); }
    // parasollen
    a.i({ x: 1785, y: 850, r: .12 }, () => { a.s('M0,40 V-400', F.tre2, 13); for (let i = 0; i < 6; i++) { const p = -230 + i * 76.7; a.f(`M0,-520 Q${n(p * .8)},-500 ${n(p)},-370 Q${n(p + 38)},-392 ${n(p + 76.7)},-370 Q${n((p + 76.7) * .8)},-500 0,-520Z`, i % 2 ? F.krem : F.rod, { sk: [p + 40, -370, 0, -480, .25] }); } });
}
// ---------- badegjestene ----------
const G0 = [[905, 742, 0], [1010, 716, 1], [1105, 752, 2], [1215, 726, 3], [1690, 760, 4], [250, 715, 5]], H1 = [[880, 752], [985, 716], [1085, 764], [1190, 728], [1690, 762], [205, 735]], SKJUL = [[250, 742], [345, 700], [150, 756], [60, 716], null, [205, 735]];
function gjester(t) {
    [4, 1, 3, 0, 5, 2].forEach((i) => {
        const [x0, y0, type] = G0[i], f1 = S1 + .75 + i * .12, inn = G1 + .7 + i * .22, f2 = S2 + 1.1 + (i % 4) * .16, hoyre = i !== 5; let x = x0, y = y0, gaa = 0, redd = 0, vink = 0, snu = type % 2;
        if (t > S1 + .3 && t < G1) { redd = 1; const u = klem((t - f1) / 2.1); x = x0 + (hoyre ? 1500 : -700) * u * u * .55 + (hoyre ? 1500 : -700) * u * .45; gaa = u > 0 ? t * 17 + i : 0; snu = !hoyre; if (u >= 1) return; }
        else if (t >= G1) {
            const u = myk(inn, inn + 1.9, t); if (t < inn) return; const [x1, y1] = H1[i]; x = bland(hoyre ? 2150 : -260, x1, u); y = y1; gaa = u < 1 ? t * 13 + i : 0; snu = hoyre; vink = u >= .98 ? mel(t, inn + 1.9, A[14] + i * .15) : 0;
            if (t > A[15]) snu = false;
            if (t > S2 + .5) { redd = kv(t, [[0, 1], [A[20], 0], [PIP + .05, 1], [A[24], 0]]) > .5 ? 1 : 0; const q = klem((t - f2) / 2.1), m = SKJUL[i]; if (i === 4) { x = x1 + 700 * q; gaa = q > 0 && q < 1 ? t * 17 : 0; snu = false; if (q >= 1) return; } else if (i < 4) { x = bland(x1, m[0], myk(0, 1, q)); y = bland(y1, m[1], q); gaa = q > 0 && q < 1 ? t * 17 + i : 0; snu = q > 0 && q < 1; } vink = t > E[24] ? 1 : 0; }
        }
        gjest(a, x, y, .98, { type, gaa, redd, vink, t, snu });
        if (x < 830) a.s(`M${n(x - 46)},${y - 22} q23,-12 46,0 t46,0`, '#fffaf0', 7);
    });
}
/** Babyen som klapper haien på nesa, og flyter videre i badering. */
function baby(t, x, y, s, klapp) { a.i({ x, y, s, r: .05 * sin(t * 3) }, () => { a.s(rund(0, 8, 58, 20), F.krem, 30); a.g.setLineDash([24, 24]); a.s(rund(0, 8, 58, 20), F.sjo, 30); a.g.setLineDash([]); a.f('M-30,4 C-36,-34 -22,-50 0,-50 C22,-50 36,-34 30,4Z', F.gull); a.s(`M-20,-34 Q-46,-52 ${n(-58 - 8 * klapp)},${n(-70 - 24 * klapp)}`, '#c98a5c', 17); a.s('M22,-32 Q44,-34 50,-52', '#c98a5c', 17); a.f(rund(0, -78, 39, 36), '#c98a5c', { mork: '#a0683f', d: [5, -4] }); a.s('M-2,-112 q-6,-20 10,-18', '#3a2018', 7); for (const k of [-1, 1]) a.f(rund(-6 + k * 13, -80, 4.6, 6), F.natt); a.f(rund(-6, -62, 9, 6 + 3 * klapp), '#4a1626'); }); }

// ---------- hovedrollene ----------
const stryk = (t, fart) => sin(t * fart);
const spillerHan = (t) => (t > S1 - .1 && t < S1S - .1) || (t > G1 - .1 && t < A[11] + 1.2) || (t > A[14] - .1 && t < E[14]), spillerHun = (t) => t > S2 - .1 && t < S2S;
const BYTT = [E[15] + .35, E[15] + 1.75]; // celloen skifter eier
function hai(t) {
    const inn = myk(0, 1.7, t), x = HX - 900 * (1 - inn), har = t > BYTT[1], sp = spillerHun(t), s = stryk(t, 5.2), bb = mel(t, G1 + 2.6, A[13] - .3, .5);
    let ven = kp(t, [[0, [-280, -20]], [A[0], [-250, -210]], [E[0], [-280, -20]], [A[1], [-150, -110]], [A[2], [-270, -30]], [A[3], [-250, -230]], [A[4], [-160, -90]], [A[5], [-270, -200]], [A[6], [-270, -20]], [A[7], [-190, -420]], [A[8], [-270, -20]], [A[9], [-150, -100]], [E[9], [-270, -20]], [G1 + 1.5, [-290, -330]], [A[12], [-270, -40]], [A[13], [-170, -200]], [A[14], [-270, -20]]]), hoy = kp(t, [[0, [280, -20]], [A[0], [300, -160]], [E[0], [280, -20]], [A[1], [345, -240]], [A[2], [250, -40]], [A[3], [330, -200]], [A[4], [170, -90]], [A[5], [330, -230]], [A[6], [270, -20]], [A[7], [210, -420]], [A[8], [270, -20]], [A[9], [340, -190]], [E[9], [270, -20]], [G1 + 2.2, [250, -215]], [A[13] - .4, [270, -30]], [A[15], [330, -190]], [BYTT[1], [250, -190]]]);
    if (t > G1 + 1.8 && t < A[12] - .3) ven[0] += 26 * sin(t * 9);
    if (har) { const o = t < E[19] ? 1 : 1 - .0; ven = kp(t, [[BYTT[1] - .3, [-120, -400]], [E[19] + .4, [-150, -330]]]); hoy = sp ? [bland(150, 250, (s + 1) / 2), -150 + 10 * s] : kp(t, [[0, [230, -170]], [A[19], [310, -300]], [E[19], [230, -150]], [A[22], [240, -190]], [A[24], [330, -290]], [E[24], [230, -160]]]); }
    const sur = t > S1 + .8 && t < G1;
    haidi(a, x, HY + 7 * sin(t * 1.6), HS, {
        aapen: v(t, true), venstre: ven, hoyre: hoy, foran: har, hopp: hopp(t, A[5], 34) + hopp(t, G1 + 1.6, 30) + hopp(t, G1 + 2.3, 30) + hopp(t, A[11], 26), r: .02 * sin(t * 1.3) + kv(t, [[0, 0], [A[3], .05], [A[4], 0], [A[13], .06], [A[14], 0], [S2, -.05], [S2S, 0], [A[22], .07], [A[23], 0]]),
        glad: kv(t, [[0, .9], [S1 + .5, -.2], [A[1], -.7], [A[3], -.8], [A[7], -.5], [A[9], -.1], [G1 + 1, .5], [G1 + 2, 1], [A[13], .5], [A[15], .9], [S2, .7], [A[18], 1], [A[20], .4], [A[22], .6], [A[24], 1]]), sint: kv(t, [[0, -.1], [S1 + .8, -.7], [A[1], .9], [A[2], .5], [A[3], 1], [A[4], .3], [A[7], -.8], [A[9], .5], [G1 + .8, 0], [S2 - .3, .5], [S2S, 0]]), bryn: kv(t, [[0, .9], [S1 + .6, .7], [A[1], 0], [A[4], .5], [A[7], .9], [A[9], .1], [G1 + 1, 1.3], [A[12], .6], [A[13], 1], [A[15], 1.2], [S2 - .3, .2], [A[18], .9], [A[22], .7], [PIP, 1.3], [A[24], .5]]),
        blikk: kp(t, [[0, [.6, -.1]], [S1 + .7, [.9, .1]], [S1 + 2, [-.6, 0]], [A[1], [.9, -.1]], [A[7], [.2, -.9]], [A[7] + 1.2, [.9, -.1]], [G1 + 1, [.6, .1]], [G1 + 2.7, [.6, .5]], [A[12], [.9, -.1]], [A[16], [.5, .5]], [S2, [.9, 0]], [A[20], [.9, -.1]], [A[21], [0, .1]], [A[22], [.9, .2]], [PIP, [.9, .5]], [E[24] + .3, [0, 0]]]), blunk: blunk(t, .4), lokk: kv(t, [[0, 0], [A[13], .22], [A[16], 0], [S2, .35], [A[20], .12], [A[22], .3], [PIP, 0], [A[24], .25]]), vri: kv(t, [[0, .8], [S1 + 2, -.2], [A[1], .9], [G1 + 1, .5], [A[12], .9], [A[21], .3], [A[22], .9], [E[24] + .3, .2]]),
        hold: (k) => { if (bb > .01 && !har && k > 0) baby(t, hoy[0] - 26, hoy[1] - 34 + 180 * (1 - bb), .92, .5 + .5 * sin(t * 11)); if (har && k > 0) { cello(a, -56, 70, 1.0, -.2); if (sp || t < S2S + 1) bue(a, hoy[0], hoy[1], Math.PI + .12); } },
    });
    // vannet foran henne
    const h2 = farge(t, '#2ba3a0', '#28456a', '#43c2b6', '#84adaa'); a.f(`M${n(x - 330)},${HY + 200} C${n(x - 330)},${HY - 10} ${n(x - 260)},${HY + 6} ${n(x)},${HY + 14} C${n(x + 230)},${HY + 6} ${n(x + 290)},${HY} ${n(x + 290)},${HY + 200}Z`, h2); a.s(`M${n(x - 300)},${n(HY + 26 + 5 * sin(t * 2))} Q${x - 150},${HY - 4} ${x},${n(HY + 22 + 5 * sin(t * 2 + 1))} T${n(x + 290)},${n(HY + 16)}`, farge(t, '#fffaf0', '#a7b6cc', '#ffffff', '#f2f0ea'), 11);
    if (t > A[13] - .3) baby(t, bland(HX + 270, HX - 330, myk(A[13] - .3, A[14] + 1, t)) + 10 * sin(t), HY + 60 + 5 * sin(t * 1.7), .92, 0);
}
function han(t) {
    const har = t < BYTT[0], sp = spillerHan(t), glade = t > G1 - .3 && t < A[12], s = stryk(t, glade ? 9 : 5.2), isen = t > A[16] + .7 && t < PIP + .08, skvett = hopp(t, PIP + .08, 70, .5), staa = kv(t, [[0, 0], [A[18] - .4, 1], [A[20] + 2.6, 0], [PIP + .05, 1], [E[23] + .1, 0]], .3), hode = t > PIP + .95;
    let ven = kp(t, [[0, [-98, -450]], [BYTT[0], [-250, -330]], [A[16], [-220, -300]], [A[17], [-120, -230]], [S2 + 1.2, [-160, -380]], [A[18], [-250, -390]], [A[19], [-130, -240]], [A[20], [-230, -330]], [E[20] + .3, [-120, -220]], [PIP + .05, [-240, -520]], [A[24], [-150, -260]]]), hoy = sp && har ? [bland(110, 230, (s + 1) / 2), -186 + 12 * s] : kp(t, [[0, [170, -190]], [A[2], [230, -330]], [A[3], [170, -190]], [A[4], [235, -420]], [A[5], [170, -190]], [A[6], [245, -360]], [E[6], [170, -190]], [A[8], [230, -350]], [A[9], [170, -190]], [A[12], [240, -380]], [A[13], [170, -190]], [A[14], [250, -440]], [A[15], [170, -190]], [BYTT[0], [-110, -290]], [A[16] + .5, [190, -90]], [A[16] + 1.1, [150, -390]], [A[18], [210, -430]], [A[19], [130, -380]], [A[21], [150, -390]], [PIP + .05, [250, -520]], [A[24], [150, -250]]]);
    cellist(a, CX, CY - skvett, CS, {
        aapen: Math.max(v(t, false), t > S2 + 1.3 && t < A[18] ? .25 : 0), venstre: ven, hoyre: hoy, cello: har, bue: har ? (sp ? -Math.PI + .16 : -Math.PI / 2 + .22) : undefined, is: isen, staa, hode: kv(t, [[0, 0], [S1, .08], [A[1], 0], [G1, -.06], [A[12], .03], [A[17], 0], [S2 + 1, -.07], [A[20], 0]]) + (sp ? .05 * s : 0) + .02 * sin(t * 1.4), r: 0,
        glad: kv(t, [[0, .4], [S1, .6], [A[2], .1], [A[4], .7], [A[8], .3], [G1, 1], [A[14], 1], [A[16], .8], [S2 + 1, -.6], [A[19], -.8], [A[20], .1], [E[20] + .8, -.5], [PIP, -1], [A[24], -.4], [E[24] + .8, .5]]), sint: kv(t, [[0, 0], [S1, .7], [A[1], -.2], [A[6], .4], [A[8], .2], [G1, 0], [A[14], .3], [A[16], 0], [S2 + 1, -.9], [A[20], .2], [E[20] + .8, -.8], [A[24], 0]]), bryn: kv(t, [[0, .3], [S1, .1], [A[1], 1.2], [A[4], .7], [A[6], .1], [A[8], .5], [G1, 1], [A[12], .8], [A[14], 1.2], [A[17], .8], [S2 + 1, 1.5], [A[20], .2], [E[20] + .8, 1.1], [PIP, 2], [A[24], .2]]),
        blikk: kp(t, [[0, [-.7, .1]], [S1, [.1, .7]], [A[1], [-.9, .1]], [G1, [0, .6]], [A[11], [-.9, .1]], [A[17], [-.8, .2]], [S2 + 1, [-.9, -.1]], [S2 + 2.4, [.8, 0]], [A[18] - .1, [-.9, 0]], [A[20], [-.9, 0]], [E[20] + .5, [.9, 0]], [E[20] + 1.7, [-.9, 0]], [A[22] + .3, [-.8, 0]], [E[22] + .2, [.6, .1]], [PIP, [-.9, .7]], [E[24], [-.3, -.9]]]), lokk: kv(t, [[0, .3], [S1, .55], [A[1], .1], [A[4], .35], [G1, .6], [A[11], .2], [S2 + 1, 0], [A[20], .2], [E[20] + .5, 0]]), blunk: t > PIP - .1 && t < A[24] ? 0 : blunk(t, 2.1), vri: kv(t, [[0, -.8], [S1, -.2], [A[1], -.9], [G1, 0], [A[11], -.9], [S2 + 2.4, .6], [A[18] - .1, -.8], [E[20] + .5, .7], [E[20] + 1.7, -.8], [E[22] + .2, .3], [PIP, -.8]]), svette: t > A[18] && t < E[24] && still(t) + mork(t) > .1 ? t : 0,
    });
    // kjøleboksen med is, og isen som lander på hodet hans
    a.i({ x: 1700, y: 1010 }, () => { a.f(rund(0, 4, 100, 12), 'rgba(20,33,58,.22)'); a.f(boks(-84, -104, 168, 106, 12), F.sjo, { mork: F.sjo2, d: [10, -8] }); const l = mel(t, A[16] + .3, A[17]); a.i({ x: 84, y: -104, r: l * .9 }, () => a.f(boks(-176, -26, 184, 30, 10), F.krem, { mork: F.krem2, d: [0, -8] })); a.tekst('IS', 0, -28, 62, F.krem, 'Anton', { sperr: 4 }); });
    if (!isen && t >= PIP + .08) { const u = klem((t - PIP - .08) / .87), hx = CX + 4, hy = CY - 832 * CS - 64 * CS * staa; const x = bland(CX + 250 * CS, hx, u), y = bland(CY - 640 * CS, hy, u) - 330 * 4 * u * (1 - u) * .5; iskrem(a, x, Math.max(y, -200), 1.18, bland(0, Math.PI * 3, u) + (hode ? .06 * sin(t * 2) : 0)); }
    // celloen på vei over til Haidi
    if (t >= BYTT[0] && t <= BYTT[1]) { const u = myk(...BYTT, t); cello(a, bland(CX + 44, HX - 63, u), bland(CY, HY + 78, u) - 90 * sin(u * Math.PI), bland(CS, HS, u), bland(-.3, -.2, u) - .1 * sin(u * Math.PI)); }
}
// ---------- noter i lufta ----------
function noter(t) {
    for (const [t0, t1, x, y, x2, glade] of [[S1, S1S + .4, CX - 60, 690, 560, 0], [G1, A[11] + 1.6, CX - 60, 690, 700, 1], [S2, S2S + .5, HX + 180, 640, 1500, 0]]) for (let i = 0; i < 12; i++) {
        const b = t0 + i * .42, u = (t - b) / 2.3; if (b > t1 - .5 || u <= 0 || u >= 1) continue; const k = Math.min(1, u * 5, (1 - u) * 4), px = bland(x, x2 + (i % 4) * 90 - 130, u), py = y - 240 * u - 110 * sin(u * 3 + i) + (i % 3) * 40, c = glade ? [F.rod, F.sjo, F.gull, F.hette][i % 4] : '#1a1026';
        a.i({ x: px, y: py, s: (glade ? 1.05 : 1.25) * k, r: glade ? .25 * sin(t * 5 + i) : -.2 + .1 * sin(t * 14 + i) }, () => { if (glade) { a.f(rund(-24, 0, 17, 13, -.3), c); a.f(rund(26, -8, 17, 13, -.3), c); a.s('M-9,-2 V-66 L41,-74 V-10', c, 8); a.s('M-9,-60 L41,-68', c, 15); } else { a.f('M-26,4 L-6,-16 L18,-8 L8,14 L-16,18Z', c); a.s('M14,-6 V-84', c, 8); a.f('M12,-90 L52,-54 L32,-52 L44,-24 L14,-52Z', c); } });
    }
}
/** Notearket som viser hvem melodien hører til. */
function ark(t) {
    for (const [t0, t1, x, y, r, navn, c] of [[A[4] + .7, A[5] + .2, 1010, 300, -.04, 'HAIDI', F.hai2], [S2 + .3, A[18] - .1, 985, 235, .04, 'CELLISTEN', F.natt2]]) { const k = smett(t, t0, .4, 1.3) * (1 - myk(t1 - .25, t1, t)); if (t < t0 || k < .02) continue;
        a.i({ x, y, r, s: k }, () => { a.f(boks(-206, -150, 424, 318, 8), 'rgba(20,33,58,.25)'); a.f(boks(-212, -158, 424, 318, 8), F.krem, { sk: [-212, 160, 60, 0, .22] }); a.tekst('LEDEMOTIV', 0, -92, 62, F.rod, 'Anton', { sperr: 4 }); a.tekst(navn, 0, 136, 66, c, 'Anton', { sperr: 4 }); for (let i = 0; i < 5; i++) a.s(`M-176,${-62 + i * 24} H176`, F.natt, 3); const vis = (t - t0 - .3) / .28; [[-120, 46], [-40, 34], [40, 46], [122, -14]].forEach(([p, q], i) => { if (vis > i) { a.f(rund(p, q - 12, 17, 13, -.35), F.natt); a.s(`M${p + 14},${q - 16} v-64`, F.natt, 6); } }); }); }
}
/** Føttene til Kari, som filmer fra håndkleet. */
function kari(t) { a.i({ x: 1050, y: 1100 }, () => { const kr = still(t) + mork(t); for (const k of [-1, 1]) a.i({ x: k * 66, y: 6, r: k * .16 + .05 * sin(t * 1.2 + k) * (1 - kr), s: .86 }, () => { a.f('M-44,60 C-52,-10 -50,-60 -36,-84 H34 C50,-60 48,0 40,60Z', '#eeb58a', { mork: '#c97f58', d: [6, -6] }); for (let i = 0; i < 5; i++) { const x = (-32 + i * 17) * k, h = [34, 28, 24, 20, 15][i] * (1 - .35 * kr); a.f(rund(x, -82 - h * .4 + i * 3, i ? 9 : 14, h * .62 + 6), '#eeb58a', { mork: '#c97f58', d: [2, -3] }); a.f(rund(x, -88 - h * .7 + i * 3, i ? 5 : 8.5, i ? 5 : 7), F.rod); } }); }); }

// ---------- kameraet ----------
const KP = [[0, 960, 540, 1], [A[3] - .6, 960, 540, 1], [A[3] + 1.6, 630, 500, 1.28], [E[3] + .1, 630, 500, 1.28], [A[4] + 2.6, 1390, 492, 1.28], [E[6] + .1, 1390, 492, 1.28], [A[8] + .4, 960, 540, 1], [A[18] - .4, 960, 540, 1], [A[18] + 1.7, 1380, 500, 1.24], [E[18] + .1, 1380, 500, 1.24], [A[19] + 2.4, 960, 540, 1], [E[20] + .2, 960, 540, 1], [A[21] + .4, 1180, 530, 1.1], [A[23] + .5, 1180, 530, 1.1], [A[24] + 1.2, 960, 540, 1], [SLUTT, 960, 540, 1]];
for (const h of hast(KP)) console.warn('Kamera haster', JSON.stringify(h)); const kam = kamera(KP);
function bilde(t, rent) {
    const [x, y, z] = rent ? [960, 540, 1] : kam(t), sx = rent ? 0 : 5 * sin(t * .83) + 3 * sin(t * 1.9 + 1), sy = rent ? 0 : 4 * sin(t * .67 + 2) + 2 * sin(t * 2.1); a.ny('#8fd0c9');
    a.i({ x: 960 + sx, y: 540 + sy, s: z * 1.012, r: rent ? 0 : .0022 * sin(t * .6) }, () => a.i({ x: -x, y: -y }, () => { strand(t); gjester(t); const fram = t > BYTT[0]; if (fram) { han(t); hai(t); } else { hai(t); han(t); }
        if (t > PIP - .02) { const u = (t - PIP) / .5; badeand(a, 1235 - 30 * klem(u), 985 - (u < 1 ? 90 * 4 * u * (1 - u) : 0) - Math.abs(sin((t - PIP) * 5)) * 16 * Math.exp(-(t - PIP) * 1.5), .92, .06 * sin(t * 3)); } noter(t); if (!rent) ark(t); kari(t); }));
    const c = a.ferdig(0), g = c.getContext('2d'), m = mork(t); if (m > .01) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(96,72,140,${(.5 * m).toFixed(3)})`; g.fillRect(0, 0, 1920, 1080); g.restore(); const q = g.createRadialGradient(960, 520, 420, 960, 540, 1180); q.addColorStop(0, 'rgba(18,8,34,0)'); q.addColorStop(1, `rgba(18,8,34,${(.72 * m).toFixed(3)})`); g.fillStyle = q; g.fillRect(0, 0, 1920, 1080); }
    return c;
}
let KORT; export async function start() { await lastFonter(); KORT = [S1 + 1.0, G1 + 3.6, A[14] + 1.1, S2 + 1.5].map((t) => { const c = document.createElement("canvas"); c.width = 760; c.height = 500; c.kilde = t; return c; }); KORT.forEach((c, i) => { const [x, y, w] = i < 2 ? [215, 230, 760] : [1090, 110, 760]; c.getContext('2d').drawImage(bilde(c.kilde, true), x, y, w, w * 500 / 760, 0, 0, 760, 500); }); }
/** To bilder ved siden av hverandre: bare musikken er ulik. */
function kort(g, t, t0, t1, b1, b2, X) {
    const ut = myk(t1 - .3, t1, t); [[b1, X, -.05, 0, 'SKUMMEL MUSIKK'], [b2, X + 520, .04, .75, 'GLAD MUSIKK']].forEach(([b, x, r, f, s]) => { const k = smett(t, t0 + f, .45, 1); if (t < t0 + f) return; g.save(); g.translate(x, 440 + 900 * ut); g.rotate(r); g.scale(k * .82, k * .82); g.fillStyle = 'rgba(20,16,40,.28)'; g.fillRect(-296, -226, 612, 492); g.fillStyle = '#fff8e6'; g.fillRect(-306, -240, 612, 492); g.drawImage(b, -284, -218, 568, 374); g.fillStyle = s[0] === 'S' ? '#40325c' : '#d5412c'; g.font = '62px Anton'; g.textAlign = 'center'; g.fillText(s, 0, 232); g.restore(); });
}
export function tegn(t) {
    const c = bilde(t), g = c.getContext('2d'); if (t > A[12] - .1 && t < A[13]) kort(g, t, A[12], A[13] - .1, KORT[0], KORT[1], 320); if (t > A[19] && t < A[20] - .1) kort(g, t, A[19], A[20] - .15, KORT[3], KORT[2], 1090);
    // mobilen som filmer
    g.save(); g.fillStyle = 'rgba(20,20,40,.42)'; g.beginPath(); g.roundRect(44, 40, 190, 56, 28); g.fill(); if (sin(t * 4) > -.5) { g.fillStyle = '#ff4b3e'; g.beginPath(); g.arc(76, 68, 12, 0, 7); g.fill(); } g.fillStyle = '#fff'; g.font = '34px Outfit'; g.textAlign = 'left'; const q = Math.floor(t); g.fillText(`${String(Math.floor(q / 60)).padStart(2, '0')}:${String(q % 60).padStart(2, '0')}`, 102, 80); g.restore();
    const s = 1 - myk(0, .4, t + .15) + myk(SLUTT - .8, SLUTT - .1, t); if (s > .001) { g.fillStyle = `rgba(20,20,40,${Math.min(1, s)})`; g.fillRect(0, 0, 1920, 1080); } return c;
}
