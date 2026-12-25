// Kåre på Grammatikk-gymmen: figuren, gymmen og ordklossene. Alt er bygd i 3D (trelek.js), men bygg() tar bilde av hver del bare én gang.
// Etterpå er filmen flate bilder (dybde.js). Ansiktet males oppå hodet, så han kan snakke, blunke, se rundt seg og snu på hodet.
//   await bygg({ ord: [['I dag'], ['løfter', 1], ...] })   ordene klossene trenger, 1 = verb (rød kloss)
//   tre rom ligger side om side: BJELLE (til venstre), SAL (midten) og BENK (til høyre). Stolpene skjuler skjøtene.
//   X(x), Y(y): fra rommets mål til piksler i panoramaet. Kåre er rundt 2,2 høy, og gulvet er y = 0.
import * as K from './trelek.js'; import { Lag } from './dybde.js';
const { T, TAU, scene, klem, myk, bland, lys, kamFra, net, gruppe, lakk, malt, kloss, kule, stav, dreid, ring, ror, ved, smelt, lerret } = K;
export { klem, myk, bland, lerret, TAU };
{ const f = new FontFace('Slab', 'url(/stiler/fonter/slab.woff2)'); document.fonts.add(await f.load()); }
export const HUD = '#eeb48c', ROD = '#d23b2b', GUL = '#f0b52e', BLA = '#23508a', KREM = '#f6ead0', MORK = '#33211c', GRONN = '#3f9a94', MESSING = '#d9a637';
export const S = 236, X = (x) => 960 + x * S, Y = (y) => 926 - y * S, BREDDE = 1920 / S;
export const tekst = (g, s, x, y, px, c) => { g.font = `${px}px Slab`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };

// ---------- rommene ----------
const v0 = () => lakk('#d9a566', 'ved');
function skall() { // gulv, panel, lister og vimpler: likt i alle rommene
    const s = gruppe(scene);
    for (let i = 0; i < 16; i++) net(kloss(0.98, 0.12, 9, 0.02), lakk(['#c98d52', '#d39a60', '#c0834a'][i % 3], 'ved'), s, -7.5 + i, -0.06, 0);
    for (let i = 0; i < 20; i++) { const x = -7.6 + i * 0.8; net(kloss(0.79, 3.6, 0.1, 0.02), lakk(i % 2 ? GRONN : '#459f98'), s, x, 3.2, -2.6); net(kloss(0.79, 1.4, 0.14, 0.02), lakk(i % 2 ? '#f2e2bd' : '#eddbb2'), s, x, 0.72, -2.58); }
    net(kloss(17, 0.16, 0.24, 0.04), lakk(ROD), s, 0, 1.46, -2.52); net(kloss(17, 0.22, 0.2, 0.04), lakk(ROD), s, 0, 0.1, -2.5);
    for (let i = 0; i < 17; i++) { const x = -7 + i * 0.87, t = new T.Shape(); t.moveTo(-0.26, 0); t.lineTo(0.26, 0); t.lineTo(0, -0.46); net(K.plate(t, 0.04, 0.008), lakk([ROD, GUL, BLA, KREM][i % 4]), s, x, 4.82 - 0.22 * Math.sin(((i % 8) / 8) * Math.PI), -2.2); }
    return s;
}
const plakat = (s, x, y, w, h, tegn, farge = MORK) => { const p = gruppe(s, x, y, -2.48); net(kloss(w + 0.14, h + 0.14, 0.08, 0.04), lakk(farge), p); net(new T.PlaneGeometry(w, h), malt(Math.round(w * 376), Math.round(h * 376), tegn), p, 0, 0, 0.05); return p; };
const kjele = (far, x, y, s, c) => { const k = gruppe(far, x, y, 0); net(kule(0.24 * s), lakk(c), k, 0, 0.22 * s, 0); net(ring(0.13 * s, 0.04 * s), lakk(c), k, 0, 0.5 * s, 0).scale.set(1.1, 1, 1); net(new T.CircleGeometry(0.13 * s, 24), lakk(KREM), k, 0, 0.23 * s, 0.243 * s); };
function sal() {
    const s = skall(), r = gruppe(s, -3.3, 0, -2.35), v = v0(); for (const x of [-0.8, 0.8]) net(kloss(0.13, 4.2, 0.3, 0.03), v, r, x, 2.1, 0); for (let y = 0.35; y < 4.1; y += 0.36) net(stav(0.045, 0.045, 1.6, 12), v, r, 0, y, 0.1).rotation.z = Math.PI / 2;
    plakat(s, 3.1, 3.4, 1.36, 1.66, (g, w, h) => { g.fillStyle = GUL; g.fillRect(0, 0, w, h); g.fillStyle = ROD; g.beginPath(); g.arc(w / 2, h * 0.4, w * 0.36, 0, TAU); g.fill(); tekst(g, '2', w / 2, h * 0.42, 300, KREM); tekst(g, 'VERBETS', w / 2, h * 0.79, 74, BLA); tekst(g, 'PLASS', w / 2, h * 0.91, 74, BLA); });
    // tellertavla: tallet males av teller()
    const u = gruppe(s, 0, 4.1, -2.0); net(kloss(1.2, 1.2, 0.12, 0.1), lakk(ROD), u); net(kloss(0.98, 0.98, 0.06, 0.05), lakk(MORK), u, 0, 0, 0.07); for (const x of [-0.4, 0.4]) net(stav(0.02, 0.02, 1.2, 8), lakk(MORK), u, x, 1.1, 0);
    const h = gruppe(s, 3.55, 0, -2.1); for (const y of [0.55, 1.45]) net(kloss(2.3, 0.1, 0.7, 0.03), v, h, 0, y, 0); for (const x of [-1.1, 1.1]) net(kloss(0.12, 1.75, 0.6, 0.03), v, h, x, 0.87, 0); [[-0.7, 0.6, 1, ROD], [0, 0.6, 1.1, BLA], [0.72, 0.6, 0.95, GUL], [-0.65, 1.5, 0.8, GUL], [-0.05, 1.5, 0.75, ROD], [0.6, 1.5, 0.85, GRONN]].forEach((k) => kjele(h, ...k));
    net(kloss(5.2, 0.07, 2.1, 0.1), lakk(BLA), s, 0, 0.05, 0.1); net(kloss(4.8, 0.02, 0.08, 0.01), lakk(KREM), s, 0, 0.09, 0.95); return smelt(s);
}
function benk() { // garderoben: skap, knagger, vindu og benken der Lille Er sitter
    const s = skall(), v = v0();
    [ROD, GUL, BLA].forEach((c, i) => { const k = gruppe(s, -3.0 + i * 0.92, 0, -2.2); net(kloss(0.88, 3.3, 0.6, 0.05), lakk(c), k, 0, 1.7, 0); net(kloss(0.74, 3.05, 0.05, 0.04), lakk('#' + new T.Color(c).multiplyScalar(0.86).getHexString()), k, 0, 1.7, 0.31); for (let j = 0; j < 4; j++) net(kloss(0.42, 0.045, 0.04, 0.01), lakk(MORK), k, 0, 2.85 - j * 0.12, 0.34); net(kule(0.05), lakk(MESSING), k, 0.26, 1.7, 0.36); });
    { const u = gruppe(s, 1.1, 3.3, -2.5); net(new T.PlaneGeometry(1.9, 1.7), malt(700, 620, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#8fd0e6'); l.addColorStop(1, '#fff0c4'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (const [x, y, r] of [[170, 200, 60], [240, 180, 80], [320, 210, 60]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.fillStyle = '#6fae6a'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * 0.3, h * 0.6, w * 0.6, h * 0.82); g.quadraticCurveTo(w * 0.85, h * 0.66, w, h * 0.78); g.lineTo(w, h); g.fill(); }, { glo: 0.35, ren: 1 }), u, 0, 0, 0); for (const [w, h, x, y] of [[2.1, 0.13, 0, 0.88], [2.1, 0.13, 0, -0.88], [0.13, 1.8, -0.98, 0], [0.13, 1.8, 0.98, 0], [0.07, 1.7, 0, 0], [1.9, 0.07, 0, 0]]) net(kloss(w, h, 0.14, 0.02), lakk(KREM), u, x, y, 0.06); }
    { const h = gruppe(s, 3.35, 2.5, -2.42); net(kloss(1.7, 0.2, 0.1, 0.03), v, h); for (const x of [-0.6, 0, 0.6]) net(stav(0.035, 0.035, 0.26, 12), lakk(MESSING), h, x, 0, 0.15).rotation.x = Math.PI / 2; net(kloss(0.55, 1.0, 0.1, 0.1), lakk(KREM), h, -0.58, -0.5, 0.16); net(kloss(0.56, 0.1, 0.12, 0.02), lakk(ROD), h, -0.58, -0.8, 0.165); net(ring(0.2, 0.025), lakk(BLA), h, 0.6, -0.2, 0.2); }
    { const b = gruppe(s, 1.0, 0, -0.7); net(kloss(3.4, 0.14, 0.75, 0.05), v, b, 0, 0.72, 0); for (const x of [-1.4, 1.4]) { net(kloss(0.16, 0.66, 0.6, 0.03), v, b, x, 0.35, 0); } net(kloss(2.8, 0.1, 0.1, 0.02), v, b, 0, 0.3, 0); }
    return smelt(s);
}
function bjelle() { // hjørnet med bjella: pokalhylle, diplom og braketten bjella henger i
    const s = skall(), v = v0();
    { const h = gruppe(s, -2.35, 2.35, -2.2); net(kloss(2.3, 0.1, 0.6, 0.03), v, h); for (const x of [-0.8, 0.8]) net(kloss(0.08, 0.35, 0.4, 0.02), v, h, x, -0.2, -0.05); for (const [x, q, c] of [[-0.7, 1, MESSING], [0, 1.25, '#c9ced2'], [0.7, 0.9, MESSING]]) { const p = gruppe(h, x, 0.05, 0); p.scale.setScalar(q); net(kloss(0.34, 0.14, 0.3, 0.02), lakk(MORK), p, 0, 0.07, 0); net(dreid([[0, 0.14], [0.13, 0.14], [0.05, 0.22], [0.05, 0.32], [0.2, 0.44], [0.24, 0.72], [0.2, 0.72], [0.0, 0.5]], 28), lakk(c, 'glatt', 0.22), p); for (const k of [-1, 1]) net(ring(0.1, 0.024, 20), lakk(c, 'glatt', 0.22), p, k * 0.27, 0.57, 0); } }
    plakat(s, 2.7, 3.2, 1.5, 1.1, (g, w, h) => { g.fillStyle = KREM; g.fillRect(0, 0, w, h); g.strokeStyle = BLA; g.lineWidth = 10; g.strokeRect(26, 26, w - 52, h - 52); tekst(g, 'DIPLOM', w / 2, h * 0.3, 88, ROD); tekst(g, 'for god bart', w / 2, h * 0.56, 56, BLA); g.fillStyle = GUL; g.beginPath(); g.arc(w / 2, h * 0.79, 34, 0, TAU); g.fill(); }, '#a9552d');
    { const b = gruppe(s, 0.3, 4.1, -1.6); net(kloss(0.34, 0.5, 0.12, 0.04), lakk(MORK), b, 0, 0.1, -0.85); net(kloss(0.14, 0.14, 1.7, 0.03), lakk(MORK), b, 0, 0.2, 0); }
    { const m = gruppe(s, 2.9, 0, -1.7); for (let i = 0; i < 4; i++) net(kloss(1.8 - i * 0.06, 0.24, 1.0, 0.1), lakk([BLA, ROD, GUL, GRONN][i]), m, (i % 2) * 0.05, 0.14 + i * 0.25, 0); kjele(s, -3.2, 0, 1.1, BLA); s.children.at(-1).position.z = -1.4; kjele(s, -2.4, 0, 0.8, ROD); s.children.at(-1).position.z = -1.3; }
    return smelt(s);
}

// ---------- Kåre ----------
const DR = 0.52, PROFIL = [[0, -0.12], [0.27, -0.12], [0.3, -0.06], [0.29, 0.05], [0.32, 0.2], [0.42, 0.38], [DR, 0.55], [0.5, 0.68], [0.36, 0.79], [0.18, 0.85], [0, 0.86]];
const trikot = (() => { const g = new T.LatheGeometry(new T.SplineCurve(PROFIL.map((p) => new T.Vector2(...p))).getPoints(44).map((p) => new T.Vector2(Math.max(0, p.x), p.y)), 48); g.rotateY(Math.PI); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setY(i, (p.getY(i) + 0.12) / 0.98); g.scale(1, 1, 0.78); return { geo: g, mat: malt(1024, 512, (c, w, h) => { c.fillStyle = HUD; c.fillRect(0, 0, w, h); c.fillStyle = ROD; for (const m of [w / 2, 0, w]) { c.beginPath(); c.moveTo(m - 250, h); c.lineTo(m - 250, h * 0.5); c.bezierCurveTo(m - 170, h * 0.42, m - 150, h * 0.2, m - 140, 0); c.lineTo(m - 92, 0); c.bezierCurveTo(m - 88, h * 0.42, m + 88, h * 0.42, m + 92, 0); c.lineTo(m + 140, 0); c.bezierCurveTo(m + 150, h * 0.2, m + 170, h * 0.42, m + 250, h * 0.5); c.lineTo(m + 250, h); c.fill(); } c.fillRect(0, h * 0.52, w, h); c.fillStyle = KREM; c.beginPath(); c.arc(w / 2, h * 0.58, 58, 0, TAU); c.fill(); tekst(c, 'K', w / 2, h * 0.59, 86, ROD); c.fillStyle = GUL; c.fillRect(0, h * 0.82, w, h * 0.1); }, { ru: 0.4 }) }; })();
const isse = (g, m) => { net(ved(new T.SphereGeometry(K.HR * 1.04, 36, 20, 0, TAU, 0, 1.12)), m, g, 0, 0, -0.02).rotation.x = -0.42; const b = net(ring(K.HR * 0.985, 0.052, 44), lakk(KREM), g, 0, 0.15, 0.0); b.rotation.x = Math.PI / 2 - 0.16; b.scale.z = 1.5; };
const dukke = new K.Dukke({ hud: HUD, haar: MORK, kinn: '#e0604a', frisyre: isse, oppl: 512, nese: '#e09874' }, { trikot: { kropp: trikot, erme: lakk(HUD, 'glatt', 0.4), laar: lakk(ROD), legg: lakk(HUD, 'glatt', 0.4), sko: lakk(BLA), pynt: (k) => { for (const x of [-1, 1]) net(kule(0.2), lakk(HUD, 'glatt', 0.4), k, x * 0.47, 0.62, 0).scale.set(1, 1, 0.95); net(kloss(0.2, 0.13, 0.06, 0.03), lakk(KREM), k, 0, 0.0, 0.25); } } });
dukke.cg.setTransform(1, 0, 0, 1, 0, 0); dukke.cg.drawImage(dukke.v.bunn, 0, 0); dukke.tx.needsUpdate = true; // blankt hode: ansiktet males i 2D
dukke.hode.scale.setScalar(0.86); dukke.hode.position.y = 1.16;
const bart = gruppe(dukke.hode, 0, -0.135, K.HR * 0.93), bdel = [-1, 1].map((x) => { const g = gruppe(bart), m = lakk(MORK, 'malt', 0.35); const a = kule(1, 24, 16); a.scale(0.17, 0.085, 0.085); net(a, m, g, x * 0.13, -0.01, 0.0).rotation.z = -x * 0.3; net(ror([[x * 0.2, -0.05, 0.0], [x * 0.31, -0.07, -0.05], [x * 0.385, 0.0, -0.1], [x * 0.37, 0.075, -0.1], [x * 0.31, 0.07, -0.05]], 0.034, 24), m, g); net(kule(0.036), m, g, x * 0.31, 0.07, -0.05); return g; });
const HM = lakk(HUD, 'glatt', 0.4), overarm = gruppe(scene), underarm = gruppe(scene), neve = gruppe(scene), hand = gruppe(scene), albuen = gruppe(scene); net(kule(0.125), HM, albuen);
{ const b = kule(1, 26, 18); b.scale(0.175, 0.32, 0.17); net(b, HM, overarm); net(ved(new T.CapsuleGeometry(0.115, 0.44, 8, 20)), HM, overarm); net(dreid([[0, -0.29], [0.1, -0.29], [0.135, -0.14], [0.125, 0.02], [0.09, 0.27], [0, 0.29]], 26), HM, underarm); net(stav(0.112, 0.112, 0.13, 24), lakk(KREM), underarm, 0, 0.2, 0); for (let i = 0; i < 4; i++) { const f = kule(1, 16, 12); f.scale(0.036, 0.085, 0.07); net(f, HM, neve, -0.09 + i * 0.06, 0, 0.05); } const h = kule(1, 18, 14); h.scale(0.13, 0.1, 0.07); net(h, HM, neve, 0, 0, -0.02); const t = kule(1, 14, 10); t.scale(0.085, 0.04, 0.05); net(t, HM, neve, -0.03, -0.075, 0.08); }
{ const h = kule(1, 20, 16); h.scale(0.12, 0.125, 0.06); net(h, HM, hand); for (let i = 0; i < 4; i++) { const f = new T.CapsuleGeometry(0.034, 0.12, 6, 14); net(ved(f), HM, hand, -0.09 + i * 0.06, 0.16 - Math.abs(i - 1.5) * 0.015, 0, [0, 0, 0.14 - i * 0.09]); } net(ved(new T.CapsuleGeometry(0.036, 0.09, 6, 14)), HM, hand, 0.14, 0.03, 0.01, [0, 0, -0.75]); } // åpen hånd, fingrene opp
// ---------- stang, klosser og ting ----------
const stang = gruppe(scene); net(stav(0.05, 0.05, 5.6, 20), lakk('#c9ced2', 'glatt', 0.2), stang).rotation.z = Math.PI / 2; for (const x of [-2.82, 2.82]) net(kule(0.11), lakk(GUL), stang, x, 0, 0);
const maal = lerret(8, 8)[1], bred = (s, px) => { maal.font = `${px}px Slab`; return maal.measureText(s).width; };
export const ORD = {}; // bredden på hver kloss
function ordkloss(s, verb) {
    const h = verb ? 0.94 : 0.78, w = Math.max(0.8, bred(s, 100) / 100 * 0.3 + 0.26), c = verb ? ROD : GUL, g = gruppe(scene); ORD[s] = w;
    net(kloss(w, h, 0.5, 0.13, 0.05), lakk(c), g); net(new T.PlaneGeometry(w * 0.9, h * 0.8), malt(Math.round(w * 450), Math.round(h * 400), (q, a, b) => { q.fillStyle = '#' + new T.Color(c).multiplyScalar(1.14).getHexString(); q.fillRect(0, 0, a, b); tekst(q, s, a / 2, b * 0.52, 150, verb ? KREM : BLA); }), g, 0, 0, 0.254); return [g, w, h];
}
const merke = (n) => { const g = gruppe(scene), t = n === 2; net(stav(0.27, 0.27, 0.12, 40), lakk(t ? ROD : BLA), g).rotation.x = Math.PI / 2; net(ring(0.265, 0.03, 40), lakk(t ? GUL : KREM), g, 0, 0, 0.05); net(new T.CircleGeometry(0.22, 40), malt(256, 256, (q, a) => { q.fillStyle = '#' + new T.Color(t ? ROD : BLA).multiplyScalar(1.14).getHexString(); q.fillRect(0, 0, a, a); tekst(q, String(n), a / 2, a * 0.54, 190, KREM); }), g, 0, 0, 0.065); return g; };
/** Lille Er: et lite verb med øyne, sko og hender. Øynene males av er(). */
const erK = gruppe(scene); { net(kloss(0.74, 0.74, 0.42, 0.13, 0.05), lakk(ROD), erK, 0, 0.45, 0); net(new T.PlaneGeometry(0.6, 0.34), malt(300, 170, (q, a, b) => { q.fillStyle = '#' + new T.Color(ROD).multiplyScalar(1.14).getHexString(); q.fillRect(0, 0, a, b); tekst(q, 'er', a / 2, b * 0.42, 150, KREM); }), erK, 0, 0.28, 0.214); }
const erSko = gruppe(scene); { const f = kule(1, 20, 14); f.scale(0.13, 0.075, 0.12); net(f, lakk(BLA), erSko, 0, 0.05, 0.03); net(stav(0.045, 0.045, 0.14, 14), lakk(MORK), erSko, 0, 0.13, 0); }
const klokka = gruppe(scene); net(dreid([[0, 0.5], [0.07, 0.5], [0.09, 0.42], [0.24, 0.34], [0.3, 0.12], [0.33, -0.12], [0.46, -0.3], [0.47, -0.36], [0.4, -0.36], [0, -0.3]], 44), lakk(MESSING, 'glatt', 0.2), klokka); for (const [r, y] of [[0.318, -0.02], [0.45, -0.32]]) net(ring(r, 0.022, 44), lakk('#b98426', 'glatt', 0.25), klokka, 0, y, 0).rotation.x = Math.PI / 2; net(ring(0.08, 0.026, 20), lakk(MORK), klokka, 0, 0.56, 0);
const kolv = gruppe(scene); net(kule(0.1), lakk(MORK), kolv); net(stav(0.03, 0.03, 0.4, 10), lakk(MORK), kolv, 0, 0.2, 0);
const stolpe = gruppe(scene); net(kloss(0.62, 6.6, 0.5, 0.06), v0(), stolpe, 0, 2.4, 0); for (const y of [1.0, 3.4]) { net(kloss(0.68, 0.36, 0.56, 0.05), lakk(ROD), stolpe, 0, y, 0); net(kloss(0.69, 0.08, 0.57, 0.02), lakk(GUL), stolpe, 0, y, 0); }
const stativ = gruppe(scene); net(stav(0.05, 0.06, 1.2, 18), lakk(BLA), stativ, 0, 0.6, 0); net(kloss(0.6, 0.08, 0.5, 0.04), lakk(BLA), stativ, 0, 0.04, 0); { const y = net(ring(0.09, 0.035, 20), lakk(GUL), stativ, 0, 1.25, 0); y.scale.z = 2; }
const pute = gruppe(scene); net(kloss(1.0, 0.36, 0.5, 0.17, 0.12), lakk(KREM), pute); const teppe = gruppe(scene); { net(kloss(2.1, 0.86, 0.5, 0.2, 0.14), malt(1050, 430, (q, a, b) => { q.fillStyle = BLA; q.fillRect(0, 0, a, b); q.fillStyle = GUL; for (let i = 0; i < 6; i++) q.fillRect(i * 180 + 60, 0, 26, b); q.fillStyle = ROD; for (let i = 0; i < 3; i++) q.fillRect(0, i * 150 + 50, a, 18); }), teppe); }

// ---------- bildene ----------
// Delene bygges med en gang, i samme rekkefølge hver gang (årene i treet er tilfeldige, men like på alle maskinene). Bildet tas først når delen trengs.
const lat = () => { const klar = {}, lag = {}; return new Proxy(klar, { get: (_, n) => (klar[n] ??= lag[n]?.()), set: (_, n, v) => { typeof v === 'function' ? (lag[n] = v) : (klar[n] = v); return true; }, ownKeys: () => Object.keys(lag), getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) }); };
export const DEL = lat(), ROM = lat(); const LYS = { bak: '#000000', himmel: ['#f4f2ea', '#a06a42', 0.75], nokkel: ['#ffe9c8', 2.9], retning: [-5, 8, 9], miljo: 0.45, vig: 0 }, skjul = () => { for (const o of scene.children) if (!o.isLight && o !== K.nokkel.target) o.visible = false; };
// Bare den delen av bildet som skal brukes, blir regnet ut. Uten dette tar forberedelsene halvannet minutt i full bredde.
let FELT = null; { const sett = K.ren.setRenderTarget.bind(K.ren); K.ren.setRenderTarget = (r, ...a) => { const f = FELT; if (r?.texture?.type === T.HalfFloatType && r.width <= K.ren.domElement.width) { r.scissorTest = !!f; if (f) r.scissor.set(Math.floor(f[0] * r.width), Math.floor(f[1] * r.height), Math.ceil(f[2] * r.width), Math.ceil(f[3] * r.height)); } else if (!r) { K.ren.setScissorTest(!!f); if (f) K.ren.setScissor(f[0] * K.ren.domElement.width, f[1] * K.ren.domElement.height, f[2] * K.ren.domElement.width, f[3] * K.ren.domElement.height); } sett(r, ...a); }; }
/** Tar bilde av det som er synlig, mot svart og mot grått. Forskjellen gir hvor gjennomsiktig hver piksel er. */
const knips = (navn, ...a) => { DEL[navn] = () => foto(...a); };
function foto(vis, cx, cy, w, h, ax = 0, ay = 0, maks = 400) {
    skjul(); vis(); const ppu = Math.min(maks, 1040 / h, 1880 / w), fov = (2 * Math.atan(540 / ppu / 45) * 180) / Math.PI, P = [], fb = Math.min(1, (w * ppu + 40) / 1920), fh = Math.min(1, (h * ppu + 40) / 1080); FELT = [(1 - fb) / 2, (1 - fh) / 2, fb, fh];
    for (const bak of ['#000000', '#7f7f7f']) { const c = K.bilde(0, () => { lys({ ...LYS, bak, sentrum: [cx, cy, 0], bredde: Math.max(w, h) }); K.kam([cx, cy + 1.6, 45], [cx, cy, 0], fov, { blender: 0 }); }, 0, 0, 6); P.push(c.getContext('2d').getImageData(0, 0, 1920, 1080).data); }
    const pw = Math.ceil(w * ppu), ph = Math.ceil(h * ppu), x0 = Math.round(960 - pw / 2), y0 = Math.round(540 - ph / 2), [c, q] = lerret(pw, ph), D = q.createImageData(pw, ph), hj = 4 * ((y0 + 2) * 1920 + x0 + 2), gr = P[1][hj] - P[0][hj]; FELT = null;
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const i = ((y + y0) * 1920 + x + x0) * 4, o = (y * pw + x) * 4; let a = 1 - (P[1][i + 1] - P[0][i + 1]) / gr; a = klem((a - 0.04) / 0.92); for (let n = 0; n < 3; n++) D.data[o + n] = a > 0 ? P[0][i + n] / Math.max(a, 0.25) : 0; D.data[o + 3] = a * 255; }
    q.putImageData(D, 0, 0); return new Lag(c, pw / 2 + (ax - cx) * ppu, ph / 2 - (ay - cy) * ppu, ppu, { slor: 14 * ppu / 330 });
}
export function bygg({ ord = [], rom = ['bjelle', 'sal', 'benk'] } = {}) {
    for (const n of rom) { const s = { bjelle, sal, benk }[n](); ROM[n] = () => { skjul(); s.visible = true; const U = [[0, 1.95, 9.3], [0, 1.88, 0], 29.5], c = K.bilde(0, () => { lys({ ...LYS, bak: '#2f6f6b', sentrum: [0, 1.8, -0.6], bredde: 6, vig: 0.16 }); kamFra(U, U, 0); }, 0, 0, 9), [r, q] = lerret(); q.drawImage(c, 0, 0); scene.remove(s); return r; }; }
    const k = dukke, st = { p: [0, 0, 0], hofte: [0, 0.62, 0], fa: [0.26, 0.09, 0.05], fb: [-0.26, 0.09, 0.05], far: [0, 0.5, 0], fbr: [0, -0.5, 0], kne: [0.6, 0.1, 1] }, nese = k.hode.children[1];
    const del = (...ja) => () => { const [hode, kropp, bein, b, n] = [0, 1, 2, 3, 4].map((i) => !!ja[i]); /* three.js regner bare false som usynlig, ikke 0 */ k.still(st); k.hode.visible = hode || b || n; for (const o of k.hode.children) o.visible = o === bart ? b : o === nese ? n : hode; for (const o of k.kropp.children) if (o !== k.hode) o.visible = kropp && o !== k.ledd.a.h && o !== k.ledd.b.h && !o.isMesh; k.kropp.children.forEach((o) => { if (o.isMesh && o.geometry.parameters?.radiusTop === 0.1) o.visible = kropp; }); for (const o of Object.values(k.ledd)) o.laar.visible = o.legg.visible = o.sko.visible = bein; };
    knips('bein', del(0, 0, 1), 0, 0.35, 1.3, 0.9, 0, 0); knips('kropp', del(0, 1, 0), 0, 1.02, 1.6, 1.3, 0, 0.62, 640); knips('hode', del(1, 0, 0), 0, 1.8, 1.05, 1.0, 0, 1.78, 860); knips('nese', del(0, 0, 0, 0, 1), 0, 1.73, 0.2, 0.2, 0, 1.733, 860);
    bdel.forEach((b, i) => { b.visible = true; knips('bart' + i, () => { del(0, 0, 0, 1)(); bdel[1 - i].visible = false; bdel[i].visible = true; }, 0, 1.66, 1.0, 0.4, 0, 1.665, 860); });
    const bare = (o) => () => { o.visible = true; };
    for (const [n, o, w, h, cy, y, m] of [['overarm', overarm, 0.5, 0.86, 0, -0.25, 500], ['underarm', underarm, 0.4, 0.84, 0, -0.25, 500], ['albue', albuen, 0.36, 0.36, 0, 0, 500], ['neve', neve, 0.36, 0.34, 0, 0, 700], ['hand', hand, 0.5, 0.56, 0.06, -0.08, 700], ['stang', stang, 5.9, 0.34, 0, 0], ['erK', erK, 0.96, 0.96, 0.45, 0, 700], ['erSko', erSko, 0.4, 0.4, 0.1, 0.18, 700], ['klokka', klokka, 1.2, 1.2, 0.08, 0.6, 700], ['kolv', kolv, 0.4, 0.8, 0.16, 0.4], ['stolpe', stolpe, 0.9, 5.4, 1.9, 0, 236], ['stativ', stativ, 0.9, 1.6, 0.65, 0, 300], ['pute', pute, 1.3, 0.6, 0, 0], ['teppe', teppe, 2.4, 1.2, 0, 0]]) knips(n, bare(o), 0, cy, w, h, 0, y, m);
    for (const n of [1, 2, 3, 4]) { const o = merke(n); knips('m' + n, bare(o), 0, 0, 0.7, 0.7); }
    for (const [s, verb] of ord) { const [o, w, h] = ordkloss(s, verb); knips('o:' + s, bare(o), 0, 0, w + 0.24, h + 0.24); }
}
/** Panoramaet med de tre rommene, og stolpene over skjøtene. Kalles med kameraet satt. */
export function rommet(g) { const m = g.getTransform(); ['bjelle', 'sal', 'benk'].forEach((n, i) => { const x = (i - 1) * 1920 * m.a + m.e; if (x < 1920 && x + 1920 * m.a > 0) g.drawImage(ROM[n], (i - 1) * 1920, 0); }); for (const x of [-1, 1]) D(g, 'stolpe', x * BREDDE / 2, 0, { sk: [0.16, 0.1, 0.4] }); }
/** Tegner en del på plass (x, y) i rommet. */
export const D = (g, n, x, y, o) => DEL[n].tegn(g, X(x), Y(y), S, o);
const TAVLE = 156;
/** Tallet på tavla. n kan være et brøktall: da blar kortet om. */
export function teller(g, n, puls = 0) {
    const a = Math.floor(n + 1e-6), u = n - a, kort = (v, sy) => { g.save(); g.translate(X(0), TAVLE); const q = 0.69 * (1 + 0.1 * puls); g.scale(q, q * Math.max(0.02, sy)); g.fillStyle = KREM; g.beginPath(); g.roundRect(-104, -112, 208, 224, 20); g.fill(); g.fillStyle = 'rgba(80,50,30,.16)'; g.fillRect(-104, -3, 208, 6); tekst(g, String(v), 0, 12, v > 9 ? 176 : 216, v > 9 ? ROD : BLA); g.restore(); };
    kort(u < 0.5 ? a : a + 1, u < 0.5 ? 1 - 2 * u : 2 * u - 1);
}

// ---------- ansiktet ----------
const HOR = K.HR * 0.86; // hodets radius
/** f: munn 0..1, smil -1..1, bryn [v, h] (-1 sint .. 1 løftet), blikk [x, y], lukk 0..1, myse 0..1 (glade øyne), klem 0..1 (knepet igjen), vri -1..1, nikk -1..1, blank 0..1 (våte øyne) */
function fjes(g, f) {
    f = { munn: 0, smil: 0.3, bryn: 0, blikk: [0, 0], lukk: 0, myse: 0, klem: 0, vri: 0, nikk: 0, blank: 0, skjelv: 0, ...f }; const br = Array.isArray(f.bryn) ? f.bryn : [f.bryn, f.bryn], vx = f.vri * 0.55, vy = f.nikk * 0.4;
    const p = (x, y) => { const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)); const a = Math.atan2(x, z) + vx, l = Math.hypot(x, z), z2 = l * Math.cos(a), b = Math.atan2(y, z2) + vy, m = Math.hypot(y, z2); return [l * Math.sin(a), m * Math.sin(b), Math.max(0.2, Math.cos(a))]; }; // punktet på kula etter at hodet er vridd
    const r = HOR * S; g.save(); g.scale(r, r); g.lineCap = g.lineJoin = 'round';
    for (const x of [-1, 1]) {
        const [kx, ky, ks] = p(x * 0.52, 0.27), gr = g.createRadialGradient(0, 0, 0.02, 0, 0, 0.2); gr.addColorStop(0, 'rgba(224,96,74,.6)'); gr.addColorStop(0.6, 'rgba(224,96,74,.45)'); gr.addColorStop(1, 'rgba(224,96,74,0)'); g.save(); g.translate(kx, ky); g.scale(ks, 1); g.fillStyle = gr; g.fillRect(-0.2, -0.2, 0.4, 0.4); g.restore();
        const [ex, ey, es] = p(x * 0.29, 0.0), b = 0.092, w = b * 1.36, h = b * 1.62; g.save(); g.translate(ex, ey); g.scale(es, 1); g.strokeStyle = '#241a17';
        if (f.klem > 0.5) { g.lineWidth = 0.05; g.beginPath(); g.moveTo(-x * -0.09, -0.085); g.lineTo(-x * 0.07, 0.01); g.lineTo(-x * -0.09, 0.1); g.stroke(); }
        else if (f.myse > 0.5) { g.lineWidth = 0.048; g.beginPath(); g.arc(0, 0.06, b * 1.2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
        else {
            g.save(); g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, TAU); g.fillStyle = '#fffaf0'; g.fill(); g.clip(); const bx = f.blikk[0] * 0.055, by = f.blikk[1] * 0.05; g.fillStyle = '#241a17'; g.beginPath(); g.ellipse(bx, by, b * 0.9, b * 1.1, 0, 0, TAU); g.fill();
            g.fillStyle = '#fff'; g.beginPath(); g.arc(bx - b * 0.3, by - b * 0.42, b * (0.3 + 0.12 * f.blank), 0, TAU); g.fill(); g.globalAlpha = 0.6 + 0.4 * f.blank; g.beginPath(); g.arc(bx + b * 0.32, by + b * 0.46, b * (0.15 + 0.12 * f.blank), 0, TAU); g.fill(); g.globalAlpha = 1;
            if (f.blank > 0) { g.fillStyle = `rgba(150,215,245,${0.75 * f.blank})`; g.beginPath(); g.ellipse(0, h * 0.95, w * 1.1, h * 0.42, 0, 0, TAU); g.fill(); }
            const l = Math.max(f.lukk, br[x > 0 ? 1 : 0] < 0 ? 0.12 : 0); if (l > 0.02) { g.fillStyle = '#d29a74'; g.fillRect(-0.2, -h * 1.05, 0.4, h * 2.15 * l); } g.restore();
            g.lineWidth = 0.028; if (l > 0.9) { g.beginPath(); g.arc(0, -0.02, b * 1.2, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); } else { const ly = -h + h * 2 * l; if (l > 0.02) { const lw = w * Math.sqrt(Math.max(0.1, 1 - (ly / h) ** 2)); g.beginPath(); g.moveTo(-lw, ly); g.lineTo(lw, ly); g.stroke(); } else { g.beginPath(); g.ellipse(0, 0, w, h, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); } }
        }
        const q = br[x > 0 ? 1 : 0], op = q > 0 ? q * 0.1 : 0, si = q < 0 ? -q : 0, tr = f.trist ?? 0; g.lineWidth = 0.088; g.strokeStyle = MORK; const yb = -0.255 - op + si * 0.05; g.beginPath(); g.moveTo(-x * 0.13, yb + si * 0.09 - tr * 0.09); g.quadraticCurveTo(0, yb - 0.05, x * 0.15, yb + 0.02 - si * 0.04 + tr * 0.07); g.stroke(); g.restore();
    }
    { // munnen under barten
        const [mx, my, ms] = p(0, 0.5), a = f.munn; g.save(); g.translate(mx, my - 0.02); g.scale(ms, 1); const b = 0.17 + 0.05 * Math.max(0, f.smil) - 0.03 * a, sm = f.smil * 0.07, h = 0.02 + a * 0.3; g.beginPath(); g.moveTo(-b, -0.05 - sm * 0.6); g.quadraticCurveTo(0, -0.07 + sm * 0.3, b, -0.05 - sm * 0.6); g.bezierCurveTo(b * 1.02, h * 0.95 + sm * 0.6, -b * 1.02, h * 0.95 + sm * 0.6, -b, -0.05 - sm * 0.6); g.closePath(); g.fillStyle = '#4d1717'; g.fill(); g.save(); g.clip(); g.fillStyle = '#d9695c'; g.beginPath(); g.ellipse(0, h * 0.86, b * 0.75, h * 0.42, 0, 0, TAU); g.fill(); g.fillStyle = '#fffaf0'; g.fillRect(-b * 0.75, -0.12, b * 1.5, 0.08 + a * 0.05); g.restore(); g.lineWidth = 0.026; g.strokeStyle = '#7c2f28'; g.stroke(); g.restore();
    }
    g.restore(); return p;
}
const lem = (g, navn, a, b, sk = [0.05, 0.05, 0.3]) => { const dx = b[0] - a[0], dy = b[1] - a[1]; D(g, navn, a[0], a[1], { rot: Math.atan2(dx, dy), sy: klem(Math.hypot(dx, dy) / 0.5, 0.7, 1.4), sk }); };
/** Albuen: bøyer ut fra kroppen og helst nedover. */
function albue(A, M, side) { const dx = M[0] - A[0], dy = M[1] - A[1], d = Math.max(0.05, Math.hypot(dx, dy)), l = 0.49, h = Math.sqrt(Math.max(0, l * l - (d / 2) ** 2)), px = -dy / d, py = dx / d, s = side * px - 0.6 * py > 0 ? 1 : -1, w = (1 - myk(0.45, 0.7, Math.abs(dx))) * myk(-0.45, -0.15, dy), v = bland(-1.15, 1.25, klem((dy - 0.08) / 1.0)); // med hendene rett over skuldrene går albuen i en fast bue, ellers hopper den fra side til side
    return [bland(A[0] + dx / 2 + px * h * s, A[0] + side * 0.47 * Math.cos(v), w), bland(A[1] + dy / 2 + py * h * s, A[1] + 0.47 * Math.sin(v), w)]; }
/** Kåre. o: x, y (hopp), hy (knebøy: 0.62 er rett), lut, vip (hodet), f (ansiktet), never: [[x, y], [x, y]] i rommet, venstre først i bildet,
 *  utenArmer: når teppet ligger over, grep: 'neve' | 'hand' (én eller to), hrot: [r, r], bart: løft 0..1, foran(g): tegnes mellom armene og hendene (stanga), svette 0..1, taarer: tid siden gråten begynte */
export function kaare(g, o = {}) {
    const { x = 0, y = 0, hy = 0.62, lut = 0, vip = 0, f = {}, sk = true } = o, N = [Math.sin(lut), Math.cos(lut)], fest = (a, b) => [x + a * N[1] + b * N[0], y + hy + b * N[1] - a * N[0]], bs = o.bart ?? 0;
    if (sk) { g.save(); g.fillStyle = `rgba(8,16,44,${0.38 / (1 + y * 2)})`; g.filter = 'blur(12px)'; g.beginPath(); g.ellipse(X(x + 0.1), Y(0.03), 0.62 * S * (1 - y * 0.2), 0.1 * S, 0, 0, TAU); g.fill(); g.restore(); }
    D(g, 'bein', x, y, { sy: hy / 0.62, sk: null }); const hvile = [[x - 0.62, y + hy + 0.02], [x + 0.62, y + hy + 0.02]], M = [0, 1].map((i) => o.never?.[i] ?? hvile[i]), A = [-1, 1].map((s) => fest(s * 0.47, 0.62)), E = [0, 1].map((i) => albue(A[i], M[i], i ? 1 : -1));
    const armer = !o.utenArmer; if (armer) for (const i of [0, 1]) lem(g, 'overarm', A[i], E[i]); D(g, 'kropp', x, y + hy, { rot: lut, sk: null });
    const h = fest(0, 1.16); g.save(); g.translate(X(h[0]), Y(h[1])); g.translate(0, 0.27 * S); g.rotate(vip + lut); g.translate(0, -0.27 * S); // hodet vipper om nakken
    const L = (n, a, b, q) => DEL[n].tegn(g, a, b, S, q); L('hode', 0, 0, { sk: [0.02, 0.09, 0.35] }); const p = fjes(g, f), r = HOR * S, [bx, by] = p(0, 0.3), a = f.munn ?? 0;
    for (const i of [0, 1]) L('bart' + i, bx * r * 1.05, by * r + (0.012 - 0.028 * a) * S, { rot: (i ? -1 : 1) * (0.16 * bs + 0.1 * a), sx: 1 - 0.25 * Math.abs(f.vri ?? 0) * ((f.vri ?? 0) > 0 === !!i ? 1 : -0.3), sk: [0.01, 0.03, 0.35] });
    { const [nx, ny] = p(0, 0.12); L('nese', nx * r * 1.12, ny * r, { sk: null }); }
    if (o.svette) for (let i = 0; i < 4; i++) { const u = ((o.t ?? 0) * 0.55 + i * 0.27) % 1, s = i % 2 ? 1 : -1; draape(g, s * (0.36 + 0.24 * u) * S, (-0.18 - 0.22 * Math.sin(u * 3) + 0.25 * u) * S, 0.06 * S * o.svette * Math.sin(u * Math.PI), s * 0.7); }
    if (o.taarer > 0) for (let i = 0; i < 6; i++) { const u = o.taarer * 0.62 - i * 0.37; if (u < 0) continue; const v = u % 1.1, s = i % 2 ? 1 : -1, [tx, ty] = p(s * 0.31, 0.16); if (v < 1) draape(g, tx * r + s * 0.05 * S * v, ty * r + (0.02 + 0.42 * v * v) * S, 0.05 * S * Math.min(1, v * 6) * Math.min(1, (1 - v) * 5), 0); }
    g.restore(); if (armer) for (const i of [0, 1]) { lem(g, 'underarm', E[i], M[i]); D(g, 'albue', E[i][0], E[i][1], { sk: null }); } o.foran?.(g); if (!armer) return;
    for (const i of [0, 1]) { const n = Array.isArray(o.grep) ? o.grep[i] : o.grep ?? 'neve', rr = o.hrot?.[i] ?? (n === 'hand' ? Math.atan2(M[i][0] - E[i][0], M[i][1] - E[i][1]) : 0); D(g, n, M[i][0], M[i][1], { rot: rr, sx: i ? 1 : -1, sk: [0.02, 0.04, 0.4] }); }
}
export function draape(g, x, y, r, rot = 0) { if (r < 0.5) return; g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(0, -r * 1.7); g.bezierCurveTo(r * 0.5, -r * 0.7, r, -r * 0.2, r, r * 0.25); g.arc(0, r * 0.25, r, 0, Math.PI); g.bezierCurveTo(-r, -r * 0.2, -r * 0.5, -r * 0.7, 0, -r * 1.7); g.fillStyle = '#8fd3f2'; g.fill(); g.lineWidth = r * 0.16; g.strokeStyle = '#4d9cc4'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-r * 0.35, r * 0.05, r * 0.2, r * 0.38, 0.3, 0, TAU); g.fill(); g.restore(); }
/** En ordkloss. o som i Lag.tegn, og o.s (større). Skyggen på veggen kommer av o.vegg. */
export function ordet(g, s, x, y, o = {}) { const q = o.s ?? 1, u = { ...o, sx: (o.sx ?? 1) * q, sy: (o.sy ?? 1) * q }; if (o.vegg) { const l = DEL['o:' + s], k = S / l.k; g.save(); g.globalAlpha = 0.24 * o.vegg; g.translate(X(x + 0.42), Y(y - 0.34)); g.rotate(o.rot ?? 0); g.scale(k * q, k * q); g.drawImage(l.sk, -l.ax - l.m, -l.ay - l.m, l.sk.width / l.q, l.sk.height / l.q); g.restore(); } D(g, 'o:' + s, x, y, { sk: [0.07, 0.09, 0.32], ...u }); }
/** Lille Er, med føttene i (x, y). o: blikk, lukk, bryn, smil, rot, sx, sy, hender: [[x, y], [x, y]] ut fra kroppen, gaa (tid), bein (0: beina er trukket inn) */
export function er(g, x, y, o = {}) {
    const { rot = 0, sx = 1, sy = 1, s = 1, blikk = [0, 0], lukk = 0, bryn = 0, myse = 0, bein = 1 } = o, B = (n, a, b, q) => DEL[n].tegn(g, a * S, -b * S, S, q); g.save(); g.translate(X(x), Y(y)); g.rotate(rot); g.scale(s * sx, s * sy);
    if (bein) for (const k of [-1, 1]) B('erSko', k * 0.17, 0.12 + (o.gaa ? 0.05 * Math.max(0, Math.sin(o.gaa * 14 + (k > 0 ? Math.PI : 0))) : 0), { sk: [0.02, 0.03, 0.35] }); B('erK', 0, 0.04, { sk: [0.06, 0.08, 0.34] });
    g.save(); g.translate(0, -0.66 * S); g.scale(S, S); g.lineCap = 'round'; g.strokeStyle = '#241a17';
    for (const k of [-1, 1]) { g.save(); g.translate(k * 0.135, 0); if (myse > 0.5 || lukk > 0.9) { g.lineWidth = 0.026; g.beginPath(); myse > 0.5 ? g.arc(0, 0.04, 0.075, Math.PI * 1.1, Math.PI * 1.9) : g.arc(0, -0.03, 0.075, Math.PI * 0.12, Math.PI * 0.88); g.stroke(); } else { g.beginPath(); g.ellipse(0, 0, 0.092, 0.108, 0, 0, TAU); g.fillStyle = '#fffaf0'; g.fill(); g.save(); g.clip(); g.fillStyle = '#241a17'; g.beginPath(); g.arc(blikk[0] * 0.038, blikk[1] * 0.045, 0.057, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(blikk[0] * 0.038 - 0.02, blikk[1] * 0.045 - 0.024, 0.02, 0, TAU); g.fill(); if (lukk > 0.02) { g.fillStyle = '#a82c20'; g.fillRect(-0.1, -0.12, 0.2, 0.23 * lukk); } g.restore(); g.lineWidth = 0.014; g.beginPath(); g.ellipse(0, 0, 0.092, 0.108, 0, 0, TAU); g.stroke(); }
        g.lineWidth = 0.03; g.strokeStyle = '#7a1c14'; g.beginPath(); g.moveTo(-0.07, -0.15 - Math.max(0, bryn) * 0.03 + (k < 0 ? 1 : -1) * bryn * 0.0 + (k > 0 ? -1 : 1) * (o.trist ?? 0) * 0.025); g.lineTo(0.07, -0.15 - Math.max(0, bryn) * 0.03 + (k > 0 ? 1 : -1) * (o.trist ?? 0) * 0.025); g.stroke(); g.strokeStyle = '#241a17'; g.restore(); } g.restore();
    const H = o.hender ?? [[-0.44, 0.34], [0.44, 0.34]]; H.forEach(([a, b], i) => { const k = i ? 1 : -1; g.strokeStyle = MORK; g.lineWidth = 0.07 * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(k * 0.36 * S, -0.44 * S); g.quadraticCurveTo(k * 0.5 * S, -(b + 0.44) / 2 * S, a * S, -b * S); g.stroke(); B('neve', a, b, { sx: k * 0.62, sy: 0.62, sk: null }); }); g.restore();
}
/** Bjella i braketten. v: utslaget i radianer. tau(g) tegnes ned til (x, y). stov 0..1: spindelvev og støv. */
export const BJ = [-BREDDE + 0.32, 3.72];
export function bjella(g, v = 0, vev = 0, tau = [BJ[0], 1.35]) {
    const [bx, by] = BJ, ned = [bx + 1.02 * Math.sin(v * 1.35), by - 1.02 * Math.cos(v * 1.35)]; D(g, 'kolv', bx + 0.55 * Math.sin(v), by - 0.55 * Math.cos(v), { rot: -v * 1.6, sk: null });
    g.strokeStyle = '#b08a55'; g.lineWidth = 0.05 * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(ned[0]), Y(ned[1])); g.quadraticCurveTo(X((ned[0] + tau[0]) / 2 + 0.12 * v), Y((ned[1] + tau[1]) / 2), X(tau[0]), Y(tau[1])); g.stroke(); g.setLineDash([9, 13]); g.lineWidth = 3; g.strokeStyle = '#8a6535'; g.stroke(); g.setLineDash([]); g.fillStyle = ROD; g.beginPath(); g.ellipse(X(tau[0]), Y(tau[1] - 0.02), 0.075 * S, 0.12 * S, 0, 0, TAU); g.fill();
    g.fillStyle = MORK; g.fillRect(X(bx) - 7, -20, 14, Y(by) + 14); D(g, 'klokka', bx, by, { rot: -v, sk: [0.18, 0.14, 0.34] });
    if (vev > 0) { g.save(); g.translate(X(bx), Y(by)); g.globalAlpha = vev; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; const P = [[-6, -52], [150, -60], [250, 10], [180, 120], [92, 190]]; for (const [a, b] of P) { g.beginPath(); g.moveTo(66, 60); g.lineTo(a * 0.9, b * 0.9); g.stroke(); } for (const q of [0.3, 0.5, 0.7, 0.88]) { g.beginPath(); P.forEach(([a, b], i) => { const x = 66 + (a * 0.9 - 66) * q, y = 60 + (b * 0.9 - 60) * q; i ? g.quadraticCurveTo(66 + (x - 66) * 0.82 + 3, 60 + (y - 60) * 0.88, x, y) : g.moveTo(x, y); }); g.stroke(); } g.restore(); }
}
