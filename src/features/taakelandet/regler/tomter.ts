// De faste tomtene. Nybyggerfeltet ved Byen er lite, og hver base som er ferdig, har sin egen grend. Blir det fullt ved
// Byen, åpner grendene langs veiene, så det alltid er en ledig tomt. Se del 7 i docs/eventyrmarka/VERDENSPLAN.md.
//
// Plassene er regnet ut én gang og skrevet ned, så tjeneren slipper å lete. `tomter.test.ts` sjekker hver av dem mot
// `kanLigge`. Flytter du noe i landet og testen blir rød, må lista rettes. Ta bort eller legg til tomter fritt:
// den som alt bor et sted, beholder tomta si uansett hva som står her.

import { JOBBER } from './jobber';
import { KLATREVEIER } from './klatreveier';
import { iAasoppdrag, nedtraakketAas } from './aasfolk';
import { BASERADIUS, LYKTESTAD } from './baser';
import { FESTNINGER, rekkevidde } from './festninger';
import { funnIVeien } from './funn';
import { GRUVER, GRUVERAD } from './gruver';
import { TRAADEN, iHusoppdrag, nedtraakketHus } from './husfolk';
import { iBokoppdrag, nedtraakketBok } from './trollfolk';
import { KONGEVEIEN } from './veifolk';
import { BRUA } from './brutroll';
import { iElvoppdrag, nedtraakketElv } from './elvfolk';
import { iSkogoppdrag, nedtraakket as iSkogsti } from './skogfolk';
import { BERGET, PER } from './bryllup';
import { GARDER, GARDSRAD } from './gardene';
import { BORGHILD, FURUA, HAUGEN, SOVER, VED_PORTEN } from './haug';
import { HULER } from './huler';
import {
    BYRADIUS,
    DALGROTTA,
    LEIRRADIUS,
    LEIRTAKET,
    STED,
    UTKIKKEN,
    bakke,
    elvVed,
    hoyde,
    leirplass,
    linjene,
    vannflate,
} from './kart';
import { KNAUSEN } from './malm';
import { BRYGGA } from './oya';
import { ENGA } from './skog';
import { PALISADE, storleirNaer } from './storleirer';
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
const RADER: Grend[] = [
    grend('byen', 'Nybyggerfeltet', [[240, -165], [270, -120], [195, -140], [357, -128], [235, -210], [190, -190], [205, -95], [315, -125], [285, -215], [330, -170], [150, -135], [150, -85], [270, -50], [235, -255], [145, -210], [205, -30]]),
    grend('nord', 'Nordgrenda', [[-15, -575], [-65, -575], [-10, -620], [-60, -620], [-55, -525], [0, -530], [35, -610], [45, -535], [-120, -605], [-60, -475], [15, -475], [-5, -685]]),
    grend('ost', 'Østgrenda', [[985, -260], [940, -260], [1030, -255], [980, -305], [1030, -300], [935, -305], [1075, -260], [975, -350], [895, -240], [1020, -350], [1075, -305], [890, -295]]),
    grend('vest', 'Vestgrenda', [[-1075, 425], [-1030, 425], [-1070, 380], [-1120, 450], [-1010, 380], [-1150, 400], [-985, 425], [-1095, 335], [-1040, 515], [-1165, 445], [-985, 495], [-1025, 320]]),
    grend('sor', 'Sørgrenda', [[-840, 1350], [-830, 1395], [-865, 1305], [-890, 1390], [-780, 1325], [-910, 1310], [-780, 1280], [-870, 1440], [-805, 1455], [-910, 1265], [-935, 1410], [-950, 1360]]),
    grend('aas', 'Åsgrenda', [[1480, -75], [1525, -75], [1495, -120], [1495, -30], [1436, -85], [1450, -30], [1540, -30], [1444, -127], [1495, 15], [1385, -85], [1450, 15], [1585, -45]], 2),
    grend('elv', 'Elvegrenda', [[-1480, 660], [-1475, 615], [-1470, 705], [-1430, 645], [-1525, 650], [-1425, 690], [-1515, 705], [-1520, 600], [-1425, 735], [-1480, 750], [-1570, 665], [-1560, 710]], 1),
    grend('skog', 'Skoggrenda', [[-2965, 250], [-3010, 245], [-2920, 240], [-2970, 295], [-2965, 200], [-2915, 285], [-3015, 295], [-3015, 200], [-2910, 195], [-3055, 250], [-2870, 265], [-3065, 200]], 3),
    grend('lund', 'Lundegrenda', [[200, 480], [250, 480], [200, 430], [190, 530], [150, 480], [240, 530], [250, 430], [150, 430], [190, 380], [200, 580], [300, 450], [290, 540]]),
    grend('eng', 'Enggrenda', [[560, 0], [510, 10], [610, -10], [550, -50], [530, 60], [480, -50], [660, 0], [550, -100], [460, 10], [650, 50], [640, -80], [530, 110]]),
    grend('ask', 'Askegrenda', [[-190, 530], [-140, 510], [-90, 540], [-220, 580], [-190, 480], [-100, 590], [-240, 520], [-140, 460], [-90, 480], [-240, 470], [-190, 430], [-270, 570]]),
    grend('lauv', 'Lauvgrenda', [[550, -380], [600, -390], [520, -320], [500, -370], [520, -430], [640, -340], [580, -440], [530, -270], [650, -390], [620, -290], [470, -310], [450, -360]]),
    grend('fjell', 'Berggrenda', [[-250, -800], [-230, -750], [-320, -740], [-260, -850], [-200, -830], [-370, -730], [-180, -740], [-300, -680], [-210, -690], [-270, -900], [-340, -880], [-210, -880]]),
    grend('nordli', 'Nordligrenda', [[140, -900], [140, -850], [190, -900], [90, -890], [160, -950], [190, -850], [210, -950], [150, -1000], [240, -900], [240, -830], [200, -1000], [60, -800]]),
    grend('solli', 'Solligrenda', [[-850, 770], [-920, 770], [-860, 820], [-870, 720], [-930, 820], [-800, 790], [-880, 870], [-820, 720], [-810, 840], [-930, 870], [-980, 810], [-770, 740]]),
    grend('dal', 'Dalgrenda', [[-520, 1260], [-520, 1310], [-520, 1210], [-470, 1290], [-580, 1240], [-470, 1220], [-570, 1310], [-470, 1340], [-420, 1270], [-490, 1160], [-420, 1220], [-550, 1360]]),
    grend('rogn', 'Rognegrenda', [[-1050, 1090], [-1100, 1080], [-1110, 1130], [-1100, 1020], [-1010, 1150], [-1150, 1060], [-1160, 1110], [-1070, 970], [-960, 1030], [-1150, 1010], [-940, 1090], [-1130, 1180]]),
    grend('kveld', 'Kveldsgrenda', [[-1540, 300], [-1530, 350], [-1590, 310], [-1550, 250], [-1500, 240], [-1580, 370], [-1600, 240], [-1450, 280], [-1640, 300], [-1530, 400], [-1530, 190], [-1630, 360]]),
    grend('morgen', 'Morgengrenda', [[1600, -530], [1550, -530], [1650, -480], [1650, -530], [1480, -500], [1550, -580], [1500, -550], [1610, -370], [1630, -580], [1690, -430], [1560, -360], [1700, -520]]),
    grend('hassel', 'Hasselgrenda', [[1820, -60], [1870, -60], [1770, -70], [1840, -10], [1790, -10], [1810, -120], [1860, -110], [1890, -10], [1740, -20], [1920, -70], [1840, 40], [1720, -70]]),
];
const fraByen = (g: Grend) => Math.hypot(g.tomter[0].x, g.tomter[0].z);
/** Nybyggerfeltet først, så reserven fra Byen og utover, og grendene ved basene til slutt. Slik fylles de også. */
export const GRENDER = [...RADER].sort(
    (a, b) => +(a.base !== undefined) - +(b.base !== undefined) || fraByen(a) - fraByen(b)
);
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
/** Grendene uten en eneste ledig tomt. Tjeneren sier fra om dem, for eleven ser bare tomtene som er i nærheten. */
export const fulleGrender = (andre: readonly P[]) =>
    GRENDER.filter((g) => !ledigeI(g, andre, 1).length).map((g) => g.id);
/** Der nye elever kan bo nå: den første grenda med plass. Er alt i hele landet tatt, er svaret null. */
export const forsteGrend = (andre: readonly P[], fulle: readonly string[] = []) =>
    GRENDER.find((g) => !fulle.includes(g.id) && ledigeI(g, andre, 1).length) ?? null;
/** Her skal det være trygt å gå og se på tomter, så ingen monstre slår leir. */
export const paaFeltet = (x: number, z: number, kant: number) =>
    TRYGGE.some((t) => Math.hypot(t.x - x, t.z - z) < TEIGSIDE / 2 + kant);

/** Steder der det skjer noe i en historie, og hvor langt unna midten av en tomt må ligge. */
export const HISTORIESTEDER = (): [P, number][] => [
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
    ...JOBBER.flatMap((j): [P, number][] => [
        [j.sted, 42],
        ...j.rydd.map(([p]): [P, number] => [p, 40]),
    ]),
    ...HULER.map((h): [P, number] => [h, 48]),
    ...GARDER.map((g): [P, number] => [g, 75]),
    ...veiposter().map((v): [P, number] => [v, 40]),
];
/** Det en tomt med midten her ville sperret for, eller tom tekst. Gjelder alle tomter, også de gamle: står det noe her,
 * flyttes huset (`flytting.ts`). Alt tegnes som sirkler, og ingen av dem får komme inn på tomta. Nytt innhold med et
 * fast sted i landet skal inn i lista. `tomter.test.ts` passer også på punktene i regelfilene. */
export const iVeienFor = (x: number, z: number) => {
    const h = TEIGSIDE / 2,
        traff = (p: P, r: number) =>
            Math.hypot(Math.max(0, Math.abs(p.x - x) - h), Math.max(0, Math.abs(p.z - z) - h)) < r;
    const ting: [string, readonly (readonly [P, number])[]][] = [
        ['Byen', [[{ x: 0, z: 0 }, BYRADIUS + 10]]],
        ['Mørkvard', [[LYKTESTAD, LYKTESTAD.r - 20]]],
        ['en base', STED.filter((s) => s.i).map((s) => [s, BASERADIUS] as const)],
        ['en leirplass', STED.filter((s) => s.i).map((s) => [leirplass(s.i), LEIRRADIUS] as const)],
        ['en hule', [...HULER.map((q) => [q, 12] as const), [DALGROTTA, 30]]],
        ['en gård', GARDER.map((g) => [g, GARDSRAD] as const)],
        ['en klatrevei', KLATREVEIER.map((k) => [k, 10] as const)],
        ['en gruve', GRUVER.map((g) => [g, GRUVERAD] as const)],
        ['en festning', FESTNINGER.map((f) => [f, rekkevidde(f) + 7] as const)],
        ['noen som jobber ved veien', veiposter().map((v) => [v, 8] as const)],
        [
            'en historie',
            [
                [BRUA, 30],
                [HAUGEN, 27],
                [BORGHILD, 8],
                [SOVER, 20],
                [FURUA, 12],
                [VED_PORTEN, 8],
                [BERGET, 22],
                [PER, 6],
                [LEIRTAKET, 14],
                [UTKIKKEN, 25],
                [BRYGGA, 16],
                [KNAUSEN, 14],
                [ENGA, 25],
                ...TRAADEN.map((p) => [p, 3] as const),
                ...Object.values(KONGEVEIEN).map((p) => [p, 8] as const),
            ],
        ],
    ];
    for (const [navn, l] of ting) if (l.some(([p, r]) => traff(p, r))) return navn;
    if (
        iAasoppdrag(x, z, h) ||
        iElvoppdrag(x, z, h) ||
        iHusoppdrag(x, z, h) ||
        iBokoppdrag(x, z, h) ||
        iSkogoppdrag(x, z, h + 12)
    )
        return 'en historie';
    // Spor og stier som hører til en historie.
    for (let dx = -h; dx <= h; dx += 3)
        for (let dz = -h; dz <= h; dz += 3)
            if (
                iSkogsti(x + dx, z + dz) ||
                nedtraakketAas(x + dx, z + dz) ||
                nedtraakketElv(x + dx, z + dz) ||
                nedtraakketHus(x + dx, z + dz) ||
                nedtraakketBok(x + dx, z + dz)
            )
                return 'en historie';
    if (storleirNaer(x, z, h + PALISADE)) return 'en monsterleir';
    if (funnIVeien(x, z, h)) return 'noe gammelt';
    const { veier } = linjene();
    for (const v of veier)
        for (let i = 0; i < v.x.length; i++)
            if (Math.abs(v.x[i] - x) < h + 1 && Math.abs(v.z[i] - z) < h + 1) return 'veien';
    return '';
};
/** Er dette et godt sted for en fast tomt? Bare til testen, og til den som lager nye tomter. */
export const kanLigge = (x: number, z: number) => {
    if (hvorforIkke(x, z, [], true) || iVeienFor(x, z)) return false;
    if (
        iAasoppdrag(x, z, 32) ||
        iElvoppdrag(x, z, 32) ||
        iBokoppdrag(x, z, 32) ||
        iSkogoppdrag(x, z, 45)
    )
        return false;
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
