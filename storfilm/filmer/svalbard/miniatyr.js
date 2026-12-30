// Lenin i nærbilde med norsk flagg og snø på hodet. Variant 2: hvalrossen og fangstmannen, «Ingen sjef».
import { fonter, lerret, ord, skygge, utsnitt } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as F from './folk.js'; import * as X from './ting.js';
const VARIANT = 1, { G, C } = V; export async function start() { await fonter(); await V.last(); }
export function tegn() {
    const [c, q] = lerret(), T = V.T; T.ny('#fff');
    if (VARIANT === 1) { X.himmel('kveld', 900); V.N.nordlys(T, 3, 1.5); G(960, 640, 1.5, 0, () => G(-960, -540, 1, 0, () => X.fjell('a', 1))); X.flagg('no', 1130, 1300, 4.4, 1.1, { h: 175 }); X.lenin(520, 2420, 3.75, 1.25); }
    else { X.himmel('gull', 700); X.fjell('c'); X.sjo(3, 640); X.snomark(800, 5); X.hvalross(1330, 1190, 2.2, 1, { hr: .05 }, -1); F.fangst(420, 1560, 2.5, { i: 2, h: [90, -160], hode: { munn: 'aa', bryn: .9, blikk: [1.2, .2] } }); }
    utsnitt(q, T.ferdig({ T: 1, ramme: 0, vaat: .6 }), 960, 540, 1, { metning: 1.3 });
    if (VARIANT === 1) ord(q, [['LENIN', '#ffd23c', 300], ['I NORGE?', '#fff', 250]], 1400, 200, { r: -.03 }); else ord(q, [['INGEN', '#fff', 300], ['SJEF?!', '#ffd23c', 300]], 1000, 200, { r: -.03 }); return c;
}
