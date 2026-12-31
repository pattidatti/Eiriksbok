// Anubis blir tatt på fersken: store øyne, ørene ned, og halen oppå hjertet i vektskåla.
import { klistremerke, lerret, ord, straaler } from '/motor/miniatyr.js'; import { lastFonter } from '/stiler/vlogg.js'; import { Vegg, anubis, hjerte, F } from './figurer.js';
export const start = lastFonter;
export function tegn() {
    const [c, g] = lerret(); straaler(g, 560, 420, '#2f8f9a', '#48a9b0', 16); const [f, q] = lerret(), p = new Vegg(q);
    p.i(520, 1990, 2.25, 0, () => anubis(p, 1, { aapen: .75, stor: 1, orer: -.55, bryn: 1.6, blikk: [-.9, .7], foran: [96, -455], bak: [-118, -430], nikk: .02 }), -1);
    p.i(1420, 800, 1, 0, () => { p.s('M-20,-420 L-250,110 M-20,-420 L230,110', F.strek, 9); hjerte(p, 0, -14, 2.1, { blikk: -1 }); p.s('M-760,190 C-560,300 -330,190 -150,96', F.strek, 100); p.s('M-760,190 C-560,300 -330,190 -150,96', F.svart, 84); p.f('M-190,40 C-90,-10 90,-10 220,70 C110,150 -70,160 -190,130Z', F.svart, 8); p.f('M-300,110 H290 C220,240 -230,240 -300,110Z', F.gull, 9); });
    klistremerke(g, f, 14); ord(g, [['JUKS?!', '#ffcf3f', 310]], 1390, 262, { r: .04, kantfarge: '#2b1810' }); return c;
}
