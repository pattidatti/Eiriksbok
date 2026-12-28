// Kråka har akkurat sagt nei. Reven tror henne nesten, og haren gjemmer seg bak ryggen hennes. Scenen er fra første minutt.
import * as K from '/stiler/kraaka.js'; import { start as film, rev, hare, paaLerret } from './film.js'; import { klistremerke, lerret, ord, straaler } from '/motor/miniatyr.js';
export const start = film;
export function tegn() {
    const [c, g] = lerret(), lag = (f) => { const [k, q] = lerret(); f(q); klistremerke(g, k, 14); }; straaler(g, 760, 620, '#2f8f86', '#46aca0', 16);
    lag((q) => paaLerret(q, () => hare(1.9, 215, 1120, 0, 215, { ore: 0.25, redd: 1, blikk: [0.9, -0.1], arm: 0.2 })));
    lag((q) => paaLerret(q, () => rev(1.9, 1690, 1200, 0, 140, { munn: 0, arm: -0.75, gaffel: true, blikk: [-0.9, 0], bryn: 1 })));
    lag((q) => K.kraake(q, 610, 1640, 200, { nebb: 0.25, blikk: [-0.9, 0.35], bryn: 0.9, lukk: 0.1, hode: -0.05, vn: 0.9, vf: 1.3 }));
    ord(g, [['JEG LØY', '#fff6df', 305]], 1255, 205, { r: -0.04, font: 'Kalam', kantfarge: '#1a2142', kant: 52 }); return c;
}
