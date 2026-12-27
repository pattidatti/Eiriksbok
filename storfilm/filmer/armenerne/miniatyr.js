// Bodil i nærbilde foran byen. Løftet er at noen så det som skjedde, og det er kjernen i filmen. Alvorlig tema: rolig skrift, ingen ofre som blikkfang.
import * as film from './film.js'; import * as V from './verktoy.js'; import * as F from './folk.js'; import * as G from './ting.js'; import { FOTO } from './scener1.js'; import { fonter, lerret, ord, skygge } from '/motor/miniatyr.js';
export async function start() { await film.start(); await fonter(); }
export async function tegn() {
    const { A, M, S, k, lag, flate, paa, ny, ferdig, lerretsduk } = V; ny(0, [0, 0, 1], [[0, 'kveld', 1250, 430]]); flate(1, G.fjell('mi', 31, 330, 260, 420), 0.24, 4); lag(1, () => M(790, 470, 1.0, () => G.kirke(k, { lys: 0.8 })), { m: 0.45, uskarp: 2.6, skygge: 0 });
    lag(1, () => k.med(330, 1960, 0, 5.6, undefined, () => F.folk(k, 'bodil', { snu: -1, hodet: 0.05, ansikt: { sorg: 1, blikk: 0.5 } })), { m: 1, dx: 16, dy: 14 });
    ferdig(0.45); const [c, g] = lerret(); g.filter = 'saturate(1.25) contrast(1.08) brightness(1.12)'; g.drawImage(await lerretsduk(0, V.a_), 0, 0); g.filter = 'none'; skygge(g, 'venstre', '16,8,20', 0.9, 0.62); ord(g, [['HUN', '#fff4dc', 330], ['SÅ DET', '#ffc46a', 330]], 80, 300, { venstre: true, linje: 1.24 }); return c;
}
