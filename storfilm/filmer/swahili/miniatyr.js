// Kjøpmannen med vind i ansiktet og gull rundt seg. Forslag B er den tomme havna.
import { C, g, p, K, forbered, rund, vind, bolger, papirkorn, flate } from './verktoy.js'; import { person, D } from './folk.js'; import { dhow, mynt } from './ting.js'; import { fonter, ord, straaler } from '/motor/miniatyr.js';
export async function start() { await forbered(); await fonter(); }
export function tegn(t = 0, valg = 'A') {
    g.setTransform(1, 0, 0, 1, 0, 0); const a = valg === 'A'; if (a) straaler(g, 1330, 520, K.hav2, K.hav3, 16); else { flate(K.lilla); p.f(rund(1330, 620, 620), K.rosa, 14); p.f(rund(1330, 620, 420), K.oransje, 14); }
    bolger(3, 900, 1010, 2, a ? [K.hav, K.natt] : [K.natt, K.hav]); if (!a) dhow(560, 900, .95, { opp: .04 });
    if (a) for (const [i, P] of [[[-300, 130], [500, 40], [1200, 170], [2300, 60]], [[-300, 960], [500, 860], [1100, 990], [2300, 900]]].entries()) vind(P, .5, { w: 74, lengde: 1.6, farge: i ? K.mint : K.krem, f: i * 2, h: 16 });
    person(D.kjopmann, 1440, 1590, 2.75, { blikk: a ? [-.7, -.5] : [-.9, .2], sjokk: a ? .6 : 0, bryn: a ? .7 : .1, sint: a ? 0 : .6, aapen: a ? .95 : 0, glad: a ? 1 : -1, vri: a ? .06 : -.05, v: a ? [-150, -300] : [-60, -276], h: a ? [150, -300] : [90, -160] });
    if (a) for (const [x, y, s, sn] of [[1790, 250, 2.7, .8], [1010, 130, 1.9, .6], [1800, 660, 2.2, 1], [1660, 80, 1.7, 1]]) mynt(x, y, s, .2, sn);
    papirkorn(); if (a) ord(g, [['RIK AV', '#fff', 330], ['VIND?!', '#ffc93c', 385]], 60, 310, { venstre: true, r: -.04, linje: 1.08 }); else ord(g, [['FAST', '#ffc93c', 430], ['I MÅNEDER', '#fff', 250]], 60, 300, { venstre: true, r: -.03 }); return C;
}
