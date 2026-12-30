// Folk i etiopisk ikonstil: rett forfra med store øyne som ser dit noe skjer. 300 høy, føttene i 0,0. Hendene styres med hH (høyre i bildet) og hV.
import { v, f, C, kl, sin, cos, mix } from './verktoy.js';
export const HUD = ['#8f5836', '#7b4a2f', '#a4683f', '#6d4029'], LYSHUD = '#e4ae84';
/** o: blikk [x,y] -1..1, munn -1 (lei) .. 1 (glad), gap 0..1, bryn -1 (sint) .. 1 (redd), blunk, hatt, haar, skjegg, glorie, gammel, hud */
export function hode(x, y, s, r, o = {}) {
    const h = o.hud ?? HUD[0], [bx, by] = o.blikk ?? [0, 0], m = o.munn ?? 0, br = o.bryn ?? 0, H = o.haar ?? '#46303a', gap = o.gap ?? 0; v.lyser(0, () => v.i(x, y, s, r, () => {
        if (o.glorie) v.lyser(.45, () => { v.sirk(0, -36, 58, C.gull, 4); v.sirk(0, -36, 47, C.oker, 2.5); });
        if (o.hatt === 'slor') v.fl('M-34,30 C-40,-20 -38,-72 0,-76 C38,-72 40,-20 34,30 Z', o.hattf ?? C.hvit, 3);
        if (o.langt) v.fl('M-32,14 C-40,-30 -32,-70 0,-72 C32,-70 40,-30 32,14 Z', H, 3);
        v.fl('M-10,-8 L-12,14 H12 L10,-8 Z', h, 2.2);
        if (!o.hatt && !o.langt || o.hatt === 'krone') v.fl('M-25,-30 C-36,-62 -18,-78 0,-77 C18,-78 36,-62 25,-30 Z', H, 3);
        v.fl('M-23,-38 C-24,-62 24,-62 23,-38 C23,-14 12,3 0,3 C-12,3 -23,-14 -23,-38 Z', h, 2.8);
        if (!o.hatt || o.hatt === 'krone') v.fl('M-24,-38 C-30,-70 30,-70 24,-38 C19,-50 14,-55 0,-55 C-14,-55 -19,-50 -24,-38 Z', H, 0);
        if (o.skjegg) { v.fl(`M-22,-28 C-14,-14 -8,-18 0,-19 C8,-18 14,-14 22,-28 C24,-6 ${12},${8 + o.skjegg * 12} 0,${10 + o.skjegg * 14} C-12,${8 + o.skjegg * 12} -24,-6 -22,-28 Z`, o.skjeggf ?? H, 2.4); }
        const b = o.blunk ?? 0; for (const q of [-1, 1]) { const ex = q * 9.5 + bx * 1.6; if (b < .5) { v.fl(`M${ex - 8.5},-34 C${ex - 4},-43 ${ex + 4},-43 ${ex + 8.5},-34 C${ex + 4},-27 ${ex - 4},-27 ${ex - 8.5},-34 Z`, '#fbf3df', 1.7); const px = ex + bx * 3.6, py = -34.8 + by * 2.2; for (let i = 0; i < 2; i++) v.malf(`M${px - 3.7},${py} a3.7,3.7 0 1 0 7.4,0 a3.7,3.7 0 1 0 -7.4,0`, 1); } else v.mal(`M${ex - 8},-34 C${ex - 4},-29 ${ex + 4},-29 ${ex + 8},-34`, 2.4, 1);
const ytre = -44 + (br > 0 ? 2 * br : 2 * br), indre = -44 + (br > 0 ? -5 * br : -5 * br); v.mal(q < 0 ? `M${ex - 9},${ytre} Q${ex},${-49} ${ex + 9},${indre}` : `M${ex + 9},${ytre} Q${ex},${-49} ${ex - 9},${indre}`, 2.8, 1); }
        v.mal(`M${bx * 2 - 1},-34 L${bx * 2.4 - 3.4},-19 Q${bx * 2},-16.5 ${bx * 2 + 4},-19`, 1.8, .95);
        if (gap > .1) { v.g.fillStyle = '#000'; v.g.beginPath(); v.g.ellipse(bx * 2, -8.5, 5.5, 1.5 + gap * 5, 0, 0, 7); v.g.fill(); } else v.mal(`M${bx * 2 - 7},${-9 - m * 1.6} Q${bx * 2},${-9 + m * 4.4} ${bx * 2 + 7},${-9 - m * 1.6}`, 2.4, 1);
        if (o.bart) v.fl('M-11,-14 C-6,-19 6,-19 11,-14 C6,-12 -6,-12 -11,-14 Z', H, 1.4);
        if (o.gammel) v.mal('M-10,-53 Q0,-56 10,-53 M-18,-26 Q-14,-22 -9,-23 M18,-26 Q14,-22 9,-23', 1.3, .7);
        const hf = o.hattf; if (o.hatt === 'slor') v.fl('M-26,-28 C-32,-78 32,-78 26,-28 C20,-56 -20,-56 -26,-28 Z', hf ?? C.hvit, 2.6);
        if (o.hatt === 'krone') { v.lyser(.3, () => { v.fl('M-27,-58 L-31,-84 H31 L27,-58 Z', C.gull, 3); v.fl('M-23,-84 L-26,-106 H26 L23,-84 Z', C.oker, 3); v.fl('M-17,-106 C-16,-126 16,-126 17,-106 Z', C.gull, 3); for (const q of [-17, 0, 17]) v.sirk(q, -71, 5, q ? C.rod : C.gronn, 2); }); }
        if (o.hatt === 'tropehjelm') { v.fl('M-24,-52 C-24,-88 24,-88 24,-52 Z', hf ?? C.sand, 3); v.fl('M-37,-47 C-22,-59 22,-59 37,-47 C22,-51 -22,-51 -37,-47 Z', hf ?? C.sand, 2.6); v.mal('M0,-78 V-54', 1.6, .6); }
        if (o.hatt === 'stiv') v.fl('M-27,-50 C-29,-72 -20,-86 0,-86 C20,-86 29,-72 27,-50 L34,-45 H-34 Z', hf ?? C.kaki2, 3);
        if (o.hatt === 'baand') v.fl('M-25,-46 C-14,-60 14,-60 25,-46 L25,-56 C14,-70 -14,-70 -25,-56 Z', hf ?? C.rod, 2.4);
        if (o.hatt === 'turban') { v.fl('M-29,-46 C-38,-80 38,-80 29,-46 C16,-58 -16,-58 -29,-46 Z', hf ?? C.hvit, 3); v.mal('M-24,-54 Q0,-76 24,-60 M-18,-68 Q4,-76 20,-70', 2, .5); }
    }));
}
const boy = (a) => (a > 0 ? 1 : -1);
/** o: kl 'kappe' | 'soldat' | 'dress' | 'kjole' | 'arbeid'; f1, f2, bord = farger; gaa = fase; hH, hV = [x,y] for hendene; helning, nikk, h = hode; ting(hH, hV), bak() */
export function person(x, y, s, o = {}) {
    const g = o.gaa, t = o.t ?? 0, pu = sin(t * 1.9 + x * .03) * 1.6, lo = g === undefined ? 0 : Math.abs(sin(g)) * 8, sv = g === undefined ? sin(t * 1.3 + x) * 2 : sin(g) * 10, k = o.kl ?? 'kappe', h = { ...o.h }, hud = h.hud ?? HUD[0], f1 = o.f1 ?? C.hvit, f2 = o.f2 ?? C.sand, bord = o.bord ?? C.rod, bl = h.blunk ?? ((((t * .27 + x * .137) % 1) + 1) % 1 < .035 ? 1 : 0);
    v.hel(() => v.i(x, y - lo * s, s, o.helning ?? 0, () => {
        const fo = g === undefined ? [-16, 16] : [-16 + sin(g) * 14, 16 - sin(g) * 14], fy = g === undefined ? [0, 0] : [Math.max(0, cos(g)) * -14 + lo, Math.max(0, -cos(g)) * -14 + lo]; o.bak?.();
        const kort = k === 'soldat' || k === 'dress' || k === 'arbeid'; fo.forEach((q, i) => { if (kort) v.fl(`M${(i ? 2 : -24)},-122 L${q - 12},${fy[i] - 10} H${q + 12} L${(i ? 24 : -2)},-122 Z`, k === 'arbeid' ? hud : f2, 2.8); v.fl(`M${q - 14},${fy[i] + 2} C${q - 14},${fy[i] - 16} ${q + 14},${fy[i] - 16} ${q + 15},${fy[i] + 2} Z`, k === 'arbeid' || k === 'kappe' && !o.sko ? hud : C.brun2, 2.4); });
        if (kort) { v.fl(`M-32,-226 C-44,-200 -36,-160 -34,-104 L34,-104 C36,-160 44,-200 32,-226 Z`, f1, 3); v.fl(`M8,-226 L32,-226 C44,-200 36,-160 34,-104 L10,-104 Z`, blend(f1), 0); if (k === 'soldat') { v.fl('M-36,-146 H36 L35,-132 H-35 Z', C.brun, 2.4); v.fl('M-26,-224 L30,-144 L20,-140 L-34,-214 Z', C.brun, 2.2); for (const q of [-214, -186, -160]) v.sirk(14, q, 3, C.gull, 1.4); } else if (k === 'dress') { v.fl('M-9,-226 L0,-168 L9,-226 Z', C.krem, 2); v.fl('M-3.5,-222 L0,-176 L3.5,-222 Z', bord, 1.4); } else v.fl('M-35,-134 L35,-134 L42,-76 L-42,-76 Z', f2, 2.6); }
        else { v.fl(`M-30,-226 C-48,-196 -48,-100 ${-58 + sv},-10 L${58 + sv},-10 C48,-100 48,-196 30,-226 Z`, f1, 3); v.fl(`M${-57 + sv * .98},-26 L${57 + sv * .98},-26 L${58 + sv},-10 L${-58 + sv},-10 Z`, bord, 2.4); v.fl(`M12,-227 L30,-226 C46,-200 46,-140 ${50 + sv * .8},-60 L${22 + sv * .8},-58 C24,-130 20,-190 12,-227 Z`, f2, 2.6); v.mal(`M-20,-190 C-26,-130 -28,-80 ${-32 + sv},-34 M-4,-170 C-8,-120 -8,-80 ${-8 + sv},-34`, 2, .5); if (o.belte) v.fl('M-42,-146 H42 L43,-130 H-43 Z', o.belte, 2.4); }
        const skL = [-27, -208 + pu], skR = [27, -208 + pu], ae = o.erme ?? (kort ? (k === 'arbeid' ? hud : f1) : f2), aL = o.hV ?? [-40, -122 + sv], aR = o.hH ?? [40, -122 - sv], ar = { hud, vid: kort ? 0 : 9, w0: 12, w1: 12, w2: kort ? 13 : 19, l1: 58, l2: 60, hs: 1.05 };
        if (o.foranbak) o.foranbak(aR, aL); const L = f.arm(...skL, ...aL, ae, { ...ar, boy: o.bV ?? (aL[1] < -200 ? -1 : 1), ...o.aV }), Q = f.arm(...skR, ...aR, ae, { ...ar, boy: o.bH ?? (aR[1] < -200 ? 1 : -1), ...o.aH });
        if (o.kappe) { v.fl(`M-34,-226 C-66,-180 -66,-90 ${-76 + sv},-6 L${-46 + sv},-6 C-42,-110 -34,-180 -22,-226 Z`, o.kappe, 3); v.fl(`M34,-226 C66,-180 66,-90 ${76 + sv},-6 L${46 + sv},-6 C42,-110 34,-180 22,-226 Z`, o.kappe, 3); }
        if (!kort) v.fl('M-26,-228 C-12,-210 12,-210 26,-228 L30,-214 C12,-194 -12,-194 -30,-214 Z', bord, 2.4);
        hode(0, -228 + pu, 1.12, (o.nikk ?? 0) + (g === undefined ? 0 : sin(g) * .04), { ...h, blunk: bl }); o.ting?.(Q, L);
    }));
}
const cache = {}; function blend(f) { return cache[f] ??= '#' + [1, 3, 5].map((i) => Math.round(parseInt(f.slice(i, i + 2), 16) * .8).toString(16).padStart(2, '0')).join(''); }
/** liten mann til store hærer. Føttene i 0,0, rundt 100 høy */
export function liten(x, y, s, o = {}) { const g = o.gaa, l = g === undefined ? 0 : Math.abs(sin(g)) * 7, b = g === undefined ? 0 : sin(g) * 7; v.i(x, y - l * s, s, o.r ?? 0, () => { v.fl(`M-9,-34 L${-9 + b},0 H${-1 + b} L0,-34 L${1 - b},0 H${9 - b} L9,-34 Z`, o.bein ?? HUD[1], 2.4); if (o.spyd) v.strek('M19,4 V-112', C.brun2, 5), v.fl('M19,-134 L26,-110 H12 Z', C.is, 2); if (o.gevaer) { v.strek('M-14,-30 L20,-96', '#000', 9); v.strek('M-14,-30 L20,-96', C.brun, 5); } v.fl('M-13,-74 C-19,-50 -17,-38 -19,-24 H19 C17,-38 19,-50 13,-74 Z', o.f, 3); if (o.b) v.fl('M-19,-32 H19 V-24 H-19 Z', o.b, 1.6); v.sirk(0, -86, 13, o.hud ?? HUD[0], 2.6); if (o.hjelm) v.fl('M-19,-88 C-14,-108 14,-108 19,-88 Z', o.hjelm, 2.4); else v.fl('M-13,-88 C-14,-104 14,-104 13,-88 Z', '#46303a', 1.6); if (o.skjold) { v.sirk(-14, -52, 14, o.skjold, 2.6); v.sirk(-14, -52, 5, C.gull, 1.4); } }); }
export function elefant(x, y, s, t, r = 0) { v.hel(() => v.i(x, y, s, r, () => { v.fl('M-62,0 V-52 H-38 V0 Z M22,0 V-52 H46 V0 Z', C.stein2, 3); v.fl('M-74,-60 C-80,-122 50,-130 56,-64 C56,-30 -66,-24 -74,-60 Z', '#a9adbd', 3.4); v.fl('M-46,0 V-50 H-24 V0 Z M4,0 V-50 H26 V0 Z', '#a9adbd', 3); const n = sin(t * 3 + x) * 8; v.fl(`M40,-104 C84,-124 108,-92 102,-58 C100,-30 ${112 + n},-22 ${120 + n},-34 L${128 + n},-26 C${118 + n},-4 84,-8 84,-44 C60,-44 40,-70 40,-104 Z`, '#a9adbd', 3); v.fl('M40,-110 C14,-112 12,-60 34,-56 C52,-58 60,-100 40,-110 Z', '#c3c6d3', 3); v.fl('M84,-50 C92,-38 104,-40 110,-48 C104,-50 98,-54 96,-60 Z', C.krem, 2); v.sirk(80, -82, 4, '#000000', 0); })); }
