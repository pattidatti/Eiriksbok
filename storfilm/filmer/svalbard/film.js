// Svalbard: hvorfor er det en russisk by i Norge? Akvarell og blekk. Snøen er hvitt papir som ingen eier, helt til alle vil sette farge på den. Avtalen er arket som følger med til slutt.
import * as V from './verktoy.js'; import * as S1 from './scener1.js';
const DEL = [S1]; for (const f of ['./scener2.js', './scener3.js']) try { DEL.push(await import(f)); } catch (e) { console.warn(f, e.message); }
let spill; export async function start() { await V.last(); spill = V.spiller(DEL.flatMap((s) => s.scener()).sort((a, b) => a.f - b.f)); }
export function tegn(t) { const c = spill(t), s = V.myk(V.SL - 1.1, V.SL - .1, t); if (s > 0) { const g = c.getContext('2d'); g.fillStyle = `rgba(28,22,32,${s})`; g.fillRect(0, 0, 1920, 1080); } return c; }
