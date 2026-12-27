// Koronapandemien: da Norge stengte på én dag. Plakat. Alt henger på én blokk: vinduene er skjermer, smitte, regninger, vaksiner og et lys.
// Hendelsene er knyttet til ordene i data/ord.json gjennom O(replikk, 'ord').
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as B from './blokka.js'; import * as A from './scener1.js'; import * as C from './scener2.js';
const { a, S, E, O, klem, g5, skyv, dykk, W, H } = V; let KJEDE;
export async function start() {
    await fonter(); await V.last(); B.start(); await A.start(); C.start(); const G = B.gate;
    // [fra, til, overgang, scene]
    KJEDE = [[0, 0, null, G], [E(3) + 0.1, S(4) + 0.3, ['inn', (t) => B.vindurekt(B.NORA, t)], A.kart], [O(6, 'én') - 0.35, O(6, 'én') + 0.75, ['ut', (t) => B.vindurekt(B.FORST, t)], G], [S(8) + 0.1, S(8) + 0.8, [-1, 0], A.kurve], [S(9) - 0.8, S(9) - 0.05, [0, -1], A.sykehus], [S(11) - 0.65, S(11), [0, 1], A.topp], [S(12) - 0.7, S(12) - 0.05, [-1, 0], A.bremse], [S(13) - 0.65, S(13), [0, -1], A.lupe], [S(14) - 0.8, S(14) - 0.1, [-1, 0], C.jobb], [S(16) - 0.5, S(16) + 0.1, [-1, 0], C.hjemme], [S(17) - 0.6, S(17) + 0.05, [0, 1], G], [S(18) - 0.9, S(18) + 0.1, ['inn', (t) => B.vindurekt(B.NORA, t)], C.rom], [S(20) - 0.55, S(20) + 0.1, [0, -1], C.laerere], [S(21) - 0.6, S(21), [-1, 0], C.taarn], [S(22) - 0.8, S(22) - 0.1, [0, 1], C.sproyte], [S(23) - 0.7, S(23), [-1, 0], C.koen], [S(26) - 0.75, S(26) - 0.05, [0, -1], G], [S(29) - 0.75, S(29) - 0.05, [-1, 0], C.gransk], [S(30) - 0.6, S(30) + 0.05, [1, 0], G]];
    B.settSlutt(null);
}
function scene(t) {
    a.ny('#1c2350'); let n = 0; while (n + 1 < KJEDE.length && t >= KJEDE[n + 1][0]) n++; const [t0, t1, sl, ny] = KJEDE[n]; if (!sl || t >= t1) return ny(t);
    const u = g5(t, t0, t1), F = KJEDE[n - 1][3], fra = F === B.gate ? (z) => F(Math.min(t, 1e9), z) : () => F(t), til = () => ny(t);
    if (sl[0] === 'inn') return dykk(u, (z) => F(t, z), sl[1](t), til); if (sl[0] === 'ut') return dykk(1 - u, (z) => ny(t, z), sl[1](t), () => F(t)); return skyv(u, () => fra(1), til, sl[0], sl[1]);
}
export function tegn(t) { scene(t); if (t > S(30)) C.slutt(t); const s = klem((t - V.SL + 0.8) / 0.75); if (s > 0) { a.g.fillStyle = `rgba(8,8,18,${s})`; a.g.fillRect(0, 0, W, H); a.b.fillStyle = `rgba(0,0,0,${s})`; a.b.fillRect(0, 0, W, H); } return a.ferdig(0); }
