// Tre runde bilder sydd på kartet: avtalen på stranda, brevet som kom for sent, og natta i Kirkwall. Hvert bilde er rundt (0,0) med radius 1180.
import { G, flate, strek, satin, sirkel, ror } from '/stiler/broderi.js'; import { klem, myk, bland, tilf, TAU } from '/stiler/kunst.js';
import { T, paa, mann, overkropp, hode, haand } from '../normandie-broderi/folk.js'; import { vann, bakke } from '../normandie-broderi/ting.js'; import * as Q from './ting.js'; import { DEL, traad } from './kart.js';
export const RAD = 1180; const blunk = (t, f = 0) => ((t + f) % 3.7 < 0.13 ? 1 : 0), gange = (f, l = 46) => { const a = f * TAU; return { fN: [2 + Math.cos(a) * l, -Math.max(0, Math.sin(a)) * 30], fF: [2 - Math.cos(a) * l, -Math.max(0, -Math.sin(a)) * 30], ned: 3 * Math.cos(2 * a) }; };
export const kant = (d) => { for (let k = 0; k < 24; k++) d.ny(`mkant|${k % 2}`, () => { const a0 = 0, a1 = TAU / 24, b = (r, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [r * Math.cos(a), r * Math.sin(a)]; }); return [satin(b(RAD - 6), G.gull, 30), satin(b(RAD + 34), G.rod, 34), satin(b(RAD + 74), G.gull, 26), flate(sirkel((RAD + 34) * Math.cos(a1 / 2), (RAD + 34) * Math.sin(a1 / 2), 13), k % 2 ? Q.B.ull : G.gull, { avst: 2.4, w: 3 })]; }, T(0, 0, 1, (k / 24) * TAU)); };
const himmelfugl = (g, p, x, y, n = 3) => DEL(g, (d) => { for (let i = 0; i < n; i++) Q.maake(d, T(x + i * 120 + 30 * Math.sin(p * 0.7 + i), y + 34 * Math.sin(i * 2 + p * 0.5), 0.8), Math.floor(p * 3 + i * 1.3)); });
const vannflate = (g, x0, x1, y, h, glid, farger) => { g.save(); g.beginPath(); g.rect(x0, y - 60, x1 - x0, h + 120); g.clip(); DEL(g, (d) => vann(d, x0, x1, y, h, glid, { farger })); g.restore(); };
export const ISLENDING = { kjortel: Q.B.vadmal, bord: G.rod, kappe: G.gronn, kappelengde: 150, hose: '#6b5a44', hode: { haar: '#a8602a', stil: 'langt', skjegg: 'langt' } };
/** 1: avtalen. Islendingen til venstre, kongens mann til høyre, seks skip på havet. */
export function avtalen(g, t, N, E) {
    const u = (a, b) => klem((t - a) / (b - a)), p = Math.floor(t * 12 + 1e-6) / 12, skipT = N(13) + 5.3, losT = N(14) + 3.2;
    DEL(g, (d) => { Q.fjell(d, T(-760, 40), 1, [[-420, 330, 330], [-60, 470, 360], [330, 280, 300]]); }); himmelfugl(g, p, 60, -360);
    vannflate(g, -1250, 1250, 20, 60, p * 18, ['#5f8c96']);
    // de seks skipene kommer ett for ett
    const X = [150, 390, 640, 880, 1090, 300], Y = [62, 48, 66, 50, 66, 168]; for (let i = 0; i < 5; i++) { const a = skipT + i * 0.42, v = myk(a, a + 2.2, t); if (v > 0) DEL(g, (d) => Q.knarr(d, T(bland(1420, X[i], v), Y[i] + 4 * Math.sin(p * 2 + i * 1.4), 0.4, 0.02 * Math.sin(p * 1.8 + i), -1), { v: Math.floor(p * 2 + i) & 3, stripe: [G.rod, G.blaa, G.gronn][i % 3] })); }
    vannflate(g, -1250, 1250, 96, 64, p * 24 + 90, [G.blaa]);
    { const v = myk(skipT + 5 * 0.42, skipT + 5 * 0.42 + 2.6, t); if (v > 0) DEL(g, (d) => Q.knarr(d, T(bland(1500, 720, v), 196 + 5 * Math.sin(p * 2), 0.82, 0.016 * Math.sin(p * 1.9), -1), { v: Math.floor(p * 2) & 3, last: t > losT + 1.4 ? 1 : 3 })); }
    vannflate(g, -1250, 1250, 200, 130, p * 30, [G.gronn, G.dyp]);
    DEL(g, (d) => { Q.jord(d, -1200, 1200, 330, 900, 3, ['#8c8a6a', '#7d7358', '#6b5f4c', '#5d5244']); Q.torvhus(d, T(-830, 338, 0.86)); for (const [x, y, s, v] of [[-560, 372, 0.4, 1], [-1010, 430, 0.5, 0], [560, 520, 0.45, 2], [-250, 560, 0.4, 1], [880, 420, 0.4, 0]]) Q.steinen(d, T(x, y, s), v); });
    // lasten kommer i land: mel, tømmer, og så brød og hus
    const L = (a, x, y, f, s = 1) => { const v = myk(a, a + 0.8, t); if (v > 0) DEL(g, (d) => f(d, T(bland(640, x, v), bland(190, y, v) - 130 * Math.sin(Math.PI * v), s))); };
    L(losT, 236, 440, (d, M) => Q.sekk(d, M, Q.B.korn), 1.0); L(losT + 0.4, 330, 456, (d, M) => Q.sekk(d, M), 1.0); L(losT + 0.8, 412, 446, (d, M) => Q.tonne(d, M), 1.0); L(losT + 1.2, 540, 540, (d, M) => Q.tommer(d, M), 0.95);
    { const n = Math.floor(7.99 * u(losT + 3.3, losT + 5.6)); if (n > 0) DEL(g, (d) => Q.stokkhus(d, T(790, 450, 1.1), n)); } L(losT + 2.4, 236, 346, (d, M) => Q.brod(d, M), 0.9);
    // de to som inngår avtalen
    const gir = myk(N(12) + 1.0, N(12) + 2.2, t), bok = myk(N(13) + 1.7, N(13) + 3.0, t), haandt = myk(N(15) - 0.6, N(15) + 0.5, t), se = t > skipT && t < N(15) - 0.6;
    const ax = -390, bx = bland(-20, -60, haandt), Yg = 590, sekkX = bland(-262, -120, gir), hyh = [150, -118];
    DEL(g, (d) => { mann(d, T(ax, Yg, 1.12), { ...ISLENDING, hode: { ...ISLENDING.hode, munn: haandt > 0.5 || bok > 0.8 ? 'smil' : 'flat', bryn: se ? 'opp' : 'rolig', blikk: [se ? 1 : 0.8, se ? -0.4 : 0.2], lukk: blunk(t) }, hN: gir < 1 ? [bland(70, 120, gir), -56] : bok > 0.6 && !haandt ? [66, -70] : [40, -30], hF: haandt > 0.02 ? [bland(80, 158, haandt), -120] : gir < 1 ? [bland(100, 160, gir), -70] : bok > 0.6 ? [112, -92] : [80, -30], sN: 'grip', sF: haandt > 0.6 ? 'grip' : 'flat', tN: (e, h, m) => { if (bok > 0.95 && t < N(15) + 2) Q.lovbok(e, m.multiply(T(88, -92 + 60 * haandt, 0.8, -0.05))); } });
        mann(d, T(bx + 100, Yg - 6, 1.12, 0, -1), { kjortel: G.blaa, bord: G.gull, kappe: G.rod, kappelengde: 140, hose: '#4b4038', hode: { haar: '#cdb27a', skjegg: 'helt', lue: 'hette', luefarge: G.dyp, munn: haandt > 0.5 ? 'smil' : 'flat', blikk: [0.8, 0.1], lukk: blunk(t, 1.6) }, hN: gir > 0.9 && t < N(13) + 1 ? [96, -40] : [44, -30], hF: haandt > 0.02 ? [bland(80, 150, haandt), -112] : bok > 0 && bok < 1 ? [bland(60, 150, bok), -100] : se ? [-90, -190] : gir > 0.6 && t < N(13) + 1 ? [112, -70] : [70, -36], sF: se ? 'pek' : haandt > 0.6 ? 'grip' : 'flat', vF: se ? -1 : 1 }); });
    // skatten: sekken går fra den ene til den andre. Loven går tilbake.
    if (t > N(12) - 6) { const v = gir, s2 = myk(N(13) + 0.2, N(13) + 1, t); DEL(g, (d) => Q.sekk(d, T(bland(bland(-262, -92, v), 40, s2), bland(530 - 26 * Math.sin(Math.PI * v), Yg + 6, s2), 0.9), '#b7a07a')); } if (bok > 0.02 && bok <= 0.95) DEL(g, (d) => Q.lovbok(d, T(bland(-90, -291, bok), 250, bland(0.9, 0.896, bok), -0.05)));
    // tråden rundt hendene
    if (haandt > 0.5) { const q = u(N(15) + 0.5, N(15) + 1.8); if (q > 0) { const P = []; for (let i = 0; i <= 90; i++) { const a = (i / 90) * TAU * 3; P.push([-168 + (62 + i * 0.12) * Math.cos(a), 218 + (24 + i * 0.05) * Math.sin(a)]); } P.push([-92, 240], [-80, 272], [-94, 310]); g.save(); const f = strek(P, G.rod, 7)[0]; DEL(g, (d) => d.ny('knyttet', () => [f]), { q, tegnet: 0 }); g.restore(); } }
}
/** 2: to bønder krangler om beitet. Brevet kommer når alt er ordnet. */
export function brevet(g, t, N, E) {
    const u = (a, b) => klem((t - a) / (b - a)), p = Math.floor(t * 12 + 1e-6) / 12, A = N(18), enig = A + 3.6, brev = A + 5.4, venn = t > enig;
    // sola går over himmelen mens dagene går
    const dag = u(A + 2.6, brev + 0.4); DEL(g, (d) => Q.sol(d, T(bland(-700, 640, (dag * 3) % 1.0001), -60 - 230 * Math.sin(Math.PI * ((dag * 3) % 1.0001)), 1.5, p * 0.2)));
    DEL(g, (d) => { Q.fjell(d, T(-300, 60), 2, [[-560, 240, 420], [120, 250, 460], [760, 210, 380]], '#6f8a5c', 0); }); himmelfugl(g, p, -200, -430, 4); vannflate(g, -1250, 1250, 40, 110, p * 22, ['#5f8c96', G.blaa]);
    DEL(g, (d) => { Q.jord(d, -1200, 1200, 170, 1080, 6, ['#8c9a6a', '#7f9058', '#6f7f4a', '#5f6f42', '#53623a']); Q.torvhus(d, T(-760, 250, 0.7)); Q.torvhus(d, T(820, 262, 0.62)); });
    DEL(g, (d) => { if (!venn) { Q.gjerde(d, T(0, 360, 1.15)); } else { Q.gjerde(d, T(420, 330, 0.9)); } });
    const sint = !venn && t > A + 0.8, rist = Math.sin(p * 11) * 12, lu = blunk(t, 0.6), ser = t > brev + 1.5;
    DEL(g, (d) => { Q.sau(d, T(-90, 470, 1.1, 0, -1), { ned: Math.sin(p * 0.9) > -0.2 }); Q.sau(d, T(330, 420, 0.9), { ned: Math.sin(p * 0.7 + 2) > 0 });
        mann(d, T(venn ? -330 : -330, 560, 1.06), { kjortel: G.rust, bord: Q.B.ull, hose: '#5a4d3c', hode: { haar: '#6b4a30', skjegg: 'helt', bryn: ser ? 'opp' : sint ? 'sint' : 'rolig', munn: sint ? (Math.sin(p * 9) > 0 ? 'skrik' : 'aapen') : 'smil', blikk: [ser ? 1 : 0.8, ser ? -0.2 : 0], lukk: sint ? 0 : lu }, hN: sint ? [60, -210 + rist] : [30, -20], sN: 'neve', hF: sint ? [150, -120 - rist] : [bland(90, 196, myk(enig, enig + 0.7, t)), -112], sF: sint ? 'pek' : 'grip' });
        mann(d, T(bland(170, 100, myk(enig, enig + 0.7, t)), 556, 1.02, 0, -1), { kjortel: G.blaa, bord: G.gull, hose: '#4b4038', hode: { haar: '#d0a860', skjegg: 'langt', stil: 'langt', bryn: ser ? 'opp' : sint ? 'sint' : 'rolig', munn: sint ? (Math.sin(p * 9) <= 0 ? 'skrik' : 'sur') : 'smil', blikk: [ser ? -1 : 0.8, ser ? -0.2 : 0], lukk: sint ? 0 : blunk(t, 2.1) }, hN: sint ? [20, -60] : [30, -20], hF: sint ? [140, -190 + rist] : [bland(90, 186, myk(enig, enig + 0.7, t)), -112], sF: sint ? 'neve' : 'grip' }); });
    // sendebudet
    if (t > brev - 0.3) { const v = klem((t - brev + 0.3) / 2.3), x = bland(1230, 560, v), staar = v >= 1; DEL(g, (d) => mann(d, T(x, 640, 1.06, 0, -1), { ...(staar ? {} : gange(p * 1.9, 60)), sving: staar ? 0 : -0.6, kjortel: G.rod, bord: G.gull, kappe: G.dyp, kappelengde: 100, vind: staar ? 0 : 0.9, hode: { haar: '#4b3a2c', bryn: staar ? 'skjev' : 'opp', munn: staar ? 'flat' : 'aapen', blikk: [0.9, 0], stor: 1, lukk: blunk(t, 1.1) }, hN: [30, -40], hF: [150, -190 + (staar ? 40 * myk(E(18) + 1.2, E(18) + 2, t) : 8 * Math.sin(p * 9))], sF: 'grip', tF: (e, h, m) => Q.brev(e, m.multiply(T(182, -210 + (staar ? 40 * myk(E(18) + 1.2, E(18) + 2, t) : 0), 1.15, 0.06 * Math.sin(p * 3), -1))) })); }
}
/** 3: Kirkwall, desember 1263. Kongen dør mens lyset brenner ned. */
export function kirkwall(g, t, N, E) {
    const u = (a, b) => klem((t - a) / (b - a)), p = Math.floor(t * 12 + 1e-6) / 12, slutt = E(22) + 1.1, lys = 1 - myk(slutt, slutt + 0.8, t), pust = 6 * Math.round(2 * (0.5 + 0.5 * Math.sin(p * 1.5)) * (t < slutt ? 1 : 0)) / 2;
    g.fillStyle = 'rgba(24,30,48,.80)'; g.fillRect(-1300, -1300, 2600, 2600);
    DEL(g, (d) => d.ny('kmur', () => { const l = []; for (let j = 0; j < 14; j++) for (let i = 0; i < 17; i++) { const x = -1290 + i * 155 + (j % 2) * 77, y = -700 + j * 76; l.push(`M${x},${y} h140 M${x},${y} v66`); } return [strek(l.join(' '), '#56617a', 3)]; }));
    DEL(g, (d) => Q.vindu(d, T(-20, -50, 1.1))); { g.save(); g.beginPath(); g.rect(-116, -310, 192, 256); g.clip(); const r = tilf(4); DEL(g, (d) => { for (let i = 0; i < 26; i++) { const x = -136 + r() * 240, y0 = r() * 280, v = 26 + r() * 22; Q.snofnugg(d, T(x + 8 * Math.sin(p + i), -320 + ((y0 + p * v) % 270), 0.6 + r() * 0.5, p * 0.4 + i)); } }); g.restore(); }
    DEL(g, (d) => { d.ny('kgulv', () => [flate('M-1300,470 H1300 V900 H-1300Z', '#3a3540', { dir: 0, avst: 3.4 }), strek('M-1300,540 H1300 M-1300,620 H1300 M-1300,710 H1300', '#1f1d28', 4)]); });
    // geistlig og høvding ved senga
    DEL(g, (d) => { mann(d, T(-520, 520, 1.12), { lang: 1, kjortel: Q.B.ull, bord: G.gull, kappe: G.gronn, kappelengde: 170, hode: { haar: '#cfc6b0', stil: 'tonsur', munn: 'flat', bryn: 'trist', blikk: [0.7, 0.8], lukk: t > slutt + 0.9 ? 1 : blunk(t, 0.4) }, hr: 0.14, hN: [60, -110], hF: [76, -112], sN: 'flat', sF: 'flat', vriN: -0.9, vriF: -0.9 });
        Q.seng(d, T(40, 520, 1.25)); Q.pute(d, T(40, 520, 1.25)); hode(d, T(-160, 330, 1.05, -1.22), { haar: '#cfc6b0', stil: 'langt', skjegg: 'helt', skjeggfarge: '#cfc6b0', bryn: 'rolig', munn: 'flat', blikk: [0.3, 0.2], lukk: t > N(22) + 3.2 ? 1 : 0.5 }); Q.teppe(d, T(40, 520, 1.25), pust);
        mann(d, T(560, 540, 1.1, 0, -1), { kjortel: G.dyp, bord: G.gull, kappe: G.rod, kappelengde: 150, hode: { haar: '#6b4a30', skjegg: 'helt', bryn: 'trist', munn: 'sur', blikk: [0.7, 0.7], lukk: t > slutt + 1.1 ? 1 : blunk(t, 2) }, hr: 0.16 + 0.1 * myk(slutt + 0.6, slutt + 1.6, t), hN: [34, -70], hF: [54, -74], tF: null }); });
    DEL(g, (d) => { Q.stake(d, T(330, 620, 1.25)); Q.flamme(d, T(330, 620, 1.25), Math.floor(p * 7), lys); });
    // lyset i rommet
    const q = g.createRadialGradient(330, 215, 20, 200, 240, 1050); const s = lys * (1 + 0.03 * Math.sin(t * 9) + 0.02 * Math.sin(t * 23)); g.save(); g.globalCompositeOperation = 'soft-light'; q.addColorStop(0, `rgba(255,206,120,${0.95 * s})`); q.addColorStop(0.4, `rgba(240,160,80,${0.5 * s})`); q.addColorStop(1, 'rgba(10,14,34,.6)'); g.fillStyle = q; g.fillRect(-1300, -1300, 2600, 2600); g.restore();
    const m = g.createRadialGradient(330, 215, 60, 160, 260, 1100); m.addColorStop(0, `rgba(10,14,32,${0.3 * (1 - lys)})`); m.addColorStop(0.5, `rgba(10,14,32,${bland(0.14, 0.36, 1 - lys)})`); m.addColorStop(1, 'rgba(8,10,26,.66)'); g.fillStyle = m; g.fillRect(-1300, -1300, 2600, 2600);
    if (t > slutt) { const a = u(slutt, slutt + 0.5) * (1 - u(slutt + 3, slutt + 4.6)), P = []; for (let k = 0; k <= 40; k++) { const e = k / 40; P.push([330 + 26 * e * Math.sin(e * 7 - t * 1.6), 250 - e * 260 * myk(slutt, slutt + 2, t)]); } g.save(); g.globalAlpha = a * 0.8; DEL(g, (d) => d.ny(`rk|${p}`, () => [strek(P, '#aeb4bd', 5)])); g.restore(); }
}
