// Munken med hammeren, tatt på fersk gjerning av dørkameraet.
import { start as s0, tegn as film } from './film.js'; import { fonter, lerret, ord, utsnitt } from '/motor/miniatyr.js';
export async function start() { await fonter(); await s0(); }
export function tegn() { const [c, g] = lerret(), b = film(24.2), [k, q] = lerret(); q.drawImage(b, 0, 0); utsnitt(g, k, 1090, 500, 1.28, { til: [1330, 560], metning: 1.15 });
    ord(g, [['HVA ER', '#fff', 180], ['HAMMEREN', '#ffd23c', 180], ['TIL?', '#fff', 180]], 405, 470, { r: -.04 }); return c; }
