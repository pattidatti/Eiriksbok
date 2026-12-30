// Liv med en diger fisk på hodet og regnet over seg. Kroken er at tida bare holder til én ting.
import { F, sett, p, c, l, sky, fisk, folk, LIV } from '/stiler/oya.js'; import { fonter, lerret, ord, klistremerke } from '/motor/miniatyr.js';
export async function start() { await fonter(); }
export function tegn() {
    const [ut, g] = lerret(); g.fillStyle = '#5b4a86'; g.fillRect(0, 0, 1920, 1080); sett(g); p('M-20 420C400 340 900 500 1300 420S1800 380 1940 430V1100H-20Z', '#e08a72', 2); c(1010, 800, 210, '#ffd98a', 2);
    const b = (y, a, L, x0) => { let d = `M${x0} 1200V${y}`; for (let x = x0; x < 2100; x += L) d += `q${L / 2} ${-a * 2} ${L} 0`; return d + 'V1200Z'; }; p(b(860, 18, 210, -40), F.sjo, 2); p(b(960, 22, 260, -120), F.dyp, 2);
    sky(260, 90, 2.4, '#3a3a5c'); sky(1500, 70, 3, '#3a3a5c'); for (let i = 0; i < 26; i++) l(`M${(i * 331) % 1920} ${120 + (i * 173) % 640}l-14 74`, '#dbe9ee', 8);
    const [fig, q] = lerret(); sett(q);
    folk(LIV, { x: 1480, y: 1690, k: 3.6, hh: [74, -330], vh: [-74, -330], stor: 1.4, munn: 0.9, blikk: [-3, -6], bryn: 5, luay: 0.62 }); fisk(1470, 330, 6.6, -0.05);
    klistremerke(g, fig, 14); ord(g, [['BARE', '#fff', 300], ['ÉN', '#ffd23c', 320], ['TIME', '#fff', 300]], 70, 265, { venstre: true, r: -0.03, linje: 1.12 }); return ut;
}
