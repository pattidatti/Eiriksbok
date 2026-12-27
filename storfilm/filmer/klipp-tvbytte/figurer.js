// TV-shoppen i utklippet papir: flate ark i lag, med skygge under hvert ark. Ingen 3D og ingen uskarphet som regnes ut underveis.
export const F = { natt: '#2b1b3d', rosa: '#f0466e', rosa2: '#c22a58', fersken: '#ffb38a', gul: '#ffcf3f', gul2: '#e09a1c', krem: '#fff4dc', mint: '#7fd6bf', tur: '#1fa3a3', tur2: '#137378', hud: '#f7c9a0', hud2: '#e79f78', hav: '#2e6fb7', stal: '#c7d3da', tre: '#a8683a', tre2: '#7d4726', gra: '#a9a39a' };
const n = (x) => +x.toFixed(1), sin = Math.sin, cos = Math.cos, NAA = new Map();
const P = (d) => { if (typeof d !== 'string') return d; let p = NAA.get(d); if (!p) { if (NAA.size > 5000) NAA.clear(); NAA.set(d, (p = new Path2D(d))); } return p; };
export const rund = (x, y, a, b = a, v = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), v, 0, 7); return p; };
export const boks = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export class Papir {
    constructor(g) { this.g = g; }
    i(x, y, s, r, fn, sx = 1) { const { g } = this; g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s * sx, s); fn(); g.restore(); }
    /** Et ark. h: hvor høyt det ligger over arket under. */
    f(d, farge, h = 7) { const { g } = this, p = P(d); if (h) { g.fillStyle = 'rgba(43,16,50,.13)'; for (const k of [.45, 1, 1.6]) { g.save(); g.translate(h * .55 * k, h * k); g.fill(p); g.restore(); } } g.fillStyle = farge; g.fill(p); if (h) { g.save(); g.clip(p); g.translate(1.6, 2.2); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.38)'; g.stroke(p); g.restore(); } return p; }
    /** En papirstrimmel: arm, bryn, bånd. */
    s(d, farge, w, h = 5) { const { g } = this, p = P(d); g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; if (h) { g.strokeStyle = 'rgba(43,16,50,.15)'; for (const k of [.5, 1.2]) { g.save(); g.translate(h * .55 * k, h * k); g.stroke(p); g.restore(); } } g.strokeStyle = farge; g.stroke(p); }
    t(s, x, y, px, farge, font = 'Anton', a = 'center', sperr = 0) { const { g } = this; g.font = `${px}px ${font}`; g.textAlign = a; g.textBaseline = 'alphabetic'; g.letterSpacing = `${sperr}px`; g.fillStyle = farge; g.fillText(s, x, y); }
}
// ---------- varene ----------
export function oks(p, x, y, s, r) { p.i(x, y, s, r, () => { p.f('M-13,-150 L13,-150 L16,150 C16,164 -16,164 -16,150Z', F.tre, 7); p.f('M-24,-142 L26,-142 L26,-78 L-24,-78Z', '#8fa0aa', 5); p.f('M22,-140 C60,-148 92,-172 116,-196 C142,-140 142,-80 116,-24 C92,-48 60,-74 22,-80Z', F.stal, 8); p.f('M116,-196 C142,-140 142,-80 116,-24 L103,-36 C124,-86 124,-136 103,-184Z', '#f4f8fa', 0); p.f(rund(0, -110, 7), F.natt, 0); }); }
export function fisk(p, x, y, s, r, c = '#5fa8d8') { p.i(x, y, s, r, () => { p.f('M62,0 L122,-40 L108,0 L122,40Z', c, 5); p.f('M-96,0 C-60,-54 30,-54 76,0 C30,54 -60,54 -96,0Z', c, 6); p.f('M-86,8 C-50,46 28,46 70,6 C20,24 -40,24 -86,8Z', '#dcecf5', 0); p.f(rund(-58, -10, 10), '#fff', 0); p.f(rund(-59, -10, 5), F.natt, 0); p.s('M-28,-20 Q-16,0 -28,20 M4,-24 Q16,0 4,24', 'rgba(20,50,90,.35)', 5, 0); }); }
export function saltsekk(p, x, y, s, r = 0) { p.i(x, y, s, r, () => { p.f('M-74,70 C-100,10 -78,-44 -34,-66 L34,-66 C78,-44 100,10 74,70 C50,86 -50,86 -74,70Z', '#d8b98a', 8); p.f('M-46,-106 C-20,-90 20,-90 46,-106 L34,-60 L-34,-60Z', '#e6cda2', 6); p.s('M-36,-64 H36', F.rosa, 11, 3); p.t('SALT', 0, 26, 50, '#6b4526', 'Anton', 'center', 2); }); }
export function brod(p, x, y, s, r = 0) { p.i(x, y, s, r, () => { p.f('M-120,16 C-132,-42 -70,-66 0,-66 C70,-66 132,-42 120,16 C112,52 -112,52 -120,16Z', '#d98a3a', 8); p.f('M-96,4 C-92,-34 -50,-46 0,-46 C50,-46 92,-34 96,4 C50,-14 -50,-14 -96,4Z', '#eeaf5c', 0); for (const k of [-54, 0, 54]) p.s(`M${k - 12},-44 Q${k + 8},-24 ${k + 2},-2`, '#fbe0a8', 11, 0); }); }
export function kniv(p, x, y, s, r = 0) { p.i(x, y, s, r, () => { p.f('M-120,-16 L-10,-16 L-10,18 L-120,18 C-134,14 -134,-12 -120,-16Z', F.tre, 7); p.f('M-10,-22 L96,-22 C124,-18 134,0 138,14 C90,30 40,28 -10,24Z', F.stal, 7); p.f('M-10,12 L134,12 C90,30 40,28 -10,24Z', '#f4f8fa', 0); }); }
export function skjell(p, x, y, s, r = 0) { p.i(x, y, s, r, () => { p.f(rund(0, 0, 44, 58), '#fff0d2', 7); p.f(rund(-12, -14, 16, 26, .2), '#fffaf0', 0); p.f(rund(4, 2, 9, 42, .04), '#8a4a4a', 0); for (let i = -3; i <= 3; i++) p.s(`M-7,${i * 11} h8`, '#fff0d2', 3.5, 0); }); }
export function stein(p, x, y, s, r) { p.i(x, y, s, 0, () => { p.i(0, 0, 1, r, () => { p.f('M-250,-40 C-256,-160 -160,-252 -20,-256 C130,-260 246,-160 254,-14 C258,130 160,246 12,254 C-140,258 -250,130 -250,-40Z', F.gra, 16); for (const [a, b, q] of [[-150, -90, 26], [120, -150, 18], [150, 70, 30], [-90, 150, 20], [-190, 40, 14], [40, 190, 15]]) p.f(rund(a, b, q, q * .8), '#938d85', 0); p.f(rund(0, 0, 66), '#6d6760', 0); p.f(rund(6, 9, 58), F.natt, 0); p.s('M-180,-140 Q-120,-190 -50,-206', '#c9c4bb', 12, 0); }); }); }
// ---------- ansikter ----------
function oyne(p, d, y, r, o) { const [bx, by] = o.blikk ?? [0, 0], bl = o.blunk ?? 0; for (const k of [-1, 1]) { if (bl > .6) { p.s(`M${k * d - r},${y} Q${k * d},${y + r * .6} ${k * d + r},${y}`, F.natt, 7, 0); continue; } const R = r * (1 + .25 * (o.sjokk ?? 0)); p.f(rund(k * d, y, R, R * 1.12 * (1 - bl)), '#fff', 4); p.f(rund(k * d + bx * r * .42, y + by * r * .42, r * .5), F.natt, 0); p.f(rund(k * d + bx * r * .42 + r * .16, y + by * r * .42 - r * .18, r * .15), '#fff', 0); } }
function bryn(p, d, y, b, o, c, w) { for (const k of [-1, 1]) { const inn = y + 16 * (o.sint ?? 0) - 16 * (o.bryn ?? 0), ut = y - 7 * (o.sint ?? 0) - 12 * (o.bryn ?? 0); p.s(`M${k * (d - b)},${n(inn)} Q${k * d},${n((inn + ut) / 2 - 12)} ${k * (d + b)},${n(ut)}`, c, w, 4); } }
function munn(p, y, b, o, tenner = 1) { const a = o.aapen ?? 0, g = o.glad ?? .5, h = 8 + 58 * a, k = 22 * g, d = `M${-b},${n(y - k)} Q0,${n(y + k * .7)} ${b},${n(y - k)} Q${n(b * .8)},${n(y + h + 8)} 0,${n(y + h + 12)} Q${n(-b * .8)},${n(y + h + 8)} ${-b},${n(y - k)}Z`; if (a < .08 && g < .75) { p.s(`M${-b * .8},${n(y - k * .8)} Q0,${n(y + k * .9)} ${b * .8},${n(y - k * .8)}`, '#7a1d3c', 9, 0); return; } p.f(d, '#7a1d3c', 4); p.g.save(); p.g.clip(P(d)); if (tenner) p.f(boks(-b, y - k - 6, b * 2, 20 + k * .9), '#fff', 0); p.f(rund(0, y + h + 10, b * .55, 20 * a + 5), '#f0607a', 0); p.g.restore(); }
const haand = (p, x, y, k, c = F.hud) => { p.f(rund(x, y, 34, 32), c, 6); p.f(rund(x - k * 24, y - 22, 13, 20, k * .5), c, 3); };
const arm = (p, ax, ay, [hx, hy], k, farge, w, ut = 60) => p.s(`M${ax},${ay} Q${n((ax + hx) / 2 + k * ut)},${n((ay + hy) / 2 + 60)} ${n(hx)},${n(hy)}`, farge, w, 8);

/** Selgeren. Null er midt på, ved diskkanten. o: aapen, glad, sint, bryn, blikk, blunk, sjokk, vri, venstre/hoyre [x, y], hold(k) tegnes i hånda */
export function selger(p, t, o) {
    p.i(0, 0, 1, .01 * sin(t * 1.4), () => {
        p.f('M-218,90 C-226,-90 -190,-196 -96,-226 L96,-226 C190,-196 226,-90 218,90Z', F.rosa, 12); p.f('M-62,-226 L0,-40 L62,-226Z', F.krem, 0); for (const k of [-1, 1]) p.f(`M${k * 60},-232 L${k * 132},-196 L${k * 104},-140 L${k * 128},-122 L${k * 4},40 L${k * 2},-30Z`, F.rosa2, 6);
        p.g.save(); p.g.globalAlpha = .55; for (let i = 0; i < 26; i++) { const x = -190 + (i * 83) % 380, y = -160 + (i * 57) % 230, b = Math.max(0, sin(t * 3 + i * 1.9)); if (Math.abs(x) > 84) p.f(`M${x},${y - 11 * b} L${x + 3},${y - 3} L${x + 11 * b},${y} L${x + 3},${y + 3} L${x},${y + 11 * b} L${x - 3},${y + 3} L${x - 11 * b},${y} L${x - 3},${y - 3}Z`, '#ffe2a8', 0); } p.g.restore();
        p.f('M-40,-270 L-44,-206 Q0,-180 44,-206 L40,-270Z', F.hud2, 0); p.f('M-6,-196 L-66,-226 L-66,-166Z M6,-196 L66,-226 L66,-166Z', F.gul, 5); p.f(rund(0, -196, 15), F.gul2, 4);
        p.i(0, -250, 1, (o.vri ?? 0) + .012 * sin(t * 1.9), () => { p.i(0, 250, 1, 0, () => {
            p.f('M-150,-420 C-190,-560 -110,-640 20,-640 C150,-640 186,-540 150,-420Z', F.gul2, 8); for (const k of [-1, 1]) p.f(rund(k * 128, -400, 24, 32), F.hud2, 5);
            p.f('M-124,-470 C-130,-330 -84,-256 0,-252 C84,-256 130,-330 124,-470 C120,-560 -120,-560 -124,-470Z', F.hud, 9); for (const k of [-1, 1]) p.f(rund(k * 80, -352, 26, 18), '#f59a86', 0);
            p.i(0, -8 * (o.bryn ?? 0), 1, 0, () => { p.f('M-150,-458 C-170,-600 -70,-680 60,-664 C190,-650 214,-560 168,-520 C150,-560 100,-540 70,-520 C20,-490 -60,-540 -96,-500 C-116,-480 -130,-466 -150,-458Z', F.gul, 9); p.s('M-120,-520 C-90,-600 0,-640 80,-620 M-60,-540 C-20,-590 60,-600 130,-580', F.gul2, 7, 0); });
            oyne(p, 48, -418, 28, o); bryn(p, 48, -470, 30, o, F.gul2, 14); p.f('M-14,-400 C-24,-366 -26,-350 0,-346 C26,-350 24,-366 14,-400Z', F.hud2, 4); munn(p, -318, 60, o); p.s(`M-4,-336 Q-34,-344 -58,-330 M4,-336 Q34,-344 58,-330`, F.gul2, 9, 3);
        }); });
        for (const [k, h] of [[-1, o.venstre], [1, o.hoyre]]) { arm(p, k * 176, -130, h, k, F.rosa, 78); o.hold?.(k); haand(p, h[0], h[1], k); if (o.foran) o.foran(k); }
    });
}
/** Frida fisker. */
export function frida(p, t, o) {
    const gul = '#ffc52e', gul2 = '#dc9414'; p.i(0, 0, 1, .012 * sin(t * 1.2 + 1), () => {
        p.f('M-196,90 C-206,-70 -176,-182 -86,-210 L86,-210 C176,-182 206,-70 196,90Z', F.tur, 12); p.f('M-74,-212 C-60,-166 60,-166 74,-212 L60,-240 L-60,-240Z', F.krem, 6); for (let i = 0; i < 3; i++) p.f(rund(0, -120 + i * 66, 13), F.krem, 4); p.s('M22,-150 V80', F.tur2, 6, 0);
        for (const k of [-1, 1]) for (let i = 0; i < 4; i++) p.f(rund(k * (112 + i * 7) + 4 * sin(t * 1.6 + i), -290 + i * 42, 25 - i * 2, 28), i % 2 ? '#c8502a' : '#dc6536', 5); for (const k of [-1, 1]) p.f(rund(k * 136, -128, 17, 14), F.rosa, 4);
        p.i(0, -236, 1, (o.vri ?? 0) + .012 * sin(t * 1.5 + 2), () => { p.i(0, 236, 1, 0, () => {
            p.f('M-42,-262 L-44,-206 Q0,-184 44,-206 L42,-262Z', '#e0a27c', 0); p.f('M-122,-420 C-128,-300 -80,-238 0,-234 C80,-238 128,-300 122,-420 C116,-510 -116,-510 -122,-420Z', '#f3c3a2', 9); for (const k of [-1, 1]) { p.f(rund(k * 78, -328, 27, 19), '#f08a72', 0); for (let i = 0; i < 4; i++) p.f(rund(k * (52 + (i * 17) % 50), -352 + (i * 11) % 24, 4), '#cf7a50', 0); }
            p.f('M-122,-420 C-124,-470 -90,-500 -40,-496 C-60,-470 -90,-440 -122,-420Z M122,-420 C124,-470 90,-500 40,-496 C60,-470 90,-440 122,-420Z', '#dc6536', 4);
            p.i(0, -8 * (o.bryn ?? 0), 1, 0, () => { p.f('M-176,-440 C-120,-520 120,-520 176,-440 C196,-424 180,-404 156,-416 C80,-470 -80,-470 -156,-416 C-180,-404 -196,-424 -176,-440Z', gul2, 8); p.f('M-124,-470 C-124,-600 -60,-640 0,-640 C60,-640 124,-600 124,-470 C60,-500 -60,-500 -124,-470Z', gul, 9); p.s('M0,-636 V-498', gul2, 6, 0); });
            oyne(p, 46, -392, 25, o); bryn(p, 46, -438, 27, o, '#a83e1c', 12); p.f(rund(0, -350, 15, 13), '#e79f78', 4); munn(p, -300, 44, o);
        }); });
        for (const [k, h] of [[-1, o.venstre], [1, o.hoyre]]) { arm(p, k * 158, -120, h, k, F.tur, 72, 50); o.hold?.(k); p.s(`M${h[0] - 26},${h[1] + 30} h52`, F.krem, 16, 3); haand(p, h[0], h[1], k, '#f3c3a2'); }
    });
}
/** Bakeren sier ingenting. o: nikk, nei, brod */
export function baker(p, t, o) {
    p.i(0, 0, 1, 0, () => { p.f('M-206,90 C-216,-80 -180,-176 -90,-200 L90,-200 C180,-176 216,-80 206,90Z', F.krem, 12); p.f('M-120,90 C-130,-20 -110,-90 -84,-120 L84,-120 C110,-90 130,-20 120,90Z', '#fff', 6); p.f('M-66,-206 Q0,-150 66,-206 L40,-160 L52,-122 L0,-160 L-52,-122 L-40,-160Z', F.rosa, 5);
        p.i(24 * (o.nei ?? 0), -220, 1, .1 * (o.nei ?? 0), () => p.i(0, 220, 1, 0, () => { p.f('M-120,-376 C-126,-270 -80,-208 0,-204 C80,-208 126,-270 120,-376 C114,-470 -114,-470 -120,-376Z', '#c98a5c', 9); for (const k of [-1, 1]) p.f(rund(k * 78, -300, 26, 18), '#d8705a', 0); p.f('M-112,-420 L112,-420 L104,-490 L-104,-490Z', '#fff', 7); for (const [x, y, r] of [[-86, -530, 62], [0, -566, 78], [86, -530, 62]]) p.f(rund(x, y, r), '#fff', 7); p.f(boks(-104, -512, 208, 50, 10), '#fff', 0); oyne(p, 44, -356, 24, o); bryn(p, 44, -398, 26, o, '#4a2c1e', 13); p.f(rund(0, -314, 20, 17), '#b06f45', 4); p.f('M0,-292 C-30,-306 -74,-296 -92,-268 C-60,-262 -24,-262 0,-276 C24,-262 60,-262 92,-268 C74,-296 30,-306 0,-292Z', '#4a2c1e', 5); }));
        for (const k of [-1, 1]) arm(p, k * 166, -110, [k * 84, -60], k, F.krem, 74, 50); if (o.brod !== 0) brod(p, 0, -84, 1.1, .02 * sin(t * 2)); for (const k of [-1, 1]) haand(p, k * 96, -62, k, '#c98a5c'); });
}
