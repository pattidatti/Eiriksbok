// Tsjernobyl: skyen som nådde norske fjell. Halvtone der den eneste varme fargen er støvet, og støvet er rasterprikkene selv.
import { C, W, H, g, lerret, paa, v, boks, klem, A, E, O, sett, prikkskift, til } from './felles.js'; import * as S1 from './scener1.js'; import * as S2 from './scener2.js'; import * as S3 from './scener3.js'; import { fonter } from '/motor/miniatyr.js'; import { trykk } from '/stiler/tegneserie.js';
let SC, SL; const UT = lerret(), BUF = [lerret(), lerret()]; const PI = Math.PI;
export async function start() {
    await fonter(); const hent = async (n) => (await fetch(`/filmer/tsjernobyl/data/${n}.json`)).json(), tl = await hent('tidslinje'), ord = await hent('ord'), kart = await hent('kart'); SL = tl.slutt; sett(tl.replikker, ord, SL, kart); for (const S of [S1, S2, S3]) for (const n in S) if (n.startsWith('sett')) S[n]();
    // [når scenen begynner, tegn, retning på prikkene, varighet]
    SC = [[0, S1.inngang], [A[2] - .5, S1.leting, PI, .8], [O(2, 'følger') - .7, S1.vind, 0, .8], [A[3] - .5, S1.melding, 0, .8], [E[3] + .2, S1.natta, PI / 2, 1.1], ...(S2.scener?.() ?? []), ...(S3.scener?.() ?? [])];
    for (let k = 1; k < SC.length; k++) if (SC[k][0] <= SC[k - 1][0] + (SC[k - 1][3] ?? 0)) console.warn('Scenene ligger feil', k, SC[k][0]);
}
const kjor = (fn, t, b) => { const [c, q] = BUF[b]; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; paa(q, () => fn(t)); return c; };
export function tegn(t) {
    let k = SC.length - 1; while (k && t < SC[k][0]) k--; const [fra, fn, n, d = 0] = SC[k], q = UT[1]; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1;
    paa(q, () => { if (d && t < fra + d) { const a = kjor(SC[k - 1][1], t, 0); g.drawImage(a, 0, 0); prikkskift((t - fra) / d, n, () => kjor(fn, t, 1)); } else fn(t); const m = klem((t - SL + 1) / .9); if (m > 0) v(boks(0, 0, W, H), C.blekk, m); });
    q.setTransform(1, 0, 0, 1, 0, 0); trykk(q, t); return UT[0];
}
