// Nybyggerfeltet: de faste tomtene like utenfor Byen. Alle får sin første tomt her, og det er alltid flere ledige.
// Grendene ved basene kommer senere, se del 7 i docs/eventyrmarka/VERDENSPLAN.md.
//
// Plassene er regnet ut én gang og skrevet ned, så tjeneren slipper å lete. `tomter.test.ts` sjekker hver av dem mot
// `kanLigge`. Flytter du noe i landet og testen blir rød, må lista rettes. Ta bort eller legg til tomter fritt:
// den som alt bor et sted, beholder tomta si uansett hva som står her.

import { BRUA } from './brutroll';
import { BERGET, PER } from './bryllup';
import { GARDER } from './gardene';
import { BORGHILD, FURUA, HAUGEN, SOVER, VED_PORTEN } from './haug';
import { HULER } from './huler';
import { LEIRTAKET, UTKIKKEN, hoyde } from './kart';
import { KNAUSEN } from './malm';
import { BRYGGA } from './oya';
import { ENGA } from './skog';
import { storleirNaer } from './storleirer';
import { TEIGSIDE, hvorforIkke } from './teig';
import { veiposter } from './veifolk';

type P = { x: number; z: number };
const LUFT = 6;

// prettier-ignore
const PLASSER: [number, number][] = [
    [240, -165], [270, -120], [195, -140], [285, -170], [235, -210], [190, -190], [205, -95], [315, -125], [285, -215], [330, -170],
    [150, -135], [160, -85], [270, -50], [235, -255], [145, -210], [205, -30], [320, -55], [170, -255], [300, -265], [375, -145],
    [250, -5], [250, -300], [295, -5], [200, -300], [125, -255], [365, -40], [195, 15], [405, -190], [295, -315], [155, -300],
    [405, -85], [80, -230], [420, -145], [340, 5], [235, -345], [295, 40], [340, -325], [180, -345], [40, -145], [80, -275],
    [225, 60], [35, -195], [385, 5], [285, -360], [440, -245], [385, -320], [340, 50], [465, -165], [150, 55], [25, -245],
    [430, -290], [270, 85], [330, -370], [235, -390], [135, -365], [430, 5], [190, -390], [465, -50], [35, -290], [315, 95],
    [375, -370], [225, 105], [280, -405], [430, -335], [510, -170], [475, -5], [480, -290], [85, -380], [35, -335], [145, -410],
    [270, 130], [225, -435], [-50, -155], [520, -90], [515, -240], [420, -385], [475, -335], [375, -415], [-55, -215], [280, -450],
    [315, 140], [520, -10], [165, -455], [225, 165], [80, -425], [30, -390], [-60, -260], [325, -460], [465, -385], [235, -480],
    [270, 175], [420, -430], [-55, -310], [375, -460], [520, -340], [-100, -185], [490, 80], [180, 185], [120, -470], [-105, -85],
    [280, -495], [185, -500], [320, 200], [75, -470], [515, -385], [225, 210], [470, -430], [20, -435], [340, -505], [-120, -230],
    [270, 220], [-100, -315], [140, -515], [430, -475], [405, 190], [15, 155], [485, 145], [-55, -385], [-145, -150], [385, -505],
    [175, 230], [-150, -105], [515, -430], [80, -515], [20, -480], [480, -475], [365, 235], [315, 245], [-55, -430], [35, 200],
    [465, 190], [-165, -210], [-150, -285], [-145, -10], [430, -520], [-65, 135], [85, 240], [270, 265], [410, 235], [-30, 180],
    [-145, -335], [195, 275], [-100, -410], [510, 190], [-65, -475], [455, 240], [315, 290], [40, 255], [-195, -265], [360, 280],
    [-150, -380], [-10, 225], [265, 310], [410, 280], [-195, -310], [500, 235], [-110, -455], [210, 320], [-55, -520], [-195, -355],
    [-160, -425], [-255, -140], [485, 285], [-35, 270], [-115, 210], [275, 355], [-270, -185], [-160, -470], [-265, -95], [225, 365],
    [-205, -400], [-265, -5], [-145, -515], [-100, 255], [-285, -230], [-280, -305], [320, 390], [180, 390], [-45, 315], [-160, 220],
    [365, 390], [420, 375], [275, 405], [-305, -50], [-90, 300],
];
export const NYBYGGERTOMTER: readonly P[] = PLASSER.map(([x, z]) => ({ x, z }));

const iVeien = (t: P, x: number, z: number) =>
    Math.abs(t.x - x) < TEIGSIDE + LUFT && Math.abs(t.z - z) < TEIGSIDE + LUFT;
/** Hvorfor eleven ikke kan ta tomta med midten her, eller tom tekst hvis det går. Tjeneren spør om det samme. */
export const hvorforIkkeTa = (x: number, z: number, andre: readonly P[]) =>
    !NYBYGGERTOMTER.some((t) => t.x === x && t.z === z)
        ? 'Velg en ledig tomt på Nybyggerfeltet øst for Byen.'
        : andre.some((t) => iVeien(t, x, z))
          ? 'Noen andre bor her.'
          : '';
/** De ledige tomtene, de nærmest midten av feltet først. Slik får alle naboer. */
export const ledigeTomter = (andre: readonly P[], antall: number) => {
    const ut: P[] = [];
    for (const t of NYBYGGERTOMTER) {
        if (andre.some((q) => iVeien(q, t.x, t.z))) continue;
        ut.push(t);
        if (ut.length >= antall) break;
    }
    return ut;
};
/** Her skal det være trygt å gå og se på tomter, så ingen monstre slår leir. Bare den delen som fylles først. */
const TRYGGE = 60;
export const paaFeltet = (x: number, z: number, kant: number) => {
    for (let i = 0; i < TRYGGE && i < NYBYGGERTOMTER.length; i++) {
        const t = NYBYGGERTOMTER[i];
        if (Math.hypot(t.x - x, t.z - z) < TEIGSIDE / 2 + kant) return true;
    }
    return false;
};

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
    if (hvorforIkke(x, z)) return false;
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
        }
    return hoy - lav < 5;
};
