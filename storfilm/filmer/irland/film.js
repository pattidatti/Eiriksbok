// Den irske hungersnøden, trykt med poteter. Tolv trykk etter hverandre: malerullen legger på et nytt, eller arket trekkes videre. Ingen klipp.
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as A from './scener1.js'; import * as B from './scener2.js'; import * as D from './scener3.js';
const { g, S, E, O, W, H, myk, klem, st, i } = V; let R = [];
export async function start() {
    await fonter(); await V.last(); const m = (a, b, u = .5) => E(a) + (S(b) - E(a)) * u;
    // [scenen, når den tar over, hvordan, farge på malerullen]
    R = [[A.aaker, -9], [A.kart, m(2, 3), 'rull', '#4c7f8c'], [A.jorda, m(4, 5, .45), 'ark'], [A.kopi, m(7, 8, .5), 'rull', '#cfa05c'], [B.vind, m(9, 10, .82), 'ark'], [B.london, m(11, 12), 'rull', '#7f2d22'], [B.vei, m(13, 14), 'ark'], [B.suppe, m(14, 15), 'ark'], [D.valg, S(17) - .75, 'ark'], [D.fattighus, O(18, 'i') - .25, 'ark'], [D.havn, S(19) - .8, 'rull', '#3b6c7b'], [D.hjemmefra, S(21) - .75, 'ark'], [D.folket, S(22) - .85, 'rull', '#f1e6cf'], [D.tomt, m(22, 23), 'rull', '#79a543']];
    for (const q of [A, B, D]) q.start();
}
const D2 = .78;
function valse(x, farge) { i(x, 540, 1, 0, () => { st(`valse${farge}`, [-110, -700, 240, 1400], (L) => { L.f(V.boks(-70, -640, 140, 1280, 26), farge, { sk: [34, 0, '#33211d'], lys: 1 }); L.k('M-44,-610 L-44,610', 5, 'rgba(255,246,222,.55)'); L.f(V.boks(66, -20, 40, 40), '#5f3a28'); }); }); }
export function tegn(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; let k = 0; while (k < R.length - 1 && t >= R[k + 1][1] - D2) k++;
    const [fn, a, type, farge] = R[k], u = klem((t - a + D2) / (2 * D2)); g.fillStyle = V.PAPIR; g.fillRect(0, 0, W, H);
    if (u >= 1 || !k) { g.save(); fn(t); g.restore(); } else if (type === 'ark') { const x = W * (1 - myk(0, 1, u)), kl = (q, f) => { g.save(); g.translate(q, 0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); f(t); g.restore(); }; kl(x - W, R[k - 1][0]); kl(x, fn); st('arkkant', [-30, 0, 60, 1080], (L) => L.fri((c) => { const l = c.createLinearGradient(-26, 0, 26, 0); l.addColorStop(0, 'rgba(40,20,20,0)'); l.addColorStop(.48, 'rgba(40,20,20,.34)'); l.addColorStop(.5, '#f3e8d0'); l.addColorStop(.62, '#f3e8d0'); l.addColorStop(.63, 'rgba(40,20,20,0)'); c.fillStyle = l; c.fillRect(-26, 0, 52, 1080); }), 1); }
    else { const x = -160 + (W + 320) * (u * .6 + .4 * myk(0, 1, u)); g.save(); R[k - 1][0](t); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.beginPath(); g.rect(-10, 0, x + 10, H); g.clip(); fn(t); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); valse(x, farge); }
    V.ferdig(); const s = Math.max(1 - myk(0, .6, t), myk(V.SL - 1, V.SL - .05, t)); if (s > 0) { g.fillStyle = `rgba(22,16,26,${s})`; g.fillRect(0, 0, W, H); } return V.LER;
}
