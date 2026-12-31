// Riggen ingen vil leie, kysten i 1958 og kartet over Nordsjøen
import * as V from './verktoy.js'; import * as X from './ting.js'; import { P, gang } from './folk.js';
const { a, C, S, E, O, T, I, al, inn, ut, paa, mel, kv, myk, klem, bland, sin, cos, PI, n, rund, boks, straaler, tilf, rist, baner, kurve, bue, se, snakk } = V; const { skilt, boble } = X;
/** Himmel med sol i ringer */
export const himmel = (t, sx, sy, f1, f2, sol = [C.gull, C.sol, C.krem], r = 190) => { a.f(boks(0, 0, 1920, 1080), f1); straaler(a, sx, sy, 24, f2, f1, t * .035); sol.forEach((f, i) => a.f(rund(sx, sy, r * (1.34 - i * .24)), f)); };
export const regn = (t, k, f = C.krem) => al(k * .6, () => { const r = tilf(4); let d = ''; for (let i = 0; i < 90; i++) { const x = r() * 2300, y = ((r() + t * 1.5) % 1) * 1200 - 60; d += `M${n(x - y * .3)},${n(y)} l-17,54 `; } a.s(d, f, 5, { over: 1 }); });
export const aar = (t, t0, t1, tx, x = 210, y = 130, f = C.natt, tf = C.krem) => { const k = paa(t, t0, t1); if (k > 0) skilt(x, y, k, tx, f, tf, 96, -.04); };
// ---------- 0 og 1 ----------
export function rigg0(t) {
    const L = O(1, 'gjøre') - .2, H = O(1, 'hvordan') - .1, g = myk(L, L + 1, t); himmel(t, 520, 330, '#f0a24a', '#f6b968', [C.oran, C.gull, C.sol], 200);
    if (g > 0) { I(520, 330, 1, 0, () => X.mynt(0, 0, 215 * inn(t, L, .7), cos((t - L) * 1.6), 'kr')); }
    for (let i = 0; i < 4; i++) X.sky(((i * 620 + t * 16) % 2500) - 280, 120 + (i * 83) % 150, .8 + (i % 2) * .3, '#fbd9a0');
    X.maake(bland(1900, 300, klem(t / 13)), 250 + 40 * sin(t), .8, t); X.maake(bland(2100, 480, klem(t / 13)), 180 + 30 * sin(t * 1.2), .55, t + 1);
    const ne = O(0, 'ingen') - .2, sx = kv(t, [[-1, -420], [1.2, 440], [ne + 1.4, -560]], 8.5), v = ne + 1.2;
    a.i({ y: 110 }, () => {
    X.hav(t, -50, 1970, 1.2); X.skip(t < v ? sx : kv(t, [[v, 440], [v + .4, -620]], 4.4), 660, .62, t, C.tau2, t < v ? 1 : bland(1, -1, myk(v, v + .7, t)) || .01); const nk = paa(t, ne + .1, v + .1); if (nk > 0) boble(500, 330, nk, 'NEI TAKK', C.krem, C.natt, 74);
    const kl = O(0, 'leie') - 1.6, fl = klem((t - H) / .6), tom = O(0, 'rigg') - .5;
    X.rigg(1290, 690 + 7 * sin(t * 1.2), .84 * (1 + .04 * paa(t, tom, tom + .4, .3)), t, { bor: t * 5, skilt: [fl < .5 ? 'TIL LEIE' : 'HVORDAN?', 1.5 * inn(t, kl, .7), .07 * sin(t * 1.7) + rist(t, kl + .3, .01), C.krem, fl < .5 ? C.rod : C.tau2, Math.max(.04, Math.abs(cos(PI * fl)))],
        foran: () => { P('b1', 120, -260, .22, t, { h: t > ne ? [[-230, -330], [230, -330]] : [[-250, -560 + 60 * sin(t * 9)], null], bryn: 1, trist: t > ne && t < S(1), glad: t > L ? 1 : -.4, munn: t > L ? .6 : 0 }); } });
    if (g > 0) for (let i = 0; i < 22; i++) { const r = tilf(i * 31 + 7), t0 = L + .2 + r() * 3.4, u = (t - t0) / 1.7, x = 120 + r() * 1700, h = 330 + r() * 330; if (u > 0 && u < 1) X.mynt(x + 90 * (r() - .5) * u, 760 - 4 * h * u * (1 - u), 34, cos(t * 9 + i)); }
    X.havForan(t, -50, 1970, 1.3); });
}
// ---------- 2 og 3: kysten i 1958 ----------
const AAS = 'M560,1100 C700,1060 690,960 800,900 C870,850 840,780 960,740 C1080,700 1180,694 1300,690 C1560,680 1800,730 1980,700 V1100Z';
export function kyst(t) {
    himmel(t, 420, 250, '#a9cdc2', '#bcdad0', ['#d3e6d6', '#eef0dc', C.krem], 130); for (let i = 0; i < 4; i++) X.sky(((i * 560 + t * 12) % 2500) - 260, 110 + (i * 97) % 140, .7 + (i % 2) * .3);
    a.f('M760,760 L960,420 L1080,560 L1260,250 L1440,520 L1590,380 L1960,760Z', '#5f9fae', { mork: '#3f7486', d: [30, 0], sk: [0, 800, 0, 420, .4] }); a.f('M1260,250 L1206,342 l30,-10 l22,26 l28,-28 l40,14Z M960,420 L920,488 l30,-8 l18,20 l30,-26Z M1590,380 L1530,440 l36,-4 l24,20 l40,-10Z', C.sno);
    const f = (w, k = 0) => O(2, w, k) - .25, br = O(3, 'brev') - .3; X.foss(1500, 760, .8 * inn(t, f('vannkraft'), .6), t);
    a.f(V.sjo(690, 9, 170, t * .9, -40, 1960, 1100), '#2c8f96', { sk: [0, 1080, 0, 690, .6] });
    a.f(AAS, '#7f9a4c', { mork: '#5d7638', d: [0, 16], sk: [0, 1100, 0, 760, .5] });
    const r = tilf(9); for (let i = 0; i < 17; i++) { const x = 860 + i * 64 + r() * 30, y = 800 - 70 * sin((x - 700) / 420) + r() * 60, k = inn(t, f('skog') + i * .035, .5); if (k > 0) X.gran(x, y, (150 + r() * 90) * k); }
    const sk = f('skip'); if (t > sk) X.skip(kv(t, [[sk, -400], [sk + .01, 250]], 2.4), 696, .46, t, C.rust2); const fi = f('fisk'); X.skoyte(590, 850, .9 * inn(t, fi, .55), t);
    for (let i = 0; i < 3; i++) { const u = klem((t - fi - .3 - i * .25) / 1); if (u > 0 && u < 1) I(330 + i * 60 + 90 * u, 900 - 330 * u * (1 - u) * 4 * .5, 1, -1 + 2.4 * u, () => a.f('M-44,0 C-24,-24 14,-24 34,0 L58,-18 V18 L34,0 C14,24 -24,24 -44,0Z', C.krem, { mork: C.gra, d: [0, -6] })); }
    { const e = O(2, '1958') - .3, a0 = S(2) + .1; aar(t, S(2) - .2, S(4), String(1969 - Math.round(11 * klem((t - a0) / (e - a0))))); }
    // spørsmålet under havet
    const q = f('finnes'), nei = O(2, 'nei') - .1; if (t > q) { const k = inn(t, q + .4, .6) * (1 - .25 * myk(nei, nei + .4, t)); X.drape(270, 940, 1.0 * k, C.natt, .08 * sin(t * 3)); T('?', 270, 980, 120 * k, C.gull); if (t > nei) { const u = klem((t - nei) / .3); a.s(`M170,840 l${n(200 * u)},${n(190 * u)}` + (u > .5 ? ` M370,840 l${n(-200 * (u * 2 - 1))},${n(190 * (u * 2 - 1))}` : ''), C.rod, 26); } }
    const e1 = gang(t, 2150, 1180, q - .5, q + 1.5), e2 = gang(t, 2400, 1530, q - .5, q + 1.6), nr = t > nei && t < S(3) + .6 ? .09 * sin((t - nei) * 11) : 0, pek = t > q + 1.5;
    P('eks2', e2[0], 1240, .62, t, { vend: -1, gaa: e2[1], nikk: -nr, glad: -.3, bryn: t > nei ? 1 : 0, h: pek ? [[-190, -160], [210, -250 + (t > nei ? 40 * sin(t * 9) : 0)]] : undefined, blikk: .5 });
    P('eks1', e1[0], 1240, .66, t, { vend: -1, gaa: e1[1], nikk: nr + (t > nei ? 0 : .08 * myk(q + 1.4, q + 1.8, t)), glad: t > S(3) ? .7 : -.2, bryn: 1, munn: snakk(t, nei, E(2)), blikk: .5, h: pek ? [[-200, -120], [250, -300]] : undefined, ht: ['apen', 'grep'], sist: () => { if (pek && t < br) I(262, -330, 1, -.4 + nr, () => { a.s('M0,0 V-90', C.brun, 20); a.f(rund(0, -160, 78), '#cfe9e6', { ly: [20, -190, 60, .6] }); a.s(rund(0, -160, 78), C.brun, 17); }); } });
    // brevet skrives og blir sendt
    const m = S(3) - .35; if (t > m) { const u = myk(br + .9, br + 1.9, t), k = inn(t, m, .6), s = k * bland(1, .16, u); I(bland(620, 1900, u), bland(500, 130, u) + 0, s, -.03 + .5 * u, () => { a.f(boks(-470, -330, 940, 620, 8), C.krem, { mork: C.krem2, d: [0, -14] }); a.s('M-400,-262 H-120 M260,-262 H400', C.krem2, 10); const tx = ['MAN KAN SE BORT', 'FRA MULIGHETENE'], tot = klem((t - S(3)) / 2.0) * 30; T(tx[0].slice(0, Math.floor(tot)), -400, -110, 76, C.natt, 'Slab', { a: 'left' }); T(tx[1].slice(0, Math.max(0, Math.floor(tot - 15))), -400, 10, 76, C.rod, 'Slab', { a: 'left' }); a.s('M-400,140 H400 M-400,190 H220', C.krem2, 10); if (t > br - .3) X.stempel(230, 190, .62 * inn(t, br - .3, .3), -.12, 'SENDT', C.tau); }); }
}
// ---------- 4 til 7: kartet ----------
let KK; const kk = () => (KK ??= V.kam([[0, 860, 760, 1.42], [E(4) - .1, 860, 760, 1.42], [S(5) + 2.2, 900, 500, 1.12], [V.SL, 900, 500, 1.12]]));
export function kartet(t) {
    const K = kk()(t), ne = O(4, 'nederland') - .2, ka = O(4, 'kanskje') - .1, he = O(5, 'hele') - .3, nei = O(6, 'nei') - .25, sl = O(6, 'fast') - .3, no = O(6, 'norsk') - .2, sp = O(6, 'spørre') - .3, rg = O(7, 'reglene') - .2, nå = O(7, 'nå') - .1, st = KART => KART;
    se(K, () => {
        X.kart(t, { ned: t > ne, fyll: t < he ? 0 : t < nei + .2 ? myk(he, he + 1.6, t) : 1 - myk(nei + .2, nei + 1.1, t), sokkel: myk(sl, no + .4, t) });
        const g = V.KART.steder.groningen; if (t > ka && t < S(5) + 2) al(1 - myk(E(4), S(5) + 1.2, t), () => { const kv_ = kurve([g[0], g[1] - 30], [900, 860], [820, 800], [830, 560]); baner(kv_, 13, myk(ka, ka + 1.9, t)); for (const [i, [x, y]] of [[905, 800], [838, 690], [832, 570]].entries()) { const k = inn(t, ka + .5 + i * .45, .4); I(x + 74, y, k, .12 * sin(t * 4 + i), () => T('?', 0, 34, 104, C.krem, 'Anton', { kant: C.natt, kw: 14 })); } });
        if (t > ne) X.flamme(g[0], g[1], .5 * inn(t, ne + .1, .5), t);
        const lab = (tx, x, y, px, f = C.krem) => T(tx, x, y, px, f, 'Anton', { sperr: 4, kant: 'rgba(27,21,38,.55)', kw: 8 }); lab('NORGE', 1130, 350, 58); al(1 - myk(E(4), S(5) + 1, t), () => { if (t > ne) lab('NEDERLAND', 1000, 1034, 36 * inn(t, ne, .4)); }); lab('STORBRITANNIA', 560, 800, 30); if (t < he) lab('NORDSJØEN', 770, 640 - 0, 34);
        if (t > no) { X.flagg(905, 600, 190 * inn(t, no, .5), t, .72 * inn(t, no, .5)); } if (t > sp) skilt(850, 300, .95 * inn(t, sp, .45), 'SPØR FØRST', C.krem, C.rod, 80, .04 * sin(t * 3));
    });
    aar(t, S(4) + .2, S(5) - .5, '1959'); aar(t, S(5) + .1, sl - .3, '1962'); aar(t, sl, rg - .3, '1963');
    // brevet og Phillips
    const b = O(5, 'brev') - .4, ph = O(5, 'phillips') - .7, u = myk(b, b + 1.2, t), bl = 1 - myk(nei - .4, nei, t); if (t > b && bl > 0) { const [x, y] = bue([-300, 300], [960, 330], u, 160); X.brev(x, y, .9 * bl, -.3 + .34 * u, 'PHILLIPS'); }
    const px = kv(t, [[ph - 1, -520], [ph, 420], [no, -640]], .8), gir = t > he && t < nei; P('phil', px, 1420, .84, t, { glad: t > nei ? -.9 : .9, trist: t > nei, bryn: 1, munn: Math.max(snakk(t, O(5, 'de') - .1, E(5)), t > nei && t < nei + .8 ? .7 : 0), blikk: .6, len: gir ? .05 * sin(t * 5) : 0, h: gir ? [[-330, -520], [360, -500]] : t > O(5, 'betale') - .3 && t < nei ? [[-180, -140], [310, -260]] : undefined, sist: () => { if (t > O(5, 'betale') - .3 && t < he) for (let i = 0; i < 5; i++) X.mynt(350, -290 - i * 30, 46, 1); } });
    const sx = kv(t, [[nei - 1.4, 2500], [nei - .8, 1530]], .8), bk = t > rg; if (t > nei - 1.4) P('stat', sx, 1370, .82, t, { vend: -1, glad: t > nå + .6 ? -.5 : .3, bryn: t < no ? 1 : t > nå + .5 ? 1.4 : 0, munn: Math.max(snakk(t, nei, nei + 1), snakk(t, sp - .6, E(6))), blikk: t > sl && t < rg ? .7 : .4, nikk: t < sl ? .05 * sin((t - nei) * 12) : 0, h: t > nå + .6 ? [[-330, -330], [330, -330]] : bk ? [[-150, -150], [250, -340]] : t < sl ? [[-170, -40], [350, -420]] : t > sp - .3 ? [[-160, -60], [340, -480 + 26 * sin(t * 8)]] : undefined });
    const kn = t > nei + .15 && t < sl ? inn(t, nei + .15, .22) : 0; if (kn > 0) al(1 - myk(sl - .5, sl, t), () => X.stempel(975, 760 + rist(t, nei + .3), 1.15 * (2 - kn), -.1, 'NEI TAKK'));
    if (bk) { const k = inn(t, rg, .5); a.f(boks(330, 150 + 900 * (1 - k), 760, 760, 14), C.krem, { mork: C.krem2, d: [0, -14] }); a.i({ y: 900 * (1 - k) }, () => { a.f(boks(580, 116, 260, 66, 14), C.rust); for (const [i, tx] of [[0, 'REGLER'], [1, 'OLJE']]) { const y = 350 + i * 270; a.s(boks(420, y - 90, 160, 160, 14), C.natt, 13); T(tx, 640, y + 46, 150, C.natt, 'Anton', { a: 'left', sperr: 3 }); if (!i) { const u_ = klem((t - O(7, 'plass') + .3) / .35); if (u_ > 0) a.s(u_ < .4 ? `M446,${y - 10} l${n(100 * u_)},${n(110 * u_)}` : `M446,${y - 10} l40,44 L${n(486 + 110 * (u_ - .4) / .6)},${n(y + 34 - 150 * (u_ - .4) / .6)}`, C.rod, 28); } else if (t > nå + .6) I(500, y - 6, inn(t, O(7, 'olje') - .15, .35), .1 * sin(t * 6), () => T('?', 0, 50, 140, C.rod)); } }); }
}
