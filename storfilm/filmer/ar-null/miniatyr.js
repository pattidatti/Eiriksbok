// Jenta med skjerfet. Kroken er løftet fra soldatene: borte i bare tre dager. Alvorlig tema, så ingen skrikende farger og ingen skråstilt tekst.
import * as film from './film.js'; import { fonter, lerret, ord, skygge, utsnitt } from '/motor/miniatyr.js';
export async function start() { await film.start(); await fonter(); }
export async function tegn() { const b = await film.tegn(40), [c, g] = lerret(); utsnitt(g, b, 1000, 560, 1.75, { til: [1500, 600], lys: 1.15 }); skygge(g, 'venstre', '20,8,4', .92, .72); ord(g, [['«BARE', '#fff4dc', 250], ['TRE DAGER»', '#ffd08a', 235]], 90, 400, { venstre: true }); return c; }
