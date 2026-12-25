import { T, U, W, H, v3, klem, myk, mykere, bland, bland3, tilf, fast, renderer, tegnBilde, lesBilde, tekstLerret } from './kjerne.js';
import * as M from './modeller.js';
const TL = await (await fetch('/tidslinje.json')).json(), S = TL.tale;
await Promise.all(['400 40px Cor', '500 40px Cor'].map((f) => document.fonts.load(f, 'Åæø 0')));

// ---------- skuespillerne ----------
const skip = M.lagTitanic(), stjerner = M.lagStjerner(), royk = M.lagRoyk(150), berg = M.lagIsfjell(3, [34, 27, 25], 80), smaaberg = [5, 8, 13].map((s) => M.lagIsfjell(s, [26, 14, 20], 40));
const folk = M.lagPunkter(M.N_FOLK), baat = M.lagLivbaat(), baater = Array.from({ length: 20 }, () => { const b = M.lagLivbaat.length ? null : new T.Mesh(baat.geometry, fast); b.frustumCulled = false; return b; });
const carp = M.lagCarpathia(), ferje = M.lagFerje(), carpLys = M.lagPunkter(120), fjell = [[5200, 1300, 4, [0.10, 0.12, 0.17]], [3600, 800, 9, [0.055, 0.07, 0.10]], [2300, 330, 21, [0.02, 0.03, 0.04]]].map((a) => M.lagFjell(...a));
const isbiter = Array.from({ length: 46 }, (_, i) => { const m = new T.Mesh(smaaberg[i % 3].geometry, fast); m.frustumCulled = false; return m; });
const spor = M.lagRoyk(90);
const scener = {}; const scene = (navn, ...ting) => (scener[navn] ??= (() => { const s = new T.Scene(); return s; })(), scener[navn].children.length !== ting.length || ting.some((x, i) => scener[navn].children[i] !== x) ? (scener[navn].clear(), scener[navn].add(...ting)) : 0, scener[navn]);

const R = tilf(99), TILF = Array.from({ length: M.N_FOLK }, () => [R(), R(), R(), R()]);
/** Rekkefølgen lysene tennes i på starten: nærmest det første vinduet først, men spredt. */
const FORST = skip.vin.reduce((b, v, i) => (v.pos[2] > 0 && Math.hypot(v.pos[0] - 62, v.pos[1] - 7.5) < Math.hypot(skip.vin[b].pos[0] - 62, skip.vin[b].pos[1] - 7.5) ? i : b), M.N_FOLK - 1);
const F0 = skip.vin[FORST].pos;

function nullstill() {
    const s = (k, x) => (U[k].value.set ? U[k].value.set(...x) : (U[k].value = x));
    const v = { uTopp: [0.0006, 0.0011, 0.0026], uHor: [0.0032, 0.0062, 0.0118], uFall: 5, uBand: [0.0035, 0.0062, 0.0095], uGlo: [0, 0, 0], uSol: [1, 0.05, 0], uSkive: 0, uMelk: 0.0052, uSkyer: 0, uFjell: 0, uNokkel: [0.010, 0.014, 0.021], uNokkelDir: [0.35, 0.62, 0.7], uAmb: [0.0042, 0.0066, 0.0105], uAmbNed: [0.0022, 0.0036, 0.005], uKraft: 1, uTaake: 0.00012, uSyn: 1, uBolge: 1, uVannOff: [0, 0], uFart: 0, uSkum: 0, uRef: [0, 12, 0], uVann: [0.0002, 0.0008, 0.0014], uAper: 0, uFokus: 300, uMinPx: 1.05 };
    for (const k in v) s(k, v[k]);
    U.uLysP.value.forEach((x) => x.set(0, -999, 0)); U.uLysF.value.forEach((x) => x.set(0, 0, 0));
    skip.obj.position.set(0, 0, 0); skip.obj.rotation.set(0, 0, 0); fast.uniforms.uFarge.value.setScalar(1); skip.kropp.visible = true; skip.vinduer.visible = true; skip.glo.visible = true; berg.scale.setScalar(1); berg.rotation.set(0, 0, 0);
}
const sett = (k, ...x) => U[k].value.set(...x);
/** Røyk fra skorsteinene. fart = medvind bakover, k = tetthet. */
function settRoyk(t, k, fart = 7) { let n = 0; const p = new T.Vector3(); [46, 17, -12].forEach((x, s) => { for (let i = 0; i < 50; i++) { const a = ((i + (t * 0.9) % 1) / 50), al = a * 46; p.set(x - 0, 43.5, 0).applyMatrix4(skip.obj.matrixWorld); royk.sett(n++, p.x - al * fart * 0.62 + Math.sin(i * 2.4 + s) * al * 0.12, p.y + 2 + 17 * (1 - Math.exp(-al * 0.09)) + Math.sin(i * 1.7) * al * 0.08, p.z + Math.cos(i * 3.1 + s) * al * 0.12, 2.4 + al * 0.62, [0.0045, 0.0048, 0.0058], k * 0.5 * Math.pow(1 - a, 1.3) * myk(0, 0.03, a)); } }); royk.ferdig(); }
const alle = (k, gk) => skip.settLys(() => 1, k, gk);

// ---------- klippene ----------
/** 0-44: ett eneste opptak, fra ett lys til hele skipet. */
function apning(t) {
    nullstill();
    const ut = mykere(5.5, 37, t), a = bland(0.02, 1, ut);
    const avst = 2.6 * Math.pow(430 / 2.6, Math.pow(ut, 0.86)), vink = bland(1.50, 0.86, myk(12, 38, t)) ;
    const mal = bland3(F0, [6, 21, 0], myk(14, 34, t)), pos = [mal[0] + Math.cos(vink) * avst, mal[1] * (1 - myk(18, 36, t)) + bland(0, 7.5, myk(18, 36, t)) + Math.sin(ut * 3.14) * 6, mal[2] + Math.sin(vink) * avst];
    const nLys = t < 8.6 ? 0 : t < 12 ? bland(0, 5, (t - 8.6) / 3.4) : t < 17.5 ? 5 + 85 * Math.pow((t - 12) / 5.5, 2) : 90 + (M.N_FOLK - 90) * mykere(17.5, 27, t);
    const [fx, fy] = F0; skip.settLys((i, v) => { if (i === FORST) return myk(1.2, 3.4, t) * (0.94 + 0.06 * Math.sin(t * 5.3) * Math.sin(t * 3.1)) * (t < 12 ? 1.15 / v.styrke : bland(1.15 / v.styrke, 1, myk(12, 25, t))); const rang = rekke[i]; return myk(rang, rang + 1 + rang * 0.12, nLys); }, 1.6, bland(4.2, 1.1, myk(9, 30, t)));
    const syn = myk(26.5, 33.5, t); U.uSyn.value = syn; settNatt(syn);
    stjerner.sett(1.0 * syn * syn, pos, t); settRoyk(t, syn);
    U.uAper.value = 0.10 * (1 - myk(16, 30, t)) + 0.0; U.uFokus.value = avst; U.uBolge.value = 0.8; U.uSkum.value = syn * 0.9; sett('uVannOff', t * 9, 0); 
    return { scene: scene('a', skip.obj, stjerner.obj, royk.obj), kam: { pos, se: mal, fov: bland(34, 36, ut) }, vann: true, eks: 1.5, glod: bland(0.3, 0.16, syn) };
}
const rekke = (() => { const d = skip.vin.map((v, i) => [Math.hypot(v.pos[0] - F0[0], (v.pos[1] - F0[1]) * 2.2, (v.pos[2] - F0[2]) * 0.5) * (0.55 + TILF[i][0] * 0.9), i]).sort((a, b) => a[0] - b[0]); const r = []; d.forEach(([, i], k) => (r[i] = k)); return r; })();
function settNatt(k) { for (const n of ['uTopp', 'uHor', 'uBand', 'uNokkel', 'uAmb', 'uAmbNed', 'uVann']) U[n].value.multiplyScalar(k); U.uMelk.value *= k; }

/** 44-54: langs skutesiden, lavt over vannet. */
function langs(t) {
    nullstill(); const u = (t - 44) / 10; alle(1.5, 0.9); settRoyk(t, 1); 
    const pos = [bland(176, 128, u), bland(3.2, 4.6, u), bland(46, 41, u)]; stjerner.sett(1, pos, t); U.uBolge.value = 1.15; U.uSkum.value = 1.25; sett('uVannOff', t * 11, 0); sett('uRef', 90, 8, 12);
    sett('uNokkel', 0.016, 0.022, 0.032);
    return { scene: scene('a', skip.obj, stjerner.obj, royk.obj), kam: { pos, se: [bland(92, 40, u), bland(17, 18, u), 0], fov: 40 }, vann: true, eks: 1.6, glod: 0.15 };
}
/** 54-64.2: fra masta. Noe dekker stjernene. */
function utkikk(t) {
    nullstill(); const u = (t - 54) / 10.2; alle(0.9, 0.35); const naer = bland(900, 215, Math.pow(u, 0.8));
    fast.uniforms.uFarge.value.setScalar(0.05);
    berg.position.set(100 + naer, 0, 3); berg.scale.set(2.2, 3.3, 3.3); berg.rotation.y = 0.5; const pos = [102.5, 35.5, 4 + 0.3 * Math.sin(t * 0.4)]; stjerner.sett(2.0, pos, t); U.uMelk.value = 0.012; sett('uBand', 0.012, 0.021, 0.031); sett('uHor', 0.0052, 0.0100, 0.0185); sett('uNokkel', 0.002, 0.003, 0.005); sett('uAmb', 0.0022, 0.0034, 0.005); U.uTaake.value = 0.00001;
    U.uSkum.value = 1; sett('uVannOff', t * 11, 0); sett('uRef', 1500, 20, 0); U.uKraft.value = 0.35;
    return { scene: scene('b', skip.obj, stjerner.obj, berg), kam: { pos, se: [420, bland(52, 56, u), bland(0, 1, u)], fov: bland(46, 40, mykere(0, 1, u)) }, vann: true, eks: 1.75, glod: 0.1, tone: [0.94, 1, 1.08] };
}
/** 64.2-74.6: isen glir forbi vinduene. */
function skrap(t) {
    nullstill(); const u = (t - 64.2) / 10.4; const x = bland(-150, 25, 1 - Math.pow(1 - u, 1.3)); skip.obj.position.set(x, 0, 0); skip.obj.rotation.set(0.014 * myk(0.35, 0.5, u) * (1 - myk(0.6, 0.95, u)), 0, 0);
    alle(1.35, 0.55); berg.position.set(-30, -2, 47); berg.scale.set(1.25, 1.5, 1.12); berg.rotation.y = 2.2; fast.uniforms.uFarge.value.setScalar(1);
    for (let i = 0; i < 6; i++) { const q = 112 - i * 22, m = Math.pow(M.hb(q, 8) / 14.1, 2); U.uLysP.value[i].set(x + q, 9, 19); U.uLysF.value[i].set(34 * m, 17 * m, 6.2 * m); }
    const pos = [bland(38, 33, u), bland(6.5, 8.5, u), bland(33, 30, u)]; const rist = myk(0.36, 0.45, u) * (1 - myk(0.62, 0.92, u)); pos[1] += Math.sin(t * 31) * 0.03 * rist; pos[0] += Math.sin(t * 27) * 0.03 * rist; stjerner.sett(1.1, pos, t);
    isbiter.forEach((b, i) => { const q = TILF[i], t0 = 68.1 + q[0] * 4.2, a = Math.max(0, t - t0); const y0 = 9 + q[1] * 14, vz = -1.6 - q[2] * 2.2, y = y0 - 4.9 * a * a; b.visible = a > 0; const vannT = Math.sqrt(y0 / 4.9), z = 25 + q[2] * 3 + vz * Math.min(a, vannT); b.position.set(-44 + q[3] * 34 + a * 0.8, a > vannT ? -0.05 + 0.25 * Math.exp(-(a - vannT) * 2) * Math.sin((a - vannT) * 7) : y, z); b.scale.setScalar(0.012 + 0.05 * q[1] * q[0]); b.rotation.set(a * 3 * q[0] + q[1] * 6, a * 2 + q[2] * 6, a * 2.5 * q[3]); });
    U.uSkum.value = 0; U.uBolge.value = 1.5; sett('uRef', -30, 10, 20); sett('uNokkel', 0.012, 0.018, 0.028);
    return { scene: scene('c', skip.obj, stjerner.obj, berg, ...isbiter), kam: { pos, se: [-40, bland(15, 13, u), bland(24, 22, u)], fov: 50, rull: 0.004 * Math.sin(t * 23) * rist }, vann: true, eks: 1.5, glod: 0.12 };
}
/** 74.6-81.4: stille. Alt ser ut som før. */
function stille(t) {
    nullstill(); const u = (t - 74.6) / 6.8; alle(1.4, 1); settRoyk(t, 0.7, 1.5); berg.position.set(-330, 0, -190); berg.scale.setScalar(1.35); const pos = [bland(-215, -205, u), 13, bland(190, 184, u)]; stjerner.sett(1.05, pos, t); U.uBolge.value = 0.55; sett('uNokkel', 0.02, 0.028, 0.04); 
    return { scene: scene('d', skip.obj, stjerner.obj, royk.obj, berg), kam: { pos, se: [-14, 24, 0], fov: 36 }, vann: true, eks: 1.5, glod: 0.16 };
}

// ---- snittet under vann ----
const VEGG = [118, 104, 90, 76, 60, 45, 30, 15, -2, -18, -34, -50, -66, -82, -98, -112]; // 15 vegger skiller 16 rom; første og siste er skrogets ender
const vegger = VEGG.slice(0, 15), VTOPP = 4.2;
const snittMat = new T.ShaderMaterial({ uniforms: { ...U, uNiv: { value: new Float32Array(16) }, uVegg: { value: new Float32Array(vegger) }, uVis: { value: 0 }, uVisV: { value: 0 }, uRift: { value: 0 }, uRenn: { value: new Float32Array(16) } }, transparent: true, side: T.DoubleSide, depthWrite: false, depthTest: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute float aK;varying vec3 vL,vW;varying float vK;void main(){vL=position;vK=aK;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: STOEYS() + `varying vec3 vL,vW;varying float vK;uniform float uNiv[16],uVegg[15],uRenn[16],uVis,uVisV,uRift,uTid,uSpeil;
void main(){if(uSpeil>.5)discard;int r=0;for(int i=0;i<15;i++)if(vL.x<uVegg[i])r=i+1;float niv=uNiv[r];float fw=fwidth(vL.x)*1.1+.0;
 float v0=1e3;int na=0;for(int i=0;i<15;i++){float q=abs(vL.x-uVegg[i]);if(q<v0){v0=q;na=i;}}
 float inne=smoothstep(0.,.35,vK);float ramme=1.-smoothstep(.25,.25+fw*1.5,vK);
 float bol=.16*sin(vL.x*1.1+uTid*2.2)+.1*sin(vL.x*2.7-uTid*3.1);float yb=vW.y+bol*step(-90.,niv);
 float fyll=smoothstep(niv+.12,niv-.12,yb);float dyp=clamp((niv-vW.y)/12.,0.,1.);
 vec3 luft=vec3(.050,.032,.016)*(1.+.5*smoothstep(-8.,10.,vL.y));
 vec2 kp=vec2(vW.x*.32,vW.y*.5);float ca=pow(1.-abs(sin(kp.x+2.*n3(vec3(kp,uTid*.5)))*cos(kp.y*1.3+2.*n3(vec3(kp.yx+5.,uTid*.4)))),5.);
 vec3 vann=mix(vec3(.05,.30,.42),vec3(.008,.075,.15),dyp)*(.75+.35*ca);

 vec3 c=mix(luft,vann,fyll);c+=vec3(.25,.7,.85)*exp(-abs(yb-niv)*7.)*.45*step(-90.,niv);
 for(int i=0;i<15;i++){ // foss over veggen fra rom i til rom i+1
  float k=uRenn[i+1]*step(.02,uRenn[i+1])*step(4.5,float(i));float dx=uVegg[i]-vL.x;float fall=max(0.,(${VTOPP.toFixed(1)}+.5)-vL.y);float bane=.25+sqrt(fall)*.95;
  float st=smoothstep(.55+.05*fall,.1,abs(dx-bane))*step(vL.y,${VTOPP.toFixed(1)}+.6)*step(0.,dx)*step(uNiv[i+1]-1.,vW.y);
  c+=vec3(.22,.52,.62)*st*k*(.6+.8*n3(vec3(vL.x*3.,vL.y*1.4+uTid*9.,2.)));}
 float vm=(1.-smoothstep(.16,.16+fw,v0))*step(vL.y,${VTOPP.toFixed(1)});float vh=exp(-v0*1.6)*step(vL.y,${VTOPP.toFixed(1)}+.3);
 c+=(vec3(1.,.62,.28)*vm*1.15+vec3(1.,.5,.2)*vh*.09)*uVisV;
 float dk=0.;for(int i=0;i<3;i++){dk=max(dk,1.-smoothstep(.05,.05+fw,abs(vL.y-(${VTOPP.toFixed(1)}+float(i)*2.7))));}c+=vec3(.16,.10,.055)*dk;
 c+=vec3(1.,.66,.34)*ramme*.55;
 float rx=step(vegS(),vL.x)*step(vL.x,126.);float ry=-4.6+.5*n3(vec3(vL.x*.5,1.,1.));float seg=smoothstep(.36,.5,n3(vec3(vL.x*.27+3.,3.,1.)));float ri=(exp(-pow((vL.y-ry)*4.5,2.))+.18*exp(-abs(vL.y-ry)*.9))*rx*seg;c+=vec3(.3,.85,1.)*ri*uRift*1.3;
 float tk=smoothstep(6.6,5.2,vL.y);gl_FragColor=vec4(c*uVis*tk,uVis*tk*.97);}`.replace('vegS()', '61.') });
function STOEYS() { return `float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`; }
const snitt = (() => { // lengdesnittet: skrogets omriss i (x, y), aK = avstand til kanten
    const NX = 400, NY = 60, p = [], k = [], id = []; const bunn = (x) => { let y = -10.3; while (y < 11 && M.hb(x, y) < 0.6) y += 0.15; return y; };
    const kol = Array.from({ length: NX + 1 }, (_, i) => { const x = -133.6 + (267 * i) / NX; return [x, bunn(x), M.topp(x) - 0.2]; });
    kol.forEach(([x, a, b], i) => { for (let j = 0; j <= NY; j++) { const y = a + ((b - a) * j) / NY; p.push(x, y, 0); let dk = Math.min(y - a, b - y); for (let q = Math.max(0, i - 8); q <= Math.min(NX, i + 8); q++) { const e = Math.hypot(kol[q][0] - x, y > kol[q][1] && y < kol[q][2] ? 99 : Math.min(Math.abs(y - kol[q][1]), Math.abs(y - kol[q][2]))); dk = Math.min(dk, e); } dk = Math.min(dk, x + 133.6, 133.4 - x); k.push(Math.max(0, dk)); } });
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const a = i * (NY + 1) + j, c = a + NY + 1; id.push(a, c, a + 1, c, c + 1, a + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(k, 1)); g.setIndex(id); const m = new T.Mesh(g, snittMat); m.frustumCulled = false; m.renderOrder = 8; m.position.z = 15; return m;
})();
const undervann = new T.Mesh(new T.PlaneGeometry(4000, 1200), new T.ShaderMaterial({ uniforms: { ...U, uDyp: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: STOEYS() + `varying vec3 vW;uniform float uTid,uSpeil,uDyp;void main(){if(uSpeil>.5)discard;float ov=.25*sin(vW.x*.09+uTid*.9)+.12*sin(vW.x*.23-uTid*1.3);float y=vW.y-ov;if(y>0.)discard;float d=-y;
 vec3 c=mix(vec3(.0085,.040,.058),vec3(.0004,.0025,.006),1.-exp(-d*.035));float st=n3(vec3(vW.x*.035+d*.018,uTid*.12,1.))*n3(vec3(vW.x*.09+d*.03,uTid*.2,5.));c+=vec3(.010,.032,.04)*pow(st*1.8,3.)*exp(-d*.03);
 c+=vec3(.05,.16,.2)*exp(-d*3.2)*.8;gl_FragColor=vec4(c,uDyp);}` })); undervann.renderOrder = 6; undervann.frustumCulled = false; undervann.position.set(0, -600, 14.6);
const stov = M.lagPunkter(400);
/** Hvor høyt vannet står i hvert rom, og hvordan skipet ligger. */
function flom(t) {
    const bruk = (a, b) => mykere(a, b, t); const trim = 0.052 * bruk(91, 108.5), senk = 2.6 * bruk(91, 108.5); const niv = new Float32Array(16).fill(-99), renn = new Float32Array(16);
    for (let i = 0; i < 16; i++) { const xm = i === 0 ? 124 : i === 15 ? -120 : (VEGG[i - 1] + VEGG[i]) / 2; const bunnW = -10.3 - senk - xm * Math.sin(trim); let f = 0; if (i < 5) { f = myk(90.6 + i * 0.35, 97.6 + i * 0.5, t) ; renn[i] = f > 0 && f < 0.98 ? 1 : 0.25 * (f > 0); } else { const s = 99.6 + (i - 5) * 2.7; f = myk(s, s + 4.4, t) * 0.97; renn[i] = klem((t - s + 0.6) / 0.6) * (f < 0.96 ? 1 : 0.6) * (t > s - 0.6 ? 1 : 0); } if (f > 0) niv[i] = bland(bunnW, i < 5 ? 0 : Math.min(0, VTOPP - senk - xm * Math.sin(trim) + 0.2), f); }
    return { trim, senk, niv, renn };
}
/** 81.4-109: under vann, rom for rom. */
function rom(t) {
    nullstill(); const f = flom(t); skip.obj.position.y = -f.senk; skip.obj.rotation.z = -f.trim; snitt.position.y = -f.senk; snitt.rotation.z = -f.trim; alle(0.8, 0.8); 
    const ned = mykere(81.4, 86.5, t), inn = mykere(89, 95, t), ut = mykere(103.5, 109, t); const pos = bland3(bland3([30, 9, 330], [14, 2.2, 305], ned), [bland(70, 22, ut), 2.2, bland(170, 290, ut)], inn); const se = bland3(bland3([20, 9, 0], [2, 3.5, 0], ned), [bland(68, 10, ut), 0.5, 0], inn);
    undervann.material.uniforms.uDyp.value = myk(82, 85, t); snittMat.uniforms.uNiv.value = f.niv; snittMat.uniforms.uRenn.value = f.renn; snittMat.uniforms.uVis.value = myk(84.2, 87, t); snittMat.uniforms.uVisV.value = myk(87, 89.5, t); snittMat.uniforms.uRift.value = myk(82.6, 84, t) * 1; stjerner.sett(0.8, pos, t);
    for (let i = 0; i < 400; i++) { const q = TILF[i]; stov.sett(i, (q[0] - 0.5) * 420, -((q[1] * 90 + t * 0.5 * (0.3 + q[2])) % 90), 30 + q[2] * 200); const k = 0.012 * q[3]; stov.farge(i, k * 0.6 * myk(83, 86, t), k * 1.4 * myk(83, 86, t), k * 1.6 * myk(83, 86, t), 0.12); } stov.ferdig();
    return { scene: scene('e', skip.obj, stjerner.obj, undervann, snitt, stov.obj), kam: { pos, se, fov: 30 }, vann: true, eks: 1.6, glod: 0.13 };
}

// ---- lysene som mennesker på vannet ----
const SETE = M.seter(65); const RIST = Array.from({ length: 20 }, (_, i) => { const k = i % 10, r = Math.floor(i / 10); return [(k - 4.5) * 12.2 + (r ? 3 : -3), 0, r ? -8 : 9]; });
const KAP = [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 40, 40, 47, 47, 47, 47]; { let s = KAP.reduce((a, b) => a + b); let i = 0; while (s > 1178) { KAP[i % 14]--; s--; i++; } while (s < 1178) { KAP[14 + (i % 6)]++; s++; i++; } }
const PLASS = []; KAP.forEach((n, b) => M.seter(n).forEach((s) => PLASS.push([RIST[b][0] + s[0], s[1], RIST[b][2] + s[2], b])));
const UTEN = Array.from({ length: M.N_FOLK - 1178 }, (_, i) => { const kol = 64, r = Math.floor(i / kol), k = i % kol; return [(k - 31.5) * 2.35 + (TILF[i][0] - 0.5) * 1.6, 1.1, -34 - r * 4.6 + (TILF[i][1] - 0.5) * 3]; });
const tomt = M.lagPunkter(1178);
/** 109-125: 1178 plasser, 2200 mennesker. */
function plasser(t) {
    nullstill(); baater.forEach((b, i) => { b.visible = true; b.position.set(RIST[i][0], 0, RIST[i][2]); b.rotation.set(0, 0, 0.012 * Math.sin(t * 0.8 + i)); });
    PLASS.forEach((p, i) => { tomt.sett(i, p[0], p[1], p[2]); const k = 0.05 * myk(109.5, 112, t); tomt.farge(i, 0.5 * k, 0.7 * k, 1 * k, 0.13); }); tomt.ferdig();
    for (let i = 0; i < M.N_FOLK; i++) { const q = TILF[i]; if (i < 1178) { const s = 111.2 + 4.2 * (PLASS[i][3] / 20) + q[0] * 1.8, u = mykere(s, s + 2.4, t), p = PLASS[i]; const st = [p[0] * 1.25 + (q[1] - 0.5) * 30, 1.2, -60 - q[2] * 90]; folk.sett(i, bland(st[0], p[0], u), bland(st[1], p[1], u) + Math.sin(u * 3.14) * (7 + q[3] * 6), bland(st[2], p[2], u)); const k = (0.75 + q[3] * 0.5) * myk(109, 111, t) * bland(1, 0.62, myk(118.5, 121, t)); folk.farge(i, 1.5 * k, 0.82 * k, 0.32 * k, 0.17); } else { const p = UTEN[i - 1178]; const k = (0.7 + q[3] * 0.7) * myk(109, 111, t), kald = myk(117.6, 120.5, t); folk.sett(i, p[0], p[1] + 0.12 * Math.sin(t + q[0] * 6), p[2]); folk.farge(i, bland(1.5, 1.15, kald) * k * (1 + kald * 0.6), bland(0.82, 1.25, kald) * k * (1 + kald * 0.6), bland(0.32, 1.7, kald) * k * (1 + kald * 0.6), 0.2); } } folk.ferdig();
    const u = mykere(116.6, 124.5, t), pos = bland3([0, 24, 80], [0, 32, 86], u); stjerner.sett(0.8, pos, t); U.uBolge.value = 0.35; sett('uRef', 0, 1, -20); sett('uNokkel', 0.03, 0.04, 0.055); for (let i = 0; i < 6; i++) { U.uLysP.value[i].set((i - 2.5) * 22, 7, 0); U.uLysF.value[i].set(2.2, 1.2, 0.5); }
    return { scene: scene('f', folk.obj, tomt.obj, stjerner.obj, ...baater), kam: { pos, se: bland3([0, 0, 1], [0, 2, -28], u), fov: 50 }, vann: true, eks: 1.5, glod: 0.14, tekst: 1 };
}
/** 125-145.6: 28 av 65, og skipet bak. */
function forste(t) {
    nullstill(); const b = baater[0]; const vug = Math.sin(t * 0.7) * 0.02; b.visible = true; b.position.set(0, 0, 0); b.rotation.set(vug, 0.22, Math.sin(t * 0.53) * 0.012); b.updateMatrixWorld(true); skip.obj.position.set(-62, -1.6, -330); skip.obj.rotation.set(0, -0.32, -0.016); alle(1.35, 1.05); settRoyk(t, 0.35, 1);
    const rek = SETE.map((_, i) => i).sort((a, c) => TILF[a + 70][0] - TILF[c + 70][0]); const v = new T.Vector3();
    for (let i = 0; i < M.N_FOLK; i++) { if (i < 65) { v.set(...SETE[i]).applyMatrix4(b.matrixWorld); folk.sett(i, v.x, v.y, v.z); const r = rek.indexOf(i), paa = r < 28, q = TILF[i]; if (paa) { const k = (0.8 + q[3] * 0.4) * myk(125, 126.6, t) * (0.93 + 0.07 * Math.sin(t * 3 + i)); folk.farge(i, 1.7 * k, 0.92 * k, 0.36 * k, 0.085); } else { const k = 0.16 * myk(127, 128.6, t); folk.farge(i, 0.45 * k, 0.7 * k, 1.1 * k, 0.075); } } else folk.farge(i, 0, 0, 0, 1); } folk.ferdig();
    const u = mykere(132, 139, t), pos = bland3([5.2, 3.6, 10.2], [5.4, 2.3, 13.6], u); stjerner.sett(0.95, pos, t); U.uAper.value = 0.045; U.uFokus.value = 1 / bland(1 / 11, 1 / 230, u); U.uBolge.value = 0.6; sett('uRef', bland(0, -46, 0.75), 10, -160); 
    for (let i = 0; i < 4; i++) { v.set(-2.7 + i * 1.8, 1.3, 0).applyMatrix4(b.matrixWorld); U.uLysP.value[i].copy(v); U.uLysF.value[i].set(0.42, 0.22, 0.085); } sett('uNokkel', 0.030, 0.042, 0.06);
    return { scene: scene('g', b, skip.obj, folk.obj, stjerner.obj, royk.obj), kam: { pos, se: bland3([-0.6, 0.6, 0], [-10.5, 8.2, -60], u), fov: bland(36, 44, u) }, vann: true, eks: 1.55, glod: 0.14 };
}

// ---- forliset ----
const FLAATE = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 6.283 + TILF[i][0] * 0.25, r = 88 + TILF[i][1] * 70; return [Math.cos(a) * r * 1.15 - 8, Math.sin(a) * r * 0.85 + (Math.sin(a) > 0 ? 18 : -30)]; });
const SAMLET = Array.from({ length: M.N_FOLK }, (_, i) => { const q = TILF[i]; if (i < 703) { const b = i % 20, a = q[0] * 6.28; return [FLAATE[b][0] + Math.cos(a) * 3.8 * Math.sqrt(q[1]), FLAATE[b][1] + Math.sin(a) * 1.4 * Math.sqrt(q[2]), 1]; } const a = q[0] * 6.28, r = 72 * Math.pow(q[1], 0.75) * (0.8 + 0.4 * Math.sin(a * 3 + 1)) + 6 * q[3]; return [Math.cos(a) * r * 1.3 - 10, Math.sin(a) * r * 0.95, 0]; });
/** 145.6-170.5: skipet går ned. */
function synker(t) {
    nullstill(); const a = mykere(146, 163.5, t), b = Math.pow(klem((t - 162.6) / 6.6), 1.7); const vink = 0.045 + 0.47 * Math.pow(a, 1.5) + 0.2 * b, ned = 5 + 41 * Math.pow(a, 1.6) + 175 * b; skip.obj.rotation.set(0, -0.42, 0); const p = skip.obj; p.rotation.set(0, -0.42, -vink, 'YZX'); p.position.set(-6 + 0, -ned + 0, 0);
    const stromUt = t > 162.05; let kraft = 1; if (t > 160.9) { const f = Math.floor(t * 24); kraft = t < 161.05 ? 0.15 : t < 161.5 ? 0.9 : t < 161.62 ? 0.05 : stromUt ? 0 : 0.8 + 0.1 * ((f * 7) % 3); } kraft *= bland(1, 0.62, myk(152, 160, t)); const rod = myk(150, 161, t); U.uKraft.value = kraft; p.updateMatrixWorld(true);
    skip.settLys(() => 1, 1.35 * kraft, 1.05); sett('uVarm', 1, bland(0.56, 0.42, rod), bland(0.24, 0.12, rod)); 
    for (let i = 0; i < M.N_FOLK; i++) { const [x, z, i1] = SAMLET[i], q = TILF[i]; folk.sett(i, x, 0.9, z); const k = i1 ? (0.5 + q[3] * 0.5) * 0.85 : 0; folk.farge(i, 1.4 * k, 0.78 * k, 0.3 * k, 0.3); } folk.ferdig();
    baater.forEach((o, i) => { o.visible = true; o.position.set(FLAATE[i][0], 0, FLAATE[i][1]); o.rotation.set(0, TILF[i][2] * 6, 0.01 * Math.sin(t + i)); });
    sett('uBand', 0.012, 0.020, 0.030); const hk = myk(150, 158, t) * (1 - myk(169, 172, t)); for (let i = 0; i < 90; i++) { const q = TILF[i + 300], lev = ((t * 0.28 + q[0]) % 1), sx = (q[1] - 0.5) * 60; const c = Math.cos(0.42), s = Math.sin(0.42); spor.sett(i, 0 + sx * c * 0.9 - 6, 1 + lev * 7, sx * s * 0.9 + (q[2] - 0.5) * 26, 5 + lev * 8, [0.010 + 0.02 * kraft, 0.014 + 0.012 * kraft, 0.021], 0.13 * hk * Math.sin(lev * 3.14)); } spor.ferdig();
    const u = myk(146, 168, t), pos = [bland(52, 36, u), bland(5, 6.5, u), bland(262, 236, u)]; stjerner.sett(1.25, pos, t); U.uMelk.value = 0.0095; U.uBolge.value = bland(0.6, 1.3, myk(158, 168, t)) ; sett('uNokkel', 0.022, 0.031, 0.045); sett('uRef', 0, 30, 0);
    return { scene: scene('h', p, stjerner.obj, folk.obj, spor.obj, ...baater), kam: { pos, se: [bland(-14, -30, u), bland(25, 30, u), 0], fov: 32 }, vann: true, eks: 1.6, glod: 0.16 };
}
/** 170.5-193: lysene på vannet slukner. */
const u0 = (t) => myk(176, 186, t);
const SLUKK = TILF.map((q) => 173.2 + 13.2 * Math.pow(q[2], 0.8));
function vannet(t) {
    nullstill(); baater.forEach((o, i) => { o.visible = true; o.position.set(FLAATE[i][0], 0, FLAATE[i][1]); o.rotation.set(0, TILF[i][2] * 6, 0.01 * Math.sin(t + i)); });
    for (let i = 0; i < M.N_FOLK; i++) { const [x, z, i1] = SAMLET[i], q = TILF[i]; folk.sett(i, x + Math.sin(t * 0.1 + q[0] * 6) * 0.5, 0.75 + 0.1 * Math.sin(t + q[1] * 6), z); const inn = myk(169.6 + q[3] * 1.6, 171.6 + q[3] * 1.6, t); let k = inn * (0.6 + q[3] * 0.5); let kald = 0; if (!i1) { kald = myk(171, 180, t); k *= (1 - myk(SLUKK[i], SLUKK[i] + 1.9, t)) * 0.72; } else k *= 1.05; folk.farge(i, bland(1.5, 0.9, kald) * k, bland(0.82, 1.0, kald) * k, bland(0.32, 1.35, kald) * k, 0.25); } folk.ferdig();
    U.uAper.value = 0.12 * (1 - u0(t)); U.uFokus.value = 150; const u = mykere(172, 192.5, t), pos = bland3([24, 4.2, 120], [14, 68, 248], u); stjerner.sett(1.15, pos, t); U.uMelk.value = 0.007; U.uBolge.value = bland(0.8, 0.35, myk(170, 178, t)); sett('uRef', 0, 1, 0);
    return { scene: scene('i', folk.obj, stjerner.obj, ...baater), kam: { pos, se: bland3([-8, 9, 0], [-6, 10, 0], u), fov: 42 }, vann: true, eks: 1.6, glod: 0.17 };
}

// ---- klassene ----
export const KLASSER = [{ n: 'Første klasse', r: 202, t: 322, fra: S.klasse1 - 1.2 }, { n: 'Andre klasse', r: 115, t: 277, fra: S.flaks - 1.6 }, { n: 'Tredje klasse', r: 176, t: 709, fra: S.klasse3 - 1.2 }, { n: 'Mannskapet', r: 210, t: 898, fra: S.flaks - 0.6 }];
const HOY = 23, AVS = 1.0; const KPOS = []; { const br = KLASSER.map((k) => Math.ceil(k.t / HOY)), gap = 7; let x = -(br.reduce((a, b) => a + b) * AVS + gap * 3) / 2; KLASSER.forEach((k, j) => { k.x0 = x; k.x1 = x + (br[j] - 1) * AVS; for (let i = 0; i < k.t; i++) KPOS.push([x + Math.floor(i / HOY) * AVS, 1.6 + (i % HOY) * AVS, 0, j, i < k.r]); x += br[j] * AVS + gap; }); }
const FLYTT = (() => { const s = SAMLET.map((_, i) => i), r = s.filter((i) => SAMLET[i][2]), d = s.filter((i) => !SAMLET[i][2]); const ut = []; KPOS.forEach((p, i) => { ut[i] = p[4] ? r.pop() : d.pop(); }); return ut; })();
/** 193-224.5: hvem fikk leve? */
function klasser(t) {
    nullstill(); KPOS.forEach((p, i) => { const K = KLASSER[p[3]], q = TILF[i], s = K.fra + q[0] * 0.7, u = mykere(s - 0.2, s + 1.9, t), fr = [p[0] + (q[1] - 0.5) * 34, 0.7, -40 - q[2] * 130]; folk.sett(i, bland(fr[0], p[0], u), bland(fr[1], p[1], u) + Math.sin(u * 3.14) * 3 * q[3], bland(fr[2], p[2], u)); const inn = myk(193, 195, t) * (p[4] ? 0.55 : 0) ; let k; if (p[4]) { k = bland(inn, 1.0, u) * (0.85 + 0.3 * q[3]) * (1 + 0.06 * Math.sin(t * 2.4 + i)); folk.farge(i, 1.55 * k, 0.84 * k, 0.32 * k, 0.26); } else { k = u * 0.15; folk.farge(i, 0.45 * k, 0.62 * k, 0.95 * k, 0.24); } }); folk.ferdig();
    const sen = [[(KLASSER[0].x0 + KLASSER[0].x1) / 2 + 3, 11.5, 0], [(KLASSER[2].x0 + KLASSER[1].x1) / 2 + 6, 11.5, 0], [0, 12, 0]]; const a = mykere(201.2, 204.6, t), b = mykere(208.2, 212.6, t); const se = bland3(bland3(sen[0], [(KLASSER[2].x0 + KLASSER[2].x1) / 2 - 12, 11.5, 0], a), sen[2], b); const av = bland(bland(60, 74, a), 124, b); const pos = [se[0] * 0.94, bland(8, 11, b), av]; stjerner.sett(0.3, pos, t); U.uBolge.value = 0.4; sett('uRef', se[0], 14, 0);
    return { scene: scene('j', folk.obj, stjerner.obj), kam: { pos, se: [se[0], bland(13, 12.4, b), 0], fov: 38 }, vann: true, eks: 1.5, glod: 0.15 };
}

// ---- daggry ----
function daggryLys(k) { sett('uTopp', 0.055 * k, 0.10 * k, 0.21 * k); sett('uHor', 0.62 * k, 0.36 * k, 0.27 * k); U.uFall.value = 4.6; sett('uBand', 0.42 * k, 0.17 * k, 0.06 * k); sett('uGlo', 1.0 * k, 0.42 * k, 0.15 * k); U.uMelk.value = 0; U.uSkyer.value = 0.85; sett('uSkyFarge', 0.72 * k, 0.32 * k, 0.27 * k); sett('uNokkel', 0.62 * k, 0.33 * k, 0.18 * k); sett('uAmb', 0.11 * k, 0.15 * k, 0.25 * k); sett('uAmbNed', 0.16 * k, 0.12 * k, 0.13 * k); sett('uVann', 0.006 * k, 0.018 * k, 0.03 * k); U.uTaake.value = 0.00035; U.uKraft.value = 0.5; }
/** 224.5-236.5: Carpathia i daggryet. */
function daggry(t) {
    nullstill(); const u = (t - 224.5) / 12; const lys = bland(0.42, 0.85, myk(224.5, 236, t)); daggryLys(lys); sett('uSol', ...v3(-0.42, 0.035 + 0.02 * u, -0.9).normalize().toArray()); U.uNokkelDir.value.copy(U.uSol.value).setY(0.12).normalize();
    carp.position.set(bland(-250, -190, u), 0, -520); carp.rotation.set(0, -0.62, 0); carp.updateMatrixWorld(true); const v = new T.Vector3(); for (let i = 0; i < 120; i++) { const y = i < 60 ? 10.8 : 13.4; v.set(-38 + ((i % 60) / 60) * 74, y, 9.2).applyMatrix4(carp.matrixWorld); carpLys.sett(i, v.x, v.y, v.z); carpLys.farge(i, 1.5, 0.85, 0.36, 0.55); } carpLys.ferdig();
    const BP = [[4, -13, 0.5], [-20, -46, 0.9], [34, -78, 0.2], [-62, -120, 0.6], [12, -170, 1.0], [70, -210, 0.4]]; const w = new T.Vector3(); let n = 0; baater.forEach((b, i) => { b.visible = i < 6; if (i > 5) return; b.position.set(BP[i][0], 0.02 * Math.sin(t + i), BP[i][1]); b.rotation.set(0.02 * Math.sin(t * 0.8 + i), BP[i][2], 0.012 * Math.sin(t * 0.6 + i * 2)); b.updateMatrixWorld(true); for (let k = 0; k < 40; k++) { w.set(...SETE[Math.floor((k * 65) / 40)]).applyMatrix4(b.matrixWorld); folk.sett(n, w.x, w.y, w.z); const s = 1.5; folk.farge(n++, 1.9 * s, 0.95 * s, 0.34 * s, 0.085); } }); for (; n < M.N_FOLK; n++) folk.farge(n, 0, 0, 0, 1); folk.ferdig();
    smaaberg.forEach((b, i) => { b.position.set([-620, 420, 160][i], 0, [-900, -700, -1300][i]); b.scale.setScalar([1.6, 1.3, 2.2][i]); }); const p0 = new T.Vector3(2, 32, 0).applyMatrix4(carp.matrixWorld); for (let i = 0; i < 90; i++) { const a = ((i + (t * 1.1) % 1) / 90), al = a * 40; spor.sett(i, p0.x - al * 3.2 + Math.sin(i * 2.1) * al * 0.1, p0.y + 7 + 26 * (1 - Math.exp(-al * 0.08)), p0.z + al * 1.2 + Math.cos(i * 1.7) * al * 0.1, 3 + al * 0.8, [0.10 * lys, 0.07 * lys, 0.075 * lys], 0.34 * Math.pow(1 - a, 1.2) * myk(0, 0.04, a)); } spor.ferdig();
    const pos = [bland(3, 0, u), bland(2.5, 2.9, u), bland(9, 5, u)]; U.uBolge.value = 0.75; sett('uRef', -120, 14, -340);
    return { scene: scene('k', carp, carpLys.obj, folk.obj, ...smaaberg, spor.obj, ...baater), kam: { pos, se: [bland(-22, -26, u), bland(9, 10, u), -100], fov: 38 }, vann: true, eks: 1.25, glod: 0.1, tone: [1.03, 1, 0.99] };
}
/** 236.5-256.5: ferja i fjorden, i dag. */
function fjorden(t) {
    nullstill(); const u = (t - 236.5) / 20; daggryLys(0.8); sett('uTopp', 0.05, 0.12, 0.27); sett('uHor', 0.62, 0.36, 0.20); sett('uGlo', 1.9, 0.85, 0.30); U.uSkive.value = 1; sett('uAmb', 0.10, 0.14, 0.23); sett('uAmbNed', 0.09, 0.085, 0.10); sett('uSol', ...v3(0.30, 0.088, -0.95).normalize().toArray()); U.uSkyer.value = 0.8; sett('uSkyFarge', 0.85, 0.42, 0.26); sett('uNokkel', 0.75, 0.40, 0.20); U.uNokkelDir.value.set(0.86, 0.30, -0.25).normalize(); U.uTaake.value = 0.00016; sett('uVann', 0.004, 0.022, 0.034);
    ferje.position.set(bland(-52, 2, u), 0, -78); ferje.rotation.set(0, -0.16, 0); ferje.updateMatrixWorld(true); const v = new T.Vector3(34.5, 7.9, 8.1).applyMatrix4(ferje.matrixWorld); const naer = mykere(243, 256, t);
    folk.sett(0, v.x, v.y, v.z); const k = 5 * myk(247.2, 249.6, t); folk.farge(0, 1.9 * k, 0.95 * k, 0.34 * k, 0.26); for (let i = 1; i < M.N_FOLK; i++) folk.farge(i, 0, 0, 0, 1); folk.ferdig();
    const pos = bland3([-14 + 10 * u, 3.6, 44], [v.x + 6, 5.2, v.z + 58], naer), se = bland3([-10 + 14 * u, 17, -78], [v.x, v.y, v.z], naer); U.uBolge.value = 1.0; sett('uRef', ferje.position.x, 8, -78);
    return { scene: scene('l', ...fjell, ferje, folk.obj), kam: { pos, se, fov: bland(46, 33, naer) }, vann: true, eks: 1.0, glod: 0.12 };
}
/** 256.5-slutt: ett lys. */
function ett(t) {
    nullstill(); settNatt(0); const k = (1 - myk(263.2, 266, t)) * myk(255.6, 257.6, t) * 1.0; folk.sett(0, 0, 0, 0); folk.farge(0, 1.9 * k, 0.98 * k, 0.38 * k, 0.34); for (let i = 1; i < M.N_FOLK; i++) folk.farge(i, 0, 0, 0, 1); folk.ferdig(); 
    return { scene: scene('m', folk.obj), kam: { pos: [0, 0, 7.5], se: [0, 0, 0], fov: 34 }, vann: false, himmel: false, eks: 1.5, glod: 0.3 };
}

// ---------- klipperommet ----------
const KLIPP = [[0, 44, apning, 0], [44, 54, langs, 0.8], [54, 64.2, utkikk, 0.5], [64.2, 74.6, skrap, 0], [74.6, 81.4, stille, 1.0], [81.4, 109, rom, 1.0], [109, 125, plasser, 1.4], [125, 145.6, forste, 1.2], [145.6, 170.2, synker, 1.2], [170.2, 193, vannet, 1.6], [193, 224.5, klasser, 1.6], [224.5, 236.5, daggry, 2.4], [236.5, 256.5, fjorden, 2.0], [256.5, 999, ett, 1.8]]; // [fra, til, klipp, overtoning inn]
function lagFor(t) { const i = KLIPP.findIndex((k) => t < k[1]); const [fra, , f, o] = KLIPP[i]; const nk = KLIPP[i + 1]; const ut = []; let v = 1; if (o && t < fra + o / 2 && i) { v = 0.5 + (t - fra) / o; ut.push({ vekt: 1 - v, sett: KLIPP[i - 1][2] }); } else if (nk && nk[3] && t > nk[0] - nk[3] / 2) { const q = 0.5 - (nk[0] - t) / nk[3]; v = 1 - q; ut.push({ vekt: q, sett: nk[2] }); } ut.unshift({ vekt: v, sett: f }); return ut.filter((x) => x.vekt > 0.002); }

const g = tekstLerret.getContext('2d'), E = W / 1920; let sistTekst = '';
function tekst(t) {
    const T_ = []; const a = (fra, til, inn = 1, ut = 0.8) => myk(fra, fra + inn, t) * (1 - myk(til - ut, til, t));
    const skriv = (s, x, y, px, o = {}) => T_.push({ s, x, y, px, al: 1, font: '400', fam: 'Cor', sp: 0, just: 'center', c: '255,244,228', ...o });
    skriv('TITANIC', 960, 262, 150, { al: a(38.6, 43.6, 1.6, 1.1), sp: 58 + 10 * myk(38, 44, t) }); skriv('Hvert lys er ett menneske', 960, 336, 40, { al: a(39.6, 43.6, 1.4, 1.1) * 0.85, sp: 3 });
    skriv('23.40', 1770, 118, 64, { al: a(61.2, 73.6), just: 'right', sp: 4 });
    const telle = (n, fra, til) => Math.round(n * mykere(fra, til, t)).toString();
    { const al = a(S.plass + 2.9, 124); skriv(telle(1178, S.plass + 2.2, S.plass + 5), 330, 180, 120, { al }); skriv('plasser i livbåtene', 330, 232, 34, { al: al * 0.9 }); } { const al = a(S.ikkeplass - 0.2, 124); skriv('rundt 2200', 1590, 180, 120, { al, c: '214,232,255' }); skriv('mennesker om bord', 1590, 232, 34, { al: al * 0.9, c: '214,232,255' }); }
    { const al = a(S.forste + 2.9, 132.6); skriv('28 av 65', 380, 860, 120, { al }); skriv('plasser er i bruk', 380, 914, 38, { al: al * 0.9 }); }
    skriv('02.20', 1770, 118, 64, { al: a(S.forsvinner, 167.5), just: 'right', sp: 4 });
    { const al = a(S.dode + 0.2, 186.6, 1.4); skriv('Rundt 1500 døde', 960, 210, 88, { al, c: '214,226,245' }); } { const al = a(S.reddet, 192.4, 1.2); skriv('Rundt 700 ble reddet', 960, 210, 88, { al }); }
    if (t > 194 && t < 226) { const inf = klasser(t), kam = new T.PerspectiveCamera(inf.kam.fov, 16 / 9, 0.1, 1000); kam.position.set(...inf.kam.pos); kam.lookAt(...inf.kam.se); kam.updateMatrixWorld(); const b = mykere(208.2, 212.6, t); KLASSER.forEach((K) => { const al = a(K.fra + 1.2, 223.8, 1); if (al <= 0) return; const p = new T.Vector3((K.x0 + K.x1) / 2, 1.6 + HOY + 1.2, 0).project(kam), x = (p.x * 0.5 + 0.5) * 1920, y = (0.5 - p.y * 0.5) * 1080; const f = bland(1, 0.82, b); skriv(K.n, x, y - 54 * f, 52 * f, { al }); skriv(`${K.r} av ${K.t} reddet`, x, y - 8 * f, 38 * f, { al: al * 0.85 }); }); }
    skriv('04.10', 1770, 118, 64, { al: a(S.carpathia, 235.6), just: 'right', sp: 4 });
    { const al = a(266.3, 271.8, 0.9, 0.7); const l = ['Etter artikkelen «Titanic: Skipet som ikke kunne synke»', 'Kilder: British Wreck Commissioner (1912) · Store norske leksikon · Encyclopaedia Britannica', 'Tegningene er forenklet. Tallene er fra granskningen i 1912.', 'bok.haaland.de']; l.forEach((s, i) => skriv(s, 960, 440 + i * 58, i ? 32 : 42, { al: al * (i ? 0.75 : 1) })); }
    const liste = T_.filter((x) => x.al > 0.003); const n = JSON.stringify(liste); if (n === sistTekst) return false; sistTekst = n; g.clearRect(0, 0, W, H);
    for (const x of liste) { g.font = `${x.font} ${x.px * E}px ${x.fam}`; g.letterSpacing = x.sp * E + 'px'; g.textAlign = x.just; g.fillStyle = `rgba(${x.c},${x.al})`; g.shadowColor = `rgba(0,0,0,${0.75 * x.al})`; g.shadowBlur = 18 * E; g.fillText(x.s, (x.x + (x.just === 'center' ? x.sp / 2 : 0)) * E, x.y * E); }
    return true;
}
window.bilde = async (t, N, url) => {
    const svart = Math.max(1 - myk(0.2, 1, t), 0) + 0; const tekstNy = tekst(t); tegnBilde(lagFor(t), t, N, { svart, tekstNy }); 
    if (window.kunTid) { renderer.getContext().finish(); lesBilde(); return; } await fetch(url, { method: 'POST', body: lesBilde() });
};
const vent = setInterval(() => { clearInterval(vent); window.klar = true; }, 10);
// U.uTid følger filmens klokke
{ const org = KLIPP.map((k) => k[2]); KLIPP.forEach((k, i) => { k[2] = (t) => { U.uTid.value = t; return org[i](t); }; }); }
window.profil = (t) => { const f = lagFor(t)[0].sett, gl = renderer.getContext(), px = new Uint8Array(4), synk = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); let a = performance.now(); for (let i = 0; i < 10; i++) f(t); const js = (performance.now() - a) / 10; const mal = (n) => { a = performance.now(); tegnBilde(lagFor(t), t, n, { svart: 0 }); lesBilde(); return performance.now() - a; }; mal(4); mal(4); const n4 = mal(4), n12 = mal(12); a = performance.now(); lesBilde(); return { t, js: +js.toFixed(1), delbilde: +((n12 - n4) / 8).toFixed(1), fast: +(n4 - (n12 - n4) / 2).toFixed(1), les: +(performance.now() - a).toFixed(1) }; };
