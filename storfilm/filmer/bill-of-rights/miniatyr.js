// Jakob oppdager at soldatene har gått. A er valgt; B er forslaget som ikke ble brukt.
import { delft, B, ORANSJE } from '/stiler/delft.js'; import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import { folk, krone, K } from './folk.js'; import * as T from './ting.js';
export async function start() { await fonter(); }
export function tegn(t = 0, valg = 'A') {
    const D = delft(), [c, g] = lerret(), A = valg === 'A'; D.kam(960, 540, 1); T.pynt(D, B[1], 40, 40, 1960, 1100); g.drawImage(D.ferdig(), 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = A ? '#6f9be6' : '#f08a2c'; g.fillRect(0, 0, 1920, 1080); g.globalCompositeOperation = 'source-over';
    const lag = (fn) => { D.g.setTransform(1, 0, 0, 1, 0, 0); D.g.clearRect(0, 0, 1920, 1080); fn(); klistremerke(g, D.M, 15); };
    if (A) { lag(() => folk(D, { ...K.jakob, kroneR: 0.16 }, 1350, 2080, 3.2, 3, { mine: { bryn: 1, stor: 1, gap: 0.8, blikk: [-0.6, 0.1], lukk: 0 }, arm: [{ h: [128, -505], t: 'aapen' }, { h: [-30, -200] }] })); ord(g, [['HVOR ER', '#fff', 250], ['HÆREN?', '#ffd23c', 330]], 70, 380, { venstre: true, r: -0.03 }); }
    else { lag(() => folk(D, { ...K.vilhelm }, 1250, 2060, 3.1, 3, { mine: { bryn: 0.8, blikk: [0.7, -1], munn: -0.6, gap: 0.35, stor: 0.8, lukk: 0 }, nikk: -0.1, arm: [{ h: [136, -520], t: 'aapen' }, { h: [-30, -200] }] })); lag(() => krone(D, 1640, 330, 1.75, 0.12)); ord(g, [['SPØR', '#fff', 380], ['FØRST!', '#ffd23c', 330]], 70, 350, { venstre: true, r: -0.03, linje: 0.98 }); }
    return c;
}
