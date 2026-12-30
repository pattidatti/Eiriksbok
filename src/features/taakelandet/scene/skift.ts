// Overganger uten hopp. Når et tre bytter fra den fine modellen til en enklere, eller til et bilde, tegnes begge
// en liten stund: pikslene som går ut av den ene, er akkurat de som kommer inn i den andre. Gress og småvekster
// tynnes ut strå for strå med avstanden, og nye ruter gror fram. Uten dette spretter verden fram foran deg.
//
// Tida et bytte begynte, ligger i det første ledige tallet i plassen til tingen (matrisen har fire tall som
// alltid er 0, 0, 0 og 1). Da trengs det ingen flere buffere, og tallet følger med overalt.

import * as T from 'three';
import { felles } from './bygg';

type Skyggelegger = Parameters<T.Material['onBeforeCompile']>[0];
/** Klokka overgangene går etter, i sekunder. Alltid over null. */
export const skiftklokke = {
    value: 1,
    /** Alt skal vises med en gang: når spillet starter, og når du flyttes langt. */
    straks: true,
};
/** Så lenge varer et bytte, og så lenge tar det før en ny rute har grodd fram. */
export const SKIFTTID = 0.7,
    GROTID = 1.2;

/** Renser plassen, så tallet vi har gjemt der, ikke flytter på tingen. */
const REN = `uniform float skiftU;
#ifdef USE_INSTANCING
 mat4 renM() { return mat4(vec4(instanceMatrix[0].xyz, 0.), vec4(instanceMatrix[1].xyz, 0.), vec4(instanceMatrix[2].xyz, 0.), vec4(instanceMatrix[3].xyz, 1.)); }
 float skiftet() { return instanceMatrix[0].w; }
 #define instanceMatrix renM()
#endif
`;
/** Fra tida et bytte begynte, til tallet pikslene bruker: 2 er helt framme, 0-1 på vei inn, -3 til -2 på vei ut. */
export const SKIFTTALL = `float skifttall(float a) { float p = clamp((skiftU - abs(a)) / ${SKIFTTID.toFixed(2)}, 0., 1.); return a == 0. || (a > 0. && p >= 1.) ? 2. : a > 0. ? p : p - 3.; }
`;
/** Kaster pikslene som ikke skal være med. Det samme mønsteret begge veier, så det aldri blir hull. */
export const SKIFTKAST = `if (vSkift < 1.5) {
  float skiftN = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  if (vSkift > -.5 ? skiftN >= vSkift : skiftN < vSkift + 3.) discard;
 }
`;
const utvid = (m: T.Material, navn: string, f: (s: Skyggelegger) => void) => {
    const foer = m.onBeforeCompile,
        nokkel = m.customProgramCacheKey;
    m.onBeforeCompile = (s, g) => {
        foer.call(m, s, g);
        s.uniforms.skiftU = skiftklokke;
        f(s);
    };
    m.customProgramCacheKey = () => `${navn}-${nokkel.call(m)}`;
    return m;
};
/** Stoffet til ting som bytter modell. Brukes også på det som tegner skyggen. */
export const medSkift = <M extends T.Material>(m: M): M => {
    if (m.userData.skift) return m;
    m.userData.skift = true;
    return utvid(m, 'skift', (s) => {
        s.vertexShader =
            REN +
            SKIFTTALL +
            'varying float vSkift;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
 #ifdef USE_INSTANCING
 vSkift = skifttall(skiftet());
 #else
 vSkift = 2.;
 #endif`
            );
        s.fragmentShader =
            'varying float vSkift;\n' +
            s.fragmentShader.replace(
                '#include <clipping_planes_fragment>',
                `#include <clipping_planes_fragment>\n ${SKIFTKAST}`
            );
    }) as M;
};

/** Det som tegner skyggen av faste ting som bytter modell. */
export const skiftskygge = () =>
    medSkift(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }));

/* ---------- gress og småvekster ---------- */
/** Hvor stor del av stråene som er med: `naer` tett på, `fjern` langt unna, og glidende mellom `fra` og `til` meter. */
export type Tynning = { fra: number; til: number; naer: number; fjern: number };
export const delVed = (t: Tynning, d: number) => {
    const u = Math.min(1, Math.max(0, (d - t.fra) / (t.til - t.fra)));
    return t.naer + (t.fjern - t.naer) * u * u * (3 - 2 * u);
};
/** Så mye på hver side av grensa bruker et strå på å krympe bort. */
const MYK = 0.07;
/** Hvert strå har et tall mellom 0 og 1 etter hvor det står. De med lavest tall blir stående lengst. */
export const rang = (x: number, z: number) => {
    const v = Math.fround(x) * 3.7 + Math.fround(z) * 5.3;
    return v - Math.floor(v);
};
/** Nummeret på hvert strå, de som blir stående lengst først. `m` er 16 tall per strå. */
export const etterRang = (m: ArrayLike<number>) => {
    const n = m.length / 16,
        r = new Float32Array(n);
    for (let i = 0; i < n; i++) r[i] = rang(m[i * 16 + 12], m[i * 16 + 14]);
    return Array.from(r, (_, i) => i).sort((a, b) => r[a] - r[b]);
};
/** Legger ei liste med `k` tall per strå i den rekkefølgen. */
export const sorter = (l: ArrayLike<number>, nr: number[], k: number) => {
    const ut = new Float32Array(nr.length * k);
    nr.forEach((fra, til) => {
        for (let q = 0; q < k; q++) ut[til * k + q] = l[fra * k + q];
    });
    return ut;
};
/** Hvor mange av stråene i ei sortert liste som kan synes når delen er `del`. */
export const antallMed = (m: Float32Array, del: number) => {
    const grense = del + MYK + 0.005;
    if (grense >= 1) return m.length / 16;
    if (del <= 0) return 0;
    let a = 0,
        b = m.length / 16;
    while (a < b) {
        const i = (a + b) >> 1;
        if (rang(m[i * 16 + 12], m[i * 16 + 14]) < grense) a = i + 1;
        else b = i;
    }
    return a;
};
/** Skriver tida ruta kom, i plassen til hvert strå, så det gror fram derfra. */
export const merk = (m: Float32Array, tid: number) => {
    for (let i = 3; i < m.length; i += 16) m[i] = tid;
};
/**
 * Stoffet til gress og småvekster. `veksle` er for den fine og den grove utgaven av samme strå: hvert strå bytter
 * på sin egen avstand mellom `fra` og `til`.
 */
export const medTynning = (
    m: T.Material,
    t: Tynning,
    veksle?: { fra: number; til: number; ut: boolean }
) =>
    utvid(m, 'tynn', (s) => {
        s.uniforms.jegU = felles.jeg;
        s.uniforms.tynnU = { value: new T.Vector4(t.fra, t.til, t.naer, t.fjern) };
        s.uniforms.vekslU = {
            value: new T.Vector3(
                veksle?.fra ?? 0,
                veksle?.til ?? 0,
                veksle ? (veksle.ut ? 1 : -1) : 0
            ),
        };
        s.vertexShader =
            REN +
            (/uniform[^;]*\bjegU\b/.test(s.vertexShader) ? '' : 'uniform vec3 jegU;\n') +
            'uniform vec4 tynnU; uniform vec3 vekslU; float vokst = 1.;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
 {
  vec2 staa = instanceMatrix[3].xz; float borte = length(staa - jegU.xz), rang = fract(staa.x * 3.7 + staa.y * 5.3);
  vokst = smoothstep(-${MYK}, ${MYK}, mix(tynnU.z, tynnU.w, smoothstep(tynnU.x, tynnU.y, borte)) - rang);
  if (vekslU.z != 0.) { float bytt = mix(vekslU.x, vekslU.y, fract(rang * 7.31)); vokst *= vekslU.z > 0. ? 1. - smoothstep(bytt, bytt + 1.5, borte) : smoothstep(bytt - 1.5, bytt, borte); }
  if (skiftet() > 0.) vokst *= smoothstep(0., ${GROTID.toFixed(2)}, skiftU - skiftet());
  transformed *= vokst;
 }`
            );
        // Bladkort vokser med størrelsen på kortet, ikke med punktene.
        s.vertexShader = s.vertexShader.replace(
            'mvPosition.xy += kort * kortS',
            'mvPosition.xy += kort * kortS * vokst'
        );
    });
