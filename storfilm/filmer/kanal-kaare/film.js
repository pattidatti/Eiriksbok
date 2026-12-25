// Grammatikk-gymmen, prøve: Kåre er en lakkert trefigur. Setninger er klosser på en vektstang.
// Figuren er bygd i 3D, men start() tar bilde av hver del bare én gang. Alt som rører seg, er flate bilder (stiler/dybde.js).
// Ordene står feil, og stanga tipper. Når verbet hopper på plass to, er den i balanse og går rett opp.
import * as K from '../../stiler/trelek.js'; import { Lag } from '../../stiler/dybde.js';
const { T, TAU, V, scene, klem, myk, bland, fjaer, lys, kamFra, net, gruppe, lakk, malt, kloss, kule, stav, dreid, ring, ror, ved, smelt, lerret } = K;
const f = new FontFace('Slab', 'url(/stiler/fonter/slab.woff2)'); document.fonts.add(await f.load());
const HUD = '#eeb48c', ROD = '#d23b2b', GUL = '#f0b52e', BLA = '#23508a', KREM = '#f6ead0', MORK = '#33211c';
const tekst = (g, s, x, y, px, c) => { g.font = `${px}px Slab`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };

// ---------- gymmen ----------
const sal = gruppe(scene);
for (let i = 0; i < 16; i++) net(kloss(0.98, 0.12, 9, 0.02), lakk(['#c98d52', '#d39a60', '#c0834a'][i % 3], 'ved'), sal, -7.5 + i, -0.06, 0);
for (let i = 0; i < 20; i++) { const x = -7.6 + i * 0.8; net(kloss(0.79, 3.6, 0.1, 0.02), lakk(i % 2 ? '#3f9a94' : '#459f98'), sal, x, 3.2, -2.6); net(kloss(0.79, 1.4, 0.14, 0.02), lakk(i % 2 ? '#f2e2bd' : '#eddbb2'), sal, x, 0.72, -2.58); }
net(kloss(17, 0.16, 0.24, 0.04), lakk(ROD), sal, 0, 1.46, -2.52); net(kloss(17, 0.22, 0.2, 0.04), lakk(ROD), sal, 0, 0.1, -2.5);
{ // ribbevegg, plakat, hylle, klokke og vimpler
    const r = gruppe(sal, -4.0, 0, -2.35), v = lakk('#d9a566', 'ved'); for (const x of [-0.8, 0.8]) net(kloss(0.13, 4.2, 0.3, 0.03), v, r, x, 2.1, 0); for (let y = 0.35; y < 4.1; y += 0.36) net(stav(0.045, 0.045, 1.6, 12), v, r, 0, y, 0.1).rotation.z = Math.PI / 2;
    const p = gruppe(sal, 3.1, 3.55, -2.48); net(kloss(1.5, 1.8, 0.08, 0.04), lakk(MORK), p); net(new T.PlaneGeometry(1.36, 1.66), malt(512, 620, (g, w, h) => { g.fillStyle = GUL; g.fillRect(0, 0, w, h); g.fillStyle = ROD; g.beginPath(); g.arc(w / 2, h * 0.4, w * 0.36, 0, TAU); g.fill(); tekst(g, '2', w / 2, h * 0.42, 300, KREM); tekst(g, 'VERBETS', w / 2, h * 0.79, 74, BLA); tekst(g, 'PLASS', w / 2, h * 0.91, 74, BLA); }), p, 0, 0, 0.05);
    const u = gruppe(sal, 0.0, 3.95, -2.48); net(stav(0.42, 0.42, 0.12, 36), lakk(ROD), u).rotation.x = Math.PI / 2; net(new T.CircleGeometry(0.35, 36), lakk(KREM), u, 0, 0, 0.07); for (const [a, l] of [[0.6, 0.24], [-1.1, 0.17]]) { const q = gruppe(u, 0, 0, 0.09, [0, 0, a]); net(kloss(0.04, l, 0.02, 0.01), lakk(MORK), q, 0, l / 2, 0); }
    const h = gruppe(sal, 4.6, 0, -2.1), kj = (x, y, s, c) => { const k = gruppe(h, x, y, 0); net(kule(0.24 * s), lakk(c), k, 0, 0.22 * s, 0); const b = net(ring(0.13 * s, 0.04 * s), lakk(c), k, 0, 0.5 * s, 0); b.scale.set(1.1, 1, 1); net(new T.CircleGeometry(0.13 * s, 24), lakk(KREM), k, 0, 0.23 * s, 0.243 * s); };
    for (const y of [0.55, 1.45]) net(kloss(2.3, 0.1, 0.7, 0.03), v, h, 0, y, 0); for (const x of [-1.1, 1.1]) net(kloss(0.12, 1.75, 0.6, 0.03), v, h, x, 0.87, 0); [[-0.7, 0.6, 1, ROD], [0, 0.6, 1.1, BLA], [0.72, 0.6, 0.95, GUL], [-0.65, 1.5, 0.8, GUL], [-0.05, 1.5, 0.75, ROD], [0.6, 1.5, 0.85, '#3f9a94']].forEach((k) => kj(...k));
    const b = net(kule(0.42), lakk('#a9552d', 'ved'), sal, -2.55, 0.42, -1.5); for (const a of [0, Math.PI / 2]) net(ring(0.422, 0.012, 40), lakk(MORK), b, 0, 0, 0, [0, a, 0.3]);
    net(kloss(3.7, 0.07, 2.1, 0.1), lakk(BLA), sal, 0, 0.05, 0.1); net(kloss(3.3, 0.02, 0.08, 0.01), lakk(KREM), sal, 0, 0.09, 0.95);
    for (let i = 0; i < 17; i++) { const x = -7 + i * 0.87, t = new T.Shape(); t.moveTo(-0.26, 0); t.lineTo(0.26, 0); t.lineTo(0, -0.46); net(K.plate(t, 0.04, 0.008), lakk([ROD, GUL, BLA, KREM][i % 4]), sal, x, 4.82 - 0.22 * Math.sin(((i % 8) / 8) * Math.PI), -2.2); }
}
smelt(sal);

// ---------- Kåre ----------
const DR = 0.52, PROFIL = [[0, -0.12], [0.27, -0.12], [0.3, -0.06], [0.29, 0.05], [0.32, 0.2], [0.42, 0.38], [DR, 0.55], [0.5, 0.68], [0.36, 0.79], [0.18, 0.85], [0, 0.86]];
const trikot = (() => { const g = new T.LatheGeometry(new T.SplineCurve(PROFIL.map((p) => new T.Vector2(...p))).getPoints(44).map((p) => new T.Vector2(Math.max(0, p.x), p.y)), 48); g.rotateY(Math.PI); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setY(i, (p.getY(i) + 0.12) / 0.98); g.scale(1, 1, 0.78); return { geo: g, mat: malt(1024, 512, (c, w, h) => { c.fillStyle = HUD; c.fillRect(0, 0, w, h); c.fillStyle = ROD; for (const m of [w / 2, 0, w]) { c.beginPath(); c.moveTo(m - 250, h); c.lineTo(m - 250, h * 0.5); c.bezierCurveTo(m - 170, h * 0.42, m - 150, h * 0.2, m - 140, 0); c.lineTo(m - 92, 0); c.bezierCurveTo(m - 88, h * 0.42, m + 88, h * 0.42, m + 92, 0); c.lineTo(m + 140, 0); c.bezierCurveTo(m + 150, h * 0.2, m + 170, h * 0.42, m + 250, h * 0.5); c.lineTo(m + 250, h); c.fill(); } c.fillRect(0, h * 0.52, w, h); c.fillStyle = KREM; c.beginPath(); c.arc(w / 2, h * 0.58, 58, 0, TAU); c.fill(); tekst(c, 'K', w / 2, h * 0.59, 86, ROD); c.fillStyle = GUL; c.fillRect(0, h * 0.82, w, h * 0.1); }, { ru: 0.4 }) }; })();
const isse = (g, m) => { net(ved(new T.SphereGeometry(K.HR * 1.04, 36, 20, 0, TAU, 0, 1.12)), m, g, 0, 0, -0.02).rotation.x = -0.42; const b = net(ring(K.HR * 0.985, 0.052, 44), lakk(KREM), g, 0, 0.15, 0.0); b.rotation.x = Math.PI / 2 - 0.16; b.scale.z = 1.5; };
const kaare = new K.Dukke({ hud: HUD, haar: MORK, kinn: '#e0604a', frisyre: isse, oye: 0.085, brynB: 0.085, oppl: 1024, nese: '#e09874' }, { trikot: { kropp: trikot, erme: lakk(HUD, 'glatt', 0.4), laar: lakk(ROD), legg: lakk(HUD, 'glatt', 0.4), sko: lakk(BLA), pynt: (k) => { for (const x of [-1, 1]) net(kule(0.2), lakk(HUD, 'glatt', 0.4), k, x * 0.47, 0.62, 0).scale.set(1, 1, 0.95); net(kloss(0.2, 0.13, 0.06, 0.03), lakk(KREM), k, 0, 0.0, 0.25); } } });
kaare.hode.scale.setScalar(0.86); kaare.hode.position.y = 1.16; const bart = gruppe(kaare.hode, 0, -0.135, K.HR * 0.93), bdel = [-1, 1].map((x) => { const g = gruppe(bart), m = lakk(MORK, 'malt', 0.35); const a = kule(1, 24, 16); a.scale(0.17, 0.085, 0.085); net(a, m, g, x * 0.13, -0.01, 0.0).rotation.z = -x * 0.3; net(ror([[x * 0.2, -0.05, 0.0], [x * 0.31, -0.07, -0.05], [x * 0.385, 0.0, -0.1], [x * 0.37, 0.075, -0.1], [x * 0.31, 0.07, -0.05]], 0.034, 24), m, g); return g; });
// egne armer: store overarmer og svettebånd
const HM = lakk(HUD, 'glatt', 0.4), overarm = gruppe(scene), underarm = gruppe(scene), neve = gruppe(scene);
{ const b = kule(1, 26, 18); b.scale(0.175, 0.32, 0.17); net(b, HM, overarm); net(ved(new T.CapsuleGeometry(0.115, 0.44, 8, 20)), HM, overarm); net(dreid([[0, -0.29], [0.1, -0.29], [0.135, -0.14], [0.125, 0.02], [0.09, 0.27], [0, 0.29]], 26), HM, underarm); net(stav(0.112, 0.112, 0.13, 24), lakk(KREM), underarm, 0, 0.2, 0); for (let i = 0; i < 4; i++) { const f = kule(1, 16, 12); f.scale(0.036, 0.085, 0.07); net(f, HM, neve, -0.09 + i * 0.06, 0, 0.05); } const h = kule(1, 18, 14); h.scale(0.13, 0.1, 0.07); net(h, HM, neve, 0, 0, -0.02); const t = kule(1, 14, 10); t.scale(0.085, 0.04, 0.05); net(t, HM, neve, -0.03, -0.075, 0.08); }
// ---------- stanga med ordene ----------
const stang = gruppe(scene); net(stav(0.05, 0.05, 5.6, 20), lakk('#c9ced2', 'glatt', 0.2), stang).rotation.z = Math.PI / 2; for (const x of [-2.82, 2.82]) net(kule(0.11), lakk(GUL), stang, x, 0, 0);
const ord = (s, w, h, c, tc, px) => { const g = gruppe(stang); net(kloss(w, h, 0.5, 0.13, 0.05), lakk(c), g); net(new T.PlaneGeometry(w * 0.86, h * 0.8), malt(Math.round(w * 430), Math.round(h * 400), (q, a, b) => { const k = new T.Color(c).multiplyScalar(1.14); q.fillStyle = '#' + k.getHexString(); q.fillRect(0, 0, a, b); tekst(q, s, a / 2, b * 0.53, px, tc); }), g, 0, 0, 0.254); return g; };
const IDAG = ord('I dag', 1.02, 0.78, GUL, BLA, 138), LOFTER = ord('løfter', 1.16, 0.98, ROD, KREM, 140), JEG = ord('jeg', 0.86, 0.78, GUL, BLA, 150), VEKTER = ord('vekter', 1.16, 0.78, GUL, BLA, 124);

export const SLUTT = 8; const DEL = {}; let ROMMET; const [ut, g] = lerret();
const LYS = { bak: '#000000', himmel: ['#f4f2ea', '#a06a42', 0.75], nokkel: ['#ffe9c8', 2.9], retning: [-5, 8, 9], miljo: 0.45, vig: 0 };
/** Tar bilde av det som er synlig, mot svart og mot grått. Forskjellen gir hvor gjennomsiktig hver piksel er. */
function knips(navn, vis, cx, cy, w, h, ax = 0, ay = 0) {
    for (const o of scene.children) if (!o.isLight && o !== K.nokkel.target) o.visible = false; vis(); const ppu = Math.min(330, 1040 / h, 1880 / w), fov = (2 * Math.atan(540 / ppu / 45) * 180) / Math.PI, P = [];
    for (const bak of ['#000000', '#7f7f7f']) { const c = K.bilde(0, () => { lys({ ...LYS, bak, sentrum: [cx, cy, 0], bredde: Math.max(w, h) }); K.kam([cx, cy + 1.6, 45], [cx, cy, 0], fov, { blender: 0 }); }, 0, 0, 8); P.push(c.getContext('2d').getImageData(0, 0, 1920, 1080).data); }
    const pw = Math.ceil(w * ppu), ph = Math.ceil(h * ppu), x0 = Math.round(960 - pw / 2), y0 = Math.round(540 - ph / 2), [c, q] = lerret(pw, ph), D = q.createImageData(pw, ph), gr = P[1][4 * (1920 * 4 + 4)] - P[0][4 * (1920 * 4 + 4)];
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const i = ((y + y0) * 1920 + x + x0) * 4, o = (y * pw + x) * 4; let a = 1 - (P[1][i + 1] - P[0][i + 1]) / gr; a = klem((a - 0.04) / 0.92); for (let n = 0; n < 3; n++) D.data[o + n] = a > 0 ? P[0][i + n] / Math.max(a, 0.25) : 0; D.data[o + 3] = a * 255; }
    q.putImageData(D, 0, 0); DEL[navn] = new Lag(c, pw / 2 + (ax - cx) * ppu, ph / 2 - (ay - cy) * ppu, ppu, { slor: 14 });
}
export function start() {
    for (const o of scene.children) if (!o.isLight && o !== K.nokkel.target) o.visible = false; sal.visible = true;
    { const c = K.bilde(0, () => { lys({ ...LYS, bak: '#2f6f6b', sentrum: [0, 1.8, -0.6], bredde: 6, vig: 0.42 }); kamFra([[0, 1.95, 9.3], [0, 1.88, 0], 29.5], [[0, 1.95, 9.3], [0, 1.88, 0], 29.5], 0); }, 0, 0, 12), [r, q] = lerret(); q.filter = 'blur(1.6px)'; q.drawImage(c, 0, 0); q.filter = 'none'; ROMMET = r; }
    const k = kaare, st = { p: [0, 0, 0], hofte: [0, 0.62, 0], fa: [0.26, 0.09, 0.05], fb: [-0.26, 0.09, 0.05], far: [0, 0.5, 0], fbr: [0, -0.5, 0], kne: [0.6, 0.1, 1] }, del = (hode, kropp, bein, b) => () => { k.still(st); k.hode.visible = hode || b; for (const o of k.hode.children) o.visible = o === bart ? b : hode; for (const o of k.kropp.children) if (o !== k.hode) o.visible = kropp && o !== k.ledd.a.h && o !== k.ledd.b.h && !o.isMesh; k.kropp.children.forEach((o) => { if (o.isMesh && o.geometry.parameters?.radiusTop === 0.1) o.visible = kropp; }); for (const o of Object.values(k.ledd)) o.laar.visible = o.legg.visible = o.sko.visible = bein; };
    knips('bein', del(false, false, true), 0, 0.35, 1.3, 0.9, 0, 0); knips('kropp', del(false, true, false), 0, 1.02, 1.6, 1.3, 0, 0.62);
    for (const [n, e] of Object.entries({ sint: { bryn: -0.9, blikk: [-0.6, -0.3], lukk: 0.1 }, sint2: { bryn: -0.9, blikk: [0.7, -0.3], lukk: 0.1 }, blunk: { bryn: -0.7, lukk: 1 }, glad: { bryn: 0.8, blikk: [0, 0.1] }, fryd: { bryn: 0.9, myse: 1 } })) { k.ansikt({ smil: 0, ...e }); knips(n, del(true, false, false), 0, 1.8, 1.05, 1.0, 0, 1.52); }
    bdel.forEach((b, i) => { bdel[1 - i].visible = false; b.visible = true; knips('bart' + i, () => { del(false, false, false, true)(); bdel[1 - i].visible = false; }, 0, 1.66, 1.0, 0.4, 0, 1.665); });
    for (const [n, o, w, h, y] of [['overarm', overarm, 0.5, 0.86, -0.25], ['underarm', underarm, 0.4, 0.76, -0.25], ['neve', neve, 0.36, 0.34, 0]]) knips(n, () => { o.visible = true; }, 0, 0, w, h, 0, y);
    const bare = (o) => () => { stang.visible = true; stang.children.forEach((c) => (c.visible = o ? c === o : !!c.isMesh)); }; knips('stang', bare(null), 0, 0, 5.9, 0.34); for (const [n, o] of Object.entries({ IDAG, LOFTER, JEG, VEKTER })) { o.position.set(0, 0, 0); knips(n, bare(o), 0, 0, 1.36, 1.2); }
}
const mellom = (a, b, u) => [bland(a[0], b[0], u), bland(a[1], b[1], u)];
export function tegn(t) {
    const zoom = bland(1, 1.045, myk(0, SLUTT, t)), S = 236 * bland(1, 1.03, myk(0, SLUTT, t)), X = (x) => 960 + x * S, Y = (y) => 926 - y * S, D = (n, x, y, o) => DEL[n].tegn(g, X(x), Y(y), S, o);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const bz = 1.02 + (zoom - 1) * 0.5; g.drawImage(ROMMET, 960 - 960 * bz + 14 * Math.sin(t * 0.4), 600 - 600 * bz, 1920 * bz, 1080 * bz); // rommet zoomer halvparten så mye som Kåre
    const loft = t > 4.15 ? fjaer((t - 4.15) * 1.25, 5, 1.0) : 0, dip = myk(3.75, 4.1, t) * (1 - myk(4.12, 4.35, t)), feil = 1 - myk(3.1, 3.6, t), tipp = feil * (0.15 - 0.035 * Math.sin(t * 5.2)), rist = feil * 0.012 * Math.sin(t * 43), smil = myk(3.5, 3.8, t);
    const hy = 0.62 - 0.12 * dip + 0.01 * Math.sin(t * 2.4), by = 1.32 + 1.06 * loft - 0.14 * dip + rist, lut = -0.04 * feil + 0.012 * Math.sin(t * 2.1), c = Math.cos(tipp), n = Math.sin(tipp), paa = (x, y = 0) => [x * c - y * n, by - x * n - y * c];
    const klosser = []; { const hopp = (navn, x0, x1, u, h) => { const s = Math.sin(klem(u) * Math.PI), x = bland(x0, x1, myk(0, 1, u)); klosser.push([navn, ...paa(x, -h * s), Math.sign(x1 - x0) * 0.35 * s, s]); }; klosser.push(['IDAG', ...paa(-2.08), 0, 0], ['VEKTER', ...paa(2.14), 0, 0]); hopp('LOFTER', 1.0, -0.94, klem((t - 2.72) / 0.95), 1.3); hopp('JEG', -0.95, 0.98, klem((t - 2.6) / 0.95), -0.72); }
    // skyggene først: stanga kaster skygge på veggen, Kåre på matta
    g.save(); g.fillStyle = 'rgba(8,16,44,.36)'; g.filter = 'blur(12px)'; g.beginPath(); g.ellipse(X(0.12), Y(0.03), 0.62 * S, 0.1 * S, 0, 0, TAU); g.fill(); g.restore();
    for (const [q, x, y, r] of klosser) { const l = DEL[q], u = S / l.k; g.save(); g.globalAlpha = 0.26; g.translate(X(x + 0.42), Y(y - 0.34)); g.rotate(tipp + r); g.scale(u, u); g.drawImage(l.sk, -l.ax - l.m, -l.ay - l.m, l.sk.width / l.q, l.sk.height / l.q); g.restore(); }
    D('bein', 0, 0, { sy: hy / 0.62, sk: null }); const V0 = [Math.sin(lut), Math.cos(lut)], fest = (x, y) => [x * V0[1] + y * V0[0], hy + y * V0[1] - x * V0[0]];
    const oppe = klem((by - 1.32) / 1.0), arm = [1, -1].map((x) => { const A = fest(x * 0.47, 0.62), M = paa(x * bland(0.42, 0.31, oppe), 0.02), v = bland(-1.15, 1.25, oppe); return { A, M, E: [A[0] + x * 0.47 * Math.cos(v), A[1] + 0.47 * Math.sin(v)] }; }); // albuen går i en bue utenom kroppen
    const lem = (navn, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; D(navn, a[0], a[1], { rot: Math.atan2(dx, dy), sy: klem(Math.hypot(dx, dy) / 0.5, 0.75, 1.35), sk: [0.05, 0.05, 0.3] }); };
    for (const a of arm) lem('overarm', a.A, a.E); D('kropp', 0, hy, { rot: lut, sk: null }); // brystet ligger foran skuldrene
    const h = fest(0, 0.9), vip = -0.1 * feil + 0.05 * Math.sin(t * 3) * smil + lut, p = t % 2.9, fjes = t > 5.0 && t < 6.6 ? 'fryd' : smil > 0.5 ? 'glad' : p < 0.12 && t > 1 ? 'blunk' : t < 1.2 ? 'sint' : 'sint2'; D(fjes, h[0], h[1] - 0.02 * dip, { rot: vip, sk: [0.02, 0.07, 0.35] });
    for (const i of [0, 1]) { const b = 0.16 * smil + 0.1 * smil * Math.sin(t * 9) * (1 - myk(5.4, 6.2, t)) - 0.12 * feil; D('bart' + i, h[0] + 0.145 * Math.sin(vip), h[1] + 0.145, { rot: vip + (i ? -1 : 1) * b, sk: [0.01, 0.03, 0.35] }); }
    for (const a of arm) lem('underarm', a.E, a.M); D('stang', 0, by, { rot: tipp, sk: [0.03, 0.09, 0.35] });
    const land = t > 3.65 ? Math.exp(-(t - 3.65) * 7) : 0; for (const [q, x, y, r, s] of klosser) D(q, x, y, { rot: tipp + r, sx: (1 + 0.1 * s) * (q === 'LOFTER' ? 1 + 0.12 * land : 1), sy: (1 + 0.1 * s) * (q === 'LOFTER' ? 1 - 0.16 * land : 1), sk: [0.07 + 0.1 * s, 0.09 + 0.14 * s, 0.32] });
    for (const a of arm) D('neve', a.M[0], a.M[1], { rot: tipp, sx: a.A[0] < 0 ? -1 : 1, sk: [0.02, 0.04, 0.4] });
    return ut;
}
