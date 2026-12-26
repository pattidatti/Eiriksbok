// Kamera som vet hvor det skal. Eieren om Klostrene: «kamera flytter på seg uten mål, og så går til målet sitt».
// Årsaken var små drivpunkter mellom de store bevegelsene, ofte i en annen retning enn neste mål.
// Punkter: [tid, x, y, zoom]. Avstand måles i skjermbredder, så grensene gjelder uansett zoom.
const avst = (a, b) => Math.hypot(b[1] - a[1], b[2] - a[2]) * Math.sqrt(a[3] * b[3]) / 1920, zoom = (a, b) => Math.log(b[3] / a[3]);
const liten = (a, b) => avst(a, b) < 0.12 && Math.abs(zoom(a, b)) < 0.12;
const retning = (a, b) => { const s = Math.sqrt(a[3] * b[3]) / 1920; return [(b[1] - a[1]) * s, (b[2] - a[2]) * s, zoom(a, b)]; };
/** Små bevegelser rett før en stor. likhet: 1 = samme vei, -1 = motsatt. Under 0.7 kjennes det som nøling. */
export function noling(P) {
    const ut = [];
    for (let i = 0; i < P.length - 2; i++) {
        const [a, b, c] = [P[i], P[i + 1], P[i + 2]], u = retning(a, b), v = retning(b, c), lu = Math.hypot(...u), lv = Math.hypot(...v);
        if (!liten(a, b) || liten(b, c) || lu < 0.004) continue;
        const likhet = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (lu * lv); if (likhet < 0.7) ut.push({ fra: +a[0].toFixed(1), til: +b[0].toFixed(1), likhet: +likhet.toFixed(2) });
    }
    return ut;
}
/** Flyttinger som går for fort. Eieren om første Skipbruddet: «kaos i kamera, som zoomer raskt inn og flyr rundt». Grensene er skjermbredder og zoom (log) per sekund.
 *  Brukes av Øya: for (const h of hast(KP)) console.warn('Kamera haster', JSON.stringify(h)); */
export function hast(P, { flytt = 0.4, zoomfart = 0.25 } = {}) {
    const ut = []; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], s = b[0] - a[0], f = avst(a, b) / s, z = Math.abs(zoom(a, b)) / s; if (f > flytt || z > zoomfart) ut.push({ fra: +a[0].toFixed(1), til: +b[0].toFixed(1), flytt: +f.toFixed(2), zoom: +z.toFixed(2) }); }
    return ut;
}
/** Gjør nølingene om til ro: kameraet står helt stille til neste bevegelse begynner. */
export function rolig(P) { const Q = P.map((p) => [...p]); for (let i = 0; i < Q.length - 1; i++) if (liten(Q[i], Q[i + 1]) && i < Q.length - 2) Q[i + 1] = [Q[i + 1][0], ...Q[i].slice(1)]; return Q; }
/** Kamerakurve: myk start og stopp ved hvile, jevn fart gjennom punkter på veien. Skyter aldri forbi. */
export function kamera(P) {
    for (const n of noling(P)) console.warn('Kamera nøler', JSON.stringify(n));
    const p = P.map(([t, x, y, z]) => [t, x, y, Math.log(z)]), H = [], S = []; for (let i = 0; i < p.length - 1; i++) { H.push(p[i + 1][0] - p[i][0]); S.push([1, 2, 3].map((k) => (p[i + 1][k] - p[i][k]) / H[i])); }
    const D = p.map((_, i) => [0, 1, 2].map((k) => { if (!i || i === p.length - 1) return 0; const a = S[i - 1][k], b = S[i][k]; if (a * b <= 0) return 0; const w = 2 * H[i] + H[i - 1], v = H[i] + 2 * H[i - 1]; return (w + v) / (w / a + v / b); }));
    return (t) => { if (t <= P[0][0]) return P[0].slice(1); if (t >= P.at(-1)[0]) return P.at(-1).slice(1); let i = 0; while (t > p[i + 1][0]) i++; const h = H[i], u = (t - p[i][0]) / h, a = u * u, b = a * u; const r = [0, 1, 2].map((k) => (2 * b - 3 * a + 1) * p[i][k + 1] + (b - 2 * a + u) * h * D[i][k] + (3 * a - 2 * b) * p[i + 1][k + 1] + (b - a) * h * D[i + 1][k]); return [r[0], r[1], Math.exp(r[2])]; };
}
