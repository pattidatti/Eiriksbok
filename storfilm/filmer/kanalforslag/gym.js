import { W, H, TAU, til, ell, boks, P, lerret } from '/stiler/vlogg.js';
// Grammatikk-gymmen: silketrykk som en gammel idrettsplakat. Fire trykkfarger, ingen strek, enorm kropp og bitte lite hode. Skygge er sprayet korn.
const R = '#d8402b', N = '#17305c', G = '#f2b233', K = '#f6ead0', HUD = '#e79a6b';
/** Flate med korn som tetner mot (x1, y1). Trykket bommer litt, som på en ekte plakat. */
function trykk(g, d, farge, k) {
    const p = P(d); g.fillStyle = farge; g.fill(p); if (!k) return; const [x0, y0, x1, y1, f = N, n = 5200] = k; g.save(); g.clip(p); g.fillStyle = f; const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), br = k[6] ?? 520; g.globalAlpha = .75;
    for (let i = 0; i < n; i++) { const u = Math.sqrt(til(i + x0)), v = (til(i * 1.7 + y0) - .5) * br * 2; g.fillRect(x0 + dx * u - dy / l * v, y0 + dy * u + dx / l * v, 3.4, 3.4); } g.restore();
}
export function gym(g, t) {
    g.fillStyle = K; g.fillRect(0, 0, W, H); trykk(g, ell(960, 700, 640), G, [960, 300, 960, 1300, R, 9000, 700]); trykk(g, boks(0, 930, W, 150), N);
    for (let i = 0; i < 9; i++) if (i < 2 || i > 6) trykk(g, boks(40 + i * 212, 560, 120, 370), i % 2 ? R : N, [0, 560, 0, 960, K, 0]);
    // bein og kropp: noen få store former
    trykk(g, 'M770,1080 L800,850 L1120,850 L1150,1080 Z', N); trykk(g, 'M560,560 C640,470 1280,470 1360,560 C1340,720 1200,860 1130,900 L790,900 C720,860 580,720 560,560 Z', R, [900, 480, 1250, 900, N, 6500, 420]);
    trykk(g, 'M810,500 L1110,500 C1100,620 1020,660 960,660 C900,660 820,620 810,500 Z', HUD); trykk(g, boks(790, 836, 340, 48, 8), G); trykk(g, boks(910, 828, 100, 64, 10), K);
    // armer
    for (const k of [-1, 1]) { g.save(); g.translate(960, 0); g.scale(k, 1); trykk(g, 'M250,560 C250,470 370,430 450,500 C520,430 560,330 566,262 L650,262 C668,420 640,600 520,680 C410,740 270,690 250,560 Z', HUD, [330, 480, 560, 720, R, 3600, 300]); trykk(g, boks(556, 300, 104, 42), K); g.restore(); }
    // hodet er lite, barten er stor
    trykk(g, boks(912, 400, 96, 120), HUD, [912, 440, 1010, 520, R, 700, 90]); trykk(g, boks(880, 268, 160, 184, 74), HUD, [900, 300, 1040, 450, R, 900, 120]); trykk(g, 'M876,330 C876,240 1044,240 1044,330 Z', N); trykk(g, boks(874, 314, 172, 24), K);
    trykk(g, 'M960,384 C930,360 890,372 868,398 C846,420 822,414 812,396 C806,444 860,470 906,448 C932,436 944,424 960,424 C976,424 988,436 1014,448 C1060,470 1114,444 1108,396 C1098,414 1074,420 1052,398 C1030,372 990,360 960,384 Z', N);
    for (const x of [928, 992]) { trykk(g, ell(x, 362, 8, 10), N); } trykk(g, boks(908, 340, 38, 9), N); trykk(g, boks(974, 340, 38, 9), N);
    // stanga, med ord på vektskivene. Verbet er størst.
    trykk(g, boks(60, 212, 1800, 24, 12), N);
    for (const [x, r, f, tf, o, nr, px] of [[166, 142, G, N, 'I DAG', 1, 62], [590, 186, R, K, 'LØFTER', 2, 70], [1350, 146, G, N, 'JEG', 3, 82], [1764, 148, G, N, 'VEKTER', 4, 47]]) { trykk(g, ell(x, 224, r), f, [x, 224 - r, x + r * .6, 224 + r * 1.1, f === R ? N : R, 1700, r]); g.strokeStyle = tf; g.lineWidth = 7; g.stroke(ell(x, 224, r - 18)); g.fillStyle = tf; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${px}px Slab`; g.fillText(o, x, 226); g.font = '40px Slab'; g.fillText(nr, x, 224 + r * .62); }
    for (const x of [352, 1568]) { trykk(g, boks(x - 50, 172, 100, 104, 30), HUD, [x, 190, x, 300, R, 500, 60]); g.strokeStyle = R; g.lineWidth = 6; g.lineCap = 'round'; for (const k of [-24, 0, 24]) g.stroke(P(`M${x + k},184 l0,46`)); }
    g.fillStyle = K; g.font = '86px Slab'; g.fillText('VERBET PÅ PLASS TO', 960, 1010);
    g.globalAlpha = .5; for (let i = 0; i < 9000; i++) { g.fillStyle = i % 2 ? K : '#cdbb95'; g.fillRect(til(i) * W, til(i + .5) * H, 2.4, 2.4); } g.globalAlpha = 1;
}
