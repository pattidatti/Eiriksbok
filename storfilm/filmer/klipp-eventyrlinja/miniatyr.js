// Trollet i nærbilde, rasende i telefonen.
import { troll } from './figurer.js'; import { Ark } from '/stiler/akvarell.js'; import { lastFonter } from '/stiler/vlogg.js'; import { klistremerke, lerret, ord, straaler } from '/motor/miniatyr.js';
export const start = lastFonter;
export function tegn() {
    const [c, g] = lerret(); straaler(g, 620, 560, '#5fa9d6', '#8cc6e8', 18); const o = { aapen: .9, sint: 1.1, bryn: -.1, blikk: [-.7, .1], hoyre: [420, -430, .1, 0] };
    // figuren males i akvarell på hvitt, og klippes ut med en maske av de samme formene
    const T = new Ark(), mal = () => T.gr(520, 1230, 1.42, 0, () => troll(T, 1, o), -1); T.ny('#fff'); mal(); const bilde = T.ferdig({ T: 1, vaat: 0, ramme: 0 }), [f, q] = lerret(); q.drawImage(bilde, 0, 0);
    const [m, k] = lerret(); k.lineJoin = k.lineCap = 'round'; T.B.setTransform(1, 0, 0, 1, 0, 0); const gml = T.op; T.A = T.B = k; T.stabel = []; T.M = new DOMMatrix(); T.op = function (h, p, farge, lw, klipp) { if (klipp) return; k.fillStyle = k.strokeStyle = '#000'; k.lineWidth = lw || 2; if (lw) k.stroke(p); else k.fill(p); }; mal(); T.op = gml;
    q.globalCompositeOperation = 'destination-in'; q.drawImage(m, 0, 0); q.globalCompositeOperation = 'source-over'; const [u, w] = lerret(); w.filter = 'saturate(1.3) contrast(1.1) brightness(1.1)'; w.drawImage(f, 0, 0); klistremerke(g, u, 15);
    ord(g, [['JEG VIL', '#fff', 270], ['KLAGE!', '#ffd23c', 330]], 1490, 210, { r: -.04, kantfarge: '#5a1f2c' }); return c;
}
