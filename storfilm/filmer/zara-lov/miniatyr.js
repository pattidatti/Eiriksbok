// Zara med krona på, og klokka på fire sekunder. Kroken er «LOV PÅ 4 SEK», bildet fra juksekoden.
import * as Z from '/stiler/zara.js'; import { klistremerke, lerret, ord, straaler } from '/motor/miniatyr.js';
export const start = () => Z.lastFonter();
export function tegn() {
    const [c, g] = lerret(), [f, q] = lerret(); straaler(g, 600, 640, '#7a35c4', '#9a4fe0', 16);
    Z.figur(q, 560, 1130, 88, { hvem: { ...Z.FOLK.zara, plate: null }, svev: true, krone: 0, v: 'opp', h: 'opp', f: { munn: 1, smil: 1, bryn: .9, blikk: [.6, 0], rod: 1 } });
    klistremerke(g, f, 18); ord(g, [['LOV PÅ', '#fff', 215], ['4 SEK', '#ffd84a', 300]], 1440, 300, { r: -.04, linje: .95, font: 'Outfit', kantfarge: '#2b1050' }); return c;
}
