// Bakken og vannet. Nær eleven er bitene små og fine, langt borte store og grove,
// så fjellene kan ses fra byen uten at en Chromebook må tegne hele verden.

import * as T from 'three';
import {
    BYRADIUS,
    FINRUTE,
    elvVed,
    hoyde,
    landIPunkt,
    linjene,
    veiVed,
    type Naer,
} from '../regler/kart';
import { tjernVed } from '../regler/former';
import { tetthet } from '../regler/natur';
import { bland, jevn, klem, rutetall, stoy } from '../regler/tall';
import { felles, kobleDis } from './bygg';
import { EMNE, emneT } from './emner';
import { S as STIL, stilfarge, tall } from './stil';
import { Fosser } from './foss';

/** Så mange ruter er det langs siden av en bit. Færre på svake maskiner. */
let N = 32,
    MINST = N * FINRUTE,
    STORST = MINST * 128;
const ROT = 2;
const c = (h: string) => {
    const f = new T.Color(h);
    return [f.r, f.g, f.b] as const;
};
type RGB = readonly [number, number, number];
/** Marka i hver landsdel: vanlig, lys og mørk. Så fargen på berget der. */
const MARK: Record<(typeof REKKE)[number], [RGB, RGB, RGB, RGB]> = {
    dal: [c('#6ba348'), c('#97bd56'), c('#4b8744'), c('#a39bab')],
    skog: [c('#447c46'), c('#658f47'), c('#2f6245'), c('#8b8a9c')],
    kyst: [c('#84ac5a'), c('#b3c072'), c('#67985c'), c('#c0a99a')],
    fjell: [c('#7f9c62'), c('#a0a874'), c('#5f8860'), c('#8b86a4')],
    ild: [c('#7a474b'), c('#a05a48'), c('#533a48'), c('#6b4d54')],
    taake: [c('#7f70b4'), c('#9f8ccb'), c('#584c93'), c('#6d5fa0')],
};
if (STIL.v)
    for (const k in MARK)
        MARK[k as keyof typeof MARK] = STIL.v.mark[k as keyof typeof MARK].map(c) as unknown as [
            RGB,
            RGB,
            RGB,
            RGB,
        ];
const FARGE = {
    sno: c('#eef1ff'),
    sand: c('#efdca2'),
    vei: c('#c99f69'),
    by: c('#cbb793'),
    bunn: c('#4a8088'),
    tjern: c('#3c9db4'),
    glod: c('#ff7a3a'),
    barn: c('#8a6a3c'),
    mose: c('#8aa848'),
    skog: {
        dal: c('#4d7f3a'),
        skog: c('#23553c'),
        fjell: c('#2a5a41'),
        kyst: c('#5d8a45'),
        ild: c('#3a2a32'),
        taake: c('#6a5bb0'),
    },
};
if (STIL.v) {
    const { grunn: g, skog } = STIL.v;
    for (const k in g) FARGE[k as keyof typeof g] = c(g[k as keyof typeof g]!);
    for (const k in skog) FARGE.skog[k as keyof typeof skog] = c(skog[k as keyof typeof skog]!);
    FARGE.bunn = c(stilfarge('#4a7078'));
    FARGE.tjern = c(stilfarge('#3f7a86'));
}
/** Fargene på blomstene. Samme sted gir samme farge i gresset og på bakken langt unna. */
export const BLOMST = ['#fff6f2', '#ffcf55', '#c9a4ff', '#ff8fa8', '#8fc4ff', '#ff7a5a']
    .map((f) => stilfarge(f))
    .map(c);
export const blomsterfelt = (x: number, z: number) => stoy(x / 17 + 90, z / 17);
export const blomstefarge = (x: number, z: number, eng: number, n: number) =>
    Math.floor(rutetall(Math.floor(x / 26 + eng), Math.floor(z / 26), 4 + n) * 6);
const REKKE = ['dal', 'skog', 'kyst', 'fjell', 'ild', 'taake'] as const;
const w = new Float32Array(6),
    v: Naer = { d: 0, h: 0, bred: 0 },
    e: Naer = { d: 0, h: 0, bred: 0 };
/** Hva bakken er laget av i ett punkt. Skyggeleggeren blander det med støy, så overgangene blir skarpe og malte. */
const tj = { d: 0, y: 0 };
const G = { r: 0, g: 0, b: 0, br: 0, bg: 0, bb: 0, berg: 0, sno: 0, sand: 0, vei: 0, glo: 0 };
/** `steg` er meter mellom punktene. I de grove bitene langt borte ville små flekker blitt til utsmurte striper.
 *  `stup` er den bratteste flata som møtes i punktet. Da følger berget ikke kantene på trekantene. */
const grunn = (
    x: number,
    z: number,
    h: number,
    bratt: number,
    skog: number,
    steg = 0,
    stup = bratt
) => {
    const fjernt = steg > 11;
    landIPunkt(x, z, w);
    let r = 0,
        g = 0,
        b = 0,
        s = 0;
    G.br = G.bg = G.bb = 0;
    const n = fjernt
        ? stoy(x / 240, z / 240) * 0.75
        : stoy(x / 58, z / 58) * 0.62 + stoy(x / 15, z / 15) * 0.38;
    for (let l = 0; l < 6; l++) {
        const k = w[l];
        if (k < 0.02) continue;
        const [a, lys, mork, berg] = MARK[REKKE[l]],
            t = Math.min(1, Math.abs(n) * (STIL.v ? 2.3 : 1.25)),
            q = n > 0 ? lys : mork;
        r += k * bland(a[0], q[0], t);
        g += k * bland(a[1], q[1], t);
        b += k * bland(a[2], q[2], t);
        G.br += k * berg[0];
        G.bg += k * berg[1];
        G.bb += k * berg[2];
        s += k;
        if (skog > 0) {
            const f = FARGE.skog[REKKE[l]];
            r = bland(r, f[0] * s, skog * k);
            g = bland(g, f[1] * s, skog * k);
            b = bland(b, f[2] * s, skog * k);
        }
    }
    if (s > 0.02) {
        r /= s;
        g /= s;
        b /= s;
        G.br /= s;
        G.bg /= s;
        G.bb /= s;
    } else {
        [r, g, b] = FARGE.sand;
        [G.br, G.bg, G.bb] = MARK.kyst[3];
    }
    const mot = (f: RGB, t: number) => {
        r = bland(r, f[0], t);
        g = bland(g, f[1], t);
        b = bland(b, f[2], t);
    };
    if (w[1] > 0.3 && !fjernt) {
        // Skogbunnen: brune felt med barnåler og lyse felt med mose.
        const q = stoy(x / 23, z / 23 + 40);
        mot(FARGE.barn, w[1] * jevn(q, 0.02, 0.42) * 0.62);
        mot(FARGE.mose, w[1] * jevn(-q, 0.08, 0.5) * 0.55);
    }
    if (w[0] + w[2] > 0.5 && h > 2 && !fjernt) {
        // Blomsterengene synes som farge på lang avstand.
        const q = blomsterfelt(x, z);
        if (q > 0.24) {
            const f = BLOMST[blomstefarge(x, z, stoy(x / 21, z / 21), 0)];
            // Nær deg står blomstene der selv. En sterk farge på bakken ser bare ut som gjørme eller tåke.
            mot(
                f,
                jevn(q, 0.24, 0.42) *
                    bland(0.045, 0.19, jevn(steg, 2.5, 10)) *
                    jevn(-bratt, -0.7, -0.4)
            );
        }
    }
    G.glo = klem(w[4] * 1.3 - 0.3, 0, 1);
    const fjell = w[3];
    G.berg = jevn(stup * 0.75 + bratt * 0.25, 0.6, 1.08);
    if (fjell > 0.1) G.berg = Math.max(G.berg, jevn(h + n * 40, 105, 210) * fjell * 0.9);
    if (w[4] > 0.3) G.berg = Math.max(G.berg, (0.3 + 0.5 * jevn(h, 60, 200)) * w[4]);
    G.sno = fjell > 0.1 ? jevn(h + n * 60 - bratt * 80, 185, 275) * jevn(fjell, 0.1, 0.4) : 0;
    if (w[4] > 0.5) mot(FARGE.glod, jevn(h, 560, 610) * jevn(-n, -0.2, 0.5) * 0.6);
    G.sand = jevn(-h, -3.4 - n, -1.2) * (1 - w[4] * 0.7);
    mot(FARGE.bunn, jevn(-h, 0.4, 6));
    elvVed(x, z, e);
    tjernVed(x, z, tj);
    if (tj.d < 4 && !fjernt) {
        G.sand = Math.max(G.sand, jevn(-tj.d, -2.2 - n * 1.4, -0.3) * 0.9 * jevn(tj.d, -5, -1.5));
        mot(FARGE.tjern, jevn(-tj.d, 0.2, 4));
    }
    if (e.d < 16)
        G.sand = Math.max(G.sand, jevn(-e.d, -e.bred - 3.8 - n * 1.6, -e.bred - 0.6) * 0.9);
    veiVed(x, z, v);
    // Sand blir ikke liggende i en fjellvegg.
    G.sand *= 1 - jevn(stup, 0.55, 1);
    G.vei = 0;
    if (v.d < 8)
        G.vei = v.bred < 2 ? jevn(-v.d, -2.6 - n * 0.7, -1) : jevn(-v.d, -4.2 - n * 1.3, -1.9);
    const by = Math.hypot(x, z);
    if (by < BYRADIUS + 10)
        mot(FARGE.by, jevn(-by, -BYRADIUS + 10 + n * 14, -BYRADIUS + 26 + n * 14) * 0.9);
    G.r = r;
    G.g = g;
    G.b = b;
};
/** Den ferdige fargen på bakken. Brukes av gresset og kartet. */
export function bakkefarge(x: number, z: number, h: number, bratt: number, ut: number[]) {
    grunn(x, z, h, bratt, 0);
    let { r, g, b } = G;
    const mot = (fr: number, fg: number, fb: number, t: number) => {
        r = bland(r, fr, t);
        g = bland(g, fg, t);
        b = bland(b, fb, t);
    };
    mot(G.br, G.bg, G.bb, G.berg);
    mot(...FARGE.sno, G.sno);
    mot(...FARGE.sand, G.sand);
    mot(...FARGE.vei, G.vei * 0.92);
    ut[0] = r;
    ut[1] = g;
    ut[2] = b;
}

/** Langt borte er bakken for grov til elva og veiene. Da tegnes de litt nærmere enn de er, så de ikke graves ned. */
const FRAM = `#include <project_vertex>
 gl_Position = projectionMatrix * vec4(mvPosition.xyz * (1. - .05 * smoothstep(220., 1400., length(mvPosition.xyz))), 1.);`;
/* ---------- veiene sett langveisfra ---------- */
const veistoff = () => {
    const m = new T.MeshLambertMaterial({
        color: STIL.v?.grunn.vei ?? '#c9ab84',
        transparent: true,
        depthWrite: false,
    });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.vertexShader =
            'attribute float side; varying float vSide;\n' +
            s.vertexShader
                .replace('#include <begin_vertex>', '#include <begin_vertex>\n vSide = side;')
                .replace('#include <project_vertex>', FRAM);
        s.fragmentShader =
            'varying float vSide;\n' +
            s.fragmentShader.replace(
                '#include <color_fragment>',
                'diffuseColor.a = smoothstep(300., 620., length(vSyn)) * smoothstep(1., .35, abs(vSide)) * .85;'
            );
    };
    m.customProgramCacheKey = () => 'taake-vei';
    return m;
};
const fjerneVeier = () => {
    const p: number[] = [],
        n: number[] = [],
        sd: number[] = [],
        ix: number[] = [];
    for (const v of linjene().veier) {
        if (v.bred[0] < 2) continue;
        const siste = v.x.length - 1;
        for (let i = 0; ; i = Math.min(siste, i + 3)) {
            const a = Math.max(0, i - 1),
                b = Math.min(siste, i + 1),
                dx = v.x[b] - v.x[a],
                dz = v.z[b] - v.z[a],
                l = Math.hypot(dx, dz) || 1,
                q = p.length / 3;
            for (const t of [-1, 0, 1]) {
                p.push(v.x[i] - (dz / l) * t * 7, v.h[i] + 0.5, v.z[i] + (dx / l) * t * 7);
                n.push(0, 1, 0);
                sd.push(t);
            }
            if (i === siste) break;
            ix.push(q, q + 1, q + 3, q + 1, q + 4, q + 3, q + 1, q + 2, q + 4, q + 2, q + 5, q + 4);
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('side', new T.Float32BufferAttribute(sd, 1));
    g.setIndex(ix);
    const m = new T.Mesh(g, veistoff());
    m.frustumCulled = false;
    m.renderOrder = 0.5;
    return m;
};

/* ---------- vannet ---------- */
/**
 * Vannet speiler himmelen når du ser langs det, og er klart når du ser rett ned.
 * Skummet kommer i belter inn mot land. Elva har et eget mønster som renner nedover.
 */
/** Fargen på grunt, middels og dypt vann. Dempet og mørkt i de røffe stilene. */
const VANNF = () => {
    const std: RGB[] = [
        [0.13, 0.74, 0.64],
        [0.02, 0.43, 0.56],
        [0.01, 0.15, 0.36],
    ];
    if (STIL.v) {
        const m = c(STIL.v.stemning[5].topp);
        std[0] = [m[0] * 0.55 + 0.05, m[1] * 0.6 + 0.07, m[2] * 0.5 + 0.05];
        std[1] = [m[0] * 0.24, m[1] * 0.34, m[2] * 0.32];
        std[2] = [m[0] * 0.09, m[1] * 0.14, m[2] * 0.17];
    }
    return std.map((q) => `vec3(${q.map((x) => x.toFixed(3)).join(',')})`);
};
const vannstoff = (elv: boolean) => {
    const m = new T.MeshLambertMaterial({ transparent: true, depthWrite: false });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.tidU = felles.tid;
        s.uniforms.himT = felles.himmelTopp;
        s.uniforms.himD = felles.himmelDis;
        s.vertexShader =
            `attribute float dyp; ${elv ? 'attribute vec3 lop; varying vec3 vLop;' : ''} varying float vDyp; varying vec2 vXZ; uniform float tidU;\n` +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
 vDyp = dyp; vec4 vPos = modelMatrix * vec4(position, 1.); vXZ = vPos.xz;
 ${elv ? 'vLop = lop;' : 'float bolge = clamp(dyp * .25, 0., 1.) * smoothstep(85., 40., length(vPos.xz - cameraPosition.xz)); transformed.y += bolge * (.13 * sin(vXZ.x * .21 + tidU * 1.1) + .1 * sin(vXZ.y * .27 - tidU * .9 + vXZ.x * .06));'}`
            );
        if (elv) s.vertexShader = s.vertexShader.replace('#include <project_vertex>', FRAM);
        s.fragmentShader =
            `${elv ? 'varying vec3 vLop;' : ''} varying float vDyp; varying vec2 vXZ; uniform float tidU; uniform vec3 himT, himD; float skum = 0.; vec3 vannN;\n` +
            s.fragmentShader
                .replace(
                    '#include <color_fragment>',
                    `${
                        elv
                            ? `vec2 vUv2 = vec2(vLop.x, vLop.y - tidU * 2.6);
 vec4 v1 = texture2D(stoyT, vUv2 * vec2(.062, .021)), v2 = texture2D(stoyT, vUv2.yx * vec2(.043, .13) + vec2(tidU * .02, 0.));`
                            : `// Langt ute brukes et mye større mønster. Ellers ser havet rutete ut fra fjellet.
 float ls = length(vSyn), borte = step(380., ls), mykt = clamp(abs(ls - 380.) / 200., 0., 1.);
 vec4 v1 = texture2D(stoyT, vXZ * mix(.019, .0029, borte) + vec2(tidU * .006, tidU * .004)), v2 = texture2D(stoyT, vXZ.yx * mix(.043, .0079, borte) - vec2(tidU * .009, -tidU * .006));`
                    }
 float fjernt = smoothstep(1100., 90., length(vSyn));
 vec2 kr = (v1.ra + v2.ar - 1.) * (.12 + .88 * fjernt)${elv ? '' : ' * mykt'};
 vannN = normalize(vec3(kr.x * .42, 1., kr.y * .42));
 float strand = vDyp + kr.x * .5;
 vec3 vannF = mix(mix(${VANNF()[0]}, ${VANNF()[1]}, smoothstep(.2, 2.6, vDyp)), ${VANNF()[2]}, smoothstep(2., 9., vDyp));
 // Blondemønsteret i skummet følger cellene i støyen.
 float blonde = 1. - smoothstep(.02, .3, texture2D(stoyT, ${elv ? 'vUv2 * vec2(.2, .075) + kr * .06' : 'vXZ * .085 + kr * .05'}).b);
 ${
     elv
         ? `skum = blonde * (.1 * smoothstep(.45, .6, v2.r) + vLop.z * 1.3) + smoothstep(.55, .75, v1.r) * vLop.z * 1.2 + smoothstep(.5, .16, strand) * .55;`
         : `float fase = fract(strand * .42 + tidU * .085 + kr.y * .2);
 skum = smoothstep(.5, .12, strand) + smoothstep(.55, .93, fase) * smoothstep(1., .95, fase) * smoothstep(3.4, .5, strand) * (.25 + .75 * blonde);`
 }
 skum = clamp(skum, 0., 1.)${elv ? '' : ' * (.25 + .75 * fjernt)'};
 diffuseColor.rgb = mix(vannF, vec3(.93, .98, 1.), skum);
 diffuseColor.a = max(mix(.34, .95, smoothstep(.05, 3., vDyp)) + .06 * smoothstep(5., 7.5, vDyp), skum * .92);`
                )
                .replace(
                    '#include <normal_fragment_begin>',
                    'vec3 normal = normalize(mat3(viewMatrix) * vannN); vec3 nonPerturbedNormal = normal;'
                )
                .replace(
                    '#include <fog_fragment>',
                    `{
  vec3 synR = normalize(vSyn), bort = reflect(synR, vannN); bort.y = abs(bort.y) + .02;
  float fr = (.05 + .9 * pow(1. - max(dot(-synR, vannN), 0.), 4.)) * (1. - skum);
  vec3 him = mix(himD, himT, smoothstep(0., .5, bort.y));
  float mot = max(dot(normalize(bort), solRetning), 0.);
  him = mix(him, disSol, pow(mot, 7.) * .5);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, him, min(fr, .86));
  float glitter = pow(mot, 220.) * skyskygge() * (1. - skum);
  gl_FragColor.rgb += disSol * glitter * 1.1;
  gl_FragColor.a = clamp(max(gl_FragColor.a, fr) + glitter, 0., 1.);
 }
 #include <fog_fragment>`
                );
    };
    m.customProgramCacheKey = () => 'taake-vann' + elv;
    return m;
};

/* ---------- bakken ---------- */
/** I de røffe stilene får bakken strå, jord, småstein og berg fra teksturene i emner.ts. */
const ROFF_TOPP =
        'precision highp sampler2DArray; uniform sampler2DArray emneT; vec3 emN = vec3(0.);\n',
    ROFF_HOY = () => `{
  float nE = smoothstep(110., 18., langt), mE = smoothstep(420., 60., langt); vec2 wu = vVerden.xz;
  vec2 ex = dFdx(vSyn.xz), ey = dFdy(vSyn.xz);
  // To størrelser oppå hverandre, dreid, så ingen ser at mønsteret går igjen.
  vec2 wv = vec2(wu.x * .8 - wu.y * .6, wu.x * .6 + wu.y * .8);
  vec4 g1 = texture(emneT, vec3(wu * .27, ${EMNE.mark}.)), g2 = texture(emneT, vec3(wv * .083, ${EMNE.mark}.)), j1 = texture(emneT, vec3(wv * .3, ${EMNE.jord}.));
  float bar = smoothstep(.5, .74, grov.g * .5 + mid.r * .5 + (j1.g - g1.g) * .5) * .75, jordM = max(max(veiM, bar * (1. - bergM) * (1. - snoM)), sandM * .5);
  vec4 gE = mix(g1, j1, jordM); float gL = mix(.3 + g1.r * 1.35, .34 + j1.r * 1.3, jordM);
  f = mix(f, f * vec3(.86, .7, .52), bar * (1. - veiM) * (1. - bergM) * (1. - snoM) * (1. - sandM) * mE);
  float flat1 = (1. - bergM) * (1. - snoM);
  f *= mix(1., gL * mix(1., .55 + g2.r * .85, .6), flat1 * max(nE, .35 * mE));
  emN.xz += (gE.ba * 2. - 1.) * nE * flat1 * .85;
  if (bergM > .02) {
   // Like store sprekker på skjermen enten berget er nært eller en mil unna: to størrelser som glir over i hverandre.
   vec2 sd = side, dx = sx, dy = sy;
   dx *= 1. + 4. * borteE; dy *= 1. + 4. * borteE; sd += (vec2(grov.g + stort, grov.r + lag) - 1.) * 110. * borteE;
   float nb = clamp(log2(max(langt, 1.) / 16.), 0., 8.), b0 = exp2(-floor(nb)), bt = smoothstep(.25, .75, fract(nb));
   vec2 k0 = vec2(.1) * b0, k1 = k0 * .5; 
   vec4 b1 = mix(textureGrad(emneT, vec3(sd * k0, ${EMNE.berg}.), dx * k0, dy * k0), textureGrad(emneT, vec3(sd * k1, ${EMNE.berg}.), dx * k1, dy * k1), bt);
   vec2 k2 = k1 * .37; vec4 b2 = textureGrad(emneT, vec3((sd.yx + sd * .3) * k2 + .3, ${EMNE.stein}.), dx.yx * k2, dy.yx * k2);
   vec3 rein = vBerg.rgb * (.3 + b1.r * 1.25) * (.45 + b2.r * 1.05);
   f = mix(f, rein * (.62 + .5 * lag), bergM * (1. - snoM) * .86);
   // Snøen slipper taket der berget stikker fram.
   float snaut = smoothstep(.6, .74, b1.g * .55 + b2.g * .3 + (1. - vOpp.y) * .8 + (stort - .5) * .5) * smoothstep(.9, .74, vOpp.y);
   f = mix(f, rein * .9, snoM * snaut * .9); f *= 1. - snoM * (1. - snaut) * .3 * (1. - b1.r);
   vec2 bN = (b1.ba * 2. - 1.) * bergM * (1. - snoM * (1. - snaut) * .6) * 1.15 * (1. - .8 * borteE);
   emN += vOpp.y > .8 ? vec3(bN.x, 0., bN.y) : abs(vOpp.x) > abs(vOpp.z) ? vec3(0., bN.y, bN.x) : vec3(bN.x, bN.y, 0.);
  }
  vaatt = max(vaatt, ${tall((STIL.v?.slitt.glans ?? 0) * 0.35)} * bergM * (1. - snoM) * mE * smoothstep(.4, .7, bs.r));
 }`,
    ROFF_LAV = () => `{
  float mE = smoothstep(130., 20., langt); float bergE = smoothstep(.42, .58, br), snoE = smoothstep(.42, .62, vSlag.y + (mid.r - .5) * .35);
  vec2 su = bergE > .5 ? side * .08 : vVerden.xz * .27; float ln = bergE > .5 ? ${EMNE.berg}. : vSlag.w + vSlag.z + (mid.r - .5) * .5 > .5 ? ${EMNE.jord}. : ${EMNE.mark}.;
  vec2 sxE = bergE > .5 ? sx * .08 : px3.xz * .27, syE = bergE > .5 ? sy * .08 : py3.xz * .27;
  vec4 g1 = textureGrad(emneT, vec3(su, ln), sxE, syE);
  f *= mix(1., .32 + g1.r * 1.32, max(mE, .3) * (1. - snoE * .8));
 }`;
/** Fargen på sand, vei og snø rett inn i skyggeleggeren, fra stilen hvis den har en. */
const JORDF = (k: 'sand' | 'vei' | 'sno', vanlig: string, lys: number) =>
    STIL.v
        ? `vec3(${c(STIL.v.grunn[k]!)
              .map((x) => (x * lys).toFixed(3))
              .join(',')})`
        : vanlig;
/** Den samme bakken for svake maskiner: to oppslag i støyen, og to til bare der det er berg. */
const LAVBAKKE = `uniform float vaatU; varying vec3 vVerden; varying vec4 vBerg; varying vec4 vSlag; varying vec3 vOpp;
 float gloM = 0.;
`,
    LAVFARGE = `float langt = length(vSyn), midt = smoothstep(500., 60., langt);
 vec4 grov = texture2D(stoyT, vVerden.xz * .0093), mid = texture2D(stoyT, vVerden.xz * .061);
 // Overgangen mellom to retninger prikkes ut, så den ikke blir en strek.
 float hakk = (mid.r - .5) * .5 + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) * .1;
 vec3 px3 = dFdx(vSyn), py3 = dFdy(vSyn); vec2 side = vVerden.xy, sx = px3.xy, sy = py3.xy;
 if (vOpp.y > .8 + hakk * .5) { side = vVerden.xz; sx = px3.xz; sy = py3.xz; } else if (abs(vOpp.x) + hakk > abs(vOpp.z)) { side = vVerden.zy; sx = px3.zy; sy = py3.zy; } side += (grov.rg - .5) * 6.;
 // Langt borte brukes et mye større mønster, ellers ser fjellet rutete ut.
 float borte = step(330., langt), mykt = clamp(abs(langt - 330.) / 90., 0., 1.);
 vec2 b1 = side * mix(vec2(.024, .011), vec2(.0037, .0016), borte), lk = mix(vec2(.0042, .047), vec2(.0011, .0117), borte), b2 = vec2(side.x, vVerden.y) * lk;
 vec2 bk = mix(vec2(.024, .011), vec2(.0037, .0016), borte), b1x = sx * bk, b1y = sy * bk, b2x = vec2(sx.x, px3.y) * lk, b2y = vec2(sy.x, py3.y) * lk;
 vec2 dFdxK = px3.xz * .0072, dFdyK = py3.xz * .0072;
 vec3 f = vColor.rgb * (.86 + .3 * mid.r * midt + .15 * (1. - midt) + (grov.a - .5) * .3 + (mid.g - .5) * .16 * midt);
 f = mix(f, f * vec3(1.2, 1.04, .8), smoothstep(.52, .8, grov.r) * .7);
 // Skogen langt borte: kroner som er lyse mot sola og mørke imellom.
 if (vColor.a > .03 && langt > 160.) {
  vec2 tp = vVerden.xz * .0072 + (grov.rg - .5) * .1;
  float kr1 = textureGrad(stoyT, tp, dFdxK, dFdyK).b, kr2 = textureGrad(stoyT, tp + normalize(solRetning.xz + 1e-4) * .022, dFdxK, dFdyK).b;
  float krone = smoothstep(.04, .22, kr1 - (.8 - vColor.a) * .75), skogM = smoothstep(160., 420., langt);
  vec3 treF = f * vec3(.62, .7, .72) * (.72 + 1.15 * clamp(.42 + (kr1 - kr2) * 1.25, 0., 1.));
  f = mix(f, mix(f * 1.1, treF, krone), skogM);
 }
 float br = vSlag.x + (mid.r - .5) * .55, snoM = 0.;
 if (br > .3) {
  vec4 bs = textureGrad(stoyT, b1, b1x, b1y); float lag = textureGrad(stoyT, b2 + bs.rg * vec2(.02, .06), b2x, b2y).r;
  vec3 bergF = vBerg.rgb * (.77 + .4 * (mix(smoothstep(.32, .66, lag), lag, borte)) * mykt + (bs.r - .5) * .75 * mykt);
  bergF = mix(bergF, f * .85, smoothstep(.62, .86, vOpp.y + (bs.a - .5) * .3) * .55 * (1. - smoothstep(.2, .6, vSlag.y)));
  f = mix(mix(f, f * vec3(.78, .62, .5), .55 * midt * step(br, .5)), bergF, smoothstep(.42, .58, br));
 }
 f = mix(f, mix(${JORDF('sno', 'vec3(.64, .74, .96)', 0.76)}, ${JORDF('sno', 'vec3(.87, .91, 1.)', 1.05)}, smoothstep(.3, .62, mix(.55, mid.r, midt))), smoothstep(.42, .62, vSlag.y + (mid.r - .5) * .35));
 float sandM = smoothstep(.36, .62, vSlag.z + (mid.r - .5) * .3);
 f = mix(f, ${JORDF('sand', 'vec3(.86, .69, .4)', 1.1)} * (.88 + .2 * mid.r) * (1. - .22 * smoothstep(1.05, .35, vVerden.y + (mid.r - .5) * .5)), sandM);
 f = mix(f, ${JORDF('vei', 'vec3(.47, .33, .18)', 1.25)} * (.82 + .34 * mid.r), smoothstep(.34, .6, vSlag.w + (mid.r - .5) * .42));
 if (vBerg.a > .01) gloM = smoothstep(.16, .03, mid.b) * smoothstep(.52, .7, grov.r) * vBerg.a * midt;
 float rad = length(vVerden.xz);
 if (rad < 26.) {
  float ring = floor(rad / .82), ant = max(6., floor(ring * 5.2)), vk = (atan(vVerden.z, vVerden.x) / 6.28318 + .5) * ant + ring * .37;
  vec2 celle = vec2(fract(rad / .82), fract(vk)), fuge = min(celle, 1. - celle) * vec2(.82, 6.28318 * rad / ant);
  float hh = fract(sin(ring * 12.9 + mod(floor(vk), ant) * 78.2) * 43758.5);
  vec3 st = mix(vec3(.27, .22, .25), vec3(.56, .46, .42), hh) * mix(.45, 1., smoothstep(.02, .11, min(fuge.x, fuge.y)));
  ${STIL.v ? 'st = mix(vec3(dot(st, vec3(.3, .59, .11))), st, .35) * .62;' : ''}
  f = mix(f, st, smoothstep(26., 22., rad + mid.r * 5.) * step(.05, hh));
 }
 f = mix(vec3(dot(f, vec3(.3, .5, .2))), f, 1. + .14 * vaatU) * (1. - vaatU * vec3(.3, .22, .2));
 ${STIL.v ? ROFF_LAV() : ''}
 diffuseColor.rgb = max(f, 0.);`;
/** Maler gress, jord, berg, snø, sand og vei. Støyen avgjør hvor det ene slutter og det andre begynner. */
const bakkestoff = (hoy: boolean) => {
    const m = new T.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.tidU = felles.tid;
        s.uniforms.vaatU = felles.vaat;
        s.uniforms.emneT = emneT;
        s.vertexShader =
            'attribute vec4 berg; attribute vec4 slag; varying vec4 vBerg; varying vec4 vSlag; varying vec3 vVerden; varying vec3 vOpp;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
 vVerden = (modelMatrix * vec4(position, 1.)).xyz; vBerg = berg; vSlag = slag; vOpp = normal;`
            );
        if (!hoy) {
            s.fragmentShader =
                (STIL.v ? ROFF_TOPP : '') +
                LAVBAKKE +
                s.fragmentShader.replace('#include <color_fragment>', LAVFARGE);
            return;
        }
        s.fragmentShader =
            `${STIL.v ? ROFF_TOPP : ''}uniform float vaatU; varying vec3 vVerden; varying vec4 vBerg; varying vec4 vSlag; varying vec3 vOpp;
 float ht(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
 float gloM = 0., ujevn = 0., ujBerg = 0., ujSno = 0., ujDriv = 0., som = 1., bergM = 0., snoM = 0., vaatt = 0.;
 ` +
            s.fragmentShader
                .replace(
                    '#include <color_fragment>',
                    `float langt = length(vSyn), naert = smoothstep(75., 12., langt), midt = smoothstep(700., 90., langt), tue = smoothstep(260., 60., langt);
 vec4 grov = texture2D(stoyT, vVerden.xz * .0093), mid = texture2D(stoyT, vVerden.xz * .043), fin = vec4(.5);
 vec2 jx = dFdx(vSyn.xz) * .21, jy = dFdy(vSyn.xz) * .21;
 if (tue > 0.) fin = textureGrad(stoyT, vVerden.xz * .21 + (mid.gr - .5) * .55 * smoothstep(12., 60., langt), jx, jy);
 vec3 mark = vColor.rgb; vec2 dFdxK = jx * .0343, dFdyK = jy * .0343;
 // Gress: lyse og mørke felt, litt jord der det er tynt.
 mark *= .8 + .36 * mid.r * midt + .18 * (1. - midt) + (grov.a - .5) * .3;
 mark = mix(mark, mark * vec3(1.2, 1.04, .8), smoothstep(.52, .8, grov.r) * .7);
 // Skogen langt borte: kroner som er lyse mot sola og mørke imellom.
 if (vColor.a > .03 && langt > 160.) {
  vec2 tp = vVerden.xz * .0072 + (grov.rg - .5) * .1;
  float kr1 = textureGrad(stoyT, tp, dFdxK, dFdyK).b, kr2 = textureGrad(stoyT, tp + normalize(solRetning.xz + 1e-4) * .022, dFdxK, dFdyK).b;
  float krone = smoothstep(.04, .22, kr1 - (.8 - vColor.a) * .75), skogM = smoothstep(160., 420., langt);
  vec3 treF = mark * vec3(.62, .7, .72) * (.72 + 1.15 * clamp(.42 + (kr1 - kr2) * 1.25, 0., 1.));
  mark = mix(mark, mix(mark * 1.1, treF, krone), skogM);
 }
 mark *= 1. + (fin.g - .5) * .2 * naert;
 // Tuer og tråkk i gresset, for den som ser det ovenfra. Nær deg står stråene der selv.
 mark *= 1. + ((fin.r - .5) * .22 + (fin.g - .5) * .42 + (mid.g - .5) * .3) * tue * (1. - naert * .8);
 ujevn = fin.g * .012 * naert;
 // Berg: lag på lag i høyden, sprekker, og litt mose på det flate.
 // Overgangen mellom to retninger prikkes ut, så den ikke blir en strek.
 float hakk = (mid.r - .5) * .5 + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) * .1;
 vec3 px3 = dFdx(vSyn), py3 = dFdy(vSyn); vec2 side = vVerden.xy, sx = px3.xy, sy = py3.xy;
 if (vOpp.y > .8 + hakk * .5) { side = vVerden.xz; sx = px3.xz; sy = py3.xz; } else if (abs(vOpp.x) + hakk > abs(vOpp.z)) { side = vVerden.zy; sx = px3.zy; sy = py3.zy; }
${
    STIL.v
        ? `// Langt unna ligger teksturen i én fast retning, ellers bytter den for hver ribbe i fjellet og det blir striper.
 float borteE = smoothstep(700., 1500., langt);
 if (langt > 900. + 300. * (mid.r - .5) && vOpp.y < .8) { side = vec2(vVerden.x * .8 + vVerden.z * .6, vVerden.y); sx = vec2(px3.x * .8 + px3.z * .6, px3.y); sy = vec2(py3.x * .8 + py3.z * .6, py3.y); }`
        : ''
}
 // Der teksturen skifter retning, hopper mønsteret. Der skal det ikke bli noen kant.
 som = step(length(dFdx(side) - sx) + length(dFdy(side) - sy), .06);
 float br = vSlag.x + (mid.r - .5) * .5 * smoothstep(.5, .85, vOpp.y) + (fin.r - .5) * .3 * naert, lag = 0., skift = 0., stort = mid.r;
 vec4 bs = vec4(.5), bf = vec4(.5); vec3 bergF = vBerg.rgb;
 // De fire oppslagene her trengs bare der det faktisk er berg.
 if (br > .14) {
 vec4 bg = textureGrad(stoyT, side * vec2(.0041, .0027) + .37, sx * vec2(.0041, .0027), sy * vec2(.0041, .0027));
 vec2 vridd = side + (bg.rg - .5) * 16.; stort = mix(bg.g, mid.r, midt);
 bs = textureGrad(stoyT, vridd * vec2(.034, .0075), sx * vec2(.034, .0075), sy * vec2(.034, .0075)); bf = textureGrad(stoyT, vridd * vec2(.1, .05), sx * vec2(.1, .05), sy * vec2(.1, .05));
 // Smale hyller bortover, som om fjellet er lagt i lag.
 skift = textureGrad(stoyT, vec2(vridd.x * .0045, vVerden.y * .052 + bg.a * .22 + bs.r * .085 + bf.r * .03 * midt), vec2(sx.x * .0045, px3.y * .052), vec2(sy.x * .0045, py3.y * .052)).r;
 lag = textureGrad(stoyT, vec2(vridd.x * .0021, vVerden.y * .0135 + bg.a * .16 + bs.r * .012), vec2(sx.x * .0021, px3.y * .0135), vec2(sy.x * .0021, py3.y * .0135)).r;
 br += (bs.r - .5) * .5 * (1. - smoothstep(.5, .85, vOpp.y));
 bergM = smoothstep(.42, .58, br);
 bergF = vBerg.rgb * (.3 + .42 * lag + .34 * mix(bg.g, bs.r, .3 + .7 * midt) + .4 * bg.r + .3 * mix(.5, smoothstep(.32, .68, skift), midt)) * (1. - .1 * midt * smoothstep(.3, .05, bs.b)) * (1. + ((bf.r - .5) * .42 + (bf.g - .5) * .12) * naert);
 bergF = mix(bergF, bergF * vec3(1.13, 1.02, .87), smoothstep(.45, .8, lag));
 bergF = mix(bergF, mark * .85, smoothstep(.62, .86, vOpp.y + (bs.a - .5) * .3) * .55 * (1. - smoothstep(.2, .6, vSlag.y)));
 }
 // Helt nær: sprekker og knudrete stein, så det ikke ser ut som asfalt.
 float sprekk = 0., knudr = .5;
 if (br > .3 && naert > .01) {
  vec2 nk = vec2(.19, .12); vec4 bn = textureGrad(stoyT, side * nk, sx * nk, sy * nk);
  sprekk = smoothstep(.24, .0, bn.b) * smoothstep(.45, .62, bs.r + (bn.g - .5) * .3); knudr = bn.r;
  bergF *= 1. + naert * ((bn.r - .5) * .5 - sprekk * .22);
 }
 float kant = smoothstep(.3, .42, br) * (1. - smoothstep(.42, .5, br));
 vec3 jord = mark * vec3(.78, .62, .5);
 vec3 f = mix(mix(mark, jord, kant * .55 * midt), bergF, bergM);
 ujBerg = (smoothstep(.36, .62, skift) * .55 + bs.r * .8 + smoothstep(0., .4, bs.b) * .05) * .62 * midt + (bf.r * .2 + knudr * .1) * naert;
 // Snø: legger seg på det flate først.
 snoM = smoothstep(.42, .62, vSlag.y + (stort - .5) * mix(.6, .35, midt) + (grov.r - .5) * .3 * bergM * midt);
 if (snoM > .01) {
  // Vinden har laget lange bølger i snøen, med blått lys i søkkene.
  vec2 sp = vec2(vVerden.x * .8 + vVerden.z * .6, vVerden.z * .8 - vVerden.x * .6), sj = vec2(.013, .075);
  float driv = textureGrad(stoyT, sp * sj + grov.rg * .12, jx * sj * 4.76, jy * sj * 4.76).r * midt + .55 * (1. - midt);
  ujDriv = driv * .5 * midt;
  f = mix(f, mix(${JORDF('sno', 'vec3(.6, .71, .95)', 0.72)}, ${JORDF('sno', 'vec3(.87, .91, 1.)', 1.05)}, smoothstep(.3, .62, driv + (mid.r - .5) * .3 * midt)), snoM);
 }
 ujSno = mid.r * .25 * midt + ujDriv;
 // Sand: rillete, og våt og mørk helt nede ved vannet.
 float sandM = smoothstep(.36, .62, vSlag.z + (mid.r - .5) * .3);
 float rille = sin(vVerden.x * 2.1 + vVerden.z * 1.3 + mid.r * 9.) * .5 + .5;
 vec3 sandF = ${JORDF('sand', 'vec3(.86, .69, .4)', 1.1)} * (.88 + .16 * mid.r + .07 * rille * naert + (fin.g - .5) * .14 * naert);
 vaatt = sandM * smoothstep(1.05, .35, vVerden.y + (mid.r - .5) * .5 + .1 * sin(tidU * .7 + mid.r * 6.));
 sandF *= 1. - vaatt * vec3(.2, .24, .24);
 f = mix(f, sandF, sandM); ujevn = mix(ujevn, rille * .02 * naert, sandM); bergM *= 1. - sandM;
 // Vei: tråkket jord med småstein, og gress som eter seg inn fra sidene.
 float veiM = smoothstep(.34, .6, vSlag.w + (mid.r - .5) * .42 + (fin.g - .5) * .2 * naert);
 vec3 veiF = ${JORDF('vei', 'vec3(.47, .33, .18)', 1.25)} * (.86 + .26 * mid.r + (fin.g - .5) * .3 * naert);
 veiF = mix(veiF, vec3(.55, .48, .42), smoothstep(.62, .8, fin.r) * smoothstep(.12, .4, fin.b) * .7 * naert);
 f = mix(f, veiF, veiM); ujevn = mix(ujevn, fin.g * .03 * naert, veiM); bergM *= 1. - veiM;
 // Glødende sprekker i Ildlandet.
 if (vBerg.a > .01) { gloM = smoothstep(.16, .03, texture2D(stoyT, vVerden.xz * .021 + (grov.rg - .5) * .25).b) * smoothstep(.5, .68, grov.r + (mid.r - .5) * .4) * vBerg.a * smoothstep(1500., 200., langt); gloM *= 1. - veiM; f *= 1. - .5 * vBerg.a * smoothstep(.5, .7, grov.r); }
 // Brostein på torget.
 float rad = length(vVerden.xz);
 if (rad < 26.) {
  float ring = floor(rad / .82), ant = max(6., floor(ring * 5.2)), vk = atan(vVerden.z, vVerden.x) / 6.28318 + .5 + ht(vec2(ring, 3.));
  vec2 celle = vec2(fract(rad / .82), fract(vk * ant)); float hh = ht(vec2(ring, mod(floor(vk * ant), ant)));
  vec2 fuge = min(celle, 1. - celle) * vec2(.82, 6.28318 * rad / ant);
  float kantS = smoothstep(.02, .11, min(fuge.x, fuge.y));
  vec3 st = mix(vec3(.27, .22, .25), vec3(.56, .46, .42), hh) * mix(.45, 1., kantS) * (.88 + .24 * mid.r);
  float m = smoothstep(26., 22., rad + mid.r * 5.) * step(.05, hh);
  ${STIL.v ? 'st = mix(vec3(dot(st, vec3(.3, .59, .11))), st, .35) * .62;' : ''}
  f = mix(f, st, m * mix(.6, 1., naert)); ujevn = mix(ujevn, kantS * .05 * naert, m);
 }
 // Etter regn er bakken mørkere og sterkere i fargen, og det står vann i søkkene.
 if (vaatU > .01) {
 float flatt = smoothstep(.975, .996, vOpp.y) * (1. - snoM), pytt = smoothstep(.56, .63, mid.r + (fin.r - .5) * .08) * flatt * (.35 + .65 * max(veiM, sandM)) * midt;
 f = mix(vec3(dot(f, vec3(.3, .5, .2))), f, 1. + .14 * vaatU) * (1. - vaatU * (1. - snoM) * vec3(.3, .22, .2));
 pytt *= smoothstep(.25, .8, vaatU); f *= 1. - .3 * pytt; ujevn *= 1. - pytt; vaatt = max(vaatt, max(pytt * 1.5, vaatU * flatt * .22));
 }
 ${STIL.v ? ROFF_HOY() : ''}
 diffuseColor.rgb = max(f, 0.);`
                )
                .replace(
                    '#include <normal_fragment_begin>',
                    `#include <normal_fragment_begin>
 {
  vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
  // Bratt berg får litt av de harde flatene tilbake, så fjellene ser hogd ut.
  vec3 flat_ = normalize(cross(px, py));
  normal = normalize(mix(normal, flat_, bergM * ${STIL.v ? '.34 * smoothstep(700., 150., langt)' : '.34'}));
  float tett = smoothstep(.55, .12, max(length(dFdx(vVerden)), length(dFdy(vVerden))));
  // Taket hindrer streker der teksturen skifter retning.
  // Hvert lag for seg. Ellers blir det en svart strek der det ene går over i det andre.
  vec2 dH = tett * mix(mix(vec2(dFdx(ujevn), dFdy(ujevn)), vec2(dFdx(ujBerg), dFdy(ujBerg)) * som, bergM), vec2(dFdx(ujSno), dFdy(ujSno)), snoM), dM = .5 * vec2(length(px), length(py)); dH = clamp(dH, -dM, dM);
  vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1);
  vec3 g_ = sign(det) * (dH.x * r1 + dH.y * r2);
  normal = normalize(abs(det) * normal - g_ * 1.25);
  ${STIL.v ? 'normal = normalize(normal + mat3(viewMatrix) * emN);' : ''}
 }`
                )
                .replace(
                    '#include <envmap_fragment>',
                    `{
  // Snøen glitrer, og våt sand speiler himmelen.
  vec3 synR = normalize(vSyn);
  if (snoM * naert > .02) { float gnist = texture2D(stoyT, vVerden.xz * .9 + synR.xz * .12).g * texture2D(stoyT, vVerden.zx * 1.3 - synR.zx * .1).g;
  outgoingLight += vec3(1.) * smoothstep(.62, .75, gnist) * snoM * naert * 1.3 * smoothstep(.25, .8, reflectedLight.directDiffuse.g); }
  outgoingLight += vec3(1.9, .42, .05) * gloM * (.75 + .25 * sin(tidU * .9 + vVerden.x * .13 + vVerden.z * .09));
  float sp = pow(1. - clamp(-synR.y, 0., 1.), 3.);
  outgoingLight = mix(outgoingLight, kantU * .8, vaatt * sp * .6);
 }`
                );
        s.uniforms.kantU = felles.kantlys;
        s.fragmentShader = 'uniform vec3 kantU; uniform float tidU;\n' + s.fragmentShader;
    };
    m.customProgramCacheKey = () => 'taake-bakke' + hoy;
    return m;
};

/* ---------- bitene ---------- */
const lagDelt = () => {
    const i: number[] = [],
        n = N + 1,
        kant: number[] = [];
    for (let z = 0; z < N; z++)
        for (let x = 0; x < N; x++) {
            const a = z * n + x;
            // Samme diagonal som bakke() i kart.ts, ellers ville føttene sunket ned.
            i.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
        }
    for (let k = 0; k <= N; k++) kant.push(k);
    for (let k = 1; k <= N; k++) kant.push(k * n + N);
    for (let k = N - 1; k >= 0; k--) kant.push(N * n + k);
    for (let k = N - 1; k >= 0; k--) kant.push(k * n);
    const start = n * n;
    for (let k = 0; k < kant.length - 1; k++)
        i.push(kant[k], kant[k + 1], start + k, kant[k + 1], start + k + 1, start + k);
    // Annethvert punkt: en fjerdedel av trekantene, til biter som er nesten flate.
    const g: number[] = [];
    for (let z = 0; z < N; z += 2)
        for (let x = 0; x < N; x += 2) {
            const a = z * n + x,
                b = a + 2 * n;
            g.push(a, b, a + 2, a + 2, b, b + 2);
        }
    for (let k = 0; k < kant.length - 2; k += 2)
        g.push(kant[k], kant[k + 2], start + k, kant[k + 2], start + k + 2, start + k);
    return {
        index: new T.Uint16BufferAttribute(i, 1),
        grov: new T.Uint16BufferAttribute(g, 1),
        kant,
    };
};
let delt = lagDelt();

type Bit = { mesh: T.Mesh; vann: T.Mesh | null; dyp: boolean; brukt: number };
export class Terreng {
    private biter = new Map<string, Bit>();
    private ko: { x: number; z: number; s: number; d: number }[] = [];
    private synlige = new Set<Bit>();
    private bakkeStoff: T.MeshLambertMaterial;
    private vannStoff = vannstoff(false);
    private elv: T.Mesh;
    private vei: T.Mesh;
    private fosser: Fosser;
    private nr = 0;
    private gruppe = new T.Group();

    /** Hvor fine bitene er, og hvor store de er før skogen males rett på bakken. */
    private readonly hoy: boolean;
    private readonly finhet: number;
    private readonly skogFra: number;

    constructor(til: T.Object3D, hoy = true) {
        this.hoy = hoy;
        if (N !== (hoy ? 32 : 24)) {
            N = hoy ? 32 : 24;
            MINST = N * FINRUTE;
            STORST = MINST * 128;
            delt = lagDelt();
        }
        this.finhet = hoy ? 0.55 : 0.35;
        this.skogFra = MINST * (hoy ? 8 : 4);
        this.bakkeStoff = bakkestoff(hoy);
        this.elv = this.lagElv();
        this.vei = fjerneVeier();
        this.gruppe.add(this.elv, this.vei);
        this.fosser = new Fosser(this.gruppe, this.vannStoff, hoy);
        til.add(this.gruppe);
    }
    private lagElv() {
        const { elva } = linjene(),
            p: number[] = [],
            d: number[] = [],
            lop: number[] = [],
            ix: number[] = [],
            n = elva.x.length;
        let lengde = 0;
        for (let i = 0; i < n; i++) {
            const a = Math.max(0, i - 1),
                b = Math.min(n - 1, i + 1),
                dx = elva.x[b] - elva.x[a],
                dz = elva.z[b] - elva.z[a],
                l = Math.hypot(dx, dz) || 1,
                bred = elva.bred[i] + 1.6,
                fall = klem((elva.h[a] - elva.h[b]) / l / 0.12, 0, 1);
            if (i) lengde += Math.hypot(elva.x[i] - elva.x[i - 1], elva.z[i] - elva.z[i - 1]);
            for (let k = 0; k < 5; k++) {
                const t = (k / 2 - 1) * bred;
                p.push(elva.x[i] - (dz / l) * t, elva.h[i] - 0.35, elva.z[i] + (dx / l) * t);
                d.push([0.15, 1.2, 1.7, 1.2, 0.15][k]);
                lop.push(t, lengde, fall);
                if (i < n - 1 && k < 4) {
                    const q = i * 5 + k;
                    ix.push(q, q + 1, q + 5, q + 1, q + 6, q + 5);
                }
            }
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('dyp', new T.Float32BufferAttribute(d, 1));
        g.setAttribute('lop', new T.Float32BufferAttribute(lop, 3));
        g.setIndex(ix);
        const m = new T.Mesh(g, vannstoff(true));
        (m.material as T.Material).side = T.DoubleSide;
        m.frustumCulled = false;
        m.renderOrder = 1;
        return m;
    }
    private lag(x: number, z: number, s: number): Bit {
        const n = N + 1,
            nn = n + 2,
            d = s / N,
            antall = n * n + delt.kant.length,
            p = new Float32Array(antall * 3),
            f = new Uint8Array(antall * 4),
            bf = new Uint8Array(antall * 4),
            sl = new Uint8Array(antall * 4),
            no = new Int8Array(antall * 3),
            // Ett punkt ekstra på hver side, så lyset går jevnt over fra bit til bit.
            hs = new Float32Array(nn * nn),
            tilS = new T.Color(),
            skrivFarge = (l: Uint8Array, o: number, r: number, g: number, b: number) => {
                tilS.setRGB(r, g, b);
                l[o] = klem(tilS.r, 0, 1) * 255;
                l[o + 1] = klem(tilS.g, 0, 1) * 255;
                l[o + 2] = klem(tilS.b, 0, 1) * 255;
            },
            skog = s >= this.skogFra;
        let lav = 1e9,
            topp = -1e9;
        for (let j = 0; j < nn; j++)
            for (let i = 0; i < nn; i++) {
                const h = hoyde(x + (i - 1) * d, z + (j - 1) * d);
                hs[j * nn + i] = h;
                if (!i || !j || i > n || j > n) continue;
                lav = Math.min(lav, h);
                topp = Math.max(topp, h);
            }
        // Hvor mye bakken ville flyttet seg med annethvert punkt. Merkes det ikke, holder det.
        let feil = s > MINST ? 0 : 1e9;
        for (let j = 1; j <= n && feil < 1e9; j++)
            for (let i = 1 + (j & 1); i <= n; i += j & 1 ? 2 : 1) {
                if (!(i & 1) || !(j & 1)) {
                    const q = j * nn + i,
                        a = i & 1 ? q - nn : j & 1 ? q - 1 : q - nn + 1,
                        b = i & 1 ? q + nn : j & 1 ? q + 1 : q + nn - 1;
                    feil = Math.max(feil, Math.abs(hs[q] - (hs[a] + hs[b]) / 2));
                }
            }
        // Den bratteste av de seks trekantene som møtes i et punkt. Samme diagonal som i lagDelt().
        const en = (q: number) => Math.hypot(hs[q + 1] - hs[q], hs[q + nn] - hs[q]),
            to = (q: number) => Math.hypot(hs[q + nn + 1] - hs[q + nn], hs[q + nn + 1] - hs[q + 1]),
            stupe = (q: number) =>
                Math.max(en(q), en(q - 1), to(q - 1), en(q - nn), to(q - nn), to(q - nn - 1)) / d;
        let vei = false;
        const skjort = 2 + s * 0.05;
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const k = j * n + i,
                    q = (j + 1) * nn + i + 1,
                    h = hs[q],
                    dx = (hs[q + 1] - hs[q - 1]) / (2 * d),
                    dz = (hs[q + nn] - hs[q - nn]) / (2 * d),
                    br = Math.hypot(dx, dz),
                    l = 127 / Math.hypot(dx, 1, dz),
                    vx = x + i * d,
                    vz = z + j * d;
                p[k * 3] = i * d;
                p[k * 3 + 1] = h;
                p[k * 3 + 2] = j * d;
                no[k * 3] = -dx * l;
                no[k * 3 + 1] = l;
                no[k * 3 + 2] = -dz * l;
                const tre =
                    skog && h > 2
                        ? klem(tetthet(vx, vz, h) * 1.25, 0, 0.92) * jevn(-br, -0.9, -0.55)
                        : 0;
                // Langt borte er skråningene jevnet ut, så berget må slå inn tidligere.
                const brL = br * (1 + d * 0.004);
                grunn(
                    vx,
                    vz,
                    h,
                    brL,
                    tre * 0.75,
                    d,
                    bland(brL, stupe(q), klem(1.2 - d / 45, 0, 1))
                );
                skrivFarge(f, k * 4, G.r, G.g, G.b);
                f[k * 4 + 3] = tre * 255;
                skrivFarge(bf, k * 4, G.br, G.bg, G.bb);
                bf[k * 4 + 3] = G.glo * 255;
                sl[k * 4] = G.berg * 255;
                sl[k * 4 + 1] = G.sno * 255;
                sl[k * 4 + 2] = G.sand * 255;
                // Med store ruter ville veien blitt spredte flekker.
                sl[k * 4 + 3] = d > 11 ? 0 : G.vei * 255;
                if (d < 11 && (G.vei > 0.3 || G.sand > 0.3)) vei = true;
            }
        delt.kant.forEach((k, i) => {
            const q = n * n + i;
            p[q * 3] = p[k * 3];
            p[q * 3 + 1] = p[k * 3 + 1] - skjort;
            p[q * 3 + 2] = p[k * 3 + 2];
            f.copyWithin(q * 4, k * 4, k * 4 + 4);
            bf.copyWithin(q * 4, k * 4, k * 4 + 4);
            no.copyWithin(q * 3, k * 3, k * 3 + 3);
            sl.copyWithin(q * 4, k * 4, k * 4 + 4);
        });
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(p, 3));
        g.setAttribute('normal', new T.BufferAttribute(no, 3, true));
        g.setAttribute('color', new T.BufferAttribute(f, 4, true));
        g.setAttribute('berg', new T.BufferAttribute(bf, 4, true));
        g.setAttribute('slag', new T.BufferAttribute(sl, 4, true));
        g.setIndex(!vei && feil < s * (this.hoy ? 0.002 : 0.007) ? delt.grov : delt.index);
        g.computeBoundingSphere();
        const mesh = new T.Mesh(g, this.bakkeStoff);
        mesh.position.set(x, 0, z);
        mesh.receiveShadow = s <= MINST * 2;
        mesh.visible = false;
        // Bakken tegnes etter alt som står på den, så det skjulte ikke koster noe.
        mesh.renderOrder = 2;
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        this.gruppe.add(mesh);
        let vann: T.Mesh | null = null;
        if (lav < 0.8) {
            // Bare rutene som har vann, og grovere enn bakken.
            const vp = new Float32Array(n * n * 3),
                dyp = new Float32Array(n * n),
                ix: number[] = [],
                steg = s > MINST * 8 ? 4 : s > MINST || !this.hoy ? 2 : 1;
            for (let j = 0; j < N; j += steg)
                for (let i = 0; i < N; i += steg) {
                    let l = 1e9;
                    for (let b = 0; b <= steg; b++)
                        for (let a = 0; a <= steg; a++)
                            l = Math.min(l, p[((j + b) * n + i + a) * 3 + 1]);
                    if (l > 0.35) continue;
                    const a = j * n + i,
                        b = a + steg,
                        c = a + steg * n,
                        e = c + steg;
                    ix.push(a, c, b, b, c, e);
                }
            for (let k = 0; k < n * n; k++) {
                vp[k * 3] = p[k * 3];
                vp[k * 3 + 2] = p[k * 3 + 2];
                dyp[k] = -p[k * 3 + 1];
            }
            const vg = new T.BufferGeometry();
            vg.setAttribute('position', new T.BufferAttribute(vp, 3));
            vg.setAttribute('dyp', new T.BufferAttribute(dyp, 1));
            vg.setIndex(ix);
            vg.computeBoundingSphere();
            vann = new T.Mesh(vg, this.vannStoff);
            vann.position.set(x, 0, z);
            vann.visible = false;
            vann.matrixAutoUpdate = false;
            vann.updateMatrix();
            vann.renderOrder = 1;
            this.gruppe.add(vann);
        }
        // Helt ute på dypet synes ikke bunnen.
        return { mesh, vann, dyp: topp < -9, brukt: this.nr };
    }
    private besok(
        x: number,
        z: number,
        s: number,
        cx: number,
        cz: number,
        faktor: number
    ): boolean {
        const k = `${x},${z},${s}`,
            dx = Math.max(x - cx, 0, cx - x - s),
            dz = Math.max(z - cz, 0, cz - z - s),
            avst = Math.hypot(dx, dz),
            egen = this.biter.get(k);
        if (s > MINST && avst < s * faktor) {
            const h = s / 2,
                barn = [
                    [x, z],
                    [x + h, z],
                    [x, z + h],
                    [x + h, z + h],
                ];
            let klare = true;
            for (const [a, b] of barn)
                if (!this.biter.has(`${a},${b},${h}`)) {
                    klare = false;
                    this.ko.push({ x: a, z: b, s: h, d: avst / s });
                }
            if (klare) {
                for (const [a, b] of barn) this.besok(a, b, h, cx, cz, faktor);
                if (egen) egen.brukt = this.nr;
                return true;
            }
        }
        if (!egen) {
            this.ko.push({ x, z, s, d: -1 });
            return false;
        }
        egen.brukt = this.nr;
        this.synlige.add(egen);
        return true;
    }
    /** Velger hvilke biter som vises, og bygger nye så lenge tida rekker. Svarer med hvor mange som manglet. */
    oppdater(cx: number, cz: number, ms: number, faktor: number) {
        this.nr++;
        this.fosser.oppdater(cx, cz);
        this.ko.length = 0;
        for (const b of this.synlige) {
            b.mesh.visible = false;
            if (b.vann) b.vann.visible = false;
        }
        this.synlige.clear();
        for (let j = -ROT / 2; j < ROT / 2; j++)
            for (let i = -ROT / 2; i < ROT / 2; i++)
                this.besok(i * STORST, j * STORST, STORST, cx, cz, faktor * this.finhet);
        for (const b of this.synlige) {
            b.mesh.visible = !b.dyp;
            if (b.vann) b.vann.visible = true;
        }
        const t = performance.now();
        this.ko.sort((a, b) => a.d - b.d);
        let bygd = 0;
        for (const { x, z, s } of this.ko) {
            if (bygd && performance.now() - t > ms) break;
            const k = `${x},${z},${s}`;
            if (this.biter.has(k)) continue;
            this.biter.set(k, this.lag(x, z, s));
            bygd++;
        }
        if (this.biter.size > 520)
            for (const [k, b] of this.biter)
                if (this.nr - b.brukt > 240) {
                    this.gruppe.remove(b.mesh);
                    b.mesh.geometry.dispose();
                    if (b.vann) {
                        this.gruppe.remove(b.vann);
                        b.vann.geometry.dispose();
                    }
                    this.biter.delete(k);
                }
        // Ikke trekk fra dem vi bygde nå: under hver av dem kan det ligge finere biter.
        return this.ko.length;
    }
    dispose() {
        for (const b of this.biter.values()) {
            b.mesh.geometry.dispose();
            b.vann?.geometry.dispose();
        }
        this.elv.geometry.dispose();
        this.vei.geometry.dispose();
        (this.vei.material as T.Material).dispose();
        this.fosser.dispose();
        this.bakkeStoff.dispose();
        this.vannStoff.dispose();
    }
}
