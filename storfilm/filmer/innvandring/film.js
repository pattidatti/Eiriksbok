// Innvandringen til Norge: de skulle bare bli noen år. Tegneserie i halvtone. Den røde døra er grensa, og kofferten er planen om å reise hjem.
import { C, W, H, g, lerret, paa, v, s, i, boks, ell, poly, klipp, klem, inn, A, E, O, sett, bilde, dor } from './felles.js'; import * as S1 from './scener1.js'; import * as S2 from './scener2.js'; import * as S3 from './scener3.js'; import * as S4 from './scener4.js'; import { fonter } from '/motor/miniatyr.js'; import { trykk } from '/stiler/tegneserie.js';
let SC, SL; const UT = lerret(), BUF = [lerret(), lerret()];
export async function start() {
    await fonter(); const hent = async (n) => (await fetch(`/filmer/innvandring/data/${n}.json`)).json(), tl = await hent('tidslinje'), ord = await hent('ord'), kart = await hent('kart'); SL = tl.slutt; sett(tl.replikker, ord, SL, kart); S1.settReise(); S3.settVei(); S3.settKyst();
    // [når scenen begynner, tegn, overgang, varighet, mer]
    SC = [[0, S1.aapning], [E[0] - .1, S1.plan, 'rute', .7], [E[2] + 2.5, S1.landet, 'dor', 1.1], [E[5] + 1.4, S2.hender, 'rute', .8], [E[6] - .15, S2.kartet, 'rund', .8, [1171, 540]], [E[7] + .05, S2.jobber, 'rute', .6], [E[8] + .05, S2.brev, 'rute', .7], [E[9] + .85, S2.ledig, 'rute', .8], [O(10, 'boliger') + .55, S2.doera, 'dor', .8], [E[12] + .8, S2.blokka, 'dykk', .9, [434, 230, 352, 198]], [E[13] - .1, S2.aaret, 'rute', .7],
        [E[14] + 2.6, S3.veien, 'rund', 1.1, [700, 560]], [E[16] - .1, S3.toget, 'rute', .8], [E[17] + 2.6, S3.igjen, 'dykk', 1.1, [150, 420, 356, 200]], [E[18] - .1, S3.avtalen, 'rute', .7], [E[19] - .1, S3.kysten, 'rute', .7], [E[20] + .2, S4.fem, 'rute', .8], [E[21] - .05, S4.topp, 'rute', .7], [E[22] - .1, S4.tau, 'dor', .8], [E[23] + .35, S4.bestefar, 'dykk', 1, [690, 300, 340, 191]], [E[24] + 2.5, S4.rekka, 'rund', 1.1, [700, 640]]];
    for (let k = 1; k < SC.length; k++) if (SC[k][0] <= SC[k - 1][0] + (SC[k - 1][3] ?? 0)) console.warn('Scenene ligger feil', k, SC[k][0]);
}
const M = (x) => x * x * (3 - 2 * x);
function overgang(t, n, u, fa, fb, o) {
    if (n === 'dykk') { const [x, y, b, h] = o, k = b / W, z = (1 / k) ** M(u), cx = x + b / 2, cy = y + h / 2, fx = (cx - W / 2 * k) / (1 - k), fy = (cy - H / 2 * k) / (1 - k); i(fx, fy, z, () => i(-fx, -fy, 1, () => { fa(); g.save(); g.globalAlpha *= klem((u - .1) / .4); klipp(boks(x, y, b, h), () => g.drawImage(fb(), cx - W / 2 * k, cy - H / 2 * k, W * k, H * k)); g.restore(); })); return; }
    fa(); if (n === 'rund') { const [x, y] = o, r = 40 + 2150 * u ** 2; klipp(ell(x, y, r), () => g.drawImage(fb(), 0, 0)); s(ell(x, y, r), 36, C.papir); s(ell(x, y, r + 18), 10); s(ell(x, y, r - 18), 8); }
    else if (n === 'rute') { const q = 1 - (1 - u) ** 3, x = W + 260 - (W + 480) * q, p = poly([[x + 150, -40], [W + 400, -40], [W + 400, H + 40], [x - 90, H + 40]]); klipp(p, () => g.drawImage(fb(), (1 - q) * 500, 0)); s(p, 54, C.papir); s(p, 12, C.blekk); }
    else if (n === 'dor') { // en rød dør smeller igjen over bildet, og åpnes mot det neste
        const a = u < .5 ? M(u * 2) : 1 - M(u * 2 - 1), b = W * a; if (u >= .5) g.drawImage(fb(), 0, 0); const h = 46 * (1 - a), P = (q, w) => [q * b, w * H + (w - .5) * 2 * h * q], F = (x0, y0, x1, y1) => poly([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)]); v(F(0, 0, 1, 1), C.rod); s(F(0, -.02, 1, 1.02), 16); for (const [y0, y1] of [[.07, .46], [.54, .93]]) { v(F(.08, y0, .92, y1), '#d9502f'); s(F(.08, y0, .92, y1), 11); } i(...P(.955, .5), 1, () => { v(ell(0, 0, 52 * Math.max(.3, a), 52), C.gull); s(ell(0, 0, 52 * Math.max(.3, a), 52), 11); }); }
}
const kjor = (fn, t, b) => { const [c, q] = BUF[b]; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; paa(q, () => fn(t)); return c; };
export function tegn(t) {
    let k = SC.length - 1; while (k && t < SC[k][0]) k--; const [fra, fn, n, d = 0, o] = SC[k], q = UT[1]; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1;
    paa(q, () => { if (n && t < fra + d) { const u = (t - fra) / d; if (n === 'dor' && u >= .5) overgang(t, n, u, () => {}, () => kjor(fn, t, 1), o); else { const a = kjor(SC[k - 1][1], t, 0); overgang(t, n, u, () => g.drawImage(a, 0, 0), () => kjor(fn, t, 1), o); } } else fn(t); const m = klem((t - SL + .7) / .65); if (m > 0) v(boks(0, 0, W, H), C.blekk, m); });
    q.setTransform(1, 0, 0, 1, 0, 0); trykk(q, t); return UT[0];
}
