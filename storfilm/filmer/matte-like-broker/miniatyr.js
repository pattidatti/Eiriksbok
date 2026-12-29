// En halv og to firedeler, like lange. Kroken er spørsmålet: får den med to biter mest?
import { F, sett, brod, strek3, skrift } from '/stiler/modell.js'; import { fonter, lerret, ord, klistremerke } from '/motor/miniatyr.js';
export async function start() { await fonter(); }
export function tegn() {
    const [ut, g] = lerret(); g.fillStyle = '#bfe0dc'; g.fillRect(0, 0, 1920, 1080); sett(g); g.save(); g.translate(430, 60); g.scale(1.5, 1.5); for (let i = -14; i <= 26; i++) { strek3([[i, -14, 0], [i, 26, 0]], 'rgba(40,90,100,.16)', 3); strek3([[-14, i, 0], [26, i, 0]], 'rgba(40,90,100,.16)', 3); } g.restore();
    const [fig, q] = lerret(); sett(q); q.translate(610, 330); q.scale(1.85, 1.85); const o = { w: 2.2, h: 1.5, sk: 0 }; brod(0, 0, 0, 12, 0, 1 / 2, { ...o, f: F.mur }); brod(-0.45, 3, 0, 12, 0, 1 / 4, { ...o, f: F.bla }); brod(0, 3, 0, 12, 1 / 4, 1 / 2, { ...o, f: F.bla }); klistremerke(g, fig, 12);
    ord(g, [['HVEM FÅR', '#fff', 200], ['MEST?', '#ffd23c', 300]], 1400, 250, { r: -0.02 }); return ut;
}
