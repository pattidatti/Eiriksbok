import * as T from 'three';
export { T };
export const W = +(new URLSearchParams(location.search).get('w') || 1920), H = Math.round((W * 9) / 16);
export const v3 = (x, y, z) => new T.Vector3(x, y, z);
export const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const myk = (a, b, x) => { const u = klem((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const mykere = (a, b, x) => { const u = klem((x - a) / (b - a)); return u * u * u * (u * (u * 6 - 15) + 10); };
export const bland = (a, b, u) => a + (b - a) * u;
export const bland3 = (a, b, u) => a.map((x, i) => bland(x, b[i], u));
export function tilf(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Delte uniformer: himmel, lys, vann. Hvert klipp setter det det trenger. */
const u = (value) => ({ value });
export const U = {
    uTid: u(0), uFroe: u(0), uKam: u(v3(0, 0, 0)), uSpeil: u(0), uPix: u(0.001), uH: u(H), uProj: u(1),
    uTopp: u(v3(0, 0, 0)), uHor: u(v3(0, 0, 0)), uFall: u(4), uBand: u(v3(0, 0, 0)), uGlo: u(v3(0, 0, 0)), uSol: u(v3(1, 0.1, 0)), uSkive: u(0),
    uMelk: u(0), uSkyer: u(0), uSkyFarge: u(v3(1, 0.5, 0.4)), uFjell: u(0),
    uNokkel: u(v3(0, 0, 0)), uNokkelDir: u(v3(0.4, 0.6, 0.7).normalize()), uAmb: u(v3(0, 0, 0)), uAmbNed: u(v3(0, 0, 0)),
    uKraft: u(1), uVarm: u(v3(1, 0.56, 0.24)), uTaake: u(0), uSyn: u(1),
    uLysP: u(Array.from({ length: 6 }, () => v3(0, -999, 0))), uLysF: u(Array.from({ length: 6 }, () => v3(0, 0, 0))),
    uBolge: u(1), uVannOff: u(new T.Vector2()), uFart: u(0), uSkum: u(0), uRef: u(v3(0, 10, 0)), uRefl: u(null), uVPR: u(new T.Matrix4()), uVann: u(v3(0.001, 0.004, 0.007)),
    uAper: u(0), uFokus: u(300), uMinPx: u(1.1),
};
export const STOEY = /* glsl */ `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(17.1,3.7,9.2);a*=.5;}return s;}
`;
export const HIMMEL = STOEY + /* glsl */ `
uniform vec3 uTopp,uHor,uBand,uGlo,uSol,uSkyFarge;uniform float uFall,uMelk,uSkyer,uTid,uSkive,uFjell;
vec3 himmel(vec3 d){
 float h=max(d.y,0.);
 vec3 c=mix(uHor,uTopp,1.-exp(-h*uFall));
 c+=uBand*exp(-h*16.);
 float s=max(dot(d,uSol),0.);
 c+=uGlo*(pow(s,5.)*.25+pow(s,40.)*.7)*exp(-h*3.2);
 c+=uGlo*uSkive*(smoothstep(.99994,.99997,s)*60.+pow(s,1800.)*5.);
 if(uMelk>0.){float q=dot(d,normalize(vec3(.62,.46,-.63)));float b=exp(-q*q*16.);
  float n=fbm(d*5.+3.),m=fbm(d*13.+9.);
  c+=uMelk*vec3(.55,.68,1.)*b*(.25+1.5*smoothstep(.38,.75,n))*(1.-.8*smoothstep(.46,.66,m)*exp(-q*q*70.))*smoothstep(0.,.18,h);}
 if(uSkyer>0.&&d.y>.004){vec2 p=d.xz/(d.y+.09);
  float n=fbm(vec3(p.x*.55,p.y*1.5,2.+uTid*.004));float m=fbm(vec3(p*3.1,7.));
  float k=smoothstep(.47,.78,n+.16*(m-.5))*uSkyer*smoothstep(.0,.07,h);
  float l=.35+1.2*pow(s,3.)+.5*smoothstep(.5,.8,m);
  c=mix(c,uSkyFarge*l,k*.75);}
 return c;}
`;
const vert = /* glsl */ `
attribute vec3 aFarge;attribute vec2 aMat;varying vec3 vP,vN,vF,vL;varying vec2 vM;
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vL=position;vN=mat3(modelMatrix)*normal;vF=aFarge;vM=aMat;gl_Position=projectionMatrix*viewMatrix*w;}`;
/** Alt fast stoff: skip, is, båter. aMat.x = materiale, aMat.y = varmt lampelys på flaten. */
export const fast = new T.ShaderMaterial({
    uniforms: { ...U, uIs: u(0), uFarge: u(v3(1, 1, 1)), uKutt: u(-999), uVrak: u(0) }, side: T.DoubleSide, vertexShader: vert,
    fragmentShader: HIMMEL + /* glsl */ `
varying vec3 vP,vN,vF,vL;varying vec2 vM;
uniform vec3 uKam,uNokkel,uNokkelDir,uAmb,uAmbNed,uVarm,uLysP[6],uLysF[6],uFarge;uniform float uKraft,uSpeil,uTaake,uSyn,uKutt,uVrak;
void main(){
 if(uSpeil>.5&&vP.y<0.)discard;
 if(uKutt>-900.&&vM.x<3.5&&(vL.x<uKutt+5.*n3(vL*.35)||vL.y>19.+2.*n3(vL*.5)))discard;
 vec3 V=uKam-vP;float d=length(V);V/=d;vec3 N=normalize(vN);
 vec3 a=vM.x>1.5&&vM.x<2.5?vF:vF*uFarge;float gloss=.25,ru=.0;
 if(vM.x>.5&&vM.x<1.5){ // skrog: plater, nagler, vannlinje
  float rad=floor(vL.y/1.9);float px=vL.x/9.+rad*.37;
  float s=smoothstep(.0,.006,abs(fract(px)-.5)-.0)*1.;float l=smoothstep(.0,.03,abs(fract(vL.y/1.9)-.5));
  a*=.78+.22*s*l;a*=.8+.4*h1(vec2(floor(px+.5),rad));
  a=mix(a,vec3(.16,.022,.014),smoothstep(.3,.1,vL.y));
  float gl=smoothstep(.10,.05,abs(vL.y-11.55-vL.x*vL.x*.00012));a=mix(a,vec3(.5,.3,.07),gl);
  float e=.35;float n=fbm(vL*vec3(.12,.2,.2));N=normalize(N+e*vec3(n-.5,0.,0.)*.25);gloss=.55;}
 else if(vM.x>1.5&&vM.x<2.5){ // is
  vec3 q=vL*.16;float e=.06;float n0=fbm(q*2.);
  vec3 g=vec3(fbm(q*2.+vec3(e,0,0))-n0,fbm(q*2.+vec3(0,e,0))-n0,fbm(q*2.+vec3(0,0,e))-n0)/e;
  float m0=n3(vL*2.6);vec3 g2=vec3(n3(vL*2.6+vec3(.1,0,0))-m0,n3(vL*2.6+vec3(0,.1,0))-m0,n3(vL*2.6+vec3(0,0,.1))-m0)/.1;
  N=normalize(N-g*.55-g2*.07);
  a=mix(vec3(.70,.82,.90),vec3(.93,.96,.98),smoothstep(.3,.62,n0));a=mix(a,vec3(.35,.66,.80),smoothstep(.60,.7,fbm(vL*vec3(.05,.22,.05)+4.))*.55);
  a*=mix(.45,1.,smoothstep(0.,2.2,vP.y));gloss=.6*uFarge.x;ru=1.;a*=uFarge;}
 else if(vM.x>3.5&&vM.x<4.5){float n=fbm(vL*.35),m=fbm(vL*2.3);a*=.62+.5*n+.28*m;float e=.12;vec3 g=vec3(fbm(vL*.6+vec3(e,0,0)),0.,fbm(vL*.6+vec3(0,0,e)))-vec3(fbm(vL*.6),0.,fbm(vL*.6));N=normalize(N-g*2.2);gloss=.05;ru=1.;}
 else if(vM.x>4.5){float b=floor(vL.x*2.2);a*=.86+.2*h1(vec2(b,3.))+.1*(n3(vec3(vL.x*14.,vL.y*1.1,b))-.5);gloss=.12;}
 else if(vM.x>2.5){ // tredekk
  a*=.75+.35*h1(vec2(floor(vL.z*3.),floor(vL.x/6.+h1(vec2(floor(vL.z*3.),3.)))));}
 if(uVrak>.5&&vM.x<3.5){float n=fbm(vL*vec3(.35,.10,.35)),m=fbm(vL*vec3(3.4,.22,3.4)+4.),k=fbm(vL*5.);a=mix(vec3(.115,.075,.05),vec3(.05,.052,.05),smoothstep(.3,.7,n));a=mix(a,vec3(.36,.155,.055),smoothstep(.48,.78,m)*.75);a*=.65+.7*k;a*=.8+.2*smoothstep(.0,.05,abs(fract(vL.y/1.9)-.5));N=normalize(N+(vec3(m,n,fbm(vL*1.7))-.5)*.9);gloss=.04;ru=1.;}
 if(dot(N,V)<0.&&(vM.x<1.9||vM.x>4.5))N=-N;
 vec3 amb=mix(uAmbNed,uAmb,N.y*.5+.5);
 float kd=dot(N,uNokkelDir);kd=ru>.5?max(0.,(kd+.25)/1.25):max(0.,kd);
 vec3 c=a*(amb+uNokkel*kd);
 for(int i=0;i<6;i++){vec3 L=uLysP[i]-vP;float r=dot(L,L);L/=sqrt(r);float k=dot(N,L);k=ru>.5?max(0.,(k+.3)/1.3):max(0.,k);
  vec3 Hh=normalize(L+V);c+=uLysF[i]*(a*k+gloss*pow(max(dot(N,Hh),0.),60.)*1.2)/(r+4.);}
 float F=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);
 c+=himmel(R)*F*gloss;c+=uNokkel*gloss*pow(max(dot(normalize(uNokkelDir+V),N),0.),50.)*.5;
 c+=a*uVarm*vM.y*uKraft;if(ru>.5&&vM.x<2.5&&uVrak<.5){float sp=pow(1.-max(dot(N,V),0.),2.);c+=uFarge*vec3(.05,.22,.30)*(uAmb*2.2+uNokkel*.5)*(.6+sp);}
 vec3 hd=normalize(vec3(-V.x,max(.012,-V.y),-V.z));c=mix(himmel(hd),c,exp(-d*uTaake));
 gl_FragColor=vec4(c*uSyn+ (1.-uSyn)*himmel(hd)*0.,1.);}` });

/** Vinduene: ett rektangel eller ett koøye per menneske. */
export const vinduMat = new T.ShaderMaterial({
    uniforms: U, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute vec3 iPos,iN;attribute vec3 iF;attribute vec2 iS;attribute float iR;varying vec3 vP;varying vec2 vU;varying vec3 vF;varying float vR;
void main(){vec3 n=normalize(iN);vec3 t=normalize(cross(vec3(0,1,0),n));vec3 b=cross(n,t);vec4 w=modelMatrix*vec4(iPos+n*.05+t*position.x*iS.x+b*position.y*iS.y,1.);vP=w.xyz;vU=position.xy;vF=iF;vR=iR;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec3 vP;varying vec2 vU;varying vec3 vF;varying float vR;uniform float uSpeil,uSyn;
void main(){if(uSpeil>.5&&vP.y<0.)discard;float r=length(vU);if(vR>.5&&r>1.)discard;float e=vR>.5?smoothstep(1.,.72,r):smoothstep(1.,.86,max(abs(vU.x),abs(vU.y)));
 float s=vR>.5?1.:mix(.55,1.,smoothstep(.02,.07,abs(vU.x)));float g=mix(.65,1.25,smoothstep(-1.,1.,vU.y));
 if(dot(vF,vec3(1.))+uSyn<.001)discard;gl_FragColor=vec4(vF*e*s*g+vec3(.004)*uSyn*(1.-e),1.);}` });

/** Lyspunkter med ekte uskarphet (bokeh) regnet ut per punkt. */
export const punktMat = new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    vertexShader: `attribute vec3 iF;attribute float iR;varying vec3 vF;varying float vB,vPx;uniform vec3 uKam;uniform float uProj,uAper,uFokus,uMinPx,uSpeil;
void main(){vec4 w=modelMatrix*vec4(position,1.);float d=max(length(w.xyz-uKam),.05);gl_Position=projectionMatrix*viewMatrix*w;
 float r=iR*uProj/d,c=uAper*abs(1./uFokus-1./d)*uProj;float R=sqrt(r*r+c*c+uMinPx*uMinPx);R=min(R,460.);
 vec4 fr=projectionMatrix*viewMatrix*vec4(w.xyz+normalize(uKam-w.xyz)*min(3.,d*.12),1.);gl_Position.z=fr.z/fr.w*gl_Position.w;
 vF=iF*min(1.,(r*r+.02)/(R*R))*(uSpeil>.5&&d>9000.?.3:1.);vB=clamp(c/(r+uMinPx)-.5,0.,1.);vPx=R;gl_PointSize=2.*R*(vB>0.?1.15:1.9)+1.;
 if((uSpeil>.5&&w.y<0.)||dot(iF,vec3(1.))<1e-6)gl_Position=vec4(9.,9.,9.,1.);}`,
    fragmentShader: `varying vec3 vF;varying float vB,vPx;
void main(){float q=length(gl_PointCoord*2.-1.);float x=q*(vB>0.?1.15:1.9);float g=exp(-x*x*2.2);float dsk=smoothstep(1.,1.-min(.5,2.5/vPx),x)*(.62+.38*smoothstep(.55,.97,x));
 vec3 c=vF*mix(g,dsk*.75,vB)*smoothstep(1.,.9,q);gl_FragColor=vec4(c,0.);}` });

export const roykMat = new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 iF;attribute float iR;varying vec4 vF;varying float vS;uniform vec3 uKam;uniform float uProj,uSpeil;
void main(){vec4 w=modelMatrix*vec4(position,1.);float d=length(w.xyz-uKam);gl_Position=projectionMatrix*viewMatrix*w;gl_PointSize=min(2.*iR*uProj/d,1000.);vF=iF;vS=position.x*7.13+position.y*3.7;
 if((uSpeil>.5&&w.y<iR*.3)||iF.a<.002)gl_Position=vec4(9.,9.,9.,1.);}`,
    fragmentShader: STOEY + `varying vec4 vF;varying float vS;uniform float uTid;
void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);float n=fbm(vec3(p*1.7+vS*.02,vS*.05+uTid*.12));float a=smoothstep(1.,.15,r+(n-.5)*1.1)*vF.a;gl_FragColor=vec4(vF.rgb*a,a);}` });

const himmelMat = new T.ShaderMaterial({
    uniforms: { ...U, uIVP: u(new T.Matrix4()) }, depthWrite: false, depthTest: false,
    vertexShader: `varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader: HIMMEL + `varying vec2 vU;uniform mat4 uIVP;uniform vec3 uKam;
void main(){vec4 a=uIVP*vec4(vU,1.,1.);vec3 d=normalize(a.xyz/a.w-uKam);gl_FragColor=vec4(himmel(d),1.);}` });

export const vannMat = new T.ShaderMaterial({
    uniforms: U, side: T.DoubleSide,
    vertexShader: `varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: HIMMEL + /* glsl */ `
varying vec3 vP;uniform vec3 uKam,uRef,uVann;uniform vec2 uVannOff;uniform float uFroe,uPix,uBolge,uFart,uSkum,uSyn;uniform sampler2D uRefl;uniform mat4 uVPR;
void main(){
 vec3 V=vP-uKam;float d=length(V);V/=d;vec2 p=vP.xz+uVannOff;
 float ct=max(-V.y,.004);float f=d*uPix;float fl=f/ct;
 vec2 g=vec2(0.);float tap=0.;float ro=.55+.9*smoothstep(.3,.7,n3(vec3(p*.011,uTid*.02)));
 float lam=47.;float fase=0.;vec2 vh=normalize(V.xz);
 for(int i=0;i<15;i++){float an=float(i)*2.39996+.6;vec2 di=vec2(cos(an),sin(an));float k=6.2832/lam;
  float s=.0105*uBolge*ro*(i<3?.55:1.);float fp=mix(f,fl,abs(dot(di,vh)));float w=clamp(1.-fp/lam*1.6,0.,1.);
  g+=di*s*w*cos(dot(di,p)*k+uTid*sqrt(9.81*k)*.8+fase);tap+=(1.-w*w)*s*s*.5;lam*=.66;fase+=1.7+float(i);}
 float sig=sqrt(tap)+.0025;
 vec2 sd=gl_FragCoord.xy+uFroe*vec2(37.7,17.3);float r1=h1(sd*.0137+.13),r2=h1(sd.yx*.0171+.71);
 vec2 ga=sqrt(-2.*log(max(r1,1e-4)))*vec2(cos(6.2832*r2),sin(6.2832*r2));
 vec2 gg=g+ga*sig*.8;
 vec3 N=normalize(vec3(-gg.x,1.,-gg.y));vec3 R=reflect(V,N);R.y=abs(R.y)+.0005;R=normalize(R);
 float F=.02+.98*pow(1.-max(dot(-V,N),0.),5.);
 float D=clamp(length(uRef-vP),2.,4000.);vec4 q=uVPR*vec4(vP+R*D,1.);vec2 uv=q.xy/q.w*.5+.5;
 float ut=step(0.,q.w)*smoothstep(0.,.03,uv.x)*smoothstep(1.,.97,uv.x)*step(uv.y,1.)*step(0.,uv.y);
 float lod=clamp(log2(1.+sig*420.*D/(D+d)),0.,3.2);
 vec4 r=textureLod(uRefl,uv,lod)*ut;
 vec3 c=(r.rgb+himmel(R)*(1.-r.a))*F+uVann*(1.-F);
 if(uSkum>0.){float x=127.-vP.x;float az=abs(vP.z);float hb=14.*(1.-pow(clamp(1.-x/75.,0.,1.),1.8));
  float n=fbm(vec3(p*vec2(.35,.7),uTid*.5)),m=fbm(vec3(p*vec2(1.6,2.4),uTid));
  float bv=x>-1.?exp(-pow((az-hb-1.2-x*.10)/(1.2+x*.035),2.))*exp(-max(x,0.)*.012):0.;
  float si=x>0.?exp(-max(az-hb,0.)*.45)*step(x,262.)*.7:0.;float kj=x>255.?exp(-pow(az/(9.+(x-255.)*.05),2.))*exp(-(x-255.)*.003):0.;
  float k=clamp((bv*1.3+si+kj)*smoothstep(.38,.72,n*.55+m*.5),0.,1.)*uSkum;
  c=mix(c,vec3(.055,.085,.11)*(1.+3.*uHor.b),k*.8);c+=vec3(1.,.55,.25)*k*si*.05;}
 float ho=exp(-d*.00006);c=mix(himmel(normalize(vec3(V.x,.002,V.z))),c,ho);
 gl_FragColor=vec4(c*uSyn,1.);}` });

// ---------- lerret og etterarbeid ----------
export const renderer = new T.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
renderer.setSize(16, 16, false); renderer.autoClear = false; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.toneMapping = T.NoToneMapping;
const maal = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...o });
const RT = maal(W, H, { depthBuffer: true, depthTexture: new T.DepthTexture(W, H, T.FloatType) });
const RR = maal(W >> 1, H >> 1, { depthBuffer: true, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
const ACC = maal(W, H, { type: T.FloatType });
const UT = maal(W, H, { type: T.UnsignedByteType });
U.uRefl.value = RR.texture;
const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), flate = new T.Mesh(new T.PlaneGeometry(2, 2)); flate.frustumCulled = false; const fs = new T.Scene(); fs.add(flate);
const pass = (mat, til, rens = true) => { flate.material = mat; renderer.setRenderTarget(til); if (rens) { renderer.setClearColor(0, 0); renderer.clear(); } renderer.render(fs, ortho); };
const fv = `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const legg = new T.ShaderMaterial({ uniforms: { a: u(null), k: u(1) }, vertexShader: fv, fragmentShader: `varying vec2 vU;uniform sampler2D a;uniform float k;void main(){vec3 c=texture2D(a,vU).rgb;c=min(max(c,0.),vec3(400.));gl_FragColor=vec4(c*k,1.);}`, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true, depthTest: false, depthWrite: false });
const ned = new T.ShaderMaterial({ uniforms: { a: u(null), p: u(new T.Vector2()) }, depthTest: false, vertexShader: fv, fragmentShader: `varying vec2 vU;uniform sampler2D a;uniform vec2 p;vec3 s(float x,float y){return texture2D(a,vU+p*vec2(x,y)).rgb;}
void main(){vec3 c=s(0.,0.)*.125+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.))*.0625+(s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.))*.03125;gl_FragColor=vec4(c,1.);}` });
const opp = new T.ShaderMaterial({ uniforms: { a: u(null), b: u(null), p: u(new T.Vector2()), k: u(1) }, depthTest: false, vertexShader: fv, fragmentShader: `varying vec2 vU;uniform sampler2D a,b;uniform vec2 p;uniform float k;vec3 s(float x,float y){return texture2D(a,vU+p*vec2(x,y)).rgb;}
void main(){vec3 c=(s(0.,0.)*4.+(s(1.,0.)+s(-1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(1.,1.)+s(-1.,1.)+s(1.,-1.)+s(-1.,-1.))/16.;gl_FragColor=vec4(texture2D(b,vU).rgb+c*k,1.);}` });
const B = [], C = []; for (let i = 1; i <= 7; i++) { B.push(maal(W >> i, H >> i)); C.push(maal(W >> i, H >> i)); }
export const tekstLerret = document.createElement('canvas'); tekstLerret.width = W; tekstLerret.height = H;
const tt = new T.CanvasTexture(tekstLerret); tt.colorSpace = T.NoColorSpace; tt.minFilter = T.LinearFilter; tt.generateMipmaps = false;
const slutt = new T.ShaderMaterial({ uniforms: { a: u(null), b: u(null), tx: u(tt), eks: u(1), glod: u(0.07), svart: u(0), froe: u(0), tone: u(v3(1, 1, 1)), korn: u(1), papir: u(0), pr: u(new T.Vector2(1 / W, 1 / H)) }, depthTest: false, vertexShader: fv,
    fragmentShader: STOEY + `varying vec2 vU;uniform sampler2D a,b,tx;uniform float eks,glod,svart,froe,korn,papir;uniform vec3 tone;uniform vec2 pr;
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 x=v*(v+.0245786)-.000090537,y=v*(.983729*v+.4329510)+.238081;v=x/y;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
void main(){vec2 q=vU-.5;float r2=dot(q,q);vec2 ca=q*r2*.0022;
 vec3 c=vec3(texture2D(a,vU-ca).r,texture2D(a,vU).g,texture2D(a,vU+ca).b);vec3 g=texture2D(b,vU).rgb;
 c=mix(c,g*vec3(1.12,.98,.9),glod);c*=eks*tone;c*=1.-r2*.85;
 if(papir>.5){c=max(c,0.);c=c*(1.+c*.04)/(1.+c*.36);c*=1.12;c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.1);c=clamp(c,0.,1.);}else c=aces(c*1.35);c=pow(c,vec3(1./2.2)); // papir: mild kurve som lar fargene stå
 float l=dot(c,vec3(.3,.6,.1));float n=h1(gl_FragCoord.xy*.7313+froe*7.7)+h1(gl_FragCoord.xy*.913+froe*3.1+9.)-1.;c+=n*.016*korn*(1.-l*.7)*smoothstep(0.,.05,l+.02);
 c*=1.-svart;vec4 t=texture2D(tx,vU);c=mix(c,t.rgb,t.a);
 c+=(h1(gl_FragCoord.xy+froe)-.5)/255.;gl_FragColor=vec4(c,1.);}` });

const kamera = new T.PerspectiveCamera(40, 16 / 9, 0.3, 30000), spk = new T.PerspectiveCamera(); spk.matrixAutoUpdate = spk.matrixWorldAutoUpdate = false;
const S = new T.Matrix4().makeScale(1, -1, 1), him = new T.Scene(); const hm = new T.Mesh(new T.PlaneGeometry(2, 2), himmelMat); hm.frustumCulled = false; him.add(hm);
const vannS = new T.Scene(); const vm = new T.Mesh(new T.PlaneGeometry(60000, 60000).rotateX(-Math.PI / 2), vannMat); vm.frustumCulled = false; vannS.add(vm);
const HALT = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

/** Hvor stor del av bildetida lukkeren står åpen. Papirfilmer bruker mindre, så vippene blir skarpe. */
export const LUKKER = { v: 0.5 };
/** Ett bilde: `lag` er liste av {vekt, sett(t) -> {scene, kam, vann, ...}}. N delbilder legges sammen. */
export function tegnBilde(lag, tid, N, ut) {
    renderer.setRenderTarget(ACC); renderer.setClearColor(0, 1); renderer.clear();
    let info; const n = Math.max(2, Math.round(N / lag.length)); let post = { eks: 0, glod: 0, tone: [0, 0, 0] };
    for (const { vekt, sett } of lag) for (let i = 0; i < n; i++) {
        info = sett(tid + ((i + 0.5) / n - 0.5) * (LUKKER.v / 24));
        const { scene, kam } = info; const e = info.eks ?? 1;
        kamera.fov = kam.fov; kamera.position.set(...kam.pos); kamera.up.set(Math.sin(kam.rull || 0), Math.cos(kam.rull || 0), 0); kamera.lookAt(...kam.se); kamera.updateProjectionMatrix();
        kamera.projectionMatrix.elements[8] += ((HALT(i + 1, 2) - 0.5) * 2) / W; kamera.projectionMatrix.elements[9] += ((HALT(i + 1, 3) - 0.5) * 2) / H;
        kamera.updateMatrixWorld(); scene.updateMatrixWorld(true);
        U.uFroe.value = i + Math.floor(tid * 24) * 0.618 % 97; U.uPix.value = (2 * Math.tan((kam.fov * Math.PI) / 360)) / H;
        const s = kamera.projectionMatrix.elements[5]; info.foer?.(renderer, scene, kamera, i, n); // papirfilmene lager skyggekartet sitt her
        if (info.vann) {
            spk.projectionMatrix.copy(kamera.projectionMatrix); spk.projectionMatrix.elements[0] *= 0.86; spk.projectionMatrix.elements[5] *= 0.86; spk.projectionMatrixInverse.copy(spk.projectionMatrix).invert();
            spk.matrixWorldInverse.copy(kamera.matrixWorldInverse).multiply(S); spk.matrixWorld.copy(spk.matrixWorldInverse).invert();
            U.uVPR.value.copy(spk.projectionMatrix).multiply(spk.matrixWorldInverse);
            U.uKam.value.set(kamera.position.x, -kamera.position.y, kamera.position.z); U.uSpeil.value = 1; U.uProj.value = (s * 0.86 * H) / 4;
            renderer.setRenderTarget(RR); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, spk);
        }
        U.uSpeil.value = 0; U.uKam.value.copy(kamera.position); U.uProj.value = (s * H) / 2;
        renderer.setRenderTarget(RT); renderer.setClearColor(0, 1); renderer.clear();
        if (info.himmel !== false) { himmelMat.uniforms.uIVP.value.multiplyMatrices(kamera.matrixWorld, kamera.projectionMatrixInverse); renderer.render(him, ortho); }
        if (info.vann) renderer.render(vannS, kamera);
        renderer.render(scene, kamera);
        legg.uniforms.a.value = RT.texture; legg.uniforms.k.value = (vekt * e) / n; pass(legg, ACC, false);
        if (i === 0) { slutt.uniforms.papir.value = info.papir ? 1 : 0; post.glod += vekt * (info.glod ?? 0.08); post.tone = post.tone.map((x, j) => x + vekt * (info.tone ?? [1, 1, 1])[j]); }
    }
    let k = ACC, px = [W, H];
    B.forEach((b) => { ned.uniforms.a.value = k.texture; ned.uniforms.p.value.set(1 / px[0], 1 / px[1]); pass(ned, b); k = b; px = [b.width, b.height]; });
    let o = B[6]; for (let i = 5; i >= 0; i--) { opp.uniforms.a.value = o.texture; opp.uniforms.b.value = B[i].texture; opp.uniforms.p.value.set(1 / o.width, 1 / o.height); opp.uniforms.k.value = 1.0; pass(opp, C[i]); o = C[i]; }
    const f = slutt.uniforms; f.a.value = ACC.texture; f.b.value = C[0].texture; f.glod.value = post.glod / 4; f.tone.value.set(...post.tone); f.svart.value = ut.svart; f.froe.value = Math.floor(tid * 24) % 1009; if (ut.tekstNy) tt.needsUpdate = true;
    pass(slutt, UT);
}
const buf = new Uint8Array(W * H * 4);
export function lesBilde() { renderer.readRenderTargetPixels(UT, 0, 0, W, H, buf); return buf; }
