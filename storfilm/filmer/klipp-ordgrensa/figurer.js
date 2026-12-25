// Herr Klok i passkontrollen, og ordene som kommer reisende. Hvert ord er en koffert: lokket er munnen, og kofferten viser hvor ordet kommer fra.
export const F = { natt: '#14213a', natt2: '#24375c', krem: '#fbeccb', krem2: '#e6c994', gull: '#f2b441', gull2: '#b87a24', rod: '#d5412c', rod2: '#93281f', sjo: '#1f8a8c', sjo2: '#14585f', hud: '#eeb58a', hud2: '#c97f58' };
const n = (x) => +x.toFixed(1), kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sin = Math.sin;
export const boks = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const rund = (x, y, r, ry = r, v = 0) => { const p = new Path2D(); p.ellipse(x, y, r, ry, v, 0, 7); return p; };

/** Øye. aapen 0-1, blikk [x, y] fra -1 til 1, lokk 0-1 (trøtt eller streng). */
function oye(a, x, y, r, { blikk = [0, 0], blunk = 0, lokk = 0, hud, kant = F.natt, vipper } = {}) {
    const h = r * 1.08 * (1 - blunk);
    if (h < r * .14) { a.s(`M${n(x - r)},${y} Q${x},${n(y + r * .45)} ${n(x + r)},${y}`, kant, r * .22); return; }
    a.f(rund(x, y, r + r * .1, h + r * .1), kant); a.f(rund(x, y, r, h), '#fffaf0');
    a.i({ x, y, klipp: rund(0, 0, r, h) }, () => { a.f(rund(blikk[0] * r * .42, blikk[1] * r * .42, r * .5), F.natt); a.f(rund(blikk[0] * r * .42 + r * .17, blikk[1] * r * .42 - r * .18, r * .15), '#fff'); if (lokk) a.f(boks(-r * 1.2, -r * 1.3, r * 2.4, r * 2.5 * lokk), hud); });
    if (lokk) { const ly = y - r * 1.3 + r * 2.5 * lokk, b = Math.sqrt(Math.max(0, r * r - (ly - y) ** 2)); a.s(`M${n(x - b)},${n(ly)} H${n(x + b)}`, kant, r * .16); }
    if (vipper) for (const [d, e] of [[.5, .85], [.85, .55], [1, .2]]) a.s(`M${n(x + vipper * d * r)},${n(y - e * h)} l${n(vipper * r * .28)},${n(-r * .26)}`, kant, r * .13);
}
export { oye };
/** Bryn. opp: løft i piksler, sint: 1 = innerst ned, -1 = innerst opp (bekymret). */
function bryn(a, k, x, y, b, opp, sint, w) { const inn = y - opp + sint * 13, ut = y - opp - sint * 9; a.s(`M${n(x + k * b)},${n(ut)} Q${n(x)},${n((inn + ut) / 2 - 11)} ${n(x - k * b)},${n(inn)}`, F.natt, w); }

// ---------- kofferten som snakker ----------
/** o: w, h, farge, mork, ord, px, font, ofarge, aapen, blikk, blunk, lokk, bryn, r (helling), hopp, gaa (beinfase), topp(a, w), lapper(a, w, h), arm [[x,y],[x,y]], vipper, solbriller, form */
export function koffert(a, x, y, s, o) {
    const { w, h, farge, mork } = o, d = 34 * (o.aapen ?? 0) + 3, ned = h * .56, opp = h - ned, g = o.gaa ?? 0, B = 58;
    a.i({ x, y, s }, () => {
        a.f(rund(0, 2, w * .56 * (1 - (o.hopp ?? 0) / 400), 17), 'rgba(20,33,58,.28)');
        a.i({ y: -(o.hopp ?? 0) }, () => {
            // bein og sko
            if (!o.hjul) for (const k of [-1, 1]) { const lf = Math.max(0, sin(g + (k > 0 ? Math.PI : 0))) * 24, fx = k * w * .24 + (g ? 16 * Math.cos(g + (k > 0 ? Math.PI : 0)) : 0); a.s(`M${n(k * w * .22)},${-B - 10} L${n(fx)},${n(-16 - lf)}`, F.natt, 17); a.f(`M${n(fx - 24)},${n(-lf)} v-14 q0,-17 20,-17 q12,0 20,12 l20,6 q8,4 8,13Z`, o.sko ?? F.rod); }
            else for (const k of [-1, 1]) { a.f(boks(k * w * .32 - 9, -B, 18, 34), F.natt); a.f(rund(k * w * .32, -22, 21), F.natt); a.i({ x: k * w * .32, y: -22, r: g }, () => { a.f(rund(0, 0, 9), F.krem2); a.s('M-9,0 H9', F.natt, 3); }); }
            a.i({ y: -B, r: o.r ?? 0 }, () => {
                const arm = (P, k) => { if (!P) return; const [hx, hy] = P, ax = k * w * .49, ay = -ned * .55, mx = (ax + hx) / 2 + k * 26, my = (ay + hy) / 2 + 34; a.s(`M${n(ax)},${n(ay)} Q${n(mx)},${n(my)} ${n(hx)},${n(hy)}`, o.armfarge ?? mork, o.armb ?? 24); if (o.armb) a.s(`M${n(ax)},${n(ay)} Q${n(mx)},${n(my)} ${n(hx)},${n(hy)}`, o.armlys, o.armb - 14); a.f(rund(hx, hy, 23), F.krem); a.s(`M${n(hx - 8)},${n(hy - 20)} v18 M${n(hx + 4)},${n(hy - 21)} v19`, F.krem2, 3.5); a.s(`M${n(hx - k * 18)},${n(hy + 6)} l${k * -11},-15`, F.krem, 13); };
                if (o.arm && !o.armForan) { arm(o.arm[0], -1); arm(o.arm[1], 1); }
                // innsiden: mørk, med rødt fôr som tunge
                { a.f(boks(-w / 2 + 10, -ned - d - 24, w - 20, d + 60, 12), '#3a1524'); a.i({ klipp: boks(-w / 2 + 10, -ned - d - 24, w - 20, d + 60, 12) }, () => { a.f(rund(0, -ned + 14, w * .27, 13 + d * .55), '#e2604f', { mork: '#b03a35', d: [0, -6] }); }); }
                // underdelen
                const U = boks(-w / 2, -ned, w, ned, [8, 8, 30, 30]); a.f(U, farge, { mork, d: [12, -12], sk: [-w / 2, 0, w * .2, -ned, .62], ly: [w * .3, -ned, w * .5, .35] }); o.stoff?.(a, U, w, h, ned, 0);
                if (!o.utenHjorner) for (const k of [-1, 1]) a.f(k < 0 ? `M${-w / 2},-50 q34,6 42,50 h-12 q-30,0 -30,-30Z` : `M${w / 2},-50 q-34,6 -42,50 h12 q30,0 30,-30Z`, o.beslag ?? F.gull, { mork: F.gull2, d: [0, -5] });
                if (o.ord) a.tekst(o.ord, 0, -ned * .5 + o.px * .35, o.px, o.ofarge ?? F.krem, o.font ?? 'Slab', { sperr: o.sperr ?? 0, kant: o.okant, kw: 9 }); o.lapper?.(a, w, ned);
                // overdelen er kjeven som løftes
                a.i({ x: -w * .5, y: -ned, r: -(o.aapen ?? 0) * .035 }, () => a.i({ x: w * .5, y: -d }, () => {
                    o.bak?.(a, w, opp); a.s(`M-52,${-opp - 2} v-20 q0,-20 20,-20 h64 q20,0 20,20 v20`, o.hank ?? mork, 17);
                    const O = boks(-w / 2, -opp, w, opp, [30, 30, 8, 8]); a.f(O, farge, { mork, d: [12, 8], sk: [0, 10, 0, -opp * .55, .4], ly: [w * .2, -opp, w * .55, .4] }); o.stoff?.(a, O, w, h, opp, 1);
                    if (!o.utenHjorner) for (const k of [-1, 1]) a.f(k < 0 ? `M${-w / 2},${-opp + 46} q32,-6 40,-46 h-10 q-30,0 -30,30Z` : `M${w / 2},${-opp + 46} q-32,-6 -40,-46 h10 q30,0 30,30Z`, o.beslag ?? F.gull);
                    if (!o.utenLaas) for (const k of [-1, 1]) a.f(boks(k * w * .36 - 17, -26, 34, 34, 6), o.beslag ?? F.gull, { mork: F.gull2, d: [3, -4] });
                    const oy = -opp + 4, r = o.oyer ?? 40, bx = o.avst ?? r * 1.12;
                    for (const k of [-1, 1]) { a.f(rund(k * bx, oy, r * 1.24), farge, { mork, d: [6, 5] }); if (!o.solbriller) oye(a, k * bx, oy, r, { blikk: o.blikk, blunk: o.blunk, lokk: o.lokk, hud: farge, vipper: o.vipper ? k : 0 }); const b = Array.isArray(o.bryn) ? o.bryn[k < 0 ? 0 : 1] : o.bryn ?? 0; if (!o.solbriller) bryn(a, k, k * bx, oy - r * 1.5, r * .78, b * 13, o.sint ?? 0, r * .24); }
                    o.topp?.(a, w, opp, oy);
                }));
                o.foran?.(a, w, h); if (o.arm && o.armForan) { arm(o.arm[0], -1); arm(o.arm[1], 1); }
            });
        });
    });
}
const lapp = (a, x, y, r, form, farge, tekst, px, tf = F.krem) => a.i({ x, y, r }, () => { a.f(form, F.krem); a.i({ s: .9 }, () => a.f(form, farge)); a.tekst(tekst, 0, px * .36, px, tf, 'Anton', { sperr: 1 }); });
const PENN = 'M0,0 C-30,-60 -34,-140 6,-210 C40,-150 34,-60 0,0Z';
/** Ordene i køen. Fargen, skriften og pynten viser hvor de kommer fra. */
export const ORD = {
    begynne: { w: 440, h: 330, farge: F.sjo, mork: F.sjo2, ord: 'BEGYNNE', px: 70, font: 'Slab', vipper: 1, oyer: 44, sko: F.rod, armfarge: F.sjo2,
        bak: (a, w, o) => a.i({ x: 118, y: -o - 4, r: .12 }, () => { a.f('M-64,0 C-74,-60 44,-86 66,-18 C70,2 -40,20 -64,0Z', F.rod, { mork: F.rod2, d: [6, -8] }); a.s('M4,-58 l6,-20', F.rod2, 9); }) },
    skrive: { w: 300, h: 400, farge: '#8a4a28', mork: '#5a2c1a', ord: 'Skrive', px: 86, font: 'Cor', ofarge: F.gull, sko: '#3b2018', oyer: 34, armfarge: '#5a2c1a', utenLaas: 1,
        stoff: (a, p, w, h, d, opp) => { a.f(boks(-w / 2 + 14, opp ? -d : -d, 16, d), '#5a2c1a'); a.s(boks(-w / 2 + 46, opp ? -d + 26 : -d - 40, w - 72, opp ? d + 40 : d + 14, 10), F.gull, 4); },
        bak: (a, w, o) => a.i({ x: 96, y: -o + 24, r: .32, s: .95 }, () => { a.f(PENN, F.krem, { mork: F.krem2, d: [8, -6] }); a.s('M0,20 C-4,-60 -2,-140 6,-200', F.gull2, 4); a.s('M-22,-110 l16,14 M-26,-80 l20,16 M28,-120 l-22,18', F.krem2, 4); }) },
    biskop: { w: 320, h: 350, farge: '#6d2f63', mork: '#451c42', ord: 'Biskop', px: 92, font: 'Cor', ofarge: F.gull, sko: '#2a1230', oyer: 34, lokk: .25, armfarge: '#451c42',
        topp: (a, w, o, oy) => a.i({ y: oy - 56 }, () => { a.f('M-82,6 L-92,-86 Q-56,-150 0,-206 Q56,-150 92,-86 L82,6Z', F.krem, { mork: F.krem2, d: [10, -8], sk: [-90, 0, 40, -60, .4] }); a.s('M0,-196 V4 M-84,-14 H84', F.gull, 15); a.f(rund(0, -86, 15), F.rod); }) },
    snekker: { w: 400, h: 290, farge: '#d9963f', mork: '#9a5f22', ord: 'SNEKKER', px: 82, font: 'Anton', ofarge: '#5a2c1a', sperr: 4, sko: '#5a2c1a', oyer: 36, bryn: .3, armfarge: '#9a5f22', beslag: '#7d8f98', 
        stoff: (a, p, w, h, d) => { for (let i = 0; i < 3; i++) a.s(`M${-w / 2 + 20},${n(-d + 22 + i * 44)} C${-w * .2},${n(-d + 12 + i * 44)} ${w * .1},${n(-d + 34 + i * 44)} ${w / 2 - 20},${n(-d + 20 + i * 44)}`, '#c07f2c', 4); },
        bak: (a, w, o) => { a.i({ x: -140, y: -o + 20, r: -.16 }, () => { a.f(boks(-11, -130, 22, 140, 6), '#7b3b25'); a.f('M-48,-168 h66 q30,6 40,30 h-30 v10 h-76Z', '#7d8f98', { mork: '#55656e', d: [0, -9] }); }); a.i({ x: 146, y: -o + 30, r: .5 }, () => { a.f('M-22,0 V-168 L34,-150 V0Z', '#b9c6ca', { mork: '#8496a0', d: [-8, 0] }); a.f('M-30,-164 q30,-56 74,-20 l-6,44 q-36,-22 -68,-6Z', '#7b3b25'); }); } },
    troye: { w: 360, h: 320, farge: F.rod, mork: F.rod2, ord: 'Trøye', px: 104, font: 'Kalam', ofarge: F.rod2, sko: '#7b3b25', oyer: 38, utenHjorner: 1, utenLaas: 1, hank: F.krem2, armb: 62, armfarge: F.rod2, armlys: F.rod, bryn: .5,
        stoff: (a, p, w, h, d, opp) => a.i({ klipp: p }, () => { if (opp) for (let r = 0; r < 2; r++) { let q = ''; for (let i = 0; i <= 18; i++) q += `${i ? 'L' : 'M'}${-w / 2 + i * 20},${n(-d + 54 + r * 30 + (i % 2 ? -10 : 10))} `; a.s(q, F.krem, 8); } else { a.f(boks(-w / 2 + 34, -d + 28, w - 68, d - 58, 18), F.krem); a.s(boks(-w / 2 + 44, -d + 38, w - 88, d - 78, 12), F.rod, 4); for (let i = 0; i < 18; i++) a.s(`M${-w / 2 + 10 + i * 20},-3 v-16`, F.rod2, 6); } }) },
    selfie: { w: 330, h: 400, farge: '#ef5d8f', mork: '#a83464', ord: 'selfie', px: 104, font: 'Outfit', ofarge: '#fff', hjul: 1, oyer: 38, solbriller: 1, armfarge: '#a83464', beslag: '#ffd0e0',
        stoff: (a, p, w, h, d) => { for (let i = -2; i <= 2; i++) if (i) a.s(`M${i * 56},${-d + 12} V-14`, '#d8487a', 6); },
        topp: (a, w, o, oy) => { a.f(`M-98,${oy - 32} h196 q8,68 -48,68 q-40,0 -46,-40 h-8 q-6,40 -46,40 q-56,0 -48,-68Z`, F.natt); a.s(`M-76,${oy - 16} l26,34 M20,${oy - 16} l26,34`, '#5f7ba8', 9); } },
};

// ---------- Herr Klok ----------
/** Hånd i hvit hanske. type: stopp | neve | pek | flat */
export function hanske(a, x, y, r, type, s = 1, sx = 1) { a.i({ x, y, r, s, sx }, () => { const K = (d, w) => { a.s(d, F.krem2, w + 7); }, L = (d, w) => a.s(d, '#fff6e0', w);
    const D = { stopp: [['M-30,-40 L-40,-108', 25], ['M-9,-46 L-12,-128', 26], ['M14,-46 L16,-124', 26], ['M36,-38 L43,-100', 23], ['M-34,-8 L-70,-44', 25]], pek: [['M-26,-38 L-28,-138', 26], ['M-2,-38 L-2,-62', 26], ['M20,-36 L20,-58', 25], ['M-30,-6 L-54,-34', 24]], neve: [['M-26,-34 L-26,-56', 27], ['M-3,-38 L-3,-62', 27], ['M20,-36 L20,-58', 26], ['M-32,-10 L-12,-26', 24]] }[type];
    for (const [d, w] of D) K(d, w); a.f(boks(-46, -50, 92, 76, 30), F.krem2); for (const [d, w] of D) L(d, w); a.f(boks(-42, -48, 84, 70, 28), '#fff6e0', { sk: [-40, 30, 20, -40, .3] }); a.f(boks(-44, 12, 88, 26, 8), '#fff6e0', { mork: F.krem2, d: [0, -8] }); }); }
export function arm(a, [sx, sy], [hx, hy], bend, b = 86, farge = F.natt2, mork = F.natt) { const mx = (sx + hx) / 2, my = (sy + hy) / 2, L = Math.hypot(hx - sx, hy - sy) || 1, ex = mx - (hy - sy) / L * bend, ey = my + (hx - sx) / L * bend, d = `M${n(sx)},${n(sy)} Q${n(ex * 2 - mx)},${n(ey * 2 - my)} ${n(hx)},${n(hy)}`; a.s(d, mork, b); a.i({ x: 5, y: -7 }, () => a.s(d, farge, b - 18)); return Math.atan2(hy - (ey * 2 - my), hx - (ex * 2 - mx)); }
const STRIKK = (a) => { a.f('M-196,340 C-200,130 -170,50 -84,16 L0,170 L84,16 C170,50 200,130 196,340Z', F.rod, { mork: F.rod2, d: [10, -6], sk: [-200, 340, 60, 120, .4] }); a.s('M-84,18 L0,172 L84,18', F.krem, 17); for (const y of [214, 252, 290]) { let q = ''; for (let i = 0; i <= 20; i++) q += `${i ? 'L' : 'M'}${-190 + i * 19},${y + (i % 2 ? -11 : 11)} `; a.s(q, y === 252 ? F.gull : F.krem, 9); } };
/** o: vri (-1..1), blikk, blunk, lokk, bryn [v, h] (høyde) + sint, aapen (munn 0-1), munn (rolig|sur|redd|smil), rod (0-1 rød i ansiktet), svette (t), jakke (0-1 åpen), nikk, lue (løft), merke: fn */
export function klok(a, o = {}) {
    const j = o.jakke ?? 0, v = (o.vri ?? .4) * 26, sv = o.svai ?? 0;
    a.i({ r: sv * .3 }, () => {
        a.f('M-60,-60 H60 V60 H-60Z', F.hud2); // hals
        a.f('M-90,14 L0,190 L90,14 Q0,60 -90,14Z', F.krem); a.f('M-20,40 h40 l8,22 -16,20 18,96 -30,30 -30,-30 18,-96 -16,-20Z', '#e0912f', { mork: '#a8621a', d: [8, -4] }); STRIKK(a); a.f('M-14,52 h28 l14,96 -28,36 -28,-36Z', '#e0912f', { mork: '#a8621a', d: [8, -4] }); a.f(boks(-22, 34, 44, 32, 9), '#e0912f', { mork: '#a8621a', d: [0, -6] });
        for (const k of [-1, 1]) a.i({ x: k * j * 84, y: j * 6, r: k * j * .1 }, () => {
            a.f(k < 0 ? 'M2,340 L2,196 L-86,8 C-170,34 -216,70 -226,340Z' : 'M-2,340 L-2,196 L86,8 C170,34 216,70 226,340Z', F.natt2, { mork: F.natt, d: [k < 0 ? 16 : -10, -8], sk: k < 0 ? [-226, 340, 0, 120, .5] : [60, 340, 60, 160, .4], ly: [k * 160, 40, 150, .3] });
            a.f(k < 0 ? 'M-86,8 L-124,62 L-88,84 L-106,104 L2,216 L2,190Z' : 'M86,8 L124,62 L88,84 L106,104 L-2,216 L-2,190Z', F.natt); a.f(boks(k * 172 - 50, 24, 100, 30, 10), F.gull, { mork: F.gull2, d: [0, -8] }); for (let i = -2; i <= 2; i++) a.s(`M${k * 172 + i * 18},50 v14`, F.gull2, 7);
            if (k < 0) for (const y of [240, 300]) a.f(rund(-26, y, 11), F.gull, { mork: F.gull2, d: [2, -3] }); else { a.i({ x: 134, y: 176 }, () => skilt(a, o)); }
        });
        a.i({ y: -10 + (o.nikk ?? 0) * 60, r: (o.nikk ?? 0) * .3 + sv }, () => {
            for (const k of [-1, 1]) a.f(rund(k * 104 - v * .5, -196, 24, 36, k * .1), F.hud, { mork: F.hud2, d: [-5, -5] });
            const R = 'M-100,-330 L100,-330 L106,-150 C108,-66 74,14 0,18 C-74,14 -108,-66 -106,-150Z'; a.f(R, F.hud, { mork: F.hud2, d: [20, -8], sk: [[-106, 0, 30, -150, .55], [0, -335, 0, -262, .7]] });
            const rk = o.rod ?? 0; if (rk > 0) { a.g.save(); a.g.globalAlpha = .55 * rk; a.g.globalCompositeOperation = 'multiply'; a.g.fillStyle = '#ef5a44'; a.g.fill(new Path2D(R)); a.g.restore(); }
            a.s(`M${n(-52 + v)},-20 Q${n(v)},-6 ${n(52 + v)},-20`, F.hud2, 5); // hake
            // munn
            const m = o.aapen ?? 0, mx = v * 1.15, my = -66, M = o.munn ?? 'sur';
            if (m > .08) { const b = 36 + 12 * m, hh = 8 + 34 * m; a.f(rund(mx, my, b, hh), '#4a1626'); a.i({ x: mx, y: my, klipp: rund(0, 0, b, hh) }, () => { a.f(boks(-60, -hh - 4, 120, 14 + 8 * m), '#fffaf0'); a.f(rund(0, hh, b * .7, hh * .6), '#d9584f'); }); }
            else a.s({ sur: `M${n(mx - 46)},${my + 10} Q${n(mx)},${my - 14} ${n(mx + 46)},${my + 10}`, rolig: `M${n(mx - 40)},${my} H${n(mx + 40)}`, smil: `M${n(mx - 48)},${my - 10} Q${n(mx)},${my + 28} ${n(mx + 48)},${my - 10}`, redd: `M${n(mx - 44)},${my + 4} q11,-14 22,0 t22,0 t22,0 t22,0` }[M], F.natt, 9);
            // øyne, briller, bryn og nese
            const E = [-46, 46], B = o.bryn ?? [0, 0], si = o.sint ?? 0; E.forEach((x, i) => oye(a, x + v, -196, 27, { blikk: o.blikk, blunk: o.blunk, lokk: o.lokk ?? .22, hud: F.hud }));
            E.forEach((x, i) => bryn(a, i ? 1 : -1, x + v, -242, 35, B[i] * 17, si, 17));
            a.f(`M${n(v - 12)},-206 C${n(v * 2.2 + 8)},-190 ${n(v * 2.5 + 30)},-130 ${n(v * 2.3 + 20)},-112 C${n(v * 2 + 4)},-94 ${n(v - 20)},-98 ${n(v - 26)},-112Z`, '#e59a70', { mork: '#bf6d48', d: [8, -7] });
            if (o.svette) for (let i = 0; i < 3; i++) { const u = (o.svette * .45 + i * .37) % 1, x = [-88, 84, -70][i], y = -290 + u * 190; a.f(`M${x},${n(y - 17)} C${x + 15},${n(y + 5)} ${x + 9},${n(y + 15)} ${x},${n(y + 15)} C${x - 9},${n(y + 15)} ${x - 15},${n(y + 5)} ${x},${n(y - 17)}Z`, '#bfe6ee', { mork: '#6fb4c4', d: [3, -2] }); }
            // lua
            a.i({ y: -(o.lue ?? 0) * 40, r: (o.lue ?? 0) * -.08 }, () => { a.f('M-186,-432 C-176,-520 176,-520 186,-432 C170,-392 128,-366 116,-352 H-116 C-128,-366 -170,-392 -186,-432Z', F.natt2, { mork: F.natt, d: [16, -10], sk: [-186, -350, 40, -470, .5], ly: [110, -480, 150, .4] }); a.f(boks(-118, -366, 236, 48, 6), F.rod, { mork: F.rod2, d: [10, -5] }); a.f(`M-126,-322 H126 C130,-290 ${n(80 + v)},-272 ${n(v)},-270 C${n(-80 + v)},-272 -130,-290 -126,-322Z`, F.natt, { ly: [60, -310, 110, .35] }); a.f(rund(v * .8, -412, 40), F.gull, { mork: F.gull2, d: [4, -6] }); a.tekst('Å', v * .8, -394, 52, F.natt, 'Slab'); });
        });
    });
}
/** Navneskiltet. o.stempel [herr, klok] fra 0 til 1. */
export function skilt(a, o = {}) { a.f(boks(-78, -27, 156, 54, 8), F.gull2); a.f(boks(-76, -29, 152, 52, 8), F.krem, { sk: [-76, 30, 20, -20, .22] }); a.tekst('HERR KLOK', 0, 1, 20.5, F.natt, 'Slab');
    (o.stempel ?? []).forEach((u, i) => { if (u <= 0) return; a.i({ x: i ? 37 : -35, y: i ? 13 : 14, r: i ? .07 : -.08, s: 1 + 1.6 * (1 - kl(u)) }, () => { a.f(boks(-31, -8.5, 62, 17, 3), F.krem); a.s(boks(-31, -8.5, 62, 17, 3), F.rod, 2); a.tekst('LÅNORD', 0, 5.4, 12.5, F.rod, 'Anton', { sperr: 1 }); }); }); }
