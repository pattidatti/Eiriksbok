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
