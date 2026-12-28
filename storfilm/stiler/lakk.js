// Lakkskrin: lysende tempera og tynt gull på svart lakk, slik russiske malere pyntet små esker på 1800-tallet. Alt som ikke er malt, er svart,
// så scener kan ligge ved siden av hverandre uten rammer, og kameraet glir gjennom mørket fra den ene til den neste.
//   const D = lakk(); D.kam(x, y, z); D.f(sti, F.rod, { sk: [-8, -4, .4] }); D.s(sti, 3, F.gull); return D.ferdig();
// Lakken ligger i ro: penselstrøk og gullstøv følger kameraet, og endrer seg ellers aldri. Rundt et halvt sekund per bilde i skyøkta.
import { TAU, klem, tilf, W, H } from './kunst.js';
export const F = { lakk: '#0d090c', strek: '#1d0c10', gull: '#f4c95a', gull2: '#c98a2b', gull3: '#7d4d17', krem: '#fdf0d2', krem2: '#e6cf9f', hud: '#f3c79c', hud2: '#dd9a70', rod: '#dc3527', rod2: '#a31d20', rod3: '#5f1118', oransje: '#ee8232', rosa: '#f0a48c', blaa: '#2e74c4', blaa2: '#1d4a8c', blaa3: '#122a55', himmel: '#7cc3dc', tur: '#38a99b', gronn: '#3b9a57', gronn2: '#1f6b43', gronn3: '#123f2c', lys: '#a9c85a', brun: '#8a4e2a', brun2: '#5c301b', brun3: '#371b12', lilla: '#7a4592', lilla2: '#472559', graa: '#a9a7a2', graa2: '#66666c', sno: '#dfeaf2' };
const cache = new Map(); export const sti = (p) => { if (p instanceof Path2D) return p; let q = cache.get(p); if (!q) { q = new Path2D(p); if (cache.size > 9000) cache.clear(); cache.set(p, q); } return q; };
export const ell = (x, y, a, b = a, r = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU); return p; }, boks = (x, y, b, h, r = 0) => { const p = new Path2D(); r ? p.roundRect(x, y, b, h, r) : p.rect(x, y, b, h); return p; };
/** Myk kurve gjennom punkter */
export const kurve = (P, lukk) => { const p = new Path2D(), n = P.length, q = (i) => (lukk ? P[(i + n) % n] : P[klem(i, 0, n - 1)]); p.moveTo(...P[0]); for (let i = 0; i < (lukk ? n : n - 1); i++) { const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (lukk) p.closePath(); return p; };
export const poly = (P, lukk = true) => { const p = new Path2D(); P.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (lukk) p.closePath(); return p; };
export const ny = (b = W, h = H) => { const k = document.createElement('canvas'); k.width = b; k.height = h; const g = k.getContext('2d'); g.lineJoin = g.lineCap = 'round'; return [k, g]; };
export const mix = (a, b, u) => '#' + [1, 3, 5].map((i) => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * klem(u)).toString(16).padStart(2, '0'); }).join('');
const rundt = (S, x, y, R, fn) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -R && x + dx < S + R && y + dy > -R && y + dy < S + R) fn(x + dx, y + dy); };
function pensel() { // ujevn tempera, ganges inn. Svart forblir svart
    const S = 1024, [k, g] = ny(S, S), r = tilf(5); g.fillStyle = '#f6f2ee'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 1900; i++) { const x = r() * S, y = r() * S, L = 14 + r() * 70, b = (r() - .5) * 18, m = r(); g.strokeStyle = m < .55 ? `rgba(96,60,48,${.02 + r() * .06})` : `rgba(255,255,255,${.05 + r() * .13})`; g.lineWidth = 1 + r() * 4; rundt(S, x, y, 90, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + L * .3, Y + L * .5, X + b, Y + L); g.stroke(); }); } return k;
}
function stov() { // gullstøv i lakken, legges oppå
    const S = 1400, [k, g] = ny(S, S), r = tilf(12); for (let i = 0; i < 210; i++) { g.fillStyle = `rgba(${r() < .6 ? '244,201,90' : '255,236,190'},${.1 + r() * .34})`; g.beginPath(); g.arc(4 + r() * (S - 8), 4 + r() * (S - 8), .5 + r() * 1.3, 0, 7); g.fill(); } return k;
}
export function lakk() {
    const [M, g] = ny(), [U, u] = ny(), [G, gl] = ny(240, 135), PP = u.createPattern(pensel(), 'repeat'), SP = g.createPattern(stov(), 'repeat'); let K = [960, 540, 1], S = 1;
    const stor = new Path2D(); stor.rect(-6000, -6000, 12000, 12000);
    const D = { g, M, get S() { return S; }, get K() { return K; },
        kam(x, y, z) { K = [x, y, z]; S = z; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = F.lakk; g.fillRect(0, 0, W, H); g.setTransform(z, 0, 0, z, W / 2 - x * z, H / 2 - y * z); SP.setTransform(new DOMMatrix([1 / z ** .5, 0, 0, 1 / z ** .5, 0, 0])); g.fillStyle = SP; g.fillRect(x - W / 2 / z, y - H / 2 / z, W / z, H / z); },
        i(x, y, s, fn, { r = 0, sx = 1, sy = 1 } = {}) { const S0 = S; g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s * sx, s * sy); S *= s; fn(); S = S0; g.restore(); },
        klipp(p, fn) { g.save(); g.clip(sti(p)); fn(); g.restore(); }, al(a, fn) { if (a <= .004) return; const f = g.globalAlpha; g.globalAlpha = f * Math.min(1, a); fn(); g.globalAlpha = f; },
        s(p, w = 3, f = F.strek, a = 1) { if (w * S < .3 || a <= .004) return; const A = g.globalAlpha; g.globalAlpha = A * a; g.strokeStyle = f; g.lineWidth = w; g.stroke(sti(p)); g.globalAlpha = A; },
        /** Flate. sk: [dx, dy, styrke, 'r,g,b'] skygge fra kanten flata flyttes bort fra. lys: det samme med varmt lys. w: mørk kant, kant: fargen på den */
        f(p, f, { w = 3, sk, lys, kant = F.strek } = {}) { p = sti(p); if (f) { g.fillStyle = f; g.fill(p); } if (S > .22) for (const [o, farge] of [[sk, '30,6,24'], [lys, '255,238,190']]) if (o) { g.save(); g.clip(p); const q = new Path2D(stor); q.addPath(p, new DOMMatrix([1, 0, 0, 1, o[0], o[1]])); g.fillStyle = `rgba(${o[3] ?? farge},${o[2] ?? .35})`; g.fill(q, 'evenodd'); g.restore(); } if (w) D.s(p, w, kant); },
        v(p, f, a = 1) { if (a <= .004) return; const A = g.globalAlpha; g.globalAlpha = A * a; g.fillStyle = f; g.fill(sti(p)); g.globalAlpha = A; },
        /** Tynne gullstreker inne i en form: folder, åkrer, tak */
        gull(p, linjer, w = 2, f = F.gull, a = .8) { if (S < .3) return; g.save(); g.clip(sti(p)); D.s(linjer, w, f, a); g.restore(); },
        glo(x, y, r, rgb, a) { if (a <= .004) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(.35, `rgba(${rgb},${a * .48})`); q.addColorStop(.7, `rgba(${rgb},${a * .12})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); },
        tekst(s, x, y, px, { f = F.gull, font = 'Slab', juster = 'center', w = 0, kant = F.strek, mellom = 0 } = {}) { g.font = `${px}px ${font}`; g.letterSpacing = `${mellom}px`; g.textAlign = juster; g.textBaseline = 'middle'; if (w) { g.strokeStyle = kant; g.lineWidth = w; g.strokeText(s, x, y); } g.fillStyle = f; g.fillText(s, x, y); g.letterSpacing = '0px'; },
        /** Penselstrøk, glød rundt det lyse, og blank lakk over det hele */
        ferdig(k = K) {
            const [x, y, z] = k, m = new DOMMatrix([z, 0, 0, z, W / 2 - x * z, H / 2 - y * z]); u.setTransform(1, 0, 0, 1, 0, 0); u.globalAlpha = 1; u.globalCompositeOperation = 'source-over'; u.drawImage(M, 0, 0);
            PP.setTransform(m); u.globalCompositeOperation = 'multiply'; u.fillStyle = PP; u.fillRect(0, 0, W, H);
            gl.globalCompositeOperation = 'source-over'; gl.imageSmoothingQuality = 'medium'; gl.filter = 'blur(5px)'; gl.drawImage(M, 0, 0, 240, 135); gl.filter = 'none'; u.globalCompositeOperation = 'screen'; u.globalAlpha = .17; u.drawImage(G, 0, 0, W, H); u.globalAlpha = 1;
            const l = u.createLinearGradient(0, 0, 900, 1080); l.addColorStop(0, 'rgba(170,190,230,.10)'); l.addColorStop(.35, 'rgba(170,190,230,.035)'); l.addColorStop(.36, 'rgba(170,190,230,0)'); u.fillStyle = l; u.fillRect(0, 0, W, H);
            u.globalCompositeOperation = 'source-over'; const v = u.createRadialGradient(W / 2, H / 2, 640, W / 2, H / 2, 1240); v.addColorStop(0, 'rgba(6,2,6,0)'); v.addColorStop(1, 'rgba(6,2,6,.5)'); u.fillStyle = v; u.fillRect(0, 0, W, H); return U;
        } };
    return D;
}
/** Gullranke som vokser: u 0..1. Grunnlinja går fra (0,0) til (L,0). */
export function ranke(D, L, u = 1, { h = 34, w = 3, f = F.gull, n = Math.round(L / 90) } = {}) {
    if (u <= 0) return; const P = []; for (let i = 0; i <= n * 8 * u; i++) { const x = (i / (n * 8)) * L; P.push([x, Math.sin((x / L) * n * Math.PI) * h * .45]); } if (P.length > 1) D.s(kurve(P), w, f);
    for (let i = 0; i < n; i++) { const q = klem(u * n - i - .4); if (q <= 0) continue; const x = ((i + .5) / n) * L, s = i % 2 ? 1 : -1; D.i(x, s * -h * .45, q, () => { D.s(`M0,0 C${14},${s * 26} ${40},${s * 22} 34,${s * 6} C30,${s * -4} 18,${s * 0} 22,${s * 8}`, w * .8, f); D.v(ell(-10, s * -11, 13, 5, s * .8), f); D.v(ell(8, s * -13, 12, 5, s * -.7), f); D.v(ell(-1, s * -20, 5), F.rod); }); }
}
