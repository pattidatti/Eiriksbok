// Tegner det som vokser rundt eleven, i tre trinn: fine modeller nær deg, enklere litt lenger unna,
// og flate bilder av de samme trærne i det fjerne. Hver rute regnes ut én gang.

import * as T from 'three';
import { BYRADIUS, bakke, elvVed, hoyde, veiVed, landIPunkt } from '../regler/kart';
import { BREDDE, RUTE, lagRute, type Ting, type Vekst } from '../regler/natur';
import { tjernVed } from '../regler/former';
import { rutetall, stoy } from '../regler/tall';
import {
    HOST,
    Mange,
    bladstoff,
    felles,
    kobleDis,
    kobleGjennomlys,
    kvalitet,
    rekkevidde,
    stoff,
} from './bygg';
import { synsfelt } from './kamera';
import { BLOMST, bakkefarge, blomstefarge, blomsterfelt } from './land';
import { bartPaaUtkikken } from './utkikk';
import * as mod from './vekster';

type Rute = {
    ting: Ting[];
    /** Hvilken modell hver ting har, og plassen dens som 16 tall. */
    art: Uint8Array;
    m: Float32Array;
    /** Trærne som bilder: x, y, z, størrelse og bilde. */
    fjern: Float32Array;
    /** Hellingen under hvert tre. Regnes ut først når flekken under det skal tegnes. */
    fall: Float32Array | null;
    brukt: number;
};
const V1 = { d: 0, h: 0, bred: 0 },
    TJ = { d: 0, y: 0 },
    VEKT = new Float32Array(6),
    M = new T.Matrix4(),
    Q2 = new T.Quaternion(),
    Q = new T.Quaternion(),
    P = new T.Vector3(),
    S = new T.Vector3(),
    OPP = new T.Vector3(0, 1, 0),
    HOYRE = new T.Vector3(1, 0, 0),
    N = new T.Vector3();

type Modell = {
    slag: Vekst;
    naer: () => T.BufferGeometry;
    mellom: (() => T.BufferGeometry) | null;
    /** Blader på kort, eller faste ting. */
    blad: boolean;
    maks: [number, number];
    tre?: boolean;
    /** Bare for denne landsdelen. De andre modellene brukes ikke der. */
    bare?: 'kyst' | 'fjell';
};
const tre = (
    slag: Vekst,
    n: number,
    f: (i: number) => T.BufferGeometry,
    g: (i: number) => T.BufferGeometry,
    maks: [number, number]
): Modell[] =>
    Array.from({ length: n }, (_, i) => ({
        slag,
        naer: () => f(i),
        mellom: () => g(i),
        blad: true,
        maks,
        tre: true,
    }));
const ting = (
    slag: Vekst,
    f: (d: number) => T.BufferGeometry,
    lod = true,
    blad = false
): Modell => ({
    slag,
    naer: () => f(2),
    mellom: lod ? () => f(1) : null,
    blad,
    maks: lod ? [60, 160] : [120, 0],
});
/** Alle modellene. Rekkefølgen er nummeret deres. Trærne ligger først, for bare de har bilder. */
const MODELL: Modell[] = [
    ...tre('lauv', 3, mod.lauvtre, (i) => mod.mellomTre('lauv', i), [90, 420]),
    ...tre('bjork', 2, mod.bjork, (i) => mod.mellomTre('bjork', i), [90, 320]),
    ...tre('gran', 2, mod.gran, mod.mellomGran, [160, 900]),
    ...tre('taake', 2, mod.taaketre, (i) => mod.mellomTre('taake', i), [120, 500]),
    ...tre('dod', 2, mod.dodtre, mod.dodtre, [90, 260]),
    {
        slag: 'gammel',
        naer: () => mod.lauvtre(2),
        mellom: () => mod.lauvtre(2),
        blad: true,
        maks: [8, 24],
        tre: true,
    },
    ...tre('gran', 2, mod.furu, mod.mellomFuru, [60, 260]).map((q): Modell => ({
        ...q,
        bare: 'kyst',
    })),
    ...tre(
        'gran',
        1,
        () => mod.gran(2),
        () => mod.mellomGran(2),
        [60, 260]
    ).map((q): Modell => ({ ...q, bare: 'fjell' })),
    { slag: 'busk', naer: () => mod.busk(0), mellom: null, blad: true, maks: [160, 0] },
    { slag: 'busk', naer: () => mod.busk(1), mellom: null, blad: true, maks: [160, 0] },
    ting('stein', mod.stein),
    ting('kobber', mod.kobberstein),
    ting('leire', mod.leire, false),
    ting('urt', mod.urt, false, true),
    ting('jern', mod.jernstein),
    ting('varmestein', mod.varmestein),
    ting('stjernemalm', mod.stjernemalm),
    ting('silke', mod.silkesekk, false, true),
    ting('tonne', mod.drivtonne, false),
    ting('is', mod.iskrystall, false),
];
const ANTALLTRE = MODELL.filter((q) => q.tre).length,
    FORST = {} as Record<Vekst, [fra: number, antall: number]>;
MODELL.forEach((q, i) => q.bare || (FORST[q.slag] ??= [i, 0])[1]++);
const FURU = MODELL.findIndex((q) => q.bare === 'kyst'),
    SNOGRAN = MODELL.findIndex((q) => q.bare === 'fjell');
const w = new Float32Array(6);
/** Samme tre ser ulikt ut der det vokser: vindbøyd furu ved havet, snø på grana i fjellet. */
const utgave = (t: Ting, tall: number) => {
    if (t.slag === 'gran' || t.slag === 'lauv') {
        landIPunkt(t.x, t.z, w);
        if (w[2] > 0.5 && (t.slag === 'gran' || tall < 0.7)) return FURU + ((tall * 20) & 1);
        if (t.slag === 'gran' && w[3] > 0.4 && t.y + tall * 60 > 155) return SNOGRAN;
    }
    const [fra, antall] = FORST[t.slag];
    return fra + Math.floor(tall * antall);
};
const TRAER: Vekst[] = ['lauv', 'bjork', 'gran', 'dod', 'taake'];
export const erTre = (v: Vekst) => TRAER.includes(v);

/** Hvor mange av småvekstene som tegnes, etter hvor mange ruter unna de er. De store synes lengst. */
const smaaDel = (s: Smaa, d: number, lav: boolean) => {
    if (s === 'stokk' || s === 'busk' || s === 'siv' || s === 'vannlilje')
        return d < 3 ? 1 : s === 'busk' ? 0.55 : 0.8;
    if (lav)
        return s === 'ranke'
            ? d < 2
                ? 0.5
                : 0.15
            : s === 'smaastein'
              ? d < 2
                  ? 0.5
                  : 0
              : d < 2
                ? 0.6
                : 0.35;
    return d < 2 ? 1 : d < 3 ? 0.65 : d < 4 ? 0.4 : 0.2;
};
const GRUTE = 12;
/** Småvekster ingen kan plukke: de er der for at skogbunnen skal leve. */
const SMAA = [
    'bregne',
    'taakebregne',
    'ranke',
    'vannlilje',
    'siv',
    'lyng',
    'kveke',
    'sopp',
    'lyssopp',
    'stokk',
    'smaastein',
    'glor',
    'skjell',
    'busk',
] as const;
type Smaa = (typeof SMAA)[number];
type Gressrute = {
    kule: T.Sphere;
    m: Float32Array;
    c: Float32Array;
    b: Float32Array;
    bc: Float32Array;
    smaa: Partial<Record<Smaa, Float32Array>>;
};

/* ---------- trærne som bilder ---------- */
const BILDER = 4,
    CELLE = 128;
/** Tar et bilde av hver tremodell når spillet starter, så skogen i det fjerne er de samme trærne. */
const fotografer = (tegner: T.WebGLRenderer, geo: T.BufferGeometry[]) => {
    const maal = new T.WebGLRenderTarget(BILDER * CELLE, BILDER * CELLE, {
            colorSpace: T.SRGBColorSpace,
            generateMipmaps: true,
            minFilter: T.LinearMipmapLinearFilter,
        }),
        scene = new T.Scene(),
        kamera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 200),
        mat = bladstoff(false),
        kant = felles.kantlys.value.clone(),
        sider: number[] = [];
    scene.fog = new T.FogExp2('#fff', 0);
    scene.add(new T.AmbientLight('#fff', Math.PI));
    felles.kantlys.value.setRGB(0, 0, 0);
    const for_ = tegner.getRenderTarget(),
        klar = tegner.getClearColor(new T.Color()),
        alfa = tegner.getClearAlpha(),
        auto = tegner.autoClear,
        skygge = tegner.shadowMap.enabled;
    tegner.setRenderTarget(maal);
    tegner.setClearColor(0x4a6a3a, 0);
    tegner.clear();
    tegner.autoClear = false;
    tegner.shadowMap.enabled = false;
    geo.forEach((g, i) => {
        let hoy = 0,
            ut = 0;
        const p = g.attributes.position,
            k = g.attributes.kort;
        for (let q = 0; q < p.count; q++) {
            const e = Math.hypot(k.getX(q), k.getY(q)) * 0.72;
            hoy = Math.max(hoy, p.getY(q) + e);
            ut = Math.max(ut, Math.hypot(p.getX(q), p.getZ(q)) + e);
        }
        const side = Math.max(hoy + 0.15, ut * 1.9);
        sider.push(side);
        const m = new T.InstancedMesh(g, mat, 1);
        m.setMatrixAt(0, M.identity());
        m.frustumCulled = false;
        scene.add(m);
        kamera.left = -side / 2;
        kamera.right = side / 2;
        kamera.top = side;
        kamera.bottom = 0;
        kamera.position.set(0, 0, 100);
        kamera.updateProjectionMatrix();
        maal.viewport.set((i % BILDER) * CELLE, Math.floor(i / BILDER) * CELLE, CELLE, CELLE);
        maal.scissor.copy(maal.viewport);
        maal.scissorTest = true;
        tegner.setRenderTarget(maal);
        tegner.render(scene, kamera);
        scene.remove(m);
        m.dispose();
    });
    felles.kantlys.value.copy(kant);
    tegner.setRenderTarget(for_);
    tegner.setClearColor(klar, alfa);
    tegner.autoClear = auto;
    tegner.shadowMap.enabled = skygge;
    mat.dispose();
    return { bilde: maal, sider };
};
const bildestoff = (bilde: T.Texture, hoy: boolean) => {
    const m = new T.MeshLambertMaterial({ map: bilde, alphaTest: 0.42, alphaToCoverage: hoy });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        kobleGjennomlys(s);
        s.uniforms.nattU = felles.natt;
        s.vertexShader =
            'attribute vec4 plass; attribute float bildeNr; varying vec3 vUlik; varying vec4 vHost;\n' +
            HOST +
            s.vertexShader
                .replace(
                    '#include <uv_vertex>',
                    `#include <uv_vertex>
 vMapUv = (vec2(mod(bildeNr, ${BILDER}.), floor(bildeNr / ${BILDER}.)) + uv) / ${BILDER}.;`
                )
                .replace(
                    '#include <begin_vertex>',
                    `vec3 transformed = plass.xyz;
 float ulik = fract(sin(dot(plass.xz, vec2(12.9898, 78.233))) * 43758.5453);
 vUlik = mix(vec3(1.), vec3(1.333, 1.189, 1.08), ulik);
 vHost = bildeNr < 4.5 || bildeNr > 10.5 ? host(plass.xz) : vec4(0.);
 float snoo = bildeNr > 4.5 && bildeNr < 6.5 ? smoothstep(120., 200., plass.y) * .6 : 0.;
 vUlik += snoo * vec3(5., 3.4, 4.6);`
                )
                .replace(
                    '#include <defaultnormal_vertex>',
                    'vec3 transformedNormal = normalize(vec3(position.x * 1.5, (position.y - .35) * 1.3, .75) + viewMatrix[1].xyz * .35);'
                )
                .replace(
                    '#include <project_vertex>',
                    // Bildet står rett opp, men lener seg mot deg når du ser det ovenfra.
                    `vec4 mvPosition = viewMatrix * vec4(transformed, 1.);
 vec3 oppV = viewMatrix[1].xyz; oppV = normalize(mix(oppV, vec3(0., 1., 0.), smoothstep(.25, .9, abs(oppV.z))));
 mvPosition.xyz += (vec3(1., 0., 0.) * position.x + oppV * position.y) * plass.w;
 gl_Position = projectionMatrix * mvPosition;`
                );
        s.fragmentShader =
            'varying vec3 vUlik; varying vec4 vHost;\n' +
            s.fragmentShader
                .replace(
                    '#include <map_fragment>',
                    `#include <map_fragment>
 diffuseColor.rgb *= vUlik;
 diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(.3, .6, .1)) * vHost.rgb * 1.55, vHost.a);`
                )
                .replace(
                    '#include <normal_fragment_begin>',
                    'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'
                );
    };
    m.customProgramCacheKey = () => 'taake-bilde';
    return m;
};
/** Mange bilder i ett tegnekall. Fem tall per tre. */
class Bilder {
    readonly m: T.Mesh<T.InstancedBufferGeometry, T.Material>;
    private plass: T.InstancedBufferAttribute;
    private nr: T.InstancedBufferAttribute;
    n = 0;
    private readonly maks: number;
    constructor(til: T.Object3D, mat: T.Material, maks: number) {
        this.maks = maks;
        const g = new T.InstancedBufferGeometry();
        g.setAttribute(
            'position',
            new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)
        );
        g.setAttribute(
            'normal',
            new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)
        );
        g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
        g.setIndex([0, 1, 2, 0, 2, 3]);
        this.plass = new T.InstancedBufferAttribute(new Float32Array(maks * 4), 4);
        this.nr = new T.InstancedBufferAttribute(new Float32Array(maks), 1);
        this.plass.setUsage(T.DynamicDrawUsage);
        this.nr.setUsage(T.DynamicDrawUsage);
        g.setAttribute('plass', this.plass);
        g.setAttribute('bildeNr', this.nr);
        this.m = new T.Mesh(g, mat);
        this.m.frustumCulled = false;
        til.add(this.m);
    }
    tom() {
        this.n = 0;
    }
    /** Ett tre fra ei liste med fem tall per tre. */
    ett(a: Float32Array, i: number) {
        if (this.n >= this.maks) return;
        const p = this.plass.array as Float32Array,
            o = this.n * 4;
        p[o] = a[i];
        p[o + 1] = a[i + 1];
        p[o + 2] = a[i + 2];
        p[o + 3] = a[i + 3];
        (this.nr.array as Float32Array)[this.n++] = a[i + 4];
    }
    alle(a: Float32Array) {
        for (let i = 0; i < a.length; i += 5) this.ett(a, i);
    }
    ferdig() {
        this.m.geometry.instanceCount = this.n;
        this.m.visible = this.n > 0;
        for (const [q, k] of [
            [this.plass, 4],
            [this.nr, 1],
        ] as const) {
            q.clearUpdateRanges();
            q.addUpdateRange(0, this.n * k);
            q.needsUpdate = true;
        }
    }
    dispose() {
        this.m.geometry.dispose();
    }
}

/* ---------- skyggene langt unna ---------- */
/** Skyggekartet rekker bare et stykke. Lenger ute får hvert tre en myk flekk, så det ikke svever. */
const flekkstoff = () => {
    const m = new T.MeshBasicMaterial({ color: '#0d2417', transparent: true, depthWrite: false });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.jegU = felles.jeg;
        s.uniforms.solU = felles.solRetning;
        s.uniforms.nattU = felles.natt;
        s.vertexShader =
            'attribute vec4 plass; attribute vec2 fall; varying vec3 vFlekk; uniform vec3 jegU, solU; uniform float nattU;\n' +
            s.vertexShader
                .replace(
                    '#include <begin_vertex>',
                    `vec2 sv = -solU.xz / max(solU.y, .5), vei = normalize(sv + 1e-4);
 vec2 fl = sv * plass.w * .85 + (vei * position.x * (1. + .45 * length(sv)) + vec2(-vei.y, vei.x) * position.z) * plass.w;
 vec3 transformed = plass.xyz + vec3(fl.x, dot(fl, fall) + .2, fl.y);
 float ut = length(plass.xz - jegU.xz);
 vFlekk = vec3(position.xz, smoothstep(30., 48., ut) * smoothstep(FLEKKUT, FLEKKUT * .6, ut) * (1. - .55 * nattU));`
                )
                .replace(
                    '#include <project_vertex>',
                    `#include <project_vertex>
 gl_Position = projectionMatrix * vec4(mvPosition.xyz * .988, 1.);`
                );
        s.fragmentShader =
            'varying vec3 vFlekk;\n' +
            s.fragmentShader.replace(
                '#include <color_fragment>',
                'diffuseColor.a = smoothstep(1., .3, length(vFlekk.xy)) * vFlekk.z * .5;'
            );
    };
    m.customProgramCacheKey = () => 'taake-flekk';
    return m;
};
const FLEKK: Partial<Record<Vekst, number>> = {
    lauv: 2.1,
    bjork: 1.25,
    gran: 1.55,
    dod: 0.9,
    taake: 1.9,
    gammel: 2.3,
};
class Flekker {
    private m: T.Mesh<T.InstancedBufferGeometry, T.Material>;
    private plass: T.InstancedBufferAttribute;
    private fall: T.InstancedBufferAttribute;
    private n = 0;
    private readonly maks: number;
    constructor(til: T.Object3D, maks: number, ut: number) {
        this.maks = maks;
        const g = new T.InstancedBufferGeometry();
        g.setAttribute(
            'position',
            new T.Float32BufferAttribute([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1], 3)
        );
        g.setIndex([0, 1, 2, 0, 2, 3]);
        this.plass = new T.InstancedBufferAttribute(new Float32Array(maks * 4), 4);
        this.fall = new T.InstancedBufferAttribute(new Float32Array(maks * 2), 2);
        this.plass.setUsage(T.DynamicDrawUsage);
        this.fall.setUsage(T.DynamicDrawUsage);
        g.setAttribute('plass', this.plass);
        g.setAttribute('fall', this.fall);
        const s = flekkstoff();
        (s as unknown as { defines: Record<string, string> }).defines = { FLEKKUT: `${ut}.` };
        this.m = new T.Mesh(g, s);
        this.m.name = 'flekker';
        this.m.frustumCulled = false;
        til.add(this.m);
    }
    tom() {
        this.n = 0;
    }
    legg(t: Ting, gx: number, gz: number) {
        if (this.n >= this.maks) return;
        (this.plass.array as Float32Array).set([t.x, t.y, t.z, FLEKK[t.slag]! * t.s], this.n * 4);
        (this.fall.array as Float32Array).set([gx, gz], this.n++ * 2);
    }
    ferdig() {
        this.m.geometry.instanceCount = this.n;
        this.m.visible = this.n > 0;
        this.plass.clearUpdateRanges();
        this.plass.addUpdateRange(0, this.n * 4);
        this.plass.needsUpdate = true;
        this.fall.clearUpdateRanges();
        this.fall.addUpdateRange(0, this.n * 2);
        this.fall.needsUpdate = true;
    }
    dispose() {
        this.m.geometry.dispose();
        this.m.material.dispose();
    }
}

const HAGE = [0.25, 0.46, 0.09];
/** Ruter med blomster som bare synes på avstand. */
const FRUTE = 24;
/** Kula rundt ei rute av marka og det som vokser der. Brukes til å se om ruta er i bildet. */
const rutekule = (i: number, j: number, side: number) => {
    let lav = 1e9,
        topp = -1e9;
    for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
        [0.5, 0.5],
    ]) {
        const y = bakke((i + a) * side, (j + b) * side);
        lav = Math.min(lav, y);
        topp = Math.max(topp, y);
    }
    return new T.Sphere(
        new T.Vector3((i + 0.5) * side, (lav + topp) / 2, (j + 0.5) * side),
        Math.hypot(side * 0.71, (topp - lav) / 2) + 1.8
    );
};
type Blomstrute = { kule: T.Sphere; m: Float32Array; c: Float32Array };
type Synlig = { kule: T.Sphere; med: boolean };
/**
 * Sant når noe i bildet ikke er tegnet. Ruter rett ved siden av linsa kan treffe det smale synsfeltet
 * uten å treffe det vide. De er ikke i bildet, og må ikke få lista til å bli fylt på nytt hver gang.
 */
const manglerNoe = (l: Synlig[]) =>
    l.some(
        (q) =>
            !q.med &&
            synsfelt.naa.intersectsSphere(q.kule) &&
            synsfelt.vidt.intersectsSphere(q.kule)
    );
/** Tar med det som er i bildet, og litt til på sidene, så lista varer mens du ser deg rundt. */
const velgSynlige = (l: Synlig[]) => {
    for (const q of l) q.med = !synsfelt.klar || synsfelt.vidt.intersectsSphere(q.kule);
};
export class Natur {
    private ruter = new Map<string, Rute>();
    private naer: Mange[];
    private mellom: (Mange | null)[];
    private los: Mange[];
    private bilderNaer: Bilder;
    private bilderFjern: Bilder;
    private fangst: { bilde: T.WebGLRenderTarget; sider: number[] };
    private gress: Mange;
    private gressUte: Mange;
    private blomst: Mange;
    private smaa: Record<Smaa, Mange>;
    /** Enklere blomster fra 12 meter og utover. På svake maskiner er alle enkle. */
    private blomstMidt: Mange | null = null;
    private blomstUte: Mange;
    private flekker: Flekker;
    private blomstruter = new Map<string, Blomstrute>();
    /** Rutene rundt deg, og om de er i bildet. */
    private gressliste: (Synlig & { g: Gressrute; del: number; d: number })[] = [];
    private blomstliste: (Synlig & { r: Blomstrute })[] = [];
    private blomstHer = '';
    private stoffer: T.Material[] = [];
    private gressruter = new Map<string, Gressrute>();
    private her = '';
    private gressHer = '';
    private valgt = { x: 1e9, z: 1e9 };
    private nr = 0;
    private mangler = true;
    /** Det eleven har hogd eller plukket, og når det er tilbake. */
    readonly borte = new Map<string, number>();
    /** Det som ristes i eller faller akkurat nå, tegnet for seg. */
    private levende = new Map<
        string,
        { t: Ting; art: number; ryst: number; fall: number; vei: number; ro: number }
    >();
    /** Så mange ruter unna du ser trær, og så langt de fine og de enklere modellene rekker. */
    readonly fjernt: number;
    private naerRuter: number;
    private d0: number;
    private d1: number;
    private gressRadius: number;

    constructor(til: T.Object3D, hoy: boolean, tegner: T.WebGLRenderer) {
        this.fjernt = hoy ? 13 : 8;
        this.naerRuter = hoy ? 3 : 2;
        this.d0 = hoy ? 40 : 18;
        this.d1 = hoy ? 122 : 85;
        this.gressRadius = hoy ? 4 : 2;
        const blad = bladstoff(hoy),
            fast = stoff();
        this.stoffer.push(blad, fast);
        const geo = MODELL.map((q) => q.naer());
        this.fangst = fotografer(tegner, geo.slice(0, ANTALLTRE));
        const bs = bildestoff(this.fangst.bilde.texture, hoy);
        this.stoffer.push(bs);
        this.naer = MODELL.map((q, i) =>
            new Mange(til, geo[i], q.maks[0], q.blad ? blad : fast).faste()
        );
        this.mellom = MODELL.map((q) =>
            q.mellom
                ? new Mange(
                      til,
                      q.mellom(),
                      q.maks[1],
                      q.blad ? blad : fast,
                      kvalitet.niva > 1
                  ).faste()
                : null
        );
        this.los = MODELL.map((q, i) => new Mange(til, geo[i], 10, q.blad ? blad : fast));
        MODELL.forEach((q, i) => {
            this.naer[i].m.name = `${q.slag}${i}`;
            if (this.mellom[i]) this.mellom[i]!.m.name = `${q.slag}${i} mellom`;
        });
        this.bilderNaer = new Bilder(til, bs, 3000);
        this.bilderFjern = new Bilder(til, bs, hoy ? 26000 : 11000);
        const ut = this.gressRadius * GRUTE - 2,
            gs = rekkevidde(stoff({ side: T.DoubleSide }, 'gress'), ut);
        this.gress = new Mange(til, mod.gress(hoy), hoy ? 12500 : 4200, gs, false).faste();
        this.gressUte = new Mange(til, mod.gressUte(), hoy ? 15000 : 3800, gs, false).faste();
        this.blomst = new Mange(til, mod.blomst(hoy), 900, gs, false).faste();
        if (hoy) this.blomstMidt = new Mange(til, mod.blomst(false), 900, gs, false).faste();
        const blomstUt = hoy ? 185 : 125,
            fs = rekkevidde(stoff({ side: T.DoubleSide }, 'gress'), blomstUt, ut);
        this.stoffer.push(fs);
        this.blomstUte = new Mange(
            til,
            mod.blomsterflekk(hoy ? 6 : 4),
            hoy ? 1200 : 520,
            fs,
            false
        ).faste();
        this.blomstUte.m.name = 'blomstUte';
        this.flekker = new Flekker(til, hoy ? 1400 : 700, hoy ? 190 : 125);
        if (this.blomstMidt) this.blomstMidt.m.receiveShadow = true;
        this.gress.m.receiveShadow =
            this.gressUte.m.receiveShadow =
            this.blomst.m.receiveShadow =
                true;
        const ss = rekkevidde(stoff({ side: T.DoubleSide }, 'smaa'), ut),
            sb = rekkevidde(bladstoff(hoy), ut);
        this.stoffer.push(gs, ss, sb);
        this.smaa = Object.fromEntries(
            SMAA.map((k) => {
                const m = new Mange(
                    til,
                    k === 'busk'
                        ? mod.busk(1)
                        : k === 'bregne' || k === 'taakebregne' || k === 'ranke'
                          ? mod[k](hoy)
                          : mod[k](),
                    k === 'stokk' ? 60 : k === 'bregne' ? 340 : k === 'ranke' ? 380 : 500,
                    k === 'busk' || k === 'ranke' ? sb : ss,
                    false
                ).faste();
                m.m.receiveShadow = true;
                m.m.name = k;
                return [k, m];
            })
        ) as Record<Smaa, Mange>;
    }
    /** Steder uten gress, for eksempel under gulvene elevene bygger. */
    /** Hagene i byen: der er det gress mellom husene. */
    byGress: ((x: number, z: number) => boolean) | null = null;
    utenGress: ((x: number, z: number) => boolean) | null = null;
    /** Her skal det ikke stå busker. */
    utenBusk: ((x: number, z: number) => boolean) | null = null;
    /** Regner ut gresset på nytt rundt et punkt. */
    glemGress(x: number, z: number, d: number) {
        for (let j = Math.floor((z - d) / GRUTE); j <= Math.floor((z + d) / GRUTE); j++)
            for (let i = Math.floor((x - d) / GRUTE); i <= Math.floor((x + d) / GRUTE); i++)
                this.gressruter.delete(`${i},${j}`);
        this.gressHer = '';
    }
    private hent(i: number, j: number) {
        const k = `${i},${j}`;
        let r = this.ruter.get(k);
        if (!r) {
            const l = lagRute(i, j),
                art = new Uint8Array(l.length),
                m = new Float32Array(l.length * 16);
            l.forEach((t, n) => {
                art[n] = utgave(t, rutetall(i * 31 + n, j, 77));
                M.compose(
                    P.set(t.x, t.y - 0.05, t.z),
                    Q.setFromAxisAngle(OPP, t.r),
                    S.setScalar(t.s)
                ).toArray(m, n * 16);
            });
            r = { ting: l, art, m, fjern: new Float32Array(0), fall: null, brukt: 0 };
            this.ruter.set(k, r);
            this.fyll(r);
        }
        r.brukt = this.nr;
        return r;
    }
    private skjult(t: Ting) {
        return this.borte.has(t.id) || this.levende.has(t.id);
    }
    private fyll(r: Rute) {
        const f: number[] = [];
        r.ting.forEach((t, n) => {
            const a = r.art[n];
            if (a < ANTALLTRE && !this.skjult(t))
                f.push(t.x, t.y - 0.1, t.z, this.fangst.sider[a] * t.s, a);
        });
        r.fjern = new Float32Array(f);
    }
    /** Alt som står nær et punkt, og som ikke er hogd eller plukket. */
    *naert(x: number, z: number, d: number): Generator<Ting> {
        const a = Math.floor((x - d) / RUTE),
            b = Math.floor((x + d) / RUTE),
            c = Math.floor((z - d) / RUTE),
            e = Math.floor((z + d) / RUTE);
        for (let j = c; j <= e; j++)
            for (let i = a; i <= b; i++)
                for (const t of this.hent(i, j).ting)
                    if (
                        Math.abs(t.x - x) < d &&
                        Math.abs(t.z - z) < d &&
                        !this.borte.has(t.id) &&
                        Math.hypot(t.x - x, t.z - z) < d
                    )
                        yield t;
    }
    ta(t: Ting, tilbake: number) {
        this.borte.set(t.id, tilbake);
        this.nyRute(t.id);
    }
    /** Tingen rister når du treffer den. */
    ryst(t: Ting) {
        const l = this.levende.get(t.id);
        if (l) {
            l.ryst = 1;
            l.ro = 4;
        } else {
            this.levende.set(t.id, { t, art: this.artAv(t), ryst: 1, fall: -1, vei: 0, ro: 4 });
            this.nyRute(t.id);
        }
    }
    /** Treet faller bort fra deg. Stein og leire synker sammen. */
    fell(t: Ting, vei: number, tilbake: number) {
        this.borte.set(t.id, tilbake);
        const l = this.levende.get(t.id);
        if (l) {
            l.fall = 0;
            l.vei = vei;
        }
    }
    tegnLevende(dt: number, falt: (t: Ting, vei: number) => void) {
        for (const m of this.los) m.tom();
        for (const [id, l] of this.levende) {
            const m = this.los[l.art],
                tre = erTre(l.t.slag);
            if (l.fall >= 0) {
                const f0 = l.fall;
                l.fall += dt * (tre ? 1.15 : 3);
                if (tre && f0 < 0.8 && l.fall >= 0.8) falt(l.t, l.vei);
                if (l.fall > (tre ? 1.35 : 1)) {
                    this.levende.delete(id);
                    continue;
                }
                if (tre) {
                    // Sakte først, så fort, og et lite hopp når det lander.
                    const v =
                            l.fall < 0.8
                                ? (l.fall / 0.8) ** 2.6 * 1.5
                                : 1.5 -
                                  Math.abs(Math.sin((l.fall - 0.8) * 9)) * 0.08 * (1.35 - l.fall),
                        s = l.t.s * (1 - Math.max(0, (l.fall - 1.1) / 0.25));
                    Q.setFromAxisAngle(new T.Vector3(Math.cos(l.vei), 0, -Math.sin(l.vei)), v);
                    Q2.setFromAxisAngle(OPP, l.t.r);
                    m.m.setMatrixAt(
                        m.m.count++,
                        M.compose(
                            P.set(l.t.x, l.t.y, l.t.z),
                            Q.multiply(Q2),
                            S.setScalar(Math.max(0.01, s))
                        )
                    );
                } else
                    m.legg(l.t.x, l.t.y - l.fall * 0.8, l.t.z, l.t.r, l.t.s * (1 - l.fall * 0.7));
                continue;
            }
            l.ryst = Math.max(0, l.ryst - dt * 3.2);
            l.ro -= dt;
            if (l.ro <= 0) {
                this.levende.delete(id);
                this.nyRute(id);
                continue;
            }
            const v = Math.sin(l.ryst * 22) * l.ryst * (tre ? 0.07 : 0.05);
            m.legg(
                l.t.x,
                l.t.y - 0.05,
                l.t.z,
                l.t.r,
                l.t.s * (1 + l.ryst * (tre ? 0.015 : 0.06)),
                v,
                v * 0.7
            );
        }
        for (const m of this.los) if (m.m.count || m.m.visible) m.ferdig();
    }
    private artAv(t: Ting) {
        const [i, j, n] = t.id.split(',').map(Number);
        return this.hent(i, j).art[n];
    }
    private nyRute(id: string) {
        const k = id.slice(0, id.lastIndexOf(',')),
            r = this.ruter.get(k);
        if (r) this.fyll(r);
        this.mangler = true;
        this.her = '';
        this.valgt.x = 1e9;
    }
    /** Rydder plass for noe som skal stå der for godt. */
    rydd(x: number, z: number, d: number) {
        for (const t of [...this.naert(x, z, d + 2)])
            if (Math.hypot(t.x - x, t.z - z) < d + BREDDE[t.slag] * t.s) this.ta(t, 1e9);
    }
    /** Trær og stein kommer tilbake etter en stund. */
    voks(na: number) {
        for (const [id, t] of this.borte)
            if (t <= na) {
                this.borte.delete(id);
                this.nyRute(id);
            }
    }
    kolliderer(x: number, z: number, r: number, ut: { x: number; z: number }) {
        for (const t of this.naert(x, z, 2.6)) {
            const b = BREDDE[t.slag];
            if (!b) continue;
            const m = b * t.s + r,
                dx = ut.x - t.x,
                dz = ut.z - t.z,
                d = Math.hypot(dx, dz);
            if (d < m && d > 1e-4) {
                ut.x = t.x + (dx / d) * m;
                ut.z = t.z + (dz / d) * m;
            }
        }
    }
    private lilje(x: number, z: number) {
        const f = landIPunkt(x, z, VEKT);
        return f[0] + f[1] + f[5] > 0.6;
    }
    private lagGress(i: number, j: number): Gressrute {
        const m: number[] = [],
            c: number[] = [],
            b: number[] = [],
            bc: number[] = [],
            smaa: Partial<Record<Smaa, number[]>> = {},
            f = [0, 0, 0],
            w = new Float32Array(6);
        const X0 = i * GRUTE,
            Z0 = j * GRUTE,
            lite = (k: Smaa, x: number, y: number, z: number, s: number, a: number, lut = 0) => {
                if (k === 'busk' && this.utenBusk?.(x, z)) return;
                Q.setFromAxisAngle(OPP, a);
                if (lut) Q.multiply(Q2.setFromAxisAngle(HOYRE, lut));
                M.compose(P.set(x, y, z), Q, S.setScalar(s));
                (smaa[k] ??= []).push(...M.elements);
            };
        // Høyden i et lite rutenett først. Da slipper hvert strå å regne den ut selv.
        const D = GRUTE / 4,
            hs = new Float32Array(36);
        for (let q = 0; q < 6; q++)
            for (let p = 0; p < 6; p++)
                hs[q * 6 + p] = hoyde(X0 + (p - 0.5) * D, Z0 + (q - 0.5) * D);
        // Tettere gress på maskiner som tåler det.
        const antall = this.gressRadius > 2 ? 450 : 330;
        for (let k = 0; k < antall; k++) {
            const x = X0 + rutetall(i, j, k * 2 + 7) * GRUTE,
                z = Z0 + rutetall(j, i, k * 2 + 8) * GRUTE;
            const iBy = Math.hypot(x, z) < BYRADIUS + 1;
            if ((iBy && !this.byGress?.(x, z)) || this.utenGress?.(x, z)) continue;
            if (bartPaaUtkikken(x, z)) continue;
            const v = veiVed(x, z, V1);
            if (v.d < (v.bred < 2 ? 2 : 3.3)) continue;
            const e = elvVed(x, z, V1);
            const hoyKvalitet = this.gressRadius > 2;
            const elveD = Math.min(e.d - e.bred, tjernVed(x, z, TJ).d);
            if (elveD < 1.2) {
                // Vannliljer på det grunne i tjernene, i klynger.
                if (
                    TJ.d < -1.2 &&
                    TJ.d > -7 &&
                    k < 200 &&
                    stoy(x / 7, z / 7) > 0.12 &&
                    this.lilje(x, z)
                )
                    lite('vannlilje', x, TJ.y + 0.02, z, 0.7 + rutetall(k, i, j) * 0.7, k);
                continue;
            }
            const fx = (x - X0) / D + 0.5,
                fz = (z - Z0) / D + 0.5,
                a0 = Math.min(4, Math.floor(fx)),
                b0 = Math.min(4, Math.floor(fz)),
                u = fx - a0,
                t = fz - b0,
                q = b0 * 6 + a0,
                gx = (hs[q + 1] - hs[q] + hs[q + 7] - hs[q + 6]) / (2 * D),
                gz = (hs[q + 6] - hs[q] + hs[q + 7] - hs[q + 1]) / (2 * D),
                h =
                    (hs[q] * (1 - u) + hs[q + 1] * u) * (1 - t) +
                    (hs[q + 6] * (1 - u) + hs[q + 7] * u) * t;
            if (h < 0.7) continue;
            const br = Math.hypot(gx, gz);
            landIPunkt(x, z, w);
            const tilf = rutetall(k, i * 7 + 3, j),
                ar = rutetall(k, j, i + 5) * 6.283,
                eng = stoy(x / 21, z / 21),
                y = bakke(x, z);
            // Ranker henger utfor stupene, i tepper med bart berg imellom. De følger hellingen på veggen.
            if (
                k > 45 &&
                k < (hoyKvalitet ? 240 : 150) &&
                br > 1.6 &&
                h > 2 &&
                w[3] + w[4] < 0.35 &&
                stoy(x / 11 + 60, z / 11) + stoy(h / 7, x / 40) * 0.35 > 0.12
            )
                lite('ranke', x, y, z, 0.9 + tilf * 0.85, Math.atan2(-gx, -gz), -Math.atan(1 / br));
            // Småvekster: hver landsdel har sine egne.
            if (k < 46 && br < 0.85 && !iBy) {
                const st = 0.75 + tilf * 0.6;
                if (elveD < 5 && w[0] + w[1] + w[2] > 0.5) {
                    if (k < 20) lite('siv', x, y, z, st, ar);
                    continue;
                }
                if (h < 1.6) {
                    if (k < 3 && w[4] < 0.4) lite('skjell', x, y, z, st, ar);
                    continue;
                }
                if (w[1] > 0.45) {
                    if (k < 22 && eng > -0.35) lite('bregne', x, y, z, st * 1.15, ar);
                    else if (k === 23 && tilf < 0.4) lite('stokk', x, y, z, 0.8 + tilf, ar);
                    else if (k === 24 && tilf < 0.75) lite('sopp', x, y, z, st, ar);
                    else if (k > 25 && k < 28 && eng > 0) lite('busk', x, y - 0.1, z, st, ar);
                } else if (w[5] > 0.45) {
                    if (k < 7 && eng > -0.1) lite('lyssopp', x, y, z, st, ar);
                    else if (k < 13) lite('taakebregne', x, y, z, st, ar);
                } else if (w[4] > 0.45) {
                    if (k < 6) lite('glor', x, y, z, st * 1.2, ar);
                    else if (k < 14 && eng > 0) lite('kveke', x, y, z, st, ar);
                } else if (w[3] > 0.4) {
                    // Lyngen blir lavere og mer spredt jo nærmere snøen du kommer.
                    if (k < 30 && h < 203 && eng > (h < 170 ? -0.2 : -0.05))
                        lite('lyng', x, y, z, st * (h < 170 ? 1.2 : 0.95), ar);
                    else if (h > 205) {
                        // Oppe i snøen stikker steinen bare fram noen få steder.
                        if (k > 29 && k < 36 && stoy(x / 14, z / 14 + 9) > 0.24)
                            lite('smaastein', x, y - br * 0.45, z, st * 1.3, ar);
                    } else if (k > 29 && k < 34 && stoy(x / 19, z / 19 + 9) > -0.1)
                        lite('smaastein', x, y - br * 0.45, z, st * 1.3, ar);
                } else {
                    if (k < 2) lite('smaastein', x, y - br * 0.45, z, st, ar);
                    else if (k < 12 && eng < -0.25) lite('bregne', x, y, z, st * 0.9, ar);
                    else if (k === 18 && tilf < 0.07) lite('stokk', x, y, z, 0.8 + tilf * 4, ar);
                    else if (k < 34 && k > 18 && stoy(x / 30 + 7, z / 30 + 50) > 0.3)
                        lite('kveke', x, y, z, st, ar);
                    else if (k < 16 && w[2] > 0.5) lite('kveke', x, y, z, st, ar);
                    else if (k === 17 && eng > 0.05) lite('busk', x, y - 0.1, z, st, ar);
                }
            }
            const tett = w[0] + w[1] * 0.75 + w[2] * 0.6 + w[3] * 0.4 + w[5] * 0.5;
            if (rutetall(i + k, j, 3) > tett * (0.78 + 0.5 * eng)) continue;
            if (h < 1.6 || br > 0.7 || (w[3] > 0.3 && h > 200)) continue;
            bakkefarge(x, z, h, br, f);
            if (iBy) [f[0], f[1], f[2]] = HAGE;
            const s = (0.75 + tilf * 0.7) * (1 + 0.35 * eng);
            N.set(-gx, 1, -gz).normalize();
            Q.setFromUnitVectors(OPP, N).multiply(Q2.setFromAxisAngle(OPP, ar));
            M.compose(P.set(x, y, z), Q, S.setScalar(s));
            const felt = blomsterfelt(x, z),
                blom =
                    w[0] + w[2] + w[1] * 0.5 + w[3] * 0.6 > 0.5 &&
                    (felt > 0.3 ? k % 3 === 0 : felt > 0.05 ? k % 23 === 0 : false);
            if (blom) {
                b.push(...M.elements);
                bc.push(...BLOMST[blomstefarge(x, z, eng, k % 5 === 0 ? 1 : 0)]);
            } else {
                m.push(...M.elements);
                c.push(f[0], f[1], f[2]);
            }
        }
        return {
            m: new Float32Array(m),
            c: new Float32Array(c),
            b: new Float32Array(b),
            bc: new Float32Array(bc),
            kule: rutekule(i, j, GRUTE),
            smaa: Object.fromEntries(
                Object.entries(smaa).map(([k, l]) => [k, new Float32Array(l)])
            ),
        };
    }
    private leggGress(cx: number, cz: number, ms: number) {
        const R = this.gressRadius,
            i0 = Math.floor(cx / GRUTE),
            j0 = Math.floor(cz / GRUTE),
            k = `${i0},${j0}`;
        if (k !== this.gressHer) {
            const start = performance.now(),
                liste = this.gressliste;
            let mangler = false;
            liste.length = 0;
            for (let d = 0; d <= R; d++)
                for (let j = -d; j <= d; j++)
                    for (let i = -d; i <= d; i++) {
                        if (Math.max(Math.abs(i), Math.abs(j)) !== d) continue;
                        const n = `${i0 + i},${j0 + j}`;
                        let g = this.gressruter.get(n);
                        if (!g) {
                            if (d > 1 && performance.now() - start > ms) {
                                mangler = true;
                                continue;
                            }
                            this.gressruter.set(n, (g = this.lagGress(i0 + i, j0 + j)));
                        }
                        // Glissere og grovere lenger ute, der du ikke ser forskjellen.
                        const del =
                            d < 2 ? (R < 3 ? 0.52 : 0.92) : R < 3 ? 0.38 : d < 3 ? 0.7 : 0.4;
                        liste.push({ kule: g.kule, med: false, g, del, d });
                    }
            if (!mangler) this.gressHer = k;
        } else if (!manglerNoe(this.gressliste)) return;
        const liste = this.gressliste;
        velgSynlige(liste);
        const fyll = (m: Mange, a: 'm' | 'b', f: 'c' | 'bc', med: (naer: boolean) => boolean) => {
            m.tom();
            if (!m.m.instanceColor) m.m.setColorAt(0, new T.Color());
            const c = m.m.instanceColor!.array as Float32Array;
            for (const { g, del, d, med: synlig } of liste) {
                if (!synlig || !med(d < 2)) continue;
                const fra = m.m.count;
                m.leggMange(g[a].subarray(0, Math.ceil((g[a].length / 16) * del) * 16));
                c.set(g[f].subarray(0, (m.m.count - fra) * 3), fra * 3);
            }
            m.ferdig();
        };
        fyll(this.gress, 'm', 'c', (n) => n);
        fyll(this.gressUte, 'm', 'c', (n) => !n);
        const midt = this.blomstMidt;
        fyll(this.blomst, 'b', 'bc', (n) => n || !midt);
        if (midt) fyll(midt, 'b', 'bc', (n) => !n);
        for (const s of SMAA) {
            const m = this.smaa[s];
            m.tom();
            for (const { g, d, med } of liste) {
                const a = g.smaa[s];
                if (!a || !med) continue;
                const n = a.length / 16;
                m.leggMange(a.subarray(0, Math.round(n * smaaDel(s, d, R < 3)) * 16));
            }
            m.ferdig();
        }
        if (this.gressruter.size > 420) this.gressruter.clear();
    }
    /** Deler det nærmeste i fine modeller, enklere modeller og bilder, etter hvor langt unna hver ting er. */
    private velg(cx: number, cz: number) {
        this.valgt.x = cx;
        this.valgt.z = cz;
        const R = this.naerRuter,
            i0 = Math.floor(cx / RUTE),
            j0 = Math.floor(cz / RUTE),
            a2 = this.d0 * this.d0,
            b2 = this.d1 * this.d1;
        for (const m of this.naer) m.tom();
        for (const m of this.mellom) m?.tom();
        this.bilderNaer.tom();
        this.flekker.tom();
        for (let j = -R; j <= R; j++)
            for (let i = -R; i <= R; i++) {
                const r = this.ruter.get(`${i0 + i},${j0 + j}`);
                if (!r) continue;
                let f = 0;
                for (let n = 0; n < r.ting.length; n++) {
                    const t = r.ting[n],
                        a = r.art[n];
                    if (this.skjult(t)) continue;
                    const tre = a < ANTALLTRE,
                        fn = f;
                    if (tre) f += 5;
                    // Store trær og steiner beholder den fine modellen lenger.
                    const d2 = (t.x - cx) ** 2 + (t.z - cz) ** 2,
                        d = d2 / (t.s * t.s);
                    if (tre && d2 > 700) {
                        const g = (r.fall ??= this.fallUnder(r));
                        this.flekker.legg(t, g[n * 2], g[n * 2 + 1]);
                    }
                    let m: Mange | null = null;
                    if (d < a2 || (!this.mellom[a] && !tre && d < a2 * 3)) m = this.naer[a];
                    else if (d < b2) m = this.mellom[a];
                    if (m && m.m.count < m.maks) m.en(r.m, n);
                    else if (tre) this.bilderNaer.ett(r.fjern, fn);
                }
            }
        for (const m of this.naer) m.ferdig();
        for (const m of this.mellom) m?.ferdig();
        this.bilderNaer.ferdig();
        this.flekker.ferdig();
    }
    private fallUnder(r: Rute) {
        const f = new Float32Array(r.ting.length * 2);
        r.ting.forEach((t, n) => {
            if (r.art[n] >= ANTALLTRE) return;
            const h = bakke(t.x, t.z);
            f[n * 2] = (bakke(t.x + 3, t.z) - h) / 3;
            f[n * 2 + 1] = (bakke(t.x, t.z + 3) - h) / 3;
        });
        return f;
    }
    private lagBlomstrute(i: number, j: number) {
        const m: number[] = [],
            c: number[] = [],
            D = FRUTE / 6;
        for (let k = 0; k < 36; k++) {
            const x = (i + ((k % 6) + rutetall(i + k, j, 61)) / 6) * FRUTE,
                z = (j + (Math.floor(k / 6) + rutetall(j - k, i, 62)) / 6) * FRUTE;
            if (blomsterfelt(x, z) < 0.27 || Math.hypot(x, z) < BYRADIUS + 4) continue;
            landIPunkt(x, z, VEKT);
            if (VEKT[0] + VEKT[2] + VEKT[1] * 0.5 < 0.5) continue;
            const v = veiVed(x, z, V1);
            if (v.d < v.bred + 2) continue;
            const e = elvVed(x, z, V1);
            if (e.d < e.bred + 3 || tjernVed(x, z, TJ).d < 2) continue;
            const h = bakke(x, z),
                gx = (bakke(x + D / 2, z) - h) / (D / 2),
                gz = (bakke(x, z + D / 2) - h) / (D / 2);
            if (h < 1.8 || Math.hypot(gx, gz) > 0.6 || this.utenGress?.(x, z)) continue;
            Q.setFromUnitVectors(OPP, N.set(-gx, 1, -gz).normalize());
            Q.multiply(Q2.setFromAxisAngle(OPP, k * 1.7));
            M.compose(P.set(x, h, z), Q, S.setScalar(0.9 + rutetall(k, i, j) * 0.5));
            m.push(...M.elements);
            c.push(...BLOMST[blomstefarge(x, z, stoy(x / 21, z / 21), k % 6 === 0 ? 1 : 0)]);
        }
        return { kule: rutekule(i, j, FRUTE), m: new Float32Array(m), c: new Float32Array(c) };
    }
    /** Blomsterengene synes også der gresset er krympet bort. */
    private leggBlomster(cx: number, cz: number, ms: number) {
        const i0 = Math.floor(cx / FRUTE),
            j0 = Math.floor(cz / FRUTE),
            k = `${i0},${j0}`;
        if (k !== this.blomstHer) {
            const R = this.gressRadius > 2 ? 7 : 5,
                t = performance.now();
            let mangler = false;
            this.blomstliste.length = 0;
            for (let d = 1; d <= R; d++)
                for (let j = -d; j <= d; j++)
                    for (let i = -d; i <= d; i++) {
                        if (Math.max(Math.abs(i), Math.abs(j)) !== d) continue;
                        const n = `${i0 + i},${j0 + j}`;
                        let r = this.blomstruter.get(n);
                        if (!r) {
                            if (performance.now() - t > ms) {
                                mangler = true;
                                continue;
                            }
                            this.blomstruter.set(n, (r = this.lagBlomstrute(i0 + i, j0 + j)));
                        }
                        if (r.m.length) this.blomstliste.push({ kule: r.kule, med: false, r });
                    }
            if (!mangler) this.blomstHer = k;
        } else if (!manglerNoe(this.blomstliste)) return;
        velgSynlige(this.blomstliste);
        const b = this.blomstUte;
        b.tom();
        if (!b.m.instanceColor) b.m.setColorAt(0, new T.Color());
        const c = b.m.instanceColor!.array as Float32Array;
        for (const { r, med } of this.blomstliste) {
            if (!med) continue;
            const fra = b.m.count;
            b.leggMange(r.m);
            c.set(r.c.subarray(0, (b.m.count - fra) * 3), fra * 3);
        }
        b.ferdig();
        if (this.blomstruter.size > 900) this.blomstruter.clear();
    }
    oppdater(cx: number, cz: number, ms: number) {
        this.leggGress(cx, cz, ms);
        this.leggBlomster(cx, cz, ms * 0.4);
        const i0 = Math.floor(cx / RUTE),
            j0 = Math.floor(cz / RUTE),
            k = `${i0},${j0}`;
        if (k !== this.her || this.mangler) {
            this.nr++;
            const t = performance.now(),
                fjern: Rute[] = [];
            let mangler = false;
            for (let d = 0; d <= this.fjernt; d++)
                for (let j = -d; j <= d; j++)
                    for (let i = -d; i <= d; i++) {
                        if (
                            Math.max(Math.abs(i), Math.abs(j)) !== d ||
                            i * i + j * j > (this.fjernt + 0.5) ** 2
                        )
                            continue;
                        const finnes = this.ruter.has(`${i0 + i},${j0 + j}`);
                        if (!finnes && d > 1 && performance.now() - t > ms) {
                            mangler = true;
                            continue;
                        }
                        const r = this.hent(i0 + i, j0 + j);
                        if (d > this.naerRuter) fjern.push(r);
                    }
            this.mangler = mangler;
            this.her = k;
            this.bilderFjern.tom();
            for (const r of fjern) this.bilderFjern.alle(r.fjern);
            this.bilderFjern.ferdig();
            this.valgt.x = 1e9;
            if (this.ruter.size > 1500)
                for (const [n, r] of this.ruter) if (this.nr - r.brukt > 60) this.ruter.delete(n);
        }
        if (Math.abs(cx - this.valgt.x) + Math.abs(cz - this.valgt.z) > 5) this.velg(cx, cz);
    }
    dispose() {
        for (const m of [
            ...this.naer,
            ...this.mellom,
            ...this.los,
            this.gress,
            this.gressUte,
            this.blomst,
            this.blomstMidt,
            this.blomstUte,
            ...Object.values(this.smaa),
        ])
            if (m) {
                m.m.geometry.dispose();
                m.m.dispose();
            }
        this.bilderNaer.dispose();
        this.flekker.dispose();
        this.bilderFjern.dispose();
        this.fangst.bilde.dispose();
        for (const m of this.stoffer) m.dispose();
    }
}
