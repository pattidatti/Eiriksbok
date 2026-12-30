// Det alle stoffer får i tillegg på Høy og Ultra: skygger i flere lag, lys som er sterkere enn hvitt,
// lys gjennom blader, og fin struktur i tre og stein. Alt legges inn i de vanlige skyggeleggerne.

import * as T from 'three';

type Skyggelegger = Parameters<T.Material['onBeforeCompile']>[0];

/** Det de rike skyggeleggerne deler. Grafikk og Kaskader fyller det ut. */
export const rikt = {
    /** Skyggearket, og for hvert lag: vei inn i laget, og målene på det. */
    kaskT: { value: null as T.Texture | null },
    kaskM: { value: Array.from({ length: 4 }, () => new T.Matrix4()) },
    kaskI: { value: Array.from({ length: 4 }, () => new T.Vector4(0.02, 0.0002, 400, 0.02)) },
    /** Hvor mørk skyggen er. Lysere om natta, så monstrene synes under trærne. */
    skyggeM: { value: 1 },
    /** Bildet og dybden av alt som er tett, tatt før vann, ild og røyk tegnes. */
    bildeT: { value: null as T.Texture | null },
    dybdeT: { value: null as T.Texture | null },
    /** Én delt på bredde og høyde i piksler, og de to tallene som gjør dybde til meter. */
    skjerm: { value: new T.Vector4(1, 1, 0.25, 16000) },
    /** Fra kameraet til skjermen og tilbake. */
    proj: { value: new T.Matrix4() },
    projInv: { value: new T.Matrix4() },
};
export const PRIKKSTOY =
    'float prikkstoy(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }';

/** Leser dybden som er tatt vare på, i meter rett fram fra kameraet. */
export const DYBDE = `uniform sampler2D dybdeT; uniform vec4 skjermU;
 float dybdeVed(vec2 uv) { float z = texture2D(dybdeT, uv).r; return skjermU.z * skjermU.w / max(skjermU.w - z * (skjermU.w - skjermU.z), 1e-6); }`;
export const dybdeverdier = () => ({ dybdeT: rikt.dybdeT, skjermU: rikt.skjerm });
/** Røyk og ild som når ned i bakken, løser seg opp der i stedet for å bli kuttet av. */
export const mykKant = (niva: number) =>
    niva > 1
        ? `${DYBDE}\n float mykKant(float dyp, float bredde) { return clamp((dybdeVed(gl_FragCoord.xy * skjermU.xy) - dyp) / bredde, 0., 1.); }\n`
        : 'float mykKant(float dyp, float bredde) { return 1.; }\n';

/** Hvor mange lag skyggen har. */
export const KASKADER = (niva: number) => (niva > 2 ? 4 : 3);
/** Hvor mange steder i arket hver piksel ser etter skygge. */
const OPPSLAG = (niva: number) => (niva > 3 ? 20 : niva > 2 ? 14 : 9);
/** Så mange av dem ligger ytterst i ringen og leses først. */
const YTRE = (niva: number) => (niva > 3 ? 6 : niva > 2 ? 5 : 4);
/**
 * Slår opp i skyggearket. `kaskT` sammenligner dybder i maskinvaren, så hvert oppslag er mykt.
 * På Ultra måles det først hvor langt over det som skygger, er. Da blir skyggen skarp ved foten av
 * et tre og myk under krona.
 */
export const skyggeoppslag = (niva: number, arket: string) => `
 #define KASK ${KASKADER(niva)}
 uniform highp sampler2DShadow kaskT; uniform mat4 kaskM[KASK]; uniform vec4 kaskI[KASK];
 vec2 kaskHvirvel(int i, float n, float v) { float r = sqrt((float(i) + .5) / n), a = float(i) * 2.39996323 + v; return vec2(cos(a), sin(a)) * r; }
 vec2 kaskArk(int l, vec2 p) { return (clamp(p, .002, .998) + vec2(float(l & 1), float(l >> 1))) * .5; }
 float kaskEtt(int l, vec3 verden) {
  vec3 q = (kaskM[l] * vec4(verden, 1.)).xyz;
  return texture(kaskT, vec3(kaskArk(l, q.xy), q.z - kaskI[l].x * 1.5 / kaskI[l].z));
 }
 /** Ett hardt oppslag i det første laget som dekker punktet. Til lysstrålene. */
 float kaskHard(vec3 verden) {
  for (int l = 0; l < KASK; l++) {
   vec3 q = (kaskM[l] * vec4(verden, 1.)).xyz; vec2 m = abs(q.xy - .5);
   if (max(m.x, m.y) < .49 && q.z < 1.) return texture(kaskT, vec3(kaskArk(l, q.xy), q.z - kaskI[l].x * 1.5 / kaskI[l].z));
  }
  return 1.;
 }
 ${
     arket
         ? `#ifdef LETTSKYGGE
 // Blader og strå er små og ligger lag på lag. Fire oppslag uten prikker holder, som på Vanlig (lettelys.ts).
 float kaskMykt(int l, vec3 q, float v) {
  float side = float(textureSize(kaskT, 0).x), z = q.z - kaskI[l].x * 2.4 / kaskI[l].z;
  vec2 p = kaskArk(l, q.xy), f = fract(p * side + .5), v1 = 2. - f, v2 = 1. + f; p -= f / side;
  vec2 a = p + (1. / v1 - 1.) / side, b = p + (1. + f / v2) / side;
  return (v1.x * v1.y * texture(kaskT, vec3(a, z)) + v2.x * v1.y * texture(kaskT, vec3(b.x, a.y, z)) + v1.x * v2.y * texture(kaskT, vec3(a.x, b.y, z)) + v2.x * v2.y * texture(kaskT, vec3(b, z))) / 9.;
 }
 #else
 float kaskMykt(int l, vec3 q, float v) {
  vec4 inf = kaskI[l]; float minst = .035 + inf.x * 1.15, rad = minst, kant = inf.x * 1.6 / inf.z;
  ${
      niva > 2
          ? `if (l < 3) {
   float sum = 0., n = 0., let_ = (l == 0 ? .5 : 1.1) * inf.w;
   for (int i = 0; i < 7; i++) {
    float z = unpackRGBAToDepth(texture2D(${arket}, kaskArk(l, q.xy + kaskHvirvel(i, 7., v) * let_)));
    if (z < q.z - kant) { sum += z; n += 1.; }
   }
   if (n < .5) return 1.;
   rad = clamp((q.z - sum / n) * inf.z * .042, minst, .85);
  }`
          : 'rad += .05;'
  }
  float s = 0., z = q.z - kant * (1. + rad * 1.5), r = rad * inf.w;
  // De ytterste punktene først. Er alle enige, er vi midt i lyset eller midt i skyggen, og resten er bortkastet.
  for (int i = ${OPPSLAG(niva) - YTRE(niva)}; i < ${OPPSLAG(niva)}; i++) s += texture(kaskT, vec3(kaskArk(l, q.xy + kaskHvirvel(i, ${OPPSLAG(niva)}., v) * r), z));
  if (s < .001 || s > ${YTRE(niva)}. - .001) return s / ${YTRE(niva)}.;
  for (int i = 0; i < ${OPPSLAG(niva) - YTRE(niva)}; i++) s += texture(kaskT, vec3(kaskArk(l, q.xy + kaskHvirvel(i, ${OPPSLAG(niva)}., v) * r), z));
  return s / ${OPPSLAG(niva)}.;
 }
 #endif
 float solSkygge = 1.;
 float skyggeFra(vec3 verden, vec3 n) {
  float v = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831853;
  solSkygge = 1.;
  for (int l = 0; l < KASK; l++) {
   vec3 q = (kaskM[l] * vec4(verden + n * kaskI[l].x * 1.8, 1.)).xyz; vec2 m = abs(q.xy - .5); float ut = max(m.x, m.y);
   if (ut < .49 && q.z < 1.) {
    float s = kaskMykt(l, q, v), over = smoothstep(.41, .485, ut);
    if (over > 0.) {
     float t = 1.;
     if (l + 1 < KASK) { vec3 r = (kaskM[l + 1] * vec4(verden + n * kaskI[l + 1].x * 1.8, 1.)).xyz; t = kaskMykt(l + 1, r, v); }
     s = mix(s, t, over);
    }
    return solSkygge = s;
   }
  }
  return 1.;
 }`
         : ''
 }`;

/** Bytter ut bitene i three. Kalles av settKvalitet, og settes tilbake når spillet lukkes. */
export const rikereBiter = (niva: number) => {
    const C = T.ShaderChunk;
    // Punktet i verden følger med til hver piksel, så skyggen kan slås opp i riktig lag der.
    C.shadowmap_vertex = C.shadowmap_vertex.replace(
        'vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;',
        'vDirectionalShadowCoord[ i ] = worldPosition;'
    );
    C.shadowmap_pars_fragment += `
uniform float skyggeM;
#ifndef SOLKANT
 #define SOLKANT 0.
#endif
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
 #ifdef USE_FOG
 ${skyggeoppslag(niva, 'directionalShadowMap[0]')}
 #else
 float solSkygge = 1.; float skyggeFra(vec3 v, vec3 n) { return 1.; }
 #endif
#else
 float solSkygge = 1.;
#endif`;
    C.lights_fragment_begin = C.lights_fragment_begin.replace(
        /\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^?]*vDirectionalShadowCoord\[ i \] \)/,
        // En flate som vender bort fra sola, får ikke noe lys derfra uansett. Da trengs ikke skyggen.
        '( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > SOLKANT ) ? mix( 1., skyggeFra( vDirectionalShadowCoord[ i ].xyz, inverseTransformDirection( geometryNormal, viewMatrix ) ), skyggeM )'
    );
    // Det som er sterkere enn hvitt, beholder styrken sin. Bare det gir glød rundt seg.
    C.tonemapping_pars_fragment += '\nfloat lysHdr = 0.;';
    C.tonemapping_fragment = `#if defined( TONE_MAPPING )
 lysHdr = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
 // Sterkt lys beholder fargen sin. Ellers blir lava hvit.
 gl_FragColor.rgb = toneMapping( gl_FragColor.rgb * min( 1., 1.5 / max( lysHdr, .001 ) ) );
#endif`;
    C.colorspace_fragment += `
#if defined( TONE_MAPPING )
 gl_FragColor.rgb *= 1. + .55 * max(0., lysHdr - 1.55);
#endif`;
};
/** Henger på det felles for alle stoffer. Verdiene er de samme objektene, så de endres bare ett sted. */
export const kobleRikt = (s: Skyggelegger) => {
    s.uniforms.kaskT = rikt.kaskT;
    s.uniforms.kaskM = rikt.kaskM;
    s.uniforms.kaskI = rikt.kaskI;
    s.uniforms.skyggeM = rikt.skyggeM;
};

/** Sola skinner gjennom blader og strå når du ser mot den. */
export const kobleBaklys = (s: Skyggelegger, styrke: number) => {
    s.fragmentShader = s.fragmentShader.replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
 #if NUM_DIR_LIGHTS > 0
 {
  float motS = clamp(dot(normalize(vSyn), solRetning), 0., 1.), gj = (motS * motS * motS * .55 + pow(motS, 9.) * 1.1) * ${styrke.toFixed(2)};
  vec3 blad = diffuseColor.rgb * vec3(1.2, 1.28, .5) + diffuseColor.rgb * diffuseColor.g * vec3(1.6, 1.5, .2);
  reflectedLight.directDiffuse += directionalLights[0].color * skyskygge() * (.18 + .82 * solSkygge) * blad * gj * .5;
 }
 #endif`
    );
};

/** Skriver i bildet hvor mye krokene får gjøre dette mørkere. Tynne strå og løse blader tåler lite. */
/**
 * Bakken helt nær deg: strå på kryss og tvers i gresset og korn i jord og sand. Setter inn i skyggeleggeren
 * til bakken, der `mark` er fargen og `ujevn` er høyden.
 */
export const BAKKEKORN = (niva: number) =>
    niva > 1
        ? `float naerK = smoothstep(17., 4., langt);
 if (naerK > 0.) {
  vec2 w = vVerden.xz;
  float s1 = texture2D(stoyT, vec2(w.x * .88 + w.y * .47, w.y * .62 - w.x * .33) * 1.7).b, s2 = texture2D(stoyT, vec2(w.x * .56 - w.y * .83, w.x * .58 + w.y * .39) * 2.1 + .4).b;
  float straa = s1 * .55 + s2 * .45, korn = texture2D(stoyT, w * 2.3).g;
  mark *= mix(1., .87 + .22 * smoothstep(.2, .8, straa) + .14 * (korn - .5), naerK);
  ujevn += (straa * .009 + korn * .004) * naerK;
 }`
        : '';
/** Bølgene vinden lager i sand, og sandkorn som skinner litt. `f` er den ferdige fargen på bakken. */
export const SANDKORN = (niva: number) =>
    niva > 1
        ? `if (naerK * sandM > .01) {
  vec2 w = vVerden.xz; float g1 = texture2D(stoyT, w * .11).r, k1 = texture2D(stoyT, w * 3.1).b, k2 = texture2D(stoyT, w * 5.3 + .3).g;
  float bolge = sin((w.x * .8 + w.y * .6) * 17. + g1 * 26.) * .5 + .5; bolge = bolge * bolge * smoothstep(.35, .6, g1);
  f *= 1. + naerK * sandM * ((k1 - .5) * .2 + (k2 - .5) * .12 + bolge * .1);
  ujevn += naerK * sandM * (bolge * .012 + k1 * .003);
 }`
        : '';
export const kobleKroker = (s: Skyggelegger, mye: number) => {
    s.fragmentShader = s.fragmentShader.replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>\n gl_FragColor.a = ${mye.toFixed(2)};`
    );
};
