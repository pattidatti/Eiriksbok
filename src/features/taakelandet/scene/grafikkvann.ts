// Vannet på Høy og Ultra. Du ser bunnen bryte seg gjennom krusningene, lysnettet på sanden, og fjell, trær
// og himmel speilet oppå. Bruker bildet og dybden som er tatt vare på før vannet tegnes.

import * as T from 'three';
import { felles, kobleDis, kvalitet } from './bygg';
import { DYBDE, PRIKKSTOY, rikt } from './grafikkbiter';
import { SPEIL, synsverdier } from './grafikkpass';

/** `fram` er biten som trekker elva litt nærmere kameraet langt borte. */
export const storvann = (elv: boolean, fram: string) => {
    const m = new T.MeshLambertMaterial({ transparent: true, depthWrite: false });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        Object.assign(s.uniforms, {
            tidU: felles.tid,
            himT: felles.himmelTopp,
            himD: felles.himmelDis,
            nattU: felles.natt,
            vindU: felles.vind,
            bildeT: rikt.bildeT,
            dybdeT: rikt.dybdeT,
            skjermU: rikt.skjerm,
            projU: rikt.proj,
            tanU: synsverdier.tanU,
        });
        s.vertexShader =
            `attribute float dyp; ${elv ? 'attribute vec3 lop; varying vec3 vLop;' : ''} varying float vDyp; varying vec2 vXZ; uniform float tidU;\n` +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
 vDyp = dyp; vec4 vPos = modelMatrix * vec4(position, 1.); vXZ = vPos.xz;
 ${elv ? 'vLop = lop;' : 'float bolge = clamp(dyp * .25, 0., 1.) * smoothstep(120., 50., length(vPos.xz - cameraPosition.xz)); transformed.y += bolge * (.15 * sin(vXZ.x * .21 + tidU * 1.1) + .11 * sin(vXZ.y * .27 - tidU * .9 + vXZ.x * .06));'}`
            );
        if (elv) s.vertexShader = s.vertexShader.replace('#include <project_vertex>', fram);
        s.fragmentShader =
            `#define SPEILSTEG ${kvalitet.niva > 2 ? 34 : 20}
 ${elv ? 'varying vec3 vLop;' : ''} varying float vDyp; varying vec2 vXZ; uniform float tidU, nattU, vindU; uniform vec3 himT, himD; uniform sampler2D bildeT; float skum = 0.; vec3 vannN;
 ${DYBDE}\n${SPEIL}\n${PRIKKSTOY}\n` +
            s.fragmentShader
                .replace(
                    '#include <color_fragment>',
                    `float ls = length(vSyn); vec3 synR = vSyn / ls;
 ${
     elv
         ? `vec2 vUv2 = vec2(vLop.x, vLop.y - tidU * 2.6);
 vec4 v1 = texture2D(stoyT, vUv2 * vec2(.062, .021)), v2 = texture2D(stoyT, vUv2.yx * vec2(.043, .13) + vec2(tidU * .02, 0.)), v3 = texture2D(stoyT, vUv2 * vec2(.31, .11));`
         : `float borte = step(380., ls), mykt = clamp(abs(ls - 380.) / 200., 0., 1.);
 vec4 v1 = texture2D(stoyT, vXZ * mix(.019, .0029, borte) + vec2(tidU * .006, tidU * .004)), v2 = texture2D(stoyT, vXZ.yx * mix(.043, .0079, borte) - vec2(tidU * .009, -tidU * .006)), v3 = texture2D(stoyT, vXZ * .117 + vec2(-tidU * .017, tidU * .021));`
 }
 vec4 v4 = texture2D(stoyT, ${elv ? 'vUv2.yx * vec2(.27, .62)' : 'vXZ.yx * .31 + vec2(tidU * .031, -tidU * .027)'});
 float fjernt = smoothstep(1300., 60., ls), tett4 = smoothstep(90., 6., ls);
 vec2 kr = (v1.ra + v2.ar - 1.) * (.16 + .84 * fjernt)${elv ? '' : ' * mykt'};
 // Små krusninger oppå de store, tettest nær deg og når det blåser.
 vec2 smaa = (v3.rg - .5) * .5 * smoothstep(260., 20., ls) + (v4.gr - .5) * .42 * tett4;
 vec2 hel = kr * .3 + smaa * (.16 + .2 * vindU) * ${elv ? '1.15' : '.8'};
 vannN = normalize(vec3(hel.x, 1., hel.y));
 vec2 her = gl_FragCoord.xy * skjermU.xy; float zV = -(viewMatrix * vec4(vSyn, 0.)).z, zB = dybdeVed(her);
 // Hvor mye vann du ser gjennom, og hvor dypt det er rett ned.
 float gjennom = max(0., zB - zV) * ls / zV, ned = min(gjennom * max(-synR.y, .04), max(vDyp, 0.) + .8);
 float strand = min(vDyp, ned * 1.3) + kr.x * .4;
 vec3 vannF = mix(mix(vec3(.13, .74, .64), vec3(.02, .43, .56), smoothstep(.2, 2.6, vDyp)), vec3(.008, .13, .33), smoothstep(2., 9., vDyp));
 float blonde = 1. - smoothstep(.02, ${elv ? '.17' : '.22'}, texture2D(stoyT, ${elv ? 'vUv2 * vec2(.2, .075) + kr * .06' : 'vXZ * .085 + kr * .13'}).b);
 blonde = max(blonde, (1. - smoothstep(.02, .2, texture2D(stoyT, ${elv ? 'vUv2 * vec2(.5, .2)' : 'vXZ * .23 - kr * .1 + tidU * .004'}).b)) * .6 * tett4);
 ${elv ? '' : 'blonde *= .15 + .85 * smoothstep(.4, .62, v2.g + (v1.g - .5) * .5);'}
 ${
     elv
         ? `skum = blonde * (.05 * smoothstep(.45, .6, v2.r) + vLop.z * 1.2) + smoothstep(.55, .75, v1.r) * vLop.z * 1.2 + smoothstep(.4, .08, strand) * (.12 + .5 * smoothstep(.45, .75, v3.r) + .16 * blonde);`
         : `float fase = fract(strand * .42 + tidU * .085 + kr.y * .2);
 skum = smoothstep(.4, .06, strand) * (.35 + .65 * blonde) + smoothstep(.55, .93, fase) * smoothstep(1., .95, fase) * smoothstep(3.4, .5, strand) * (.12 + .8 * blonde);`
 }
 // Skum rundt alt som stikker opp: steiner, brygger og den som bader.
 skum = max(skum, smoothstep(.34 + v3.g * .3, .04, ned) * ${elv ? '(.16 + .5 * smoothstep(.45, .75, v3.r) + .2 * blonde)' : '(.3 + .7 * blonde)'} * smoothstep(120., 40., ls));
 skum = clamp(skum, 0., 1.)${elv ? '' : ' * (.25 + .75 * fjernt)'};
 diffuseColor = vec4(mix(vannF, vec3(.93, .98, 1.), skum), 1.);`
                )
                .replace(
                    '#include <normal_fragment_begin>',
                    'vec3 normal = normalize(mat3(viewMatrix) * mix(vannN, vec3(0., 1., 0.), .4)); vec3 nonPerturbedNormal = normal;'
                )
                .replace(
                    '#include <fog_fragment>',
                    `{
  float solS = solSkygge * skyskygge(), dag = 1. - nattU * .75;
  // Bunnen, brutt av krusningene. Det som er foran vannet, skal ikke smitte inn.
  vec2 brudd = her + hel * vec2(.8, 1.1) * min(gjennom, 2.5) / max(zV, 2.) * .55; if (dybdeVed(brudd) < zV) brudd = her;
  float gj2 = max(0., dybdeVed(brudd) - zV) * ls / zV; vec3 bunn = texture2D(bildeT, brudd).rgb;
  vec3 slipp = exp(-gj2 * vec3(.62, .2, .17) * ${elv ? '1.2' : '1.'});
  // Lysnettet på bunnen, der sola når ned.
  vec2 bp = (cameraPosition + synR * (ls + gj2)).xz + solRetning.xz * gj2 * .3;
  float c1 = texture2D(stoyT, bp * .061 + vec2(tidU * .008, tidU * .005)).b, c2 = texture2D(stoyT, bp * .083 - vec2(tidU * .007, -tidU * .009)).b;
  float nett = pow(1. - clamp(min(c1, c2) * 2.1 + abs(c1 - c2) * 1.2, 0., 1.), 3.) * smoothstep(.1, .7, ned) * smoothstep(60., 20., ls);
  bunn *= 1. + nett * 1.5 * solS * dag;
  vec3 v = mix(gl_FragColor.rgb, bunn * mix(vec3(1.), vec3(.78, 1.04, 1.02), clamp(gj2, 0., 1.)), slipp * (1. - skum));
  // Speilingen: først det som er i bildet, så himmelen.
  // Sett langs flata blir selv små bølger store i speilbildet. Derfor roes de med avstanden.
  float rolig = mix(.035, .17, smoothstep(.02, .5, -synR.y)) * (.7 + .4 * vindU);
  vec3 pv = (viewMatrix * vec4(vSyn, 0.)).xyz, bortV = reflect(synR, normalize(vec3(kr.x * rolig + smaa.x * rolig * .7, 1., kr.y * rolig + smaa.y * rolig * .7))); bortV.y = abs(bortV.y) + .01; bortV = normalize(bortV);
  vec3 dV = mat3(viewMatrix) * bortV;
  float fr = (.03 + .97 * pow(1. - max(dot(-synR, vannN), 0.), 4.5)) * (1. - skum * .85); fr = min(fr, .92);
  vec3 him = mix(himD, himT, smoothstep(0., .5, bortV.y));
  float mot = max(dot(bortV, solRetning), 0.);
  him = mix(him, disSol, pow(mot, 7.) * .5);
  if (fr > .035) {
   if (dV.z < -.02) { vec2 u = paaSkjerm(pv + dV * 9000.); vec2 k = min(u, 1. - u); float i = smoothstep(0., .12, min(k.x, k.y)); if (i > 0. && dybdeVed(u) > 9000.) him = mix(him, texture2D(bildeT, u).rgb, i); }
   vec4 t = speilstraale(pv + mat3(viewMatrix) * vec3(0., .06, 0.), dV, max(.25, ls * .012), ${kvalitet.niva > 2 ? '1.24' : '1.42'}, prikkstoy(gl_FragCoord.xy));
   // Går strålen ut på siden av bildet, brukes det ytterste vi ser. Ellers ble vannet hvitt langs kanten.
   float ut = step(t.z, .5) * max(step(t.x, 0.), step(1., t.x)) * step(0., t.y);
   him = mix(him, texture2D(bildeT, clamp(t.xy, .004, .996)).rgb, max(ut * .85, t.z * mix(smoothstep(0., .07, min(t.y, 1. - t.y)), 1., ut)));
  }
  v = mix(v, min(him, vec3(1.4)), fr);
  // Sola og månen brekker i tusen små blink, sterke nok til å gløde.
  float blink = pow(mot, 190.) * .9 + pow(mot, 34.) * smoothstep(.72, .95, v4.g * .6 + v3.r * .55) * 1.6 * tett4;
  v += disSol * blink * solS * (1. - skum) * mix(2.6, .8, nattU);
  gl_FragColor = vec4(v, smoothstep(0., .07, gjennom));
 }
 #include <fog_fragment>`
                );
    };
    m.customProgramCacheKey = () => 'taake-storvann' + elv;
    return m;
};
