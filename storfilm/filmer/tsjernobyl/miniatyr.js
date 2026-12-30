// En i Pripjat som ikke vet hva som har skjedd. A er valgt; B (reinen med støvet i pelsen) er forslaget som ikke ble brukt.
import { fonter, ord, klistremerke } from '/motor/miniatyr.js'; import { C, W, H, lerret, paa, v, f, i, boks, ell, ras, stov, sky, klem, prikk, til, byste, K, rein, kraftverk, regn } from './felles.js';
export async function start() { await fonter(); }
export function tegn(t = 0, valg = 'A') {
    const [c, q] = lerret(), lag = (fn) => { const [k, p] = lerret(); paa(p, fn); klistremerke(q, k, 13, C.papir); };
    if (valg === 'A') { paa(q, () => { v(boks(0, 0, W, H), C.natt); ras(boks(0, 0, W, H), C.natt2, 0, 900, 0, -300, { s: 20 }); stov((x, y) => klem(1.3 - Math.hypot((x - 620) / 700, (y - 300) / 620)) * klem(.3 + sky(x / 200, y / 170)), { s: 34 }); i(560, 1010, 1.15, () => kraftverk(-100, 0, 1, { oede: 1 })); }); lag(() => byste({ ...K.far }, 1420, 900, 1.65, { arm: [null, null], mine: { blikk: [-.8, -.2], bryn: .8, stor: .3, munn: -.4 }, sx: -1 })); ord(q, [['INGEN', '#fff', 270], ['SA IFRA', '#ffb765', 250]], 60, 250, { venstre: true, kantfarge: '#0f1a26' }); return c; }
    paa(q, () => { v(boks(0, 0, W, H), '#2f5a70'); ras(boks(0, 0, W, H), C.natt2, 0, 300, 0, 1500, { s: 24 }); stov((x, y) => klem(1.25 - Math.hypot((x - 1500) / 900, (y - 120) / 520)) * klem((sky(x / 260 + 2, y / 190 + 1) - .2) * 2), { s: 34 }); });
    lag(() => { rein(1010, 1560, 2.9, { ned: .1, paa: () => { const L = []; for (let k = 0; k < 90; k++) L.push([-150 + 300 * til(k + 3), -290 + 116 * til(k + 44), 5 + 6 * til(k)]); prikk(L); }, hode: () => { const L = []; for (let k = 0; k < 16; k++) L.push([-30 + 130 * til(k + 13), -8 + 40 * til(k + 54), 3 + 4 * til(k)]); prikk(L); } }); });
    ord(q, [['FARLIG', '#fff', 330], ['REGN', '#ff8a3c', 330]], 60, 250, { venstre: true, kantfarge: '#0f1a26' }); return c;
}
