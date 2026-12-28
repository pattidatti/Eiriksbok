// Mongolåket: byen som ble stor på å kreve inn skatt. Broderi på lin. Duken rulles videre fra bilde til bilde, sølvet er tråden.
// Hendelsene er knyttet til ordene i data/ord.json gjennom O(replikk, 'ord').
import * as V from './verktoy.js'; import * as K from './kart.js'; import * as A from './scener1.js'; import * as B from './scener2.js'; const { S, E, O, W, H, klem, lerret } = V; let KJEDE;
export async function start() {
    await V.last(); V.startDuk(); K.startKart();
    // [fra, til, overgang, scene]  ['inn'|'ut', x, y] går inn i eller ut av et punkt. [dx, dy] ruller duken.
    KJEDE = [[0, 0, null, A.isen], [S(3) - 1.2, S(3) + 0.1, ['ut', 660, 500], K.russland], [S(4) - 1.1, S(4) + 0.1, ['inn', 740, 500], A.handelen], [S(5) - 1.25, S(5) + 0.05, [1, 0], A.steppen], [S(6) - 1.0, S(6) + 0.3, [-1, 0], A.kyiv], [O(6, 'etterpå') - 0.7, O(6, 'etterpå') + 0.4, ['ut', 1130, 560], K.biter], [S(7) - 0.75, S(7) + 0.45, ['inn', 860, 470], A.tronen], [S(8) - 0.8, S(8) + 0.35, [0, 1], K.reisen], [O(9, 'lov') - 0.5, O(9, 'lov') + 0.6, ['inn', 1270, 900], A.brevet], [S(10) - 1.3, S(10) + 0.05, [1, 0], A.aaket], [S(11) - 1.05, S(11) + 0.2, [1, 0], A.fire], [S(14) - 0.7, S(14) + 0.5, [0, 1], A.rivalen], [S(15) - 0.6, S(15) + 0.6, [1, 0], A.oppror], [S(16) - 1.4, S(16), [-1, 0], B.kalita], [S(18) - 0.75, S(18) + 0.4, ['ut', 560, 700], K.solvet], [S(19) - 0.65, S(19) + 0.5, ['inn', 1240, 860], B.klagen], [S(20) - 0.7, S(20) + 0.5, [-1, 0], B.flytting], [S(21) - 1.35, S(21) + 0.05, [1, 0], B.don], [S(22) - 0.65, S(22) + 0.55, [-1, 0], B.brannen], [S(23) - 0.9, S(23) + 0.35, [0, 1], B.regelen], [S(24) - 0.65, S(24) + 0.5, ['inn', 1060, 480], B.arven], [S(26) - 1.35, S(26) + 0.05, ['ut', 540, 640], K.rakner], [S(27) - 0.65, S(27) + 0.55, ['inn', 680, 330], B.ugra], [S(30) - 0.8, S(30) + 0.4, [1, 0], B.brister], [S(31) - 1.2, S(31) + 0.1, [0, 1], B.toppen], [S(32) - 0.65, S(32) + 0.55, [0, -1], B.sluttscene]];
}
const [c, g] = lerret();
export function tegn(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; let n = 0; while (n + 1 < KJEDE.length && t >= KJEDE[n + 1][0]) n++; const [t0, t1, o, ny] = KJEDE[n];
    if (!o || t >= t1) ny(g, t); else { const x = klem((t - t0) / (t1 - t0)), v = x * x * (3 - 2 * x), F = KJEDE[n - 1][3], fra = (h) => F(h, t), til = (h) => ny(h, t); typeof o[0] === 'string' ? V.dykk(g, x, fra, til, o[1], o[2], o[0] === 'ut' ? 1 : 0) : V.rull(g, v, fra, til, o[0], o[1]); }
    g.setTransform(1, 0, 0, 1, 0, 0); V.vignett(g); const s = klem((t - V.SL + 0.9) / 0.85); if (s > 0) { g.fillStyle = `rgba(14,9,5,${s})`; g.fillRect(0, 0, W, H); } return c;
}
