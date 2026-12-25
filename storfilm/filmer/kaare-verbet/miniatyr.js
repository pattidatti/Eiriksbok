// Kåre i det stanga tipper. Kroken er «FEIL PLASS!».
import * as K from '/stiler/kaare.js'; import { klistremerke, lerret, ord, straaler } from '/motor/miniatyr.js';
export function start() { K.bygg({ rom: [], ord: [['løfter', 1]] }); for (const l of Object.values(K.DEL)) l.sk = K.lerret(1, 1)[0]; /* uten skygger, så den hvite kanten blir ren */ }
export function tegn() {
    const [c, g] = lerret(), [f, q] = lerret(), [h, p] = lerret(); straaler(g, 560, 620, '#2f8f88', '#45aba2', 16);
    q.translate(560, 640); q.scale(2.55, 2.55); q.translate(-K.X(0), -K.Y(1.62));
    K.kaare(q, { sk: false, lut: -0.05, vip: -0.1, never: [[-0.72, 1.5], [0.74, 1.62]], grep: 'hand', t: 1.3, svette: 1.2, bart: 0.7, f: { munn: 1, smil: -0.4, bryn: 1.1, blikk: [0.95, -0.2], vri: 0.35 } });
    p.translate(1400, 770); p.rotate(0.16); p.scale(2.15, 2.15); p.translate(-K.X(0), -K.Y(0)); K.ordet(p, 'løfter', 0, 0, { sk: null });
    klistremerke(g, f); klistremerke(g, h); ord(g, [['FEIL', '#fff', 250], ['PLASS!', '#ffd23c', 250]], 1370, 170, { r: -0.04, linje: 0.92, font: 'Slab', kantfarge: '#7a1c14' }); return c;
}
