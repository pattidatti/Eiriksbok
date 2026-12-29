// Mannen med kofferten foran døra som smalt igjen. B er valgt; A (døra med STOPP og «1 ÅR?») er forslaget som ikke ble brukt.
import { fonter, ord, klistremerke } from '/motor/miniatyr.js'; import { C, W, H, lerret, paa, v, boks, straaler, ras, i, dor, stopp } from './felles.js'; import { K, folk, koffert } from './folk.js';
export async function start() { await fonter(); }
export function tegn(t = 0, valg = 'B') {
    const [c, q] = lerret(), lag = (fn) => { const [k, p] = lerret(); paa(p, fn); klistremerke(q, k, 14); }, A = valg === 'A';
    paa(q, () => { v(boks(0, 0, W, H), A ? C.gull : C.turkis); straaler(1300, 560, A ? C.sol : '#2a969d', 20, .2); ras(boks(0, 0, W, H), A ? C.rodM : C.natt, 1200, 420, -500, 1000, { s: 19 }); });
    if (A) { lag(() => dor(1330, 1150, 1.55, 0, { paa: () => stopp(0, -420, 1.05) })); ord(q, [['1 ÅR?', '#fff', 430]], 90, 420, { venstre: true, r: -.05 }); }
    else { lag(() => dor(1580, 1240, 1.6, 0, { paa: () => stopp(20, -540, .95) })); lag(() => { folk(K.han, 1010, 900, 1.75, { byste: 1, nikk: -.03, mine: { bryn: 1, stor: .9, munn: -.7, blikk: [.8, .1] } }); }); ord(q, [['DRA', '#fff', 330], ['ELLER', '#fff', 200], ['BLI?', '#ffd23c', 400]], 50, 230, { venstre: true, r: -.04, linje: 1.06 }); }
    return c;
}
