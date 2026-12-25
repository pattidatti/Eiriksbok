// Menneskene i filmen, tegnet som middelalderens glassmalere gjorde det: hele glassbiter for drakt og hud, og ansikt og folder malt på med svart.
// En stående voksen er 300 høy med føttene i (0,0) og ser mot høyre. Hodet har halsen i (0,0) og er 60 høyt.
export const F = { rubin: '#d01f35', vin: '#8c1530', kobolt: '#2146c4', natt: '#142a72', dyp: '#0f1d55', asur: '#4b9be6', is: '#bfe0f2', gull: '#f7bd2e', rav: '#e07f28', sand: '#e8cf98', stein: '#b99a68', stein2: '#8d7148', gronn: '#2a9c5f', mork: '#176045', lilla: '#7a3aa6', plomme: '#4a2a6e', lys: '#fbf0cf', hud: '#e6b083', hud2: '#c48f62', brun: '#8a5330', brun2: '#5e3722', gra: '#8f93a6', hvit: '#dcd6c4', sno: '#dfe9f2' };
// Drakter: [hoveddel, mørk del, forkle, erme]. Svart ull blir mørk blå og plomme i glass, slik det ofte var i ekte vinduer.
export const DRAKT = { svart: ['#3c4488', '#2a2f66', '#565fae', '#4a5299'], brun: ['#8a5a34', '#623d22', '#a8713f', '#97643a'], hvit: ['#cfc8b2', '#a59d86', '#5b6194', '#dbd4c0'], gra: ['#8a8fa8', '#64687f', '#a3a8bf', '#969bb3'], plomme: ['#6a3f8a', '#472960', '#8453a8', '#774996'], gronn: ['#2f8f5b', '#1d6340', '#d9b45a', '#3aa368'], rod: ['#c23340', '#87202d', '#e8cf98', '#d44650'], blaa: ['#3f7fd0', '#29579a', '#f4efe2', '#5290dc'], rust: ['#c4682c', '#8c451c', '#e8cf98', '#d67a38'] };
const sin = Math.sin, cos = Math.cos, kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export function folk(v) {
    const { fl, mal, malf, sirk } = v;
    /** o: haar (farge), type 'tonsur' | 'haar' | 'hette' | 'nonne' | 'skaut' | 'hatt', skjegg, blunk 0..1, syng 0..1, blikk -1..1, gammel, hud */
    function hode(x, y, s, r, o = {}) {
        const H = o.haar ?? F.brun, hud = o.hud ?? F.hud, ty = o.type ?? 'tonsur', bl = o.blunk ?? 0, sy = o.syng ?? 0, bk = (o.blikk ?? 0) * 1.3, ned = o.ned ?? 0; v.i(x, y, s, r, () => {
            fl('M-10,-8 L-12,12 L12,12 L9,-6 Z', o.hud2 ?? F.hud2, 2.4);
            if (ty === 'hette') fl('M-27,14 C-33,-24 -30,-58 -4,-68 C14,-70 27,-54 25,-34 C24,-20 22,-2 25,14 Z', o.hette ?? '#2a2f66', 3);
            if (ty === 'nonne') fl('M-31,26 C-36,-20 -32,-62 0,-66 C24,-66 28,-44 26,-26 C24,-8 24,8 30,24 Z', o.hette ?? '#2a2f66', 3);
            if (ty === 'langt') fl('M-19,-30 C-27,-10 -28,12 -22,28 L4,24 L14,-10 Z', H, 2.6);
            // ansiktet
            fl(`M-17,-34 C-18,-56 17,-59 20,-38 C20,-32 22,-28 21,-22 C20,${-10 + sy * 3} 13,${1 + sy * 5} 4,${2 + sy * 5} C-7,1 -15,-12 -17,-34 Z`, hud, 2.6);
            if (ty === 'tonsur') { fl('M-15,-49 C-10,-63 13,-63 18,-50 C8,-46 -6,-46 -15,-49 Z', hud, 2.2); fl('M-16,-21 C-23,-30 -24,-46 -16,-52 C-6,-46 9,-46 18,-51 C23,-46 22,-40 20,-36 C12,-42 1,-42 -6,-39 C-9,-34 -9,-27 -11,-20 Z', H, 2.4); mal('M-19,-46 L-17,-28 M-15,-49 L-13,-30 M-9,-47 L-9,-40 M-2,-46 L-2,-42 M5,-46 L6,-42 M12,-48 L14,-41', 1.1, .7); }
            if (ty === 'haar' || ty === 'langt') { fl('M-16,-20 C-26,-34 -24,-62 2,-64 C22,-64 26,-48 21,-35 C14,-42 4,-44 -5,-40 C-9,-34 -9,-26 -11,-18 Z', H, 2.4); mal('M-18,-50 C-14,-58 -4,-61 4,-60 M-19,-40 C-16,-50 -4,-55 10,-53 M-16,-28 C-16,-40 -8,-46 2,-47', 1.1, .7); }
            if (ty === 'skaut') { fl('M-17,-14 C-28,-30 -26,-62 2,-65 C24,-65 27,-48 21,-37 C12,-44 0,-44 -7,-38 C-10,-30 -8,-20 -10,-12 L-24,10 Z', o.skaut ?? F.hvit, 2.6); mal('M-19,-48 C-12,-57 4,-60 16,-55 M-19,-34 C-15,-46 -4,-50 4,-51', 1.2, .55); }
            if (ty === 'nonne') { fl('M-18,18 C-22,-16 -22,-52 2,-56 C20,-57 24,-42 22,-28 C24,-8 20,8 22,18 Z M-10,-34 C-10,-18 -4,-2 6,-1 C15,-3 19,-16 19,-30 C18,-46 -8,-48 -10,-34 Z', F.hvit, 2.2); mal('M-15,10 C-10,2 0,6 6,7 C12,7 16,4 18,2 M-15,-30 C-15,-14 -10,-4 -4,2', 1.1, .5); }
            if (ty === 'hatt') { fl('M-16,-20 C-22,-32 -20,-44 -14,-46 L18,-46 C21,-42 20,-38 19,-34 C10,-40 0,-40 -6,-38 L-10,-20 Z', H, 2.2); fl('M-30,-43 C-14,-50 22,-51 34,-42 C28,-38 -20,-38 -30,-43 Z', o.hatt ?? F.sand, 2.4); fl('M-15,-46 C-14,-68 16,-68 19,-47 Z', o.hatt ?? F.sand, 2.4); }
            // skjegg
            if (o.skjegg) { fl(`M-14,-20 C-9,-14 -4,-14 2,-17 C8,-19 16,-18 21,-21 C23,${-4 + sy * 3} ${18},${10 + o.skjegg * 12} 7,${10 + o.skjegg * 18} C-6,${8 + o.skjegg * 12} -14,-4 -14,-20 Z`, H, 2.2); mal(`M-6,-8 C-4,2 0,8 4,${8 + o.skjegg * 10} M1,-6 C3,2 6,6 7,${8 + o.skjegg * 10} M15,-8 C14,0 12,6 10,${8 + o.skjegg * 10}`, 1.1, .7); }
            // trekk
            v.i(-1.6, 0, 1, 0, () => { const a = .95; mal('M-2,-35 C1,-38 5,-38 8,-36 M12.5,-36 C15,-38 18,-38 20,-36', 1.7, a); mal('M10.5,-35 C10.5,-29 15,-24 13.6,-21.4 C12,-20 9,-20 7.6,-21.6', 1.4, a);
            if (bl < .6) { mal(`M-1.5,-29 C1,-32 5.5,-32 7.5,-29 C5,-27 1,-27 -1.5,-29 Z M13,-29 C14.6,-31.6 17.6,-31.6 18.8,-29 C17.4,-27 15,-27 13,-29 Z`, 1.2, a); v.d.fillStyle = 'rgb(255,255,0)'; for (const ex of [3.2, 15.9]) { v.d.beginPath(); v.d.arc(ex + bk, -29.4 + ned * 1.2, 1.75, 0, 7); v.d.fill(); } } else mal('M-1.5,-29 C1,-26.6 5.5,-26.6 7.5,-29 M13,-29 C15,-26.6 18.4,-26.6 19.6,-29', 1.5, a);
            if (sy > .15) malf(`M6.5,-13 C8,${-15 - sy} 13,${-15 - sy} 14.5,-13 C14,${-10 + sy * 6} 8,${-10 + sy * 6} 6.5,-13 Z`, .95); else mal(`M5.5,-12.6 C8,${-11.4 + (o.smil ?? 0) * 1.6} 12,${-11.4 + (o.smil ?? 0) * 1.6} 15,${-13 - (o.smil ?? 0)}`, 1.5, a);
            mal('M7,-6.5 C9,-5.5 11,-5.5 13,-6.8', 1, .5); mal('M-10,-22 C-9,-12 -4,-5 2,-2', 3, .22); });
            if (o.gammel) mal('M1,-44 C6,-46 12,-46 17,-44 M3,-41 C7,-43 12,-43 16,-41 M-4,-26 C-2,-24 0,-23 2,-23 M4,-20 C4,-17 4,-15 3,-12 M17,-20 C18,-17 18,-15 17,-12', 1, .7);
        });
    }
    /** Hånd som peker langs vinkelen r. holder: lukket rundt noe */
    function hand(x, y, r, s = 1, hud = F.hud, holder = 0) { v.i(x, y, s, r, () => { if (holder) { fl('M-6,-8 C4,-11 14,-10 17,-4 C19,3 14,9 5,10 C-2,10 -7,6 -6,-8 Z', hud, 1.5); mal('M15,-3 L7,-3 M16,1 L7,1 M14,5 L7,5', 1.1, .8); } else { fl('M-6,-7 C4,-10 12,-9 26,-4 C29,-2 28,1 25,1 L16,2 C22,4 22,8 17,8 C8,10 -2,9 -6,7 Z', hud, 1.5); mal('M12,-3 L25,-1.5 M10,1.5 L17,2', 1.1, .8); } }); }
    /** Arm med vidt erme fra skulder til håndledd. bøy: hvilken vei albuen peker */
    function arm(x0, y0, x1, y1, f, o = {}) {
        const L1 = o.l1 ?? 62, L2 = o.l2 ?? 66, dx = x1 - x0, dy = y1 - y0, D = Math.min(Math.hypot(dx, dy), L1 + L2 - 1), a = Math.atan2(dy, dx), b = Math.acos(kl((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)) * (o.boy ?? 1), ex = x0 + cos(a + b) * L1, ey = y0 + sin(a + b) * L1, hx = x0 + cos(a) * D, hy = y0 + sin(a) * D, r2 = Math.atan2(hy - ey, hx - ex), r1 = a + b, n = (x, y, r, w) => [x - sin(r) * w, y + cos(r) * w], w0 = o.w0 ?? 15, w1 = o.w1 ?? 17, w2 = o.w2 ?? 22, vid = o.vid ?? 12;
        const p = [n(x0, y0, r1, -w0), n(ex, ey, (r1 + r2) / 2, -w1), n(hx, hy, r2, -w2 * .6), n(hx, hy, r2, w2 * .6), n(ex, ey, (r1 + r2) / 2, w1), n(x0, y0, r1, w0)];
        if (o.haand !== 0) hand(hx + cos(r2) * 4, hy + sin(r2) * 4, r2 + (o.hr ?? 0), o.hs ?? 1.05, o.hud, o.holder);
        const heng = vid ? ` L${hx - cos(r2) * 8},${hy - sin(r2) * 8 + w2 * .6 + vid}` : ''; fl(`M${p[0]} Q${p[1]} ${p[2]} L${p[3]}${heng} Q${n(ex, ey, r2, w1 + 5)} ${p[5]} Z`, f, 3);
        mal(`M${n(hx, hy, r2, -w2 * .3)} Q${n(ex, ey, (r1 + r2) / 2, 0)} ${n(x0, y0, r1, 2)} M${n(hx - cos(r2) * 20, hy - sin(r2) * 20, r2, w2 * .4)} Q${n(ex, ey, r2, w1 * .7)} ${n(ex, ey, r1, w1 * .1)}`, 1.5, .6); return [hx, hy, r2, ex, ey];
    }
    /** Stående eller gående. o: drakt, gaa (fase i radianer, undefined = står), hV og hH = hendenes sted, helning, hode-valg i o.h, foran(fn) */
    function staa(x, y, s, o = {}) {
        const K = DRAKT[o.drakt ?? 'svart'], g = o.gaa, sv = g === undefined ? sin((o.t ?? 0) * 1.1 + x) * 1.2 : sin(g) * 13, lo = g === undefined ? 0 : Math.abs(cos(g)) * 4, he = o.helning ?? 0, bond = o.bonde; v.hel(() => v.i(x, y - lo * s, s, he, () => {
            const fo = g === undefined ? [-14, 16] : [-6 - sin(g) * 30, 8 + sin(g) * 30], fot = bond ? -70 : 0;
            if (bond) for (const q of fo) fl(`M${q * .4 - 11},-90 L${q - 9},-8 L${q + 9},-8 L${q * .4 + 11},-90 Z`, K[1], 2.6); for (const q of fo) fl(`M${q - 10},2 C${q - 12},-12 ${q + 4},-14 ${q + 10},-8 C${q + 20},-6 ${q + 26},0 ${q + 24},3 Z`, F.brun2, 2.4);
            if (o.hB) arm(6, -205, ...o.hB, K[1], { boy: 1, ...o.aB });
            const h0 = fot - 4, A = `M-18,-226 C-34,-216 -36,-190 -38,-150 C-42,-100 ${-46 + sv * .4},-50 ${-54 + sv},${h0} L${-14 + sv * .7},${h0 + 3} C-14,-60 -12,-140 -8,-222 Z`, B = `M-8,-226 C-14,-140 -14,-60 ${-16 + sv * .7},${h0 + 3} L${20 + sv * .5},${h0 + 4} C20,-60 20,-150 14,-226 Z`, C = `M12,-226 C20,-150 20,-60 ${18 + sv * .5},${h0 + 4} L${50 + sv * .6},${h0} C44,-60 38,-120 34,-160 C32,-196 28,-216 16,-226 Z`;
            fl(A, K[1], 3); fl(C, K[0], 3); fl(B, bond ? K[0] : K[2], 3);
            mal(`M-28,-150 C-32,-100 ${-34 + sv * .5},-50 ${-38 + sv},${h0 - 4} M-20,-120 C-22,-80 ${-22 + sv},-40 ${-26 + sv},${h0 - 6} M26,-150 C30,-100 ${32 + sv * .4},-50 ${36 + sv * .5},${h0 - 6} M0,-190 C-2,-130 -2,-70 ${-2 + sv * .6},${h0 - 8} M10,-100 C10,-70 10,-40 ${10 + sv * .5},${h0 - 6}`, 1.8, .6); mal(`M-34,-150 C-40,-100 -44,-50 ${-50 + sv},${h0}`, 6, .25);
            if (bond || o.belte) { fl('M-37,-140 L37,-140 L38,-128 L-38,-128 Z', F.brun2, 2.2); sirk(12, -134, 5, F.gull, 1.8); } if (o.bak) o.bak();
            const hx = o.hodeX ?? 2, hy = -226; hode(hx, hy, o.hs ?? 1.12, (o.nikk ?? 0) - he, o.h);
            if (!bond && o.h?.type !== 'nonne') { fl('M-27,-204 C-30,-226 -16,-236 -10,-236 C0,-226 12,-226 18,-234 C28,-230 32,-218 28,-204 C14,-194 -12,-194 -27,-204 Z', K[0], 2.8); mal('M-20,-212 C-8,-204 12,-204 22,-212 M-16,-222 C-4,-214 10,-214 18,-222', 1.5, .6); } else if (bond) fl('M-20,-224 C-8,-214 10,-214 18,-224 L22,-214 C10,-204 -12,-204 -24,-214 Z', K[2], 2.4);
            if (o.midt) o.midt(); if (o.hF) { const q = arm(-4, -206, ...o.hF, K[3], { boy: 1, ...o.aF }); if (o.ting) o.ting(q); } if (o.kors) { mal('M4,-196 L14,-168 L22,-196', 1.4, .8); fl('M11,-168 L17,-168 L17,-161 L24,-161 L24,-155 L17,-155 L17,-140 L11,-140 L11,-155 L4,-155 L4,-161 L11,-161 Z', F.gull, 1.8); } if (o.foran) o.foran();
        }));
    }
    /** Sittende skriver mot høyre, setet i (x,y) 0 = gulvet. hF = høyre hånd (pennen), hB = venstre hånd på arket */
    function sitt(x, y, s, o = {}) {
        const K = DRAKT[o.drakt ?? 'svart'], pu = sin((o.t ?? 0) * 1.4) * 1.2, he = o.helning ?? .1; v.hel(() => v.i(x, y, s, 0, () => {
            fl('M-46,-96 L44,-96 L44,-84 L-46,-84 Z', F.brun, 3); fl('M-40,-84 L-28,-84 L-34,0 L-46,0 Z', F.brun2, 3); fl('M26,-84 L38,-84 L44,0 L32,0 Z', F.brun2, 3);
            fl('M86,2 C82,-12 96,-14 104,-8 C114,-6 120,0 118,3 Z', F.brun2, 2.4); fl('M66,2 C62,-10 76,-14 84,-8 C94,-6 100,0 98,3 Z', F.brun2, 2.4);
            fl('M-44,-96 C-48,-126 -20,-134 10,-132 L78,-128 C98,-124 100,-104 98,-84 L108,-6 L60,-2 L56,-82 L-10,-88 Z', K[0], 3); fl('M56,-128 L78,-128 C98,-124 100,-104 98,-84 L108,-6 L84,-4 L78,-90 C76,-104 68,-108 40,-108 Z', K[1], 3); mal('M-30,-104 C0,-112 40,-108 66,-98 M66,-96 L72,-10 M90,-100 L98,-14', 1.8, .6);
            v.i(-6, -108, 1, he, () => { if (o.hB) { const [a, b] = inv(o.hB, he); arm(14, -98 + pu, a, b, K[1], { boy: 1, ...o.aB }); }
                fl(`M-36,10 C-46,-40 -40,-96 -18,${-118 + pu} L20,${-118 + pu} C36,-96 40,-40 34,12 Z`, K[0], 3); fl(`M-6,${-118 + pu} L20,${-118 + pu} C36,-96 40,-40 34,12 L6,12 C10,-40 8,-90 -6,${-118 + pu} Z`, K[2], 3); mal('M-28,-4 C-34,-40 -30,-80 -16,-104 M-14,4 C-18,-30 -14,-70 -6,-96 M20,4 C24,-30 22,-70 14,-100', 1.8, .6);
                hode(8, -118 + pu, 1.12, (o.nikk ?? .22) - he, o.h); fl(`M-26,${-94 + pu} C-32,${-116 + pu} -16,${-128 + pu} -8,${-128 + pu} C2,${-118 + pu} 16,${-118 + pu} 24,${-125 + pu} C33,${-120 + pu} 34,${-108 + pu} 28,${-96 + pu} C14,${-86 + pu} -10,${-86 + pu} -26,${-94 + pu} Z`, K[0], 2.8); mal(`M-18,${-104 + pu} C-6,${-96 + pu} 12,${-96 + pu} 22,${-103 + pu}`, 1.5, .6); if (o.midt) o.midt();
                if (o.hF) { const [a, b] = inv(o.hF, he); const q = arm(-4, -96 + pu, a, b, K[3], { boy: 1, ...o.aF }); if (o.ting) o.ting(q, he); } }); }));
        function inv([hx, hy], r) { const a = hx + 6, b = hy + 108; return [a * cos(-r) - b * sin(-r), a * sin(-r) + b * cos(-r)]; }
    }
    /** Knelende i bønn mot høyre */
    function kne(x, y, s, o = {}) { const K = DRAKT[o.drakt ?? 'svart'], pu = sin((o.t ?? 0) * 1.2 + x) * 1; v.hel(() => v.i(x, y, s, 0, () => {
        fl('M-86,2 C-92,-10 -80,-16 -70,-12 L-56,2 Z', F.brun2, 2.4); fl('M-80,0 C-70,-40 -40,-70 -14,-84 L34,-84 C44,-50 44,-20 42,2 Z', K[0], 3); fl('M6,-84 L34,-84 C44,-50 44,-20 42,2 L10,2 C14,-30 12,-60 6,-84 Z', K[2], 3); mal('M-62,-8 C-50,-36 -30,-56 -8,-70 M-36,-6 C-26,-30 -14,-50 0,-62 M24,-70 C30,-40 30,-20 28,-6', 1.8, .6);
        fl(`M-30,-78 C-38,-120 -32,-170 -14,${-192 + pu} L20,${-192 + pu} C34,-170 40,-120 36,-78 Z`, K[0], 3); mal('M-20,-86 C-26,-120 -22,-150 -8,-176', 1.8, .6); hode(8, -194 + pu, 1.12, o.nikk ?? .18, { ...o.h, blunk: o.blunk ?? 1 }); if (!o.bonde) fl(`M-24,${-170 + pu} C-30,${-192 + pu} -14,${-204 + pu} -6,${-204 + pu} C4,${-194 + pu} 16,${-194 + pu} 24,${-201 + pu} C33,${-196 + pu} 34,${-184 + pu} 28,${-172 + pu} C14,${-162 + pu} -10,${-162 + pu} -24,${-170 + pu} Z`, K[0], 2.8);
        fl(`M58,${-164 + pu} C60,${-180 + pu} 70,${-192 + pu} 76,${-192 + pu} C80,${-188 + pu} 74,${-166 + pu} 68,${-152 + pu} Z`, o.h?.hud ?? F.hud, 2.2); arm(0, -166 + pu, 58, -152 + pu, K[3], { haand: 0, boy: 1, l1: 48, l2: 44 }); })); }
    return { hode, hand, arm, staa, sitt, kne };
}
