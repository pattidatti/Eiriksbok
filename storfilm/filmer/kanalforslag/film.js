// Prøvebilder av kanalene, ett per sekund: node motor/render.mjs kanalforslag bilder 0 --w 1920
// 0 Tuva i Pompeii, 1 kjøkkenet, 2 disken, 3 klosteret, 4 Samfunn speedrun, 5 banneret til Tuva. De andre kanalene har egne mapper: kanal-kaare, kanal-kraaka, kanal-vera, kanal-zara
import { lerret, lastFonter } from '/stiler/vlogg.js';
import * as tuva from './tuva.js'; import { speedrun } from './speedrun.js';
const SCENER = [tuva.pompeii, tuva.kjokken, tuva.disken, tuva.kloster, speedrun, tuva.banner]; let c, g;
export async function start() { [c, g] = lerret(); await lastFonter(); }
export function tegn(t) { const i = Math.min(SCENER.length - 1, Math.floor(t + 1e-6)); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, 1920, 1080); g.save(); SCENER[i](g, t); g.restore(); return c; }
