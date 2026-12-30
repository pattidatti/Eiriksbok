// Smeltet stein som renner: seige strømmer med lyse årer, og en svart skorpe som sprekker opp og lukker seg.
// To flater holder: vollgrava, og fallet der lavaen kommer ut av veggen.

import * as T from 'three';
import { felles, hentStoy, kvalitet } from './bygg';
import { stoytekstur } from './ild';

export type Lavaflate = {
    x: number;
    y: number;
    z: number;
    r: number;
    /** Lengde og bredde. I et fall er bredden høyden. */
    l: number;
    b: number;
    fall?: boolean;
};
export class Lava {
    readonly m: T.Mesh;
    constructor(til: T.Object3D, flater: Lavaflate[]) {
        const p: number[] = [],
            uv: number[] = [],
            ix: number[] = [];
        for (const f of flater) {
            const s = Math.sin(f.r),
                c = Math.cos(f.r),
                nr = p.length / 3,
                // Delt opp, så disen som regnes i hjørnene, blir riktig langs hele grava.
                n = Math.max(1, Math.round(f.l / 6));
            for (let i = 0; i <= n; i++)
                for (const v of [0, 1]) {
                    const a = (i / n - 0.5) * f.l,
                        d = f.fall ? 0 : (v - 0.5) * f.b;
                    p.push(f.x + a * c + d * s, f.y + (f.fall ? v * f.b : 0), f.z - a * s + d * c);
                    uv.push(a, (v - 0.5) * f.b, f.fall ? 1 : 0, f.b / 2);
                }
            for (let i = 0; i < n; i++) {
                const q = nr + i * 2;
                ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
            }
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('sted', new T.Float32BufferAttribute(uv, 4));
        g.setIndex(ix);
        const mat = new T.ShaderMaterial({
            fog: true,
            side: T.DoubleSide,
            uniforms: {
                ...T.UniformsUtils.clone(T.UniformsLib.fog),
                stoy: { value: stoytekstur() },
            },
            vertexShader: `attribute vec4 sted; varying vec4 vS;
 #include <fog_pars_vertex>
 void main(){ vS = sted; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
 }`,
            fragmentShader: `varying vec4 vS; uniform sampler2D stoy; uniform float tidU;
 #include <common>
 #include <fog_pars_fragment>
 void main(){
  float fall = vS.z, t = tidU; vec2 p = vS.xy;
  // Fallet er dratt ut nedover og renner fort. I grava siger alt sakte mot brua.
  vec2 q = mix(p * vec2(.05, .075) + vec2(t * .006, 0.), p * vec2(.16, .035) + vec2(0., t * .09), fall);
  vec2 v = texture2D(stoy, q * .7 + vec2(-t * .003, t * .004)).rg - .5;
  float a = texture2D(stoy, q + v * .3).r, b = texture2D(stoy, q * 2.6 - v * .45 + vec2(t * .004, .3)).g;
  float h = a * .62 + b * .38;
  // Midt i strømmen er den hetest. Langs kantene stivner den.
  float inn = 1. - abs(p.y) / vS.w, skorpe = smoothstep(.5, .6, h + mix(.1 * smoothstep(.3, .0, inn), -.1, fall));
  float hett = clamp(1. - smoothstep(.26, .56, h) + .12 * sin(t * 1.3 + a * 20.), 0., 1.);
  vec3 c = mix(vec3(.5, .035, .004), vec3(1., .2, .012), smoothstep(0., .5, hett));
  c = mix(c, vec3(1., .58, .1), smoothstep(.6, 1., hett)) * ${kvalitet.niva > 1 ? '(.75 + .55 * hett)' : '.95'};
  // Sprekkene i skorpa gløder ennå.
  float arer = smoothstep(.05, .0, abs(b - .5)) * (.45 + .3 * sin(t * .8 + a * 30.));
  c = mix(c, vec3(.075, .045, .05) + vec3(.9, .2, .03) * arer, skorpe);
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`,
        });
        hentStoy();
        mat.uniforms.stoyT = felles.stoy;
        mat.uniforms.lavtaakeU = felles.lavtaake;
        mat.uniforms.lavfargeU = felles.lavfarge;
        mat.uniforms.skyerU = felles.skyer;
        mat.uniforms.gradU = felles.grad;
        mat.uniforms.tidU = felles.tid;
        mat.uniforms.nattU = felles.natt;
        mat.uniforms.flateU = felles.flate;
        mat.uniforms.solRetning = felles.solRetning;
        mat.uniforms.disSol = felles.disSol;
        this.m = new T.Mesh(g, mat);
        til.add(this.m);
    }
}
