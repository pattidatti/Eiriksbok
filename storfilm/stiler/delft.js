// Delfter fliser: hele filmen er malt på én stor flisvegg med koboltblå pensel. Bare det som virkelig betyr noe, får gull og oransje.
//   const D = delft(); D.kam(x, y, z); D.f(sti, B[2]); D.s(sti, 4); return D.ferdig();
// Veggen ligger i ro i verden: fuger, penselstrøk og glasur følger kameraet, og endrer seg ellers aldri. Under ett sekund per bilde i skyøkta.
import { TAU, klem, tilf, W, H } from './kunst.js';
/** Fra hvit glasur til mørkeste kobolt */
export const B = ['#f4f6f3', '#d3e0f1', '#9dbae3', '#5d86cd', '#2f57ab', '#1b3681', '#101f55'], GULL = '#f6b93b', ORANSJE = '#ea7a22', GULLM = '#b85a14', FLIS = 180;
const cache = new Map(), v = 0.7, n = 0.5, c = Math.cos(v), s = Math.sin(v), N = new DOMMatrix([c * c + n * s * s, c * s * (1 - n), c * s * (1 - n), s * s + n * c * c, 0, 0]), NI = N.inverse();
export const sti = (p) => { if (p instanceof Path2D) return p; let q = cache.get(p); if (!q) { q = new Path2D(p); if (cache.size > 9000) cache.clear(); cache.set(p, q); } return q; };
const penn = new WeakMap(), nib = (p) => { let q = penn.get(p); if (!q) { q = new Path2D(); q.addPath(p, NI); penn.set(p, q); } return q; };
export const ell = (x, y, a, b = a, r = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, r, 0, TAU); return p; }, boks = (x, y, b, h, r = 0) => { const p = new Path2D(); r ? p.roundRect(x, y, b, h, r) : p.rect(x, y, b, h); return p; };
/** Myk kurve gjennom punkter */
export const kurve = (P, lukk) => { const p = new Path2D(), n = P.length, q = (i) => (lukk ? P[(i + n) % n] : P[klem(i, 0, n - 1)]); p.moveTo(...P[0]); for (let i = 0; i < (lukk ? n : n - 1); i++) { const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (lukk) p.closePath(); return p; };
const ny = (b = W, h = H) => { const k = document.createElement('canvas'); k.width = b; k.height = h; const g = k.getContext('2d'); g.lineJoin = g.lineCap = 'round'; return [k, g]; };
/** Glasur uten fuger: hvit, med svake skyer og noen få prikker. Eieren syntes fugene ødela bildet (2026-12-26). */
function glasur() {
    const S = FLIS * 8, [k, g] = ny(S, S), r = tilf(7); g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 46; i++) { const x = r() * S, y = r() * S, R = 160 + r() * 260, a = 0.008 + r() * 0.016; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const G = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, R); G.addColorStop(0, `rgba(120,140,185,${a})`); G.addColorStop(1, 'rgba(120,140,185,0)'); g.fillStyle = G; g.fillRect(x + dx - R, y + dy - R, 2 * R, 2 * R); } }
    for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(70,80,110,${0.12 + r() * 0.2})`; g.beginPath(); g.arc(8 + r() * (S - 16), 8 + r() * (S - 16), 0.6 + r(), 0, 7); g.fill(); } return k;
}
function vegg() { // fuger, fargeforskjell og kanter: ganges inn
    const S = FLIS * 8, [k, g] = ny(S, S), r = tilf(7); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const X = x * FLIS, Y = y * FLIS, a = r(), b = r();
        g.fillStyle = `rgb(${243 + a * 12},${245 + a * 10},${245 + b * 10})`; g.fillRect(X, Y, FLIS, FLIS);
        for (const [x0, y0, x1, y1, m] of [[X, 0, X + 14, 0, 0.2], [X + FLIS, 0, X + FLIS - 14, 0, 0.26], [0, Y, 0, Y + 14, 0.14], [0, Y + FLIS, 0, Y + FLIS - 14, 0.3]]) { const l = g.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, `rgba(86,104,140,${m})`); l.addColorStop(1, 'rgba(86,104,140,0)'); g.fillStyle = l; g.fillRect(X, Y, FLIS, FLIS); }
        for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(70,80,110,${0.2 + r() * 0.3})`; g.beginPath(); g.arc(X + 12 + r() * 156, Y + 12 + r() * 156, 0.6 + r() * 1.2, 0, 7); g.fill(); }
        g.strokeStyle = 'rgba(92,104,136,.16)'; g.lineWidth = 0.8; for (let i = 0; i < 3; i++) { let px = X + r() * FLIS, py = Y + r() * FLIS, w = r() * 7; g.beginPath(); g.moveTo(px, py); for (let j = 0; j < 7; j++) { w += (r() - 0.5) * 1.5; px = klem(px + Math.cos(w) * 15, X, X + FLIS); py = klem(py + Math.sin(w) * 15, Y, Y + FLIS); g.lineTo(px, py); } g.stroke(); } }
    g.strokeStyle = '#7f8794'; g.lineWidth = 3.4; g.beginPath(); for (let i = 0; i <= 8; i++) { g.moveTo(i * FLIS, 0); g.lineTo(i * FLIS, S); g.moveTo(0, i * FLIS); g.lineTo(S, i * FLIS); } g.stroke(); return k;
}
function pensel() { // ujevn farge i det blå: hvitt forblir hvitt (screen)
    const S = 1080, [k, g] = ny(S, S), r = tilf(3); g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'lighter';
    const om = (x, y, R, fn) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -R && x + dx < S + R && y + dy > -R && y + dy < S + R) fn(x + dx, y + dy); };
    for (let i = 0; i < 150; i++) { const x = r() * S, y = r() * S, R = 40 + r() * 130, a = 0.04 + r() * 0.07; om(x, y, R, (X, Y) => { const G = g.createRadialGradient(X, Y, 0, X, Y, R); G.addColorStop(0, `rgba(120,150,200,${a})`); G.addColorStop(1, 'rgba(120,150,200,0)'); g.fillStyle = G; g.fillRect(X - R, Y - R, 2 * R, 2 * R); }); }
    for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S, L = 20 + r() * 80, b = (r() - 0.5) * 14; g.strokeStyle = `rgba(130,160,210,${0.02 + r() * 0.075})`; g.lineWidth = 1 + r() * 4; om(x, y, 100, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + L / 2, Y + b, X + L, Y + b * 0.3); g.stroke(); }); }
    return k;
}
/** fuger: true gir synlige fliser med fuger mellom. Bruk det bare hvis eieren ber om det. */
export function delft({ fuger = false } = {}) {
    const [M, g] = ny(), [U, u] = ny(), [L, l] = ny(320, 180), VK = fuger ? vegg() : glasur(), PK = pensel(), VP = u.createPattern(VK, 'repeat'), PP = u.createPattern(PK, 'repeat'), lys = tilf(19), vipp = Array.from({ length: 997 }, () => [lys() - 0.5, lys() - 0.5]); let K = [960, 540, 1], S = 1, blek = 0; const bm = new Map(), bl = (f) => { if (!blek || !f || f[0] !== '#' || f.length !== 7) return f; const k = f + ((blek * 24) | 0); let q = bm.get(k); if (!q) { const u = ((blek * 24) | 0) / 24; q = '#' + [1, 3, 5].map((i, n) => { const v = parseInt(f.slice(i, i + 2), 16); return Math.round(v + ([244, 247, 250][n] - v) * u).toString(16).padStart(2, '0'); }).join(''); bm.set(k, q); } return q; };
    const D = { g, M, get S() { return S; }, get K() { return K; },
        kam(x, y, z) { K = [x, y, z]; S = z; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = B[0]; g.fillRect(0, 0, W, H); g.setTransform(z, 0, 0, z, W / 2 - x * z, H / 2 - y * z); },
        i(x, y, s, fn, { r = 0, sx = 1, sy = 1 } = {}) { const S0 = S; g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s * sx, s * sy); S *= s; fn(); S = S0; g.restore(); },
        klipp(p, fn) { g.save(); g.clip(sti(p)); fn(); g.restore(); }, al(a, fn) { if (a <= 0) return; const f = g.globalAlpha; g.globalAlpha = f * Math.min(1, a); fn(); g.globalAlpha = f; },
        /** Alt i fn blekner mot hvit glasur. u = 1 er helt hvitt */
        blek(u, fn) { const b = blek; blek = u; fn(); blek = b; },
        /** Strek med flat pensel: tykk på skrå den ene veien, tynn den andre */
        s(p, w = 4, f = B[6]) { if (w * S < 0.25) return; g.save(); g.transform(N.a, N.b, N.c, N.d, 0, 0); g.strokeStyle = bl(f); g.lineWidth = w * 1.3; g.stroke(nib(sti(p))); g.restore(); },
        /** Flate utvasket farge. o: w strek, sk [dx, dy, styrke] skygge på den ene siden, lys det samme med hvitt, kant farge på streken */
        f(p, f, { w = 4, sk, lys: ly, kant = B[6] } = {}) { p = sti(p); if (f) { g.fillStyle = bl(f); g.fill(p); } for (const [o, farge] of [[sk, '16,40,120'], [ly, '255,255,255']]) if (o) { g.save(); g.clip(p); const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000); q.addPath(p, new DOMMatrix([1, 0, 0, 1, o[0], o[1]])); g.fillStyle = `rgba(${o[3] ?? farge},${(o[2] ?? 0.3) * (1 - blek)})`; g.fill(q, 'evenodd'); g.restore(); } if (w) D.s(p, w, kant); },
        v(p, f, a = 1) { g.save(); g.globalAlpha *= a; g.fillStyle = bl(f); g.fill(sti(p)); g.restore(); },
        tekst(s, x, y, px, { f = B[5], font = 'Slab', juster = 'center', w = 0, kant = B[6] } = {}) { g.font = `${px}px ${font}`; g.textAlign = juster; g.textBaseline = 'middle'; if (w) { g.strokeStyle = kant; g.lineWidth = w; g.strokeText(s, x, y); } g.fillStyle = f; g.fillText(s, x, y); },
        /** Glasur og fuger over et ferdig motiv. k: kameraet motivet er sett med */
        ferdig(k = K, kilde = M) {
            const [x, y, z] = k, m = new DOMMatrix([z, 0, 0, z, W / 2 - x * z, H / 2 - y * z]); u.setTransform(1, 0, 0, 1, 0, 0); u.globalAlpha = 1; u.globalCompositeOperation = 'source-over'; u.imageSmoothingEnabled = true; u.drawImage(kilde, 0, 0);
            l.imageSmoothingQuality = 'medium'; l.drawImage(kilde, 0, 0, 320, 180); u.globalCompositeOperation = 'multiply'; u.globalAlpha = 0.13; u.drawImage(L, 0, 0, W, H); u.globalAlpha = 1; // kobolten flyter litt ut i glasuren
            PP.setTransform(m); u.globalCompositeOperation = 'screen'; u.fillStyle = PP; u.fillRect(0, 0, W, H); VP.setTransform(m); u.globalCompositeOperation = 'multiply'; u.fillStyle = VP; u.fillRect(0, 0, W, H);
            // vinduslyset treffer hver flis litt forskjellig, fordi ingen fliser er satt helt rett
            u.globalCompositeOperation = 'screen'; const F = FLIS * z, i0 = Math.floor((x - W / 2 / z) / FLIS), i1 = Math.floor((x + W / 2 / z) / FLIS), j0 = Math.floor((y - H / 2 / z) / FLIS), j1 = Math.floor((y + H / 2 / z) / FLIS);
            if (!fuger) { const G = u.createRadialGradient(480, 230, 0, 480, 230, 1000); G.addColorStop(0, 'rgba(255,252,240,.2)'); G.addColorStop(1, 'rgba(255,252,240,0)'); u.fillStyle = G; u.fillRect(0, 0, W, H); } else if (F > 60) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = W / 2 + (i * FLIS - x) * z, Y = H / 2 + (j * FLIS - y) * z, q = vipp[(((i * 73 + j * 179) % 997) + 997) % 997], a = Math.exp(-(((X + F / 2) - 520 + q[0] * 700) ** 2 / 5.2e5 + ((Y + F / 2) - 250 + q[1] * 460) ** 2 / 1.7e5)); if (a < 0.05) continue; const G = u.createLinearGradient(X, Y, X + F, Y + F); G.addColorStop(0, `rgba(255,252,240,${0.34 * a})`); G.addColorStop(0.35 + q[0] * 0.3, `rgba(255,252,240,${0.1 * a})`); G.addColorStop(1, 'rgba(255,252,240,0)'); u.fillStyle = G; u.fillRect(X + 2, Y + 2, F - 4, F - 4); }
            u.globalCompositeOperation = 'source-over'; const vg = u.createRadialGradient(W / 2, H / 2, 620, W / 2, H / 2, 1250); vg.addColorStop(0, 'rgba(18,24,60,0)'); vg.addColorStop(1, 'rgba(18,24,60,.34)'); u.fillStyle = vg; u.fillRect(0, 0, W, H); return U;
        } };
    return D;
}
