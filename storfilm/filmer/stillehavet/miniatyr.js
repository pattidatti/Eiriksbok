import * as F from './film.js'; import { utsnitt, skygge, ord } from '../../motor/miniatyr.js';
export const start = () => F.start();
export async function tegn() { const [c, g] = utsnitt(await F.tegn(253.5), 800, 600, 1.15); skygge(g, 'v', 0.5, 0.6); ord(g, ['UTEN', ['KART', '#ffd23f']], { x: 90, y: 230, st: 270 }); return c; }
