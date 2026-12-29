// Himmelen, sola, disen, tåka og skyene. Et døgn i spillet varer seksten minutter.

import * as T from 'three';
import { landIPunkt } from '../regler/kart';
import { bland, jevn, klem, lagTilfeldig } from '../regler/tall';
import { felles, gradIStoff, hentStoy, kvalitet } from './bygg';
import { skyark } from './tegninger';
import { GRAD, S as STIL, tall, type Luft, type Stemning } from './stil';

export const DOGN = 16 * 60;

// Klar og varm dag, rosa og gull morgen og kveld, og en blå natt som er lys nok til å spille i.
// prettier-ignore
const STEMNING: Stemning[] = [
    { t: 0,    sol: '#a9c4ff', styrke: 1.25, opp: '#829ce8', ned: '#3f3f70', fyll: 1.45, topp: '#0e1440', dis: '#334684', varm: '#6a78c4', natt: 1, lav: 0.0016 },
    { t: 4.6,  sol: '#a9c4ff', styrke: 1.15, opp: '#8b9ce6', ned: '#454270', fyll: 1.45, topp: '#1a2258', dis: '#58569a', varm: '#9a78b8', natt: 1, lav: 0.003 },
    { t: 5.9,  sol: '#ff9a72', styrke: 1.7,  opp: '#b9b0f4', ned: '#7d6a86', fyll: 1.6,  topp: '#4d5fbe', dis: '#eda3ad', varm: '#ffbe86', natt: 0.3, lav: 0.006 },
    { t: 7.2,  sol: '#ffc890', styrke: 2.6,  opp: '#c3ccff', ned: '#8b8c84', fyll: 1.55, topp: '#4a86dc', dis: '#f4cdc4', varm: '#ffe0a6', natt: 0, lav: 0.0055 },
    { t: 9.4,  sol: '#ffeccb', styrke: 3.0,  opp: '#c2dcff', ned: '#8f9c78', fyll: 1.5,  topp: '#3a8ce4', dis: '#cfe3f7', varm: '#fff3d8', natt: 0, lav: 0.0012 },
    { t: 13,   sol: '#fff6e2', styrke: 3.15, opp: '#bfe0ff', ned: '#93a274', fyll: 1.5,  topp: '#2c82df', dis: '#bfdbf5', varm: '#f6f6ee', natt: 0, lav: 0.0003 },
    { t: 16.6, sol: '#ffe6ba', styrke: 3.1,  opp: '#cfdcff', ned: '#958a72', fyll: 1.45, topp: '#3f82dc', dis: '#dcdcec', varm: '#ffe9ba', natt: 0, lav: 0.0006 },
    { t: 18.6, sol: '#ffbd8c', styrke: 2.7,  opp: '#c3bdfa', ned: '#7f7690', fyll: 1.75, topp: '#4c5cc0', dis: '#f3b096', varm: '#ffc26a', natt: 0.12, lav: 0.0016 },
    { t: 19.7, sol: '#f59a96', styrke: 1.6,  opp: '#a9a0ee', ned: '#5a5280', fyll: 1.7, topp: '#2f2f86', dis: '#b8739c', varm: '#ff8f70', natt: 0.65, lav: 0.002 },
    { t: 21,   sol: '#a9bcff', styrke: 1.15, opp: '#8898e8', ned: '#434072', fyll: 1.45, topp: '#151a4e', dis: '#3d4488', varm: '#7a70b8', natt: 1, lav: 0.0018 },
    { t: 24,   sol: '#a9c4ff', styrke: 1.25, opp: '#829ce8', ned: '#3f3f70', fyll: 1.45, topp: '#0e1440', dis: '#334684', varm: '#6a78c4', natt: 1, lav: 0.0016 },
];
/** Lufta i hver landsdel: farge, hvor mye den slår inn, hvor mye tettere disen er, ekstra lav tåke, og lyset i skyggene. */
const LUFT: Luft[] = [
    ['#cfe3f7', 0, 1, 0, 1.12],
    ['#a8cfae', 0.24, 1.5, 0.0012, 1.42],
    ['#cfeaf2', 0.12, 0.9, 0, 1.1],
    ['#dbe6ff', 0.2, 1, 0, 1.1],
    ['#cc7048', 0.62, 2.1, 0.0008, 1.65],
    ['#8a72cc', 0.72, 4.2, 0.0105, 1.15],
];
/** I de røffe stilene er skyene et dekke på selve himmelen, lyst av sola nedenfra og bakfra. */
const SKYLAG = () => {
    const { dekke, stor, myk } = STIL.v!.himmel,
        d0 = 0.74 - dekke * 0.5;
    return `{
  float y2 = d.y + .11; vec2 q = d.xz / y2 * ${tall(0.3 * stor)} + vec2(tid * .0011, tid * .0004);
  vec2 mots = normalize(sol.xz + 1e-4) * ${tall(0.05 * stor)} / max(.35, sol.y + .3);
  float b0 = texture2D(stoyT, q * .43 + .2).r;
  float n1 = b0 * .42 + texture2D(stoyT, q * 1.07).r * .33 + ${kvalitet.hoy ? 'texture2D(stoyT, q * 2.9 + .4).r * .17 + texture2D(stoyT, q * 7.3 + .1).g * .08' : 'texture2D(stoyT, q * 3.7 + .4).r * .25'};
  float n2 = texture2D(stoyT, (q + mots) * .43 + .2).r * ${kvalitet.hoy ? '.42 + texture2D(stoyT, (q + mots) * 1.07).r * .33' : '.75'} + .125 * (n1 * 2.);
  float kant0 = ${tall(d0)} - gra * .22, a = smoothstep(kant0, kant0 + ${tall(0.06 + myk * 0.22)}, n1) * smoothstep(-.01, .13, d.y);
  float tykk = smoothstep(kant0, kant0 + .42, n1), lyst = clamp(.5 + (n1 - n2) * 5., 0., 1.);
  vec3 morkS = mix(topp, dis, .38) * mix(.86, .62, tykk), lysS = mix(dis, varm, .55 + .4 * mot) * mix(1.12, 1., natt);
  vec3 sf = mix(lysS, morkS, clamp(tykk * 1.05 - lyst * .5 + .12, 0., 1.)) * mix(1., .8, gra);
  // Kanten lyser når sola står bak.
  sf += varm * pow(mot, 7.) * (1. - tykk) * .5 * (1. - natt) * (1. - gra * .7);
  sf = mix(dis, sf, smoothstep(.0, .3, d.y));
  skyD = a * ${tall(0.94)}; f = mix(f, sf, skyD);
 }`;
};
const A = new T.Color(),
    B = new T.Color(),
    W = new Float32Array(6);
const farge = (a: string, b: string, t: number, ut: T.Color) => ut.copy(A.set(a)).lerp(B.set(b), t);
/** Til fargene som blandes ferdig i skyggeleggeren, uten lys. */
const skjerm = (c: T.Color, v: T.Vector3) => {
    A.copy(c).convertLinearToSRGB();
    v.set(A.r, A.g, A.b);
};

export class Himmel {
    readonly sol = new T.DirectionalLight('#fff', 3);
    readonly fyll = new T.HemisphereLight('#fff', '#888', 1);
    readonly dis = new T.FogExp2('#c3d5f2', 0.00023);
    /** Klokka i timer. */
    klokke = 9;
    /** Er du under et tak i et hus som noen har bygd? */
    iHus = false;
    private inne = 0;
    /** 1 når du er i ei hule. Da styrer hula lyset. */
    under = 0;
    /** Settes av Vaer, 0-1: regn, skydekke, regnbue og dis om morgenen. Lyden leser også `regn`. */
    regn = 0;
    sky = 0;
    bue = 0;
    morgendis = 0;
    private kuppel: T.Mesh<T.SphereGeometry, T.ShaderMaterial>;
    private skyer: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>;
    private bilde = 1;
    private topp = new T.Color();
    private horisont = new T.Color();
    private varm = new T.Color();
    /** Lufta akkurat her, jevnet ut så den ikke hopper ved en grense. */
    private luft = { r: 0, g: 0, b: 0, mye: 0, tett: 1, lav: 0, lys: 1, x: 1e9, z: 1e9, vent: 0 };
    private luftmal = { r: 0, g: 0, b: 0, mye: 0, tett: 1, lav: 0, lys: 1 };

    constructor(scene: T.Scene, skygge: number) {
        scene.fog = this.dis;
        hentStoy();
        const s = this.sol;
        if (skygge) {
            s.castShadow = true;
            s.shadow.mapSize.setScalar(skygge);
            const c = s.shadow.camera;
            c.left = c.bottom = -46;
            c.right = c.top = 46;
            c.near = 10;
            c.far = 260;
            s.shadow.bias = -0.0006;
            s.shadow.normalBias = 0.05;
        }
        scene.add(s, s.target, this.fyll);
        const farger = {
            topp: felles.himmelTopp,
            dis: felles.himmelDis,
            varm: { value: new T.Vector3() },
            sol: felles.solRetning,
            natt: felles.natt,
            tid: felles.tid,
            gra: { value: 0 },
        };
        this.kuppel = new T.Mesh(
            new T.SphereGeometry(1, 24, 16),
            new T.ShaderMaterial({
                side: T.BackSide,
                depthWrite: false,
                fog: false,
                // Himmelen tegnes sist, så den bare koster noe der den synes.
                depthFunc: T.LessEqualDepth,
                defines: { ...(kvalitet.hoy && { HOY: 1 }), ...(STIL.v && { STIL: 1 }) },
                uniforms: {
                    ...farger,
                    hule: { value: 0 },
                    bue: { value: 0 },
                    stoyT: felles.stoy,
                    flateU: felles.flate,
                },
                vertexShader:
                    'varying vec3 r; void main(){ r = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10., 1.); gl_Position = p.xyww; }',
                fragmentShader: `${gradIStoff() ? `uniform vec2 flateU; ${GRAD()}` : ''} varying vec3 r; uniform vec3 topp, dis, varm, sol; uniform float natt, tid, hule, gra, bue; uniform sampler2D stoyT;
 float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
 void main(){ vec3 d = normalize(r); float y = max(0., d.y);
 float mot = max(dot(d, sol), 0.);
 // Fra horisont til topp, med en varm glød som ligger lavt på solsida.
 vec3 f = mix(dis, mix(dis, topp, .62), smoothstep(0., .22, y));
 f = mix(f, topp, 1. - exp(-y * 2.7));
 float lavt = exp(-y * 5.5);
 f = mix(f, varm, (pow(mot, 3.) * .55 + .16) * lavt * (1. - natt * .7));
 f = mix(f, varm, pow(mot, 9.) * .6 * exp(-y * 1.2) * (1. - natt * .8));
 float skyD = 0.;
 ${STIL.v ? SKYLAG() : ''}
 #ifndef STIL
 // Tynne slør høyt oppe, dratt ut av vinden.
 vec2 p = d.xz / (y + .16);
 float slor = texture2D(stoyT, p * vec2(.055, .021) + vec2(tid * .00035, 0.)).r;
 #ifdef HOY
 slor = slor * .62 + texture2D(stoyT, p * vec2(.16, .05) + vec2(tid * .0006, .3)).r * .38;
 #endif
 float sl = smoothstep(.5 - gra * .32, .86 - gra * .2, slor) * smoothstep(.03, .3, y) * (1. - natt * .75);
 f = mix(f, mix(mix(vec3(1.), varm, .55), mix(topp * .82, dis, slor), gra), sl * mix(.5, .85, gra));
 #endif
 // Regnbuen står alltid rett mot sola, lavt nok til at toppen synes over landet.
 if (bue > .01) {
 vec2 mot_ = -normalize(sol.xz); float q = (degrees(acos(dot(d, vec3(mot_.x * .995, -.1, mot_.y * .995)))) - 25.5) / 4.6;
 float inne = smoothstep(0., .22, q) * smoothstep(1., .8, q);
 vec3 regnb = vec3(smoothstep(.36, .66, q) + .55 * smoothstep(.3, .05, q), smoothstep(.18, .46, q) * smoothstep(.98, .6, q), smoothstep(.62, .3, q) * .95);
 f = mix(f, f * .55 + regnb * .6, inne * bue * .62 * smoothstep(0., .1, d.y + .04));
 f += vec3(.06) * bue * smoothstep(0., -6., q);
 }
 // Sola og månen.
 f += varm * (pow(mot, 260.) * .5 + pow(mot, 40.) * .16) * (1. - natt * .55) * (1. - gra * .9) * (1. - skyD * .5);
 f = mix(f, vec3(1., .97, .86), smoothstep(.99855, .9991, mot) * (1. - natt) * (1. - gra) * (1. - skyD * .8));
 if (natt > .02) {
 // Skyene dekker stjernene, månen og nordlyset.
 float klart = (1. - gra * .9) * (1. - skyD * .92); vec3 foer = f;
 float m = smoothstep(.99915, .9994, mot);
  vec3 q = d * 60.; float krater = texture2D(stoyT, q.xy * .012).r;
  // Stjernene, og et belte der de står tettere.
  vec3 g = floor(d * 170.); float tilf = h(g), belte = exp(-pow(dot(d, normalize(vec3(.55, .42, -.62))), 2.) * 9.);
  float sky = texture2D(stoyT, d.xz * .7 + d.y * .4).r;
  float st = step(1. - .0026 - belte * .006, tilf) * smoothstep(.0, .22, y) * smoothstep(.5, .12, length(fract(d * 170.) - .5));
  float stor = step(.55, h(g + 7.));
  f += st * natt * natt * (.5 + .9 * stor) * (.6 + .4 * sin(tid * 1.7 + tilf * 9000.)) * mix(vec3(.75, .86, 1.), vec3(1., .9, .78), h(g + 3.));
  f += belte * smoothstep(.3, .8, sky) * vec3(.2, .2, .36) * natt * smoothstep(0., .3, y);
  // Nordlyset henger som gardiner over fjellene i nord.
  float nord = smoothstep(.1, -.55, d.z);
  if (nord > 0.) {
   float a = d.x / (.45 - d.z * .55), lys = 0.;
   for (int i = 0; i < 2; i++) {
    float fi = float(i), n = texture2D(stoyT, vec2(a * (.17 + fi * .06) + tid * .0011 + fi * .37, tid * .0016 + fi * .5)).r;
    float fot = .2 + fi * .13 + (n - .5) * .44;
    float bolge = texture2D(stoyT, vec2(a * 1.6 + fi * .4 + n * .5, tid * .006)).g;
    lys += smoothstep(0., .035, y - fot) * exp(-max(0., y - fot) * (6.5 + 4. * bolge)) * (.35 + .95 * bolge) * (1. - fi * .35);
   }
   f += mix(vec3(.12, .95, .55), vec3(.5, .35, .95), clamp((y - .24) * 2.4, 0., 1.)) * ${STIL.v ? '.5 *' : ''} lys * nord * natt * natt * .55;
  }
  f = mix(f, vec3(.96, .97, 1.) * (.78 + .3 * krater), m * natt);
  f += vec3(.55, .65, 1.) * pow(mot, 60.) * natt * .22;
 f = mix(foer, f, klart);
 }
 gl_FragColor = vec4(mix(f, dis, hule), 1.);
 ${gradIStoff() ? 'gl_FragColor.rgb = grad(gl_FragColor.rgb, gl_FragCoord.xy / flateU);' : ''} }`,
            })
        );
        this.kuppel.frustumCulled = false;
        this.kuppel.renderOrder = 5;
        scene.add(this.kuppel);
        this.skyer = this.lagSkyer(farger);
        scene.add(this.skyer);
    }
    /** Store skyer rundt hele horisonten, og noen nærmere som driver over landet. */
    private lagSkyer(farger: Record<string, T.IUniform>) {
        const g = new T.InstancedBufferGeometry(),
            r = lagTilfeldig(77),
            plass: number[] = [],
            slag: number[] = [];
        g.setAttribute(
            'position',
            new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)
        );
        g.setIndex([0, 1, 2, 0, 2, 3]);
        const n = 26;
        for (let i = 0; i < n; i++) {
            const fjern = i < 17,
                a = (i / (fjern ? 17 : 9)) * 6.283 + r() * 0.3,
                d = fjern ? 8200 + r() * 1800 : 2600 + r() * 2200,
                s = fjern ? 1500 + r() * 1300 : 520 + r() * 420;
            plass.push(a, d, fjern ? 60 + r() * 420 : 760 + r() * 420, s);
            slag.push(fjern ? (r() < 0.6 ? 1 : 0) : 2 + Math.floor(r() * 2), r() < 0.5 ? -1 : 1);
        }
        g.setAttribute('plass', new T.InstancedBufferAttribute(new Float32Array(plass), 4));
        g.setAttribute('slag', new T.InstancedBufferAttribute(new Float32Array(slag), 2));
        g.instanceCount = n;
        const m = new T.Mesh(
            g,
            new T.ShaderMaterial({
                transparent: true,
                depthWrite: false,
                fog: false,
                uniforms: { ...farger, skyT: { value: skyark() } },
                vertexShader: `attribute vec4 plass; attribute vec2 slag; uniform float tid; uniform vec3 sol;
 varying vec2 vU; varying vec3 vLys; varying float vH; varying float vMot; varying float vNaer;
 void main(){
  float a = plass.x + tid * .0002 * (5000. / plass.y);
  vec3 c = vec3(sin(a) * plass.y, plass.z, cos(a) * plass.y);
  vec3 hoyre = vec3(cos(a), 0., -sin(a)) * -1.;
  vec3 p = c + hoyre * position.x * plass.w + vec3(0., position.y * plass.w * .95, 0.);
  vU = (vec2(mod(slag.x, 2.), 1. - floor(slag.x / 2.)) + vec2(position.x * slag.y * .5 + .5, position.y)) * vec2(.5, .5);
  float s = dot(normalize(vec3(sol.x, 0., sol.z)), hoyre) * slag.y;
  vLys = vec3(max(0., -s), .55 + .5 * sol.y, max(0., s)); vLys /= vLys.x + vLys.y + vLys.z;
  vH = position.y; vNaer = step(plass.y, 6000.);
  vMot = max(0., dot(normalize(c), sol));
  gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * p, 1.);
 }`,
                fragmentShader: `varying vec2 vU; varying vec3 vLys; varying float vH; varying float vMot; varying float vNaer;
 uniform sampler2D skyT; uniform vec3 topp, dis, varm; uniform float natt, gra;
 void main(){
  vec4 t = texture2D(skyT, vU); float l = dot(t.rgb, vLys);
  vec3 lys = mix(mix(vec3(1.), varm, .42), mix(dis, vec3(.6, .7, 1.), .4) * .85, natt), skygge = mix(dis, topp, .34) * mix(1., .8, natt);
  vec3 f = mix(skygge, lys, smoothstep(.3, .92, l));
  f = mix(f, mix(topp * .62, dis * .98, smoothstep(.2, .9, l)), gra * .85);
 // Med sola bak seg får skyen en lysende kant.
  f += varm * (1. - smoothstep(.25, .95, t.a)) * pow(vMot, 5.) * .55 * (1. - natt) * (1. - gra);
  f = mix(dis, f, smoothstep(0., .5, vH + vNaer) * .88 + .06);
  float a = smoothstep(.12, .72, t.a) * mix(.95, .82, vNaer);
  if (a < .01) discard;
  gl_FragColor = vec4(f, a);
 }`,
            })
        );
        m.frustumCulled = false;
        m.renderOrder = -9;
        return m;
    }
    get natt() {
        return felles.natt.value;
    }
    private hentLuft(dt: number, x: number, z: number) {
        const l = this.luft,
            m = this.luftmal,
            hopp = Math.abs(x - l.x) + Math.abs(z - l.z) > 60;
        if ((l.vent -= dt) < 0 || hopp) {
            l.vent = 0.3;
            landIPunkt(x, z, W);
            let sum = 0;
            m.r = m.g = m.b = m.mye = m.lav = m.lys = 0;
            m.tett = 0;
            for (let i = 0; i < 6; i++) sum += W[i];
            sum = Math.max(sum, 0.001);
            (STIL.v?.luft ?? LUFT).forEach(([f, mye, tett, lav, lys], i) => {
                const k = W[i] / sum;
                A.set(f);
                m.r += A.r * k;
                m.g += A.g * k;
                m.b += A.b * k;
                m.mye += mye * k;
                m.tett += tett * k;
                m.lav += lav * k;
                m.lys += lys * k;
            });
        }
        const t = hopp ? 1 : Math.min(1, dt * 0.6);
        for (const k of ['r', 'g', 'b', 'mye', 'tett', 'lav', 'lys'] as const)
            l[k] = bland(l[k], m[k], t);
        l.x = x;
        l.z = z;
        return l;
    }
    oppdater(dt: number, mal: T.Vector3) {
        this.klokke = (this.klokke + (dt * 24) / DOGN) % 24;
        const k = this.klokke,
            alle = STIL.v?.stemning ?? STEMNING;
        let i = 0;
        while (alle[i + 1].t < k) i++;
        const a = alle[i],
            b = alle[i + 1],
            t = jevn(k, a.t, b.t),
            u = this.under,
            luft = this.hentLuft(dt, mal.x, mal.z);
        felles.natt.value = bland(a.natt, b.natt, t);
        farge(a.sol, b.sol, t, this.sol.color);
        this.sol.intensity = bland(a.styrke, b.styrke, t) * (1 - u);
        farge(a.opp, b.opp, t, this.fyll.color);
        farge(a.ned, b.ned, t, this.fyll.groundColor);
        this.fyll.intensity = bland(a.fyll, b.fyll, t) * luft.lys;
        // Inne i et hus kommer lyset varmt fra veggene, ikke grønt fra gresset.
        this.inne += (Number(this.iHus) - this.inne) * Math.min(1, dt * 3);
        felles.inne.value = this.iHus ? 1 : 0;
        if (this.inne > 0.01) {
            this.fyll.color.lerp(A.set('#ffe9cc'), this.inne * 0.6);
            this.fyll.groundColor.lerp(A.set('#d8965c'), this.inne * 0.8);
            this.fyll.intensity += this.inne * (0.7 - 0.45 * felles.natt.value);
        }
        farge(a.topp, b.topp, t, this.topp);
        farge(a.dis, b.dis, t, this.horisont);
        farge(a.varm, b.varm, t, this.varm);
        // Lufta farger disen, men følger lyset på døgnet.
        const n = felles.natt.value,
            styrke = 1 - n * 0.72;
        A.setRGB(luft.r * styrke, luft.g * styrke, luft.b * (1 - n * 0.55));
        this.horisont.lerp(A, luft.mye * 0.8);
        this.topp.lerp(A, luft.mye * 0.45);
        // Overskyet: grå og blå farger, og sola slipper lite gjennom.
        const g = this.sky * (1 - u);
        if (g > 0.001) {
            const mork = 1 - n * 0.75;
            this.horisont.lerp(A.setRGB(0.4 * mork, 0.5 * mork, 0.62 * mork), g * 0.62);
            this.topp.lerp(A.setRGB(0.13 * mork, 0.21 * mork, 0.34 * mork), g * 0.72);
            this.varm.lerp(this.horisont, g * 0.75);
            this.sol.intensity *= 1 - g * 0.74;
            this.sol.color.lerp(A.set('#dfe8f6'), g * 0.6);
            this.fyll.intensity *= 1 - g * 0.1;
            this.fyll.groundColor.lerp(A.setRGB(0.26, 0.3, 0.36), g * 0.5);
        }
        // Den lave tåka er lysest om morgenen.
        const lav = felles.lavtaake.value;
        lav.set(
            (bland(a.lav, b.lav, t) * (1 + this.morgendis * 0.5) + luft.lav + this.regn * 0.0012) *
                (1 - u),
            Math.max(12, Math.min(mal.y, 12 + luft.lav * 4000)),
            0.05
        );
        B.copy(this.horisont).lerp(A.set('#ffffff'), 0.22 * (1 - n));
        skjerm(B, felles.lavfarge.value);
        felles.kantlys.value
            .copy(this.fyll.color)
            .lerp(this.varm, 0.35)
            .multiplyScalar(0.42 * (1 - n * 0.35));
        if (u > 0) {
            felles.natt.value = 1;
            this.fyll.color.lerp(A.set('#8f7fe0'), u);
            this.fyll.groundColor.lerp(A.set('#4a2f5e'), u);
            this.fyll.intensity = bland(this.fyll.intensity, 1.15, u);
            this.horisont.lerp(A.set('#150e26'), u);
        }
        // Sola går fra øst til vest. Om natta står månen på samme sted på himmelen.
        const dag = k > 5.4 && k < 20,
            v = dag ? klem((k - 5.4) / 14.6, 0, 1) : ((k + 4) % 24) / 9.4,
            h = Math.sin(v * Math.PI),
            r = felles.solRetning.value
                .set(Math.cos(v * Math.PI), 0.16 + h * (dag ? 0.95 : 0.7), 0.52)
                .normalize();
        this.sol.position.copy(mal).addScaledVector(r, 130);
        this.sol.target.position.copy(mal);
        // På svake maskiner tegnes skyggene annethvert bilde. Det er halve jobben, og synes ikke.
        if (!kvalitet.hoy) {
            this.sol.shadow.autoUpdate = false;
            this.sol.shadow.needsUpdate = (this.bilde = 1 - this.bilde) === 0;
        }
        this.dis.color.copy(this.horisont);
        this.dis.density = bland(
            0.00019 * (STIL.v?.dis ?? 1) * luft.tett * (1 + this.regn * 1.5 + g * 0.3),
            0.021,
            u
        );
        const tid = felles.tid.value;
        felles.skyer.value.set(
            tid * 0.0016,
            tid * 0.0007,
            (0.5 - n * 0.25) * (1 - u) * (1 - g * 0.8)
        );
        const un = this.kuppel.material.uniforms;
        skjerm(this.topp, un.topp.value);
        skjerm(this.horisont, un.dis.value);
        skjerm(this.varm, un.varm.value);
        un.hule.value = u;
        un.gra.value = this.skyer.material.uniforms.gra.value = g;
        un.bue.value = this.bue * (1 - n) * (1 - u);
        skjerm(u > 0.5 ? this.horisont : this.varm, felles.disSol.value);
        this.skyer.visible = u < 0.5 && !STIL.v;
    }
    dispose() {
        for (const m of [this.kuppel, this.skyer]) {
            m.geometry.dispose();
            m.material.dispose();
        }
        this.sol.shadow.map?.dispose();
    }
}
