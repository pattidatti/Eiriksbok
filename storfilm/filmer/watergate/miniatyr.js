// Nixon oppdager at opptakene hans blir bevis. B er valgt; A (vekteren) er forslaget som ikke ble brukt.
import { fonter, ord, klistremerke } from '/motor/miniatyr.js'; import { C, W, H, lerret, paa, v, f, i, boks, ell, straaler, ras, teip, klipp } from './verktoy.js'; import { K, folk, underarm } from './folk.js';
export async function start() { await fonter(); }
export function tegn(t = 0, valg = 'B') {
    const [c, q] = lerret(), lag = (fn) => { const [k, p] = lerret(); paa(p, fn); klistremerke(q, k, 14); }, A = valg === 'A';
    paa(q, () => { v(boks(0, 0, W, H), A ? C.rod : C.gull); straaler(A ? 1330 : 1330, 520, A ? '#e8562f' : C.sol, 20, .2); ras(boks(0, 0, W, H), C.blekk, 1300, 420, -500, 1000, { s: 19 }); });
    if (A) { lag(() => folk(K.frank, 1330, 930, 1.95, { byste: 1, nikk: -.04, mine: { bryn: 1, stor: 1, gap: .75, munn: -.3, blikk: [-.9, .35] } })); paa(q, () => teip(90, 760, 860, 230, -.07, { w: 15 })); ord(q, [['HVEM', '#fff', 380]], 90, 330, { venstre: true, r: -.04 }); q.save(); q.translate(150, 742); q.rotate(-.07); q.font = '205px Anton'; q.fillStyle = C.blekk; q.textBaseline = 'middle'; q.fillText('TEIPET?', 0, 14); q.restore(); }
    else { lag(() => folk(K.nixon, 1330, 930, 1.95, { byste: 1, arm: [null, null], foran: () => { underarm(K.nixon, -260, 560, -128, -70, 'apen', -1.35, -1); underarm(K.nixon, 330, 560, 190, -70, 'apen', -1.75); }, mine: { bryn: 1, stor: 1, gap: .8, munn: -.6, blikk: [-.8, .3] } })); ord(q, [['TATT PÅ', '#fff', 270], ['BÅND!', '#ffd23c', 400]], 60, 300, { venstre: true, linje: 1.42, r: -.04 }); }
    return c;
}
