// Katten er delt i pakker, og en av dem stikker av. Løftet er scenen der bildet reiser i biter.
import { fonter, lerret, ord, straaler, skygge } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; const { P } = V; const VARIANT = 1; export async function start() { await fonter(); V.fotostart(); }
export function tegn() {
    const [c, g] = lerret(), D = new V.Flate(480, 270), blit = () => { const [k, q] = lerret(), s = document.createElement('canvas'); s.width = 480; s.height = 270; s.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(D.d.buffer), 480, 270), 0, 0); q.imageSmoothingEnabled = false; q.drawImage(s, 0, 0, 1920, 1080); return k; }; g.imageSmoothingEnabled = false;
    if (VARIANT === 2) { straaler(g, 960, 420, '#241d52', '#2f2768'); V.nullstill(); V.oyne(D, 240, 100, 62, 82, { blikk: [.5, .9], trist: 1, panne: '#444660' }); V.katt(D, 360, 262, 2, { dir: -1 }); g.drawImage(blit(), 0, 0); ord(g, [['BARE 75 BYTE', '#ffd23c', 260]], 800, 860); return c; }
    straaler(g, 760, 540, '#5b2fa0', '#6d3bbb'); V.nullstill(); const F = V.foto(320, 240), x0 = 12, y0 = 8, b = 80, m = 5;
    for (let i = 0; i < 12; i++) { const a = i % 4, r = Math.floor(i / 4), x = x0 + a * (b * .98 + m), y = y0 + r * (b * .98 + m); if (i === 6) { D.r(x, y, b, b, P.n0); D.r(x + 2, y + 2, b - 4, b - 4, P.n1); continue; } V.ting(D, x - 2, y - 2, 84, 84, (q) => { q.r(0, 0, 84, 84, P.hv); }); V.utklipp(D, F, a * 80, r * 80, 80, 80, x, y); }
    // del nummer 7 løper
    const X = 372, Y = 128; V.ting(D, X - 2, Y - 2, 88, 86, (q) => q.r(0, 0, 86, 84, P.hv)); V.utklipp(D, F, 160, 80, 80, 80, X + 1, Y + 1); for (const [q, w, e, h] of [[22, 82, 4, 108], [60, 82, 82, 100]]) { D.l(X + q, Y + w, X + e, Y + h, P.n0, 8); D.r(X + e - 6, Y + h - 2, 22, 9, P.n0); } for (let i = 0; i < 3; i++) D.r(X - 30 + i * 4, Y + 20 + i * 22, 20, 4, P.hv);
    g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.drawImage(blit(), 0, 0); g.restore(); ord(g, [['KATT I', '#fff', 190], ['12 DELER', '#ffd23c', 215]], 1535, 140, { r: .04, linje: .92 }); return c;
}
