// Jenta i nærbilde med skyggen av en soldat bak seg. Løftet er at barna ble straffet for hvem faren var, og det er filmen. Alvorlig tema: rolig skrift.
import * as film from './film.js'; import * as V from './verktoy.js'; import * as B from './barn.js'; import { fonter, lerret, ord } from '/motor/miniatyr.js';
export async function start() { await film.start(); await fonter(); }
export async function tegn() {
    const { k, lag, ny, ferdig, lerretsduk } = V; ny(0, [0, 0, 1], [[0, 'gull', 560, 420]]); lag(1, () => V.M(-430, 1480, 4.5, () => B.soldatskygge(k)), { uskarp: 7, alfa: 0.8, skygge: 0 });
    lag(1, () => B.barn(k, { x: -430, y: 1330, s: 4.5, c: B.FARGE.rod, ansikt: { sorg: 0.9, smil: -0.6, blikk: [0, -0.1] } }), { m: 1, dx: 18, dy: 14 }); ferdig(0.3);
    const [c, g] = lerret(); g.filter = 'saturate(1.15) contrast(1.08) brightness(1.05)'; g.drawImage(await lerretsduk(0, V.a_), 0, 0); g.filter = 'none'; ord(g, [['FEIL', '#fff4dc', 400], ['FAR', '#ff5946', 400]], 1010, 300, { venstre: true, linje: 1.1 }); return c;
}
