// Et brød i tre svært ulike biter. Kroken er spørsmålet: kan den lille biten være en tredel?
import { F, sett, brod, strek3 } from '/stiler/modell.js'; import { fonter, lerret, ord, klistremerke } from '/motor/miniatyr.js';
export async function start() { await fonter(); }
export function tegn() {
    const [ut, g] = lerret(); g.fillStyle = '#f3e3c4'; g.fillRect(0, 0, 1920, 1080); sett(g); g.save(); g.translate(430, 60); g.scale(1.5, 1.5); for (let i = -14; i <= 26; i++) { strek3([[i, -14, 0], [i, 26, 0]], 'rgba(150,120,80,.22)', 3); strek3([[-14, i, 0], [26, i, 0]], 'rgba(150,120,80,.22)', 3); } g.restore();
    const [fig, q] = lerret(); sett(q); q.translate(330, 285); q.scale(1.62, 1.62); brod(-3.4, 1.2, 0, 12, 0, 0.52, { w: 2.2, h: 1.5, sk: 0 }); brod(-3.0, 1.2, 0, 12, 0.52, 0.86, { w: 2.2, h: 1.5, sk: 0 }); brod(-2.35, 1.2, 0, 12, 0.86, 1, { w: 2.2, h: 1.5, sk: 0, f: F.mur, snitt: 0 }); klistremerke(g, fig, 12);
    ord(g, [['ER DEN LILLE', '#fff', 190], ['EN TREDEL?', '#ffd23c', 250]], 1290, 150, { r: -0.02 }); return ut;
}
