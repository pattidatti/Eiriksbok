// Herr Klok med stopphånda, og kofferten som påstår at den er norsk.
import { klok, koffert, hanske, arm, ORD } from './figurer.js'; import { Ark } from '/stiler/plakat.js'; import { lastFonter } from '/stiler/vlogg.js'; import { klistremerke, lerret, ord, straaler } from '/motor/miniatyr.js';
export const start = lastFonter;
/** Tegner fn rett på et gjennomsiktig lerret, uten trykkpasset, så figuren kan klippes ut. */
const figur = (fn) => { const a = new Ark(), [c, g] = lerret(); g.lineJoin = g.lineCap = 'round'; a.g = g; fn(a); return c; };
export function tegn() {
    const [c, g] = lerret(); straaler(g, 620, 620, '#f2b441', '#f8c766', 16);
    klistremerke(g, figur((a) => a.i({ x: 480, y: 760, s: 1.42 }, () => { klok(a, { vri: .7, blikk: [.9, .5], sint: 1.1, aapen: .9, lokk: .2, rod: .5 }); arm(a, [206, 60], [330, -60], -50); hanske(a, 330, -72, .15, 'stopp', 1.25); })));
    klistremerke(g, figur((a) => koffert(a, 1330, 1000, 1.55, { ...ORD.begynne, aapen: 1, blikk: [-.9, -.3], bryn: [.9, .4], r: .05, arm: [[-262, -190], [262, -170]] })));
    ord(g, [['HELT NORSK?', '#fff', 236]], 1300, 165, { r: -.03, kantfarge: '#93281f' }); return c;
}
