// De faste tomtene. Nybyggerfeltet ved Byen er lite, og hver base som er ferdig, har sin egen grend. Blir det fullt ved
// Byen, åpner grendene langs veiene, så det alltid er en ledig tomt. Se del 7 i docs/eventyrmarka/VERDENSPLAN.md.
//
// Plassene er regnet ut én gang og skrevet ned, så tjeneren slipper å lete. `tomter.test.ts` sjekker hver av dem mot
// `kanLigge`. Flytter du noe i landet og testen blir rød, må lista rettes. Ta bort eller legg til tomter fritt:
// den som alt bor et sted, beholder tomta si uansett hva som står her.

import { iAasoppdrag } from './aasfolk';
import { BRUA } from './brutroll';
import { iElvoppdrag } from './elvfolk';
import { iSkogoppdrag } from './skogfolk';
import { BERGET, PER } from './bryllup';
import { GARDER } from './gardene';
import { BORGHILD, FURUA, HAUGEN, SOVER, VED_PORTEN } from './haug';
import { HULER } from './huler';
import { LEIRTAKET, STED, UTKIKKEN, bakke, elvVed, hoyde, leirplass, vannflate } from './kart';
import { KNAUSEN } from './malm';
import { BRYGGA } from './oya';
import { ENGA } from './skog';
import { storleirNaer } from './storleirer';
import { TEIGSIDE, hvorforIkke } from './teig';
import { veiposter } from './veifolk';

type P = { x: number; z: number };
const LUFT = 6;
export type Grend = {
    id: string;
    navn: string;
    /** Basen grenda hører til. Den dukker opp når du har vært der. */
    base?: number;
    tomter: readonly P[];
};
const grend = (id: string, navn: string, l: [number, number][], base?: number): Grend => ({
    id,
    navn,
    base,
    tomter: l.map(([x, z]) => ({ x, z })),
});
// prettier-ignore
export const GRENDER: Grend[] = [
    grend('byen', 'Nybyggerfeltet', [[240, -165], [270, -120], [195, -140], [285, -170], [235, -210], [190, -190], [205, -95], [315, -125], [285, -215], [330, -170], [150, -135], [160, -85], [270, -50], [235, -255], [145, -210], [205, -30]]),
    grend('nord', 'Nordgrenda', [[-15, -575], [-65, -575], [-10, -620], [-60, -620], [-55, -525], [0, -530], [35, -610], [45, -535], [-120, -605], [-60, -475], [15, -475], [-5, -685]]),
    grend('ost', 'Østgrenda', [[985, -260], [940, -260], [1030, -255], [980, -305], [1030, -300], [935, -305], [1075, -260], [975, -350], [895, -240], [1020, -350], [1075, -305], [890, -295]]),
    grend('vest', 'Vestgrenda', [[-1075, 425], [-1030, 425], [-1070, 380], [-1120, 450], [-1010, 380], [-1150, 400], [-985, 425], [-1095, 335], [-1040, 515], [-1165, 445], [-985, 495], [-1025, 320]]),
    grend('sor', 'Sørgrenda', [[-840, 1350], [-830, 1395], [-865, 1305], [-890, 1390], [-780, 1325], [-910, 1310], [-780, 1280], [-870, 1440], [-805, 1455], [-910, 1265], [-935, 1410], [-950, 1360]]),
    grend('aas', 'Åsgrenda', [[1480, -75], [1525, -75], [1495, -120], [1495, -30], [1435, -85], [1450, -30], [1540, -30], [1430, -130], [1495, 15], [1390, -85], [1450, 15], [1585, -45]], 2),
    grend('elv', 'Elvegrenda', [[-1480, 660], [-1475, 615], [-1470, 705], [-1430, 645], [-1525, 650], [-1425, 690], [-1515, 705], [-1520, 600], [-1425, 735], [-1480, 750], [-1570, 665], [-1560, 710]], 1),
    grend('skog', 'Skoggrenda', [[-2965, 250], [-3010, 245], [-2920, 240], [-2970, 295], [-2965, 200], [-2915, 285], [-3015, 295], [-3015, 200], [-2910, 195], [-3055, 250], [-2870, 265], [-3065, 200]], 3),
];
/** Her går det folk og ser på tomter. Grendene langs veiene er i reserve, og der er det vill mark til noen flytter inn. */
const TRYGGE = GRENDER.filter((g) => g.id === 'byen' || g.base !== undefined).flatMap(
    (g) => g.tomter
);
/** Her begynner alle. */
export const NYBYGGERTOMTER = GRENDER[0].tomter;
export const grendVed = (x: number, z: number) =>
    GRENDER.find((g) => g.tomter.some((t) => t.x === x && t.z === z)) ?? null;

const iVeien = (t: P, x: number, z: number) =>
    Math.abs(t.x - x) < TEIGSIDE + LUFT && Math.abs(t.z - z) < TEIGSIDE + LUFT;
/** Hvorfor eleven ikke kan ta tomta med midten her, eller tom tekst hvis det går. Tjeneren spør om det samme. */
export const hvorforIkkeTa = (x: number, z: number, andre: readonly P[]) =>
    !grendVed(x, z)
        ? 'Velg en ledig tomt på Nybyggerfeltet eller i en grend.'
        : andre.some((t) => iVeien(t, x, z))
          ? 'Noen andre bor her.'
          : '';
export const ledigeI = (g: Grend, andre: readonly P[], antall = 6) =>
    g.tomter.filter((t) => !andre.some((q) => iVeien(q, t.x, t.z))).slice(0, antall);
/** Der nye elever kan bo nå. Er det fullt ved Byen, åpner den første av grendene langs veien, og så den neste. */
export const forsteGrend = (andre: readonly P[]) =>
    GRENDER.find((g) => g.base === undefined && ledigeI(g, andre, 1).length) ?? GRENDER[0];
/** Her skal det være trygt å gå og se på tomter, så ingen monstre slår leir. */
export const paaFeltet = (x: number, z: number, kant: number) =>
    TRYGGE.some((t) => Math.hypot(t.x - x, t.z - z) < TEIGSIDE / 2 + kant);

/** Steder der det skjer noe i en historie, og hvor langt unna midten av en tomt må ligge. */
const HISTORIESTEDER = (): [P, number][] => [
    [BRUA, 70],
    [HAUGEN, 60],
    [BORGHILD, 40],
    [SOVER, 60],
    [FURUA, 45],
    [VED_PORTEN, 40],
    [BERGET, 55],
    [PER, 35],
    [LEIRTAKET, 45],
    [UTKIKKEN, 60],
    [BRYGGA, 60],
    [KNAUSEN, 45],
    [ENGA, 55],
    ...HULER.map((h): [P, number] => [h, 48]),
    ...GARDER.map((g): [P, number] => [g, 75]),
    ...veiposter().map((v): [P, number] => [v, 40]),
];
/** Er dette et godt sted for en fast tomt? Bare til testen, og til den som lager nye tomter. */
export const kanLigge = (x: number, z: number) => {
    if (hvorforIkke(x, z, [], true)) return false;
    if (iAasoppdrag(x, z, 32) || iElvoppdrag(x, z, 32) || iSkogoppdrag(x, z, 45)) return false;
    if (STED.some((s) => s.i && Math.hypot(leirplass(s.i).x - x, leirplass(s.i).z - z) < 55))
        return false;
    if (HISTORIESTEDER().some(([p, d]) => Math.hypot(p.x - x, p.z - z) < d)) return false;
    if (storleirNaer(x, z, 60)) return false;
    // Slakt nok til at et hus står fint.
    let lav = 1e9,
        hoy = -1e9;
    for (let a = -18; a <= 18; a += 6)
        for (let b = -18; b <= 18; b += 6) {
            const h = hoyde(x + a, z + b);
            lav = Math.min(lav, h);
            hoy = Math.max(hoy, h);
            const e = elvVed(x + a, z + b);
            if (vannflate(x + a, z + b) > bakke(x + a, z + b) - 0.1 || e.d < e.bred + 3)
                return false;
        }
    return hoy - lav < 5;
};
