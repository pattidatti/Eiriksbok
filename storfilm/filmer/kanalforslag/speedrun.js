import { W, H, til } from '/stiler/vlogg.js';
// Samfunn speedrun: byggeklosser i skrå fugleperspektiv, som et modellspill. Ingen strek og ingen runde former. Zara er bygd av klosser som alt annet.
const lys = (f, k) => '#' + [1, 3, 5].map((i) => Math.round(Math.min(255, Math.max(0, parseInt(f.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
/** Liste med klosser [x, y, z, bredde, dybde, høyde, farge]. x går mot høyre ned, y mot venstre ned, z opp. */
function bygg(g, ox, oy, a, L, sorter = true) {
    const p = (x, y, z) => [ox + (x - y) * a, oy + (x + y) * a / 2 - z * a], flate = (P, f) => { g.fillStyle = g.strokeStyle = f; g.lineWidth = 1; g.beginPath(); P.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); g.stroke(); };
    if (sorter) L = [...L].sort((m, n) => m[0] + m[1] + m[2] * .01 - n[0] - n[1] - n[2] * .01);
    for (const [x, y, z, b, d, h, f] of L) { flate([p(x, y + d, z), p(x + b, y + d, z), p(x + b, y + d, z + h), p(x, y + d, z + h)], lys(f, .86)); flate([p(x + b, y, z), p(x + b, y + d, z), p(x + b, y + d, z + h), p(x + b, y, z + h)], lys(f, .64)); flate([p(x, y, z + h), p(x + b, y, z + h), p(x + b, y + d, z + h), p(x, y + d, z + h)], lys(f, 1.12)); }
}
/** ja: hvor mange som har stemt for. tid: sekunder på klokka. b: vugging. */
export function salen(g, t, { ja: antall = 85, tid = 134.7 } = {}) {
    const h = g.createLinearGradient(0, 0, 0, H); h.addColorStop(0, '#6fd6f2'); h.addColorStop(1, '#d8f6e6'); g.fillStyle = h; g.fillRect(0, 0, W, H);
    for (const [x, y, s] of [[180, 250, 15], [1690, 190, 13], [960, 1010, 18]]) bygg(g, x, y, s, [[0, 0, 0, 9, 4, 2, '#ffffff'], [2, 1, 2, 4, 3, 2, '#ffffff']], false);
    // salen: en øy av klosser. Bakveggene først, så gulv og folk.
    const ox = 790, oy = 300, a = 21; bygg(g, ox, oy, a, [[-1, -1, -5, 32, 32, 3, '#a8704a'], [-1, -1, -2, 32, 32, 2, '#6cc66a']], false);
    const rute = []; for (let x = 0; x < 30; x += 3) for (let y = 0; y < 30; y += 3) rute.push([x, y, 0, 3, 3, .3, (x + y) % 2 ? '#c8463e' : '#d65a4c']); bygg(g, ox, oy, a, rute);
    const vegg = []; for (let i = 0; i < 10; i++) { vegg.push([i * 3, -1, 0, 3, 1, 7, i % 2 ? '#f3dfae' : '#ead095'], [-1, i * 3, 0, 1, 3, 7, i % 2 ? '#f3dfae' : '#ead095']); if (i % 2) vegg.push([i * 3 + .6, 0, 2, 1.8, .2, 3.6, '#58b7e0'], [0, i * 3 + .6, 2, .2, 1.8, 3.6, '#58b7e0']); } bygg(g, ox, oy, a, vegg);
    // talerstolen, og 169 seter der 85 er grønne
    const S = []; [13, 18, 22, 26, 30, 30, 30].forEach((n, j) => { for (let i = 0; i < n; i++) { const v = (i / (n - 1)) * Math.PI * .5 * 1.0, r = 9 + j * 3.05; S.push([r * Math.cos(v) + .3, r * Math.sin(v) + .3, i / (n - 1)]); } });
    const rekke = [...S].sort((m, n) => n[2] - m[2]); rekke.forEach((s, i) => (s[3] = i < antall)); const folk = [[2.4, 2.4, .3, 3.4, 3.4, 2.4, '#8a5a36'], [3, 3, 2.7, 1.8, 1.8, 2, '#f2b233'], [3.2, 3.2, 4.7, 1.4, 1.4, 1.4, '#e8b088']];
    S.forEach(([x, y, , ja], i) => { const hud = ['#f0c09a', '#b9794e', '#7c4b30'][Math.floor(til(i + 2) * 3)]; folk.push([x, y, .3, 1.15, 1.15, 1.2, ja ? '#35c46b' : '#7a6be0'], [x + .12, y + .12, 1.5, .9, .9, .85, hud], [x + .08, y + .08, 2.35, 1, 1, .3, ['#2a2030', '#e0b04a', '#7a3f26', '#d8d2e4'][Math.floor(til(i + 9) * 4)]]); }); bygg(g, ox, oy, a, folk);
    // skilt
    const skilt = (x, y, b, d, c) => { g.fillStyle = lys(c, .6); g.fillRect(x + 12, y + 12, b, d); g.fillStyle = c; g.fillRect(x, y, b, d); }, ord = (s, x, y, px, c, m = 'left') => { g.font = `${px * .86}px Outfit`; g.textAlign = m; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
    skilt(50, 46, 560, 104, '#2b2140'); ord('NIVÅ 3: STORTINGET', 80, 100, 54, '#ffd84a'); skilt(1560, 46, 300, 104, '#ff4f79'); ord(`${String(Math.floor(tid / 60)).padStart(2, '0')}:${(tid % 60).toFixed(1).padStart(4, '0')}`, 1710, 102, 68, '#fff', 'center');
    skilt(50, 870, 600, 150, '#2b2140'); ord(antall >= 85 ? 'FLERTALL!' : 'STEMMER', 80, 920, 58, '#fff'); ord(`${antall} av 169`, 620, 920, 58, '#6ff09c', 'right'); g.fillStyle = '#51437a'; g.fillRect(80, 968, 540, 28); g.fillStyle = '#35c46b'; g.fillRect(80, 968, 540 * antall / 169, 28);
}
/** Den første tegningen av Zara, brukt i kanalforslag. Den nye figuren ligger i stiler/zara.js. */
export function speedrun(g, t, { b = 0, ...o } = {}) {
    salen(g, t, o);
    // Zara, stor og foran til høyre
    const zx = 1580, zy = 610 - b, z = 46, H1 = '#b9794e', HA = '#2b2140', GE = '#ff9d2e';
    bygg(g, zx, zy, z, [[-.8, -.8, -1, 5.6, 5.6, 1, '#ff4f79'], [.4, 1, 0, 1.2, 1.6, 2, '#34467c'], [2.2, 1, 0, 1.2, 1.6, 2, '#34467c'], [0, .8, 2, 3.8, 2, 2.6, GE], [-.9, 1, 2.2, .9, 1.4, 2.2, lys(GE, .9)], [3.8, 1, 2.2, .9, 1.4, 2.2, lys(GE, .9)], [-.7, 2.4, 2.4, .7, 1.7, .7, H1], [3.8, 2.4, 2.4, .7, 1.7, .7, H1], [-.2, 3.4, 2.3, 4.2, .8, 1.1, '#f4f4fa'],
        [-.5, -.2, 4.6, 4.8, 3.2, 3.6, HA], [-.1, .3, 4.6, 4, 3, 3.6, H1], [-.5, -.2, 7.9, 4.8, 3.7, .9, HA], [-.5, 2.6, 6.9, .8, .9, 1.2, HA], [-.9, .8, 8.8, 5.6, 1, .5, '#ff4f79'], [4.1, .6, 5.6, .7, 1.5, 2, '#ff4f79'], [4.2, .8, 7.6, .5, 1, 1.3, '#ff4f79']], false);
    // ansiktet males rett på klossen: firkanter, ikke tegneserieøyne
    g.save(); g.setTransform(z, z / 2, 0, z, zx + (-.1 - 3.3) * z, zy + (-.1 + 3.3) * z / 2 - 7.9 * z); const f = (x, y, b, d, c) => { g.fillStyle = c; g.fillRect(x, y, b, d); }; f(.75, 1.05, .8, .85, '#fff'); f(2.45, 1.05, .8, .85, '#fff'); f(.75, 1.2, .45, .7, '#2b2140'); f(2.45, 1.2, .45, .7, '#2b2140'); f(.65, .62, 1, .2, HA); f(2.35, .5, 1, .2, HA); f(1.1, 2.35, 1.8, .62, '#6d1f35'); f(1.1, 2.35, 1.8, .24, '#fff'); f(.2, 2, .5, .3, '#e0705a'); f(3.3, 2, .5, .3, '#e0705a'); g.restore();
    g.save(); g.setTransform(z, z / 2, 0, z, zx + (-.2 - 4.2) * z, zy + (-.2 + 4.2) * z / 2 - 3.4 * z); f(.5, .4, .25, .65, '#2b2140'); f(.3, .6, .65, .25, '#2b2140'); f(3, .35, .32, .32, '#ff4f79'); f(3.45, .6, .32, .32, '#35c46b'); g.restore();
}
