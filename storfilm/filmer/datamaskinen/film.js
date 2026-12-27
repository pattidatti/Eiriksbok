// Datamaskinen og internettet: fra sal til lomme. Pikselkunst. Katten og øynene på maskinene følger hele filmen.
// Hendelsene er knyttet til ordene i data/ord.json gjennom O(replikk, 'ord').
import * as V from './verktoy.js'; import * as A from './scener1.js'; import * as B from './scener2.js'; const { S, E, O, myk, klem } = V; let KJEDE;
export async function start() {
    await V.last(); V.fotostart(); await B.last(); const R = [1, 0], N = [0, 1];
    // [fra, til, overgang, scene]. Et dykk går inn i et rektangel [x, y, bredde] i scenen før. 'ut' er det samme baklengs.
    KJEDE = [[0, 0, null, A.sal], [E(3) + 1.5, S(4) + .15, ['dykk', A.OYEREKT], A.vegg], [S(5) - .5, S(5) + .1, ['vend', R], A.rad], [S(8) - .5, S(8) + .1, ['vend', [1, 1]], A.bilde], [S(9) - .5, S(9) + .1, ['skyv', R], A.lyd], [S(10) - .6, S(10), ['vend', N], A.teller], [S(11) - .9, S(11) - .1, ['skyv', R], A.verksted], [S(12) - .4, S(12) + .3, ['vend', R], A.kontor], [O(12, 'i', 1) - .5, O(12, 'i', 1) + .25, ['skyv', R], A.stua], ...B.kjede()];
}
function scene(t) { let n = 0; while (n + 1 < KJEDE.length && t >= KJEDE[n + 1][0]) n++; const [t0, t1, ov, ny] = KJEDE[n]; if (!ov || t >= t1) return V.vis(1, ny, t); const u = klem((t - t0) / (t1 - t0)), m = u * u * (3 - 2 * u), F = KJEDE[n - 1][3]; if (ov[0] === 'dykk') return V.dykk(m, F, ny, t, ov[1]); if (ov[0] === 'ut') return V.dykk(1 - m, ny, F, t, ov[1], 1); if (ov[0] === 'vend') return V.vend(u, F, ny, t, ov[1]); return V.skyv(m, F, ny, t, ov[1]); }
export function tegn(t) { V.nullstill(); scene(t); const [c, g] = V.st(); B.etter?.(t, c, g); const s = myk(t, V.SL - .9, V.SL - .1); if (s > 0) { g.fillStyle = `rgba(8,6,20,${s})`; g.fillRect(0, 0, 1920, 1080); } return c; }
