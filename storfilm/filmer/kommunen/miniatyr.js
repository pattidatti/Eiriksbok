// Aasa med den digre klubba. Kroken er tallet: elleve kvinner og én mann ble valgt i 1925.
import { Ark, straaler } from '/stiler/plakat.js'; import { fonter, lerret, ord, klistremerke } from '/motor/miniatyr.js'; import { folk, ARM } from './folk.js'; import { hand } from './figurer.js'; import * as T from './ting.js';
export async function start() { await fonter(); }
export function tegn() {
    const a = new Ark(), [c, g] = lerret(); a.ny('#c9352a'); straaler(a, 1330, 560, 26, '#d8453a', '#bb2c24', 0.06); g.drawImage(a.ferdig(0), 0, 0);
    // figuren tegnes på gjennomsiktig bunn, så den kan få hvit kant
    const b = new Ark(); folk(b, 'aasa', 1270, 1590, 2.05, 3, { armer: [ARM.ned[0], { h: [215, -420], t: 'ingen', b: 1 }], mine: { smil: 0.9, blikk: 0.1, bryn: 0.6, blunk: 0 } }); T.klubbe(b, 1684, 330, 1.45, 1.85); hand(b, 1740, 760, -1.75, 'neve', 'l1', 2.1); klistremerke(g, b.c, 16);
    ord(g, [['11', '#ffd23c', 600], ['MOT 1', '#fff', 300]], 80, 400, { venstre: true, r: -0.03, linje: 0.98 }); return c;
}
