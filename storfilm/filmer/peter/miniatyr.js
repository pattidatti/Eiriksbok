// Tsaren med krone og øks i nærbilde. Variant 2: hendene rundt øksa.
import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as F from './folk.js'; import * as X from './ting.js'; import { verftBak, hogg } from './scener1.js';
const VARIANT = 1, { G, C } = V; export async function start() { await fonter(); await V.last(); }
const ren = (fn) => { // figuren alene, klippet ut av papiret
    const T = V.T; T.ny('#fff'); fn(); const f = T.ferdig({ T: 1, vaat: .5, ramme: 0 }), [c, q] = lerret(); q.drawImage(f, 0, 0); T.ny('#000'); const op = T.op.bind(T); T.op = (h, p, fa, lw = 0, k = null, r) => { if (!h && !k) op(0, p, '#fff', lw, k, r); }; fn(); T.op = op; const [m, mq] = lerret(); mq.drawImage(T.a, 0, 0); const d = q.getImageData(0, 0, 1920, 1080), e = mq.getImageData(0, 0, 1920, 1080); for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = e.data[i]; q.putImageData(d, 0, 0); return c; };
export function tegn() {
    const [c, q] = lerret(), T = V.T;
    if (VARIANT === 2) { straaler(q, 700, 640, '#2f6f86', '#3b8296', 20); klistremerke(q, ren(() => G(760, 700, 1, .55, () => { T.f(V.REKT(-26, -520, 52, 1010), '#a5743f', 4); T.f('M-44,-570 L44,-570 C100,-596 160,-620 206,-626 C240,-530 232,-440 192,-380 C146,-442 96,-468 44,-476 L-44,-476Z', '#b9c1c4', 4); X.neve(-24, 290, 1.7, -.9, C.hud, '#f1ead9', 1, 1100); X.neve(-24, 10, 1.7, -.8, C.hud, '#f1ead9', 1, 1100); })), 14); ord(q, [['HVEM', '#fff', 300], ['BYGDE', '#ffd23c', 300], ['BYEN?', '#fff', 300]], 1430, 230, { r: .03 }); return c; }
    straaler(q, 560, 560, '#d9803c', '#e6954c', 20); klistremerke(q, ren(() => F.peterArb(500, 2010, 4.05, { hatt: 'tsar', v: [40, -52], h: [96, -92], etter: () => G(98, -92, 1, .28, () => X.oks(0, -72, 1.1, 0)), hode: { munn: 'smil', bryn: .9, blikk: [.95, 0] } })), 16);
    ord(q, [['TSAR', '#ffd23c', 330], ['I SKJUL', '#fff', 250]], 1500, 250, { r: -.035, linje: .98 }); return c;
}
