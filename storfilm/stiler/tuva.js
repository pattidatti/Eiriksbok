// Tuva, verten i kanalen «Tuva i feil tid». Bøttehatt, to fletter, gul jakke og en mikrobølgeovn som er tidsmaskin.
import { flate, strek, ell, boks, lem, ved, ansikt, bryn, haand, P, BLEKK, TAU } from '/stiler/vlogg.js';
export const T = { hud: '#f3b88f', skygge: '#d98d69', haar: '#5a2b22', haarM: '#3d1a18', hatt: '#ff7a4d', hattM: '#d9532f', jakke: '#ffc93c', jakkeM: '#e39a1f', genser: '#2fa39a', iris: '#3c8a63' };
const flette = (g, k, sving) => { for (let i = 0; i < 6; i++) { const x = k * (176 + i * 7) + sving * i * i * 1.2, y = 96 + i * 50; flate(g, ell(x + (i % 2 ? 9 : -9), y, 40 - i * 2.4, 34, (i % 2 ? 1 : -1) * .5), T.haar, { mork: T.haarM, d: [-10, -8] }); } const x = k * 218 + sving * 43, y = 396; flate(g, `M${x - 20},${y} L${x + 20},${y} L${x + 32},${y + 62} L${x + 4},${y + 50} L${x - 28},${y + 64} Z`, T.haar, { mork: T.haarM }); flate(g, boks(x - 26, y - 16, 52, 24, 10), T.genser); };
/** Hodet. o er det samme som i ansikt(), pluss sving (flettene) og hatt: false. */
export function hode(g, o = {}) {
    const v = (o.vri ?? 0) * 12;
    flate(g, 'M-184,-40 C-206,60 -204,130 -168,150 L168,150 C204,130 206,60 184,-40 Z', T.haarM);
    flette(g, -1, o.sving ?? 0); flette(g, 1, o.sving ?? 0);
    ansikt(g, { hud: T.hud, skygge: T.skygge, iris: T.iris, brynfarge: T.haarM, fregner: 'rgba(168,80,48,.75)', vipper: true, utenBryn: true, ...o });
    for (const k of [-1, 1]) flate(g, ell(k * 164 - v, 66, 11), '#ffd95a', { w: 5 });
    // lugg
    flate(g, `M-178,16 C-190,-60 -180,-150 -120,-176 L120,-176 C180,-150 190,-60 178,16 C160,-20 150,-60 ${134 + v},-96 C${96 + v},-72 ${66 + v},-84 ${44 + v},-110 C${16 + v},-76 ${-40 + v},-72 ${-66 + v},-108 C${-92 + v},-74 -140,-70 -150,-52 C-160,-30 -168,-10 -178,16 Z`, T.haar, { mork: T.haarM, d: [-8, -12] });
    strek(g, `M${-20 + v},-132 q-16,20 -34,24 M${88 + v},-138 q0,26 -14,34 M-120,-130 q-14,20 -26,46`, 5, T.haarM);
    bryn(g, { brynfarge: '#2c1212', brynW: 14, ...o });
    if (o.hatt === false) return;
    flate(g, `M-128,-150 C-132,-250 -112,-296 -70,-302 C-20,-312 30,-312 74,-300 C116,-292 134,-246 128,-150 Z`, T.hatt, { mork: T.hattM, d: [-24, -4] });
    flate(g, 'M-128,-176 C-60,-158 60,-158 128,-176 L128,-146 L-128,-146 Z', '#fff3dc');
    flate(g, 'M-130,-156 C-60,-134 60,-134 130,-156 C176,-140 220,-108 234,-78 C120,-116 -120,-116 -234,-78 C-220,-108 -176,-140 -130,-156 Z', T.hatt, { mork: T.hattM, d: [0, -12] });
    strek(g, 'M-190,-102 C-90,-134 90,-134 190,-102', 4, '#ffd0ad');
    ved(g, 58 + v, -226, 1, .12, (q) => { flate(q, ell(0, 0, 34), '#fff', { w: 6 }); strek(q, 'M0,0 L0,-20 M0,0 L-14,8', 6); strek(q, 'M0,-34 l0,-9', 8); }); // klokkemerke
}
/** Overkropp i jakka. Null er halsgropa. */
export function kropp(g, o = {}) {
    flate(g, 'M-62,-90 L62,-90 L70,30 L-70,30 Z', T.hud, { mork: T.skygge, d: [0, 44] });
    flate(g, 'M-300,640 L-296,170 C-290,70 -200,34 -96,2 L0,70 L96,2 C200,34 290,70 296,170 L300,640 Z', T.jakke, { mork: T.jakkeM, d: [-26, -10] });
    flate(g, 'M-96,-6 C-60,46 60,46 96,-6 L60,190 L-60,190 Z', T.genser, { mork: '#1f7d78', d: [0, 26] });
    flate(g, 'M-104,-24 C-150,20 -140,70 -96,110 L-38,190 L-60,640 L-300,640 L-296,170 C-290,70 -200,34 -104,-24 Z', T.jakke, { mork: T.jakkeM, d: [-20, -8] });
    flate(g, 'M104,-24 C150,20 140,70 96,110 L38,190 L60,640 L300,640 L296,170 C290,70 200,34 104,-24 Z', T.jakke, { mork: T.jakkeM, d: [-30, -8] });
    strek(g, 'M-30,204 L-46,640 M30,204 L46,640', 6); for (const y of [270, 380, 490]) flate(g, ell(66, y, 13), '#fff3dc', { w: 6 });
    ved(g, 176, 210, 1, 0, (q) => { flate(q, boks(-52, -40, 104, 80, 16), '#e8432e', { w: 6 }); q.fillStyle = '#fff'; q.font = '44px Anton'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('TID?', 0, 3); });
}
/** Armen som holder telefonen: vokser ut av skulderen og forsvinner ut nederst i bildet. */
export function selfiearm(g, x, y, farge = T.jakke, m = T.jakkeM) { const topp = `M${x},${y} C${x + 150},${y - 60} ${x + 330},${y - 10} ${x + 640},${y + 260}`; flate(g, `${topp} L${x + 40},${y + 300} L${x},${y} Z`, farge, { mork: m, d: [0, -34], w: 0 }); strek(g, topp, 9); strek(g, `M${x + 60},${y + 70} q60,-20 120,0`, 7); }
export const erme = (g, d, w = 118) => lem(g, [[d, w]], T.jakke, 8, T.jakkeM);
/** Mikke, mikrobølgeovnen. Null er midt i bunnen, 520 bred. tall er det som står i vinduet. */
export function mikke(g, tall = '0079', o = {}) {
    flate(g, boks(-200, -10, 60, 24, 6), '#3a3346'); flate(g, boks(140, -10, 60, 24, 6), '#3a3346');
    flate(g, boks(-260, -300, 520, 294, 34), '#eef0ea', { mork: '#b9c2c4', d: [-16, -14] });
    const lys = o.lys ?? 1; flate(g, boks(-232, -272, 330, 238, 24), '#2a2240', { inni: (q) => { const f = q.createRadialGradient(-67, -150, 10, -67, -150, 220); f.addColorStop(0, `rgba(190,255,235,${lys})`); f.addColorStop(.45, `rgba(60,205,190,${.75 * lys})`); f.addColorStop(1, 'rgba(60,40,140,0)'); q.fillStyle = f; q.fillRect(-240, -280, 350, 260); q.strokeStyle = `rgba(255,255,255,${.75 * lys})`; q.lineWidth = 9; q.lineCap = 'round'; for (let a = 0; a < 3; a++) { q.beginPath(); for (let i = 0; i < 40; i++) { const r = 8 + i * 3.4, v = i * .17 + a * TAU / 3 + (o.t ?? 0) * 3; q.lineTo(-67 + r * Math.cos(v), -150 + r * .72 * Math.sin(v)); } q.stroke(); } } });
    strek(g, 'M-200,-236 l50,0 M-200,-214 l24,0', 8, 'rgba(255,255,255,.7)');
    flate(g, boks(118, -272, 122, 58, 10), '#1c1426', { w: 6 }); g.fillStyle = '#ff5a3c'; g.font = '42px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tall, 179, -241);
    for (let i = 0; i < 9; i++) flate(g, boks(120 + (i % 3) * 42, -200 + ((i / 3) | 0) * 38, 34, 28, 7), i === 4 ? '#ffc93c' : '#fff', { w: 4 });
    flate(g, boks(120, -82, 118, 44, 12), '#ff7a4d', { w: 6 }); g.fillStyle = '#fff'; g.font = '26px Anton'; g.fillText('START', 179, -59);
    flate(g, boks(98, -262, 14, 216, 7), '#fff', { w: 5 });
}
