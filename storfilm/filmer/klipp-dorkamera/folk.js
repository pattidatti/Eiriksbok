// Folk og due i blekk og raster, sett rett forfra: de ser på døra, og døra har kamera.
export const B = '#15120f', C = { papir: '#f5e8cc', sol: '#f0a23c', gull: '#f7c65a', rod: '#c8402a', turkis: '#2b8a90', turkis2: '#185b66', natt: '#17394a', sand: '#dcb273', hud: '#efb98c', hud2: '#c67c50', kutte: '#34323f', kutte2: '#1d1b25' };
export const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u, myk = (a, b, x) => { x = kl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, til = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const sin = Math.sin, P = (d) => (typeof d === 'string' ? new Path2D(d) : d); export const ell = (x, y, a, b = a, r = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, r, 0, 7); return p; }, boks = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const mnst = {}; /** Rasterprikker som mønster. s: størrelse 0-1 */
function prikk(g, farge, s) { const k = farge + s; if (!mnst[k]) { const c = document.createElement('canvas'); c.width = c.height = 24; const q = c.getContext('2d'); q.fillStyle = farge; for (const [x, y] of [[6, 6], [18, 18]]) q.fill(ell(x, y, 8.2 * s)); mnst[k] = q.createPattern(c, 'repeat'); mnst[k].setTransform(new DOMMatrix().scale(.5)); } return mnst[k]; }
/** Flate med blekkstrek. o.sk: skyggesti (blekk eller farge), o.ra: [sti, farge, størrelse] raster, o.w strek (0 = ingen), o.inni */
export function fl(g, d, farge, o = {}) { const p = P(d); g.save(); g.fillStyle = farge; g.fill(p); g.clip(p); for (const [s, f, k] of o.ra ?? []) { g.fillStyle = prikk(g, f, k ?? .7); g.fill(P(s)); } if (o.sk) { g.fillStyle = o.skf ?? B; g.fill(P(o.sk)); } o.inni?.(g); g.restore(); if (o.w !== 0) st(g, p, o.w ?? 9); }
export function st(g, d, w = 8, f = B) { g.lineWidth = w; g.strokeStyle = f; g.lineJoin = g.lineCap = 'round'; g.stroke(P(d)); }
export const ved = (g, x, y, s, r, fn) => { g.save(); g.translate(x, y); if (r) g.rotate(r); Array.isArray(s) ? g.scale(...s) : g.scale(s, s); fn(g); g.restore(); };

/** Hode forfra. Null er midt i ansiktet, rundt 230 bredt. o: hud, hud2, blikk, blunk, bryn, sint, munn, oye, haar, lue, form, kinn */
export function hode(g, o = {}) {
    const [bx, by] = o.blikk ?? [0, 0], b = o.bredde ?? 1, hud = o.hud ?? C.hud, hud2 = o.hud2 ?? C.hud2; g.save(); g.scale(b, 1); o.bak?.(g);
    for (const k of [-1, 1]) fl(g, ell(k * 112, 8, 24, 36, k * .12), hud, { ra: [[ell(k * 112, 14, 16, 26), hud2, .8]] });
    fl(g, 'M-112,-50 C-116,40 -98,104 -52,134 C-20,152 20,152 52,134 C98,104 116,40 112,-50 C106,-152 -106,-152 -112,-50Z', hud, { ra: [['M-120,-150 H-58 C-84,-40 -70,70 0,152 H-120Z', hud2, .95], ['M-60,-150 C-86,-40 -66,60 10,150 L30,150 C-34,60 -52,-40 -30,-150Z', hud2, .5]], sk: 'M-124,-160 H-100 C-112,0 -92,90 -30,150 H-124Z', skf: hud2 });
    for (const k of [-1, 1]) { g.fillStyle = prikk(g, '#d9603f', .55); g.fill(ell(k * 68, 48, 27, 20)); }
    const h = 25 * (o.oye ?? 1) * (1 - (o.blunk ?? 0)); for (const k of [-1, 1]) { const x = k * 46, y = -14;
        if (h > 4) { fl(g, ell(x, y, 25 + 3 * ((o.oye ?? 1) - 1), h), '#fffaf0', { w: 6, inni: (q) => { q.fillStyle = B; q.fill(ell(x + bx * 12, y + by * 11, 11)); q.fillStyle = '#fff'; q.fill(ell(x + bx * 12 + 4, y + by * 11 - 4, 3.4)); const L = o.lokk ?? 0; if (L) { q.fillStyle = hud; q.fillRect(x - 40, y - h - 4, 80, h * 2 * L + 4); st(q, `M${x - 40},${y - h + h * 2 * L} h80`, 6); } } }); } else st(g, `M${x - 24},${y} q24,14 48,0`, 7);
        const inn = -58 - (o.bryn ?? 0) * 16 + (o.sint ?? 0) * 15, ut = -62 - (o.bryn ?? 0) * 14 - (o.sint ?? 0) * 8; st(g, `M${x + k * 30},${ut} Q${x},${(inn + ut) / 2 - 8} ${x - k * 30},${inn}`, o.brynW ?? 15, o.brynfarge ?? B); }
    if (o.sint > .5) st(g, 'M-7,-52 l3,20 M9,-52 l-3,20', 5); fl(g, o.nese ?? 'M-12,-6 C-18,24 -34,40 -28,54 C-18,66 18,66 28,54 C34,40 16,24 12,-6', hud, { ra: [['M-40,-10 H-6 L0,70 H-40Z', hud2, .8]], w: 0 }); st(g, o.neselinje ?? 'M-26,38 C-38,58 -12,64 0,62 C14,64 38,56 26,38', 7);
    const m = o.munn ?? 'strek', a = o.aapen ?? .6; if (m === 'aapen') fl(g, ell(0, 98, 26 + 10 * a, 6 + 24 * a), '#5a1a1c', { w: 7, inni: (q) => { q.fillStyle = '#d3604c'; q.fill(ell(0, 108 + 22 * a, 24, 14)); q.fillStyle = '#fffaf0'; q.fillRect(-40, 70, 80, 20 - 6 * a); } });
    else st(g, { strek: 'M-34,98 H34', sur: 'M-38,106 Q0,84 38,106', smil: 'M-42,88 Q0,122 42,88', skjev: 'M-34,102 Q0,92 36,86' }[m], 8);
    o.foran?.(g); g.restore();
}
/** Hånd som holder noe. */
export function haand(g, x, y, r = 0, s = 1, hud = C.hud, hud2 = C.hud2, sx = 1) { ved(g, x, y, [s * sx, s], r, (q) => { fl(q, 'M-46,-22 C-50,-52 40,-60 48,-24 C54,10 46,46 6,50 C-34,50 -44,16 -46,-22Z', hud, { ra: [['M-50,-60 H-14 V60 H-50Z', hud2, .8]], w: 7 }); st(q, 'M-20,-44 V2 M4,-48 V4 M27,-42 V2', 6); }); }

// ---------- Luther ----------
/** Null er midt i ansiktet. Kutta går ned til y = 900. hender: { papir: 0-1, hammer: 0-1 løftet, spiker } */
export function luther(g, t, o = {}) {
    const gaa = o.gaa ?? 0, sv = sin(gaa) * 8; ved(g, sv, Math.abs(sin(gaa)) * -10, 1, 0, () => {
        fl(g, `M-120,96 C-250,130 -300,220 -318,420 L-360,900 H360 L318,420 C300,220 250,130 120,96 Z`, C.kutte, { ra: [['M-400,80 H-120 C-170,300 -150,600 -190,920 H-400Z', B, .95], ['M-120,80 C-170,300 -150,600 -190,920 H-110 C-90,600 -110,300 -60,80Z', B, .55], ['M200,200 C240,400 220,700 250,920 H380 V200Z', '#57546a', .5]] });
        st(g, `M-60,300 C-80,500 -70,700 -110,900 M70,320 C90,520 70,700 120,900 M0,340 V900`, 6, C.kutte2); fl(g, 'M-330,470 Q0,560 330,470 L334,520 Q0,612 -334,520Z', '#6b4a2e', { ra: [['M-340,460 H-60 V620 H-340Z', B, .6]], w: 7 }); st(g, 'M40,560 C52,640 44,700 56,780 M64,556 C84,640 78,700 92,760', 12, '#6b4a2e');
        // hetta ligger rundt halsen
        fl(g, 'M-196,150 C-190,60 -130,40 0,40 C130,40 190,60 196,150 C150,236 -150,236 -196,150Z', C.kutte, { ra: [['M-200,40 H-60 C-120,120 -80,200 0,240 H-200Z', B, .9]], sk: 'M-110,60 H110 C110,150 60,186 0,192 C-60,186 -110,150 -110,60Z' }); fl(g, 'M-58,90 H58 V150 Q0,196 -58,150Z', C.hud2, { ra: [['M-60,90 H60 V200 H-60Z', B, .5]], w: 0 });
        const hud = { hud: C.hud, blunk: o.blunk, blikk: o.blikk, sint: o.sint ?? 1, bryn: o.bryn ?? 0, oye: o.oye ?? 1, munn: o.munn ?? 'sur', aapen: o.aapen, lokk: o.lokk, brynW: 19, brynfarge: '#2b1c14', bredde: 1.06,
            bak: (q) => { fl(q, 'M-140,-20 C-160,-120 -110,-170 0,-172 C110,-170 160,-120 140,-20 C134,20 120,30 110,20 H-110 C-120,30 -134,20 -140,-20Z', '#3b261a', { ra: [['M60,-180 H160 V40 H100Z', '#7b5236', .5]] }); },
            foran: (q) => { // tonsuren: en krans av hår rundt en barbert isse
                fl(q, 'M-104,-86 C-96,-170 96,-170 104,-86 C60,-104 -60,-104 -104,-86Z', C.hud, { ra: [['M-110,-170 H-40 V-80 H-110Z', C.hud2, .8]], w: 0 }); let d = 'M-126,-20 C-138,-70 -128,-104 -108,-118 '; for (let i = 0; i <= 12; i++) d += `L${-108 + i * 18},${-104 - 16 * Math.sin(i / 12 * Math.PI) + (i % 2 ? 15 : -2)} `; d += 'C128,-104 138,-70 126,-20 L108,-30 C106,-52 100,-66 92,-76 C40,-92 -40,-92 -92,-76 C-100,-66 -106,-52 -108,-30Z'; fl(q, d, '#3b261a', { w: 7 }); st(q, 'M-40,122 q12,8 24,2 M20,124 q10,4 20,-4', 5, C.hud2); if (o.spiker) { st(q, 'M8,98 L92,118', 13); st(q, 'M12,99 L88,117', 6, '#aebcc0'); st(q, 'M96,106 L88,130', 13); } } };
        ved(g, 0, 0 + (o.nikk ?? 0) * 30, 1, (o.nikk ?? 0) * .06 + (o.svai ?? 0), (q) => hode(q, hud)); o.hender?.(g);
    });
}
/** Vid erme fra skulder til hånd. */
export function erme(g, sx, sy, hx, hy, k = 1) { const mx = (sx + hx) / 2 + k * 70, my = Math.max(sy, hy) + 90; fl(g, `M${sx - k * 74},${sy + 30} C${sx + k * 40},${sy - 40} ${mx + k * 30},${my - 190} ${hx + k * 34},${hy + 24} L${hx + k * 70},${hy + 168} C${mx},${my + 80} ${sx - k * 60},${sy + 280} ${sx - k * 110},${sy + 210}Z`, C.kutte, { ra: [[`M${sx - k * 140},${sy + 130} L${hx + k * 80},${hy + 100} V${my + 400} H${sx - k * 140}Z`, B, .9]] }); }
export function hammer(g, x, y, r) { ved(g, x, y, 1, r, (q) => { fl(q, boks(-15, -210, 30, 300, 9), '#a9703c', { ra: [[boks(-15, -210, 13, 300), '#5a3216', .9]] }); fl(q, 'M-88,-262 H58 Q98,-262 112,-224 H64 V-196 H-88Z', '#8b9ba0', { ra: [['M-90,-222 H110 V-190 H-90Z', '#38474d', .95]] }); }); }
/** Papiret med tesene. u: hvor mye som er vist. */
export function papir(g, x, y, s, r, t, vis = 1) { ved(g, x, y, s, r, (q) => { fl(q, 'M-250,-330 L252,-324 L246,330 L-254,334Z', C.papir, { ra: [['M-260,220 H260 V340 H-260Z', '#cfa569', .45], ['M-260,-340 H-215 V340 H-260Z', '#cfa569', .45]] });
    q.textAlign = 'center'; q.fillStyle = B; q.font = '190px Anton'; q.fillText('95', 0, -120); q.font = '66px Anton'; q.letterSpacing = '10px'; q.fillText('TESER', 5, -42); q.letterSpacing = '0px';
    for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const w = 190 - til(i + k * 20) * 46; if (k === 1 && i > 2) break; st(q, `M${k ? 24 : -214},${8 + i * 34} h${w}`, 7, '#5b4a3a'); }
    // et avlatsbrev og en mynt med strek over
    ved(q, 122, 214, 1, 0, (z) => { fl(z, ell(0, 0, 74), C.gull, { ra: [['M-80,-80 H-10 V80 H-80Z', '#b9711f', .8]], w: 8 }); st(z, ell(0, 0, 54), 5); st(z, 'M0,-34 V34 M-24,-12 H24', 11); const u = kl((vis - .5) * 2); if (u > 0) st(z, `M-88,-88 L${-88 + 176 * u},${-88 + 176 * u}`, 21, C.rod); }); }); }

// ---------- folk på torget ----------
export const FOLK = [
    { drakt: C.rod, dr2: '#7c2015', lue: 'baret', luf: C.turkis2, haar: '#6b4326', briller: 1, bryn: .4, hud: C.hud },              // 0 den lærde
    { drakt: C.papir, dr2: '#c79d62', lue: 'baker', luf: '#fffaf0', haar: '#2b1c14', bart: 1, bredde: 1.16 },                       // 1 bakeren
    { drakt: C.turkis, dr2: C.turkis2, lue: 'skaut', luf: '#fffaf0', kinn: 1 },                                                      // 2 kona
    { drakt: C.sol, dr2: '#a85a17', lue: 'strut', luf: C.rod, haar: '#d9973d', liten: .72 },                                         // 3 ungen
    { drakt: '#7a5a8a', dr2: '#46305a', lue: 'baret', luf: '#c8402a', haar: '#8d8478', skjegg: '#b9b0a0' },                         // 4 gammel mann
    { drakt: '#6f8a4a', dr2: '#3d5227', lue: 'straa', luf: C.sand, haar: '#a5602c', skjegg: '#a5602c' },                            // 5 bonden
];
export function person(g, i, o = {}) {
    const f = FOLK[i], s = f.liten ?? 1; ved(g, 0, (1 - s) * 420, s, o.svai ?? 0, () => {
        fl(g, 'M-90,110 C-210,130 -256,220 -270,420 L-290,900 H290 L270,420 C256,220 210,130 90,110Z', f.drakt, { ra: [['M-300,100 H-110 C-150,300 -130,600 -170,920 H-300Z', f.dr2, 1], ['M-110,100 C-150,300 -130,600 -170,920 H-90 C-70,600 -90,300 -50,100Z', f.dr2, .6]] }); st(g, 'M0,190 V900', 6); fl(g, 'M-52,90 H52 V150 Q0,190 -52,150Z', C.hud2, { w: 7 }); if (f.lue === 'skaut') fl(g, 'M-150,60 C-170,200 -90,260 0,262 C90,260 170,200 150,60Z', f.luf, { ra: [['M-170,60 H-60 V270 H-170Z', '#b9a58a', .8]] });
        if (i === 0) for (const k of [-1, 1]) fl(g, `M${k * 60},112 L${k * 150},130 L${k * 96},420 L${k * 20},900 H${k * 2} V200Z`, '#5a3a24', { ra: [['M-160,100 H0 V900 H-160Z', B, .6]] });
        ved(g, 0, (o.nikk ?? 0) * 26, 1, (o.nikk ?? 0) * .08, (q) => hode(q, { ...o, bredde: f.bredde ?? 1, munn: o.munn ?? 'strek', bryn: (o.bryn ?? 0) + (f.bryn ?? 0), brynfarge: f.haar, 
            bak: (z) => { if (f.haar && f.lue !== 'baker') fl(z, 'M-132,-60 C-150,40 -150,80 -128,104 H128 C150,80 150,40 132,-60Z', f.haar, { ra: [['M-160,-60 H-60 V110 H-160Z', B, .6]] }); if (f.lue === 'skaut') fl(z, 'M-142,90 C-176,-60 -120,-180 0,-184 C120,-180 176,-60 142,90Z', f.luf, { ra: [['M-180,-180 H-70 V100 H-180Z', '#b9a58a', .8]] }); if (f.lue === 'straa') fl(z, ell(0, -86, 230, 44), f.luf, { ra: [['M-240,-90 H240 V-30 H-240Z', '#8a5f28', .8]] }); },
            foran: (z) => {
                if (f.skjegg) { fl(z, 'M-112,20 C-112,130 -60,214 0,222 C60,214 112,130 112,20 C92,74 60,74 40,74 H-40 C-60,74 -92,74 -112,20Z', f.skjegg, { ra: [['M-120,20 H-30 L0,230 H-120Z', B, .45]] }); if (o.munn === 'aapen') fl(z, ell(0, 104, 28, 8 + 20 * (o.aapen ?? .6)), '#5a1a1c', { w: 6 }); else st(z, 'M-26,104 H26', 8); }
                if (f.bart) fl(z, 'M0,66 C-30,58 -66,70 -84,96 C-50,104 -20,96 0,84 C20,96 50,104 84,96 C66,70 30,58 0,66Z', f.haar, { w: 5 });
                if (f.briller) { for (const k of [-1, 1]) st(z, ell(k * 46, -12, 38), 8, '#7a4a1c'); st(z, 'M-8,-16 Q0,-26 8,-16', 8, '#7a4a1c'); }
                if (f.lue === 'baret') fl(z, 'M-172,-92 C-190,-150 -100,-206 10,-204 C120,-204 190,-150 172,-96 C120,-70 80,-96 0,-92 C-80,-96 -120,-66 -172,-92Z', f.luf, { ra: [['M-190,-200 H-50 V-60 H-190Z', B, .7]] });
                if (f.lue === 'baker') fl(z, 'M-116,-78 C-124,-150 -70,-180 0,-180 C70,-180 124,-150 116,-78 Q0,-108 -116,-78Z', f.luf, { ra: [['M-130,-190 H-40 V-70 H-130Z', '#b9a58a', .8]] });
                if (f.lue === 'skaut') fl(z, 'M-122,20 C-126,-90 -70,-128 0,-130 C70,-128 126,-90 122,20 L136,20 C150,-120 90,-176 0,-178 C-90,-176 -150,-120 -136,20Z', f.luf, { w: 7 });
                if (f.lue === 'strut') fl(z, 'M-120,-66 C-130,-160 -40,-190 20,-250 C40,-270 90,-262 96,-230 C60,-240 90,-170 118,-66 Q0,-104 -120,-66Z', f.luf, { ra: [['M-130,-260 H-20 V-60 H-130Z', '#6d1b10', .9]] });
                if (f.lue === 'straa') { fl(z, 'M-110,-86 C-110,-190 110,-190 110,-86Z', f.luf, { ra: [['M-120,-200 H-30 V-80 H-120Z', '#8a5f28', .8]] }); fl(z, 'M-226,-84 Q0,-34 226,-84 Q0,-60 -226,-84Z', f.luf); }
            } })); o.hender?.(g, f); });
}
/** Et trykt blad, holdt med to hender. */
export function blad(g, x, y, s, r, f, hud = C.hud) { ved(g, x, y, s, r, (q) => { for (const k of [-1, 1]) st(q, `M${k * 250},120 Q${k * 240},60 ${k * 150},20`, 92); for (const k of [-1, 1]) st(q, `M${k * 250},120 Q${k * 240},60 ${k * 150},20`, 76, f); fl(q, 'M-140,-170 L140,-166 L136,120 L-138,116Z', C.papir, { ra: [['M-150,40 H150 V130 H-150Z', '#cfa569', .4]] }); q.fillStyle = B; q.font = '96px Anton'; q.textAlign = 'center'; q.fillText('95', 0, -72); for (let i = 0; i < 5; i++) st(q, `M-108,${-42 + i * 30} h${216 - til(i + x) * 60}`, 6, '#5b4a3a'); for (const k of [-1, 1]) haand(q, k * 142, 26, k * .3, .8, C.hud, C.hud2, k); }); }

// ---------- dua ----------
/** Liten due på trappa, i profil mot høyre. */
export function due(g, x, y, s, t, o = {}) { const n = o.nikk ?? 0; ved(g, x, y, [s * (o.snu ? -1 : 1), s], 0, (q) => { st(q, `M-12,-4 V-40 M16,-4 V-40 M-12,-4 h16 M16,-4 h16`, 7, C.rod); fl(q, 'M-130,-64 C-90,-70 -80,-120 -20,-130 C40,-138 74,-110 70,-70 C60,-26 -20,-20 -60,-40Z', '#8fa3ad', { ra: [['M-140,-60 H80 V0 H-140Z', '#44596a', .8]], w: 7 }); st(q, 'M-70,-62 C-30,-50 10,-60 24,-92 M-56,-74 l40,-6 M-46,-56 l40,-4', 6); ved(q, 14 * n, 0, 1, 0, (z) => { fl(z, 'M30,-100 C34,-150 40,-186 74,-190 C104,-190 108,-160 98,-140 C92,-110 84,-90 66,-76Z', '#5f8f8a', { ra: [['M20,-110 H100 V-70 H20Z', '#7b4a7c', .8]], w: 7 }); fl(z, 'M100,-172 L132,-160 L102,-152Z', '#d9a23c', { w: 6 }); fl(z, ell(80, -168, 8), C.sol, { w: 5 }); }); }); }
/** Dua rett i linsa. u: 0-1 hvor mye hun dekker. */
export function dueNaer(g, t, u, o = {}) {
    const fl_ = sin(t * 26) * (o.flaks ?? 0); ved(g, 960, 540 + 1250 * (1 - u), 1, .03 * sin(t * 2.2), (q) => {
        for (const k of [-1, 1]) ved(q, k * 420, -60, [k, 1], fl_ * .5 - .1, (z) => { fl(z, 'M-60,-200 C200,-460 620,-520 900,-420 C860,-330 900,-300 840,-240 C870,-190 820,-140 770,-120 C790,-50 720,0 660,0 C660,70 560,110 480,90 C300,220 60,200 -60,160Z', '#8fa3ad', { ra: [['M-60,0 C300,60 600,-40 900,-200 V300 H-60Z', '#44596a', .9]] }); st(z, 'M840,-240 C600,-160 400,-140 200,-160 M770,-120 C560,-50 400,-40 200,-60 M660,0 C500,60 380,60 220,30', 9); });
        fl(q, 'M-560,1000 C-640,300 -420,-60 -270,-260 C-200,-420 200,-420 270,-260 C420,-60 640,300 560,1000Z', '#9fb2ba', { ra: [['M-660,1000 C-640,300 -420,-60 -270,-260 H-120 C-330,100 -380,500 -300,1000Z', '#44596a', .9], ['M-120,-260 C-330,100 -380,500 -300,1000 H-140 C-220,500 -180,100 0,-260Z', '#44596a', .45]] });
        for (let r = 0; r < 5; r++) for (let i = -4; i <= 4; i++) { const x = i * 104 + (r % 2) * 52, y = 60 + r * 92; if (Math.abs(x) < 300 + r * 44) st(q, `M${x - 40},${y} q40,46 80,0`, 7, '#5b7180'); }
        fl(q, 'M-300,-170 C-330,-10 -160,60 0,64 C160,60 330,-10 300,-170Z', '#5f8f8a', { ra: [['M-330,-100 C-160,20 160,20 330,-100 V80 H-330Z', '#7b4a7c', .95], ['M-330,-200 H-120 V80 H-330Z', B, .4]] });
        const hx = 26 * sin(t * 3.1) * (1 - (o.flaks ?? 0)), v = o.vri ?? 0; ved(q, hx, -250, 1.08, v * .22, (z) => { fl(z, 'M-262,60 C-300,-150 -180,-270 0,-272 C180,-270 300,-150 262,60 C220,170 -220,170 -262,60Z', '#8fa3ad', { ra: [['M-300,-280 H-150 C-230,-60 -170,100 -60,170 H-300Z', '#44596a', .95]] });
            for (const k of [-1, 1]) { const x = k * 186, b = o.blunk ?? 0; fl(z, ell(x, -40, 82, 86), '#cfd9dc', { w: 8 }); fl(z, ell(x, -40, 62, 66 * (1 - b) + 2), C.sol, { w: 9, ra: [[ell(x, -20, 60, 40), C.rod, .7]], inni: (y) => { y.fillStyle = B; y.fill(ell(x - k * 14 + v * 14, -40, 31)); y.fillStyle = '#fff'; y.fill(ell(x - k * 14 + v * 14 + 12, -54, 9)); } }); }
            fl(z, 'M-64,-6 C-50,-50 50,-50 64,-6 C54,60 24,140 0,190 C-24,140 -54,60 -64,-6Z', '#e2b04a', { ra: [['M-70,-60 H-6 V200 H-70Z', '#8a5a18', .9]] }); st(z, 'M-46,40 Q0,70 46,40', 7); fl(z, 'M-60,-8 C-60,-60 -4,-60 0,-20 C4,-60 60,-60 60,-8 C30,14 -30,14 -60,-8Z', '#fffaf0', { w: 8 }); }); });
}
