// Hjelp til miniatyrbildet: det eleven ser på filmsiden før hen trykker. Brukes av filmer/<film>/miniatyr.js, som eksporterer tegn() og gir et lerret på 1920 x 1080.
//   node storfilm/motor/render.mjs <film> miniatyr   skriver public/images/film/<film>.webp (1280 x 720) og en prøve i den størrelsen den vises på mobil
import { lerret, W, H } from '../stiler/kunst.js';
/** Et utsnitt av et ferdig bilde, blåst opp til hele flata. (x, y) er midten av utsnittet i 1920 x 1080, zoom 1-2. Mer enn 2 blir uskarpt: tegn heller motivet stort på nytt. */
export function utsnitt(kilde, x = W / 2, y = H / 2, zoom = 1, { mett = 1.15, lys = 1.08, kontrast = 1.08 } = {}) {
    const [c, g] = lerret(), b = W / zoom, h = H / zoom; g.imageSmoothingQuality = 'high'; g.filter = `saturate(${mett}) brightness(${lys}) contrast(${kontrast})`; g.drawImage(kilde, Math.min(W - b, Math.max(0, x - b / 2)), Math.min(H - h, Math.max(0, y - h / 2)), b, h, 0, 0, W, H); g.filter = 'none'; return [c, g];
}
/** Mørkner den siden der ordene står. side: 'v', 'h', 'o' (oppe) eller 'n' (nede). */
export function skygge(g, side = 'v', styrke = 0.75, bredde = 0.62) { const q = { v: [0, 0, W * bredde, 0], h: [W, 0, W * (1 - bredde), 0], o: [0, 0, 0, H * bredde], n: [0, H, 0, H * (1 - bredde)] }[side], l = g.createLinearGradient(...q); l.addColorStop(0, `rgba(6,6,14,${styrke})`); l.addColorStop(1, 'rgba(6,6,14,0)'); g.fillStyle = l; g.fillRect(0, 0, W, H); }
/** Ett til fire store ord. linjer: ['UTEN', ['KART', '#ffd23f']]. (x, y) er øvre venstre hjørne av første linje, st er høyden på bokstavene. */
export function ord(g, linjer, { x = 90, y = 120, st = 260, vri = -0.03, farge = '#ffffff', luft = 1.2 } = {}) {
    g.save(); g.translate(x, y); g.rotate(vri); g.font = '1000px Anton'; g.font = `${(st * 1000) / g.measureText('H').actualBoundingBoxAscent}px Anton`; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; let Y = 0;
    const L = linjer.map((l, i) => { const [t, f] = Array.isArray(l) ? l : [l, farge]; Y += st * (i ? luft : 1) + (i && /[ÅÉ]/.test(t) ? st * 0.3 : 0); return [t, f, Y]; });
    g.save(); g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = st * 0.16; g.shadowOffsetY = st * 0.05; g.lineWidth = st * 0.14; g.strokeStyle = '#0b0b12'; for (const [t, , h] of L) g.strokeText(t, 0, h); g.restore(); for (const [t, f, h] of L) { g.fillStyle = f; g.fillText(t, 0, h); } g.restore();
}
