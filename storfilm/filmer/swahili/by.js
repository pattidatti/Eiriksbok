// Kilwa: havna, byen og stranda. Brukes i åpningen, når portugiserne kommer, og som ruiner.
import { p, g, K, rund, boks, sin, cos, PI, klem, bland, myk, tilf, farge, med, fj, bolger, flate } from './verktoy.js'; import { hus, moske, palme, dhow, karavell } from './ting.js';
export function himmel(t, F, sx, sy, sol, r = 95, straal = 1) { flate(F[0]); for (const [i, c] of F.slice(1).entries()) p.f(rund(sx, sy, 1500 - i * 330 + 8 * sin(t * .5 + i)), c, 12); if (sol) p.i(sx, sy, 1, t * .06, () => { if (straal > .02) for (let i = 0; i < 14; i++) p.i(0, 0, straal, i * PI / 7, () => p.f(`M-13,${-r - 16} L13,${-r - 16} L0,${-r - 62}Z`, sol, 3)); p.f(rund(0, 0, r), sol, 8); }); }
export const sky = (x, y, s, c = '#fffaf0') => p.i(x, y, s, 0, () => { p.f('M-150,30 C-190,-10 -140,-56 -96,-42 C-84,-96 0,-104 20,-58 C60,-90 126,-60 112,-20 C170,-26 176,34 130,34Z', c, 9); });
export const fugl = (x, y, s, t, c = '#fffaf0') => { const v = 26 * sin(t * 7); p.i(x, y, s, 0, () => p.s(`M-52,${v} Q-24,${-16 - v * .3} 0,0 Q24,${-16 - v * .3} 52,${v}`, c, 11, 4)); };
export const DAG = ['#ffe3a8', '#ffd48c', '#ffc07a', '#ffa86f'], KVELD = ['#5b3a86', '#96508f', '#d95f7e', '#f78d62'], GRA = ['#c9c2b8', '#d5cec2', '#e0d9cb', '#e9e2d2'];
export const blandF = (a, b, u) => a.map((c, i) => farge(c, b[i], u));
const HUS = [[950, 640, 170, 130, '#f6dcc0'], [1120, 620, 150, 170, '#ffeacb'], [1770, 600, 200, 160, '#f3d0a6'], [1960, 640, 190, 140, '#ffeacb'], [880, 760, 190, 135, '#ffeacb'], [1085, 785, 200, 165, '#f3d0a6'], [1700, 790, 200, 140, '#f6dcc0'], [1900, 800, 210, 180, '#ffeacb']];
/** o: hus(i), moske, skip(i), F (himmel), ruin, lys, flagg */
export function kilwa(t, o = {}) {
    const ru = o.ruin ?? 0; himmel(t, o.F ?? DAG, 520, 330, o.sol ?? K.gul); for (const [x, y, s, v] of [[1180, 150, 1, 9], [250, 130, .7, 6], [1720, 220, .8, 7]]) sky(((x + v * t + 300) % 2500) - 300, y, s, o.skyF ?? '#fffaf0');
    p.f('M560,520 C760,380 980,430 1160,360 C1400,280 1620,380 1800,330 C2000,290 2200,360 2600,330 V900 H560Z', farge(K.lys, '#9db377', ru), 12); p.f('M700,570 C900,450 1200,500 1420,440 C1700,390 1900,470 2600,420 V900 H700Z', farge(K.gronn, '#7a9a63', ru), 12);
    bolger(t, 520, 900, 5, o.hav ?? [K.hav, K.hav2, K.hav3, K.hav2, K.hav4], { x1: 1500, b0: 70, b1: 170 }); o.skip?.();
    p.f('M-600,960 C-100,930 420,930 640,800 C760,720 740,620 900,560 C1200,500 1700,540 2700,520 V2000 H-600Z', K.skum, 6); p.f('M-600,985 C-60,955 440,960 670,826 C800,750 780,640 920,584 C1200,524 1700,560 2700,545 V2000 H-600Z', farge(K.sand, '#e3cfa4', ru), 9);
    for (const [x, y, s, f] of [[1240, 560, .72, 1], [2060, 620, .9, 3], [840, 640, .6, 5]]) palme(x, y, s, t, f, { vind: o.vind });
    const h = (i) => { const [x, y, w, H, c] = HUS[i]; hus(x, y, w, H, o.hus ? o.hus(i) : 1, { farge: c, ruin: ru, lys: o.lys, fall: .7 + (i % 3) * .3, markise: i === 5 ? K.rosa : i === 7 ? K.hav3 : i === 4 ? K.gul : 0 }); if (ru > .2) for (let k = 0; k < 6; k++) { const s = klem(ru * 1.7 - k * .12 - .2); p.f(rund(x - w / 2 + k * w / 5, y - (k % 2) * H * .22, 34 * s, 26 * s), k % 2 ? K.gronn : K.lys, 5); } };
    [0, 1, 2, 3].forEach(h); moske(1420, 690, 1.12, o.moske ?? 1, { ruin: ru, lys: o.lys }); [4, 5, 6, 7].forEach(h); if (o.flagg) o.flagg();
    p.f('M740,1300 C760,1000 900,900 1200,880 C1600,850 2000,870 2700,850 V2000 H740Z', farge(K.sand2, '#d3bd8d', ru), 8); palme(1790, 1010, 1.12, t, 2, { vind: o.vind });
}
