// En munk og boka hans. Kroken er replikken «Én bok kunne ta et helt år».
import * as film from './film.js'; import { fonter, lerret, ord, skygge, utsnitt } from '/motor/miniatyr.js';
export async function start() { await film.start(); await fonter(); }
export async function tegn() { const b = await film.tegn(100.5), [c, g] = lerret(); utsnitt(g, b, 990, 700, 1.62, { til: [1340, 560], lys: .92, kontrast: 1.3, metning: 1.45 }); skygge(g, 'venstre', '30,10,60', .9, .55); ord(g, [['1 BOK', '#fff', 300], ['= 1 ÅR', '#ffd23c', 300]], 440, 340, { r: -.04, linje: 1.25 }); return c; }
