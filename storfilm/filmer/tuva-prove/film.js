// Prøveklipp på 13 sekunder, uten lyd: Tuva stiller Mikke på 79 sekunder og havner i Pompeii. Viser hvordan figuren beveger seg.
import { lerret, lastFonter, kl, myk, mix, til } from '/stiler/vlogg.js'; import { kjokken, pompeii } from '/filmer/kanalforslag/tuva.js';
let c, g; const BYTTE = 5.2, sin = Math.sin;
export async function start() { [c, g] = lerret(); await lastFonter(); }
const blunk = (t) => Math.max(...[1.1, 3.4, 6.6, 8.9, 11.7].map((b) => 1 - kl(Math.abs(t - b) / .09)));
const snakk = (t) => { const k = Math.floor(t * 8), u = myk(0, 1, t * 8 - k); return mix(til(k), til(k + 1), u); };
const sprett = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2);
export function tegn(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.save();
    if (t < BYTTE) {
        const trykk = myk(2.6, 3, t), inn = myk(3.5, BYTTE, t) ** 2, s = 1 + inn * 7; g.translate(1291 * (1 - s), 702 * (1 - s)); g.scale(s, s);
        const sier = t > .5 && t < 2.4; kjokken(g, t, { trykk, tid: Math.max(0, t - 2.9) * 1.7, lys: .35 + .65 * trykk, tekst: t > 1.2 ? 1 : 0, tall: t < 2.9 ? '0079' : String(Math.max(0, 79 - Math.floor((t - 2.9) * 34))).padStart(4, '0'), hode: { blunk: blunk(t), munn: sier ? 'snakk' : 'smil', aapen: snakk(t), blikk: t < 1.3 ? [.1, 0] : [1, .25], vri: mix(.1, .85, myk(1.1, 1.7, t)), sving: sin(t * 2) * .4 } });
    } else {
        const u = t - BYTTE, s = 1 + 1.6 * (1 - myk(0, .9, u)); g.translate(960 * (1 - s), 540 * (1 - s)); g.scale(s, s); const sier = u > .8 && u < 6.4;
        pompeii(g, t, { dx: sin(t * 1.1) * 9 + sin(t * 2.3) * 3, dy: sin(t * 1.7) * 6, nikk: sin(t * 2.1) * .025, spyd: sin(t * 2.6) * .05, tekst: sprett((u - 3.4) / .4), hode: { blunk: blunk(t), munn: sier ? (snakk(t) > .75 ? 'glis' : 'snakk') : 'glis', aapen: sier ? snakk(t) : .5, blikk: u > 2.6 && u < 4 ? [-1, .1] : [.35, -.05], vri: u > 2.6 && u < 4 ? mix(.35, -.3, myk(2.6, 2.9, u) - myk(3.7, 4, u)) : .35, sving: -.4 + sin(t * 2.1) * .6 } });
    }
    g.restore(); return c;
}
