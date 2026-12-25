import { W, H, TAU, BLEKK, lerret, til, mix, flate, strek, ell, boks, lem, ved, haand, merketekst, pil, kamerafilter, P } from '/stiler/vlogg.js';
import { T, hode, kropp, erme, selfiearm, mikke } from '/stiler/tuva.js';
const bak = new Map(); /** Uskarp bakgrunn. Tegnes én gang og gjenbrukes, dx flytter den litt. */
const uskarp = (g, px, fn, navn, dx = 0) => { if (!bak.has(navn)) { const [c, q] = lerret(), [d, r] = lerret(); fn(q); r.filter = `blur(${px}px)`; r.drawImage(c, -12, -8, W + 24, H + 16); bak.set(navn, d); } g.drawImage(bak.get(navn), -40 + dx, -22, W + 80, H + 45); };
export const grad = (g, y0, y1, ...f) => { const l = g.createLinearGradient(0, y0, 0, y1); f.forEach((x, i) => l.addColorStop(i / (f.length - 1), x)); return l; };

/** En romer i bakgrunnen. Null er bakken. */
export function romer(g, x, y, s, f) {
    ved(g, x, y, s, 0, (q) => {
        lem(q, [['M-22,-10 L-22,-90', 26], ['M22,-10 L22,-90', 26]], f.hud, 6); flate(q, 'M-40,-2 L-6,-2 L-6,-18 L-36,-18 Z M6,-2 L42,-2 L38,-18 L6,-18 Z', '#7a4526', { w: 5 });
        flate(q, 'M-62,-330 C-84,-240 -80,-150 -76,-74 L76,-74 C80,-150 84,-240 62,-330 Z', f.drakt, { mork: f.m, d: [-14, 0] }); strek(q, 'M-74,-206 Q0,-190 74,-206', 9, f.belte ?? '#7a4526');
        lem(q, f.arm ? [[f.arm, 28]] : [['M58,-306 Q96,-250 74,-190', 28]], f.hud, 6); lem(q, [['M-58,-306 Q-98,-250 -78,-186', 28]], f.hud, 6);
        flate(q, 'M-66,-334 C-40,-352 40,-352 66,-334 L74,-276 L-74,-276 Z', f.drakt, { w: 0 });
        flate(q, boks(-18, -372, 36, 44, 8), f.hud, { w: 6 }); flate(q, ell(0, -412, 46, 54), f.hud, { mork: f.sk, d: [-8, -4] });
        flate(q, 'M-52,-410 C-60,-480 60,-484 52,-410 C40,-446 -36,-450 -52,-410 Z', f.haar, { w: 6 }); if (f.kvinne) flate(q, ell(0, -478, 28, 22), f.haar, { w: 6 });
        for (const k of [-1, 1]) flate(q, ell(k * 17 + 2, -412, 5, 7), BLEKK, { w: 0 }); strek(q, 'M-14,-386 Q2,-374 18,-386', 5);
        if (f.skjegg) flate(q, 'M-46,-404 C-44,-346 44,-346 46,-404 C24,-384 -24,-384 -46,-404 Z', f.haar, { w: 6 });
    });
}
export const kasse = (g, x, w, y0, y1, farge, m, tak) => { flate(g, boks(x, y0, w, y1 - y0), farge, { mork: m, d: [-w * .12, 0], w: 6 }); if (tak) { flate(g, `M${x - 26},${y0 + 6} L${x + 20},${y0 - 56} L${x + w - 20},${y0 - 56} L${x + w + 26},${y0 + 6} Z`, '#c9583a', { mork: '#a23f2c', d: [0, -18], w: 6 }); for (let i = 1; i < w / 34; i++) strek(g, `M${x + i * 34},${y0 - 52} l-4,54`, 4, '#8d3324'); } };
export function gata(g, folk = true) {
    g.fillStyle = grad(g, 0, 620, '#58b7dc', '#a9e0e2', '#ffeec2'); g.fillRect(0, 0, W, H);
    for (const [x, y, s] of [[260, 150, 1], [1250, 90, .8], [1660, 210, 1.15]]) ved(g, x, y, s, 0, (q) => { q.fillStyle = '#fff'; for (const [a, b, r] of [[-90, 10, 46], [-30, -16, 66], [46, -6, 56], [104, 14, 36]]) q.fill(ell(a, b, r, r * .72)); });
    flate(g, 'M250,640 C420,560 600,330 716,226 C760,196 800,214 838,206 C900,196 930,220 976,262 C1120,400 1290,570 1480,640 Z', '#6d8f8a', { mork: '#4d6f77', d: [-60, 0], w: 7 });
    g.save(); g.clip(P('M250,640 C420,560 600,330 716,226 C760,196 800,214 838,206 C900,196 930,220 976,262 C1120,400 1290,570 1480,640 Z')); for (let i = 0; i < 90; i++) { const x = 300 + til(i) * 1120, y = 470 + til(i + 50) * 170; g.fillStyle = i % 3 ? '#5f9a55' : '#7fb35e'; g.fill(ell(x, y, 46, 14)); } g.restore();
    kasse(g, -60, 330, 250, 900, '#e9b26e', '#c98a4c', true); kasse(g, 250, 230, 360, 860, '#d9694a', '#b34c36', true); kasse(g, 460, 170, 440, 820, '#f3d9a4', '#d0ac74', true); kasse(g, 1130, 180, 450, 820, '#f0c98c', '#cc9c60', true);
    for (const [x, y, w, h] of [[20, 380, 70, 100], [150, 380, 70, 100], [330, 480, 60, 84], [510, 540, 46, 64], [1190, 540, 50, 70]]) flate(g, boks(x, y, w, h, 4), '#4a2b34', { w: 6 });
    flate(g, 'M-20,820 L700,760 L1160,760 L1940,860 L1940,1090 L-20,1090 Z', '#c9b99c', { w: 6 }); for (let i = 0; i < 60; i++) { const y = 780 + (i % 8) * 40, x = til(i) * 1920; flate(g, ell(x, y, 50 + (y - 760) * .16, 14 + (y - 760) * .05), i % 2 ? '#d8cab0' : '#b8a688', { w: 4, strek: '#8f7d68' }); }
    // gatekjøkkenet til høyre
    kasse(g, 1300, 700, 170, 900, '#c8472f', '#98301f', false); flate(g, boks(1390, 330, 600, 330), '#43222b', { w: 8 });
    for (let i = 0; i < 9; i++) flate(g, `M${1290 + i * 80},176 l80,0 l0,120 q-40,40 -80,0 Z`, i % 2 ? '#fff1d6' : '#e8a02e', { w: 6 });
    strek(g, 'M1400,440 L1920,440', 14, '#7a4526'); for (let i = 0; i < 7; i++) ved(g, 1440 + i * 74, 436, .8, 0, (q) => flate(q, 'M-14,-70 C-34,-54 -30,-10 -10,0 L10,0 C30,-10 34,-54 14,-70 Z', i % 2 ? '#c96a3c' : '#a94f2f', { w: 6 }));
    romer(g, 1600, 960, 1.05, { hud: '#c98a5e', sk: '#a86c46', drakt: '#f6e6c4', m: '#d8bd90', haar: '#33211e', skjegg: true, arm: 'M58,-306 Q120,-270 130,-190' });
    flate(g, boks(1330, 700, 620, 300), '#f1d08e', { w: 8, mork: '#cf9f58', d: [0, -30] }); flate(g, boks(1300, 664, 660, 54, 8), '#fff0d2', { w: 8 });
    for (let i = 0; i < 4; i++) { flate(g, ell(1400 + i * 140, 676, 54, 15), '#8d3f25', { w: 7 }); flate(g, ell(1400 + i * 140, 680, 40, 9), ['#d9883a', '#7c9a4a', '#b5452f', '#e0b04c'][i], { w: 0 }); }
    if (folk) { romer(g, 1080, 930, .74, { hud: '#e2a678', sk: '#c08258', drakt: '#4f86b8', m: '#3b6794', haar: '#6b3b22', kvinne: true }); romer(g, 330, 960, .8, { hud: '#a9714b', sk: '#875538', drakt: '#7fb069', m: '#5e8d4d', haar: '#241a1a' }); }
}
/** Snegle på spyd */
export function sneglespyd(g) { strek(g, 'M0,60 L0,-250', 16); strek(g, 'M0,60 L0,-250', 8, '#d9a15c'); for (const y of [-80, -150, -218]) { flate(g, `M-52,${y + 26} C-60,${y + 6} 40,${y + 4} 60,${y + 22} C64,${y + 34} -46,${y + 38} -52,${y + 26} Z`, '#c9a27a', { w: 6 }); flate(g, ell(4, y, 37, 33), '#a5673c', { mork: '#7c4627', d: [-8, -7], w: 7 }); strek(g, `M6,${y} m0,0 q9,-8 9,4 q-2,14 -17,10 q-16,-8 -8,-24 q14,-16 32,-3`, 5); } }
export const varsel = (g, x, y, s) => { g.save(); g.font = '40px Anton'; const w = g.measureText(s).width + 84; flate(g, boks(x, y, w, 66, 33), 'rgba(24,16,34,.82)', { w: 0 }); g.fillStyle = '#ff4d3d'; g.fill(ell(x + 36, y + 33, 12)); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(s, x + 60, y + 35); g.restore(); };

/** o: hode (uttrykk), nikk, dx/dy (håndholdt kamera), spyd (vinkel), tekst (0-1, størrelsen på klistremerkene) */
export function pompeii(g, t, o = {}) {
    uskarp(g, 4, gata, 'gata', -(o.dx ?? 0) * 1.6);
    g.save(); g.translate(30 + (o.dx ?? 0), 26 + (o.dy ?? 0));
    ved(g, 690, 850, 1.22, -.03, (q) => kropp(q));
    selfiearm(g, 940, 930);
    ved(g, 700, 560, 1.28, -.07 + (o.nikk ?? 0), (q) => hode(q, { vri: .35, munn: 'glis', aapen: .55, bryn: [.9, .35], blikk: [.75, -.1], sving: -.8, ...o.hode }));
    erme(g, 'M350,1040 C240,1080 170,1000 196,880', 130); ved(g, 200, 850, 1.25, .08 + (o.spyd ?? 0), (q) => { ved(q, 0, -88, 1, .05, sneglespyd); haand(q, 'grep', T.hud, T.skygge); });
    flate(g, 'M118,856 L286,872 L278,924 L112,906 Z', '#fff3dc', { w: 8 });
    g.restore();
    kamerafilter(g, { lys: [1300, 120] });
    const k = o.tekst ?? 1; if (k > .01) ved(g, 1430, 240, k, 0, (q) => { q.translate(-1430, -240); merketekst(q, 'SNEGLER', 1420, 170, { px: 190, font: 'Anton', r: -.05, farge: '#ffd23c', kant: 34, kantfarge: BLEKK }); merketekst(q, 'til lunsj?!', 1440, 330, { px: 116, r: -.05, farge: '#e8432e', kant: 26 }); pil(q, 1080, 120, 340, 420, 270); });
    varsel(g, 48, 44, 'POMPEII, ÅR 79');
}
/** o: hode, trykk (0-1, fingeren mot knappen), tid (virvelen), lys, tekst */
export function kjokken(g, t, o = {}) {
    uskarp(g, 2.5, (q) => {
        q.fillStyle = grad(q, 0, 900, '#3b3568', '#6a4a86'); q.fillRect(0, 0, W, H); for (let y = 0; y < 9; y++) for (let x = 0; x < 13; x++) flate(q, boks(x * 160 - (y % 2) * 80, y * 84, 150, 74, 6), til(x * 7 + y * 13) > .5 ? '#5a4a8a' : '#524380', { w: 0 });
        flate(q, boks(90, 90, 380, 380, 12), '#fff1d6', { w: 9 }); flate(q, boks(116, 116, 328, 328), '#141a3c', { w: 7 }); for (let i = 0; i < 26; i++) { q.fillStyle = '#fff'; q.fill(ell(124 + til(i) * 310, 124 + til(i + 40) * 300, 2 + til(i + 9) * 3)); } q.fillStyle = '#ffe9a8'; q.fill(ell(360, 196, 40)); strek(q, 'M280,116 L280,444 M116,280 L444,280', 12, '#fff1d6');
    }, 'kjokken');
    flate(g, boks(-20, 860, 1960, 260), '#d98a52', { mork: '#b5683a', d: [0, -200], w: 9 }); strek(g, 'M60,960 q300,-20 620,8 M900,1000 q400,24 900,-10', 5, '#a85c32');
    // lyset fra Mikke
    g.save(); g.globalCompositeOperation = 'screen'; const l = g.createRadialGradient(1290, 640, 20, 1290, 640, 900); l.addColorStop(0, 'rgba(120,255,225,.8)'); l.addColorStop(1, 'rgba(40,120,160,0)'); g.fillStyle = l; g.fillRect(0, 0, W, H); g.restore();
    ved(g, 620, 800, 1.06, .02, (q) => kropp(q)); ved(g, 640, 530, 1.1, .06, (q) => hode(q, { vri: .85, munn: 'smil', bryn: [.2, .9], blikk: [1, .25], sving: .3, ...o.hode }));
    ved(g, 1380, 900, 1.32, 0, (q) => mikke(q, o.tall ?? '0079', { lys: o.lys ?? 1, t: o.tid ?? 0 }));
    const f = (1 - (o.trykk ?? 1)) * 60; erme(g, `M850,1010 C1010,1080 1200,${1100 + f} ${1380 - f},${1010 + f}`, 118); ved(g, 1410 - f, 990 + f, 1.02, .75, (q) => haand(q, 'pek', T.hud, T.skygge));
    for (const [x, y, r] of [[230, 930, .3], [120, 960, -.2]]) ved(g, x, y, 1, r, (q) => flate(q, boks(-64, -44, 128, 88, 6), '#fff6d8', { w: 6 }));
    g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(80,255,220,.25)'; g.fillRect(0, 0, W, H); g.restore(); kamerafilter(g, { lys: [1290, 640, 'rgba(170,255,235,.6)'], vignett: '#8f7fae' });
    if ((o.tekst ?? 1) > .5) merketekst(g, '79 sekunder\n= år 79', 1330, 120, { px: 104, r: -.04, farge: '#ff7a4d', kant: 26 }), pil(g, 1640, 200, 1640, 520, -70, '#ffc93c');
}
export function disken(g, t) {
    g.fillStyle = '#c23f2a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { g.fillStyle = i % 2 ? 'rgba(140,30,20,.22)' : 'rgba(255,180,120,.16)'; g.fill(ell(til(i) * W, til(i + 400) * 420, 30 + til(i + 7) * 80, 10 + til(i + 5) * 26, til(i) * 3)); }
    // gresk nøkkel og maleriet av hanen
    for (let i = 0; i < 17; i++) strek(g, `M${i * 120 - 30},76 l0,-48 l84,0 l0,34 l-44,0 l0,-14`, 9, '#ffd98c');
    flate(g, boks(1330, 120, 330, 270, 6), '#f6dfae', { w: 9 }); ved(g, 1490, 270, 1.05, 0, (q) => { flate(q, 'M-96,-40 C-150,-120 -60,-124 -40,-50 C-10,-30 30,-40 40,-84 C50,-120 96,-110 92,-72 C90,-20 70,50 6,56 C-60,58 -90,16 -96,-40 Z', '#b5562f', { mork: '#8a3b22', w: 7 }); flate(q, 'M46,-104 q4,-28 18,-8 q12,-26 20,0 q18,-8 10,14 Z', '#e8432e', { w: 6 }); flate(q, 'M92,-84 l28,10 l-28,10 Z', '#f0b13c', { w: 6 }); q.fillStyle = BLEKK; q.fill(ell(74, -84, 6)); strek(q, 'M-10,58 l-4,42 l-18,8 m18,-8 l16,8 M24,52 l4,46 l-16,10 m16,-10 l18,8', 7); });
    flate(g, 'M-20,400 L1940,400 L1940,820 L-20,820 Z', '#fff0d2', { mork: '#e2c28e', d: [0, -330], w: 10 }); for (let i = 0; i < 40; i++) flate(g, `M${til(i) * 1900},${430 + til(i + 3) * 350} l${30 + til(i + 8) * 40},${-14 + til(i) * 20} l-10,34 l-36,4 Z`, ['#e9cfa0', '#d9a58a', '#c9c3b4', '#f7e3b8'][i % 4], { w: 0 });
    flate(g, boks(-20, 820, 1960, 280), '#e0a24e', { mork: '#b97a30', d: [0, -210], w: 10 });
    const mat = [['and', '#a9552c'], ['gris', '#e08a6a'], ['geit', '#8c5a34'], ['fisk', '#5f93a6'], ['snegler', '#8a7a48']];
    mat.forEach(([n, f], i) => { const x = 230 + i * 365, y = 560; flate(g, ell(x, y, 158, 92), '#b9603a', { mork: '#8f4226', d: [0, -16], w: 10 }); flate(g, ell(x, y + 6, 126, 68), '#5b2618', { w: 8 }); g.save(); g.clip(ell(x, y + 6, 122, 64)); flate(g, ell(x, y + 34, 128, 56), f, { w: 6 }); for (let k = 0; k < 9; k++) flate(g, ell(x - 90 + til(k + i * 9) * 180, y + 4 + til(k + i * 5) * 44, 24, 15, til(k) * 3), k % 3 ? f : '#d9b26a', { mork: 'rgba(40,10,10,.28)', d: [-5, -5], w: 5 });
        if (i === 4) for (const [a, b] of [[-46, 18], [18, 6], [56, 30]]) { flate(g, ell(x + a, y + b, 25, 22), '#a5673c', { mork: '#7c4627', d: [-6, -5], w: 6 }); strek(g, `M${x + a + 2},${y + b} q7,-6 6,4 q-3,10 -13,6 q-11,-8 0,-18`, 4); } if (i === 3) flate(g, `M${x - 60},${y + 16} C${x - 20},${y - 20} ${x + 30},${y - 10} ${x + 52},${y + 14} l28,-20 l-2,44 l-26,-18 C${x + 20},${y + 48} ${x - 30},${y + 46} ${x - 60},${y + 16} Z`, '#8fc0cc', { w: 6 }); g.restore();
        for (const k of [-1, 0, 1]) { g.save(); g.globalAlpha = .55; strek(g, `M${x + k * 46},${y - 80} q-24,-36 0,-66 t0,-60`, 9, '#fff'); g.restore(); } });
    kamerafilter(g, { lys: [900, 200] });
    mat.forEach(([n], i) => merketekst(g, n, 230 + i * 365, 706, { px: 84, r: (i % 2 ? 1 : -1) * .05, kant: 20 }));
    // Tuva i hjørnet, og hånda med øse
    ved(g, 236, 1090, .72, .05, (q) => kropp(q)); ved(g, 240, 990, .64, .1, (q) => hode(q, { vri: .6, munn: 'skeptisk', bryn: [-.5, 1], blikk: [.8, -.5], lokk: .16 }));
    merketekst(g, 'Alt dette fant de rester av i krukkene.', 1200, 950, { px: 66, r: -.015, kant: 18 }); pil(g, 1580, 880, 1660, 770, 20);
}
export function kloster(g, t) {
    uskarp(g, 3, (q) => {
        q.fillStyle = grad(q, 0, H, '#121433', '#2a2350'); q.fillRect(0, 0, W, H); for (let y = 0; y < 14; y++) for (let x = -1; x < 14; x++) flate(q, boks(x * 150 + (y % 2) * 75, y * 80, 144, 74, 10), ['#2b2a55', '#302e5c', '#26254c'][Math.floor(til(x * 3 + y * 17) * 3)], { w: 0 });
        for (const x of [1180, 1560]) { const d = `M${x},620 L${x},260 Q${x + 10},130 ${x + 110},70 Q${x + 210},130 ${x + 220},260 L${x + 220},620 Z`; flate(q, d, '#5f7fd0', { w: 22, strek: '#1a1838' }); q.save(); q.clip(P(d)); q.fillStyle = grad(q, 60, 620, '#31489a', '#86a4e6'); q.fillRect(x, 0, 220, 640); if (x > 1500) { q.fillStyle = '#fff4cc'; q.fill(ell(x + 130, 230, 44)); } for (let i = 0; i < 14; i++) { q.fillStyle = '#fff'; q.fill(ell(x + til(i + x) * 220, 90 + til(i + 7) * 380, 3)); } q.restore(); strek(q, `M${x + 110},80 L${x + 110},620 M${x},330 L${x + 220},330`, 10, '#1a1838'); }
        for (const [x, s] of [[1130, .92], [1390, 1], [1660, 1.08]]) ved(q, x, 1060, s, 0, (r) => { flate(r, 'M-120,40 C-130,-160 -96,-300 -70,-350 C-40,-420 40,-420 70,-350 C96,-300 130,-160 120,40 Z', '#3a2c3c', { mork: '#281d30', w: 8 }); flate(r, ell(6, -330, 42, 52), '#d9a27c', { mork: '#a8745c', w: 7 }); strek(r, 'M-14,-334 q9,8 18,0 M14,-334 q9,8 18,0', 5); flate(r, ell(8, -298, 10, 13), '#5a2030', { w: 5 }); flate(r, 'M-26,-200 L36,-200 L36,-140 L-26,-140 Z', '#e8d3a0', { w: 6 }); });
    }, 'kloster');
    ved(g, 640, 880, 1.22, .02, (q) => { kropp(q); flate(q, 'M-320,660 C-330,200 -260,40 -120,-20 C-60,40 60,40 120,-20 C260,40 330,200 320,660 Z', '#5a4038', { mork: '#402b2c', d: [-28, -10] }); strek(q, 'M0,40 L6,640 M-120,120 q-30,200 -40,420 M140,130 q30,200 30,420', 7, '#33211f'); });
    selfiearm(g, 900, 960, '#5a4038', '#402b2c');
    ved(g, 650, 560, 1.26, .05, (q) => { flate(q, 'M-232,190 C-290,-60 -230,-330 0,-352 C230,-330 290,-60 232,190 C200,260 -200,260 -232,190 Z', '#5a4038', { mork: '#402b2c', d: [-24, -10] }); hode(q, { vri: .1, munn: 'snakk', aapen: .25, bryn: [.7, .7], blikk: [.7, 0], oye: 1.08, hatt: false, sving: 0 }); flate(q, 'M-214,60 C-240,-150 -170,-290 0,-296 C170,-290 240,-150 214,60 C196,-120 130,-206 0,-208 C-130,-206 -196,-120 -214,60 Z', '#6b4c40', { mork: '#4a3230', d: [-10, -18] }); });
    lem(g, [['M330,1090 C250,1090 210,1010 250,930', 130]], '#5a4038', 8, '#402b2c'); ved(g, 262, 900, 1.12, .12, (q) => { flate(q, boks(-15, -240, 30, 150, 6), '#fff3d0', { w: 7 }); flate(q, 'M0,-330 C34,-292 26,-252 0,-250 C-26,-252 -34,-292 0,-330 Z', '#ffb13c', { w: 6 }); flate(q, 'M0,-300 C14,-280 12,-260 0,-258 C-12,-260 -14,-280 0,-300 Z', '#fff3b0', { w: 0 }); haand(q, 'grep', T.hud, T.skygge); });
    g.save(); g.globalCompositeOperation = 'soft-light'; const l = g.createRadialGradient(290, 600, 10, 290, 600, 1000); l.addColorStop(0, 'rgba(255,200,90,1)'); l.addColorStop(.5, 'rgba(255,150,70,.45)'); l.addColorStop(1, 'rgba(20,10,80,.7)'); g.fillStyle = l; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'screen'; const m = g.createRadialGradient(290, 580, 5, 290, 580, 330); m.addColorStop(0, 'rgba(255,200,110,.75)'); m.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = m; g.fillRect(0, 0, W, H); g.restore();
    kamerafilter(g, { vignett: '#7a6c9c' });
    merketekst(g, '24 TIMER', 1430, 190, { px: 200, font: 'Anton', r: -.04, farge: '#ffd23c', kant: 34, kantfarge: BLEKK }); merketekst(g, 'som munk', 1450, 350, { px: 124, r: -.04, farge: '#e8432e', kant: 26 }); varsel(g, 48, 44, 'MIDNATT. IKKE VEKK NOEN.');
}
/** Banneret til kanalsida. Bare stripa fra y = 300 til 780 brukes (4:1), så ingen tekst blir kuttet. */
export function banner(g, t) {
    uskarp(g, 4, gata, 'gata'); g.save(); g.beginPath(); g.rect(0, 300, W, 480); g.clip();
    ved(g, 400, 800, .8, -.02, (q) => kropp(q)); ved(g, 405, 596, .8, -.05, (q) => hode(q, { vri: .5, munn: 'glis', aapen: .5, bryn: [.9, .4], blikk: [.8, 0], sving: -.5 }));
    ved(g, 1590, 782, 1.18, .02, (q) => mikke(q, '0079')); g.restore(); kamerafilter(g, { lys: [960, 200], vignett: '#e6d6de' });
    merketekst(g, 'TUVA', 960, 470, { px: 190, font: 'Anton', r: -.03, farge: '#ffd23c', kant: 34, kantfarge: BLEKK }); merketekst(g, 'i feil tid', 980, 640, { px: 118, r: -.03, farge: '#e8432e', kant: 26 });
}
