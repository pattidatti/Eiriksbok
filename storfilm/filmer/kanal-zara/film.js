// Samfunn speedrun, prøve: representantene stemmer én etter én, og klokka går. Ved 85 av 169 er det flertall.
import { lerret, lastFonter } from '/stiler/vlogg.js'; import { speedrun } from '../kanalforslag/speedrun.js';
let c, g; export const SLUTT = 8;
export async function start() { [c, g] = lerret(); await lastFonter(); }
export function tegn(t) { const u = Math.min(1, Math.max(0, (t - 0.8) / 4.6)), ferdig = Math.max(0, t - 5.4); g.save(); speedrun(g, t, { ja: Math.round(85 * u), tid: 129.3 + Math.min(t, 5.4), b: ferdig > 0 && ferdig < 1.8 ? 46 * Math.abs(Math.sin(ferdig * 5.24)) : 5 * Math.sin(t * 2.6) }); g.restore(); return c; }
