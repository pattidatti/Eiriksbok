// Bonden holder et papir der det står FRI, men er bundet med et rødt bånd. A: han alene. B: med regningen.
import { D, F, boks } from './verktoy.js'; import { person, HVEM } from './folk.js'; import * as X from './ting.js'; import { fonter, ord, lerret } from '/motor/miniatyr.js';
export async function start() { await fonter(); }
export function tegn(t = 0, valg = 'A') {
    const [k, g] = lerret(), a = valg === 'A'; D.kam(960, 540, 1); X.stjerner(50, 4, 1, 0, 0, 1920, 900); D.glo(1380, 460, 1100, '255,150,60', .62); if (a) X.rull(930, -60, 300, 1240, { r: .06 });
    const x = 1390, y = 2010, s = 3.0; person(D, HVEM.ivan, x, y, s, { h: [70, -262], v: [-50, -262], bryn: 1, munn: -.8, stor: .8, blikk: a ? [.9, -.5] : [-.8, .3], hr: -.04 }, { sx: a ? -1 : 1 });
    for (const [i, yy] of [890, 970].entries()) X.band([[1900 + 200, yy - 200 + i * 60], [x + 200, yy - 10], [x, yy + 20], [x - 250, yy - 14]], 46); X.sloyfe(x - 20, 950, 2.7, .05);
    g.drawImage(D.ferdig(), 0, 0); ord(g, a ? [['FRI?', '#ffd23c', 470], ['49 ÅR', '#fff', 300]] : [['«FRI»', '#ffd23c', 440]], 60, 330, { venstre: true, r: -.04, linje: 1.05 }); return k;
}
