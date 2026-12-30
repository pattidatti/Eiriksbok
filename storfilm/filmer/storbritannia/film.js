// Den industrielle revolusjonen: seks ting på ett sted. Pikselkunst. Hele England på 1700-tallet er én lang spillverden sett fra siden, og de seks ingrediensene fyller rutene nederst.
// Vinduene som faller ned, er menyer i spillet. Kameraet flytter seg bare når historien skifter sted.
import * as V from './verktoy.js'; import * as X from './ting.js'; import * as A from './scener1.js'; import * as B from './scener2.js'; import * as C from './scener3.js'; const { S, E, O, W, H, P } = V;
export const STED = { elv: -360, gruve: 0, jern: 480, eng: 960, havn: 1440, ting: 1920, by: 2400 }; let KAM, T;
export async function start() {
    await V.last(); A.last(await (await fetch('/filmer/storbritannia/data/kart.json')).json());
    const v = [[0, 'gruve'], [E(8) + .2, 'elv', 2], [E(9), 'gruve', 2], [E(10) - .2, 'jern', 2.6], [S(14) - 2.6, 'eng', 2.6], [S(18) - 2.6, 'havn', 2.6], [E(19) - .1, 'ting', 2.6], [S(22) - 2.7, 'by', 2.7]], K = [[0, 0, 540, 1]];
    for (let i = 1; i < v.length; i++) K.push([v[i][0], STED[v[i - 1][1]] * 4, 540, 1], [v[i][0] + v[i][2], STED[v[i][1]] * 4, 540, 1]); KAM = V.kam([...K, [V.SL, STED.by * 4, 540, 1]]);
    T = [O(7, 'dypt') + .4, O(12, 'billig') + .1, O(16, 'sitt') + .1, O(18, 'borte') + .1, O(19, 'satse') + .2, O(20, 'din') + .1];
}
export function tegn(t) {
    V.nullstill(); const x = Math.round(KAM(t)[0] / 4), scene = (_, D) => {
        A.bakgrunn(D, x, t); for (const [n, fn] of [['elv', A.elv], ['gruve', A.gruve], ['jern', B.jern], ['eng', B.eng], ['havn', C.havn], ['ting', C.ting], ['by', C.by]]) if (Math.abs(x - STED[n]) < 480 + 90) fn(D, STED[n] - x, t);
        A.over(D, t); B.over(D, t); C.over(D, t, T);
        const u = Math.min(V.sprett(t, O(6, 'oppskrift') - .3, .5), 1 - V.myk(t, S(22) + 3.0, S(22) + 3.5)) + V.myk(t, S(25) - .9, S(25) - .4) * (1 - V.myk(t, S(26) - .3, S(26) + .3)) * (t > S(23) ? 1 : 0); X.ruter(D, t, u, C.fulle(t, T), { fokus: [7, 11, 14, 18, 19, 20].findIndex((r, i) => t > S(r) && t < T[i]), dy: C.rutehopp(t) });
        [[240, 212], [240, 120], [240, 110], [240, 100], [240, 110], [240, 100]].forEach(([a, b], i) => X.fly(D, t, i, T[i], a, b));
        const s = Math.max(1 - V.myk(t, 0, 1.6), V.myk(t, V.SL - .9, V.SL - .1)); if (s > 0) V.tone(D, '#06040f', Math.round(s * 24) / 24); return [960, 540, 1];
    };
    V.vis(0, scene, t); return V.st()[0];
}
