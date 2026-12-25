// Kongen holder den røde tråden som riket henger i. Kroken er at han ikke hadde en eneste soldat der ute.
import './cpu.js';
import { G, Deler, gruppe, linduk, strek, syForm } from '/stiler/broderi.js'; import { fonter, lerret, ord, skygge } from '/motor/miniatyr.js';
import { T, overkropp } from '../normandie-broderi/folk.js'; let duk;
export async function start() { await fonter(); const [c, s] = linduk()[0], [b, B] = lerret(); B.scale(s, s); B.fillStyle = B.createPattern(c, 'repeat'); B.fillRect(0, 0, 1920 / s, 1080 / s); B.setTransform(1, 0, 0, 1, 0, 0); B.globalCompositeOperation = 'multiply'; B.fillStyle = '#2f62b0'; B.fillRect(0, 0, 1920, 1080); duk = b; }
export function tegn() {
    const [c, g] = lerret(), tegnFolk = (f) => { const d = new Deler(); f(d); gruppe(g, d); }; g.drawImage(duk, 0, 0);
    skygge(g, 'venstre', '10,24,60', 0.55, 0.7); const M = T(1400, 1270, 3.5, 0, -1);
    tegnFolk((d) => overkropp(d, M, { kjortel: G.rod, bord: G.gull, kappe: G.blaa, hode: { haar: '#cdb27a', stil: 'langt', skjegg: 'helt', lue: 'krone', stor: 2, bryn: 'opp', munn: 'aapen', blikk: [0.9, 0.2] }, hN: [30, 20], hF: [128, -96], vF: 1, sF: 'grip' }));
    const P = []; for (let i = 0; i <= 80; i++) { const u = i / 80; P.push([-40 + 940 * u, 900 + 60 * Math.sin(u * 3.1) - 10 * u + 10 * Math.sin(u * 20)]); } const f = strek(P, '#d8452e', 24)[0]; syForm(g, f);
    ord(g, [['UTEN', '#fff', 330], ['HÆR?', '#ffd23c', 370]], 480, 270, { r: -0.04, linje: 1.06 }); return c;
}
