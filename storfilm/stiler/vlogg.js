// Vloggstilen: tykk blekkstrek, varme farger, uskarp bakgrunn bak et stort ansikt, og tusj og klistremerker oppå bildet.
// Fellesverktøy for youtuberne i kanalene. Alt tegnes på et vanlig lerret på 1920 x 1080.
export const W = 1920, H = 1080, TAU = Math.PI * 2, BLEKK = '#221a2b';
export const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, u) => a + (b - a) * u;
export const myk = (a, b, x) => { x = kl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const til = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
export const lerret = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const P = (d) => (typeof d === 'string' ? new Path2D(d) : d);
export async function lastFonter() {
    for (const [n, f] of [['Marker', 'marker'], ['Anton', 'anton'], ['Slab', 'slab'], ['Stencil', 'stencil'], ['Outfit', 'outfit'], ['Kalam', 'kalam']]) { const x = new FontFace(n, `url(/stiler/fonter/${f}.woff2)`); await x.load(); document.fonts.add(x); }
}

/** Flate med blekkstrek. o.mork: skyggefarge langs kanten, forskjøvet o.d. o.w: strekbredde (0 = ingen). */
export function flate(g, d, farge, o = {}) {
    const p = P(d);
    g.save();
    if (o.mork) { g.save(); g.clip(p); g.fillStyle = o.mork; g.fill(p); g.translate(...(o.d ?? [-14, -10])); g.fillStyle = farge; g.fill(p); g.restore(); }
    else { g.fillStyle = farge; g.fill(p); }
    if (o.inni) { g.save(); g.clip(p); o.inni(g); g.restore(); }
    if (o.w !== 0) { g.lineWidth = o.w ?? 8; g.strokeStyle = o.strek ?? BLEKK; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
    g.restore();
}
export function strek(g, d, w = 7, farge = BLEKK) { g.save(); g.lineWidth = w; g.strokeStyle = farge; g.lineJoin = g.lineCap = 'round'; g.stroke(P(d)); g.restore(); }
export const ell = (x, y, rx, ry = rx, r = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, r, 0, TAU); return p; };
export const boks = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
/** Flere strøk som smelter sammen til én form med felles omriss: armer, fingre, fletter. L = [[sti, bredde], ...] */
export function lem(g, L, farge, w = 8, mork) {
    g.save(); g.lineCap = g.lineJoin = 'round';
    for (const [d, b] of L) { g.strokeStyle = BLEKK; g.lineWidth = b + w * 2; g.stroke(P(d)); }
    for (const [d, b] of L) { g.strokeStyle = mork ?? farge; g.lineWidth = b; g.stroke(P(d)); }
    if (mork) for (const [d, b] of L) { g.save(); g.translate(-b * .07, -b * .07); g.strokeStyle = farge; g.lineWidth = b * .8; g.stroke(P(d)); g.restore(); }
    g.restore();
}
export function ved(g, x, y, s, r, fn) { g.save(); g.translate(x, y); g.rotate(r); if (Array.isArray(s)) g.scale(...s); else g.scale(s, s); fn(g); g.restore(); }

/** Ansikt med uttrykk. Alle youtuberne som er mennesker, bruker det samme. Null er midt i ansiktet, og hodet er rundt 330 bredt.
 *  o: hud, skygge, iris, brynfarge, vri (-1..1), blunk (0..1), munn ('glis'|'snakk'|'skeptisk'|'sjokk'|'smil'|'rolig'), aapen (0..1), bryn, blikk [x, y], fregner, leppe */
export function ansikt(g, o) {
    const v = (o.vri ?? 0) * 34, hud = o.hud, sk = o.skygge, [bx, by] = o.blikk ?? [0, 0];
    const form = o.form ?? 'M-158,-70 C-166,40 -140,120 -78,172 C-36,206 36,206 78,172 C140,120 166,40 158,-70 C152,-210 -152,-210 -158,-70 Z';
    if (!o.utenOrer) for (const k of [-1, 1]) flate(g, ell(k * 160 - v * .25, 14, 30, 42, k * .15), hud, { mork: sk, d: [-8, -6] });
    flate(g, form, hud, { mork: sk, d: [-26, -16], inni: (q) => {
        for (const k of [-1, 1]) { const f = q.createRadialGradient(k * 92 + v, 72, 0, k * 92 + v, 72, 62); f.addColorStop(0, o.kinn ?? 'rgba(236,84,72,.42)'); f.addColorStop(1, 'rgba(236,84,72,0)'); q.fillStyle = f; q.fillRect(-220, -20, 440, 200); }
        if (o.fregner) { q.fillStyle = o.fregner; for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; q.fill(ell(s * (50 + til(i) * 62) + v, 44 + til(i + 9) * 34, 3.6 + til(i + 3) * 2)); } }
    } });
    // øyne
    for (const k of [-1, 1]) {
        const x = k * 66 + v, y = -6, blunk = o.blunk ?? 0, hoy = 44 * (o.oye ?? 1) * (1 - blunk), br = 35;
        if (hoy > 5) {
            g.save(); const oye = ell(x, y, br, hoy); g.fillStyle = '#fffdf8'; g.fill(oye); g.clip(oye);
            const ix = x + bx * 13 + v * .1, iy = y + by * 14; g.fillStyle = o.iris ?? '#3f7d5a'; g.fill(ell(ix, iy, 23, 25)); g.fillStyle = '#1a1420'; g.fill(ell(ix, iy, 14, 16)); g.fillStyle = '#fff'; g.fill(ell(ix + 8, iy - 10, 7)); g.fill(ell(ix - 7, iy + 9, 3.5));
            g.fillStyle = 'rgba(60,30,60,.18)'; g.fillRect(x - 50, y - hoy, 100, hoy * .35); g.restore();
            const L = o.lokk ?? 0; if (L) { g.save(); g.clip(ell(x, y, br + 3, hoy + 3)); g.fillStyle = hud; g.fillRect(x - 50, y - hoy - 6, 100, hoy * 2 * L + 6); strek(g, `M${x - 40},${y - hoy + hoy * 2 * L} L${x + 40},${y - hoy + hoy * 2 * L}`, 8); g.restore(); }
            else strek(g, `M${x - br - 3},${y - hoy * .3} C${x - br * .7},${y - hoy * 1.12} ${x + br * .7},${y - hoy * 1.12} ${x + br + 3},${y - hoy * .3}`, 9);
            if (o.vipper) strek(g, `M${x + k * (br + 1)},${y - hoy * .36} l${k * 17},-13 M${x + k * (br - 8)},${y - hoy * .72} l${k * 14},-17`, 7);
        } else strek(g, `M${x - br},${y + 4} Q${x},${y + 26} ${x + br},${y + 4}`, 9);
    }
    if (!o.utenBryn) bryn(g, o);
    // nese
    strek(g, o.nese ?? `M${v * 1.5 - 4},34 q24,24 -4,34`, 8, o.neselinje ?? BLEKK);
    // munn
    const m = o.munn ?? 'smil', mx = v * 1.1, a = o.aapen ?? .6, inni = (hoy) => (q) => { q.fillStyle = '#fffaf2'; q.fillRect(mx - 100, 84, 200, 24); q.fillStyle = '#e8606a'; q.fill(ell(mx, 114 + hoy, 44, 24)); };
    if (m === 'glis') flate(g, `M${mx - 74},96 Q${mx},122 ${mx + 74},96 C${mx + 66},${130 + 44 * a} ${mx + 28},${142 + 50 * a} ${mx},${142 + 50 * a} C${mx - 28},${142 + 50 * a} ${mx - 66},${130 + 44 * a} ${mx - 74},96 Z`, '#6d1f35', { inni: (q) => { q.save(); q.translate(0, 8); inni(50 * a)(q); q.restore(); } });
    else if (m === 'snakk') flate(g, ell(mx, 122, 34 + 14 * a, 8 + 30 * a), '#6d1f35', { inni: inni(26 * a) });
    else if (m === 'sjokk') flate(g, ell(mx, 130, 30, 40), '#6d1f35', { inni: inni(40) });
    else if (m === 'skeptisk') strek(g, `M${mx - 46},128 Q${mx - 10},116 ${mx + 14},118 T${mx + 56},102`, 9);
    else if (m === 'rolig') strek(g, `M${mx - 36},122 Q${mx},134 ${mx + 40},118`, 8);
    else strek(g, `M${mx - 62},104 Q${mx},154 ${mx + 62},104 M${mx - 72},98 l14,10 M${mx + 72},98 l-14,10`, 9);
}

/** Brynene for seg, så de kan ligge oppå luggen. */
export function bryn(g, o) {
    const v = (o.vri ?? 0) * 34, b = o.bryn ?? 0;
    for (const k of [-1, 1]) { const x = k * 66 + v, h = Array.isArray(b) ? b[k < 0 ? 0 : 1] : b; strek(g, `M${x - 38},${-76 - h * 18 + (k < 0 ? -4 : 6)} Q${x},${-98 - h * 26} ${x + 38},${-76 - h * 18 + (k < 0 ? 6 : -4)}`, o.brynW ?? 15, o.brynfarge ?? '#3a2420'); }
}

/** Hånd. Null er håndleddet, fingrene peker oppover. type: 'grep' | 'pek' | 'flat' | 'tommel' */
export function haand(g, type, hud, sk) {
    const F = { grep: ['M-34,-62 L-34,-104', 'M-11,-66 L-11,-112', 'M12,-66 L12,-110', 'M34,-60 L34,-98'], pek: ['M-28,-66 L-34,-168', 'M-4,-66 L-4,-92', 'M18,-62 L18,-88', 'M37,-56 L37,-78'], flat: ['M-34,-62 L-52,-138', 'M-11,-66 L-16,-156', 'M12,-66 L20,-152', 'M34,-60 L54,-128'], tommel: ['M34,-20 L-20,-20', 'M36,-42 L-24,-42', 'M34,-64 L-24,-64', 'M28,-84 L-18,-84'] }[type];
    const tommel = { grep: 'M-34,-34 L-62,-72', pek: 'M-34,-34 L-20,-58', flat: 'M-36,-34 L-84,-74', tommel: 'M-14,-80 L-22,-150' }[type];
    lem(g, [['M0,0 L0,-40', 66], ['M-10,-46 L10,-46', 74], ...F.map((d) => [d, 25]), [tommel, 28]], hud, 7, sk);
    if (type === 'grep' || type === 'tommel') strek(g, F.map((d, i) => (type === 'grep' ? `M${[-22, 1, 23, 23][i]},-70 l0,-26` : `M-22,${[-31, -53, -74, -74][i]} l30,0`)).join(' '), 5);
}

/** Tekst med tusj eller plakatbokstaver, med tykk hvit kant så den ser ut som et klistremerke. */
export function merketekst(g, s, x, y, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.r ?? 0); g.font = `${o.px ?? 90}px ${o.font ?? 'Marker'}`; g.textAlign = o.midt === false ? 'left' : 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const linjer = s.split('\n'), h = (o.px ?? 90) * (o.linje ?? 1.05);
    for (const [bredde, f] of [[o.ytre ?? 0, o.ytreFarge ?? BLEKK], [o.kant ?? 22, o.kantfarge ?? '#fff']]) if (bredde) { g.lineWidth = bredde; g.strokeStyle = f; linjer.forEach((l, i) => g.strokeText(l, 0, i * h)); }
    g.fillStyle = o.farge ?? BLEKK; linjer.forEach((l, i) => g.fillText(l, 0, i * h)); g.restore();
}
/** Håndtegnet pil med hvit kant. */
export function pil(g, x0, y0, x1, y1, bue = 40, farge = '#e8432e', w = 12) {
    const mx = (x0 + x1) / 2 - ((y1 - y0) / Math.hypot(x1 - x0, y1 - y0)) * bue, my = (y0 + y1) / 2 + ((x1 - x0) / Math.hypot(x1 - x0, y1 - y0)) * bue, a = Math.atan2(y1 - my, x1 - mx);
    const d = `M${x0},${y0} Q${mx},${my} ${x1},${y1} M${x1 - 42 * Math.cos(a - .55)},${y1 - 42 * Math.sin(a - .55)} L${x1},${y1} L${x1 - 42 * Math.cos(a + .55)},${y1 - 42 * Math.sin(a + .55)}`;
    strek(g, d, w + 12, '#fff'); strek(g, d, w, farge);
}
let korn;
/** Siste lag: varmt lys, vignett og litt korn som i et mobilkamera. */
export function kamerafilter(g, o = {}) {
    if (!korn) { let q; [korn, q] = lerret(480, 270); const d = q.createImageData(480, 270); for (let i = 0; i < 480 * 270; i++) { const n = 128 + (til(i * .731) - .5) * 60; d.data.set([n, n, n, 255], i * 4); } q.putImageData(d, 0, 0); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (o.lys) { g.globalCompositeOperation = 'soft-light'; const l = g.createRadialGradient(o.lys[0], o.lys[1], 0, o.lys[0], o.lys[1], 1500); l.addColorStop(0, o.lys[2] ?? 'rgba(255,222,150,.85)'); l.addColorStop(1, 'rgba(60,20,90,.35)'); g.fillStyle = l; g.fillRect(0, 0, W, H); }
    g.globalCompositeOperation = 'overlay'; g.globalAlpha = .22; g.imageSmoothingEnabled = false; g.drawImage(korn, 0, 0, W, H); g.globalAlpha = 1;
    g.globalCompositeOperation = 'multiply'; const v = g.createRadialGradient(W / 2, H / 2, 560, W / 2, H / 2, 1200); v.addColorStop(0, '#fff'); v.addColorStop(1, o.vignett ?? '#b9a3b4'); g.fillStyle = v; g.fillRect(0, 0, W, H); g.restore();
}
