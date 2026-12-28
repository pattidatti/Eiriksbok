// Den gamle tsaren i nærbilde foran de svarte rytterne. Løftet er at ingen til slutt kunne si nei, og det er filmen. Alvorlig tema: rolig skrift, ingen ofre.
import * as film from './film.js'; import * as V from './verktoy.js'; import * as F from './folk.js'; import * as G from './ting.js'; import { fonter, lerret, ord, skygge } from '/motor/miniatyr.js';
export async function start() { await film.start(); await fonter(); }
export async function tegn() {
    const { k, lag, flate, ny, ferdig, lerretsduk } = V; ny(0, [0, 0, 1], [[0, 'blod', 900, 430]]); flate(1, V.bakke('mb', [[-1800, 330], [0, 320], [1800, 330]]), 0.6);
    lag(1, () => { for (const [i, x] of [480, 860].entries()) F.rytter(k, 'svart', { x, y: 640, s: 1.0, f: 0.6 + i * 1.9, snu: -1, hund: 1, arm1: [0.8, 0.7] }); }, { m: 1 });
    lag(1, () => F.folk(k, 'ivan', { x: -470, y: 1990, s: 5.35, ansikt: { sint: 1, blikk: 0.9 } }), { m: 1, dx: 18, dy: 14 }); ferdig(0.35);
    const [c, g] = lerret(); g.filter = 'saturate(1.2) contrast(1.08) brightness(1.1)'; g.drawImage(await lerretsduk(0, V.a_), 0, 0); g.filter = 'none'; skygge(g, 'hoyre', '60,8,22', 0.45, 0.5); ord(g, [['INGEN', '#fff4dc', 330], ['SA NEI', '#ffc93f', 330]], 850, 215, { venstre: true, linje: 1.12 }); return c;
}
