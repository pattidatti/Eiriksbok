// Folk rundt 1809, tegnet for broderi: trøye og knebukser, stakk og forkle, topplue og skaut, og offiserer med bikorn. Alle ser mot høyre; speil med T(..., -1).
import { G, flate as f, strek as s, satin as sa, sirkel, ror } from '/stiler/broderi.js';
import { T, paa, ledd, hode, haand } from '../normandie-broderi/folk.js';
export { T, paa };
const q = (x, n = 1) => Math.round(x * n) / n, K = (o) => JSON.stringify(o), M_ = '#3a2a20';
export const C = { ull: '#ece4d0', graa: '#8d8f8c', vadmel: '#6f6558', mork: '#3b3a42', indigo: '#2f4a72', himmel: '#7fa0b8', rod: '#a93a2c', gronn: '#3f6a55', rust: '#a8683c', okker: '#b58a42', lue: '#8a4440', brun: '#6b4a30', plomme: '#6d4152', hud: '#e6c39d', hudv: '#dcc0a4' };
function arm(d, M, sk, b, vei, slag, c, B, o, foer) {
    const [a, h] = ledd(sk, [q(b[0], 0.5), q(b[1], 0.5)], 90, 86, vei), v = Math.atan2(h[1] - a[1], h[0] - a[0]), e = [a[0] + (h[0] - a[0]) * 0.9, a[1] + (h[1] - a[1]) * 0.9], mans = o.mansjett ?? C.ull;
    d.ny(`narm|${c}${mans}${B}|${sk}|${h.map((x) => q(x))}|${vei}`, () => { const n = [-Math.sin(v) * 14 * B, Math.cos(v) * 14 * B]; return [f(ror([sk, a, e], 43 * B, 27 * B), c, { dir: v + 0.1, avst: 2.8 }), sa([[e[0] + n[0], e[1] + n[1]], [e[0] - n[0], e[1] - n[1]]], mans, 10), s([[a[0] - n[0] * 0.2, a[1] - n[1] * 0.2], [a[0] + (sk[0] - a[0]) * 0.2 + n[0] * 0.9, a[1] + (sk[1] - a[1]) * 0.2 + n[1] * 0.9]], M_, 1.8)]; }, M);
    const H = M.multiply(T(h[0], h[1], 1, v)); if (foer) foer(d, H, M); haand(d, H, slag, o.hud ?? C.hud); return paa(M, ...h);
}
function bein(d, M, ho, fot, o) {
    const F = [q(fot[0], 0.5), q(fot[1], 0.5)], [k, a] = ledd(ho, [F[0], F[1] - 12], 86, 84, -1), { bukse = C.vadmel, stromp = C.ull, sko = '#33261f', lang = 0 } = o;
    d.ny(`nbein|${bukse}${stromp}${lang}|${ho}|${F}`, () => [f(ror([k, [(k[0] + a[0]) / 2 - 2, (k[1] + a[1]) / 2], a], lang ? 40 : 33, lang ? 32 : 22), lang ? bukse : stromp, { dir: 1.45, avst: 2.5 }), f(ror([ho, [(ho[0] + k[0]) / 2, (ho[1] + k[1]) / 2], [k[0], k[1] + 12]], 52, 40), bukse, { dir: 1.4, avst: 2.8 }), ...(lang ? [] : [sa([[k[0] - 19, k[1] + 10], [k[0] + 19, k[1] + 14]], '#2f2722', 6)])], M);
    d.ny(`nsko|${sko}`, () => [f('M-14,-16 C-4,-20 8,-18 14,-12 C28,-8 44,-4 52,2 C54,8 48,10 40,10 L-12,10 C-18,4 -18,-8 -14,-16Z', sko, { dir: 0.1, avst: 2.5, w: 2.8 }), f('M8,-14 h12 v11 h-12Z', '#c8ccc6', { avst: 2, w: 2 })], M.multiply(T(a[0], a[1] + 2, 1, o.tilt ?? 0)));
}
/** Hodeplagg. Punktene er de samme som i hode(): haka i (0,0), issen rundt -118. */
export function hatt(d, M, slag, c) {
    d.ny(`hatt|${slag}${c}`, () => ({
        topplue: () => [f('M-40,-72 C-48,-112 -24,-134 4,-134 C36,-134 50,-108 44,-76 C18,-88 -14,-88 -40,-72Z', c, { dir: 0.15, avst: 2.6 }), f('M-34,-104 C-52,-128 -74,-122 -86,-96 C-92,-80 -84,-66 -74,-64 C-70,-82 -58,-92 -36,-86Z', c, { dir: 0.9, avst: 2.6 }), sa('M-78,-66 L-86,-44 M-74,-66 L-74,-42', c, 5), sa('M-40,-76 C-14,-92 18,-92 44,-79', '#4a4a55', 12)],
        filt: () => [f('M-32,-84 C-34,-136 -10,-140 6,-138 C28,-140 42,-128 40,-84Z', c, { dir: 1.5, avst: 2.6 }), f('M-68,-80 C-40,-96 46,-98 76,-84 C70,-70 40,-74 4,-74 C-30,-74 -58,-66 -68,-80Z', c, { dir: 0.05, avst: 2.5 }), sa('M-32,-94 C-8,-100 18,-100 40,-94', '#2b2624', 9)],
        floss: () => [f('M-34,-84 C-36,-120 -42,-150 -44,-166 L52,-166 C48,-146 42,-118 41,-84Z', c, { dir: 1.5, avst: 2.6 }), f('M-62,-82 C-40,-96 46,-98 70,-86 C64,-72 34,-78 4,-76 C-30,-74 -54,-68 -62,-82Z', c, { dir: 0.05, avst: 2.5 }), sa('M-34,-94 C-8,-101 18,-101 41,-94', '#6b6f78', 8)],
        bikorn: () => [f('M-84,-78 C-70,-112 -40,-150 4,-152 C48,-150 76,-116 92,-80 C64,-94 34,-98 4,-98 C-28,-98 -58,-94 -84,-78Z', c, { dir: 0.1, avst: 2.6 }), sa('M-82,-82 C-54,-100 -26,-104 4,-104 C36,-104 64,-100 90,-84', G.gull, 6), f(sirkel(40, -122, 11), G.rod, { avst: 2, w: 2.2 }), f(sirkel(40, -122, 5), C.ull, { avst: 1.8, kant: null })],
        sjo: () => [f('M-34,-84 C-36,-116 -34,-128 -28,-132 L36,-132 C42,-124 42,-104 41,-84Z', c, { dir: 1.5, avst: 2.6 }), f('M-54,-82 C-34,-92 44,-94 62,-85 C56,-74 30,-77 4,-76 C-26,-74 -48,-70 -54,-82Z', c, { dir: 0.05, avst: 2.5 }), sa('M-34,-93 C-8,-99 18,-99 41,-93', C.ull, 7)],
    })[slag](), M);
}
/** Overkroppen fra hofta (0,0), med trøye, vest, knapper og halsduk. */
export function kropp(d, M, o = {}) {
    const { jakke = C.vadmel, vest = C.rod, duk = C.ull, hN = [-34, 6], hF = [58, 4], sN = 'neve', sF = 'neve', bred: B = 1, kv = 0 } = o, L = M.multiply(T(0, 0, 1, o.len ?? 0)), erme = o.erme ?? (kv ? C.ull : jakke), ut = {};
    ut.hF = null; const fjern = () => { ut.hF = arm(d, L, [38 * B, -164], hF, o.vF ?? 1, sF, erme, B, o, o.tF); }; if (!o.foran) fjern();
    o.midt?.(d, M);
    d.ny(`nkropp|${jakke}${vest}${duk}${B}${kv}${o.eps ?? ''}${o.kryss ?? ''}`, () => { const w = kv ? 44 : 52, F = [f(`M-26,-198 C${-50 * B},-196 ${-62 * B},-178 ${-60 * B},-140 C${-58 * B},-90 ${-w * B},-50 ${-w * B},10 L${w * B},10 C${(w + 2) * B},-50 ${62 * B},-90 ${61 * B},-140 C${62 * B},-180 ${50 * B},-196 26,-198 C10,-190 -10,-190 -26,-198Z`, jakke, { dir: 1.5, avst: 2.9 })];
        if (kv) F.push(f(`M${-22 * B},-190 C${-4},-150 ${20},-150 ${40 * B},-190 L${34 * B},-60 L${-6 * B},-60Z`, C.ull, { dir: 1.4, avst: 2.6 }), s([0, 1, 2, 3].map((i) => `M${2 * B},${-78 - i * 22} L${30 * B},${-88 - i * 22} M${30 * B},${-78 - i * 22} L${2 * B},${-88 - i * 22}`).join(' '), vest, 3), f(`M${-50 * B},-186 C${-20 * B},-206 ${30 * B},-206 ${52 * B},-184 C${44 * B},-160 ${28 * B},-150 ${16 * B},-132 C${-4 * B},-152 ${-34 * B},-160 ${-50 * B},-186Z`, duk, { dir: 0.5, avst: 2.5 }), s(`M${-34 * B},-184 C${-14 * B},-172 ${4 * B},-160 ${14 * B},-144 M${40 * B},-184 C${32 * B},-172 ${24 * B},-160 ${18 * B},-146`, M_, 1.8));
        else { F.push(f(`M${-6 * B},-190 L${36 * B},-190 C${44 * B},-130 ${40 * B},-60 ${36 * B},8 L${2 * B},8 C${-4 * B},-60 ${-8 * B},-130 ${-6 * B},-190Z`, vest, { dir: 1.52, avst: 2.6, w: 2.8 })); for (let i = 0; i < 6; i++) F.push(f(sirkel(18 * B, -146 + i * 26, 4), '#d9d6c6', { avst: 1.7, w: 1.7 })); F.push(f('M-26,-200 C-8,-186 22,-186 34,-200 C38,-186 34,-176 26,-172 L30,-146 L14,-164 L4,-148 L2,-172 C-16,-176 -28,-186 -26,-200Z', duk, { dir: 0.3, avst: 2.4, w: 2.6 }), f(`M${-30 * B},-196 L${-6 * B},-188 L${2 * B},-120 L${-20 * B},-150Z`, jakke, { dir: 1.0, avst: 2.5, w: 2.6 })); }
        if (o.kryss) F.push(sa(`M${-44 * B},-176 L${46 * B},-24`, C.ull, 15)); if (o.eps) for (const x of [-50, 46]) F.push(f(sirkel(x * B, -182, 17, 9), G.gull, { avst: 2.2, w: 2.2 }), sa(`M${x * B - 13},-176 v13 M${x * B - 4},-174 v14 M${x * B + 5},-174 v14 M${x * B + 14},-176 v13`, G.gull, 5));
        return F; }, L);
    const HM = L.multiply(T(4 + (o.hx ?? 0), -200 + (o.hy ?? 0), o.hs ?? 1, o.hr ?? 0, o.hsx ?? 1)); hode(d, HM, { hud: o.hud ?? C.hud, ...o.hode }); if (o.lue) hatt(d, HM, o.lue, o.luefarge ?? C.rod);
    if (o.foran) fjern(); ut.hN = arm(d, L, [-42 * B, -164], hN, o.vN ?? 1, sN, erme, B, o, o.tN); return { ...ut, L, HM };
}
/** Hele mannen. Føttene er på y = 0. ned: hvor mye han sitter eller kneler. frakk: lange skjøter. */
export function mann(d, M, o = {}) {
    const { fN = [-24, 0], fF = [28, 0], bred: B = 1, ned = 0 } = o, y = 210 - ned, H = M.multiply(T(0, -y));
    return kropp(d, H, { ...o, midt: () => {
        if (o.frakk) d.ny(`skjot|${o.jakke}${B}`, () => [f(`M${-50 * B},-14 C${-66 * B},50 ${-72 * B},90 ${-66 * B},128 L${-22 * B},120 L${4},-10Z`, o.jakke, { dir: 1.5, avst: 2.9 })], H);
        bein(d, H, [22 * B, 8], [fF[0], y + fF[1]], { ...o, tilt: o.tiF }); bein(d, H, [-20 * B, 8], [fN[0], y + fN[1]], { ...o, tilt: o.tiN });
    } });
}
/** Kvinne med stakk og forkle. sving: hvor mye stakken svinger, -1 til 1. */
export function kvinne(d, M, o = {}) {
    const { stakk = C.indigo, forkle = C.ull, bred: B = 1, ned = 0, stripe = C.rod } = o, y = 210 - ned, H = M.multiply(T(0, -y)), v = q((o.sving ?? 0) * 5) * 4;
    return kropp(d, H, { kv: 1, jakke: C.gronn, ...o, midt: () => {
        for (const x of [-22, 24]) d.ny('ksko', () => [f('M-14,-16 C-4,-20 8,-18 14,-12 C28,-8 44,-4 52,2 C54,8 48,10 40,10 L-12,10 C-18,4 -18,-8 -14,-16Z', '#33261f', { dir: 0.1, avst: 2.5, w: 2.8 })], H.multiply(T(x + (x > 0 ? v * 0.6 : -v * 0.6), y - 10)));
        d.ny(`stakk|${stakk}${forkle}${stripe}${B}${y}${v}`, () => { const h = y - 16, b = 88 * B; return [f(`M${-46 * B},-6 C${-60 * B},${h * 0.3} ${-b - v * 0.5},${h * 0.7} ${-b - v},${h} C${-40 - v},${h + 12} ${-6 - v},${h - 4} ${20 - v},${h + 6} C${50 - v},${h + 12} ${70 - v},${h + 2} ${b - v},${h - 2} C${78 * B},${h * 0.6} ${58 * B},${h * 0.3} ${46 * B},-6Z`, stakk, { dir: 1.55, avst: 3 }), sa(`M${-b - v + 5},${h - 18} C${-40 - v},${h - 6} ${-6 - v},${h - 22} ${20 - v},${h - 12} C${50 - v},${h - 6} ${70 - v},${h - 16} ${b - v - 5},${h - 20}`, stripe, 9), f(`M${-14 * B},-6 L${40 * B},-6 C${50 * B},${h * 0.4} ${62 * B - v},${h * 0.7} ${60 * B - v},${h - 34} C${30 - v},${h - 24} ${0 - v},${h - 28} ${-22 * B - v},${h - 34} C${-24 * B},${h * 0.5} ${-18 * B},${h * 0.2} ${-14 * B},-6Z`, forkle, { dir: 1.55, avst: 2.7, w: 2.8 }), s(`M${-56 * B},30 C${-62 * B},${h * 0.5} ${-66 * B - v},${h * 0.7} ${-64 * B - v},${h - 30} M${10 * B},14 C${12 * B},${h * 0.5} ${8 * B - v},${h * 0.7} ${8 * B - v},${h - 46}`, M_, 2)]; }, H);
        d.ny(`linning|${stripe}${B}`, () => [sa(`M${-46 * B},-6 C${-16 * B},4 ${16 * B},4 ${46 * B},-6`, stripe, 11)], H);
    } });
}
/** Barn: samme kropp, men mindre og med større hode. */
export const barn = (d, M, o = {}) => (o.jente ? kvinne : mann)(d, M.multiply(T(0, 0, 0.6)), { hs: 1.42, hx: 2, hy: 6, bred: 0.94, ...o });
/** Gangbevegelse. p er fasen i radianer. Gir føttene til mann(). */
export const gang = (p, l = 46) => ({ fN: [-4 + l * Math.sin(p), -Math.max(0, Math.cos(p)) * 16], fF: [6 - l * Math.sin(p), -Math.max(0, -Math.cos(p)) * 16] });
