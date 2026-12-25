import * as F from './film.js'; import { utsnitt, ord } from '../../motor/miniatyr.js';
export const start = () => F.start();
export async function tegn() { const [c, g] = utsnitt(await F.tegn(85), 700, 540, 1.1); ord(g, [['1 BOK', '#ffd23f'], '= 1 ÅR'], { x: 960, y: 290, st: 235 }); return c; }
