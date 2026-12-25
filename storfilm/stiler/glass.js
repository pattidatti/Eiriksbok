// Glassmaleri: motivet tegnes som flate farger, og skyggeleggeren deler det i glassbiter med bly mellom og slipper sola gjennom.
import { pass } from '/stiler/gl.js';
/** I0 = motivet (flate farger, svart = bly). I1 = lys (hvor sola står, hvitt er mye lys). Gir glasset uten rom rundt. */
export const GLASS = `
uniform vec2 KAM;uniform float ZOOM,SOLX,SOLY,LYS,CELLE;
vec2 hh(vec2 p){return vec2(h2(p),h2(p+41.7));}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float kant(vec2 p,float e){vec3 a=S(I0,p+vec2(e,0)).rgb-S(I0,p-vec2(e,0)).rgb,b=S(I0,p+vec2(0,e)).rgb-S(I0,p-vec2(0,e)).rgb;return length(a)+length(b);}
void main(){
  vec2 p=(P-vec2(960,540))/ZOOM+KAM; float k=CELLE; vec2 g=p/k+.35*vec2(st(p/k*.7),st(p/k*.7+9.)),i0=floor(g);
  float d1=9.,d2=9.;vec2 id=vec2(0),sp=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i0+vec2(x,y),q=c+.5+(hh(c)-.5)*.8;float d=distance(g,q);if(d<d1){d2=d1;d1=d;id=c;sp=q;}else if(d<d2)d2=d;}
  vec3 m=S(I0,P).rgb;float bly=smoothstep(.018,.045,(d2-d1)*k/90.);
  float e=2.2/1.;float kk=max(kant(P,e),kant(P,e*1.9)*.8);float blyk=1.-smoothstep(.10,.30,kk);
  float lum=dot(m,vec3(.3,.6,.1));float svart=smoothstep(.035,.10,lum);
  float b=bly*blyk*svart;
  float r=h2(id+3.1);vec3 c=lin(m);c*=.62+.75*r;c=mix(c,c.gbr,(h2(id+8.)-.5)*.16);
  vec2 w=p*.011;float s1=fb(w*vec2(1.,2.6)+id*3.7),s2=st(p*.23+id*5.);c*=.72+.62*s1;c*=.93+.14*s2;
  float bob=smoothstep(.965,1.,st(p*.16+id*2.3));c*=1.+.5*bob;
  vec2 sol=vec2(SOLX,SOLY);float sl=exp(-pow(distance(P,sol)/760.,2.));c*=LYS*(.55+2.1*sl);
  float hl=smoothstep(.0,.16,(d2-d1)*k/90.)*.35+.75;c*=hl;
  vec3 pb=vec3(.012,.011,.014)+vec3(.05,.045,.05)*smoothstep(.3,1.,1.-b)*st(p*.4)*.5;
  ut=vec4(sqrt(mix(pb,c,b)),1.);
}`;
/** Glød: I0 = bildet, I1 = det lyse, sløret og lite */
const GLOD = `
void main(){vec3 a=S(I0,P).rgb;a*=a;vec3 b=S(I1,P).rgb;b*=b;vec3 c=a+b*GL;c=c*(1.+c*.12)/(1.+c*.62);c=pow(c,vec3(1./2.1));float vg=1.-.40*pow(length((P-vec2(960,540))/vec2(1250.,800.)),2.4);c*=vg;c+=(h2(P+T*61.)-.5)*.02;ut=vec4(c,1.);}`;
export const lag = pass;
export function lagGlod() {
    const f = pass('uniform float GL;' + GLOD, 2), ny = () => { const c = document.createElement('canvas'); c.width = 480; c.height = 270; return [c, c.getContext('2d')]; }, [a, A] = ny(), [b, B] = ny();
    return (t, bilde, styrke = .75) => { A.filter = 'contrast(1.35) brightness(.82)'; A.drawImage(bilde, 0, 0, 480, 270); B.globalCompositeOperation = 'source-over'; B.filter = 'blur(7px)'; B.drawImage(a, 0, 0); B.globalCompositeOperation = 'lighter'; B.globalAlpha = .45; B.filter = 'blur(26px)'; B.drawImage(a, 0, 0); B.globalAlpha = 1; return f({ T: t.T ?? t, GL: styrke }, bilde, b); };
}

// ---- Verksted for lange glassfilmer (laget til klostrene) ----
// Tre ting i tillegg til GLASS: figurer kan få hele glassbiter som følger med når de beveger seg, ansikter og folder males med svart på glasset uten å bli bly,
// og bitene deles på nytt når kameraet går langt inn eller ut, så blyet alltid har samme tykkelse på skjermen.
/** I0 = motivet. I1: rød = maling, grønn = ikke del i biter, blå = ekstra lys. */
export const GLASS2 = `
uniform vec2 KAM;uniform float ZOOM,SOLX,SOLY,SOLR,LYS,CELLE,MORK,FIN;
vec2 hh(vec2 p){return vec2(h2(p),h2(p+41.7));}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float kant(vec2 p,float e){vec3 a=S(I0,p+vec2(e,0)).rgb-S(I0,p-vec2(e,0)).rgb,b=S(I0,p+vec2(0,e)).rgb-S(I0,p-vec2(0,e)).rgb;return length(a)+length(b);}
vec4 celler(vec2 p,float k){vec2 g=p/k+.35*vec2(st(p/k*.7),st(p/k*.7+9.)),i0=floor(g);float d1=9.,d2=9.;vec2 id=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i0+vec2(x,y),q=c+.5+(hh(c)-.5)*.8;float d=distance(g,q);if(d<d1){d2=d1;d1=d;id=c;}else if(d<d2)d2=d;}
  return vec4((d2-d1)*k*ZOOM,id,k);}
vec2 bit(vec4 c,out vec3 far,vec3 m){float r=h2(c.yz+3.1);far=lin(m)*(.62+.75*r);far=mix(far,far.gbr,(h2(c.yz+8.)-.5)*.16);return vec2(smoothstep(1.7,4.,c.x),smoothstep(0.,15.,c.x));}
void main(){
  vec2 p=(P-vec2(960,540))/ZOOM+KAM;vec3 m=S(I0,P).rgb,x=S(I1,P).rgb;
  float L=-log2(ZOOM*CELLE/74.),n=floor(L+.5),f=L+.5-n,w=smoothstep(.72,1.,f);
  vec4 A=celler(p,CELLE*exp2(n));vec3 c;vec2 q=bit(A,c,m);vec2 id=A.yz;
  if(w>0.){vec4 B=celler(p,CELLE*exp2(n+1.));vec3 c2;vec2 q2=bit(B,c2,m);c=mix(c,c2,w);q=mix(q,q2,w);if(w>.5)id=B.yz;}
  vec3 hel=lin(m)*.98;c=mix(c,hel,x.g);q=mix(q,vec2(1),x.g);
  float kk=max(kant(P,2.2*FIN),kant(P,4.2*FIN)*.8)*mix(.35,1.,FIN),blyk=1.-smoothstep(.10,.30,kk),sk=kant(P,9.*FIN);
  float svart=smoothstep(.035,.10,dot(m,vec3(.3,.6,.1)));float b=q.x*blyk*svart;
  vec2 tp=(P-vec2(960,540))+KAM*min(ZOOM,1.6),W=tp*.011;float s1=fb(W*vec2(1.,2.6)+id*3.7*(1.-x.g)),s2=st(tp*.23+id*5.);
  c*=mix(.72+.62*s1,.84+.34*s1,x.g);c*=.93+.14*s2;c*=1.+.5*smoothstep(.965,1.,st(tp*.16+id*2.3));
  c*=q.y*.35+.75;c*=1.-.32*smoothstep(.25,1.3,sk);
  float mal=x.r*(.86+.28*st(tp*.55));c*=mix(vec3(1),vec3(.05,.036,.03),clamp(mal,0.,1.));
  float sl=exp(-pow(distance(P,vec2(SOLX,SOLY))/SOLR,2.));c*=LYS*(MORK+2.1*sl*(1.-.42*x.g*smoothstep(.15,.6,dot(m,vec3(.3,.6,.1)))));c+=hel*x.b*2.6*(.8+.4*s1);
  vec2 nb=vec2(dFdx(b),dFdy(b));float kl=clamp(dot(nb,normalize(vec2(.7,-.7)))*1.6,0.,1.);
  vec3 pb=vec3(.012,.011,.014)+vec3(.05,.045,.05)*smoothstep(.3,1.,1.-b)*st(P*.4)*.5+vec3(.07,.07,.085)*kl*(.4+LYS*.6);
  ut=vec4(sqrt(mix(pb,c,b)),1.);
}`;
const cache = new Map(), sti = (s) => { if (s instanceof Path2D) return s; let q = cache.get(s); if (!q) { q = new Path2D(s); if (cache.size > 6000) cache.clear(); cache.set(s, q); } return q; };
/** Et motiv under arbeid. fl = glassflate med bly rundt, mal = svart maling, kam = kamera, i = tegn i et eget koordinatsystem, hel(fn) = alt i fn er hele biter. */
export function verksted() {
    const ny = () => { const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; return [c, g]; }, [M, g] = ny(), [D, d] = ny(); let hele = 0, lys = 0, S = 1, dim = 1, fin = 1; const glass = pass(GLASS2, 2);
    const beg = (fn) => { fn(g); fn(d); }, mork = new Map(), dd = (f) => { if (dim >= 1) return f; const k = f + (dim * 40 | 0); let q = mork.get(k); if (!q) { q = '#' + [1, 3, 5].map((i) => Math.round((14 + (parseInt(f.slice(i, i + 2), 16) - 14) * dim)).toString(16).padStart(2, '0')).join(''); mork.set(k, q); } return q; };
    const v = { M, D, g, d, get S() { return S; }, /** 1 = vanlig bly, ned mot .4 = tynt bly når mye står lite i bildet */ fin(u) { fin = u; },
        kam(x, y, z, bak = '#142a72') { for (const [c, f] of [[g, dd(bak)], [d, '#000']]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = f; c.fillRect(0, 0, 1920, 1080); c.setTransform(z, 0, 0, z, 960 - x * z, 540 - y * z); } S = z; hele = lys = 0; dim = fin = 1; v.K = { KAM: [x, y], ZOOM: z }; },
        i(x, y, s, r, fn, sx = 1) { const S0 = S; beg((c) => { c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(s * sx, s); }); S = S0 * s; fn(); S = S0; beg((c) => c.restore()); },
        klipp(p, fn) { p = sti(p); beg((c) => { c.save(); c.clip(p); }); fn(); beg((c) => c.restore()); },
        hel(fn) { const h = hele; hele = 255; fn(); hele = h; }, lyser(l, fn) { const h = lys; lys = Math.round(Math.min(1, Math.max(0, l)) * 255); fn(); lys = h; }, dempet(u, fn) { const h = dim; dim *= u; fn(); dim = h; },
        fl(p, f, b = 4) { p = sti(p); if (f) { g.fillStyle = dd(f); g.fill(p); d.fillStyle = `rgb(0,${hele},${lys})`; d.fill(p); } if (b) { g.strokeStyle = '#000'; g.lineWidth = Math.max(Math.min(b, 8 / S + b * .12), 1.9 * fin / S); g.stroke(p); } },
        strek(p, f, b) { p = sti(p); g.strokeStyle = dd(f); g.lineWidth = b; g.stroke(p); d.strokeStyle = `rgb(0,${hele},${lys})`; d.lineWidth = b; d.stroke(p); },
        mal(p, b = 1.5, a = 1) { if (b * S < .3) return; d.globalAlpha = a; d.strokeStyle = `rgb(255,${hele},${lys})`; d.lineWidth = b; d.stroke(sti(p)); d.globalAlpha = 1; }, malf(p, a = 1) { d.globalAlpha = a; d.fillStyle = `rgb(255,${hele},${lys})`; d.fill(sti(p)); d.globalAlpha = 1; },
        sirk(x, y, r, f, b = 4) { const p = new Path2D(); p.arc(x, y, r, 0, 7); v.fl(p, f, b); }, poly(a, f, b = 4) { const p = new Path2D(); a.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); v.fl(p, f, b); },
        /** mykt lys uten bly rundt: pust, snø, gnister */
        glans(x, y, r, l = .5, hard = 0) { const G = d.createRadialGradient(x, y, r * hard, x, y, r); G.addColorStop(0, `rgba(0,0,255,${l})`); G.addColorStop(1, 'rgba(0,0,255,0)'); d.save(); d.globalCompositeOperation = 'lighter'; d.fillStyle = G; d.beginPath(); d.arc(x, y, r, 0, 7); d.fill(); d.restore(); },
        tekst(s, x, y, font, a = 1, juster = 'left') { d.font = font; d.textAlign = juster; d.globalAlpha = a; d.fillStyle = `rgb(255,${hele},${lys})`; d.fillText(s, x, y); d.globalAlpha = 1; },
        male(o = {}) { return glass({ LYS: 1, SOLX: 960, SOLY: 420, SOLR: 760, MORK: .55, CELLE: 74, FIN: fin, ...v.K, ...o }, M, D); } }; return v;
}
