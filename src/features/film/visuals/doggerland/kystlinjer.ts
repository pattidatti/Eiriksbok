import type { LngLat } from '../../kart/grenser';

/**
 * Omtrentlige kystlinjer for Doggerland. Tegnet for filmen, ikke målt: artikkelen gir hvilke
 * land området strakte seg mellom, at det var like stort som Storbritannia, og at Doggerbanken
 * holdt lenge. STORST er tilpasset så arealet utenfor dagens land er ca. 216 000 km². Kartet merkes «omtrentlig».
 * Polygonene går inn over dagens land, som tegnes oppå.
 */
export const STORST: LngLat[] = [
    [-2.2, 54.9],
    [-0.8, 54.95],
    [0.8, 55.4],
    [2.2, 55.85],
    [3.8, 56.05],
    [5.4, 55.95],
    [6.8, 55.95],
    [8.6, 56.4],
    [9.6, 56],
    [9.6, 54],
    [8.6, 52.8],
    [6, 51.8],
    [4.6, 51.2],
    [2.9, 50.8],
    [1.5, 50.7],
    [0.4, 51.3],
    [0, 52.4],
    [-0.6, 53.6],
    [-1.6, 54.6],
];

export const MIDTEN: LngLat[] = [
    [0.2, 53.3],
    [0.5, 54.2],
    [1.2, 54.9],
    [2.4, 55.4],
    [3.8, 55.75],
    [5, 55.55],
    [6, 55.3],
    [7.1, 55.7],
    [8.4, 56.4],
    [9.6, 55.8],
    [9.6, 54],
    [8.6, 52.8],
    [6, 51.8],
    [4.6, 51.6],
    [3.4, 52.1],
    [2.5, 52.4],
    [1.6, 52.4],
    [0.6, 52.6],
];

/** Den høyeste delen, som holdt lengst. */
export const BANKEN: LngLat[] = [
    [1, 54.35],
    [1.7, 54.85],
    [2.8, 55.2],
    [4, 55.45],
    [4.8, 55.4],
    [4.4, 55],
    [3.3, 54.65],
    [2, 54.25],
];

/** Norskerenna, fra vest for Vestlandet og rundt Sørlandet. */
export const RENNA: LngLat[] = [
    [3.5, 61.6],
    [3.7, 60.6],
    [4.1, 59.6],
    [4.4, 58.8],
    [5.2, 58.1],
    [6.5, 57.7],
    [7.8, 57.75],
    [8.8, 58.1],
];

/** Trolig vei nordover: gjennom Doggerland og videre tett langs kysten. Tenkt rute. */
export const NORDOVER: LngLat[] = [
    [3, 52.6],
    [4.6, 53.3],
    [6.2, 54.3],
    [6.9, 55.3],
    [7.2, 56.3],
    [7.9, 57.05],
    [9.2, 57.75],
    [10.5, 57.95],
    [10.7, 58.75],
];

/** Kysten bølgen er sporet langs, fra Bømlo til Nordkapp. */
export const NORSKEKYST: LngLat[] = [
    [5, 59.7],
    [4.6, 60.6],
    [4.6, 61.8],
    [5.6, 62.6],
    [7.6, 63.4],
    [9.6, 64.3],
    [11.4, 65.6],
    [12.4, 67],
    [13.2, 68],
    [15.2, 69.1],
    [18, 70],
    [21, 70.6],
    [23.6, 71],
    [25.8, 71.25],
];

/** Is over Skandinavia, tegnet omtrentlig. */
export const ISEN: LngLat[] = [
    [4.6, 60.6],
    [5.4, 58.9],
    [7.6, 58],
    [10.4, 58.3],
    [12.6, 57.4],
    [15.4, 57.2],
    [18, 58],
    [21, 58.6],
    [24, 61],
    [22, 65],
    [8, 65],
];
