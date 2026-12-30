// Severdighetene i scenen: tegner dem, lar eleven klatre på dem, og passer på kister, frø og gåter.

import * as T from 'three';
import { lyd } from '../lyd';
import {
    FRO,
    FUNNSLAG,
    KISTE,
    LOST,
    SETT,
    funnMed,
    funnRundt,
    harGjort,
    innhold,
    merkGjort,
    type Funn,
    type Funnslag,
} from '../regler/funn';
import type { Vegg } from '../regler/flater';
import { LAND, bakke, hoyde, type Land } from '../regler/kart';
import { vedOya } from '../regler/oya';
import { paaOya } from '../regler/spiller';
import { bland, jevn, klem, lagTilfeldig } from '../regler/tall';
import { nykommer } from '../regler/rolig';
import { antall, ta } from '../regler/ting';
import type { Bruk, Spill } from '../spill';
import { Mange, felles, kobleDis, kvalitet, lovskygge, rent, stoff } from './bygg';
import { SKIFTTID, medSkift, skiftklokke, skiftskygge } from './skift';
import { Dyrene } from './dyr';
import { funnkrone, kronestoff } from './funnkroner';
import { KRONER, harKrone, type Lauvtre } from './kronedotter';
import type { Dyreslag } from './dyremodeller';
import { FUGL, medDyr } from '../regler/ridedyr';
import { Modellhjelp } from './modellhjelp';
import { Stunder } from './stunder';
import { Toppene } from './topper';

import { Smaatt } from './smaa';
import { erTre } from './natur';
import {
    enkelMal,
    helleform,
    harMal,
    kistekasse,
    kistelokk,
    klokka,
    losStein,
    lysfro,
    malen,
    slettMaler,
    type Mal,
} from './funnmodeller';

/** Dyrene som lages på forhånd, de vanligste først. */
const DYR: Dyreslag[] = [
    'hind',
    'hjort',
    'rev',
    'kanin',
    'fugl',
    'sommerfugl',
    'geit',
    'sau',
    'hone',
    'and',
    'orn',
    'krabbe',
    'stormfugl',
    'hval',
];
type P3 = [number, number, number];
type Aktiv = {
    f: Funn;
    mal: Mal;
    d: number;
    cos: number;
    sin: number;
    farge: T.Color;
    /** Ligger formene i spillets høyder nå? */
    fast: boolean;
    kiste: (P3 & { r?: number }) | null;
    kisteR: number;
    fro: P3 | null;
    merker: P3[];
    /** 0-1: hvor åpen kista er. */
    lokk: number;
    /** Sekunder siden kista dukket opp. */
    poff: number;
    gate: Gate | null;
    /** Tegnes den fulle modellen, eller den enkle for avstand? */
    naer: boolean;
    /** Da stedet kom til syne eller sist byttet mellom fin og enkel modell. -1 er ikke vist ennå. */
    siden: number;
    bytter: boolean;
    /** 0-1: hvor langt inne eleven er. Da er skallet rundt rommet borte. */
    inne: number;
    /** Spor i graset fram til et rom som er lett å gå forbi. */
    spor: [x: number, y: number, z: number, r: number][];
};
/** Det som skjer i en gåte akkurat nå. Det huskes ikke, bare om den er løst. */
type Gate = {
    trinn: number;
    paa: number;
    tid: number[];
    x: number;
    y: number;
    z: number;
    /** Hvor mange ganger eleven har bommet. */
    feil?: number;
    vent: number;
    punkter: P3[];
    baerer: boolean;
};
const TRESLAG: Record<Land, string> = {
    dal: '#a8683c',
    skog: '#5d8f4e',
    kyst: '#3f86a8',
    fjell: '#7fa3c4',
    ild: '#a3483e',
    taake: '#7a5cb8',
};
/** Det som kan ha ulik farge fra sted til sted: flagg, hatter, krystaller og tak. */
const fargen = (f: Funn) => {
    const v = (l: string[]) => l[f.fro % l.length];
    if (f.slag === 'sopper')
        return f.land === 'taake'
            ? v(['#9a78e0', '#6f8fe8'])
            : v(['#e2513f', '#e88a3a', '#d9486a']);
    if (
        f.slag === 'krystall' ||
        f.slag === 'foss' ||
        f.slag === 'himmeloy' ||
        f.slag === 'rothule' ||
        f.slag === 'hvelv'
    )
        return f.land === 'ild'
            ? '#ff8a5c'
            : f.land === 'taake'
              ? v(['#c79bff', '#ff9bdc'])
              : v(['#8fdcff', '#9fb8ff', '#8ff0dc']);
    return v(['#d1503f', '#3f86a8', '#e0a63c', '#6fa35a', '#8f63b8']);
};
const F = new T.Color(),
    GULL = new T.Color('#ffd98a'),
    GRONN = new T.Color('#c9ff9a'),
    TAAKE = new T.Color('#c9b0ff');

export const lysstoff = (map: T.Texture) =>
    rent({
        map,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        fog: false,
    });
/** Et lite bilde regnet ut punkt for punkt: `f` får -1 til 1 bortover, 0 til 1 oppover, og svarer med lys og dekning. */
const tegning = (b: number, h: number, f: (x: number, y: number) => [number, number]) => {
    const c = document.createElement('canvas');
    c.width = b;
    c.height = h;
    const g = c.getContext('2d')!,
        d = g.createImageData(b, h);
    for (let j = 0; j < h; j++)
        for (let i = 0; i < b; i++) {
            const [l, a] = f(((i + 0.5) / b) * 2 - 1, 1 - (j + 0.5) / h),
                k = (j * b + i) * 4;
            d.data[k] = d.data[k + 1] = d.data[k + 2] = klem(l, 0, 1) * 255;
            d.data[k + 3] = klem(a, 0, 1) * 255;
        }
    g.putImageData(d, 0, 0);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
};
/** Lyset som står opp av en kiste: en smal kjerne med et mykt slør rundt, borte øverst. */
export const soylen = () =>
    tegning(32, 128, (x, y) => {
        const k = Math.exp(-x * x * 60) * 0.75 + Math.exp(-x * x * 9) * 0.4;
        return [1, k * (1 - y) ** 1.5 * jevn(y, 0, 0.05) * (1 - jevn(Math.abs(x), 0.75, 1))];
    });
/** To lange lysstråler ut fra et fyr, mykere og bredere jo lenger ut de kommer. */
const straalene = () => {
    const p: number[] = [],
        u: number[] = [],
        i: number[] = [];
    for (const vei of [-1, 1])
        for (const opp of [0, 1]) {
            const n = p.length / 3;
            for (const [l, b, x, y] of [
                [0.6, -0.8, 0, 0],
                [0.6, 0.8, 1, 0],
                [46, 6, 1, 1],
                [46, -6, 0, 1],
            ]) {
                p.push(opp ? 0 : b, opp ? b * 0.6 : 0, l * vei);
                u.push(x, y * 0.94 + 0.05);
            }
            i.push(n, n + 1, n + 2, n, n + 2, n + 3);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(i);
    return g;
};
const glorund = () =>
    tegning(64, 64, (x, y) => {
        const d = Math.hypot(x, y * 2 - 1);
        return [
            1,
            (Math.exp(-d * d * 26) * 0.7 + Math.exp(-d * d * 5) * 0.42) * (1 - jevn(d, 0.6, 1)),
        ];
    });
/** Et dott røyk: mange myke kuler, lyse oppe og skyggelagte nede. */
const royken = () => {
    const r = lagTilfeldig(12),
        l = Array.from({ length: 9 }, (_, i) => {
            const a = i * 2.4,
                d = 0.1 + (i / 9) * 0.42;
            return [Math.sin(a) * d, Math.cos(a) * d, 0.26 + r() * 0.16];
        });
    return tegning(64, 64, (x, y0) => {
        const y = y0 * 2 - 1;
        let a = 0,
            h = -1;
        for (const [u, v, s] of l) {
            const d = Math.hypot(x - u, y - v) / s;
            a = 1 - (1 - a) * jevn(d, 0.35, 1.25);
            if (d < 1) h = Math.max(h, (y - v) / s + (1 - d) * 0.4);
        }
        return [0.8 + 0.2 * jevn(h, -0.4, 0.9), a * 0.8];
    });
};
/** En flamme som bølger, i tre lag fra dyp oransje til nesten hvit. */
const flammestoff = () =>
    new T.ShaderMaterial({
        uniforms: { tid: felles.tid },
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        vertexShader: `varying vec2 vU; varying float vF;
void main() { vU = uv; vF = instanceMatrix[3].x * 3.1 + instanceMatrix[3].z * 1.7; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.); }`,
        fragmentShader: `varying vec2 vU; varying float vF; uniform float tid;
float lag(vec2 p, float b, float h, float f) {
 float y = p.y / h; float t = tid * 1.25 + f;
 p.x += (sin(y * 5.5 - t * 7. + f) * .17 + sin(y * 10. - t * 11.3) * .08) * y * b * 1.6;
 float w = b * smoothstep(-.12, .24, y) * pow(max(0., 1. - y), .72) * (1. + .16 * sin(y * 9. - t * 9.));
 return smoothstep(.05, -.05, abs(p.x) - w) * step(0., y);
}
void main() {
 vec2 p = vec2(vU.x * 2. - 1., vU.y); float h = 1. + .07 * sin(tid * 8. + vF);
 float a = lag(p, .56, .93 * h, vF), b = lag(p, .4, .7 * h, vF + 1.3), c = lag(p, .23, .43 * h, vF + 2.1);
 vec3 k = mix(vec3(1., .2, .03), vec3(1., .42, .06), vU.y * 1.3);
 k = mix(k, vec3(1., .68, .16), b); k = mix(k, vec3(1., .95, .68), c);
 gl_FragColor = vec4(k, a * .95);
 #include <colorspace_fragment>
 ${kvalitet.niva > 1 ? 'gl_FragColor.rgb *= 1. + .5 * b + .5 * c;' : ''}
}`,
    });
const vannflatene = () => {
    const m = new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, depthWrite: false });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.tidU = felles.tid;
        s.vertexShader =
            'varying vec2 vXZ; varying vec2 vInn;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\n vInn = position.xz; vXZ = (modelMatrix * instanceMatrix * vec4(position, 1.)).xz;'
            );
        s.fragmentShader =
            'varying vec2 vXZ; varying vec2 vInn; uniform float tidU;\n' +
            s.fragmentShader.replace(
                '#include <color_fragment>',
                `#include <color_fragment>
 float kant = length(vInn);
 float krus = sin(vXZ.x * 3.1 + tidU * 1.4 + sin(vXZ.y * 2.3 + tidU)) * sin(vXZ.y * 2.7 - tidU * 1.1 + sin(vXZ.x * 1.9));
 diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), smoothstep(.72, .98, krus) * .55 + smoothstep(.9, 1., kant + krus * .03) * .5);
 diffuseColor.rgb *= mix(.72, 1.08, smoothstep(0., 1., kant));
 diffuseColor.a = mix(.86, .7, kant);`
            );
    };
    m.customProgramCacheKey = () => 'taake-funnvann';
    return m;
};

/** Vann som faller: hvite striper som renner fort nedover, tettest nederst. */
const fallstoff = () =>
    new T.ShaderMaterial({
        uniforms: { tid: felles.tid, natt: felles.natt, tynn: { value: 1 } },
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        vertexShader: `varying vec2 vU; varying float vH;
void main() { vU = uv; vH = length(instanceMatrix[1].xyz); gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.); }`,
        fragmentShader: `varying vec2 vU; varying float vH; uniform float tid; uniform float natt; uniform float tynn;
float hs(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.55); }
float st(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + vec2(1.)), f.x), f.y); }
void main() {
 float y = vU.y * vH, kant = abs(vU.x * 2. - 1.);
 float a = st(vec2(vU.x * 17., y * .55 + tid * 5.2)), b = st(vec2(vU.x * 36. + 7., y * 1.1 + tid * 7.4));
 float s = smoothstep(.42, .8, a * .62 + b * .42 + (1. - vU.y) * .16);
 vec3 k = mix(vec3(.42, .8, .88), vec3(1.), s);
 k = mix(k, vec3(1.), smoothstep(.16, 0., vU.y + (a - .5) * .1) * .8);
 float d = (.62 + .38 * s) * smoothstep(1., .8, kant + (a - .5) * .3) * smoothstep(0., .02, vU.y);
 if (vH > 12.) d *= smoothstep(0., .4, vU.y);
 gl_FragColor = vec4(k * mix(vec3(1.), vec3(.4, .46, .78), natt), d * .93 * tynn);
 #include <colorspace_fragment>
}`,
    });
/** Et fotavtrykk: forfoten og hælen. */
const sporform = () => {
    const a = new T.CircleGeometry(1, 10).scale(0.13, 0.2, 1).translate(0, 0.08, 0),
        b = new T.CircleGeometry(1, 8).scale(0.095, 0.1, 1).translate(0.005, -0.21, 0),
        g = a.toNonIndexed(),
        h = b.toNonIndexed(),
        ut = new T.BufferGeometry(),
        p = new Float32Array(
            g.attributes.position.array.length + h.attributes.position.array.length
        );
    p.set(g.attributes.position.array);
    p.set(h.attributes.position.array, g.attributes.position.array.length);
    ut.setAttribute('position', new T.BufferAttribute(p, 3));
    return ut.rotateX(-Math.PI / 2).rotateY(Math.PI);
};
/** En flate som buer utover jo lenger ned vannet har falt. */
const fallflaten = () => {
    const g = new T.PlaneGeometry(1, 1, 1, 10).translate(0, 0.5, 0),
        p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, -(p.getY(i) ** 2));
    return g;
};

/** Så langt fra midten av kista når du den: to meter fra kanten. */
export const KISTENAER = 3.6;
/** Steder folk har bygd. Der må du hoppe mot veggen for å klatre, så ingen gjør det ved et uhell. */
const BYGD = new Set<Funn['slag']>([
    'gaard',
    'molle',
    'lyktemann',
    'bronn',
    'helligsted',
    'ildskaaler',
    'runeport',
    'fyr',
    'trehytte',
]);
/** Så høyt over bakken svever øyene. */
const HIMMELOYHOYDE = 34,
    SE = new T.Vector3();
export class Funnene {
    /** Lys og bål i nærheten. Spillet henger lampene sine på dem. */
    readonly lykter: T.Vector3[] = [];
    readonly baal: T.Vector3[] = [];
    private s: Spill;
    private aktive: Aktiv[] = [];
    private naer = new Map<Funnslag, Mange>();
    private langt = new Map<Funnslag, Mange>();
    private roter = new Map<Funnslag, Mange>();
    private mat = medSkift(stoff({}, 'vegg'));
    private matskygge = skiftskygge();
    /** Da må modellene legges ut igjen, fordi noe er ferdig med å bytte. */
    private nyFyll = Infinity;
    private kasse: Mange;
    private lokk: Mange;
    private fro: Mange;
    private soyle: Mange;
    private glo: Mange;
    private flamme: Mange;
    private los: Mange;
    private klokke: Mange;
    private ring: Mange;
    private vann: Mange;
    private fall: Mange;
    private bakfoss = false;
    private landet = 0;
    private forModus = 'gaa';
    private stupte = false;
    private klangtid = 0;
    /** Så nær må du være for å se den fulle modellen. */
    private naert: number;
    /** Lager modellene i en egen tråd. */
    readonly hjelp: Modellhjelp;
    private bestilt = false;
    /** Hvor grove modellene på avstand er. */
    private get celle() {
        return this.hoy ? 0.34 : 0.62;
    }
    private skall = new Map<string, Mange>();
    /** Lauvet på de store trærne, nært og på avstand. */
    private kroner = new Map<string, Mange>();
    private lauv = medSkift(kronestoff());
    private lauvskygge = medSkift(lovskygge());
    private helle: Mange;
    private spor: Mange;
    private readonly fallmat = fallstoff();
    private royk: Mange;
    private sjekk = 0;
    private nokkel = '';
    private rnd = lagTilfeldig(331);
    private gater = new Map<string, Gate>();
    private hoy: boolean;
    private kjenteListe: { x: number; z: number; slag: Funnslag; navn: string }[] | null = null;
    readonly smaa: Smaatt;
    readonly dyr: Dyrene;
    private topper: Toppene;
    private stunder: Stunder;
    private forSlag = -1;
    private brukt = -99;
    private portTid = -99;

    constructor(s: Spill) {
        this.s = s;
        this.hoy = s.natur.fjernt > 10;
        this.smaa = new Smaatt(s, this.hoy);
        this.naert = this.hoy ? 62 : 38;
        this.hjelp = new Modellhjelp(this.celle);
        this.dyr = new Dyrene(s, this.hoy, this.hjelp);
        this.topper = new Toppene(s, this.hoy);
        this.stunder = new Stunder(s, this.hoy);
        const til = s.ute,
            glans = rent({ vertexColors: true });
        this.kasse = new Mange(til, kistekasse(), 40, this.mat).hvert();
        this.lokk = new Mange(til, kistelokk(), 40, this.mat).hvert();
        this.fro = new Mange(til, lysfro(), 40, glans, false).hvert();
        this.soyle = new Mange(
            til,
            new T.PlaneGeometry(1, 1).translate(0, 0.5, 0),
            24,
            lysstoff(soylen()),
            false
        );
        this.glo = new Mange(til, new T.PlaneGeometry(1, 1), 460, lysstoff(glorund()), false);
        this.flamme = new Mange(
            til,
            new T.PlaneGeometry(1, 1).translate(0, 0.5, 0),
            60,
            flammestoff(),
            false
        );
        // Eget stoff: det vanlige tones bort rundt eleven, og da ville steinen du bærer, vært usynlig.
        this.los = new Mange(til, losStein(), 12, stoff());
        this.klokke = new Mange(til, klokka(), 24, this.mat).hvert();
        this.ring = new Mange(
            til,
            new T.TorusGeometry(2.1, 0.11, 8, 36),
            40,
            rent({ color: '#ffffff' }),
            false
        );
        this.vann = new Mange(
            til,
            new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2),
            40,
            vannflatene(),
            false
        );
        this.helle = new Mange(til, helleform(), 4, this.mat);
        this.spor = new Mange(
            til,
            sporform(),
            90,
            new T.MeshBasicMaterial({
                color: '#4a3b22',
                transparent: true,
                opacity: 0.55,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -2,
            }),
            false
        );
        this.fall = new Mange(til, fallflaten(), 12, this.fallmat, false);
        this.royk = new Mange(
            til,
            new T.PlaneGeometry(2, 2),
            150,
            rent({ map: royken(), transparent: true, depthWrite: false }),
            false
        );
        for (const m of [this.soyle, this.glo, this.royk, this.vann, this.fall])
            m.m.renderOrder = 3;
        this.vann.m.renderOrder = 1;
    }

    /* ---------- hva som er i nærheten ---------- */
    private punkt(a: { f: Funn; cos: number; sin: number }, [x, y, z]: P3): P3 {
        return [a.f.x + x * a.cos + z * a.sin, a.f.y + y, a.f.z - x * a.sin + z * a.cos];
    }
    private lagAktiv(f: Funn): Aktiv {
        const mal = malen(f.slag),
            a = {
                f,
                mal,
                d: 0,
                cos: Math.cos(f.r),
                sin: Math.sin(f.r),
                farge: new T.Color(fargen(f)),
                fast: false,
                kiste: null,
                kisteR: 0,
                fro: null,
                merker: [],
                lokk: harGjort(this.s.sp, f, KISTE) ? 1 : 0,
                poff: 9,
                gate: null,
                naer: false,
                siden: -1,
                bytter: false,
                inne: 0,
                spor: [],
            } as Aktiv;
        a.merker = mal.merker.map((m) => this.punkt(a, m));
        if (mal.kiste) {
            const [x, y, z, r] = mal.kiste,
                p = this.punkt(a, [x, y, z]);
            // En kiste på bakken følger bakken, ikke modellen.
            if (y === 0) p[1] = bakke(p[0], p[2]) - 0.02;
            a.kiste = p;
            a.kisteR = f.r + r;
        }
        if (f.lysfro && mal.fro) {
            const p = this.punkt(a, mal.fro);
            p[1] = Math.max(p[1], bakke(p[0], p[2]) + 0.55);
            a.fro = p;
        }
        a.gate = this.lagGate(a);
        this.settSpor(a);
        return a;
    }
    /** Noen har gått inn her før deg. Sporene buer seg bort fra døra. */
    private settSpor(a: Aktiv) {
        const rom = a.mal.rom,
            foss = a.f.slag === 'foss';
        if (!rom && !foss) return;
        const r = lagTilfeldig(a.f.fro + 31),
            dor = rom?.dor ?? 1;
        let [x, , z] = this.punkt(a, [foss ? 5.6 : 0, 0, foss ? 7.6 : dor * (rom!.ut + 0.4)]),
            v = a.f.r + (dor < 0 ? Math.PI : 0) + (foss ? 0.7 : 0);
        const sving = (r() - 0.5) * 0.12;

        for (let k = 0; k < 26; k++) {
            const q = k % 2 ? 0.17 : -0.17;
            a.spor.push([x + Math.cos(v) * q, 0, z - Math.sin(v) * q, v + Math.PI]);
            v += sving + (r() - 0.5) * 0.1;
            x += Math.sin(v) * 0.82;
            z += Math.cos(v) * 0.82;
        }
        for (const p of a.spor) p[1] = bakke(p[0], p[2]) + 0.05;
    }
    /** Rundene der gresset skal bort, samlet for hvert funn. */
    private bart: {
        x: number;
        z: number;
        d: number;
        rad: number;
        l: [number, number, number][];
    }[] = [];
    private klippet = false;
    /** Gresset spør her før det vokser. Gulvene elevene bygger, svarer fortsatt først. */
    private klipp() {
        const n = this.s.natur,
            for_ = n.utenGress;
        this.klippet = true;
        // Busker er så store at de kan gjemme det eleven skal se. De holder seg helt utenfor.
        const foer = n.utenBusk;
        n.utenBusk = (x, z) =>
            !!foer?.(x, z) || this.bart.some((b) => Math.hypot(b.x - x, b.z - z) < b.rad);
        n.utenGress = (x, z) =>
            !!for_?.(x, z) ||
            this.bart.some(
                (b) =>
                    Math.hypot(b.x - x, b.z - z) < b.d &&
                    b.l.some((q) => (q[0] - x) ** 2 + (q[1] - z) ** 2 < q[2] ** 2)
            );
    }
    private barflekker(a: Aktiv) {
        const l = [
            ...a.mal.bart,
            ...a.mal.vann.filter((v) => v[1] < 2).map((v) => [v[0], v[2], v[3] + 0.3] as const),
        ].map(([x, z, r]): [number, number, number] => {
            const [u, , v] = this.punkt(a, [x, 0, z]);
            return [u, v, r];
        });
        for (const p of a.spor) l.push([p[0], p[2], 0.34]);
        const rad = FUNNSLAG[a.f.slag].rad;
        return { x: a.f.x, z: a.f.z, d: rad + 26, rad: rad + 1, l };
    }
    /** Ser etter hva som er rundt eleven. Formene settes inn når de er nære nok til å tas på. */
    private finn() {
        const { x, z } = this.s.jeg,
            maks = this.hoy ? 1 : 0.72;
        if (!this.klippet) this.klipp();
        const rundt = funnRundt(x, z, 900 * maks)
                .map((f) => ({ f, d: Math.hypot(f.x - x, f.z - z) }))
                .filter(({ f, d }) => d < FUNNSLAG[f.slag].synlig * maks)
                .sort((a, b) => a.d - b.d),
            for_ = new Map(this.aktive.map((a) => [a.f.id, a]));
        let bygd = 0;
        this.aktive = [];
        for (const { f, d } of rundt) {
            let a = for_.get(f.id);
            for_.delete(f.id);
            if (!a) {
                // En ny modell tar noen millisekunder å lage. De som står langt unna, får vente på tur.
                if (!harMal(f.slag) && d > 70 && this.hjelp.funn(f.slag)) {
                    this.sjekk = 0.1;
                    continue;
                }
                if (!harMal(f.slag) && d > 120 && bygd++) {
                    this.sjekk = 0.1;
                    continue;
                }
                a = this.lagAktiv(f);
                this.s.natur.rydd(f.x, f.z, FUNNSLAG[f.slag].rad + 2);
                const b = this.barflekker(a);
                this.bart = this.bart.filter((q) => Math.hypot(q.x - x, q.z - z) < 1100);
                this.bart.push(b);
                if (d < 90) this.s.natur.glemGress(f.x, f.z, a.spor.length ? 26 : 9);
            }
            a.d = d;
            this.aktive.push(a);
        }
        for (const a of for_.values()) if (a.fast) this.s.hoyder.sett(`funn:${a.f.id}`, null);
        this.lykter.length = this.baal.length = 0;
        for (const a of this.aktive) {
            const vil = a.d < (a.fast ? 120 : 95);
            if (vil !== a.fast) {
                a.fast = vil;
                this.former(a);
            }
            if (a.d > 150) continue;
            for (const p of a.mal.lys) this.lykter.push(new T.Vector3(...this.punkt(a, p)));
            for (const p of a.mal.baal) this.baal.push(new T.Vector3(...this.punkt(a, p)));
            if (a.gate && a.f.slag === 'ildskaaler')
                a.merker.forEach(
                    ([u, y, v], i) =>
                        a.gate!.trinn & (1 << i) && this.baal.push(new T.Vector3(u, y + 0.5, v))
                );
        }
        if (!this.bestilt) {
            // Det som står nærmest er bestilt først. Så kommer resten, så alt er klart når du møter det.
            this.bestilt = true;
            for (const slag of DYR)
                for (const e of this.hoy ? [false, true] : [true]) this.hjelp.dyr(slag, e);
            for (const slag of Object.keys(FUNNSLAG) as Funnslag[])
                if (!harMal(slag)) this.hjelp.funn(slag);
        }
        const k = this.aktive.map((a) => `${a.f.id}${a.d < this.naert ? 'n' : ''}`).join();
        if (k !== this.nokkel) {
            this.nokkel = k;
            this.fyll();
        }
    }
    private former(a: Aktiv) {
        const navn = `funn:${a.f.id}`,
            loft = this.s.loft;
        for (const [x, z, r, topp] of a.mal.vind) {
            const p = this.punkt(a, [x, 0, z]),
                i = loft.findIndex((l) => l.x === p[0] && l.z === p[2]);
            if (i >= 0) loft.splice(i, 1);
            if (a.fast) loft.push({ x: p[0], z: p[2], r, topp: a.f.y + topp, v: 9 });
        }
        if (!a.fast) return this.s.hoyder.sett(navn, null);
        const flytt = <X extends { x: number; z: number; r: number }>(q: X): X => {
            const [x, , z] = this.punkt(a, [q.x, 0, q.z]);
            return { ...q, x, z, r: q.r + a.f.r };
        };
        const vegger = a.mal.vegger.map((v): Vegg => ({
            ...flytt(v),
            y0: (v.y0 ?? -3) + a.f.y,
            y1: (v.y1 ?? 50) + a.f.y,
            hus: a.f.slag === 'leir' || a.f.slag === 'vogn',
            hopp: BYGD.has(a.f.slag),
        }));
        if (a.kiste && this.harKiste(a)) {
            const [x, y, z] = a.kiste;
            vegger.push({ x, z, hl: 0.62, hb: 0.42, r: a.kisteR, y0: y - 0.2, y1: y + 0.8 });
        }
        const flater = a.mal.flater.map((q) => ({ ...flytt(q), y: q.y + a.f.y }));
        // Hella oppå hvelvet holder til du har hoppet den i stykker.
        if (a.f.slag === 'hvelv' && !this.lost(a)) {
            const [x, y, z] = a.merker[0];
            flater.push({ x, z, r: a.f.r, hl: 1.1, hb: 1.1, y, stig: 0 });
        }
        this.s.hoyder.sett(navn, { flater, vegger });
    }
    private krona(slag: Lauvtre, naer: boolean) {
        const k = slag + (naer ? '+' : '-');
        let m = this.kroner.get(k);
        if (!m) {
            m = new Mange(this.s.ute, funnkrone(slag, naer), naer ? 6 : 24, this.lauv, naer);
            // De nære legges ut i hvert bilde, for lauvet over et rom forsvinner når du går inn.
            this.kroner.set(k, naer ? m.hvert() : m.faste());
            if (naer) m.m.customDepthMaterial = this.lauvskygge;
        }
        return m;
    }
    /** Legger ut modellene. Bare de nærmeste kaster skygge. */
    private fyll() {
        for (const m of [this.naer, this.langt]) for (const q of m.values()) q.tom();
        for (const k of Object.keys(KRONER)) this.kroner.get(`${k}-`)?.tom();
        const tid = skiftklokke.value;
        this.nyFyll = Infinity;
        const legg = (a: Aktiv, naer: boolean, skift: number) => {
            const l = naer ? this.naer : this.langt;
            let m = l.get(a.f.slag);
            if (!m)
                l.set(
                    a.f.slag,
                    (m = new Mange(
                        this.s.ute,
                        naer ? a.mal.geo : enkelMal(a.f.slag, this.celle),
                        naer ? 6 : 24,
                        this.mat,
                        naer
                    ).faste())
                );
            if (naer) m.m.customDepthMaterial = this.matskygge;
            if (m.legg(a.f.x, a.f.y, a.f.z, a.f.r, 1, 0, 0, a.farge)) m.skift(skift);
            if (naer || !harKrone(a.f.slag)) return;
            const k = this.krona(a.f.slag, false);
            if (k.legg(a.f.x, a.f.y, a.f.z, a.f.r)) k.skift(skift);
        };
        for (const a of this.aktive) {
            const naer = a.d < this.naert;
            // Første gang du ser stedet, gror det fram. Siden glir det mellom den fine og den enkle modellen.
            if (a.siden < 0 || naer !== a.naer) {
                a.bytter = a.siden >= 0;
                a.siden = skiftklokke.straks ? 0 : tid;
                a.naer = naer;
            }
            if (a.siden && tid - a.siden < SKIFTTID) {
                if (a.bytter) legg(a, !naer, -a.siden);
                legg(a, naer, a.siden);
                this.nyFyll = Math.min(this.nyFyll, a.siden + SKIFTTID + 0.03);
            } else legg(a, naer, 0);
        }
        for (const k of Object.keys(KRONER)) this.kroner.get(`${k}-`)?.ferdig();
        for (const m of [this.naer, this.langt])
            for (const q of m.values()) {
                q.ferdig();
                q.m.visible = q.m.count > 0;
            }
    }

    /* ---------- gåtene ---------- */
    private lagGate(a: Aktiv): Gate | null {
        const f = a.f;
        if (!FUNNSLAG[f.slag].gate && f.slag !== 'varde' && f.slag !== 'hvelv' && !this.harSpor(f))
            return null;
        let g = this.gater.get(f.id);
        if (g) return g;
        const r = lagTilfeldig(f.fro + 77);
        g = {
            trinn: f.slag === 'ildskaaler' ? 1 : 0,
            paa: -1,
            tid: [],
            x: f.x,
            y: f.y,
            z: f.z,
            vent: 0,
            punkter: [],
            baerer: false,
        };
        if (f.slag === 'steinring') {
            // Den løse steinen ligger et lite stykke unna, der det ikke er bratt.
            for (let k = 0; k < 9; k++) {
                const v = r() * 6.283,
                    d = 13 + r() * 6;
                g.x = f.x + Math.sin(v) * d;
                g.z = f.z + Math.cos(v) * d;
                g.y = bakke(g.x, g.z);
                if (Math.abs(g.y - f.y) < 3) break;
            }
        } else if (f.slag === 'lyktemann') {
            const v = r() * 6.283,
                mx = f.x + Math.sin(v) * 17,
                mz = f.z + Math.cos(v) * 17;
            for (let k = 0; k < 6; k++) {
                const b = v + Math.PI + 0.35 + (k * 5.9) / 6,
                    d = 14 + r() * 7,
                    x = mx + Math.sin(b) * d,
                    z = mz + Math.cos(b) * d;
                g.punkter.push([x, bakke(x, z) + 1.25, z]);
            }
        } else if (f.slag === 'varde' && f.lysfro) {
            // Ringene følger lia der den er brattest, så du kan sveve gjennom dem.
            let v = 0,
                lav = 1e9;
            for (let k = 0; k < 16; k++) {
                const h = hoyde(f.x + Math.sin(k * 0.393) * 62, f.z + Math.cos(k * 0.393) * 62);
                if (h < lav) {
                    lav = h;
                    v = k * 0.393;
                }
            }
            for (let k = 0; k < 6; k++) {
                const d = 9 + k * 12.5,
                    b = v + Math.sin(k * 1.3 + f.fro) * 0.07,
                    x = f.x + Math.sin(b) * d,
                    z = f.z + Math.cos(b) * d;
                g.punkter.push([x, Math.max(f.y + 4.4 - d * 0.24, bakke(x, z) + 3), z]);
            }
            a.fro = [...g.punkter[5]];
        } else if (this.harSpor(f)) {
            // Lysende fotspor som bukter seg bort til et gjemmested.
            let v = r() * 6.283,
                x = f.x + Math.sin(v) * (FUNNSLAG[f.slag].rad + 1),
                z = f.z + Math.cos(v) * (FUNNSLAG[f.slag].rad + 1);
            for (let k = 0; k < 34; k++) {
                v += Math.sin(k * 0.42 + f.fro) * 0.15;
                x += Math.sin(v) * 1.9;
                z += Math.cos(v) * 1.9;
                const s = k % 2 ? 0.28 : -0.28;
                g.punkter.push([x + Math.cos(v) * s, v, z - Math.sin(v) * s]);
            }
            a.fro = [x, bakke(x, z) + 0.6, z];
        }
        this.gater.set(f.id, g);
        return g;
    }
    /** Noen steder har fotspor i stedet for et frø som ligger der. */
    private harSpor(f: Funn) {
        return (
            f.lysfro &&
            f.fro % 2 === 0 &&
            ['leir', 'vogn', 'bronn', 'helligsted', 'dam', 'gaard'].includes(f.slag)
        );
    }
    private lost(a: Aktiv) {
        return harGjort(this.s.sp, a.f, LOST);
    }
    private harKiste(a: Aktiv) {
        return !!a.kiste && (!FUNNSLAG[a.f.slag].gate || a.f.slag === 'varde' || this.lost(a));
    }
    private harFro(a: Aktiv) {
        return (
            !!a.fro &&
            !harGjort(this.s.sp, a.f, FRO) &&
            (a.f.slag !== 'blomsterring' || this.lost(a))
        );
    }
    private los_(a: Aktiv) {
        const s = this.s,
            p = a.kiste ?? a.fro ?? [a.f.x, a.f.y, a.f.z];
        merkGjort(s.sp, a.f, LOST);
        a.poff = 0;
        lyd('seier', 0.7);
        s.kamera.stot(0.12);
        for (let k = 0; k < 3; k++)
            s.effekter.sprut(
                p[0],
                p[1] + 0.6 + k * 0.5,
                p[2],
                22,
                ['#ffd36b', '#fff6d8', '#9fe8ff'],
                {
                    fart: 5 + k,
                    opp: 6,
                    s: 0.17,
                    liv: 1.3,
                    glo: true,
                }
            );
        s.funnpenger(5);
        this.former(a);
        s.tavle.endret();
    }
    private gate(a: Aktiv, dt: number) {
        const g = a.gate;
        if (!g) return;
        const s = this.s,
            j = s.jeg,
            ved = (p: P3, d: number, h = 1.6) =>
                Math.hypot(p[0] - j.x, p[2] - j.z) < d && Math.abs(p[1] - j.y) < h;
        g.vent = Math.max(0, g.vent - dt);
        if (a.f.slag === 'varde' && a.fro && this.harFro(a)) {
            const p = g.punkter[g.trinn];
            if (p && Math.hypot(p[0] - j.x, p[1] - j.y - 1, p[2] - j.z) < 2.6) {
                g.trinn++;
                g.vent = 9;
                lyd('plukk', 1, g.trinn * 2);
                s.effekter.sprut(p[0], p[1], p[2], 16, ['#ffd36b', '#ffffff'], {
                    fart: 6,
                    opp: 2,
                    s: 0.16,
                    liv: 0.8,
                    glo: true,
                });
            } else if (g.trinn && !g.vent) g.trinn = 0;
            return;
        }
        if (this.lost(a)) return;
        switch (a.f.slag) {
            case 'blomsterring':
                if (ved([a.f.x, a.f.y, a.f.z], 1.5, 3)) {
                    for (let k = 0; k < 24; k++) {
                        const v = (k / 24) * 6.283;
                        s.effekter.sprut(
                            a.f.x + Math.sin(v) * 3.3,
                            a.f.y + 0.7,
                            a.f.z + Math.cos(v) * 3.3,
                            3,
                            ['#ff9fb0', '#ffd36b', '#d9b8ff', '#fff4f4'],
                            { fart: 1.6, opp: 5, s: 0.15, liv: 1.6, g: 4 }
                        );
                    }
                    this.los_(a);
                }
                break;
            case 'heller': {
                const k = a.merker.findIndex((p) => ved(p, 1, 0.6));
                if (k < 0 || k === g.paa) {
                    if (k < 0) g.paa = -1;
                    break;
                }
                g.paa = k;
                const p = a.merker[k];
                if (k === g.trinn) {
                    g.trinn++;
                    lyd('plukk', 1.2, k * 2);
                    s.effekter.sprut(p[0], p[1] + 0.2, p[2], 14, ['#9fe8ff', '#ffffff'], {
                        fart: 2,
                        opp: 5,
                        s: 0.14,
                        liv: 0.9,
                        glo: true,
                    });
                    if (g.trinn === 5) this.los_(a);
                } else if (k > g.trinn || k < g.trinn - 1) {
                    lyd('nei');
                    g.feil = (g.feil ?? 0) + 1;
                    g.trinn = k === 0 ? 1 : 0;
                }
                break;
            }
            case 'klokker': {
                // Et slag ved ei klokke får den til å synge. Alle tre må henge i lufta samtidig.
                const slo = j.slag >= 0.4 && this.forSlag < 0.4;
                if (slo) {
                    const k = a.merker.findIndex((p) => ved(p, 2.7, 2.6));
                    if (k >= 0) this.ringKlokke(a, k);
                }
                break;
            }
            case 'ildskaaler':
                a.merker.forEach(([x, , z], i) => {
                    if (g.trinn & (1 << i)) return;
                    for (const [u, v] of [
                        [0, 0],
                        [1, 0],
                        [-1, 0],
                        [0, 1],
                        [0, -1],
                    ])
                        if ((s.stoffer.rute(x + u, z + v)?.ild ?? 0) > 0) return this.tenn(a, i);
                });
                break;
            case 'lyktemann':
                this.lokk_(a, g, dt);
                break;
            case 'hvelv':
                if (this.landet) this.hopptPaa(a, g);
                break;
        }
    }
    /** Hella slår sprekker for hver gang du lander på den. Et stupslag knuser den med det samme. */
    private hopptPaa(a: Aktiv, g: Gate) {
        const s = this.s,
            [x, y, z] = a.merker[0],
            j = s.jeg;
        if (Math.hypot(x - j.x, z - j.z) > 1.35 || Math.abs(y - j.y) > 0.5) return;
        g.trinn += this.landet;
        lyd(g.trinn < 3 ? 'knak' : 'knus', 0.9);
        lyd('dunk', 0.5);
        s.kamera.stot(0.05 + g.trinn * 0.03);
        s.effekter.sprut(x, y + 0.1, z, 10 + g.trinn * 5, ['#cbb68f', '#b6abb8', '#9fe8ff'], {
            fart: 4,
            opp: 4,
            s: 0.18,
            liv: 0.8,
        });
        if (g.trinn < 3) return;
        merkGjort(s.sp, a.f, LOST);
        s.effekter.sprut(x, y, z, 40, ['#b6abb8', '#a397ae', '#d8cfd4'], {
            fart: 5,
            opp: 3,
            s: 0.34,
            liv: 1.4,
        });
        lyd('stein', 0.9);
        s.kamera.stot(0.3);
        s.funnpenger(5);
        this.former(a);
        s.tavle.endret();
    }
    private ringKlokke(a: Aktiv, k: number) {
        const g = a.gate!,
            s = this.s,
            p = a.merker[k];
        g.tid[k] = s.naa;
        lyd('smi', 0.7);
        lyd('plukk', 1.4, k * 4 + 2);
        s.effekter.sprut(p[0], p[1], p[2], 12, ['#ffd36b', '#fff6d8'], {
            fart: 4,
            opp: 2,
            s: 0.13,
            liv: 0.6,
            glo: true,
        });
        if (!this.lost(a) && [0, 1, 2].every((i) => s.naa - (g.tid[i] ?? -99) < 11)) this.los_(a);
    }
    private tenn(a: Aktiv, i: number) {
        const g = a.gate!,
            p = a.merker[i];
        if (g.trinn & (1 << i)) return;
        g.trinn |= 1 << i;
        lyd('brann');
        lyd('plukk', 1, i * 3);
        this.s.effekter.sprut(p[0], p[1] + 0.4, p[2], 20, ['#ff8a3c', '#ffd36b', '#fff6d8'], {
            fart: 3,
            opp: 7,
            s: 0.17,
            liv: 0.9,
            glo: true,
        });
        this.sjekk = 0;
        if (g.trinn === 15) this.los_(a);
    }
    /** Lyktemannen smetter unna når du kommer nær. Følger du ham rundt, tenner han lykta. */
    private lokk_(a: Aktiv, g: Gate, dt: number) {
        const s = this.s,
            j = s.jeg,
            hjem: P3 = this.punkt(a, [1.6, 1.9, 1.4]),
            mal =
                g.trinn === 0
                    ? hjem
                    : g.trinn > 6
                      ? this.punkt(a, [1, 3, 0.1])
                      : g.punkter[g.trinn - 1],
            d = Math.hypot(mal[0] - g.x, mal[2] - g.z),
            t = felles.tid.value;
        if (g.paa < 0) {
            [g.x, g.y, g.z] = hjem;
            g.paa = 0;
        }
        if (d > 0.4) {
            const f = Math.min(1, (dt * 9.5) / d);
            g.x += (mal[0] - g.x) * f;
            g.z += (mal[2] - g.z) * f;
            g.y += (mal[1] - g.y) * Math.min(1, f * 1.4);
            if (this.rnd() < dt * 26)
                s.effekter.sprut(g.x, g.y, g.z, 1, ['#9fe8ff', '#d9f6ff'], {
                    fart: 0.6,
                    opp: 0.8,
                    s: 0.12,
                    liv: 0.8,
                    g: 1,
                    glo: true,
                });
        } else if (g.trinn > 6) return this.los_(a);
        else if (Math.hypot(g.x - j.x, g.z - j.z) < 3.4) {
            g.trinn++;
            g.vent = 16;
            lyd('plukk', 0.9, 5 + g.trinn);
        } else if (g.trinn && !g.vent) g.trinn = 0;
        g.y = bland(g.y, mal[1] + Math.sin(t * 2.6) * 0.22, Math.min(1, dt * 4));
    }

    /* ---------- ett steg ---------- */
    steg(dt: number) {
        const s = this.s,
            j = s.jeg;
        if (s.hule) return;
        // Hvor hardt landet eleven akkurat nå? 0 er ikke i det hele tatt, 3 er et stupslag.
        const m = s.kropp.modus;
        this.landet = m === 'gaa' && this.forModus !== 'gaa' ? (this.stupte ? 3 : 1) : 0;
        this.forModus = m;
        this.stupte = s.kropp.stuper;
        this.smaa.steg(dt);
        this.topper.steg(dt);
        this.stunder.steg(dt, this.svevoya());
        this.dyr.steg(dt, this.aktive, this.topper.ukjente);
        if ((this.sjekk -= dt) <= 0) {
            this.sjekk = 0.4;
            this.finn();
        }
        for (const a of this.aktive) {
            const d = Math.hypot(a.f.x - j.x, a.f.z - j.z);
            a.poff += dt;
            if (harGjort(s.sp, a.f, KISTE)) a.lokk = Math.min(1, a.lokk + dt * 2.6);
            if (d > 130) continue;
            // Den første dagen venter navnet. Stedet er der, og du kan åpne kista, men ingenting roper.
            // Etterpå kommer de ett om gangen, og aldri oppå noe annet som står på skjermen.
            if (
                !harGjort(s.sp, a.f, SETT) &&
                // Fyret og tårnet på øya er en belønning for den som går dit selv. De får navnet sitt med en gang.
                (!nykommer(s.sp) || vedOya(a.f.x, a.f.z)) &&
                !s.tavle.s.sted &&
                s.naa - this.sistNavn > 12 &&
                this.serStedet(a, d)
            )
                this.oppdaget(a);
            this.gate(a, dt);
            if (a.mal.rom) this.rommet(a, dt, d);
            if (a.fro && this.harFro(a)) {
                const [x, y, z] = a.fro;
                if (Math.hypot(x - j.x, z - j.z) < 1.35 && Math.abs(y - j.y - 0.9) < 1.7)
                    this.taFro(a);
            }
            if (a.f.slag === 'kilde') this.bad(a, dt);
            else if (a.f.slag === 'damphull') this.damp(a, dt);
            else if (a.f.slag === 'foss' && d < 26) this.gjennomFossen(a, dt);
        }
        this.forSlag = j.slag;
    }
    /** Navnet på et sted kommer når du faktisk ser det: nær nok, midt i bildet, og ikke bak en ås eller en
     * stamme. Står du oppå det, kommer navnet uansett. */
    private serStedet(a: Aktiv, d: number) {
        const { s } = this,
            { rad } = FUNNSLAG[a.f.slag],
            j = s.jeg,
            // Øyene i lufta ligger høyt over deg. Du må nesten være der, eller se opp på dem.
            opp = a.f.slag === 'himmeloy' ? Math.abs(a.f.y + HIMMELOYHOYDE - j.y) : 0;
        if (d < rad + 1 && opp < 14) return true;
        if (Math.hypot(d, opp) > klem(rad + 22, 25, 40)) return false;
        const c = s.kamera.c,
            hoy = opp ? a.f.y + HIMMELOYHOYDE : a.f.y + 2.4,
            dx = a.f.x - c.position.x,
            dz = a.f.z - c.position.z,
            l = Math.hypot(dx, dz) || 1;
        c.getWorldDirection(SE);
        if ((SE.x * dx + SE.z * dz) / (l * (Math.hypot(SE.x, SE.z) || 1)) < 0.86) return false;
        // Er det noe i veien?
        let stammer = 0;
        for (let u = 3; u < l - rad; u += 3) {
            const x = c.position.x + (dx / l) * u,
                z = c.position.z + (dz / l) * u;
            if (bakke(x, z) > bland(c.position.y, hoy, u / l) + 0.4) return false;
        }
        for (const t of s.natur.naert(
            (c.position.x + a.f.x) / 2,
            (c.position.z + a.f.z) / 2,
            l / 2
        )) {
            if (!erTre(t.slag)) continue;
            const tx = t.x - c.position.x,
                tz = t.z - c.position.z,
                langs = (tx * dx + tz * dz) / l;
            if (langs < 1 || langs > l - rad) continue;
            if (Math.abs(tx * dz - tz * dx) / l < 1.1 && ++stammer > 1) return false;
        }
        return true;
    }
    private sistNavn = -99;
    private oppdaget(a: Aktiv) {
        this.sistNavn = this.s.naa;
        const s = this.s,
            nytt = !(`slag:${a.f.slag}` in s.sp.gjort);
        merkGjort(s.sp, a.f, SETT);
        s.sp.gjort[`slag:${a.f.slag}`] = 1;
        this.kjenteListe = null;
        s.tavle.nyttSted(
            a.f.navn,
            paaOya(s.sp)
                ? 'Nesten ingen går hit lenger'
                : nytt
                  ? 'Du fant noe helt nytt'
                  : `Du fant et nytt sted i ${LAND[a.f.land].navn}`
        );
        // Å finne steder gjør deg rik, ikke flinkere til å klatre.
        if (!paaOya(s.sp)) s.funnpenger(nytt ? 8 : 3);
        lyd('lur', nytt ? 0.45 : 0.25);
    }
    private taFro(a: Aktiv) {
        const s = this.s,
            [x, y, z] = a.fro!;
        merkGjort(s.sp, a.f, FRO);
        s.faLysfro(x, y, z);
        // Alveringen har ingen kiste. Der ligger tingen sammen med frøet.
        if (!a.kiste) s.skatter.fra(`funn:${a.f.slag}`, x, y, z);
    }
    private aapne(a: Aktiv) {
        const s = this.s,
            [x, y, z] = a.kiste!,
            q = innhold(a.f);
        s.vendMot({ x, z });
        merkGjort(s.sp, a.f, KISTE);
        lyd('knak', 0.5);
        lyd('seier', 0.45);
        s.effekter.sprut(x, y + 0.9, z, 30, ['#ffcf4a', '#fff2b0', '#ffffff'], {
            fart: 4,
            opp: 8,
            s: 0.15,
            liv: 1.2,
            glo: true,
        });
        for (const [t, n] of q.ting) s.slippTing(t, n, x, y + 0.9, z);
        s.faPenger(
            q.kobber + { dal: 3, skog: 5, kyst: 6, fjell: 8, ild: 12, taake: 12 }[a.f.land],
            x,
            y + 1,
            z
        );
        s.skatter.fra(`funn:${a.f.slag}`, x, y, z);
    }
    /** Er eleven inne, tas skallet bort. Er kista urørt, klinger det svakt derinne fra. */
    private rommet(a: Aktiv, dt: number, d: number) {
        const { x, z, r, tak } = a.mal.rom!,
            j = this.s.jeg,
            p = this.punkt(a, [x, 0, z]),
            inne = Math.hypot(j.x - p[0], j.z - p[2]) < r && j.y < a.f.y + tak - 0.6;
        a.inne = klem(a.inne + (inne ? dt : -dt) * 4.5, 0, 1);
        this.klang(a, dt, d);
    }
    private klang(a: Aktiv, dt: number, d: number) {
        if (d > 26 || harGjort(this.s.sp, a.f, KISTE)) return;
        if ((this.klangtid -= dt) > 0) return;
        this.klangtid = 2.4 + this.rnd() * 1.6;
        const v = 0.1 + 0.3 * (1 - d / 26);
        lyd('plukk', v, 7);
        lyd('ring', v * 0.6);
    }
    /** Sprut nederst i fossen, og over deg når du går rett gjennom. */
    private gjennomFossen(a: Aktiv, dt: number) {
        const s = this.s,
            j = s.jeg,
            dx = j.x - a.f.x,
            dz = j.z - a.f.z,
            x = dx * a.cos - dz * a.sin,
            z = dx * a.sin + dz * a.cos,
            bak = z < 1.5 && z > -6 && Math.abs(x) < 4;
        this.klang(a, dt, Math.hypot(dx, dz));
        if (bak !== this.bakfoss && Math.abs(x) < 2 && Math.abs(z - 1.5) < 1.2) {
            lyd('skvulp', 0.9);
            s.effekter.sprut(j.x, j.y + 1.3, j.z, 22, ['#ffffff', '#9fdcf0'], {
                fart: 3,
                opp: 3,
                s: 0.15,
                liv: 0.7,
            });
        }
        this.bakfoss = bak;
    }
    /** Varmt vann leger. */
    private bad(a: Aktiv, dt: number) {
        const s = this.s,
            j = s.jeg;
        if (
            s.nede > 0 ||
            !a.merker.some(
                (p) => Math.hypot(p[0] - j.x, p[2] - j.z) < 1.9 && Math.abs(p[1] - j.y) < 0.8
            )
        )
            return;
        const m = 14 * dt;
        s.sp.liv = Math.min(s.sp.liv + m, Math.max(s.sp.liv, this.maks()));
        if (this.rnd() < dt * 7)
            s.effekter.sprut(
                j.x + this.rnd() - 0.5,
                j.y + 0.3,
                j.z + this.rnd() - 0.5,
                1,
                ['#bff4f4', '#ffffff'],
                { fart: 0.4, opp: 1.6, s: 0.12, liv: 1, g: 0.5, glo: true }
            );
    }
    private maks() {
        const el = this.s.sp.xp.slaas;
        return (
            60 +
            Math.round((Math.min(99, 1 + Math.log((el * 0.1) / 25 + 1) / Math.log(1.1)) / 99) * 60)
        );
    }
    /** Hullene fnyser etter tur. Står du over når det skjer, blir du kastet til værs. */
    private trykket(k: number) {
        const t = (this.s.naa + k * 2.3) % 6.9;
        return t < 1.5 ? 1 : t > 5.9 ? (t - 5.9) * 0.4 : 0;
    }
    private damp(a: Aktiv, dt: number) {
        const s = this.s,
            j = s.jeg;
        a.merker.forEach((p, k) => {
            const n = this.trykket(k);
            if (n < 1) return;
            if (this.rnd() < dt * 40)
                s.effekter.sprut(p[0], p[1] + 0.4, p[2], 2, ['#ffffff', '#ffd9c4'], {
                    fart: 1.2,
                    opp: 15,
                    s: 0.3,
                    liv: 0.9,
                    g: 5,
                });
            if (Math.hypot(p[0] - j.x, p[2] - j.z) < 1.5 && j.y < p[1] + 8.5 && j.y > p[1] - 1.5) {
                if (s.kropp.vy > 9) return;
                lyd('damp', 0.7);
                s.kropp.kastOpp(15.5);
            }
        });
    }

    /** Står du på ei øy som svever? */
    private svevoya() {
        const { jeg: j, kropp } = this.s;
        if (kropp.modus !== 'gaa') return null;
        const a = this.aktive.find((q) => q.f.slag === 'himmeloy' && q.d < 14);
        return a && j.y > a.f.y + 24 ? a.f : null;
    }
    /** Rir du på noe? Stormfuglen er 99, for den bor ikke i noen stall. */
    get rir() {
        return this.stunder.ri.oppe ? 99 : this.dyr.ri.nummer;
    }
    /** Det samme, pakket inn i flaggene de andre elevene får. */
    medRitt(flagg: number) {
        const d = this.dyr.ri.rir;
        return this.stunder.ri.oppe ? flagg | FUGL : medDyr(flagg, d?.id ?? null, d?.sal ?? 0);
    }

    /* ---------- det du kan gjøre der du står ---------- */
    private ved(p: P3, d: number, h = 1.7) {
        const j = this.s.jeg;
        return Math.hypot(p[0] - j.x, p[2] - j.z) < d && Math.abs(p[1] - j.y) < h;
    }
    /** Kista du når herfra, fra alle sider. Den går foran alt annet. */
    kista(): Bruk {
        for (const a of this.aktive)
            if (
                a.d < 60 &&
                !a.gate?.baerer &&
                this.harKiste(a) &&
                !harGjort(this.s.sp, a.f, KISTE) &&
                this.ved(a.kiste!, KISTENAER, 2.4)
            )
                return { tekst: 'Åpne kista', gjor: () => this.aapne(a) };
        return null;
    }
    bruk(): Bruk {
        const s = this.s,
            ved = (p: P3, d: number, h?: number) => this.ved(p, d, h);
        for (const a of this.aktive) {
            if (a.d > 60) continue;
            const g = a.gate;
            if (g?.baerer) {
                const p = a.merker[0];
                return ved(p, 2.8, 3)
                    ? { tekst: 'Sett steinen på plass', gjor: () => this.settStein(a) }
                    : { tekst: 'Legg fra deg steinen', gjor: () => this.leggStein(a) };
            }
            if (g && a.f.slag === 'steinring' && !this.lost(a) && ved([g.x, g.y, g.z], 2.1, 2.5))
                return {
                    tekst: 'Løft steinen',
                    gjor: () => {
                        g.baerer = true;
                        lyd('stein', 0.6);
                        s.kamera.stot(0.05);
                    },
                };
            if (g && a.f.slag === 'ildskaaler' && !this.lost(a)) {
                const i = a.merker.findIndex((p, k) => !(g.trinn & (1 << k)) && ved(p, 2.1, 2.6));
                if (i >= 0)
                    return antall(s.sp.sekk, 'tre')
                        ? {
                              tekst: 'Tenn skåla (1 tre)',
                              gjor: () => {
                                  ta(s.sp.sekk, 'tre', 1);
                                  s.tavle.endret();
                                  this.tenn(a, i);
                              },
                          }
                        : { tekst: 'Du trenger tre', gjor: () => lyd('nei') };
            }
            if (g && a.f.slag === 'klokker') {
                const k = a.merker.findIndex((p) => ved(p, 2, 2.6));
                if (k >= 0) return { tekst: 'Ring med klokka', gjor: () => this.ringKlokke(a, k) };
            }
            if (
                a.f.slag === 'bronn' &&
                a.d < 9 &&
                ved([a.f.x, a.f.y, a.f.z], 2.7, 2.5) &&
                s.naa - this.brukt > 3
            )
                return s.sp.penger > 0
                    ? { tekst: 'Kast en mynt i brønnen', gjor: () => this.kastMynt(a) }
                    : { tekst: 'Du har ingen mynt å kaste', gjor: () => lyd('nei') };
            if (
                a.f.slag === 'runeport' &&
                ved([a.f.x, a.f.y, a.f.z], 2.2, 2.5) &&
                s.naa - this.portTid > 4
            )
                return { tekst: 'Gå gjennom porten', gjor: () => this.gjennom(a) };
        }
        return this.stunder.ri.bruk() ?? this.smaa.bruk();
    }
    private leggStein(a: Aktiv) {
        const g = a.gate!,
            j = this.s.jeg;
        g.baerer = false;
        g.x = j.x + Math.sin(j.r) * 1.2;
        g.z = j.z + Math.cos(j.r) * 1.2;
        g.y = bakke(g.x, g.z);
        lyd('fall', 0.4);
    }
    private settStein(a: Aktiv) {
        a.gate!.baerer = false;
        lyd('fall', 0.9);
        lyd('stein', 0.8);
        this.s.kamera.stot(0.25);
        const p = a.merker[0];
        this.s.effekter.sprut(p[0], p[1] + 0.2, p[2], 20, ['#cbb68f', '#a99f8f'], {
            fart: 4,
            opp: 3,
            s: 0.2,
            liv: 0.8,
        });
        this.los_(a);
    }
    private kastMynt(a: Aktiv) {
        const s = this.s,
            [x, y, z] = a.merker[0];
        this.brukt = s.naa;
        s.sp.penger -= 1;
        s.tavle.endret();
        lyd('mynt', 0.5);
        setTimeout(() => {
            if (s.hule) return;
            lyd('skvulp', 0.5);
            s.effekter.sprut(x, y + 0.3, z, 14, ['#9fd8e8', '#ffffff'], {
                fart: 2,
                opp: 6,
                s: 0.12,
                liv: 0.8,
            });
            const h = Math.random();
            if (h < 0.12) s.faPenger(12, x, y + 1.2, z);
            else if (h < 0.4) s.faPenger(1 + Math.floor(Math.random() * 3), x, y + 1.2, z);
            else if (h < 0.52) s.slippTing('urt', 1, x, y + 1, z);
            else s.tavle.si('Du hører et lite plask langt der nede.', 'vanlig');
        }, 700);
    }
    /** Runeportene henger sammen to og to, tvers over Tåkelandet. */
    private gjennom(a: Aktiv) {
        const s = this.s;
        let til: Funn | null = null,
            best = 1e9;
        for (const f of funnRundt(a.f.x, a.f.z, 2600)) {
            const d = Math.hypot(f.x - a.f.x, f.z - a.f.z);
            if (f.slag === 'runeport' && d > 420 && d < best) {
                best = d;
                til = f;
            }
        }
        if (!til) return void lyd('nei');
        this.portTid = s.naa;
        const sprut = () => {
            const j = s.jeg;
            for (let k = 0; k < 3; k++)
                s.effekter.sprut(
                    j.x,
                    j.y + 0.5 + k * 0.6,
                    j.z,
                    22,
                    ['#c9b0ff', '#8fe0ff', '#ffffff'],
                    { fart: 6, opp: 3, s: 0.18, liv: 1.1, g: 1, glo: true }
                );
        };
        sprut();
        lyd('frys');
        lyd('lur', 0.4);
        s.flyttTil(til.x + Math.sin(til.r) * 1.6, til.z + Math.cos(til.r) * 1.6, til.r);
        s.varm();
        this.sjekk = 0;
        this.finn();
        sprut();
        s.tavle.nyttSted(til.navn, 'Porten førte deg hit');
    }

    /* ---------- kartet og de andre delene av spillet ---------- */
    /** Alt eleven har funnet. Kartet tegner dette. */
    kjente() {
        return (this.kjenteListe ??= Object.keys(this.s.sp.gjort).flatMap((k) => {
            if (!k.startsWith('funn:') || !(this.s.sp.gjort[k] & SETT)) return [];
            const f = funnMed(k.slice(5));
            return f ? [{ x: f.x, z: f.z, slag: f.slag, navn: f.navn }] : [];
        }));
    }
    /** Det nærmeste av ett slag, eller av alle. Til prøving og til hint. */
    finnNaermeste(slag?: Funnslag, langt = 9000) {
        const { x, z } = this.s.jeg;
        return funnRundt(x, z, langt)
            .filter((f) => !slag || f.slag === slag)
            .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] as
            Funn | undefined;
    }

    /* ---------- tegning ---------- */
    private motKamera(x: number, z: number) {
        const k = this.s.kamera.c.position;
        return Math.atan2(k.x - x, k.z - z);
    }
    private gloen = (x: number, y: number, z: number, s: number, c: T.Color, styrke = 1) => {
        const k = this.s.kamera.c.position;
        this.glo.legg(
            x,
            y,
            z,
            Math.atan2(k.x - x, k.z - z),
            s,
            -Math.atan2(k.y - y, Math.hypot(k.x - x, k.z - z)),
            0,
            F.copy(c).multiplyScalar(styrke)
        );
    };
    tegn(dt: number) {
        const s = this.s,
            j = s.jeg,
            t = felles.tid.value,
            natt = felles.natt.value,
            alle = [
                this.kasse,
                this.lokk,
                this.fro,
                this.soyle,
                this.glo,
                this.flamme,
                this.los,
                this.klokke,
                this.ring,
                this.vann,
                this.fall,
                this.royk,
                this.helle,
                this.spor,
                ...this.roter.values(),
                ...this.skall.values(),
                ...[...this.kroner].filter(([k]) => k.endsWith('+')).map(([, m]) => m),
            ];
        if (s.hule) return;
        if (skiftklokke.value >= this.nyFyll) this.fyll();
        for (const m of alle) m.tom();
        const tynn = this.fallmat.uniforms.tynn;
        tynn.value += ((this.bakfoss ? 0.32 : 1) - tynn.value) * 0.12;
        const soyler: [number, number, number, number][] = [];
        for (const a of this.aktive) {
            const f = a.f,
                d = a.d;
            // Taket og krona følger den fine modellen inn og ut.
            const ung = a.siden > 0 && skiftklokke.value - a.siden < SKIFTTID,
                fin = a.naer || (ung && a.bytter),
                skift = ung ? (a.naer ? a.siden : -a.siden) : 0;
            if (a.mal.skallgeo && fin && a.inne < 1) {
                let m = this.skall.get(f.slag);
                if (!m) {
                    m = new Mange(s.ute, a.mal.skallgeo, 4, this.mat);
                    m.m.customDepthMaterial = this.matskygge;
                    this.skall.set(f.slag, m);
                    alle.push(m);
                }
                if (
                    m.legg(f.x, f.y, f.z, f.r, [1, 1 - jevn(a.inne, 0, 1) * 0.98, 1], 0, 0, a.farge)
                )
                    m.skift(skift);
            }
            if (fin && harKrone(f.slag) && a.inne < 1) {
                const ny = !this.kroner.has(`${f.slag}+`),
                    m = this.krona(f.slag, true);
                if (ny) alle.push(m);
                if (m.legg(f.x, f.y, f.z, f.r, [1, 1 - jevn(a.inne, 0, 1) * 0.98, 1]))
                    m.skift(skift);
            }
            if (f.slag === 'hvelv' && a.naer) this.tegnHella(a, t);
            if (a.inne > 0)
                for (const [x0, y0, z0, st] of a.mal.gl) {
                    const [x, y, z] = this.punkt(a, [x0, y0, z0]);
                    this.gloen(
                        x,
                        y,
                        z,
                        st * (1 + 0.06 * Math.sin(t * 2 + x0)),
                        a.farge,
                        0.5 * a.inne
                    );
                }
            if (a.spor.length && d < 60 && !harGjort(s.sp, f, KISTE))
                for (const [x, y, z, r] of a.spor) this.spor.legg(x, y, z, r);
            if ((a.mal.rom || f.slag === 'foss') && d < 90 && !harGjort(s.sp, f, KISTE))
                // Lette lysprikker driver ut av døra og sier at det er noe der.
                for (let k = 0; k < 7; k++) {
                    const u = (t * 0.11 + k / 7) % 1,
                        dor = a.mal.rom?.dor ?? 1,
                        ut = (a.mal.rom?.ut ?? 1.5) - 1.2 + u * 6,
                        [x, y, z] = this.punkt(a, [
                            Math.sin(k * 2.4 + t * 0.3) * (0.7 + u * 1.6),
                            0.8 + ((k * 0.618) % 1) * 1.1 + u * u * 2.4,
                            dor * ut,
                        ]);
                    this.gloen(
                        x,
                        y,
                        z,
                        0.3 * Math.sin(u * 3.14),
                        f.land === 'taake' ? TAAKE : GRONN,
                        1.6
                    );
                }
            if (a.mal.roter) {
                const q = a.mal.roter;
                let m = this.roter.get(f.slag);
                if (!m) {
                    m = new Mange(
                        s.ute,
                        f.slag === 'fyr' ? straalene() : q.geo,
                        12,
                        f.slag === 'fyr' ? (this.soyle.m.material as T.Material) : this.mat,
                        f.slag !== 'fyr'
                    );
                    this.roter.set(f.slag, m);
                }
                const [x, y, z] = this.punkt(a, q.plass),
                    v = t * q.fart + f.fro;
                if (f.slag !== 'fyr')
                    m.legg(x, y, z, f.r + (q.akse === 'y' ? v : 0), 1, 0, q.akse === 'z' ? v : 0);
                else if (natt > 0.05)
                    m.legg(x, y, z, v, 1, 0, 0, F.copy(GULL).multiplyScalar(natt * 0.7));
            }
            // Kista, med lys over seg til du har åpnet den.
            if (this.harKiste(a) && d < 260) {
                const [x, y, z] = a.kiste!,
                    tatt = harGjort(s.sp, f, KISTE),
                    p = jevn(a.poff, 0, 0.45),
                    st = p * (1 + 0.28 * Math.sin(p * Math.PI)),
                    v = a.lokk,
                    aapen = 1.95 * (1 - (1 - v) ** 3) + Math.sin(v * 9) * 0.12 * (1 - v);
                F.set(TRESLAG[f.land]);
                this.kasse.legg(x, y, z, a.kisteR, st, 0, 0, F);
                this.lokk.legg(
                    x - Math.sin(a.kisteR) * 0.41 * st,
                    y + 0.66 * st,
                    z - Math.cos(a.kisteR) * 0.41 * st,
                    a.kisteR,
                    st,
                    -aapen,
                    0,
                    F
                );
                if (!tatt && !a.mal.rom && f.slag !== 'foss') {
                    const k = klem((d - 3) / 9, 0.3, 1) * (0.95 - 0.1 * natt);
                    const w = 2.2 + d * 0.022;
                    this.soyle.legg(
                        x,
                        y + 0.3,
                        z,
                        this.motKamera(x, z),
                        [w, 9 + d * 0.055, 1],
                        0,
                        0,
                        F.copy(GULL).multiplyScalar(
                            k * (0.9 + 0.1 * Math.sin(t * 2 + f.fro)) * (1 - jevn(d, 190, 260))
                        )
                    );
                    this.gloen(x, y + 0.6, z, 3.4, GULL, 0.34 + 0.2 * natt);
                    if (d < 70)
                        for (let q = 0; q < 4; q++) {
                            const u = (t * 0.35 + q * 0.25) % 1;
                            this.gloen(
                                x + Math.sin(q * 2.2 + t * 0.7) * 0.7,
                                y + 0.4 + u * 2.6,
                                z + Math.cos(q * 2.9 + t * 0.6) * 0.7,
                                0.32 * (1 - u),
                                GULL,
                                1.2
                            );
                        }
                } else if (tatt && v < 1) this.gloen(x, y + 0.9, z, 5 * (1 - v), GULL, 1);
                else if (!tatt && d < 40 && (a.inne > 0 || (f.slag === 'foss' && this.bakfoss)))
                    this.gloen(x, y + 0.6, z, 3.2, GULL, 0.4);
            }
            if (d < 150 && this.harFro(a)) this.tegnFro(...a.fro!, t, f.fro);
            if (d < 330)
                for (const [x0, y0, z0, r] of a.mal.vann) {
                    const [x, y, z] = this.punkt(a, [x0, y0, z0]);
                    this.vann.legg(
                        x,
                        y,
                        z,
                        0,
                        [r, 1, r],
                        0,
                        0,
                        F.set(f.slag === 'kilde' ? '#55d6d2' : '#4aa6b8')
                    );
                }
            if (d < 420) this.tegnRoyk(a, t);
            for (const q of a.mal.fall) {
                const [x, y, z] = this.punkt(a, q.p);
                this.fall.legg(x, y, z, f.r + q.r, [q.b, q.h, q.ut]);
                // Skum der vannet treffer, eller blir til tåke i lufta.
                if (d < 150)
                    for (let k = 0; k < 14; k++) {
                        const u = (t * (0.9 + (k % 3) * 0.2) + k * 0.37) % 1,
                            v = ((k * 0.618) % 1) - 0.5,
                            hoy = q.h > 12,
                            st = (hoy ? 1.5 : 0.42) * (0.5 + u) * Math.sin(u * 3.14),
                            w = v * q.b * (1 + u * 0.5),
                            ut = q.ut + (hoy ? 0 : u * 0.5),
                            R = f.r + q.r,
                            px = x + w * Math.cos(R) - ut * Math.sin(R) * (hoy ? 1 : -0.1),
                            pz = z - w * Math.sin(R) - ut * Math.cos(R) * (hoy ? 1 : -0.1),
                            c = s.kamera.c.position;
                        this.royk.legg(
                            px,
                            y + (hoy ? 1 + (1 - u) * 4 : 0.1 + u * (1 - u) * 2.2),
                            pz,
                            Math.atan2(c.x - px, c.z - pz),
                            st,
                            0,
                            0,
                            F.setRGB(1, 1, 1).multiplyScalar(1 - natt * 0.55)
                        );
                    }
            }
            if (d < 300 && s.kropp.harVinge)
                for (const [x0, z0, , topp] of a.mal.vind) {
                    const [x, , z] = this.punkt(a, [x0, 0, z0]);
                    soyler.push([x, f.y, z, topp]);
                }
            if (d < 170) {
                for (const p of a.mal.baal) {
                    if (f.slag === 'damphull') continue;
                    const [x, y, z] = this.punkt(a, p);
                    this.ild(x, y - 0.2, z, 1, t);
                }
                if (natt > 0.05)
                    for (const p of a.mal.lys) {
                        const [x, y, z] = this.punkt(a, p);
                        this.gloen(
                            x,
                            y,
                            z,
                            f.land === 'taake' ? 3.6 : 2.6,
                            f.land === 'taake' ? TAAKE : GULL,
                            natt * 0.42
                        );
                    }
            }
            if (a.gate && d < 190) this.tegnGate(a, t);
            if ((f.slag === 'krystall' || f.slag === 'foss') && d < 170)
                for (const [x0, y0, z0, st] of f.slag === 'foss'
                    ? [
                          [-2.2, 1.5, -2.8, 3.4],
                          [2.3, 1.6, -2.7, 3.4],
                          [0, 3.4, -2.6, 4],
                      ]
                    : [
                          [2.6, 2, 1.4, 6],
                          [-2.2, 1.8, -1.4, 6],
                          [0, 1, 0, 9],
                      ]) {
                    const [x, y, z] = this.punkt(a, [x0, y0, z0]);
                    this.gloen(
                        x,
                        y,
                        z,
                        st + Math.sin(t * 1.3 + x0) * 0.5,
                        a.farge,
                        0.1 + 0.5 * natt
                    );
                }
            if (f.slag === 'runeport' && d < 200) {
                const [x, y, z] = this.punkt(a, [0, 3.1, 0]);
                this.gloen(x, y, z, 8.5 + Math.sin(t * 1.7) * 0.6, TAAKE, 0.34 + 0.16 * natt);
            }
        }
        this.dyr.tegn(dt, this.gloen);
        const deler = { gloen: this.gloen, fro: this.tegnFro };
        this.topper.tegn(deler, soyler);
        this.stunder.tegn(deler, (x, y, z, b, h, f, v) =>
            this.soyle.legg(
                x,
                y,
                z,
                this.motKamera(x, z),
                [b, h, 1],
                0,
                0,
                F.copy(f).multiplyScalar(v)
            )
        );
        this.smaa.tegn(deler, soyler);
        // Steinen du bærer, over hodet.
        const b = this.aktive.find((a) => a.gate?.baerer);
        if (b)
            this.los.legg(
                j.x,
                j.y + 1.75 + Math.abs(Math.sin(j.fase)) * 0.06 * j.fart,
                j.z,
                j.r + 1.57,
                1
            );
        for (const m of alle) {
            m.ferdig();
            m.m.visible = m.m.count > 0;
        }
    }
    private tegnFro = (x: number, y0: number, z: number, t: number, nr: number) => {
        const y = y0 + Math.sin(t * 2.1 + nr) * 0.12;
        this.fro.legg(x, y, z, t * 1.1, 1);
        this.gloen(x, y, z, 1.7 + 0.25 * Math.sin(t * 3), GRONN, 0.62);
        for (let q = 0; q < 2; q++) {
            const u = (t * 0.4 + q * 0.5) % 1;
            this.gloen(
                x + Math.sin(t + q * 3) * 0.4,
                y + u * 0.9,
                z + Math.cos(t + q * 3) * 0.4,
                0.22 * (1 - u),
                GRONN,
                1.4
            );
        }
    };
    private ild(x: number, y: number, z: number, s: number, t: number) {
        void t;
        this.flamme.legg(x, y, z, this.motKamera(x, z), [1.15 * s, 1.5 * s, 1]);
        this.gloen(x, y + 0.5 * s, z, 3.6 * s, GULL, 0.36 + 0.3 * felles.natt.value);
    }
    private tegnRoyk(a: Aktiv, t: number) {
        a.mal.royk.forEach((q, i) => {
            const [x, y, z] = this.punkt(a, q.p),
                damp = a.f.slag === 'damphull' ? this.trykket(i) : 0,
                hoy = (damp ? 11 : a.f.slag === 'leir' ? 17 : 5) * q.stor,
                n = a.d < 160 ? 8 : 5,
                fart = damp ? 0.6 : 0.16;
            if (a.f.slag === 'damphull' && !damp) return;
            for (let k = 0; k < n; k++) {
                const u = (t * fart + k / n + i * 0.3) % 1;
                const px = x + u * u * 2.6 * q.stor + Math.sin(k * 2.1 + u * 4) * 0.25,
                    py = y + u * hoy,
                    pz = z + Math.cos(k * 1.7 + u * 3) * 0.25,
                    c = this.s.kamera.c.position,
                    st = q.stor * (0.35 + u * 1.25) * Math.min(1, u * 7) * (1 - jevn(u, 0.55, 1));
                this.royk.legg(
                    px,
                    py,
                    pz,
                    this.motKamera(px, pz),
                    st + 0.001,
                    -Math.atan2(c.y - py, Math.hypot(c.x - px, c.z - pz)),
                    k * 1.9 + u,
                    F.set(q.c).multiplyScalar(1 - 0.72 * felles.natt.value)
                );
            }
        });
    }
    /** Hella på taket av hvelvet, med lys i sprekkene. Den gynger når den er nær ved å gi etter. */
    private tegnHella(a: Aktiv, t: number) {
        if (this.lost(a)) return;
        const [x, y, z] = a.merker[0],
            n = a.gate?.trinn ?? 0,
            v = n ? Math.sin(t * 9) * 0.006 * n : 0;
        this.helle.legg(x, y - 0.03 * n, z, a.f.r, 1, v + 0.018 * n, v * 0.7 - 0.012 * n);
        this.gloen(x, y + 0.25, z, 2.6 + n * 0.8 + 0.3 * Math.sin(t * 2), TAAKE, 0.35 + n * 0.22);
        for (let k = 0; k < 3; k++) {
            const u = (t * 0.3 + k / 3) % 1;
            this.gloen(
                x + Math.sin(k * 2.3) * 0.7,
                y + u * 1.8,
                z + Math.cos(k * 2.9) * 0.7,
                0.28 * (1 - u),
                TAAKE,
                1.3
            );
        }
    }
    private tegnGate(a: Aktiv, t: number) {
        const g = a.gate!,
            s = this.s,
            lost = this.lost(a);
        switch (a.f.slag) {
            case 'steinring': {
                const [x, y, z] = a.merker[0];
                if (lost) this.los.legg(x, y + 1.15, z, a.f.r, 1, -1.45);
                else {
                    if (!g.baerer) {
                        this.los.legg(g.x, g.y, g.z, a.f.fro, 1);
                        this.gloen(g.x, g.y + 0.6, g.z, 2.6 + 0.3 * Math.sin(t * 2.4), GULL, 0.5);
                    }
                    this.gloen(
                        x,
                        y + 0.35,
                        z,
                        2.4 + 0.5 * Math.sin(t * 2.4),
                        GULL,
                        g.baerer ? 0.95 : 0.42
                    );
                }
                break;
            }
            case 'klokker': {
                // Synger ei klokke, skjelver og blinker de andre: de vil være med.
                const synger = !lost && [0, 1, 2].some((i) => s.naa - (g.tid[i] ?? -99) < 11);
                a.merker.forEach(([x, y, z], i) => {
                    const d = s.naa - (g.tid[i] ?? -99),
                        v =
                            d < 11
                                ? Math.sin(d * 5.2) * 0.75 * Math.exp(-d * 0.22)
                                : synger
                                  ? Math.sin(t * 24 + i) * 0.05
                                  : Math.sin(t * 1.1 + i * 2) * 0.04;
                    this.klokke.legg(x, y + 0.87, z, a.f.r + i * 2.094, 1, v);
                    if (d < 11 && !lost) this.gloen(x, y, z, 2.6, GULL, 0.75 * (1 - d / 11));
                    else if (synger) this.gloen(x, y, z, 2, TAAKE, 0.3 + 0.3 * Math.sin(t * 6 + i));
                });
                break;
            }
            case 'heller':
                a.merker.forEach(([x, y, z], i) => {
                    if (i < g.trinn || lost) {
                        this.gloen(x, y + 0.35, z, 3, F.set('#9fe8ff').clone(), lost ? 0.35 : 0.8);
                    } else if (i === g.trinn && (!i || (g.feil ?? 0) > 1))
                        // Steinen med ett hull lokker deg i gang. Går det galt et par ganger, lyser den neste også.
                        this.gloen(x, y + 0.3, z, 2.4, GULL, 0.3 + 0.25 * Math.sin(t * 3));
                });
                break;
            case 'ildskaaler':
                a.merker.forEach(([x, y, z], i) => {
                    if (lost || g.trinn & (1 << i)) this.ild(x, y - 0.05, z, 1.25, t + i);
                });
                break;
            case 'lyktemann':
                if (!lost) {
                    this.gloen(
                        g.x,
                        g.y,
                        g.z,
                        2.1 + 0.3 * Math.sin(t * 7),
                        F.set('#7fd8ff').clone(),
                        1
                    );
                    this.gloen(g.x, g.y, g.z, 0.7, F.set('#ffffff').clone(), 1);
                } else {
                    const [x, y, z] = this.punkt(a, [1, 3, 0.1]);
                    this.gloen(x, y, z, 2.4, F.set('#9fe8ff').clone(), 0.7);
                }
                break;
            case 'varde':
                if (this.harFro(a) && this.s.kropp.harVinge)
                    g.punkter.forEach(([x, y, z], i) => {
                        if (i < g.trinn || (a.d > 120 && !g.trinn)) return;
                        const n = g.punkter[Math.min(5, i + 1)],
                            fra = i === 5 ? g.punkter[4] : [x, y, z],
                            til = i === 5 ? [x, y, z] : n,
                            neste = i === g.trinn;
                        this.ring.legg(
                            x,
                            y,
                            z,
                            Math.atan2(til[0] - fra[0], til[2] - fra[2]),
                            neste ? 1 + 0.06 * Math.sin(t * 5) : 0.92,
                            0.12,
                            t,
                            F.set(neste ? '#ffd36b' : '#fff1c4')
                        );
                        if (neste) this.gloen(x, y, z, 6.5, GULL, 0.3);
                    });
                break;
            default:
                if (this.harFro(a) && g.punkter.length)
                    // Sporene lyser opp i bølger, i den retningen du skal gå.
                    g.punkter.forEach(([x, , z], i) => {
                        const b = 0.32 + 0.68 * Math.max(0, Math.sin(t * 2.6 - i * 0.42)) ** 3;
                        this.gloen(
                            x,
                            bakke(x, z) + 0.16,
                            z,
                            0.75,
                            GRONN,
                            b * (0.6 + 0.4 * felles.natt.value)
                        );
                    });
        }
    }
    dispose() {
        this.smaa.dispose();
        this.dyr.dispose();
        this.topper.dispose();
        this.stunder.dispose();
        for (const m of [
            ...this.naer.values(),
            ...this.langt.values(),
            ...this.roter.values(),
            this.kasse,
            this.lokk,
            this.fro,
            this.soyle,
            this.glo,
            this.flamme,
            this.los,
            this.klokke,
            this.ring,
            this.vann,
            this.fall,
            this.royk,
            this.helle,
            this.spor,
            ...this.skall.values(),
            ...this.kroner.values(),
        ]) {
            const mat = m.m.material as T.MeshBasicMaterial;
            mat.map?.dispose();
            mat.dispose();
            m.m.geometry.dispose();
            m.m.dispose();
        }
        this.hjelp.dispose();
        slettMaler();
    }
}
