// Brosteinsgatene og hagene i byen. Én flat ring rett over bakken, malt av skyggeleggeren.

import * as T from 'three';
import { EMNE, emneT } from './emner';
import { STIL, stilfarge, v3 } from './stil';
import { felles, kobleDis, kvalitet } from './bygg';

const b1 = (v: number) => v - Math.floor(v),
    ht = (x: number, y: number) => b1(Math.sin(x * 127.1 + y * 311.7) * 43758.5453),
    vs = (x: number, y: number) => {
        const i = Math.floor(x),
            j = Math.floor(y),
            f = (x - i) ** 2 * (3 - 2 * (x - i)),
            g = (y - j) ** 2 * (3 - 2 * (y - j));
        return (
            (ht(i, j) * (1 - f) + ht(i + 1, j) * f) * (1 - g) +
            (ht(i, j + 1) * (1 - f) + ht(i + 1, j + 1) * f) * g
        );
    };
/** Er det hage her, og ikke gate eller sand? Samme regnestykke som i skyggeleggeren under. */
export const erHage = (portene: number[], x: number, z: number) => {
    const rad = Math.hypot(x, z);
    if (rad < 35.5 || rad > 59.4 || Math.abs(rad - 43.4) < 2.7) return false;
    if (vs(x * 0.16, z * 0.16) * 0.65 + vs(x * 0.55 + 9, z * 0.55 + 9) * 0.35 < 0.46) return false;
    return portene.every((p) => {
        const s = Math.sin(p),
            c = Math.cos(p);
        return x * s + z * c < 0 || Math.abs(x * c - z * s) > 3.9;
    });
};
/** Slitt stein med gjørme i fugene, og tynt gress i stedet for plen. */
const ROFF = () => {
    const [a, , d] = STIL.mark.dal,
        lin = (h: string) =>
            v3(new T.Color(h).toArray().map((x) => x ** (1 / 1.7)) as [number, number, number]);
    return `{
  vec4 e1 = texture(emneT, vec3(p * .27, ${EMNE.mark}.)), e2 = texture(emneT, vec3(p * .3, ${EMNE.jord}.)), e3 = texture(emneT, vec3(p * .55, ${EMNE.stein}.));
  float gn = vs(p * .9), slitt = smoothstep(.42, .7, vs(p * .45 + 3.) * .7 + e2.g * .3);
  vec3 gr = mix(${lin(d)}, ${lin(a)}, gn) * (.5 + e1.r * .85), jo = ${lin(STIL.grunn.by)} * (.5 + e2.r * .8);
  float sg = dot(st.rgb, vec3(.33)); vec3 ste = mix(vec3(sg), st.rgb, .3) * ${lin(stilfarge('#b9b3c4'))} * (.62 + e3.r * .85);
  ste = mix(ste, jo * .8, smoothstep(.5, .78, vs(p * .7 + 20.) * .6 + (1. - e3.g) * .5) * .75);
  ut = mix(vec4(mix(gr, jo, slitt), gront * .92), vec4(ste, 1.), st.a);
 }`;
};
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
    // På Høy og Ultra tegnes gatene sammen med bakken, så de også får kroker og blir blanke i regn.
    if (kvalitet.niva > 1) {
        m.transparent = false;
        m.blending = T.CustomBlending;
        m.blendSrcAlpha = T.ZeroFactor;
        m.blendDstAlpha = T.OneFactor;
    }
    const retning = { value: portene.map((p) => new T.Vector2(Math.sin(p), Math.cos(p))) };
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.solRetning = felles.solRetning;
        s.uniforms.gate = retning;
        s.uniforms.emneT = emneT;
        s.vertexShader =
            'varying vec3 vVerden;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\n vVerden = position;'
            );
        s.fragmentShader =
            `precision highp sampler2DArray; uniform sampler2DArray emneT; varying vec3 vVerden; uniform vec2 gate[${portene.length}];
 float ht(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
 float vs(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(ht(i), ht(i+vec2(1,0)), f.x), mix(ht(i+vec2(0,1)), ht(i+vec2(1,1)), f.x), f.y); }
 // Brostein i forband. q er langs og på tvers av gata.
 vec4 stein(vec2 q, float bred, float naer){
  float rad = floor(q.x / .62); q *= 1.55; rad = floor(q.x / .62); vec2 c = vec2(q.x / .62, q.y / .92 + mod(rad, 2.) * .5 + ht(vec2(rad, 7.)) * .2);
  vec2 id = floor(c), f = fract(c); vec2 fuge = min(f, 1. - f) * vec2(.62, .92);
  float k = smoothstep(.015, .085, min(fuge.x, fuge.y) - .02 * ht(id + 3.)), h = ht(id);
  vec3 st = mix(vec3(.50, .47, .55), vec3(.74, .69, .69), h) * mix(.62, 1., k);
  st = mix(vec3(.64, .59, .62), st, naer);
  float kant = bred - abs(q.y) / 1.55 + (vs(q * 1.3) - .5) * .9;
  return vec4(st, smoothstep(0., .22, kant) * step(.045, h + step(kant, .6) * -.12 + .08));
 }
 ` +
            s.fragmentShader.replace(
                '#include <color_fragment>',
                `#include <color_fragment>
 vec2 p = vVerden.xz; float rad = length(p), naer = smoothstep(70., 18., length(vSyn));
 // Hagene: gress i flekker mellom husene.
 float g1 = vs(p * .16) * .65 + vs(p * .55 + 9.) * .35;
 float gront = smoothstep(.36, .5, g1) * smoothstep(32., 36., rad) * smoothstep(60.4, 57., rad);
 vec3 gf = mix(vec3(.36, .56, .19), vec3(.55, .70, .27), vs(p * .9)) * (1. + naer * (vs(p * 6.) - .5) * .3);
 vec4 ut = vec4(gf, gront * .92);
 vec4 st = stein(vec2(atan(p.y, p.x) * 43.3, rad - 43.4), 2.0, naer);
 for (int i = 0; i < ${portene.length}; i++) {
  float l = dot(p, gate[i]), t = p.x * gate[i].y - p.y * gate[i].x;
  if (l > 0. && abs(t) < 4.) { vec4 s2 = stein(vec2(l, t), 3.1, naer); st = mix(st, s2, s2.a); }
 }
 ut = mix(ut, vec4(st.rgb, 1.), st.a);
 ${ROFF()}
 diffuseColor = vec4(pow(ut.rgb, vec3(1.7)), ut.a * smoothstep(${r0.toFixed(1)}, ${(r0 + 3).toFixed(1)}, rad));`
            );
    };
    m.customProgramCacheKey = () => 'taake-gater';
    const n = new T.Mesh(g, m);
    n.receiveShadow = true;
    if (kvalitet.niva > 1) n.renderOrder = 2.5;
    return n;
};
