// Himmelen, sola, disen, tåka og skyene. Et døgn i spillet varer seksten minutter.

import * as T from 'three';
import { markI } from '../regler/kart';
import { bland, jevn, klem } from '../regler/tall';
import { felles, gradIStoff, hentStoy, kvalitet } from './bygg';
import { lagSkyggekart, slippSkyggekart } from './lettelys';
import { syn } from './syn';
import { GRAD, STIL, tall } from './stil';

export const DOGN = 16 * 60;
/** Sola har nettopp gått ned, og himmelen er mørkeblå med glød i vest. */
const SKUMRING = 19.96;

// Klar og varm dag, rosa og gull morgen og kveld, og en blå natt som er lys nok til å spille i.
/** Skyene er et dekke på selve himmelen, lyst av sola nedenfra og bakfra. */
const SKYLAG = () => {
    const { dekke, stor, myk } = STIL.himmel,
        d0 = 0.74 - dekke * 0.5;
    return `{
  float y2 = d.y + .11; vec2 q = d.xz / y2 * ${tall(0.3 * stor)} + vec2(tid * .0011, tid * .0004);
  vec2 mots = normalize(sol.xz + 1e-4) * ${tall(0.05 * stor)} / max(.35, sol.y + .3);
  float b0 = texture2D(stoyT, q * .43 + .2).r;
  float n1 = b0 * .42 + texture2D(stoyT, q * 1.07).r * ${kvalitet.hoy ? '.33' : '.58'}${kvalitet.hoy ? ' + texture2D(stoyT, q * 2.9 + .4).r * .17 + texture2D(stoyT, q * 7.3 + .1).r * .08' : ''};
  float n2 = texture2D(stoyT, (q + mots) * .43 + .2).r * ${kvalitet.hoy ? '.42 + texture2D(stoyT, (q + mots) * 1.07).r * .33' : '.75'} + .125 * (n1 * 2.);
  float kant0 = ${tall(d0)} - gra * .22 + gradU.x * .09, a = smoothstep(kant0, kant0 + ${tall(0.06 + myk * 0.22)}, n1) * smoothstep(-.01, .13, d.y);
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
/** Lufta der du står, blandet av landsdelene rundt. `s` er fargen sola får, og `smye` hvor mye. */
const TOMLUFT = {
    r: 0,
    g: 0,
    b: 0,
    mye: 0,
    tett: 1,
    lav: 0,
    lys: 1,
    dybde: 0,
    sr: 1,
    sg: 1,
    sb: 1,
    smye: 0,
};
const LUFTTALL = Object.keys(TOMLUFT) as (keyof typeof TOMLUFT)[];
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
    /** I storbyen er det alltid skumring. 0 er vanlig døgn, 1 er kveld. Klokka i spillet går som før. */
    kveld = 0;
    /** Hvor fort sola går. Settes av dagen.ts den første dagen. */
    fart = 1;
    /** Er du under et tak i et hus som noen har bygd? */
    iHus = false;
    /** Er du inne i isen? Da er lyset blått fra alle kanter. */
    iIsen = false;
    /** Elevens eget valg: hvor mye stemning av lys og tåke. 1 er vanlig. */
    stemning = 1;
    private blaa = 0;
    private inne = 0;
    /** 1 når du er i ei hule. Da styrer hula lyset. */
    under = 0;
    /** Settes av Vaer, 0-1: regn, skydekke, regnbue og dis om morgenen. Lyden leser også `regn`. */
    regn = 0;
    sky = 0;
    bue = 0;
    morgendis = 0;
    /** 0-1: tåke så tett at du bare ser det som er like ved deg. Båtturen legger den mellom øya og landet. */
    skodde = 0;
    readonly kuppel: T.Mesh<T.SphereGeometry, T.ShaderMaterial>;
    private bilde = 1;
    private topp = new T.Color();
    private horisont = new T.Color();
    private varm = new T.Color();
    /** Lufta akkurat her, jevnet ut så den ikke hopper ved en grense. */
    private luft = { ...TOMLUFT, x: 1e9, z: 1e9, vent: 0 };
    private luftmal = { ...TOMLUFT };

    constructor(scene: T.Scene, skygge: number) {
        scene.fog = this.dis;
        hentStoy();
        const s = this.sol;
        // På Høy og Ultra lager Kaskader skyggene.
        if (skygge && kvalitet.niva < 2) {
            s.castShadow = true;
            const c = s.shadow.camera;
            c.left = c.bottom = -46;
            c.right = c.top = 46;
            c.near = 10;
            c.far = 260;
            lagSkyggekart(s.shadow, skygge);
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
                defines: {
                    ...(kvalitet.hoy ? { HOY: 1 } : {}),
                    ...(kvalitet.niva > 1 ? { RIK: 1 } : {}),
                },
                uniforms: {
                    ...farger,
                    hule: { value: 0 },
                    bue: { value: 0 },
                    stoyT: felles.stoy,
                    flateU: felles.flate,
                    gradU: felles.grad,
                },
                vertexShader:
                    'varying vec3 r; void main(){ r = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10., 1.); gl_Position = p.xyww; }',
                fragmentShader: `${gradIStoff() ? `uniform vec2 flateU; ${GRAD()}` : 'uniform vec2 gradU;'} varying vec3 r; uniform vec3 topp, dis, varm, sol; uniform float natt, tid, hule, gra, bue; uniform sampler2D stoyT;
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
 ${SKYLAG()}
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
#ifdef RIK
 // Sola er mye sterkere enn hvitt. Gløden rundt den kommer av seg selv.
 f = mix(f, mix(vec3(1., .97, .86), varm, .35) * 3.6, smoothstep(.99885, .99925, mot) * (1. - natt) * (1. - gra) * (1. - skyD * .85));
#else
 f = mix(f, vec3(1., .97, .86), smoothstep(.99855, .9991, mot) * (1. - natt) * (1. - gra) * (1. - skyD * .85));
#endif
 if (natt > .02) {
 // Skyene dekker stjernene, månen og nordlyset.
 float klart = (1. - gra * .9) * (1. - skyD * .92); vec3 foer = f;
 float m = smoothstep(.99915, .9994, mot);
#ifdef RIK
  // Melkeveien: et lysende bånd med mørke skyer av støv i.
  vec3 pol = normalize(vec3(.55, .42, -.62)); float bv = dot(d, pol), belte = exp(-bv * bv * 11.);
  vec2 bq = vec2(atan(dot(d, normalize(cross(pol, vec3(0., 1., 0.)))), dot(d, cross(pol, normalize(cross(pol, vec3(0., 1., 0.)))))) * .32, bv);
  float s1 = texture2D(stoyT, bq * vec2(1., .9)).r, s2 = texture2D(stoyT, bq * vec2(3.1, 2.7) + .3).r, stov = smoothstep(.36, .66, s1 * .6 + s2 * .4 - abs(bv) * .35);
  f += belte * natt * natt * smoothstep(0., .25, y) * (mix(vec3(.07, .09, .22), vec3(.27, .22, .33), exp(-bv * bv * 60.)) * (.2 + 1.05 * stov));
  // Stjerner i to størrelser, med hver sin farge.
  float stjerner = 0.; vec3 sf = vec3(0.);
  for (int i = 0; i < 2; i++) {
   float tett = i == 0 ? 260. : 95.; vec3 sp = d * tett, g = floor(sp); float tl = h(g + float(i) * 17.), stor = h(g + 7.);
   float st = step(1. - (i == 0 ? .009 + belte * .035 * (.4 + stov) : .0042), tl) * smoothstep(i == 0 ? .5 : .34, .0, length(fract(sp) - .5 - (vec3(h(g + 1.), h(g + 2.), h(g + 3.)) - .5) * .4));
   float blunk = .72 + .28 * sin(tid * (1.2 + stor * 2.6) + tl * 9000.);
   sf += st * blunk * (i == 0 ? .5 + .6 * stor : 1.1 + 2.4 * stor * stor) * mix(vec3(.7, .84, 1.), vec3(1., .84, .66), h(g + 3.) * h(g + 5.));
  }
  f += sf * natt * natt * smoothstep(.0, .16, y);
  // Nordlyset: gardiner i tre lag, grønne nederst og lilla øverst, med en rosa kant der de slutter.
  float nord = smoothstep(.22, -.5, d.z);
  if (nord > 0.) {
   float a = d.x / (.45 - d.z * .55); vec3 al = vec3(0.);
   for (int i = 0; i < 3; i++) {
    float fi = float(i), n = texture2D(stoyT, vec2(a * (.15 + fi * .06) + tid * .0011 + fi * .37, tid * .0016 + fi * .5)).r, n2 = texture2D(stoyT, vec2(a * .5 - tid * .0019 + fi * .21, .3 + fi * .2)).r;
    float fot = .17 + fi * .12 + (n - .5) * .46 + (n2 - .5) * .1, over = y - fot;
    float bred = texture2D(stoyT, vec2(a * .9 + fi * .4 + n * .6, tid * .004)).r, strek = texture2D(stoyT, vec2(a * 1.15 + fi * .7 + n * .9, tid * .009)).g;
    float hoyde = 3.6 + 4. * bred, lys = smoothstep(0., .028, over) * exp(-max(0., over) * hoyde) * (.22 + 1.5 * bred * bred + .5 * strek * strek) * (1. - fi * .25);
    vec3 kf = mix(vec3(.1, 1., .52), vec3(.18, .62, 1.), clamp(over * 3.2, 0., 1.)); kf = mix(kf, vec3(.72, .28, 1.), clamp(over * 3.4 - .45, 0., 1.));
    kf += vec3(1., .22, .5) * smoothstep(.05, .0, over) * .55;
    al += kf * lys;
   }
   f += al * nord * natt * natt * .62 * smoothstep(-.02, .1, y);
  }
  // Månen med hav og kratere, en skygge som gir den form, og en stor, myk ring.
  vec3 mh = normalize(cross(vec3(0., 1., 0.), sol)), mo = cross(sol, mh); vec2 mu = vec2(dot(d, mh), dot(d, mo)) / .0362; float mr = length(mu);
  if (mot > 0. && mr < 1.) {
   float hav = texture2D(stoyT, mu * .19 + .23).r, kr = texture2D(stoyT, mu * .42 + .6).b, kule = sqrt(1. - mr * mr);
   vec3 mf = vec3(.98, .97, .92) * (.62 + .55 * smoothstep(.34, .6, hav)) * (.8 + .25 * smoothstep(0., .3, kr)) * mix(.55, 1.15, smoothstep(-.9, .5, dot(normalize(vec3(mu, kule)), vec3(-.5, .4, .7))));
   f = mix(f, mf * 1.3, smoothstep(1., .93, mr) * natt);
  }
  f += vec3(.5, .62, 1.) * (pow(mot, 220.) * .5 + pow(mot, 24.) * .13 + smoothstep(.012, .0, abs(mot - .984)) * .05) * natt * (.35 + .65 * smoothstep(.94, 1., mr));
#else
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
   f += mix(vec3(.12, .95, .55), vec3(.5, .35, .95), clamp((y - .24) * 2.4, 0., 1.)) * .5 * lys * nord * natt * natt * .55;
  }
  f = mix(f, vec3(.96, .97, 1.) * (.78 + .3 * krater), m * natt);
  f += vec3(.55, .65, 1.) * pow(mot, 60.) * natt * .22;
#endif
 f = mix(foer, f, klart);
 }
 gl_FragColor = vec4(mix(f, dis, hule), 1.);
 ${gradIStoff() ? 'gl_FragColor.rgb = grad(gl_FragColor.rgb, gl_FragCoord.xy / flateU);' : ''} }`,
            })
        );
        this.kuppel.frustumCulled = false;
        this.kuppel.renderOrder = 5;
        scene.add(this.kuppel);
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
            markI(x, z, W);
            let sum = 0;
            for (const k of LUFTTALL) m[k] = 0;
            for (let i = 0; i < 6; i++) sum += W[i];
            // Ute på havet er det ingen landsdel. Da er lufta som ved Kysten. Ellers ble alle skygger svarte.
            if (sum < 0.02) W[2] = sum = 1;
            STIL.luft.forEach(([f, mye, tett, lav, lys, dybde, solf, smye], i) => {
                const k = W[i] / sum;
                A.set(f);
                m.r += A.r * k;
                m.g += A.g * k;
                m.b += A.b * k;
                m.mye += mye * k;
                m.tett += tett * k;
                m.lav += lav * k;
                m.lys += lys * k;
                m.dybde += dybde * k;
                m.smye += smye * k;
                A.set(solf);
                m.sr += A.r * k;
                m.sg += A.g * k;
                m.sb += A.b * k;
            });
        }
        const t = hopp ? 1 : Math.min(1, dt * 0.6);
        for (const k of LUFTTALL) l[k] = bland(l[k], m[k], t);
        l.x = x;
        l.z = z;
        return l;
    }
    oppdater(dt: number, mal: T.Vector3) {
        this.klokke = (this.klokke + (dt * 24 * this.fart) / DOGN) % 24;
        const start = this.klokke < 5 ? this.klokke + 24 : this.klokke,
            k = (start + (SKUMRING - start) * this.kveld) % 24,
            alle = STIL.stemning;
        let i = 0;
        while (alle[i + 1].t < k) i++;
        const a = alle[i],
            b = alle[i + 1],
            t = jevn(k, a.t, b.t),
            u = this.under,
            luft = this.hentLuft(dt, mal.x, mal.z);
        felles.natt.value = bland(a.natt, b.natt, t);
        farge(a.sol, b.sol, t, this.sol.color);
        // Hver landsdel har sitt eget lys. Om natta er det månen som rår.
        const eget = luft.smye * this.stemning * (1 - felles.natt.value);
        this.sol.color.lerp(A.setRGB(luft.sr, luft.sg, luft.sb), eget);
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
        // I storbyen kastes lyset fra bålene opp på veggene fra gata.
        if (this.kveld > 0) {
            this.fyll.groundColor.lerp(A.set('#a5623c'), this.kveld * 0.55);
            this.fyll.intensity *= 1 + this.kveld * 1.5;
            this.fyll.color.lerp(A.set('#8a7f9c'), this.kveld * 0.4);
        }
        this.blaa += (Number(this.iIsen) - this.blaa) * Math.min(1, dt * 2);
        if (this.blaa > 0.01) {
            this.fyll.color.lerp(A.set('#bfe6ff'), this.blaa * 0.6);
            this.fyll.groundColor.lerp(A.set('#8fcfff'), this.blaa * 0.85);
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
        // Over byen henger en rød kveld som aldri går over.
        this.varm.lerp(A.set('#b8402c'), this.kveld * 0.65);
        this.horisont.lerp(A.set('#4a3440'), this.kveld * 0.6);
        this.topp.lerp(A.set('#171a28'), this.kveld * 0.6);
        // Uvær: lyset og lufta blir kalde og grå, og sola slipper lite gjennom.
        const g = this.sky * (1 - u),
            o = STIL.uvaer;
        if (g > 0.001) {
            const mork = 1 - n * 0.75,
                dra = (f: T.Color, d: 'sol' | 'varm' | 'dis' | 'topp' | 'opp', m = mork) =>
                    f.lerp(A.set(o[d]![0]).multiplyScalar(m), g * o[d]![1]);
            dra(this.sol.color, 'sol', 1);
            dra(this.varm, 'varm');
            dra(this.horisont, 'dis');
            dra(this.topp, 'topp');
            dra(this.fyll.color, 'opp', 1);
            this.sol.intensity *= bland(1, o.styrke, g);
            this.fyll.intensity *= bland(1, o.fyll, g);
        }
        felles.grad.value.set(
            bland(a.gull ?? 0, b.gull ?? 0, t) * (1 - g) * (1 - u),
            Math.min(1, g)
        );
        // Den lave tåka er lysest om morgenen.
        const lav = felles.lavtaake.value;
        lav.set(
            (bland(a.lav, b.lav, t) * (1 + this.morgendis * 0.5) * bland(1, o.lav, g) +
                luft.lav +
                this.kveld * 0.005 +
                this.regn * 0.0012) *
                (0.4 + 0.6 * this.stemning) *
                (1 - u),
            Math.max(12, Math.min(mal.y, 12 + luft.lav * 4000)),
            0.05,
            // Morgen, kveld og regn gir mer dybde. Om natta holdes den nede, så det fjerne ikke lyser.
            // Aldri så tett at du mister det du går mot.
            Math.min(
                0.75,
                this.stemning *
                    luft.dybde *
                    (1 + 0.3 * felles.grad.value.x + 0.2 * this.regn) *
                    (1 - 0.35 * n) *
                    (1 - 0.7 * this.kveld)
            ) *
                (1 - u)
        );
        B.copy(this.horisont).lerp(A.set('#ffffff'), 0.22 * (1 - n));
        skjerm(B, felles.lavfarge.value);
        felles.kantlys.value
            .copy(this.fyll.color)
            .lerp(this.varm, 0.35)
            .multiplyScalar(0.42 * (1 - n * 0.35));
        if (u > 0) {
            felles.natt.value = 1;
            this.fyll.color.lerp(A.set('#8c93a0'), u);
            this.fyll.groundColor.lerp(A.set('#3a3431'), u);
            this.fyll.intensity = bland(this.fyll.intensity, 1.15, u);
            this.horisont.lerp(A.set('#0e1824'), u);
        }
        // Sola går fra øst til vest. Om natta står månen på samme sted på himmelen.
        const dag = k > 5.4 && k < 20,
            v = dag ? klem((k - 5.4) / 14.6, 0, 1) : ((k + 4) % 24) / 9.4,
            h = Math.sin(v * Math.PI),
            // Om morgenen kommer lyset rett fra sida, lavt over dalen.
            sor = dag ? bland(0.06, 0.52, jevn(k, 7.6, 11.5)) : 0.52,
            r = felles.solRetning.value
                .set(Math.cos(v * Math.PI), 0.16 + h * (dag ? 0.95 : 0.7), sor)
                .normalize();
        this.sol.position.copy(mal).addScaledVector(r, 130);
        this.sol.target.position.copy(mal);
        // Med lange skygger må ting som er utenfor bildet, også få kaste skygge inn i det.
        if (kvalitet.niva > 1) syn.skygge.copy(r).multiplyScalar(-2 / Math.max(r.y, 0.22));
        // Skyggene tegnes annethvert bilde. Det er halve jobben, og synes ikke. Høy og Ultra bytter på lagene.
        if (kvalitet.niva < 2) {
            this.sol.shadow.autoUpdate = false;
            // Står det på vent fra før, skal det bli stående. Det aller første bildet må ha et skyggekart.
            if ((this.bilde = 1 - this.bilde) === 0) this.sol.shadow.needsUpdate = true;
        }
        const sk = this.skodde * (1 - u);
        if (sk > 0) {
            this.horisont.lerp(A.setRGB(0.5, 0.6, 0.72).multiplyScalar(1 - n * 0.78), sk * 0.92);
            this.varm.lerp(this.horisont, sk);
            this.sol.intensity *= 1 - sk * 0.7;
        }
        this.dis.color.copy(this.horisont);
        this.dis.density = bland(
            0.00019 *
                STIL.dis *
                luft.tett *
                (1 - 0.6 * this.kveld) *
                (1 + this.regn * 0.5) *
                bland(1, o.tett, g),
            0.021,
            u
        );
        // Tåka letter fort på slutten, så landet trer fram langt borte lenge før den er helt borte.
        this.dis.density += 0.07 * sk ** 3;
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
        un.hule.value = Math.max(u, jevn(sk, 0.1, 0.75));
        un.gra.value = g;
        un.bue.value = this.bue * (1 - n) * (1 - u);
        skjerm(u > 0.5 ? this.horisont : this.varm, felles.disSol.value);
    }
    dispose() {
        this.kuppel.geometry.dispose();
        this.kuppel.material.dispose();
        if (kvalitet.niva < 2) slippSkyggekart(this.sol.shadow);
    }
}
