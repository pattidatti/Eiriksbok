// Selgeren med øksa. Prisen er feil på en måte som gjør deg nysgjerrig.
import { Papir, selger, oks } from './figurer.js'; import { lastFonter } from '/stiler/vlogg.js'; import { klistremerke, lerret, ord, straaler } from '/motor/miniatyr.js';
export const start = lastFonter;
export function tegn() {
    const [c, g] = lerret(); straaler(g, 620, 620, '#58cfae', '#83dfc6', 16); const [f, q] = lerret(), p = new Papir(q), h = [262, -120];
    p.i(560, 1130, 1.5, 0, () => selger(p, 1.2, { aapen: 1, glad: 1, bryn: 1.6, blikk: [.35, .1], vri: .04, venstre: [-230, -330], hoyre: h, hold: (k) => k > 0 && oks(p, h[0] + 8, h[1] - 60, 1.1, .16) })); klistremerke(g, f, 15);
    ord(g, [['3 SEKKER', '#fff', 220], ['SALT?!', '#ffcf3f', 330]], 1475, 185, { r: .03, kantfarge: '#2b1b3d' }); return c;
}
