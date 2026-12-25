import { W, H, TAU, til, flate, strek, ell, boks, lem, ved, ansikt, haand, merketekst, kamerafilter, P } from '/stiler/vlogg.js';
// Grammatikk-gymmen: trent plakatstil, få farger, solstråler. Kåre løfter setninger. Verbet er rødt og ligger alltid på plass to.
const N = '#1d2a52', K = { hud: '#d99a6c', sk: '#b87449', haar: '#8a3a1e', krem: '#fdf0d0', rod: '#e5432d', gul: '#fbb93a', bla: '#2f7fa8' };
export function gym(g, t) {
    g.fillStyle = '#f8a93a'; g.fillRect(0, 0, W, H); g.save(); g.translate(960, 560); for (let i = 0; i < 22; i++) { g.fillStyle = i % 2 ? '#fbc25b' : '#f49a2c'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1400, i * TAU / 22, (i + 1) * TAU / 22); g.fill(); } g.restore(); flate(g, ell(960, 560, 400), '#fdda8c', { w: 0 });
    flate(g, 'M0,860 L1920,860 L1920,1080 L0,1080 Z', '#2f7fa8', { mork: '#24628a', d: [0, -170], w: 0 }); for (let i = 0; i < 12; i++) strek(g, `M${i * 190 - 60},1080 L${i * 150 + 120},864`, 6, '#24628a');
    // stativ med ordskiver
    for (const [x, L] of [[60, [['fordi', K.rod], ['men', K.bla], ['og', K.gul]]], [1600, [['kanskje', K.bla], ['ikke', K.rod], ['alltid', K.gul]]]]) { flate(g, boks(x, 560, 20, 330), N, { w: 0 }); flate(g, boks(x + 240, 560, 20, 330), N, { w: 0 }); L.forEach(([o, f], i) => { flate(g, boks(x - 10, 660 + i * 104 - 4, 280, 12), N, { w: 0 }); flate(g, boks(x + 26, 660 + i * 104 - 78, 208, 74, 14), f, { mork: 'rgba(29,42,82,.25)', d: [0, -12], strek: N, w: 6 }); g.fillStyle = f === K.gul ? N : K.krem; g.font = '50px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o, x + 130, 660 + i * 104 - 40); }); }
    // Kåre
    flate(g, 'M700,1090 C704,960 720,830 744,730 C820,690 1100,690 1176,730 C1200,830 1216,960 1220,1090 Z', K.rod, { mork: '#b52f22', d: [-30, 0], strek: N }); flate(g, 'M850,690 L1070,690 C1070,800 1010,850 960,850 C910,850 850,800 850,690 Z', K.hud, { mork: K.sk, d: [0, 40], strek: N });
    for (let i = 0; i < 9; i++) strek(g, `M${900 + til(i) * 120},${760 + til(i + 4) * 60} q8,-12 14,0`, 5, K.haar); strek(g, 'M736,800 C720,900 712,980 708,1080 M1184,800 C1200,900 1208,980 1212,1080', 14, K.krem);
    for (const [k, hx] of [[-1, 522], [1, 1310]]) { lem(g, [[`M${960 + k * 190},780 C${hx + k * 40},770 ${hx + k * 70},600 ${hx},370`, 100]], K.hud, 8, K.sk); strek(g, `M${hx - k * 40},700 q${k * 44},-50 ${k * 56},-120`, 7); flate(g, boks(hx - 58, 380, 116, 46, 12), K.krem, { strek: N }); strek(g, `M${hx - 52},403 l104,0`, 10, K.rod); }
    ved(g, 960, 598, .98, 0, (q) => {
        ansikt(q, { hud: K.hud, skygge: K.sk, iris: '#4b6fa8', munn: 'glis', aapen: .3, bryn: [.1, .8], brynW: 24, brynfarge: K.haar, blikk: [0, -.35], form: 'M-160,-80 C-170,30 -166,130 -104,176 C-50,206 50,206 104,176 C166,130 170,30 160,-80 C152,-190 -152,-190 -160,-80 Z' });
        flate(q, 'M-4,70 C-40,58 -84,66 -118,96 C-150,124 -184,108 -190,78 C-206,140 -150,176 -92,150 C-56,136 -30,122 -4,124 C22,122 48,136 84,150 C142,176 198,140 182,78 C176,108 142,124 110,96 C76,66 32,58 -4,70 Z', K.haar, { mork: '#632612', d: [-4, -16], strek: N });
        flate(q, 'M-166,-86 C-190,-230 -90,-262 -30,-246 C10,-280 120,-262 150,-200 C176,-170 172,-120 166,-86 C100,-130 -100,-130 -166,-86 Z', K.haar, { mork: '#632612', strek: N }); flate(q, 'M-170,-78 C-100,-126 100,-126 170,-78 L172,-126 C100,-176 -100,-176 -172,-126 Z', K.krem, { strek: N }); strek(q, 'M-170,-102 C-100,-150 100,-150 170,-102', 12, K.rod); strek(q, 'M186,-40 q24,20 10,46 q-22,2 -10,-46', 6, '#7cc8e8');
    });
    // stanga
    ved(g, 960, 262, 1, 0, (q) => {
        flate(q, boks(-900, -13, 1800, 26, 13), '#c8d2da', { mork: '#8b9bab', d: [0, -10], strek: N });
        [['I DAG', K.gul, 290, 112], ['LØFTER', K.rod, 420, 24], ['JEG', K.gul, 240, 112], ['VEKTER', K.gul, 370, 0]].reduce((x, [o, f, b, luft], i) => { const h = i === 1 ? 260 : 210; flate(q, boks(x, -h / 2, b, h, 30), f, { mork: i === 1 ? '#b52f22' : '#d8902a', d: [-10, -20], strek: N, w: 10 }); q.fillStyle = i === 1 ? K.krem : N; q.font = `${i === 1 ? 142 : 122}px Anton`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(o, x + b / 2, 8); flate(q, ell(x + b / 2, -h / 2 - 8, 38), i === 1 ? N : K.krem, { strek: N, w: 7 }); q.fillStyle = i === 1 ? K.krem : N; q.font = '46px Anton'; q.fillText(i + 1, x + b / 2, -h / 2 - 5); return x + b + luft; }, -784);
    });
    for (const [k, hx] of [[-1, 522], [1, 1310]]) ved(g, hx, 366, [k * 1.05, 1.18], 0, (q) => { lem(q, [['M0,0 L0,-26', 60], ['M-24,-46 L26,-46', 58], ['M-32,-50 L-32,-92', 25], ['M-10,-50 L-10,-98', 25], ['M12,-50 L12,-96', 25], ['M33,-46 L33,-88', 25]], K.hud, 7, K.sk); });
    kamerafilter(g, { vignett: '#dcb890' });
    merketekst(g, 'Verbet på plass to!', 960, 1000, { px: 108, r: -.02, farge: N, kant: 28 });
}
