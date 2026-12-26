// Samfunn speedrun, prøve: representantene stemmer én etter én, og klokka går. Ved 85 av 169 er det flertall. Zara kommer fra stiler/zara.js.
import * as Z from '/stiler/zara.js'; import { salen } from '../kanalforslag/speedrun.js';
let c, g; export const SLUTT = 8;
export async function start() { [c, g] = Z.lerret(); await Z.lastFonter(); }
export function tegn(t) {
    const u = Z.kl((t - 0.8) / 4.6), etter = Math.max(0, t - 5.4), hopp = etter > 0 && etter < 1.8 ? 1.1 * Math.abs(Math.sin(etter * 5.24)) : 0; g.save(); salen(g, t, { ja: Math.round(85 * u), tid: 129.3 + Math.min(t, 5.4) });
    Z.figur(g, 1590, 775 + 6 * Math.sin(t * 2.6), 46, { hvem: Z.FOLK.zara, t, hopp, svev: true, v: ['spill', 'opp', Z.sprett(etter * 1.5)], h: ['spill', 'opp', Z.sprett(etter * 1.5)], kontroll: etter <= 0, f: { munn: etter > 0 ? 1 : .2, smil: .9, bryn: etter > 0 ? .7 : 0, blikk: [-.6, 0] } }); g.restore(); return c;
}
