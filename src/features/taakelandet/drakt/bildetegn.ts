// Den samme utsikten fem ganger. Hvert bildevalg tegner mer av den, så du ser hva du får.

import { FARGE as F } from './farger';
import { flate, pkt, prikk, type G, type Punkt } from './lerret';
import { gran, mykform, nyPenn, rn, strek, taake } from './penn';
import { lillen } from './troll';

/** Tegnet i et felt på 120 ganger 80. `n` er 0 til 4. */
export const utsikten = (g: G, b: number, h: number, n: number) => {
    nyPenn(41);
    g.save();
    g.scale(b / 120, h / 80);
    const bakke = (x: number) => 58 + Math.sin(x * 0.045 + 0.6) * 3.4,
        langs = (dy = 0): Punkt[] =>
            Array.from({ length: 25 }, (_, i): Punkt => [i * 5, bakke(i * 5) + dy]);
    if (n > 0) {
        const himmel = g.createLinearGradient(0, 0, 0, 62);
        himmel.addColorStop(0, n > 2 ? '#7fa3b4' : '#a9bcb4');
        himmel.addColorStop(1, n > 2 ? '#f0c98a' : '#e6d6a8');
        g.fillStyle = himmel;
        g.globalAlpha = Math.min(1, 0.35 + n * 0.2);
        g.fillRect(0, 0, 120, 80);
        g.globalAlpha = 1;
    }
    if (n > 1) {
        const s = g.createRadialGradient(92, 17, 2, 92, 17, n > 2 ? 62 : 34);
        s.addColorStop(0, '#fff3c4');
        s.addColorStop(0.2, '#ffe39a99');
        s.addColorStop(1, '#ffe39a00');
        g.fillStyle = s;
        g.fillRect(0, 0, 120, 80);
    }
    if (n) prikk(g, 92, 17, 6, n > 1 ? '#fff1bd' : '#efd28a');
    strek(
        g,
        Array.from({ length: 15 }, (_, i): Punkt => [
            92 + Math.cos(i * 0.45) * 6,
            17 + Math.sin(i * 0.45) * 6,
        ]),
        1,
        F.blekk,
        { skj: 0.2 }
    );
    // Fjellet.
    const fjell = pkt('-4,60 12,38 21,42 38,17 48,31 55,27 74,50 86,46 104,60');
    if (n) flate(g, fjell, n > 1 ? '#8c93a0' : '#a99f8d');
    if (n > 1) {
        flate(g, pkt('38,17 30,28.5 36,27 40,31 44,25.4'), '#f6ecd4');
        flate(g, pkt('38,17 48,31 55,27 74,50 60,56 46,40'), '#5d637433');
    }
    strek(g, fjell, 1.3);
    if (n > 1)
        for (const [x, y, s] of pkt('14,14 58,10').map(([x, y], i) => [x, y, 1 - i * 0.25]))
            mykform(
                g,
                pkt('-11,3 -9,-2 -4,-3 0,-7 6,-4 11,-2 12,3 0,5').map(([a, c]): Punkt => [
                    x + a * s,
                    y + c * s,
                ]),
                '#fbf1d8'
            );
    if (n > 2) {
        for (const [x, y] of pkt('62,22 68,18 71,24'))
            strek(g, pkt('-3,-1.4 -1.2,-0.6 0,0.8 1.2,-0.6 3,-1.4', x, y), 0.9);
        // En av de store går forbi i det fjerne.
        mykform(
            g,
            pkt('76,56 75,46 78,40 84,37 90,40 93,47 92,56 88,57 87,50 82,50 81,57'),
            '#4c5058'
        );
        for (const [x, k] of pkt('79,9 84,12 88,8')) gran(g, x, 42, k, '#33453c', 0.8);
    }
    if (n > 1) taake(g, -10, 42, 140, 18, n > 2 ? 0.9 : 0.5, '246,232,200');
    // Strenger av sol ned gjennom tåka.
    if (n > 3)
        for (const [x, b] of pkt('70,7 48,9 24,8 2,10')) {
            const s = g.createLinearGradient(92, 17, x, 66);
            s.addColorStop(0, '#fff0b8cc');
            s.addColorStop(1, '#fff0b800');
            flate(
                g,
                [
                    [90, 15],
                    [94, 19],
                    [x + b, 72],
                    [x - b, 66],
                ],
                '#fff0b800'
            );
            g.fillStyle = s;
            g.fill();
        }
    // Bakken.
    const foran: Punkt[] = [...langs(), [120, 80], [0, 80]];
    if (n) {
        const gronn = g.createLinearGradient(0, 55, 0, 80);
        gronn.addColorStop(0, n > 1 ? '#8ea65a' : '#a8a970');
        gronn.addColorStop(1, n > 1 ? '#4f6b3a' : '#938f5c');
        flate(g, foran, F.gronn);
        g.fillStyle = gronn;
        g.fill();
    }
    const lys = '#1b2416';
    // Skygger og lys finnes bare på de to fineste.
    if (n > 1)
        for (const [x, l] of pkt('18,34 32,24 66,9'))
            flate(
                g,
                [
                    [x - 1.5, bakke(x) + 1],
                    [x + 1.5, bakke(x) + 1],
                    [x - l * 0.7 + 4, bakke(x) + 5 + l * 0.32],
                    [x - l * 0.7 - 4, bakke(x) + 4 + l * 0.3],
                ],
                `${lys}66`
            );
    strek(g, langs(), 1.5);
    const graner = [
        '18,38',
        '18,38 32,27',
        '18,38 32,27 6,24 108,34',
        '18,38 32,27 6,24 108,34 98,22 44,17 116,26',
        '18,38 32,27 6,24 108,34 98,22 44,17 116,26 25,20 56,14 80,16',
    ][n];
    for (const [x, k] of pkt(graner)) {
        if (n > 1)
            flate(
                g,
                [
                    [x, bakke(x) - k],
                    [x + k * 0.26, bakke(x)],
                    [x - k * 0.26, bakke(x)],
                ],
                '#3f5d3acc'
            );
        gran(g, x, bakke(x) + 1, k, F.blekk, n ? 0.9 : 0.55);
    }
    for (let i = 0; i < [0, 26, 60, 130, 190][n]; i++) {
        const x = rn(0, 120),
            y = bakke(x) + rn(0, 20),
            l = rn(1.6, 4);
        strek(
            g,
            [
                [x, y],
                [x + rn(-1.2, 1.2), y - l],
            ],
            0.7,
            n > 1 && i % 3 ? '#d6d98a' : F.blekk,
            { skj: 0.1 }
        );
    }
    if (n > 2)
        for (let i = 0; i < 16; i++)
            prikk(
                g,
                rn(4, 116),
                rn(63, 78),
                rn(0.7, 1.2),
                ['#d8503a', '#f3e4c3', '#e3b25a'][i % 3]
            );
    if (n > 1) lillen(g, 67, bakke(67) + 2, 13);
    else {
        // Uten lyset fra fakkelen.
        strek(g, pkt('67,60 67,53 66,51'), 2.6, n ? F.rod : F.blekk);
        prikk(g, 67, 49.6, 1.9, F.blekk);
    }
    g.restore();
};
