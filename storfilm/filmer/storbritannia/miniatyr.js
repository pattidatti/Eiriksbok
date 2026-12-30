// Den dumme maskinen, i nærbilde: den brenner kull for å hente kull.
import { fonter, lerret, ord, straaler, skygge } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as X from './ting.js'; import { ARB } from './scener1.js'; const { P } = V; const VARIANT = 1; export async function start() { await fonter(); }
const blit = (D) => { const [k, q] = lerret(), s = document.createElement('canvas'); s.width = 480; s.height = 270; s.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(D.d.buffer), 480, 270), 0, 0); q.imageSmoothingEnabled = false; q.drawImage(s, 0, 0, 1920, 1080); return k; };
export function tegn() {
    const [c, g] = lerret(), D = new V.Flate(480, 270); V.nullstill();
    if (VARIANT === 2) { straaler(g, 960, 420, '#2b2c68', '#3d519c'); for (let i = 0; i < 6; i++) { const x = 90 + (i % 3) * 150, y = 60 + Math.floor(i / 3) * 105; D.r(x - 44, y - 44, 88, 88, P.v5); D.r(x - 39, y - 39, 78, 78, P.n1); i === 2 ? V.skriv(D, '?', x + 2, y - 24, P.v5, { s: 7 }) : X.ikon(D, i, x, y, 2.8); } g.drawImage(blit(D), 0, 0); ord(g, [['6 TING', '#fff', 230]], 700, 950); return c; }
    straaler(g, 700, 620, '#1f8aa6', '#2aa0bd'); X.haug(D, 52, 272, 150, 60); X.pumpe(D, 40, 300, 1, { k: 2, vipp: -.1, stang: 0, trist: 1, blikk: [.75, .7], gap: 1, royk: 0, blunk: 0 }); for (const [x, y, r] of [[262, 250, 22], [296, 258, 16], [240, 266, 15], [322, 268, 12]]) X.kullbit(D, x, y, r, 1); X.kullbit(D, 206, 208, 17, 1);
    g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.drawImage(blit(D), 0, 0); g.restore(); ord(g, [['SPISER', '#fff', 250], ['KULL', '#ffd23c', 370]], 1420, 260, { r: .03, linje: .95 }); return c;
}
