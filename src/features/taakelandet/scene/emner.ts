// Teksturene som legges på alt: tre, stein, puss, tøy, skinn, takspon, bark og bakke.
// De tegnes av skjermkortet når spillet starter, så det er ingen bilder å laste ned.

import * as T from 'three';
import { kvalitet } from './bygg';

/** Numrene i bunken. 0 er slitasje som passer på alt. */
export const EMNE = {
    slitt: 0,
    tre: 1,
    stein: 2,
    puss: 3,
    toy: 4,
    skinn: 5,
    spon: 6,
    bark: 7,
    mark: 8,
    jord: 9,
    berg: 10,
} as const;
const ANTALL = 11;

const TEGN = `precision highp float; varying vec2 vU; uniform float nr; uniform float steg;
float ha(vec2 p) { p = fract(p * vec2(.1031, .1030) + .013); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
vec2 ha2(vec2 p) { return vec2(ha(p), ha(p + 71.7)); }
// Støy som går i ring etter r ruter.
float vs(vec2 u, vec2 r) { vec2 p = u * r, i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
 vec2 a = mod(i, r), b = mod(i + 1., r);
 return mix(mix(ha(a), ha(vec2(b.x, a.y)), f.x), mix(ha(vec2(a.x, b.y)), ha(b), f.x), f.y); }
float fb(vec2 u, vec2 r) { float s = 0., k = .5; for (int i = 0; i < 5; i++) { s += vs(u + float(i) * .37, r) * k; r *= 2.; k *= .5; } return s * 1.03; }
// Avstand til de to nærmeste punktene, og et tall for cella.
vec3 cel(vec2 u, vec2 r) { vec2 p = u * r, i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.;
 for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), c = mod(i + g, r); float d = length(g + ha2(c) * .86 + .07 - f);
  if (d < a) { b = a; a = d; id = ha(c + 9.); } else if (d < b) b = d; }
 return vec3(a, b, id); }
float rygg(float x) { return 1. - abs(x * 2. - 1.); }
// x: hvor lys flata er, y: hvor høy den er.
vec2 emne(vec2 u) {
 u = fract(u);
 if (nr < .5) { float a = fb(u, vec2(4.)), b = fb(u + .3, vec2(18.)), r = smoothstep(.8, .97, rygg(vs(u, vec2(5., 40.)))) * vs(u, vec2(7.));
  return vec2(.46 + a * .5 + (b - .5) * .3 - r * .14, a * .3 + b * .7 - r * .3); }
 if (nr < 1.5) { float rad = floor(u.y * 8. + .5), id = mod(rad, 8.), y = fract(u.y * 8. + .5), sk = ha(vec2(id, 4.));
  vec2 w = vec2(u.x + sk, u.y); float bue = (fb(w, vec2(3., 6.)) - .5) * .05;
  float ar = vs(vec2(w.x, u.y + bue), vec2(4., 128.)), ar2 = vs(vec2(w.x, u.y + bue * 1.6), vec2(8., 220.)), grov = fb(w, vec2(2., 24.));
  vec2 kn = vec2((fract(w.x * 2. + ha(vec2(id, 8.))) - .5) * .5, (y - .5) * .125); float kv = length(kn * vec2(1., 1.6)) * 40.;
  float kvist = smoothstep(1.2, .5, kv) * step(.45, ha(vec2(id, 21.))); ar = mix(ar, .5 + .5 * sin(kv * 7.), smoothstep(3., 1., kv) * step(.45, ha(vec2(id, 21.))) * .7);
  float spr = smoothstep(.86, .98, rygg(vs(vec2(w.x, u.y + bue), vec2(3., 44.)))) * smoothstep(.45, .7, vs(w, vec2(5., 9.)));
  float skjot = smoothstep(.0, .045, min(y, 1. - y));
  float ende = smoothstep(0., .004, abs(fract(w.x + .13) - .5)); skjot *= ende;
  float h = (.35 + ar * .34 + ar2 * .2 + grov * .2) * (1. - spr * .7) * skjot;
  return vec2((.4 + ar * .22 + ar2 * .12 + grov * .34 + (sk - .5) * .2) * mix(.45, 1., skjot) * (1. - spr * .55) * (1. - kvist * .4), h); }
 if (nr < 2.5) { float a = fb(u, vec2(5.)), b = fb(u + .2, vec2(22.)); vec3 c = cel(u + (a - .5) * .12, vec2(4.)), d = cel(u + (b - .5) * .03, vec2(17.));
  float spr = smoothstep(.05, .0, c.y - c.x) * smoothstep(.4, .62, vs(u, vec2(6.))), hull = smoothstep(.34, .1, d.x) * step(.6, d.z);
  float h = a * .5 + b * .42 + c.z * .16 - spr * .5 - hull * .22;
  return vec2(.4 + a * .38 + (b - .5) * .36 + (c.z - .5) * .1 - spr * .24 - hull * .12, h); }
 if (nr < 3.5) { float a = fb(u, vec2(3.)), b = fb(u + .5, vec2(26.)), f = fb(u + .1, vec2(6.)); float flak = smoothstep(.62, .65, f + (b - .5) * .12);
  vec3 c = cel(u + (a - .5) * .1, vec2(5.)); float spr = smoothstep(.03, .0, c.y - c.x) * smoothstep(.45, .6, vs(u + .4, vec2(4.)));
  float h = .6 + (b - .5) * .34 + (a - .5) * .2 - flak * .34 * (.8 + b * .4) - spr * .3;
  return vec2(.55 + a * .28 + (b - .5) * .16 - flak * (.18 + b * .12) - spr * .2, h); }
 if (nr < 4.5) { vec2 q = u * 56.; float over = step(.5, fract((floor(q.x) + floor(q.y)) * .5)); vec2 f = fract(q) - .5;
  float tr = over > .5 ? cos(f.x * 3.1) : cos(f.y * 3.1), b = fb(u, vec2(5.)), s = vs(u, vec2(3., 56.)), br = rygg(fb(u + .3, vec2(3., 4.)));
  return vec2(.5 + tr * .16 + (b - .5) * .4 + (s - .5) * .14, tr * .4 + b * .3 + br * .35); }
 if (nr < 5.5) { float a = fb(u, vec2(4.)); vec3 c = cel(u + (a - .5) * .05, vec2(34.)); float k = smoothstep(.0, .22, c.y - c.x), br = smoothstep(.82, .97, rygg(fb(u + .2, vec2(4., 7.))));
  float slit = smoothstep(.52, .72, fb(u + .6, vec2(3.)));
  return vec2(.42 + a * .34 + k * .1 + slit * .2 - br * .14, k * .4 + a * .4 - br * .4); }
 if (nr < 6.5) { float n = 7., i = floor(u.x * n), f = fract(u.x * n), id = ha(vec2(mod(i, n), 3.)), id2 = ha(vec2(mod(i, n), 17.));
  float ar = vs(vec2(u.x, u.y), vec2(150., 6.)), g = fb(u, vec2(6., 5.)), fu = smoothstep(.0, .06, min(f, 1. - f));
  float brudd = smoothstep(.0, .03, abs(fract(u.y * 2. + id * .8) - .5));
  float flis = step(.93, id2) * .2;
  return vec2((.36 + id * .32 + ar * .18 + (g - .5) * .44) * mix(.35, 1., fu * brudd) - flis, (.3 + id2 * .42 + ar * .2 + g * .2) * fu * brudd); }
 if (nr < 7.5) { float a = fb(u, vec2(3., 8.)); vec2 w = u + vec2(0., (a - .5) * .12); vec3 c = cel(w, vec2(5., 22.)); float k = smoothstep(.02, .3, c.y - c.x), f = fb(u, vec2(30., 60.));
  return vec2(.28 + k * .34 + (f - .5) * .3 + c.z * .12, k * .75 + f * .25); }
 if (nr < 8.5) { // Kort gress og mose sett ovenfra: strå i alle retninger, med jord imellom.
  float h = 0., l = 0.; for (int i = 0; i < 7; i++) { float fi = float(i);
   // Hvert lag med strå ligger i sitt eget rutenett, dreid sin egen vei. Lå alle rett, falt kantene oppå
   // hverandre tre ganger i hver flis, og enga fikk et rutemønster.
   vec2 ab = vec2(20. + fi * 2., 3. + mod(fi * 3., 7.) * 3.), p = vec2(ab.x * u.x + ab.y * u.y, ab.x * u.y - ab.y * u.x) + fi * 1.7, c = floor(p), f = fract(p) - .5;
   c = mod(vec2(ab.x * c.x - ab.y * c.y, ab.y * c.x + ab.x * c.y) + .5, dot(ab, ab));
   float a = ha(c + fi * 13.) * 6.283; vec2 d = vec2(cos(a), sin(a)); float t = dot(f, d), s = abs(dot(f, vec2(-d.y, d.x)) + t * t * (ha(c + 5.) - .5) * 1.2);
   float v = smoothstep(.1, .02, s) * smoothstep(.5, .3, abs(t)) * (.4 + .6 * ha(c + fi)); if (v * (.5 + fi * .08) > h) { h = v * (.5 + fi * .08); l = ha(c + 31.); } }
  float a = fb(u, vec2(5.)), b = fb(u + .4, vec2(30.));
  return vec2(.24 + h * .52 + (l - .5) * .16 * step(.05, h) + (a - .5) * .5 + (b - .5) * .22, h * .75 + a * .3); }
 if (nr < 9.5) { float a = fb(u, vec2(5.)), b = fb(u + .3, vec2(30.)); vec3 c = cel(u, vec2(13.)), d = cel(u + .37, vec2(34.));
  float s1 = smoothstep(.36, .26, c.x) * step(.72, c.z), s2 = smoothstep(.34, .2, d.x) * step(.62, d.z), st = max(s1, s2 * .7);
  float rund = max(s1 * (1. - c.x * 1.6), s2 * (1. - d.x * 1.6) * .6);
  return vec2(mix(.32 + a * .34 + (b - .5) * .34, .5 + (c.z + d.z) * .16 + b * .12, st), a * .25 + b * .25 + rund * .8); }
 { float a = fb(u, vec2(3., 5.)); vec2 w = u + vec2((a - .5) * .07, (a - .5) * .16); float lag = fb(w, vec2(2., 14.)), tr = floor(lag * 9.) / 9., k = fract(lag * 9.);
  vec3 c = cel(w, vec2(5., 9.)); float b = fb(u + .3, vec2(26.)), spr = smoothstep(.06, .0, c.y - c.x) * smoothstep(.35, .6, vs(u, vec2(5.)));
  float h = tr * .7 + smoothstep(0., .25, k) * .12 + b * .2 + c.z * .16 - spr * .22;
  return vec2(.3 + tr * .34 + smoothstep(.0, .2, k) * .1 + (b - .5) * .4 + c.z * .08 - spr * .1, h); }
}
void main() { vec2 e = emne(vU); float d = steg * 1.4;
 float gx = emne(vU + vec2(d, 0.)).y - emne(vU - vec2(d, 0.)).y, gy = emne(vU + vec2(0., d)).y - emne(vU - vec2(0., d)).y;
 vec2 n = clamp(vec2(gx, gy) * -1.15, -1., 1.);
 gl_FragColor = vec4(clamp(e, 0., 1.), n * .5 + .5); }`;

export const emneT: { value: T.Texture | null } = { value: null };
/**
 * Tegneren som eier teksturene. De små bildene i sekken lages av en annen, og den kan ikke lese dem.
 * Der er tingene reine, og fargene får ingen sluttbehandling.
 */
export const eier: { tegner: T.WebGLRenderer | null } = { tegner: null };
/** Tegner alle teksturene. Hver tegner har sine egne. */
export const lagEmner = (g: T.WebGLRenderer) => {
    const N = kvalitet.hoy ? 512 : 256,
        maal = new T.WebGLArrayRenderTarget(N, N, ANTALL, {
            depthBuffer: false,
            generateMipmaps: true,
            minFilter: T.LinearMipmapLinearFilter,
            magFilter: T.LinearFilter,
            wrapS: T.RepeatWrapping,
            wrapT: T.RepeatWrapping,
            anisotropy: kvalitet.hoy ? 4 : 1,
        }),
        mat = new T.ShaderMaterial({
            uniforms: { nr: { value: 0 }, steg: { value: 1 / N } },
            vertexShader:
                'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }',
            fragmentShader: TEGN,
            depthTest: false,
            depthWrite: false,
        }),
        geo = new T.PlaneGeometry(2, 2),
        flate = new T.Mesh(geo, mat),
        kamera = new T.Camera(),
        for_ = g.getRenderTarget();
    flate.frustumCulled = false;
    for (let i = 0; i < ANTALL; i++) {
        mat.uniforms.nr.value = i;
        // Det holder å lage de mindre utgavene én gang, når alt er tegnet.
        maal.texture.generateMipmaps = i === ANTALL - 1;
        g.setRenderTarget(maal, i);
        g.render(flate, kamera);
    }
    g.setRenderTarget(for_);
    mat.dispose();
    geo.dispose();
    emneT.value = maal.texture;
    eier.tegner = g;
    return maal;
};
