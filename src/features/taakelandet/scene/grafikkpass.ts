// Leddene i lyskjeden på Høy og Ultra. Hvert ledd er én trekant over hele bildet og en skyggelegger.

import * as T from 'three';
import { GRAD } from './stil';
import { felles } from './bygg';
import { DYBDE, PRIKKSTOY, rikt, skyggeoppslag } from './grafikkbiter';

const TREKANT = new T.BufferGeometry();
TREKANT.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const KAM = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);

export type Verdier = Record<string, T.IUniform>;
/** Ett ledd: tegner skyggeleggeren `kode` til `mal`. */
export class Ledd {
    readonly u: Verdier;
    readonly mat: T.ShaderMaterial;
    private scene = new T.Scene();
    constructor(u: Verdier, kode: string, o: T.ShaderMaterialParameters = {}) {
        this.u = u;
        this.mat = new T.ShaderMaterial({
            uniforms: u,
            depthTest: false,
            depthWrite: false,
            toneMapped: false,
            vertexShader:
                'varying vec2 vU; void main(){ vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }',
            fragmentShader: `varying vec2 vU;\n${kode}`,
            ...o,
        });
        const m = new T.Mesh(TREKANT, this.mat);
        m.frustumCulled = false;
        this.scene.add(m);
        this.scene.matrixWorldAutoUpdate = false;
    }
    tegn(g: T.WebGLRenderer, mal: T.WebGLRenderTarget | null) {
        g.setRenderTarget(mal);
        g.render(this.scene, KAM);
    }
    dispose() {
        this.mat.dispose();
    }
}

/** Fra et punkt på skjermen og dybden der til et sted foran kameraet. */
const STED = `uniform vec2 tanU;
 vec3 sted(vec2 uv, float z) { return vec3((uv * 2. - 1.) * tanU * z, -z); }`;
export const SPEIL = `uniform mat4 projU;
 vec2 paaSkjerm(vec3 p) { vec4 q = projU * vec4(p, 1.); return q.xy / q.w * .5 + .5; }
 /** Følger en stråle over bildet til den treffer noe. xy er stedet på skjermen, z er 1 ved treff, w er hvor langt den gikk. */
 vec4 speilstraale(vec3 p, vec3 d, float steg, float vekst, float skjelv) {
  vec3 q = p; float s = steg, gaatt = 0.; q += d * s * skjelv; vec2 uv = vec2(0.);
  for (int i = 0; i < SPEILSTEG; i++) {
   q += d * s; gaatt += s; if (q.z > -.2) break;
   uv = paaSkjerm(q); if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) break;
   float z = dybdeVed(uv), over = -q.z - z;
   if (over > 0. && over < s * 1.6 + .25) {
    vec3 a = q - d * s, b = q;
    for (int k = 0; k < 5; k++) { vec3 m = (a + b) * .5; vec2 mu = paaSkjerm(m); if (-m.z > dybdeVed(mu)) b = m; else a = m; }
    return vec4(paaSkjerm(b), 1., gaatt);
   }
   s *= vekst;
  }
  return vec4(uv, 0., gaatt);
 }`;

/** Det som er felles for alle ledd som leser dybden. */
export const synsverdier = {
    tanU: { value: new T.Vector2(1, 1) },
    kameraM: { value: new T.Matrix4() },
};
const syn = () => ({
    dybdeT: rikt.dybdeT,
    skjermU: rikt.skjerm,
    tanU: synsverdier.tanU,
    kameraM: synsverdier.kameraM,
});

/**
 * Hvor mye himmel hvert punkt ser (r), og smale skygger rett ved kontakten med bakken (g).
 * Leter etter horisonten i noen få retninger, som i GTAO.
 */
export const kroker = (niva: number) =>
    new Ledd(
        {
            ...syn(),
            solU: { value: new T.Vector4() },
            projU: rikt.proj,
        },
        `${DYBDE}\n${STED}\n${PRIKKSTOY}
 uniform vec4 solU; uniform mat4 projU;
 vec3 hent(vec2 uv) { return sted(uv, dybdeVed(uv)); }
 void main() {
  float z = dybdeVed(vU);
  if (z > 420.) { gl_FragColor = vec4(1.); return; }
  vec3 p = sted(vU, z); vec2 px = skjermU.xy * 1.5;
  vec3 h = hent(vU + vec2(px.x, 0.)) - p, v = p - hent(vU - vec2(px.x, 0.)), o = hent(vU + vec2(0., px.y)) - p, n_ = p - hent(vU - vec2(0., px.y));
  vec3 n = normalize(cross(abs(h.z) < abs(v.z) ? h : v, abs(o.z) < abs(n_.z) ? o : n_)), V = normalize(-p);
  float r = ${niva > 2 ? '1.9' : '1.6'} + z * .012, skala = clamp(r / (z * tanU.y * 2.), .004, .16), stoy = prikkstoy(gl_FragCoord.xy), lys = 0.;
  const int RETN = ${niva > 2 ? 3 : 2}; const int STEG = ${niva > 2 ? 6 : 4};
  float forhold = tanU.y / tanU.x;
  for (int i = 0; i < RETN; i++) {
   float a = (float(i) + stoy) * 3.14159265 / float(RETN); vec2 d = vec2(cos(a), sin(a));
   vec3 akse = normalize(cross(vec3(d, 0.), V)), pn = n - akse * dot(n, akse), T_ = cross(V, akse); float ln = length(pn) + 1e-5;
   float g = sign(dot(T_, pn)) * acos(clamp(dot(pn, V) / ln, -1., 1.)), lav1 = cos(g + 1.5708), lav2 = cos(g - 1.5708), c1 = lav1, c2 = lav2;
   for (int k = 0; k < STEG; k++) {
    float t = (float(k) + .35 + .65 * fract(stoy * 7.13 + float(i) * .37)) / float(STEG); vec2 u = d * vec2(forhold, 1.) * skala * t * t;
    vec3 s1 = hent(vU + u) - p, s2 = hent(vU - u) - p; float l1 = length(s1), l2 = length(s2);
    float q1 = mix(lav1, dot(s1, V) / l1, clamp(1.4 - l1 / r * 1.4, 0., 1.)), q2 = mix(lav2, dot(s2, V) / l2, clamp(1.4 - l2 / r * 1.4, 0., 1.));
    // Et strå er tynt. Det som er åpent bak det, slipper lyset fram igjen.
    c1 = q1 > c1 ? q1 : mix(c1, q1, .45); c2 = q2 > c2 ? q2 : mix(c2, q2, .45);
   }
   float h1 = g + min(acos(clamp(c1, -1., 1.)) - g, 1.5708), h2 = g + max(-acos(clamp(c2, -1., 1.)) - g, -1.5708);
   lys += ln * .25 * (-cos(2. * h1 - g) + cos(g) + 2. * h1 * sin(g) - cos(2. * h2 - g) + cos(g) + 2. * h2 * sin(g));
  }
  lys = clamp(lys / float(RETN), 0., 1.);
  float kontakt = 1.;
  ${
      niva > 2
          ? `// Korte skygger mot sola: strå, småstein og føtter som er for små for skyggearket.
  if (solU.w > .02 && z < 60. && dot(n, solU.xyz) > .02) {
   float lang = .22 + z * .02; vec3 q = p + n * (.012 + z * .0012);
   for (int k = 0; k < 9; k++) {
    float t = (float(k) + stoy) / 9.; vec3 s = q + solU.xyz * lang * t; vec4 e = projU * vec4(s, 1.); vec2 uv = e.xy / e.w * .5 + .5;
    float over = -s.z - dybdeVed(uv);
    if (over > .006 + z * .0008 && over < .22 + z * .01) { kontakt = t * .5; break; }
   }
   kontakt = mix(1., kontakt, solU.w * smoothstep(60., 30., z));
  }`
          : ''
  }
  gl_FragColor = vec4(lys, kontakt, 0., 1.);
 }`
    );

/** Jevner ut uten å gå over kanter. `vei` er retningen i piksler. */
export const jevner = () =>
    new Ledd(
        { ...syn(), fraT: { value: null }, vei: { value: new T.Vector2() } },
        `${DYBDE}\n uniform sampler2D fraT; uniform vec2 vei;
 void main() {
  float z = dybdeVed(vU), sum = .32; vec4 f = texture2D(fraT, vU) * sum;
  for (int i = 1; i < 4; i++) for (float s = -1.; s < 2.; s += 2.) {
   vec2 u = vU + vei * float(i) * s; float w = (.3 - .06 * float(i)) * max(0., 1. - abs(dybdeVed(u) - z) / (.05 + z * .025));
   f += texture2D(fraT, u) * w; sum += w;
  }
  gl_FragColor = f / sum;
 }`
    );

/** Blank, våt bakke i regn: speiler det som alt er tegnet. Tegnes bare når det er vått. */
export const vaatspeil = (niva: number) =>
    new Ledd(
        {
            ...syn(),
            projU: rikt.proj,
            bildeT: rikt.bildeT,
            stoyT: felles.stoy,
            tidU: felles.tid,
            vaatU: felles.vaat,
            regnU: { value: 0 },
            himD: felles.himmelDis,
            himT: felles.himmelTopp,
        },
        `#define SPEILSTEG ${niva > 2 ? 30 : 18}
 ${DYBDE}\n${STED}\n${SPEIL}\n${PRIKKSTOY}
 uniform sampler2D bildeT, stoyT; uniform mat4 kameraM; uniform float tidU, vaatU, regnU; uniform vec3 himD, himT;
 vec3 hent(vec2 uv) { return sted(uv, dybdeVed(uv)); }
 float ring(vec2 p, float f) { vec2 c = floor(p), q = fract(p) - .5; float h = fract(sin(dot(c + f, vec2(12.9898, 78.233))) * 43758.5453), t = fract(tidU * 1.1 + h * 7.);
  q += (vec2(h, fract(h * 31.7)) - .5) * .5; float r = length(q); return sin((r - t * .5) * 42.) * smoothstep(.09, .0, abs(r - t * .5)) * (1. - t); }
 void main() {
  float z = dybdeVed(vU); gl_FragColor = vec4(0.);
  if (z > 90.) return;
  vec3 p = sted(vU, z); vec2 px = skjermU.xy * 1.5;
  vec3 h = hent(vU + vec2(px.x, 0.)) - p, v = p - hent(vU - vec2(px.x, 0.)), o = hent(vU + vec2(0., px.y)) - p, n_ = p - hent(vU - vec2(0., px.y));
  vec3 n = normalize(cross(abs(h.z) < abs(v.z) ? h : v, abs(o.z) < abs(n_.z) ? o : n_)), nv = mat3(kameraM) * n; float flat_ = smoothstep(.93, .992, nv.y);
  if (flat_ < .02) return;
  vec3 w = (kameraM * vec4(p, 1.)).xyz; vec4 a = texture2D(stoyT, w.xz * .043), b = texture2D(stoyT, w.xz * .21);
  float pytt = smoothstep(.46, .56, a.r + (b.r - .5) * .1), r = regnU * smoothstep(40., 8., z);
  vec2 kr = (b.rg - .5) * mix(.34, .02, pytt);
  if (r > .02) { vec2 q = w.xz * 2.4; float e = .06; float m = ring(q, 1.) + ring(q * 1.4 + 3.7, 5.); kr += vec2(ring(q + vec2(e, 0.), 1.) + ring((q + vec2(e, 0.)) * 1.4 + 3.7, 5.) - m, ring(q + vec2(0., e), 1.) + ring((q + vec2(0., e)) * 1.4 + 3.7, 5.) - m) * .14 * r; }
  vec3 nn = normalize(transpose(mat3(kameraM)) * normalize(vec3(kr.x, 1., kr.y))), V = normalize(p), d = reflect(V, nn);
  float fr = .04 + .96 * pow(1. - max(dot(-V, nn), 0.), 4.);
  vec4 t = speilstraale(p + nn * .04, d, .16, 1.3, prikkstoy(gl_FragCoord.xy));
  vec3 dv = mat3(kameraM) * d, him = mix(himD, himT, smoothstep(0., .5, abs(dv.y))) * .92;
  vec2 k = min(t.xy, 1. - t.xy); vec3 f = mix(him, texture2D(bildeT, t.xy).rgb, t.z * smoothstep(0., .08, min(k.x, k.y)));
  float s = clamp(fr * 1.7 + .14 * pytt, 0., .95) * mix(.62, 1., pytt) * flat_ * smoothstep(.1, .8, vaatU) * smoothstep(90., 45., z);
  gl_FragColor = vec4(min(f, 1.6) * s, s);
 }`
    );

/** Legger krokene og den våte bakken oppå bildet, før vann og ild tegnes. */
export const PAALEGG = `${DYBDE}
 uniform sampler2D aoT, vaatT, bildeT; uniform vec4 aoU; uniform vec2 aoPx; uniform vec3 disU; varying vec2 vU;
 void main() {
  float z = dybdeVed(vU); if (z > 420.) discard;
  // De fire nærmeste i det halve bildet, men bare de som ligger like langt unna.
  vec2 g = vU / aoPx - .5, f = fract(g), b = (floor(g) + .5) * aoPx; vec2 ao = vec2(0.); vec4 va = vec4(0.); float sum = 1e-4;
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
   vec2 u = b + vec2(float(i), float(j)) * aoPx, w2 = mix(1. - f, f, vec2(float(i), float(j)));
   float w = w2.x * w2.y / (.02 + abs(dybdeVed(u) - z) / z * 12.) + 1e-5; ao += texture2D(aoT, u).rg * w; if (aoU.w > 0.) va += texture2D(vaatT, u) * w; sum += w;
  }
  ao /= sum; va /= sum;
  // Et strå som bare er en piksel bredt, har ingen kroker. Ellers får det svarte prikker.
  vec2 q = skjermU.xy * 2.; float tynn = max(min(dybdeVed(vU - vec2(q.x, 0.)), dybdeVed(vU + vec2(q.x, 0.))), min(dybdeVed(vU - vec2(0., q.y)), dybdeVed(vU + vec2(0., q.y))));
  ao = mix(ao, vec2(1.), smoothstep(1.008, 1.03, tynn / z));
  float borte = 1. - exp(-pow(z * aoU.z, 1.25)); borte = max(borte, smoothstep(160., 420., z));
  // Planter skriver i bildet hvor mye krokene får ta. Ellers blir gresset svart.
  float plante = texture2D(bildeT, vU).a;
  float a = mix(1., pow(clamp(ao.x, 0., 1.), aoU.x), (1. - borte) * plante) * mix(1., mix(ao.y, 1., borte), aoU.y * plante);
  // Krokene blir varme og dype, ikke grå.
  vec3 k = (1. - a) * vec3(.022, .008, .03);
  gl_FragColor = vec4(k * a + va.rgb, a * (1. - va.a));
 }`;

/**
 * Lyset som henger i lufta. Går langs hver siktlinje og spør skyggearket om sola når fram.
 * rgb er lys som kommer til, a er hvor mye av bildet bak som slipper gjennom.
 */
export const LAMPER = 8;
export const straaler = (luft: number, skygge: number) =>
    new Ledd(
        {
            ...syn(),
            kaskT: rikt.kaskT,
            kaskM: rikt.kaskM,
            kaskI: rikt.kaskI,
            stoyT: felles.stoy,
            tidU: felles.tid,
            solRetning: felles.solRetning,
            /** Fargen på sola og på tåka i skyggen. */
            solF: { value: new T.Vector3() },
            taakeF: { value: new T.Vector3() },
            /** Tetthet i lufta, tetthet nær bakken, høyden der, og hvor fort den blir tynn. */
            tettU: { value: new T.Vector4() },
            /** Hvor sterk strålene er, og hvor langt de rekker. */
            mengdeU: { value: new T.Vector2(1, 160) },
            /** Hvor mye skog det er her. Inne i skogen siler sola ned i tydelige strenger. */
            skogU: { value: 0 },
            /** Lykter, fakler og bål: stedet og hvor langt de rekker, og fargen ganger styrken. */
            lampeP: { value: Array.from({ length: LAMPER }, () => new T.Vector4()) },
            lampeF: { value: Array.from({ length: LAMPER }, () => new T.Vector3()) },
            lamperU: { value: 0 },
            /** Mer av alt sammen på de fineste valgene. */
            myeU: { value: 1 },
        },
        `${DYBDE}\n${STED}\n${PRIKKSTOY}\n${skyggeoppslag(skygge, '')}
 uniform sampler2D stoyT; uniform mat4 kameraM; uniform float tidU; uniform vec3 solRetning, solF, taakeF; uniform vec4 tettU; uniform vec2 mengdeU; uniform float skogU; uniform vec4 lampeP[${LAMPER}]; uniform vec3 lampeF[${LAMPER}]; uniform int lamperU; uniform float myeU;
 // Alle punktene ligger på én linje fra øyet. Da regnes veien inn i hvert skyggelag ut én gang per piksel, ikke i hvert steg.
 vec3 linjeA[KASK], linjeB[KASK];
 float kaskLinje(float t) {
  for (int l = 0; l < KASK; l++) {
   vec3 q = linjeA[l] + linjeB[l] * t; vec2 m = abs(q.xy - .5);
   if (max(m.x, m.y) < .49 && q.z < 1.) return texture(kaskT, vec3(kaskArk(l, q.xy), q.z - kaskI[l].x * 1.5 / kaskI[l].z));
  }
  return 1.;
 }
 void main() {
  float z = dybdeVed(vU); vec3 v = sted(vU, 1.), d = mat3(kameraM) * v; float l = length(v), langt = min(z * l, mengdeU.y); d /= l;
  // Dette tegnes med et hjelpekamera som står i null, så cameraPosition er feil her.
  vec3 oye = kameraM[3].xyz;
  for (int k = 0; k < KASK; k++) { linjeA[k] = (kaskM[k] * vec4(oye, 1.)).xyz; linjeB[k] = (kaskM[k] * vec4(d, 0.)).xyz; }
  float mot = max(dot(d, solRetning), 0.), lyst = 0., talt = 0., fase = (.2 + .55 * pow(mot, 3.) + 1.1 * pow(mot, 16.)) ;
  // Mot fjell og himmel langt borte er lufta alt disig. Der skal den ikke bli hvit.
  fase *= mix(1., .24, smoothstep(180., 1400., z));
  vec3 taakeN = mix(taakeF, solF, pow(mot, 2.5) * .8);
  const int N = ${luft > 3 ? 28 : luft > 2 ? 16 : 12}; float skjelv = prikkstoy(gl_FragCoord.xy), T_ = 1., foer = 0.; vec3 L = vec3(0.);
  for (int i = 0; i < N; i++) {
   float u = (float(i) + skjelv) / float(N), t = langt * u * u * .7 + langt * u * .3, ds = t - foer; foer = t;
   vec3 p = oye + d * t;
   // Tåka er dotter som driver, ikke en jevn hinne.
   float lav = 0.;
   // Høyt over tåka er det ingenting å finne. Der slipper vi begge oppslagene.
   if (tettU.y > .0001 && (p.y - tettU.z - 4.5) * tettU.w < 5.) {
    // Hvor uskarpt støyen leses, følger avstanden. Da trengs ingen skråfiltrering, som koster dobbelt.
    float uskarp = log2(max(1., t * .047));
    float n = textureLod(stoyT, p.xz * .0105 + vec2(tidU * .0021, p.y * .012 + tidU * .0008), max(0., uskarp - 1.8)).r, m = textureLod(stoyT, p.xz * .037 - vec2(tidU * .0052, p.y * .05), uskarp).r;
    float hoyt = (p.y - tettU.z - (n - .5) * 9.) * tettU.w; lav = tettU.y * exp(-max(hoyt, 0.)) * smoothstep(.34, .72, n * .68 + m * .32);
   }
   float tett = tettU.x + lav, s = kaskLinje(t), w = T_ * (1. - exp(-tett * ds)), naer = ds * smoothstep(95., 30., t);
   lyst += s * naer; talt += naer;
   L += w * (solF * s * fase * mengdeU.x + taakeN * (.8 + .22 * s) * lav / max(tett, 1e-5)); T_ *= exp(-lav * ds);
  }
  // Strålene synes best der lufta er delt mellom sol og skygge. Der løftes de, ellers er det bare dis.
  lyst /= max(talt, .01);
  L += solF * (lyst * (1. - lyst) * 4.) * (.2 + .8 * pow(mot, 2.5)) * mengdeU.x * tettU.x * 34. * myeU * smoothstep(3., 26., langt);
  if (skogU > .02) {
   // Hullene mellom kronene er et mønster som ligger på tvers av sola. Da blir alle strengene parallelle.
   vec3 a = normalize(vec3(solRetning.z, 0., -solRetning.x)), b = cross(solRetning, a); float strenger = 0., ut = min(langt, 78.); foer = 1.5;
   for (int i = 0; i < ${luft > 3 ? 26 : luft > 2 ? 18 : 14}; i++) {
    float u = (float(i) + skjelv) / ${luft > 3 ? '26.' : luft > 2 ? '18.' : '14.'}, t = 1.5 + max(ut - 1.5, 0.) * u * (.35 + .65 * u), ds = t - foer; foer = t;
    vec3 p = oye + d * t; vec2 q = vec2(dot(p, a), dot(p, b));
    float uskarp = log2(max(1., t * .04));
    float hull = smoothstep(.61, .72, textureLod(stoyT, q * .031 + tidU * .0004, uskarp).b * .55 + textureLod(stoyT, q * .0113 + 3.1, max(0., uskarp - 1.5)).r * .5);
    if (hull > .01) strenger += hull * max(kaskLinje(t), .3) * ds * smoothstep(34., 9., p.y - max(tettU.z, oye.y - 4.)) * smoothstep(1.5, 7., t) * exp(-t * .012);
   }
   L += solF * vec3(1.05, .97, .8) * (1. - exp(-strenger * .034 * myeU)) * skogU * mengdeU.x * (.22 + .5 * pow(mot, 3.));
  }
  // Tåka rundt lykter og bål lyser. Summen langs hele siktlinja har en kort formel, så det koster nesten ingenting.
  for (int i = 0; i < ${LAMPER}; i++) {
   if (i >= lamperU) break;
   vec3 q = lampeP[i].xyz - oye; float b = dot(d, q), h = sqrt(max(dot(q, q) - b * b, 0.) + .12), m = min(z * l, b + lampeP[i].w);
   if (m > 0. && h < lampeP[i].w) L += lampeF[i] * myeU * (atan((m - b) / h) + atan(b / h)) / h * pow(1. - h / lampeP[i].w, 2.);
  }
  gl_FragColor = vec4(L, T_);
 }`
    );

/* ---------- glød ---------- */
/** Bare det som er sterkere enn hvitt, og en svak hinne av alt, så lyse ting mykner. */
export const glodvalg = () =>
    new Ledd(
        {
            fraT: { value: null },
            px: { value: new T.Vector2() },
            hinneU: { value: 0.03 },
        },
        `uniform sampler2D fraT; uniform vec2 px; uniform float hinneU;
 vec3 v(vec2 u) { vec3 c = min(texture2D(fraT, u).rgb, vec3(9.)); float m = max(c.r, max(c.g, c.b)); return c * (max(0., m - .98) / max(m, .001) + hinneU * smoothstep(.25, .95, m)); }
 vec4 vei(vec3 c) { return vec4(c, 1.) / (1. + max(c.r, max(c.g, c.b))); }
 void main() { vec4 s = vei(v(vU)) * 2.; for (float y = -1.; y < 2.; y += 2.) for (float x = -1.; x < 2.; x += 2.) s += vei(v(vU + vec2(x, y) * px)); gl_FragColor = vec4(s.rgb / s.a, 1.); }`
    );
export const glodNed = () =>
    new Ledd(
        { fraT: { value: null }, px: { value: new T.Vector2() } },
        `uniform sampler2D fraT; uniform vec2 px;
 vec3 v(float x, float y) { return texture2D(fraT, vU + vec2(x, y) * px).rgb; }
 void main() { vec3 a = v(0., 0.) * .125 + (v(-1., -1.) + v(1., -1.) + v(-1., 1.) + v(1., 1.)) * .125 + (v(-2., 0.) + v(2., 0.) + v(0., -2.) + v(0., 2.)) * .0625 + (v(-2., -2.) + v(2., -2.) + v(-2., 2.) + v(2., 2.)) * .03125; gl_FragColor = vec4(a, 1.); }`
    );
export const glodOpp = () =>
    new Ledd(
        { fraT: { value: null }, px: { value: new T.Vector2() }, mye: { value: 1 } },
        `uniform sampler2D fraT; uniform vec2 px; uniform float mye;
 vec3 v(float x, float y) { return texture2D(fraT, vU + vec2(x, y) * px).rgb; }
 void main() { gl_FragColor = vec4((v(0., 0.) * 4. + (v(-1., 0.) + v(1., 0.) + v(0., -1.) + v(0., 1.)) * 2. + v(-1., -1.) + v(1., -1.) + v(-1., 1.) + v(1., 1.)) / 16. * mye, 1.); }`,
        { blending: T.AdditiveBlending, transparent: true, premultipliedAlpha: true }
    );

/** Uskarpt foran og bak det du ser på. Runde lysflekker, som i en linse. */
export const linse = () =>
    new Ledd(
        {
            ...syn(),
            fraT: { value: null },
            /** Avstanden som er skarp, og hvor uskarpt resten er. */
            fokusU: { value: new T.Vector2(5, 0) },
        },
        `${DYBDE}\n${PRIKKSTOY}\n uniform sampler2D fraT; uniform vec2 fokusU; uniform vec2 tanU;
 float uklart(float z) { return clamp(abs(1. - fokusU.x / z) * 1.5 - .16, 0., 1.) * fokusU.y; }
 void main() {
  float z = dybdeVed(vU), r = uklart(z), sum = 1., v = prikkstoy(gl_FragCoord.xy) * 6.283; vec3 f = texture2D(fraT, vU).rgb; vec2 s = vec2(tanU.y / tanU.x, 1.) * .021;
  for (int i = 0; i < 28; i++) {
   float q = sqrt((float(i) + .5) / 28.), a = float(i) * 2.39996 + v; vec2 u = vU + vec2(cos(a), sin(a)) * q * s * max(r, .25 * fokusU.y);
   float zi = dybdeVed(u), ri = uklart(zi), w = zi < z - .3 ? ri : min(ri, r); w = smoothstep(q * .8, q * .8 + .2, w / max(max(r, .25 * fokusU.y), .001)) + .002;
   vec3 c = texture2D(fraT, u).rgb; w *= 1. + 2.5 * max(0., max(c.r, max(c.g, c.b)) - .9); f += c * w; sum += w;
  }
  gl_FragColor = vec4(f / sum, r);
 }`
    );

/** Setter alt sammen: stråler, glød, linse, varmedirr, farger, vignett og korn. Skriver rett til skjermen. */
export const sammen = (niva: number) =>
    new Ledd(
        {
            ...syn(),
            fraT: { value: null },
            lysT: { value: null },
            glodT: { value: null },
            linseT: { value: null },
            stoyT: felles.stoy,
            tidU: felles.tid,
            lysPx: { value: new T.Vector2() },
            /** Glød, linse, varmedirr, korn. */
            mengder: { value: new T.Vector4(1, 0, 0, 0.02) },
            /** Kontrast, metning, lysstyrke, vignett. */
            tone: { value: new T.Vector4(1, 1, 1, 0.2) },
            skyggeF: { value: new T.Vector3() },
            hoylysF: { value: new T.Vector3() },
            fokusU: { value: new T.Vector2(5, 0) },
            /** Hvor mye Ildland det er her, og hvor lyst det er. Der er himmelen mørk og rød. */
            ildU: { value: new T.Vector2() },
            gradU: felles.grad,
        },
        `${DYBDE}\n${STED}\n${PRIKKSTOY}\n${GRAD()}
 uniform sampler2D fraT, lysT, glodT, linseT, stoyT; uniform vec2 lysPx; uniform vec4 mengder, tone; uniform vec3 skyggeF, hoylysF; uniform float tidU; uniform mat4 kameraM; uniform vec2 ildU;
 void main() {
  vec2 u = vU; float z = dybdeVed(vU);
  if (mengder.z > .01) {
   // Varm luft over glørne får det som ligger bak til å skjelve.
   vec2 q = vec2(vU.x * tanU.x, vU.y * tanU.y) * 3.; float styrke = mengder.z * smoothstep(6., 40., z) * smoothstep(1500., 200., z);
   vec2 d = texture2D(stoyT, q * vec2(.5, .22) - vec2(0., tidU * .11)).rg + texture2D(stoyT, q * vec2(.9, .45) - vec2(.3, tidU * .19)).gr - 1.;
   u += d * styrke * vec2(.0036, .0052);
   if (dybdeVed(u) < z * .6) u = vU;
  }
  vec3 f = texture2D(fraT, u).rgb;
  ${
      niva > 2
          ? `// Litt skarpere, for glattingen av kantene gjør alt en tanke mykt.
  vec3 n_ = texture2D(fraT, u + vec2(0., skjermU.y)).rgb, s_ = texture2D(fraT, u - vec2(0., skjermU.y)).rgb, o_ = texture2D(fraT, u + vec2(skjermU.x, 0.)).rgb, v_ = texture2D(fraT, u - vec2(skjermU.x, 0.)).rgb;
  vec3 lav = min(f, min(min(n_, s_), min(o_, v_))), hoy = max(f, max(max(n_, s_), max(o_, v_)));
  f = clamp(f + (f * 4. - n_ - s_ - o_ - v_) * .14, lav, hoy);`
          : ''
  }
  if (mengder.y > .001) { vec4 l = texture2D(linseT, u); f = mix(f, l.rgb, smoothstep(.0, .18, l.a)); }
  // Strålene er tegnet i et mindre bilde. Ta bare med naboer som ligger like langt unna.
  vec2 g = u / lysPx - .5, fr = fract(g), b = (floor(g) + .5) * lysPx; vec4 l = vec4(0.); float sum = 1e-4;
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
   vec2 p = b + vec2(float(i), float(j)) * lysPx, w2 = mix(1. - fr, fr, vec2(float(i), float(j)));
   float w = w2.x * w2.y / (.03 + abs(min(dybdeVed(p), 900.) - min(z, 900.)) / min(z, 900.) * 6.) + 1e-5; l += texture2D(lysT, p) * w; sum += w;
  }
  l /= sum; f = f * l.a + l.rgb * (1. - .55 * clamp(f, 0., 1.));
  if (ildU.x > .01) {
   // Den lengste av naboene, ellers får greinene en lys kant mot himmelen.
   vec2 e = skjermU.xy * 1.5; float zf = max(max(z, max(dybdeVed(vU + e), dybdeVed(vU - e))), max(dybdeVed(vU + vec2(e.x, -e.y)), dybdeVed(vU + vec2(-e.x, e.y))));
   float opp = (mat3(kameraM) * normalize(sted(vU, 1.))).y;
   f = mix(f, f * vec3(.74, .47, .45) + vec3(.44, .115, .02) * ildU.y * exp(-max(opp, 0.) * 6.5), ildU.x * smoothstep(250., 4000., zf));
  }
  f += texture2D(glodT, u).rgb * mengder.x;
  // Fargene: varmt i lyset, kaldt i skyggen, og litt mer kontrast rundt midten.
  f *= tone.z; float s = dot(f, vec3(.3, .55, .15));
  f = max(mix(vec3(s), f, tone.y), 0.);
  f += skyggeF * (1. - smoothstep(0., .55, s)) + hoylysF * smoothstep(.45, 1., s);
  vec3 k = clamp(f, 0., 1.); f += (k * k * (3. - 2. * k) - k) * tone.x;
  // Det som er sterkere enn hvitt, bleker mot hvitt og ikke mot en grell farge.
  float topp = max(f.r, max(f.g, f.b)); if (topp > .9) f *= (1. - exp(-(topp - .9) / .1) * .1) / topp; f += (1. - f) * (1. - exp(-max(0., topp - 1.) * .28));
  f = grad(f, vU);
  vec2 m = (vU - .5) * vec2(1.05, 1.); f *= 1. - tone.w * smoothstep(.12, .62, dot(m, m) * 1.6);
  float korn = prikkstoy(gl_FragCoord.xy + fract(tidU * 7.) * 91.) - .5; f += korn * (mengder.w * (1. - s * .6) + .004);
  gl_FragColor = vec4(f, 1.);
 }`
    );
