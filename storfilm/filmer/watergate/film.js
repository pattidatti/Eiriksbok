// Den fjerde statsmakt: teipbiten og presidenten. Tegneserie i halvtone. Gult er alltid sporet: teipen, lyset og sannheten.
import { C, W, H, g, lerret, paa, v, f, s, i, boks, ell, poly, klipp, klem, bland, inn, teip, sin } from './verktoy.js'; import * as S1 from './scener1.js'; import * as S2 from './scener2.js'; import * as S3 from './scener3.js'; import { fonter } from '/motor/miniatyr.js'; import { trykk } from '/stiler/tegneserie.js';
let SC, SL; const UT = lerret(), BUF = [lerret(), lerret()];
export async function start() {
    await fonter(); const hent = async (n) => (await fetch(`/filmer/watergate/data/${n}.json`)).json(), tl = await hent('tidslinje'), ord = await hent('ord'); SL = tl.slutt; S1.sett(tl.replikker, ord); const { A, E, O, T } = S1; S2.sett?.(); S3.sett?.(SL);
    // [når scenen begynner, tegn, overgang, varighet, mer]
    SC = [[0, S1.aapning], [E[0] + .75, S1.bygget, 'teip', .9], [T.vekt - .45, S1.gangen, 'dykk', .9, S1.VINDU], [E[3] + .55, S1.telefon, 'rute', .7], [T.leter - .45, S1.leting, 'lykt', .8, [1440, 470]], [T.kontor - .05, S1.kontor, 'dykk', .9, S1.MAALROM], [O(6, 'bånd') - .4, S1.baand], [O(6, 'han') - .35, S1.nixon, 'rute', .6], [A[8] - .85, S1.skuff, 'teip', .9], ...S2.scener(), ...S3.scener()];
    for (let k = 1; k < SC.length; k++) if (SC[k][0] <= SC[k - 1][0]) console.warn('Scenene ligger feil', k, SC[k][0]);
}
const M = (x) => x * x * (3 - 2 * x);
function overgang(t, n, u, fa, fb, o) {
    if (n === 'dykk') { const [x, y, b, h] = o, k = b / W, z = (1 / k) ** M(u), px = (x + b / 2 - W / 2 * k * 0), cx = x + b / 2, cy = y + h / 2, fx = (cx - W / 2 * k) / (1 - k), fy = (cy - H / 2 * k) / (1 - k); i(fx, fy, z, () => i(-fx, -fy, 1, () => { fa(); g.save(); g.globalAlpha *= klem((u - .15) / .45); g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip(); g.drawImage(fb(), cx - W / 2 * k, cy - H / 2 * k, W * k, H * k); g.restore(); g.restore(); })); return; }
    fa(); if (n === 'lykt') { const [x, y] = o, r = 30 + 2150 * u ** 2.2; g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.drawImage(fb(), 0, 0); g.restore(); s(ell(x, y, r), 34, C.blekk); s(ell(x, y, r), 18, C.gull); }
    else if (n === 'rute') { const q = 1 - (1 - u) ** 3, x = W + 260 - (W + 480) * q, p = poly([[x + 150, -40], [W + 400, -40], [W + 400, H + 40], [x - 90, H + 40]]); klipp(p, () => g.drawImage(fb(), (1 - q) * 500, 0)); s(p, 54, C.papir); s(p, 12, C.blekk); }
    else if (n === 'teip') { const q = M(u), x = -260 + (W + 620) * q; klipp(poly([[-20, -20], [x + 90, -20], [x - 190, H + 20], [-20, H + 20]]), () => g.drawImage(fb(), 0, 0)); teip(x + 130, -90, 1320, 210, Math.PI / 2 + .25, { w: 14 }); }
}
const kjor = (fn, t, b) => { const [c, q] = BUF[b]; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; paa(q, () => fn(t)); return c; };
export function tegn(t) {
    let k = SC.length - 1; while (k && t < SC[k][0]) k--; const [fra, fn, n, d = 0, o] = SC[k], q = UT[1]; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1;
    paa(q, () => { if (n && t < fra + d) { const a = kjor(SC[k - 1][1], t, 0); overgang(t, n, (t - fra) / d, () => g.drawImage(a, 0, 0), () => kjor(fn, t, 1), o); } else fn(t); const m = klem((t - SL + .7) / .65); if (m > 0) v(boks(0, 0, W, H), C.blekk, m); });
    q.setTransform(1, 0, 0, 1, 0, 0); trykk(q, t); return UT[0];
}
