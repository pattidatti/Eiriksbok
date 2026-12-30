// Potettrykk: alt er stempler skåret ut av poteter og trykt med tykk maling på ujevnt papir. Laget til `irland`.
// Hvert stempel tegnes én gang og lagres (`stempel`), så malingen står i ro når stempelet flytter seg. Lys kant i formen = skåret bort, papiret synes.
//   const T = trykkeri(g)                      g er lerretet bildet tegnes på
//   T.st('hus', [x, y, b, h], (L) => { L.f(bane, farge, { sk: [dx, dy, farge] }); L.k(bane, bredde); L.s(bane, farge, bredde); }, { res: 1 })
import { tilf, klem } from './kunst.js';
export const PAPIR = '#f1e6cf', KREM = '#f3e8d0';
const nytt = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext('2d')]; };
/** Myk støy som går sømløst rundt: n ruter over 512 punkter. */
function stoy(n, fro) { const r = tilf(fro), v = Array.from({ length: n * n }, r), N = 512, ut = new Float32Array(N * N), m = (u) => u * u * (3 - 2 * u); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (x / N) * n, Y = (y / N) * n, i = X | 0, j = Y | 0, a = m(X - i), b = m(Y - j), p = (q, s) => v[((s % n) * n) + (q % n)]; ut[y * N + x] = (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b; } return ut; }
const flis = (f) => { const [c, g] = nytt(512, 512), d = g.createImageData(512, 512); for (let i = 0; i < 512 * 512; i++) { const [r, G, b, a] = f(i); d.data[i * 4] = r; d.data[i * 4 + 1] = G; d.data[i * 4 + 2] = b; d.data[i * 4 + 3] = klem(a) * 255; } g.putImageData(d, 0, 0); return c; };
let F;
function fliser() {
    if (F) return F; const a = stoy(6, 3), b = stoy(22, 5), c = stoy(80, 7), e = stoy(200, 11), h = stoy(140, 23), s = (x, l, u) => klem((x - l) / (u - l));
    F = { mork: flis((i) => [30, 14, 26, s(a[i] * .5 + b[i] * .35 + c[i] * .25, .48, .95) * .34]), lys: flis((i) => [255, 246, 222, s(1.1 - (a[i] * .45 + b[i] * .45 + c[i] * .3), .42, 1) * .5]),
        // små hull der malingen ikke tok, tettere noen steder enn andre
        hull: flis((i) => [0, 0, 0, s(e[i] * .62 + h[i] * .3 + b[i] * .32, .93, 1.0) * .8]), kant: flis((i) => [0, 0, 0, s(h[i] * .6 + c[i] * .5, .52, .66)]) }; return F;
}
export const P = (d) => (d instanceof Path2D ? d : new Path2D(d));
export function trykkeri(g) {
    const lager = new Map(), f = fliser(); let tmp = nytt(16, 16);
    const flate = (w, h) => { if (tmp[0].width < w || tmp[0].height < h) tmp = nytt(Math.max(w, tmp[0].width), Math.max(h, tmp[0].height)); const q = tmp[1]; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, w, h); return tmp; };
    function lag([x, y, w, h], tegn, res, fro) {
        const W = Math.ceil(w * res) + 4, H = Math.ceil(h * res) + 4, [c, k] = nytt(W, H), r = tilf(fro), M = [res, 0, 0, res, -x * res + 2, -y * res + 2];
        const moenster = (q, fl, komp, a = 1) => { const p = q.createPattern(fl, 'repeat'); p.setTransform(new DOMMatrix([1, 0, 0, 1, r() * 512, r() * 512])); q.globalCompositeOperation = komp; q.globalAlpha = a; q.fillStyle = p; q.fillRect(0, 0, W, H); q.globalAlpha = 1; };
        const blekk = (mal, o) => { const [t, q] = flate(W, H); q.save(); q.setTransform(...M); mal(q); q.restore();
            if (o.kant !== 0 && o.bane) { q.save(); q.setTransform(...M); q.globalCompositeOperation = 'source-atop'; q.strokeStyle = 'rgba(28,14,30,.30)'; q.lineWidth = (o.kant ?? 4.5) / Math.max(.6, Math.min(res, 1.6)); q.stroke(o.bane); q.restore(); }
            moenster(q, f.mork, 'source-atop', o.mork ?? 1); moenster(q, f.lys, 'source-atop', o.lys ?? .8); if (o.hull !== 0) moenster(q, f.hull, 'destination-out', o.hull ?? 1);
            if (o.bane && o.ru !== 0) { q.save(); const p = q.createPattern(f.kant, 'repeat'); p.setTransform(new DOMMatrix([1, 0, 0, 1, r() * 512, r() * 512]).multiply(new DOMMatrix([1, 0, 0, 1, 0, 0]))); q.globalCompositeOperation = 'destination-out'; q.setTransform(...M); q.strokeStyle = p; p.setTransform(new DOMMatrix(M).inverse()); q.lineWidth = (o.ru ?? 3.2) / res; q.stroke(o.bane); q.restore(); }
            k.save(); k.setTransform(1, 0, 0, 1, 0, 0); if (o.gange) k.globalCompositeOperation = 'multiply'; k.globalAlpha = o.a ?? 1; k.drawImage(t, 0, 0, W, H, 0, 0, W, H); k.restore(); };
        const L = { r, res,
            /** Fylt form. o.sk = [dx, dy, farge]: et mørkere trykk nummer to, litt forskjøvet. o.gange: trykkes oppå så fargene blandes. */
            f(d, farge, o = {}) { const b = P(d); blekk((q) => { q.fillStyle = farge; q.fill(b); if (o.sk) { q.save(); q.clip(b); const u = new Path2D(); u.rect(-9e3, -9e3, 18e3, 18e3); u.addPath(b, new DOMMatrix([1, 0, 0, 1, -o.sk[0], -o.sk[1]])); q.fillStyle = o.sk[2]; q.fill(u, 'evenodd'); q.restore(); } if (o.inni) { q.save(); q.clip(b); o.inni(q); q.restore(); } }, { ...o, bane: b }); return L; },
            /** Strek med maling. */
            s(d, farge, br, o = {}) { const b = P(d); blekk((q) => { q.strokeStyle = farge; q.lineWidth = br; q.lineCap = o.cap ?? 'round'; q.lineJoin = 'round'; q.stroke(b); }, { kant: 0, mork: .6, ...o }); return L; },
            /** Skåret strek: papiret synes. */
            k(d, br = 3, farge = KREM) { k.save(); k.setTransform(...M); k.strokeStyle = farge; k.lineWidth = br; k.lineCap = k.lineJoin = 'round'; k.stroke(P(d)); k.restore(); return L; },
            /** Rett på lerretet, til skrift og små ting. */
            fri(fn) { k.save(); k.setTransform(...M); fn(k); k.restore(); return L; } };
        tegn(L); return { c, x: x - 2 / res, y: y - 2 / res, w: W / res, h: H / res };
    }
    const T = { g, ant: 0,
        hent(navn, boks, tegn, res = 1) { const n = `${navn}@${res}`; let s = lager.get(n); if (!s) { let h = 7; for (const c of navn) h = (h * 31 + c.charCodeAt(0)) | 0; s = lag(boks, tegn, res, Math.abs(h) % 99991 + 1); lager.set(n, s); T.ant++; } return s; },
        /** Trykk stempelet der g står nå. */
        st(navn, boks, tegn, res = 1) { const s = T.hent(navn, boks, tegn, res); g.drawImage(s.c, s.x, s.y, s.w, s.h); },
        /** Flytt, drei og skaler, og gjør noe der. */
        i(x, y, s, r, fn, sx = 1) { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s * sx, s); fn(); g.restore(); },
        al(a, fn) { if (a <= .004) return; g.save(); g.globalAlpha *= Math.min(1, a); fn(); g.restore(); } };
    return T;
}
/** Papiret alt trykkes på: varmt, med fibre og litt ujevn farge. Ganges over hele bildet til slutt. */
export function papirark(W = 1920, H = 1080) {
    const [k, q] = nytt(W / 2, H / 2), r = tilf(31), d = q.createImageData(W / 2, H / 2), f = stoy(9, 41), e = stoy(120, 43);
    for (let y = 0; y < H / 2; y++) for (let x = 0; x < W / 2; x++) { const i = (y * W / 2 + x) * 4, j = (y % 512) * 512 + (x % 512), v = 247 + r() * 9 - 5 - f[j] * 7 - e[j] * 8; d.data[i] = v + 2; d.data[i + 1] = v; d.data[i + 2] = v - 5; d.data[i + 3] = 255; } q.putImageData(d, 0, 0);
    const [K, Q] = nytt(W, H); Q.imageSmoothingQuality = 'high'; Q.drawImage(k, 0, 0, W, H); Q.lineWidth = 1.2; for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, a = r() * 6.3, l = 8 + r() * 26; Q.strokeStyle = r() < .5 ? 'rgba(120,84,50,.16)' : 'rgba(255,255,255,.5)'; Q.beginPath(); Q.moveTo(x, y); Q.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 8 - 4, y + Math.sin(a) * l * .5 + r() * 8 - 4, x + Math.cos(a) * l, y + Math.sin(a) * l); Q.stroke(); }
    const v = Q.createRadialGradient(W / 2, H / 2, H * .55, W / 2, H / 2, W * .64); v.addColorStop(0, 'rgba(120,84,60,0)'); v.addColorStop(1, 'rgba(96,60,50,.26)'); Q.fillStyle = v; Q.fillRect(0, 0, W, H); return K;
}
