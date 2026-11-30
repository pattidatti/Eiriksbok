/**
 * Hjelpere for kartene i filmene: grenser verdenskartet tegner annerledes enn i tiden filmen
 * handler om, og rammen en projeksjon skal tilpasses.
 */

export type LngLat = [number, number];

/**
 * Krim. Verdenskartet (Natural Earth) tegner halvøya som russisk. Handler filmen om tiden før
 * 2014, tegn denne over Russland i Ukrainas farge, etter landene:
 * `<path d={sti(KRIM as never) ?? ''} fill={ukrainaFarge} />`.
 */
export const KRIM = {
    type: 'Polygon',
    coordinates: [
        [
            [33.4, 46.1],
            [34.6, 46.2],
            [35.5, 45.6],
            [36.7, 45.5],
            [36.5, 45.1],
            [35.2, 44.7],
            [33.5, 44.35],
            [32.4, 45.35],
            [33.4, 46.1],
        ],
    ],
} as const;

/**
 * Krim i samme oppløsning som det fine kartet (1:50 millioner, `useFilmVerden(utsnitt)`), hentet
 * fra halvøya i Russlands polygon der. `KRIM` over har åtte punkter og blir en kantete femkant
 * når kartet zoomer inn på Ukraina. Bruk `KRIM_FIN` på det fine kartet og `KRIM` på det grove:
 * på det grove kartet er den fine kysten litt mindre enn halvøya, så russisk farge stikker fram.
 */
export const KRIM_FIN = {
    type: 'Polygon',
    coordinates: [
        [
            [33.594, 46.097], [33.655, 46.147], [33.659, 46.22], [33.806, 46.208],
            [34.026, 46.107], [34.127, 46.09], [34.224, 46.102], [34.353, 46.062],
            [34.451, 45.967], [34.523, 45.977], [34.688, 45.977], [34.793, 45.892],
            [34.8, 45.791], [34.947, 45.729], [35.001, 45.734], [35.023, 45.701],
            [35.261, 45.447], [35.372, 45.354], [35.459, 45.316], [35.559, 45.31],
            [35.75, 45.39], [35.833, 45.402], [36.013, 45.371], [36.078, 45.425],
            [36.171, 45.453], [36.29, 45.456], [36.427, 45.434], [36.575, 45.394],
            [36.513, 45.303], [36.452, 45.232], [36.427, 45.154], [36.395, 45.066],
            [36.229, 45.026], [36.056, 45.031], [35.869, 45.005], [35.804, 45.04],
            [35.761, 45.071], [35.678, 45.102], [35.57, 45.119], [35.473, 45.099],
            [35.358, 44.979], [35.156, 44.897], [35.088, 44.803], [34.886, 44.824],
            [34.717, 44.807], [34.469, 44.722], [34.281, 44.538], [34.076, 44.423],
            [33.911, 44.387], [33.756, 44.399], [33.655, 44.434], [33.45, 44.553],
            [33.464, 44.597], [33.493, 44.619], [33.529, 44.68], [33.612, 44.908],
            [33.601, 44.982], [33.554, 45.097], [33.392, 45.187], [33.263, 45.171],
            [33.187, 45.194], [32.917, 45.349], [32.773, 45.359], [32.611, 45.328],
            [32.553, 45.35], [32.507, 45.404], [32.827, 45.593], [33.144, 45.75],
            [33.281, 45.765], [33.468, 45.838], [33.666, 45.947], [33.637, 46.032],
            [33.594, 46.097],
        ],
    ],
} as const;

/**
 * Øst-Tyskland (DDR, 1949-1990). Verdenskartet har bare ett Tyskland. Grensa mot vest (den
 * indre tyske grensa, fra Lübeckbukta til Tsjekkoslovakia) er tegnet her; mot øst, nord og sør
 * går polygonet med vilje langt ut over landegrensa, så det skal klippes etter Tyskland:
 *
 * ```tsx
 * <clipPath id="tyskland"><path d={sti(tyskland as never) ?? ''} /></clipPath>
 * <path d={sti(OST_TYSKLAND as never) ?? ''} fill={ostFarge} clipPath="url(#tyskland)" />
 * <path d={sti(VEST_BERLIN as never) ?? ''} fill={vestFarge} />
 * ```
 *
 * Gjelder ethvert kart over Europa fra etter 1949 til 1990. Fra 1945 til 1949 var det soner.
 */
export const OST_TYSKLAND = {
    type: 'Polygon',
    coordinates: [
        [
            [10.9, 54.4],
            [15.2, 55.0],
            [15.6, 53.0],
            [15.6, 50.6],
            [12.6, 50.0],
            [12.1, 50.32],
            [11.9, 50.42],
            [11.7, 50.4],
            [11.42, 50.5],
            [11.17, 50.34],
            [10.95, 50.36],
            [10.75, 50.33],
            [10.5, 50.36],
            [10.25, 50.48],
            [10.05, 50.6],
            [9.95, 50.72],
            [9.97, 50.84],
            [10.05, 50.97],
            [10.15, 51.12],
            [9.95, 51.32],
            [10.35, 51.52],
            [10.65, 51.6],
            [10.6, 51.75],
            [10.62, 51.9],
            [11.05, 52.2],
            [10.9, 52.45],
            [10.95, 52.65],
            [11.3, 52.9],
            [11.57, 53.04],
            [11.25, 53.14],
            [10.6, 53.37],
            [10.82, 53.7],
            [10.8, 53.89],
            [10.9, 53.96],
            [10.95, 54.05],
            [10.9, 54.4],
        ],
    ],
} as const;

/** Vest-Berlin, en vestlig øy midt i Øst-Tyskland. Tegnes over `OST_TYSKLAND` i vestens farge. */
export const VEST_BERLIN = {
    type: 'Polygon',
    coordinates: [
        [
            [13.12, 52.6],
            [13.4, 52.66],
            [13.43, 52.52],
            [13.48, 52.42],
            [13.3, 52.37],
            [13.1, 52.42],
            [13.12, 52.6],
        ],
    ],
} as const;

/**
 * Rammen en projeksjon skal tilpasses med `fitExtent`, fra hjørnet [vest, sør] til
 * [øst, nord]. Gir et rutenett av punkter som `MultiPoint`, aldri en Polygon:
 *
 * - En Polygon-ramme har lett feil vinding, og da tilpasses kartet til hele verden.
 * - I kjegleprojeksjon (`geoConicConformal`) bøyer breddegradene seg. Med bare to hjørner
 *   blir sørkanten kuttet midt i utsnittet; punktene langs kantene tar den med.
 *
 * `projeksjon.fitExtent([[40, 40], [1560, 860]], rammePunkter([4, 44], [62, 63]) as never)`
 */
export function rammePunkter(sorvest: LngLat, nordost: LngLat) {
    const coordinates: LngLat[] = [];
    for (let i = 0; i <= 8; i++)
        for (let j = 0; j <= 4; j++)
            coordinates.push([
                sorvest[0] + ((nordost[0] - sorvest[0]) * i) / 8,
                sorvest[1] + ((nordost[1] - sorvest[1]) * j) / 4,
            ]);
    return { type: 'MultiPoint' as const, coordinates };
}
