// Tegneverktøy for papirfilmer: alt gir SVG-tekst. 100 enheter i tegningen er 1 enhet i boka. (0,0) er festepunktet, y er negativ oppover.
export function tilfeldig(seed) { let s = seed >>> 0; return (a = 0, b = 1) => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296); }; }
export const PAL = {
    blekk: '#2b1b14', krem: '#f6e8cb', lys: '#fff6df', sand: '#e3c994', oker: '#d99a2b', gull: '#efbd55', rust: '#b5432a', morkrust: '#7c2a1d', mose: '#66793a', lysmose: '#98a653', morkmose: '#38502f',
    bla: '#24486b', lysbla: '#5d8ca3', natt: '#152a42', is: '#a9c4c6', hud: '#efc6a0', hudskygge: '#d99c74', gra: '#8d8c84', lysgra: '#dcd7c8', morkgra: '#4d4f50', brun: '#73482a', morkbrun: '#472b1b', lysbrun: '#a9713f', hvit: '#fffaf0',
};
const P = PAL, f = (x) => Math.round(x * 10) / 10;
export const gruppe = (s, { x = 0, y = 0, rot = 0, sx = 1, sy = sx, op } = {}) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${sx} ${sy})"${op ? ` opacity="${op}"` : ''}>${s}</g>`;
/** Flate med strek rundt. */
export const flate = (d, fyll, sw = 4, strek = P.blekk, ekstra = '') => `<path d="${d}" fill="${fyll}" stroke="${sw ? strek : 'none'}" stroke-width="${sw}" ${ekstra}/>`;
export const strek = (d, farge = P.blekk, sw = 3, ekstra = '') => `<path d="${d}" fill="none" stroke="${farge}" stroke-width="${sw}" ${ekstra}/>`;
export const sirkel = (x, y, r, fyll, sw = 0, st = P.blekk) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fyll}" stroke="${sw ? st : 'none'}" stroke-width="${sw}"/>`;
export const ellipse = (x, y, a, b, fyll, sw = 0, rot = 0) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${fyll}" stroke="${sw ? P.blekk : 'none'}" stroke-width="${sw}" transform="rotate(${rot} ${f(x)} ${f(y)})"/>`;
let nr = 0;
/** Tegner innhold klippet til en form, og streker formen til slutt. Slik holder mønstre seg inne i drakten. */
export function klippet(d, fyll, innhold, sw = 4) { const id = 'k' + ++nr; return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fyll}"/><g clip-path="url(#${id})">${innhold}</g>${sw ? strek(d, P.blekk, sw) : ''}`; }

const bez = (p, t) => { const [a, b, c, d] = p, u = 1 - t; return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]); };
const kub = (p) => (p.length === 4 ? p : p.length === 3 ? [p[0], [0, 1].map((i) => p[0][i] + (2 / 3) * (p[1][i] - p[0][i])), [0, 1].map((i) => p[2][i] + (2 / 3) * (p[1][i] - p[2][i])), p[2]] : [p[0], [0, 1].map((i) => p[0][i] + (p[1][i] - p[0][i]) / 3), [0, 1].map((i) => p[0][i] + ((p[1][i] - p[0][i]) * 2) / 3), p[1]]);
/** Punkter langs en eller flere bezierkurver med jevn avstand: [x, y, vinkel, lengde]. */
export function langs(kurver, n) {
    const k = (Array.isArray(kurver[0][0]) ? kurver : [kurver]).map(kub), fin = []; let L = 0, f0;
    for (const p of k) for (let i = 0; i <= 60; i++) { const q = bez(p, i / 60); if (f0) L += Math.hypot(q[0] - f0[0], q[1] - f0[1]); fin.push([...q, L]); f0 = q; }
    const ut = []; let j = 0; for (let i = 0; i <= n; i++) { const m = (L * i) / n; while (j < fin.length - 2 && fin[j + 1][2] < m) j++; const a = fin[j], b = fin[j + 1], u = b[2] > a[2] ? (m - a[2]) / (b[2] - a[2]) : 0; const j0 = Math.max(0, j - 1), j1 = Math.min(fin.length - 1, j + 2); ut.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(fin[j1][1] - fin[j0][1], fin[j1][0] - fin[j0][0]), m]); }
    ut.L = L; return ut;
}
const linje = (p) => 'M' + p.map((q) => `${f(q[0])} ${f(q[1])}`).join('L');
/** Form med varierende bredde langs en kurve. b(u) er halve bredden. */
export function tykk(kurver, b, fyll, sw = 4, n = 40) { const p = langs(kurver, n), v = [], h = []; p.forEach(([x, y, a], i) => { const r = b(i / n); v.push([x - Math.sin(a) * r, y + Math.cos(a) * r]); h.push([x + Math.sin(a) * r, y - Math.cos(a) * r]); }); return flate(linje([...v, ...h.reverse()]) + 'Z', fyll, sw); }
/** Årer langs samme kurve som tykk(). */
export function aarer(kurver, b, ant, farge, sw = 2, n = 30, fra = 0.03, til = 0.97) { const p = langs(kurver, n); let s = ''; for (let k = 1; k <= ant; k++) { const o = (k / (ant + 1)) * 2 - 1; s += strek(linje(p.filter((_, i) => i / n >= fra && i / n <= til).map(([x, y, a, m]) => { const r = b(m / p.L) * o; return [x - Math.sin(a) * r, y + Math.cos(a) * r]; })), farge, sw); } return s; }

/** Mønsterborde langs en kurve. type: tann, rute, flett, bolge, kryss, prikk, trapp, ring */
export function bord(kurver, h, type = 'rute', { bunn = P.rust, a = P.gull, b = P.krem, ink = 3, kant = null } = {}) {
    const L0 = langs(kurver, 2).L, e = { tann: 0.8, rute: 1.15, flett: 2, bolge: 1.6, kryss: 1.05, prikk: 0.7, trapp: 1.5, ring: 1.05 }[type] * h, n = Math.max(1, Math.round(L0 / e)), p = langs(kurver, n * 12), l = linje(p); let s = '';
    if (ink) s += strek(l, P.blekk, h + ink * 2, 'stroke-linecap="butt"'); s += strek(l, bunn, h, 'stroke-linecap="butt"');
    const off = (o) => linje(p.map(([x, y, v]) => [x - Math.sin(v) * o, y + Math.cos(v) * o])); if (kant) s += strek(off(h * 0.42) + off(-h * 0.42), kant, h * 0.1, 'stroke-linecap="butt"');
    const sinus = (fase, i0, i1) => linje(p.slice(i0, i1 + 1).map(([x, y, v], i) => { const o = Math.sin(((i + i0) / 12) * Math.PI * 2 + fase) * h * 0.24; return [x - Math.sin(v) * o, y + Math.cos(v) * o]; }));
    if (type === 'flett') { const w = h * 0.19, tr = (d, c) => strek(d, P.blekk, w + ink * 1.3, 'stroke-linecap="butt"') + strek(d, c, w, 'stroke-linecap="butt"'); s += tr(sinus(0, 0, n * 12), a) + tr(sinus(Math.PI, 0, n * 12), b); for (let i = 0; i < n; i++) s += tr(sinus(0, i * 12 + 4, i * 12 + 8), a); }
    else if (type === 'bolge') s += strek(sinus(0, 0, n * 12), a, h * 0.2) + p.filter((_, i) => i % 6 === 3).map(([x, y, v], i) => sirkel(x + Math.sin(v) * h * 0.2 * (i % 2 ? -1 : 1), y - Math.cos(v) * h * 0.2 * (i % 2 ? -1 : 1), h * 0.1, b)).join('');
    else for (let i = 0; i < n; i++) { const [x, y, v] = p[i * 12 + 6], w = (langsL(p) / n) / 2, k = h * 0.36;
        const t = { tann: `<path d="M${-w} ${k}L0 ${-k}L${w} ${k}Z" fill="${i % 2 ? b : a}"/>`, rute: `<path d="M${-w * 0.9} 0L0 ${-k}L${w * 0.9} 0L0 ${k}Z" fill="${a}"/><path d="M${-w * 0.4} 0L0 ${-k * 0.45}L${w * 0.4} 0L0 ${k * 0.45}Z" fill="${bunn}"/><circle cx="${w}" cy="${-k * 0.75}" r="${h * 0.07}" fill="${b}"/><circle cx="${w}" cy="${k * 0.75}" r="${h * 0.07}" fill="${b}"/>`,
            kryss: `<path d="M${-w * 0.6} ${-k * 0.8}L${w * 0.6} ${k * 0.8}M${w * 0.6} ${-k * 0.8}L${-w * 0.6} ${k * 0.8}" stroke="${i % 2 ? b : a}" stroke-width="${h * 0.15}" stroke-linecap="butt"/>`, prikk: `<circle r="${h * 0.17}" fill="${i % 2 ? b : a}"/>`, trapp: `<path d="M${-w} ${k * 0.8}H${-w * 0.5}V${-k * 0.8}H${w * 0.35}V${k * 0.25}H${-w * 0.05}" stroke="${a}" stroke-width="${h * 0.13}" fill="none" stroke-linecap="butt"/>`, ring: `<circle r="${h * 0.27}" fill="none" stroke="${a}" stroke-width="${h * 0.1}"/><circle r="${h * 0.09}" fill="${b}"/>` }[type];
        s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f((v * 180) / Math.PI)})">${t}</g>`; }
    return s;
}
const langsL = (p) => p.L;
/** Rett borde fra (x0,y0) til (x1,y1). */
export const rettbord = (x0, y0, x1, y1, h, type, o) => bord([[x0, y0], [x1, y1]], h, type, o);

/** Én lokk hår eller skjegg: spiss S-form med strå. */
export function lokk(x0, y0, x1, y1, b, sving, fyll, straa = P.blekk, sw = 2.5) {
    const dx = x1 - x0, dy = y1 - y0, k = [[x0, y0], [x0 + dx * 0.3 - dy * sving, y0 + dy * 0.3 + dx * sving], [x0 + dx * 0.7 + dy * sving * 0.8, y0 + dy * 0.7 - dx * sving * 0.8], [x1, y1]];
    const br = (u) => b * (u < 0.25 ? 0.72 + 0.28 * Math.sin((u / 0.25) * Math.PI / 2) : Math.pow(Math.max(0, 1 - (u - 0.25) / 0.75), 0.72)); return tykk(k, br, fyll, sw, 26) + aarer(k, br, 2, straa, 1.5, 24, 0.06, 0.82);
}
/** Skjegg eller hår: lag av lokker fra ytterst til innerst. */
export function lokker(liste, farger, straa) { return liste.map(([x0, y0, x1, y1, b, s], i) => lokk(x0, y0, x1, y1, b, s, farger[i % farger.length], straa)).join(''); }

/** Askeblad: stilk med småblader parvis og ett i enden. */
export function askeblad(x, y, vink, L, farge, par = 4, nerve = 'rgba(30,45,20,.55)') {
    let s = `<path d="M0 0Q${L * 0.5} ${-L * 0.06} ${L * 0.86} 0" stroke="${nerve}" stroke-width="${f(L * 0.035)}" fill="none"/>`; const blad = (px, a, l) => `<g transform="translate(${f(px)} ${f(-L * 0.03)}) rotate(${a})"><path d="M0 0C${f(l * 0.25)} ${f(-l * 0.24)} ${f(l * 0.7)} ${f(-l * 0.2)} ${f(l)} 0C${f(l * 0.7)} ${f(l * 0.2)} ${f(l * 0.25)} ${f(l * 0.24)} 0 0Z" fill="${farge}" stroke="${nerve}" stroke-width="${f(L * 0.018)}"/><path d="M0 0H${f(l * 0.8)}" stroke="${nerve}" stroke-width="${f(L * 0.014)}"/></g>`;
    for (let i = 0; i < par; i++) { const px = L * (0.2 + (0.6 * i) / (par - 0.6)), l = L * (0.34 + 0.05 * Math.sin((i / par) * 3.1)); s += blad(px, -52 + i * 3, l) + blad(px, 52 - i * 3, l); } return gruppe(s + blad(L * 0.82, 0, L * 0.36), { x, y, rot: vink });
}
/** Runer i den yngre futharken, tegnet som streker. Høyde h, y er grunnlinja. */
const RUNER = { u: 'M0 0V-1L.5 -.72V0', k: 'M0 0V-1M0 -.5L.48 -.95', t: 'M.3 0V-1M0 -.7L.3 -1L.6 -.7', r: 'M0 0V-1L.45 -.75L.05 -.5L.5 0', a: 'M.25 0V-1M0 -.38L.5 -.62', s: 'M0 0V-.45L.42 -.62V-1', i: 'M.05 0V-1', l: 'M0 0V-1L.45 -.7', o: 'M.25 0V-1M0 -.75L.5 -.55M0 -.45L.5 -.25', n: 'M.25 0V-1M0 -.62L.5 -.38', f: 'M0 0V-1M0 -.42L.55 -.8M0 -.72L.4 -1.02', th: 'M0 0V-1M0 -.78L.42 -.5L0 -.22', b: 'M0 0V-1L.42 -.76L0 -.5L.42 -.24L0 0', m: 'M.3 0V-1M.3 -.55A.27 .27 0 0 1 .02 -.95M.3 -.55A.27 .27 0 0 0 .58 -.95', h: 'M.28 0V-1M0 -.7L.56 -.3M.56 -.7L0 -.3', ':': 'M.1 -.3V-.31M.1 -.7V-.71' };
export function runer(ord, x, y, h, farge = P.blekk, sw = h * 0.11, luft = 0.34) { let s = '', q = x; for (const r of ord.split(' ')) { const d = RUNER[r].replace(/-?\d*\.?\d+/g, (n) => f(+n * h)).replace(/A([\d.]+) ([\d.]+) [\d.]+ [\d.]+ ([\d.]+)/g, (_, a, b, c) => `A${a} ${b} 0 0 ${c > 0 ? 1 : 0}`); s += `<path transform="translate(${f(q)} ${f(y)})" d="${d}" fill="none" stroke="${farge}" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`; q += h * ({ i: 0.1, ':': 0.2 }[r] ?? 0.5) + h * luft; } return { svg: s, bredde: q - x - h * luft }; }

/** Ujevn håndstrek: bildet forskyves mykt etter støy. (SVG-filteret i nettleseren flytter hele piksler og gir hakk.) */
function skjelv(g, w, h, styrke, rute, froe) {
    const r = tilfeldig(froe * 97 + 13), nx = Math.ceil(w / rute) + 2, ny = Math.ceil(h / rute) + 2, V = Float32Array.from({ length: nx * ny * 2 }, () => (r() - 0.5) * styrke), D = g.getImageData(0, 0, w, h), S = D.data, A = new Uint8ClampedArray(S), m = (z) => z * z * (3 - 2 * z), fx = new Float32Array(w); for (let x = 0; x < w; x++) fx[x] = m((x / rute) % 1);
    for (let y = 0; y < h; y++) { const j = Math.floor(y / rute), b = m((y / rute) % 1); for (let x = 0; x < w; x++) {
        const i = Math.floor(x / rute), a = fx[x], q = (j * nx + i) * 2, n = q + nx * 2, u0 = (1 - a) * (1 - b), u1 = a * (1 - b), u2 = (1 - a) * b, u3 = a * b, sx = x + V[q] * u0 + V[q + 2] * u1 + V[n] * u2 + V[n + 2] * u3, sy = y + V[q + 1] * u0 + V[q + 3] * u1 + V[n + 1] * u2 + V[n + 3] * u3;
        const x0 = Math.floor(sx), y0 = Math.floor(sy), o = (y * w + x) * 4; if (x0 < 0 || y0 < 0 || x0 >= w - 1 || y0 >= h - 1) { S[o + 3] = 0; continue; } const dx = sx - x0, dy = sy - y0, p = (y0 * w + x0) * 4, p2 = p + w * 4, a0 = A[p + 3] * (1 - dx) * (1 - dy), a1 = A[p + 7] * dx * (1 - dy), a2 = A[p2 + 3] * (1 - dx) * dy, a3 = A[p2 + 7] * dx * dy, al = a0 + a1 + a2 + a3; S[o + 3] = al; if (al > 0) for (let c = 0; c < 3; c++) S[o + c] = (A[p + c] * a0 + A[p + 4 + c] * a1 + A[p2 + c] * a2 + A[p2 + 4 + c] * a3) / al;
    } } g.putImageData(D, 0, 0);
}
let FONT = '';
/** Skrift inne i SVG må ligge i selve bildet. Kalles én gang før tegningene lages. */
export async function lastSkrift(url = '/motor/fonter/EBG-500.woff2') { const b = new Uint8Array(await (await fetch(url)).arrayBuffer()); let s = ''; for (const x of b) s += String.fromCharCode(x); FONT = `<style>@font-face{font-family:Cor;src:url(data:font/woff2;base64,${btoa(s)});font-weight:500}</style>`; }
/** Tegner SVG til et lerret, med ujevn håndstrek og lys papirkant. boks: [x0, y0, x1, y1] i tegneenheter. */
export async function tilLerret(svg, [x0, y0, x1, y1], { ppu = 130, kant = 9, kantfarge = P.krem, haand = 5, froe = 3 } = {}) {
    const m = kant + 6, B = [x0 - m, y0 - m, x1 + m, y1 + m], k = ppu / 100, w = Math.ceil((B[2] - B[0]) * k), h = Math.ceil((B[3] - B[1]) * k);
    const kilde = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${B[0]} ${B[1]} ${w / k} ${h / k}" stroke-linejoin="round" stroke-linecap="round">${FONT}${svg}</svg>`;
    const im = new Image(), url = URL.createObjectURL(new Blob([kilde], { type: 'image/svg+xml' })); await new Promise((r, x) => { im.onload = r; im.onerror = () => x(new Error('SVG kan ikke leses: ' + new DOMParser().parseFromString(kilde, 'image/svg+xml').querySelector('parsererror')?.textContent.slice(0, 300) + kilde.slice(0, 200))); im.src = url; });
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, w, h); if (haand) skjelv(g, w, h, haand * k, 62 * k, froe); const ren = document.createElement('canvas'); ren.width = w; ren.height = h; ren.getContext('2d').drawImage(c, 0, 0); g.clearRect(0, 0, w, h);
    if (kant) { const s = document.createElement('canvas'); s.width = w; s.height = h; const q = s.getContext('2d'); q.drawImage(ren, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = kantfarge; q.fillRect(0, 0, w, h); for (let i = 0; i < 36; i++) { const v = (i / 36) * Math.PI * 2; g.drawImage(s, Math.cos(v) * kant * k, Math.sin(v) * kant * k); } g.drawImage(s, 0, 0); }
    g.drawImage(ren, 0, 0); URL.revokeObjectURL(url); return { lerret: c, boks: B.map((v) => v / 100), k };
}
