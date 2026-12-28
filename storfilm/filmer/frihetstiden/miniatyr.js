// Kongen som pyntefigur under glass. A er valgt; B (nattlua) er forslaget som ikke ble brukt.
import { delft, B, GULL, ell } from '/stiler/delft.js'; import { fonter, lerret, ord, klistremerke } from '/motor/miniatyr.js'; import { folk, K } from './folk.js'; import * as T from './ting.js';
export async function start() { await fonter(); }
export function tegn(t = 0, valg = 'A') {
    const D = delft(), [c, g] = lerret(), A = valg === 'A'; D.kam(960, 540, 1); T.pynt(D, B[1], 40, 40, 1960, 1100); g.drawImage(D.ferdig(), 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = A ? '#2f57ab' : '#f0a03c'; g.fillRect(0, 0, 1920, 1080); g.globalCompositeOperation = 'source-over';
    const lag = (fn, px = 15) => { D.g.setTransform(1, 0, 0, 1, 0, 0); D.g.clearRect(0, 0, 1920, 1080); fn(); px ? klistremerke(g, D.M, px) : g.drawImage(D.M, 0, 0); };
    if (A) { lag(() => folk(D, { ...K.gustav, krone: 1 }, 1330, 1930, 2.65, 3, { sx: -1, mine: { bryn: -1, munn: -1, blikk: [0.7, 0.1], lukk: 0 }, arm: [{ h: [98, -200] }, { h: [-34, -190] }] })); lag(() => { D.v('M930,1120 L930,420 C930,-20 1730,-20 1730,420 L1730,1120Z', '#ffffff', 0.16); D.s('M930,1120 L930,420 C930,-20 1730,-20 1730,420 L1730,1120', 20, '#fff'); D.s('M1000,900 L1000,430 C1010,300 1060,220 1130,170', 26, '#fff'); D.f(ell(1330, 66, 40), GULL, { w: 9 }); }, 0); ord(g, [['BARE', '#fff', 330], ['PYNT?', '#ffd23c', 370]], 60, 380, { venstre: true, r: -0.03 }); }
    else { lag(() => folk(D, { ...K.horn, hatt: 'natt' }, 1330, 2010, 3.0, 3, { sx: -1, mine: { bryn: 1, stor: 1, munn: -1, gap: 0.5, blikk: [0.5, -0.9], lukk: 0 }, arm: [{ h: [98, -200] }, { h: [-34, -190] }] })); ord(g, [['FEIGE', '#fff', 300], ['LUER!', '#ffd23c', 340]], 60, 380, { venstre: true, r: -0.03 }); }
    return c;
}
