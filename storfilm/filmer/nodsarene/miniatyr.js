// Jenta skal til å bite i et stykke bark. Kroken: hvorfor spiser hun et tre?
import { Deler, gruppe, linduk } from '/stiler/broderi.js'; import { fonter, lerret, ord, skygge } from '/motor/miniatyr.js';
import { T, C, kvinne } from './folk.js'; import { JENTE, JENTEH } from './scener1.js'; import * as X from './ting.js'; let duk;
export async function start() { await fonter(); const [c, s] = linduk()[0], [b, B] = lerret(); B.scale(s, s); B.fillStyle = B.createPattern(c, 'repeat'); B.fillRect(0, 0, 1920 / s, 1080 / s); B.setTransform(1, 0, 0, 1, 0, 0); B.globalCompositeOperation = 'multiply'; B.fillStyle = '#4f86c4'; B.fillRect(0, 0, 1920, 1080); duk = b; }
export function tegn() {
    const [c, g] = lerret(), D = (f) => { const d = new Deler(); f(d); gruppe(g, d); }; g.drawImage(duk, 0, 0); D((d) => { X.vintertre(d, T(1840, 1180, 3.1), 3); }); skygge(g, 'venstre', '8,18,44', 0.7, 0.62);
    D((d) => { for (const [x, y, s] of [[1050, 120, 3], [1730, 700, 2.6], [960, 640, 2.4], [1620, 90, 2.8], [120, 960, 2.6], [820, 980, 3]]) X.fnugg(d, T(x, y, s)); kvinne(d, T(1400, 1800, 3.0), { ...JENTE, hs: 1.4, hy: 6, hode: { ...JENTEH, stor: 2, bryn: 'trist', munn: 'aapen', blikk: [0.9, 0.7] }, hN: [-20, 0], hF: [112, -168], vF: 1, sF: 'grip', tF: (e, h, m) => X.flak(e, m.multiply(T(128, -160, 1.15, 2.1)), 100) }); });
    ord(g, [['MAT AV', '#fff', 270], ['TRÆR', '#ffd23c', 400]], 480, 330, { r: -0.03, linje: 1.04 }); return c;
}
