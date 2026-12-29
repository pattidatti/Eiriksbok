// Dalen under Utkikken: dis i lag om morgenen, sola som skinner ned gjennom den, røyk fra pipene i byen
// og fugler som krysser under deg. Alt sammen er flate kort i ett tegnekall, så det koster nesten ingenting.

import * as T from 'three';
import { UTKIKKEN, bakke } from '../regler/kart';
import { jevn, lagTilfeldig } from '../regler/tall';
import type { Spill } from '../spill';
import { felles, hentStoy, kvalitet } from './bygg';

const ROYK = 0,
    DIS = 1,
    LYS = 2;
/** Hvor disbankene ligger: x, z, halve bredden, høyden, og hvor høyt over bakken. De bakerste er størst. */
// prettier-ignore
const BANKER: [number, number, number, number, number][] = [
    [-60, -640, 560, 74, 6], [330, -880, 620, 88, 10], [-520, -900, 560, 92, 8], [60, -1010, 700, 135, 2],
    [-190, -330, 330, 44, 9], [250, -360, 330, 46, 10], [-330, -60, 230, 30, 6], [300, -60, 230, 32, 8],
    [-210, 120, 130, 20, 3], [190, 130, 130, 20, 5], [700, -560, 480, 70, 8], [-820, -520, 480, 72, 8],
];
/** Der sola når ned gjennom disen: x, z, halve bredden og lengden. */
// prettier-ignore
const STRAALER: [number, number, number, number][] = [
    [-150, -190, 26, 420], [-70, -420, 44, 560], [70, -250, 20, 420], [150, -560, 56, 620], [-330, -380, 40, 540],
];

export class Morgen {
    private readonly s: Spill;
    private readonly m: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>;
    private readonly royk: number;
    private readonly alt: number;

    constructor(s: Spill, piper: readonly (readonly [number, number, number])[]) {
        this.s = s;
        hentStoy();
        const r = lagTilfeldig(411),
            sted: number[] = [],
            mer: number[] = [],
            legg = (x: number, y: number, z: number, b: number, h: number, slag: number) => {
                sted.push(x, y, z, b);
                mer.push(h, slag, r());
            };
        // Noen få piper er nok. Fra stupet er byen liten.
        piper.forEach(([x, y, z], i) => {
            if (i % (kvalitet.hoy ? 5 : 7)) return;
            // Noen fyrer mye, andre har bare glør igjen.
            const mye = r();
            legg(x, y - 0.4, z, 6 + mye * 8, 16 + mye * 24, ROYK);
        });
        this.royk = mer.length / 3;
        for (const [x, z, b, h, opp] of BANKER.slice(0, kvalitet.hoy ? 12 : 8))
            legg(x, bakke(x, z) + opp, z, b, h, DIS);
        // På Enkel synes strålene for lite til at de er verdt det.
        for (const [x, z, b, l] of kvalitet.hoy ? STRAALER : [])
            legg(x, bakke(x, z) + 4, z, b, l, LYS);
        this.alt = mer.length / 3;
        const g = new T.InstancedBufferGeometry();
        g.setAttribute(
            'position',
            new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)
        );
        g.setIndex([0, 1, 2, 0, 2, 3]);
        g.setAttribute('sted', new T.InstancedBufferAttribute(new Float32Array(sted), 4));
        g.setAttribute('mer', new T.InstancedBufferAttribute(new Float32Array(mer), 3));
        this.m = new T.Mesh(
            g,
            new T.ShaderMaterial({
                transparent: true,
                side: T.DoubleSide,
                depthWrite: false,
                fog: false,
                // Disen dekker det som er bak, og lyset legger seg oppå.
                blending: T.CustomBlending,
                blendSrc: T.OneFactor,
                blendDst: T.OneMinusSrcAlphaFactor,
                uniforms: {
                    tid: felles.tid,
                    sol: felles.solRetning,
                    lavF: felles.lavfarge,
                    solF: felles.disSol,
                    stoyT: felles.stoy,
                    natt: felles.natt,
                    styrke: { value: new T.Vector2() },
                },
                vertexShader: `attribute vec4 sted; attribute vec3 mer; uniform vec3 sol; varying vec2 vU; varying vec3 vMer; varying vec3 vSe; varying float vB;
 void main(){
  vec3 fra = sted.xyz - cameraPosition, opp = mer.y > 1.5 ? normalize(vec3(sol.x, max(sol.y, .3), sol.z)) : vec3(0., 1., 0.);
  vec3 side = normalize(cross(opp, fra));
  vec3 p = sted.xyz + side * position.x * sted.w + opp * position.y * mer.x;
  vU = position.xy; vMer = mer; vSe = p - cameraPosition; vB = sted.w;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
 }`,
                fragmentShader: `varying vec2 vU; varying vec3 vMer; varying vec3 vSe; varying float vB;
 uniform sampler2D stoyT; uniform vec3 lavF, solF, sol; uniform vec2 styrke; uniform float tid, natt;
 void main(){
  float l = length(vSe), mot = pow(max(dot(vSe / l, sol), 0.), 3.), side = 1. - abs(vU.x), dekker = 1., a;
  vec3 f = mix(lavF, solF, .28 + .6 * mot);
  if (vMer.y < .5) {
   // Smal ved pipa. Høyere oppe blir den bredere, og vinden tar den med seg.
   float y = vU.y, bukt = .1 * sin(y * 7. - tid * .55 + vMer.z * 40.) * y, x = (vU.x + .62 - 1.05 * y * y - bukt) / mix(.08, .55, y);
   vec2 p = vec2(x * .06 + vMer.z, y * .3 - tid * .017);
   float n = texture2D(stoyT, p).r;
   a = smoothstep(0., .9, 1. - abs(x) + (n - .5) * .9) * smoothstep(.0, .04, y) * pow(1. - y, 1.1) * (.45 + .8 * n) * smoothstep(1., .8, abs(vU.x)) * styrke.y;
   f = mix(f, vec3(.97, .96, .98), .5) * mix(1., .4, natt);
  } else if (vMer.y < 1.5) {
   // Bankene ligger tettest nederst, og toppen er revet opp av vinden.
   vec2 p = vec2(vU.x * vB * .0011 + vMer.z * 7. + tid * .0009, vU.y * .16 + vMer.z);
   float n = texture2D(stoyT, p).r * .7 + texture2D(stoyT, p * vec2(3.1, 2.2)).r * .3;
   a = smoothstep(0., .5, side) * smoothstep(0., .1, vU.y) * smoothstep(1., .05, vU.y + (n - .5) * 1.2) * smoothstep(.24, .62, n + .1) * smoothstep(70., 260., l) * styrke.x * .68;
  } else {
   float n = texture2D(stoyT, vec2(vU.x * .05 + vMer.z + tid * .0016, .3)).r;
   a = smoothstep(0., .9, side) * smoothstep(0., .1, vU.y) * pow(1. - vU.y, 1.1) * (.35 + n) * smoothstep(80., 260., l) * styrke.x * .32;
   f = mix(solF, vec3(1., .93, .74), .5); dekker = 0.;
  }
  if (a < .004) discard;
  gl_FragColor = vec4(f * a, a * dekker);
 }`,
            })
        );
        this.m.frustumCulled = false;
        // Etter bakken og skogen, men før gnister og glød.
        this.m.renderOrder = 2.6;
        s.ute.add(this.m);
    }
    tegn() {
        const { s } = this,
            c = s.kamera.c.position,
            kl = s.himmel.klokke,
            v = this.m.material.uniforms.styrke.value as T.Vector2,
            fraBy = Math.hypot(c.x, c.z),
            klart = 1 - s.himmel.regn;
        v.x = jevn(kl, 5, 6.3) * (1 - jevn(kl, 8.8, 10.8)) * klart * (1 - jevn(fraBy, 900, 1500));
        // Inne i byen har pipene sin egen røyk.
        v.y = 0.95 * jevn(fraBy, 140, 190) * (1 - jevn(fraBy, 900, 1300)) * klart;
        this.m.geometry.instanceCount = v.x > 0.01 ? this.alt : this.royk;
        this.m.visible = v.x > 0.01 || v.y > 0.01;
        if (felles.natt.value < 0.4 && Math.hypot(c.x - UTKIKKEN.x, c.z - UTKIKKEN.z) < 70)
            this.fuglene();
    }
    /** En flokk i plog krysser dalen under stupet, i en stor ring. */
    private fuglene() {
        const t = this.s.naa,
            v = 2.5 - t * 0.075;
        for (let i = 0; i < 9; i++) {
            const bak = (i + 1) >> 1,
                q = v + bak * 0.045,
                ut = (i % 2 ? 1 : -1) * bak * 3.4 + Math.sin(t * 0.7 + i) * 0.5,
                rx = 86 + ut,
                rz = 52 + ut;
            this.s.funn.dyr.tegnFugl(
                16 + Math.cos(q) * rx,
                58 + Math.sin(t * 0.3) * 4 + Math.sin(t * 0.9 + i * 1.3) * 0.7 + bak * 0.3,
                222 + Math.sin(q) * rz,
                Math.atan2(Math.sin(q) * rx, -Math.cos(q) * rz),
                3.1,
                0.12 +
                    Math.sin(t * 6.5 - bak * 0.8) *
                        (Math.sin(t * 0.5 + bak * 0.2) > -0.35 ? 0.62 : 0.06)
            );
        }
    }
    dispose() {
        this.m.removeFromParent();
        this.m.geometry.dispose();
        this.m.material.dispose();
    }
}
