// Kongen slukker lyset. A er valgt; B (han i gapestokken) er forslaget som ikke ble brukt.
import { delft, B, GULL, ORANSJE, ell } from '/stiler/delft.js'; import { fonter, lerret, ord, klistremerke } from '/motor/miniatyr.js'; import { folk, K } from './folk.js'; import * as T from './ting.js';
export async function start() { await fonter(); }
export function tegn(t = 0, valg = 'A') {
    const D = delft(), [c, g] = lerret(), A = valg === 'A'; g.fillStyle = A ? '#ea7a22' : '#2f57ab'; g.fillRect(0, 0, 1920, 1080); g.fillStyle = A ? '#f6b93b' : '#5d86cd'; g.beginPath(); g.arc(1370, 520, 640, 0, 7); g.fill();
    const lag = (fn, px = 15) => { D.g.setTransform(1, 0, 0, 1, 0, 0); D.g.clearRect(0, 0, 1920, 1080); fn(); klistremerke(g, D.M, px); };
    if (A) { lag(() => folk(D, { ...K.konge, krone: 1 }, 1400, 1900, 2.55, 5, { sx: -1, mine: { bryn: -1, munn: -0.9, blikk: [0.9, 0.1], lukk: 0 }, arm: [{ h: [165, -400], t: 'aapen', ha: -1.25 }, { h: [60, -240] }] })); ord(g, [['FORBUDT', '#fff', 290], ['SØNDAG', '#ffe27a', 300]], 60, 330, { venstre: true, r: -0.03 }); }
    else { lag(() => { T.gapestokk(D, 1700, 1500, 2.2); folk(D, 'fattig', 1330, 1900, 2.6, 3, { mine: { bryn: 1, munn: -1, blikk: [-0.7, 0.2], stor: 1 }, over: () => T.halsjern(D, 4, -402, 1.35) }); }); ord(g, [['SPILTE', '#fff', 300], ['KORT', '#ffd23c', 380]], 60, 380, { venstre: true, r: -0.03 }); }
    return c;
}
