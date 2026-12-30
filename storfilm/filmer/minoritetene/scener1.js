// 0:00 til 1:22. Kontoret på Svanviken, kartet over Norge og Finnskogen.
import { p, g, C, S, E, O, I, al, klem, myk, bland, blandf, inn, ut, mel, paa, kv, kp, sin, cos, PI, rund, boks, n, W, H, KART, monster, ground, skilt, boble, klippelinje, saks, glo, tone, poly, hull } from './verktoy.js'; import * as X from './ting.js'; import { person, gange } from './folk.js';
// ---------- kontoret ----------
/** Ting fra kjerra: blikkopp, visp av ståltråd og kniv */
const kopp = (x, y, s) => I(x, y, s, 0, () => { p.s('M34,-52 C70,-54 70,-10 32,-14', '#8b98a2', 9, 3); p.f('M-38,-70 L38,-70 L32,0 L-32,0Z', '#b7c1c8', 6); p.f(rund(0, -70, 38, 9), '#8b98a2', 0); });
const visp = (x, y, s, r) => I(x, y, s, r, () => { for (const k of [-26, -13, 13, 26]) p.s(`M0,-40 C${k * 1.6},-70 ${k * 1.5},-130 0,-140`, '#8f9aa3', 5, 2); p.s('M0,50 V-44', C.tre2, 15, 4); });
const kniv = (x, y, s, r) => I(x, y, s, r, () => { p.f('M-9,0 L9,0 L7,-96 Q0,-112 -9,-92Z', '#c3cbd0', 4); p.m(boks(-13, -2, 26, 66, 9), C.tre, 'plank', 4); });
function rom(t) {
    ground('#a8ab98'); monster('tapet', -200, -200, 2320, 900); p.m(boks(-200, 640, 2320, 600), '#8c8d7c', 'fiber', 6); p.s('M-200,640 H2120', '#75765f', 16, 4);
    // vinduet med like hus og fjorden
    p.f(boks(96, 130, 430, 400, 4), C.hvit, 9); g.save(); g.clip(boks(116, 150, 390, 360)); g.fillStyle = C.himmel; g.fillRect(100, 140, 430, 390); I(300, 420, .5, 0, () => p.m('M-600,0 L-330,-250 L-190,-130 L40,-360 L200,-170 L380,-260 L640,0Z', '#8aa0a0', 'fiber', 6)); p.m(boks(80, 404, 460, 60), C.sjo, 'fiber', 0); p.m(boks(80, 452, 460, 90), C.mose, 'fiber', 4); for (let i = 0; i < 4; i++) X.hus(168 + i * 94, 492, .42); g.restore(); p.s('M311,140 V520 M106,330 H516', C.hvit, 13, 4);
}
function veggkart(t) {
    const a = O(0, 'svanviken') - .3, k = inn(t, a, .7); X.ark(1590, 330, 1, .012, 330, 420, () => { g.save(); g.clip(boks(-155, -200, 310, 400, 2)); g.fillStyle = '#a9c2c4'; g.fillRect(-160, -210, 320, 420); g.translate(-165, -208); g.scale(.37, .37); X.kart(); g.restore(); }, C.hvit, null);
    const [x, y] = [1590 - 165 + 282 * .37, 330 - 208 + 589 * .37]; if (k > .01) { al(mel(t, a, S(2), .5), () => p.s(rund(x, y, 16 + 14 * ((t * .8) % 1)), C.rust, 4, 0)); p.f(rund(x, y, 11 * k), C.rust, 4); skilt(1560, 596, k, 'Svanviken i Norge', C.krem, C.blekk, 44); }
}
export function kontor(t) {
    const mis = O(1, 'miste') - .5, galt = O(1, 'galt') - .3, ing = S(2), rom_ = O(2, 'romanifolk') - .2, re = O(2, 'reist') - .9, va = O(2, 'varer') - .2, ha = O(2, 'håndverk') - .3, st = O(3, 'slutte') - .3, sk = O(3, 'under') - .4, un = O(3, 'under', 1) - .9, kn = O(0, 'kontrakt') - .7;
    rom(t); veggkart(t); X.kalender(740, 190, .95 * inn(t, .5, .7), '1950-tallet', -.03);
    // minnet: de reisende på veien, på en revet stripe
    const m = klem(myk(re, re + 1.1, t) - myk(st + 1.6, st + 2.7, t)), gra = myk(st, st + 1, t); if (m > .001) {
        g.save(); g.translate((1 - myk(re, re + 1.1, t)) * 2000 - myk(st + 1.6, st + 2.7, t) * 2100, 0); const q = 'M-60,40 L300,52 L760,38 L1300,50 L1980,36 L1980,452 L1500,440 L900,456 L340,442 L-60,454Z'; p.f(q, '#fffaf0', 14); g.save(); g.clip(new Path2D('M-60,48 L300,60 L760,47 L1300,58 L1980,45 L1980,443 L1500,431 L900,447 L340,433 L-60,445Z'));
        const f = (a) => blandf(a, C.stat, gra * .85); g.fillStyle = f('#ecd6a6'); g.fillRect(-80, 0, 2100, 480); X.sol(1500, 130, 42, f('#e0a44a')); p.m('M-80,300 L150,170 L320,260 L560,120 L820,290 L1100,170 L1380,280 L1640,150 L1980,290 L1980,480 L-80,480Z', f('#93a58c'), 'fiber', 6); X.sky(420 + t * 8, 118, .42, f('#fbf6ea')); X.sky(1080 + t * 6, 96, .34, f('#fbf6ea'));
        g.save(); g.beginPath(); g.rect(1080, 0, 900, 480); g.clip(); p.m('M1080,330 L1980,330 L1980,480 L1080,480Z', f(C.sjo), 'fiber', 0); const fa = 1 - myk(st, st + .8, t); X.baat(1810 - (Math.min(t, st + .4) - re) * 32, 370, .62, t, { seil: f(C.krem), f: f(C.oker2) }); g.restore(); p.m('M-80,372 C300,352 700,392 1120,368 L1230,480 L-80,480Z', f(C.mose), 'fiber', 6);
        const kx = 30 + (Math.min(t, st + .4) - re) * 62; X.kjerre(kx, 416, .92, Math.min(t, st + .4), fa, { f: f(C.rust), last: () => { g.save(); g.beginPath(); g.rect(-300, -700, 600, 600); g.clip(); for (const [x, w] of [[-60, 'far'], [16, 'mor']]) person(w, x, 110, .58, t, { skygge: 0, gra: gra > .5 ? 1 : 0, snu: .6 }); g.restore(); p.m('M-130,-170 L90,-170 L74,-84 L-112,-84Z', f(C.rust), 'plank', 3); } }); g.restore(); g.restore();
    }
    // familien
    g.save(); g.translate(890, 850); g.scale(1.2, 1.2); g.translate(-890, -850); const tr = myk(mis, mis + .8, t) * (1 - .4 * myk(S(2), S(2) + 1, t)), hold = kv(t, [[0, 0], [mis, 1], [re - .3, .2], [st + 1, .9]], .7), nei = mel(t, ing, ing + 1.3, .2) * sin((t - ing) * 7) * .7, ned = mel(t, kn, mis - .2, .5), opp = mel(t, galt, ing + 1.4, .4), ute = mel(t, re + .5, st + 1.2, .7);
    const taler = 0; person('jente', 600, 1140, 1.24, t, { halv: 1, snu: bland(.5, .9, hold), trist: tr, blikk: [.5, bland(.2, -.7, ute)], nikk: .05 * hold, hender: [[-70, -240], [60, -250]] });
    const skr = myk(un, un + .5, t) * (1 - myk(E(3) + .1, E(3) + .6, t)), px = kv(t, [[0, 0], [un + .5, 1]], 1.2);
    person('mor', 830, 1250, 1.2, t, { halv: 1, snu: kv(t, [[0, .15], [mis, .8], [ing + .6, 0], [re, -.4], [st + 1, .7]], .6), trist: tr, blikk: [kv(t, [[0, .2], [mis, .8], [ing, 0], [re, 0], [st + 1, .7]], .5), bland(.7 * ned, -.8, ute)], glad: ute * .9, hender: [[-90, bland(-250, -330, hold)], [bland(80, 128, hold), bland(-250, -322, hold)]], over: 1 });
    person('far', 1180, 1250, 1.22, t, { halv: 1, snu: kv(t, [[0, -.2], [mis, -.8], [galt, 0], [re, .1], [st, 0], [un - .3, -.2]], .6) + nei, trist: Math.max(tr * .8, myk(un - .4, un + .2, t)), bryn: opp * .8, blikk: [0, bland(.8 * ned, 0, opp) + .9 * skr - .8 * ute], glad: ute * .8, aapen: 0, nikk: .06 * skr, hender: [[bland(-76, -118 + 26 * sin(t * 9) * skr * px, skr), bland(-240, -236, skr)], [84, -240]], over: 1, hold: (i, h, f) => { if (f && !i && skr > .3) I(h[0] - 6, h[1] + 20, 1, -.5, () => { p.s('M0,40 L22,-66', C.blekk, 11, 3); }); } });
    person('gutt', 990, 1130, 1.2, t, { halv: 1, snu: bland(.1, -.7, hold), trist: tr * .9, blikk: [0, bland(.4, -.8, ute)], glad: ute, hender: [[-70, -240], [70, -240]] });
    // klippelinja rundt barna
    const kl = klem((t - mis) / 1.6) * (1 - myk(ing - .1, ing + .5, t)); klippelinje('M470,900 C440,700 470,560 600,552 C740,560 750,700 740,900', kl, C.hvit, 1050, 7); klippelinje('M872,900 C850,700 880,566 990,558 C1110,566 1130,700 1108,900', kl, C.hvit, 1050, 7);
    if (kl > .05) saks(bland(430, 742, myk(mis + .2, mis + 1.5, t)), 880 - 330 * sin(PI * myk(mis + .2, mis + 1.5, t)), .72 * myk(0, .2, kl), bland(.1, PI - .2, myk(mis + .2, mis + 1.5, t)), .5 + .5 * sin(t * 9)); g.restore();
    // pulten
    p.m('M-60,846 L1980,846 L2100,1300 L-180,1300Z', C.tre, 'plank', 16); p.s('M-60,848 H1980', '#c39a6c', 10, 0);
    const vi = inn(t, va, .5), hi = inn(t, ha, .5), bo = 1 - myk(st, st + .6, t); kopp(1420, 930 + 200 * (1 - bo), 1.15 * vi * bo); visp(1540, 930 + 200 * (1 - bo), 1.05 * vi * bo, .5); kniv(1650, 936 + 200 * (1 - bo), 1.1 * hi * bo, -.6);
    const hu = [[O(3, 'hus') - .2, 260], [O(3, 'arbeid') - .2, 420], [O(3, 'mat') - .1, 580]]; X.hus(hu[0][1], 990, .82 * inn(t, hu[0][0], .5)); I(hu[1][1], 975, inn(t, hu[1][0], .5), .3, () => { p.s('M0,20 V-120', C.tre2, 13, 4); p.f('M-32,10 L32,10 L26,72 Q0,92 -26,72Z', C.stat3, 6); p.s('M-18,-122 H18', C.tre2, 12, 3); }); I(hu[2][1], 960, inn(t, hu[2][0], .5), 0, () => { p.m('M-84,22 C-96,-44 96,-44 84,22 C70,40 -70,40 -84,22Z', '#c08a4a', 'fiber', 7); for (const k of [-40, 0, 40]) p.s(`M${k - 8},-20 q14,8 10,26`, '#e7c48c', 7, 0); });
    // kontrakten og statens hender
    const k = myk(kn, kn + .9, t); I(960, bland(1330, 948, k), 1, -.015, () => kontrakt(klem((t - un - .5) / 1.3))); const hx = myk(kn + 1.2, kn + 2, t); if (hx < 1) { X.hand(700, bland(1420, 1010, k) + 420 * hx, .72, .3); X.hand(1240, bland(1420, 1010, k) + 420 * hx, .72, -.3); }
}
function kontrakt(sign) { X.ark(0, 0, 1, 0, 470, 250, () => { p.t('KONTRAKT', 0, -66, 48, C.blekk, 'Slab', 'center', 3); X.linjer(-190, -32, 380, 4, 24); p.s('M10,94 H200', C.blekk, 3, 0); if (sign > 0) { g.save(); g.beginPath(); g.rect(0, 40, 210 * sign, 80); g.clip(); p.s('M24,88 C34,44 52,48 44,86 C60,56 72,60 72,84 C84,52 100,64 96,86 C116,60 124,66 126,84 Q150,64 190,78', C.bla2, 5, 0); g.restore(); } }, C.stat === 0 ? C.hvit : '#e8ebec', 'skjema'); }
/** Den underskrevne kontrakten vokser til den dekker alt, og blir til arket kartet ligger på */
export function kontraktskift(t, u, gml) {
    const e = myk(0, 1, u), z = Math.exp(Math.log(5.2) * e); g.save(); g.translate(960, 540); const q = 1 + .5 * e; g.scale(q, q); g.translate(-960, -540 - 300 * e); gml(); g.restore();
    const cx = 960, cy = bland(948, 540, e); I(cx, cy, z, -.015 * (1 - e), () => { p.f(boks(-235, -125, 470, 250, 3), '#e8ebec', 9 / z * 3); al(1 - myk(.35, .8, u), () => kontrakt(1)); }); al(myk(.5, 1, u), () => kart(t));
}
// ---------- kartet ----------
const FEM = [['kven', 930, 'Kvener', 'kvener'], ['skog', 1120, 'Skogfinner', 'skogfinner'], ['kv1', 1310, 'Romanifolk', 'romanifolk'], ['romk', 1500, 'Rom', 'rom'], ['jode', 1690, 'Jøder', 'jøder']], FL = { kven: C.bla2, skog: C.mose2, kv1: C.rust, romk: C.tegl, jode: '#5a6188' };
export function kart(t, z = 0) {
    ground('#dfe3e4'); monster('skjema', -200, -200, 2320, 1500); const rf = S(4), la = O(4, 'land') - .3, ett = O(4, 'ett') - .3, spr = O(4, 'språk') - .4, men = S(5), sa = O(5, 'samene') - .3, fem = O(5, 'fem') - .2, le = O(5, 'lenge') - .3, na = FEM.map((f) => O(6, f[3]) - .25), lik = O(6, 'bli') - .5, sl = O(6, 'slippe') - .7;
    I(40, 20, 1, 0, () => { p.m(boks(0, 0, 800, 1010, 4), '#a9c2c4', 'fiber', 12); g.save(); g.clip(boks(0, 0, 800, 1010, 4)); g.translate(-70, -6); X.kart(); const S_ = KART.S;
        // hvert folk får sin farge på kartet
        const flekk = (q, x, y, a, b, r, f, mo) => { if (q > .01) { g.save(); g.clip(new Path2D(KART.norge)); p.m(rund(x, y, a * q, b * q, r), f, mo, 5); g.restore(); } }; flekk(inn(t, na[0]), 690, 250, 190, 90, -.2, C.bla, 'strikk'); flekk(inn(t, na[1]), 385, 730, 34, 120, .1, C.mose, 'never'); const vk = klem((t - na[2]) / .9); if (vk > 0) { g.save(); g.setLineDash([16, 13, 1]); const V = [S_.oslo, [290, 790], [220, 760], S_.bergen, [240, 640], S_.svanviken, S_.trondheim, [350, 660], S_.oslo], N = 1 + vk * (V.length - 1); let d = 'M' + V[0]; for (let i = 1; i < N; i++) d += 'L' + V[i]; g.setLineDash([14, 14]); p.s(d, C.rust, 9, 2); g.restore(); }
        for (const [q, x, y, f] of [[na[3], 330, 744, C.tegl], [na[4], 356, 757, '#5a6188']]) p.f(rund(x, y, 13 * inn(t, q)), f, 4); g.restore();
        const fl = inn(t, la, .7) - ut(t, men, .5); if (t < men + .5) X.flagg(250, 380, 210, t, 1.1 * fl); });
    X.kalender(1640, 170, .95 * (inn(t, S(4) + 1.9) - ut(t, men)), '1800-tallet', .03);
    const kj = inn(t, rf, .7) - ut(t, ett - .3); if (kj > .01 && t < ett + .4) X.kjerre(bland(1000, 1180, klem((t - rf) / 5)), 930, 1.15 * kj, t, 1, { last: () => { g.save(); g.beginPath(); g.rect(-300, -700, 600, 600); g.clip(); person('far', -60, 110, .6, t, { skygge: 0, snu: .7 }); person('mor', 22, 112, .58, t, { skygge: 0, snu: .7 }); g.restore(); p.m('M-130,-170 L90,-170 L74,-84 L-112,-84Z', C.rust, 'plank', 3); } });
    const fa = ut(t, men - .1, .8), k = klem((t - ett) / 1.7); if (k > 0 && fa < 1) { g.save(); g.translate(0, fa * 900); X.lenke(945, 950, 1.0, 5, k); g.restore(); saks(945 + 188 * 5 * k, 840, .9 * (1 - myk(.93, 1, k)), 1.45, .5 + .5 * sin(t * 10)); for (let i = 0; i < 5; i++) { const q = inn(t, spr + i * .07, .4) * (1 - fa); boble(960 + i * 188, 560, 170, 92, 945 + i * 188, 728, q, 'norsk', '#eef0f1', 46); } }
    // samen og de fem
    const si = inn(t, sa, .7); if (t > sa) { const bort = myk(fem - .2, fem + .6, t); al(1, () => { person('same', bland(1330, 640, bort), bland(950, 440, bort), bland(.98, .42, bort) * si, t, { snu: bland(-.2, .5, bort), glad: .5, hender: [[-90, -240], [bland(120, 80, bort), bland(-440, -250, bort)]] }); skilt(bland(1330, 640, bort), bland(220, 466, bort), bland(1, .62, bort) * si, 'Samer: urfolk', C.krem, C.blekk, 60); }); }
    const gr = myk(lik, lik + .9, t); FEM.forEach(([w, x, navn], i) => { const q = inn(t, fem + i * .13, .6); if (t < fem) return; const h = mel(t, na[i], na[i] + .9, .25), vei = i > 2 ? myk(sl, sl + 1, t) : 0; person(w, x + vei * 50 * (i - 2.4), 960 + (1 - q) * 640, .86, t, { snu: kv(t, [[0, i < 2 ? .4 : -.4], [na[0] - .3, 0], [lik, i < 3 ? 0 : -.5], [sl, i < 3 ? .5 : 0]], .5), gra: i < 3 ? gr : 0, glad: .5 - gr * .5 - vei, trist: Math.max(i < 3 ? gr : 0, vei), hender: [undefined, [bland(68, 104, h), bland(-243, -520, h)]].map((a) => a ?? [-68, -243]), hopp: 26 * h, blikk: t > le - .3 && t < na[0] ? [0, -.4] : undefined }); const sk = inn(t, na[i], .5); if (sk > 0) skilt(x + vei * 50 * (i - 2.4), 1000 + (i % 2) * 48, sk * .74, navn, FL[w], C.hvit, 46, 0); });
    const nm = paa(t, O(5, 'nasjonale') - .3, 1e9) - 0; skilt(1310, 130, inn(t, O(5, 'nasjonale') - .3) * 1.1, 'Nasjonale minoriteter', C.oker, C.blekk, 62); X.kalender(0, 0, 0, '');
    // arket som gjør alle like, og bommen
    if (gr > 0 && gr < 1) X.ark(bland(500, 1120, myk(lik - .2, lik + .9, t)), 1700 - 900 * mel(t, lik - .2, lik + .5, .4), 1, 0, 0, 0); const bm = inn(t, sl, .7); if (bm > .01) { p.f(boks(1409, 960 - 560 * bm, 24, 560 * bm, 4), C.stat4, 8); I(1421, 440, bm * .72, 0, () => { p.f(rund(0, 0, 62), C.stat4, 8); p.s('M-32,0 H32', C.hvit, 17, 0); }); }
}
/** Kameraet går ned i kartet til Finnskogen, og skogen vokser opp */
export function kartskift(t, u) {
    const e = myk(0, .8, u), z = Math.exp(Math.log(7) * e), [fx, fy] = [40 - 70 + 395, 20 - 6 + 730]; g.save(); g.translate(bland(fx, 960, e), bland(fy, 540, e)); g.scale(z, z); g.translate(-fx, -fy); kart(t); g.restore(); al(myk(.45, .8, u), () => { g.fillStyle = '#dcd9bd'; g.fillRect(0, 0, W, H); }); skog(t, myk(.35, 1, u));
}
// ---------- Finnskogen ----------
export function skog(t, opp = 1) {
    const ho = O(7, 'hogg') - .4, br = O(7, 'brente') - .3, sa = O(7, 'sådde') - .3, ru = O(7, 'rug') - .1, o = (k) => (1 - myk(k * .5, k * .5 + .5, opp)) * 900, ild = mel(t, br, sa + .3, .5), aske = myk(br + .3, br + 1.1, t);
    al(opp < 1 ? myk(.3, .7, opp) : 1, () => { g.fillStyle = '#dcd9bd'; g.fillRect(-200, -200, W + 400, H + 400); monster('fiber', -200, -200, 2400, 1500); X.sol(1500, 210, 62); X.sky(420 + t * 7 % 200, 170, .8); X.sky(1000 + t * 5 % 200, 110, .6); });
    g.save(); g.translate(0, o(0)); X.L && lagk(X.L.aas1, '#93a68c'); for (let i = 0; i < 15; i++) X.gran(-40 + i * 142, 640 + 26 * sin(i * 2.3), .52 + .07 * sin(i * 5), '#7b927c'); g.restore();
    g.save(); g.translate(0, o(.4)); lagk(X.L.aas2, '#708a68'); for (const [x, y, s] of [[60, 800, .95], [230, 780, .8], [1700, 790, .92], [1870, 812, 1.05], [380, 770, .66], [1560, 776, .7]]) X.gran(x, y, s, C.gran, .012 * sin(t * 1.2 + x)); X.royk(1180, 830, t, Math.max(ild, .45 * mel(t, sa, ru + 1)), '#a39d96'); g.restore();
    g.save(); g.translate(0, o(.8)); lagk(X.L.bakke, blandf('#8c9a62', '#4b423f', aske)); // falne graner
    const fall = (x, i) => { const a = ho + i * .32, r = myk(a, a + .75, t) ** 2 * 1.5, v = 1 - myk(br + .5, br + 1.1, t); if (v > .01) X.gran(x, 880 + 26 * (r / 1.5), .8 * (v < 1 ? .4 + .6 * v : 1), blandf(C.gran, '#3a302e', 1 - v), r); p.f(boks(x - 14, 862, 28, 26, 3), C.tre2, 3); }; fall(840, 1); fall(1060, 0); fall(1270, 2);
    if (ild > .02) for (let i = 0; i < 9; i++) X.flamme(820 + i * 88, 905 + 14 * sin(i * 3), (1.05 + .3 * sin(i * 1.7)) * ild, t, i * 1.9);
    for (let i = 0; i < 26; i++) { const x = 740 + i * 36, a = ru + (i % 9) * .1; const k = myk(a, a + 1.5, t); if (k > .01) X.rug(x, 950 + 34 * ((i * 7) % 3), 1.1, k, t, i); }
    const sv = t > ho - .6 && t < br ? Math.max(0, sin((t - ho) * 5)) : 0; person('skog', 560, 950, .98, t, { snu: .7, blikk: [.8, .1], hender: t < br ? [[bland(20, -20, sv), bland(-300, -400, sv)], [bland(120, 40, sv), bland(-310, -540, sv)]] : [[-68, -243], [60, -250]], over: 1, glad: .3 + myk(ru, ru + 1, t) * .7, hold: (i, h, f) => { if (i && !f && t < br + .4) I(h[0], h[1], 1, bland(1.0, -.4, sv), () => { p.s('M0,60 V-150', C.tre, 13, 4); p.f('M-4,-150 L58,-168 Q70,-130 56,-96 L-4,-114Z', '#aeb7bd', 5); }); } });
    const go = kv(t, [[0, 2150], [br + .6, 1620]], 1.6), kast = t > sa && t < ru + 1.2 ? .5 + .5 * sin((t - sa) * 5.5) : 0, G = klem(Math.abs(kv(t + .05, [[0, 2150], [br + .6, 1620]], 1.6) - go) / 8); person('skogk', go, 960, .95, t, { snu: -.7, blikk: [-.8, .1], glad: .5, ...(G > .02 ? gange(t, 0, G) : {}), hender: [[bland(-70, -190, kast), bland(-280, -360, kast)], [60, -290]], over: 1, hold: (i, h, f) => { if (i && f) p.m('M10,-330 L110,-330 C122,-270 100,-236 60,-236 C20,-236 0,-270 10,-330Z', '#cdb58a', 'fiber', 5); } });
    if (t > sa && t < ru + 1.6) for (let i = 0; i < 24; i++) { const c = 1.14, u = ((t - sa) / c + i / 24) % 1, a = t - u * c; if (a < sa || a > ru + 1) continue; p.f(rund(go - 175 - 470 * u * (.4 + .6 * ((i * 7 % 11) / 11)), 620 + 330 * u * u - 90 * u, 5.5, 4), '#8f6a34', 1); }
    X.stolpe(300, 960, 1.05 * inn(t, S(7) + 1.0, .6), 'Finnskogen', -.02); X.kalender(1130, 190, .95 * inn(t, O(7, '1600tallet') - .3), '1600-tallet', .02); g.restore();
}
const lagk = ([a, b], f) => { p.f(a, '#fffaf0', 11); p.m(b, f, 'fiber', 0); };
