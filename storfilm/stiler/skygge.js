// Skyggeteater: svarte klipp foran opplyst farget papir, som silhuettfilmene fra 1920-tallet.
import * as K from './kunst.js'; import { pass } from './gl.js'; const { W, H, TAU, lerret } = K; const [a, A] = lerret();
const slutt = pass(`void main(){vec2 p=P;vec3 c=S(I0,p).rgb;float fi=fb(p*vec2(.012,.05))*.5+fb(p*vec2(.06,.015))*.5;float l=dot(c,vec3(.33));c*=1.+(fi-.48)*.55*smoothstep(.03,.25,l);vec3 gl=vec3(0);for(int i=0;i<10;i++){float v=float(i)*.628;gl+=S(I0,p+vec2(cos(v),sin(v))*(i%2==0?26.:58.)).rgb;}c+=max(gl/10.-.35,0.)*.26;vec2 d=(p-vec2(1230.,470.))/vec2(1500.,950.);c*=1.12-.85*pow(length(d),1.7);c*=.985+.03*sin(T*7.3)*st(vec2(T*3.,1.));c+=(h2(p+T)-.5)*.022;ut=vec4(c,1);}`, 1);
const f0 = K.fjell(31, 600, 330, 330), f1 = K.fjell(5, 640, 260, 270), f2 = K.fjell(9, 680, 170, 200), HUL = ['nagle', 'gull']; const [s1, S1] = lerret(1400, 950), r = K.tilf(8), STJ = Array.from({ length: 90 }, () => [r() * W, r() * 430, 0.8 + r() * 2.2, r() * 6]);
export function tegn(t) {
    const g = A; let q = g.createRadialGradient(1300, 480, 60, 1300, 480, 1350); [[0, '#ffe9b0'], [0.12, '#ffc868'], [0.33, '#f08a3c'], [0.62, '#a5423f'], [1, '#33244f']].forEach(([k, c]) => q.addColorStop(k, c)); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = '#fff4d2'; g.beginPath(); g.arc(1300, 420, 150, 0, TAU); g.fill();
    for (const [x, y, s, v] of STJ) { g.globalAlpha = (0.35 + 0.3 * Math.sin(t * 2 + v)) * K.klem(Math.hypot(x - 1300, y - 420) / 600 - 0.35); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } g.globalAlpha = 1;
    const lag = (f, dx, c, bl) => { g.save(); g.filter = bl ? `blur(${bl}px)` : 'none'; g.translate(dx, 0); g.fillStyle = c; g.fill(f.p); g.restore(); }; lag(f0, -t * 3, '#c4643f', 5); lag(f1, -t * 6, '#8c3b3f', 3); lag(f2, 40 - t * 10, '#54283f', 1.6);
    const sjo = (y, a_, l, f, c, bl) => { g.save(); if (bl) g.filter = `blur(${bl}px)`; g.fillStyle = c; g.fill(K.bolge(y, a_, l, f, 2)); g.restore(); }; sjo(705, 24, 210, t * 0.8, '#7a3341', 1.4); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,190,90,.16)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(1300 + 14 * Math.sin(i * 2 + t * 1.4), 716 + i * 12, 150 - i * 7 + 34 * Math.sin(i * 1.7 + t * 2), 3.6, 0, 0, TAU); g.fill(); } g.restore(); sjo(775, 32, 280, -t * 0.9 + 1, '#4a2238', 0.8);
    // skipet: alt svart, med utskårne hull der lyset slipper gjennom
    const n = K.nivaa(840, 890, t, 1.1), D = K.skip(Math.sin(t * 1.1)), s = S1; s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, 1400, 950); s.setTransform(1.13, 0, 0, 1.13, 660, 800); s.fillStyle = s.strokeStyle = '#120a14';
    for (const d of D) { if (d.rolle === 'nagle' || d.rolle === 'strek' || d.rolle === 'kant') continue; if (d.strek) { s.lineWidth = d.strek + (d.rolle === 'gull' ? 0 : 1); s.stroke(d.p); } else if (!d.rolle.startsWith('seil')) s.fill(d.p); }
    s.globalCompositeOperation = 'destination-out'; s.lineWidth = 2.6; for (const d of D) { if (/^(seil|skjold|skrog)/.test(d.rolle) && !d.rolle.startsWith('seil')) { s.lineWidth = d.rolle.startsWith('skrog') ? 1.8 : 3; s.globalAlpha = d.rolle.startsWith('skrog') ? 0.55 : 1; s.stroke(d.p); s.globalAlpha = 1; } if (d.rolle === 'gull' && d.tone > 0.9) s.fill(d.p); if (/kappe|kjortel|hud|haar|jern/.test(d.rolle) && !d.strek) { s.lineWidth = 1.3; s.stroke(d.p); } if (d.rolle === 'strek') { s.lineWidth = 2.2; if (d.strek) s.stroke(d.p); } }
    s.globalCompositeOperation = 'destination-over'; for (const d of D) if (d.rolle.startsWith('seil')) { s.fillStyle = d.rolle === 'seil1' ? 'rgba(150,22,20,.93)' : 'rgba(238,120,40,.90)'; s.fill(d.p); } s.globalCompositeOperation = 'source-over'; s.strokeStyle = '#120a14'; s.lineWidth = 4; for (const d of D) if (d.rolle.startsWith('seil')) s.stroke(d.p); s.fillStyle = 'rgba(255,190,96,.9)'; s.globalCompositeOperation = 'destination-over'; for (const d of D) if (/skrog|gull|kappe|kjortel|hud|haar|jern/.test(d.rolle) && !d.strek) s.fill(d.p); s.globalCompositeOperation = 'source-over'; D.forEach((d, i) => { if (!d.rolle.startsWith('skjold') && !(d.rolle === 'jern' && D[i - 1]?.strek === 3.5) && d.strek !== 3.5) return; s.fillStyle = d.rolle === 'skjold2' ? '#f0a552' : '#120a14'; if (d.strek) { s.strokeStyle = '#120a14'; s.lineWidth = 4; s.stroke(d.p); } else s.fill(d.p); }); s.globalCompositeOperation = 'source-over';
    g.save(); g.translate(n.x + t * 7, n.y); g.rotate(n.r); g.fillStyle = 'rgba(18,10,20,.8)'; g.fillRect(-6, 60, 5, 400); g.drawImage(s1, -660, -800); g.restore();
    g.fillStyle = '#120a14'; for (const [x, y, z, v] of [[1010, 215, 1.2, 0], [1590, 260, 0.9, 1.6]]) { const X = x + t * 24, Y = y + 9 * Math.sin(t * 1.3 + v); g.fill(K.ravn(X, Y, z, t * 7 + v)); g.save(); g.globalAlpha = 0.35; g.fillRect(X - 1, 0, 2, Y); g.restore(); }
    sjo(915, 46, 300, t * 1.1 + 2, '#25122a', 0); sjo(1020, 52, 400, -t * 1.3, '#0d0711', 2.5); return slutt(t, a);
}

// ---------------------------------------------------------------------------------------------------------------
// Verktøy for hele filmer i skyggeteater. Alt under er rene funksjoner av tida, så filmen kan rendres i biter.
// Slik virker det: bakgrunnen er lys bak et lerret. Hvert lag klippes på et eget lerret, der `Klipp` fyller svart papir
// og skjærer streker og hull som slipper lyset gjennom. Så legges laget på med skygge, og `lerretsduk` gir stoff og glød.
// ---------------------------------------------------------------------------------------------------------------
const { klem, myk, bland, tilf } = K;
/** Myk kurve gjennom punkter [x, y] eller [x, y, 1] for en skarp knekk. */
export function kurve(pk, lukk = true) {
    const p = new Path2D(), n = pk.length, q = (i) => pk[lukk ? (i + n) % n : klem(i, 0, n - 1)], h = 1 / 6; p.moveTo(pk[0][0], pk[0][1]);
    for (let i = 0; i < (lukk ? n : n - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), t1 = b[2] ? [(c[0] - b[0]) * 2 * h, (c[1] - b[1]) * 2 * h] : [(c[0] - a[0]) * h, (c[1] - a[1]) * h], t2 = c[2] ? [(c[0] - b[0]) * 2 * h, (c[1] - b[1]) * 2 * h] : [(d[0] - b[0]) * h, (d[1] - b[1]) * h]; p.bezierCurveTo(b[0] + t1[0], b[1] + t1[1], c[0] - t2[0], c[1] - t2[1], c[0], c[1]); }
    if (lukk) p.closePath(); return p;
}
const sti = new Map(); /** SVG-bane, husket mellom bildene. */ export const S = (d) => { let p = sti.get(d); if (!p) sti.set(d, (p = new Path2D(d))); return p; };
export const huskKurve = (navn, f) => { let p = sti.get(navn); if (!p) sti.set(navn, (p = f())); return p; };
export const farge = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), rgb = (c, a_ = 1) => `rgba(${c.map((x) => Math.round(x)).join(',')},${a_})`, blandF = (a_, b, u) => { const p = typeof a_ === 'string' ? farge(a_) : a_, q = typeof b === 'string' ? farge(b) : b; return p.map((x, i) => bland(x, q[i], klem(u))); };
/** Saksa. `fyll` legger et stykke svart papir med en smal lysspalte rundt, `snitt` skjærer en strek, `hull` et hull, `silke` et hull med farget silkepapir. */
export class Klipp {
    constructor(g, blekk = '#0e0a12') { this.g = g; this.blekk = blekk; this.spalte = 3; }
    ta(f) { const g = this.g; g.globalCompositeOperation = 'destination-out'; f(g); g.globalCompositeOperation = 'source-over'; }
    fyll(p, spalte = this.spalte) { const g = this.g; if (spalte) this.ta(() => { g.lineWidth = spalte * 2; g.stroke(p); }); g.fillStyle = this.blekk; g.fill(p); }
    strek(p, w, spalte = this.spalte) { const g = this.g; if (spalte) this.ta(() => { g.lineWidth = w + spalte * 2; g.stroke(p); }); g.strokeStyle = this.blekk; g.lineWidth = w; g.stroke(p); }
    snitt(p, w = 2, a_ = 1) { this.ta((g) => { g.globalAlpha = a_; g.lineWidth = w; g.stroke(p); g.globalAlpha = 1; }); }
    hull(p, a_ = 1) { this.ta((g) => { g.globalAlpha = a_; g.fill(p); g.globalAlpha = 1; }); }
    silke(p, f) { this.hull(p); this.g.fillStyle = f; this.g.fill(p); }
    prikk(x, y, r_) { const p = new Path2D(); p.arc(x, y, r_, 0, TAU); this.hull(p); }
    med(x, y, rot, sx, sy, f) { const g = this.g; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx, sy ?? sx); f(); g.restore(); }
}
/** Stoffet i lerretet, gløden rundt det lyse, korn og et svakt flakk i lampa. */
const duk = pass(`void main(){vec2 p=P;vec3 c=S(I0,p).rgb;float fi=fb(p*vec2(.012,.05))*.5+fb(p*vec2(.06,.015))*.5;float tr=sin(p.x*1.9)*sin(p.y*1.9)*.5;float l=dot(c,vec3(.33));c*=1.+((fi-.48)*.36+tr*.035)*smoothstep(.02,.22,l);vec3 gl=S(I1,p).rgb;c+=max(gl-.2,0.)*.3;c*=.985+.03*st(vec2(T*3.,1.));c+=(h2(p+fract(T)*917.)-.5)*.024;ut=vec4(c,1);}`, 2);
const [g0, G0] = lerret(240, 135), [g1, G1] = lerret(240, 135); export function lerretsduk(t, inn) { G0.drawImage(inn, 0, 0, 240, 135); G1.filter = 'blur(6px)'; G1.fillStyle = '#000'; G1.drawImage(g0, 0, 0); return duk(t, inn, g1); }
/** Papir som brenner bort: I0 bakgrunn, I1 papirlaget, I2 styring (rød = hvor langt det har brent). Kanten gløder. */
const brannpass = pass(`void main(){vec2 p=P;vec3 b=S(I0,p).rgb;vec4 l=S(I1,p);float u=S(I2,p).r*1.5-.22;float n=fb(p*.006+3.)*.62+fb(p*.03)*.3+fb(p*.13)*.08+(p.y-560.)*-.00035;float k=n-u;float a=l.a*smoothstep(-.004,.004,k);float e=l.a*exp(-abs(k)*70.);float e2=l.a*exp(-max(k,0.)*16.)*step(0.,k);vec3 f=l.a>.01?l.rgb:vec3(0);vec3 c=mix(b,f,a);float g=step(.002,S(I2,p).r);c+=g*(vec3(1.,.62,.2)*e*1.1*(.75+.35*st(p*.05+T*5.))+vec3(.75,.16,.03)*e2*.55);ut=vec4(c,1);}`, 3);
const [st0, ST0] = lerret(); export const brennBort = (t, bak, papir, u) => { ST0.fillStyle = `rgb(${Math.round(klem(u) * 255)},0,0)`; ST0.fillRect(0, 0, W, H); return brannpass(t, bak, papir, st0); };
/** Lys bak lerretet. farger: [[stopp, '#..'], ...], (x, y) er lampa. */
export function lampe(g, x, y, r_, farger) { const q = g.createRadialGradient(x, y, 20, x, y, r_); farger.forEach(([k, c]) => q.addColorStop(k, typeof c === 'string' ? c : rgb(c))); g.fillStyle = q; g.fillRect(-W, -H, W * 3, H * 3); }
export const blandLys = (A_, B, u) => A_.map(([k, c], i) => [bland(k, B[i][0], klem(u)), blandF(c, B[i][1], u)]);
/** Flammer i lag av silkepapir. Bunnen er y, h er høyden, u er hvor mye det har tatt fyr (0-1). */
export function flammer(g, x, y, w, h, t, u, fro = 1, lag = ['rgba(150,28,18,.80)', 'rgba(226,84,24,.82)', 'rgba(255,156,46,.85)', 'rgba(255,226,140,.9)']) {
    if (u <= 0.01) return; const r_ = tilf(fro * 977 + 5);
    lag.forEach((c, j) => { const n = Math.max(2, Math.round(w / 42) - j), H_ = h * u * (1 - j * 0.235), B = w * (1 - j * 0.1), p = new Path2D(), x0 = x - B / 2; p.moveTo(x0, y);
        for (let i = 0; i < n; i++) { const a_ = r_(), b = r_(), c_ = r_(), xa = x0 + (B * i) / n, xb = x0 + (B * (i + 1)) / n, m = (xa + xb) / 2, midt = 1 - 0.6 * Math.abs((i + 0.5) / n - 0.5) * 2, hh = H_ * midt * (0.62 + 0.45 * a_) * (0.8 + 0.2 * Math.sin(t * (3.1 + 2 * b) + a_ * 20) + 0.1 * Math.sin(t * (7 + 3 * c_) + b * 20)), sv = Math.sin(t * (1.7 + b) + c_ * 9) * 0.22 * (xb - xa) + hh * 0.07 * Math.sin(t * 0.9 + a_ * 3), dal = i < n - 1 ? y - H_ * 0.16 * (0.6 + b) : y;
            p.bezierCurveTo(xa - (xb - xa) * 0.15, y - hh * 0.45, m + sv - (xb - xa) * 0.05, y - hh * 0.6, m + sv * 1.6 + (xb - xa) * 0.12, y - hh); p.bezierCurveTo(m + sv + (xb - xa) * 0.12, y - hh * 0.7, xb + (xb - xa) * 0.3, y - hh * 0.4, xb, dal); }
        p.lineTo(x0 + B, y); p.closePath(); g.fillStyle = c; g.fill(p); });
}
/** En røyksøyle klipt i papir. u er hvor høyt den har nådd (0-1), vind er hvor langt toppen driver. */
export function royk(g, x, y, h, w, t, u, fro, vind, farger) {
    if (u <= 0.005) return; const n = 30; farger.forEach((c, j) => { const p = new Path2D();
        for (let i = 0; i < n; i++) { const f = (i + ((t * 0.17) % 1)) / n, k = f ** 1.35 * u, id = i - Math.floor(t * 0.17), hs = (q) => { const v = Math.sin(id * 127.1 + j * 31.7 + fro * 74.7 + q * 19.3) * 43758.5453; return v - Math.floor(v); }, b = hs(1), e = hs(2), R = w * (0.13 + 0.66 * k ** 0.75) * (0.5 + 0.75 * b) * (1 - j * 0.24) * myk(0, 0.03, f) * (0.4 + 0.6 * u) * (1 - 0.55 * myk(0.85, 1, f)), cx = x + vind * k ** 1.5 + Math.sin(k * 8 + fro * 1.7 + t * 0.3) * w * 0.3 * k + (e - 0.5) * w * 1.15 * k ** 0.8 - j * w * 0.1 * k, cy = y - h * k - j * 5; p.moveTo(cx + R, cy); p.arc(cx, cy, R, 0, TAU); }
        g.fillStyle = c; g.fill(p); });
}
/** Snø eller gnister som prikker av lys. fall > 0 ned, < 0 opp. */
export function drys(g, t, n, fro, { fall = 60, vind = -30, r0 = 1, r1 = 3, c = 'rgba(235,245,255,.8)', x0 = -100, x1 = W + 100, y0 = -40, y1 = H + 40, sving = 14 } = {}) {
    const r_ = tilf(fro), B = x1 - x0, h = y1 - y0; g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const a_ = r_(), b = r_(), d = r_(), z = 0.5 + d * 0.8, X = x0 + ((((a_ * B + vind * z * t + Math.sin(t * (0.6 + b) + a_ * 9) * sving) % B) + B) % B), Y = y0 + ((((b * h + fall * z * t) % h) + h) % h), R = bland(r0, r1, d); g.moveTo(X + R, Y); g.arc(X, Y, R, 0, TAU); } g.fill();
}
/** Et usynlig punkt i hjørnet. Uten det kan Chromium hos GitHub vise forrige innhold av lerretet når alt i laget er utenfor bildet, så folk fra én scene går igjen i den neste. */
export const merk = (g) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(0,0,0,.02)'; g.fillRect(0, 0, 2, 2); g.restore(); };
/** Legger et klipt lag på bildet, med en myk skygge fordi papiret står litt foran duken. */
export function leggLag(g, lag, { skygge = 0.35, dx = 9, dy = 7, uskarp = 0, alfa = 1 } = {}) { const lg = lag.getContext?.('2d'); if (lg) merk(lg); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (skygge) { g.globalAlpha = skygge * alfa; g.filter = 'blur(9px)'; g.drawImage(lag, dx, dy); } g.filter = uskarp ? `blur(${uskarp}px)` : 'none'; g.globalAlpha = alfa; g.drawImage(lag, 0, 0); g.restore(); }
/** Mørk ramme rundt lyskilden. */
export function mork(g, x, y, r0, r1, a_, c = '6,5,14') { const q = g.createRadialGradient(x, y, r0, x, y, r1); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.55, `rgba(${c},${a_ * 0.45})`); q.addColorStop(1, `rgba(${c},${a_})`); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore(); }
