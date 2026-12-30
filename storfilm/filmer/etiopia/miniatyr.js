// Steinen svever bort fra Aksum mens eieren ser rett på oss. Kroken er spørsmålet i filmen: hvorfor stjeler noen en stein?
import * as V from './verktoy.js'; import { person, HUD, hode } from './folk.js'; import { fonter, lerret, ord, skygge } from '/motor/miniatyr.js'; const { C } = V;
export async function start() { await V.last(); await fonter(); }
export function tegn() {
    const v = V.v, B = new URLSearchParams(location.search).get('b'); v.kam(0, 0, 1, C.natt); v.fin(.62); V.himmel(3, ['#d9412f', '#ee7a2e', '#f7a838', '#fbcf5a']); V.fjell(200, '#8a2f3a'); V.bakke(400, '#a8482f');
    V.stotte(-120, 640, 1.75, .62, { lys: 1, glo: .35, f: '#c9bba8' }); for (const q of [0, 34]) { v.strek(`M${330 + q},${-60 + q * .4} L1000,${-330 + q}`, '#000000', 22); v.strek(`M${330 + q},${-60 + q * .4} L1000,${-330 + q}`, C.krem, 12); }
    v.i(590, 690, 1.06, 0, () => v.hel(() => { v.fl('M-330,100 C-320,-120 -170,-190 -80,-200 L80,-200 C170,-190 320,-120 330,100 Z', C.hvit, 9); v.fl('M-150,-190 C-60,-90 60,-90 150,-190 L170,-140 C70,-30 -70,-30 -170,-140 Z', C.rod, 7); hode(0, -190, 6.2, -.05, { hatt: undefined, blikk: [-.9, -.35], bryn: .9, gap: .75, munn: 0, hud: HUD[0] }); }));
    const b = V.glod(3, v.male({ T: 3, LYS: .92, SOLX: 700, SOLY: 380, SOLR: 1000, MORK: .72 }), .34), [c, g] = lerret(); g.filter = 'saturate(1.25) contrast(1.15)'; g.drawImage(b, 0, 0); g.filter = 'none'; skygge(g, 'venstre', '40,8,20', .75, .5); ord(g, [['STJÅLET', '#fff', 300], ['STEIN?', '#ffd23c', 300]], 520, 330, { r: -.04, linje: 1.15 }); return c; }
