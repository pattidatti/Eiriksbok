// Ild og flekker på bakken. Ilden er myke tunger malt av skyggeleggeren, lik for bål, fakler, peis og
// brennende gress. Flekkene er olje, is, vann og svidd jord som flyter sammen der de møtes.

import * as T from 'three';
import { lagTilfeldig } from '../regler/tall';
import { felles, kvalitet } from './bygg';
import { dybdeverdier, mykKant } from './grafikkbiter';

/** Et lite bilde av mykt støy som kan legges side om side. Billigere enn å regne det ut per piksel. */
let stoybilde: T.DataTexture | null = null;
export const stoytekstur = () => {
    if (stoybilde) return stoybilde;
    const N = 64,
        r = lagTilfeldig(3),
        lag = [8, 16, 32].map((n) => ({ n, v: Array.from({ length: n * n }, () => r()) })),
        d = new Uint8Array(N * N * 4),
        myk = (t: number) => t * t * (3 - 2 * t);
    for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
            const ut = lag.map(({ n, v }) => {
                const fx = (x / N) * n,
                    fy = (y / N) * n,
                    i = Math.floor(fx),
                    j = Math.floor(fy),
                    u = myk(fx - i),
                    w = myk(fy - j),
                    q = (a: number, b: number) => v[(b % n) * n + (a % n)];
                return (
                    (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) +
                    (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w
                );
            });
            const k = (y * N + x) * 4;
            d[k] = 255 * (ut[0] * 0.6 + ut[1] * 0.28 + ut[2] * 0.12);
            d[k + 1] = 255 * ut[1];
            d[k + 2] = 255 * ut[2];
            d[k + 3] = 255;
        }
    stoybilde = new T.DataTexture(d, N, N);
    stoybilde.wrapS = stoybilde.wrapT = T.RepeatWrapping;
    stoybilde.magFilter = T.LinearFilter;
    stoybilde.minFilter = T.LinearMipmapLinearFilter;
    stoybilde.generateMipmaps = true;
    stoybilde.needsUpdate = true;
    return stoybilde;
};

/** Mange like flater i ett kall, med fire og fire tall om hver. */
class Flater {
    readonly m: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>;
    private a: T.InstancedBufferAttribute[];
    private n = 0;
    private readonly maks: number;
    constructor(til: T.Object3D, maks: number, form: T.BufferGeometry, mat: T.ShaderMaterial) {
        const g = new T.InstancedBufferGeometry();
        g.index = form.index;
        g.setAttribute('position', form.attributes.position);
        this.maks = maks;
        this.a = ['plass', 'data'].map((navn) => {
            const a = new T.InstancedBufferAttribute(new Float32Array(maks * 4), 4);
            a.setUsage(T.DynamicDrawUsage);
            g.setAttribute(navn, a);
            return a;
        });
        g.instanceCount = 0;
        this.m = new T.Mesh(g, mat);
        this.m.frustumCulled = false;
        this.m.visible = false;
        til.add(this.m);
    }
    tom() {
        this.n = 0;
    }
    protected inn(
        x: number,
        y: number,
        z: number,
        s: number,
        a: number,
        b: number,
        c: number,
        d: number
    ) {
        if (this.n >= this.maks) return;
        this.a[0].setXYZW(this.n, x, y, z, s);
        this.a[1].setXYZW(this.n++, a, b, c, d);
    }
    ferdig() {
        this.m.geometry.instanceCount = this.n;
        this.m.visible = this.n > 0;
        for (const a of this.a) {
            a.clearUpdateRanges();
            a.addUpdateRange(0, this.n * 4);
            a.needsUpdate = true;
        }
    }
    dispose() {
        this.m.removeFromParent();
        this.m.geometry.dispose();
        this.m.material.dispose();
    }
}

/** 1 er grønn som i dypet, 2 blå som is, og 3 fiolett. */
export type Ildfarge = 0 | 1 | 2 | 3;
export const ILDLYS = ['#ffb45e', '#6fffc0', '#7fd0ff', '#b98cff'];
const FARGET = `uniform sampler2D stoy; uniform float tidU; uniform float nattU;`;
export class Ild extends Flater {
    constructor(til: T.Object3D, maks = 460) {
        const rik = kvalitet.niva > 1;
        super(
            til,
            maks,
            new T.PlaneGeometry(2, 2),
            new T.ShaderMaterial({
                transparent: true,
                depthWrite: false,
                // Fargen er ferdig ganget med dekningen, så glansen rundt kan legges oppå uten å dekke.
                blending: T.CustomBlending,
                blendSrc: T.OneFactor,
                blendDst: T.OneMinusSrcAlphaFactor,
                uniforms: {
                    stoy: { value: stoytekstur() },
                    tidU: felles.tid,
                    nattU: felles.natt,
                    jegSyn: felles.jegSyn,
                    ...(rik && dybdeverdier()),
                },
                vertexShader: `attribute vec4 plass; attribute vec4 data; varying vec2 vP; varying vec4 vD; varying vec2 vDyp; varying vec3 vSe;
 void main(){
  // Snur seg mot kameraet, men står alltid rett opp.
  vec2 mot = cameraPosition.xz - plass.xz; float l = max(length(mot), .001); mot /= l;
  vec3 side = vec3(mot.y, 0., -mot.x);
  vP = vec2(position.x * 1.05, position.y * 1.15 + .8);
  vec3 p = plass.xyz + side * vP.x * plass.w + vec3(0., (vP.y * data.y + .15) * plass.w, 0.);
  p.xz += mot * .16 * plass.w; vD = data; vSe = p - cameraPosition;
  vec4 q = viewMatrix * vec4(p, 1.); vDyp = vec2(-q.z, plass.w); gl_Position = projectionMatrix * q;
 }`,
                fragmentShader: `varying vec2 vP; varying vec4 vD; varying vec2 vDyp; varying vec3 vSe; uniform vec3 jegSyn; ${FARGET}
 ${mykKant(kvalitet.niva)}
 void main(){
  // Fargen på ilden er lagt oppå frøet i hele hundre.
  float slagF = floor(vD.x * .01 + .001);
  float t = tidU * 1.15 + vD.x * 7.; vec2 p = vP; float y = p.y;
  float n = texture2D(stoy, vec2(p.x * .24 + vD.x, y * .2 - t * .42)).r;
  float m = texture2D(stoy, vec2(p.x * .42 - vD.x * 1.7, y * .36 - t * .78)).g;
  // Tungene blir mer urolige jo høyere de når.
  p.x += (n - .5) * 1.15 * smoothstep(.05, 1.2, y) + (m - .5) * .34 * smoothstep(0., .8, y);
  // En stor tunge i midten og to mindre ved siden av, hver med sin egen takt.
  float hoy = 1.32 + .12 * sin(t * 2.3 + vD.x * 40.), k = -1.;
  for (int i = 0; i < 3; i++) {
   float f = float(i), side = f < .5 ? 0. : f < 1.5 ? -.4 : .42;
   float h = f < .5 ? hoy : (.62 + .2 * sin(t * (2.7 + f) + vD.x * 60. + f * 2.));
   float bunn = clamp((.36 - y) / .5, 0., 1.);
   float w = (f < .5 ? .47 : .31) * sqrt(1. - bunn * bunn) * pow(max(0., 1. - y / h), .7);
   float s1 = y / h;
   float d = 1. - abs(p.x - side * (1. - s1 * .35)) / max(w, .001);
   k = max(k, (d - max(0., s1 - .25) * (1.4 - m * 2.2)) * step(.004, w));
  }
  float slikk = y / hoy;
  float a = smoothstep(.02, .16, k);
  vec3 c = mix(vec3(.93, .22, .06), vec3(1., .47, .08), smoothstep(.08, .3, k));
  c = mix(c, vec3(1., .74, .2), smoothstep(.3, .52, k - slikk * .28));
  c = mix(c, vec3(1., .96, .72), smoothstep(.58, .8, k - slikk * .5));
  // Nederst slipper den taket i bakken: mykere og rødere.
  float rot = smoothstep(-.14, .2, y); a *= rot; c = mix(vec3(1., .5, .1), c, rot);
  // Varmen som skinner rundt.
  vec2 g = vec2(vP.x * .95, (y - .34) * .82); float r = dot(g, g);
  float skinn = max(0., exp(-r * 3.4) - .045) * (.3 + .34 * nattU) * (.9 + .1 * sin(t * 9.));
  // Der flata går ned i bakken, er skjæret borte. Ellers ble kanten rett og skarp.
  skinn *= smoothstep(-.08, .42, y);
  float s = vD.z; a *= s;
  ${
      rik
          ? `// Kjernen er mye sterkere enn hvitt, så den gløder. Gnister løsner og stiger.
  a *= mykKant(vDyp.x, vDyp.y * .22); c *= 1. + .5 * smoothstep(.3, .8, k - slikk * .4);
  vec3 gn = vec3(0.);
  for (int i = 0; i < 6; i++) {
   float f = float(i), h = fract(sin(f * 12.9 + vD.x * 78.2) * 437.5), u = fract(tidU * (.3 + .28 * h) + h * 7.);
   vec2 q = vP - vec2((h - .5) * .8 + sin(u * 6. + h * 30.) * .24 * u, .1 + u * 1.8);
   gn += vec3(1., .5, .13) * smoothstep(.034, 0., length(q * vec2(1., .55))) * (1. - u);
  }
  gl_FragColor = vec4(c * a + vec3(1., .44, .12) * skinn * .55 * s * (1. - a) * vD.w + gn * 3.4 * s, a * .94);`
          : 'gl_FragColor = vec4(c * a + vec3(1., .44, .12) * skinn * s * (1. - a) * vD.w, a * .94);'
  }
  // Sitter du bak bålet, ser du deg selv gjennom flammene.
  float langt = length(jegSyn), langs = dot(vSe, jegSyn) / (langt * langt);
  float dekker = smoothstep(1.15, .5, length(vSe - jegSyn * langs)) * step(0., langs) * smoothstep(.3, .7, langt * (1. - langs));
  gl_FragColor *= 1. - .78 * dekker;
  if (slagF > .5) {
   vec3 tone = slagF < 1.5 ? vec3(.12, .95, .6) : slagF < 2.5 ? vec3(.16, .68, 1.) : vec3(.56, .24, 1.), q = gl_FragColor.rgb;
   gl_FragColor.rgb = tone * q.r * (.62 + .38 * q.g / max(q.r, .001)) + vec3(q.b) * .9;
  }
 }`,
            })
        );
        this.m.renderOrder = 4;
    }
    /** `s` er størrelsen i meter, omtrent bredden. `skinn` er hvor mye lys det legger rundt seg. */
    legg(
        x: number,
        y: number,
        z: number,
        s: number,
        fro: number,
        styrke = 1,
        hoy = 1,
        skinn = 1,
        farge: Ildfarge = 0
    ) {
        this.inn(x, y, z, s, (fro % 100) + farge * 100, hoy, styrke, skinn);
    }
}

export const FLEKK = { svidd: 0, olje: 1, is: 2, vann: 3, skinn: 4 } as const;
export class Flekker extends Flater {
    constructor(til: T.Object3D, maks = 900) {
        super(
            til,
            maks,
            new T.CircleGeometry(1, 10).rotateX(-Math.PI / 2),
            new T.ShaderMaterial({
                transparent: true,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -3,
                polygonOffsetUnits: -12,
                uniforms: {
                    stoy: { value: stoytekstur() },
                    tidU: felles.tid,
                    nattU: felles.natt,
                    sol: felles.solRetning,
                },
                vertexShader: `attribute vec4 plass; attribute vec4 data; varying vec2 vP; varying vec3 vV; varying vec4 vD;
 void main(){ vP = position.xz; vec3 p = position * plass.w; p.y = p.x * data.x + p.z * data.y;
  vV = plass.xyz + p; vD = data; gl_Position = projectionMatrix * viewMatrix * vec4(vV, 1.); }`,
                fragmentShader: `varying vec2 vP; varying vec3 vV; varying vec4 vD; uniform vec3 sol; ${FARGET}
 void main(){
  vec3 syn = normalize(cameraPosition - vV); float slag = vD.z, styrke = vD.w;
  vec4 n = texture2D(stoy, vV.xz * .075), m = texture2D(stoy, vV.xz * .31 + .37);
  // Kanten er bulkete, men når aldri ut til kanten av flata, så ingenting blir klippet rett av.
  float r = length(vP) + n.g * .3 + m.g * .16 - .02;
  float a = smoothstep(1., .82, r / max(styrke, .001)) * min(1., styrke * 3.);
  float dag = mix(1., .42, nattU), glans = pow(1. - max(syn.y, 0.), 3.);
  vec3 bort = reflect(-syn, normalize(vec3((m.r - .5) * .35, 1., (n.b - .5) * .35)));
  float blink = pow(max(dot(bort, sol), 0.), 40.);
  vec3 c;
  if (slag < .5) {
   // Svidd jord med glør som puster.
   float glo = smoothstep(.58, .8, m.r + .16 * sin(tidU * 1.7 + n.r * 30.)) * smoothstep(.95, .3, length(vP));
   c = mix(vec3(.12, .085, .08), vec3(.24, .17, .14), m.g) * dag; a *= .72;
   float hett = max(0., fract(slag * 4.) * 1.35);
   c = mix(c, vec3(1., .42, .08) * ${kvalitet.niva > 1 ? '2.2 *' : ''} (1. + .3 * sin(tidU * 5. + n.g * 40.)), glo * hett); a = max(a, a * glo * hett * 1.4);
  } else if (slag < 1.5) {
   // Olje: mørk og blank, med regnbuehinne som glir, og en lys kant der den buer ned mot gulvet.
   float h = n.r * 2.4 + m.r * .22 + glans * 1.6 + tidU * .04;
   vec3 bue = .5 + .5 * cos(6.283 * (h + vec3(0., .33, .67)));
   float hinne = smoothstep(.36, .6, n.b * .6 + n.r * .5), ut = r / max(styrke, .001);
   c = vec3(.105, .08, .15) + bue * vec3(.2, .19, .34) * (.14 + hinne * .6 + glans * .8);
   // Lange, myke lysstriper, så du ser at det er noe vått.
   float stripe = texture2D(stoy, vec2(vV.x * .05 + vV.z * .03, vV.z * .16 - vV.x * .02) + tidU * .004).r;
   c += vec3(.5, .55, .72) * smoothstep(.6, .72, stripe) * .55;
   c += vec3(.62, .55, .74) * smoothstep(.7, .84, ut) * smoothstep(.98, .86, ut) * .5;
   c = (mix(c, vec3(.62, .72, .92), glans * .6) + blink * 1.2) * mix(1., .55, nattU); a *= .9;
  } else if (slag < 2.5) {
   // Is: lyseblå, med hvite sprekker og rim langs kanten.
   float s1 = abs(texture2D(stoy, vV.xz * .11 + .2).r - .5), s2 = abs(texture2D(stoy, vV.xz * .19 + .7).g - .5);
   float sprekk = smoothstep(.018, .004, s1) + smoothstep(.02, .006, s2) * .6;
   float rim = smoothstep(.55, .95, r / max(styrke, .001));
   c = mix(vec3(.45, .76, .93), vec3(.74, .92, 1.), m.g); c = mix(c, vec3(1.), clamp(sprekk * .75 + rim * .6 + glans * .45, 0., 1.));
   c = (c + blink * .8) * mix(vec3(1.), vec3(.42, .57, .76), nattU); a *= .86 + .1 * rim;
   vec2 rute = floor(vV.xz * 7.); float tilf = fract(sin(dot(rute, vec2(12.9898, 78.233))) * 43758.5);
   vec2 inni = fract(vV.xz * 7.) - .5;
   c += step(.9, tilf) * smoothstep(.2, .0, length(inni)) * pow(max(0., sin(tidU * 1.8 + tilf * 90.)), 8.);
  } else if (slag < 3.5) {
   // Vann: gjennomsiktig med krusninger.
   float k1 = texture2D(stoy, vV.xz * .16 + vec2(tidU * .025, tidU * .013)).r,
    k2 = texture2D(stoy, vV.xz * .16 + vec2(-tidU * .019, tidU * .021) + .5).r;
   float k = 1. - smoothstep(.0, .055, abs(k1 + k2 - 1.));
   float dyp = smoothstep(.95, .35, r / max(styrke, .001));
   c = mix(vec3(.36, .7, .82), vec3(.16, .44, .68), dyp);
   c = mix(c, vec3(.8, .95, 1.), k * .55 + glans * .6);
   c = (c + blink * 1.3) * mix(vec3(1.), vec3(.34, .46, .64), nattU); a *= .5 + .22 * dyp + .25 * glans;
  } else {
   // Varmt lysskjær rundt ild.
   float q = max(0., 1. - dot(vP, vP));
   c = vec3(1., .5, .16); a = q * q * styrke * mix(.12, .42, nattU) * (.92 + .08 * sin(tidU * 8. + vD.x * 40.));
  }
  if (a < .01) discard;
  gl_FragColor = vec4(c, a);
 }`,
            })
        );
        this.m.renderOrder = 2;
    }
    /** `hx` og `hz` er hvor bratt bakken er. For svidd jord er `hett` hvor mye det gløder, 0 til 1. */
    legg(
        slag: keyof typeof FLEKK,
        x: number,
        y: number,
        z: number,
        s: number,
        styrke: number,
        hx = 0,
        hz = 0,
        hett = 0
    ) {
        this.inn(x, y, z, s, hx, hz, FLEKK[slag] + hett * 0.24, styrke);
    }
}

/**
 * Et sted det brenner hele tiden: bål, smie og fakler. Er også plassen lyset skinner fra.
 * `s` er hvor stor flammen er, og `ned` er hvor langt under lyset den begynner.
 */
export class Ildsted extends T.Vector3 {
    readonly s: number;
    readonly ned: number;
    /** Her henger lampa: litt over eller foran flammen, så det nærmeste ikke brenner ut. */
    readonly lampe: T.Vector3;
    /** Vanlig ild er 0. Bålene i festningene brenner i sin egen farge. */
    farge: Ildfarge = 0;
    constructor(x: number, y: number, z: number, s = 1, ned = 0.4, fx = 0, fz = 0) {
        super(x, y, z);
        this.s = s;
        this.ned = ned;
        this.lampe = new T.Vector3(x + fx, y + 0.75, z + fz);
    }
}
/** Ilden i en benk som står på bakken `y` og vender mot `r`. */
export const benkild = (slag: string, x: number, y: number, z: number, r: number) => {
    const sx = Math.sin(r),
        sz = Math.cos(r);
    return slag === 'gryte'
        ? new Ildsted(x, y + 0.5, z, 0.72, 0.38, sx * 1.3, sz * 1.3)
        : slag === 'ovn'
          ? new Ildsted(x + sx * 1.04, y + 1.1, z + sz * 1.04, 0.4, 0.56, sx * 0.9, sz * 0.9)
          : new Ildsted(x, y + 1.4, z, 0.6, 0.35, sx * 1.6, sz * 1.6);
};
