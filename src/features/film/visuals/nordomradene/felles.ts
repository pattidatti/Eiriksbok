import * as THREE from 'three';

/** Felles for filmen om nordområdene: land-id-er, farger, steder og små hjelpere. */

export type LngLat = [number, number];

/** ISO 3166-1 numerisk, slik verdenskartet bruker dem. */
export const ID = {
    norge: '578',
    sverige: '752',
    finland: '246',
    russland: '643',
    usa: '840',
    ukraina: '804',
};

export const FARGE = {
    hav: '#cfe3f1',
    land: '#f3eee0',
    landKant: '#b9ad92',
    norge: '#3b82f6',
    norgeMork: '#1d4ed8',
    russland: '#f4a3a3',
    russlandMork: '#b91c1c',
    nato: '#93c5fd',
    tekst: '#0f172a',
    is: '#f8fbff',
};

/** Steder filmen bruker (lengde, bredde). */
export const STED: Record<string, LngLat> = {
    helgeland: [13.2, 66.0],
    gronlandshavet: [-4, 75.5],
    petsjorahavet: [55.5, 69.6],
    nordpolen: [0, 90],
    longyearbyen: [15.63, 78.22],
    nyalesund: [11.93, 78.92],
    barentsburg: [14.21, 78.07],
    pyramiden: [16.33, 78.66],
    murmansk: [33.08, 68.97],
    kola: [36.5, 67.7],
    norgeNord: [24.5, 69.4],
    russlandNord: [44, 66.8],
    finland: [26.5, 64.2],
    sverige: [16.5, 64.6],
    svalbard: [17, 78.6],
    barentshavet: [37, 73.6],
    ukraina: [31.5, 49],
};

/**
 * Grensen mellom Norge og Russland på land, omtrentlig: fra treriksrøysa langs Pasvikelva
 * til Jakobselva ved Varangerfjorden.
 */
export const GRENSE_LAND: LngLat[] = [
    [28.93, 69.05],
    [29.25, 69.3],
    [29.3, 69.55],
    [30.1, 69.65],
    [30.85, 69.78],
];

/** Linjene i Barentshavet. Omtrentlig skisse, ikke presise koordinater. */
export const SEKTORLINJE: LngLat[] = [
    [30.85, 69.78],
    [32.07, 70.1],
    [32.07, 75],
    [32.07, 81.5],
];
export const MIDTLINJE: LngLat[] = [
    [30.85, 69.78],
    [36.0, 71.4],
    [39.5, 74.2],
    [37.8, 78.0],
    [36.8, 81.5],
];
export const DELELINJE: LngLat[] = [
    [30.85, 69.78],
    [34.0, 70.8],
    [35.8, 74.6],
    [34.9, 78.0],
    [34.4, 81.5],
];

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/**
 * Punkt på en kule med radius `r`, i samme oppsett som `sphereGeometry` legger på et
 * ekvirektangulært bilde (u = 0 er lengde -180). Bruk denne for alt som skal ligge på kloden,
 * så det treffer landene i teksturen.
 */
export function tilPunkt(lng: number, lat: number, r: number) {
    const phi = ((lng + 180) * Math.PI) / 180;
    const theta = ((90 - lat) * Math.PI) / 180;
    return new THREE.Vector3(
        -r * Math.cos(phi) * Math.sin(theta),
        r * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta)
    );
}

/** Store-sirkel-punkter mellom stedene, så en rute følger kula og ikke går gjennom den. */
export function rutePunkter(steder: LngLat[], r: number, perLedd = 12) {
    const ut: THREE.Vector3[] = [];
    for (let i = 0; i < steder.length - 1; i++) {
        const a = tilPunkt(steder[i][0], steder[i][1], 1);
        const b = tilPunkt(steder[i + 1][0], steder[i + 1][1], 1);
        const vinkel = a.angleTo(b);
        for (let j = 0; j < perLedd; j++) {
            const t = j / perLedd;
            const s = Math.sin(vinkel) || 1;
            const p =
                vinkel < 1e-6
                    ? a.clone()
                    : a
                          .clone()
                          .multiplyScalar(Math.sin((1 - t) * vinkel) / s)
                          .add(b.clone().multiplyScalar(Math.sin(t * vinkel) / s));
            ut.push(p.normalize().multiplyScalar(r));
        }
    }
    const siste = steder[steder.length - 1];
    ut.push(tilPunkt(siste[0], siste[1], r));
    return ut;
}

/** Nordøstpassasjen: fra Europa langs Russlands nordkyst og ned til Asia. */
export const RUTE_NORD: LngLat[] = [
    [4, 52.2],
    [4.5, 58],
    [5, 62.5],
    [11, 68],
    [25, 71.6],
    [40, 71],
    [50, 70.2],
    [58.5, 70.4],
    [65, 72],
    [70, 74],
    [90, 76.8],
    [105, 78],
    [125, 75.5],
    [140, 73],
    [150, 72],
    [165, 71.2],
    [-175, 69.5],
    [-169.5, 65.8],
    [-174, 62],
    [175, 57],
    [163, 51],
    [150, 45.5],
    [142.5, 38],
    [141, 34.5],
    [135, 33],
    [128, 32],
    [122.5, 31.2],
];

/** Ruten gjennom Suezkanalen, med havet som mellompunkter. */
export const RUTE_SUEZ: LngLat[] = [
    [4, 52.2],
    [-2, 49.8],
    [-7, 47],
    [-10, 42],
    [-9.5, 37.5],
    [-5.6, 35.95],
    [3, 37.6],
    [12, 37.4],
    [20, 34.6],
    [28, 33],
    [32.3, 31.4],
    [32.6, 29.8],
    [35, 26],
    [39, 20],
    [43.3, 12.7],
    [51, 12.4],
    [62, 11],
    [76, 6.5],
    [81, 5.6],
    [92, 6.2],
    [98, 4.5],
    [104, 1.3],
    [108.5, 6.5],
    [114, 15],
    [119.3, 23],
    [123, 28],
    [122.5, 31.2],
];
