// Tegner hula: fjellet, pynten langs veggene, og lyset, støvet og dryppene som gjør den levende.
// Veggene løses opp der de ville skjult eleven.

import * as T from 'three';
import { PORTEN, gulvI, inne, romVed, type Hule, type Pynt, type Skatt } from '../regler/hule';
import { bland, jevn, klem, rutetall, stoy } from '../regler/tall';
import * as ben from './benker';
import { felles, kvalitet, stoff } from './bygg';
import { prove } from './forhaand';
import { GROV } from './former';
import * as del from './huledeler';
import { Flekker, Ildsted, stoytekstur } from './ild';
import { totem } from './modeller2';
import { Myk } from './myk';
import { stilfarge } from './stil';
import { kobberstein } from './malmsteiner';

const G = 0.75,
    TYKK = 4.2,
    /** Fjellet deles i biter på så mange meter, så bare det du ser, tegnes. */
    BIT = 26,
    /** Så langt ut fra veggene ligger det grovt fjell, i ruter på så mange små ruter. */
    UT = 24,
    GROVT = 4;
type Sone = {
    gulv: string;
    gulv2: string;
    vegg: string;
    /** Det som ligger øverst på veggen: mose, støv eller snø. */
    topp: string;
    stein: string;
    lys: string;
    /** Fargen på støvet i lufta. */
    mote: string;
    krystall: [string, string, string];
};
// Hver del av hula har sine farger: jord og røtter, blå stein, glødende rødt, og is nederst.
const SONE: Sone[] = [
    {
        gulv: '#a78a66',
        gulv2: '#856c58',
        vegg: '#927a8c',
        topp: '#7f9a56',
        stein: '#a894a4',
        lys: '#ffd9a0',
        mote: '#ffe2a0',
        krystall: ['*#2fb8a8', '*#5fe0cc', '*#c8fff2'],
    },
    {
        gulv: '#6f8ba0',
        gulv2: '#56688a',
        vegg: '#5674a6',
        topp: '#7d9ac6',
        stein: '#8296bc',
        lys: '#a9d4ff',
        mote: '#9fd8ff',
        krystall: ['*#3a7be0', '*#6fb4ff', '*#d4ecff'],
    },
    {
        gulv: '#94616f',
        gulv2: '#6d4664',
        vegg: '#7e4b78',
        topp: '#a4607c',
        stein: '#9a6f92',
        lys: '#ffb0a0',
        mote: '#ff9a7a',
        krystall: ['*#d02f5a', '*#ff6a7e', '*#ffd0c8'],
    },
    {
        gulv: '#b4dcec',
        gulv2: '#8abcd8',
        vegg: '#6a9ccc',
        topp: '#f0faff',
        stein: '#a4cbe6',
        lys: '#c9f0ff',
        mote: '#e4f8ff',
        krystall: ['*#5fc8f0', '*#a2ecff', '*#f2fdff'],
    },
    // De to siste finnes bare i de hemmelige hulene: lysende sopp, og varm stein.
    {
        gulv: '#6f8a63',
        gulv2: '#4f6f62',
        vegg: '#5a7f7c',
        topp: '#8fc46a',
        stein: '#86a596',
        lys: '#c4ffd8',
        mote: '#a8ffb8',
        krystall: ['*#38b86a', '*#7dffb0', '*#e2ffe8'],
    },
    {
        gulv: '#7a5a58',
        gulv2: '#5a3f4c',
        vegg: '#64424e',
        topp: '#96584a',
        stein: '#7d5f68',
        lys: '#ffb46a',
        mote: '#ff9a4a',
        krystall: ['*#e0481c', '*#ff8a3c', '*#ffe0a0'],
    },
];
{
    // Huler har grå og brun stein. Fargen i hver sone blir bare et drag over den.
    const GRAA = ['#7a7268', '#626b74', '#6b5852', '#8fa3ae', '#5f6a60', '#54443f'];
    SONE.forEach((s, i) => {
        const mot = (h: string) =>
            stilfarge(
                '#' + new T.Color(h).lerp(new T.Color(GRAA[i] ?? GRAA[0]), 0.7).getHexString()
            );
        for (const k of ['gulv', 'gulv2', 'vegg', 'stein'] as const) s[k] = mot(s[k]);
        s.topp = stilfarge(s.topp);
    });
}
const soneFor = (h: Hule, n: number) =>
    h.sted ? h.sted.sone : n % 100 < 5 ? 0 : n % 100 < 9 ? 1 : n < 12 || n > 99 ? 2 : 3;
const TAKET = new T.Color('#130e1d');
/** Avstanden til nærmeste vegg, også utenfor rutenettet. */
const veggen = (h: Hule, x: number, z: number) => {
    let d = 1e9;
    for (const q of h.rom) d = Math.min(d, Math.hypot(x - q.x, z - q.z) - q.r);
    const i = inne(h, x, z);
    return i < 8.5 ? Math.min(d, i) : d;
};
/** Fjellet bukter seg mer jo lenger ut det er. */
const buler = (x: number, z: number, d: number) =>
    jevn(d, 3, 9) * (stoy(x * 0.21, z * 0.21) * 1.5 + stoy(x * 0.09 + 7, z * 0.09) * 1.3);
/** Oppå fjellet er det stein nærmest rommene, og så går det over i mørket. */
const fjellfarge = (x: number, z: number, d: number, stein: T.Color) =>
    new T.Color()
        .copy(stein)
        .multiplyScalar(0.34 + stoy(x * 0.31, z * 0.31) * 0.12)
        .lerp(TAKET, jevn(d, 5, UT - 3) * 0.86);

/**
 * Når veggen foran kameraet blir gjennomsiktig, ser du mørk stein under den. Før var det bare mørkt der.
 * `UNDER` er hvor langt ut fra veggen den går.
 */
const UNDER = 13;
const bunnfarge = (x: number, z: number, d: number, stein: T.Color) =>
    new T.Color()
        .copy(stein)
        .multiplyScalar(0.3 + stoy(x * 0.31, z * 0.31) * 0.08)
        .lerp(TAKET, 0.25 + jevn(d, 2, UNDER) * 0.75);

/* ---------- steinmønsteret ---------- */
/** Flate heller med sprekker (rødt) og lagdelt bergvegg (grønt). Kan legges side om side. */
let berg: T.DataTexture | null = null;
const bergtekstur = () => {
    if (berg) return berg;
    const N = 256,
        C = 9,
        d = new Uint8Array(N * N * 4),
        pkt = (i: number, j: number, k: number) =>
            rutetall(((i % C) + C) % C, ((j % C) + C) % C, k);
    for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
            const u = (x / N) * C,
                v = (y / N) * C,
                i0 = Math.floor(u),
                j0 = Math.floor(v);
            let a = 9,
                b = 9,
                lys = 0,
                hx = 0,
                hy = 0;
            for (let j = j0 - 1; j <= j0 + 1; j++)
                for (let i = i0 - 1; i <= i0 + 1; i++) {
                    const dx = i + 0.12 + pkt(i, j, 31) * 0.76 - u,
                        dy = j + 0.12 + pkt(i, j, 32) * 0.76 - v,
                        q = Math.hypot(dx, dy);
                    if (q < a) {
                        b = a;
                        a = q;
                        lys = pkt(i, j, 33);
                        hx = dx;
                        hy = dy;
                    } else if (q < b) b = q;
                }
            const kant = jevn(b - a, 0.02, 0.17),
                // Hver helle er litt lysere øverst til venstre, så de ser runde ut.
                form = klem((hx - hy) * 0.55, -0.16, 0.16),
                lag =
                    0.5 +
                    0.5 *
                        Math.sin(
                            (v + Math.sin((u / C) * 6.283 * 2) * 0.35) * ((6.283 * 2) / 3) * 1.5
                        );
            const k = (y * N + x) * 4;
            d[k] = 255 * klem(bland(0.42, 0.72 + lys * 0.16 + form, kant), 0, 1);
            d[k + 1] =
                255 *
                klem(
                    bland(0.5, 0.7 + lys * 0.2 + form * 1.3, jevn(b - a, 0, 0.12)) *
                        (0.9 + lag * 0.14),
                    0,
                    1
                );
            d[k + 3] = 255;
        }
    berg = new T.DataTexture(d, N, N);
    berg.wrapS = berg.wrapT = T.RepeatWrapping;
    berg.magFilter = T.LinearFilter;
    berg.minFilter = T.LinearMipmapLinearFilter;
    berg.generateMipmaps = true;
    berg.anisotropy = 4;
    berg.needsUpdate = true;
    return berg;
};
const bergstoff = (vegg: boolean) => {
    const m = vegg ? stoff({}, 'vegg', 0) : stoff({}, 'fast', 0),
        for0 = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
        for0.call(m, s, r);
        s.uniforms.berg = { value: bergtekstur() };
        s.uniforms.stoyS = { value: stoytekstur() };
        s.vertexShader =
            'varying vec3 vBerg; varying vec3 vBergN;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\n vBerg = position; vBergN = normal;'
            );
        s.fragmentShader =
            'varying vec3 vBerg; varying vec3 vBergN; uniform sampler2D berg; uniform sampler2D stoyS;\n' +
            s.fragmentShader.replace(
                '#include <color_fragment>',
                `#include <color_fragment>
 ${
     vegg
         ? `vec2 bp = abs(vBergN.x) > abs(vBergN.z) ? vBerg.zy : vBerg.xy; float bm = texture2D(berg, bp * vec2(.13, .19)).g;
 float opp = smoothstep(.5, .9, vBergN.y); bm = mix(bm, .8, opp);`
         : 'float bm = texture2D(berg, vBerg.xz * .105).r; float jord = texture2D(stoyS, vBerg.xz * .021).r * .75 + texture2D(stoyS, vBerg.xz * .11).g * .25; bm = mix(bm, .66 + (texture2D(stoyS, vBerg.xz * .37).b - .5) * .22, smoothstep(.44, .56, jord));'
 }
 diffuseColor.rgb *= bm * 1.42;`
            );
    };
    m.customProgramCacheKey = () => 'taake-berg-' + vegg;
    return m;
};

/* ---------- lyset som faller ned ---------- */
const straalestoff = () =>
    new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        // Strålen lyser opp det mørke, men brenner ikke ut det som er lyst fra før.
        blending: T.CustomBlending,
        blendSrc: T.OneMinusDstColorFactor,
        blendDst: T.OneFactor,
        uniforms: { tidU: felles.tid },
        vertexShader: `varying vec3 vN; varying vec3 vS; varying vec2 vU; varying float vHo; varying vec3 vF;
 void main(){ vec4 p = instanceMatrix * vec4(position, 1.); vU = position.xz; vHo = position.y; vF = instanceColor;
  vN = normalize(normalMatrix * mat3(instanceMatrix) * vec3(normal.x, 0., normal.z)); vec4 q = viewMatrix * p; vS = -q.xyz; gl_Position = projectionMatrix * q; }`,
        fragmentShader: `varying vec3 vN; varying vec3 vS; varying vec2 vU; varying float vHo; varying vec3 vF; uniform float tidU;
 void main(){ float kant = abs(dot(normalize(vN), normalize(vS))); 
  float vi = atan(vU.x, vU.y); float stripe = .62 + .24 * sin(vi * 7. + tidU * .21) + .14 * sin(vi * 17. - tidU * .33);
  float a = pow(kant, 1.7) * stripe * smoothstep(0., .22, vHo) * smoothstep(1., .35, vHo) * .3 * smoothstep(1.5, 5., length(vS));
  gl_FragColor = vec4(vF * a * .42, 1.); }`,
    });
const straaler = (l: { x: number; y: number; z: number; r: number; f: T.Color }[]) => {
    const g = new T.CylinderGeometry(0.62, 1, 1, 18, 1, true).translate(0, 0.5, 0),
        o = new T.InstancedMesh(g, straalestoff(), l.length),
        M = new T.Matrix4();
    l.forEach((q, i) => {
        o.setMatrixAt(i, M.makeScale(q.r, 10, q.r).setPosition(q.x, q.y - 0.05, q.z));
        o.setColorAt(i, q.f);
    });
    o.frustumCulled = false;
    o.renderOrder = 6;
    return o;
};

/** Det bare hulene har. Lages mens boka er åpen, så den første hula ikke starter med et hakk. */
export const huleprover = () => [
    prove(bergstoff(false), false),
    prove(bergstoff(true), false),
    prove(stoff({}, 'vegg'), false),
    prove(straalestoff()),
];

type Kantpunkt = {
    x: number;
    z: number;
    y: number;
    topp: number;
    r: number;
    sone: number;
    rom: number;
    fri: boolean;
};
type Ting = { slag: string; x: number; z: number; m: T.Matrix4; f: T.Color };
const PYNT: Record<Pynt['slag'], () => T.BufferGeometry> = {
    fakkel: del.fakkel,
    sopp: del.sopp,
    stein: del.stein,
    bein: del.bein,
    baal: ben.baal,
    gryte: del.gryte,
    totem,
    stige: del.stige,
    soyle: del.soyle,
    krystall: () => del.krystall(SONE[3].krystall),
};
const Q = new T.Quaternion(),
    E = new T.Euler(),
    P = new T.Vector3(),
    S = new T.Vector3(),
    HVIT = new T.Color(1, 1, 1);

export class Hulescene {
    readonly rot = new T.Group();
    readonly fakler: T.Vector3[] = [];
    private mat = stoff();
    private gulvmat = bergstoff(false);
    private vegg = bergstoff(true);
    /** Pynt som kan stå mellom kameraet og eleven. */
    private skjermer = stoff({}, 'vegg');
    private skatt = new Map<string, T.Object3D>();
    private kanten: Kantpunkt[] = [];
    private ting: Ting[] = [];
    private del: Record<string, T.InstancedMesh> = {};
    private lokk: { o: T.Mesh; t: number }[] = [];
    private lys2!: Myk;
    private pytter!: Flekker;
    private drypp: { x: number; y: number; z: number; t: number; fall: number }[] = [];
    private pyttene: { x: number; y: number; z: number; s: number; r: number }[] = [];
    private h: Hule;
    private sx = 1e9;
    private sz = 1e9;
    /** Hvor langt unna pynten tegnes. Lenger borte er alt borte i mørket. */
    private langt: number;
    /** Hula bygges bit for bit. Kall `ferdig` før den vises. */
    readonly jobb: Generator<void>;
    constructor(h: Hule, hoy = true) {
        this.h = h;
        this.langt = hoy ? 46 : 30;
        this.jobb = this.bygg(hoy);
    }
    /** Gjør resten med en gang. Står eleven ved inngangen litt, er det meste gjort alt. */
    ferdig() {
        while (!this.jobb.next().done);
        return this;
    }
    private *bygg(hoy: boolean): Generator<void> {
        const h = this.h;
        yield* this.byggFjell();
        this.pynt();
        yield;
        this.langsVeggene();
        yield;
        const antall: Record<string, number> = {};
        for (const t of this.ting) antall[t.slag] = (antall[t.slag] ?? 0) + 1;
        const former: Record<string, () => T.BufferGeometry> = {
            ...PYNT,
            blokk: del.blokk,
            spiss: del.spiss,
            rot: del.rot,
            istapp: del.istapp,
            hyllesopp: del.hyllesopp,
            vev: del.vev,
            bjelker: del.bjelker,
            trone: del.trone,
            pil: del.pil,
            port: del.port,
            k0: () => del.krystall(SONE[0].krystall, 6, 80),
            k1: () => del.krystall(SONE[1].krystall, 7, 81),
            k2: () => del.krystall(SONE[2].krystall, 6, 82),
            k3: () => del.krystall(SONE[3].krystall, 8, 83),
            k4: () => del.krystall(SONE[4].krystall, 6, 86),
            k5: () => del.krystall(SONE[5].krystall, 6, 87),
        };
        for (const k in antall) {
            GROV.paa = !hoy;
            const g = former[k]();
            GROV.paa = false;
            const o = new T.InstancedMesh(
                g,
                // Stigen er veien ut. Den skal aldri skjæres bort, heller ikke når den står foran deg.
                // Tronen og gullet står inntil veggen, og der skal det heller ikke bli hull.
                /blokk|soyle|bjelker|rot|istapp|spiss|vev|port|totem|k\d/.test(k)
                    ? this.skjermer
                    : this.mat,
                Math.min(antall[k], 260)
            );
            o.setColorAt(0, HVIT);
            o.count = 0;
            o.frustumCulled = false;
            o.castShadow = hoy ? !/vev|hyllesopp|istapp|blokk|pil/.test(k) : /soyle|stige/.test(k);
            o.receiveShadow = true;
            this.rot.add(o);
            this.del[k] = o;
            yield;
        }
        this.skattene();
        yield;
        this.lyset();
        this.snarveien();
        this.lys2 = new Myk(this.rot, 130, { lys: true, kant: 0 });
        this.pytter = new Flekker(this.rot, 60);
        for (const p of this.pyttene) this.pytter.legg('vann', p.x, p.y + 0.03, p.z, p.s, 0.9);
        this.pytter.ferdig();
        this.velg(h.rom[0].x, h.rom[0].z);
    }
    private sett(
        slag: string,
        x: number,
        y: number,
        z: number,
        r: number,
        s: number | [number, number, number] = 1,
        f = HVIT,
        rx = 0,
        rz = 0
    ) {
        this.ting.push({
            slag,
            x,
            z,
            m: new T.Matrix4().compose(
                P.set(x, y, z),
                Q.setFromEuler(E.set(rx, r, rz, 'YXZ')),
                typeof s === 'number' ? S.setScalar(s) : S.set(...s)
            ),
            f,
        });
    }
    private pynt() {
        const h = this.h,
            F = SONE.map((s) => new T.Color(s.stein));
        for (const p of h.pynt) {
            const y = gulvI(h, p.x, p.z),
                f = F[soneFor(h, p.rom)];
            this.sett(
                p.slag,
                p.x,
                y,
                p.z,
                p.slag === 'stige' ? p.r + Math.PI : p.r,
                p.slag === 'stein' ? p.s * 0.95 : p.s,
                f
            );
            if (p.slag === 'fakkel') this.fakler.push(new Ildsted(p.x, y + 2.3, p.z, 0.46, 0.44));
            if (p.slag === 'baal')
                // Under gryta er flammene lave.
                this.fakler.push(
                    p.rom === PORTEN
                        ? new Ildsted(p.x, y + 0.9, p.z, 0.72, 0.72)
                        : new Ildsted(p.x, y + 1.2, p.z, 1.2, 1.02)
                );
        }
        // Bjelker der gangene går ut av rommene, så du ser hvor veien fortsetter.
        for (const g of h.ganger)
            for (const [a, b] of [
                [h.rom[g.a], h.rom[g.b]],
                [h.rom[g.b], h.rom[g.a]],
            ]) {
                const dx = b.x - a.x,
                    dz = b.z - a.z,
                    l = Math.hypot(dx, dz),
                    ux = dx / l,
                    uz = dz / l,
                    d = a.r + 1.1,
                    x = a.x + ux * d,
                    z = a.z + uz * d;
                if (soneFor(h, a.i) === 3) continue;
                // Finner veggen på hver side, så stolpene står der steinen begynner.
                const til = (s: number) => {
                    let q = 0.8;
                    while (q < 4.5 && inne(h, x + uz * q * s, z - ux * q * s) < -0.3) q += 0.12;
                    return q;
                };
                const v = til(1),
                    w = til(-1),
                    bred = (v + w) / 2,
                    mx = x + (uz * (v - w)) / 2,
                    mz = z - (ux * (v - w)) / 2;
                if (a.slag === 'port' && b.slag === 'sjef') {
                    // Her begynner det Haugkallen eier.
                    const r = Math.atan2(-ux, -uz);
                    this.porten = { x: mx, y: gulvI(h, mx, mz), z: mz, r, puls: 0 };
                    this.sett('port', mx, this.porten.y, mz, r, [klem(bred / 3, 0.85, 1.25), 1, 1]);
                    continue;
                }
                if (bred > 4.2) continue;
                this.sett('bjelker', mx, gulvI(h, mx, mz) - 0.05, mz, Math.atan2(-ux, -uz), [
                    bred,
                    1.04,
                    1.15,
                ]);
            }
        // Noen har vært her før deg og risset piler i gulvet. De peker videre innover.
        for (const d of h.dorer)
            for (const [k, s] of [
                [1.5, 0.8],
                [2.9, 1],
            ]) {
                const x = d.x - Math.sin(d.r) * k,
                    z = d.z - Math.cos(d.r) * k;
                this.sett('pil', x, gulvI(h, x, z) + 0.035, z, d.r, s);
            }
        // Tronen står innerst hos Haugkallen, midt imot der du kommer inn.
        const q = h.rom.find((r) => r.slag === 'sjef');
        if (!q) return;
        const inn = h.rom[h.ganger.find((g) => h.rom[g.b] === q)?.a ?? 0],
            l = Math.hypot(q.x - inn.x, q.z - inn.z),
            ux = (q.x - inn.x) / l,
            uz = (q.z - inn.z) / l;
        let d = q.r - 5;
        while (d < q.r + 3 && inne(h, q.x + ux * d, q.z + uz * d) < -1.5) d += 0.2;
        const t = { x: q.x + ux * d, y: q.y, z: q.z + uz * d, r: Math.atan2(-ux, -uz), s: 1.05 };
        this.tronen = t;
        this.sett('trone', t.x, t.y, t.z, t.r, t.s);
    }
    /** Der tronen står, hvilken vei den er vendt, og hvor stor den er. */
    tronen: { x: number; y: number; z: number; r: number; s: number } | null = null;
    /** Steiner, dryppstein, sopp, røtter og krystaller der gulvet møter veggen. Alt er likt for alle. */
    private langsVeggene() {
        const F = SONE.map((s) => new T.Color(s.stein)),
            C = new T.Color();
        this.kanten.forEach((p, i) => {
            // Nisjene er for små til pynt. Den fylte dem, så det så ut som en vegg.
            if (
                this.h.rom.some(
                    (q) => q.slag === 'nisje' && Math.hypot(p.x - q.x, p.z - q.z) < q.r + 1
                )
            )
                return;
            const a = rutetall(Math.round(p.x * 4), Math.round(p.z * 4), 41),
                b = rutetall(Math.round(p.x * 4), Math.round(p.z * 4), 42),
                c = rutetall(Math.round(p.x * 4), Math.round(p.z * 4), 43),
                // `r` peker inn i rommet.
                ux = Math.sin(p.r),
                uz = Math.cos(p.r),
                ved = (d: number): [number, number] => [p.x + ux * d, p.z + uz * d],
                f = C.copy(F[p.sone])
                    .multiplyScalar(0.85 + c * 0.3)
                    .clone();
            if (i % 2 === 0) {
                // Rasstein ved foten av veggen, delvis inne i den.
                const [x, z] = ved(-0.25 - a * 0.35);
                if (i % 4) this.sett('stein', x, p.y - 0.12, z, b * 6.28, 0.45 + a * a * 0.8, f);
                else this.sett('blokk', x, p.y + 0.05, z, b * 6.28, 0.35 + a * 0.55, f);
            }
            if (i % 3 === 0) {
                // Store blokker øverst bryter den jevne kanten.
                const [x, z] = ved(-1.25 - b * 0.6);
                this.sett(
                    'blokk',
                    x,
                    p.topp - 0.15 - c * 0.35,
                    z,
                    c * 6.28,
                    [0.7 + a * 0.7, 0.5 + b * 0.55, 0.65 + c * 0.6],
                    f
                );
            }
            if (!p.fri) return;
            const v = b;
            if (a < 0.085) {
                const [x, z] = ved(-0.15);
                this.sett('spiss', x, p.y, z, p.r, 0.75 + v * 0.8, f);
            } else if (a < 0.16) {
                const [x, z] = ved(-0.05);
                this.sett(`k${p.sone}`, x, p.y - 0.05, z, p.r, 0.65 + v * 0.95, f, 0.18);
            } else if (a < (p.sone === 4 ? 0.42 : 0.24) && (p.sone < 2 || p.sone === 4)) {
                const [x, z] = ved(0.12);
                // I Soppgrotta er noen av dem like høye som deg.
                this.sett(
                    'sopp',
                    x,
                    p.y,
                    z,
                    c * 6.28,
                    (0.45 + v * 0.75) * (p.sone === 4 && c > 0.55 ? 2.3 : 1)
                );
            } else if (a < 0.5 && (p.sone === 1 ? a < 0.3 : p.sone === 4)) {
                const [x, z] = ved(-0.32);
                this.sett('hyllesopp', x, p.y + 1 + v * 0.8, z, p.r, 0.7 + v * 0.5);
            } else if (a < 0.64 && (p.sone === 0 ? a < 0.45 : p.sone === 4)) {
                const [x, z] = ved(-0.35);
                this.sett('rot', x, p.topp - 0.1, z, p.r, 0.85 + v * 0.6);
            } else if (a < 0.62 && p.sone === 3) {
                const [x, z] = ved(-0.3);
                this.sett('istapp', x, p.topp - 0.05, z, p.r, 0.9 + v * 0.8);
            } else if (
                a < 0.31 &&
                (this.h.sted
                    ? !!this.h.sted.hvem[p.rom - 1]?.some(([q]) => q === 'edderkopp')
                    : [3, 4, 8, 10].includes(p.rom))
            ) {
                const [x, z] = ved(0.05);
                this.sett(
                    'vev',
                    x,
                    p.y + 2.3 + v * 0.6,
                    z,
                    p.r,
                    0.95 + v * 0.6,
                    HVIT,
                    -0.12,
                    v * 3
                );
            } else if (a < 0.335 && p.sone < 3 && this.pyttene.length < 40) {
                const [x, z] = ved(1.1 + v * 1.6);
                if (inne(this.h, x, z) < -0.7)
                    this.pyttene.push({ x, y: gulvI(this.h, x, z), z, s: 0.75 + v * 0.55, r: 0 });
            }
        });
    }
    private skattene() {
        const h = this.h,
            krystall = del.krystall(SONE[3].krystall, 8, 84),
            malm = kobberstein(),
            bunn = ben.kistebunn(),
            topp = ben.kistelokk();
        for (const s of h.skatter) {
            const o = new T.Group();
            const m = new T.Mesh(
                s.slag === 'kiste' ? bunn : s.slag === 'krystall' ? krystall : malm,
                this.mat
            );
            o.add(m);
            if (s.slag === 'kiste') {
                const l = new T.Mesh(topp, this.mat);
                l.position.set(0, 0.64, -0.43);
                l.name = 'lokk';
                o.add(l);
            }
            if (s.slag === 'krystall') m.scale.setScalar(0.85);
            for (const q of o.children) q.castShadow = q.receiveShadow = true;
            o.position.set(s.x, gulvI(h, s.x, s.z), s.z);
            o.rotation.y = s.r;
            if (s.id === 'kH') o.scale.setScalar(1.45);
            this.rot.add(o);
            this.skatt.set(s.id, o);
        }
    }
    private lyset() {
        const h = this.h,
            l: { x: number; y: number; z: number; r: number; f: T.Color }[] = [];
        for (const p of h.pynt)
            if (p.slag === 'stige')
                l.push({
                    x: p.x,
                    y: gulvI(h, p.x, p.z),
                    z: p.z,
                    r: 2.3,
                    f: new T.Color('#fff0c4').multiplyScalar(1.5),
                });
        for (const q of h.rom) {
            if (q.slag === 'skatt')
                l.push({ x: q.x, y: q.y, z: q.z, r: 1.9, f: new T.Color('#ffd98a') });
            else if (q.slag === 'sal') {
                // Lyset faller rett ned på den store kista.
                const k = h.skatter.find((s) => s.id === 'kH')!;
                l.push({
                    x: k.x,
                    y: q.y,
                    z: k.z,
                    r: 2.6,
                    f: new T.Color('#ffd98a').multiplyScalar(1.7),
                });
            } else if (q.slag === 'sjef')
                for (let i = 0; i < 5; i++)
                    l.push({
                        x: q.x + Math.sin(i * 1.257) * 9,
                        y: q.y,
                        z: q.z + Math.cos(i * 1.257) * 9,
                        r: 2.2,
                        f: new T.Color('#a8e4ff').multiplyScalar(0.8),
                    });
            else if (q.i > 1 && q.i % 2 === 0)
                l.push({
                    x: q.x + (rutetall(q.i, 1, 5) - 0.5) * q.r * 0.9,
                    y: q.y,
                    z: q.z + (rutetall(q.i, 2, 5) - 0.5) * q.r * 0.9,
                    r: 1.7,
                    f: new T.Color(SONE[soneFor(h, q.i)].lys).multiplyScalar(0.7),
                });
        }
        this.rot.add(straaler(l));
    }
    private snarvei: T.Group | null = null;
    /** Stigen og lyset i det siste rommet. De er borte til hula er ferdig. */
    private snarveien() {
        const v = this.h.snarvei;
        if (!v) return;
        const o = new T.Group(),
            m = new T.Mesh(del.stige(), this.mat);
        m.castShadow = m.receiveShadow = true;
        // Ryggen mot veggen, så du klatrer opp med ansiktet inn i berget.
        const q = this.h.rom.find((r) => r.i === v.rom)!;
        m.rotation.y = Math.atan2(q.x - v.x, q.z - v.z);
        o.add(m);
        o.position.set(v.x, gulvI(this.h, v.x, v.z), v.z);
        const lys = straaler([
            { x: 0, y: 0, z: 0, r: 2.4, f: new T.Color('#fff0c4').multiplyScalar(1.7) },
        ]);
        o.add(lys);
        o.visible = false;
        this.rot.add(o);
        this.snarvei = o;
    }
    /** Porten inn til Haugkallen. `puls` settes til 1 når han slår i gulvet, og dør ut. */
    porten: { x: number; y: number; z: number; r: number; puls: number } | null = null;
    /** Kulda som siger ut av porten, og lyset som blaffer opp for hvert slag. */
    private kulde(dt: number, x: number, z: number) {
        const p = this.porten,
            t = felles.tid.value,
            l = this.lys2;
        if (!p || (p.x - x) ** 2 + (p.z - z) ** 2 > 40 * 40) return;
        p.puls = Math.max(0, p.puls - dt * 0.85);
        const s = Math.sin(p.r),
            c = Math.cos(p.r),
            lys = 0.3 + 0.7 * p.puls ** 2;
        // Bak porten er det blått.
        l.legg(p.x - s * 2.2, p.y + 2.2, p.z - c * 2.2, 3.4, KALDT, 0.34 * lys);
        // Øynene i skallen, og runene på hver side.
        for (const [a, y, r, styrke] of [
            [0.36, 5.7, 0.42, 0.9],
            [3.42, 2.4, 0.95, 0.6],
            [3.26, 4.1, 0.55, 0.6],
        ])
            for (const k of [-a, a])
                l.legg(
                    p.x + s * (a < 1 ? 1.85 : 0.85) + c * k,
                    p.y + y,
                    p.z + c * (a < 1 ? 1.85 : 0.85) - s * k,
                    r,
                    KALDT,
                    styrke * lys
                );
        for (let i = 0; i < 14; i++) {
            // Dis langs gulvet, ut i rommet og bort.
            const f = (t * 0.085 + rutetall(i, 3, 17)) % 1,
                side = (rutetall(i, 5, 17) - 0.5) * (4 + f * 5) + Math.sin(t * 0.4 + i) * 0.5,
                fram = -1.5 + f * 8;
            l.legg(
                p.x + s * fram + c * side,
                p.y + 0.3 + f * 0.25,
                p.z + c * fram - s * side,
                1 + f * 1.5,
                KALDT,
                0.13 * Math.sin(f * Math.PI) * (0.7 + 0.6 * p.puls)
            );
        }
    }
    /** Hula er ferdig: stigen kommer ned. Svarer med om den var borte til nå. */
    aapneUt() {
        const o = this.snarvei;
        if (!o || o.visible) return false;
        o.visible = true;
        this.nedt = 0;
        return true;
    }
    /** Er veien ut åpen? */
    get ute() {
        return !!this.snarvei?.visible;
    }
    private nedt = 9;
    private topp(x: number, z: number): V3 {
        const h = this.h,
            e = 0.4,
            gx = inne(h, x + e, z) - inne(h, x - e, z),
            gz = inne(h, x, z + e) - inne(h, x, z - e),
            g = Math.hypot(gx, gz) || 1,
            ut = 0.85 + stoy(x * 0.7, z * 0.7) * 0.35;
        return [x + (gx / g) * ut, this.kanthoyde(x, z), z + (gz / g) * ut];
    }
    private kanthoyde(x: number, z: number) {
        return gulvI(this.h, x, z) + 3.7 + stoy(x * 0.33, z * 0.33) * 1.3;
    }
    /** Toppen av fjellet utenfor veggene, så kameraet kan holde seg over det. */
    fjelltopp = (x: number, z: number) => {
        const d = inne(this.h, x, z);
        return d < 0.4 ? -1e9 : this.kanthoyde(x, z) + 0.25 + buler(x, z, veggen(this.h, x, z));
    };
    /** Punktene i veggen fra gulvet og opp. De samme for to vegger som møtes. */
    private stripe(x: number, z: number): V3[] {
        const y = gulvI(this.h, x, z),
            t = this.topp(x, z),
            dx = t[0] - x,
            dz = t[2] - z,
            l = Math.hypot(dx, dz) || 1,
            ut: V3[] = [];
        for (let i = 0; i < NIVA.length; i++) {
            const [u, o] = NIVA[i],
                n = i ? stoy(x * 0.85 + i * 9.1, z * 0.85 - i * 4.3) : 0,
                d = o + n * 0.42;
            ut.push([
                x + (dx / l) * Math.max(0, d),
                bland(y - 0.1, t[1], u) + n * 0.18,
                z + (dz / l) * Math.max(0, d),
            ]);
        }
        ut.push(t);
        return ut;
    }
    /** Tegner fjellet langt fra veggene i store ruter. Svarer med hvilke små ruter som er dekket. */
    private fjelletUtenfor(
        bit: (x: number, z: number) => { gulv: Bygg3; vegg: Bygg3 },
        C: { v: T.Color }[]
    ) {
        const h = this.h,
            f = h.felt!,
            nz = f.length / h.nx,
            grov = new Set<number>(),
            // På en svak maskin slutter fjellet der mørket uansett tar det.
            langt = kvalitet.hoy ? UT : 11,
            m = Math.ceil(langt / (G * GROVT)),
            ni = Math.ceil((h.nx - 1) / GROVT),
            nj = Math.ceil((nz - 1) / GROVT),
            hel = (i: number, j: number) => {
                if (i < 0 || j < 0 || i >= ni || j >= nj) return true;
                for (let b = 0; b <= GROVT; b++)
                    for (let a = 0; a <= GROVT; a++) {
                        const x = i * GROVT + a,
                            z = j * GROVT + b;
                        if (x < h.nx && z < nz && f[z * h.nx + x] < TYKK * 0.7) return false;
                    }
                return true;
            };
        for (let j = -m; j < nj + m; j++)
            for (let i = -m; i < ni + m; i++) {
                if (!hel(i, j)) continue;
                const x = h.x0 + (i + 0.5) * G * GROVT,
                    z = h.z0 + (j + 0.5) * G * GROVT,
                    d = veggen(h, x, z);
                grov.add((j + 500) * 5000 + i + 500);
                if (d > langt) continue;
                const s = C[soneFor(h, romVed(h, x, z).i)].v,
                    p = [
                        [i, j],
                        [i, j + 1],
                        [i + 1, j + 1],
                        [i + 1, j],
                    ].map(([a, b]): V3 => {
                        const X = h.x0 + a * G * GROVT,
                            Z = h.z0 + b * G * GROVT;
                        return [X, this.kanthoyde(X, Z) + 0.25 + buler(X, Z, veggen(h, X, Z)), Z];
                    }),
                    c = p.map((q) => fjellfarge(q[0], q[2], veggen(h, q[0], q[2]), s)),
                    { gulv, vegg } = bit(x, z);
                vegg.tri(p[0], p[1], p[2], c[0], c[1], c[2]);
                vegg.tri(p[0], p[2], p[3], c[0], c[2], c[3]);
                if (d > UNDER) continue;
                const u = p.map(([X, , Z]): V3 => [X, gulvI(h, X, Z) - 0.02, Z]),
                    m = u.map(([X, , Z]) => bunnfarge(X, Z, veggen(h, X, Z), s));
                gulv.tri(u[0], u[1], u[2], m[0], m[1], m[2]);
                gulv.tri(u[0], u[2], u[3], m[0], m[2], m[3]);
            }
        return (i: number, j: number) =>
            grov.has((Math.floor(j / GROVT) + 500) * 5000 + Math.floor(i / GROVT) + 500);
    }
    private *byggFjell(): Generator<void> {
        const h = this.h,
            biter = new Map<string, { gulv: Bygg3; vegg: Bygg3 }>(),
            bit = (x: number, z: number) => {
                const k = `${Math.floor(x / BIT)},${Math.floor(z / BIT)}`;
                let b = biter.get(k);
                if (!b) biter.set(k, (b = { gulv: new Bygg3(), vegg: new Bygg3() }));
                return b;
            },
            C = SONE.map((s) => ({
                a: new T.Color(s.gulv),
                b: new T.Color(s.gulv2),
                v: new T.Color(s.vegg),
                t: new T.Color(s.topp),
            })),
            nz = h.felt!.length / h.nx;
        /** Fargen på gulvet i et punkt. Jevn overgang mellom delene av hula, mørkere inn mot veggen. */
        const gulvfarge = (x: number, z: number, s: (typeof C)[0]) => {
            const n = klem(
                    0.5 + stoy(x * 0.17, z * 0.17) * 0.8 + stoy(x * 0.6, z * 0.6) * 0.25,
                    0,
                    1
                ),
                d = -inne(h, x, z);
            return new T.Color()
                .copy(s.a)
                .lerp(s.b, n)
                .multiplyScalar(0.5 + 0.5 * jevn(d, -0.1, 1.7));
        };
        const veggfarge = (p: V3, u: number, s: (typeof C)[0]) => {
            const n = stoy(p[0] * 0.5, p[2] * 0.5 + p[1] * 0.7);
            return new T.Color()
                .copy(s.v)
                .multiplyScalar(0.55 + 0.6 * jevn(u, 0, 0.55) + n * 0.18)
                .lerp(s.t, jevn(u + n * 0.25, 0.72, 1) * 0.75);
        };
        // Grovt fjell der ingen går. Uten det så du rett ut i svart tomhet når kameraet snudde.
        const grovt = this.fjelletUtenfor(bit, C);
        for (let j = 0; j < nz - 1; j++) {
            yield;
            for (let i = 0; i < h.nx - 1; i++) {
                const f = h.felt!,
                    k = j * h.nx + i,
                    v = [f[k], f[k + h.nx], f[k + h.nx + 1], f[k + 1]];
                if (grovt(i, j)) continue;
                const x = h.x0 + i * G,
                    z = h.z0 + j * G,
                    p: [number, number][] = [
                        [x, z],
                        [x, z + G],
                        [x + G, z + G],
                        [x + G, z],
                    ],
                    inn: [number, number][] = [],
                    ut: [number, number, boolean][] = [],
                    snitt: [number, number][] = [],
                    { gulv, vegg } = bit(x, z);
                for (let a = 0; a < 4; a++) {
                    const b = (a + 1) % 4;
                    if (v[a] < 0) inn.push(p[a]);
                    else ut.push([...p[a], false]);
                    if (v[a] < 0 !== v[b] < 0) {
                        const t = v[a] / (v[a] - v[b]),
                            q: [number, number] = [
                                p[a][0] + (p[b][0] - p[a][0]) * t,
                                p[a][1] + (p[b][1] - p[a][1]) * t,
                            ];
                        inn.push(q);
                        ut.push([...q, true]);
                        snitt.push(q);
                    }
                }
                const rom = romVed(h, x, z),
                    sone = soneFor(h, rom.i),
                    s = C[sone];
                if (inn.length > 2) {
                    const l = inn.map(([a, b]): V3 => [a, gulvI(h, a, b), b]),
                        c = l.map((q) => gulvfarge(q[0], q[2], s));
                    for (let a = 1; a < l.length - 1; a++)
                        gulv.tri(l[0], l[a], l[a + 1], c[0], c[a], c[a + 1]);
                }
                if (ut.length > 2) {
                    const l = ut.map(([a, b, kant]): V3 =>
                            kant ? this.topp(a, b) : [a, this.kanthoyde(a, b) + 0.25, b]
                        ),
                        c = ut.map((q) =>
                            q[2]
                                ? TAKET.clone().lerp(s.t, 0.35)
                                : fjellfarge(q[0], q[1], inne(h, q[0], q[1]), s.v)
                        );
                    for (let a = 1; a < l.length - 1; a++)
                        vegg.tri(l[0], l[a], l[a + 1], c[0], c[a], c[a + 1]);
                    const u = ut.map(([a, b]): V3 => [a, gulvI(h, a, b) - 0.02, b]),
                        m = ut.map(([a, b]) => bunnfarge(a, b, inne(h, a, b), s.v));
                    for (let a = 1; a < u.length - 1; a++)
                        gulv.tri(u[0], u[a], u[a + 1], m[0], m[a], m[a + 1]);
                }
                if (snitt.length === 2) {
                    let [a, b] = snitt;
                    // Veggen skal vende inn mot rommet.
                    const e = 0.2,
                        nx = b[1] - a[1],
                        nzv = -(b[0] - a[0]);
                    if (
                        inne(h, (a[0] + b[0]) / 2 + nx * e, (a[1] + b[1]) / 2 + nzv * e) >
                        inne(h, (a[0] + b[0]) / 2 - nx * e, (a[1] + b[1]) / 2 - nzv * e)
                    )
                        [a, b] = [b, a];
                    const A = this.stripe(...a),
                        B = this.stripe(...b);
                    for (let n = 0; n < A.length - 1; n++) {
                        const u = n / (A.length - 1),
                            w = (n + 1) / (A.length - 1),
                            c = [
                                veggfarge(A[n], u, s),
                                veggfarge(A[n + 1], w, s),
                                veggfarge(B[n], u, s),
                                veggfarge(B[n + 1], w, s),
                            ];
                        // Diagonalen veksler, så veggen blir knudrete og ikke stripete.
                        if ((n + i + j) % 2) {
                            vegg.tri(A[n], A[n + 1], B[n], c[0], c[1], c[2]);
                            vegg.tri(B[n], A[n + 1], B[n + 1], c[2], c[1], c[3]);
                        } else {
                            vegg.tri(A[n], A[n + 1], B[n + 1], c[0], c[1], c[3]);
                            vegg.tri(A[n], B[n + 1], B[n], c[0], c[3], c[2]);
                        }
                    }
                    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.3) {
                        const mx = (a[0] + b[0]) / 2,
                            mz = (a[1] + b[1]) / 2,
                            r = Math.atan2(b[1] - a[1], -(b[0] - a[0])),
                            // Ikke pynt som er i veien i gangene.
                            d = Math.hypot(mx - rom.x, mz - rom.z);
                        this.kanten.push({
                            x: mx,
                            z: mz,
                            y: gulvI(h, mx, mz),
                            topp: this.topp(mx, mz)[1],
                            r,
                            sone,
                            rom: rom.i % 100,
                            fri: d < rom.r + 0.9,
                        });
                    }
                }
            }
        }
        for (const b of biter.values())
            for (const [q, m] of [
                [b.gulv, this.gulvmat],
                [b.vegg, this.vegg],
            ] as const) {
                if (q.tom) continue;
                const o = new T.Mesh(q.geo(m === this.vegg), m);
                o.receiveShadow = true;
                this.rot.add(o);
                yield;
            }
    }
    /** Fyller inn pynten som er nær nok til å ses. */
    private velg(x: number, z: number) {
        this.sx = x;
        this.sz = z;
        for (const k in this.del) this.del[k].count = 0;
        for (const t of this.ting) {
            const o = this.del[t.slag];
            if (
                (t.x - x) ** 2 + (t.z - z) ** 2 > this.langt ** 2 ||
                o.count >= o.instanceMatrix.count
            )
                continue;
            o.setMatrixAt(o.count, t.m);
            o.setColorAt(o.count++, t.f);
        }
        for (const k in this.del) {
            const o = this.del[k];
            o.visible = o.count > 0;
            o.instanceMatrix.needsUpdate = true;
            o.instanceColor!.needsUpdate = true;
        }
    }
    /** Støv i lufta, vann som drypper, og kister som åpner seg. */
    steg(dt: number, x: number, z: number) {
        if ((x - this.sx) ** 2 + (z - this.sz) ** 2 > 25) this.velg(x, z);
        const t = felles.tid.value,
            rom = romVed(this.h, x, z),
            sone = SONE[soneFor(this.h, rom.i)],
            y0 = gulvI(this.h, x, z),
            l = this.lys2;
        l.tom();
        MOTE.set(sone.mote);
        for (let i = 0; i < 46; i++) {
            // Prikkene ligger i et rutenett som følger med deg, men hver prikk står i ro i rommet.
            const B = 19,
                px = rutetall(i, 1, 9) * B + Math.sin(t * 0.23 + i) * 0.7,
                pz = rutetall(i, 2, 9) * B + Math.cos(t * 0.19 + i * 2) * 0.7,
                X = x + ((((px - x) % B) + B) % B) - B / 2,
                Z = z + ((((pz - z) % B) + B) % B) - B / 2,
                h = (rutetall(i, 3, 9) * 4.4 + t * 0.09 * (0.5 + rutetall(i, 4, 9))) % 4.4;
            const styrke =
                (0.35 + 0.65 * Math.max(0, Math.sin(t * 0.9 + i * 2.4))) *
                Math.min(1, h * 2) *
                Math.min(1, (4.4 - h) * 1.5);
            l.legg(X, y0 + 0.2 + h, Z, i % 6 ? 0.075 : 0.15, MOTE, styrke * 0.85);
        }
        // Dråpene faller i pyttene, og lager ringer.
        for (const p of this.pyttene) {
            if (
                Math.abs(p.x - x) > 16 ||
                Math.abs(p.z - z) > 16 ||
                Math.random() > dt * 0.55 ||
                this.drypp.length > 10
            )
                continue;
            this.drypp.push({ x: p.x, y: p.y, z: p.z, t: 0, fall: 5.2 });
        }
        this.drypp = this.drypp.filter((d) => {
            d.t += dt;
            const h = d.fall - 4.6 * d.t * d.t;
            if (h > 0) l.legg(d.x, d.y + h, d.z, 0.05, DRAAPE, 0.9, { lang: 3.2 });
            else {
                const u = (d.t - Math.sqrt(d.fall / 4.6)) / 0.45;
                if (u > 1) return false;
                for (let i = 0; i < 6; i++) {
                    const a = i * 1.047;
                    l.legg(
                        d.x + Math.sin(a) * u * 0.42,
                        d.y + 0.06 + Math.sin(u * Math.PI) * 0.26,
                        d.z + Math.cos(a) * u * 0.42,
                        0.055,
                        DRAAPE,
                        0.8 * (1 - u)
                    );
                }
            }
            return true;
        });
        if (this.snarvei?.visible && this.nedt < 1) {
            // Stigen faller ned og setter seg med et lite sprett.
            this.nedt = Math.min(1, this.nedt + dt * 1.7);
            const u = this.nedt;
            this.snarvei.children[0].position.y =
                (1 - u * u) * 9 + (u > 0.8 ? Math.sin((u - 0.8) * 15.7) * 0.12 : 0);
        }
        this.kulde(dt, x, z);
        for (const k of this.lokk) {
            k.t += dt;
            // Lokket spretter opp og gynger på plass.
            const u = Math.min(1, k.t / 0.55);
            k.o.rotation.x = -1.95 * (1 - (1 - u) ** 3 * Math.cos(u * 9));
            if (k.t > 2.4) continue;
            const o = k.o.parent!;
            GULL.set('#ffcf5a');
            l.legg(
                o.position.x,
                o.position.y + 0.8,
                o.position.z,
                1.9 * Math.min(1, k.t * 5),
                GULL,
                0.75 * (1 - k.t / 2.4)
            );
            for (let i = 0; i < 9; i++) {
                const f = klem(k.t * 0.75 - i * 0.05, 0, 1);
                l.legg(
                    o.position.x + Math.sin(i * 2.4 + f * 2) * (0.25 + f * 0.7),
                    o.position.y + 0.6 + f * 2.3,
                    o.position.z + Math.cos(i * 2.4 + f * 2) * (0.25 + f * 0.7),
                    0.12,
                    GULL,
                    f ? 1 - f : 0
                );
            }
        }
        l.ferdig();
    }
    lys(rom: number) {
        return SONE[soneFor(this.h, rom)].lys;
    }
    fjern(s: Skatt) {
        const o = this.skatt.get(s.id);
        if (!o) return;
        const l = o.getObjectByName('lokk') as T.Mesh | undefined;
        if (l) this.lokk.push({ o: l, t: 0 });
        else o.visible = false;
    }
    ryst(s: Skatt, n: number) {
        const m = this.skatt.get(s.id);
        if (m) m.rotation.z = Math.sin(felles.tid.value * 60) * 0.12 * n;
    }
    dispose() {
        this.lys2?.dispose();
        this.pytter?.dispose();
        const sett = new Set<T.BufferGeometry | T.Material>([
            this.mat,
            this.vegg,
            this.gulvmat,
            this.skjermer,
        ]);
        this.rot.traverse((o) => {
            const m = o as T.Mesh;
            if (m.isMesh) {
                sett.add(m.geometry);
                sett.add(m.material as T.Material);
            }
        });
        for (const s of sett) s.dispose();
        this.rot.removeFromParent();
    }
}
const KALDT = new T.Color('#7fd4ff'),
    MOTE = new T.Color(),
    GULL = new T.Color(),
    DRAAPE = new T.Color('#a8dcff');
/** Høyden opp veggen (0 til 1), og hvor langt inn i fjellet den ligger der. */
const NIVA: [number, number][] = [
    [0, 0],
    [0.14, 0.1],
    [0.36, 0.22],
    [0.6, 0.34],
    [0.82, 0.5],
];
type V3 = [number, number, number];
class Bygg3 {
    private p: number[] = [];
    private c: number[] = [];
    get tom() {
        return !this.p.length;
    }
    tri(a: V3, b: V3, c: V3, fa: T.Color, fb: T.Color, fc: T.Color) {
        this.p.push(...a, ...b, ...c);
        for (const f of [fa, fb, fc]) this.c.push(f.r, f.g, f.b);
    }
    /** `myk` runder av kantene halvveis, så steinen ser slitt ut og ikke skåret. */
    geo(myk: boolean) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
        g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
        g.setAttribute(
            'tint',
            new T.Float32BufferAttribute(new Float32Array(this.p.length / 3), 1)
        );
        g.computeVertexNormals();
        if (myk) {
            const n = g.attributes.normal as T.BufferAttribute,
                sum = new Map<string, T.Vector3>(),
                nokkel = (i: number) =>
                    `${Math.round(this.p[i * 3] * 50)},${Math.round(this.p[i * 3 + 1] * 50)},${Math.round(this.p[i * 3 + 2] * 50)}`;
            const V = new T.Vector3();
            for (let i = 0; i < n.count; i++) {
                const k = nokkel(i);
                let q = sum.get(k);
                if (!q) sum.set(k, (q = new T.Vector3()));
                q.add(V.fromBufferAttribute(n, i));
            }
            for (let i = 0; i < n.count; i++) {
                V.fromBufferAttribute(n, i).multiplyScalar(0.55);
                V.add(
                    M3.copy(sum.get(nokkel(i))!)
                        .normalize()
                        .multiplyScalar(0.7)
                ).normalize();
                n.setXYZ(i, V.x, V.y, V.z);
            }
        }
        g.computeBoundingSphere();
        return g;
    }
}
const M3 = new T.Vector3();
