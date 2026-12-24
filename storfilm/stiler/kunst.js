// Motivet alle stilprøvene deler: et vikingskip med mannskap. Hver del er {p, rolle, tone, dir}; stilen bestemmer hvordan den ser ut.
export const W = 1920, H = 1080, TAU = Math.PI * 2;
export const tilf = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s), s ^= s + Math.imul(s ^ (s >>> 7), 61 | s)), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
export const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), myk = (a, b, x) => { x = klem((x - a) / (b - a)); return x * x * (3 - 2 * x); }, bland = (a, b, u) => a + (b - a) * u;
export const lerret = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: false }); g.lineJoin = g.lineCap = 'round'; return [c, g]; };
const P = (s) => new Path2D(s), sirkel = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
const bez = (a, b, c, d, u) => { const v = 1 - u; return [0, 1].map((i) => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };
export const linje = (pts, lukk) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (lukk) p.closePath(); return p; };
export const flytt = (p, x, y, s = 1, r = 0, sx = 1) => { const q = new Path2D(); q.addPath(p, new DOMMatrix().translate(x, y).rotate((r * 180) / Math.PI).scale(s * sx, s)); return q; };

/** Et hode i profil mot høyre, med hjelm, hår og skjegg. Nakken er i (0,0). */
function hode(x, y, s, v) {
    const f = (d, rolle, tone, o = {}) => ({ p: flytt(P(d), x, y, s), rolle, tone, dir: 0.3, ...o });
    const ut = [f('M-13,-12 C-20,-30 -14,-46 2,-47 C14,-47 19,-38 18,-31 L25,-22 C26,-19 22,-18 19,-18 L18,-9 C10,0 -6,2 -13,-12Z', 'hud', 0.93)];
    ut.push(f('M-15,-32 C-24,-20 -21,-2 -15,6 L-4,2 C-9,-8 -6,-20 -4,-30Z', v.haar, 0.35, { dir: 1.45 }));
    ut.push(f(v.langt ? 'M-7,-17 C-2,-8 8,-15 21,-15 C25,-4 20,18 8,30 C-2,24 -9,6 -7,-17Z' : 'M-7,-18 C-2,-9 8,-15 20,-15 C23,-6 17,8 7,11 C-3,9 -9,0 -7,-18Z', v.haar, 0.4, { dir: 1.4 }));
    ut.push(f('M9,-11 L19,-10', 'strek', 0, { strek: 2 }), { ...f('M11,-26 L15,-26', 'strek', 0, { strek: 3.4 }) });
    if (v.hjelm) ut.push(f('M-17,-31 C-16,-50 -6,-60 3,-68 C10,-60 20,-50 21,-32Z', 'jern', 0.62, { dir: 1.2 }), f('M-18,-35 L22,-36 L22,-29 L-18,-28Z', 'gull', 0.75), f('M17,-31 L24,-31 L24,-19 L20,-19Z', 'jern', 0.5));
    else if (v.hette) ut.push(f('M-19,4 C-28,-28 -18,-56 4,-56 C16,-55 21,-45 19,-37 C8,-44 -2,-38 -4,-24 C-5,-10 -8,0 -19,4Z', v.hette, 0.5, { dir: 1.1 }));
    else ut.push(f('M-15,-28 C-18,-50 0,-56 10,-51 C18,-47 20,-41 19,-35 C8,-41 -2,-38 -6,-26Z', v.haar, 0.35));
    return ut;
}
const bue = (y0, x) => y0 + 14 * (1 - (x / 300) ** 2);
/** Skipet, vannlinja er y=0 og baugen peker mot høyre. b er hvor mye seilet svaier. */
export function skip(b = 0) {
    const D = [], leg = (p, rolle, tone, o = {}) => D.push({ p: typeof p === 'string' ? P(p) : p, rolle, tone, dir: 0, ...o });
    // stag og mast bak seilet
    leg('M8,-590 L-400,-120', 'tau', 0, { strek: 3 }); leg('M8,-590 L440,-180', 'tau', 0, { strek: 3 }); leg('M-8,-600 L-7,-40 L9,-40 L8,-600Z', 'mast', 0.45, { dir: 1.57 });
    // seilet, i loddrette striper
    const v = [[-215, -548], [-180 + b * 14, -430], [-176 + b * 22, -310], [-205 + b * 10, -196]], h = [[235, -548], [283 + b * 26, -430], [290 + b * 34, -300], [246 + b * 14, -196]], N = 8, kol = [];
    for (let i = 0; i <= N; i++) kol.push(Array.from({ length: 15 }, (_, j) => { const u = j / 14, A = bez(...v, u), B = bez(...h, u), k = i / N; return [bland(A[0], B[0], k), bland(A[1], B[1], k) + Math.sin(k * Math.PI) * u * 34 - Math.sin(k * Math.PI) * (1 - u) * 5]; }));
    for (let i = 0; i < N; i++) leg(linje([...kol[i], ...[...kol[i + 1]].reverse()], true), i % 2 ? 'seil1' : 'seil2', i % 2 ? 0.42 - 0.035 * (N - i) + 0.12 : 0.97 - 0.05 * (N - i > 5 ? 2 : 0), { dir: 1.5 });
    leg(linje([...kol[0], ...[...kol[N]].reverse()], true), 'kant', 0, { strek: 4 }); leg('M-242,-559 L262,-559 C268,-556 268,-546 262,-543 L-242,-543 C-248,-546 -248,-556 -242,-559Z', 'mast', 0.4);
    leg('M8,-600 L8,-640', 'tau', 0, { strek: 4 }); leg(`M10,-640 C40,-${650 + b * 6} 60,-${628 - b * 8} 104,-${642 + b * 5} L84,-624 L102,-606 C62,-${598 - b * 6} 40,-${618 + b * 6} 10,-606Z`, 'vimpel', 0.4);
    leg('M-205,-196 L-330,-90', 'tau', 0, { strek: 2.5 }); leg('M246,-196 L330,-90', 'tau', 0, { strek: 2.5 });
    // mannskapet
    const K = ['kappe1', 'kappe2', 'kappe3'], F = [{ haar: 'haar1', hjelm: 1 }, { haar: 'haar2', langt: 1 }, { haar: 'haar3', hjelm: 1, langt: 1 }, { haar: 'haar1', hette: 'kappe3' }, { haar: 'haar2', hjelm: 1 }, { haar: 'haar3', langt: 1 }, { haar: 'haar1', hjelm: 1 }];
    F.forEach((f, i) => { const x = -222 + i * 70, y = -112 + (i % 3) * 4; leg(P(`M${x - 34},-40 C${x - 38},${y + 24} ${x - 22},${y + 6} ${x - 4},${y + 4} C${x + 18},${y + 6} ${x + 32},${y + 22} ${x + 34},-40Z`), K[i % 3], 0.5, { dir: 1.2 }); D.push(...hode(x, y + 8, 1.02, f)); });
    // styrmannen i akterenden, stående
    leg('M-378,-62 L-376,-190 C-374,-216 -326,-216 -322,-190 L-314,-62Z', 'kjortel', 0.75, { dir: 1.5 }); leg('M-377,-122 L-317,-122 L-317,-110 L-377,-110Z', 'laer', 0.3);
    leg('M-330,-196 C-300,-190 -284,-170 -262,-158 L-268,-142 C-296,-146 -322,-158 -338,-172Z', 'kjortel', 0.68, { dir: 0.4 }); D.push({ p: sirkel(-262, -150, 9), rolle: 'hud', tone: 0.93, dir: 0 });
    leg(`M-334,-212 C-372,-222 -392,-200 -402,-150 C-410,-110 ${-430 - b * 10},-80 ${-440 - b * 16},-58 L-372,-58 C-372,-120 -362,-170 -334,-212Z`, 'kappe1', 0.4, { dir: 1.25 }); D.push({ p: sirkel(-340, -198, 8), rolle: 'gull', tone: 0.8, dir: 0 }); D.push(...hode(-350, -206, 1.2, { haar: 'haar2', langt: 1, hjelm: 1 }));
    leg('M-256,-166 L-300,40 L-322,74 L-306,82 L-284,48 L-246,-164Z', 'mast', 0.4, { dir: 1.4 });
    // utkikken i baugen, peker framover
    leg('M318,-60 L322,-176 C326,-200 368,-200 372,-176 L380,-60Z', 'kappe2', 0.5, { dir: 1.5 }); leg('M320,-116 L377,-116 L377,-105 L320,-105Z', 'laer', 0.3); leg('M352,-184 C380,-190 412,-204 442,-214 L446,-198 C418,-184 388,-168 358,-160Z', 'kappe2', 0.44, { dir: 0.4 }); D.push({ p: sirkel(450, -208, 8.5), rolle: 'hud', tone: 0.93, dir: 0 }, { p: P('M452,-214 L474,-218 L474,-213 L454,-205Z'), rolle: 'hud', tone: 0.93, dir: 0 }); D.push(...hode(344, -188, 1.1, { haar: 'haar1' }));
    // skroget
    const topp = (u) => { const x = bland(-1, 1, u); return [x * bland(474, 452, u), -58 - 205 * Math.abs(x) ** 5.2 - (u > 0.5 ? 24 * x ** 8 : 0)]; }, bunn = (u) => { const x = bland(-1, 1, u); return [x * bland(488, 500, u) * (1 - 0.02 * Math.abs(x)), 52 - 300 * Math.abs(x) ** 5.6 - (u > 0.5 ? 20 * x ** 8 : 0)]; };
    const rad = (k) => Array.from({ length: 61 }, (_, i) => { const u = i / 60, a = topp(u), c = bunn(u); return [bland(a[0], c[0], k), bland(a[1], c[1], k)]; });
    for (let i = 0; i < 5; i++) leg(linje([...rad(i / 5), ...rad((i + 1) / 5).reverse()], true), i % 2 ? 'skrog1' : 'skrog2', 0.52 - i * 0.085, { dir: 0.02 }); leg(linje([...rad(0), ...rad(1).reverse()], true), 'kant', 0, { strek: 5 });
    for (let i = 0; i < 26; i++) { const u = 0.13 + (i / 25) * 0.74, a = topp(u), c = bunn(u); for (const k of [0.4, 0.6, 0.8]) D.push({ p: sirkel(bland(a[0], c[0], k), bland(a[1], c[1], k), 2.1), rolle: 'nagle', tone: 0.9, dir: 0 }); }
    // dragehodet og halen
    leg('M452,-232 C462,-300 456,-346 486,-372 C510,-392 546,-388 566,-376 L622,-360 C632,-354 628,-344 616,-343 L574,-344 L612,-328 C608,-316 584,-314 562,-322 C532,-330 512,-310 502,-276 L484,-244Z', 'drage', 0.5, { dir: 1.2 });
    for (let i = 0; i < 5; i++) { const y = -258 - i * 25, x = 457 + i * 3.4 + (i === 4 ? 10 : 0); leg(`M${x},${y + 10} L${x - 26},${y - 12} L${x + 4},${y - 14}Z`, 'gull', 0.75); }
    leg('M500,-384 L484,-414 L520,-390Z', 'gull', 0.7); leg(sirkel(540, -362, 7.5), 'gull', 0.95); leg(sirkel(542, -362, 3.2), 'strek', 0); leg('M585,-343 L589,-334 L594,-343 M600,-344 L603,-336 L608,-344', 'nagle', 1, { strek: 2 }); leg('M618,-344 C640,-346 650,-336 668,-342 M650,-340 L664,-330', 'rod', 0.3, { strek: 4 });
    leg('M-484,-264 C-500,-330 -474,-380 -430,-378 C-394,-374 -386,-332 -414,-322 C-432,-318 -442,-334 -432,-344', 'drage', 0.4, { strek: 17 }); leg('M-484,-264 C-500,-330 -474,-380 -430,-378 C-394,-374 -386,-332 -414,-322', 'gull', 0.8, { strek: 3 });
    // skjoldene
    for (let i = 0; i < 9; i++) { const x = -252 + i * 63, y = bue(-62, x), r = 33, a = ['skjold1', 'skjold2', 'skjold3'][i % 3], c = ['skjold2', 'skjold3', 'skjold2'][i % 3]; leg(sirkel(x, y, r), a, [0.4, 0.95, 0.55][i % 3], { dir: 0.8 });
        if (i % 3 === 0) for (let k = 0; k < 4; k++) { const p = new Path2D(); p.moveTo(x, y); p.arc(x, y, r - 3, (k * TAU) / 4, (k * TAU) / 4 + TAU / 8); p.closePath(); leg(p, c, 0.95); } else if (i % 3 === 1) { leg(P(`M${x - 5},${y - r + 3} h10 v${2 * r - 6} h-10Z`), 'skjold1', 0.4); leg(P(`M${x - r + 3},${y - 5} v10 h${2 * r - 6} v-10Z`), 'skjold1', 0.4); } else { const p = new Path2D(); p.arc(x, y, r - 3, 0.4, Math.PI + 0.4); p.closePath(); leg(p, 'skjold2', 0.95); }
        leg(sirkel(x, y, r), 'kant', 0, { strek: 3.5 }); leg(sirkel(x, y, 8.5), 'jern', 0.7); }
    return D;
}
/** Fjellrekke fra venstre til høyre. Gir omrisset, og snøen på toppene. */
export function fjell(seed, y, hoyde, trinn = 150) {
    const r = tilf(seed), t = []; for (let x = -200; x < W + 300; x += trinn * (0.7 + r() * 0.6)) t.push([x, y - hoyde * (0.45 + r() * 0.55)], [x + trinn * 0.45, y - hoyde * (0.12 + r() * 0.2)]);
    const topper = t.filter((_, i) => i % 2 === 0), sno = topper.map(([x, h], i) => { const n = t[i * 2 + 1], f = t[i * 2 - 1] ?? [x - 70, h + 90], k = 0.34; return linje([[x, h], [bland(x, n[0], k), bland(h, n[1], k)], [bland(x, n[0], 0.14), bland(h, n[1], 0.26)], [x + 4, h + hoyde * 0.2], [bland(x, f[0], 0.16), bland(h, f[1], 0.24)], [bland(x, f[0], k), bland(h, f[1], k)]], true); });
    const skygge = topper.map(([x, h], i) => { const n = t[i * 2 + 1]; return linje([[x, h], n, [n[0], y], [x - 8, y], [x + 10, bland(h, y, 0.5)]], true); }); return { p: linje([[-200, y + 400], ...t, [W + 300, y + 400]], true), sno, skygge, t };
}
/** En rad bølger, fylt ned til bunnen. */
export const bolge = (y, a, l, f, skarp = 1) => { const p = []; for (let x = -40; x <= W + 40; x += 8) { const s = Math.sin((x / l) * TAU + f), q = skarp > 1 ? 1 - Math.abs(Math.sin((x / l) * Math.PI + f / 2)) ** 0.8 : (s + 1) / 2; p.push([x, y - a * q - a * 0.3 * Math.sin((x / l) * TAU * 0.37 + f * 0.6)]); } return linje([...p, [W + 40, H + 60], [-40, H + 60]], true); };
export const ravn = (x, y, s, v) => { const k = Math.sin(v) * 26; return flytt(P(`M-40,2 C-28,-8 -10,-9 6,-7 C16,-14 26,-13 30,-7 L46,-3 L30,1 C20,8 0,10 -14,7 L-52,14 L-46,6Z M-8,-5 C-18,${-24 - k} -44,${-34 - k * 1.5} -66,${-28 - k * 1.8} C-50,${-20 - k} -34,-6 -20,4Z M8,-6 C6,${-28 - k} -4,${-44 - k * 1.4} -22,${-50 - k * 1.8} C-12,${-30 - k} -10,-8 -6,2Z`), x, y, s); };
export const nivaa = (x, y, t, u = 1) => ({ x: x + Math.sin(t * 0.5) * 6, y: y + Math.sin(t * 1.25) * 9 * u, r: Math.sin(t * 1.25 + 0.9) * 0.022 * u });
