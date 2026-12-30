// Stasen: alt fra samlingen som folk har på seg. Hatter, kapper, vinger, sekker, våpen og det som følger etter.
// Alle slag ligger i samme buffer og tegnes i ett kall, så en hel klasse med hver sin hatt koster som én.

import * as T from 'three';
import { skattNr, type Paa } from '../regler/skatter';
import { felles, folkestoff, kvalitet } from './bygg';
import { ETTER_OYET } from './frisikt';
import { Myk } from './myk';
import { BYGGDELER } from './stasbygg';
import { formnavn, harForm, type Stasdel, type Utgave } from './stasdeler';
import { bestill, brukHjelp, formen } from './stashjelp';

export type { Stasdel, Utgave } from './stasdeler';

/** Stoffet til folk, med tøy som blafrer. Hver figur er i sin egen takt. */
export const stasstoff = () => {
    const m = folkestoff({ side: T.DoubleSide }, 0.18),
        vanlig = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
        vanlig.call(m, s, r);
        s.uniforms.vindU = felles.vind;
        s.vertexShader =
            'attribute vec2 duk; varying float vDuk; varying vec3 vPaa;\n' +
            s.vertexShader
                // Det som er malt i din egen farge: skjoldet, vimplene og kjolen under rustningen.
                .replace(
                    'vColor *= color;',
                    `vColor *= color;
 #ifdef USE_BATCHING_COLOR
 // Er fargen sterkere enn hvitt, har noen nettopp slått deg, og da blinker alt du har på.
 vec3 egenF = getBatchingColor(getIndirectIndex(gl_DrawID));
 if (tint > .5 || egenF.r > 2.) vColor *= egenF;
 #endif`
                )
                .replace(
                    '#include <begin_vertex>',
                    `#include <begin_vertex>
 vDuk = duk.y; vPaa = position;
 if (duk.x > 0.) {
  float takt = 0.;
  #ifdef USE_BATCHING
  takt = batchingMatrix[3].x * .7 + batchingMatrix[3].z * .9;
  #endif
  float bolge = position.y * 5.2 + position.x * 3.1 + takt;
  float blaf = sin(tidU * 4.2 + bolge) * .055 + sin(tidU * 7.7 + bolge * 1.9) * .022;
  transformed += normal * duk.x * blaf * (.6 + .4 * vindU);
 }`
                );
        // Sola skinner gjennom tynt tøy, så du ser fargene nedenfra også. Runer og stjerner lyser selv.
        // Blankt metall speiler himmelen over og bakken under, og får en skarp glans fra sola.
        s.fragmentShader =
            'varying float vDuk; varying vec3 vPaa; uniform float tidU; uniform float nattU;\n' +
            s.fragmentShader.replace(
                '#include <opaque_fragment>',
                `#if NUM_DIR_LIGHTS > 0
 if (vDuk > 1.5) {
  vec3 innM = normalize(vViewPosition), speilM = reflect(-innM, normal);
  float oppM = dot(speilM, viewMatrix[1].xyz), solM = dot(reflectedLight.directDiffuse, vec3(.35)) / (dot(diffuseColor.rgb, vec3(.35)) + .02);
  float skyM = .66 + .72 * smoothstep(-.05, .62, oppM) - .3 * smoothstep(.26, 0., abs(oppM + .1));
  // Skyggene i stjernemetallet er blå som en nattehimmel, aldri grå.
  outgoingLight *= vDuk > 2.5 ? mix(vec3(.62, .8, 1.12), vec3(1.1), smoothstep(.3, 1.2, skyM)) : vec3(skyM);
  outgoingLight += mix(vec3(1.), diffuseColor.rgb * 1.4, .6) * directionalLights[0].color * smoothstep(0., .12, solM)
   * pow(max(0., dot(speilM, directionalLights[0].direction)), 20.) * .34;
  if (vDuk > 2.5) {
   // Stjernemetallet har et blått skinn langs kantene, og små glimt som kommer og går.
   outgoingLight += diffuseColor.rgb * vec3(.32, .55, .95) * pow(1. - max(0., dot(innM, normal)), 2.) * (.55 + .5 * nattU);
   vec3 ruteM = floor(vPaa * 24.); float tilM = fract(sin(dot(ruteM, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
   float glimtM = pow(max(0., sin(tidU * (.7 + tilM * 1.1) + tilM * 57.)), 30.) * step(.8, tilM);
   outgoingLight += vec3(.75, .92, 1.) * glimtM * smoothstep(.55, .05, length(fract(vPaa * 24.) - .5)) * 1.5;
  }
 } else if (vDuk > 0.) {
  float bakfra = max(0., -dot(normal, directionalLights[0].direction));
  vec3 gjennom = directionalLights[0].color * bakfra;
  #ifdef USE_FOG
  gjennom *= skyskygge();
  #endif
  outgoingLight += gjennom * vDuk * RECIPROCAL_PI * diffuseColor.rgb * mix(vec3(1.), diffuseColor.rgb * 1.7, .5);
 }
 #endif
 if (vDuk < 0.) outgoingLight = max(outgoingLight, diffuseColor.rgb * -vDuk * (vDuk < -1.
  // Glørne puster: lyset går i bølger gjennom sprekkene.
  ? (.86 + .3 * sin(tidU * 2.1 - vPaa.y * 9. + vPaa.x * 6.)) * (1. - .62 * nattU) : 1.));
 #include <opaque_fragment>`
            );
    };
    m.customProgramCacheKey = () => 'taake-stas';
    return m;
};

/** Så mange deler kan vises samtidig, og så mange hjørner det er plass til før bufferet må vokse. */
const MAKS = 1000,
    /** Så mange millisekunder brukes på nye former før resten må vente til neste bilde. */
    BYGGETID = 3,
    PLASS = 60000,
    M = new T.Matrix4(),
    G = new T.Matrix4(),
    U = new T.Matrix4(),
    P = new T.Vector3(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    S = new T.Vector3(),
    HVIT = new T.Color(1, 1, 1);

/** Det som får stasen til å svinge. */
export type Liv = {
    t: number;
    /** 0-1,3 når figuren løper, hvor langt i steget den er, og hvor mye den svinger til siden. */
    fart: number;
    vei: number;
    sving: number;
    fro: number;
};
/** Id-ene til det figuren har på, slått opp én gang når det endrer seg. */
export type Staspaa = {
    hatt?: string;
    kappe?: string;
    vinge?: string;
    sekk?: string;
    vaapen?: string;
    folge?: string;
    /** Hjelmen fra smia skal ikke vises. */
    bar?: boolean;
};
export const staspaa = (p: Paa): Staspaa => {
    const ut: Staspaa = {};
    for (const k of ['hatt', 'kappe', 'vinge', 'sekk', 'vaapen', 'folge'] as const)
        if (p[k]) ut[k] = skattNr(k, p[k])?.id;
    if (p.bar) ut.bar = true;
    return ut;
};
/** Hatter som dekker toppen av hodet. Håret under trykkes flatt, så det ikke stikker gjennom. */
// prettier-ignore
const DEKKER = new Set(['mollehatt', 'trollskog', 'ravnelue', 'nokk', 'fluesopp', 'kraake', 'rev', 'bjelle', 'sydvest', 'drake', 'balje', 'fyr', 'ulv', 'tusse', 'hjelm', 'snohetta', 'krims', 'hushatt']);
export const dekkerHaaret = (id: string | undefined) => !!id && DEKKER.has(id);
/** Alle delene en ting er satt sammen av. */
export const deleneTil = (q: { id: string; spor: string }) => {
    const ut = new Set<Stasdel>(),
        // Tegner tingen som vanlig, men skriver bare ned hva den ber om.
        blyant = Object.create(Stas.prototype) as Stas;
    blyant.legg = (k) => void ut.add(k);
    blyant.skinn = () => {};
    blyant.utstilt(q, 0, 0, 0, 0, 1, 0);
    return [...ut];
};
const UTGAVER: Utgave[] = [0, 1, 2, 3];
/** Ber om at en ting bygges ferdig nå, så den er klar når den skal vises. Svarer med om den er det. */
export const gjorKlar = (q: { id: string; spor: string }, utgaver: Utgave[] = [0, 1, 2]) => {
    let klar = true;
    for (const k of deleneTil(q))
        for (const u of utgaver) klar = (harForm(k, u) || !bestill(k, u)) && klar;
    return klar;
};
/** Kappene, vingene og våpnene heter det samme her som i samlingen. */
const like = (l: Stasdel[]) =>
    Object.fromEntries(l.map((k) => [k, k])) as Partial<Record<string, Stasdel>>;
// prettier-ignore
export const KAPPEDEL = like(['gullkappe', 'rimkappe', 'glokappe', 'mosekappe', 'slorkappe', 'fillerye', 'nattkappe', 'lauvkappe', 'smedkappe', 'snekkerkappe', 'kokkekappe', 'krukkekappe', 'handelskappe', 'vaktkappe']);
// prettier-ignore
export const VINGEDEL = like(['skyvinge', 'ornevinge', 'sommerfugl', 'runevinge', 'svermer', 'svartseil', 'nordlys']);
// prettier-ignore
export const VAAPENDEL = like(['tannstikker', 'trollkolle', 'dryppstein', 'rubinkolle', 'istapp', 'hvalribbein']);

/** Midten av tingene i hvert spor (opp og fram), hvor store de vises, og om de reises opp. */
const MIDTEN: Record<string, [ned: number, fram: number, str: number, rx: number]> = {
    hatt: [0.55, 0, 1.15, 0],
    kappe: [-0.5, -0.1, 0.72, 0],
    vinge: [0.1, 0, 0.42, 0.55],
    sekk: [0.32, -0.3, 1.1, 0],
    vaapen: [0, 0.25, 0.95, -1.25],
    hilsen: [0, 0, 1.2, 0],
    bygg: [0.7, 0, 0.36, 0],
};
/** Hvor følget vil være: til siden, opp og fram, i meter. */
const PLASSEN: Record<string, [number, number, number]> = {
    holme: [0.95, 1.55, -0.55],
    lykt: [0.8, 1.35, 0.75],
    blaalys: [-0.85, 1.3, 0.35],
    skyunge: [0.75, 2.05, -0.5],
    frosk: [-0.95, 0, -0.7],
    ravnunge: [0.85, 1.75, -0.4],
    ormunge: [-0.9, 1.15, -0.3],
};
/** Det følget må vite om den det følger, og hva det husker selv. */
type Folger = {
    x: number;
    y: number;
    z: number;
    r: number;
    id: number;
    stas: Staspaa;
    m: { fx: number; fy: number; fz: number; fr: number; fv: number; ft: number };
};

/** Det bunten til three holder for seg selv. Vi velger selv hva som tegnes, for skyggen vil ha noe annet. */
type Innmat = {
    _multiDrawStarts: Int32Array;
    _multiDrawCounts: Int32Array;
    _multiDrawCount: number;
    _visibilityChanged: boolean;
    _indirectTexture: T.DataTexture;
    _initColorsTexture(): void;
};
type Utsnitt = { start: number; count: number };
/** Det som ikke kaster skygge, har likevel en plass i rekka. */
const INGEN: Utsnitt = { start: 0, count: 0 };

export class Stas {
    private m: T.BatchedMesh;
    private nr = new Map<string, number>();
    private n = 0;
    /** Hvor i bufferet hver ting ligger, slik den vises og slik den kaster skygge. */
    private vis: Utsnitt[] = [];
    private skygge: Utsnitt[] = [];
    private utsnitt = new Map<number, Utsnitt>();
    private til: T.Object3D;
    private glod: Myk | null = null;
    private plass = PLASS;
    /** Tida som er brukt på å legge inn nye former i dette bildet. */
    private brukt = 0;
    /** Til stillbilder: bygg alt med en gang, og ikke tenk på skyggen. */
    readonly straks: boolean;
    private slipp: () => void;
    constructor(til: T.Object3D, straks = false) {
        this.til = til;
        this.straks = straks;
        this.slipp = brukHjelp(!straks);
        if (straks) this.plass = 9000;
        const m = (this.m = new T.BatchedMesh(MAKS, this.plass, 0, stasstoff())),
            i = m as unknown as Innmat;
        m.frustumCulled = false;
        m.perObjectFrustumCulled = false;
        m.sortObjects = false;
        m.castShadow = kvalitet.hoy;
        m.receiveShadow = true;
        // Tingene ligger på rekke, så nummer 7 i tegningen alltid er ting nummer 7.
        const rekke = i._indirectTexture.image.data as Uint32Array;
        for (let q = 0; q < rekke.length; q++) rekke[q] = q;
        i._indirectTexture.needsUpdate = true;
        // Fargene må være med fra starten, ellers trengs et nytt program når det første skjoldet kommer.
        i._initColorsTexture();
        const velg = (l: Utsnitt[]) => {
            for (let q = 0; q < this.n; q++) {
                i._multiDrawStarts[q] = l[q].start;
                i._multiDrawCounts[q] = l[q].count;
            }
            i._multiDrawCount = this.n;
            i._visibilityChanged = false;
        };
        m.onBeforeRender = () => velg(this.vis);
        m.onBeforeShadow = () => velg(this.skygge);
        m.renderOrder = ETTER_OYET;
        til.add(m);
        this.varm = straks ? 0 : 3;
    }
    /** De første bildene tegnes et usynlig støvkorn, så skjermkortet er klart når den første hatten kommer. */
    private varm = 0;
    /** Nummeret til en form i bufferet, eller -1 når den ikke er klar. Bufferet vokser når det trengs. */
    private hent(k: Stasdel, u: Utgave) {
        const id = formnavn(k, u);
        let i = this.nr.get(id);
        if (i !== undefined) return i;
        if (this.brukt > BYGGETID) {
            bestill(k, u);
            return -1;
        }
        const start = this.straks ? 0 : performance.now(),
            g = formen(k, u, this.straks);
        if (!g) return -1;
        i = this.leggInn(g);
        this.nr.set(id, i);
        if (start) this.brukt += performance.now() - start;
        return i;
    }
    /** Er denne formen klar til å tegnes? Er den ikke det, blir den bestilt. */
    har(k: Stasdel, u: Utgave) {
        return this.hent(k, u) >= 0;
    }
    /** Bygger alt en ting er laget av, litt i hvert bilde. Svarer med om den er klar til å vises. */
    forbered(q: { id: string; spor: string }) {
        let klar = true;
        for (const k of deleneTil(q)) for (const u of UTGAVER) klar = this.hent(k, u) >= 0 && klar;
        return klar;
    }
    private leggInn(g: T.BufferGeometry) {
        const { m } = this,
            n = g.attributes.position.count;
        if (m.unusedVertexCount < n) {
            this.plass += Math.max(n, this.straks ? 0 : PLASS);
            m.setGeometrySize(this.plass, 0);
        }
        const i = m.addGeometry(g);
        if (!this.utsnitt.size) for (let q = 0; q < MAKS; q++) m.addInstance(i);
        this.utsnitt.set(i, m.getGeometryRangeAt(i)!);
        return i;
    }
    tom() {
        this.n = 0;
        this.brukt = 0;
        this.glod?.tom();
        if (this.varm && !this.utsnitt.size) {
            const g = new T.BufferGeometry();
            for (const [navn, n] of [
                ['position', 3],
                ['normal', 3],
                ['color', 3],
                ['tint', 1],
                ['duk', 2],
            ] as const)
                g.setAttribute(navn, new T.BufferAttribute(new Float32Array(n * 3), n));
            this.leggInn(g);
        }
    }
    legg(k: Stasdel, m: T.Matrix4, u: Utgave = 0, farge = HVIT, skygge = true) {
        if (this.n >= MAKS) return;
        // Er den rette ikke klar, viser vi den nærmeste vi har. Da mangler hatten aldri lenge.
        let g = this.hent(k, u);
        for (const r of [1, 1.5, 2, 0, 3] as const)
            if (g < 0 && r !== u) g = this.nr.get(formnavn(k, r)) ?? -1;
        if (g < 0) return;
        const i = this.n++;
        this.vis[i] = this.utsnitt.get(g)!;
        // En rute i skyggen er flere centimeter, så den får alltid den minste formen.
        const s = skygge && this.m.castShadow && !this.straks ? this.hent(k, 3) : g;
        this.skygge[i] = skygge ? this.utsnitt.get(s < 0 ? g : s)! : INGEN;
        this.m.setMatrixAt(i, m);
        this.m.setColorAt(i, farge);
    }
    /** Legger en del i forhold til en annen. `sy` strekker den oppover. */
    paa(
        k: Stasdel,
        b: T.Matrix4,
        grov: Utgave,
        x: number,
        y: number,
        z: number,
        rx = 0,
        ry = 0,
        rz = 0,
        s = 1,
        sy = 1,
        farge = HVIT
    ) {
        this.legg(
            k,
            M.compose(
                P.set(x, y, z),
                Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')),
                S.set(s, s * sy, s)
            ).premultiply(b),
            grov,
            farge
        );
    }
    ferdig() {
        if (this.varm) {
            this.varm--;
            const f = this.utsnitt.values().next().value;
            if (f && !this.n) {
                this.vis[0] = this.skygge[0] = f;
                this.n = 1;
            }
        }
        this.m.visible = this.n > 0;
        this.glod?.ferdig();
    }
    dispose() {
        this.slipp();
        this.glod?.dispose();
        this.m.removeFromParent();
        (this.m.material as T.Material).dispose();
        this.m.dispose();
    }

    /* ---------- hattene ---------- */
    /** `h` er hodet. */
    hatt(id: string, h: T.Matrix4, grov: Utgave, l: Liv) {
        const { t } = l,
            sin = Math.sin,
            /** Den faste delen, og så en del som rører på seg. */
            fast = (k: Stasdel) => this.legg(k, h, grov),
            del = (k: Stasdel, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sy = 1) =>
                this.paa(k, h, grov, x, y, z, rx, ry, rz, 1, sy);
        switch (id) {
            case 'mollehatt':
                fast('mollehatt');
                return this.paa(
                    'mollevinger',
                    h,
                    grov,
                    -0.024,
                    0.85,
                    0.24,
                    -0.08,
                    0,
                    l.vei * 1.5 + t * 0.7,
                    0.82
                );
            case 'krans':
                fast('krans');
                if (grov) return;
                return del('sommerfugler', 0, 0.52 + sin(t * 2.7) * 0.03, 0, 0, t * 0.9, 0);
            case 'reir': {
                fast('reir');
                const y = 0.575 + Math.abs(sin(t * 4.1)) * 0.018;
                return del('reirunger', 0, y, 0, sin(t * 2.2) * 0.07, sin(t * 0.8) * 0.3, 0);
            }
            case 'nokk': {
                fast('nokk');
                const b = (t + l.fro) % 5.3,
                    apen = b < 0.5 ? Math.max(0.08, Math.abs(b - 0.25) * 4) : 1;
                return del('nokkoyne', sin(t * 0.7) * 0.012, 0.565, 0.165, 0, 0, 0, apen);
            }
            case 'kraake': {
                fast('kraakehatt');
                // Den ser seg rundt i rykk, som kråker gjør.
                const k = Math.floor(t / 2.3 + l.fro),
                    hopp = l.fart > 0.2 ? Math.abs(sin(l.vei)) * 0.03 : 0;
                return del('kraaka', 0.02, 0.76 + hopp, -0.05, 0, sin(k * 2.7) * 1.1, 0);
            }
            case 'rev': {
                fast('revelue');
                const v = sin(t * 1.7) * 0.08 + l.sving * 0.6 + sin(l.vei) * 0.25 * l.fart;
                return del('revehale', 0, 0.33, -0.29, -0.15 - l.fart * 0.75, 0, v);
            }
            case 'brudekrone':
                return fast('brudekrone');
            case 'bukkehorn':
                return fast('bukkehorn');
            case 'hushatt':
                fast('hushatt');
                // Det ryker av pipa. Røyken henger etter når du løper.
                for (let i = 0; i < 3; i++) {
                    const u = (t * 0.45 + i / 3 + l.fro) % 1,
                        z = -0.07 - l.fart * u * 0.5;
                    this.paa(
                        'hattroyk',
                        h,
                        grov,
                        0.1 + sin(t * 1.3 + i * 2) * 0.03 * u,
                        1.1 + u * 0.42,
                        z,
                        0,
                        i,
                        0,
                        (0.5 + u * 1.3) * (1 - u ** 4)
                    );
                }
                return;
            case 'krims': {
                fast('krimskrone');
                // Ungen dukker opp, ser seg rundt og gjemmer seg igjen. Når du løper, holder den hodet nede.
                const b = (t * 0.55 + l.fro) % 6,
                    opp =
                        Math.min(1, Math.max(0, Math.min(b * 3, (4.6 - b) * 3))) *
                        (1 - l.fart * 0.5);
                return del(
                    'krimsunge',
                    0,
                    0.46 + opp * 0.13 + sin(t * 5) * 0.006,
                    -0.02,
                    0,
                    sin(Math.floor(t * 0.9) * 2.3) * 0.7,
                    sin(t * 1.9) * 0.06
                );
            }
            case 'steiner':
                for (let i = 0; i < 3; i++)
                    del(
                        'sostre',
                        0,
                        0.6 + sin(t * 1.3 + i * 2.1) * 0.035,
                        0,
                        0,
                        t * 0.35 + (i * Math.PI * 2) / 9
                    );
                return;
            case 'bjelle': {
                fast('bjellelue');
                const v = sin(l.vei * 2) * 0.5 * l.fart + sin(t * 2) * 0.06;
                return del('storbjelle', 0.305, 0.79, -0.18, -l.fart * 0.5, 0, v);
            }
            case 'lyskrone':
                fast('lyskrone');
                this.skinn(0.95, '#ffb04a', 0.42 + sin(t * 13 + l.fro) * 0.04, 0.72, h);
                return del(
                    'flammer',
                    0,
                    0.665,
                    -0.02,
                    -l.fart * 0.05,
                    0,
                    0,
                    1 + sin(t * 13 + l.fro) * 0.1 + sin(t * 21) * 0.06
                );
            case 'sydvest':
                fast('sydvest');
                del('krabbe', 0, 0.585, -0.04, -0.05, sin(t * 0.6) * 0.4, 0);
                for (const s of [-1, 1])
                    del(
                        s > 0 ? 'klo' : 'kloV',
                        s * 0.085,
                        0.62,
                        -0.02,
                        0,
                        0,
                        sin(t * 3 + s) * 0.35 * s
                    );
                return;
            case 'balje':
                fast('balje');
                return del(
                    'treand',
                    0.06,
                    0.755 + sin(t * 2.4) * 0.012,
                    0.03,
                    sin(t * 1.9) * 0.1,
                    0.5 + sin(t * 0.5) * 0.7,
                    sin(t * 2.3) * 0.12
                );
            case 'tusse':
                fast('tussehette');
                for (const s of [-1, 1]) {
                    // Ørene rykker når de hører noe.
                    const r = (t * 0.7 + l.fro + s * 0.6) % 3.1,
                        rykk = r < 0.35 ? sin(r * 27) * 0.18 : 0;
                    del(
                        s > 0 ? 'tusseore' : 'tusseoreV',
                        s * 0.265,
                        0.36,
                        -0.01,
                        0,
                        s * 0.35,
                        s * (0.1 + rykk - l.fart * 0.12)
                    );
                }
                return;
            case 'snohetta':
                fast('snohetta');
                return del('skykrans', 0, 0.68, -0.01, 0.08, t * 0.12);
            case 'krystall':
                this.skinn(0.8, '#6fa8ff', 0.3 + sin(t * 1.7 + l.fro) * 0.06, 0.68, h);
                return fast('krystallkrone');
            case 'fyr': {
                // Et ekte fyr blinker: lenge mørkt, så ett sterkt glimt.
                const blink = Math.max(0, sin(t * 1.5 + l.fro)) ** 10;
                this.skinn(0.55 + blink * 1.5, '#ffe29a', 0.35 + blink * 0.5, 1.2, h);
                return fast('fyrhatt');
            }
            case 'gevir':
                for (const s of [-1, 1]) this.skinn(0.6, '#8ff0d2', 0.26, 0.95, h, s * 0.4);
                return fast('gevir');
            case 'ulv':
                return fast('ulvehette');
            case 'trollskog':
            case 'krone':
            case 'barkekrone':
            case 'draughatt':
            case 'fimbulhorn':
            case 'slaggkrone':
            case 'vevkrone':
            case 'ravnelue':
            case 'fluesopp':
            case 'drake':
            case 'hjelm':
                return fast(id);
        }
    }

    /* ---------- sekkene ---------- */
    /** `b` er brystet. */
    sekk(id: string, b: T.Matrix4, grov: Utgave, l: Liv) {
        if (id === 'kramsekk' || id === 'mosesekk') return this.legg(id, b, grov);
        if (id !== 'ekornsekk') return;
        this.legg('ekornsekk', b, grov);
        const hopp = l.fart > 0.15 ? Math.abs(Math.sin(l.vei)) * 0.06 : 0,
            snu = Math.sin(Math.floor(l.t / 1.9 + l.fro) * 3.1) * 0.9;
        this.paa('ekorn', b, grov, -0.055, 0.595 + hopp, -0.33, hopp * 2, snu, 0);
    }

    /* ---------- det som følger etter ---------- */
    /** Følget henger litt etter, og finner plassen sin når du stopper. */
    folge(f: Folger, grov: Utgave, t: number) {
        const m = f.m,
            id = f.stas.folge!,
            hopper = id === 'frosk',
            c = Math.cos(f.r),
            s = Math.sin(f.r),
            [ux, uy, uz] = PLASSEN[id] ?? [0.8, 1.4, -0.5],
            vx = f.x + c * ux + s * uz,
            vz = f.z - s * ux + c * uz,
            vy = f.y + uy,
            dt = klemt(t - m.ft, 0, 0.1);
        m.ft = t;
        if (Math.hypot(vx - m.fx, vz - m.fz) > 14 || Math.abs(vy - m.fy) > 14) {
            m.fx = vx;
            m.fy = vy;
            m.fz = vz;
            m.fr = f.r;
        }
        const k = 1 - Math.exp(-dt * (hopper ? 3.6 : 4.4)),
            dx = (vx - m.fx) * k,
            dz = (vz - m.fz) * k,
            fart = dt > 0 ? Math.hypot(dx, dz) / dt : 0;
        m.fx += dx;
        m.fz += dz;
        m.fy += (vy - m.fy) * (1 - Math.exp(-dt * 7));
        m.fv += dt * (2 + Math.min(7, fart) * 1.6);
        const vil = (fart > 0.5 ? Math.atan2(dx, dz) : f.r) - m.fr;
        m.fr += Math.atan2(Math.sin(vil), Math.cos(vil)) * Math.min(1, dt * 6);
        const u = f.id * 1.7;
        this.folget(id, m.fx, m.fy, m.fz, m.fr, m.fv, fart, u, grov, t);
    }
    /** Tegner følget på et bestemt sted. */
    folget(
        id: string,
        x: number,
        y: number,
        z: number,
        r: number,
        vei: number,
        fart: number,
        u: number,
        grov: Utgave,
        t: number,
        str = 1
    ) {
        const sin = Math.sin,
            duv = sin(t * 1.7 + u) * 0.06,
            staa = (rx = 0, rz = 0, sx = 1, sy = 1) =>
                G.compose(
                    P.set(x, y, z),
                    Q.setFromEuler(E.set(rx, r, rz, 'YXZ')),
                    S.set(sx * str, sy * str, sx * str)
                ),
            del = (k: Stasdel, a: number, b: number, c: number, rx = 0, ry = 0, rz = 0, s = 1) =>
                this.paa(k, G, grov, a, b, c, rx, ry, rz, s);
        staa();
        switch (id) {
            case 'holme':
                return del('holme', 0, duv, 0, sin(t + u) * 0.05, t * 0.15, sin(t * 0.8) * 0.05);
            case 'lykt':
                del('lykt', 0, duv, 0, -Math.min(0.5, fart * 0.09), 0, sin(t * 1.9 + u) * 0.1);
                return this.skinn(1, '#ffb04a', 0.5, duv - 0.02);
            case 'blaalys':
                staa(-Math.min(0.6, fart * 0.1), sin(t * 2.3 + u) * 0.12, 1, 1 + sin(t * 9) * 0.05);
                del('blaalys', 0, duv, 0);
                return this.skinn(0.85, '#4f94f5', 0.45, 0.05);
            case 'skyunge':
                del('skyunge', 0, duv, 0, 0, sin(t * 0.6 + u) * 0.3);
                for (let i = 0; !grov && i < 5; i++) {
                    const q = (t * 1.1 + i * 0.2 + u) % 1,
                        dy = duv - 0.13 - q * q * 0.75;
                    del('skydraape', sin(i * 2.4) * 0.12, dy, 0.06 * (i % 2), 0, 0, 0, 1 - q * 0.6);
                }
                return;
            case 'frosk': {
                // Den tar lange hopp når du går, og blåser seg opp når du står.
                const gaar = fart > 0.5,
                    h = gaar ? Math.abs(sin(vei * 0.75)) : 0,
                    pust = gaar ? 1 : 1 + sin(t * 3 + u) * 0.03;
                y += h * 0.42;
                staa(gaar ? -Math.cos(vei * 1.5) * 0.3 : 0, 0, pust, pust * (1 + h * 0.12));
                return this.legg('frosk', G, grov);
            }
            case 'ravnunge': {
                const slag = sin(t * 17 + u) * 0.75,
                    h = duv - slag * 0.03;
                del('ravnunge', 0, h, 0, 0.12, sin(t * 0.9 + u) * 0.25);
                for (const q of [-1, 1])
                    del(
                        q > 0 ? 'ravneving' : 'ravnevingV',
                        q * 0.075,
                        0.04 + h,
                        0,
                        0,
                        0,
                        q * (0.15 + slag),
                        1.25
                    );
                return;
            }
            case 'ormunge': {
                // Hele kroppen går i bølger, og hodet leder an.
                const n = grov ? 5 : 8;
                for (let i = 0; i < n; i++) {
                    const b = vei * 1.4 - i * 0.62;
                    del(
                        i ? 'ormledd' : 'ormhode',
                        sin(b) * 0.07,
                        duv + Math.cos(b) * 0.075,
                        -i * 0.115,
                        sin(b) * 0.4,
                        Math.cos(b) * 0.3,
                        0,
                        i ? 1.02 - i * 0.085 : 1
                    );
                }
                const b = vei * 1.4 - n * 0.62;
                return del('ormhale', sin(b) * 0.07, duv, -n * 0.112, 0, Math.cos(b) * 0.4, 0, 0.8);
            }
        }
    }
    /**
     * En ting alene, omtrent en halv meter stor og midt i punktet: når du får den, og i samlingen.
     * `r` er veien den ser.
     */
    utstilt(
        q: { id: string; spor: string },
        x: number,
        y: number,
        z: number,
        r: number,
        str: number,
        t: number
    ) {
        if (q.spor === 'folge') {
            const s = str * 1.35;
            if (q.id === 'frosk') y -= 0.2 * s;
            return this.folget(q.id, x, y, z, r, t * 2.2, 0, 0, 0, t, s);
        }
        const [ned, fram, s, rx] = MIDTEN[q.spor] ?? [0, 0, 1, 0];
        U.compose(
            P.set(x, y, z),
            // Kappa og sekken bæres på ryggen, så det fine er på baksida.
            Q.setFromEuler(
                E.set(rx, q.spor === 'kappe' || q.spor === 'sekk' ? r + Math.PI : r, 0, 'YXZ')
            ),
            S.setScalar(s * str)
        ).multiply(M.makeTranslation(0, -ned, -fram));
        const liv: Liv = { t, fart: 0.35, vei: t * 5, sving: 0, fro: 0 };
        if (q.spor === 'hatt') return this.hatt(q.id, U, 0, liv);
        if (q.spor === 'sekk') return this.sekk(q.id, U, 0, { ...liv, fart: 0 });
        if (q.spor === 'hilsen') return this.legg('lur', U);
        if (q.id in BYGGDELER)
            return this.legg(q.id as Stasdel, q.id === 'lyktetre' ? U.scale(P.setScalar(0.6)) : U);
        const k = KAPPEDEL[q.id] ?? VINGEDEL[q.id] ?? VAAPENDEL[q.id];
        if (k) this.legg(k, U);
    }
    /** Et mykt skinn rundt det som lyser. Lages først når noen har slikt med seg. */
    skinn(r: number, farge: string, a: number, y: number, m = G, x = 0) {
        this.glod ??= new Myk(this.til, 60, { lys: true, kant: 0 });
        P.set(x, y, 0).applyMatrix4(m);
        const lys = a * (0.25 + 0.75 * felles.natt.value);
        this.glod.legg(P.x, P.y, P.z, r, farge, lys, { glo: 1 });
    }
}
const klemt = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
