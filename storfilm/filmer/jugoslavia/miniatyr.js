// To naboer i samme hus snur seg fra hverandre, og en rød tråd er sydd mellom dem. Kroken: hva skjedde mellom dem?
import { Deler, gruppe, flate, satin, syForm, strek } from '/stiler/broderi.js'; import { fonter, lerret, ord, skygge } from '/motor/miniatyr.js';
import { T, C, kropp } from './folk.js'; import { traad } from './verktoy.js'; import { karm } from './ting.js';
export async function start() { await fonter(); }
export function tegn() {
    const [c, g] = lerret(), D = (f) => { const d = new Deler(); f(d); gruppe(g, d); }; D((d) => d.ny('mvegg', () => [flate('M-20,-20 H1940 V1100 H-20Z', '#d8b98c', { dir: 1.57, avst: 5, kant: null })]));
    const vindu = (x, y, o) => { g.save(); g.beginPath(); g.rect(x - 380, y - 390, 760, 780); g.clip(); D((d) => { d.ny('mrom', () => [flate('M-380,-390 H380 V390 H-380Z', '#5f7c92', { dir: 1.57, avst: 4, kant: null })], T(x, y)); kropp(d, T(x, y + 1120, 4.5), o); }); g.restore(); D((d) => karm(d, T(x, y, 7.9, 0), '#f3ead2')); };
    vindu(470, 420, { topp: C.rust, type: 'skjorte', hode: { haar: '#2e2420', stil: 'kort', bart: 1, snu: -0.75, blikk: [-1, 0.2], bryn: 'sint', munn: 'sur' } }); vindu(1450, 420, { topp: C.gronn, hode: { haar: '#3a261d', stil: 'langt', snu: 0.75, blikk: [1, 0.2], bryn: 'trist', munn: 'sur' } });
    const P = []; for (let i = 0; i <= 13; i++) P.push([960 + (i % 2 ? 46 : -46), -40 + i * 92]); g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 8; traad(g, P, '#d03a28', 40, 1); g.restore();
    skygge(g, 'bunn', '16,12,24', 0.92, 0.5); ord(g, [['SAMME OPPGANG', '#fff', 246]], 850, 920, { r: -0.015 }); return c;
}
