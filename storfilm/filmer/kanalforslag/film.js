// Prøvebilder av kanalene, ett per sekund: node motor/render.mjs kanalforslag bilder 0 --w 1920
// 0 Tuva i Pompeii, 1 kjøkkenet, 2 disken, 3 klosteret, 4 Grammatikk-gymmen, 5 Kråka spør, 6 Samfunn speedrun, 7 Uløst, 8 banneret til Tuva
import { lerret, lastFonter } from '/stiler/vlogg.js';
import * as tuva from './tuva.js'; import { gym } from './gym.js'; import { kraaka } from './kraaka.js'; import { speedrun } from './speedrun.js'; import { ulost } from './ulost.js';
const SCENER = [tuva.pompeii, tuva.kjokken, tuva.disken, tuva.kloster, gym, kraaka, speedrun, ulost, tuva.banner]; let c, g;
export async function start() { [c, g] = lerret(); await lastFonter(); }
export function tegn(t) { const i = Math.min(SCENER.length - 1, Math.floor(t + 1e-6)); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, 1920, 1080); g.save(); SCENER[i](g, t); g.restore(); return c; }
