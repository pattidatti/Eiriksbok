// Plakat: flate farger, stor sol og sprayet skygge, som en trykt reiselivsplakat fra midten av 1900-tallet.
import * as K from './kunst.js'; import { pass } from './gl.js'; const { W, H, TAU, lerret } = K;
const F = { hud: '#eeb58a', strek: '#14213a', jern: '#a9bdc2', gull: '#f2b441', tau: '#14213a', mast: '#6e3a26', kant: '#14213a', seil1: '#d5412c', seil2: '#fbeccb', vimpel: '#d5412c', skrog1: '#7b3b25', skrog2: '#96492b', nagle: '#f2b441', drage: '#7b3b25', rod: '#d5412c', haar1: '#c4652a', haar2: '#ece0c4', haar3: '#3b2a2a', kappe1: '#d5412c', kappe2: '#1f7a80', kappe3: '#e59a34', kjortel: '#fbeccb', laer: '#5a2f22', skjold1: '#d5412c', skjold2: '#fbeccb', skjold3: '#1f7a80' };
const [a, A] = lerret(), [b, B] = lerret(), f1 = K.fjell(5, 640, 300, 260), f2 = K.fjell(9, 670, 190, 190);
const slutt = pass(`void main(){vec2 p=P;vec3 c=S(I0,p).rgb;vec4 q=S(I1,p);float n=h2(floor(p/1.6)+3.);float k=step(n*.94+.03,q.r);c=mix(c,c*vec3(.42,.40,.62),k*.62);float l=step(n*.94+.03,q.g);c=mix(c,vec3(1.,.93,.74),l*.55);c*=.965+.06*st(p*.9);c=mix(c,vec3(.98,.93,.82),smoothstep(.78,.86,fb(p*.31))*.09);ut=vec4(c,1);}`, 2);
export function tegn(t) {
    const g = A; g.fillStyle = '#f3a63b'; g.fillRect(0, 0, W, H); B.globalCompositeOperation = 'source-over'; B.fillStyle = '#000'; B.fillRect(0, 0, W, H); const sy = 470 - t * 5, sx = 1330;
    g.save(); g.translate(sx, sy); g.rotate(t * 0.02); for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? '#f6bb58' : '#ef9331'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 2200, (i * TAU) / 18, ((i + 1) * TAU) / 18); g.fill(); } g.restore();
    for (const [r, c] of [[330, '#f9cf7a'], [262, '#fbe3a4'], [196, '#fff3cf']]) { g.fillStyle = c; g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill(); }
    let q = B.createLinearGradient(0, 0, 0, 420); q.addColorStop(0, 'rgb(120,0,0)'); q.addColorStop(1, 'rgb(0,0,0)'); B.fillStyle = q; B.fillRect(0, 0, W, 430);
    const lag = (f, dx, c, s, sn) => { g.save(); g.translate(dx, 0); g.fillStyle = c; g.fill(f.p); g.fillStyle = s; f.skygge.forEach((p) => g.fill(p)); g.fillStyle = sn; f.sno.forEach((p) => g.fill(p)); g.restore(); B.save(); B.translate(dx, 0); B.clip(f.p); q = B.createLinearGradient(0, 380, 0, 720); q.addColorStop(0, 'rgb(0,0,0)'); q.addColorStop(1, 'rgb(0,170,0)'); B.fillStyle = q; B.fillRect(-300, 0, 2600, 760); B.restore(); };
    lag(f1, -t * 5, '#3c8b90', '#2a6d79', '#fdf1d4'); lag(f2, 40 - t * 9, '#1d5a6b', '#164557', '#fbe0ad');
    const sjo = (y, a, l, v, c, lys) => { const p = K.bolge(y, a, l, v, 2); g.fillStyle = c; g.fill(p); if (lys) { g.strokeStyle = lys; g.lineWidth = 5; g.stroke(p); } B.save(); B.clip(p); q = B.createLinearGradient(0, y - a, 0, y + 90); q.addColorStop(0, 'rgb(0,60,0)'); q.addColorStop(0.35, 'rgb(0,0,0)'); q.addColorStop(1, 'rgb(150,0,0)'); B.fillStyle = q; B.fillRect(0, y - a * 1.6, W, 500); B.restore(); };
    sjo(690, 14, 210, t * 0.5, '#2c8f96', '#7cc4b8'); g.fillStyle = '#fbe3a4'; for (let i = 0; i < 11; i++) { const w = 210 - i * 9 + 44 * Math.sin(i * 2.3 + t * 1.6); g.beginPath(); g.ellipse(sx + 16 * Math.sin(i + t), 706 + i * 11, w / 2, 3.2, 0, 0, TAU); g.fill(); } sjo(765, 26, 270, -t * 0.7 + 1, '#1c6f80', '#58aeb0');
    const n = K.nivaa(840, 880, t), D = K.skip(Math.sin(t * 1.1)); for (const x of [g, B]) { x.save(); x.translate(n.x + t * 7, n.y); x.rotate(n.r); x.scale(1.13, 1.13); }
    for (const d of D) { if (d.strek) { g.strokeStyle = F[d.rolle]; g.lineWidth = d.rolle === 'kant' ? d.strek * 0.7 : d.strek; g.stroke(d.p); } else { g.fillStyle = F[d.rolle]; g.fill(d.p); B.fillStyle = '#000'; B.fill(d.p); } }
    // sprayet skygge: bak på seilet, under ripa og på venstre side av folk
    q = B.createLinearGradient(-215, 0, 150, 0); q.addColorStop(0, 'rgb(190,0,0)'); q.addColorStop(1, 'rgba(0,0,0,0)'); B.fillStyle = q; for (const d of D) if (d.rolle.startsWith('seil')) B.fill(d.p); q = B.createLinearGradient(0, -120, 0, 60); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgb(210,0,0)'); B.fillStyle = q; for (const d of D) if (d.rolle.startsWith('skrog')) B.fill(d.p); q = B.createLinearGradient(0, -150, 0, -50); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgb(180,0,0)'); B.fillStyle = q; for (const d of D) if (/kappe|kjortel/.test(d.rolle)) B.fill(d.p);
    g.restore(); B.restore();
    g.fillStyle = '#14213a'; for (const [x, y, s, v] of [[1500, 250, 1.1, 0], [1640, 320, 0.8, 1.6]]) g.fill(K.ravn(x - t * 26, y + 8 * Math.sin(t + v), s, t * 7 + v));
    sjo(905, 40, 330, t * 0.9 + 2, '#145467', '#3f97a0'); sjo(1010, 46, 420, -t * 1.1, '#0f3b50', '#2b7f8d'); return slutt(t, a, b);
}

// ---------- Verktøy for hele filmer i plakatstil ----------
// To lerreter tegnes samtidig: farge, og et kart der rødt er sprayet skygge og grønt er sprayet lys. ferdig(t) trykker dem sammen.
const mellom = new Map(); /** SVG-sti som tekst blir til Path2D én gang. */
export const sti = (d) => { if (typeof d !== 'string') return d; let p = mellom.get(d); if (!p) { if (mellom.size > 6000) mellom.clear(); mellom.set(d, (p = new Path2D(d))); } return p; };
export class Ark {
    constructor() { [this.c, this.g] = lerret(); [this.d, this.b] = lerret(); }
    ny(farge) { for (const x of [this.g, this.b]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; } this.g.fillStyle = farge; this.g.fillRect(0, 0, W, H); this.b.fillStyle = '#000'; this.b.fillRect(0, 0, W, H); return this; }
    /** Flytt, drei og skaler alt som tegnes i fn. klipp er en sti i de nye koordinatene. */
    i({ x = 0, y = 0, r = 0, s = 1, sx = 1, sy = 1, klipp }, fn) { for (const q of [this.g, this.b]) { q.save(); q.translate(x, y); if (r) q.rotate(r); q.scale(s * sx, s * sy); if (klipp) q.clip(sti(klipp)); } fn(); this.g.restore(); this.b.restore(); }
    /** Farget flate. o.mork + o.d: hard skyggekant. o.sk / o.ly: sprayet skygge / lys [x0,y0,x1,y1,styrke] eller [x,y,r,styrke]. o.trykk: farge oppå farge. */
    f(p, farge, o = {}) {
        p = sti(p); const { g, b } = this; if (o.trykk) g.globalCompositeOperation = o.trykk;
        if (o.mork) { g.fillStyle = o.mork; g.fill(p); g.save(); g.clip(p); g.translate(...(o.d ?? [10, -8])); g.fillStyle = farge; g.fill(p); g.restore(); } else { g.fillStyle = farge; g.fill(p); }
        g.globalCompositeOperation = 'source-over'; if (!o.trykk) { b.fillStyle = '#000'; b.fill(p); } if (o.sk) this.spray(p, o.sk, 0); if (o.ly) this.spray(p, o.ly, 1);
    }
    spray(p, spes, lys) { const { b } = this; p = sti(p); b.globalCompositeOperation = 'lighter'; for (const v of Array.isArray(spes[0]) ? spes : [spes]) { const q = v.length === 4 ? b.createRadialGradient(v[0], v[1], 0, v[0], v[1], v[2]) : b.createLinearGradient(v[0], v[1], v[2], v[3]), k = Math.round(255 * v[v.length - 1]); q.addColorStop(0, lys ? `rgb(0,${k},0)` : `rgb(${k},0,0)`); q.addColorStop(1, 'rgb(0,0,0)'); b.fillStyle = q; b.fill(p); } b.globalCompositeOperation = 'source-over'; }
    s(p, farge, w = 4, o = {}) { p = sti(p); const { g, b } = this; g.strokeStyle = farge; g.lineWidth = w; if (o.trykk) g.globalCompositeOperation = o.trykk; g.stroke(p); g.globalCompositeOperation = 'source-over'; if (!o.over && !o.trykk) { b.strokeStyle = '#000'; b.lineWidth = w; b.stroke(p); } }
    tekst(s, x, y, px, farge, font = 'Cor', o = {}) { const { g, b } = this; for (const [q, c] of [[g, farge], [b, '#000']]) { q.font = `${px}px ${font}`; q.textAlign = o.a ?? 'center'; q.textBaseline = 'alphabetic'; if (o.sperr !== undefined) q.letterSpacing = `${o.sperr}px`; else q.letterSpacing = '0px'; q.fillStyle = c; if (o.kant && q === g) { q.strokeStyle = o.kant; q.lineWidth = o.kw ?? 8; q.strokeText(s, x, y); } q.fillText(s, x, y); } }
    ferdig(t) { return slutt(t, this.c, this.d); }
}
/** Solstråler fra et punkt. */
export function straaler(a, x, y, n, f1, f2, vri = 0, r = 2400) { a.i({ x, y, r: vri }, () => { for (let i = 0; i < n; i++) { const u = (i * TAU) / n, v = ((i + 1) * TAU) / n; a.f(`M0,0 L${(r * Math.cos(u)).toFixed(1)},${(r * Math.sin(u)).toFixed(1)} L${(r * Math.cos(v)).toFixed(1)},${(r * Math.sin(v)).toFixed(1)}Z`, i % 2 ? f1 : f2); } }); }
/** Noe som kommer på plass: 0 før t0, litt over 1, så rolig på 1. */
export const smett = (t, t0, d = 0.45, over = 1.1) => { const u = K.klem((t - t0) / d) - 1; return 1 + (over + 1) * u * u * u + over * u * u; };
