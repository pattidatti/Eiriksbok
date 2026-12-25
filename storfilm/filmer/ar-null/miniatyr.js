import * as F from './film.js'; import { utsnitt, skygge, ord } from '../../motor/miniatyr.js';
export const start = () => F.start();
export async function tegn() { const [c, g] = utsnitt(await F.tegn(146), 1080, 560, 1.3); skygge(g, 'v', 0.7, 0.6); ord(g, ['DE VILLE', 'SLETTE', ['ALT', '#ffd23f']], { x: 80, y: 110, st: 225 }); return c; }
