// Peter den store: tsaren som ble tømmermann. En skissebok i akvarell og blekk.
// Pennen tegner først, og fargen flyter etter. Når folk dør, renner fargen ut av dem. Til slutt er det bare de som bygde byen, som har farge.
import * as V from './verktoy.js'; import * as S1 from './scener1.js'; import * as S2 from './scener2.js';
let spill; export async function start() { await V.last(); spill = V.spiller([...S1.scener(), ...S2.scener()].sort((a, b) => a.f - b.f)); }
export function tegn(t) { const c = spill(t), s = V.myk(V.SL - 1.1, V.SL - .1, t); if (s > 0) { const g = c.getContext('2d'); g.fillStyle = `rgba(28,22,32,${s})`; g.fillRect(0, 0, 1920, 1080); } return c; }
