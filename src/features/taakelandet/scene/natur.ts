// Tegner det som vokser rundt eleven, i tre trinn: fine modeller nær deg, enklere litt lenger unna,
// og flate bilder av de samme trærne i det fjerne. Hver rute regnes ut én gang.

import * as T from 'three';
import { BYRADIUS, UTKIKKEN, bakke, elvVed, hoyde, veiVed, markI } from '../regler/kart';
import {
    BREDDE,
    KRONE,
    RUTE,
    lagRute,
    lysning,
    tetthet,
    traakk,
    type Ting,
    type Vekst,
} from '../regler/natur';
import type { Former } from '../regler/flater';
import { tjernVed } from '../regler/former';
import { JORDRAND, paaJordet } from '../regler/jorder';
import { bland, jevn, klem, rutetall, stoy } from '../regler/tall';
import * as bunn from './bunn';
import {
    HOST,
    Mange,
    bladstoff,
    egneFarger,
    felles,
    hvitfarge,
    kobleDis,
    kobleGjennomlys,
    kvalitet,
    lettDis,
    rekkevidde,
    stoff,
} from './bygg';
import { Fjernskog } from './fjernskog';
import { J, Jordene, jordfarge } from './jorder';
import { synsfelt } from './kamera';
import { vedOya } from '../regler/oya';
import { BLOMST, bakkefarge, blomstefarge, vassefelt, blomsterfelt } from './land';
import { bartPaaUtkikken, blomsterkant } from './utkikk';
import { KJEMPER, TREFORMER, rotbein, type Treform } from './traer';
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
    AKSE = new T.Vector3(),
    N = new T.Vector3();

type Modell = {
    slag: Vekst;
    naer: () => T.BufferGeometry;
    mellom: (() => T.BufferGeometry) | null;
    /** Blader på kort, eller faste ting. */
    blad: boolean;
    maks: [number, number];
    /** Har et bilde, og synes helt til horisonten. */
    bilde?: boolean;
    /** Hvor mye lenger unna enn vanlig den fine modellen brukes. */
    syn: number;
    /** Får høstfarger noen steder, og om formen er tung nok til å holde seg stille i vinden. */
    host?: boolean;
};
const MODELL: Modell[] = [],
    /** Første nummer og antall for hver gruppe. */
    GRUPPE = {} as Record<string, [fra: number, antall: number]>;
const gruppe = (
    navn: string,
    slag: Vekst,
    l: Treform[],
    maks: [number, number],
    syn = 1,
    host = false
) => {
    GRUPPE[navn] = [MODELL.length, l.length];
    for (const q of l) MODELL.push({ slag, ...q, blad: true, maks, bilde: true, syn, host });
};
const ting = (slag: Vekst, f: (d: number) => T.BufferGeometry, lod = true, blad = false) => {
    GRUPPE[slag] = [MODELL.length, 1];
    MODELL.push({
        slag,
        naer: () => f(2),
        mellom: lod ? () => f(1) : null,
        blad,
        maks: lod ? [60, 160] : [120, 0],
        syn: 1,
    });
};
/** Alle modellene. Rekkefølgen er nummeret deres. De som har bilder ligger først. */
gruppe('lauv', 'lauv', TREFORMER.lauv, [50, 300], 1, true);
gruppe('bjork', 'bjork', TREFORMER.bjork, [50, 260], 1, true);
gruppe('gran', 'gran', TREFORMER.gran, [70, 460]);
gruppe('furu', 'furu', TREFORMER.furu, [50, 300]);
gruppe('kystfuru', 'furu', TREFORMER.kystfuru, [40, 160]);
gruppe('fjellbjork', 'bjork', TREFORMER.fjellbjork, [40, 160]);
gruppe('gadd', 'gran', TREFORMER.gadd, [20, 80]);
gruppe('dod', 'dod', TREFORMER.dod, [40, 160]);
gruppe('taake', 'taake', TREFORMER.taake, [60, 260]);
gruppe('ung', 'ung', TREFORMER.ung, [40, 160], 0.75, true);
gruppe('kjempe', 'gammel', TREFORMER.kjempe, [8, 20], 2.2);
gruppe(
    'busk',
    'busk',
    [
        { naer: () => mod.busk(0), mellom: () => mod.busk(0) },
        { naer: () => mod.busk(1), mellom: () => mod.busk(1) },
        { naer: () => bunn.storbusk(), mellom: () => bunn.storbusk(false) },
    ],
    [50, 200],
    0.75,
    true
);
gruppe(
    'blokk',
    'blokk',
    // De to siste er basalt fra Ildlandet og stein fra Tåkelandet.
    [0, 1, 2, 3].map((n) => ({ naer: () => bunn.blokk(n, 2), mellom: () => bunn.blokk(n, 1) })),
    [40, 160]
);
const ANTALLBILDE = MODELL.length;
ting('velt', (d) => bunn.velt(d > 1), true, true);
ting('stein', mod.stein);
ting('kobber', mod.kobberstein);
ting('leire', mod.leire, false);
ting('urt', mod.urt, false, true);
ting('pinne', bunn.pinne, false);
ting('smaastein', bunn.smaastein, false);
ting('siv', bunn.siv, false, true);
ting('jern', mod.jernstein);
ting('varmestein', mod.varmestein);
ting('stjernemalm', mod.stjernemalm);
ting('silke', mod.silkesekk, false, true);
ting('tonne', mod.drivtonne, false);
ting('is', mod.iskrystall, false);
/** Skogholt sett på flere kilometers avstand: en rad av de samme trærne i ett bilde. */
const HOLT: { traer: [string, number, number][]; host: boolean }[] = [
    {
        traer: [
            ['lauv', 0, -15],
            ['lauv', 2, -4],
            ['bjork', 0, 5],
            ['lauv', 1, 12],
            ['lauv', 0, 20],
        ],
        host: true,
    },
    {
        traer: [
            ['gran', 0, -18],
            ['gran', 2, -11],
            ['furu', 0, -4],
            ['gran', 1, 3],
            ['gran', 0, 11],
            ['gran', 2, 18],
        ],
        host: false,
    },
    {
        traer: [
            ['bjork', 0, -17],
            ['bjork', 1, -7],
            ['gran', 2, 1],
            ['bjork', 0, 9],
            ['bjork', 2, 18],
        ],
        host: true,
    },
    {
        traer: [
            ['taake', 0, -14],
            ['taake', 1, -2],
            ['taake', 0, 14],
        ],
        host: false,
    },
    // I bratte fjellsider er holtene smale, så de ikke blir hengende i lufta.
    {
        traer: [
            ['gran', 0, -5],
            ['gran', 2, 1],
            ['gran', 1, 6],
        ],
        host: false,
    },
    {
        traer: [
            ['kystfuru', 0, -14],
            ['kystfuru', 1, 0],
            ['kystfuru', 0, 13],
        ],
        host: false,
    },
    {
        traer: [
            ['dod', 0, -13],
            ['dod', 1, 0],
            ['dod', 0, 15],
        ],
        host: false,
    },
];
const ANTALLFOTO = ANTALLBILDE + HOLT.length;
const w = new Float32Array(6),
    LETT = { paa: false };
/** Eika i Dalen, grana i Storskogen, den brente i Ildlandet eller viftetreet i Tåkelandet. */
const kjempeform = (x: number, z: number) => {
    markI(x, z, w);
    return w[4] > 0.4 ? 2 : w[5] > 0.4 ? 3 : w[1] > 0.45 ? 1 : 0;
};
/** Samme tre ser ulikt ut der det vokser: vindbøyd furu ved havet, snø på grana i fjellet. */
const utgave = (t: Ting, tall: number) => {
    const en = (navn: string, bare?: number[]) => {
        const [fra, antall] = GRUPPE[navn];
        // Svake maskiner får én form av hvert slag. Hver form koster to tegnekall.
        if (LETT.paa) return fra + (bare?.[0] ?? 0);
        return fra + (bare ? bare[Math.floor(tall * bare.length)] : Math.floor(tall * antall));
    };
    markI(t.x, t.z, w);
    switch (t.slag) {
        case 'lauv':
            return en('lauv', t.s > (LETT.paa ? 1.05 : 1.12) ? [2, 0, 2] : [0, 1, 3, 1, 0]);
        case 'bjork':
            return w[3] > 0.35 && t.y > 80 ? en('fjellbjork') : en('bjork');
        case 'gran':
            if (w[3] > 0.35 && t.y + tall * 60 > 130) return en('gran', [3]);
            if (w[1] > 0.4 && tall < 0.075)
                return GRUPPE.gadd[0] + (LETT.paa || tall < 0.04 ? 0 : 1);
            // I Storskogen er det så mye gran at også svake maskiner trenger to.
            return en('gran', LETT.paa && tall > 0.5 ? [1] : [0, 1, 2]);
        case 'furu':
            // På kanten av stupet har vinden bøyd dem, som ute ved havet.
            return w[2] > 0.45 || Math.hypot(t.x - UTKIKKEN.x, t.z - UTKIKKEN.z) < 40
                ? en('kystfuru')
                : en('furu');
        case 'ung':
            if (w[1] > 0.45) return en('ung', [2, 2, 1, 0]);
            return w[3] > 0.4
                ? en('ung', [2])
                : w[2] > 0.5
                  ? en('ung', [1])
                  : en('ung', [0, 1, 0, 1, 2]);
        case 'gammel':
            return GRUPPE.kjempe[0] + kjempeform(t.x, t.z);
        case 'blokk':
            return en('blokk', w[4] > 0.4 ? [2] : w[5] > 0.4 ? [3] : [0, 1]);
        case 'busk':
            return en('busk', t.s > 0.98 ? [2] : w[1] > 0.4 ? [1] : [0, 1]);
    }
    return en(t.slag);
};
const TRAER: Vekst[] = ['lauv', 'bjork', 'gran', 'furu', 'ung', 'dod', 'taake'];
/** Fargene på løvet som drysser når du hogger. */
export const LOVFARGE: Partial<Record<Vekst, string[]>> = {
    lauv: ['#9fce5a', '#6fa845', '#c6dd6a'],
    bjork: ['#b9d94e', '#8dbb45'],
    gran: ['#2f7a56', '#3f9a68'],
    furu: ['#2f6f4c', '#5a9a5c'],
    dod: ['#8a6a52', '#b8977c'],
    taake: ['#b98cf0', '#7ef0dc'],
};
export const erTre = (v: Vekst) => TRAER.includes(v);
/** Ved havet lener alle furuene seg bort fra vinden. Ellers står trærne hver sin vei. */
const dreining = (t: Ting, art: number) =>
    art >= GRUPPE.kystfuru[0] && art < GRUPPE.kystfuru[0] + 2 ? 0.7 + Math.sin(t.r) * 0.35 : t.r;

const GRUTE = 12,
    /** Blomstene er små og ville. */
    VILL = 0.62;
/** Småvekster ingen kan plukke: de er der for at skogbunnen skal leve. */
const SMAA = [
    'storbregne',
    'taakebregne',
    'blaabaer',
    'lovdekke',
    'mosepute',
    'geitrams',
    'hundekjeks',
    'myrull',
    'strandgress',
    'ranke',
    'vannlilje',
    'siv',
    'lyng',
    'lavendel',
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
/** Småvekstene som er laget av blader fra arket, og hvor mange av hver det er plass til på vanlig bildevalg. */
const BLADET: Smaa[] = [
    'lavendel',
    'storbregne',
    'taakebregne',
    'blaabaer',
    'lovdekke',
    'stokk',
    'geitrams',
    'hundekjeks',
    'myrull',
    'ranke',
    'busk',
];
const SMAAMAKS: Partial<Record<Smaa, number>> = {
    stokk: 60,
    storbregne: 620,
    blaabaer: 520,
    lovdekke: 900,
    mosepute: 300,
    strandgress: 620,
    ranke: 380,
    lavendel: 1100,
};
/** Hvor mange av småvekstene som tegnes, etter hvor langt ut i ringen de er (0-1). De store synes lengst. */
const smaaDel = (s: Smaa, u: number, lav: boolean) => {
    if (s === 'stokk' || s === 'siv' || s === 'vannlilje' || s === 'busk') return u < 0.7 ? 1 : 0.7;
    if (s === 'lovdekke') return u < 0.35 ? 1 : u < 0.5 ? 0.5 : 0;
    if (lav) return s === 'ranke' ? (u < 0.9 ? 0.5 : 0.15) : u < 0.9 ? 0.75 : 0.42;
    if (s === 'mosepute') return u < 0.4 ? 1 : u < 0.6 ? 0.4 : 0;
    if (s === 'smaastein' || s === 'blaabaer' || s === 'sopp')
        return u < 0.5 ? 1 : u < 0.75 ? 0.5 : 0.15;
    return u < 0.5 ? 1 : u < 0.75 ? 0.75 : 0.5;
};
type Gressrute = {
    kule: T.Sphere;
    m: Float32Array;
    c: Float32Array;
    /** Det høye gresset du vasser i. */
    h: Float32Array;
    hc: Float32Array;
    b: Float32Array;
    bc: Float32Array;
    smaa: Partial<Record<Smaa, Float32Array>>;
};

/* ---------- trærne som bilder ---------- */
const BILDER = Math.ceil(Math.sqrt(ANTALLFOTO));
/** Litt tom plass øverst i hvert bilde. Ellers lekker roten av nabobildet inn som en strek over treet. */
const LUFT = 1.05;
/** Tar et bilde av hver tremodell første gang den trengs, så skogen i det fjerne er de samme trærne. */
class Fotograf {
    readonly maal: T.WebGLRenderTarget;
    /** Høyden på hvert bilde i meter, og bredden, høstfargen og snøen til skyggeleggeren. */
    readonly hoyder = new Float32Array(ANTALLFOTO);
    readonly former = { value: Array.from({ length: ANTALLFOTO }, () => new T.Vector3(1, 0, 0)) };
    private scene = new T.Scene();
    private kamera = new T.OrthographicCamera(-1, 1, 1, 0, 1, 200);
    private mat = bladstoff(false);
    private tegner: T.WebGLRenderer;
    private celle: number;
    private tom = true;
    constructor(tegner: T.WebGLRenderer, celle: number) {
        this.tegner = tegner;
        this.celle = celle;
        this.maal = new T.WebGLRenderTarget(BILDER * celle, BILDER * celle, {
            colorSpace: T.SRGBColorSpace,
            generateMipmaps: true,
            minFilter: T.LinearMipmapLinearFilter,
        });
        this.scene.fog = new T.FogExp2('#fff', 0);
        this.scene.add(new T.AmbientLight('#fff', Math.PI));
        this.kamera.position.set(0, 0, 100);
    }
    /** `deler` er formene i bildet og hvor langt til siden hver av dem står. */
    ta(i: number, deler: { g: T.BufferGeometry; x: number; s: number }[], host: boolean) {
        const { tegner, maal, scene, kamera, celle } = this,
            kant = felles.kantlys.value.clone(),
            // Tåke og nattlys skal ikke bli med på bildet. De legges på når bildet tegnes.
            dis = felles.lavtaake.value.x,
            natt = felles.natt.value,
            for_ = tegner.getRenderTarget(),
            klar = tegner.getClearColor(new T.Color()),
            alfa = tegner.getClearAlpha(),
            auto = tegner.autoClear,
            skygge = tegner.shadowMap.enabled;
        let hoy = 0,
            ut = 0;
        const former = deler.map(({ g, x, s }) => {
            const p = g.attributes.position,
                k = g.attributes.kort;
            for (let q = 0; q < p.count; q++) {
                const e = Math.hypot(k.getX(q), k.getY(q)) * 0.72;
                hoy = Math.max(hoy, (p.getY(q) + e) * s);
                ut = Math.max(ut, (Math.hypot(p.getX(q), p.getZ(q)) + e) * s + Math.abs(x));
            }
            const m = hvitfarge(new T.InstancedMesh(g, this.mat, 1));
            m.setMatrixAt(0, M.makeScale(s, s, s).setPosition(x, 0, 0));
            m.frustumCulled = false;
            scene.add(m);
            return m;
        });
        hoy += 0.15;
        this.hoyder[i] = hoy;
        this.former.value[i].set((ut * 2) / hoy, host ? 1 : 0, 0);
        felles.kantlys.value.setRGB(0, 0, 0);
        felles.lavtaake.value.x = 0;
        felles.natt.value = 0;
        // Fargene får sin siste behandling når bildet tegnes i verden, ikke nå.
        const gull = felles.grad.value.x;
        felles.grad.value.x = -1;
        tegner.shadowMap.enabled = false;
        tegner.setRenderTarget(maal);
        tegner.setClearColor(0x33502f, 0);
        if (this.tom) {
            maal.scissorTest = false;
            tegner.setRenderTarget(maal);
            tegner.clear();
            this.tom = false;
        }
        tegner.autoClear = false;
        kamera.left = -ut;
        kamera.right = ut;
        kamera.top = hoy * LUFT;
        kamera.updateProjectionMatrix();
        maal.viewport.set((i % BILDER) * celle, Math.floor(i / BILDER) * celle, celle, celle);
        maal.scissor.copy(maal.viewport);
        maal.scissorTest = true;
        tegner.setRenderTarget(maal);
        tegner.render(scene, kamera);
        for (const m of former) {
            scene.remove(m);
            m.dispose();
        }
        felles.kantlys.value.copy(kant);
        felles.lavtaake.value.x = dis;
        felles.natt.value = natt;
        felles.grad.value.x = gull;
        tegner.setRenderTarget(for_);
        tegner.setClearColor(klar, alfa);
        tegner.autoClear = auto;
        tegner.shadowMap.enabled = skygge;
    }
    dispose() {
        this.maal.dispose();
        this.mat.dispose();
    }
}
const bildestoff = (bilde: T.Texture, hoy: boolean, former: { value: T.Vector3[] }) => {
    const m = new T.MeshLambertMaterial({ map: bilde, alphaTest: 0.42, alphaToCoverage: hoy });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        lettDis(s);
        kobleGjennomlys(s);
        s.uniforms.nattU = felles.natt;
        s.uniforms.formU = former;
        s.vertexShader =
            `attribute vec4 plass; attribute float bildeNr; varying vec3 vUlik; varying vec4 vHost; varying float vTop; uniform vec3 formU[${ANTALLFOTO}];\n` +
            HOST +
            s.vertexShader
                .replace(
                    '#include <uv_vertex>',
                    `#include <uv_vertex>
 // Annethvert bilde er speilvendt, så skogen ikke gjentar seg.
 float ulik = fract(sin(dot(plass.xz, vec2(12.9898, 78.233))) * 43758.5453), snudd = step(.5, fract(ulik * 7.));
 vec3 form = formU[int(bildeNr + .5)];
 vMapUv = (vec2(mod(bildeNr, ${BILDER}.), floor(bildeNr / ${BILDER}.)) + vec2(mix(uv.x, 1. - uv.x, snudd), uv.y / ${LUFT})) / ${BILDER}.;`
                )
                .replace(
                    '#include <begin_vertex>',
                    `vec3 transformed = plass.xyz;
 vUlik = mix(vec3(1.), vec3(1.333, 1.189, 1.08), ulik); vTop = position.y;
 vHost = form.y > .5 ? host(plass.xz) : vec4(0.);`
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
 mvPosition.xyz += (vec3(1., 0., 0.) * position.x * form.x * (.92 + .2 * fract(ulik * 13.)) + oppV * position.y) * plass.w;
 gl_Position = projectionMatrix * mvPosition;`
                );
        s.fragmentShader =
            'varying vec3 vUlik; varying vec4 vHost; varying float vTop;\n' +
            s.fragmentShader
                .replace(
                    '#include <map_fragment>',
                    `#include <map_fragment>
 // Mørkere nedover, der trærne skygger for hverandre.
 diffuseColor.rgb *= vUlik * mix(.62, 1.06, smoothstep(0., .75, vTop));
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
/**
 * De tusenvis av trærne langt unna, delt i fire felt rundt deg som vingene på ei vindmølle.
 * De som ligger bak ryggen din, blir ikke tegnet i det hele tatt.
 */
class Bilderring {
    readonly deler: Bilder[] = [];
    private boks = [0, 1, 2, 3].map(() => new T.Box3());
    /** Så mange ruter er det inn til hullet i midten. */
    private inne: number;
    constructor(til: T.Object3D, mat: T.Material, maks: number, inne: number, nr: number) {
        this.inne = inne;
        for (let k = 0; k < 4; k++) {
            const b = new Bilder(til, mat, Math.ceil(maks * 0.4));
            b.m.renderOrder = nr;
            this.deler.push(b);
        }
    }
    tom() {
        for (const d of this.deler) d.tom();
        for (const b of this.boks) b.makeEmpty();
    }
    /** Alt i ei rute, som ligger `i` og `j` ruter unna deg. */
    legg(i: number, j: number, a: Float32Array) {
        const n = this.inne,
            k = j < -n && i >= -n ? 0 : i > n && j >= -n ? 1 : j > n && i <= n ? 2 : 3,
            { min, max } = this.boks[k];
        this.deler[k].alle(a);
        for (let q = 0; q < a.length; q += 5) {
            const r = a[q + 3];
            min.set(
                Math.min(min.x, a[q] - r),
                Math.min(min.y, a[q + 1]),
                Math.min(min.z, a[q + 2] - r)
            );
            max.set(
                Math.max(max.x, a[q] + r),
                Math.max(max.y, a[q + 1] + r),
                Math.max(max.z, a[q + 2] + r)
            );
        }
    }
    ferdig() {
        for (const d of this.deler) d.ferdig();
    }
    /** Kalles i hvert bilde. */
    vis() {
        this.deler.forEach(
            (d, k) =>
                (d.m.visible =
                    d.n > 0 && (!synsfelt.klar || synsfelt.naa.intersectsBox(this.boks[k])))
        );
    }
    dispose() {
        for (const d of this.deler) d.dispose();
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
 vec2 fl = sv * plass.w * 1.7 + (vei * position.x * (1. + .45 * length(sv)) + vec2(-vei.y, vei.x) * position.z) * plass.w;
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
    lauv: 5.4,
    bjork: 2.9,
    gran: 3.8,
    furu: 4.2,
    ung: 1.3,
    dod: 1.6,
    taake: 3.8,
    gammel: 13,
    busk: 1.2,
    blokk: 1.7,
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

const HAGE = [0.09, 0.115, 0.035];
const JF = [0, 0, 0],
    KLOVERGRONN = [0.085, 0.115, 0.035];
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
/** Dis under et kronetak: lyset er silt gjennom løv. */
const TAAKEGRONN = new T.Vector3(0.5, 0.69, 0.58);
/** Bakken under de to endene av en veltet stamme. */
const veltet = (t: Ting) => {
    const l = bunn.VELT.lengde * t.s;
    return { fra: t.y, til: bakke(t.x + Math.sin(t.r) * l, t.z + Math.cos(t.r) * l), l };
};
/** Det du støter borti og kan stå på av de store tingene i naturen. */
const formAv = (t: Ting, ut: Required<Former>) => {
    if (t.slag === 'blokk') {
        const topp = t.y + 1.62 * t.s - 0.05;
        ut.vegger.push({
            x: t.x,
            z: t.z,
            hl: 1.32 * t.s,
            hb: 1.32 * t.s,
            r: 0,
            y0: t.y - 2,
            y1: topp,
            rund: true,
        });
    } else if (t.slag === 'velt') {
        const { fra, til, l } = veltet(t),
            s = Math.sin(t.r),
            c = Math.cos(t.r),
            h = bunn.VELT.topp * t.s;
        ut.flater.push({
            x: t.x + (s * l) / 2,
            z: t.z + (c * l) / 2,
            r: t.r,
            hl: bunn.VELT.r * t.s * 0.75,
            hb: l / 2,
            y: fra + h - 0.05,
            stig: til - fra - 0.24 * t.s,
        });
        // Sidene er delt i biter, for stammen følger bakken.
        for (let k = 0; k < 5; k++) {
            const u = (k + 0.5) / 5,
                y = bland(fra, til, u) + h - 0.24 * t.s * u;
            ut.vegger.push({
                x: t.x + s * l * u,
                z: t.z + c * l * u,
                r: t.r,
                hl: bunn.VELT.r * t.s * bland(1, 0.62, u),
                hb: l / 10,
                y0: y - 2.4,
                y1: y - 0.08,
            });
        }
        // Rotkaka står som en vegg.
        const p = bunn.VELT.plate * t.s;
        ut.vegger.push({
            x: t.x - s * 0.3,
            z: t.z - c * 0.3,
            r: t.r,
            hl: p,
            hb: 0.6 * t.s,
            y0: t.y - 1,
            y1: t.y + 3.3 * t.s,
        });
    } else if (t.slag === 'gammel') {
        const q = KJEMPER[(['dal', 'skog', 'ild', 'taake'] as const)[kjempeform(t.x, t.z)]],
            r = q.r * t.s * 1.1,
            hylle = t.y + q.hylle * t.s;
        ut.vegger.push(
            { x: t.x, z: t.z, hl: r, hb: r, r: 0, y0: t.y - 3, y1: hylle, rund: true },
            // Over hylla er stammen smalere, og for glatt til å klatre videre.
            {
                x: t.x,
                z: t.z,
                hl: r * 0.72,
                hb: r * 0.72,
                r: 0,
                y0: hylle,
                y1: hylle + 14,
                rund: true,
                glatt: true,
            }
        );
        ut.flater.push({ x: t.x, z: t.z, r: 0, hl: r * 1.42, hb: r * 1.42, y: hylle, rund: true });
        const c = Math.cos(t.r),
            s = Math.sin(t.r);
        for (const [x, , z, b] of rotbein(q.r, q.rotter))
            ut.vegger.push({
                x: t.x + (x * c + z * s) * t.s,
                z: t.z + (z * c - x * s) * t.s,
                hl: b * 1.1 * t.s,
                hb: b * 1.1 * t.s,
                r: 0,
                y0: t.y - 3,
                y1: t.y + 1.5 * t.s,
                rund: true,
                glatt: true,
            });
    }
};
export class Natur {
    private ruter = new Map<string, Rute>();
    private naer: (Mange | null)[] = MODELL.map(() => null);
    private mellom: (Mange | null)[] = MODELL.map(() => null);
    private los: (Mange | null)[] = MODELL.map(() => null);
    private stubber: Mange;
    private hakkene: Mange;
    private bilderNaer: Bilder;
    private bilderFjern: Bilderring;
    private bilderHolt: Bilderring;
    private foto: Fotograf;
    private fjernskog: Fjernskog | null = null;
    private gress: Mange;
    private gressUte: Mange;
    private hoygress: Mange;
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
    private blad: T.Material;
    private fast: T.Material;
    private til: T.Object3D;
    private gressruter = new Map<string, Gressrute>();
    private her = '';
    private gressHer = '';
    private valgt = { x: 1e9, z: 1e9 };
    private nr = 0;
    private mangler = true;
    /** Det eleven har hogd eller plukket, og når det er tilbake. */
    readonly borte = new Map<string, number>();
    /** Trær som er hogd, så stubben kan stå igjen. */
    private hogd = new Map<string, Ting>();
    /** Det som ristes i eller faller akkurat nå, tegnet for seg. */
    private levende = new Map<
        string,
        {
            t: Ting;
            art: number;
            ryst: number;
            fall: number;
            vei: number;
            ro: number;
            /** Hvor langt du er kommet i stammen, og hvilken side du hogger på. */
            hakk: number;
            side: number;
        }
    >();
    /** Så mange ruter unna du ser trær, og så langt de fine og de enklere modellene rekker. */
    readonly fjernt: number;
    private naerRuter: number;
    /** De nærmeste rutene, innenfra og ut. Det som tegnes først, skjuler det bak, og sparer skjermkortet. */
    private innerst: [number, number][] = [];
    private d0: number;
    private d1: number;
    private gressRadius: number;
    /** Bildevalget: 0 enkel, 1 vanlig, 2 høy, 3 ultra. */
    private niva: number;
    /** Åkrene og steingjerdene rundt byen. */
    readonly jordene: Jordene;
    /** Hvor tett kronetaket er over eleven, 0-1. Under et tett tak er det mørkt og tåkete. */
    dekke = 0;
    /** Hvor mye tåke det ligger mellom stammene, 0-1. */
    private dis = 0;
    private dekkeTid = 0;

    constructor(til: T.Object3D, hoy: boolean, tegner: T.WebGLRenderer) {
        const niva = (this.niva = hoy ? Math.max(1, kvalitet.niva) : 0),
            velg = <X>(l: [X, X, X, X]) => l[niva],
            // Så mye lenger ut modellene rekker på de høyeste valgene, og så mange flere det blir av dem.
            ut0 = velg([1, 1, 1.4, 1.9]),
            flere = ut0 * ut0;
        LETT.paa = !hoy;
        this.til = til;
        this.fjernt = velg([6, 11, 13, 15]);
        const R = (this.naerRuter = velg([2, 3, 4, 5]));
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) this.innerst.push([i, j]);
        this.innerst.sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2);
        this.d0 = velg([13, 34, 48, 65]);
        this.d1 = velg([44, 118, 165, 224]);
        this.gressRadius = velg([2, 4, 6, 8]);
        this.blad = bladstoff(hoy);
        this.fast = stoff();
        this.stoffer.push(this.blad, this.fast);
        this.foto = new Fotograf(tegner, velg([160, 224, 288, 320]));
        const bs = bildestoff(this.foto.maal.texture, hoy, this.foto.former);
        this.stoffer.push(bs);
        this.jordene = new Jordene(til, hoy);
        this.stubber = new Mange(til, bunn.stubbe(), 40, this.blad).faste(70);
        this.hakkene = new Mange(til, mod.hogghakk(), 6, this.fast, false);
        this.bilderNaer = new Bilder(til, bs, velg([2400, 4600, 7000, 10000]));
        this.bilderFjern = new Bilderring(
            til,
            bs,
            velg([8500, 24000, 34000, 44000]),
            this.naerRuter,
            -2.5
        );
        this.bilderHolt = new Bilderring(
            til,
            bs,
            velg([2600, 9000, 14000, 18000]),
            // Ringen av holt er rund, så hullet i midten er det største kvadratet som får plass i den.
            Math.floor((this.fjernt + 0.5) / Math.SQRT2),
            -2
        );
        this.maksNaer = flere;
        // Trærne tegnes de nærmeste først. Da slipper skjermkortet å male det de skjuler.
        this.bilderNaer.m.renderOrder = -3;
        const ut = this.gressRadius * GRUTE - 2,
            gs = rekkevidde(stoff({ side: T.DoubleSide }, 'gress'), ut),
            hs = bunn.hoygresstoff(ut);
        this.gress = new Mange(
            til,
            mod.gress(hoy),
            velg([3600, 10000, 20000, 34000]),
            gs,
            false
        ).faste();
        this.gressUte = new Mange(
            til,
            mod.gressUte(),
            velg([3400, 13000, 34000, 62000]),
            gs,
            false
        ).faste();
        this.hoygress = new Mange(
            til,
            bunn.hoygress(hoy),
            velg([1700, 5600, 13000, 24000]),
            hs,
            false
        ).faste();
        this.hoygress.m.name = 'hoygress';
        this.blomst = new Mange(
            til,
            mod.blomst(hoy).scale(VILL, VILL, VILL),
            Math.round(900 * flere),
            gs,
            false
        ).faste();
        if (hoy)
            this.blomstMidt = new Mange(
                til,
                mod.blomst(false).scale(VILL, VILL, VILL),
                Math.round(900 * flere),
                gs,
                false
            ).faste();
        const blomstUt = velg([125, 185, 220, 260]),
            fs = rekkevidde(stoff({ side: T.DoubleSide }, 'gress'), blomstUt, ut);
        this.stoffer.push(fs);
        this.blomstUte = new Mange(
            til,
            mod.blomsterflekk(hoy ? 6 : 4).scale(0.5, VILL, 0.5),
            hoy ? 1200 : 520,
            fs,
            false
        ).faste();
        this.blomstUte.m.name = 'blomstUte';
        this.flekker = new Flekker(til, hoy ? 1400 : 500, hoy ? 190 : 90);
        if (this.blomstMidt) this.blomstMidt.m.receiveShadow = true;
        this.gress.m.receiveShadow =
            this.gressUte.m.receiveShadow =
            this.hoygress.m.receiveShadow =
            this.blomst.m.receiveShadow =
                true;
        const ss = rekkevidde(stoff({ side: T.DoubleSide }, 'smaa'), ut),
            sb = rekkevidde(bladstoff(hoy), ut);
        this.stoffer.push(gs, hs, ss, sb);
        const lag: Record<Smaa, () => T.BufferGeometry> = {
            storbregne: () => bunn.storbregne(hoy),
            taakebregne: () => bunn.storTaakebregne(hoy),
            blaabaer: bunn.blaabaer,
            lovdekke: bunn.lovdekke,
            mosepute: bunn.mosepute,
            geitrams: bunn.geitrams,
            hundekjeks: bunn.hundekjeks,
            myrull: bunn.myrull,
            strandgress: bunn.strandgress,
            ranke: () => mod.ranke(hoy),
            vannlilje: mod.vannlilje,
            siv: mod.siv,
            lyng: mod.lyng,
            lavendel: () => bunn.lavendel(hoy),
            kveke: mod.kveke,
            sopp: mod.sopp,
            lyssopp: mod.lyssopp,
            stokk: bunn.stokk,
            smaastein: mod.smaastein,
            glor: mod.glor,
            skjell: mod.skjell,
            busk: () => mod.busk(1),
        };
        this.smaa = Object.fromEntries(
            SMAA.map((k) => {
                const m = new Mange(
                    til,
                    lag[k](),
                    Math.round((SMAAMAKS[k] ?? 420) * (hoy ? flere * (niva > 1 ? 1.4 : 1) : 0.6)),
                    BLADET.includes(k) ? sb : ss,
                    false
                ).faste();
                m.m.receiveShadow = true;
                m.m.name = k;
                return [k, m];
            })
        ) as Record<Smaa, Mange>;
    }
    private maksNaer = 1;
    /** Bygger en modell og tar bildet av den første gangen den trengs. Da starter spillet fortere. */
    private klar(a: number) {
        if (this.naer[a]) return;
        const q = MODELL[a],
            g = q.naer(),
            mat = q.blad ? this.blad : this.fast,
            f = this.maksNaer,
            m = (this.naer[a] = new Mange(this.til, g, Math.round(q.maks[0] * f), mat).faste());
        m.m.name = `${q.slag}${a}`;
        m.m.renderOrder = -5;
        if (q.bilde) this.foto.ta(a, [{ g, x: 0, s: 1 }], !!q.host);
    }
    private enklere(a: number) {
        const q = MODELL[a];
        if (!q.mellom) return null;
        let m = this.mellom[a];
        if (!m) {
            // På de høyeste valgene rekker skyggene så langt at også de enklere trærne må kaste dem.
            m = new Mange(
                this.til,
                q.mellom(),
                Math.round(q.maks[1] * this.maksNaer),
                q.blad ? this.blad : this.fast,
                this.niva > 1
            ).faste();
            m.m.name = `${q.slag}${a} mellom`;
            m.m.renderOrder = -4;
            this.mellom[a] = m;
        }
        return m;
    }
    private losModell(a: number) {
        this.klar(a);
        return (this.los[a] ??= new Mange(
            this.til,
            this.naer[a]!.m.geometry,
            8,
            MODELL[a].blad ? this.blad : this.fast
        ));
    }
    private lagHolt() {
        const h: number[] = [];
        HOLT.forEach(({ traer, host }, n) => {
            this.foto.ta(
                ANTALLBILDE + n,
                traer.map(([navn, k, x], i) => {
                    const a = GRUPPE[navn][0] + k;
                    this.klar(a);
                    return { g: this.naer[a]!.m.geometry, x, s: 0.86 + ((i * 0.618) % 1) * 0.26 };
                }),
                host
            );
            h.push(this.foto.hoyder[ANTALLBILDE + n]);
        });
        return h;
    }
    /** Steder uten gress, for eksempel under gulvene elevene bygger. */
    /** Hagene i byen: der er det gress mellom husene. */
    byGress: ((x: number, z: number) => boolean) | null = null;
    utenGress: ((x: number, z: number) => boolean) | null = null;
    /** Her skal det ikke stå busker. */
    utenBusk: ((x: number, z: number) => boolean) | null = null;
    /** Tar imot det du kan klatre i og gå oppå: blokker, veltede stammer og kjemper. Null fjerner det. */
    settFormer: ((navn: string, f: Former | null) => void) | null = null;
    private medFormer = new Set<string>();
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
                const a = (art[n] = utgave(t, rutetall(i * 31 + n, j, 77)));
                Q.setFromAxisAngle(OPP, dreining(t, a));
                if (t.slag === 'velt') {
                    // Stammen følger bakken den ligger på.
                    const { fra, til } = veltet(t);
                    Q.multiply(
                        Q2.setFromAxisAngle(HOYRE, -Math.atan2(til - fra, bunn.VELT.lengde * t.s))
                    );
                } else if (t.slag === 'blokk')
                    Q.multiply(Q2.setFromAxisAngle(HOYRE, (rutetall(n, i, j) - 0.5) * 0.24));
                M.compose(P.set(t.x, t.y - 0.05, t.z), Q, S.setScalar(t.s)).toArray(m, n * 16);
            });
            r = { ting: l, art, m, fjern: new Float32Array(0), fall: null, brukt: 0 };
            this.ruter.set(k, r);
            this.fyll(r);
        }
        r.brukt = this.nr;
        return r;
    }
    /** Langt unna i tett skog skjuler trærne hverandre. Der holder det med to av tre. */
    private glissen(r: Rute) {
        const a = r.fjern;
        if (a.length < 40 * 5) return a;
        const ut: number[] = [];
        for (let i = 0; i < a.length; i += 5)
            if ((i / 5) % 3 !== 1) for (let k = 0; k < 5; k++) ut.push(a[i + k]);
        return new Float32Array(ut);
    }
    private skjult(t: Ting) {
        return this.borte.has(t.id) || this.levende.has(t.id);
    }
    private fyll(r: Rute) {
        const f: number[] = [];
        r.ting.forEach((t, n) => {
            const a = r.art[n];
            if (a >= ANTALLBILDE || this.skjult(t)) return;
            this.klar(a);
            f.push(t.x, t.y - 0.1, t.z, this.foto.hoyder[a] * t.s, a);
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
    /** Høyden på akkurat dette treet i meter. */
    hoydeAv(t: Ting) {
        const a = this.artAv(t);
        return a < ANTALLBILDE ? this.foto.hoyder[a] * t.s : 1;
    }
    /** Tingen rister når du treffer den. `hakk` (0-1) er hvor dypt i stammen øksa er kommet. */
    ryst(t: Ting, hakk = 0, side = 0) {
        let l = this.levende.get(t.id);
        if (!l) {
            l = { t, art: this.artAv(t), ryst: 1, fall: -1, vei: 0, ro: 4, hakk, side };
            this.levende.set(t.id, l);
            this.nyRute(t.id);
        }
        l.ryst = 1;
        l.ro = hakk ? 25 : 4;
        // Sida bestemmes av det første hugget, så hakket ikke hopper rundt stammen.
        if (!l.hakk) l.side = side;
        l.hakk = Math.max(l.hakk, hakk);
    }
    /** Lyden når et tre er i ferd med å gå. */
    knak: ((t: Ting) => void) | null = null;
    /** Treet faller bort fra deg. Stein og leire synker sammen. */
    fell(t: Ting, vei: number, tilbake: number) {
        this.borte.set(t.id, tilbake);
        if (erTre(t.slag)) this.hogd.set(t.id, t);
        const l = this.levende.get(t.id);
        if (l) {
            l.fall = 0;
            l.vei = vei;
        } else this.nyRute(t.id);
    }
    /** Hvor lang tid treet bruker på å gå i bakken. Et stort tre nøler, og kommer så med full tyngde. */
    fallTid(t: Ting) {
        return 0.55 + Math.sqrt(this.hoydeAv(t)) * 0.33;
    }
    tegnLevende(dt: number, falt: (t: Ting, vei: number) => void) {
        for (const m of this.los) m?.tom();
        this.hakkene.tom();
        for (const [id, l] of this.levende) {
            const m = this.losModell(l.art),
                tre = erTre(l.t.slag);
            if (l.fall >= 0) {
                const f0 = l.fall,
                    // Etter at det har landet, ligger det litt før det synker ned i gresset.
                    ned = tre ? this.fallTid(l.t) : 0,
                    slutt = ned + 1.5;
                l.fall += dt * (tre ? 1 : 3);
                if (tre && f0 < ned && l.fall >= ned) falt(l.t, l.vei);
                if (l.fall > (tre ? slutt : 1)) {
                    this.levende.delete(id);
                    this.nyRute(id);
                    continue;
                }
                if (tre) {
                    const u = Math.min(1, l.fall / ned),
                        e = l.fall - ned,
                        // Først et knekk, så henger det et øyeblikk, og så raser det.
                        v =
                            u < 1
                                ? 0.045 * jevn(u, 0, 0.12) + 1.47 * u ** 4.2
                                : 1.515 - Math.abs(Math.sin(e * 8.5)) * 0.07 * Math.exp(-e * 4.5),
                        bort = jevn(e, 0.95, 1.5);
                    Q.setFromAxisAngle(AKSE.set(Math.cos(l.vei), 0, -Math.sin(l.vei)), v);
                    Q2.setFromAxisAngle(OPP, dreining(l.t, l.art));
                    if (f0 < ned * 0.5 && l.fall >= ned * 0.5) this.knak?.(l.t);
                    m.m.setMatrixAt(
                        m.m.count++,
                        M.compose(
                            P.set(l.t.x, l.t.y - bort * 1.6, l.t.z),
                            Q.multiply(Q2),
                            S.setScalar(l.t.s * (1 - bort * 0.3))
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
            // Høye trær svinger mindre i vinkel, for toppen er langt unna.
            const v =
                Math.sin(l.ryst * 22) *
                l.ryst *
                (tre ? 0.055 * Math.min(1, 6 / this.hoydeAv(l.t)) : 0.05);
            if (l.hakk) {
                const b = BREDDE[l.t.slag] * l.t.s,
                    d = 0.35 + l.hakk * 0.75;
                Q.setFromAxisAngle(OPP, l.side + Math.PI);
                this.hakkene.m.setMatrixAt(
                    this.hakkene.m.count++,
                    M.compose(
                        P.set(
                            l.t.x - Math.sin(l.side) * b * 0.82,
                            l.t.y + 0.95,
                            l.t.z - Math.cos(l.side) * b * 0.82
                        ),
                        Q,
                        S.set(b * 0.85 * d, 0.34 * d, b * 0.55 * d)
                    )
                );
            }
            m.legg(
                l.t.x,
                l.t.y - 0.05,
                l.t.z,
                dreining(l.t, l.art),
                l.t.s * (1 + l.ryst * (tre ? 0.006 : 0.06)),
                v,
                v * 0.7
            );
        }
        for (const m of [...this.los, this.hakkene])
            if (m && (m.m.count || m.m.visible)) m.ferdig();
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
        if (this.medFormer.delete(k)) this.settFormer?.(`natur:${k}`, null);
    }
    /**
     * Rydder plass for noe som skal stå der for godt. Er det større enn et skilt, ryker også trær
     * med greiner inn over plassen. Ellers vokser krona gjennom taket ditt.
     */
    rydd(x: number, z: number, d: number) {
        const krone = d >= 2;
        this.jordene.rydd(x, z, d);
        for (const t of [...this.naert(x, z, d + (krone ? 12 : 4))]) {
            const b = BREDDE[t.slag],
                ut = krone ? Math.max(b, (KRONE[t.slag] ?? 0) * 0.7) : b;
            if (Math.hypot(t.x - x, t.z - z) < d + ut * t.s) this.ta(t, 1e9);
        }
    }
    /** Trær og stein kommer tilbake etter en stund. */
    voks(na: number) {
        for (const [id, t] of this.borte)
            if (t <= na) {
                this.borte.delete(id);
                this.hogd.delete(id);
                this.nyRute(id);
            }
    }
    /** `y` er føttene. Høyt nok oppe går du klar av stammen. */
    kolliderer(x: number, z: number, r: number, ut: { x: number; z: number }, y?: number) {
        for (const t of this.naert(x, z, 3.4)) {
            const b = BREDDE[t.slag];
            // Blokker og kjemper har egne former du kan klatre i.
            if (!b || t.slag === 'blokk' || t.slag === 'gammel') continue;
            if (y !== undefined && y > t.y + (erTre(t.slag) ? this.hoydeAv(t) * 0.55 : 2.4))
                continue;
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
    /** Formene du kan klatre i, for rutene rundt deg. */
    private leggFormer(i0: number, j0: number) {
        if (!this.settFormer) return;
        const naa = new Set<string>();
        for (let j = -1; j <= 1; j++)
            for (let i = -1; i <= 1; i++) {
                const k = `${i0 + i},${j0 + j}`;
                naa.add(k);
                if (this.medFormer.has(k)) continue;
                const f: Required<Former> = { flater: [], vegger: [] };
                for (const t of this.hent(i0 + i, j0 + j).ting)
                    if (!this.borte.has(t.id)) formAv(t, f);
                this.jordene.former(i0 + i, j0 + j, RUTE, f);
                this.settFormer(`natur:${k}`, f);
                this.medFormer.add(k);
            }
        for (const k of this.medFormer)
            if (!naa.has(k)) {
                this.settFormer(`natur:${k}`, null);
                this.medFormer.delete(k);
            }
    }
    private lilje(x: number, z: number) {
        const f = markI(x, z, VEKT);
        return f[0] + f[1] + f[5] > 0.6;
    }
    private lagGress(i: number, j: number): Gressrute {
        const m: number[] = [],
            c: number[] = [],
            hm: number[] = [],
            hc: number[] = [],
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
        const medJord = Math.hypot(X0 + GRUTE / 2, Z0 + GRUTE / 2) < JORDRAND + GRUTE;
        // Høyden og kronetaket i et lite rutenett først. Da slipper hvert strå å regne det ut selv.
        const D = GRUTE / 4,
            hs = new Float32Array(36),
            ds = new Float32Array(36);
        for (let q = 0; q < 6; q++)
            for (let p = 0; p < 6; p++) {
                const x = X0 + (p - 0.5) * D,
                    z = Z0 + (q - 0.5) * D;
                hs[q * 6 + p] = hoyde(x, z);
                ds[q * 6 + p] = tetthet(x, z, hs[q * 6 + p]);
            }
        /** Alt som er likt for gress og småvekster i ett punkt. Null der ingenting kan vokse. */
        const G = { x: 0, z: 0, y: 0, h: 0, gx: 0, gz: 0, br: 0, vann: 0, dekke: 0, iBy: false };
        const punkt = (x: number, z: number, liljer: number) => {
            const iBy = Math.hypot(x, z) < BYRADIUS + 1;
            if ((iBy && !this.byGress?.(x, z)) || this.utenGress?.(x, z)) return null;
            if (bartPaaUtkikken(x, z)) return null;
            const v = veiVed(x, z, V1);
            if (v.d < (v.bred < 2 ? 2 : 3.3)) return null;
            const e = elvVed(x, z, V1),
                vann = Math.min(e.d - e.bred, tjernVed(x, z, TJ).d);
            if (vann < 1.2) {
                // Vannliljer på det grunne i tjernene, i klynger.
                if (
                    liljer &&
                    TJ.d < -1.2 &&
                    TJ.d > -7 &&
                    stoy(x / 7, z / 7) > 0.12 &&
                    this.lilje(x, z)
                )
                    lite(
                        'vannlilje',
                        x,
                        TJ.y + 0.02,
                        z,
                        0.7 + rutetall(liljer, i, j) * 0.7,
                        liljer
                    );
                return null;
            }
            const fx = (x - X0) / D + 0.5,
                fz = (z - Z0) / D + 0.5,
                a0 = Math.min(4, Math.floor(fx)),
                b0 = Math.min(4, Math.floor(fz)),
                u = fx - a0,
                t = fz - b0,
                q = b0 * 6 + a0,
                mellom = (l: Float32Array) =>
                    (l[q] * (1 - u) + l[q + 1] * u) * (1 - t) +
                    (l[q + 6] * (1 - u) + l[q + 7] * u) * t;
            G.h = mellom(hs);
            if (G.h < 0.7) return null;
            G.gx = (hs[q + 1] - hs[q] + hs[q + 7] - hs[q + 6]) / (2 * D);
            G.gz = (hs[q + 6] - hs[q] + hs[q + 7] - hs[q + 1]) / (2 * D);
            G.br = Math.hypot(G.gx, G.gz);
            G.x = x;
            G.z = z;
            G.y = bakke(x, z);
            G.vann = vann;
            G.dekke = mellom(ds);
            G.iBy = iBy;
            markI(x, z, w);
            return G;
        };

        /* småvekstene: hver landsdel og hvert slag mark har sine egne */
        const antallSmaa = [36, 78, 104, 140][this.niva];
        for (let k = 0; k < antallSmaa; k++) {
            const p = punkt(
                X0 + rutetall(i, j, k * 2 + 507) * GRUTE,
                Z0 + rutetall(j, i, k * 2 + 508) * GRUTE,
                k + 1
            );
            if (!p) continue;
            const { x, z, y, h, br, gx, gz, vann, dekke } = p,
                v = rutetall(k, i * 7 + 3, j),
                v2 = rutetall(j, k, i + 11),
                ar = rutetall(k, j, i + 5) * 6.283,
                st = 0.75 + rutetall(k, j - i, 9) * 0.6,
                eng = stoy(x / 21, z / 21);
            // Ranker henger utfor stupene, i tepper med bart berg imellom. De følger hellingen på veggen.
            if (br > 1.6) {
                if (
                    h > 2 &&
                    w[3] + w[4] < 0.35 &&
                    stoy(x / 11 + 60, z / 11) + stoy(h / 7, x / 40) * 0.35 > 0.05
                )
                    lite(
                        'ranke',
                        x,
                        y,
                        z,
                        0.9 + v * 0.85,
                        Math.atan2(-gx, -gz),
                        -Math.atan(1 / br)
                    );
                continue;
            }
            if (br > 0.85 || p.iBy) continue;
            const kant = blomsterkant(x, z);
            if (kant > 0.3) {
                if (v < 0.2) lite(v2 < 0.55 ? 'geitrams' : 'hundekjeks', x, y, z, st * 0.8, ar);
                continue;
            }
            if (medJord && jordfarge(x, z, JF) > 0.4) {
                // På åkrene står plantene på rad. Radene er der bakken har åkerens egen farge.
                const paaRad = J.rad < 0.3 && v < 0.8;
                if (J.lapp.slag === 'bar' && paaRad) lite('blaabaer', x, y, z, st * 1.35, ar);
                continue;
            }
            if (vann < 5 && w[0] + w[1] + w[2] > 0.5) {
                if (v < 0.5) lite('siv', x, y, z, st, ar);
                else if (v < 0.6 && vann > 3) lite('myrull', x, y, z, st, ar);
                continue;
            }
            if (h < 1.6) {
                if (w[4] < 0.4) {
                    if (v < 0.05) lite('skjell', x, y, z, st, ar);
                    else if (h > 1.1 && v < 0.6 && eng > -0.2) lite('strandgress', x, y, z, st, ar);
                }
                continue;
            }
            // Myra: våte søkk med hvite dotter og siv.
            const myr = stoy(x / 48 - 30, z / 48 + 12);
            if (w[3] + w[4] < 0.5 && traakk(x, z) > 0.1) continue;
            if (w[4] > 0.45) {
                if (v < 0.14) lite('glor', x, y, z, st * 1.2, ar);
                else if (v < 0.4 && eng > 0) lite('kveke', x, y, z, st, ar);
            } else if (w[5] > 0.45) {
                if (v < 0.17 && eng > -0.1) lite('lyssopp', x, y, z, st * (v2 < 0.1 ? 2.3 : 1), ar);
                else if (v < 0.52 && eng > -0.3) lite('taakebregne', x, y, z, st * 1.15, ar);
            } else if (w[3] > 0.4) {
                // Lyngen blir lavere og mer spredt jo nærmere snøen du kommer.
                if (h < 203 && v < 0.62 && eng > (h < 170 ? -0.2 : -0.05))
                    lite(
                        v < 0.14 && h < 150 ? 'blaabaer' : 'lyng',
                        x,
                        y,
                        z,
                        st * (h < 170 ? 1.25 : 0.95),
                        ar
                    );
                else if (h < 170 && v < 0.7 && myr > 0.3) lite('myrull', x, y, z, st, ar);
                else if (h > 205) {
                    // Oppe i snøen stikker steinen bare fram noen få steder.
                    if (v > 0.88 && stoy(x / 14, z / 14 + 9) > 0.24)
                        lite('smaastein', x, y - br * 0.45, z, st * 1.3, ar);
                } else if (v > 0.9 && stoy(x / 19, z / 19 + 9) > -0.1)
                    lite('smaastein', x, y - br * 0.45, z, st * 1.3, ar);
            } else if (dekke > 0.5) {
                // Skogbunnen: hav av bregner noen steder, blåbærlyng andre, og bare barnåler imellom.
                const felt = stoy(x / 24 + 5, z / 24);
                // Visne blader og nåler ligger overalt, og mosen i puter der det er fuktig.
                if (v2 > 0.42) lite('lovdekke', x, y, z, 0.8 + v * 0.7, ar);
                if (this.niva && v2 > 0.3 && v2 < 0.42 && stoy(x / 15 - 9, z / 15) > -0.05)
                    lite('mosepute', x, y, z, 0.7 + v * 1.1, ar);
                if (v2 < 0.007 && br < 0.26) lite('stokk', x, y, z, 0.8 + v, ar);
                else if (v2 < 0.05) lite('sopp', x, y, z, st * (v < 0.15 ? 2 : 1.1), ar);
                else if (v2 < 0.075) lite('smaastein', x, y - br * 0.45, z, st * 1.4, ar);
                else if (felt > 0.02 && v < 0.35 + felt)
                    lite('storbregne', x, y - 0.04, z, st * (0.85 + felt * 0.6), ar);
                else if (felt < -0.05 && v < 0.62) lite('blaabaer', x, y, z, st * 1.3, ar);
                else if (v < 0.07) lite('storbregne', x, y - 0.04, z, st * 0.8, ar);
            } else {
                const lys = w[1] > 0.4 ? lysning(x, z) : 0,
                    bryn = jevn(dekke, 0.02, 0.18),
                    rosa = stoy(x / 30 - 40, z / 30 + 8);
                if (v2 < 0.02) lite('smaastein', x, y - br * 0.45, z, st, ar);
                else if (w[2] > 0.5 && h < 6) {
                    if (v < 0.5 && eng > -0.25) lite('strandgress', x, y, z, st, ar);
                } else if (myr > 0.42 && br < 0.2) {
                    if (v < 0.45) lite('myrull', x, y, z, st, ar);
                    else if (v < 0.56) lite('siv', x, y, z, st * 0.75, ar);
                } else if ((bryn > 0.2 || lys > 0.1) && rosa > 0.12) {
                    if (v < 0.42) lite('geitrams', x, y, z, st * 0.95, ar);
                } else if (bryn > 0.3 && v < 0.3) lite('storbregne', x, y - 0.04, z, st * 0.9, ar);
                else if (rosa < -0.3 && v < 0.42) lite('hundekjeks', x, y, z, st, ar);
                else if (stoy(x / 33 + 60, z / 33) > 0.36 && v < 0.6)
                    lite('lyng', x, y, z, st * 1.2, ar);
                else if (stoy(x / 30 + 7, z / 30 + 50) > 0.3 && v < 0.35)
                    lite('kveke', x, y, z, st, ar);
                else if (v < 0.012 && eng > 0) lite('busk', x, y - 0.1, z, st, ar);
            }
        }

        /* gresset og blomstene. Tettere på maskiner som tåler det. */
        const antall = [310, 450, 560, 680][this.niva];
        for (let k = 0; k < antall; k++) {
            const p = punkt(
                X0 + rutetall(i, j, k * 2 + 7) * GRUTE,
                Z0 + rutetall(j, i, k * 2 + 8) * GRUTE,
                0
            );
            if (!p) continue;
            const { x, z, y, h, br, gx, gz, dekke, iBy } = p,
                tilf = rutetall(k, i * 7 + 3, j),
                ar = rutetall(k, j, i + 5) * 6.283,
                eng = stoy(x / 21, z / 21),
                tett =
                    (w[0] + w[1] * 0.9 + w[2] * 0.6 + w[3] * 0.4 + w[5] * 0.5) *
                    // Under et tett kronetak vokser det nesten ikke gress.
                    (1 - (0.42 + 0.46 * w[1] + 0.3 * w[2]) * jevn(dekke, 0.3, 0.62));
            if (h < 1.6 || br > 0.7 || (w[3] > 0.3 && h > 200)) continue;
            // Høyt gress du vasser i: store felt ute på jordene, og alltid i kanten av skogen.
            const kant = blomsterkant(x, z),
                vass = Math.max(
                    kant * 0.5,
                    (w[0] + w[1] + w[2] * 0.6 > 0.5 && !iBy && h > 2.2
                        ? vassefelt(x, z) + 0.34 * jevn(dekke, 0.02, 0.14)
                        : -1) -
                        0.8 * (1 - jevn(Math.hypot(x + 128, z - 152), 9, 20))
                ),
                // Svake maskiner får høyt gress ute på jordene, men ikke inne i skogen.
                hoyt = vass > 0.1 && br < 0.55 && (this.niva > 0 || w[1] < 0.5);
            if (rutetall(i + k, j, 3) > tett * (hoyt ? 1 : 0.78 + 0.5 * eng)) continue;
            // I tråkket er gresset slitt helt ned.
            const slitt = iBy || w[3] + w[4] > 0.5 ? 0 : traakk(x, z);
            if (slitt > 0.3 + tilf * 0.5) continue;
            bakkefarge(x, z, h, br, f, dekke);
            if (iBy) [f[0], f[1], f[2]] = HAGE;
            let s = (0.75 + tilf * 0.7) * (1 + 0.35 * eng);
            N.set(-gx, 1, -gz).normalize();
            Q.setFromUnitVectors(OPP, N).multiply(Q2.setFromAxisAngle(OPP, ar));
            if (medJord && jordfarge(x, z, JF) > 0.4) {
                const slag = J.lapp.slag!,
                    lys = 0.95 + tilf * 0.4;
                if (slag === 'ployd' || (slag === 'bar' && J.rad < 0.5)) continue;
                if (slag === 'lavendel' && J.rad < 0.5) {
                    if (k % 3) lite('lavendel', x, y, z, 0.85 + tilf * 0.4, ar);
                } else if (slag === 'korn' || slag === 'havre') {
                    // Moden åker: tett, og høy nok til at bare hodet ditt stikker opp.
                    const q = (slag === 'korn' ? 1.08 : 0.9) + tilf * 0.2;
                    M.compose(P.set(x, y, z), Q, S.set(1.25, q, 1.25));
                    hm.push(...M.elements);
                    hc.push(JF[0] * lys * 1.15, JF[1] * lys * 1.12, JF[2] * lys);
                } else if ((slag === 'raps' && k % 5 < 3) || (slag === 'klover' && k % 5 < 2)) {
                    M.compose(P.set(x, y, z), Q, S.set(s, slag === 'raps' ? s * 1.6 : s, s));
                    b.push(...M.elements);
                    bc.push(...BLOMST[slag === 'raps' ? 1 : k % 4 ? 3 : 0]);
                } else {
                    // Der det nettopp er slått, er stråene korte.
                    if (slag === 'slaatt') s *= 0.6;
                    M.compose(P.set(x, y, z), Q, S.setScalar(s));
                    m.push(...M.elements);
                    c.push(...(slag === 'slaatt' || slag === 'hage' ? JF : KLOVERGRONN));
                }
                continue;
            }
            // På øya står de litt lenger fra hverandre, så stien og folkene synes.
            const felt = blomsterfelt(x, z) - (vedOya(x, z) ? 0.13 : 0),
                blom =
                    (kant > 0.2 && k % 2 === 0) ||
                    (w[0] + w[2] + w[1] * 0.5 + w[3] * 0.6 > 0.5 &&
                        dekke < 0.4 &&
                        (felt > 0.3 ? k % 3 === 0 : felt > 0.05 ? k % 23 === 0 : false));
            if (blom) {
                // I høyt gress strekker blomstene seg etter lyset.
                // Helt foran i det første bildet er de små og mange, ikke store og få.
                if (kant > 0.2) s *= 0.58;
                M.compose(P.set(x, y, z), Q, S.set(s, hoyt ? s * 1.7 : s, s));
                b.push(...M.elements);
                bc.push(
                    ...BLOMST[
                        kant > 0.2
                            ? [0, 1, 0, 2, 0, 3][(k >> 1) % 6]
                            : blomstefarge(x, z, eng, k % 5 === 0 ? 1 : 0)
                    ]
                );
            } else if (hoyt && k % 10 < 7) {
                const q = (0.62 + tilf * 0.5) * jevn(vass, -0.05, 0.42) + 0.12,
                    torr = 0.5 + 0.5 * jevn(stoy(x / 60, z / 60 + 20), -0.4, 0.4);
                M.compose(P.set(x, y, z), Q, S.set(0.9 + tilf * 0.4, q + 0.1, 0.9 + tilf * 0.4));
                hm.push(...M.elements);
                // Modent gress er gulere enn det korte.
                hc.push(f[0] * (1 + 0.5 * torr), f[1] * (1 + 0.1 * torr), f[2] * (1 - 0.05 * torr));
            } else {
                M.compose(P.set(x, y, z), Q, S.setScalar(s * (hoyt ? 1.35 : 1)));
                m.push(...M.elements);
                c.push(f[0], f[1], f[2]);
            }
        }
        return {
            m: new Float32Array(m),
            c: new Float32Array(c),
            h: new Float32Array(hm),
            hc: new Float32Array(hc),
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
            /** Så mange ruter unna brukes det fine gresset. */
            fint = this.niva > 1 ? 3 : 2,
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
                            d < fint
                                ? R < 3
                                    ? 0.52
                                    : 0.92
                                : R < 3
                                  ? 0.38
                                  : d < R * 0.75
                                    ? 0.7
                                    : 0.4;
                        liste.push({ kule: g.kule, med: false, g, del, d });
                    }
            if (!mangler) this.gressHer = k;
        } else if (!manglerNoe(this.gressliste)) return;
        const liste = this.gressliste;
        velgSynlige(liste);
        const fyll = (
            m: Mange,
            a: 'm' | 'b' | 'h',
            f: 'c' | 'bc' | 'hc',
            med: (naer: boolean) => boolean,
            mer = 1
        ) => {
            m.tom();
            const c = egneFarger(m.m);
            for (const { g, del, d, med: synlig } of liste) {
                if (!synlig || !med(d < fint)) continue;
                const fra = m.m.count;
                m.leggMange(
                    g[a].subarray(0, Math.ceil((g[a].length / 16) * Math.min(1, del * mer)) * 16)
                );
                c.set(g[f].subarray(0, (m.m.count - fra) * 3), fra * 3);
            }
            m.ferdig();
        };
        fyll(this.gress, 'm', 'c', (n) => n);
        fyll(this.gressUte, 'm', 'c', (n) => !n);
        fyll(this.hoygress, 'h', 'hc', () => true, R < 3 ? 1.35 : 1.1);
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
                m.leggMange(a.subarray(0, Math.round(n * smaaDel(s, d / (R + 1), R < 3)) * 16));
            }
            m.ferdig();
        }
        if (this.gressruter.size > (this.niva > 1 ? 900 : 420)) this.gressruter.clear();
    }
    /** Deler det nærmeste i fine modeller, enklere modeller og bilder, etter hvor langt unna hver ting er. */
    private velg(cx: number, cz: number) {
        this.valgt.x = cx;
        this.valgt.z = cz;
        const i0 = Math.floor(cx / RUTE),
            j0 = Math.floor(cz / RUTE),
            a2 = this.d0 * this.d0,
            b2 = this.d1 * this.d1;
        for (const m of this.naer) m?.tom();
        for (const m of this.mellom) m?.tom();
        this.bilderNaer.tom();
        this.flekker.tom();
        for (const [i, j] of this.innerst) {
            const r = this.ruter.get(`${i0 + i},${j0 + j}`);
            if (!r) continue;
            let f = 0;
            for (let n = 0; n < r.ting.length; n++) {
                const t = r.ting[n],
                    a = r.art[n];
                if (this.skjult(t)) continue;
                const bilde = a < ANTALLBILDE,
                    fn = f;
                if (bilde) f += 5;
                // Store trær og steiner beholder den fine modellen lenger.
                const d2 = (t.x - cx) ** 2 + (t.z - cz) ** 2,
                    d = d2 / (t.s * MODELL[a].syn) ** 2;
                if (bilde && d2 > 700) {
                    const g = (r.fall ??= this.fallUnder(r));
                    // Inne i skogen er bakken alt mørk. Der trengs ingen flekk under hvert tre.
                    if (g[n * 2] < 90) this.flekker.legg(t, g[n * 2], g[n * 2 + 1]);
                }
                let m: Mange | null = null;
                if (d < a2 || (!MODELL[a].mellom && d < a2 * 5)) {
                    this.klar(a);
                    m = this.naer[a];
                } else if (d < b2) m = this.enklere(a);
                if (m && m.m.count < m.maks) m.en(r.m, n);
                else if (bilde) this.bilderNaer.ett(r.fjern, fn);
            }
        }
        for (const m of this.naer) m?.ferdig();
        for (const m of this.mellom) m?.ferdig();
        this.bilderNaer.ferdig();
        this.flekker.ferdig();
        this.stubber.tom();
        for (const t of this.hogd.values())
            if (t.slag !== 'ung' && !this.levende.has(t.id)) {
                const b = BREDDE[t.slag] * t.s;
                this.stubber.legg(t.x, t.y - 0.05, t.z, t.r, [b, 0.42 + b * 0.3, b]);
            }
        this.stubber.ferdig();
    }
    /** Hellingen under hvert tre. 99 betyr at det står inne i en tett skog. */
    private fallUnder(r: Rute) {
        const f = new Float32Array(r.ting.length * 2);
        r.ting.forEach((t, n) => {
            if (r.art[n] >= ANTALLBILDE) return;
            if (t.slag !== 'gammel' && tetthet(t.x, t.z, t.y) > 0.6) {
                f[n * 2] = 99;
                return;
            }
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
            if (paaJordet(x, z)) continue;
            markI(x, z, VEKT);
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
        const c = egneFarger(b.m);
        for (const { r, med } of this.blomstliste) {
            if (!med) continue;
            const fra = b.m.count;
            b.leggMange(r.m);
            c.set(r.c.subarray(0, (b.m.count - fra) * 3), fra * 3);
        }
        b.ferdig();
        if (this.blomstruter.size > 900) this.blomstruter.clear();
    }
    /**
     * Under tett skog slipper det lite lys ned, og tåka blir liggende mellom stammene.
     * Kalles etter at himmelen er regnet ut. `over` er hvor høyt over bakken eleven er.
     */
    skogslys(himmel: { fyll: T.Light; sol: T.Light; klokke: number }, y: number, over: number) {
        const taket = 1 - jevn(over, 13, 26),
            d = this.dekke * taket,
            t = this.dis * taket;
        if (d < 0.01) return;
        const kl = himmel.klokke,
            // Om kvelden og natta er det mørkt fra før. Da skal du fortsatt se hvor du går.
            dag = jevn(kl, 6.5, 9.5) * (1 - jevn(kl, 16, 18.3)),
            lav = felles.lavtaake.value,
            farge = felles.lavfarge.value;
        himmel.fyll.intensity *= 1 - (0.06 + 0.32 * dag) * d;
        himmel.sol.intensity *= 1 - 0.1 * d;
        lav.x = bland(lav.x, Math.max(lav.x, 0.0066 + 0.001 * (1 - dag)), t);
        lav.y = bland(lav.y, Math.max(lav.y, y - over + 3), t);
        farge.lerp(TAAKEGRONN, t * (0.12 + 0.4 * dag));
        felles.kantlys.value.multiplyScalar(1 - 0.3 * d * dag);
    }
    oppdater(cx: number, cz: number, ms: number) {
        // Taket over deg, jevnet ut så lyset ikke hopper når du går forbi ett tre.
        const naa = performance.now();
        if (naa - this.dekkeTid > 200 || naa < this.dekkeTid) {
            const dt = klem((naa - this.dekkeTid) / 1000, 0, 3);
            this.dekkeTid = naa;
            let sum = 0;
            for (const [a, b] of [
                [0, 0],
                [16, 0],
                [-16, 0],
                [0, 16],
                [0, -16],
            ])
                sum += tetthet(cx + a, cz + b, 0) / 5;
            const mal = jevn(sum, 0.34, 0.78),
                fort = dt > 2.5 ? 1 : Math.min(1, dt * 0.9);
            this.dekke = bland(this.dekke, mal, fort);
            // Står du i en skrent, ser du ut over landet nedenfor. Det skal ikke drukne i tåke.
            const her = hoyde(cx, cz);
            let ned = 0;
            for (let k = 0; k < 6; k++)
                ned = Math.max(ned, her - hoyde(cx + Math.cos(k) * 75, cz + Math.sin(k) * 75));
            this.dis = bland(this.dis, mal * (1 - jevn(ned, 9, 26)), fort);
        }
        if (this.jordene.oppdater(cx, cz, naa)) {
            // Et gjerde er borte. Da må du kunne gå rett gjennom der det sto.
            for (const q of this.medFormer) this.settFormer?.(`natur:${q}`, null);
            this.medFormer.clear();
            this.leggFormer(Math.floor(cx / RUTE), Math.floor(cz / RUTE));
        }
        this.leggGress(cx, cz, ms);
        this.leggBlomster(cx, cz, ms * 0.4);
        const i0 = Math.floor(cx / RUTE),
            j0 = Math.floor(cz / RUTE),
            k = `${i0},${j0}`;
        if (k !== this.her || this.mangler) {
            this.nr++;
            const t = performance.now(),
                fjern: [number, number, Rute, number][] = [];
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
                        if (d > this.naerRuter) fjern.push([i, j, r, d]);
                    }
            this.mangler = mangler;
            this.her = k;
            this.bilderFjern.tom();
            for (const [i, j, r, d] of fjern)
                this.bilderFjern.legg(i, j, this.niva < 2 && d > 6 ? this.glissen(r) : r.fjern);
            this.bilderFjern.ferdig();
            this.valgt.x = 1e9;
            this.leggFormer(i0, j0);
            if (this.ruter.size > 1500)
                for (const [n, r] of this.ruter) if (this.nr - r.brukt > 60) this.ruter.delete(n);
        }
        if (Math.abs(cx - this.valgt.x) + Math.abs(cz - this.valgt.z) > 5) this.velg(cx, cz);
        // Holtene langt unna fylles på etter at det nære er på plass.
        this.fjernskog ??= new Fjernskog(
            this.fjernt,
            [20, 44, 56, 64][this.niva],
            ANTALLBILDE,
            this.lagHolt(),
            (x, z) => {
                const a = GRUPPE.kjempe[0] + kjempeform(x, z);
                this.klar(a);
                return [a, this.foto.hoyder[a]];
            }
        );
        const holt = this.mangler ? null : this.fjernskog.oppdater(i0, j0, ms * 0.5);
        if (holt) {
            this.bilderHolt.tom();
            for (const [i, j, a] of holt) this.bilderHolt.legg(i, j, a);
            this.bilderHolt.ferdig();
        }
        this.bilderFjern.vis();
        this.bilderHolt.vis();
    }
    dispose() {
        for (const m of [
            ...this.naer,
            ...this.mellom,
            ...this.los,
            this.gress,
            this.gressUte,
            this.hoygress,
            this.stubber,
            this.hakkene,
            this.blomst,
            this.blomstMidt,
            this.blomstUte,
            ...Object.values(this.smaa),
        ])
            if (m) {
                m.m.geometry.dispose();
                m.m.dispose();
            }
        this.jordene.dispose();
        this.bilderNaer.dispose();
        this.flekker.dispose();
        this.bilderFjern.dispose();
        this.bilderHolt.dispose();
        this.foto.dispose();
        for (const m of this.stoffer) m.dispose();
    }
}
