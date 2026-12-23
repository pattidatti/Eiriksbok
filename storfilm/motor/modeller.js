import { T, fast, vinduMat, punktMat, roykMat, tilf, klem, myk } from './kjerne.js';

/** Samler mange deler i én geometri med farge, materiale og lampelys per punkt. */
class Deler {
    constructor() { this.p = []; this.n = []; this.f = []; this.m = []; }
    legg(g, farge, { mat = 0, lys = 0, m } = {}) {
        if (m) g.applyMatrix4(m); g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); this.p.push(x, y, z); this.n.push(n.getX(i), n.getY(i), n.getZ(i)); const f = typeof farge === 'function' ? farge(x, y, z) : farge; this.f.push(...f); this.m.push(mat, typeof lys === 'function' ? lys(x, y, z) : lys); }
        return this;
    }
    boks(x, y, z, a, b, c, farge, o) { return this.legg(new T.BoxGeometry(a, b, c).translate(x, y, z), farge, o); }
    ror(a, b, r, farge, o = {}) { const A = new T.Vector3(...a), D = new T.Vector3(...b).sub(A), l = D.length(); const g = new T.CylinderGeometry(o.r2 ?? r, r, l, o.sider ?? 6).translate(0, l / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), D.normalize())); g.translate(...a); return this.legg(g, farge, o); }
    mesh(mat = fast) { const g = new T.BufferGeometry(); const s = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); s('position', this.p, 3); s('normal', this.n, 3); s('aFarge', this.f, 3); s('aMat', this.m, 2); const m = new T.Mesh(g, mat); m.frustumCulled = false; return m; }
}
const SV = [0.018, 0.019, 0.022], HV = [0.62, 0.6, 0.55], GUL = [0.62, 0.36, 0.13], TRE = [0.36, 0.25, 0.15], GRA = [0.2, 0.2, 0.2];

/** Halv bredde av skroget ved (x, y). */
export function hb(x, y, L = 134.5, B = 14.1) {
    const bx = L - (y < 0 ? 0.05 * y * y * 0.6 : 0), sx = -L + (y > 11 ? 0 : 15 * Math.pow(klem((11 - y) / 13), 1.6));
    if (x >= bx || x <= sx) return 0;
    const k = klem((y + 10) / 24); let f = 1;
    const u = (bx - x) / (L * (0.62 - 0.17 * k)); if (u < 1) f = Math.pow(1 - Math.pow(1 - u, 1.9 + 0.5 * k), 0.95 - 0.2 * k);
    const w = (x - sx) / (L * (0.5 - 0.24 * k)); if (w < 1) f = Math.min(f, Math.pow(1 - Math.pow(1 - w, 2.1), 0.8 - 0.28 * k));
    if (y < -5.5) { const q = klem((-5.5 - y) / 5); f *= Math.pow(Math.max(0, 1 - Math.pow(q, 3.2)), 0.6); }
    return B * f;
}
const sheer = (x) => (x * x) * 0.00012;
export const topp = (x) => (x > 95 || x < -97 ? 15.2 : 12.2) + sheer(x);
function skrog(d, L, B, toppF, NX = 260, NY = 40) {
    const g = new T.BufferGeometry(), p = [], id = [];
    for (const s of [1, -1]) { const b = p.length / 3; for (let i = 0; i <= NX; i++) { const q = i / NX; const x = -L + 2 * L * (0.5 - 0.5 * Math.cos(Math.PI * q)) * 0.99999; const t = toppF(x); for (let j = 0; j <= NY; j++) { const y = -10.5 + (t + 10.5) * (j / NY); p.push(x, y, s * hb(x, y, L, B)); } } for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const a = b + i * (NY + 1) + j, c = a + NY + 1; s > 0 ? id.push(a, c, a + 1, c, c + 1, a + 1) : id.push(a, a + 1, c, c, a + 1, c + 1); } }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}
function dekk(d, x0, x1, y, b, farge, o) { // dekksflate som følger skroget
    const p = [], id = [], n = 60; for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, h = Math.min(b, hb(klem(x, -134.4, 134.4), Math.min(y, 15)) - 0.15); p.push(x, y + sheer(x), h, x, y + sheer(x), -h); if (i < n) { const a = i * 2; id.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id.reverse()); g.computeVertexNormals(); d.legg(g, farge, o);
}
function hus(d, x0, x1, b, y0, y1, farge, o = {}) { // hus med runde hjørner
    const r = Math.min(o.r ?? 2.5, b * 0.9), s = new T.Shape(); s.moveTo(x0 + r, -b); s.lineTo(x1 - r, -b); s.quadraticCurveTo(x1, -b, x1, -b + r); s.lineTo(x1, b - r); s.quadraticCurveTo(x1, b, x1 - r, b); s.lineTo(x0 + r, b); s.quadraticCurveTo(x0, b, x0, b - r); s.lineTo(x0, -b + r); s.quadraticCurveTo(x0, -b, x0 + r, -b);
    d.legg(new T.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2).translate(0, y0, 0), farge, o);
}
export function livbaatGeo(d, m, farge = [0.72, 0.7, 0.64], l = 4.6, b = 1.4) {
    const g = new T.BufferGeometry(), p = [], id = [], NX = 28, NY = 8;
    for (const s of [1, -1]) { const o = p.length / 3; for (let i = 0; i <= NX; i++) { const u = (i / NX) * 2 - 1; for (let j = 0; j <= NY; j++) { const v = j / NY, f = Math.pow(1 - Math.pow(Math.abs(u), 2.6), 0.75); p.push(u * l * (0.86 + 0.14 * Math.pow(v, 0.7)), v * 1.15 - 0.35 + 0.42 * Math.pow(Math.abs(u), 2.4) * v, s * b * f * Math.pow(v, 0.55)); } } for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const a = o + i * (NY + 1) + j, c = a + NY + 1; id.push(a, c, a + 1, c, c + 1, a + 1); } }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); { const p0 = p; let q = 0; const ix = g.index.array; d.legg(g, m ? farge : () => { const j = ix[q++] % 9; return farge.map((c) => c * (j % 2 ? 1 : 0.62)); }, { m: m?.clone() }); }
}

export const N_FOLK = 2206;
/** Titanic: skrog, dekk, skorsteiner, master, og ett vindu per menneske om bord. */
export function lagTitanic() {
    const d = new Deler(), G = new T.Group(), r = tilf(7);
    d.legg(skrog(d, 134.5, 14.1, topp), (x, y) => (y > topp(x) - 0.0 ? HV : SV), { mat: 1 });
    dekk(d, 95, 134.2, 14.2, 14, TRE, { mat: 3, lys: 0.05 }); dekk(d, 70, 97, 11.6, 14, TRE, { mat: 3, lys: 0.16 }); dekk(d, -100, -58, 11.6, 14, TRE, { mat: 3, lys: 0.16 }); dekk(d, -134.2, -97, 14.2, 14, TRE, { mat: 3, lys: 0.06 });
    d.boks(95.2, 13.8, 0, 0.4, 3.6, 25, HV, { lys: 0.15 }); d.boks(-97.2, 13.8, 0, 0.4, 3.6, 25, HV, { lys: 0.15 });
    const takl = (y0, y1, k) => (x, y) => k * (0.3 + 0.7 * klem((y - y0) / (y1 - y0))) * (0.75 + 0.25 * Math.sin(x * 1.05) * Math.sin(x * 0.31 + 2));
    // B-dekk, A-dekk (åpen promenade), båtdekk
    hus(d, -58, 78, 13.7, 12.3, 15.2, HV, { lys: takl(12.3, 15.2, 0.05) });
    hus(d, -57, 79.5, 14.05, 15.1, 15.4, HV, { lys: 0.03 });
    hus(d, -54, 74, 10.6, 15.4, 18.1, HV, { lys: takl(15.4, 18.1, 0.55) });
    hus(d, -56, 78, 14.05, 18.05, 18.35, HV, { lys: (x, y, z) => (y < 18.2 ? 0.4 : 0.02) });
    for (let x = -55; x <= 76; x += 2.9) for (const s of [1, -1]) d.boks(x, 16.7, s * 13.75, 0.16, 2.8, 0.16, HV, { lys: 0.22 });
    for (const s of [1, -1]) { d.boks(11, 15.95, s * 13.85, 132, 1.0, 0.08, HV, { lys: 0.12 }); d.boks(48, 17, s * 13.8, 56, 2.2, 0.06, HV, { lys: takl(15.9, 18, 0.12) }); }
    const taklys = (x, y) => klem((21.2 - y) / 3) * 0.32;
    hus(d, 58, 74, 9, 18.35, 21.2, HV, { lys: taklys }); hus(d, 20, 55, 7, 18.35, 21, HV, { lys: taklys }); hus(d, -14, 16, 7, 18.35, 21, HV, { lys: taklys }); hus(d, -50, -20, 7, 18.35, 21, HV, { lys: taklys });
    hus(d, 68, 75, 13.8, 21.2, 21.45, HV); d.boks(72.6, 22.2, 0, 1.6, 2, 26, HV, { lys: 0.04 }); d.boks(-75, 13.5, 0, 14, 3, 14, HV, { lys: 0.12 }); d.boks(-114, 17, 0, 16, 2.6, 12, HV, { lys: 0.1 });
    for (let z = -12; z <= 12; z += 1.5) d.boks(73.5, 22.35, z, 0.25, 0.75, 1.05, [1, 0.8, 0.5], { lys: 0.9 }); for (let z = -9; z <= 9; z += 2) { d.boks(74.05, 16.9, z, 0.12, 0.95, 0.8, [1, 0.8, 0.5], { lys: 1.5 }); if (Math.abs(z) < 8) d.boks(74.05, 19.9, z, 0.12, 0.8, 0.8, [1, 0.8, 0.5], { lys: 1.3 }); }
    // skorsteiner
    for (const x of [50, 21, -8, -37]) {
        const rake = Math.tan((9.5 * Math.PI) / 180), hh = 22.5, y0 = 20.5; const g = new T.CylinderGeometry(3.1, 3.1, hh, 40, 14, true); g.scale(1.2, 1, 0.92).translate(0, hh / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - p.getY(i) * rake); g.computeVertexNormals(); g.translate(x, y0, 0);
        d.legg(g, (a, y) => (y > y0 + hh * 0.79 ? SV : GUL), { lys: (a, y) => 0.45 * Math.exp(-(y - y0) * 0.33) });
        const ring = new T.TorusGeometry(3.12, 0.12, 6, 40).rotateX(Math.PI / 2).scale(1.2, 1, 0.92); for (const q of [0.35, 0.6, 0.79, 0.995]) d.legg(ring.clone().translate(x - q * hh * rake, y0 + q * hh, 0), q > 0.7 ? SV : GUL);
        d.boks(x, 21.3, 0, 10, 1.4, 8, HV, { lys: 0.15 }); d.ror([x + 3.6, 20, 0], [x + 3.6 - 23 * rake, 43, 0], 0.22, GUL);
        for (const s of [1, -1]) for (const [a, b] of [[7, 0.62], [3, 0.62], [-6, 0.62], [-10, 0.62], [9, 0.9], [-12, 0.9]]) d.ror([x - b * hh * rake, y0 + b * hh, s * 2.6], [x + a, 18.4, s * 10], 0.035, GRA, { sider: 3 });
    }
    // ventiler
    for (let x = -48; x < 60; x += 4.6) for (const s of [1, -1]) { if (r() < 0.35) continue; const h = 1.6 + r() * 2.2, z = s * (3.6 + r() * 2); d.ror([x, 21, z], [x, 21 + h, z], 0.38, HV, { sider: 10 }); d.legg(new T.SphereGeometry(0.75, 10, 8).translate(x + 0.3, 21.2 + h, z), HV); }
    // master og rigg
    const mast = (x, y, t) => d.ror([x, y, 0], [x - (t - y) * 0.09, t, 0], 0.42, [0.4, 0.24, 0.1], { r2: 0.16, sider: 10 });
    mast(103, 14, 62); mast(-93, 12, 60);
    d.boks(100.3, 33.5, 0, 1.5, 1.4, 1.8, HV); // utkikkstønna
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) { d.ror([99.6, 46, 0], [95 - i * 1.8, 15, s * 11], 0.03, GRA, { sider: 3 }); d.ror([-96, 45, 0], [-99 - i * 1.8 + 6, 15, s * 11], 0.03, GRA, { sider: 3 }); }
    d.ror([99, 60, 1], [-97, 58, 1], 0.03, GRA, { sider: 3 }); d.ror([99, 60, -1], [-97, 58, -1], 0.03, GRA, { sider: 3 }); d.ror([99.4, 55, 0], [133, 16, 0], 0.04, GRA, { sider: 3 }); d.ror([-97, 55, 0], [-132, 16, 0], 0.04, GRA, { sider: 3 });
    // lastebommer, spill, rekkverk
    for (const [x, q] of [[96, -14], [-90, -14], [-90, 14], [96, 12]]) for (const s of [2.5, -2.5]) d.ror([x, 16, s], [x + q, 25, s * 1.6], 0.16, GUL);
    for (const x of [112, 119, 125, -108, -122]) { d.boks(x, 15.4, 0, 2.2, 1.6, 3, GRA); }
    const rekke = (x0, x1, y, b, st = 1.6) => { for (const s of [1, -1]) for (let x = x0; x < x1; x += st) { const f = (q) => s * Math.min(b, hb(klem(q, -134.3, 134.3), 15) - 0.1), y0 = y + sheer(x); d.ror([x, y0, f(x)], [x, y0 + 1.1, f(x)], 0.03, HV, { sider: 3 }); for (const h of [0.55, 1.1]) d.ror([x, y0 + h, f(x)], [Math.min(x + st, x1), y + sheer(x + st) + h, f(Math.min(x + st, x1))], 0.025, HV, { sider: 3 }); } };
    rekke(96, 133, 14.9, 20); rekke(-133.5, -97, 14.9, 20); rekke(-55, 77, 18.35, 13.9, 2.2);
    // livbåter i daviter
    const m = new T.Matrix4(); for (const s of [1, -1]) for (const x of [66, 56, 46, 36, -18, -27, -36, -45, -53, 27]) { m.makeTranslation(x, 19.6, s * 12.9); livbaatGeo(d, m); for (const a of [-3.4, 3.4]) { d.ror([x + a, 18.4, s * 11.4], [x + a, 21.2, s * 11.7], 0.09, HV); d.ror([x + a, 21.2, s * 11.7], [x + a, 21.7, s * 12.9], 0.08, HV); } }
    // ror og propeller
    d.boks(-121, -5, 0, 5, 9, 0.5, SV);
    for (const z of [0, 5.5, -5.5]) for (let i = 0; i < 3; i++) { const g = new T.BoxGeometry(0.3, 3, 1.1).translate(0, 1.7, 0).rotateY(0.5).rotateX((i * 2 * Math.PI) / 3); d.legg(g.translate(-115 + Math.abs(z) * 0.5, -6.5, z), [0.45, 0.3, 0.12]); }
    G.add(d.mesh());

    // ---- vinduene: nøyaktig ett per menneske ----
    const kand = []; const rad = (y, x0, x1, st0, z, s, rund, prio) => { const st = st0 / 1.3; for (let x = x0 + r() * st; x < x1; x += st) (z !== null || hb(x, y) > 0.8) && kand.push({ x, y: y + (rund ? sheer(x) : 0), z, s, rund, prio: prio + r() }); };
    for (const y of [2.4, 5.0, 7.5, 10.0]) rad(y, y > 7 ? -127 : -114, y > 4 ? 130 : 127, 1.52, null, [0.3, 0.3], 1, 0);
    rad(13.3, 97, 131, 1.8, null, [0.3, 0.3], 1, 0); rad(13.3, -128, -99, 1.8, null, [0.3, 0.3], 1, 0);
    rad(13.9, -56, 76, 1.33, 13.72, [0.42, 0.62], 0, 0); rad(16.9, -52, 72, 1.5, 10.65, [0.5, 0.6], 0, 0);
    for (const [a, b, z] of [[22, 53, 7.05], [-12, 14, 7.05], [-48, -22, 7.05], [60, 72, 9.05]]) rad(19.9, a, b, 1.6, z, [0.4, 0.45], 0, 0);
    const vin = []; for (const s of [1, -1]) { const v = kand.map((k) => ({ ...k, prio: k.prio + 0 })).sort((a, b) => Math.sin(a.x * 91.7 + a.y * 13 + s) - Math.sin(b.x * 91.7 + b.y * 13 + s)).slice(0, N_FOLK / 2); v.forEach((k) => { const z = k.z ?? hb(k.x, k.y); const dz = k.z ? 0 : (hb(k.x + 0.5, k.y) - hb(k.x - 0.5, k.y)); const n = new T.Vector3(-dz, 0, 1).normalize(); vin.push({ pos: [k.x, k.y, s * z], n: [n.x, 0, s * n.z], s: k.s, rund: k.rund, styrke: 0.35 + Math.pow(r(), 1.6) * 1.1, varme: r() }); }); }
    if (vin.length !== N_FOLK) throw new Error('vinduer ' + vin.length + ' av ' + kand.length * 2);
    const q = new T.InstancedBufferGeometry(); const base = new T.PlaneGeometry(2, 2); q.index = base.index; q.setAttribute('position', base.attributes.position);
    const ia = (k, n, f) => q.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(vin.flatMap(f)), n));
    ia('iPos', 3, (v) => v.pos); ia('iN', 3, (v) => v.n); ia('iS', 2, (v) => v.s); ia('iR', 1, (v) => [v.rund]); ia('iF', 3, () => [0, 0, 0]);
    const vm = new T.Mesh(q, vinduMat); vm.frustumCulled = false; G.add(vm);
    const glo = lagPunkter(N_FOLK); vin.forEach((v, i) => glo.sett(i, v.pos[0] + v.n[0] * 0.4, v.pos[1], v.s[1] === 0.6 ? Math.sign(v.pos[2]) * 14.3 : v.pos[2] + v.n[2] * 0.4)); G.add(glo.obj);
    const fa = q.attributes.iF;
    /** f(i, vindu) -> 0..1 for hvert menneske. */
    const settLys = (f, k = 1, gk = 1) => { for (let i = 0; i < N_FOLK; i++) { const v = vin[i], a = f(i, v) * v.styrke * k, c = [1, 0.5 + 0.12 * v.varme, 0.17 + 0.14 * v.varme]; fa.setXYZ(i, a * c[0], a * c[1], a * c[2]); glo.farge(i, a * c[0] * 0.16 * gk, a * c[1] * 0.14 * gk, a * c[2] * 0.12 * gk, 1.5); } fa.needsUpdate = true; glo.ferdig(); };
    return { obj: G, vin, settLys, kropp: G.children[0], vinduer: vm, glo: glo.obj };
}

/** Et sett lyspunkter der plass, farge og størrelse settes fritt for hvert bilde. */
export function lagPunkter(n) {
    const g = new T.BufferGeometry(), a = (k, s) => { const b = new T.BufferAttribute(new Float32Array(n * s), s); b.setUsage(T.DynamicDrawUsage); g.setAttribute(k, b); return b; };
    const p = a('position', 3), f = a('iF', 3), r = a('iR', 1); const o = new T.Points(g, punktMat); o.frustumCulled = false; o.renderOrder = 5;
    return { obj: o, n, sett: (i, x, y, z) => p.setXYZ(i, x, y, z), farge: (i, x, y, z, s) => { f.setXYZ(i, x, y, z); r.setX(i, s); }, ferdig: () => { p.needsUpdate = f.needsUpdate = r.needsUpdate = true; } };
}
export function lagRoyk(n) {
    const g = new T.BufferGeometry(), a = (k, s) => { const b = new T.BufferAttribute(new Float32Array(n * s), s); g.setAttribute(k, b); return b; };
    const p = a('position', 3), f = a('iF', 4), r = a('iR', 1); const o = new T.Points(g, roykMat); o.frustumCulled = false; o.renderOrder = 4;
    return { obj: o, n, sett: (i, x, y, z, R, c, al) => { p.setXYZ(i, x, y, z); f.setXYZW(i, ...c, al); r.setX(i, R); }, ferdig: () => { p.needsUpdate = f.needsUpdate = r.needsUpdate = true; } };
}
export function lagStjerner(n = 5200) {
    const r = tilf(11), P = lagPunkter(n), info = []; const R = 14000;
    for (let i = 0; i < n; i++) { const a = r() * 6.2832, y = Math.pow(r(), 1.15) * 0.98 + 0.012, c = Math.sqrt(1 - y * y); P.sett(i, R * c * Math.cos(a), R * y, R * c * Math.sin(a)); const m = Math.pow(r(), 9) * 7 + Math.pow(r(), 3) * 0.55 + 0.06, k = r(); info.push([m * (k < 0.25 ? 1 : 0.75), m * 0.86, m * (k < 0.25 ? 0.65 : 1.08), y]); }
    return { obj: P.obj, sett(k, senter = [0, 0, 0], tid = 0) { P.obj.position.set(...senter); info.forEach((q, i) => { const b = k * (1 + 0.25 * Math.sin(tid * (2 + (i % 7) * 0.6) + i) * Math.exp(-q[3] * 5)) * (0.25 + 0.75 * myk(0, 0.16, q[3])); P.farge(i, q[0] * b, q[1] * b, q[2] * b, 11); }); P.ferdig(); } };
}
const hs = (x, y, z) => { const q = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return q - Math.floor(q); };
function stoy(x, y, z) { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), f = (q) => q * q * (3 - 2 * q), u = f(x - a), v = f(y - b), w = f(z - c), L = (p, q, t) => p + (q - p) * t; const h = (i, j, k) => hs(a + i, b + j, c + k); return L(L(L(h(0, 0, 0), h(1, 0, 0), u), L(h(0, 1, 0), h(1, 1, 0), u), v), L(L(h(0, 0, 1), h(1, 0, 1), u), L(h(0, 1, 1), h(1, 1, 1), u), v), w); }
const rygg = (v, k) => 1 - Math.abs(stoy(v.x * k + 7, v.y * k * 0.8 + 3, v.z * k + 11) * 2 - 1);
/** Isfjell: kule med kantete støy. */
export function lagIsfjell(seed, skala = [30, 27, 24], detalj = 90) {
    const g = new T.IcosahedronGeometry(1, detalj), p = g.attributes.position, r = tilf(seed); const pl = Array.from({ length: 26 }, () => { const a = new T.Vector3(r() * 2 - 1, r() * 1.7 - 0.6, r() * 2 - 1).normalize(); return [a, 0.52 + r() * 0.42]; });
    const R0 = (v) => { let R = 1.1; for (const [n, d] of pl) { const c = v.dot(n); if (c > 0.05) R = Math.min(R, d / c); } return R; }; const sm = Array.from({ length: 34 }, () => [new T.Vector3(r() * 2 - 1, r() * 1.8 - 0.8, r() * 2 - 1).normalize(), 0.88 + r() * 0.12]);
    const v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let R = 1.1; for (const [n, d] of pl) { const c = v.dot(n); if (c > 0.05) R = Math.min(R, d / c); } const ph = v.x * 6 + seed; for (const [n, d] of sm) { const c = v.dot(n); if (c > 0.3) R = Math.min(R, (R0(n) * d) / c); } R *= 1 - 0.13 * rygg(v, 2.3) - 0.055 * rygg(v, 6.1) - 0.022 * rygg(v, 15) - 0.009 * rygg(v, 36); const y = v.y * R; const pk = y > 0 ? 1 + 0.55 * Math.pow(Math.max(0, Math.sin(v.x * 3.1 + seed)), 2) : 1; p.setXYZ(i, v.x * R * skala[0], y * skala[1] * pk, v.z * R * skala[2]); }
    g.computeVertexNormals(); return new Deler().legg(g, [1, 1, 1], { mat: 2 }).mesh();
}
export function lagLivbaat() {
    const d = new Deler(); livbaatGeo(d, null, [0.55, 0.5, 0.42]); for (let i = -4; i <= 4; i++) d.boks(i * 0.88, 0.32, 0, 0.26, 0.06, 1.75 * Math.pow(1 - Math.pow(Math.abs(i * 0.88) / 4.6, 2.6), 0.75), TRE); d.boks(0, -0.12, 0, 6.6, 0.05, 1.1, [0.1, 0.07, 0.05]);
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const x = -2.2 + i * 2.1; d.ror([x, 0.75, s * 0.6], [x - 0.7, -0.05, s * 3.4], 0.035, [0.4, 0.3, 0.2]); }
    return d.mesh();
}
/** Plassene i båten: k av 65, tett langs toftene. */
export function seter(n = 65) { const ut = []; const rader = 13; let igjen = n; for (let i = 0; i < rader; i++) { const u = (i / (rader - 1)) * 2 - 1, x = u * 3.75, w = 1.25 * Math.pow(1 - Math.pow(Math.abs(x) / 4.6, 2.6), 0.75); const k = Math.round(igjen / (rader - i)); igjen -= k; for (let j = 0; j < k; j++) ut.push([x + (j % 2) * 0.1, 0.85 + (Math.abs(u) ** 2) * 0.25, k > 1 ? (((j / (k - 1)) * 2 - 1) * w * 0.86) : 0]); } return ut; }
/** Carpathia og ferja: enklere skip, sett på avstand. */
export function lagCarpathia() {
    const d = new Deler(); d.legg(skrog(d, 82, 9.8, () => 9.5, 120, 20), SV, { mat: 0 }); hus(d, -42, 40, 9, 9.4, 12, HV, { lys: 0.25 }); hus(d, -36, 34, 8.5, 12, 14.6, HV, { lys: 0.25 }); hus(d, 22, 33, 8, 14.6, 17.6, HV, { lys: 0.1 }); d.boks(75, 10.3, 0, 12, 2, 6, SV); d.boks(-72, 10.3, 0, 14, 2, 10, SV);
    const g = new T.CylinderGeometry(2.6, 2.6, 25, 28, 1, true).translate(3, 26, 0); d.legg(g, (x, y) => (y > 33 ? SV : [0.5, 0.1, 0.04])); for (const x of [58, 34, -30, -56]) d.ror([x, 9, 0], [x - 3, 44, 0], 0.35, TRE, { r2: 0.15 });
    for (const s of [1, -1]) for (let x = -34; x < 32; x += 9) livbaatGeo(d, new T.Matrix4().makeTranslation(x, 16, s * 8)); const G = new T.Group(); G.add(d.mesh()); return G;
}
export function lagFerje() {
    const d = new Deler(), hv = [0.8, 0.8, 0.8], bl = [0.05, 0.16, 0.3], or = [0.85, 0.2, 0.02]; const kr = (y0, y1, L, B, f, o) => { const s = new T.Shape(); const n = 40; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); s[i ? 'lineTo' : 'moveTo'](Math.sign(c) * Math.pow(Math.abs(c), 0.55) * L, Math.sign(q) * Math.pow(Math.abs(q), 0.42) * B); } d.legg(new T.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0), f, o); };
    kr(-3, 1.6, 50, 8.2, bl); kr(1.6, 6.4, 51, 8.6, hv); kr(6.4, 6.7, 47, 9, hv); kr(6.7, 9.6, 38, 7.6, hv, { lys: 0.06 }); kr(9.6, 9.9, 40, 8.8, hv); hus(d, -9, 9, 5.4, 9.9, 12.8, hv, { lys: 0.05, r: 2 }); hus(d, -10, 10, 6, 12.8, 13.1, hv); for (const q of [0.7, -0.7]) d.ror([-0.5, 13, q], [0, 19, 0], 0.13, hv); d.ror([1.4, 13, 0], [0, 19, 0], 0.13, hv); d.boks(0.4, 15.4, 0, 0.5, 0.35, 3.4, hv); d.boks(0.4, 17.2, 0, 0.4, 0.25, 2, hv); d.legg(new T.SphereGeometry(0.7, 14, 10).translate(-2.4, 13.9, 1.6), hv); d.boks(-17, 11.5, 3, 4, 3.4, 2.4, bl); d.boks(-17, 11.5, -3, 4, 3.4, 2.4, bl);
    for (const s of [1, -1]) { for (let x = -44; x <= 44; x += 5.5) d.boks(x, 4.3, s * 8.62, 3.4, 1.7, 0.1, [0.03, 0.04, 0.05]); for (const x of [-27, -17, 17, 27]) { d.legg(new T.CapsuleGeometry(1.15, 5, 8, 14).rotateZ(Math.PI / 2).translate(x, 11.7, s * 7.6), or); d.boks(x, 12.1, s * 8.6, 3.4, 0.55, 0.3, [0.03, 0.03, 0.04]); for (const a of [-2.6, 2.6]) d.ror([x + a, 9.9, s * 6.2], [x + a, 13.4, s * 7.7], 0.12, hv); } }
    const v = []; for (const s of [1, -1]) { for (let x = -34; x <= 34; x += 1.9) v.push([x, 8.3, s * 7.66]); for (let x = -7.5; x <= 7.5; x += 1.5) v.push([x, 11.7, s * 5.45]); }
    const q = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(2, 2); q.index = b.index; q.setAttribute('position', b.attributes.position); const ia = (k, n, f) => q.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(v.flatMap(f)), n)); ia('iPos', 3, (p) => p); ia('iN', 3, (p) => [0, 0, Math.sign(p[2])]); ia('iS', 2, () => [0.72, 0.6]); ia('iR', 1, () => [0]); ia('iF', 3, () => [0.95, 0.6, 0.3]);
    const m = new T.Mesh(q, vinduMat); m.frustumCulled = false; const G = new T.Group(); G.add(d.mesh(), m); return G;
}
/** Fjell i lag, til fjorden på slutten. */
export function lagFjell(avst, hoyde, seed, farge) {
    const n = 500, p = [], id = [], r = tilf(seed), o = Array.from({ length: 7 }, (_, i) => [r() * 6.28, 0.9 * Math.pow(1.95, i)]); const d = new Deler(), g = new T.BufferGeometry();
    for (let i = 0; i <= n; i++) { const a = (i / n) * 2.8 - 1.4; let h = 0; o.forEach(([f, k], j) => { h += (1 - Math.abs(Math.sin(a * k * 2.4 + f))) * Math.pow(0.56, j); }); h = Math.pow(h / 2, 1.5) * hoyde + hoyde * 0.1; const x = Math.sin(a) * avst, z = -Math.cos(a) * avst; for (let j = 0; j <= 8; j++) { const q = j / 8; p.push(x * (1 + 0.22 * q), h * q - 5, z * (1 + 0.22 * q)); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const a = i * 9 + j; id.push(a, a + 9, a + 1, a + 1, a + 9, a + 10); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return d.legg(g, farge).mesh();
}
export { Deler, hus, sheer, stoy, rygg };
