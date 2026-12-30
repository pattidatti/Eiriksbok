// Folkene i potettrykk. En voksen er 410 høy med føttene i (0,0). person(hvem, x, y, s, t, valg)
import { st, i, g, klem, sin, cos, PI, abs, max, rund, blunk, hypot, KREM, P, bland } from './verktoy.js';
const HUD = { a: ['#e9b48d', '#c9805f'], b: ['#dca37b', '#b46f51'], c: ['#f0c3a0', '#d08d6d'], g: ['#dfb79a', '#b08470'] };
/** Hvor skarpt et stempel må lages for å bli tegnet i størrelse s her. */
export const RES = (s) => { const m = g.getTransform(), k = hypot(m.a, m.b) * s; return k > 2.2 ? 3 : k > 1.45 ? 2.2 : k > .95 ? 1.45 : k > .6 ? .95 : k > .3 ? .6 : .35; };
const HAAR = { brun: ['#4d2f25', '#33201c'], rod: ['#a5482a', '#74301f'], svart: ['#2b2430', '#1c1722'], graa: ['#a9a49a', '#7d7871'], lys: ['#c48a45', '#96642f'], hvit: ['#ddd6c6', '#aaa394'] };
/** type: mann, dame. b: bredde. hs: hodeskala. h: høyde. */
export const F = {
    far: { type: 'mann', hud: 'a', haar: 'rod', form: 'kantet', skjegg: 'kinn', jakke: ['#6b5a3e', '#453a2b'], lapp: 1, vest: '#a96f22', bukse: ['#54503f', '#38362d'], stromp: '#8d8a84', sko: '#33211d', hatt: 'filt', b: 1.04 },
    mor: { type: 'dame', hud: 'c', haar: 'brun', form: 'oval', liv: ['#33588c', '#223e68'], skjort: ['#b5482c', '#7f2d22'], forkle: '#e6d9bd', sjal: ['#5d7f7a', '#3f5d5b'], b: .98 },
    jente: { type: 'dame', hud: 'c', haar: 'rod', form: 'barn', liv: ['#d99a2e', '#a96f22'], skjort: ['#5b7f8c', '#3c5d6a'], b: .92, hs: 1.4, flette: 1, h: .66 },
    gutt: { type: 'mann', hud: 'a', haar: 'brun', form: 'barn', jakke: ['#8a9a6a', '#63724c'], vest: 0, bukse: ['#6b4630', '#4a2f24'], b: .9, hs: 1.45, h: .56 },
    bestemor: { type: 'dame', hud: 'g', haar: 'hvit', form: 'gammel', liv: ['#5b4058', '#3d2b3e'], skjort: ['#5b4058', '#3d2b3e'], forkle: '#b9b09c', sjal: ['#4f5863', '#363d47'], hodesjal: 1, b: 1.02, h: .92 },
    bestefar: { type: 'mann', hud: 'g', haar: 'hvit', form: 'gammel', skjegg: 'full', jakke: ['#4f5863', '#363d47'], vest: '#77808a', bukse: ['#54503f', '#38362d'], stromp: '#b9b09c', sko: '#33211d', b: .96, h: .95 },
    nabo: { type: 'mann', hud: 'b', haar: 'svart', form: 'smal', jakke: ['#3f6158', '#2a433d'], vest: '#c9b37a', bukse: ['#6b4630', '#4a2f24'], stromp: '#c9bda0', sko: '#33211d', hatt: 'lue', b: .9, h: 1.03 },
    nabo2: { type: 'mann', hud: 'c', haar: 'lys', form: 'rund', jakke: ['#8f5a3a', '#653d28'], vest: 0, bukse: ['#4f5863', '#363d47'], stromp: '#8d8a84', b: 1.14, h: .95 },
    enke: { type: 'dame', hud: 'b', haar: 'svart', form: 'smal', liv: ['#6d4a68', '#4a3147'], skjort: ['#54503f', '#38362d'], sjal: ['#8a4a3a', '#5f3028'], hodesjal: 1, b: .9, h: 1.0 },
    kone: { type: 'dame', hud: 'a', haar: 'lys', form: 'rund', liv: ['#5b8a3c', '#3d6a33'], skjort: ['#6b4630', '#4a2f24'], forkle: '#d8c9a4', b: 1.08, h: .95 },
    herre: { type: 'mann', hud: 'c', haar: 'graa', form: 'rund', skjegg: 'kinn', jakke: ['#7f2d22', '#571d1b'], vest: '#e3b04b', bukse: ['#d8c9a4', '#b3a27a'], sko: '#231d29', hatt: 'flosshatt', hals: 1, stovel: 1, b: 1.2, h: 1.02 },
    peel: { type: 'mann', hud: 'c', haar: 'rod', form: 'oval', skjegg: 'kinn', jakke: ['#223e68', '#172a49'], vest: '#e6d9bd', bukse: ['#77808a', '#545c66'], sko: '#231d29', hals: 1, b: 1.04, h: 1.04 },
    russell: { type: 'mann', hud: 'c', haar: 'svart', form: 'smal', skjegg: 'kinn', jakke: ['#2b2430', '#1a1620'], vest: '#7f2d22', bukse: ['#54503f', '#38362d'], sko: '#231d29', hals: 1, b: .92, h: .93 },
    min1: { type: 'mann', hud: 'a', haar: 'graa', form: 'gammel', skjegg: 'kinn', jakke: ['#3d6a33', '#28492b'], vest: '#e3b04b', bukse: ['#77808a', '#545c66'], sko: '#231d29', hals: 1, b: 1.1 },
    min2: { type: 'mann', hud: 'c', haar: 'brun', form: 'rund', jakke: ['#6d4a68', '#4a3147'], vest: '#e6d9bd', bukse: ['#4f5863', '#363d47'], sko: '#231d29', hals: 1, b: 1.16, h: .96 },
    vakt: { type: 'mann', hud: 'b', haar: 'brun', form: 'kantet', skjegg: 'bart', jakke: ['#33588c', '#223e68'], vest: 0, bukse: ['#2b2430', '#1a1620'], sko: '#231d29', hatt: 'flosshatt', stovel: 1, b: 1.1, h: 1.04 },
    sjomann: { type: 'mann', hud: 'b', haar: 'lys', form: 'kantet', skjegg: 'full', jakke: ['#223e68', '#172a49'], vest: 0, bukse: ['#e6d9bd', '#b9ab88'], sko: '#231d29', hatt: 'lue', b: 1.1 },
    kokk: { type: 'dame', hud: 'c', haar: 'graa', form: 'rund', liv: ['#77808a', '#545c66'], skjort: ['#4f5863', '#363d47'], forkle: '#f3e8d0', kappe: 1, b: 1.12 },
};
Object.assign(F, {
    nabo3: { ...F.nabo, haar: 'graa', form: 'kantet', skjegg: 'full', jakke: ['#6d4a68', '#4a3147'], hatt: undefined, b: 1.06, h: .99 }, nabo4: { ...F.nabo2, haar: 'brun', form: 'oval', jakke: ['#5d7f7a', '#3f5d5b'], hatt: 'filt', b: .98, h: 1.02 },
    enke2: { ...F.enke, haar: 'rod', form: 'oval', hud: 'c', liv: ['#3f6158', '#2a433d'], skjort: ['#8f5a3a', '#653d28'], sjal: ['#c9a25a', '#94733a'], b: 1 }, kone2: { ...F.kone, haar: 'svart', form: 'oval', liv: ['#8a4a3a', '#5f3028'], skjort: ['#4f5863', '#363d47'], b: .94, h: .98 },
    jente2: { ...F.jente, haar: 'lys', hud: 'a', liv: ['#5d7f7a', '#3f5d5b'], skjort: ['#8a4a3a', '#5f3028'], h: .6 }, gutt2: { ...F.gutt, haar: 'svart', hud: 'b', jakke: ['#4f5863', '#363d47'], h: .62 } });
const HODE = { oval: 'M-38,-14 C-40,-48 -20,-62 2,-62 C28,-62 42,-44 41,-14 C41,14 30,46 4,50 C-20,50 -36,18 -38,-14Z', kantet: 'M-40,-16 C-42,-48 -22,-62 2,-62 C30,-62 44,-44 43,-14 L41,20 C38,38 24,52 6,52 C-14,52 -32,36 -36,18Z', rund: 'M-44,-10 C-46,-46 -24,-61 2,-61 C32,-61 47,-42 47,-10 C47,22 32,49 4,49 C-24,49 -42,22 -44,-10Z', smal: 'M-34,-18 C-36,-50 -18,-64 2,-64 C26,-64 38,-46 37,-16 C37,18 24,54 4,56 C-14,56 -32,18 -34,-18Z', barn: 'M-42,-8 C-44,-44 -24,-58 2,-58 C30,-58 45,-40 45,-8 C45,22 28,44 4,45 C-22,45 -40,22 -42,-8Z', gammel: 'M-38,-16 C-40,-50 -20,-62 2,-62 C28,-62 42,-46 41,-16 C40,-2 36,10 35,20 C33,40 20,54 5,54 C-10,54 -26,42 -30,22 C-34,10 -37,-2 -38,-16Z' };
/** Ansiktet. v: 0 rett fram, 1 trekvart mot høyre. blikk [-1..1], bryn, munn, tynn (0 eller 1). */
function hode(L, k, o) {
    const [h, m] = HUD[k.hud], [hr, hm] = HAAR[k.haar], v = o.v, dx = v * 13, old = k.form === 'gammel', barn = k.form === 'barn', dame = k.type === 'dame';
    if (k.hodesjal) L.f('M-54,60 C-66,10 -62,-56 -20,-74 C24,-86 58,-50 54,0 C54,30 60,50 58,66 C20,80 -30,80 -54,60Z', k.sjal[1]);
    else if (dame) L.f(k.flette ? 'M-48,14 C-62,-46 -24,-76 6,-72 C40,-70 56,-36 48,12 C44,26 -40,30 -48,14Z' : 'M-46,16 C-58,-44 -26,-74 4,-72 C38,-70 52,-38 46,8 C30,34 -30,40 -46,16Z', hr, { sk: [7, 5, hm] });
    L.f('M-15,30 L16,30 L18,74 C6,82 -8,82 -18,74Z', m); // hals
    if (!dame && v > .3) L.f(rund(-32 + dx * .3, 2, 8, 12), h, { sk: [2, 2, m] });
    L.f(HODE[k.form], h, { sk: [v ? 9 : 7, 5, m], ru: 2.4, hull: .25, mork: .3, lys: .35 });
    if (o.tynn) { L.f('M-30,10 C-24,16 -18,26 -14,40 C-24,34 -30,24 -30,10Z', m, { kant: 0, a: .75 }); L.f(`M${34 + dx * .3},8 C30,16 26,26 22,38 C32,32 36,20 ${34 + dx * .3},8Z`, m, { kant: 0, a: .75 }); }
    else if (!old) { L.f(rund(-19 + dx, 17, barn ? 9 : 8, 6), '#d8684a', { kant: 0, ru: 0, a: barn ? .5 : .32 }); L.f(rund(22 + dx * .8, 17, barn ? 8 : 7, 6), '#d8684a', { kant: 0, ru: 0, a: barn ? .5 : .32 }); }
    const ey = barn ? 1 : -4, d = barn ? 18 : 16.5, bl = o.blikk * 3.2, by = o.blikkY * 2.2;
    for (const [q, sx] of [[-1, v ? .94 : 1], [1, v ? .8 : 1]]) { const x = 1.5 + dx + q * d * (v ? .9 : 1), rx = (barn ? 8 : 7.4) * sx, ry = barn ? 7.4 : o.redd ? 7 : 5.4;
        if (o.tynn || old) L.f(rund(x, ey + 3, rx + 3.5, ry + 4), m, { kant: 0, ru: 0, a: .55 });
        if (o.lukket) L.k(P(`M${x - rx},${ey + 1} Q${x},${ey + 6} ${x + rx},${ey + 1}`), 3.2, '#2a1a20');
        else L.fri((c) => { const e = rund(x, ey, rx, ry); c.fillStyle = '#fbf3e2'; c.fill(e); c.save(); c.clip(e); c.fillStyle = '#2a1a20'; c.fill(rund(x + bl, ey + by, barn ? 5.2 : 4.3)); c.fillStyle = '#fbf3e2'; c.fill(rund(x + bl + 1.5, ey + by - 1.8, 1.3)); c.restore(); c.strokeStyle = '#2a1a20'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(P(`M${x - rx - 1},${ey + 1} Q${x},${ey - ry * 2 + 1} ${x + rx + 1},${ey}`)); });
        const ib = { trist: 5, redd: 4, sint: -5, rolig: 0 }[o.bryn] ?? 0, yb = ey - (barn ? 15 : 14) - (o.bryn === 'redd' ? 4 : 0) + (o.bryn === 'sint' ? 3 : 0); L.k(P(`M${x - q * 9},${yb - ib} Q${x},${yb - 3} ${x + q * 9},${yb + ib * .8}`), barn || dame ? 3.4 : 5, old ? '#8f887c' : hm); }
    L.k(v ? P(`M${dx + 5},${ey + 4} L${dx + 13},${barn ? 12 : 14} Q${dx + 9},${barn ? 16 : 19} ${dx + 2},${barn ? 15 : 18}`) : P(`M0,${ey + 5} L-3,${barn ? 11 : 14} Q1,${barn ? 15 : 18} 6,${barn ? 12 : 15}`), barn ? 2.6 : 3.4, m);
    const mx = 2 + dx * .95, my = barn ? 26 : 31;
    if (o.munn === 'aapen') L.fri((c) => { c.fillStyle = '#5a1f22'; c.fill(rund(mx, my + 1, 6.5, 7)); c.fillStyle = '#c9675a'; c.fill(rund(mx, my + 5, 4, 2.4)); });
    else if (o.munn === 'snakk') L.fri((c) => { c.fillStyle = '#5a1f22'; c.fill(rund(mx, my, 7.5, 3.6)); });
    else L.k(P(o.munn === 'trist' ? `M${mx - 9},${my + 4} Q${mx},${my - 3} ${mx + 9},${my + 4}` : o.munn === 'smil' ? `M${mx - 10},${my - 2} Q${mx},${my + 8} ${mx + 10},${my - 2}` : `M${mx - 8},${my} Q${mx},${my + 1.5} ${mx + 8},${my}`), 3.2, '#7a2c2a');
    if (old) L.k(P(`M${dx - 20},22 Q${dx - 17},30 ${dx - 19},36 M${dx + 24},22 Q${dx + 22},30 ${dx + 23},35 M${dx - 12},-34 Q${dx + 2},-38 ${dx + 16},-34`), 2, m);
    if (k.skjegg === 'full') L.f(P(`M-37,4 C-36,22 -30,34 -18,32 C-8,24 ${mx - 8},22 ${mx},22 C${mx + 10},22 24,26 34,28 L41,2 C46,40 30,76 6,78 C-22,78 -40,40 -37,4Z M${mx - 9},${my} Q${mx},${my - 5} ${mx + 9},${my} Q${mx},${my + 6} ${mx - 9},${my}Z`), hr, { sk: [6, 4, hm] });
    if (k.skjegg === 'bart') L.f(P(`M${mx - 17},27 Q${mx - 6},17 ${mx},21 Q${mx + 6},17 ${mx + 17},27 Q${mx + 5},27 ${mx},25 Q${mx - 5},27 ${mx - 17},27Z`), hr);
    if (k.skjegg === 'kinn') { L.f('M-41,-22 L-26,-22 C-26,0 -27,16 -18,34 C-32,32 -42,8 -41,-22Z', hr); L.f('M43,-22 L36,-22 C37,0 36,16 29,34 C40,30 45,8 43,-22Z', hr); }
    if (k.hodesjal) { L.f('M-40,-14 C-38,-44 -16,-54 4,-54 C26,-54 40,-42 42,-16 C30,-40 -20,-44 -40,-14Z', hr); L.f('M-56,62 C-68,8 -62,-58 -18,-76 C28,-88 62,-50 56,2 C56,30 62,48 60,64 C52,60 48,46 46,20 C48,-30 28,-54 2,-54 C-26,-54 -42,-28 -38,12 C-34,40 -30,58 -56,62Z', k.sjal[0], { sk: [6, 6, k.sjal[1]] }); L.k('M-50,20 C-54,-24 -40,-60 -6,-68', 2.4); }
    else if (dame) { L.f('M-42,6 C-50,-40 -26,-70 4,-68 C36,-66 50,-38 44,4 C42,-16 36,-28 24,-36 C6,-30 -24,-28 -32,-20 C-38,-12 -40,-4 -42,6Z', hr, { sk: [5, 4, hm] }); L.k('M-30,-34 C-14,-52 14,-56 30,-46', 2, hm); }
    else if (old && !k.hatt) L.f('M-40,4 C-50,-30 -42,-48 -30,-54 C-34,-36 -34,-18 -34,-4Z M42,2 C50,-30 44,-46 34,-54 C38,-36 38,-18 38,-4Z', hr);
    else L.f(k.form === 'smal' ? 'M-38,2 C-50,-44 -24,-76 8,-74 C36,-72 46,-46 42,-6 C38,-24 32,-34 18,-44 C2,-36 -20,-36 -32,-26 C-34,-14 -36,-6 -38,2Z' : 'M-41,0 C-54,-40 -30,-72 -4,-70 C10,-80 46,-66 46,-34 C47,-22 45,-12 43,-4 C40,-22 34,-32 26,-36 C10,-28 -6,-44 -18,-36 C-30,-28 -34,-14 -41,0Z', hr, { sk: [5, 4, hm] });
    if (k.kappe) L.f('M-50,-6 C-58,-54 -30,-84 4,-82 C40,-80 58,-50 50,-6 C42,-36 20,-46 2,-46 C-20,-46 -40,-34 -50,-6Z', KREM, { sk: [6, 6, '#cbbd9d'] });
    if (k.hatt && !o.utenHatt) hatt(L, k);
}
export function hatt(L, k) {
    if (k.hatt === 'filt') { L.f('M-34,-40 C-36,-74 -30,-104 -20,-108 C-2,-100 14,-114 30,-104 C36,-86 36,-62 38,-40Z', '#54503f', { sk: [8, 4, '#38362d'] }); L.f('M-66,-34 C-40,-50 40,-52 70,-38 C52,-26 -40,-22 -66,-34Z', '#54503f', { sk: [0, 6, '#38362d'] }); L.k('M-34,-52 C-10,-56 16,-56 37,-52', 4, '#a96f22'); }
    if (k.hatt === 'flosshatt') { L.f('M-38,-42 C-34,-84 -38,-124 -42,-138 C-12,-146 20,-146 48,-138 C42,-116 40,-84 42,-42Z', '#231d29', { sk: [9, 4, '#120e17'] }); L.f('M-66,-38 C-40,-50 44,-52 72,-40 C50,-28 -44,-26 -66,-38Z', '#231d29'); L.k('M-36,-58 C-8,-63 18,-63 41,-58', 5, '#77808a'); L.k('M-26,-128 C-24,-108 -24,-90 -25,-74', 2.4, '#77808a'); }
    if (k.hatt === 'lue') { L.f('M-46,-30 C-54,-66 -22,-86 6,-84 C40,-82 56,-60 50,-30 C22,-42 -20,-42 -46,-30Z', '#6b4630', { sk: [7, 6, '#4a2f24'] }); L.f('M18,-46 C40,-48 62,-40 68,-28 C50,-30 34,-32 16,-34Z', '#4a2f24'); }
}
const kropp = {
    mann(L, k) { const [j, m] = k.jakke;
        L.f('M-46,-136 C-60,-128 -62,-100 -58,-60 L-54,34 C-58,60 -60,70 -58,82 C-30,90 30,90 58,80 C58,60 54,50 54,30 L58,-60 C62,-100 60,-128 46,-136 C20,-146 -20,-146 -46,-136Z', j, { sk: [12, 0, m] });
        if (k.vest !== 0) { L.f('M-16,-138 L20,-138 L26,-40 L20,16 L-14,16 L-20,-40Z', k.vest, { ru: 2 }); L.f('M-13,-140 L17,-140 L2,-92Z', KREM, { ru: 2 }); L.k('M-16,-138 C-26,-100 -26,-50 -14,16 M20,-138 C30,-100 30,-50 20,16', 3); L.fri((c) => { c.fillStyle = '#33211d'; for (const y of [-70, -42, -14]) c.fill(rund(3, y, 3.6)); }); }
        else { L.f('M-12,-142 L16,-142 L3,-104Z', KREM, { ru: 2 }); L.k('M3,-104 L4,70', 3); L.fri((c) => { c.fillStyle = KREM; for (const y of [-80, -46, -12]) c.fill(rund(11, y, 3.6)); }); }
        if (k.hals) { L.f('M-20,-150 C-8,-142 14,-142 24,-150 L22,-126 C10,-120 -6,-120 -18,-126Z', KREM, { ru: 2 }); L.f('M-3,-130 L10,-130 L16,-104 L4,-96 L-8,-104Z', KREM, { ru: 2, sk: [4, 0, '#cbbd9d'] }); }
        L.k('M-44,-20 L-28,-17 M34,-17 L48,-20', 3); if (k.lapp) { L.f('M-52,10 L-32,8 L-30,34 L-50,36Z', '#a5764a', { ru: 2 }); L.k('M-52,14 l-5,-3 M-41,9 l0,-6 M-31,20 l6,-1 M-40,36 l0,6', 2.4); } },
    dame(L, k) { const [j, m] = k.liv; L.f('M-40,-136 C-54,-126 -52,-96 -44,-60 L-40,2 C-14,10 20,10 42,2 L46,-60 C54,-96 54,-126 40,-136 C16,-146 -18,-146 -40,-136Z', j, { sk: [9, 0, m] }); L.f('M-15,-142 L18,-142 L4,-106Z', KREM, { ru: 2 }); L.k('M4,-104 L5,-8', 2.6); L.k('M-6,-84 L15,-78 M-6,-62 L15,-56 M-6,-40 L15,-34', 2.2); },
    skjort(L, k) { const [j, m] = k.skjort; L.f('M-38,-6 C-16,2 20,2 40,-6 C58,50 70,110 80,166 C50,178 -46,180 -78,166 C-70,110 -58,50 -38,-6Z', j, { sk: [16, 0, m] }); L.k('M-30,30 C-38,80 -44,120 -48,164 M34,30 C42,80 50,120 54,162 M4,40 C4,90 6,130 8,170', 2.6, m); L.k('M-70,150 C-40,162 46,162 74,150', 3); if (k.forkle) { L.f('M-26,-2 C-8,4 14,4 30,-2 C36,46 42,96 44,130 C20,140 -20,140 -40,130 C-38,96 -32,46 -26,-2Z', k.forkle, { sk: [6, 4, '#bcae8c'], ru: 2 }); L.k('M-10,30 L-16,120 M16,30 L22,120', 2, '#bcae8c'); } },
    sjal(L, k) { L.f('M-50,-124 C-30,-150 34,-150 52,-124 C60,-96 56,-66 40,-52 C24,-70 14,-84 3,-100 C-8,-80 -26,-60 -40,-46 C-58,-66 -60,-98 -50,-124Z', k.sjal[0], { sk: [7, 5, k.sjal[1]] }); L.k('M-48,-88 C-34,-76 -30,-66 -28,-60 M50,-90 C40,-80 34,-74 32,-64', 2.6); } };
const lem = (navn, a, b, l, farge, m, r) => st(navn, [-a - 6, -a - 6, a * 2 + 12, l + a + b + 12], (L) => { const p = new Path2D(); p.moveTo(-a, 0); p.arc(0, 0, a, PI, 0); p.lineTo(b, l); p.arc(0, l, b, 0, PI); p.closePath(); L.f(p, farge, { sk: [a * .5, 0, m], ru: 2.4 }); }, r);
const haand = (k, type, r) => { const [h, m] = HUD[k.hud]; st(`hand${k.hud}${type}`, [-22, -14, 46, 46], (L) => { L.f(type === 'grip' ? 'M-11,-6 C-15,8 -12,20 0,21 C13,21 15,8 11,-6Z' : type === 'flat' ? 'M-9,-6 C-13,6 -12,18 -8,26 C-4,31 6,31 9,26 C13,18 13,6 9,-6Z M9,2 C16,4 19,12 17,18 C13,18 10,14 9,12Z' : 'M-9,-6 C-12,6 -11,20 -5,27 C2,31 9,26 11,16 C13,6 12,0 9,-6Z', h, { sk: [4, 2, m], ru: 1.6, hull: .4 }); L.k(type === 'grip' ? 'M-6,12 L-5,19 M1,12 L1,20 M7,11 L6,18' : 'M-3,16 L-2,26 M3,15 L4,26', 1.8, m); }, r); };
/** To ledd: gir vinkelen til overarm og underarm, albuen og hånda. */
const ik = (dx, dy, a, b, side) => { const d = klem(hypot(dx, dy), 12, (a + b) * .998), v = Math.atan2(dy, dx), q = Math.acos(klem((a * a + d * d - b * b) / (2 * a * d), -1, 1)), s = v + q * side, ax = cos(s) * a, ay = sin(s) * a, ex = cos(v) * d, ey = sin(v) * d; return [s - PI / 2, Math.atan2(ey - ay, ex - ax) - PI / 2, ax, ay, ex, ey]; };
/** valg: vend (-1 ser mot venstre), v (0 rett fram, 1 trekvart), l (lener seg framover), ned (hofta senkes), hF/hB: hånd foran/bak [x, y] fra hofta (skuldrene er på y -114), gF/gB hånd: grip, flat eller hvile,
 *  aF/aB: albue (+1 eller -1), tF/tB: noe i hånda, gaa: fase, bryn, munn, blikk, blikkY, nikk, tynn, uten (hatt av), skygge, bein: [[x, y], [x, y]] */
export function person(hvem, x, y, s, t, o = {}) {
    const k = F[hvem], h = k.h ?? 1, r = RES(s * h), f = o.fase ?? (hvem.charCodeAt(0) * .37 + hvem.length * .61) % 3, pust = sin(t * 1.7 + f * 3) * 1.6, dame = k.type === 'dame', ned = o.ned ?? 0, gaar = o.gaa !== undefined, sv = gaar ? sin(o.gaa) : 0, vip = gaar ? abs(cos(o.gaa)) * 6 : 0, hofte = -172 + ned - vip;
    i(x, y, s * h, o.r ?? 0, () => {
        const arm = (foran) => { const si = foran ? 1 : -1, sx = si * 47 * k.b, [j, m] = k.jakke ?? k.liv, mal = (foran ? o.hF : o.hB) ?? (gaar ? [sx + 6 - si * sv * 34, 14] : [sx + si * 14, 16 + pust * .6]), ty = (foran ? o.gF : o.gB) ?? 'hvile', [a1, a2, ax, ay, ex, ey] = ik(mal[0] - sx, mal[1] + 114, 70, 64, (foran ? o.aF : o.aB) ?? (mal[0] - sx > 0 ? 1 : -1));
            i(sx, -114, 1, 0, () => { i(ax, ay, 1, a2, () => { i(0, 60, 1, 0, () => haand(k, ty, r)); lem(`ua${hvem}`, 14, 11, 56, j, m, r); st(`mans${hvem}`, [-16, 48, 32, 16], (L) => L.k('M-12,57 L12,57', 4, k.hals ? KREM : m), r); }); i(0, 0, 1, a1, () => lem(`oa${hvem}`, 18, 14, 70, j, m, r)); const til = foran ? o.tF : o.tB; if (til) i(ex - sin(a2) * 10, ey + cos(a2) * 10, 1, 0, () => til(a2)); }); };
        const bein = (n) => { const sx = (n ? 1 : -1) * 19 * k.b, u = o.gaa + n * PI, fx = o.bein ? o.bein[n][0] : gaar ? sx * .5 + sin(u) * 52 : sx * 1.25, fy = o.bein ? o.bein[n][1] : gaar ? -max(0, cos(u)) * 22 : 0, hud = HUD[k.hud], [b, m] = k.bukse ?? hud, naken = !k.sko, sid = k.hals && !k.stovel;
            const [a1, a2, ax, ay, ex, ey] = ik(fx - sx, fy - 12 - hofte, 82, 82, -1); i(sx, hofte, 1, 0, () => { i(ax, ay, 1, a2, () => lem(`le${hvem}`, 13, 9, 78, sid ? b : k.stovel ? k.sko : k.stromp ?? hud[0], sid ? m : k.stovel ? '#120e17' : k.stromp ? '#77705f' : hud[1], r)); i(0, 0, 1, a1, () => lem(`la${hvem}`, 22, 17, 80, b, m, r)); i(ex, ey, 1, gaar ? sin(u) * -.12 : 0, () => st(`fot${hvem}`, [-18, -14, 56, 32], (L) => L.f(naken ? 'M-10,-8 C-13,4 -12,12 -6,13 L22,13 C28,11 26,5 18,2 C10,-1 8,-4 8,-8Z' : 'M-13,-10 C-15,4 -15,14 -12,14 L30,14 C33,6 22,-1 12,-4 L11,-10Z', naken ? hud[0] : k.sko, { sk: [0, 4, naken ? hud[1] : '#120e17'], ru: 2 }), r)); }); };
        const over = (fn) => { g.save(); g.translate(0, hofte); g.rotate(o.l ?? 0); fn(); g.restore(); };
        if (o.skygge !== 0) st('bakkeskygge', [-90, -16, 180, 32], (L) => L.f(rund(0, 0, 76, 9), '#33211d', { kant: 0, a: .34 }), .6);
        bein(0); if (dame) bein(1); over(() => arm(false)); if (!dame) bein(1);
        if (dame) { g.save(); g.translate(0, hofte); g.rotate((o.l ?? 0) * .3 + sv * .03); g.scale(k.b * (1 + ned * .0018), (1 - ned / 175) * .97); st(`skjort${hvem}`, [-90, -16, 182, 206], (L) => kropp.skjort(L, k), r); g.restore(); }
        over(() => { g.save(); g.scale(k.b, 1 + pust * .003); st(`kropp${hvem}`, [-70, -160, 142, 256], (L) => kropp[k.type](L, k), r); g.restore();
            const e = { v: o.v ?? 1, blikk: Math.round((o.blikk ?? .4) * 3) / 3, blikkY: Math.round((o.blikkY ?? 0) * 2) / 2, bryn: o.bryn ?? 'rolig', munn: o.munn ?? 'rett', tynn: o.tynn ? 1 : 0, redd: o.bryn === 'redd', lukket: !!o.lukket || blunk(t, f), utenHatt: !!o.uten }, hs = k.hs ?? 1;
            g.save(); g.translate(2, -140 + pust * .4); g.rotate((o.nikk ?? 0) - (o.l ?? 0) * .55 + pust * .004); g.scale(hs, hs); g.translate(0, -48); if (k.flette) i(-40, 14, 1, .14 + sin(t * 1.4 + f) * .05, () => st(`flette${hvem}`, [-14, -6, 28, 74], (L) => { L.f('M-9,0 C-12,20 -9,44 -3,60 L4,60 C10,42 11,20 8,0Z', HAAR[k.haar][0]); L.k('M-8,14 L8,20 M-8,30 L7,36 M-6,46 L5,50', 2.4, HAAR[k.haar][1]); }, r));
            st(`hode${hvem}${Object.values(e).join()}`, [-76, -152, 154, 242], (L) => hode(L, k, e), r); g.restore();
            if (k.sjal) { g.save(); g.scale(k.b, 1); st(`sjal${hvem}`, [-70, -156, 142, 120], (L) => kropp.sjal(L, k), r); g.restore(); }
            arm(true); });
    }, o.vend === -1 ? -1 : 1);
}
/** Går fra x0 til x1 mellom t0 og t1. Gir { x, gaa, vend } */
export const gang = (t, x0, x1, t0, t1, s = 1) => { const u = klem((t - t0) / (t1 - t0)); return { x: bland(x0, x1, u), gaa: u > 0 && u < 1 ? (abs(x1 - x0) * u) / (34 * s) : undefined, vend: x1 < x0 ? -1 : 1 }; };
