// Haidi haien, cellisten og badegjestene. Reiselivsplakat fra stranda, der fargene følger musikken.
import { F as F0, boks, rund, oye, arm } from '/filmer/klipp-ordgrensa/figurer.js';
export { boks, rund, oye, arm };
export const F = { ...F0, hai: '#5b8fa8', hai2: '#37647f', mage: '#f4efe0', mage2: '#c9d3cf', hette: '#ef5d7a', hette2: '#b43556', is: '#f7a8b8', tre: '#a9602a', tre2: '#6d3218', sand: '#f3d49a', sand2: '#d9ad68' };
const sin = Math.sin, cos = Math.cos, n = (x) => +x.toFixed(1);
/** Celloen står på piggen i (0,0), halsen opp. */
export function cello(a, x, y, s, r = 0) { a.i({ x, y, s, r }, () => {
    a.s('M0,0 V-40', F.natt, 7); a.f('M-92,-120 C-104,-30 104,-30 92,-120 C88,-168 60,-176 58,-206 C58,-236 82,-250 76,-296 C68,-352 -68,-352 -76,-296 C-82,-250 -58,-236 -58,-206 C-60,-176 -88,-168 -92,-120Z', '#b8622a', { mork: '#7a3718', d: [12, -8], sk: [-92, -40, 40, -200, .5], ly: [40, -280, 90, .4] });
    for (const k of [-1, 1]) a.s(`M${k * 42},-226 q${k * -12},26 ${k * 4},50 q${k * 8},14 ${k * -4},26`, F.natt, 6); a.f(boks(-22, -170, 44, 12, 4), F.krem2); a.f('M-20,-60 L-9,-140 H9 L20,-60Z', F.natt); a.f('M-15,-200 L-10,-520 H10 L15,-200Z', F.natt); a.f('M-12,-516 H12 V-560 C22,-576 14,-596 0,-596 C-14,-596 -22,-576 -12,-560Z', '#7a3718'); for (const k of [-1, 1]) for (const q of [-534, -556]) a.s(`M${k * 10},${q} h${k * 18}`, F.natt, 7);
    for (const q of [-7, -2.3, 2.3, 7]) a.s(`M${q},-140 V-516`, '#f4e7c4', 1.8); }); }
export const bue = (a, x, y, r) => a.i({ x, y, r }, () => { a.s('M-40,0 H330', F.tre2, 9); a.s('M-28,11 H322', '#fff6e0', 4); a.f(boks(-46, -8, 34, 22, 4), F.natt); });
export function iskrem(a, x, y, s, r = 0) { a.i({ x, y, s, r }, () => { a.f('M-26,-14 L0,66 L26,-14Z', '#e0a04a', { mork: '#a86c24', d: [5, -4] }); a.f(rund(-13, -28, 24), F.is, { mork: '#d9768c', d: [4, -5] }); a.f(rund(15, -30, 24), F.krem, { mork: F.krem2, d: [4, -5] }); a.f(rund(0, -58, 24), '#8fd0b8', { mork: '#5a9c86', d: [4, -5] }); }); }
function bryn(a, k, x, y, b, opp, sint, w) { const inn = y - opp + sint * 15, ut = y - opp - sint * 10; a.s(`M${n(x + k * b)},${n(ut)} Q${n(x)},${n((inn + ut) / 2 - 12)} ${n(x - k * b)},${n(inn)}`, F.natt, w); }

/** Haidi. (0,0) er i vannlinja. o: aapen, glad (-1..1), blikk, blunk, bryn, sint, vri, r, hopp, venstre/hoyre [x,y], hold(k) */
export function haidi(a, x, y, s, o = {}) {
    const g = o.glad ?? .3, m = o.aapen ?? 0, v = (o.vri ?? .3) * 34;
    a.i({ x, y: y - (o.hopp ?? 0), s, r: o.r ?? 0 }, () => {
        a.f('M120,-250 C190,-330 250,-350 290,-342 C262,-290 262,-220 250,-130 L140,-90Z', F.hai2, { sk: [140, -90, 260, -300, .4] }); // ryggfinnen stikker fram bak
        const luffe = (P, k) => { const [hx, hy] = P, ax = k * 176, ay = -96, dx = hx - ax, dy = hy - ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy * k, py = ux * k; a.f(`M${n(ax - px * 52)},${n(ay - py * 52)} Q${n(ax + dx * .55 - px * 62)},${n(ay + dy * .55 - py * 62)} ${n(hx + ux * 34)},${n(hy + uy * 34)} Q${n(hx + px * 34)},${n(hy + py * 34)} ${n(ax + dx * .45 + px * 40)},${n(ay + dy * .45 + py * 40)} L${n(ax + px * 60)},${n(ay + py * 60)}Z`, F.hai, { mork: F.hai2, d: [8, -10], sk: [ax, ay, 110, .4] }); };
        if (!o.foran) for (const k of [-1, 1]) luffe(k < 0 ? o.venstre ?? [-290, -10] : o.hoyre ?? [290, -10], k);
        const K = 'M-206,80 C-226,-90 -214,-330 -92,-452 C-40,-500 40,-500 92,-452 C214,-330 226,-90 206,80Z'; a.f(K, F.hai, { mork: F.hai2, d: [20, -8], sk: [-220, 60, 40, -200, .55], ly: [130, -380, 150, .35] });
        a.i({ klipp: K }, () => { a.f(`M${n(-140 + v * .5)},100 C${n(-170 + v * .5)},-90 ${n(-150 + v)},-262 ${n(v)},-262 C${n(150 + v)},-262 ${n(170 + v * .5)},-90 ${n(140 + v * .5)},100Z`, F.mage, { mork: F.mage2, d: [14, -6] }); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) a.s(`M${k * (172 - i * 2)},${-128 + i * 26} q${k * -16},12 ${k * -6},${30}`, F.hai2, 7); });
        for (const k of [-1, 1]) a.f(rund(k * 104 + v, -196, 27, 18), '#ef9a94');
        // munnen: bred, med små runde tenner
        const mx = v, my = -170, b = 78 + 8 * m, h = 62 * m, c = 26 * g, d = `M${n(mx - b)},${n(my - c)} Q${n(mx)},${n(my + c * .9 + 4)} ${n(mx + b)},${n(my - c)} Q${n(mx + b * .7)},${n(my + h + 14)} ${n(mx)},${n(my + h + 18)} Q${n(mx - b * .7)},${n(my + h + 14)} ${n(mx - b)},${n(my - c)}Z`;
        if (m > .07) { a.f(d, '#5a1830'); a.i({ klipp: d }, () => { a.f(rund(mx, my + h + 22, 46, 26 * m + 8), '#e2607a'); for (let i = -3; i <= 3; i++) { const q = 1 - (i / 4) ** 2, ty = my - c + (c * 1.0 + 1) * q; a.f(`M${n(mx + i * 23 - 11)},${n(ty - 14)} h22 L${n(mx + i * 23)},${n(ty + 17)}Z`, '#fffaf0'); } }); a.s(d, F.natt, 5); }
        else { a.s(`M${n(mx - b)},${n(my - c)} Q${n(mx)},${n(my + c)} ${n(mx + b)},${n(my - c)}`, F.natt, 9); if (g > -.2) for (const k of [-1, 1]) a.f(`M${n(mx + k * 34 - 9)},${n(my - c * .1 + 3)} h18 l-9,17Z`, '#fffaf0'); }
        a.f(rund(v * 1.4 - 16, -262, 7, 4), F.hai2); a.f(rund(v * 1.4 + 16, -262, 7, 4), F.hai2);
        for (const k of [-1, 1]) oye(a, k * 66 + v, -312, 37, { blikk: o.blikk, blunk: o.blunk, lokk: o.lokk ?? 0, hud: F.hai, vipper: k });
        // badehetta med blomster
        a.i({ y: -14 * Math.max(0, (o.bryn ?? 0) - .6) }, () => { a.f('M-138,-392 C-120,-532 -50,-566 0,-566 C50,-566 120,-532 138,-392 C70,-424 -70,-424 -138,-392Z', F.hette, { mork: F.hette2, d: [16, -8], sk: [-138, -392, 0, -470, .4], ly: [60, -520, 80, .45] }); a.s('M-140,-392 C-70,-426 70,-426 140,-392', F.krem, 13);
            for (const [bx, by, q, f] of [[-74, -474, 1, F.krem], [4, -512, 1.15, F.gull], [82, -470, .95, F.krem]]) a.i({ x: bx, y: by, s: q }, () => { for (let i = 0; i < 6; i++) a.f(rund(19 * cos(i * 1.047), 19 * sin(i * 1.047), 13), f, { mork: f === F.gull ? F.gull2 : F.krem2, d: [2, -3] }); a.f(rund(0, 0, 11), f === F.gull ? F.rod : F.gull); }); });
        for (const k of [-1, 1]) bryn(a, k, k * 66 + v, -366, 34, (o.bryn ?? 0) * 13, o.sint ?? 0, 13);
        o.bak?.();
        if (o.foran) for (const k of [-1, 1]) { o.hold?.(k); luffe(k < 0 ? o.venstre : o.hoyre, k); } else for (const k of [-1, 1]) o.hold?.(k);
    });
}
/** Cellisten: kjole og hvitt oppe, badeshorts og klipp-klapper nede. (0,0) er midt under stolen. */
export function cellist(a, x, y, s, o = {}) {
    const m = o.aapen ?? 0, g = o.glad ?? 0, v = (o.vri ?? -.5) * 30, st = o.staa ?? 0, H = -64 * st;
    const haand = (hx, hy) => { a.f(rund(hx, hy, 27, 25), F.hud, { mork: F.hud2, d: [5, -5] }); };
    a.i({ x, y, s, r: o.r ?? 0 }, () => {
        a.f(rund(0, 4, 240, 18), 'rgba(20,33,58,.22)');
        a.s('M-96,-190 L-120,0 M96,-190 L120,0', F.tre2, 15); a.f(boks(-124, -204, 248, 30, 8), F.gull, { mork: F.gull2, d: [0, -8] });
        for (const k of [-1, 1]) { const kx = k * bl(158, 74, st), ky = bl(-196, -150, st); a.s(`M${k * 58},${n(-216 + H)} L${n(kx)},${n(ky)} L${n(kx * .96)},-22`, F.hud2, 46); a.s(`M${k * 58 + 4},${n(-220 + H)} L${n(kx + 4)},${n(ky - 3)} L${n(kx * .96 + 4)},-22`, F.hud, 36); a.s(`M${k * 54},${n(-222 + H)} L${n(bl(k * 54, kx, .72))},${n(bl(-222 + H, ky, .72))}`, F.rod, 74); a.f(rund(kx * .96 + k * 12, -10, 46, 15), F.sjo2); a.f(rund(kx * .96 + k * 10, -18, 38, 15), F.hud); a.s(`M${n(kx * .96 - 12)},-24 q${k * 20},-16 ${k * 36},6`, F.gull, 9); }
        a.i({ y: H }, () => {
            for (const k of [-1, 1]) a.f(`M${k * 30},-240 L${k * 104},-240 L${k * 128},-96 L${k * 70},-128Z`, F.natt, { sk: [0, -240, 0, -100, .3] }); // snippene på kjolen
            a.f('M-112,-226 C-130,-330 -124,-420 -96,-452 L-30,-478 H30 L96,-452 C124,-420 130,-330 112,-226Z', F.natt2, { mork: F.natt, d: [16, -8], sk: [-120, -230, 40, -340, .5], ly: [90, -430, 110, .35] }); a.f('M-40,-476 L0,-250 L40,-476Z', F.krem, { sk: [0, -250, 0, -420, .3] }); for (const q of [-380, -335]) a.f(rund(0, q, 6), F.natt);
            for (const k of [-1, 1]) a.f(`M${k * 34},-480 L${k * 76},-456 L${k * 60},-400 L${k * 4},-250Z`, F.natt); a.f('M0,-462 L-44,-486 V-438Z M0,-462 L44,-486 V-438Z', F.krem, { mork: F.krem2, d: [3, -4] }); a.f(rund(0, -462, 10), F.krem2);
            // hodet
            a.i({ x: 0, y: -474, r: o.hode ?? 0 }, () => {
                a.f('M-34,-30 H34 V14 Q0,34 -34,14Z', F.hud2); for (const k of [-1, 1]) a.f(rund(k * 96 - v * .4, -120, 19, 29), F.hud, { mork: F.hud2, d: [-4, -4] });
                a.f('M-150,-150 C-190,-250 -110,-330 0,-322 C120,-336 190,-240 142,-140 C180,-90 130,-50 108,-70 L-108,-70 C-140,-50 -186,-90 -150,-150Z', '#3a2a35', { sk: [-150, -70, 40, -240, .4], ly: [70, -290, 110, .35] });
                const R = 'M-92,-226 C-70,-262 70,-262 92,-226 L94,-96 C92,-26 50,2 0,2 C-50,2 -92,-26 -94,-96Z'; a.f(R, F.hud, { mork: F.hud2, d: [16, -6], sk: [-94, 0, 20, -110, .5] }); if (o.solbrent) { a.g.save(); a.g.globalAlpha = .4; a.g.fillStyle = '#ef5a44'; a.g.fill(new Path2D(R)); a.g.restore(); }
                a.f(`M-98,-196 C-110,-280 -30,-300 30,-280 C80,-300 126,-250 98,-190 C70,-240 20,-236 -10,-226 C-50,-236 -80,-226 -98,-196Z`, '#4d3846', { ly: [40, -270, 80, .4] });
                for (const k of [-1, 1]) oye(a, k * 42 + v, -140, 25, { blikk: o.blikk, blunk: o.blunk, lokk: o.lokk ?? .25, hud: F.hud }); for (const k of [-1, 1]) bryn(a, k, k * 42 + v, -180, 31, (o.bryn ?? 0) * 13, o.sint ?? 0, 15);
                const mx = v * 1.15, my = -48; if (m > .07) { const b = 30 + 9 * m, hh = 6 + 28 * m; a.f(rund(mx, my + 6, b, hh), '#4a1626'); a.i({ x: mx, y: my + 6, klipp: rund(0, 0, b, hh) }, () => { a.f(boks(-50, -hh - 4, 100, 12 + 6 * m), '#fffaf0'); a.f(rund(0, hh, b * .7, hh * .6), '#d9584f'); }); } else a.s(`M${n(mx - 32)},${n(my + 4 - 10 * g)} Q${n(mx)},${n(my + 4 + 16 * g)} ${n(mx + 32)},${n(my + 4 - 10 * g)}`, F.natt, 8);
                a.f(`M${n(v - 8)},-140 C${n(v * 2 + 2)},-126 ${n(v * 2.6)},-96 ${n(v * 2.2)},-84 C${n(v * 1.6)},-72 ${n(v * .7)},-74 ${n(v * .6)},-86Z`, '#e59a70', { mork: '#bf6d48', d: [6, -5] });
                a.i({ x: mx, y: -66, r: 0 }, () => a.f('M0,2 C-14,-14 -44,-14 -56,4 C-66,16 -86,10 -88,-8 C-80,24 -44,30 0,14 C44,30 80,24 88,-8 C86,10 66,16 56,4 C44,-14 14,-14 0,2Z', '#3a2a35'));
                if (o.svette) for (let i = 0; i < 3; i++) { const u = (o.svette * .5 + i * .37) % 1, qx = [-80, 78, -58][i], qy = -220 + u * 170; a.f(`M${qx},${n(qy - 15)} C${qx + 13},${n(qy + 4)} ${qx + 8},${n(qy + 13)} ${qx},${n(qy + 13)} C${qx - 8},${n(qy + 13)} ${qx - 13},${n(qy + 4)} ${qx},${n(qy - 15)}Z`, '#bfe6ee'); }
            });
            if (o.cello) cello(a, 44, 0 - H, 1, -.3);
            const V = o.venstre ?? [-60, -300], Q = o.hoyre ?? [150, -240];
            if (o.is) iskrem(a, Q[0] + 2, Q[1] - 28, 1.15, .06);
            for (const [k, P] of [[-1, V], [1, Q]]) { arm(a, [k * 100, -410], P, k * -34, 56, F.natt2, F.natt); const L = Math.hypot(P[0] - k * 100, P[1] + 410) || 1; a.f(rund(P[0] - (P[0] - k * 100) / L * 24, P[1] - (P[1] + 410) / L * 24, 27), F.krem); if (k > 0 && o.bue !== undefined) bue(a, P[0], P[1], o.bue); haand(...P); }
        });
    });
}
const bl = (p, q, u) => p + (q - p) * u;
/** Badegjest. (0,0) er mellom føttene. o: type 0-6, gaa (fase, 0 = står), redd 0-1, vink 0-1, t, snu */
const TYPER = [{ hud: '#eeb58a', haar: '#7b3b25', toy: '#d5412c', ring: 1, b: 1.25 }, { hud: '#8a5a3c', haar: '#2a1a1a', toy: '#f2b441', hatt: 1, drakt: 1, b: 1 }, { hud: '#f3c6a0', haar: '#e0912f', toy: '#1f8a8c', b: .82, h: .74 }, { hud: '#eeb58a', haar: '#ece0c4', toy: '#6d2f63', drakt: 1, knute: 1, b: 1.1 }, { hud: '#b57a50', haar: '#2a1a1a', toy: '#24375c', b: 1 }, { hud: '#5e3a28', haar: '#1d1216', toy: '#ef5d7a', drakt: 1, knute: 1, b: .85, h: .8 }];
export function gjest(a, x, y, s, o) {
    const T = TYPER[o.type], f = o.gaa ?? 0, R = o.redd ?? 0, V = o.vink ?? 0, B = 34 * T.b, h = T.h ?? 1, hopp = f ? Math.abs(sin(f)) * 9 : V ? Math.abs(sin(o.t * 6 + o.type)) * 10 * V : 0;
    a.i({ x, y: y - hopp, s: s * h, sx: o.snu ? -1 : 1, r: f ? .1 : 0 }, () => {
        for (const k of [-1, 1]) { const u = f ? sin(f + (k > 0 ? Math.PI : 0)) : 0; a.s(`M${k * 15},-84 Q${n(k * 16 + u * 24)},-44 ${n(k * 17 + u * 34)},${n(-6 - (f ? Math.max(0, cos(f + (k > 0 ? Math.PI : 0))) * 22 : 0))}`, T.hud, 19); }
        a.f(`M${-B},-86 C${-B * 1.2},-130 ${-B},-176 ${-B * .8},-186 H${B * .8} C${B},-176 ${B * 1.2},-130 ${B},-86Z`, T.drakt ? T.toy : T.hud, { sk: [-B, -86, B * .4, -140, .4] }); if (!T.drakt) a.f(boks(-B - 1, -112, B * 2 + 2, 42, 10), T.toy);
        for (const k of [-1, 1]) { const w = k * (o.t * 9 + o.type), up = Math.max(R, V), hx = k * (B + bl(20, 26, up)) + (R ? 7 * sin(o.t * 17 + k) : V * 12 * sin(w)), hy = bl(-104, R ? -262 : k > 0 ? -258 : -120, up); a.s(`M${k * B * .85},-172 Q${n(k * (B + 26))},${n(bl(-140, -196, up))} ${n(hx)},${n(hy)}`, T.hud, 16); }
        if (T.ring) { a.s(rund(0, -106, B + 20, 17), F.krem, 26); a.g.setLineDash([26, 26]); a.s(rund(0, -106, B + 20, 17), F.rod, 26); a.g.setLineDash([]); }
        if (T.knute) a.f(rund(0, -274, 15), T.haar); a.f(rund(0, -228, 31, 34), T.haar); a.f(rund(3, -221, 27, 30), T.hud); if (!T.hatt) a.f('M-28,-228 C-26,-268 30,-268 32,-228 C16,-244 -10,-244 -28,-228Z', T.haar);
        if (T.hatt) { a.f(rund(0, -246, 56, 12), F.krem2); a.f('M-28,-246 C-26,-282 26,-282 28,-246Z', F.krem); a.s('M-28,-250 H28', F.rod, 8); }
        for (const k of [-1, 1]) { a.f(rund(k * 10 + 6, -226, R > .5 ? 7 : 4.2, R > .5 ? 8 : 5), R > .5 ? '#fff' : F.natt); if (R > .5) a.f(rund(k * 10 + 7, -226, 3), F.natt); }
        if (R > .5) a.f(rund(6, -204, 8, 11), '#4a1626'); else a.s('M-4,-207 q10,10 20,0', F.natt, 4);
    });
}
export function badeand(a, x, y, s, r = 0) { a.i({ x, y, s, r }, () => { a.f('M-70,6 C-76,-30 -50,-34 -34,-30 C-20,-26 -10,-36 -14,-56 C-20,-96 44,-104 50,-62 C54,-44 44,-36 46,-24 C56,20 30,36 -10,36 C-50,36 -66,26 -70,6Z', F.gull, { mork: F.gull2, d: [8, -8] }); a.f('M46,-70 L84,-60 L48,-48Z', F.oran ?? '#e8792f'); a.f(rund(24, -70, 6), F.natt); a.s('M-30,2 q22,18 42,-2', F.gull2, 6); }); }
