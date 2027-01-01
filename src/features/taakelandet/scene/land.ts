// Bakken og vannet. Nær eleven er bitene små og fine, langt borte store og grove,
// så fjellene kan ses fra byen uten at en Chromebook må tegne hele verden.

import { PLASSEN, tilBasen } from '../regler/baser';
import { FESTNINGER, rekkevidde } from '../regler/festninger';
import { NYBY, nybystein, nybytraakk } from '../regler/nyby';
import * as T from 'three';
import {
    BYRADIUS,
    FINRUTE,
    elvVed,
    hoyde,
    markI,
    linjene,
    veiVed,
    type Naer,
} from '../regler/kart';
import { tjernVed } from '../regler/former';
import { GRUVERAD, gruveVed, tilTraakk } from '../regler/gruver';
import { tetthet, traakk } from '../regler/natur';
import { OYA, oysand, stiVed, vedOya } from '../regler/oya';
import { bland, jevn, klem, rutetall, stoy } from '../regler/tall';
import { bakkenett } from './bakkenett';
import { felles, kobleDis, kvalitet } from './bygg';
import { BAKKEKORN, SANDKORN } from './grafikkbiter';
import { storvann } from './grafikkvann';
import type { MedAvstand } from './syn';
import { JORDHODE, jordbilde, jordfarge, jordmaling } from './jorder';
import { EMNE, emneT } from './emner';
import { STIL, stilfarge, tall } from './stil';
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
const MARK = Object.fromEntries(
    Object.entries(STIL.mark).map(([k, l]) => [k, l.map(c)])
) as unknown as Record<keyof typeof STIL.mark, [RGB, RGB, RGB, RGB]>;
const m_ = (h: string) => c(stilfarge(h));
const FARGE = {
    ...(Object.fromEntries(Object.entries(STIL.grunn).map(([k, h]) => [k, c(h)])) as Record<
        keyof typeof STIL.grunn,
        RGB
    >),
    bunn: m_('#4a7078'),
    tjern: m_('#3f7a86'),
    glod: c('#ff7a3a'),
    slagg: c('#3a2f36'),
    silke: c('#a79bb8'),
    modent: c('#8c8146'),
    frodig: c('#46552c'),
    rust: c('#7a5636'),
    roslyng: c('#6f5f62'),
    gull: c('#8f7c44'),
    skog: Object.fromEntries(Object.entries(STIL.skog).map(([k, h]) => [k, c(h)])) as Record<
        keyof typeof STIL.skog,
        RGB
    >,
};
const GATESTEIN = c('#a39f97');
/** Fargene på blomstene. Samme sted gir samme farge i gresset og på bakken langt unna. */
export const BLOMST = ['#fff6f2', '#ffcf55', '#c9a4ff', '#ff8fa8', '#8fc4ff', '#ff7a5a']
    .map((f) => stilfarge(f))
    .map(c);
export const blomsterfelt = (x: number, z: number) => stoy(x / 17 + 90, z / 17);
/** Der gresset får stå til det er modent: over 0.1 vasser du i det. Bakken gulner på samme sted. */
export const vassefelt = (x: number, z: number) =>
    stoy(x / 46 + 12, z / 46) + 0.3 * stoy(x / 12, z / 12 + 4);
export const blomstefarge = (x: number, z: number, eng: number, n: number) =>
    Math.floor(rutetall(Math.floor(x / 26 + eng), Math.floor(z / 26), 4 + n) * 6);
const REKKE = ['dal', 'skog', 'kyst', 'fjell', 'ild', 'taake'] as const;
const w = new Float32Array(6),
    v: Naer = { d: 0, h: 0, bred: 0 },
    e: Naer = { d: 0, h: 0, bred: 0 };
/** Hva bakken er laget av i ett punkt. Skyggeleggeren blander det med støy, så overgangene blir skarpe og malte. */
const tj = { d: 0, y: 0 };
const G = {
    r: 0,
    g: 0,
    b: 0,
    br: 0,
    bg: 0,
    bb: 0,
    berg: 0,
    sno: 0,
    sand: 0,
    vei: 0,
    glo: 0,
    kryp: 0,
};
/** `steg` er meter mellom punktene. I de grove bitene langt borte ville små flekker blitt til utsmurte striper.
 *  `stup` er den bratteste flata som møtes i punktet. Da følger berget ikke kantene på trekantene. */
const grunn = (
    x: number,
    z: number,
    h: number,
    bratt: number,
    skog: number,
    steg = 0,
    stup = bratt,
    /** Hvor tett kronetaket er over punktet, 0-1. */
    dekke = 0
) => {
    const fjernt = steg > 11;
    markI(x, z, w);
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
            t = Math.min(1, Math.abs(n) * 2.3),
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
    const skygge = jevn(dekke, 0.16, 0.62) * (1 - w[4]) * (1 - w[5] * 0.6);
    if (skygge > 0.01 && !fjernt) {
        // Skogbunnen: brune felt med løv og barnåler, og felt med mose.
        const q = stoy(x / 23, z / 23 + 40);
        mot(FARGE.barn, skygge * jevn(q, -0.12, 0.3) * 0.78);
        mot(FARGE.mose, skygge * jevn(-q, 0.02, 0.45) * 0.6);
    }
    if (skygge > 0.01) {
        // Under kronene når lite av himmellyset ned.
        const m = 1 - 0.46 * skygge;
        r *= m * 0.96;
        g *= m;
        b *= m;
    }
    if (steg < 5 && h > 2 && w[4] + w[3] < 0.5) {
        const q = traakk(x, z);
        if (q > 0) mot(FARGE.barn, q * (0.34 + 0.3 * jevn(dekke, 0.1, 0.5)));
    }
    if (w[0] + w[1] + w[2] > 0.5 && h > 2 && !fjernt && dekke < 0.5) {
        // Modne felt gulner, og i søkkene mellom dem er gresset mørkt og saftig. Da blir enga aldri en plen.
        const q = vassefelt(x, z),
            ute = 1 - jevn(dekke, 0.2, 0.5);
        mot(FARGE.modent, jevn(q, 0.04, 0.42) * 0.5 * ute);
        mot(FARGE.frodig, jevn(-q, 0.1, 0.5) * 0.42 * ute);
    }
    if (w[0] + w[2] > 0.5 && h > 2 && !fjernt && dekke < 0.4) {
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
    if (fjell > 0.2) {
        // Vidda: store felt med rustrødt, gull og røslyng der det er for høyt for skogen.
        const q = stoy(x / 84 + 20, z / 84),
            hei = jevn(fjell, 0.2, 0.6) * jevn(h, 45, 120);
        mot(FARGE.gull, hei * jevn(0.3 - Math.abs(q), 0, 0.3) * 0.5);
        mot(FARGE.rust, hei * jevn(q + n * 0.25, 0.08, 0.45) * 0.58);
        mot(FARGE.roslyng, hei * jevn(-q - n * 0.25, 0.08, 0.45) * 0.62);
    }
    G.berg = jevn(stup * 0.75 + bratt * 0.25, 0.6, 1.08);
    if (fjell > 0.1)
        G.berg = Math.max(
            G.berg,
            jevn(h + n * 40, 105, 210) * fjell * bland(0.4, 0.9, jevn(bratt, 0.25, 0.7))
        );
    if (w[4] > 0.3) G.berg = Math.max(G.berg, (0.3 + 0.5 * jevn(h, 60, 200)) * w[4]);
    G.kryp = 0;
    if (fjernt && fjell > 0.3 && h > 40) {
        // Skogen kryper oppover fjellsida i tunger, høyest der det er le.
        const q = stoy(x / 105 + 7, z / 130) + 0.45 * stoy(x / 41, z / 60 + 3);
        G.kryp =
            jevn(-h, -190 - 170 * q, -95 - 120 * q) *
            jevn(fjell, 0.3, 0.7) *
            jevn(-bratt, -1.9, -1.2);
        mot(FARGE.skog.fjell, G.kryp * 0.85);
        G.berg *= 1 - 0.95 * G.kryp;
    }
    G.sno = fjell > 0.1 ? jevn(h + n * 60 - bratt * 80, 160, 300) * jevn(fjell, 0.1, 0.4) : 0;
    if (w[4] > 0.5) mot(FARGE.glod, jevn(h, 560, 610) * jevn(-n, -0.2, 0.5) * 0.6);
    G.sand = Math.max(jevn(-h, -3.4 - n, -1.2) * (1 - w[4] * 0.7), oysand(x, z));
    mot(FARGE.bunn, jevn(-h, 0.4, 6));
    elvVed(x, z, e);
    tjernVed(x, z, tj);
    if (tj.d < 4 && !fjernt) {
        G.sand = Math.max(G.sand, jevn(-tj.d, -2.2 - n * 1.4, -0.3) * 0.9 * jevn(tj.d, -5, -1.5));
        mot(FARGE.tjern, jevn(-tj.d, 0.2, 4));
    }
    if (e.d < e.bred + 8)
        G.sand = Math.max(G.sand, jevn(-e.d, -e.bred - 3.8 - n * 1.6, -e.bred - 0.6) * 0.9);
    veiVed(x, z, v);
    // Sand blir ikke liggende i en fjellvegg.
    G.sand *= 1 - jevn(stup, 0.55, 1);
    G.vei = 0;
    if (v.d < 12) {
        // Jo lenger det er mellom punktene, jo mykere må overgangen være. Ellers blir kanten hakkete.
        const myk = klem(steg * 0.6, 1.2, 4.5),
            kant = v.bred < 2 ? 1.8 + n * 0.35 : 3 + n * 0.6;
        G.vei = klem(0.47 + (kant - v.d) / (2 * myk), 0, 1);
    }
    // Veiene stopper ved torget. Der er det stein.
    const fraTorget = Math.hypot(x, z);
    if (fraTorget < 36) G.vei *= jevn(fraTorget, 27, 34);
    // Plassen midt i en base er tråkket hard, med en ujevn kant.
    const fraBase = fjernt ? 99 : tilBasen(x, z);
    if (fraBase < PLASSEN + 6)
        G.vei = Math.max(G.vei, jevn(-fraBase, -PLASSEN - 2 - n * 4, -PLASSEN + 2 - n * 4) * 0.9);
    // Stien på øya der alle begynner.
    const sti = vedOya(x, z) && !fjernt ? stiVed(x, z) : 9;
    if (sti < 4)
        // Tråkket jord hører til i gresset. Ute på sanden visker vinden den bort.
        G.vei =
            klem(0.5 + (1.2 + n * 0.5 - sti) / klem(steg, 1.4, 4), 0, 1) *
            (1 - jevn(G.sand, 0.25, 0.8));
    // Gulvet i gruvene er tråkket jord og grus.
    const gr = gruveVed(x, z, GRUVERAD + 17);
    // Rundt isen ligger snøen hele året.
    if (gr?.berg === 'is')
        G.sno = Math.max(
            G.sno,
            0.95 *
                jevn(
                    GRUVERAD +
                        5 +
                        n * 9 +
                        stoy(x / 9, z / 9) * 16 +
                        stoy(x / 3.5, z / 3.5) * 6 -
                        Math.hypot(gr.x - x, gr.z - z),
                    0,
                    8
                )
        );
    if (gr) G.vei = Math.max(G.vei, 0.85 * jevn(n * 1.6 - tilTraakk(gr, x, z), -1.2, 1.4));
    for (const f of FESTNINGER) {
        const rest = rekkevidde(f) + 7 - Math.hypot(f.x - x, f.z - z);
        if (rest < 0 || f.id === 'skog') continue;
        // Gulvet i festningene: skjellsand, snø, slagg og silke. Kanten er ujevn, så det ikke ser klippet ut.
        const t = jevn(rest + n * 7, 0, 9);
        if (f.id === 'kyst') G.sand = Math.max(G.sand, t * 0.9);
        else if (f.id === 'fjell') G.sno = Math.max(G.sno, t);
        else {
            // Inne i Slaggverket er det bare lavaen i vollgrava som gløder. Ellers ser alt farlig ut.
            G.glo *= 1 - t;
            mot(
                f.id === 'ild' ? FARGE.slagg : FARGE.silke,
                t * bland(0.55, 0.85, jevn(n, -0.4, 0.4))
            );
        }
    }
    if (NYBY.paa) {
        const t = nybystein(x, z);
        mot(FARGE.by, nybytraakk(x, z));
        // Lys grå stein, så gatene er lette å følge.
        mot(GATESTEIN, t * 0.9);
        G.vei *= 1 - t;
    }
    const by = Math.hypot(x, z);
    if (by < BYRADIUS + 10)
        mot(FARGE.by, jevn(-by, -BYRADIUS + 10 + n * 14, -BYRADIUS + 26 + n * 14) * 0.9);
    G.r = r;
    G.g = g;
    G.b = b;
};
/** Sanden. På øya der alle begynner, er den gyllen, også i det kjølige morgenlyset. */
const JF = [0, 0, 0];
/** Den ferdige fargen på bakken. Brukes av gresset og kartet. */
export function bakkefarge(
    x: number,
    z: number,
    h: number,
    bratt: number,
    ut: number[],
    dekke = 0
) {
    grunn(x, z, h, bratt, 0, 0, bratt, dekke);
    let { r, g, b } = G;
    const mot = (fr: number, fg: number, fb: number, t: number) => {
        r = bland(r, fr, t);
        g = bland(g, fg, t);
        b = bland(b, fb, t);
    };
    mot(G.br, G.bg, G.bb, G.berg);
    mot(...FARGE.sno, G.sno);
    mot(...FARGE.sand, G.sand);
    const jord = jordfarge(x, z, JF);
    if (jord) mot(JF[0], JF[1], JF[2], jord);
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
        color: STIL.grunn.vei,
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
                'float hoyt = smoothstep(14., 40., abs(vSyn.y)); diffuseColor.a = smoothstep(mix(110., 30., hoyt), mix(260., 75., hoyt), length(vSyn)) * smoothstep(1., .35, abs(vSide)) * .85;'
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
        // Stiene er smalere enn veiene.
        const halv = v.bred[0] < 2 ? 4.4 : 7,
            siste = v.x.length - 1;
        for (let i = 0; ; i = Math.min(siste, i + 3)) {
            const a = Math.max(0, i - 1),
                b = Math.min(siste, i + 1),
                dx = v.x[b] - v.x[a],
                dz = v.z[b] - v.z[a],
                l = Math.hypot(dx, dz) || 1,
                q = p.length / 3;
            for (const t of [-1, 1]) {
                p.push(v.x[i] - (dz / l) * t * halv, v.h[i] + 0.5, v.z[i] + (dx / l) * t * halv);
                n.push(0, 1, 0);
                sd.push(t);
            }
            if (i === siste) break;
            // På torget er det stein, og ingen vei.
            const j = Math.min(siste, i + 3);
            if (Math.min(Math.hypot(v.x[i], v.z[i]), Math.hypot(v.x[j], v.z[j])) < 34) continue;
            ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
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
/** Fargen på grunt, middels og dypt vann. Dempet og mørkt. */
const VANNF = () => {
    const std: RGB[] = [
        [0.13, 0.74, 0.64],
        [0.02, 0.43, 0.56],
        [0.01, 0.15, 0.36],
    ];
    const m = c(STIL.stemning[5].topp);
    std[0] = [m[0] * 0.55 + 0.05, m[1] * 0.6 + 0.07, m[2] * 0.5 + 0.05];
    std[1] = [m[0] * 0.24, m[1] * 0.34, m[2] * 0.32];
    std[2] = [m[0] * 0.09, m[1] * 0.14, m[2] * 0.17];
    return std.map((q) => `vec3(${q.map((x) => x.toFixed(3)).join(',')})`);
};
const vannstoff = (elv: boolean) => {
    if (kvalitet.niva > 1) return storvann(elv, FRAM);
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
 float blonde = 1. - smoothstep(.02, ${elv ? '.3' : '.22'}, texture2D(stoyT, ${elv ? 'vUv2 * vec2(.2, .075) + kr * .06' : 'vXZ * .085 + kr * .13'}).b);
 ${elv ? '' : '// Trådene ryker her og der, så det ikke blir et nett.\n blonde *= .15 + .85 * smoothstep(.4, .62, v2.g + (v1.g - .5) * .5);'}
 ${
     elv
         ? `skum = blonde * (.1 * smoothstep(.45, .6, v2.r) + vLop.z * 1.3) + smoothstep(.55, .75, v1.r) * vLop.z * 1.2 + smoothstep(.5, .16, strand) * .55;`
         : `float fase = fract(strand * .42 + tidU * .085 + kr.y * .2);
 skum = smoothstep(.5, .12, strand) + smoothstep(.55, .93, fase) * smoothstep(1., .95, fase) * smoothstep(3.4, .5, strand) * (.18 + .75 * blonde);`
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
/** Bakken får strå, jord, småstein og berg fra teksturene i emner.ts. */
const ROFF_TOPP =
        'precision highp sampler2DArray; uniform sampler2DArray emneT; vec3 emN = vec3(0.);\n',
    ROFF_HOY = `{
  float nE = smoothstep(110., 18., langt), mE = smoothstep(420., 60., langt); vec2 wu = vVerden.xz;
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
   // Langt unna er det ryggene og kløftene som former fjellet, så der er teksturen svak og myk.
   float borteE = smoothstep(700., 1500., langt); vec2 sd = side, dx = sx, dy = sy;
   dx *= 1. + 4. * borteE; dy *= 1. + 4. * borteE; sd += (vec2(grov.g + stort, grov.r + lag) - 1.) * 110. * borteE;
   float nb = clamp(log2(max(langt, 1.) / 16.), 0., 8.), b0 = exp2(-floor(nb)), bt = smoothstep(.25, .75, fract(nb));
   vec2 k0 = vec2(.1) * b0, k1 = k0 * .5; 
   vec4 b1 = mix(textureGrad(emneT, vec3(sd * k0, ${EMNE.berg}.), dx * k0, dy * k0), textureGrad(emneT, vec3(sd * k1, ${EMNE.berg}.), dx * k1, dy * k1), bt);
   vec2 k2 = k1 * .37; vec4 b2 = textureGrad(emneT, vec3((sd.yx + sd * .3) * k2 + .3, ${EMNE.stein}.), dx.yx * k2, dy.yx * k2);
   vec3 rein = bergF * mix((.34 + b1.r * 1.2) * (.5 + b2.r * .95), 1., .7 * fjernM);
   f = mix(f, rein, bergM * (1. - snoM) * .9);
   // Snøen slipper taket der berget stikker fram.
   float snaut = smoothstep(.6, .74, b1.g * .55 + b2.g * .3 + (1. - vOpp.y) * .8 + (stort - .5) * .5) * smoothstep(.9, .74, vOpp.y) * (1. - fjernM);
   f = mix(f, rein * .9, snoM * snaut * .9); f *= 1. - snoM * (1. - snaut) * .3 * (1. - b1.r);
   vec2 bN = (b1.ba * 2. - 1.) * bergM * (1. - snoM * (1. - snaut) * .6) * 1.15 * (1. - .8 * borteE);
   emN += vOpp.y > .8 ? vec3(bN.x, 0., bN.y) : abs(vOpp.x) > abs(vOpp.z) ? vec3(0., bN.y, bN.x) : vec3(bN.x, bN.y, 0.);
  }
  vaatt = max(vaatt, ${tall(STIL.slitt.glans * 0.35)} * bergM * (1. - snoM) * mE * smoothstep(.4, .7, bs.r));
 }`,
    ROFF_LAV = `if (langt < 420.) {
  float mE = smoothstep(130., 20., langt); float bergE = smoothstep(.42, .58, br), snoE = smoothstep(.42, .62, vSlag.y + (mid.r - .5) * .35);
  vec2 su = bergE > .5 ? side * .08 : vVerden.xz * .21; float ln = bergE > .5 ? ${EMNE.berg}. : vSlag.w + vSlag.z + (mid.r - .5) * .5 > .5 ? ${EMNE.jord}. : ${EMNE.mark}.;
  vec2 sxE = bergE > .5 ? sx * .08 : px3.xz * .21, syE = bergE > .5 ? sy * .08 : py3.xz * .21;
  vec4 g1 = textureGrad(emneT, vec3(su, ln), sxE, syE);
  f *= mix(1., .32 + g1.r * 1.32, max(mE, .3 * smoothstep(420., 300., langt)) * (1. - snoE * .8) * (bergE > .5 ? 1. : .55));
 }`;
/** Fargen på sand, vei og snø rett inn i skyggeleggeren. */
const JORDF = (k: 'sand' | 'vei' | 'sno', lys: number) =>
    `vec3(${c(STIL.grunn[k])
        .map((x) => (x * lys).toFixed(3))
        .join(',')})`;
/** Sanda er grå langs kysten, og gyllen på øya der alle begynner. */
const SANDFARGE = `mix(${JORDF('sand', 1.1)}, ${JORDF('sand', 1.45)} * vec3(1.16, 1., .72), smoothstep(230., 170., distance(vVerden.xz, vec2(${OYA.x}., ${OYA.z}.))))`;
/**
 * Fjell sett langveisfra: rygger og kløfter som løper nedover sida. Flata mot sola er varm, den andre blå,
 * og snøen blir liggende nedover i kløftene. Da ser fjellet hogd ut, uten en eneste trekant til.
 * Trenger `side`, `sx`, `sy` og `grov`. `rygg` er 0 i bunnen av ei kløft og 1 på en rygg.
 */
const fjellform = (fin: boolean) => `
  vec2 fk = vec2(.0019, .00042), fu = vec2(side.x + (grov.r - .5) * 58., side.y) * fk, fx = sx * fk, fy = sy * fk;
  float tvers = tversZ ? solRetning.z : solRetning.x, sk = .0125 * (tvers < 0. ? -1. : 1.);
  vec4 r1 = textureGrad(stoyT, fu, fx, fy);
  rygg = smoothstep(.3, .7, r1.r); relieff = (r1.r - textureGrad(stoyT, fu + vec2(sk, .0), fx, fy).r) * 5.;
  ${
      fin
          ? `vec2 fu2 = fu * vec2(3.1, 2.6) + .37; float r2 = textureGrad(stoyT, fu2, fx * 3.1, fy * 2.6).r;
  relieff += (r2 - textureGrad(stoyT, fu2 + vec2(sk, .0), fx * 3.1, fy * 2.6).r) * 2.6; rygg = mix(rygg, r2, .22);`
          : ''
  }
  relieff = clamp(relieff, -1., 1.) * (.45 + .55 * abs(tvers));`,
    /** Fargen på berget med lys og skygge på ryggene. */
    FJELLFARGE =
        'vBerg.rgb * (.66 + .52 * rygg) * (1. + .5 * relieff) * mix(vec3(.84, .9, 1.12), vec3(1.14, 1.02, .87), relieff * .5 + .5)';
/** Den samme bakken for svake maskiner: to oppslag i støyen, ett til helt nær, og to der det er berg. */
const LAVBAKKE = `uniform float vaatU; varying vec3 vVerden; varying vec4 vBerg; varying vec4 vSlag; varying vec3 vOpp;
 float gloM = 0.;
`,
    LAVFARGE = `float langt = length(vSyn), midt = smoothstep(500., 60., langt);
 vec4 grov = texture2D(stoyT, vVerden.xz * .0093), mid = texture2D(stoyT, vVerden.xz * .061);
 // Overgangen mellom to retninger prikkes ut, så den ikke blir en strek.
 float hakk = (mid.r - .5) * .5 + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) * .1;
 vec3 px3 = dFdx(vSyn), py3 = dFdy(vSyn); vec2 side = vVerden.xy, sx = px3.xy, sy = py3.xy; bool tversZ = false;
 if (vOpp.y > .8 + hakk * .5) { side = vVerden.xz; sx = px3.xz; sy = py3.xz; } else if (abs(vOpp.x) + hakk > abs(vOpp.z)) { side = vVerden.zy; sx = px3.zy; sy = py3.zy; tversZ = true; } side += (grov.rg - .5) * 6.;
 // Langt borte brukes et mye større mønster, ellers ser fjellet rutete ut.
 float borte = step(330., langt), mykt = clamp(abs(langt - 330.) / 90., 0., 1.);
 vec2 b1 = side * mix(vec2(.024, .011), vec2(.0037, .0016), borte), lk = mix(vec2(.0042, .047), vec2(.0011, .0117), borte), b2 = vec2(side.x, vVerden.y) * lk;
 vec2 bk = mix(vec2(.024, .011), vec2(.0037, .0016), borte), b1x = sx * bk, b1y = sy * bk, b2x = vec2(sx.x, px3.y) * lk, b2y = vec2(sy.x, py3.y) * lk;
 vec2 dFdxK = (px3.xz - vec2(0., px3.y * 1.2)) * .0072, dFdyK = (py3.xz - vec2(0., py3.y * 1.2)) * .0072;
 vec3 f = vColor.rgb * (.86 + .3 * mid.r * midt + .15 * (1. - midt) + (grov.a - .5) * .3 + (mid.g - .5) * .16 * midt);
 // Bare rett foran føttene: tuer og tråkk, så marka ikke er helt glatt.
 if (langt < 60.) {
  vec4 fin = textureGrad(stoyT, vVerden.xz * .23, px3.xz * .23, py3.xz * .23);
  f *= 1. + ((fin.g - .5) * .36 + (fin.r - .5) * .2) * (1. - langt / 60.);
 }
 f = mix(f, f * vec3(1.2, 1.04, .8), smoothstep(.52, .8, grov.r) * .7);
 ${jordmaling('f', 'mid.r')}
 // Skogen langt borte: kroner som er lyse mot sola og mørke imellom.
 if (vColor.a > .03 && langt > 160.) {
  // Høyden er med, så kronene ikke blir dratt ut til streker i en bratt li.
  vec2 tp = vec2(vVerden.x, vVerden.z - vVerden.y * 1.2) * .0072 + (grov.rg - .5) * .1;
  float kr1 = textureGrad(stoyT, tp, dFdxK, dFdyK).b, kr2 = textureGrad(stoyT, tp + normalize(solRetning.xz + 1e-4) * .022, dFdxK, dFdyK).b;
  float krone = smoothstep(.04, .22, kr1 - (.8 - vColor.a) * .75), skogM = smoothstep(160., 420., langt);
  vec3 treF = f * vec3(.62, .7, .72) * (.72 + 1.15 * clamp(.42 + (kr1 - kr2) * 1.25, 0., 1.));
  f = mix(f, mix(f * 1.1, treF, krone), skogM);
 }
 // Det lille mønsteret går igjen hver sekstende meter. Langt unna ville det blitt rader av prikker.
 float br = vSlag.x + (mix(grov.r, mid.r, midt) - .5) * .55, snoM = 0., rygg = .5, relieff = 0., fjernM = smoothstep(380., 760., langt);
 if (br > .3 && fjernM > .99) {
${fjellform(false)}
  vec3 bergF = ${FJELLFARGE};
  f = mix(f, bergF, smoothstep(.42, .58, br));
 } else if (br > .3) {
  vec4 bs = textureGrad(stoyT, b1, b1x, b1y); float lag = textureGrad(stoyT, b2 + bs.rg * vec2(.02, .06), b2x, b2y).r;
  vec3 bergF = vBerg.rgb * (.77 + .4 * (mix(smoothstep(.32, .66, lag), lag, borte)) * mykt + (bs.r - .5) * .75 * mykt);
  bergF = mix(bergF, f * .85, smoothstep(.62, .86, vOpp.y + (bs.a - .5) * .3) * .55 * (1. - smoothstep(.2, .6, vSlag.y)));
  f = mix(mix(f, f * vec3(.78, .62, .5), .55 * midt * step(br, .5)), bergF, smoothstep(.42, .58, br));
 }
 f = mix(f, mix(${JORDF('sno', 0.76)}, ${JORDF('sno', 1.05)}, smoothstep(.28, .64, mix(.55, mid.r, midt * mix(.35, 1., smoothstep(.72, .95, vOpp.y))))) * (1. + .16 * relieff), smoothstep(.42, .62, vSlag.y + (mix(grov.r, mid.r, midt) - .5) * .35 + (.5 - rygg) * .7 * step(.99, fjernM)));
 float sandM = smoothstep(.36, .62, vSlag.z + (mid.r - .5) * .3);
 f = mix(f, ${SANDFARGE} * (.88 + .2 * mid.r) * (1. - .22 * smoothstep(1.05, .35, vVerden.y + (mid.r - .5) * .5)), sandM);
 f = mix(f, ${JORDF('vei', 1.25)} * (.82 + .34 * mid.r), smoothstep(.34, .6, vSlag.w + (mid.r - .5) * .42));
 if (vBerg.a > .01) gloM = smoothstep(.16, .03, mid.b) * smoothstep(.52, .7, grov.r) * vBerg.a * midt;
 float rad = length(vVerden.xz);
 if (rad < 36.) {
  float ring = floor(rad / .82), ant = max(6., floor(ring * 5.2)), vk = (atan(vVerden.z, vVerden.x) / 6.28318 + .5) * ant + ring * .37;
  vec2 celle = vec2(fract(rad / .82), fract(vk)), fuge = min(celle, 1. - celle) * vec2(.82, 6.28318 * rad / ant);
  float hh = fract(sin(ring * 12.9 + mod(floor(vk), ant) * 78.2) * 43758.5);
  vec3 st = mix(vec3(.27, .22, .25), vec3(.56, .46, .42), hh) * mix(.45, 1., smoothstep(.02, .11, min(fuge.x, fuge.y)));
  st = mix(vec3(dot(st, vec3(.3, .59, .11))), st, .35) * .62;
  f = mix(f, st, smoothstep(36., 32., rad + mid.r * 5.) * step(.05, hh));
 }
 f = mix(vec3(dot(f, vec3(.3, .5, .2))), f, 1. + .14 * vaatU) * (1. - vaatU * vec3(.3, .22, .2));
 ${ROFF_LAV}
 diffuseColor.rgb = max(f, 0.);`;
/**
 * Med glatte kanter regnes fargen midt i pikselen, også når bare et hjørne av trekanten er der. I
 * skjøten mellom to biter ble det prikkete streker. `centroid` holder punktet inne i trekanten.
 */
const iMidten = (t: string) =>
    t
        .replace(
            /#include <((?:color|normal|fog)_pars_(?:vertex|fragment))>/g,
            (_, navn: string) => (T.ShaderChunk as Record<string, string>)[navn]
        )
        .replace(/(^|[\s;])varying /g, '$1centroid varying ');
/**
 * Hogd stein: berget nær deg er delt i skråstilte flater som møtes i skarpe kanter, i alle tre retninger.
 * Svarer med høyden, hvor nær en kant du er, og et tall for hver flate.
 */
const HOGD = `
 vec3 h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
 vec3 hogd(vec3 p) {
  vec3 b = floor(p - .5), f = p - b; float h = 9., nest = 9., nr = 0.;
  for (int i = 0; i < 8; i++) {
   vec3 g = vec3(float(i & 1), float((i >> 1) & 1), float(i >> 2)), r = h3(b + g), d = f - g - .32 - r * .36;
   // Midten av hver flate holder seg inni sin egen rute. Ellers kuttes flatene rett av der vi
   // bytter rute, og berget får store firkanter.
   float v = dot(d, d) * .5 + dot(d, r.zxy - .5) * .42 + r.y * .05;
   if (v < h) { nest = h; h = v; nr = r.x; } else nest = min(nest, v);
  }
  return vec3(h, nest - h, nr);
 }`;
/** Små flater inni de store, helt nær deg. De koster en del regning, så de er bare med på Høy og Ultra. */
const SMAAFLATER = `float fint = smoothstep(34., 12., langt);
  if (fint > .01) { vec3 h2 = hogd(hp * vec3(.95, 1.3, .95) + 7.3); hogH -= h2.x * .3 * fint; flek *= mix(1., mix(.92, 1.08, h2.z), fint); fure *= mix(1., mix(.86, 1., smoothstep(.0, .05, h2.y)), fint); }`;
/** Maler gress, jord, berg, snø, sand og vei. Støyen avgjør hvor det ene slutter og det andre begynner. */
/** Deler av programmet til bakken som kan tas helt ut der de ikke trengs. */
type Kutt = 'berg' | 'sno' | 'sand' | 'korn' | 'ujevn';
const KUTT: Record<Kutt, (f: string) => string> = {
    berg: (f) =>
        f
            .replaceAll('if (br > .14 &&', 'if (false &&')
            .replace('if (br > .3 &&', 'if (false &&')
            .replace('hogM = br > .36 ?', 'hogM = false ?')
            .replace('if (bergM > .02)', 'if (false)'),
    sno: (f) =>
        f
            .replace('if (snoM > .01)', 'if (false)')
            .replace('if (snoM * naert > .02)', 'if (false)')
            .replace('if (vBerg.a > .01)', 'if (false)'),
    sand: (f) => f.replace('if (naerK * sandM > .01)', 'if (false)'),
    korn: (f) => f.replace('if (naerK > 0.)', 'if (false)'),
    ujevn: (f) => f.replace(/\/\*ujevn<\*\/[\s\S]*\/\*>ujevn\*\//, ''),
};
/** Ei eng uten berg, snø, glør og sand trenger ikke de delene i programmet sitt. */
const ENG: Kutt[] = ['berg', 'sno', 'sand'];
const bakkestoff = (hoy: boolean, kutt: Kutt[] = []) => {
    const m = new T.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.tidU = felles.tid;
        s.uniforms.vaatU = felles.vaat;
        s.uniforms.emneT = emneT;
        s.uniforms.jordT = { value: jordbilde() };
        s.vertexShader =
            'attribute vec4 berg; attribute vec4 slag; varying vec4 vBerg; varying vec4 vSlag; varying vec3 vVerden; varying vec3 vOpp;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
 vVerden = (modelMatrix * vec4(position, 1.)).xyz; vBerg = berg; vSlag = slag; vOpp = normal;`
            );
        if (!hoy) {
            s.fragmentShader =
                ROFF_TOPP +
                JORDHODE +
                LAVBAKKE +
                s.fragmentShader.replace('#include <color_fragment>', LAVFARGE);
            return;
        }
        s.fragmentShader =
            ROFF_TOPP +
            JORDHODE +
            `uniform float vaatU; varying vec3 vVerden; varying vec4 vBerg; varying vec4 vSlag; varying vec3 vOpp;
 float ht(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
 ${HOGD}
 float gloM = 0., ujevn = 0., ujBerg = 0., ujSno = 0., ujDriv = 0., som = 1., bergM = 0., snoM = 0., vaatt = 0.;
 ` +
            s.fragmentShader
                .replace(
                    '#include <color_fragment>',
                    `float langt = length(vSyn), naert = smoothstep(75., 12., langt), midt = smoothstep(700., 90., langt), tue = smoothstep(260., 60., langt);
 vec4 grov = texture2D(stoyT, vVerden.xz * .0093), mid = texture2D(stoyT, vVerden.xz * .043), fin = vec4(.5);
 vec2 jx = dFdx(vSyn.xz) * .21, jy = dFdy(vSyn.xz) * .21;
 if (tue > 0.) fin = textureGrad(stoyT, vVerden.xz * .21 + (mid.gr - .5) * .55 * smoothstep(12., 60., langt), jx, jy);
 vec3 mark = vColor.rgb; vec2 dFdxK = jx * .0343 - vec2(0., dFdx(vSyn.y) * .0086), dFdyK = jy * .0343 - vec2(0., dFdy(vSyn.y) * .0086);
 // Gress: lyse og mørke felt, litt jord der det er tynt.
 mark *= .8 + .36 * mid.r * midt + .18 * (1. - midt) + (grov.a - .5) * .3;
 mark = mix(mark, mark * vec3(1.2, 1.04, .8), smoothstep(.52, .8, grov.r) * .7);
 ${jordmaling('mark', 'mid.r')}
 // Skogen langt borte: kroner som er lyse mot sola og mørke imellom.
 if (vColor.a > .03 && langt > 160.) {
  // Høyden er med, så kronene ikke blir dratt ut til streker i en bratt li.
  vec2 tp = vec2(vVerden.x, vVerden.z - vVerden.y * 1.2) * .0072 + (grov.rg - .5) * .1;
  float kr1 = textureGrad(stoyT, tp, dFdxK, dFdyK).b, kr2 = textureGrad(stoyT, tp + normalize(solRetning.xz + 1e-4) * .022, dFdxK, dFdyK).b;
  float krone = smoothstep(.04, .22, kr1 - (.8 - vColor.a) * .75), skogM = smoothstep(160., 420., langt);
  vec3 treF = mark * vec3(.62, .7, .72) * (.72 + 1.15 * clamp(.42 + (kr1 - kr2) * 1.25, 0., 1.));
  mark = mix(mark, mix(mark * 1.1, treF, krone), skogM);
 }
 mark *= 1. + (fin.g - .5) * .2 * naert;
 // Tuer og tråkk i gresset, for den som ser det ovenfra. Nær deg står stråene der selv.
 mark *= 1. + ((fin.r - .5) * .22 + (fin.g - .5) * .42 + (mid.g - .5) * .3) * tue * (1. - naert * .8);
 ujevn = fin.g * .012 * naert;
 ${BAKKEKORN(kvalitet.niva)}
 // Berg: lag på lag i høyden, sprekker, og litt mose på det flate.
 // Overgangen mellom to retninger prikkes ut, så den ikke blir en strek.
 float hakk = (mid.r - .5) * .5 + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) * .1;
 vec3 px3 = dFdx(vSyn), py3 = dFdy(vSyn); vec2 side = vVerden.xy, sx = px3.xy, sy = py3.xy; bool tversZ = false;
 if (vOpp.y > .8 + hakk * .5) { side = vVerden.xz; sx = px3.xz; sy = py3.xz; } else if (abs(vOpp.x) + hakk > abs(vOpp.z)) { side = vVerden.zy; sx = px3.zy; sy = py3.zy; tversZ = true; }
 // Der teksturen skifter retning, hopper mønsteret. Der skal det ikke bli noen kant.
 som = step(length(dFdx(side) - sx) + length(dFdy(side) - sy), .06);
 float br = vSlag.x + (mix(grov.r, mid.r, midt) - .5) * .5 * smoothstep(.5, .85, vOpp.y) + (fin.r - .5) * .3 * naert, lag = 0., skift = 0., stort = mid.r;
 vec4 bs = vec4(.5), bf = vec4(.5); vec3 bergF = vBerg.rgb; float rygg = .5, relieff = 0., fjernM = smoothstep(380., 900., langt);
 if (br > .14 && fjernM > 0.) {
${fjellform(kvalitet.niva > 1)}
 }
 // Oppslagene her trengs bare der det faktisk er berg, og ikke helt langt borte.
 if (br > .14 && fjernM < 1.) {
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
 if (fjernM > 0.) { bergM = mix(bergM, smoothstep(.42, .58, br), fjernM); bergF = mix(bergF, ${FJELLFARGE}, fjernM); }
 // Helt nær: sprekker og knudrete stein, så det ikke ser ut som asfalt.
 float sprekk = 0., knudr = .5;
 if (br > .3 && naert > .01) {
  vec2 nk = vec2(.19, .12); vec4 bn = textureGrad(stoyT, side * nk, sx * nk, sy * nk);
  // Bare biter av nettet av sprekker, ellers ser berget ut som brostein.
  sprekk = smoothstep(.2, .0, bn.b) * smoothstep(.5, .72, bs.r + (bn.g - .5) * .3) * smoothstep(.46, .62, bn.r); knudr = bn.r;
  bergF *= 1. + naert * ((bn.r - .5) * .5 - sprekk * .24);
 }
 // Nær deg er berget hogd i flater. Lenger unna tar lagene og stripene over.
 float hogM = br > .36 ? smoothstep(75., 28., langt) : 0., hogH = 0.;
 if (hogM > .01) {
  vec3 hp = vVerden + .4 * sin(vVerden.yzx * vec3(.83, .61, .74) + vec3(0., 2., 4.)) + .12 * sin(vVerden.zxy * 2.3), h1 = hogd(hp * vec3(.3, .46, .3));
  hogH = -h1.x * 1.5;
  float flek = mix(.84, 1.14, h1.z), fure = smoothstep(.0, .07, h1.y);
  ${kvalitet.niva > 1 ? SMAAFLATER : ''}
  bergF = mix(bergF, mix(bergF, vBerg.rgb * (.72 + .4 * lag), .45) * flek * mix(.62, 1., fure), hogM);
 }
 float kant = smoothstep(.3, .42, br) * (1. - smoothstep(.42, .5, br));
 vec3 jord = mark * vec3(.78, .62, .5);
 vec3 f = mix(mix(mark, jord, kant * .55 * midt), bergF, bergM);
 ujBerg = (smoothstep(.36, .62, skift) * .55 + bs.r * .8 + smoothstep(0., .4, bs.b) * .05) * .62 * midt * (1. - .75 * hogM) + (bf.r * .2 + knudr * .1) * naert * (1. - .5 * hogM);
 // Snø: legger seg på det flate først.
 snoM = smoothstep(.42, .62, vSlag.y + (stort - .5) * mix(.6, .35, midt) * (1. - fjernM) + (.5 - rygg) * .75 * fjernM + (grov.r - .5) * .3 * bergM * midt);
 if (snoM > .01) {
  // Vinden har laget lange bølger i snøen, med blått lys i søkkene.
  vec2 sp = vec2(vVerden.x * .8 + vVerden.z * .6, vVerden.z * .8 - vVerden.x * .6), sj = vec2(.013, .075);
  // I bratte lier ville bølgene blitt til harde striper, så der er de svake.
  float flatt = midt * mix(.3, 1., smoothstep(.72, .95, vOpp.y)) * (1. - .55 * smoothstep(50., 260., langt));
  float driv = mix(.55, textureGrad(stoyT, sp * sj + grov.rg * .12, jx * sj * 4.76, jy * sj * 4.76).r, flatt);
  ujDriv = driv * .5 * midt;
  f = mix(f, mix(${JORDF('sno', 0.72)}, ${JORDF('sno', 1.05)}, smoothstep(.28, .64, driv + (mid.r - .5) * .3 * flatt)) * (1. + .16 * relieff * fjernM), snoM);
 }
 ujSno = mid.r * .25 * midt + ujDriv;
 // Sand: rillete, og våt og mørk helt nede ved vannet.
 float sandM = smoothstep(.36, .62, vSlag.z + (mid.r - .5) * .3);
 float rille = sin(vVerden.x * 2.1 + vVerden.z * 1.3 + mid.r * 9.) * .5 + .5;
 vec3 sandF = ${SANDFARGE} * (.88 + .16 * mid.r + .07 * rille * naert + (fin.g - .5) * .14 * naert);
 vaatt = sandM * smoothstep(1.05, .35, vVerden.y + (mid.r - .5) * .5 + .1 * sin(tidU * .7 + mid.r * 6.));
 sandF *= 1. - vaatt * vec3(.2, .24, .24);
 f = mix(f, sandF, sandM); ujevn = mix(ujevn, rille * .02 * naert, sandM); bergM *= 1. - sandM;
 // Vei: tråkket jord med småstein, og gress som eter seg inn fra sidene.
 float veiM = smoothstep(.34, .6, vSlag.w + (mid.r - .5) * .42 + (fin.g - .5) * .2 * naert);
 vec3 veiF = ${JORDF('vei', 1.25)} * (.86 + .26 * mid.r + (fin.g - .5) * .3 * naert);
 veiF = mix(veiF, vec3(.55, .48, .42), smoothstep(.62, .8, fin.r) * smoothstep(.12, .4, fin.b) * .7 * naert);
 f = mix(f, veiF, veiM); ujevn = mix(ujevn, fin.g * .03 * naert, veiM); bergM *= 1. - veiM;
 // Glødende sprekker i Ildlandet.
 if (vBerg.a > .01) { gloM = smoothstep(.16, .03, texture2D(stoyT, vVerden.xz * .021 + (grov.rg - .5) * .25).b) * smoothstep(.5, .68, grov.r + (mid.r - .5) * .4) * vBerg.a * smoothstep(1500., 200., langt); gloM *= 1. - veiM; f *= 1. - .5 * vBerg.a * smoothstep(.5, .7, grov.r); }
 // Brostein på torget.
 float rad = length(vVerden.xz);
 if (rad < 36.) {
  float ring = floor(rad / .82), ant = max(6., floor(ring * 5.2)), vk = atan(vVerden.z, vVerden.x) / 6.28318 + .5 + ht(vec2(ring, 3.));
  vec2 celle = vec2(fract(rad / .82), fract(vk * ant)); float hh = ht(vec2(ring, mod(floor(vk * ant), ant)));
  vec2 fuge = min(celle, 1. - celle) * vec2(.82, 6.28318 * rad / ant);
  float kantS = smoothstep(.02, .11, min(fuge.x, fuge.y));
  vec3 st = mix(vec3(.27, .22, .25), vec3(.56, .46, .42), hh) * mix(.45, 1., kantS) * (.88 + .24 * mid.r);
  // Mose i fugene og på noen få steiner.
  st = mix(st, vec3(.25, .33, .13), .55 * smoothstep(.52, .7, mid.g) * (1. - kantS) + .3 * step(hh, .06));
  float m = smoothstep(36., 32., rad + mid.r * 5.);
  st = mix(vec3(dot(st, vec3(.3, .59, .11))), st, .35) * .62;
  f = mix(f, st, m * mix(.6, 1., naert)); ujevn = mix(ujevn, kantS * .05 * naert, m);
 }
 ${SANDKORN(kvalitet.niva)}
 // Etter regn er bakken mørkere og sterkere i fargen, og det står vann i søkkene.
 if (vaatU > .01) {
 float flatt = smoothstep(.975, .996, vOpp.y) * (1. - snoM), pytt = smoothstep(.56, .63, mid.r + (fin.r - .5) * .08) * flatt * (.35 + .65 * max(veiM, sandM)) * midt;
 f = mix(vec3(dot(f, vec3(.3, .5, .2))), f, 1. + .14 * vaatU) * (1. - vaatU * (1. - snoM) * vec3(.3, .22, .2));
 pytt *= smoothstep(.25, .8, vaatU); f *= 1. - .3 * pytt; ujevn *= 1. - pytt; vaatt = max(vaatt, max(pytt * 1.5, vaatU * flatt * .22));
 }
 ${ROFF_HOY}
 diffuseColor.rgb = max(f, 0.);`
                )
                .replace(
                    '#include <normal_fragment_begin>',
                    `#include <normal_fragment_begin>
 /*ujevn<*/{
  vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
  // Bratt berg får litt av de harde flatene tilbake, så fjellene ser hogd ut.
  vec3 flat_ = normalize(cross(px, py));
  // Kanten som henger ned rundt hver bit, skal ikke synes i skjøten.
  float samme = smoothstep(.25, .6, dot(flat_, normal));
  normal = normalize(mix(normal, flat_, bergM * .34 * samme * smoothstep(700., 150., langt)));
  float tett = smoothstep(.55, .12, max(length(dFdx(vVerden)), length(dFdy(vVerden))));
  // Taket hindrer streker der teksturen skifter retning.
  // Hvert lag for seg. Ellers blir det en svart strek der det ene går over i det andre.
  vec2 dV = vec2(dFdx(hogH), dFdy(hogH)); dV *= hogM * step(abs(dV.x), .8 * length(px)) * step(abs(dV.y), .8 * length(py));
  vec2 dH = tett * samme * mix(mix(vec2(dFdx(ujevn), dFdy(ujevn)), vec2(dFdx(ujBerg), dFdy(ujBerg)) * som + dV, bergM), vec2(dFdx(ujSno), dFdy(ujSno)), snoM), dM = .5 * vec2(length(px), length(py)); dH = clamp(dH, -dM, dM);
  vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1);
  vec3 g_ = sign(det) * (dH.x * r1 + dH.y * r2);
  normal = normalize(abs(det) * normal - g_ * ${kvalitet.niva > 2 ? '1.9' : '1.25'});
  normal = normalize(normal + mat3(viewMatrix) * emN);
 }/*>ujevn*/`
                )
                .replace(
                    '#include <envmap_fragment>',
                    `{
  // Snøen glitrer, og våt sand speiler himmelen.
  vec3 synR = normalize(vSyn);
  if (snoM * naert > .02) { float gnist = texture2D(stoyT, vVerden.xz * .9 + synR.xz * .12).g * texture2D(stoyT, vVerden.zx * 1.3 - synR.zx * .1).g;
  outgoingLight += vec3(1.) * smoothstep(.62, .75, gnist) * snoM * naert * 1.3 * smoothstep(.25, .8, reflectedLight.directDiffuse.g); }
  outgoingLight += vec3(1.9, .42, .05) * gloM * ${kvalitet.niva > 1 ? '2.7' : '1.'} * (.75 + .25 * sin(tidU * .9 + vVerden.x * .13 + vVerden.z * .09));
  float sp = pow(1. - clamp(-synR.y, 0., 1.), 3.);
  outgoingLight = mix(outgoingLight, kantU * .8, vaatt * sp * .6);
  ${
      kvalitet.niva > 2
          ? `vec3 hvB = normalize(normalize((viewMatrix * vec4(solRetning, 0.)).xyz) + normalize(vViewPosition));
  // Berget og det våte glimter når sola står imot.
  outgoingLight += disSol * pow(max(dot(normal, hvB), 0.), 40.) * (bergM * (1. - snoM) * .35 + vaatt * .5) * naert * smoothstep(.1, .6, reflectedLight.directDiffuse.g);`
          : ''
  }
 }`
                );
        s.uniforms.kantU = felles.kantlys;
        s.fragmentShader = 'uniform vec3 kantU; uniform float tidU;\n' + s.fragmentShader;
        s.vertexShader = iMidten(s.vertexShader);
        s.fragmentShader = iMidten(s.fragmentShader);
        // Telefoner regner ofte ut begge veiene i et valg. Da hjelper det ikke at koden hopper over berget på
        // enga: skjermkortet betaler for det likevel. Derfor tas delene helt ut av programmet.
        for (const k of kutt) {
            const far = s.fragmentShader;
            s.fragmentShader = KUTT[k](far);
            if (far === s.fragmentShader) console.warn('Tåkelandet: fant ikke ' + k + ' i bakken');
        }
    };
    m.customProgramCacheKey = () => 'taake-bakke' + hoy + kutt.join('');
    return m;
};

/** Bakken på andre måter, til målingen med ?fart. Den som ber om dem, kaster dem etterpå. */
export const bakkeprover = (): [navn: string, stoff: T.Material][] => [
    ['bakken som på Vanlig', bakkestoff(false)],
    ['enga uten korn nær deg', bakkestoff(true, [...ENG, 'korn'])],
    ['enga med glatt flate', bakkestoff(true, [...ENG, 'ujevn'])],
    ['bakken med bare farge', new T.MeshBasicMaterial({ vertexColors: true })],
];

/* ---------- bitene ---------- */
/** Punktene rundt en bit, i rekkefølge. Under hvert av dem henger det et punkt til, så glippene mellom bitene dekkes. */
const lagKant = () => {
    const n = N + 1,
        kant: number[] = [];
    for (let k = 0; k <= N; k++) kant.push(k);
    for (let k = 1; k <= N; k++) kant.push(k * n + N);
    for (let k = N - 1; k >= 0; k--) kant.push(N * n + k);
    for (let k = N - 1; k >= 0; k--) kant.push(k * n);
    return kant;
};
let kant = lagKant();

type Bit = {
    mesh: T.Mesh;
    vann: T.Mesh | null;
    /** Vannet i en bit et stykke unna. Det tegnes sammen med resten av det fjerne vannet. */
    fjernt: Vannbit | null;
    dyp: boolean;
    hav: boolean;
    brukt: number;
};
type Vannbit = { p: Float32Array; dyp: Float32Array; ix: number[] };
/**
 * Alt vannet et stykke unna, i én tegning. Hver bit for seg er bare noen få trekanter, men ute på øya er det
 * femti av dem, og på en svak maskin er det antallet som koster.
 */
class Fjernvann {
    readonly mesh: T.Mesh;
    private punkter = 0;
    private trekanter = 0;
    private sist = '';
    constructor(stoff: T.Material) {
        this.mesh = new T.Mesh(new T.BufferGeometry(), stoff);
        this.mesh.frustumCulled = false;
        this.mesh.renderOrder = 1;
        this.mesh.matrixAutoUpdate = false;
    }
    vis(l: Vannbit[], merke: string) {
        if (merke === this.sist) return;
        this.sist = merke;
        const np = l.reduce((a, q) => a + q.dyp.length, 0),
            ni = l.reduce((a, q) => a + q.ix.length, 0);
        let g = this.mesh.geometry;
        if (np > this.punkter || ni > this.trekanter) {
            // Litt romslig, så den ikke må lages på nytt hver gang det kommer en bit til.
            this.punkter = Math.ceil(np * 1.4);
            this.trekanter = Math.ceil(ni * 1.4);
            g.dispose();
            g = this.mesh.geometry = new T.BufferGeometry();
            g.setAttribute(
                'position',
                new T.BufferAttribute(new Float32Array(this.punkter * 3), 3)
            );
            g.setAttribute('dyp', new T.BufferAttribute(new Float32Array(this.punkter), 1));
            g.setIndex(new T.BufferAttribute(new Uint32Array(this.trekanter), 1));
        }
        const p = g.attributes.position as T.BufferAttribute,
            d = g.attributes.dyp as T.BufferAttribute,
            ix = g.index!;
        let a = 0,
            i = 0;
        for (const q of l) {
            p.array.set(q.p, a * 3);
            d.array.set(q.dyp, a);
            for (const k of q.ix) ix.array[i++] = k + a;
            a += q.dyp.length;
        }
        g.setDrawRange(0, ni);
        for (const [t, n] of [
            [p, np * 3],
            [d, np],
            [ix, ni],
        ] as const) {
            t.clearUpdateRanges();
            t.addUpdateRange(0, n);
            t.needsUpdate = true;
        }
        this.mesh.visible = ni > 0;
    }
}
export class Terreng {
    private biter = new Map<string, Bit>();
    private ko: { x: number; z: number; s: number; d: number }[] = [];
    private synlige = new Set<Bit>();
    private bakkeStoff: T.MeshLambertMaterial;
    /** Det lettere programmet for biter uten berg, snø, glør og sand. Bare på Høy og oppover. */
    private engStoff: T.MeshLambertMaterial | null;
    private vannStoff = vannstoff(false);
    private fjernvann = new Fjernvann(this.vannStoff);
    private elv: T.Mesh;
    private vei: T.Mesh;
    private fosser: Fosser;
    private nr = 0;
    /** Der vi sist valgte hvilke biter som vises. */
    private sist = { x: 1e9, z: 1e9, faktor: 0 };
    /** Biten vi holder på med. */
    private halv: { k: string; jobb: Generator<undefined, Bit> } | null = null;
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
            kant = lagKant();
        }
        this.finhet = hoy ? 0.55 : 0.35;
        this.skogFra = MINST * (hoy ? 8 : 4);
        this.bakkeStoff = bakkestoff(hoy);
        this.engStoff = hoy ? bakkestoff(true, ENG) : null;
        // Først all enga, så resten. Se rekkefolge i syn.ts.
        this.bakkeStoff.userData.lag = 1;
        this.elv = this.lagElv();
        this.vei = fjerneVeier();
        this.gruppe.add(this.elv, this.vei, this.fjernvann.mesh);
        this.fosser = new Fosser(this.gruppe, this.vannStoff, hoy);
        til.add(this.gruppe);
    }
    private lagElv() {
        const { elva } = linjene(),
            p: number[] = [],
            d: number[] = [],
            lop: number[] = [],
            ix: number[] = [],
            n = elva.x.length,
            // Punkter på tvers av elva.
            L = this.hoy ? 5 : 3;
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
            for (let k = 0; k < L; k++) {
                // I den brede havna er det dypt nesten helt inn til kaia.
                const u = k / ((L - 1) / 2) - 1,
                    t =
                        L > 3 && Math.abs(u) === 0.5 && bred > 12
                            ? Math.sign(u) * (bred - 5)
                            : u * bred;
                p.push(elva.x[i] - (dz / l) * t, elva.h[i] - 0.35, elva.z[i] + (dx / l) * t);
                d.push(L > 3 ? [0.15, 1.2, 1.7, 1.2, 0.15][k] : [0.15, 1.9, 0.15][k]);
                lop.push(t, lengde, fall);
                if (i < n - 1 && k < L - 1) {
                    const q = i * L + k;
                    ix.push(q, q + 1, q + L, q + 1, q + L + 1, q + L);
                }
            }
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('dyp', new T.Float32BufferAttribute(d, 1));
        g.setAttribute('lop', new T.Float32BufferAttribute(lop, 3));
        g.setIndex(ix);
        const m = new T.Mesh(g, vannstoff(true));
        // Vannet er flatt. Én omgang ser lik ut som to, og er ett program mindre.
        Object.assign(m.material, { side: T.DoubleSide, forceSinglePass: true });
        m.frustumCulled = false;
        m.renderOrder = 1;
        return m;
    }
    /** Bygger en bit, noen rader om gangen, så bildet ikke må vente på hele. */
    private *lag(x: number, z: number, s: number): Generator<undefined, Bit> {
        const n = N + 1,
            nn = n + 2,
            d = s / N,
            antall = n * n + kant.length,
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
        for (let j = 0; j < nn; j++) {
            if (j % 9 === 8) yield;
            for (let i = 0; i < nn; i++) {
                const h = hoyde(x + (i - 1) * d, z + (j - 1) * d);
                hs[j * nn + i] = h;
                if (!i || !j || i > n || j > n) continue;
                lav = Math.min(lav, h);
                topp = Math.max(topp, h);
            }
        }
        // Den bratteste av de seks trekantene som møtes i et punkt. Samme diagonal som i lagDelt().
        const en = (q: number) => Math.hypot(hs[q + 1] - hs[q], hs[q + nn] - hs[q]),
            to = (q: number) => Math.hypot(hs[q + nn + 1] - hs[q + nn], hs[q + nn + 1] - hs[q + 1]),
            stupe = (q: number) =>
                Math.max(en(q), en(q - 1), to(q - 1), en(q - nn), to(q - nn), to(q - nn - 1)) / d;
        let vei = false;
        const skjort = 2 + s * 0.05;
        for (let j = 0; j < n; j++) {
            if (j % 5 === 0) yield;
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
                const dekke =
                        // Det vokser ikke mose på gatene i Mørkvard.
                        h > 2 && !(NYBY.paa && nybystein(vx, vz) > 0.1)
                            ? tetthet(vx, vz, h) * jevn(-br, -0.9, -0.55)
                            : 0,
                    tre = skog ? klem(dekke * 1.25, 0, 0.92) : 0;
                // Langt borte er skråningene jevnet ut, så berget må slå inn tidligere.
                const brL = br * (1 + d * 0.004);
                grunn(
                    vx,
                    vz,
                    h,
                    brL,
                    tre * 0.75,
                    d,
                    bland(brL, stupe(q), klem(1.2 - d / 45, 0, 1)),
                    dekke
                );
                skrivFarge(f, k * 4, G.r, G.g, G.b);
                f[k * 4 + 3] = Math.max(tre, skog ? G.kryp * 0.9 : 0) * 255;
                skrivFarge(bf, k * 4, G.br, G.bg, G.bb);
                bf[k * 4 + 3] = G.glo * 255;
                sl[k * 4] = G.berg * 255;
                sl[k * 4 + 1] = G.sno * 255;
                sl[k * 4 + 2] = G.sand * 255;
                // Med store ruter ville veien blitt spredte flekker.
                sl[k * 4 + 3] = d > 11 ? 0 : G.vei * 255;
                if (d < 11 && (G.vei > 0.3 || G.sand > 0.3)) vei = true;
            }
        }
        kant.forEach((k, i) => {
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
        const ix = this.trekanter(s, vei, p, no, [f, bf, sl]);
        // Trekanter som bare er eng, holder det lettere programmet. De legges først, og resten etter.
        // Grensene er satt så de to programmene gir samme bilde der de møtes.
        let engTil = 0;
        if (this.engStoff) {
            const erEng = (k: number) =>
                    sl[k * 4] <= 5 && !sl[k * 4 + 1] && sl[k * 4 + 2] <= 50 && !bf[k * 4 + 3],
                rest: number[] = [];
            for (let t = 0; t < ix.length; t += 3) {
                const a = ix[t],
                    b = ix[t + 1],
                    c = ix[t + 2];
                if (erEng(a) && erEng(b) && erEng(c)) {
                    ix[engTil] = a;
                    ix[engTil + 1] = b;
                    ix[engTil + 2] = c;
                    engTil += 3;
                } else rest.push(a, b, c);
            }
            ix.set(rest, engTil);
        }
        g.setIndex(new T.BufferAttribute(ix, 1));
        // Hjørnene får plassen sin i verden med en gang, og biten selv står i origo. Da er alle bitene like for
        // skjermkortet, og vi slipper å sende hvor hver av dem står før den tegnes.
        for (let k = 0; k < p.length; k += 3) {
            p[k] += x;
            p[k + 2] += z;
        }
        g.computeBoundingSphere();
        const blandet = engTil > 0 && engTil < ix.length;
        if (blandet) {
            g.addGroup(0, engTil, 0);
            g.addGroup(engTil, ix.length - engTil, 1);
        }
        const mesh = new T.Mesh(
            g,
            blandet ? [this.engStoff!, this.bakkeStoff] : engTil ? this.engStoff! : this.bakkeStoff
        );
        mesh.receiveShadow = s <= MINST * (kvalitet.niva > 1 ? 16 : 2);
        mesh.visible = false;
        // Bakken tegnes etter alt som står på den, så det skjulte ikke koster noe.
        mesh.renderOrder = 2;
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        this.gruppe.add(mesh);
        let vann: T.Mesh | null = null,
            fjernt: Vannbit | null = null;
        if (lav < 0.8) {
            // Bare rutene som har vann, og grovere enn bakken.
            const ix: number[] = [],
                // Over dypet er alt likt, og så langt ute er det ingen bølger. Da holder to trekanter.
                steg =
                    s > MINST && topp < -9 ? N : s > MINST * 8 ? 4 : s > MINST || !this.hoy ? 2 : 1,
                nr = new Int32Array(n * n).fill(-1),
                l: number[] = [],
                ta = (k: number) => {
                    if (nr[k] < 0) nr[k] = l.push(k) - 1;
                    return nr[k];
                };
            for (let j = 0; j < N; j += steg)
                for (let i = 0; i < N; i += steg) {
                    let lavt = 1e9;
                    for (let b = 0; b <= steg; b++)
                        for (let a = 0; a <= steg; a++)
                            lavt = Math.min(lavt, p[((j + b) * n + i + a) * 3 + 1]);
                    if (lavt > 0.35) continue;
                    const a = j * n + i,
                        b = ta(a + steg),
                        c = ta(a + steg * n);
                    ix.push(ta(a), c, b, b, c, ta(a + steg * n + steg));
                }
            const egne = s <= MINST,
                vp = new Float32Array(l.length * 3),
                dyp = new Float32Array(l.length);
            l.forEach((k, i) => {
                vp[i * 3] = p[k * 3] - (egne ? x : 0);
                vp[i * 3 + 2] = p[k * 3 + 2] - (egne ? z : 0);
                dyp[i] = -p[k * 3 + 1];
            });
            if (ix.length && !egne) fjernt = { p: vp, dyp, ix };
            else if (ix.length) {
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
        }
        // Helt ute på dypet synes ikke bunnen.
        return { mesh, vann, fjernt, dyp: topp < -9, hav: topp < -9 && d < 11, brukt: this.nr };
    }
    /**
     * Velger trekantene i en bit. Ruter slås sammen når ingen ville sett forskjellen fra så nær som biten vises:
     * verken på formen, lyset eller fargen.
     */
    private trekanter(
        s: number,
        vei: boolean,
        p: Float32Array,
        no: Int8Array,
        farger: Uint8Array[]
    ) {
        const n = N + 1,
            naer = s <= MINST,
            // Annethvert punkt i bitene langt borte: der har bare formen noe å si.
            to = s * (this.hoy ? (kvalitet.niva > 1 ? 0.002 : 0.0035) : 0.01),
            flere = naer ? 0.015 : s * (this.hoy ? 0.0012 : 0.004),
            lys = naer ? (this.hoy ? 5 : 10) : this.hoy ? 9 : 20,
            farge = naer ? (this.hoy ? 6 : 15) : this.hoy ? 12 : 30,
            // Avviket i ett tall når punktet (u, v) regnes ut fra hjørnene, 0-1 langs hver side.
            avvik = (
                l: ArrayLike<number>,
                w: number,
                q: number,
                a: number,
                k: number,
                x: number,
                z: number
            ) => {
                const u = x / k,
                    v = z / k,
                    b = (a + k) * w + q,
                    c = (a + k * n) * w + q,
                    e =
                        u + v <= 1
                            ? l[a * w + q] * (1 - u - v) + l[b] * u + l[c] * v
                            : l[(a + k * n + k) * w + q] * (u + v - 1) +
                              l[b] * (1 - v) +
                              l[c] * (1 - u);
                return Math.abs(l[(a + z * n + x) * w + q] - e);
            },
            { ix, brukt } = bakkenett(N, (i, j, k) => {
                const a = j * n + i,
                    bareForm = k === 2 && !naer && !vei;
                for (let z = 0; z <= k; z++)
                    for (let x = 0; x <= k; x++) {
                        if ((x === 0 || x === k) && (z === 0 || z === k)) continue;
                        if (avvik(p, 3, 1, a, k, x, z) > (k === 2 && !naer ? to : flere))
                            return false;
                        if (bareForm) continue;
                        for (let q = 0; q < 3; q++)
                            if (avvik(no, 3, q, a, k, x, z) > lys) return false;
                        for (const l of farger)
                            for (let q = 0; q < 4; q++)
                                if (avvik(l, 4, q, a, k, x, z) > farge) return false;
                    }
                return true;
            });
        let for_ = 0;
        for (let k = 1; k < kant.length; k++) {
            if (!brukt[kant[k]]) continue;
            ix.push(kant[for_], kant[k], n * n + for_, kant[k], n * n + k, n * n + for_);
            for_ = k;
        }
        return new Uint16Array(ix);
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
        // Åpent hav er like flatt i én stor bit som i hundre små. Nær deg må de være små, for der er det bølger.
        if (s > MINST && avst < s * faktor && !(egen?.hav && avst > 130)) {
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
                if (egen) {
                    egen.brukt = this.nr;
                    // En stor bit kan ha en holme mellom punktene sine. Den er hav når alle de fire under er det.
                    egen.hav ||=
                        egen.dyp && barn.every(([a, b]) => this.biter.get(`${a},${b},${h}`)!.hav);
                }
                return true;
            }
        }
        if (!egen) {
            this.ko.push({ x, z, s, d: -1 });
            return false;
        }
        egen.brukt = this.nr;
        // Åsen foran tegnes før den bak. Da regnes ikke bakken ut to ganger på samme sted.
        (egen.mesh as MedAvstand).naerest = avst;
        this.synlige.add(egen);
        return true;
    }
    /** Velger hvilke biter som vises, og bygger nye så lenge tida rekker. Svarer med hvor mange som manglet. */
    oppdater(cx: number, cz: number, ms: number, faktor: number) {
        this.fosser.oppdater(cx, cz);
        // Bitene er de samme til du har gått en meter. Å lete gjennom dem lager mange hundre små tekster.
        const { sist } = this;
        if (!this.ko.length && faktor === sist.faktor && Math.hypot(cx - sist.x, cz - sist.z) < 1)
            return 0;
        sist.x = cx;
        sist.z = cz;
        sist.faktor = faktor;
        this.nr++;
        this.ko.length = 0;
        for (const b of this.synlige) {
            b.mesh.visible = false;
            if (b.vann) b.vann.visible = false;
        }
        this.synlige.clear();
        for (let j = -ROT / 2; j < ROT / 2; j++)
            for (let i = -ROT / 2; i < ROT / 2; i++)
                this.besok(i * STORST, j * STORST, STORST, cx, cz, faktor * this.finhet);
        const fjerne: Vannbit[] = [];
        let merke = '';
        for (const b of this.synlige) {
            b.mesh.visible = !b.dyp;
            if (b.vann) b.vann.visible = true;
            if (b.fjernt) {
                fjerne.push(b.fjernt);
                merke += `${b.mesh.id},`;
            }
        }
        this.fjernvann.vis(fjerne, merke);
        const t = performance.now();
        this.ko.sort((a, b) => a.d - b.d);
        let ute = false;
        for (const { x, z, s } of this.ko) {
            const k = `${x},${z},${s}`;
            if (this.biter.has(k)) continue;
            if (this.halv?.k !== k) this.halv = { k, jobb: this.lag(x, z, s) };
            // Minst én bit av den hver gang, ellers ble den aldri ferdig.
            do {
                const q = this.halv.jobb.next();
                if (q.done) {
                    this.biter.set(k, q.value);
                    this.halv = null;
                }
                ute = performance.now() - t > ms;
            } while (this.halv && !ute);
            if (ute) break;
        }
        if (this.biter.size > 520)
            for (const [k, b] of this.biter)
                if (this.nr - b.brukt > 90) {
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
        this.fjernvann.mesh.geometry.dispose();
        this.elv.geometry.dispose();
        this.vei.geometry.dispose();
        (this.vei.material as T.Material).dispose();
        this.fosser.dispose();
        this.bakkeStoff.dispose();
        this.engStoff?.dispose();
        this.vannStoff.dispose();
    }
}
