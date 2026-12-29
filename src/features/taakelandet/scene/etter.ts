// Siste behandling av bildet i de røffe stilene: mørke kroker, glød, solstråler, penselstrøk og blekkstreker.
// Gode maskiner får alt. Svake maskiner får bare det som må til for at stilen skal være den samme.

import * as T from 'three';
import { felles, kvalitet } from './bygg';
import { GRAD, S, tall } from './stil';

const HJORNE =
    'varying vec2 vU; void main() { vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const DYBDE = `uniform sampler2D dybT; uniform vec2 naerFjern;
 // Alltid midt i et punkt, ellers blir flate marker stripete.
 vec2 midt(vec2 u) { vec2 s = vec2(textureSize(dybT, 0)); return (floor(u * s) + .5) / s; }
 float dyb(vec2 u) { float z = texture2D(dybT, u).x * 2. - 1.; return 2. * naerFjern.x * naerFjern.y / (naerFjern.y + naerFjern.x - z * (naerFjern.y - naerFjern.x)); }
`;
type U = Record<string, T.IUniform>;

export class Etter {
    private scene = new T.Scene();
    private flate: T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
    private kam = new T.Camera();
    private bilde: T.WebGLRenderTarget;
    private liten: T.WebGLRenderTarget[] = [];
    private malt: T.WebGLRenderTarget | null = null;
    private retn: T.WebGLRenderTarget | null = null;
    private mat: Record<string, T.ShaderMaterial> = {};
    private u: U;
    private hoy = kvalitet.hoy;
    private b = 0;
    private h = 0;
    private V = new T.Vector3();

    /** Trengs det i det hele tatt? Svake maskiner tegner rett på skjermen når stilen tillater det. */
    static trengs = () => !!S.v && (kvalitet.hoy || !!S.v.etter.filter);

    constructor() {
        const e = S.v!.etter,
            hoy = this.hoy,
            dyb = new T.DepthTexture(4, 4, T.UnsignedIntType);
        this.bilde = new T.WebGLRenderTarget(4, 4, {
            samples: hoy ? 4 : 0,
            depthTexture: dyb,
            colorSpace: T.SRGBColorSpace,
            type: hoy ? T.HalfFloatType : T.UnsignedByteType,
        });
        // Materialene skal gjøre fargene ferdige, akkurat som når de tegner rett på skjermen.
        (this.bilde as unknown as { isXRRenderTarget: boolean }).isXRRenderTarget = true;
        const lite = () =>
            new T.WebGLRenderTarget(4, 4, { depthBuffer: false, type: T.UnsignedByteType });
        this.u = {
            bildeT: { value: this.bilde.texture },
            dybT: { value: dyb },
            naerFjern: { value: new T.Vector2(0.25, 16000) },
            px: { value: new T.Vector2() },
            proj: { value: new T.Vector2() },
            tid: felles.tid,
            natt: felles.natt,
            stoyT: felles.stoy,
            solP: { value: new T.Vector3() },
            varm: felles.disSol,
            kamV: { value: new T.Matrix4() },
        };
        const lag = (navn: string, frag: string, u: U = {}) =>
            (this.mat[navn] = new T.ShaderMaterial({
                uniforms: { ...this.u, ...u },
                vertexShader: HJORNE,
                fragmentShader:
                    'varying vec2 vU; uniform sampler2D bildeT; uniform vec2 px; uniform float tid;\n' +
                    frag,
                depthTest: false,
                depthWrite: false,
                toneMapped: false,
            }));
        if (hoy) {
            // 0-1: skygger i halv størrelse. 2-3: glød og stråler i fjerdedels størrelse.
            this.liten = [lite(), lite(), lite(), lite()];
            lag(
                'ao',
                `${DYBDE} uniform vec2 proj;
 void main() { vec2 vV = midt(vU); float z = dyb(vV); if (z > 90.) { gl_FragColor = vec4(1.); return; }
  vec3 p = vec3((vV * 2. - 1.) * proj * z, z);
  float zx = dyb(vV + vec2(px.x, 0.)), zX = dyb(vV - vec2(px.x, 0.)), zy = dyb(vV + vec2(0., px.y)), zY = dyb(vV - vec2(0., px.y));
  vec3 dx = abs(zx - z) < abs(zX - z) ? vec3(((vV + vec2(px.x, 0.)) * 2. - 1.) * proj * zx, zx) - p : p - vec3(((vV - vec2(px.x, 0.)) * 2. - 1.) * proj * zX, zX);
  vec3 dy = abs(zy - z) < abs(zY - z) ? vec3(((vV + vec2(0., px.y)) * 2. - 1.) * proj * zy, zy) - p : p - vec3(((vV - vec2(0., px.y)) * 2. - 1.) * proj * zY, zY);
  vec3 n = normalize(cross(dx, dy)); if (n.z > 0.) n = -n;
  float r = .85 + z * .02, sum = 0., v0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.283;
  vec2 maal = r / (proj * z) * .5; maal = min(maal, vec2(.12, .2));
  for (int i = 0; i < 12; i++) { float f = (float(i) + .6) / 12., a = v0 + float(i) * 2.39996; vec2 q = midt(vV + vec2(cos(a), sin(a)) * maal * f); float zq = dyb(q);
   vec3 d = vec3((q * 2. - 1.) * proj * zq, zq) - p; float l = length(d); sum += max(0., dot(d / max(l, .001), n) - .12) * smoothstep(r * 1.6, r * .3, l); }
  gl_FragColor = vec4(1. - min(1., sum / 12. * 2.6) * smoothstep(90., 45., z), 0., 0., 1.); }`
            );
            lag(
                'aoVisk',
                `${DYBDE} uniform sampler2D inn; uniform vec2 vei;
 void main() { float z = dyb(vU), s = 0., k = 0.; for (int i = -3; i <= 3; i++) { vec2 q = vU + vei * float(i) * 1.5; float w = exp(-abs(dyb(q) - z) * 3. / (1. + z * .06)) * (1. - abs(float(i)) * .18); s += texture2D(inn, q).r * w; k += w; }
  gl_FragColor = vec4(s / k, 0., 0., 1.); }`,
                { inn: { value: null }, vei: { value: new T.Vector2() } }
            );
            lag(
                'lys',
                `${DYBDE} uniform vec3 solP; uniform float natt;
 void main() { vec3 c = vec3(0.); for (int i = 0; i < 4; i++) c += min(texture2D(bildeT, vU + (vec2(i & 1, i >> 1) - .5) * px * 2.).rgb, 1.5);
  c *= .25; float l = max(c.r, max(c.g, c.b)), z = dyb(vU);
  vec3 g = c * smoothstep(mix(.82, .6, natt), 1.05, l) * (z > 3000. ? .25 : 1.);
  // Himmelen rundt sola er det strålene lages av.
  vec2 d = (vU - solP.xy) * vec2(px.y / px.x, 1.);
  float him = step(4000., z) * smoothstep(.55, .0, length(d)) * solP.z;
  gl_FragColor = vec4(g, him); }`
            );
            lag(
                'glod',
                `uniform sampler2D inn; uniform vec2 vei; uniform vec3 solP; uniform float straal;
 void main() { vec4 s = vec4(0.); float k = 0.; for (int i = -6; i <= 6; i++) { float f = float(i), w = exp(-f * f * .07); s.rgb += texture2D(inn, vU + vei * f * 1.6).rgb * w; k += w; }
  s.rgb /= k; vec2 d = (solP.xy - vU) * straal; float a = 0., v = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  for (int i = 0; i < 14; i++) a += texture2D(inn, vU + d * (float(i) + v) / 14.).a * (1. - float(i) * .035);
  gl_FragColor = vec4(s.rgb, a / 11.); }`,
                { inn: { value: null }, vei: { value: new T.Vector2() }, straal: { value: 0.5 } }
            );
        }
        if (e.filter === 'olje') {
            // Hvilken vei penselen går: langs kantene i bildet.
            const r = hoy ? 4 : 0;
            this.malt = lite();
            if (hoy) {
                this.retn = new T.WebGLRenderTarget(4, 4, {
                    depthBuffer: false,
                    type: T.HalfFloatType,
                });
                lag(
                    'retning',
                    `float l(vec2 o) { return dot(min(texture2D(bildeT, vU + o * px * 2.).rgb, 1.), vec3(.3, .59, .11)); }
 void main() { vec3 s = vec3(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y) * 1.6; float gx = l(o + vec2(1., 0.)) - l(o - vec2(1., 0.)), gy = l(o + vec2(0., 1.)) - l(o - vec2(0., 1.)); s += vec3(gx * gx, gy * gy, gx * gy); }
  gl_FragColor = vec4(s, 1.); }`
                );
                lag(
                    'maling',
                    `${DYBDE} uniform sampler2D inn; uniform sampler2D stoyT;
 void main() { vec3 g = vec3(0.); for (int i = 0; i < 9; i++) g += texture2D(inn, vU + (vec2(i % 3, i / 3) - 1.) * px * 4.).rgb;
  float d = sqrt((g.x - g.y) * (g.x - g.y) + 4. * g.z * g.z), l1 = .5 * (g.x + g.y + d), l2 = .5 * (g.x + g.y - d);
  vec2 t = l1 - g.x + abs(g.z) > 1e-5 ? normalize(vec2(l1 - g.x, -g.z)) : vec2(0., 1.);
  vec4 st = texture2D(stoyT, vU / px * .0016); if (l1 < .004) { float a = st.r * 6.; t = normalize(mix(vec2(cos(a), sin(a)), t, l1 / .004)); }
  float an = l1 + l2 > 0. ? (l1 - l2) / (l1 + l2) : 0., z = dyb(vU);
  // Brede strøk på himmelen og bakken, smalere på det som er nær midten av bildet.
  float r = ${r}. * px.y * mix(1., 1.45, smoothstep(40., 400., z)) * (z < 11. && length(vU - vec2(.5, .42)) < .22 ? .55 : 1.) / px.y * (1. / (900. * px.y));
  r = max(r, 1.4); vec2 e1 = t * px * r * (1. + an * 1.1), e2 = vec2(-t.y, t.x) * px * r / (1. + an * .7);
  vec4 m[8]; vec3 q2[8]; for (int k = 0; k < 8; k++) { m[k] = vec4(0.); q2[k] = vec3(0.); }
  for (int ri = 1; ri <= 4; ri++) for (int k = 0; k < 16; k++) { float a = (float(k) + float(ri & 1) * .5) * .3926991, f = float(ri) / 4.; vec3 c = min(texture2D(bildeT, vU + (e1 * cos(a) + e2 * sin(a)) * f).rgb, 1.);
   float w = exp(-f * f * 1.2); int s = (k / 2) & 7, s2 = ((k + 1) / 2) & 7; m[s] += vec4(c, 1.) * w; q2[s] += c * c * w; if (s2 != s) { m[s2] += vec4(c, 1.) * w * .6; q2[s2] += c * c * w * .6; } }
  vec3 ut = vec3(0.); float sum = 0.; vec3 mi = min(texture2D(bildeT, vU).rgb, 1.);
  for (int k = 0; k < 8; k++) { vec3 a = (m[k].rgb + mi * .5) / (m[k].a + .5); vec3 v = abs((q2[k] + mi * mi * .5) / (m[k].a + .5) - a * a); float w = 1. / (1. + pow(255. * (v.r + v.g + v.b), 2.4) * .02); ut += a * w; sum += w; }
  ut /= sum;
  // Busten i penselen: striper langs strøket, tykkest der malingen er lys.
  float b = 0.; for (int i = -3; i <= 3; i++) b += texture2D(stoyT, (vU / px + t * float(i) * 5.5) * .012).g; b = b / 7. - .5;
  gl_FragColor = vec4(ut * (1. + b * .42), .5 + b); }`,
                    { inn: { value: null } }
                );
            } else
                lag(
                    'maling',
                    `void main() { vec3 a[4], b[4]; for (int k = 0; k < 4; k++) { a[k] = vec3(0.); b[k] = vec3(0.); }
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { if (x * x + y * y > 5) continue; vec3 c = texture2D(bildeT, vU + vec2(x, y) * px * 1.15).rgb, c2 = c * c;
   if (x <= 0 && y <= 0) { a[0] += c; b[0] += c2; } if (x >= 0 && y <= 0) { a[1] += c; b[1] += c2; } if (x >= 0 && y >= 0) { a[2] += c; b[2] += c2; } if (x <= 0 && y >= 0) { a[3] += c; b[3] += c2; } }
  vec3 ut = vec3(0.); float s = 0.; for (int k = 0; k < 4; k++) { vec3 m = a[k] / 8., v = abs(b[k] / 8. - m * m); float w = 1. / (1. + pow(255. * (v.r + v.g + v.b), 2.4) * .02); ut += m * w; s += w; }
  gl_FragColor = vec4(ut / s, .5); }`
                );
        }
        const blekk = e.filter === 'blekk',
            olje = e.filter === 'olje';
        lag(
            'slutt',
            `${blekk ? DYBDE : ''} uniform sampler2D aoT, glodT, maltT, stoyT; uniform vec3 varm; uniform float natt; uniform vec2 proj; uniform mat4 kamV;
 ${GRAD()}
 float prikk(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
 void main() { vec2 u = vU; vec3 c = ${olje ? 'texture2D(maltT, u).rgb' : 'texture2D(bildeT, u).rgb'};
 ${
     olje || blekk
         ? ''
         : hoy
           ? // Litt skarpere, så teksturene kommer fram.
             'vec3 n4 = texture2D(bildeT, u + vec2(px.x, 0.)).rgb + texture2D(bildeT, u - vec2(px.x, 0.)).rgb + texture2D(bildeT, u + vec2(0., px.y)).rgb + texture2D(bildeT, u - vec2(0., px.y)).rgb; c = max(c + clamp(c - n4 * .25, -.06, .06) * .55, 0.);'
           : ''
 }
 ${hoy ? `float ao = texture2D(aoT, u).r; ao = mix(1., ao, ${tall(e.ao)}); c *= mix(vec3(ao), vec3(1.), .12); vec4 gl = texture2D(glodT, u); c += gl.rgb * ${tall(e.glod)} * (1. + natt * .6); c += (1. - c * .7) * varm * gl.a * ${tall(e.straaler)} * .5;` : ''}
 ${olje && hoy ? `float ha = texture2D(maltT, u + vec2(-px.x, px.y)).a - texture2D(maltT, u + vec2(px.x, -px.y)).a; c *= 1. + clamp(ha, -.12, .12) * .85; vec2 lr = u / px; float ler = sin(lr.x * 1.9) * sin(lr.y * 1.9); c *= 1. + ler * .012;` : ''}
 c = grad(c, u);
 ${blekk ? BLEKK(hoy) : ''}
 float k = prikk(gl_FragCoord.xy + fract(tid * 7.) * 61.) - .5; float lk = dot(c, vec3(.3, .59, .11));
 c += k * (${tall(S.v!.grad.korn)} * (1. - lk * .6) + .004);
 gl_FragColor = vec4(c, 1.); }`,
            {
                aoT: { value: this.liten[0]?.texture ?? null },
                glodT: { value: this.liten[2]?.texture ?? null },
                maltT: { value: this.malt?.texture ?? null },
            }
        );
        this.flate = new T.Mesh(new T.PlaneGeometry(2, 2), this.mat.slutt);
        this.flate.frustumCulled = false;
        this.scene.add(this.flate);
    }
    private storrelse(g: T.WebGLRenderer) {
        const b = g.domElement.width,
            h = g.domElement.height;
        if (b === this.b && h === this.h) return;
        this.b = b;
        this.h = h;
        this.bilde.setSize(b, h);
        this.malt?.setSize(b, h);
        this.retn?.setSize(Math.ceil(b / 2), Math.ceil(h / 2));
        this.liten.forEach((m, i) =>
            m.setSize(Math.ceil(b / (i < 2 ? 2 : 4)), Math.ceil(h / (i < 2 ? 2 : 4)))
        );
        this.u.px.value.set(1 / b, 1 / h);
    }
    private lag(g: T.WebGLRenderer, navn: string, til: T.WebGLRenderTarget | null, u?: object) {
        const m = this.mat[navn];
        if (u) for (const [k, v] of Object.entries(u)) m.uniforms[k].value = v;
        this.flate.material = m;
        g.setRenderTarget(til);
        g.render(this.scene, this.kam);
    }
    tegn(g: T.WebGLRenderer, scene: T.Scene, kam: T.PerspectiveCamera) {
        this.storrelse(g);
        const e = S.v!.etter,
            u = this.u;
        u.naerFjern.value.set(kam.near, kam.far);
        const ty = Math.tan((kam.fov * Math.PI) / 360);
        u.proj.value.set(ty * kam.aspect, ty);
        u.kamV.value.copy(kam.matrixWorld);
        g.setRenderTarget(this.bilde);
        g.render(scene, kam);
        const skygge = g.shadowMap.autoUpdate;
        g.shadowMap.autoUpdate = false;
        if (this.hoy) {
            const v = this.V.copy(felles.solRetning.value).transformDirection(
                    kam.matrixWorldInverse
                ),
                foran = Math.max(0, -v.z);
            u.solP.value.set(
                (v.x / Math.max(foran, 0.05) / u.proj.value.x) * 0.5 + 0.5,
                (v.y / Math.max(foran, 0.05) / ty) * 0.5 + 0.5,
                T.MathUtils.smoothstep(foran, 0.25, 0.7) * (1 - felles.natt.value * 0.8)
            );
            const [a, b, c, d] = this.liten,
                V2 = (x: number, y: number) => new T.Vector2(x, y);
            this.lag(g, 'ao', a);
            this.lag(g, 'aoVisk', b, { inn: a.texture, vei: V2(1 / a.width, 0) });
            this.lag(g, 'aoVisk', a, { inn: b.texture, vei: V2(0, 1 / a.height) });
            this.lag(g, 'lys', c);
            this.lag(g, 'glod', d, { inn: c.texture, vei: V2(1 / c.width, 0), straal: 0.75 });
            this.lag(g, 'glod', c, { inn: d.texture, vei: V2(0, 1 / c.height), straal: 0.08 });
        }
        if (e.filter === 'olje') {
            if (this.retn) this.lag(g, 'retning', this.retn);
            this.lag(g, 'maling', this.malt, this.retn ? { inn: this.retn.texture } : undefined);
        }
        this.lag(g, 'slutt', null);
        g.shadowMap.autoUpdate = skygge;
    }
    dispose() {
        this.bilde.depthTexture?.dispose();
        for (const m of [this.bilde, this.malt, this.retn, ...this.liten]) m?.dispose();
        for (const m of Object.values(this.mat)) m.dispose();
        this.flate.geometry.dispose();
    }
}

/**
 * Blekkstreker der flatene bryter av, og skravering i skyggene. En flat vegg har jevn stigning i 1/avstand,
 * så knekkene i den er akkurat det en tegner ville satt strek på. Skraveringen ligger fast i verden.
 */
const BLEKK = (hoy: boolean) => `{
  float z = dyb(u), i0 = 1. / z; vec2 p1 = px * ${hoy ? 'max(1., 1. / (px.y * 1000.))' : '1.'};
  vec2 hv = (texture2D(stoyT, u / px * .006).rg - .5) * 1.6; vec2 us = u + hv * px;
  float a1 = 1. / dyb(us + vec2(p1.x, 0.)), a2 = 1. / dyb(us - vec2(p1.x, 0.)), a3 = 1. / dyb(us + vec2(0., p1.y)), a4 = 1. / dyb(us - vec2(0., p1.y)); float is = 1. / dyb(us);
  float kn = (abs(a1 + a2 - 2. * is) + abs(a3 + a4 - 2. * is)) / is;
  float strek = smoothstep(.012, .07, kn / (1. + z * .012)) * mix(1., .55, smoothstep(60., 700., z)) * smoothstep(9000., 5000., z);
  // Tynne ting, som strå og kvister, får bare en lett strek. Ellers blir enga helt svart.
  float tynn = max(smoothstep(.0, .03, min((a1 - is) * (a2 - is), 1.) / (is * is) * 40.), smoothstep(.0, .03, min((a3 - is) * (a4 - is), 1.) / (is * is) * 40.));
  strek *= 1. - tynn * smoothstep(1.5, 5., z) * .72;
  float l = dot(c, vec3(.3, .59, .11));
  // Skravering, i to størrelser som går over i hverandre med avstanden.
  vec3 vei = (kamV * vec4((u * 2. - 1.) * proj, -1., 0.)).xyz, vp = kamV[3].xyz + vei * z;
  float nz = log2(max(z, 1.5) * ${hoy ? '1.' : '1.35'}), n0 = floor(nz), nf = nz - n0, f0 = 46. / exp2(n0), sk = 0.;
  float s1 = vp.x * .62 + vp.z * .78 + vp.y * 1.05, s2 = vp.x * -.7 + vp.z * .6 + vp.y * .9;
  float bol = texture2D(stoyT, vp.xz * .21 + vp.y * .1).r * 1.6;
  float t1 = mix(abs(fract((s1 * f0 + bol) * .5) - .5), abs(fract((s1 * f0 * .5 + bol) * .5) - .5), nf) * 2., t2 = mix(abs(fract((s2 * f0 + bol) * .5) - .5), abs(fract((s2 * f0 * .5 + bol) * .5) - .5), nf) * 2.;
  float m1 = smoothstep(.46, .16, l), m2 = smoothstep(.24, .06, l), borte = smoothstep(260., 60., z);
  sk = max(smoothstep(m1 * .62, m1 * .62 - .22, t1) * step(.02, m1), smoothstep(m2 * .6, m2 * .6 - .22, t2) * step(.02, m2)) * borte;
  // Papiret, og de få fargene som er igjen: rødt, glør og lys i vinduene.
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), varmt = smoothstep(.14, .42, (mx - mn)) * step(c.b, c.r);
  float pap = texture2D(stoyT, u / px * .0043).r * .5 + texture2D(stoyT, u / px * .031).g * .5;
  vec3 tone = mix(vec3(.085, .078, .075), vec3(.9, .865, .79), smoothstep(.02, .92, l * 1.1)) * (.93 + .14 * pap);
  c = mix(mix(tone, c, .38), c * vec3(1.12, .95, .85), varmt * .85);
  vec3 blekkF = mix(vec3(.075, .065, .062), vec3(.02, .022, .03), natt);
  c = mix(c, blekkF, sk * .55 * (1. - varmt)); c = mix(c, blekkF, strek * .88);
 }`;
