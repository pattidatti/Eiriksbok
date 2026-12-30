// Været slik det ser ut: regn med plask og ringer, snøfnugg, aske og tåkedotter. Alt er ett tegnekall.
// Hva slags vær det er, bestemmer regler/vaer.ts. Mørkere himmel og regnbue ligger i himmel.ts.

import * as T from 'three';
import { bakke, landIPunkt, vannflate } from '../regler/kart';
import { klem, lagTilfeldig } from '../regler/tall';
import { pentVaer, vaerVed, type Vaeret } from '../regler/vaer';
import type { Spill } from '../spill';
import { felles, hentStoy, kvalitet } from './bygg';

const LEDD = ['regn', 'sno', 'aske', 'dotter', 'sky', 'vaat', 'bue'] as const;
/** Hvor lenge et plask, en ring i vannet og en tåkedott varer, i sekunder. */
const LIV = [0.34, 1.1, 17];

const TOPPUNKT = `attribute vec4 fro; attribute vec4 sted; attribute vec2 mer;
 uniform float tid, natt; uniform vec4 mengde; uniform vec3 midt, jeg, dis, lavfarge; uniform float tak;
 uniform float glod; varying vec2 vU; varying vec4 vF; varying vec3 vArt; varying float vLys;
 void main(){
  vLys = 1.; vU = position.xy; vF = vec4(0.); vArt = vec3(0.); vec3 p = vec3(0.); bool vis = false;
  vec3 hoyre = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), opp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float lys = 1. - .5 * natt, valg = fract(fro.w * 7.31);
  if (sted.w < 0.) {
   // Det som faller: en boks rundt kameraet som går i ring, så dråpene står stille i verden når du går.
   bool regn = mengde.x > mengde.y + mengde.z, sno = mengde.y > mengde.z;
   float mye = regn ? mengde.x : max(mengde.y, mengde.z);
   bool glo = !regn && !sno && valg < .16 * mye;
   vec3 boks = regn ? vec3(24., 15., 24.) : vec3(19., 12., 19.);
   vec3 fart = regn ? vec3(2.6, -17., 1.3) : sno ? vec3(.7, -1.25, .35) : glo ? vec3(.5, .8, .2) : vec3(.6, -.75, .25);
   vec3 null_ = midt - boks * .5;
   p = mod(fro.xyz * boks + fart * tid * (.85 + .3 * fro.w) - null_, boks) + null_;
   vec3 linje = jeg - cameraPosition, fra = p - cameraPosition;
   float langs = clamp(dot(fra, linje) / dot(linje, linje), 0., 1.), d = length(fra);
   vis = valg < mye && (tak < .5 || length((fra - linje * langs).xz) > 5.);
   float kant = smoothstep(boks.x * .5, boks.x * .3, length(p.xz - midt.xz)) * smoothstep(.6, 1.8, d);
   if (regn) {
    vec3 akse = normalize(fart), side = normalize(cross(akse, fra));
    p += akse * position.y * (.42 + .3 * fro.w) + side * position.x * (.007 + .0021 * d);
    vF = vec4(mix(vec3(.86, .93, 1.), dis, .35) * lys, .5 * kant); vArt.x = 0.;
   } else {
    p.x += sin(tid * .9 + fro.w * 40.) * .35; p.z += cos(tid * .7 + fro.w * 63.) * .3;
    float st = (sno ? .02 + .022 * fro.w : .016 + .02 * fro.w) + .0016 * d;
    float snu = tid * (1. + fro.w) + fro.w * 30.;
    vec2 q = sno ? position.xy : mat2(cos(snu), sin(snu), -sin(snu), cos(snu)) * position.xy * vec2(1., .55);
    p += (hoyre * q.x + opp * q.y) * st;
    vF = sno ? vec4(vec3(.97, .98, 1.) * lys, .9 * kant) : glo ? vec4(1., .5 + .25 * sin(snu * 5.), .16, kant) : vec4(.2, .15, .17, .8 * kant);
    vArt.x = 1.; if (glo) vLys = glod;
   }
  } else {
   float a = (tid - sted.w) / (mer.x < .5 ? ${LIV[0]} : mer.x < 1.5 ? ${LIV[1]} : ${LIV[2].toFixed(1)});
   p = sted.xyz; vis = a >= 0. && a < 1.;
   float d = distance(p, cameraPosition);
   if (mer.x < .5) {
    p += hoyre * position.x * mer.y + opp * (position.y * .5 + .42) * mer.y;
    vF = vec4(mix(vec3(.9, .96, 1.), dis, .3) * lys, .75 * smoothstep(20., 8., d)); vArt = vec3(2., a, fro.w);
   } else if (mer.x < 1.5) {
    p += vec3(position.x, 0., position.y) * mer.y * (.15 + .85 * a);
    vF = vec4(mix(vec3(.92, .98, 1.), dis, .3) * lys, .6 * (1. - a)); vArt = vec3(3., a, 0.);
   } else {
    p += vec3(.42, 0., .16) * (tid - sted.w) + hoyre * position.x * mer.y + vec3(0., 1., 0.) * (position.y * .5 + .36) * mer.y * .62;
 vF = vec4(mix(lavfarge, vec3(1.), .32 * lys), pow(sin(a * 3.1416), .6) * mengde.w * smoothstep(3., 11., d) * smoothstep(75., 45., d)); vArt = vec3(4., fro.x, fro.w);
   }
  }
  gl_Position = vis && vF.a > .01 ? projectionMatrix * viewMatrix * vec4(p, 1.) : vec4(2., 2., 2., 1.);
 }`,
    FLATE = `varying vec2 vU; varying vec4 vF; varying vec3 vArt; varying float vLys; uniform sampler2D stoyT; uniform float tid;
 float dr(vec2 p, float r){ return smoothstep(r, r * .4, length(vU - p)); }
 void main(){
  float r = length(vU), a = 0.;
  if (vArt.x < .5) a = (1. - vU.x * vU.x) * smoothstep(-1., -.2, vU.y) * smoothstep(1., .7, vU.y);
  else if (vArt.x < 1.5) a = smoothstep(1., .55, r);
  else if (vArt.x < 2.5) {
   // Små dråper som spretter opp og ut.
   float t = vArt.y, h = 3. * t * (1. - t) * 1.2 - .85, s = mix(.24, .12, t);
   a = max(max(dr(vec2(-.75 * t, h), s), dr(vec2(.8 * t, h * .8 - .1), s)), dr(vec2(.12 * sin(vArt.z * 40.), h + .5 * t), s));
   a = max(a, smoothstep(.16, .04, abs(length((vU + vec2(0., .84)) * vec2(1., 3.2)) - t * .95)) * (1. - t) * .7);
  } else if (vArt.x < 3.5) a = smoothstep(.17, .03, abs(r - .8)) + .5 * smoothstep(.12, .02, abs(r - .45));
  else {
   float n = texture2D(stoyT, vU * vec2(.13, .07) + vArt.yz + vec2(tid * .004, 0.)).r;
   a = smoothstep(1., .25, length(vU * vec2(1., 1.05)) + (.5 - n) * .9) * smoothstep(-.72, -.2, vU.y) * smoothstep(1., .6, max(abs(vU.x), vU.y)) * .72;
  }
  a *= vF.a; if (a < .008) discard;
  gl_FragColor = vec4(vF.rgb * vLys, a);
 }`;

const W = new Float32Array(6);
export class Vaer {
    /** Været akkurat nå, jevnet ut så det aldri hopper. */
    readonly naa = pentVaer();
    /** Bestemmer været selv, til prøver og bilder. */
    tvang: Partial<Vaeret> | null = null;
    private maal = pentVaer();
    private m: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>;
    private sted: T.InstancedBufferAttribute;
    private mer: T.InstancedBufferAttribute;
    /** Egen klokke. Den begynner langt nok ute til at ingenting er født før null. */
    private t = 100;
    private vent = 0;
    private x = 1e9;
    private z = 1e9;
    private neste = 0;
    private r = lagTilfeldig(90210);
    /** Så mange faller, og så mange plask eller dotter kan det være. */
    private readonly fall = kvalitet.hoy ? 760 : 250;
    private readonly plass = kvalitet.hoy ? 110 : 44;

    private readonly s: Spill;

    constructor(s: Spill) {
        this.s = s;
        hentStoy();
        const g = new T.InstancedBufferGeometry(),
            n = this.fall + this.plass,
            fro = new Float32Array(n * 4).map(() => this.r());
        g.setAttribute(
            'position',
            new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)
        );
        g.setIndex([0, 1, 2, 0, 2, 3]);
        g.setAttribute('fro', new T.InstancedBufferAttribute(fro, 4));
        this.sted = new T.InstancedBufferAttribute(new Float32Array(n * 4).fill(-1), 4);
        this.mer = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2);
        // Plaskene ligger først, så bare det som faktisk trengs, blir tegnet.
        for (let i = 0; i < this.plass; i++) this.sted.setW(i, 0);
        this.sted.setUsage(T.DynamicDrawUsage);
        this.mer.setUsage(T.DynamicDrawUsage);
        g.setAttribute('sted', this.sted);
        g.setAttribute('mer', this.mer);
        this.m = new T.Mesh(
            g,
            new T.ShaderMaterial({
                transparent: true,
                depthWrite: false,
                fog: false,
                side: T.DoubleSide,
                uniforms: {
                    tid: { value: 0 },
                    natt: felles.natt,
                    mengde: { value: new T.Vector4() },
                    midt: { value: new T.Vector3() },
                    jeg: felles.jeg,
                    dis: felles.himmelDis,
                    lavfarge: felles.lavfarge,
                    tak: { value: 0 },
                    stoyT: felles.stoy,
                    // Glør i lufta lyser sterkere enn hvitt på Høy og Ultra.
                    glod: { value: kvalitet.niva > 1 ? 3.2 : 1 },
                },
                vertexShader: TOPPUNKT,
                fragmentShader: FLATE,
            })
        );
        this.m.frustumCulled = false;
        this.m.renderOrder = 4;
        this.m.visible = false;
        s.scene.add(this.m);
    }
    /** Det øverste du kan se rett ovenfra: bakken, vannet eller et tak. */
    private oversiden(x: number, z: number): [y: number, vann: boolean] {
        const b = bakke(x, z),
            v = vannflate(x, z),
            t = this.s.hoyder.stotte(x, z, 1e9, 0) ?? -1e9;
        return t > Math.max(b, v) ? [t, false] : v > b ? [v, true] : [b, false];
    }
    private sett(i: number, x: number, y: number, z: number, art: number, stor: number) {
        this.sted.setXYZW(i, x, y, z, this.t);
        this.mer.setXY(i, art, stor);
        this.sted.needsUpdate = this.mer.needsUpdate = true;
    }
    /** Nye plask der regnet treffer, og nye dotter der tåka driver. */
    private legg(dt: number) {
        const { regn, dotter } = this.naa,
            j = this.s.jeg,
            maks = this.plass,
            dottene =
                regn > 0.05 ? 0 : Math.round((kvalitet.hoy ? 30 : 13) * Math.min(1, dotter * 1.4));
        if (regn > 0.05) {
            this.neste += (dt * regn * maks) / 0.4;
            for (let k = Math.min(8, Math.floor(this.neste)); k > 0; k--) {
                const i = Math.floor(this.r() * maks);
                if (this.t - this.sted.getW(i) < LIV[this.mer.getX(i)]) continue;
                const v = this.r() * 6.283,
                    d = Math.sqrt(this.r()) * 13,
                    // Mest foran kameraet, der det synes.
                    x = j.x + Math.sin(v) * d + this.sikt.x * 5,
                    z = j.z + Math.cos(v) * d + this.sikt.z * 5,
                    [y, vann] = this.oversiden(x, z);
                this.sett(
                    i,
                    x,
                    y + 0.02,
                    z,
                    vann ? 1 : 0,
                    vann ? 0.4 + this.r() * 0.5 : 0.15 + this.r() * 0.1
                );
            }
            this.neste %= 1;
        }
        for (let i = 0; i < dottene; i++) {
            if (this.t - this.sted.getW(i) < LIV[this.mer.getX(i)]) continue;
            const v = this.r() * 6.283,
                d = 7 + Math.sqrt(this.r()) * 50,
                x = j.x + Math.sin(v) * d,
                z = j.z + Math.cos(v) * d;
            this.sett(i, x, Math.max(bakke(x, z), vannflate(x, z)), z, 2, 4.5 + this.r() * 6);
            // Den første gangen er de spredt i alder, så ikke alle kommer og går samtidig.
            if (this.nytt) this.sted.setW(i, this.t - this.r() * LIV[2]);
        }
        this.nytt = false;
    }
    private nytt = true;
    private sikt = new T.Vector3(0, 0, 1);

    steg(dt: number) {
        const { s, naa, maal } = this,
            j = s.jeg,
            h = s.himmel,
            hopp = Math.abs(j.x - this.x) + Math.abs(j.z - this.z) > 60;
        this.x = j.x;
        this.z = j.z;
        this.t += dt;
        const u = this.m.material.uniforms;
        if ((this.vent -= dt) < 0 || hopp) {
            this.vent = 0.4;
            landIPunkt(j.x, j.z, W);
            vaerVed(Date.now() / 1000, W, j.y, h.klokke, maal);
            // En ny elev får alltid pent vær, helt til eleven bor et sted.
            if (!s.sp.gjort.teig) maal.regn = maal.sky = maal.vaat = maal.bue = 0;
            if (this.tvang) Object.assign(maal, pentVaer(), this.tvang);
            // Står du under tak, regner det ikke på deg.
            u.tak.value = (s.hoyder.stotte(j.x, j.z, 1e9, 0) ?? -1e9) > j.y + 1.7 ? 1 : 0;
        }
        const t = hopp || this.tvang ? 1 : Math.min(1, dt * 0.35);
        for (const k of LEDD) naa[k] = klem(naa[k] + (maal[k] - naa[k]) * t, 0, 1);
        if (hopp) {
            // Det som sto igjen der du kom fra, skal bort.
            for (let i = 0; i < this.plass; i++) this.sted.setW(i, 0);
            this.nytt = true;
        }
        const ute = s.hule ? 0 : 1;
        h.regn = naa.regn * ute;
        h.sky = naa.sky * ute;
        h.bue = naa.bue * ute;
        h.morgendis = naa.dotter * ute;
        felles.vaat.value = naa.vaat * ute;
        // Det blåser mer når det regner og snør.
        felles.vind.value = 1 + 0.9 * Math.max(naa.regn, naa.sno * 0.5) * ute;
        const mest = Math.max(naa.regn, naa.sno, naa.aske);
        this.m.visible = !!ute && Math.max(mest, naa.dotter) > 0.02;
        if (!this.m.visible) return;
        const c = s.kamera.c;
        c.getWorldDirection(this.sikt).setY(0).normalize();
        this.legg(dt);
        u.tid.value = this.t;
        u.mengde.value.set(naa.regn, naa.sno, naa.aske, naa.dotter);
        u.midt.value.copy(c.position).addScaledVector(this.sikt, 7);
        this.m.geometry.instanceCount = this.plass + (mest > 0.02 ? this.fall : 0);
    }
    dispose() {
        this.m.geometry.dispose();
        this.m.material.dispose();
    }
}
