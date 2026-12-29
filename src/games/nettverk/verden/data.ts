// Alt som finnes i den åpne verdenen: 36 byer, hva de kan lage og hva folk der vil ha. Hver ny verden velger
// blant det som står her, så to spill ikke blir like. Reglene står i verden.ts.
import verdenJson from '../kart/verden.json';
import { type Kart, Sjokart } from '../felles';
import type { Byggslag, SildVare } from '../sild';
import type { Farvann } from '../sildDeler';
import { SORBYER } from './sordata';

/** Varen, prisen og sekundene mellom hvert kjøp. */
export type Marked = [SildVare, number, number];
export interface Verdensby {
    tomter: number;
    /** Det byen alltid kan bygge, og det den har i noen verdener. */
    bygg: Byggslag[];
    kanskje: Byggslag[];
    /** Det folk alltid kjøper, og det de kjøper i noen verdener. */
    marked: Marked[];
    ekstra: Marked[];
    /** Varene fra sør som folk her kjøper, så snart noen kan skaffe dem. De er like i alle verdener. */
    sor?: Marked[];
    vokser: Partial<Record<SildVare, number>>[];
    /** Byene der noen kan fortelle om denne. Herfra går det an å sende et skip for å se. */
    nabo: string[];
    /** Så mange byer må eleven kjenne før noen forteller om denne. */
    etter?: number;
    /** Det folk har hørt om stedet før noen har vært der. */
    rykte: string;
    /** Fryser havnen om vinteren? */
    is?: true;
    /** Tar byen toll til huset ditt har kontor der? */
    fremmed?: true;
    innland?: true;
    /** Finnes fra starten, når så mange oppdrag er løst. */
    start?: number;
}

export const VERDENSKART = new Sjokart(verdenJson as unknown as Kart);

export const VERDENSBYER: Record<string, Verdensby> = {
    lubeck: {
        tomter: 4,
        start: 0,
        bygg: ['hogst', 'bokker', 'salteri', 'lager', 'smie', 'bryggeri'],
        kanskje: ['korngard', 'veveri'],
        marked: [
            ['saltsild', 12, 7],
            ['salt', 9, 7],
            ['sild', 2, 3],
            ['korn', 5, 8],
            ['ol', 8, 7],
            ['redskap', 13, 10],
            ['torrfisk', 9, 8],
            ['klede', 17, 8],
            ['voks', 22, 7],
        ],
        ekstra: [
            ['vin', 20, 9],
            ['pels', 27, 9],
            ['lin', 9, 8],
            ['tommer', 7, 8],
        ],
        sor: [['krydder', 44, 8]],
        vokser: [{ saltsild: 8 }, { korn: 20, ol: 10 }, { torrfisk: 15, klede: 15 }],
        nabo: [],
        rykte: '',
    },
    luneburg: {
        tomter: 3,
        start: 1,
        innland: true,
        bygg: ['saltverk', 'lager'],
        kanskje: ['hogst', 'bryggeri'],
        marked: [
            ['saltsild', 13, 12],
            ['korn', 6, 8],
            ['ol', 10, 9],
            ['klede', 18, 11],
        ],
        ekstra: [
            ['vin', 19, 11],
            ['redskap', 15, 11],
            ['torrfisk', 10, 10],
        ],
        vokser: [{ saltsild: 10 }, { korn: 15, ol: 8 }, { klede: 10 }],
        nabo: [],
        rykte: '',
    },
    skanor: {
        tomter: 4,
        start: 2,
        bygg: ['fiske', 'salteri', 'bokker', 'lager'],
        kanskje: ['sauegard'],
        marked: [
            ['korn', 7, 7],
            ['ol', 12, 8],
            ['klede', 20, 9],
        ],
        ekstra: [
            ['redskap', 16, 10],
            ['lin', 11, 9],
            ['tommer', 9, 9],
        ],
        vokser: [{ korn: 12, ol: 8 }, { klede: 12 }, { korn: 20, klede: 15 }],
        nabo: [],
        rykte: '',
    },
    hamburg: {
        tomter: 3,
        start: 3,
        bygg: ['hogst', 'bokker', 'bryggeri', 'lager'],
        kanskje: ['korngard', 'smie', 'veveri'],
        marked: [
            ['saltsild', 15, 3],
            ['salt', 10, 8],
            ['korn', 6, 8],
            ['torrfisk', 9, 6],
            ['klede', 16, 7],
        ],
        ekstra: [
            ['pels', 28, 8],
            ['voks', 20, 7],
            ['vin', 18, 8],
            ['tommer', 10, 7],
            ['lin', 10, 7],
        ],
        sor: [['papir', 19, 6]],
        vokser: [{ saltsild: 20 }, { korn: 15, salt: 10 }, { torrfisk: 15, klede: 15 }],
        nabo: [],
        rykte: '',
    },
    stralsund: {
        tomter: 3,
        bygg: ['korngard', 'bryggeri', 'lager'],
        kanskje: ['hogst', 'bokker', 'fiske'],
        marked: [
            ['saltsild', 14, 8],
            ['ol', 11, 7],
            ['tommer', 11, 6],
            ['klede', 19, 8],
        ],
        ekstra: [
            ['torrfisk', 10, 8],
            ['jern', 11, 8],
            ['lin', 12, 7],
            ['voks', 21, 9],
        ],
        vokser: [{ saltsild: 12 }, { tommer: 15, ol: 10 }, { klede: 15 }],
        nabo: ['lubeck', 'skanor'],
        rykte: 'De sier at byen har vann på alle kanter og åkrer så langt du ser.',
    },
    kobenhavn: {
        tomter: 3,
        fremmed: true,
        bygg: ['korngard', 'fiske', 'lager'],
        kanskje: ['bryggeri', 'sauegard', 'salteri'],
        marked: [
            ['ol', 12, 7],
            ['klede', 20, 7],
            ['tommer', 12, 7],
            ['salt', 12, 7],
        ],
        ekstra: [
            ['vin', 24, 8],
            ['redskap', 17, 9],
            ['voks', 23, 9],
            ['pels', 30, 9],
        ],
        sor: [['krydder', 47, 8]],
        vokser: [{ ol: 12 }, { klede: 12, salt: 12 }, { tommer: 20, klede: 15 }],
        nabo: ['skanor', 'lubeck'],
        rykte: 'De sier at en ny by vokser fram ved sundet, og at folk der liker øl og fine klær.',
    },
    danzig: {
        tomter: 4,
        is: true,
        bygg: ['korngard', 'hogst', 'bryggeri', 'lager'],
        kanskje: ['bokker', 'sagbruk', 'linaker'],
        marked: [
            ['saltsild', 14, 6],
            ['redskap', 18, 6],
            ['klede', 18, 7],
            ['salt', 11, 8],
        ],
        ekstra: [
            ['vin', 22, 9],
            ['torrfisk', 11, 8],
            ['ol', 10, 8],
            ['pels', 27, 9],
        ],
        sor: [['vaapen', 31, 7]],
        vokser: [{ saltsild: 12 }, { redskap: 12, salt: 10 }, { klede: 18 }],
        nabo: ['stralsund', 'visby', 'skanor'],
        rykte: 'De sier at kornet kommer flytende nedover elva, så langt øyet kan se.',
    },
    visby: {
        tomter: 3,
        is: true,
        bygg: ['bryggeri', 'smie', 'hogst', 'lager'],
        kanskje: ['sauegard', 'bokker', 'fiske'],
        marked: [
            ['korn', 7, 7],
            ['redskap', 17, 9],
            ['saltsild', 15, 9],
            ['klede', 20, 9],
        ],
        ekstra: [
            ['ol', 12, 7],
            ['voks', 22, 9],
            ['vin', 23, 9],
            ['lin', 12, 9],
        ],
        sor: [['solv', 25, 6]],
        vokser: [{ korn: 12 }, { saltsild: 10, redskap: 8 }, { klede: 12 }],
        nabo: ['danzig', 'skanor', 'lubeck'],
        rykte: 'De sier at øya har en mur så lang at det tar en time å gå rundt den.',
    },
    stockholm: {
        tomter: 3,
        is: true,
        bygg: ['gruve', 'hogst', 'lager'],
        kanskje: ['smie', 'sagbruk', 'fiske'],
        marked: [
            ['korn', 6, 2.6],
            ['saltsild', 14, 9],
            ['ol', 13, 7],
            ['klede', 20, 9],
        ],
        ekstra: [
            ['salt', 13, 8],
            ['vin', 25, 9],
            ['lin', 12, 9],
        ],
        sor: [['vaapen', 33, 7]],
        vokser: [{ korn: 25 }, { saltsild: 12, ol: 12 }, { klede: 15 }],
        nabo: ['visby', 'danzig'],
        rykte: 'De sier at fjellene bak byen er fulle av jern.',
    },
    riga: {
        tomter: 3,
        is: true,
        bygg: ['linaker', 'sagbruk', 'lager'],
        kanskje: ['korngard', 'voksbod', 'hogst'],
        marked: [
            ['saltsild', 16, 7],
            ['salt', 13, 7],
            ['klede', 22, 8],
            ['redskap', 18, 9],
        ],
        ekstra: [
            ['ol', 14, 8],
            ['vin', 26, 9],
            ['torrfisk', 12, 9],
        ],
        vokser: [{ saltsild: 12 }, { salt: 15, klede: 8 }, { redskap: 12, klede: 15 }],
        nabo: ['visby', 'danzig', 'reval'],
        rykte: 'De sier at åkrene blir blå om sommeren, når linet blomstrer.',
    },
    reval: {
        tomter: 3,
        is: true,
        bygg: ['voksbod', 'korngard', 'lager'],
        kanskje: ['linaker', 'fiske', 'bryggeri'],
        marked: [
            ['salt', 14, 6],
            ['saltsild', 17, 7],
            ['klede', 23, 8],
            ['jern', 12, 8],
        ],
        ekstra: [
            ['ol', 14, 8],
            ['redskap', 19, 9],
            ['vin', 27, 9],
        ],
        sor: [['solv', 28, 6]],
        vokser: [{ salt: 15 }, { saltsild: 12, klede: 8 }, { klede: 15, jern: 12 }],
        nabo: ['stockholm', 'riga', 'visby'],
        rykte: 'De sier at bøndene kommer med gule klumper av voks fra skogene.',
    },
    novgorod: {
        tomter: 3,
        is: true,
        fremmed: true,
        bygg: ['pelshandel', 'voksbod', 'lager'],
        kanskje: ['linaker', 'hogst'],
        marked: [
            ['klede', 26, 7],
            ['saltsild', 20, 6],
            ['salt', 14, 7],
        ],
        ekstra: [
            ['ol', 16, 8],
            ['vin', 30, 9],
            ['redskap', 20, 9],
            ['torrfisk', 14, 8],
        ],
        sor: [['solv', 30, 5]],
        vokser: [{ saltsild: 12 }, { klede: 12, salt: 10 }, { saltsild: 15, klede: 20 }],
        nabo: ['reval', 'riga'],
        rykte: 'De sier at gatene er av tre, og at folk betaler med pels.',
    },
    bergen: {
        tomter: 3,
        fremmed: true,
        bygg: ['torrfisk', 'lager'],
        kanskje: ['hogst', 'sauegard', 'fiske'],
        marked: [
            ['korn', 7, 5],
            ['ol', 14, 6],
            ['klede', 22, 6],
            ['redskap', 18, 9],
        ],
        ekstra: [
            ['voks', 21, 9],
            ['vin', 25, 8],
            ['lin', 13, 8],
            ['salt', 12, 8],
        ],
        sor: [['krydder', 49, 8]],
        vokser: [{ korn: 15 }, { ol: 12 }, { klede: 12, redskap: 8 }],
        nabo: ['hamburg', 'oslo', 'boston'],
        rykte: 'De sier at det lukter fisk i hele byen, og at det aldri slutter å regne.',
    },
    oslo: {
        tomter: 3,
        bygg: ['sagbruk', 'hogst', 'lager'],
        kanskje: ['gruve', 'sauegard', 'smie'],
        marked: [
            ['korn', 8, 5],
            ['ol', 13, 7],
            ['saltsild', 15, 9],
            ['klede', 20, 8],
        ],
        ekstra: [
            ['salt', 12, 8],
            ['redskap', 18, 9],
            ['vin', 24, 9],
        ],
        vokser: [{ korn: 15 }, { ol: 12, saltsild: 8 }, { klede: 12 }],
        nabo: ['kobenhavn', 'skanor', 'bergen'],
        rykte: 'De sier at det ligger en by innerst i en lang fjord, med skog så langt øyet kan se.',
    },
    trondheim: {
        tomter: 3,
        bygg: ['torrfisk', 'sagbruk', 'lager'],
        kanskje: ['pelshandel', 'gruve', 'hogst'],
        marked: [
            ['korn', 9, 5],
            ['ol', 15, 7],
            ['voks', 26, 6],
            ['klede', 23, 8],
        ],
        ekstra: [
            ['vin', 28, 8],
            ['salt', 14, 8],
            ['lin', 14, 8],
        ],
        sor: [['glass', 34, 7]],
        vokser: [{ korn: 18 }, { voks: 10, ol: 10 }, { klede: 15 }],
        nabo: ['bergen', 'oslo'],
        rykte: 'De sier at det står en stor kirke langt mot nord, og at folk går i ukevis for å se den.',
    },
    brugge: {
        tomter: 4,
        fremmed: true,
        bygg: ['veveri', 'bryggeri', 'lager'],
        kanskje: ['linaker', 'bokker', 'smie'],
        marked: [
            ['torrfisk', 12, 5],
            ['saltsild', 15, 7],
            ['pels', 34, 6],
            ['voks', 25, 6],
            ['lin', 14, 6],
        ],
        ekstra: [
            ['vin', 21, 8],
            ['tommer', 13, 7],
            ['ol', 13, 6],
            ['korn', 8, 6],
        ],
        sor: [
            ['silke', 52, 7],
            ['krydder', 43, 5],
        ],
        vokser: [{ torrfisk: 15 }, { saltsild: 12, lin: 10 }, { voks: 12, torrfisk: 15 }],
        nabo: ['hamburg', 'koln', 'london'],
        rykte: 'De sier at alt i hele verden er til salgs der, og at alle vil ha klede derfra.',
    },
    london: {
        tomter: 3,
        fremmed: true,
        bygg: ['sauegard', 'lager'],
        kanskje: ['veveri', 'bryggeri', 'smie'],
        marked: [
            ['torrfisk', 11, 6],
            ['klede', 18, 6],
            ['tommer', 14, 5],
            ['voks', 24, 7],
        ],
        ekstra: [
            ['pels', 36, 6],
            ['vin', 24, 6],
            ['saltsild', 15, 8],
            ['lin', 15, 7],
            ['korn', 7, 7],
        ],
        sor: [
            ['silke', 55, 7],
            ['olje', 17, 5],
        ],
        vokser: [{ torrfisk: 15 }, { klede: 12, tommer: 12 }, { voks: 12, klede: 12 }],
        nabo: ['brugge', 'boston'],
        rykte: 'De sier at det er flere sauer enn folk der, og at kongen har løver i borgen.',
    },
    boston: {
        tomter: 3,
        bygg: ['sauegard', 'korngard', 'lager'],
        kanskje: ['saltverk', 'veveri', 'fiske'],
        marked: [
            ['torrfisk', 11, 6],
            ['tommer', 13, 6],
            ['klede', 18, 8],
            ['ol', 13, 8],
        ],
        ekstra: [
            ['vin', 23, 8],
            ['pels', 32, 8],
            ['voks', 22, 8],
            ['jern', 13, 8],
        ],
        vokser: [{ torrfisk: 12 }, { tommer: 15 }, { klede: 15, ol: 10 }],
        nabo: ['london', 'brugge', 'bergen'],
        rykte: 'De sier at sekkene med ull ligger stablet som murer nede på kaia.',
    },
    koln: {
        tomter: 4,
        innland: true,
        bygg: ['vinhus', 'smie', 'bokker', 'lager'],
        kanskje: ['hogst', 'veveri', 'bryggeri'],
        marked: [
            ['saltsild', 17, 6],
            ['torrfisk', 13, 6],
            ['jern', 13, 7],
            ['pels', 32, 8],
        ],
        ekstra: [
            ['voks', 25, 7],
            ['korn', 8, 6],
            ['lin', 14, 7],
            ['klede', 19, 8],
        ],
        sor: [
            ['krydder', 42, 7],
            ['glass', 30, 7],
        ],
        vokser: [{ saltsild: 15 }, { torrfisk: 12, jern: 12 }, { pels: 8, saltsild: 15 }],
        nabo: ['hamburg', 'luneburg', 'brugge'],
        rykte: 'De sier at vinen kommer nedover den store elva, tønne etter tønne.',
    },
    ...SORBYER,
};

/** Landeveiene, og hvor mye de buer. */
export const VERDENSVEIER: Record<string, number> = {
    'hamburg|lubeck': 0,
    'lubeck|luneburg': 0,
    'hamburg|luneburg': 0,
    'lubeck|stralsund': 14,
    'danzig|stralsund': 60,
    'brugge|hamburg': 60,
    'brugge|koln': 0,
    'hamburg|koln': 0,
    'koln|luneburg': 0,
    'danzig|riga': -60,
    'reval|riga': 0,
    'novgorod|reval': 0,
    'novgorod|riga': 0,
    'bergen|oslo': 0,
    'oslo|trondheim': 0,
    'boston|london': 0,
    'frankfurt|koln': 0,
    'frankfurt|nurnberg': 0,
    'nurnberg|praha': 0,
    'krakow|praha': 0,
    'danzig|krakow': 0,
    'brugge|rouen': 0,
    'nurnberg|venezia': 40,
    'firenze|venezia': -30,
    'firenze|genova': 24,
};

/** Havområdene der sjørøvere kan slå seg ned. `r` er hvor langt unna de ser skip. */
export const VERDENSFARVANN: Farvann[] = [
    { id: 'bornholm', navn: 'Bornholm', x: 1560, y: 950, r: 100 },
    { id: 'gotland', navn: 'Gotland', x: 1770, y: 760, r: 100 },
    { id: 'finskebukta', navn: 'Finskebukta', x: 1960, y: 455, r: 100 },
    { id: 'kattegat', navn: 'Kattegat', x: 1240, y: 720, r: 100 },
    { id: 'nordsjoen', navn: 'Nordsjøen', x: 760, y: 760, r: 130 },
    { id: 'kanalen', navn: 'Den engelske kanal', x: 430, y: 1200, r: 110 },
    { id: 'biscaya', navn: 'Biscaya', x: -120, y: 1700, r: 130 },
    { id: 'vestmiddelhavet', navn: 'Vestlige Middelhav', x: 640, y: 2120, r: 140 },
    { id: 'adriaterhavet', navn: 'Adriaterhavet', x: 1560, y: 1930, r: 110 },
    { id: 'egeerhavet', navn: 'Egeerhavet', x: 2450, y: 2250, r: 130 },
];

/** Byer der havet bare fryser i de aller verste vintrene. */
export const ISVINTER = ['lubeck', 'stralsund', 'skanor', 'kobenhavn', 'oslo'];
/** Byene på hver side av Øresund. Skip mellom sidene må forbi kongens folk. */
export const VEST_FOR_SUNDET = [
    'hamburg',
    'bergen',
    'oslo',
    'trondheim',
    'brugge',
    'london',
    'boston',
    ...Object.keys(SORBYER),
];
/** Året den åpne verdenen begynner. */
export const VERDENSAAR = 1340;
