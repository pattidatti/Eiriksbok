// Navigatøren ser mot stjernene. Kroken er «De har ikke kart».
import * as film from './film.js'; import { fonter, lerret, ord, skygge, utsnitt } from '/motor/miniatyr.js';
export async function start() { await film.start(); await fonter(); }
export async function tegn() { const b = await film.tegn(84), [c, g] = lerret(); utsnitt(g, b, 1050, 700, 1.5, { til: [1370, 700], metning: 1.35, kontrast: 1.12, lys: 1.55 }); skygge(g, 'venstre', '5,12,40', .7, .6); ord(g, [['UTEN', '#fff', 330], ['KART', '#ffd23c', 430]], 480, 330, { r: -.04 }); return c; }
