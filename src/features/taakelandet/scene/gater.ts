// Brosteinsgatene og hagene i byen. Én flat ring rett over bakken, malt av skyggeleggeren.

import * as T from 'three';
import { felles, kobleDis } from './bygg';

export const lagGater = (portene: number[], y: number, r0: number, r1: number) => {
    const g = new T.RingGeometry(r0, r1, 72, 2);
    g.rotateX(-Math.PI / 2);
    g.translate(0, y, 0);
    const m = new T.MeshLambertMaterial({
        color: '#ffffff',
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
    });
    const retning = { value: portene.map((p) => new T.Vector2(Math.sin(p), Math.cos(p))) };
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.solRetning = felles.solRetning;
        s.uniforms.gate = retning;
        s.vertexShader =
            'varying vec3 vVerden;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\n vVerden = position;'
            );
        s.fragmentShader =
            `varying vec3 vVerden; uniform vec2 gate[${portene.length}];
 float ht(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
 float vs(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(ht(i), ht(i+vec2(1,0)), f.x), mix(ht(i+vec2(0,1)), ht(i+vec2(1,1)), f.x), f.y); }
 // Brostein i forband. q er langs og på tvers av gata.
 vec4 stein(vec2 q, float bred, float naer){
  float rad = floor(q.x / .62); vec2 c = vec2(q.x / .62, q.y / .92 + mod(rad, 2.) * .5 + ht(vec2(rad, 7.)) * .2);
  vec2 id = floor(c), f = fract(c); vec2 fuge = min(f, 1. - f) * vec2(.62, .92);
  float k = smoothstep(.015, .085, min(fuge.x, fuge.y) - .02 * ht(id + 3.)), h = ht(id);
  vec3 st = mix(vec3(.50, .47, .55), vec3(.74, .69, .69), h) * mix(.62, 1., k);
  st = mix(vec3(.64, .59, .62), st, naer);
  float kant = bred - abs(q.y) + (vs(q * 1.3) - .5) * .9;
  return vec4(st, smoothstep(0., .22, kant) * step(.045, h + step(kant, .6) * -.12 + .08));
 }
 ` +
            s.fragmentShader.replace(
                '#include <color_fragment>',
                `#include <color_fragment>
 vec2 p = vVerden.xz; float rad = length(p), naer = smoothstep(70., 18., length(vSyn));
 // Hagene: gress i flekker mellom husene.
 float g1 = vs(p * .16) * .65 + vs(p * .55 + 9.) * .35;
 float gront = smoothstep(.36, .5, g1) * smoothstep(27., 31., rad) * smoothstep(60.4, 57., rad);
 vec3 gf = mix(vec3(.36, .56, .19), vec3(.55, .70, .27), vs(p * .9)) * (1. + naer * (vs(p * 6.) - .5) * .3);
 vec4 ut = vec4(gf, gront * .92);
 vec4 st = stein(vec2(atan(p.y, p.x) * 43.3, rad - 43.4), 2.0, naer);
 for (int i = 0; i < ${portene.length}; i++) {
  float l = dot(p, gate[i]), t = p.x * gate[i].y - p.y * gate[i].x;
  if (l > 0. && abs(t) < 4.) { vec4 s2 = stein(vec2(l, t), 3.1, naer); st = mix(st, s2, s2.a); }
 }
 ut = mix(ut, vec4(st.rgb, 1.), st.a);
 diffuseColor = vec4(pow(ut.rgb, vec3(1.7)), ut.a * smoothstep(${r0.toFixed(1)}, ${(r0 + 3).toFixed(1)}, rad));`
            );
    };
    m.customProgramCacheKey = () => 'taake-gater';
    const n = new T.Mesh(g, m);
    n.receiveShadow = true;
    return n;
};
