// Det alle scenene bruker: folk som står og går.
export * from './verktoy.js'; import { C, v, ell, sin, abs, klem, bland, blunk } from './verktoy.js'; import { folk, gaa, gaaArm, STAA, lua, brannhjelm } from './folk.js'; export * from './folk.js';
const hatt = (k) => (k.lue ? lua(k.lue) : k.hjelm ? brannhjelm : undefined);
/** Står på bakken: (x,y) er føttene */
export const staa = (k, x, y, z, o = {}) => folk(k, x, y - 1330 * z, z, { ...o, paaHode: o.paaHode ?? hatt(k) }), byste = (k, x, y, z, o = {}) => folk(k, x, y, z, { ...o, byste: 1, paaHode: o.paaHode ?? hatt(k) });
export const NED = [{ h: [-196, 606], b: 1 }, { h: [196, 622], b: -1 }];
/** Går fra x0 til x1 mellom t0 og t1, og står stille før og etter. o.arm brukes når personen står, o.garm når den går */
export function gaar(k, x0, x1, t0, t1, y, z, t, o = {}) {
    const u = klem((t - t0) / (t1 - t0)), x = bland(x0, x1, u), gr = u > 0 && u < 1, q = abs(x - x0) / (139 * z) + (o.fase ?? 0), d = x1 >= x0 ? 1 : -1, a = gr ? (o.garm ? gaaArm(q).map((p, j) => o.garm[j] ?? p) : gaaArm(q)) : (o.arm ?? NED).map((p, j) => p ?? NED[j]);
    if (o.skygge !== 0) v(ell(x, y + 4, 300 * z, 26 * z), C.blekk, .3); staa(k, x, y - (gr ? 16 * z * abs(sin(q)) : 0), z, { sx: gr ? d : o.snu ?? d, bein: gr ? gaa(q) : STAA, arm: a.map((p) => ({ ...p })), nikk: (o.nikk ?? 0) + (gr ? .03 * sin(q * 2) : 0), mine: { lukk: blunk(t, x0 * .01), ...(o.mine ?? {}) }, foran: o.foran, paaHode: o.paaHode }); return x;
}
