// Miniatyrbildet: det eleven ser før de trykker. filmer/<film>/miniatyr.js eksporterer start() og tegn(), som gir et lerret på 1920 x 1080.
//   node storfilm/motor/render.mjs <film> miniatyr      skriver filmer/<film>/miniatyr.jpg (1280 x 720) og viser den i de størrelsene siden bruker
export const W = 1920, H = 1080;
export const lerret = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
export async function fonter() { for (const [n, f] of [['Anton', 'anton'], ['Marker', 'marker'], ['Slab', 'slab']]) { const x = new FontFace(n, `url(/stiler/fonter/${f}.woff2)`); await x.load(); document.fonts.add(x); } }
/** Utsnitt av et ferdig bilde: (x, y) havner midt i miniatyren, z er forstørrelsen (høyst 2, ellers blir det grøtete). o.til: hvor punktet skal ligge. */
export function utsnitt(g, bilde, x, y, z, o = {}) {
    const [tx, ty] = o.til ?? [W / 2, H / 2], k = (v, inn, hel) => Math.min(0, Math.max(hel - hel * z, inn - v * z)); g.save(); g.filter = `saturate(${o.metning ?? 1.2}) contrast(${o.kontrast ?? 1.08}) brightness(${o.lys ?? 1.1})`; g.imageSmoothingQuality = 'high';
    g.drawImage(bilde, k(x, tx, W), k(y, ty, H), W * z, H * z); g.restore();
}
/** Mørk (eller farget) flate bak ordene, sterkest ved den ene kanten. side: venstre, hoyre, topp eller bunn. */
export function skygge(g, side, farge = '10,8,24', styrke = .85, bredde = .6) {
    const [a, b, c, d] = { venstre: [0, 0, W * bredde, 0], hoyre: [W, 0, W * (1 - bredde), 0], topp: [0, 0, 0, H * bredde], bunn: [0, H, 0, H * (1 - bredde)] }[side], l = g.createLinearGradient(a, b, c, d);
    l.addColorStop(0, `rgba(${farge},${styrke})`); l.addColorStop(.45, `rgba(${farge},${styrke * .7})`); l.addColorStop(1, `rgba(${farge},0)`); g.fillStyle = l; g.fillRect(0, 0, W, H);
}
/** Noen få, store ord. linjer: [['UTEN', '#fff'], ['KART', '#ffd23c', 420]] (tekst, farge, egen størrelse). x, y er midten av første linje. */
export function ord(g, linjer, x, y, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.r ?? 0); g.textAlign = o.venstre ? 'left' : 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; let yy = 0, forrige = 0;
    for (const [s, farge = '#fff', px = o.px ?? 300] of linjer) {
        if (forrige) yy += (forrige + px) / 2 * (o.linje ?? 1.02); forrige = px; g.font = `${px}px ${o.font ?? 'Anton'}`; g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetY = 14; g.lineWidth = o.kant ?? px * .13; g.strokeStyle = o.kantfarge ?? '#14101f'; g.strokeText(s, 0, yy); g.restore(); g.fillStyle = farge; g.fillText(s, 0, yy);
    }
    g.restore();
}
/** Figuren som klistremerke: hvit kant rundt og skygge under. fig er et lerret med gjennomsiktig bakgrunn. */
export function klistremerke(g, fig, px = 16, farge = '#fff') {
    const [k, q] = lerret(); for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; q.drawImage(fig, Math.cos(a) * px, Math.sin(a) * px); } q.globalCompositeOperation = 'source-in'; q.fillStyle = farge; q.fillRect(0, 0, W, H);
    g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 50; g.shadowOffsetY = 12; g.drawImage(k, 0, 0); g.restore(); g.drawImage(fig, 0, 0);
}
/** Stråler ut fra et punkt, bak en figur. */
export function straaler(g, x, y, a, b, n = 14) { g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = b; for (let i = 0; i < n; i++) { const v = (i / n) * Math.PI * 2, d = Math.PI / n; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2600 * Math.cos(v), y + 2600 * Math.sin(v)); g.lineTo(x + 2600 * Math.cos(v + d), y + 2600 * Math.sin(v + d)); g.fill(); } }
