import { W, H, til, kl, flate, strek, ell, boks, lem, ved, ansikt, haand, P } from '/stiler/vlogg.js'; import { raster, trykk } from '/stiler/tegneserie.js';
// Uløst med Vera Natt: svart blekk, raster og én farge, rødt. En lampe, en korktavle og spor som veies mot hverandre.
const B = '#131017', PA = '#f1e4c8', R = '#d62f24', M = '#8d8478', L = '#2b2630';
const lapp = (g, x, y, w, h, r, fn, f = PA) => ved(g, x, y, 1, r, (q) => { q.fillStyle = 'rgba(0,0,0,.55)'; q.fillRect(-w / 2 + 10, -h / 2 + 14, w, h); flate(q, boks(-w / 2, -h / 2, w, h), f, { w: 6, strek: B }); fn(q); flate(q, ell(0, -h / 2 + 12, 11), R, { w: 4, strek: B }); });
const tekst = (g, s, x, y, px, f = B, font = 'Anton') => { g.font = `${px}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = f; g.fillText(s, x, y); };
export function ulost(g, t) {
    g.fillStyle = B; g.fillRect(0, 0, W, H); const lx = 1240, ly = 330;
    const T = boks(760, 70, 1100, 800); flate(g, boks(738, 48, 1144, 844), L, { w: 0 }); flate(g, T, '#b98a5a', { w: 0 }); raster(g, T, B, (x, y) => kl(Math.hypot((x - lx) * .85, y - ly) / 760 - .22) * 1.05, 12, [760, 70, 1860, 870]);
    // kart over øyene
    lapp(g, 1010, 300, 400, 330, -.04, (q) => { raster(q, boks(-197, -162, 394, 324), M, (x, y) => (x > -40 ? .1 : 0), 10, [-200, -165, 200, 165]); flate(q, 'M-197,-162 L-70,-162 C-40,-110 -90,-70 -56,-20 C-30,30 -86,70 -70,162 L-197,162 Z', '#cdbf9f', { w: 5, strek: B }); flate(q, 'M20,-90 C44,-70 40,-30 26,-8 C6,-20 4,-66 20,-90 Z', B, { w: 0 }); flate(q, 'M96,20 C120,60 100,120 40,140 C80,100 84,60 96,20 Z', B, { w: 0 }); tekst(q, 'ROANOKE', 106, -56, 34); tekst(q, 'CROATOAN', 100, 6, 30, R); strek(q, 'M30,20 q20,30 34,58', 6, R); });
    lapp(g, 1640, 236, 300, 220, .05, (q) => { tekst(q, '117', 0, -14, 116, R); tekst(q, 'kolonister. Borte.', 0, 74, 27, B, 'Marker'); });
    lapp(g, 1650, 640, 300, 260, -.03, (q) => { tekst(q, 'IKKE NOE KORS', 0, 72, 42); strek(q, 'M0,-84 L0,24 M-34,-48 L34,-48', 16); strek(q, 'M-74,-92 L74,30', 13, R); });
    lapp(g, 960, 700, 270, 210, .06, (q) => { tekst(q, '1587', 0, -36, 72); strek(q, 'M-70,6 L70,6 M52,-8 L72,6 L52,20', 8, R); tekst(q, '1590', 0, 56, 72); });
    // stolpen
    lapp(g, 1310, 560, 300, 500, -.015, (q) => { q.save(); q.clip(boks(-147, -247, 294, 494)); q.fillStyle = '#3a333d'; q.fillRect(-150, -250, 300, 500); raster(q, null, B, (x, y) => kl((y + 100) / 420), 10, [-150, -250, 150, 250]); for (const x of [-120, 118]) flate(q, `M${x - 44},260 L${x - 40},-150 L${x},-206 L${x + 40},-150 L${x + 44},260 Z`, '#6d6257', { w: 6, strek: B }); flate(q, 'M-74,260 L-70,-166 L0,-236 L70,-166 L74,260 Z', PA, { w: 7, strek: B }); raster(q, P('M-74,260 L-70,-166 L0,-236 L70,-166 L74,260 Z'), B, (x) => kl((x - 4) / 100), 9, [-80, -240, 80, 260]); [...'CROATOAN'].forEach((b, i) => { tekst(q, b, 0, -138 + i * 49, 50, B); }); q.restore(); });
    strek(g, 'M1010,142 L1310,318 L1640,132 M1310,318 L1650,516 M1310,318 L960,604', 7, R);
    // lampelys
    g.save(); g.globalCompositeOperation = 'screen'; const l = g.createRadialGradient(lx, ly, 0, lx, ly, 620); l.addColorStop(0, 'rgba(255,220,150,.34)'); l.addColorStop(1, 'rgba(255,180,80,0)'); g.fillStyle = l; g.fillRect(0, 0, W, H); g.restore();
    // Vera
    ved(g, 420, 850, 1.24, 0, (q) => { flate(q, 'M-330,400 C-330,150 -240,50 -90,10 L90,10 C240,50 330,150 330,400 Z', L, { w: 9, strek: '#000' }); raster(q, P('M20,400 L60,10 L90,10 C240,50 330,150 330,400 Z'), PA, (x, y) => kl((x - 90) / 300) * .5, 11, [0, 0, 340, 400]); flate(q, 'M-74,-110 L74,-110 L92,40 C40,66 -40,66 -92,40 Z', B, { w: 6, strek: '#000' }); strek(q, 'M-70,-20 q70,26 140,0 M-80,12 q80,28 160,0', 5, M); flate(q, 'M-90,10 L-176,60 L-100,230 L0,400 L-30,120 Z M90,10 L176,60 L100,230 L10,400 L40,120 Z', '#4a424c', { w: 8, strek: '#000' }); });
    ved(g, 430, 500, 1.18, .02, (q) => {
        flate(q, 'M-206,120 C-250,-90 -210,-270 0,-276 C210,-270 250,-90 206,120 C196,156 150,150 140,130 L-140,130 C-150,150 -196,156 -206,120 Z', '#c9c0b2', { w: 9, strek: B }); raster(q, P('M-206,120 C-250,-90 -210,-270 0,-276 L-40,130 L-140,130 C-150,150 -196,156 -206,120 Z'), B, (x) => kl((20 - x) / 260), 10, [-250, -280, 0, 160]);
        ansikt(q, { hud: PA, skygge: '#bfae93', iris: '#6b6258', brynfarge: B, brynW: 13, kinn: 'rgba(0,0,0,0)', munn: 'skeptisk', bryn: [.1, .9], blikk: [.9, -.1], vri: .8, lokk: .22, vipper: true, utenOrer: true });
        raster(q, P('M-158,-70 C-166,40 -140,120 -78,172 C-50,192 -20,198 0,198 C-60,120 -70,0 -60,-160 Z'), B, (x) => kl((-40 - x) / 130) * .85, 9, [-170, -200, 0, 200]);
        strek(q, 'M-14,128 Q20,116 44,118 T84,103', 13, R); flate(q, 'M-206,60 C-226,-130 -170,-236 -10,-246 C150,-246 226,-140 206,60 C190,-20 170,-70 120,-112 C20,-84 -100,-100 -150,-90 C-180,-60 -196,0 -206,60 Z', '#e6dccb', { w: 9, strek: B }); raster(q, P('M-206,60 C-226,-130 -170,-236 -60,-240 C-100,-160 -120,-100 -150,-90 C-180,-60 -196,0 -206,60 Z'), B, (x) => kl((-60 - x) / 170), 10, [-220, -250, -40, 60]); strek(q, 'M-20,-226 C10,-180 60,-140 120,-124 M-70,-210 C-60,-170 -30,-130 0,-110', 6);
        for (const x of [-39, 93]) { q.lineWidth = 9; q.strokeStyle = B; q.stroke(ell(x, -4, 57, 55)); } strek(q, 'M18,-12 q9,-10 18,0 M150,-10 l34,-14', 8); strek(q, 'M118,-36 l16,-10', 7, '#fff');
    });
    lem(g, [['M660,1060 C770,1010 800,930 792,850', 104]], '#4a424c', 8, L); ved(g, 790, 830, 1.05, .22, (q) => { haand(q, 'pek', PA, '#bfae93'); });
    // bordlampe og opptaker foran
    flate(g, 'M-20,1000 L1940,1000 L1940,1100 L-20,1100 Z', '#1d1820', { w: 0 }); strek(g, 'M-20,1000 L1940,1000', 6, M);
    ved(g, 1140, 1000, 1, 0, (q) => { flate(q, boks(-150, -84, 300, 90, 12), M, { w: 8, strek: B }); for (const x of [-84, 84]) { flate(q, ell(x, -44, 30), B, { w: 0 }); strek(q, `M${x},-66 L${x},-22 M${x - 20},-32 L${x + 20},-56`, 6, PA); } flate(q, ell(0, -44, 13), R, { w: 5, strek: B }); });
    trykk(g, t);
    ved(g, 1650, 960, 1, -.03, (q) => { flate(q, boks(-230, -78, 460, 150), R, { w: 0 }); tekst(q, 'ULØST', 0, 0, 112, PA); });
}
