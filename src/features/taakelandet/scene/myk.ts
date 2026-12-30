// Myke, runde dotter som alltid vender mot kameraet: røyk, støv, gnister, damp og lys.
// Ett tegnekall for hver samling.

import * as T from 'three';
import { stoytekstur } from './ild';
import { felles, kvalitet } from './bygg';
import { dybdeverdier, mykKant } from './grafikkbiter';
import { bakke } from '../regler/kart';
import { syn } from './syn';

const F = new T.Color();
export type Dottvalg = {
    /** Hvor mye den lyser av seg selv om natta, 0 til 1. */
    glo?: number;
    /** Dreining. */
    r?: number;
    /** Hvor mye lengre enn brei, og hvilken vei den peker på skjermen. */
    lang?: number;
};
/**
 * Et stort lysskjær er ei flat skive. Der den går ned i bakken, ble det en rett, skarp kant. Derfor toner den
 * ut nedover, og må vite hvor høyt over bakken midten er. Små gnister har ingen kant å se.
 */
const overBakken = (x: number, y: number, z: number, s: number) => {
    const h = s > 1.4 && syn.ute ? y - bakke(x, z) : 0;
    return h > 0.05 && h < s ? h : 1e3;
};
export class Myk {
    readonly m: T.Mesh;
    private g: T.InstancedBufferGeometry;
    private plass: T.InstancedBufferAttribute;
    private farge: T.InstancedBufferAttribute;
    private mer: T.InstancedBufferAttribute;
    private n = 0;
    private readonly maks: number;
    private readonly lys: boolean;

    /** `lys` legger fargene oppå hverandre, til ild og gnister. `kant` er hvor myk kanten er. */
    constructor(til: T.Object3D, maks: number, o: { lys?: boolean; kant?: number } = {}) {
        this.maks = maks;
        this.lys = !!o.lys;
        const g = (this.g = new T.InstancedBufferGeometry());
        g.setAttribute(
            'position',
            new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)
        );
        g.setIndex([0, 1, 2, 0, 2, 3]);
        const lag = (navn: string) => {
            const a = new T.InstancedBufferAttribute(new Float32Array(maks * 4), 4);
            a.setUsage(T.DynamicDrawUsage);
            g.setAttribute(navn, a);
            return a;
        };
        this.plass = lag('plass');
        this.farge = lag('farge');
        this.mer = lag('mer');
        const rik = kvalitet.niva > 1;
        const mat = new T.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            fog: true,
            blending: o.lys ? T.AdditiveBlending : T.NormalBlending,
            uniforms: {
                ...T.UniformsUtils.clone(T.UniformsLib.fog),
                kant: { value: o.kant ?? 0.25 },
                stoy: { value: stoytekstur() },
            },
            vertexShader: `attribute vec4 plass; attribute vec4 farge; attribute vec4 mer;
 uniform float nattU; varying vec4 vFarge; varying vec2 vUv2; varying vec2 vSkift; varying vec2 vDyp; varying vec2 vBunn;
 #include <fog_pars_vertex>
 void main(){
  vec4 mvPosition = viewMatrix * vec4(plass.xyz, 1.);
  // Helt inntil kameraet krymper dottene, ellers fyller én gnist hele skjermen.
  float tett = smoothstep(.4, 5., -mvPosition.z);
  float c = cos(mer.x), s = sin(mer.x); vec2 p = position.xy * vec2(1., mer.z);
  vec2 ut = vec2(p.x * c - p.y * s, p.x * s + p.y * c) * plass.w * tett;
  mvPosition.xy += ut;
  // Hvor høyt over bakken dette hjørnet er. Se overBakken.
  vBunn = vec2(mer.w + ut.x * viewMatrix[1][0] + ut.y * viewMatrix[1][1], clamp(mer.w, .1, .9));
  gl_Position = projectionMatrix * mvPosition;
  vDyp = vec2(-mvPosition.z, plass.w); vUv2 = position.xy; vFarge = farge; vSkift = vec2(mer.w, mer.w * 1.7 + .3);
  vFarge.rgb *= mix(mix(vec3(1.), vec3(.32, .36, .52), nattU), vec3(1.), mer.y);
  #include <fog_vertex>
 }`,
            fragmentShader: `varying vec4 vFarge; varying vec2 vUv2; varying vec2 vSkift; varying vec2 vDyp; varying vec2 vBunn; uniform float kant; uniform sampler2D stoy;
 #include <common>
 #include <fog_pars_fragment>
 ${mykKant(kvalitet.niva)}
 void main(){
  ${o.lys ? 'float r = length(vUv2);' : 'float r = length(vUv2) * 1.02 + texture2D(stoy, vUv2 * .16 + vSkift).r * .62 - .24;'}
  float a = smoothstep(1., kant, r) * vFarge.a;
  ${o.lys ? 'a *= smoothstep(1., 0., r) * 1.25 * smoothstep(0., vBunn.y, vBunn.x);' : ''}
  ${rik && !o.lys ? 'a *= mykKant(vDyp.x, max(vDyp.y * .8, .05));' : ''}
  ${o.lys ? 'a *= .6;' : ''}
  if (a < .004) discard;
  gl_FragColor = vec4(vFarge.rgb * (.93 + .12 * vUv2.y), a);
  ${o.lys ? '' : 'gl_FragColor.rgb = mix(vec3(dot(gl_FragColor.rgb, vec3(.3, .59, .11))), gl_FragColor.rgb, .35) * .7;'}
  ${rik && o.lys ? 'gl_FragColor.rgb *= 1. + 2.4 * smoothstep(.55, 0., r) * smoothstep(1.2, .2, vDyp.y);' : ''}
  ${o.lys ? '' : '#include <tonemapping_fragment>\n #include <colorspace_fragment>\n #include <fog_fragment>'}
 ${o.lys ? '#include <colorspace_fragment>' : ''}
 }`,
        });
        if (rik) Object.assign(mat.uniforms, dybdeverdier());
        mat.uniforms.nattU = felles.natt;
        mat.uniforms.flateU = felles.flate;
        mat.uniforms.solRetning = felles.solRetning;
        mat.uniforms.disSol = felles.disSol;
        this.m = new T.Mesh(g, mat);
        this.m.frustumCulled = false;
        this.m.renderOrder = 3;
        til.add(this.m);
        g.instanceCount = 0;
    }
    tom() {
        this.n = 0;
    }
    legg(x: number, y: number, z: number, s: number, farge: string | T.Color, a = 1, o?: Dottvalg) {
        if (this.n >= this.maks || a <= 0.004 || s <= 0) return;
        const i = this.n++;
        this.plass.setXYZW(i, x, y, z, s);
        const c = typeof farge === 'string' ? F.set(farge) : farge;
        this.farge.setXYZW(i, c.r, c.g, c.b, a);
        this.mer.setXYZW(
            i,
            o?.r ?? 0,
            o?.glo ?? 0,
            o?.lang ?? 1,
            this.lys ? overBakken(x, y, z, s) : ((o?.r ?? 0) * 0.02 + (i % 7) * 0.143) % 1
        );
    }
    ferdig() {
        this.g.instanceCount = this.n;
        this.m.visible = this.n > 0;
        if (!this.n) return;
        for (const a of [this.plass, this.farge, this.mer]) {
            a.clearUpdateRanges();
            a.addUpdateRange(0, this.n * 4);
            a.needsUpdate = true;
        }
    }
    dispose() {
        this.m.removeFromParent();
        this.g.dispose();
        (this.m.material as T.Material).dispose();
    }
}
