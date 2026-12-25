// Munken med hammeren, tatt på fersk gjerning av dørkameraet.
import { start as s0, tegn as film } from './film.js'; import { fonter, lerret, ord, utsnitt } from '/motor/miniatyr.js';
export async function start() { await fonter(); await s0(); }
export function tegn() { const [c, g] = lerret(), b = film(24.2), [k, q] = lerret(); q.drawImage(b, 0, 0); utsnitt(g, k, 1090, 500, 1.25, { til: [1290, 560], metning: 1.15 });
    g.fillStyle = '#e8402a'; g.beginPath(); g.arc(120, 118, 44, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#14101f'; g.stroke(); ord(g, [['REC', '#fff', 130]], 290, 122); ord(g, [['HVA ER', '#fff', 195], ['HAMMEREN', '#ffd23c', 195], ['TIL?', '#fff', 195]], 370, 430, { r: -.04 }); return c; }
