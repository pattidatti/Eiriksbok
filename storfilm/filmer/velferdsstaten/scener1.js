// Replikk 0 til 7: låven i 1935, fattigkassa og nettet med de store hullene.
import { a, C, T, S, E, O, I, al, inn, ut, mel, paa, kv, kp, rist, klem, myk, bland, sin, cos, PI, rund, boks, straaler, bue, n } from './verktoy.js'; import { P, REST, gang, LIGG } from './folk.js'; import * as X from './ting.js';
export const G = 940; // bakken
export const stov = (x, y, t, t0, s = 1, f = C.krem2) => { const u = (t - t0) / .9; if (u > 0 && u < 1) for (let i = 0; i < 9; i++) al(1 - u, () => a.f(rund(x + (i - 4) * 44 * s * (1 + 1.3 * u), y - 50 * u * (i % 3) * s, (20 + 46 * u) * s), f)); };
export const regnMynt = (x, y, t, t0, k = 6, b = 60, h = 200) => { for (let i = 0; i < k; i++) { const u = klem((t - t0 - i * .12) / .55); if (u > 0) X.mynt(x + (i - (k - 1) / 2) * b / k * 2, y - h * (1 - u * u) - 8 * i % 26, 22); } };
export const tau = (P, f = C.gull, w = 9) => a.s(X.strek(P), f, w);
// Låven, og fallet fra taket. Brukes to ganger: i 1935 og med nett under.
const LX = 640, tak = [935, 455], kant = [1130, 492];
export function gardsplass(ny) { X.hus(1720, G - 60, .95, ny ? '#fff6e4' : C.krem, C.krem2, ny ? '#3e4759' : C.tre2, ny); X.granskog(1500, 1960, G - 70, C.gronn2, '#2b5438', 7, .8); I(LX, G - 10, 1.05, 0, () => X.laave(ny ? 0 : 1, ny)); }
export function gard(t) {
    const kl = O(0, 'klatrer') - .5, te = O(0, 'tette') - .3, gl = O(0, 'glipper'), br = O(1, 'brekker'), jobb = O(1, 'jobbe'), mat = O(1, 'mat') - .3, dag = O(2, 'dag') - .3, stat = O(2, 'staten') - .4, hj = O(2, 'hjulpet') - .2, lov = O(2, 'loven') - .3, vel = O(2, 'velferdsstat') - .5, olje = O(3, 'oljepengene') - .6, sik = O(3, 'sikkerhetsnettet') - .2, foer = O(3, 'før') - .1, fat = O(3, 'fattig') - .3, lag_ = O(3, 'laget') - .3;
    const naa = myk(dag, dag + .6, t) * (1 - myk(fat, fat + .7, t));
    // oljeplattformen spretter opp bak åsen og må gå ned igjen
    gardsplass(0);
    X.stige(1172, G, 480, -.09);
    // bonden
    const falt = klem((t - gl) / 1.15), nede = gl + 1.15; const [gx, gf] = gang(t, 1640, 1185, .1, kl, .5);
    if (t < nede) {
        let x, y, r = 0, o = {};
        if (t < kl) { x = gx; y = G; o = { gaa: gf, vend: -1, glad: .5, h: [null, [120, -330]], ht: ['apen', 'neve'], sist: () => X.hammer(128, -330, .3, 1) }; }
        else if (t < te) { const u = myk(kl, te - .1, t); x = u < .75 ? bland(1180, 1140, u / .75) : bland(1140, tak[0], (u - .75) / .25); y = u < .75 ? bland(G, 505, u / .75) : bland(505, tak[1], (u - .75) / .25); const q = sin(t * 11); o = { vend: -1, gaa: t * 11, steg: .5, h: [[60, -470 - 60 * q], [140, -470 + 60 * q]], ht: ['grep', 'neve'], sist: () => X.hammer(150, -470 + 60 * q, .3, 1) }; }
        else if (t < gl) { const q = Math.abs(sin((t - te) * 9)); x = tak[0]; y = tak[1]; r = .02; o = { vend: -1, len: .22, blikkY: 1, glad: .4, h: [[60, -120], [230, -190 - 210 * q]], ht: ['apen', 'neve'], sist: () => X.hammer(236, -190 - 210 * q, .9 - .9 * q, 1.1) }; }
        else { const u = falt; if (u < .3) { const v = u / .3; x = bland(tak[0], kant[0], v * v); y = bland(tak[1], kant[1], v * v) - 24 * sin(PI * v); r = -1.0 * v; } else { const v = (u - .3) / .7; [x, y] = bue(kant, [1440, G + 150], v * v * .5 + v * .5, 70); r = -1 - 1.7 * v; } const f = sin(t * 26) * 60; o = { vend: -1, uten: 1, glad: -1, bryn: 1, munn: 1, h: [[-260, -420 + f], [260, -430 - f]], bein: [[[-150, 280], [-210, 540]], [[150, 260], [260, 500]]] }; }
        P('bonde', x, y, .3, t, { ...o, r });
    }
    for (let i = 0; i < 5; i++) { const u = klem((t - te - .3 * i) / .3); if (t > te && t < gl) al(sin(PI * u), () => a.f(rund(870 - 40 * u + i * 12, 420 - 60 * u, 6), C.gull)); }
    if (t > gl) { const u = klem((t - gl) / 1.3), v = klem((t - gl - .05) / 1.0); const [hx, hy] = bue([960, 170], [1130, G + 8], u, 130); const [mx, my] = bue([900, 420], [1010, G + 12], v, 120); X.hammer(mx, my, 5 * v + 1.5, .34); X.lue(hx, hy, .34, -6.28 * u); }
    X.stein(1470, G + 6, 1.1); X.hoy(150, G + 40, .7);
    stov(1450, G - 10, t, nede - .1, 1.3);
    // kone og datter kommer løpende
    const bx = nede + .35, lift = 74 * inn(t, hj, .5) * (1 - myk(fat, fat + .5, t) * .6);
    if (t > gl + .2) { const [kx, kf] = gang(t, 1800, 1195, gl + .3, br + .3, .55), [jx, jf] = gang(t, 1900, 1700, gl + .5, br + .4, .5); const tr = t < hj || t > fat + 9 ? 1 : 0;
        P('kone', kx, G + 26, .33, t, { gaa: kf, vend: kf !== undefined ? -1 : 1, glad: tr ? -.7 : .8, trist: tr, blikkY: tr ? 1 : 0, bryn: .6, h: kf !== undefined ? null : t < mat ? [[60, -300], [170, -230]] : t < hj ? [[-150, -430], [150, -430]] : [[90, -300], [190, -280]] });
        P('jente', jx, G + 40, .25, t, { gaa: jf, vend: -1, glad: tr ? -.6 : 1, trist: tr, blikkY: tr ? .8 : -.2, h: t > hj && t < fat ? [[-150, -480], [150, -480 - 40 * sin(t * 9)]] : null }); }
    // båra. Nettet av gull spretter opp under den
    const b = inn(t, bx, .45); if (b > 0) { const y = G + 96 - lift + 600 * (1 - b); if (lift > 2) X.nett(1090, 1830, G + 70 - lift * .2 + 40, 60, [[C.gull, 9, klem(lift / 74 + .01), 0]], 26, [], 6, t); X.baare(1450, y, .98);
        P('bonde', 1670, y - 72, .32, t, { r: -PI / 2, uten: 1, glad: t > hj && t < fat ? .8 : -.7, trist: t < hj ? 1 : 0, bryn: .4, nikk: .25, blikk: .4, h: [[-120, -160], [110, -190]] }); X.teppe(1500, y - 28, .72, '#7f93a6'); }
    // redskapene blir stående igjen, og gryta er tom
    if (t > jobb - .3 && t < dag + .2) { const u = 1 - myk(dag - .1, dag + .2, t), f = klem((t - jobb) / .5) ** 2; al(u, () => I(640, G + 50, 1.0, -1.35 * f, () => { a.s('M0,0 L20,-430', C.tre, 15); a.f('M14,-430 C-60,-470 -180,-450 -230,-370 C-170,-410 -80,-420 20,-404Z', '#c9d2da', { mork: C.gra2, d: [0, -8] }); })); stov(400, G + 40, t, jobb + .45, .7); }
    const g = paa(t, mat, dag - .1); if (g > 0) { I(960, 250 - 40 * (1 - g), 1.5 * g, 0, () => { a.f(rund(0, -30, 178), C.krem, { mork: C.krem2, d: [8, -8] }); I(0, 20, 1.15, -2.2 * myk(mat + .5, mat + 1.1, t) + .1 * sin(t * 6), () => X.gryte(0, 44, 1)); const d = klem((t - mat - 1.2) / .5); if (d > 0 && d < 1) a.f(rund(-18, 60 + 80 * d * d, 9), C.bla); }); }
    // i dag: loven og hjelperen
    const l = paa(t, lov, olje - .1); if (l > 0) X.lovbok(330, 640 - 900 * (1 - l) + rist(t, lov + .3), .98, 'LOVEN|§', -.06);
    if (t > stat && t < fat + .4) { const [px, pf] = gang(t, 2060, 1610, stat, hj + .1, .5); al(1 - myk(fat, fat + .35, t), () => P('pleier', px, G + 110, .4, t, { gaa: pf, vend: -1, glad: .8, h: pf === undefined ? [[120, -250], [220, -300]] : null })); }
    const v = paa(t, vel, olje - .2); if (v > 0) X.skilt(1010, 175 - 320 * (1 - v), 1, 'VELFERDSSTAT', C.gull, C.natt, 150, -.02);
    const s0 = paa(t, .5, dag, .5); if (s0 > 0) { X.skilt(250, 165 - 300 * (1 - s0), 1, 'NORGE 1935', C.krem, C.natt, 82, -.03); }
    const fo = paa(t, foer, lag_ + 3, .4); if (fo > 0) X.skilt(1330, 200, fo, 'FØR OLJEN', C.gull, C.natt, 120, .03);
    // tråden som fører oss videre
    const k = myk(lag_, E(3) + 1.6, t); if (k > 0) { const Q = []; for (let i = 0; i <= 60; i++) { const u = i / 60; if (u <= k) Q.push([1660 + 1900 * u, G + 60 - 170 * sin(u * 3) + 40 * sin(u * 14 + t)]); } tau(Q, C.gull, 11); }
    return naa;
}
/** Oljeplattformen bak åsene i replikk 3 */
export function oljebak(t) { const o = O(3, 'oljepengene') - .6, f = O(3, 'før') - .1, k = inn(t, o, .7) - 1.2 * myk(f, f + .6, t); if (t < o || k < -.15) return; I(1330, 700 + 700 * (1 - k), 1.15, 0, () => { X.plattform(0, 0, 1, t); }); for (let i = 0; i < 12; i++) { const u = ((t * .8 + i * .37) % 1.1) / 1.1; if (k > .5) { const [x, y] = bue([1430, 40], [1000 + i * 78, 640], u, 160); X.mynt(x, y, 22, 'KR'); } } }
// ---------- 4-5 fattigkassa
export function kasse(t) {
    const sl = O(4, 'slekt') - .3, nb = O(4, 'hjelp') - .3, fk = O(4, 'fattigkassa') - .4, best = O(5, 'bestemmer') - .3, pen = O(5, 'penger') - .2, lua = O(5, 'lua') - .5, be = O(5, 'be') - .2, sk = O(5, 'skammelig') - .3;
    X.hus(230, G - 20, 1.25, '#e9d6a6', '#bf9f64', C.tre2, 1); I(1370, G, .88, 0, () => X.kontor());
    const ly = myk(fk, fk + .4, t); if (ly < 1) al(.72 * (1 - ly), () => a.f(`M490,236 L613,95 H1898 L2021,236 H1986 V${G + 62} H508 V236Z`, C.natt));
    if (ly > 0) { a.s('M1330,130 V235', C.natt, 7); a.f('M1270,290 L1300,235 H1360 L1390,290Z', C.gull); a.spray(`M1290,290 L1370,290 L1640,${G} L960,${G}Z`, [1330, 290, 1330, G, .45 * ly], 1); }
    // mannen bak skranken
    const ry = 1 - .0; P('kasse', 1690, 850, .5, t, { vend: -1, glad: -.5, bryn: t > best ? -.8 : 0, blikkY: .9, blikk: .4, nikk: .18, h: t < best ? [[-90, -330], [120, -330]] : t < pen ? [[-90, -330], kp(t, [[best, [120, -330]], [best + .1, [250, -560]]])] : t < sk + .8 ? [[-60, -300], kp(t, [[pen - .1, [250, -560]], [pen, [170, -400]], [lua, [240, -540]]])] : [[-60, -300], [260, -330]], ht: ['apen', 'spill'], sist: () => { if (t > pen + .1 && t < sk + .9) { const q = kp(t, [[pen, [170, -400]], [lua, [240, -540]]]); X.mynt(q[0] + 70, q[1] + 30, 44); } } });
    I(1360, G, .88, 0, () => X.skranke()); X.pengeskrin(1810, G - 438, .95, inn(t, best, .4)); a.f(boks(1500, G - 330, 300, 130, 6), C.krem2); X.skilt(1650, G - 268, .8, 'KOMMUNEN', C.krem, C.natt, 62);
    const fs = inn(t, fk, .5); if (fs > 0) X.skilt(1010, 215 - 300 * (1 - fs), 1, 'FATTIGKASSA', C.gull, C.natt, 116, -.02);
    // naboene gir det de har
    const br = myk(nb, nb + .5, t); if (t < fk + 2) { P('kone2', 210, G + 20, .36, t, { glad: .1, trist: 1, h: [[-140, -190], [230, -250]], ht: ['apen', 'apen'] }); P('arb2', 80, G + 30, .37, t, { glad: -.1, trist: 1, h: t > sl ? [[-190, -60], [200, -60]] : null }); } else { P('kone2', 210, G + 20, .36, t, { trist: 1, blikk: 1 }); P('arb2', 80, G + 30, .37, t, { trist: 1, blikk: 1 }); }
    // familien går fra naboen til skranken
    const st = 1 - .2 * myk(sk, sk + .8, t), g0 = fk - .1, g1 = best + .5, ss = S(4) - .8; const W = (x0, x1) => (t < g0 ? gang(t, x0 - 960, x0, S(4) + .4, Math.max(sl + .1, S(4) + 2.4), .6) : gang(t, x0, x1, g0, g1, .5)); const [bx, bf] = W(690, 1290), [kx, kf] = W(530, 1090), [jx, jf] = W(410, 930);
    const av = myk(lua, lua + .4, t); if (t > S(4) + .4) { P('kone', kx, G + 30, .355 * st, t, { gaa: kf, trist: 1, glad: -.4, blikkY: t > sk ? 1 : -.4, nikk: t > sk ? .22 : 0, h: kf !== undefined ? null : [[-20, -210], [60, -210]] }); P('jente', jx, G + 40, .27 * st, t, { gaa: jf, trist: 1, glad: -.4, blikkY: t > sk ? 1 : -.6, nikk: t > sk ? .22 : -.05 });
    P('bonde', bx, G + 36, .36 * st, t, { gaa: bf, steg: .7, uten: av > .5, trist: 1, glad: -.5, len: .05 + .1 * myk(be, be + .4, t), blikkY: t > sk ? 1 : -.6, nikk: t > sk ? .3 : t > be ? .1 : -.08, h: av > 0 ? [kp(t, [[lua, [-120, -560]], [lua + .3, [-10, -190]]]), [80, -190]] : [[-150, -60], [190, -150]], ht: ['grep', 'grep'], bak: () => X.krykke(-190, 680, .06, 830), sist: () => { if (av > .5) X.lue(40, -170 + 10 * sin(t * 9), .95, .1); } }); }
    if (nb && t > nb && t < fk + 6) { const [x, y] = t < g0 ? [bland(330, 480, br), bland(G - 210, G - 190, br) - 60 * sin(PI * br)] : [jx + 70, G - 110]; a.f(`M${n(x - 44)},${n(y)} C${n(x - 50)},${n(y - 44)} ${n(x + 50)},${n(y - 44)} ${n(x + 44)},${n(y)}Z`, C.tre, { mork: C.tre2, d: [4, -6] }); a.s(`M${n(x - 16)},${n(y - 26)} l10,14 M${n(x + 8)},${n(y - 28)} l10,14`, C.krem2, 4); }
    // én liten mynt
    const m = klem((t - sk - .9) / .7); if (m > 0) { const [x, y] = bue([1500, 520], [1385, G + 40], m, 60); X.mynt(x, y, 24); }
    const sm = myk(sk, sk + .6, t) * (1 - myk(E(5) + .2, E(5) + 1, t)); if (sm > 0) { al(.34 * sm, () => { a.f(`M-400,-300 H2300 V1400 H-400Z M1150,${G + 60} m-380,0 a380,540 0 1 0 760,0 a380,540 0 1 0 -760,0Z`, C.natt); }); }
}
// ---------- 6-7 nettet med store hull
export function hull(t) {
    const tr = O(6, 'trygder') - .3, rett = O(6, 'rett') - .5, sk = O(6, 'skader') - .3, fo = O(6, 'forsikret') - .3, sma = O(7, 'små') - .3, noen = O(7, 'noen') - .3, nt = O(7, 'nett') - .5, hu = O(7, 'hull') - .2, fa = O(7, 'faller') - .4;
    I(1560, G - 60, 2.1, 0, () => X.S.fabrikk(a, t, 1)); X.hus(260, G - 60, .8);
    const stort = myk(nt, nt + .6, t), ned = 1000 * myk(nt - .1, nt + .5, t);
    // små nett på hver sin plass
    const N = [[330, 730, 700, tr], [1330, 1700, 600, sma], [880, 1130, 480, sma + .2]];
    a.i({ y: ned }, () => { for (const [i, [x0, x1, y, t0]] of N.entries()) { const k = inn(t, t0, .6); if (k <= 0) continue; for (const x of [x0, x1]) X.stolpe(x, G + 20 + (1 - k) * 700, G + 20 - y + 40); X.nett(x0, x1, y + (1 - k) * 700, 60, [[C.krem, 6, 1, 0]], 40, i ? [] : [[.5, 60 * mel(t, sk + .55, sk + .8, .15) + 24 * myk(sk + .5, sk + .9, t), .28]], 5, t); }
        // arbeideren på kassene
        const u = klem((t - sk) / .7), hopp = t > sk + .7 ? 120 * Math.abs(sin((t - sk - .7) * 5)) * Math.exp(-(t - sk - .7) * 2.2) : 0; if (t > tr + .1) { const k = inn(t, tr + .1, .5); if (u <= 0) { I(530, G + 20, 1, 0, () => { }); P('arb', 530, 640 + 700 * (1 - k), .33, t, { glad: .5, h: [[-150, -60], [190, -430 - 60 * sin(t * 8)]], ht: ['apen', 'neve'], sist: () => X.hammer(196, -430 - 60 * sin(t * 8), .4) }); a.f(boks(390, 640 + 700 * (1 - k), 280, 26, 4), C.tre, { mork: C.tre2, d: [0, -8] }); } else { P('arb', 530, 640 - 90 * sin(PI * u) + 100 * u - hopp, .33, t, { r: u < 1 ? -.5 * sin(PI * u) : 0, glad: t > fo ? .9 : -.4, bryn: 1, munn: u < 1 ? .8 : 0, h: t > fo ? [[-250, -640], [250, -640]] : [[-300, -500], [300, -500]] }); } }
        if (t > fo) regnMynt(530, 500, t, fo, 5, 120, 420);
        // tre fiskere og bønder uten nett
        const m = inn(t, noen, .5); if (m > 0) { P('kone2', 1010, G + 60 + 600 * (1 - m), .34, t, { trist: 1, glad: -.6, blikkY: -.8, h: [[-190, -200], [190, -200]] }); P('gammel', 820, G + 66 + 600 * (1 - m), .34, t, { trist: 1, glad: -.6, blikk: .8, blikkY: -.6 }); P('gutt', 1200, G + 60 + 600 * (1 - m), .26, t, { trist: 1, glad: -.6, vend: -1, blikkY: -.7 }); } });
    const tt = paa(t, tr, nt - .3); if (tt > 0) X.skilt(960, 165 - 320 * (1 - tt), 1, 'TRYGD', C.gull, C.natt, 150, -.02); const rr = paa(t, rett, sk + 3); if (rr > 0) X.skilt(960, 305, rr, 'PENGER DU HAR RETT PÅ', C.krem, C.natt, 62, .015);
    // det store nettet med hull
    if (stort > 0) { const y = 560 + 900 * (1 - stort) + 40 * sin(PI * klem((t - fa - .5) / .5)); for (const x of [180, 1740]) X.stolpe(x, G + 160, (G + 160 - y) * 1); const f = klem((t - fa) / 1.5), by = bland(-320, 1500, f * f * .75 + f * .25); const fig = () => P('bonde', 985, by + 300, .4, t, { uten: by > 470, r: .5 * sin(t * 3), glad: -1, munn: .9, bryn: 1, h: [[-260, -520 + 40 * sin(t * 22)], [260, -520 - 40 * sin(t * 22)]], bein: [[[-120, 290], [-180, 560]], [[130, 270], [220, 520]]] });
        const L = [[C.krem, 5, stort, 0]]; if (f > 0 && f < 1 && by > 330) fig(); X.nett(180, 1740, y, 190, L, 90, [], 9, t); if (f > 0 && f < 1 && by <= 330) fig(); if (by > 470) X.lue(985, y + 40 + rist(t, fa + .8), .5, .2); for (const [i, [x, q]] of [[600, 520], [985, 500], [1370, 520]].entries()) { const h = paa(t, hu + i * .12, fa); if (h > 0) a.s(rund(x, q, 86 * h), C.rod, 10); } }
}
