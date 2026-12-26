// Måkon stikker av med kjeksen. Kroken er at den siste maten blir borte.
import { F, sett, p, c, maakon } from '/stiler/oya.js'; import { fonter, lerret, ord, klistremerke } from '/motor/miniatyr.js';
export async function start() { await fonter(); }
export function tegn() {
    const [ut, g] = lerret(); g.fillStyle = '#f1b98a'; g.fillRect(0, 0, 1920, 1080); sett(g); p('M-20 330C400 240 900 400 1300 320S1800 280 1940 330V1100H-20Z', '#f8dfb0', 2);
    const b = (y, a, L, x0) => { let d = `M${x0} 1200V${y}`; for (let x = x0; x < 2100; x += L) d += `q${L / 2} ${-a * 2} ${L} 0`; return d + 'V1200Z'; }; p(b(760, 18, 210, -40), F.sjolys, 2); p(b(850, 20, 250, -160), F.sjo, 2); p(b(950, 24, 300, -90), F.dyp, 2);
    const [fig, q] = lerret(); sett(q); maakon({ x: 1700, y: 1060, k: 5.8, sp: -1, fly: 0, hode: [12, -26], hr: -0.08, nebb: 0.5, stor: 0.6, tegn: () => { c(33, 8, 19, '#d9a45a', 1); for (const [x, y] of [[27, 3], [39, 4], [33, 14], [36, -4]]) c(x, y, 2.5, F.mork); } }); klistremerke(g, fig, 14);
    ord(g, [['MIN', '#fff', 330], ['SISTE', '#ffd23c', 330], ['KJEKS', '#fff', 330]], 70, 230, { venstre: true, r: -0.03, linje: 0.96 }); return ut;
}
