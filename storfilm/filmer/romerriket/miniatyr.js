// Keiserhodet av stein går i oppløsning, og ordene er «Falt det?». Variant 1: gutten med for stor krone og «Siste keiser?».
import { fonter, lerret, ord } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import { person } from './folk.js'; import * as X from './ting.js';
const VARIANT = 2, { C, M } = V; export async function start() { await fonter(); }
export function tegn() {
    const [c, q] = lerret(), g = V.g; g.setTransform(1, 0, 0, 1, 0, 0);
    X.bakgrunn(`mini${VARIANT}`, (L) => { L.f(V.boks(0, 0, 1920, 1080), VARIANT === 1 ? C.gull : C.tur); for (let i = 0; i < 24; i += 2) L.f(V.poly([[1300, 560], [1300 + 2400 * V.cos(i * V.PI / 12), 560 + 2400 * V.sin(i * V.PI / 12)], [1300 + 2400 * V.cos((i + 1) * V.PI / 12), 560 + 2400 * V.sin((i + 1) * V.PI / 12)]]), VARIANT === 1 ? C.gull3 : '#267370'); }, 24);
    const o = { krone: 'keiser', bare: 1, lukk: 0, sjokk: .7, bryn: 1.3, trist: .7, blikk: [-.9, .1], snu: -.3, munn: 'rett' }; if (VARIANT === 1) person('gutt', 1330, 1980, 3.9, 100, o);
    else { // hele ansiktet står, men den ene siden løsner
        const kant = (y) => { const i = Math.floor(y / 30); return 1465 + 75 * V.sin(i * 1.7) * V.sin(i * .61 + 1) + 34 * V.sin(i * 5.3); }; g.save(); g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 36; i++) { g.lineTo(kant(i * 30 + 1), i * 30); g.lineTo(kant(i * 30 + 1) + 8, i * 30 + 28); } g.lineTo(0, 1080); g.clip(); person('gutt', 1250, 1980, 3.9, 100, o); g.restore();
        for (const [x, y, v, s, r, G, b, f] of M.opptak(() => person('gutt', 1250, 1980, 3.9, 100, o))) { const K = kant(y); if (x < K + 2 || y > 1120) continue; const u = (x - K) / 210; M.stein(x + 8 + u * 360 * (.3 + f) + f * 60, y - 70 * (f - .3) + u * u * 60, v + u * 2.4 * (f - .5) + f * .3, s, r, G, b, f); }
    }
    q.drawImage(V.LER, 0, 0); ord(q, VARIANT === 1 ? [['SISTE', '#fff', 300], ['KEISER?', '#ffd23c', 300]] : [['FALT', '#fff', 400], ['DET?', '#ffd23c', 400]], 440, 330, { r: -.04 }); return c;
}
