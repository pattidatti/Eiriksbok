// Perlemor i tre: en verden av mørkt, polert treverk med innfelt skjell, slik håndverkere på øyene i Stillehavet har felt perlemor inn i kanoer, skåler og figurer.
// Havet er lange trelameller som løftes av dønningene. Himmelen er en dreid skål av ibenholt med stjerner av skjell. Alt er ekte 3D med eget lys, skygge, dybde og uskarphet.
// Bruk: legg ting i `S`, sett `lys`, og kall `bilde({ t, kam(t) -> {fra, mot, fov, fokus, blender}, foer(t) })`. Overflatene hører til tingen og står i ro. Bare lyset flytter seg.
import * as T from 'three';
export const W = 1920, H = 1080, PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new T.Vector3(x, y, z);
export const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), myk = (a, b, x) => { x = kl((x - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); }, bl = (a, b, k) => a + (b - a) * k;
export const tilf = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const farge = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const px = Math.min(1920, +(new URLSearchParams(location.search).get('w') || 1920)), uw = Math.max(480, px), uh = Math.round((uw * 9) / 16), pw = uw > 1300 ? Math.round(uw * 0.75) : uw, ph = Math.round((pw * 9) / 16);
export const ren = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: false, powerPreference: 'high-performance' }); ren.setPixelRatio(1); ren.setSize(uw, uh, false); ren.autoClear = false; ren.outputColorSpace = T.LinearSRGBColorSpace; ren.toneMapping = T.NoToneMapping;
export const S = new T.Scene(), kamera = new T.PerspectiveCamera(30, W / H, 0.2, 3000), skyggekam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 160);
// ---- felles verdier
const SK = 2048, skyggeRT = new T.WebGLRenderTarget(SK, SK, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); skyggeRT.depthTexture = new T.DepthTexture(SK, SK, T.UnsignedIntType);
// Støy: hver bildeprikk har verdien sin, og verdien i laget over. Da holder ett oppslag for støy i tre retninger.
const stoy = (() => { const n = 256, r = tilf(9), v = Array.from({ length: n * n }, r), d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = (y * n + x) * 4; d[q] = v[y * n + x] * 255; d[q + 1] = v[((y + 239) % n) * n + ((x + 37) % n)] * 255; d[q + 3] = 255; } const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
export const G = { uSty: { value: stoy }, uT: { value: 0 }, uKam: { value: V() }, uL: { value: V(0.3, 0.6, 0.4) }, uLc: { value: V(1, 1, 1) }, uTopp: { value: V() }, uHor: { value: V() }, uGlod: { value: V() }, uBunn: { value: V() }, uAmb: { value: 1 }, uTake: { value: 0.004 }, uP: { value: V(0, 1, 0) }, uPc: { value: V() }, uSm: { value: new T.Matrix4() }, uSt: { value: skyggeRT.depthTexture }, uRot: { value: new T.Vector2(1, 0) }, uSr: { value: 1 }, uHx: { value: new Float32Array(12) }, uLag: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 0, 1)) }, uBane: { value: new T.Vector4(0, 0, 0, 0) }, uVind: { value: 1 }, uHogde: { value: 1 }, uBaat: { value: new T.Vector4(0, 0, 0, 0) }, uStj: { value: 1 }, uVer: { value: 0 }, uSlor: { value: 0 } };
export const lys = { retning: V(0.3, 0.6, 0.4), farge: V(1, 1, 1), topp: V(), horisont: V(), glod: V(), bunn: V(), punkt: V(0, 1, 0), punktfarge: V(), radius: 14, fokus: V(), eksp: 1, tåke: 0.004, stjerner: 1, bloom: 0.5 };
// ---- dønningene, likt i JS og GLSL: [retning x, z, bølgelengde, høyde, fart]
export const DONN = [[1, 0.1, 30, 0.62, 4.6], [0.94, -0.34, 17, 0.2, 3.4], [0.5, 0.87, 11, 0.09, 2.6]];
export const hav = (x, z, t) => { let y = 0, dx = 0, dz = 0; for (const [a, b, l, h, f] of DONN) { const k = TAU / l, q = (a * x + b * z + f * t) * k; y += h * Math.sin(q); dx += h * k * a * Math.cos(q); dz += h * k * b * Math.cos(q); } const g = G.uHogde.value; return [y * g, dx * g, dz * g]; };
const GLSL = `
uniform float uT,uAmb,uTake,uSr,uHogde,uStj,uVer;uniform vec3 uKam,uL,uLc,uTopp,uHor,uGlod,uBunn,uP,uPc;uniform mat4 uSm;uniform sampler2D uSt,uSty;uniform vec2 uRot;uniform vec4 uLag[6],uBaat,uBane;
#ifndef POR
#define POR 1.
#endif
const float uPor=POR;
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 r=texture2D(uSty,(i.xy+vec2(37.,239.)*i.z+f.xy+.5)/256.).rg;return mix(r.x,r.y,f.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
const HAVGL = `vec3 hav(vec2 p){float y=0.;vec2 d=vec2(0);${DONN.map(([a, b, l, h, f]) => `{float k=${(TAU / l).toFixed(6)},q=(dot(vec2(${a.toFixed(3)},${b.toFixed(3)}),p)+${f.toFixed(3)}*uT)*k;y+=${h.toFixed(3)}*sin(q);d+=${h.toFixed(3)}*k*cos(q)*vec2(${a.toFixed(3)},${b.toFixed(3)});}`).join('')}
 float s=uHogde*mix(1.,.12,lagune(p));return vec3(y,d)*s;}`;
const LAG = `float lagune(vec2 p){float m=0.;for(int i=0;i<6;i++){vec4 l=uLag[i];if(l.z>0.)m=max(m,(1.-smoothstep(l.z*.62,l.z,length(p-l.xy)))*l.w);}return m;}`;
const VERT = `${GLSL}${LAG}${HAVGL}
attribute vec3 aC;attribute vec4 aM;attribute vec3 aG;varying vec3 vP,vN,vC,vG;varying vec4 vM;
#ifdef SKINN
attribute vec4 aB;uniform mat4 uB[12];
#endif
#ifdef INST
attribute mat4 iM;attribute vec3 iC;
#endif
#ifdef HAV
varying vec3 vH;
#endif
void main(){vec3 p=position,n=normal;vC=aC;vM=aM;vG=aG;
#ifdef SKINN
mat4 b=uB[int(aB.x)]*aB.z+uB[int(aB.y)]*aB.w;p=(b*vec4(p,1.)).xyz;n=mat3(b)*n;
#endif
#ifdef HAV
{float br=${'LAMELL'};float ix=position.x+floor(uKam.x/br);float x0=(ix+.5)*br,u=aG.x,z=position.z+floor(uKam.z/4.)*4.;vec3 h=hav(vec2(x0,z));float wx=x0+u*br*.5*.965;
 float til=h.y*.85;float prof=aG.y;vec2 q=vec2(x0,z)-uBaat.xy;float ca=cos(uBaat.z),sa=sin(uBaat.z);vec2 bq=vec2(ca*q.x+sa*q.y,-sa*q.x+ca*q.y);
 float under=(1.-smoothstep(6.6,8.,abs(bq.x)))*(1.-smoothstep(.2,.5,abs(abs(bq.y)-1.55)))*uBaat.w;
 float kjol=uBaat.w*exp(-max(0.,abs(bq.x)-8.)*.09)*.0;
 p=vec3(wx,h.x+til*(wx-x0)+prof+(h1(ix)-.5)*.05,z);n=normalize(vec3(-til,1.,-h.z)+vec3(normal.x*1.2,0.,0.)*1.);if(aG.z>.5)n=vec3(sign(u),0.,0.);vH=vec3(ix,u,z);vM=vec4(0.,1.,h1(ix+7.),aG.z);}
#endif
#ifdef INST
mat4 m=modelMatrix*iM;vC*=iC;
#else
mat4 m=modelMatrix;
#endif
vec4 w=m*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(m)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `${GLSL}${LAG}varying vec3 vP,vN,vC,vG;varying vec4 vM;
#ifdef HAV
varying vec3 vH;
#endif
vec3 himmel(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uTopp,1.-exp(-y*3.4));float s=max(dot(normalize(vec3(d.x,d.y*.6,d.z)),normalize(vec3(uL.x,uL.y*.6,uL.z))),0.);c+=uGlod*(pow(s,6.)*.35+pow(s,40.)*.8);return mix(c,uBunn,smoothstep(.02,-.25,d.y));}
float skygge(vec3 p,vec3 n){vec4 s=uSm*vec4(p+n*.02*uSr,1.);vec3 q=s.xyz/s.w*.5+.5;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.)return 1.;float a=0.,r=1.6/2048.;for(int i=0;i<4;i++){float f=float(i);vec2 o=vec2(cos(f*2.4),sin(f*2.4))*sqrt(f+.5)*r;o=vec2(o.x*uRot.x-o.y*uRot.y,o.x*uRot.y+o.y*uRot.x);a+=step(q.z-.0012,texture2D(uSt,q.xy+o).r);}return a*.25;}
vec3 tre(vec3 g,vec3 c,float fro){vec3 q=g+fro*17.;float n=n3(q*vec3(.55,2.2,2.2));float r=length(q.yz-vec2(3.,2.)*fro)*24.+n*7.;float a=.5+.5*sin(r*3.1);a=a*a*(3.-2.*a);float f=n3(q*vec3(2.6,58.,58.)),f2=n3(q*vec3(.9,17.,17.));
 vec3 k=mix(c*vec3(.60,.54,.50),c*vec3(1.14,1.1,1.03),.25+.5*a+.25*f2);k*=.80+.34*f;float por=smoothstep(.80,.92,n3(q*vec3(5.,90.,90.)));return k*(1.-.35*por*uPor);}
vec3 regn(float x){return .5+.5*cos(6.2832*(x+vec3(.0,.36,.68)));}
vec3 skjell(vec3 g,vec3 n,vec3 v,float fro,float paua,out float gl){vec3 q=g*1.0+fro*31.;float a=n3(q*2.1),b=n3(q*vec3(5.,5.,5.)+a*3.);float w=a*1.5+b*.5;float nv=clamp(dot(n,v),0.,1.);float fase=w*1.25+(1.-nv)*.85+dot(v,vec3(.7,.35,.5))*.5+fro;
 vec3 r=regn(fase);float lin=.5+.5*sin(w*70.+b*8.);vec3 kvit=mix(vec3(.80,.80,.74),vec3(.93,.90,.84),b);vec3 lysk=mix(kvit,r*vec3(.95,1.02,1.08),.42)*(.88+.14*lin);
 vec3 mork=mix(vec3(.006,.10,.13),r*vec3(.20,.62,.62)+vec3(.0,.05,.07),.35+.65*smoothstep(.25,.8,b))*(.45+.75*lin);gl=.75+.5*lin;return mix(lysk,mork,paua);}
void main(){vec3 n=normalize(vN);
#ifndef HAV
if(!gl_FrontFacing)n=-n;
#endif
vec3 v=normalize(uKam-vP);float av=distance(uKam,vP);vec3 g=vG;float ns=vM.x,glans=vM.y,ao=vM.w,paua=0.,glo=1.,sj=0.,bane=0.,spd=1.;vec3 c=vC;
#include <monster>
 vec3 trec=ns<.999?tre(g,c,vM.z):c;vec3 ks=vec3(0.);float gg=1.;if(ns>.001){ks=skjell(g,n,v,vM.z,paua,gg);ks*=mix(vec3(1),c,vC.x<.0?0.:sj);}
 vec3 alb=mix(trec,ks,ns);
 float ndl=dot(n,uL),sh=ndl>-.1?skygge(vP,n):0.;float dif=max(ndl,0.)*sh;vec3 r=reflect(-v,n);float nv=max(dot(n,v),0.);float fr=.045+.955*pow(1.-nv,5.);
 vec3 amb=mix(uBunn,mix(uHor,uTopp,.6),.5+.5*n.y)*uAmb+uHor*.18*uAmb*(1.-abs(n.y));
 vec3 lp=uP-vP;float ld=length(lp);lp/=ld;float pd=max(dot(n,lp)*.85+.15,0.)/(.35+ld*ld*.22);
 vec3 ut=alb*mix(1.,glo,.28)*(uLc*dif+amb*ao+uPc*pd*(.4+.6*ao));
 vec3 h=normalize(uL+v);float nh=max(dot(n,h),0.);float pw=mix(26.,190.,glans)*mix(1.,.16,ns*step(1.01,glo)),sp=pow(nh,pw)*(pw+8.)*.026;vec3 env=himmel(r)*(.35+.65*ao);
 vec3 h2v=normalize(lp+v);float sp2=pow(max(dot(n,h2v),0.),pw*.5)*(pw*.5+8.)*.022/(.35+ld*ld*.32);
 vec3 spc=(uLc*sp*sh+uPc*sp2)*mix(vec3(1.),ks*1.6,ns);
 ut+=spc*mix(.045+.4*fr,.55,ns)*glans*ao*mix(1.,glo,spd)*mix(spd,1.,step(.999,spd));ut+=env*mix(fr*glans*.8,.30+fr*.5,ns)*mix(vec3(1.),ks*1.15,ns)*ao;
 #ifdef HAV
 ut+=mix(.16,1.,clamp(uStj,0.,1.))*spd*(uLc*pow(nh,34.)*1.3+uLc*pow(nh,200.)*3.*step(.62,h2(floor(vP.xz*vec2(1.25,.9)))))*sh*(.12+fr)*(1.-ns*.5)*(1.-side);
 #endif
 #ifdef EGENLYS
 ut+=ks*ns*uStj*EGENLYS;
 #endif
 float tk=1.-exp(-av*uTake);vec3 dd=-v;ut=mix(ut,himmel(vec3(dd.x,max(dd.y,.0),dd.z)),tk);
 gl_FragColor=vec4(ut,1.);}`;
/** Lager materialet. monster = GLSL som kan endre n, c, ns (skjellmengde), glans, paua, ao, g. */
export function mat(monster = '', def = {}, uni = {}, o = {}) { const F = Object.keys(uni).filter((k) => typeof uni[k].value === 'number').map((k) => `uniform float ${k};`).join('') + FRAG.replace('#include <monster>', () => monster), f = { uniforms: { ...G, ...uni }, defines: { LAMELL: '0.8', ...def }, vertexShader: VERT, side: o.side ?? T.DoubleSide }; const m = new T.ShaderMaterial({ ...f, fragmentShader: F }); m.skygge = o.skygge === false ? null : new T.ShaderMaterial({ ...f, vertexShader: VERT, colorWrite: false, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' }); return m; }
export const M = { tre: mat() };
/** Gir geometrien farge, skjellmengde, glans, frø og åreretning. akse: hvilken vei årene går. */
export function kle(g, { c = '#6b3a1c', skjell = 0, glans = 0.6, fro = 0.3, akse = 'x', sk = 1, ao = 1 } = {}) { const p = g.attributes.position, n = p.count, C = new Float32Array(n * 3), A = new Float32Array(n * 4), Q = new Float32Array(n * 3), f = typeof c === 'string' ? farge(c) : c, i0 = { x: [0, 1, 2], y: [1, 0, 2], z: [2, 0, 1] }[akse]; for (let i = 0; i < n; i++) { C.set(f, i * 3); A.set([skjell, glans, fro, ao], i * 4); for (let k = 0; k < 3; k++) Q[i * 3 + k] = p.array[i * 3 + i0[k]] * sk; } g.setAttribute('aC', new T.BufferAttribute(C, 3)); g.setAttribute('aM', new T.BufferAttribute(A, 4)); g.setAttribute('aG', new T.BufferAttribute(Q, 3)); if (!g.attributes.normal) g.computeVertexNormals(); return g; }
/** Slår sammen kledde geometrier til én. liste: [geometri, matrise?] */
export function samle(liste) { const ut = new T.BufferGeometry(), navn = ['position', 'normal', 'aC', 'aM', 'aG'], L = liste.map((x) => (Array.isArray(x) ? x : [x])).map(([g, m]) => { g = g.clone(); if (m) g.applyMatrix4(m); return g; }), ant = L.map((g) => g.attributes.position.count); for (const k of navn) { const s = L[0].attributes[k].itemSize, a = new Float32Array(ant.reduce((q, n) => q + n * s, 0)); let o = 0; for (const g of L) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } ut.setAttribute(k, new T.BufferAttribute(a, s)); } const ix = new Uint32Array(L.reduce((q, g, i) => q + (g.index ? g.index.count : ant[i]), 0)); let o = 0, v = 0; L.forEach((g, i) => { const n = g.index ? g.index.count : ant[i]; for (let k = 0; k < n; k++) ix[o++] = v + (g.index ? g.index.array[k] : k); v += ant[i]; }); ut.setIndex(new T.BufferAttribute(ix, 1)); return ut; }
export const net = (g, m = M.tre, far = S) => { const n = new T.Mesh(g, m); n.frustumCulled = !m.defines?.SKINN && !m.defines?.HAV; far?.add(n); return n; };
export const mtr = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), Array.isArray(s) ? V(...s) : V(s, s, s));
/** Rør langs punkter, med radius som kan variere (r0 til r1). */
export function ror(pkt, r0, r1 = r0, seg = 24, rad = 8, o = {}) { const k = new T.CatmullRomCurve3(pkt.map((p) => (p.isVector3 ? p : V(...p)))), g = new T.TubeGeometry(k, seg, 1, rad, false), p = g.attributes.position; for (let i = 0; i <= seg; i++) { const c = k.getPointAt(i / seg), r = bl(r0, r1, i / seg); for (let j = 0; j <= rad; j++) { const q = i * (rad + 1) + j; p.setXYZ(q, c.x + (p.getX(q) - c.x) * r, c.y + (p.getY(q) - c.y) * r, c.z + (p.getZ(q) - c.z) * r); } } return kle(g, o); }
export function boks(x, y, z, o = {}, b = 0.012) { const s = new T.Shape(), a = x / 2 - b, c = y / 2 - b; s.moveTo(-a, -c); s.lineTo(a, -c); s.lineTo(a, c); s.lineTo(-a, c); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: z - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }); g.translate(0, 0, -z / 2 + b); return kle(g, o); }
// ---- havet: lameller på tvers av dønningen, med innfelte skjellflak
export function lagHav({ br = 0.8, antall = 400, bredde = 620 } = {}) {
    const prof = [[-1, -1.3, 1], [-1, -0.05, 1], [-1, -0.05, 0], [-0.8, 0.012, 0], [-0.4, 0.035, 0], [0, 0.042, 0], [0.4, 0.035, 0], [0.8, 0.012, 0], [1, -0.05, 0], [1, -0.05, 1], [1, -1.3, 1]], nx = [-1, -1, -0.5, -0.24, -0.08, 0, 0.08, 0.24, 0.5, 1, 1], zs = []; for (let z = 0, d = 0.9; z < bredde / 2; z += d, d *= 1.065) zs.push(z); const Z = [...zs.slice(1).reverse().map((z) => -z), ...zs], P = [], N = [], Q = [], ix = [], np = prof.length;
    const rekke = Array.from({ length: antall }, (_, i) => i).sort((a, b) => Math.abs(a - antall / 2) - Math.abs(b - antall / 2)); /* nærmest først, så det bak ikke tegnes to ganger */ const RX = 20, RZ = 12, ruter = new Map(); for (const s of rekke) { const b = P.length / 3; Z.forEach((z, j) => prof.forEach(([u, y, side], k) => { P.push(s - antall * 0.5, 0, z); N.push(nx[k], 1, 0); Q.push(u, y, side); if (j && k && k !== 2 && k !== 9) { const q = b + j * np + k, n = Math.floor(s / RX) * 100 + Math.floor((j - 1) / RZ); if (!ruter.has(n)) ruter.set(n, []); if (Math.abs(s - antall / 2) > 70) { if (![1, 5, 8, 10].includes(k)) return; const w = k === 5 || k === 8 ? k - 3 : k - 1, r = b + j * np + w; ruter.get(n).push(r - np, q - np, r, q - np, q, r); return; } ruter.get(n).push(q - np - 1, q - np, q - 1, q - np, q, q - 1); } })); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aG', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('aC', new T.BufferAttribute(new Float32Array(P.length), 3)); g.setAttribute('aM', new T.BufferAttribute(new Float32Array((P.length / 3) * 4), 4));
    const m = mat(`
 if(uBaat.w>.5){vec2 q=vP.xz-uBaat.xy;float ca=cos(uBaat.z),sa=sin(uBaat.z);vec2 k=vec2(ca*q.x+sa*q.y,-sa*q.x+ca*q.y);if(abs(abs(k.y)-1.55)<.40*(1.-pow(min(1.,abs(k.x)/9.),3.4))-.02)discard;}
 float ix=vH.x,u=vH.y,z=vH.z,side=step(.5,vM.w);vec2 w=vec2((ix+.5)*LAMELL,z);ao=mix(1.,.35,side)*(.55+.45*smoothstep(1.,.86,abs(u)));
 float L=7.+4.*h1(ix+3.),zz=z+h1(ix)*40.,pl=floor(zz/L),fz=fract(zz/L)*L;float seed=h2(vec2(ix,pl));vM.z;
 float lg=lagune(w);g=vec3(z,u*.4,ix*3.7+pl*2.3);
 c=mix(vec3(.010,.042,.082),vec3(.016,.072,.112),seed)*mix(1.5,.75,clamp(uStj,0.,1.));c=mix(c,vec3(.03,.23,.24),lg);
 float skjot=smoothstep(.05,.02,min(fz,L-fz));ao*=1.-.7*skjot;
 // skjellflak: lange linser midt på lamellen, noen tett, noen spredt
 float cl=1.7+1.3*h1(ix+11.),ci=floor(zz/cl),cf=fract(zz/cl)*2.-1.,hs=h2(vec2(ix*1.7,ci));float form=.58*(1.-cf*cf)*(.45+.8*hs);float tett=mix(.10,.44,smoothstep(.45,.75,n2(w*vec2(.045,.018)+3.)));tett=mix(tett,.6,lg);
 float kant=abs(u+(h2(vec2(ix,ci+5.))-.5)*.5)-form;float aa=clamp(av*.004,.02,.6);float fl=mix(.5,.85,clamp(uStj,0.,1.))*(1.-.75*smoothstep(25.,110.,av))*step(hs,tett)*(1.-side)*smoothstep(aa,-aa,kant);
 // tynn sølvstripe langs kanten på enkelte lameller
 float st=.5*step(.82,h1(ix+21.))*(1.-side)*smoothstep(aa*.6+.02,.0,abs(abs(u)-.72)-.018);
 ns=max(fl,st*.85);float fj=smoothstep(60.,260.,av),ff=smoothstep(22.,85.,av);ao=mix(ao,.80,ff);n=normalize(mix(n,vec3(n.x*.6,1.,n.z),ff));spd=(1.-.85*ff)*mix(.45,1.,clamp(uStj,0.,1.));ns=mix(ns,.20,fj*(1.-side));glans=mix(.62,1.,ns);paua=mix(mix(.25,.9,h2(vec2(ix*2.1,ci))),.62,lg*.9);paua=mix(paua,.45,fj);g=mix(g,vec3(z*1.3,u,ix*2.),step(.5,ns));
 if(uBane.z>.001){vec2 b=abs(vec2(vP.x,z)-uBane.xy);vec2 m=vec2(52.5,34.);float r=length(b),e=.42;float k=0.;if(all(lessThan(b,m+e))){k=max(step(m.x-e,b.x),step(m.y-e,b.y));k=max(k,step(b.x,e));k=max(k,step(abs(r-9.15),e));k=max(k,step(r,.9));vec2 q=vec2(m.x-b.x,b.y);k=max(k,step(abs(q.x-16.5),e)*step(q.y,20.2));k=max(k,step(abs(q.y-20.2),e)*step(q.x,16.5));k=max(k,step(abs(q.x-5.5),e)*step(q.y,9.2));k=max(k,step(abs(q.y-9.2),e)*step(q.x,5.5));c=mix(c,vec3(.015,.10,.045),uBane.z*.75);}k*=uBane.z*(1.-side);ns=max(ns*(1.-uBane.z*.6),k);paua*=1.-k;glo=mix(glo,1.,0.);bane=k;}
 vec2 rp=vec2(n2(vec2(z*1.6,ix*3.+u*2.))-.5,n2(vec2(z*2.3+9.,ix*5.+u))-.5);n=normalize(n+vec3(rp.x,0.,rp.y)*.10*(1.-side)); if(fl>.01){vec2 k=vec2(h2(vec2(ix,ci+1.)),h2(vec2(ix+4.,ci+2.)))-.5;n=normalize(n+vec3(k.x,0.,k.y)*.55*fl*(1.-fj));} glo=1.+1.1*ns*(1.-fj)+bane*9.;
`.replace('vM.z;', ''), { HAV: 1, LAMELL: br.toFixed(3) }, {}, { skygge: false }), hele = new T.Group(); S.add(hele); hele.userData.ruter = [];
 for (const [n, ixr] of ruter) { const h = new T.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(ixr); const e = net(h, m, hele), a = Math.floor(n / 100) * RX - antall * 0.5, c = (n % 100) * RZ; hele.userData.ruter.push([e, a * br, Math.min(a + RX, antall * 0.5) * br, Z[c], Z[Math.min(c + RZ, Z.length - 1)]]); }
 havruter = hele.userData.ruter; havbr = br; return hele;
}
/** Legger dybden først med et tomt materiale. Da regnes hver bildeprikk ut én gang, selv om mange ting ligger bak hverandre. */
function dybdeForst() { const L = []; S.traverse((o) => { if (!o.isMesh) return; L.push([o, o.material, o.visible]); if (o.material.skygge) o.material = o.material.skygge; else o.visible = false; }); ren.getContext().colorMask(false, false, false, false); ren.render(S, kamera); ren.getContext().colorMask(true, true, true, true); L.forEach(([o, m, v]) => { o.material = m; o.visible = v; }); }
let havruter = [], havbr = 0.8; const kf = new T.Frustum(), kb = new T.Box3(), km = new T.Matrix4();
/** Slår av rutene av havet som kameraet ikke ser, og tegner de nærmeste først */
function velgHav() { kf.setFromProjectionMatrix(km.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse)); const p = kamera.position, ox = Math.floor(p.x / havbr) * havbr, oz = Math.floor(p.z / 4) * 4; for (const [e, x0, x1, z0, z1] of havruter) { kb.min.set(x0 + ox - 1, -5, z0 + oz - 0.5); kb.max.set(x1 + ox + 1, 4, z1 + oz + 0.5); e.visible = kf.intersectsBox(kb); e.renderOrder = 1 + kb.distanceToPoint(p) * 0.001; } }
// ---- himmelen: en dreid skål av tre. Årringene følger stjernenes baner rundt aksen (nord-sør = z).
export function lagHimmel() {
    const g = kle(new T.SphereGeometry(1400, 48, 32)), m = new T.ShaderMaterial({ uniforms: G, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}', fragmentShader: `${GLSL}varying vec3 vD;vec3 himmel(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uTopp,1.-exp(-y*3.4));float s=max(dot(normalize(vec3(d.x,d.y*.6,d.z)),normalize(vec3(uL.x,uL.y*.6,uL.z))),0.);c+=uGlod*(pow(s,6.)*.35+pow(s,40.)*.8);return mix(c,uBunn,smoothstep(.02,-.25,d.y));}
void main(){vec3 d=normalize(vD);float a=acos(clamp(d.z,-1.,1.)),b=atan(d.y,d.x);vec2 q=vec2(a*2.,b);float n=n3(d*2.6);float r=a*46.+n*5.;float s=.5+.5*sin(r);s=s*s*(3.-2.*s);vec2 e=vec2(cos(b),sin(b));float f=n3(vec3(e*3.,a*420.)),f2=n3(vec3(e*1.6,a*120.));float ring=smoothstep(.93,1.,sin(a*30.*3.14159));vec3 c=himmel(d);float kk=mix(.5,1.,clamp(uStj,0.,1.));c*=1.+kk*(-.15+.30*(s-.5)+.22*(f-.5)+.34*(f2-.5));c*=1.-.28*ring*kk;gl_FragColor=vec4(max(c,0.),1.);}` }); m.skygge = null; const n = net(g, m); n.frustumCulled = false; n.renderOrder = 10; return n;
}
/** Skive av skjell (stjerner, måne). takker > 0 gir stjerneform. */
export function skive(r, takker = 0, dyp = 0.5, o = {}) { const P = [0, 0, 0.25 * r], N = [0, 0, 1], ix = [], k = takker ? takker * 2 : 28; for (let i = 0; i < k; i++) { const a = (i / k) * TAU, q = takker && i % 2 ? r * dyp : r; P.push(Math.cos(a) * q, Math.sin(a) * q, 0); N.push(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.85); ix.push(0, i + 1, ((i + 1) % k) + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(ix); return kle(g, { c: '#ffffff', skjell: 1, glans: 1, ...o }); }
// ---- kamera, skygge, dybde og etterarbeid
const fl = (w, h, t = T.HalfFloatType) => new T.WebGLRenderTarget(w, h, { type: t, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }), scRT = new T.WebGLRenderTarget(pw, ph, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }), akk = fl(uw, uh), b1 = fl(uw >> 2, uh >> 2), b2 = fl(uw >> 2, uh >> 2), b3 = fl(uw >> 4, uh >> 4), b4 = fl(uw >> 4, uh >> 4);
scRT.depthTexture = new T.DepthTexture(pw, ph, T.FloatType); // 16 bits dybde er for grovt: da flimrer havet langt unna
const kvad = new T.Mesh(new T.PlaneGeometry(2, 2)), kvS = new T.Scene(), kvK = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); kvS.add(kvad); kvad.frustumCulled = false; const VQ = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', pass = (f, un, o = {}) => new T.ShaderMaterial({ uniforms: un, vertexShader: VQ, fragmentShader: 'varying vec2 u;' + f, depthTest: false, depthWrite: false, ...o });
const kopi = pass('uniform sampler2D I;uniform float k;uniform vec2 fl;void main(){vec3 c=min(texture2D(I,u+fl).rgb,vec3(24.));gl_FragColor=vec4(c*k,1.);}', { I: { value: null }, k: { value: 1 }, fl: { value: new T.Vector2() } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation, transparent: true }), lysP = pass('uniform sampler2D I;uniform vec2 d;void main(){vec3 s=vec3(0);for(int i=0;i<4;i++)s+=texture2D(I,u+d*(vec2(mod(float(i),2.),floor(float(i)/2.))*2.-1.)).rgb;s*=.25;float l=max(s.r,max(s.g,s.b));gl_FragColor=vec4(s*smoothstep(.55,1.9,l),1.);}', { I: { value: null }, d: { value: new T.Vector2() } }), slor = pass('uniform sampler2D I;uniform vec2 d;void main(){vec3 s=vec3(0);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);s+=texture2D(I,u+d*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}', { I: { value: null }, d: { value: new T.Vector2() } });
const slutt = pass(`uniform sampler2D I,A,B;uniform float e,bl,fr;uniform vec3 to;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(I,u).rgb+(texture2D(A,u).rgb*.55+texture2D(B,u).rgb*.75)*bl;vec2 q=(u-.5)*vec2(1.,.8);c*=1.-.62*smoothstep(.22,.72,length(q));c=aces(c*e*to);c=pow(c,vec3(1./2.2));c+=(h2(gl_FragCoord.xy)-.5)/170.;gl_FragColor=vec4(c,1.);}`, { I: { value: akk.texture }, A: { value: b1.texture }, B: { value: b3.texture }, e: { value: 1 }, bl: { value: 0.5 }, fr: { value: 0 }, to: { value: V(1, 1, 1) } });
const kjor = (m, rt) => { kvad.material = m; ren.setRenderTarget(rt); ren.render(kvS, kvK); }, ut = document.createElement('canvas'); ut.width = W; ut.height = H; const UX = ut.getContext('2d'); UX.imageSmoothingQuality = 'high';
const LN = [[0.12, 0.31], [-0.37, -0.12], [0.36, -0.29], [-0.14, 0.42], [0.44, 0.08], [-0.44, 0.22], [0.02, -0.42], [-0.22, -0.4], [0.24, 0.02], [-0.06, 0.1], [0.4, 0.4], [-0.4, -0.4]];
/** Tegner bildet for tida t. foer(t) flytter ting, kam(t) gir kameraet. N delbilder gir myke kanter, dybde og bevegelsesuskarphet. */
export function bilde({ t, kam, foer, N = 8, lukker = 0.5 }) {
    N = +(new URLSearchParams(location.search).get('n') || (uw < 700 ? 3 : 0) || N); ren.setClearColor(0, 1); ren.setRenderTarget(akk); ren.clear();
    for (let i = 0; i < N; i++) {
        const q = t + ((i + 0.5) / N - 0.5) * (lukker / 24); G.uT.value = q; if (i === 0 || i % 2 === 0) foer?.(q); const k = kam(q), a = i * 2.39996 + 0.5, r = Math.sqrt((i + 0.5) / N) * (k.blender ?? 0.02), f = V(...k.fra), m = V(...k.mot), fr = m.clone().sub(f), fok = k.fokus ?? fr.length(); fr.normalize(); const hoy = V().crossVectors(fr, V(0, 1, 0)).normalize(), opp = V().crossVectors(hoy, fr);
        const ox = Math.cos(a) * r, oy = Math.sin(a) * r; kamera.fov = k.fov ?? 30; kamera.position.copy(f).addScaledVector(hoy, ox).addScaledVector(opp, oy); kamera.up.set(Math.sin(k.rull ?? 0), Math.cos(k.rull ?? 0), 0); const p = f.clone().addScaledVector(fr, fok); kamera.lookAt(p); { const g = kamera.matrix; } kamera.setViewOffset(pw, ph, LN[i % 12][0], LN[i % 12][1], pw, ph); kamera.updateProjectionMatrix(); kamera.updateMatrixWorld();
        G.uKam.value.copy(kamera.position); const L = lys; G.uL.value.copy(L.retning).normalize(); for (const [x, y] of [['uLc', 'farge'], ['uTopp', 'topp'], ['uHor', 'horisont'], ['uGlod', 'glod'], ['uBunn', 'bunn'], ['uP', 'punkt'], ['uPc', 'punktfarge']]) G[x].value.copy(L[y]); G.uTake.value = L.tåke; G.uStj.value = L.stjerner; G.uRot.value.set(Math.cos(a * 1.7), Math.sin(a * 1.7)); G.uSr.value = L.radius / 14; G.uSlor.value = Math.max(0, (k.blender ?? 0.02) / fok) * 900;
        if (i === 0) { const R = L.radius; Object.assign(skyggekam, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 160 }); skyggekam.position.copy(L.fokus).addScaledVector(G.uL.value, 80); skyggekam.up.set(0, 0, 1); skyggekam.lookAt(L.fokus); skyggekam.updateProjectionMatrix(); skyggekam.updateMatrixWorld(); G.uSm.value.multiplyMatrices(skyggekam.projectionMatrix, skyggekam.matrixWorldInverse); const bytt = []; S.traverse((o) => { if (!o.isMesh) return; bytt.push([o, o.material, o.visible]); if (o.material.skygge) o.material = o.material.skygge; else o.visible = false; }); ren.setRenderTarget(skyggeRT); ren.clear(); G.uSt.value = null; ren.render(S, skyggekam); G.uSt.value = skyggeRT.depthTexture; bytt.forEach(([o, m, s]) => { o.material = m; o.visible = s; }); }
        velgHav(); ren.setRenderTarget(scRT); ren.clear(); dybdeForst(); ren.render(S, kamera); if (globalThis.TID) { const b = new Uint8Array(4), gl = ren.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.HALF_FLOAT, new Uint16Array(4)); gl.finish(); } kopi.uniforms.I.value = scRT.texture; kopi.uniforms.k.value = 1 / N; if (pw < uw) kopi.uniforms.fl.value.set(-LN[i % 12][0] / pw, LN[i % 12][1] / ph); kjor(kopi, akk);
    }
    lysP.uniforms.I.value = akk.texture; lysP.uniforms.d.value.set(1 / uw, 1 / uh); kjor(lysP, b1); const sl = (a, b, d) => { slor.uniforms.I.value = a.texture; slor.uniforms.d.value.set(...d); kjor(slor, b); }; sl(b1, b2, [4 / uw, 0]); sl(b2, b1, [0, 4 / uh]); sl(b1, b3, [8 / uw, 0]); sl(b3, b4, [16 / uw, 0]); sl(b4, b3, [0, 16 / uh]);
    slutt.uniforms.e.value = lys.eksp; slutt.uniforms.bl.value = lys.bloom; kjor(slutt, null); if (uw === W) UX.drawImage(ren.domElement, 0, 0); else UX.drawImage(ren.domElement, 0, 0, W, H); return ut;
}
