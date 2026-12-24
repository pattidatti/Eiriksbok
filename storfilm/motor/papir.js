// Papirbok for filmer: ei åpen bok på et bord, sider som blar, og flate papirklipp som reiser seg fra sida.
// Mål: 1 enhet er omtrent 1 cm. Boka ligger i ro med ryggen langs z. x < 0 er venstre side. y er opp, z er mot kamera.
import { T, U, v3, klem, bland } from './kjerne.js';
import { tilLerret, tilfeldig } from './papirtegning.js';
export const BOK = { L: 10, D: 14.4, G: 0.55 }; // sidebredde, sidedybde, tykkelse på bunken
const u = (value) => ({ value });
const F = {
    uKam: U.uKam, uFroe: U.uFroe, uSkyggePass: u(0), uKart: u(null), uLysVP: u(new T.Matrix4()), uLampe: u(v3(-13, 25, 17)), uLampeF: u(v3(1, 0.8, 0.54)), uAmb: u(v3(0.2, 0.25, 0.33)), uAmbNed: u(v3(0.12, 0.09, 0.07)),
    uFiber: u(null), uPunkt: u(v3(0, -99, 0)), uPunktF: u(v3(0, 0, 0)), uSkjer: u(v3(0, 2, 0)), uVidde: u(15),
};
export const LYS = { lampe: F.uLampe.value, farge: F.uLampeF.value, amb: F.uAmb.value, punkt: F.uPunkt.value, punktF: F.uPunktF.value, senter: F.uSkjer.value, vidde: F.uVidde, radius: 1.9 };

const VERT = /* glsl */ `
attribute float aDel;varying vec2 vUv,vL;varying vec3 vP,vN;varying float vDel,vH,vFl,vFall,vUte;uniform vec3 uSkjer;uniform float uVidde;FALLKODE
uniform float uBlad,uRolle,uFlat,uLoft,uSide,uSenk;
const float L=${BOK.L.toFixed(2)},D=${BOK.D.toFixed(2)},G=${BOK.G.toFixed(2)};
float bunke(float s){return G*(1.-.8*exp(-s*2.3)-.10*smoothstep(4.,10.,s));}
float vinkel(float s,float z){float a=clamp(s/L,0.,1.3),c=.5-z/D;float q=clamp(uBlad*1.75-.6*(1.-a)*1.-.15*c,0.,1.);return 3.14159265*q*q*(3.-2.*q);}
void main(){
 vec4 w=modelMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelMatrix)*normal);float s=abs(w.x),h=w.y;vH=h;
 float hy=h*uFlat+uLoft;vec3 p=vec3(w.x,hy,w.z);
 vFl=uSide>.5?1.:abs((mat3(modelMatrix)*vec3(0.,0.,1.)).y);float g=mix(G*.93,bunke(s),vFl); // det som ligger, følger sida. Det som står, er rett.
 bool snu=(uRolle>.5&&uRolle<1.5&&w.x>0.)||(uRolle>1.5&&w.x<0.);
 if(snu){vec2 c=vec2(0.);float d=s/14.;for(int i=0;i<14;i++){float f=vinkel((float(i)+.5)*d,w.z);c+=vec2(cos(f),sin(f))*d;}
  float f=vinkel(s,w.z);vec2 t=vec2(cos(f),sin(f)),o=vec2(-t.y,t.x);if(uRolle>1.5){o=-o;t=-t;}
  p=vec3(c+o*hy,w.z);n=vec3(t*n.x+o*n.y,n.z);}
 if((uRolle>1.5&&w.x>=0.)||(uRolle>.5&&uRolle<1.5&&w.x<0.))p.y-=uSenk; // det som ligger under sida, viker
 p.y+=g;vP=p;vFall=fall(p);vN=n;vUv=uv;vL=position.xy;vDel=aDel;vUte=max(s-L,abs(w.z)-D*.5)+(vFl-1.)*7.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
/** Lampelyset avtar utover bordet. Regnes per hjørne, for det er en myk funksjon. */
const FALL = 'float fall(vec3 p){return 1./(1.+pow(length((p-uSkjer)*vec3(1.,.6,1.))/uVidde,3.6));}';
const LYSKODE = /* glsl */ `
uniform vec3 uKam,uLampe,uLampeF,uAmb,uAmbNed,uPunkt,uPunktF,uSkjer;uniform float uFroe,uVidde;uniform sampler2D uKart;uniform mat4 uLysVP;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float skygge(vec3 p,vec3 n){vec4 q=uLysVP*vec4(p+n*.035,1.);vec3 c=q.xyz/q.w*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return 1.;
 float v=ign(gl_FragCoord.xy+uFroe*5.588)*6.2832;vec2 r=vec2(cos(v),sin(v))*.0021;c.z-=.0009;return (step(c.z,texture2D(uKart,c.xy+r*.41).r)+step(c.z,texture2D(uKart,c.xy+vec2(-.5*r.x-.866*r.y,.866*r.x-.5*r.y)*.71).r)+step(c.z,texture2D(uKart,c.xy+vec2(-.5*r.x+.866*r.y,-.866*r.x-.5*r.y)*.91).r))/3.;} // tre prøver holder, delbildene gjør resten
vec3 lyssett(vec3 a,vec3 P,vec3 N,float tynn,float fall){vec3 Lv=uLampe-P;float d=length(Lv);Lv/=d;float nl=dot(N,Lv);float k=max(0.,(nl+.12)/1.12);
 float s=nl>-.1?skygge(P,N):0.;
 vec3 l=uLampeF*k*s*fall*1.75+mix(uAmbNed,uAmb,N.y*.35+.65)*(.1+.9*fall);
 l+=uLampeF*vec3(1.,.72,.45)*tynn*max(0.,-nl)*.35*fall;
 if(uPunktF.r>.001){vec3 Q=uPunkt-P;float r=dot(Q,Q);Q/=sqrt(r);l+=uPunktF*max(0.,(dot(N,Q)+.35)/1.35)/(r*.12+1.);}return a*l;}
`;
const FRAG = LYSKODE + /* glsl */ `
varying vec2 vUv,vL;varying vec3 vP,vN;varying float vDel,vH,vFl,vFall,vUte;uniform sampler2D uBilde,uFiber;uniform float uSkyggePass,uGlod,uTone,uSide,uBiss;uniform vec3 uBak,uRim,uFarg;uniform vec2 uFros;
void main(){
 if(vH<uBiss||(uSide<.5&&vUte>-.06))discard; // ligger klippet, holder det seg innenfor sida
 vec4 t=texture2D(uBilde,vUv);if(vDel<1.5&&t.a<.5)discard;if(uSkyggePass>.5){gl_FragColor=vec4(1.);return;}
 vec3 N=normalize(vN);vec3 V=normalize(uKam-vP);if(!gl_FrontFacing&&vDel<1.5&&uSide<.5)N=-N;if(vDel>1.5&&dot(N,V)<0.)N=-N;
 vec4 fib=texture2D(uFiber,vL*.19+uFros),f2=fib;
 vec3 a;if(vDel<.5){a=t.rgb/max(t.a,.5);a*=a;a*=uFarg;float gr=(fib.r-.5);a*=1.+gr*.8;a*=.92+.16*f2.g;a=mix(a,vec3(.80,.68,.47),smoothstep(.62,.95,fib.b)*.24);}
 else if(vDel<1.5){float l=dot(t.rgb/max(t.a,.5),vec3(.3,.6,.1));a=uBak*mix(1.,.30+.95*l,.8)*(1.+(fib.r-.5)*.5)*(.95+.1*f2.g);}
 else a=uRim*(.9+.2*fib.r);
 float ao=mix(.62,1.,max(vFl,smoothstep(-.1,1.3,vH)));
 vec3 c=lyssett(a,vP,N,uSide>.5?0.:1.,vFall);c*=ao;c+=a*uGlod;
 gl_FragColor=vec4(c*uTone,1.);}`;
const TOM = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); TOM.needsUpdate = true;

/** Papirfiber som kan legges side ved side: r = korn med preg, g = skyer, b = lyse og mørke fibre. */
function lagFiber(n = 1024) {
    const r = tilfeldig(11), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
    const tegn = (ant, l, alfa, br) => { for (let i = 0; i < ant; i++) { const x = r(0, n), y = r(0, n), a = r(0, 6.28), L = l * r(0.4, 1.5), k = r(-0.8, 0.8); g.lineWidth = br * r(0.5, 1.4); g.strokeStyle = r() > 0.5 ? `rgba(255,255,255,${alfa * r(0.3, 1)})` : `rgba(0,0,0,${alfa * r(0.3, 1)})`; for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { if (x + ox < -L || x + ox > n + L || y + oy < -L || y + oy > n + L) continue; g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * L * 0.5, y + oy + Math.sin(a) * L * 0.5, x + ox + Math.cos(a + k) * L, y + oy + Math.sin(a + k) * L); g.stroke(); } } };
    tegn(9000, 26, 0.16, 1.3); tegn(1400, 60, 0.3, 1.1); const A = g.getImageData(0, 0, n, n).data; g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.strokeStyle = '#fff'; const D = new Uint8Array(n * n * 4);
    tegn(240, 70, 1, 1.4); const B = g.getImageData(0, 0, n, n).data; const G = 16, V = Array.from({ length: G * G }, () => r()); const sk = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, q = (m, k) => V[((k % G) + G) % G * G + (((m % G) + G) % G)], s = (z) => z * z * (3 - 2 * z); return bland(bland(q(i, j), q(i + 1, j), s(a)), bland(q(i, j + 1), q(i + 1, j + 1), s(a)), s(b)); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, o = (((y + 1) % n) * n + ((x + 1) % n)) * 4; D[i] = klem(A[i] + (A[i] - A[o]) * 1.4 + (r() - 0.5) * 26, 0, 255); D[i + 1] = 255 * (0.65 * sk((x / n) * G, (y / n) * G) + 0.35 * sk((x / n) * G * 0.5 + 3, (y / n) * G * 0.5)); D[i + 2] = B[i]; D[i + 3] = 255; }
    const t = new T.DataTexture(D, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapNearestFilter; t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
}
const materiale = (opp, tex, o = {}) => new T.ShaderMaterial({ side: T.FrontSide, vertexShader: VERT.replace('FALLKODE', FALL), fragmentShader: FRAG, uniforms: { ...F, ...(opp?.u ?? { uBlad: u(0), uRolle: u(0), uFlat: u(1), uLoft: u(0), uSenk: u(0) }), uBilde: u(tex), uGlod: u(o.glod ?? 0), uTone: u(1), uSide: u(o.side ?? 0), uBiss: u(o.biss ?? -0.02), uBak: u(v3(...(o.bak ?? [0.86, 0.73, 0.52]))), uRim: u(v3(...(o.rim ?? [0.95, 0.85, 0.66]))), uFarg: u(v3(1, 1, 1)), uFros: u(new T.Vector2(Math.random(), Math.random())) } });
let frø = 1; Math.random = (() => { const r = tilfeldig(77); return () => r(); })(); // samme papir i alle bitene av filmen
const tekstur = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapNearestFilter; t.magFilter = T.LinearFilter; t.anisotropy = 1; t.premultiplyAlpha = true; return t; };

/** Omrisset av et klipp (marsjerende ruter), brukt til papirkanten. */
function omriss(c, steg) {
    const w = c.width, h = c.height, A = c.getContext('2d').getImageData(0, 0, w, h).data, nx = Math.ceil(w / steg) + 1, ny = Math.ceil(h / steg) + 1, a = (i, j) => { const x = Math.round(i * steg), y = Math.round(j * steg); return i < 0 || j < 0 || x >= w || y >= h ? 0 : A[(y * w + x) * 4 + 3] / 255; }, seg = [], px = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : A[(y * w + x) * 4 + 3] / 255), glatt = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u_ = x - i, v = y - j; return bland(bland(px(i, j), px(i + 1, j), u_), bland(px(i, j + 1), px(i + 1, j + 1), u_), v); };
    for (let j = -1; j < ny; j++) for (let i = -1; i < nx; i++) {
        const v = [a(i, j), a(i + 1, j), a(i + 1, j + 1), a(i, j + 1)], k = v.map((x) => x > 0.5), n = k[0] + k[1] + k[2] + k[3]; if (!n || n === 4) continue;
        const kant = [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]], pk = []; for (let e = 0; e < 4; e++) { const p = v[e], q = v[(e + 1) % 4]; if (p > 0.5 === q > 0.5) continue; const [x0, y0, x1, y1] = kant[e]; let l = 0, h_ = 1; for (let n_ = 0; n_ < 5; n_++) { const z = (l + h_) / 2, v_ = glatt((i + x0 + (x1 - x0) * z) * steg, (j + y0 + (y1 - y0) * z) * steg); if (v_ > 0.5 === p > 0.5) l = z; else h_ = z; } const m = (l + h_) / 2; pk.push([(i + x0 + (x1 - x0) * m) * steg, (j + y0 + (y1 - y0) * m) * steg]); }
        for (let e = 0; e + 1 < pk.length; e += 2) seg.push([pk[e], pk[e + 1]]);
    } return seg;
}
/** Et papirklipp. Styres med vipp (0 = ligger mot kamera, 1 = står), rot (splint), dx/dy/dz (slisse), bak (vipp bakover). */
class Klipp {
    constructor(opp, tegning, { x = 0, z = 0, lag = 0, tykk = 0.07, forelder = null, dz = 0, glod = 0, bak, rim, biss, nav } = {}) {
        const { lerret, boks, k } = tegning; this.hengsel = new T.Group(); this.ark = new T.Group(); this.hengsel.add(this.ark); this.o = { x, z, lag, dz }; this.barn = []; this.rot = 0; this.dx = 0; this.dy = 0; this.dz = dz; this.vipp = 1; this.synlig = true; this.skala = 1; this.sving = 0;
        const [x0, y0, x1, y1] = boks, w = x1 - x0, h = y1 - y0, nx = Math.max(1, Math.ceil(w / 0.55)), ny = Math.max(1, Math.ceil(h / 0.9)), P = [], N = [], V = [], D = [], I = [], pkt = (px, py, pz, n, a, b, d) => { P.push(px, py, pz); N.push(...n); V.push(a, b); D.push(d); return P.length / 3 - 1; };
        for (const [z_, n, d] of [[tykk / 2, [0, 0, 1], 0], [-tykk / 2, [0, 0, -1], 1]]) { const s = P.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pkt(x0 + (w * i) / nx, -(y0 + (h * j) / ny), z_, n, i / nx, 1 - j / ny, d); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = s + j * (nx + 1) + i, r = q + nx + 1; d ? I.push(q, q + 1, r, q + 1, r + 1, r) : I.push(q, r, q + 1, q + 1, r, r + 1); } }
        for (const [a, b] of omriss(lerret, k * 4)) { const o = 0.5, A = [x0 + (a[0] + o) / k / 100, -(y0 + (a[1] + o) / k / 100)], B = [x0 + (b[0] + o) / k / 100, -(y0 + (b[1] + o) / k / 100)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, n = [(B[1] - A[1]) / l, -(B[0] - A[0]) / l, 0], q = [pkt(...A, tykk / 2, n, 0, 0, 2), pkt(...B, tykk / 2, n, 0, 0, 2), pkt(...B, -tykk / 2, n, 0, 0, 2), pkt(...A, -tykk / 2, n, 0, 0, 2)]; I.push(q[0], q[1], q[2], q[0], q[2], q[3], q[2], q[1], q[0], q[3], q[2], q[0]); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); g.setAttribute('aDel', new T.Float32BufferAttribute(D, 1)); g.setIndex(I);
        this.rute = nx * ny * 6; this.mat = materiale(opp, tekstur(lerret), { glod, bak, rim, biss }); this.nett = new T.Mesh(g, this.mat); this.nett.frustumCulled = false; this.nett.klipp = this; this.ark.add(this.nett); this.forelder = forelder; (forelder ? forelder.ark : opp.gruppe).add(this.hengsel); if (forelder) forelder.barn.push(this); this.boks = boks; this.h = h; this.oppd();
    }
    set glod(v) { this.mat.uniforms.uGlod.value = v; }
    set tone(v) { this.mat.uniforms.uTone.value = v; }
    farge(r, g, b) { this.mat.uniforms.uFarg.value.set(r, g, b); }
    oppd() { const { x, z, lag } = this.o; this.hengsel.visible = this.synlig; if (this.forelder) { this.hengsel.position.set(x + this.dx, z + this.dy, this.dz); this.hengsel.rotation.set((1 - this.vipp) * Math.PI / 2, 0, this.rot); } else { this.hengsel.position.set(x, 0.05 + lag * 0.09 * (1 - klem(this.vipp)), z); this.hengsel.rotation.set((1 - this.vipp) * Math.PI / 2, this.sving, 0); this.ark.position.set(this.dx, this.dy, this.dz); this.ark.rotation.z = this.rot; } this.ark.scale.setScalar(this.skala); this.dybde = (this.forelder ? this.forelder.dybde : z) + this.dz; this.nett.renderOrder = -this.dybde * (this.vipp > 0.5 ? 1 : 0.01); } // det fremste tegnes først, så det som er skjult koster lite
}
/** Et oppslag: venstre og høyre side med trykk, og klippene som hører til. */
export class Oppslag {
    constructor(navn) { this.navn = navn; this.gruppe = new T.Group(); this.u = { uBlad: u(0), uRolle: u(0), uFlat: u(1), uLoft: u(0), uSenk: u(0) }; this.klipp = []; }
    async trykk(svg, ppu = 105) { // tegneflate: x -1000..1000, y -720..720 (y = -720 er bakkanten)
        const { L, D } = BOK, t = await tilLerret(svg, [-L * 100, -D * 50, L * 100, D * 50], { ppu, kant: 0, haand: 3 }), nx = 60, nz = 12;
        const g = new T.PlaneGeometry(2 * L, D, nx * 2, nz).rotateX(-Math.PI / 2); const [x0, y0, x1, y1] = t.boks, uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) - x0) / (x1 - x0), 1 - (ps.getZ(i) - y0) / (y1 - y0)); g.setAttribute('aDel', new T.Float32BufferAttribute(new Float32Array(uv.count), 1));
        // Venstre og høyre halvdel deler hjørnene i ryggen, så de henger sammen når sida blas.
        this.side = new T.Mesh(g, materiale(this, tekstur(t.lerret), { side: 1, biss: -9 })); this.side.frustumCulled = false; this.side.renderOrder = 50; this.side.material.uniforms.uBilde.value.anisotropy = 4; this.gruppe.add(this.side); return this;
    }
    async klippUt(svg, boks, o = {}) { const k = new Klipp(this, await tilLerret(svg, boks, { froe: ++frø, ...o }), o); this.klipp.push(k); return k; }
    oppd() { this.klipp.forEach((k) => k.oppd()); }
}
/** Trebord, bokperm og sidebunker. */
export async function lagBord(treSvg, permSvg) {
    const gr = new T.Group(), { L, D, G } = BOK, flat = async (svg, b, w, d, y, ppu, side = 1) => { const t = await tilLerret(svg, b, { ppu, kant: 0, haand: 0 }); const g = new T.PlaneGeometry(w, d, 1, 1).rotateX(-Math.PI / 2); g.translate(0, y, 0); g.setAttribute('aDel', new T.Float32BufferAttribute([0, 0, 0, 0], 1)); return { g, tex: tekstur(t.lerret), side }; };
    const enkel = (tex, vs = '') => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...F, uBilde: u(tex) }, vertexShader: `varying vec2 vUv;varying vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;vUv=uv;${vs}gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: LYSKODE + FALL + `uniform sampler2D uBilde;uniform float uSkyggePass;varying vec2 vUv;varying vec3 vP,vN;void main(){if(uSkyggePass>.5){gl_FragColor=vec4(1.);return;}vec3 a=texture2D(uBilde,vUv).rgb;a*=a;vec3 N=normalize(vN);if(dot(N,uKam-vP)<0.)N=-N;vec3 c=lyssett(a,vP,N,0.,fall(vP));vec3 H=normalize(normalize(uLampe-vP)+normalize(uKam-vP));c+=uLampeF*pow(max(dot(N,H),0.),30.)*.05*a.r*8.;gl_FragColor=vec4(c,1.);}` });
    const b = await flat(treSvg, [-3200, -2000, 3200, 2000], 64, 40, -0.3, 40); b.g.translate(0, 0, -4); gr.add(new T.Mesh(b.g, enkel(b.tex)));
    // mørk vegg med et svakt gjenskinn av lampa, så mørke klipp skiller seg fra rommet
    const v = new T.Mesh(new T.PlaneGeometry(130, 70).translate(0, 20, -26), new T.ShaderMaterial({ uniforms: { ...F }, vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 vP;uniform vec3 uLampeF;uniform float uSkyggePass;void main(){if(uSkyggePass>.5)discard;vec2 q=(vP.xy-vec2(-3.,7.))/vec2(26.,15.);float g=exp(-dot(q,q));float s=smoothstep(.0,.05,abs(fract(vP.x/5.2+.3)-.5));gl_FragColor=vec4((uLampeF*vec3(.026,.016,.010)+.002)*g*(.6+.4*s)*smoothstep(-1.5,7.,vP.y),1.);}' })); gr.add(v);
    const p = await flat(permSvg, [-1050, -765, 1050, 765], 21, 15.3, 0.02, 60); gr.add(new T.Mesh(p.g, enkel(p.tex))); const pk = new T.BoxGeometry(21, 0.3, 15.3); pk.translate(0, -0.15, 0); gr.add(new T.Mesh(pk, enkel(p.tex)));
    // Bunken: forkant og ytterkanter med streker for hvert ark
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const q = c.getContext('2d'), r = tilfeldig(5); q.fillStyle = '#dcc79c'; q.fillRect(0, 0, 64, 256); for (let i = 0; i < 90; i++) { q.fillStyle = `rgba(${r() > 0.6 ? '90,60,30' : '255,240,205'},${r(0.15, 0.6)})`; q.fillRect(0, r(0, 256), 64, r(1, 3)); } const st = tekstur(c);
    const g = new T.BufferGeometry(), P_ = [], N_ = [], V_ = [], I_ = [], hoy = (s) => G * (1 - 0.8 * Math.exp(-s * 2.3) - 0.1 * klem((s - 4) / 6) ** 2 * (3 - 2 * klem((s - 4) / 6))) - 0.012;
    for (const z of [D / 2 - 0.03, -D / 2 + 0.03]) { const s = P_.length / 3; for (let i = 0; i <= 80; i++) { const x = -L + (2 * L * i) / 80; P_.push(x, 0, z, x, hoy(Math.abs(x)), z); N_.push(0, 0, 1, 0, 0, 1); V_.push(x, 0, x, 1); if (i < 80) I_.push(s + i * 2, s + i * 2 + 1, s + i * 2 + 2, s + i * 2 + 1, s + i * 2 + 3, s + i * 2 + 2); } }
    for (const x of [-L + 0.03, L - 0.03]) { const s = P_.length / 3; P_.push(x, 0, -D / 2, x, hoy(L), -D / 2, x, 0, D / 2, x, hoy(L), D / 2); for (let i = 0; i < 4; i++) N_.push(1, 0, 0); V_.push(0, 0, 0, 1, 1, 0, 1, 1); I_.push(s, s + 1, s + 2, s + 1, s + 3, s + 2); }
    g.setAttribute('position', new T.Float32BufferAttribute(P_, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N_, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V_, 2)); g.setIndex(I_); gr.add(new T.Mesh(g, enkel(st))); gr.children.forEach((m) => { m.frustumCulled = false; m.renderOrder = 60; }); return gr;
}

const SK = 1536, skyggeRT = new T.WebGLRenderTarget(SK, SK, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthTexture: new T.DepthTexture(SK, SK, T.UnsignedIntType) }); skyggeRT.depthTexture.minFilter = skyggeRT.depthTexture.magFilter = T.NearestFilter;
const lysKam = new T.OrthographicCamera(-14.5, 14.5, 12.5, -10.5, 5, 62);
/** Kalles for hvert delbilde: flytter lampa litt (myke skygger) og kamera litt (dybdeuskarphet), og tegner skyggekartet. */
export const foerBilde = (aper, fokus) => (renderer, scene, kamera, i, n) => {
    const r = Math.sqrt((i + 0.5) / n), v = i * 2.39996, L = F.uLampe.value; lysKam.position.set(L.x + Math.cos(v) * r * LYS.radius, L.y + Math.sin(v) * r * LYS.radius * 0.55, L.z - Math.sin(v) * r * LYS.radius * 0.8); lysKam.lookAt(0, 1.5, 0); lysKam.updateMatrixWorld();
    F.uSkyggePass.value = 1; F.uKart.value = TOM; renderer.setRenderTarget(skyggeRT); renderer.setClearColor(0, 1); renderer.clear(); const K = []; scene.traverseVisible((m) => m.klipp && K.push(m)); K.forEach((m) => m.geometry.setDrawRange(m.klipp.vipp > 0.02 || m.klipp.forelder ? 0 : m.klipp.rute, m.klipp.rute)); renderer.render(scene, lysKam); K.forEach((m) => m.geometry.setDrawRange(0, Infinity)); F.uSkyggePass.value = 0; F.uKart.value = skyggeRT.depthTexture; F.uLysVP.value.multiplyMatrices(lysKam.projectionMatrix, lysKam.matrixWorldInverse);
    if (aper) { // vri kamera rundt fokuspunktet
        const x = Math.cos(v * 1.7) * r * aper, y = Math.sin(v * 1.7) * r * aper, e = kamera.matrixWorld.elements; kamera.position.x += e[0] * x + e[4] * y; kamera.position.y += e[1] * x + e[5] * y; kamera.position.z += e[2] * x + e[6] * y; const p = kamera.projectionMatrix.elements; p[8] -= (p[0] * x) / fokus; p[9] -= (p[5] * y) / fokus; kamera.projectionMatrixInverse.copy(kamera.projectionMatrix).invert(); kamera.updateMatrixWorld();
    }
};
/** Boka: oppslag etter hverandre, og hvilken side som blas akkurat nå. blader: [[start, varighet], ...] mellom oppslagene. */
export class Bok {
    constructor(bord, oppslag, blader) { this.scene = new T.Scene(); this.scene.matrixWorldAutoUpdate = true; this.scene.add(bord); this.oppslag = oppslag; this.blader = blader; oppslag.forEach((o) => this.scene.add(o.gruppe)); F.uFiber.value = lagFiber(); }
    sett(t) {
        const ute = this.oppslag.map(() => 0); let i = 0; this.blader.forEach(([s, d], k) => { if (t >= s + d) i = k + 1; });
        this.oppslag.forEach((o) => { o.gruppe.visible = false; o.u.uRolle.value = 0; o.u.uFlat.value = 1; o.u.uLoft.value = 0; o.u.uSenk.value = 0; }); const A = this.oppslag[i], bl = this.blader[i]; A.gruppe.visible = true; A.oppd();
        if (bl && t > bl[0]) { const q = klem((t - bl[0]) / bl[1]), B = this.oppslag[i + 1]; const e = q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q), v = bland(q, e, 0.75); B.gruppe.visible = true; B.oppd(); A.u.uRolle.value = 1; B.u.uRolle.value = 2; A.u.uBlad.value = B.u.uBlad.value = v; A.u.uFlat.value = 1 - 0.93 * klem((q - 0.3) * 4); B.u.uFlat.value = 0.12 + 0.88 * klem((q - 0.45) * 4); A.u.uSenk.value = 0.16 * klem((q - 0.5) * 5); B.u.uSenk.value = 0.14 * (1 - klem((q - 0.35) * 5)); B.u.uLoft.value = 0.03 * (1 - klem((q - 0.97) * 33)); }
        return ute;
    }
}
/** Fjærende bevegelse fra 0 til 1, med et lite overslag som i en mekanisk bok. */
export const sprett = (t, fra, d = 0.9, mykhet = 0.10) => { const x = (t - fra) / d; if (x <= 0) return 0; if (x >= 1.9) return 1; return 1 - Math.exp(-4.6 * x) * (Math.cos(5.2 * x) + 0.6 * Math.sin(5.2 * x)) * (1 - mykhet * 0) * (1 - klem((x - 1.5) / 0.4)); };
