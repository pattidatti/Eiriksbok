// Grammatikk-gymmen, prøveklippet: ordene står feil, og stanga tipper. Når verbet hopper på plass to, er den i balanse og går rett opp.
// Kåre, gymmen og klossene ligger i stiler/kaare.js, som alle filmene i kanalen bruker.
import * as K from '/stiler/kaare.js'; const { D, X, Y, klem, myk, bland, ordet } = K, [ut, g] = K.lerret(), sin = Math.sin; export const SLUTT = 8;
export function start() { K.bygg({ rom: ['sal'], ord: [['I dag'], ['jeg'], ['løfter', 1], ['vekter']] }); }
export function tegn(t) {
    const z = bland(1.12, 1.17, myk(0, SLUTT, t)), feil = 1 - myk(3.1, 3.6, t), r = feil * (0.15 - 0.035 * sin(t * 5.2)), opp = myk(4.15, 4.7, t), dip = myk(3.75, 4.1, t) * (1 - myk(4.12, 4.35, t)), by = 1.34 + 1.06 * opp - 0.12 * dip + feil * 0.012 * sin(t * 43), u = klem((t - 2.65) / 0.95), s = sin(u * Math.PI), smil = t > 3.6;
    g.setTransform(z, 0, 0, z, 960 - 960 * z, 540 - Y(2.05) * z); if (Y(2.05) * z < 540) g.setTransform(z, 0, 0, z, 960 - 960 * z, 0); K.rommet(g); K.teller(g, smil ? 1 : 0);
    const paa = (x, y = 0) => [x * Math.cos(r) - y * sin(r) * 0, by - x * sin(r) + y], kl = (n, x, y = 0, o = {}) => { const p = paa(x, y); ordet(g, n, p[0], p[1], { vegg: 1, rot: r, ...o }); };
    K.kaare(g, { hy: 0.62 - 0.12 * dip + 0.01 * sin(t * 2.4), lut: 0.04 * feil, vip: 0.05 * sin(t * 2) + 0.08 * feil, never: [paa(-0.31), paa(0.31)], t, svette: feil, bart: smil ? 0.4 + 0.4 * sin(t * 9) * (1 - myk(5.4, 6.2, t)) : -0.2, f: { myse: t > 5 && t < 6.8 ? 1 : 0, bryn: smil ? 0.8 : -0.9, blikk: [smil ? 0 : 0.7, 0], vri: 0.4 * feil, smil: smil ? 0.8 : -0.2, lukk: t % 2.9 < 0.12 && t > 1 ? 1 : 0 },
        foran: () => { D(g, 'stang', 0, by, { rot: r, sk: [0.03, 0.09, 0.35] }); kl('I dag', -2.24); kl('vekter', 2.15); kl('jeg', bland(-0.86, 0.86, myk(0, 1, u)), -0.72 * s, { rot: r + 0.35 * s }); kl('løfter', bland(1.1, -1.1, myk(0, 1, u)), 1.3 * s, { rot: r - 0.35 * s, s: 1 + 0.1 * s }); } });
    return ut;
}
