// Gravmaleri: flate jordfarger på kalkpuss, rødbrun strek, hode i profil og øyet rett forfra, slik egypterne malte folk.
export const F = { puss: '#ecd9ae', puss2: '#dcc28c', strek: '#4a2418', rust: '#a8452b', rust2: '#7d2f1e', bla: '#2f6f8f', bla2: '#1f4d68', gronn: '#5f8a5a', gull: '#dca23a', gull2: '#ab7322', hvit: '#f8f0da', svart: '#2b2430', svart2: '#463c4e', hud: '#b8683e', hud2: '#94502d', natt: '#1f2f4a', rosa: '#d98a78' };
const NAA = new Map(), P = (d) => { if (typeof d !== 'string') return d; let p = NAA.get(d); if (!p) { if (NAA.size > 5000) NAA.clear(); NAA.set(d, (p = new Path2D(d))); } return p; }, sin = Math.sin, cos = Math.cos, n = (x) => +x.toFixed(1), kl = (x) => Math.min(1, Math.max(0, x)), bl = (a, b, u) => a + (b - a) * u;
export const rund = (x, y, a, b = a, v = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), v, 0, 7); return p; }, boks = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export class Vegg {
    constructor(g) { this.g = g; }
    i(x, y, s, r, fn, sx = 1) { const { g } = this; g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s * sx, s); fn(); g.restore(); }
    f(d, farge, w = 4, kant = F.strek) { const { g } = this, p = P(d); g.fillStyle = farge; g.fill(p); if (w) { g.lineJoin = g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = kant; g.stroke(p); } }
    s(d, farge, w) { const { g } = this; g.lineJoin = g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = farge; g.stroke(P(d)); }
    /** Tykk strek med omriss: armer, bein og bånd. */
    b(d, farge, w, k = 4) { this.s(d, F.strek, w + k * 2); this.s(d, farge, w); }
    k(d, fn) { const { g } = this; g.save(); g.clip(P(d)); fn(); g.restore(); }
    t(s, x, y, px, farge, font = 'Anton', a = 'center', sperr = 0) { const { g } = this; g.font = `${px}px ${font}`; g.textAlign = a; g.textBaseline = 'alphabetic'; g.letterSpacing = `${sperr}px`; g.fillStyle = farge; g.fillText(s, x, y); }
}
/** Øyet med kull rundt, rett forfra. blikk -1..1, blunk 0-1, stor: overrasket */
export function oye(p, x, y, s, o = {}) { const { blikk = [0, 0], blunk = 0, stor = 0, lys } = o; p.i(x, y, s, 0, () => { const h = 17 * (1 + .45 * stor) * (1 - blunk); p.s('M20,2 C44,8 58,4 72,-4', lys ?? '#1c1418', 7); p.s('M8,14 C14,30 6,38 -6,40', lys ?? '#1c1418', 5); if (h < 3) { p.s('M-32,2 Q0,14 32,2', lys ?? '#1c1418', 8); return; } const d = `M-34,4 Q0,${n(-h * 1.7)} 34,2 Q0,${n(h * 1.25)} -34,4Z`; p.f(d, '#fffaf0', 7, lys ?? '#1c1418'); p.k(d, () => { p.f(rund(blikk[0] * 13, blikk[1] * 6, 11.5), '#1c1418', 0); p.f(rund(blikk[0] * 13 + 4, blikk[1] * 6 - 4, 3.4), '#fff', 0); }); }); }
export function fjaer(p, x, y, s, r = 0) { p.i(x, y, s, r, () => { p.f('M0,60 C-34,30 -40,-60 -14,-120 C-2,-142 34,-138 34,-112 C34,-98 20,-96 18,-106 C40,-60 34,30 0,60Z', F.hvit); for (let i = 0; i < 7; i++) p.s(`M${2 + i * .6},${40 - i * 21} l-20,-13 M${2 + i * .6},${40 - i * 21} l18,-14`, i % 2 ? F.bla : F.gronn, 4); p.s('M0,78 C4,10 6,-60 4,-118', F.strek, 5); }); }
/** Hjertet kan se og blunke. Det vet mer enn det får sagt. */
export function hjerte(p, x, y, s, o = {}) { p.i(x, y, s * (1 + .035 * (o.puls ?? 0)), o.r ?? 0, () => { p.f('M-20,-62 C-24,-92 -44,-88 -46,-104 L-20,-112 C-10,-98 -4,-84 -2,-62Z', F.bla); p.f('M6,-62 C8,-96 26,-98 44,-92 L38,-70 C28,-74 24,-68 24,-56Z', F.rosa); p.f('M0,64 C-54,34 -84,-6 -72,-42 C-60,-76 -18,-76 0,-46 C18,-76 60,-76 72,-42 C84,-6 54,34 0,64Z', '#c33a2c', 5); p.s('M-54,-40 C-48,-54 -36,-58 -28,-56', '#ee9a86', 8); for (const k of [-1, 1]) { p.f(rund(k * 22, -18, 14, 16 * (1 - (o.blunk ?? 0)) + 1), '#fffaf0', 3); p.f(rund(k * 22 + (o.blikk ?? 0) * 6, -17, 6.5, 7.5 * (1 - (o.blunk ?? 0))), '#1c1418', 0); } p.s((o.glad ?? 0) > .4 ? 'M-14,12 Q0,28 14,12' : 'M-11,20 Q0,11 11,20', '#5a1410', 5); }); }
export function brod(p, x, y, s, r = 0) { p.i(x, y, s, r, () => { p.f('M-70,24 C-84,-16 -40,-42 0,-42 C40,-42 84,-16 70,24 C50,38 -50,38 -70,24Z', '#d8964a'); for (const k of [-30, 0, 30]) p.s(`M${k - 9},-24 q14,14 8,30`, '#f3cf8d', 8); }); }
/** Vekta. v: utslag, pluss = hjertet synker. tegnes i to deler så halen kan ligge i skåla. Gir plassen til skålene. */
export const VX = 1335, VY = 402, VL = 235; export const skaal = (v, k) => [VX + k * VL * cos(v), VY - k * VL * sin(v) + 262];
export function vekt(p, v, paa) {
    p.f('M1322,440 L1312,940 H1358 L1348,440Z', F.gull); for (let i = 0; i < 6; i++) p.s(`M${1320 - i},${520 + i * 72} h${30 + i * 2}`, i % 2 ? F.bla : F.rust, 13); p.f('M1262,966 L1290,928 H1380 L1408,966Z', F.rust); p.f(rund(VX, VY, 26), F.gull); fjaer(p, VX, VY - 74, .62);
    for (const k of [-1, 1]) { const [x, y] = skaal(v, k); p.s(`M${n(x)},${n(y - 262)} L${n(x - 82)},${n(y)} M${n(x)},${n(y - 262)} L${n(x + 82)},${n(y)} M${n(x)},${n(y - 262)} V${n(y)}`, F.strek, 4); paa(k, x, y); p.f(`M${n(x - 100)},${n(y)} H${n(x + 100)} C${n(x + 74)},${n(y + 46)} ${n(x - 74)},${n(y + 46)} ${n(x - 100)},${n(y)}Z`, F.gull); p.s(`M${n(x - 84)},${n(y + 12)} H${n(x + 84)}`, F.gull2, 6); }
    p.i(VX, VY, 1, -v * -1 * -1, () => { p.f('M-250,-11 C-120,-20 120,-20 250,-11 V9 C120,2 -120,2 -250,9Z', F.gull); for (const k of [-1, 1]) p.f(rund(k * VL, 0, 13), F.rust); }); p.f(rund(VX, VY, 13), F.rust);
}
const arm = (p, a, b, bend, farge, w, ring) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ex = mx - (b[1] - a[1]) / L * bend, ey = my + (b[0] - a[0]) / L * bend, d = `M${n(a[0])},${n(a[1])} L${n(ex)},${n(ey)} L${n(b[0])},${n(b[1])}`; p.b(d, farge, w); if (ring) { const u = .74, x = bl(ex, b[0], u), y = bl(ey, b[1], u), r = Math.atan2(b[1] - ey, b[0] - ex); p.i(x, y, 1, r, () => p.f(boks(-9, -w / 2 - 3, 18, w + 6, 3), ring, 3)); } return Math.atan2(b[1] - ey, b[0] - ex); };
const haand = (p, x, y, r, farge, pek) => p.i(x, y, 1, r, () => { p.f('M-10,-17 H16 C30,-16 34,-6 32,4 C30,16 16,18 -10,16Z', farge); if (pek) p.b('M20,-8 H56', farge, 11, 3); else p.b('M10,-14 L22,-30', farge, 10, 3); });
/** Anubis, sett mot høyre. (0,0) er ved føttene. o: aapen, blikk, blunk, stor, nikk, foran/bak [x,y], hold, hale [x,y] i egne koordinater, orer (-1 redd .. 1), pek */
export function anubis(p, t, o = {}) {
    const S = F.svart, B = o.bak ?? [-120, -330], A = o.foran ?? [120, -330], pu = 3 * sin(t * 1.7);
    // halen
    if (o.hale) { const [hx, hy] = o.hale, w = o.logr ?? 0, d = `M-30,-330 C-110,${-300 + w * 20} ${n(hx + 150)},${n(hy + 70 + w * 34)} ${n(hx)},${n(hy)}`; p.s(d, F.strek, 40); p.s(d, S, 31); p.i(hx, hy, 1, .1 + w * .35, () => { p.f('M40,-18 C10,-40 -50,-44 -104,-8 C-60,26 0,34 40,16Z', S); p.s('M10,-14 C-14,-20 -40,-18 -62,-8 M14,8 C-6,12 -26,12 -40,8', F.svart2, 5); }); }
    p.b('M-22,-300 L-54,-160 L-62,-22', F.svart2, 42); p.f('M-88,-2 V-24 C-60,-38 -30,-30 6,-8 V-2Z', F.svart2); p.b('M26,-300 L52,-160 L46,-22', S, 44); p.f('M20,-2 V-24 C48,-38 80,-30 118,-8 V-2Z', S);
    const ra = arm(p, [-92, -488], B, o.bBend ?? 26, F.svart2, 34, F.gull); o.hold?.(-1, B); haand(p, ...B, ra, F.svart2, o.pek === -1);
    p.f('M-62,-326 H62 L104,-150 C60,-128 -50,-128 -92,-150Z', F.hvit); for (let i = 0; i < 9; i++) p.s(`M${n(-48 + i * 11)},-306 L${n(-78 + i * 20)},-148`, F.puss2, 4); p.f('M6,-326 L44,-326 L40,-120 L2,-120Z', F.bla); for (let i = 0; i < 4; i++) p.s(`M8,${-280 + i * 42} h32`, F.gull, 9);
    p.i(0, pu * .4, 1, 0, () => {
        p.f('M-118,-512 C-70,-530 70,-530 118,-512 C116,-450 72,-410 60,-326 H-60 C-72,-410 -116,-450 -118,-512Z', S); p.f(boks(-66, -344, 132, 26, 6), F.gull);
        p.i(8, -516, 1, o.nikk ?? 0, () => {
            p.f('M-46,40 L-40,-40 H40 L46,40Z', S, 0); const u = o.orer ?? 0;
            p.f('M-64,-120 C-104,-70 -98,40 -88,86 L-30,86 L-22,-60Z', F.bla); for (let i = 0; i < 6; i++) p.s(`M${-88 + i * 2},${-60 + i * 25} L${-28},${-54 + i * 25}`, F.gull, 6);
            p.i(-22, -166, 1, -.1 - (u < 0 ? -u * .75 : -u * .05), () => { p.f('M-26,24 C-36,-40 -26,-110 0,-156 C24,-104 32,-40 26,24Z', S); p.f('M-10,10 C-16,-40 -10,-80 2,-110 C12,-76 14,-36 10,10Z', F.rust, 0); });
            const g = o.aapen ?? 0; p.i(44, -52, 1, .5 * g, () => { p.f('M-40,-14 L112,-8 C122,4 104,18 80,20 C40,26 0,34 -40,28Z', S); if (g > .1) p.f('M6,-7 L96,-4 C80,8 40,10 6,8Z', F.rosa, 0); });
            if (g > .1) p.f(`M44,-62 L150,-58 L${n(150 - 26 * g)},${n(-54 + 46 * g)} L48,-40Z`, '#7a2420', 0); p.f('M-66,-40 C-84,-120 -60,-184 0,-186 C44,-186 62,-160 84,-134 L186,-92 C202,-84 200,-62 184,-58 L70,-52 C50,-30 40,-10 30,24 H-54Z', S); p.f('M176,-94 C198,-94 204,-76 192,-68 C180,-70 172,-80 176,-94Z', '#0f0b12', 0); if (g > .12) p.f('M150,-58 l7,17 l9,-18Z M118,-56 l5,12 l8,-13Z', '#fffaf0', 0);
            p.i(20, -166, 1, .1 + (u < 0 ? u * .8 : u * .05), () => { p.f('M-24,26 C-30,-40 -18,-112 10,-160 C32,-104 34,-36 26,26Z', S); p.f('M-8,12 C-12,-36 -4,-80 9,-112 C18,-76 20,-34 12,12Z', F.rust, 0); });
            oye(p, 32, -120, .92, { blikk: o.blikk, blunk: o.blunk, stor: o.stor, lys: F.gull }); p.s(`M-2,${n(-154 - 12 * (o.bryn ?? 0))} Q30,${n(-172 - 16 * (o.bryn ?? 0))} 66,${n(-146 - 6 * (o.bryn ?? 0) + 10 * (o.sint ?? 0))}`, F.gull, 8);
        });
        for (const [w, c] of [[1, F.gull], [.84, F.bla], [.67, F.rust], [.5, F.gull]]) p.f(`M${-112 * w},-512 C${-96 * w},${-512 + 92 * w} ${96 * w},${-512 + 92 * w} ${112 * w},-512 C${60 * w},-524 ${-60 * w},-524 ${-112 * w},-512Z`, c, 3);
    });
    const r2 = arm(p, [94, -488], A, o.aBend ?? 26, S, 36, F.gull); o.hold?.(1, A); haand(p, ...A, r2, S, o.pek === 1);
}
/** Mikrofonen er en lotus. */
export const lotus = (p, x, y, r = 0) => p.i(x, y, 1, r, () => { p.s('M0,60 C6,20 -4,-10 0,-44', F.strek, 13); p.s('M0,60 C6,20 -4,-10 0,-44', F.gronn, 7); for (const k of [-1, 1]) p.f(`M0,-36 C${k * 40},-44 ${k * 52},-82 ${k * 48},-106 C${k * 26},-98 ${k * 8},-80 0,-36Z`, F.bla); p.f('M0,-34 C-26,-60 -22,-100 0,-122 C22,-100 26,-60 0,-34Z', F.hvit); });
/** Meret, bakeren, sett mot høyre. o som anubis, pluss gaa (fase). */
export function meret(p, t, o = {}) {
    const A = o.foran ?? [104, -300], B = o.bak ?? [-104, -300], g = o.gaa, L = F.hvit, pu = 3 * sin(t * 1.9 + 1), f = g ? sin(g) : 0;
    const bein = (k) => { const q = k * f * 62; p.b(`M${k * 16},-300 L${n(k * 18 + q * .5 + 8)},-160 L${n(k * 22 + q)},-24`, k > 0 ? L : '#e2d2a8', 46); for (let i = 0; i < 5; i++) { const u = i / 5; p.s(`M${n(k * 18 + q * u * .9 - 20)},${n(-262 + i * 46)} l42,${k * 12}`, F.puss2, 4); } p.f(`M${n(k * 22 + q - 26)},-2 v-22 c24,-14 60,-8 88,16 v6Z`, k > 0 ? F.hud : F.hud2); };
    bein(-1); bein(1); const ra = arm(p, [-84, -470], B, o.bBend ?? 22, F.hud2, 31, L); o.hold?.(-1, B); haand(p, ...B, ra, F.hud2);
    p.i(0, pu * .4, 1, 0, () => {
        const K = 'M-104,-492 C-60,-510 60,-510 104,-492 C104,-430 70,-396 62,-330 C76,-280 78,-250 70,-214 H-66 C-76,-250 -72,-290 -60,-330 C-68,-396 -104,-430 -104,-492Z'; p.f(K, L); p.k(K, () => { for (let i = 0; i < 11; i++) p.s(`M-120,${-500 + i * 29 + (i % 2) * 14} L120,${-486 + i * 29 - (i % 2) * 18}`, i % 3 ? F.puss2 : '#c8a96c', 4.5); });
        // forkleet til bakeren
        p.f('M-48,-404 H52 L62,-206 C20,-190 -20,-190 -56,-206Z', '#c9583a'); p.s('M-48,-404 L-70,-496 M52,-404 L70,-496', F.strek, 9); p.f(boks(-24, -318, 54, 48, 6), F.gull, 3); for (const [x, y, q] of [[-30, -370, 9], [22, -352, 6], [34, -240, 10], [-36, -262, 7]]) p.f(rund(x, y, q), '#fbf3df', 0);
        // løse bandasjer
        const w = sin(t * 2.3) * 10; p.s(`M-92,-470 C-150,${n(-440 + w)} -140,${n(-390 - w)} -178,${n(-372 + w)}`, F.strek, 21); p.s(`M-92,-470 C-150,${n(-440 + w)} -140,${n(-390 - w)} -178,${n(-372 + w)}`, L, 14);
        p.i(4, -500, 1, o.nikk ?? 0, () => {
            const a = o.aapen ?? 0; p.f('M-28,24 L-26,-40 H28 L30,24Z', F.hud, 4); p.f('M-84,-60 C-104,-10 -92,28 -86,40 H-24 L-16,-80Z', '#241a1e');
            // underkjeven og munnen
            p.f(`M-20,-34 L52,${n(-40 + 12 * a)} C66,${n(-30 + 20 * a)} 58,${n(-10 + 20 * a)} 40,${n(-6 + 18 * a)} C16,2 -6,0 -20,-8Z`, F.hud); if (a > .08) p.f(`M22,-46 L68,-46 L${n(62)},${n(-42 + 26 * a)} C44,${n(-32 + 28 * a)} 30,-34 22,-46Z`, '#7a2420', 3);
            p.f('M-62,-40 C-72,-130 -40,-172 6,-172 C48,-172 62,-146 62,-120 C64,-108 74,-96 84,-80 C88,-72 78,-68 70,-68 C74,-62 74,-54 66,-48 L20,-42 C0,-36 -20,-20 -30,-6Z', F.hud); if (a <= .08) p.s('M60,-46 L6,-34', F.hud, 10), p.s((o.glad ?? .5) > 0 ? 'M68,-47 Q46,-32 28,-60' : 'M66,-42 Q50,-56 34,-42', F.strek, 6); p.f(rund(28, -66, 15, 10), '#cf7a52', 0);
            p.f('M-96,-30 C-116,-150 -70,-206 4,-206 C58,-206 74,-170 66,-146 C40,-150 20,-146 6,-140 C-14,-110 -14,-70 -22,-30 C-40,-14 -80,-14 -96,-30Z', '#241a1e'); for (let i = 0; i < 5; i++) p.s(`M${-84 + i * 15},-30 C${-92 + i * 15},-90 ${-70 + i * 14},-140 ${-30 + i * 14},-176`, '#4b3a40', 4);
            p.f('M-104,-128 C-60,-176 20,-182 68,-162 L66,-138 C20,-154 -50,-150 -98,-102Z', L); p.s('M-60,-140 l12,-18 M-10,-160 l10,-16 M36,-164 l8,-12', F.puss2, 4); const w2 = sin(t * 2.6 + 1) * 8; p.b(`M-98,-112 C-130,${n(-96 + w2)} -128,${n(-60 - w2)} -156,${n(-44 + w2)}`, L, 14, 3);
            oye(p, 30, -104, .86, { blikk: o.blikk, blunk: o.blunk, stor: Math.max(.35, o.stor ?? 0) }); p.s(`M4,${n(-134 - 10 * (o.bryn ?? 0))} Q32,${n(-150 - 12 * (o.bryn ?? 0))} 60,${n(-130 - 4 * (o.bryn ?? 0) + 10 * (o.sint ?? 0))}`, '#241a1e', 8);
        });
    });
    const r2 = arm(p, [84, -470], A, o.aBend ?? 22, F.hud, 33, L); o.hold?.(1, A); haand(p, ...A, r2, F.hud, o.pek);
}
/** Ammit: krokodille foran, løve i midten, flodhest bak. Sett mot venstre. o: aapen, blikk, blunk, smekk, hode, logr */
export function ammit(p, t, o = {}) {
    const g = o.aapen ?? 0; p.s(`M150,-60 C196,-70 ${n(200 + 10 * (o.logr ?? 0))},-120 ${n(178 + 24 * (o.logr ?? 0))},-140`, F.strek, 22); p.s(`M150,-60 C196,-70 ${n(200 + 10 * (o.logr ?? 0))},-120 ${n(178 + 24 * (o.logr ?? 0))},-140`, '#8c7f8e', 14);
    p.f('M20,-150 C70,-206 176,-170 176,-70 C178,-30 170,-4 150,0 H70 C40,-30 20,-90 20,-150Z', '#8c7f8e'); p.f('M66,0 C60,-44 130,-50 138,0Z', '#76697a'); p.f('M-70,-60 C-70,-190 -20,-226 40,-200 C74,-160 76,-60 60,0 H-6Z', '#d59a48'); p.b('M-28,-110 L-40,-14', '#d59a48', 36); p.f('M-86,-2 C-84,-24 -40,-32 -20,-2Z', '#d59a48'); for (let i = 0; i < 3; i++) p.s(`M${-70 + i * 16},-4 v-10`, F.strek, 4);
    p.f('M-70,-250 C-10,-290 60,-250 62,-180 C64,-130 40,-104 6,-96 C-40,-100 -80,-130 -84,-180Z', F.rust); for (let i = 0; i < 9; i++) p.s(`M${n(-10 + 30 * cos(i * .55 - 1.6))},${n(-180 + 36 * sin(i * .55 - 1.6))} L${n(-10 + 66 * cos(i * .55 - 1.6))},${n(-180 + 78 * sin(i * .55 - 1.6))}`, F.rust2, 6);
    p.i(-20, -190, 1, o.hode ?? 0, () => {
        p.i(-10, 6, 1, -.42 * g, () => { p.f('M10,-10 L-196,-4 C-212,4 -206,20 -190,22 L-40,34 C0,36 20,20 10,-10Z', F.gronn); for (let i = 0; i < 8; i++) p.f(`M${-184 + i * 20},-3 l8,-15 l9,14Z`, '#fffaf0', 2.5); }); if (g > .1) p.f(`M0,-8 L-150,-8 L${n(-150 + 20 * g)},${n(6 + 40 * g)} L-10,10Z`, '#a8453a', 0);
        p.f('M34,-34 C20,-76 -30,-84 -56,-58 L-190,-30 C-214,-30 -222,-6 -204,-2 L-20,4 C20,6 40,-10 34,-34Z', F.gronn); for (let i = 0; i < 7; i++) p.f(`M${-176 + i * 22},-3 l8,15 l9,-14Z`, '#fffaf0', 2.5); p.f(rund(-196, -26, 7, 5), F.strek, 0); for (let i = 0; i < 5; i++) p.s(`M${-150 + i * 22},${-33 - i * 4} q6,-8 14,-4`, '#3f6340', 5); p.i(-32, -54, .74, 0, () => oye(p, 0, 0, 1, { blikk: o.blikk, blunk: o.blunk, stor: o.stor }), -1);
    });
    if (o.smekk) p.f('M-64,-150 C-40,-130 0,-128 26,-150 L30,-70 C0,-44 -44,-46 -66,-72Z', F.hvit), p.t('NAM', -18, -84, 34, F.rust);
}
/** En av de førtito gudene, liten og sittende. */
export function gud(p, i, x, y, t, jubel = 0, se = 0) {
    const type = i % 6, k = [F.rust, F.bla, F.gronn, F.gull, F.hud, F.bla2][(i * 5) % 6]; p.i(x, y - jubel * 12 * Math.abs(sin(t * 9 + i)), 1, .03 * sin(t * 1.3 + i), () => {
        p.f('M-24,0 V-34 C-22,-52 14,-54 20,-36 L30,-20 V0Z', F.hvit, 3); p.s('M-18,-12 H26', k, 6); p.b(jubel > .2 ? `M14,-40 L30,${n(-62 - 8 * sin(t * 9 + i))}` : 'M10,-36 L28,-30', k, 6, 2); if (jubel <= .2) fjaer(p, 34, -40, .19);
        const h = [() => { p.f(rund(0, -62, 12), '#241a1e', 3); p.s('M10,-62 C24,-60 28,-50 28,-42', '#241a1e', 5); }, () => { p.f(rund(0, -62, 13), F.gull, 3); p.f('M11,-66 L23,-58 L11,-56Z', F.gull2, 2); }, () => { p.f(rund(0, -62, 13), '#8a5a3c', 3); p.f('M-11,-70 L-9,-86 L0,-74Z M4,-74 L11,-86 L12,-68Z', '#8a5a3c', 2); }, () => { p.f(rund(0, -62, 12), F.hud, 3); p.f('M-15,-54 C-20,-84 12,-84 11,-70 C0,-70 -4,-60 -6,-48Z', '#241a1e', 2); }, () => { p.f('M-13,-60 C-12,-78 10,-76 14,-66 L32,-60 L12,-52 H-10Z', F.gronn, 3); }, () => { p.f(rund(0, -61, 13), F.hvit, 3); p.s('M-4,-74 C-26,-82 -24,-56 -12,-58', F.gull2, 6); }][type]; h(); p.f(rund(4 + se * 2, -64, 2.6), type === 0 ? F.gull : '#1c1418', 0);
    });
}
