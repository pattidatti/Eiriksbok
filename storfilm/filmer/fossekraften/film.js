// Fossekraften: da Norge fikk strøm og fabrikker. Plakat. Ett fjell med én foss er hovedpersonen, og gult er strøm og makt.
// Hendelsene er knyttet til ordene i data/ord.json gjennom O(replikk, 'ord').
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as A from './scener1.js'; import * as B from './scener2.js'; import * as C from './scener3.js';
const { a, S, E, O, klem, g5, skyv, dykk, aapne, W, H } = V; let KJEDE;
export async function start() {
    await fonter(); await V.last(); A.start(); B.start(); C.start();
    // [fra, til, overgang, scene]
    KJEDE = [[0, 0, null, A.lab], [S(3) - 1.0, S(3) + 0.05, ['ild', 960, 540], A.kull], [S(4) - 0.65, S(4), [-1, 0], A.kai], [S(6) - 0.75, S(6) + 0.05, [-1, 0], A.fjell], [S(9) - 0.75, S(9) - 0.05, [-1, 0], A.hoyde], [S(10) - 0.75, S(10), [0, 1], A.magasin], [S(11) - 0.75, S(11), [-1, 0], (t) => A.rekke(t)], [S(12) - 0.8, S(12) - 0.05, [0, -1], B.mote], [S(14) - 0.8, S(14), ['ild', ...B.SKM], B.plante], [S(16) - 0.55, S(16) + 0.1, [-1, 0], B.kart], [O(16, 'snart') - 0.35, O(16, 'snart') + 0.4, [0, 1], B.klode], [S(17) - 0.45, S(17) + 0.3, [0, -1], B.by], [S(18) - 0.8, S(18), [-1, 0], B.penger], [S(19) - 0.5, S(19) + 0.15, [0, 1], B.prosent], [S(20) - 0.45, S(20) + 0.25, [-1, 0], (t) => A.rekke(t, 1)], [S(21) - 0.9, S(21), [0, 1], C.dorene], [S(22) - 0.45, S(22) + 0.25, [-1, 0], C.panikk], [S(23) - 0.4, S(23) + 0.3, [0, -1], C.avtale], [S(24) - 0.6, S(24) + 0.05, [-1, 0], C.seksti], [S(25) - 0.9, S(25) - 0.1, [-1, 0], C.jorde], [S(26) - 1.0, S(26) - 0.1, [0, -1], C.land], [S(27) - 0.9, S(27) - 0.1, [-1, 0], C.loft], [S(28) - 0.4, S(28) + 0.35, [-1, 0], C.hav], [S(29) - 0.45, S(29) + 0.3, [0, 1], C.rom]];
}
function scene(t) {
    a.ny('#17182f'); let n = 0; while (n + 1 < KJEDE.length && t >= KJEDE[n + 1][0]) n++; const [t0, t1, sl, ny] = KJEDE[n]; if (!sl || t >= t1) return ny(t);
    const F = KJEDE[n - 1][3], fra = () => F(t), til = () => ny(t); if (sl[0] === 'ild') return aapne(klem((t - t0) / (t1 - t0)), fra, til, sl[1], sl[2]); return skyv(g5(t, t0, t1), fra, til, sl[0], sl[1]);
}
export function tegn(t) { scene(t); const s = klem((t - V.SL + 0.9) / 0.85); if (s > 0) { a.g.fillStyle = `rgba(8,8,18,${s})`; a.g.fillRect(0, 0, W, H); a.b.fillStyle = `rgba(0,0,0,${s})`; a.b.fillRect(0, 0, W, H); } return a.ferdig(0); }
