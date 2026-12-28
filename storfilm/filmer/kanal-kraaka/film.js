// Kråka spør, prøve: en utbrettsbok i ren 2D. Kråka og boka ligger i stiler/kraaka.js, som videoene i kanalen også bruker.
import { lerret, myk, bland, Rom, gulv, L, TG, lag, bokside, startBok, bakerst, forrest, reis, kraake, sprett, mykere, svai } from '/stiler/kraaka.js';
export const SLUTT = 8; const rom = new Rom(), [ut, g] = lerret(); let side;
export async function start() {
    await startBok(); await Promise.all([lag('natt', TG.natt(), 90), lag('mane', TG.mane(), 110), lag('sky1', TG.sky(), 110), lag('sky2', TG.sky('#a9bce2'), 110), lag('gran1', TG.gran('#2a7f74', '#1c6060'), 125), lag('gran2', TG.gran('#3fa07a', '#2b8064'), 125), lag('stubbe', TG.stubbe(), 130), lag('skilt', TG.skilt(), 120), lag('ja', TG.svar(), 125), lag('nei', TG.svar('Det spørs', '#e08a2b'), 125)]); side = await bokside(TG.side());
}
export function tegn(t) {
    const u = mykere(0, 3.2, t); rom.x = bland(-0.5, 0.35, mykere(0, 8, t)); rom.y = bland(9.2, 7.6, u); rom.z = bland(28.5, 25.4, u) - 0.08 * Math.max(0, t - 3.2); rom.y0 = bland(170, 232, u); const R = (...a) => reis(g, rom, t, ...a);
    bakerst(g, rom); gulv(g, rom, side, [-10, -7.2, 10, 7.2]);
    const n = R('natt', 0, -5.6, 1, 0.4, { d: 1.4 }); if (n) { const v = n[3]; g.save(); g.beginPath(); { const [x0, y0] = rom.p(-8.7, 10.4 * v, -5.6), [x1, y1] = rom.p(8.7, 0, -5.6); g.rect(x0, y0, x1 - x0, y1 - y0); } g.clip(); const m = mykere(1.1, 2.6, t); for (const [l, x, y, z, s, sk] of [['mane', 3.3, 2.9 + 4 * m, -5.2, 0.95, [0.16, 0.14, 0.4]], ['sky2', -4.9 - 0.06 * t, 8.2, -4.7, 0.8, [0.4, 0.42, 0.34]], ['sky1', 5.2 + 0.07 * t, 7.3, -4.4, 0.9, [0.5, 0.5, 0.34]]]) if (t > 1) { const q = rom.p(x, y, z); if (l === 'mane') { const r = g.createRadialGradient(q[0], q[1], 40, q[0], q[1], 330); r.addColorStop(0, 'rgba(255,226,140,.42)'); r.addColorStop(1, 'rgba(255,226,140,0)'); g.fillStyle = r; g.fillRect(q[0] - 330, q[1] - 330, 660, 660); } L[l].tegn(g, q[0], q[1], q[2] * s, { sk, al: myk(1, 1.4, t) }); } g.restore(); }
    for (const [i, [navn, x, z, sk]] of [['gran1', -0.6, -4.0, 0.95], ['gran1', 2.0, -3.9, 0.75], ['gran1', -7.6, -3.6, 1.15], ['gran1', 7.6, -3.4, 1.2], ['gran2', -8.2, -0.6, 0.95]].entries()) R(navn, x, z, sk, 0.9 + i * 0.14, { rot: svai(t, 0.9, 0.008, i) });
    R('stubbe', -3.6, 0.2, 1.15, 1.3); R('gran2', 8.4, 0.1, 0.9, 1.6, { rot: svai(t, 0.9, 0.008, 5) }); R('skilt', 3.7, 0.4, 1, 3.1, { rot: svai(t, 1.3, 0.004) });
    if (t > 2) { // kråka flyr inn, lander og snakker
        const ned = mykere(2.0, 2.75, t), hopp = 0.14 * Math.abs(Math.sin((t - 4.1) * 7)) * (myk(4.1, 4.2, t) - myk(5.0, 5.1, t)), [X, Y, s] = rom.p(-3.6 - 5 * (1 - ned), 2.2 + 3.4 * (1 - ned) + hopp, 0.5), flaks = 1 - myk(2.6, 3.0, t);
        kraake(g, X, Y, s * 0.86, { rot: 0.25 * (1 - sprett(t, 2.0, 0.9)) + svai(t, 1.2, 0.018), sy: 1 - 0.13 * Math.exp(-Math.max(0, t - 2.75) * 6) * Math.sin(Math.max(0, t - 2.75) * 14), nebb: (myk(3.3, 3.4, t) - myk(5.6, 5.8, t)) * Math.abs(Math.sin(t * 8.5) * Math.sin(t * 3.1 + 1)), vn: 0.62 + flaks * 0.9 * Math.sin(t * 24) + 0.05 * Math.sin(t * 2.2), bryn: -0.3 + 0.9 * myk(5.6, 6, t), lukk: Math.max(0.14, 1 - Math.abs(t - 6.6) / 0.09) });
    }
    R('ja', 1.35, 2.1, 0.86, 4.5, { d: 0.85 }); R('nei', 5.6, 2.1, 0.86, 5.0, { d: 0.85 });
    forrest(g); return ut;
}
