// Klipper sammen klippene, med overtoninger, og tegner teksten i bildet.
import { T, U, W, H, myk, tegnBilde, lesBilde, tekstLerret } from './kjerne.js';

/** film: { KLIPP: [[fra, klipp, overtoning inn]], SLUTT }. Klipp gir {scene, kam, tekster: [{s, x, y | p, px, al, ...}]}. */
export async function start({ KLIPP, SLUTT }) {
    await Promise.all(['400 40px Cor', '500 40px Cor'].map((f) => document.fonts.load(f, 'Åæø 0')));
    const L = KLIPP.map(([fra, f, inn = 0], i) => ({ fra, til: KLIPP[i + 1]?.[0] ?? 1e9, inn, f: (t) => { U.uTid.value = t; return f(t); } }));
    const lagFor = (t) => {
        const i = L.findIndex((k) => t < k.til), k = L[i], nk = L[i + 1];
        if (i && k.inn && t < k.fra + k.inn / 2) { const v = 0.5 + (t - k.fra) / k.inn; return [{ vekt: v, sett: k.f }, { vekt: 1 - v, sett: L[i - 1].f }].filter((x) => x.vekt > 0.002); }
        if (nk?.inn && t > nk.fra - nk.inn / 2) { const v = 0.5 - (nk.fra - t) / nk.inn; return [{ vekt: 1 - v, sett: k.f }, { vekt: v, sett: nk.f }].filter((x) => x.vekt > 0.002); }
        return [{ vekt: 1, sett: k.f }];
    };
    const g = tekstLerret.getContext('2d'), E = W / 1920, kam = new T.PerspectiveCamera(); let sist = null;
    const tekst = (lag) => {
        const ut = []; for (const { x, vekt } of lag) for (const q of x.tekster ?? []) {
            const o = { px: 60, al: 1, font: '400', sp: 0, just: 'center', c: '255,244,228', dy: 0, dx: 0, ...q }; o.al *= vekt; if (o.al < 0.004) continue;
            if (o.p) { kam.fov = x.kam.fov; kam.aspect = 16 / 9; kam.updateProjectionMatrix(); kam.position.set(...x.kam.pos); kam.lookAt(...x.kam.se); kam.updateMatrixWorld(); const v = new T.Vector3(...o.p).project(kam); if (v.z > 1) continue; o.x = (v.x * 0.5 + 0.5) * 1920; o.y = (0.5 - v.y * 0.5) * 1080; } o.x += o.dx; o.y += o.dy; ut.push(o);
        }
        const n = JSON.stringify(ut); if (n === sist) return false; sist = n; g.clearRect(0, 0, W, H);
        for (const x of ut) { g.font = `${x.font} ${x.px * E}px Cor`; g.letterSpacing = x.sp * E + 'px'; g.textAlign = x.just; g.fillStyle = `rgba(${x.c},${x.al})`; g.shadowColor = `rgba(0,0,0,${0.75 * x.al})`; g.shadowBlur = 18 * E; g.fillText(x.s, (x.x + (x.just === 'center' ? x.sp / 2 : 0)) * E, x.y * E); }
        return true;
    };
    window.bilde = async (t, N, url) => {
        const lag = lagFor(t); const tekstNy = tekst(lag.map((l) => ({ vekt: l.vekt, x: l.sett(t) })));
        tegnBilde(lag, t, N, { svart: Math.max(1 - myk(0.2, 1.4, t), myk(SLUTT - 0.8, SLUTT - 0.1, t)), tekstNy }); await fetch(url, { method: 'POST', body: lesBilde() });
    };
}
/** Hjelper til tekst som toner inn og ut. */
export const toner = (t) => (fra, til = 1e9, inn = 0.8, ut = 0.7) => myk(fra, fra + inn, t) * (1 - myk(til - ut, til, t));
