// Dommen i nærbilde og den som vant den. Kroken er at seieren ikke hjalp. Alvorlig tema: rolig skrift, ingen skrikende farger.
import * as film from './film.js'; import * as F from './folk.js'; import * as N from '../lofotfisket-akvarell/natur.js'; import { fonter, lerret, ord, skygge } from '/motor/miniatyr.js';
export async function start() { await film.start(); await fonter(); }
export async function tegn() { const T = film.T, [c, g] = lerret(); T.ny('#fff'); N.himmel(T, 'vinter', 900); N.skyer(T, 5, 260, 6, 2, 0, '246,246,240', 0.6, '120,146,180');
    F.byste(T, 1390, 1400, 5.6, { c: '#6f8aa0', sjal: '#c4473a', stripe: '#e8c46a', hs: 1.12, h: { stil: 'sjal', farge: '#c4473a', barn: 1, munn: 'trist', bryn: 0.7, blikk: [-0.2, 0.1] } }); N.sno(T, 3, 90, 2.4, 60);
    g.drawImage(T.ferdig({ T: 1, ramme: -400 }), 0, 0); skygge(g, 'venstre', '16,22,48', 0.85, 0.62); ord(g, [['VANT', '#fff6e0', 340], ['OG TAPTE', '#ffd08a', 250]], 90, 400, { venstre: true }); return c; }
