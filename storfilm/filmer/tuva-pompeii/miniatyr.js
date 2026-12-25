// Tuva med sneglespydet. Kroken er «Snegler?!».
import * as S from './scener.js'; import { lastFonter, ved } from '/stiler/vlogg.js'; import { erme } from '/stiler/tuva.js'; import { sneglespyd } from '/filmer/kanalforslag/tuva.js'; import { klistremerke, lerret, ord, straaler } from '/motor/miniatyr.js';
export const start = lastFonter;
export function tegn() {
    const [c, g] = lerret(), [f, q] = lerret(); straaler(g, 1430, 560, '#c8321f', '#e2502c');
    q.save(); q.translate(1670, 575); q.scale(1.25, 1.25); q.translate(-960, -600);
    S.selfie(q, 0, { dy: 40, hode: { munn: 'snakk', aapen: 1, blikk: [-.9, .1], bryn: 1.2, vri: -.25 }, venstre: (r) => { erme(r, 'M430,1130 C330,1150 200,1060 190,960', 130); ved(r, 190, 900, 2.1, -.1, (x) => sneglespyd(x)); } });
    q.restore(); klistremerke(g, f); ord(g, [['SNEGLER?!', '#ffd23c', 272]], 560, 205, { r: -.05 }); return c;
}
