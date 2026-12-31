// Haien med badehette ser rett på deg, og badegjestene løper. Hvorfor er alle redde for henne?
import { Ark, straaler } from '/stiler/plakat.js'; import { lastFonter } from '/stiler/vlogg.js'; import { klistremerke, lerret, ord } from '/motor/miniatyr.js'; import { haidi, gjest } from './figurer.js';
export const start = lastFonter;
export function tegn() {
    const [c, g] = lerret(), a = new Ark(); a.ny('#40325c'); straaler(a, 620, 560, 18, '#5a4279', '#40325c', .1); g.drawImage(a.ferdig(0), 0, 0);
    const [f, q] = lerret(), [f2, q2] = lerret(), ekte = a.g; a.g = q2; for (const [x, y, type, k] of [[1150, 1055, 3, 0], [1340, 1075, 0, 1.4], [1530, 1055, 1, 2.6]]) gjest(a, x, y, 1.5, { type, gaa: .9 + k, redd: 1, vink: 0, t: k }); a.g = q; haidi(a, 600, 1130, 1.82, { aapen: .55, glad: -.9, sint: -.9, bryn: 1.3, blikk: [.5, -.1], vri: .3, venstre: [-250, -300], hoyre: [262, -290] }); a.g = ekte;
    klistremerke(g, f2, 11); klistremerke(g, f, 15); ord(g, [['SKUMMEL', '#fff', 250], ['MELODI?', '#ffcf3f', 270]], 1440, 250, { r: .03, kantfarge: '#1a1026' }); return c;
}
