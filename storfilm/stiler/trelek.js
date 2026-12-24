// Trelek: byggesett for filmer med malte trefigurer (stilen fra trefigurer.js).
// Lakkert tre, avrundede klosser, dukker med ledd og malt ansikt, og en kamera/lys-modell der hvert
// bilde er snittet av flere delbilder. Lyset flyttes litt for hvert delbilde, så skyggene blir myke.
import * as T from 'three';
import { W, H, TAU, lerret, tilf, klem, myk, bland } from './kunst.js';
export { T, W, H, TAU, lerret, tilf, klem, myk, bland };
export const V = (x, y, z) => new T.Vector3(x, y, z);

// ---------- tegner ----------
const q = new URLSearchParams(location.search), bredde = Math.min(1920, +(q.get('w') || 1920)), hoyde = Math.round((bredde * 9) / 16);
export const DELBILDER = +(q.get('n') || (bredde < 700 ? 2 : bredde < 1200 ? 5 : 8));
export const ren = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: false });
ren.setSize(bredde, hoyde, false); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.shadowMap.autoUpdate = false;
export const scene = new T.Scene(), kamera = new T.PerspectiveCamera(28, W / H, 0.2, 90);
const rt = (w, h, d) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: d, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
const rBilde = rt(bredde, hoyde, true), rSum = rt(bredde, hoyde, false), gb = Math.round(bredde / 4), gh = Math.round(hoyde / 4), rG1 = rt(gb, gh, false), rG2 = rt(gb, gh, false);
const flate = new T.Mesh(new T.PlaneGeometry(2, 2)), fKam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fScene = new T.Scene(); fScene.add(flate); flate.frustumCulled = false;
const pass = (frag, uniforms, ekstra = {}) => new T.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;${frag}`, ...ekstra });
const pSum = pass('uniform sampler2D a;uniform float v;void main(){gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(9.))*v,1.);}', { a: { value: rBilde.texture }, v: { value: 1 } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor });
const pLys = pass('uniform sampler2D a;void main(){vec3 c=texture2D(a,u).rgb;float l=dot(c,vec3(.3,.6,.1));gl_FragColor=vec4(c*smoothstep(.85,2.2,l),1.);}', { a: { value: rSum.texture } });
const pSlor = pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-9;i<=9;i++){float w=exp(-float(i*i)/32.);c+=texture2D(a,u+d*float(i)).rgb*w;s+=w;}gl_FragColor=vec4(c/s,1.);}', { a: { value: null }, d: { value: new T.Vector2() } });
const pUt = pass(`uniform sampler2D a,b;uniform float eks,vig,morke;uniform vec3 toning;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
void main(){vec3 c=texture2D(a,u).rgb+texture2D(b,u).rgb*.5;c*=eks*toning;vec2 q=u-.5;c*=1.-vig*smoothstep(.28,.85,length(q*vec2(1.15,1.)));c=aces(c*.82);
c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.08);c+=(h(floor(gl_FragCoord.xy))-.5)*.012;gl_FragColor=vec4(c*(1.-morke),1.);}`,
    { a: { value: rSum.texture }, b: { value: rG1.texture }, eks: { value: 1 }, vig: { value: 0.35 }, morke: { value: 0 }, toning: { value: new T.Vector3(1, 1, 1) } });
const kjor = (m, maal, nullstill = true) => { flate.material = m; ren.setRenderTarget(maal); ren.autoClear = nullstill; ren.render(fScene, fKam); ren.autoClear = true; };

// Lys: himmel, nøkkellys med skygge, og én varm lampe uten skygge.
export const himmel = new T.HemisphereLight('#e6f0f2', '#8a5b38', 0.75), nokkel = new T.DirectionalLight('#ffe2b4', 3), lampe = new T.PointLight('#ffb765', 0, 9, 1.6);
nokkel.castShadow = true; nokkel.shadow.mapSize.set(2048, 2048); nokkel.shadow.bias = -0.0007; nokkel.shadow.normalBias = 0.022; scene.add(himmel, nokkel, nokkel.target, lampe);
{ // et lite «studio» som speiler seg i lakken
    const s = new T.Scene(), rom = new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: '#8f8478', side: T.BackSide })); s.add(rom);
    for (const [x, y, z, w, h, f, i] of [[-6, 4, 7, 5, 5, '#fff0d8', 7], [7, 3, 5, 2.4, 6, '#dfeaff', 3.5], [0, 5.9, 0, 9, 9, '#fff8ee', 2.2]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(f).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, y > 5 ? 0 : 1, 0); s.add(m); }
    const p = new T.PMREMGenerator(ren); scene.environment = p.fromScene(s, 0.03).texture; scene.environmentIntensity = 0.42;
}
/** Lys for et klipp: {himmel, nokkel:[farge, styrke], retning, sentrum, bredde, lampe:[x,y,z,styrke,farge], miljo, eks, toning, vig, morke} */
const std = { himmel: ['#dfe9ee', '#8a5b38', 0.7], nokkel: ['#ffe4bc', 2.9], retning: [-6, 9, 9], sentrum: [0, 1.5, 6], bredde: 7, miljo: 0.42, eks: 1, toning: [1, 1, 1], vig: 0.35, morke: 0, bak: '#b9cfc9' };
const bakgrunn = new T.Color(), kunDybde = new T.MeshBasicMaterial({ colorWrite: false }); let L = std; const LR = V(), ox = V(), oy = V();
export function lys(o) { L = { ...std, ...o }; himmel.color.set(L.himmel[0]); himmel.groundColor.set(L.himmel[1]); himmel.intensity = L.himmel[2]; nokkel.color.set(L.nokkel[0]); nokkel.intensity = L.nokkel[1]; const b = L.bredde, k = nokkel.shadow.camera; if (k.right !== b) { Object.assign(k, { left: -b, right: b, top: b, bottom: -b, near: 1, far: 60 }); k.updateProjectionMatrix(); } lampe.intensity = L.lampe?.[3] ?? 0; if (L.lampe) { lampe.position.set(...L.lampe); lampe.color.set(L.lampe[4] ?? '#ffb765'); } scene.environmentIntensity = L.miljo; bakgrunn.set(L.bak); pUt.uniforms.eks.value = L.eks; pUt.uniforms.vig.value = L.vig; pUt.uniforms.morke.value = L.morke; pUt.uniforms.toning.value.set(...L.toning); }
/** Blander to lysoppsett. */
export const blandLys = (a, b, u) => { a = { ...std, ...a }; b = { ...std, ...b }; const f = (x, y) => '#' + new T.Color(x).lerp(new T.Color(y), u).getHexString(), n = (x, y) => (Array.isArray(x) ? x.map((e, i) => n(e, y[i] ?? e)) : typeof x === 'string' ? f(x, y) : bland(x, y, u)), o = {}; const lyA = a.lampe ?? [...(b.lampe ?? [0, 3, 6, 0, '#ffb765'])], lyB = b.lampe ?? [...lyA]; if (!a.lampe) lyA[3] = 0; if (!b.lampe) lyB[3] = 0; a.lampe = lyA.length < 5 ? [...lyA, '#ffb765'] : lyA; b.lampe = lyB.length < 5 ? [...lyB, '#ffb765'] : lyB; for (const k in a) o[k] = n(a[k], b[k] ?? a[k]); return o; };

let K = { fra: [0, 2, 12], mot: [0, 1.4, 6], fov: 28, blender: 0.03, rull: 0 };
export const kam = (fra, mot, fov = 28, o = {}) => (K = { fra, mot, fov, blender: 0.03, rull: 0, ...o });
/** Kamera som glir mellom to utsnitt [fra, mot, fov]. */
export const kamFra = (a, b, u, o) => kam(a[0].map((x, i) => bland(x, b[0][i], u)), a[1].map((x, i) => bland(x, b[1][i], u)), bland(a[2] ?? 28, b[2] ?? 28, u), o);
const [ut, U] = lerret(); let foer = null;
/** Tegner bildet ved tida t. oppsett(t) stiller scenen, og kalles én gang per delbilde. */
export function bilde(t, oppsett, tMin = -1e9, tMaks = 1e9, N = DELBILDER) {
    ren.setRenderTarget(rSum); ren.setClearColor(0, 1); ren.clear(); pSum.uniforms.v.value = 1 / N;
    for (let i = 0; i < N; i++) {
        oppsett(klem(t + ((i + 0.5) / N - 0.5) * (0.5 / 24), tMin, tMaks), i); foer?.(i);
        const a = i * 2.39996 + 0.6, r = Math.sqrt((i + 0.5) / N), f = V(...K.fra), m = V(...K.mot), d = V().subVectors(m, f).normalize(), hx = V().crossVectors(d, V(0, 1, 0)).normalize(), hy = V().crossVectors(hx, d);
        kamera.position.copy(f).addScaledVector(hx, Math.cos(a) * r * K.blender).addScaledVector(hy, Math.sin(a) * r * K.blender); kamera.up.set(Math.sin(K.rull), Math.cos(K.rull), 0); kamera.lookAt(m); kamera.fov = K.fov;
        kamera.setViewOffset(bredde, hoyde, ((i + 0.5) / N - 0.5) * 1.1, (((i * 0.618034) % 1) - 0.5) * 1.1, bredde, hoyde); kamera.updateProjectionMatrix();
        LR.set(...L.retning).normalize(); ox.crossVectors(LR, V(0, 1, 0)).normalize(); oy.crossVectors(ox, LR); nokkel.target.position.set(...L.sentrum); const s = (L.myk ?? 1.5) * r, b = a * 1.7 + 1; nokkel.position.set(...L.sentrum).addScaledVector(LR, 28).addScaledVector(ox, Math.cos(b) * s).addScaledVector(oy, Math.sin(b) * s); ren.shadowMap.needsUpdate = true;
        ren.setRenderTarget(rBilde); ren.setClearColor(bakgrunn, 1);
        scene.overrideMaterial = kunDybde; kamera.layers.set(0); ren.render(scene, kamera); // først bare dybden, så hver piksel får farge og lys bare én gang
        scene.overrideMaterial = null; kamera.layers.enable(1); ren.autoClear = false; ren.render(scene, kamera); ren.autoClear = true; kjor(pSum, rSum, false);
    }
    kjor(pLys, rG1); for (const k of [1, 2.2]) { pSlor.uniforms.a.value = rG1.texture; pSlor.uniforms.d.value.set(k / gb, 0); kjor(pSlor, rG2); pSlor.uniforms.a.value = rG2.texture; pSlor.uniforms.d.value.set(0, k / gh); kjor(pSlor, rG1); }
    kjor(pUt, null); U.imageSmoothingQuality = 'high'; U.drawImage(ren.domElement, 0, 0, W, H); return ut;
}

// ---------- tre og lakk ----------
const r0 = tilf(12);
function aarer(styrke, tetthet, lys = 0.5) {
    const [c, g] = lerret(1024, 1024); g.fillStyle = '#ececec'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < tetthet; i++) { const y = r0() * 1024, a = r0() * 11, f = TAU / 1024 * (1 + Math.floor(r0() * 3)), ph = r0() * 9; g.strokeStyle = r0() < 1 - lys ? `rgba(70,38,16,${r0() * styrke})` : `rgba(255,255,255,${r0() * styrke * 1.6})`; g.lineWidth = 0.6 + r0() * 3.2; for (const dy of [0, y < 20 ? 1024 : y > 1004 ? -1024 : 0]) { g.beginPath(); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + dy + a * Math.sin(x * f + ph)); g.stroke(); } }
    if (styrke > 0.25) for (let i = 0; i < 5; i++) { const x = r0() * 900 + 60, y = r0() * 900 + 60; for (let k = 9; k > 0; k--) { g.strokeStyle = `rgba(60,30,10,${0.1 + 0.02 * k})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, k * 5.5, k * 2.2, 0, 0, TAU); g.stroke(); } }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const AARE = { malt: aarer(0.12, 380), ved: aarer(0.36, 560, 0.35), glatt: aarer(0.055, 260) };
const bank = new Map();
/** Lakkert farge. type: malt, ved (synlige årer) eller glatt (hud). */
export function lakk(farge, type = 'malt', ru = type === 'ved' ? 0.5 : 0.42) { const k = farge + type + ru; if (!bank.has(k)) { const c = new T.Color(farge); c.multiplyScalar(1.14); bank.set(k, new T.MeshStandardMaterial({ color: c, map: AARE[type], roughness: ru })); } return bank.get(k); }
/** Selvlysende (lamper, skjermer, vinduer). */
export function glo(farge, styrke = 1) { const k = 'glo' + farge + styrke; if (!bank.has(k)) bank.set(k, new T.MeshStandardMaterial({ color: '#000', emissive: farge, emissiveIntensity: styrke, roughness: 0.6 })); return bank.get(k); }
/** Material av et lerret du tegner selv. */
export function malt(w, h, tegn, o = {}) { const [c, g] = lerret(w, h); tegn(g, w, h); g.globalAlpha = 0.5; g.globalCompositeOperation = 'multiply'; if (!o.ren) g.drawImage(AARE.malt.image, 0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshStandardMaterial({ map: t, roughness: o.ru ?? 0.45, ...(o.glo ? { emissive: '#ffffff', emissiveMap: t, emissiveIntensity: o.glo, color: '#222' } : {}) }); }
/** Trefiber med samme målestokk på alt: uv etter plassering, årene langs den lengste siden. */
export function ved(g, s = 0.34) { g.computeBoundingBox(); const b = g.boundingBox, d = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], l = d.indexOf(Math.max(...d)), p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2), o = r0(), o2 = r0(); for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)], m = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))], k = m.indexOf(Math.max(...m)), r = [0, 1, 2].filter((e) => e !== k), e = r.includes(l) ? l : r[0], f = r.find((z) => z !== e); u[i * 2] = a[e] * s + o; u[i * 2 + 1] = a[f] * s + a[k] * s * 0.31 + o2; } g.setAttribute('uv', new T.BufferAttribute(u, 2)); return g; }

// ---------- klosser ----------
export const net = (g, m, far, x = 0, y = 0, z = 0, r) => { const n = new T.Mesh(g, m); n.position.set(x, y, z); if (r) n.rotation.set(...r); n.castShadow = n.receiveShadow = true; far?.add(n); return n; };
export const gruppe = (far, x = 0, y = 0, z = 0, r) => { const g = new T.Group(); g.position.set(x, y, z); if (r) g.rotation.set(...r); far?.add(g); return g; };
export function plate(form, d, b = 0.02, seg = 10) { const g = new T.ExtrudeGeometry(form, { depth: Math.max(0.001, d - 2 * b), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: seg }); g.translate(0, 0, -(d - 2 * b) / 2); return ved(g); }
export const rund = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI); return s; };
/** Kloss med myke kanter. Origo i midten. */
export const kloss = (w, h, d, r = 0.05, b = Math.min(0.03, d / 4, w / 4, h / 4)) => plate(rund(w, h, r), d, b, 5);
export const kule = (r, a = 26, b = 18) => ved(new T.SphereGeometry(r, a, b));
export const stav = (r1, r2, h, n = 20) => ved(new T.CylinderGeometry(r1, r2, h, n));
export const dreid = (p, n = 32) => ved(new T.LatheGeometry(p.map((a) => new T.Vector2(...a)), n));
export const ring = (R, r, n = 32) => ved(new T.TorusGeometry(R, r, 10, n));
export const ror = (pts, r, n = 40) => ved(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), n, r, 10));
/** Form av en enkel bane i 1/100: M, L, C, Z, y ned. */
export const form = (d) => { const s = new T.Shape(), n = d.match(/[MCLZ]|-?[\d.]+/g); let i = 0, k; const p = () => [+n[i++] / 100, -n[i++] / 100]; while (i < n.length) { if (/[MCLZ]/.test(n[i])) k = n[i++]; if (k === 'M') s.moveTo(...p()); else if (k === 'L') s.lineTo(...p()); else if (k === 'C') s.bezierCurveTo(...p(), ...p(), ...p()); } return s; };
/** Slår sammen alt som står stille i en gruppe, ett nett per farge. Grupper med userData.fri får være i fred. */
export function smelt(g) { g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), per = new Map(), bort = []; const gaa = (o) => { for (const c of o.children) { if (c.userData.fri) continue; if (c.isMesh) { if (!per.has(c.material)) per.set(c.material, []); per.get(c.material).push(c); bort.push(c); } gaa(c); } }; gaa(g); const nye = []; for (const [m, l] of per) { const P = [], N = [], U2 = []; for (const n of l) { const e = n.geometry.index ? n.geometry.toNonIndexed() : n.geometry.clone(); const M4 = inv.clone().multiply(n.matrixWorld); e.applyMatrix4(M4); if (M4.determinant() < 0) for (const a of Object.values(e.attributes)) { const k = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < k; j++) { const x = a.array[(i + 1) * k + j]; a.array[(i + 1) * k + j] = a.array[(i + 2) * k + j]; a.array[(i + 2) * k + j] = x; } } P.push(e.attributes.position.array); N.push(e.attributes.normal.array); U2.push(e.attributes.uv.array); } const b = new T.BufferGeometry(), sam = (a) => { const r = new Float32Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return r; }; b.setAttribute('position', new T.BufferAttribute(sam(P), 3)); b.setAttribute('normal', new T.BufferAttribute(sam(N), 3)); b.setAttribute('uv', new T.BufferAttribute(sam(U2), 2)); const n = new T.Mesh(b, m); n.castShadow = !l.every((x) => !x.castShadow); n.receiveShadow = true; nye.push(n); } bort.forEach((n) => n.removeFromParent()); nye.forEach((n) => g.add(n)); return g; }

// ---------- rytme ----------
export const ut3 = (x) => 1 - (1 - klem(x)) ** 3, inn3 = (x) => klem(x) ** 3;
/** Fra 0 til 1 med et lite fjærende etterslag, som en leke som klikker på plass. */
export const fjaer = (x, d = 5, f = 2.2) => (x <= 0 ? 0 : 1 - Math.exp(-d * x) * Math.cos(f * TAU * x * 0.62) );
export const puls = (t, a, b, inn = 0.15, utt = 0.2) => myk(a, a + inn, t) * (1 - myk(b - utt, b, t));
export const stoy = (t, s = 0) => Math.sin(t * 1.3 + s * 2.1) * 0.5 + Math.sin(t * 2.17 + s * 4.7) * 0.3 + Math.sin(t * 0.71 + s) * 0.2;

// ---------- ansikt ----------
/** Uttrykk: smil -1..1, apen 0..1, bredde, blikk [x,y], lukk 0..1 (øyelokk), bryn (-1 sint .. 1 løftet), skjev (ett bryn opp), rod (kinn), myse (glade øyne) */
export const NOY = { smil: 0.35, apen: 0, bredde: 1, blikk: [0, 0], lukk: 0, bryn: 0, skjev: 0, myse: 0, tunge: 0 };
function malAnsikt(g, n, v, e) {
    e = { ...NOY, ...e }; const s = n / 2; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(v.bunn, 0, 0); g.setTransform(s, 0, 0, s, s, s); g.lineCap = g.lineJoin = 'round';
    for (const x of [-1, 1]) { // kinn
        const gr = g.createRadialGradient(x * 0.5, 0.27, 0.02, x * 0.5, 0.27, 0.19); gr.addColorStop(0, v.kinn); gr.addColorStop(0.6, v.kinn); gr.addColorStop(1, v.kinn + '00'); g.globalAlpha = 0.55; g.fillStyle = gr; g.beginPath(); g.arc(x * 0.5, 0.27, 0.2, 0, TAU); g.fill(); g.globalAlpha = 1;
        if (v.fregner) { g.fillStyle = v.fregner; for (const [a, b, r] of [[0.36, 0.2, 0.016], [0.45, 0.16, 0.013], [0.52, 0.22, 0.015], [0.42, 0.27, 0.012]]) { g.beginPath(); g.arc(x * a, b, r, 0, TAU); g.fill(); } }
        const ex = x * 0.29, ey = 0.02, bx = e.blikk[0] * 0.055, by = -e.blikk[1] * 0.045, b = v.oye ?? 0.092, hh = b * 1.32;
        if (e.myse > 0.6) { g.strokeStyle = '#241a17'; g.lineWidth = 0.04; g.beginPath(); g.arc(ex, ey + 0.06, b * 1.1, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
        else {
            g.save(); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(ex, ey, b * 1.32, hh * 1.2, 0, 0, TAU); g.fill(); g.clip();
            g.fillStyle = '#241a17'; g.beginPath(); g.ellipse(ex + bx, ey + by, b * 0.92, hh * 0.9, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + bx - b * 0.3, ey + by - hh * 0.36, b * 0.3, 0, TAU); g.fill(); g.globalAlpha = 0.6; g.beginPath(); g.arc(ex + bx + b * 0.32, ey + by + hh * 0.36, b * 0.15, 0, TAU); g.fill(); g.globalAlpha = 1;
            const lk = Math.max(e.lukk, 0); if (lk > 0.02) { g.fillStyle = v.lokk; g.fillRect(ex - 0.2, ey - hh * 1.3, 0.4, hh * 2.6 * lk); } g.restore();
            g.strokeStyle = '#241a17'; g.lineWidth = 0.026; const ly = ey - hh * 1.2 + hh * 2.4 * lk; const lw = b * 1.32 * Math.sqrt(Math.max(0.12, 1 - ((ly - ey) / (hh * 1.2)) ** 2)); if (lk > 0.02) { g.beginPath(); g.moveTo(ex - lw, ly); g.quadraticCurveTo(ex, ly + 0.05 * (lk > 0.8 ? 1 : 0), ex + lw, ly); g.stroke(); } else { g.beginPath(); g.ellipse(ex, ey, b * 1.32, hh * 1.2, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
        }
        if (!v.utenBryn) { const lo = e.bryn > 0 ? e.bryn * 0.09 : 0, sk = x > 0 ? e.skjev * 0.09 : -e.skjev * 0.03, vk = e.bryn < 0 ? -e.bryn * 0.09 : 0, yb = -0.235 - lo - sk + (e.bryn < 0 ? 0.035 : 0); g.strokeStyle = v.haar; g.lineWidth = v.brynB ?? 0.05; g.beginPath(); g.moveTo(ex - x * 0.11, yb + vk); g.quadraticCurveTo(ex, yb - 0.045, ex + x * 0.13, yb + 0.02 - vk * 0.4); g.stroke(); }
    }
    const my = 0.42, mb = 0.17 * e.bredde, sm = e.smil * 0.11, ap = e.apen * 0.27; g.lineWidth = 0.034; g.strokeStyle = v.munn ?? '#7c2f28';
    if (ap < 0.018) { g.beginPath(); g.moveTo(-mb, my - sm * 0.55); g.quadraticCurveTo(0, my + sm * 1.35, mb, my - sm * 0.55); g.stroke(); }
    else { const b2 = mb * (1 - 0.25 * e.apen); g.beginPath(); g.moveTo(-b2, my - sm * 0.5 - ap * 0.12); g.bezierCurveTo(-b2 * 0.5, my - ap * 0.5 + sm * 0.42, b2 * 0.5, my - ap * 0.5 + sm * 0.42, b2, my - sm * 0.5 - ap * 0.12); g.bezierCurveTo(b2 * 1.05, my + ap * 0.95 + sm * 0.95, -b2 * 1.05, my + ap * 0.95 + sm * 0.95, -b2, my - sm * 0.5 - ap * 0.12); g.closePath(); g.save(); g.fillStyle = '#4d1717'; g.fill(); g.clip(); g.fillStyle = '#d9695c'; g.beginPath(); g.ellipse(0, my + ap * 0.72, b2 * 0.75, ap * 0.42, 0, 0, TAU); g.fill(); if (e.smil > -0.3 && ap > 0.07) { g.save(); const ty = my - ap * 0.34 + sm * 0.3; g.strokeStyle = '#fffaf0'; g.lineWidth = 0.05 + ap * 0.16; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-b2 * 0.72, ty); g.quadraticCurveTo(0, ty + sm * 0.3, b2 * 0.72, ty); g.stroke(); g.restore(); } g.restore(); g.stroke(); }
    if (v.maling) v.maling(g);
}

// ---------- dukke ----------
const LEDD = { arm: 0.35, laar: 0.27, legg: 0.27 }, opp = V(0, 1, 0);
export const STAA = { p: [0, 0, 0], ry: 0, hofte: [0, 0.62, 0], len: [0, 0, 0], hode: [0, 0, 0], a: [0.42, 0.02, 0.08], b: [-0.42, 0.02, 0.08], ap: [0.5, -0.1, -0.7], bp: [-0.5, -0.1, -0.7], ar: [0, 0, 0], br: [0, 0, 0], fa: [0.15, 0.09, 0], fb: [-0.15, 0.09, 0], far: [0, 0.14, 0], fbr: [0, -0.14, 0], kne: [0, 0.1, 1], strekk: 1 };
/** Blander to positurer. */
export const blandP = (p, r, u) => { const nk = Object.keys({ ...p, ...r }); p = { ...STAA, ...p }; r = { ...STAA, ...r }; const o = {}; for (const k of nk) o[k] = Array.isArray(p[k]) ? p[k].map((x, i) => bland(x, r[k][i], u)) : bland(p[k], r[k], u); return o; };
const v1 = V(), v2 = V(), v3 = V(), v4 = V();
function toLedd(S, M, l1, l2, pol, albue, haand) { v1.subVectors(M, S); let d = v1.length(); const maks = (l1 + l2) * 0.998; if (d > maks) { v1.multiplyScalar(maks / d); d = maks; } haand.addVectors(S, v1); v1.normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d || 1), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); v2.copy(pol).addScaledVector(v1, -pol.dot(v1)).normalize(); albue.copy(S).addScaledVector(v1, x).addScaledVector(v2, h); }
const legg = (n, a, b) => { n.position.copy(a).add(b).multiplyScalar(0.5); n.quaternion.setFromUnitVectors(opp, v3.subVectors(b, a).normalize()); };
const lem = (l, r1, r2) => { const p = [[0, -l / 2 - r1]]; for (let i = 1; i <= 5; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI / 2; p.push([Math.cos(a) * r1, -l / 2 + Math.sin(a) * r1]); } for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI / 2; p.push([Math.cos(a) * r2, l / 2 + Math.sin(a) * r2]); } p.push([0, l / 2 + r2]); return dreid(p, 24); };
const G = {}; const delt = (k, f) => (G[k] ??= f());
export const HR = 0.42; // hoderadius
const hodeGeo = () => delt('hode', () => { const g = new T.SphereGeometry(HR, 44, 32), p = g.attributes.position, u = g.attributes.uv; g.scale(1, 0.97, 0.96); for (let i = 0; i < p.count; i++) { let x = p.getX(i) / HR, y = p.getY(i) / (HR * 0.97); if (p.getZ(i) < 0) { const l = Math.hypot(x, y) || 1; x /= l; y /= l; } const k = 0.985; u.setXY(i, 0.5 + x * 0.5 * k, 0.5 + y * 0.5 * k); } return g; });
/** Kroppsplagg: dreid form med tegning rundt. tegn(g, w, h): midten foran er x = w/2. */
export function plagg(tegn, o = {}) { const v = o.vid ?? 0, l = o.lang ?? 0, pr = [[0, -0.1 - l], [0.24 + v, -0.1 - l], [0.285 + v, -0.07 - l], [0.3 + v * 0.8, 0.02 - l * 0.6], [0.305 + v * 0.5, 0.14], [0.3 + v * 0.25, 0.28], [0.285, 0.42], [0.26, 0.55], [0.215, 0.66], [0.15, 0.735], [0.1, 0.77], [0.0, 0.775]]; const g = new T.LatheGeometry(pr.map((a) => new T.Vector2(...a)), 40); g.rotateY(Math.PI); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setY(i, (p.getY(i) + 0.1 + l) / (0.875 + l)); return { geo: g, mat: malt(1024, 512, tegn, { ru: 0.5 }) }; }

export class Dukke {
    /** v: {hud, haar, kinn, lokk, fregner, oye, oppl, frisyre(gruppe, lakk)} */
    constructor(v, drakter) {
        this.v = { hud: '#f0c19a', haar: '#8a4a25', kinn: '#e2705a', oppl: 768, ...v }; v = this.v; v.lokk ??= '#' + new T.Color(v.hud).multiplyScalar(0.86).getHexString();
        this.g = new T.Group(); this.kropp = gruppe(this.g); this.hode = gruppe(this.kropp, 0, 1.14, 0); this.hudM = lakk(v.hud, 'glatt', 0.4);
        const n = v.oppl, [b, bg] = lerret(n, n); bg.fillStyle = '#' + new T.Color(v.hud).getHexString(); bg.fillRect(0, 0, n, n); bg.globalCompositeOperation = 'multiply'; bg.globalAlpha = 0.9; bg.drawImage(AARE.glatt.image, 0, 0, n, n); v.bunn = b;
        [this.c, this.cg] = lerret(n, n); this.tx = new T.CanvasTexture(this.c); this.tx.colorSpace = T.SRGBColorSpace; this.tx.anisotropy = 4; net(hodeGeo(), new T.MeshStandardMaterial({ map: this.tx, roughness: 0.4, color: '#ffffff' }), this.hode);
        net(delt('nese', () => { const g = kule(0.052, 16, 12); g.scale(1, 0.9, 0.9); return g; }), this.nese = v.nese ? lakk(v.nese, 'glatt') : this.hudM, this.hode, 0, -0.055, HR * 0.97); for (const x of [-1, 1]) net(delt('ore', () => { const g = kule(0.085, 16, 12); g.scale(0.55, 1, 0.8); return g; }), this.hudM, this.hode, x * HR * 0.98, -0.02, -0.02);
        net(delt('hals', () => stav(0.1, 0.12, 0.2)), this.hudM, this.kropp, 0, 0.76, 0);
        this.haar = gruppe(this.hode); v.frisyre?.(this.haar, lakk(v.haar, 'malt', 0.48));
        this.ledd = {}; for (const s of ['a', 'b']) { const o = {}; o.over = net(delt('over', () => lem(LEDD.arm, 0.082, 0.068)), this.hudM, this.kropp); o.under = net(delt('under', () => lem(LEDD.arm, 0.068, 0.058)), this.hudM, this.kropp); o.h = gruppe(this.kropp); net(delt('haand', () => kule(0.088, 18, 14)), this.hudM, o.h); net(delt('tommel', () => { const g = kule(0.04, 12, 10); g.scale(1, 1.4, 1); return g; }), this.hudM, o.h, s === 'a' ? -0.07 : 0.07, 0.045, 0.03); o.ting = gruppe(o.h); o.laar = net(delt('laar', () => lem(LEDD.laar, 0.108, 0.094)), this.hudM, this.g); o.legg = net(delt('legg', () => lem(LEDD.legg, 0.088, 0.098)), this.hudM, this.g); o.sko = gruppe(this.g); net(delt('sko', () => { const f = form('M-9,8 C-13,8 -13,-6 -9,-8 L4,-8 C10,-7 24,-3 24,4 C24,8 22,8 20,8 Z'); const g = plate(f, 0.19, 0.045, 8); g.rotateY(-Math.PI / 2); return g; }), this.hudM, o.sko); net(delt('saale', () => { const g = kloss(0.2, 0.035, 0.36, 0.015, 0.012); g.translate(0, -0.085, 0.07); return g; }), lakk('#f3ead6'), o.sko); this.ledd[s] = o; }
        this.drakter = {}; for (const k in drakter) { const d = drakter[k], gr = gruppe(this.kropp), hg = gruppe(this.hode); net(d.kropp.geo, d.kropp.mat, gr); d.pynt?.(gr, hg); this.drakter[k] = { ...d, gr, hg }; } this.kle(Object.keys(drakter)[0]); this.uttrykk = ''; this.ansikt({}); this.still({}); scene.add(this.g); this.g.visible = false;
    }
    /** d: {kropp, erme, under, laar, legg, sko, skjulHaar, pynt(kropp, hode)} */
    kle(navn) { if (this.paa === navn) return this; this.paa = navn; for (const k in this.drakter) { const d = this.drakter[k]; d.gr.visible = d.hg.visible = k === navn; } const d = this.drakter[navn]; this.haar.visible = !d.skjulHaar; const vi = this.haar.getObjectByName('virvel'); if (vi) vi.visible = !d.utenVirvel; for (const o of Object.values(this.ledd)) { o.over.material = d.erme ?? this.hudM; o.under.material = d.under ?? d.erme ?? this.hudM; o.laar.material = d.laar ?? this.hudM; o.legg.material = d.legg ?? d.laar ?? this.hudM; o.sko.children[0].material = d.sko ?? lakk('#5a3a28'); o.laar.visible = o.legg.visible = !d.utenBein; } return this; }
    ansikt(e) { const k = JSON.stringify(e, (a, b) => (typeof b === 'number' ? Math.round(b * 40) / 40 : b)); if (k !== this.uttrykk) { this.uttrykk = k; malAnsikt(this.cg, this.v.oppl, this.v, JSON.parse(k)); this.tx.needsUpdate = true; } return this; }
    still(p) {
        p = { ...STAA, ...p }; this.g.visible = true; this.g.position.set(...p.p); this.g.rotation.set(0, p.ry, 0); const s = p.strekk; this.g.scale.set(this.v.stor ?? 1, this.v.stor ?? 1, this.v.stor ?? 1); this.kropp.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); this.kropp.position.set(...p.hofte); this.kropp.rotation.set(...p.len, 'YXZ'); this.hode.rotation.set(...p.hode, 'YXZ'); this.kropp.updateMatrix(); this.haender = {};
        for (const [s2, x] of [['a', 1], ['b', -1]]) { const o = this.ledd[s2], S = V(x * 0.265, 0.585, 0), alb = V(), h = V(); toLedd(S, V(...p[s2]), LEDD.arm, LEDD.arm, V(...p[s2 + 'p']), alb, h); legg(o.over, S, alb); legg(o.under, alb, h); o.h.position.copy(h); o.h.rotation.set(...p[s2 + 'r'], 'YXZ'); const Hf = V(x * 0.135, -0.03, 0).applyMatrix4(this.kropp.matrix), kn = V(), f = V(); toLedd(Hf, V(...p['f' + s2]), LEDD.laar, LEDD.legg, V(p.kne[0] * x, p.kne[1], p.kne[2]), kn, f); legg(o.laar, Hf, kn); legg(o.legg, kn, f); o.sko.position.copy(f); o.sko.rotation.set(...p['f' + s2 + 'r'], 'YXZ'); } return this;
    }
    skjul() { this.g.visible = false; return this; }
}
export const kopier = (o) => o.clone();
