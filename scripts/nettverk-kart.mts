// Lager kartene til nettverksspillet: kystlinje, byer og ferdige sjøveier mellom alle byene.
// Kjøres for hånd når et kapittel får nye byer: npx tsx scripts/nettverk-kart.mts (eller med `verden` for bare ett)
// Resultatet (src/games/nettverk/kart/*.json) sjekkes inn, så spillet slipper å regne på det.
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { geoConicConformal, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';

type P = [number, number];
interface Kapittel {
    id: string;
    ramme: [P, P]; // lengde/bredde, sørvest og nordøst
    byer: Record<string, { navn: string; pos: P; etikett?: P; innland?: true }>;
    /** Luft øverst, til boblene over den nordligste byen. */
    topp: number;
    /** Trange sund som kartet ellers ville lukket. */
    sund: P[][];
    /** Alt nord for `y` (i kartenheter) presses sammen, og kartet strekkes i bredden. Gamle kart gjorde det samme. */
    press?: { y: number; k: number; bredere: number };
    /** Et punkt som sikkert er hav. */
    hav: P;
    /** Skip som ikke skal til denne byen, holder seg unna den, så veiene ikke ser koblet ut. */
    unna?: string;
    /** Størrelsen på kartet, når det skal være større enn skjermen. */
    maal?: [number, number];
    /** Landet sør for `y` (i kartenheter) presses sammen, og det lengst i vest og øst trekkes inn. */
    sorpress?: { y: number; k: number; vest: [number, number]; ost: [number, number] };
    /** Hele feltet kartet dekker, når det går lenger enn rammen: venstre, topp, høyre, bunn. */
    felt?: [number, number, number, number];
    /** Byene i sør. Et skip kan bare seile dit når veien ikke er lenger enn `lengst`. */
    sor?: { byer: string[]; lengst: number };
}

const KANT = 500; // kartet går utenfor spillflata, så brede og høye skjermer også fylles
const C = 4;

const ORESUND: P[] = [
    [12.3, 56.6],
    [12.62, 56.05],
    [12.75, 55.8],
    [12.7, 55.4],
    [12.6, 55.0],
];

// Stedene eleven kan finne på kartet (funn.ts), med lengde og bredde
const FUNN: Record<string, P> = {
    neuwerk: [8.5, 53.92],
    jelling: [9.42, 55.76],
    ales: [14.05, 55.42],
    arkona: [13.43, 54.66],
    bremen: [8.8, 53.08],
    rammelsberg: [10.42, 51.9],
    skagen: [10.55, 57.68],
    vadstena: [14.89, 58.45],
    falun: [15.63, 60.6],
    uppsala: [17.64, 59.9],
    malbork: [19.03, 54.04],
    rav: [20.1, 54.9],
    visent: [23.85, 52.7],
    borgund: [7.81, 61.05],
    dogger: [2.5, 54.7],
    sherwood: [-1.07, 53.2],
    stonehenge: [-1.83, 51.18],
    koln: [6.96, 50.94],
    peipus: [27.4, 58.6],
    lindisfarne: [-1.8, 55.65],
    eketorp: [16.55, 56.4],
    santiago: [-8.54, 42.88],
    alhambra: [-3.59, 37.18],
    avignon: [4.81, 43.95],
    pisa: [10.4, 43.72],
    colosseum: [12.49, 41.89],
    etna: [15.0, 37.75],
    olympos: [22.35, 40.08],
    pyramidene: [31.13, 29.98],
};
const funn: Record<string, Record<string, P>> = existsSync('src/games/nettverk/kart/funn.json')
    ? JSON.parse(readFileSync('src/games/nettverk/kart/funn.json', 'utf8'))
    : {};

const KAPITLER: Kapittel[] = [
    {
        // Del 1 av den rolige utgaven. Byene er dratt litt fra hverandre, så de får plass.
        id: 'sild',
        topp: 235,
        press: { y: 215, k: 0.34, bredere: 1.22 },
        hav: [6.5, 55.5],
        ramme: [
            [6.4, 52.6],
            [16.2, 56.0],
        ],
        byer: {
            lubeck: { navn: 'Lübeck', pos: [11.0, 53.85] },
            hamburg: { navn: 'Hamburg', pos: [8.9, 53.35] },
            luneburg: { navn: 'Lüneburg', pos: [10.75, 52.75], innland: true },
            skanor: { navn: 'Skanør', pos: [13.15, 55.5] },
        },
        sund: [
            ORESUND,
            [
                [8.0, 54.0],
                [8.8, 53.9],
            ],
        ],
    },
    {
        // Kapittel 2: kartet vokser østover. Byene fra kapittel 1 er med.
        id: 'oster',
        topp: 110,
        press: { y: 420, k: 0.62, bredere: 1.22 },
        hav: [19.5, 56.5],
        ramme: [
            [6.4, 52.3],
            [23.6, 58.0],
        ],
        byer: {
            lubeck: { navn: 'Lübeck', pos: [11.0, 53.75] },
            hamburg: { navn: 'Hamburg', pos: [8.9, 53.35] },
            luneburg: { navn: 'Lüneburg', pos: [10.6, 52.72], innland: true },
            skanor: { navn: 'Skanør', pos: [13.3, 55.75] },
            danzig: { navn: 'Danzig', pos: [18.7, 54.2] },
            visby: { navn: 'Visby', pos: [18.75, 57.2] },
            stockholm: { navn: 'Stockholm', pos: [17.7, 59.3] },
        },
        sund: [
            ORESUND,
            [
                [8.0, 54.0],
                [8.8, 53.9],
            ],
        ],
    },
    {
        // Kapittel 3 og 4: hele hansaens verden
        id: 'vest',
        topp: 200,
        press: { y: 330, k: 0.5, bredere: 1.16 },
        hav: [3, 56],
        ramme: [
            [-1.6, 50.8],
            [21.0, 57.8],
        ],
        byer: {
            lubeck: { navn: 'Lübeck', pos: [10.9, 53.7] },
            hamburg: { navn: 'Hamburg', pos: [8.5, 53.2] },
            luneburg: { navn: 'Lüneburg', pos: [10.9, 52.3], innland: true },
            skanor: { navn: 'Skanør', pos: [13.6, 55.8] },
            danzig: { navn: 'Danzig', pos: [18.7, 54.1] },
            visby: { navn: 'Visby', pos: [19.0, 56.95] },
            stockholm: { navn: 'Stockholm', pos: [17.0, 59.7] },
            bergen: { navn: 'Bergen', pos: [6.1, 60.1] },
            brugge: { navn: 'Brugge', pos: [3.6, 51.3] },
            london: { navn: 'London', pos: [-0.3, 51.7] },
            stralsund: { navn: 'Stralsund', pos: [13.7, 53.9] },
        },
        sund: [
            ORESUND,
            [
                [8.0, 54.0],
                [8.8, 53.9],
            ],
            [
                [1.6, 51.5],
                [0.6, 51.5],
            ],
        ],
    },
    {
        // Kapittel 5: kartet strekker seg helt til Novgorod. Byen er dratt vestover, så den får plass.
        id: 'ost',
        unna: 'visby',
        topp: 215,
        press: { y: 345, k: 0.5, bredere: 1.17 },
        hav: [3, 56],
        ramme: [
            [-1.4, 50.6],
            [27.6, 58.4],
        ],
        byer: {
            lubeck: { navn: 'Lübeck', pos: [10.9, 53.6] },
            hamburg: { navn: 'Hamburg', pos: [8.1, 53.1] },
            luneburg: { navn: 'Lüneburg', pos: [10.9, 51.7], innland: true },
            skanor: { navn: 'Skanør', pos: [13.6, 55.9] },
            danzig: { navn: 'Danzig', pos: [19.0, 53.9] },
            visby: { navn: 'Visby', pos: [19.0, 56.9] },
            stockholm: { navn: 'Stockholm', pos: [17.0, 60.0] },
            bergen: { navn: 'Bergen', pos: [6.1, 60.4] },
            brugge: { navn: 'Brugge', pos: [3.6, 51.1] },
            london: { navn: 'London', pos: [-0.6, 51.7] },
            stralsund: { navn: 'Stralsund', pos: [14.2, 53.7] },
            novgorod: { navn: 'Novgorod', pos: [25.4, 58.9] },
        },
        sund: [
            ORESUND,
            [
                [8.0, 54.0],
                [8.8, 53.9],
            ],
            [
                [1.6, 51.5],
                [0.6, 51.5],
            ],
        ],
    },
    {
        // Den åpne verdenen: 36 byer på et kart som er større enn skjermen, så hver region får god plass
        id: 'verden',
        maal: [2700, 1500],
        unna: 'visby',
        topp: 250,
        press: { y: 560, k: 0.66, bredere: 1.13 },
        hav: [3, 56],
        ramme: [
            [-1.2, 50.9],
            [28.0, 60.6],
        ],
        byer: {
            lubeck: { navn: 'Lübeck', pos: [10.9, 53.7] },
            hamburg: { navn: 'Hamburg', pos: [8.5, 53.2] },
            luneburg: { navn: 'Lüneburg', pos: [11.1, 52.2], innland: true },
            stralsund: { navn: 'Stralsund', pos: [13.9, 53.85] },
            skanor: { navn: 'Skanør', pos: [14.2, 56.05] },
            kobenhavn: { navn: 'København', pos: [11.5, 55.55] },
            danzig: { navn: 'Danzig', pos: [18.8, 54.1] },
            visby: { navn: 'Visby', pos: [18.7, 57.3] },
            stockholm: { navn: 'Stockholm', pos: [17.5, 59.6] },
            riga: { navn: 'Riga', pos: [24.3, 56.7] },
            reval: { navn: 'Reval', pos: [24.8, 59.2] },
            novgorod: { navn: 'Novgorod', pos: [29.4, 59.45] },
            bergen: { navn: 'Bergen', pos: [5.7, 60.4] },
            oslo: { navn: 'Oslo', pos: [10.7, 60.0] },
            trondheim: { navn: 'Trondheim', pos: [10.6, 63.3] },
            brugge: { navn: 'Brugge', pos: [3.5, 51.1] },
            london: { navn: 'London', pos: [-0.5, 51.65] },
            boston: { navn: 'Boston', pos: [-0.1, 53.1] },
            koln: { navn: 'Köln', pos: [7.0, 50.95], innland: true },
            frankfurt: { navn: 'Frankfurt', pos: [8.9, 50.2], innland: true },
            nurnberg: { navn: 'Nürnberg', pos: [11.3, 49.35], innland: true },
            praha: { navn: 'Praha', pos: [14.6, 50.0], innland: true },
            krakow: { navn: 'Kraków', pos: [19.9, 50.05], innland: true },
            rouen: { navn: 'Rouen', pos: [1.3, 49.3] },
            bordeaux: { navn: 'Bordeaux', pos: [-0.3, 44.7] },
            lisboa: { navn: 'Lisboa', pos: [-8.9, 38.8] },
            sevilla: { navn: 'Sevilla', pos: [-5.7, 37.6] },
            barcelona: { navn: 'Barcelona', pos: [2.0, 41.5] },
            marseille: { navn: 'Marseille', pos: [5.4, 43.5] },
            genova: { navn: 'Genova', pos: [8.8, 44.6] },
            firenze: { navn: 'Firenze', pos: [11.2, 43.4] },
            venezia: { navn: 'Venezia', pos: [12.4, 45.7] },
            ragusa: { navn: 'Ragusa', pos: [18.2, 42.9] },
            konstantinopel: { navn: 'Konstantinopel', pos: [28.8, 41.1] },
            aleksandria: { navn: 'Aleksandria', pos: [30.0, 31.0] },
            tunis: { navn: 'Tunis', pos: [10.0, 36.6] },
        },
        sorpress: { y: 1540, k: 0.6, vest: [200, 0.48], ost: [2500, 0.5] },
        felt: [-400, -300, 3100, 2820],
        sor: {
            byer: [
                'rouen',
                'bordeaux',
                'lisboa',
                'sevilla',
                'barcelona',
                'marseille',
                'genova',
                'firenze',
                'venezia',
                'ragusa',
                'konstantinopel',
                'aleksandria',
                'tunis',
            ],
            lengst: 1900,
        },
        sund: [
            ORESUND,
            [
                [8.0, 54.0],
                [8.8, 53.9],
            ],
            [
                [1.6, 51.5],
                [0.6, 51.5],
            ],
            // Seinen, Gironde, Guadalquivir og Arno
            [
                [-0.2, 49.5],
                [0.6, 49.45],
                [1.1, 49.4],
            ],
            [
                [-1.4, 45.65],
                [-0.9, 45.3],
                [-0.5, 44.9],
            ],
            [
                [-6.6, 36.7],
                [-6.1, 37.3],
            ],
            [
                [9.9, 43.6],
                [10.8, 43.5],
            ],
            // Gibraltar, Messina, Dardanellene
            [
                [-6.3, 35.9],
                [-5.5, 35.97],
                [-4.8, 36.05],
            ],
            [
                [15.5, 37.6],
                [15.62, 38.2],
                [15.5, 38.6],
            ],
            [
                [25.8, 39.9],
                [26.3, 40.1],
                [26.7, 40.4],
                [27.4, 40.7],
                [28.6, 40.9],
            ],
            [
                [28.5, 59.9],
                [30.1, 59.9],
            ],
            [
                [10.6, 59.0],
                [10.65, 59.8],
            ],
        ],
    },
    {
        id: 'hansa',
        hav: [3, 56],
        topp: 85,
        ramme: [
            [-2, 50.6],
            [31.5, 61.2],
        ],
        byer: {
            bergen: { navn: 'Bergen', pos: [5.32, 60.39], etikett: [0, -1] },
            danzig: { navn: 'Danzig', pos: [18.7, 54.38] },
            lubeck: { navn: 'Lübeck', pos: [10.8, 53.9] },
            brugge: { navn: 'Brugge', pos: [3.2, 51.25] },
            skanor: { navn: 'Skanør', pos: [13.6, 55.62] },
            london: { navn: 'London', pos: [0.2, 51.5] },
            reval: { navn: 'Reval', pos: [24.75, 59.4] },
            novgorod: { navn: 'Novgorod', pos: [30.6, 58.9] },
            // Litt vest for den ekte byen, ellers ligger den oppå Lübeck
            hamburg: { navn: 'Hamburg', pos: [8.7, 53.35] },
            // Punkter til havs der sjørøverne kan ligge. Vises ikke som byer.
            havGotland: { navn: 'Gotland', pos: [19.6, 56.9] },
            havBornholm: { navn: 'Bornholm', pos: [16.2, 55.35] },
            havNordsjoen: { navn: 'Nordsjøen', pos: [5.2, 55.4] },
            havSkagerrak: { navn: 'Skagerrak', pos: [8.6, 57.9] },
        },
        sund: [
            ORESUND,
            [
                [28.5, 59.9],
                [30.1, 59.9],
            ],
        ],
    },
    {
        id: 'pest',
        hav: [-11, 45],
        topp: 60,
        ramme: [
            [-13, 31],
            [38, 61.5],
        ],
        byer: {
            kaffa: { navn: 'Kaffa', pos: [35.4, 45.0] },
            konstantinopel: { navn: 'Konstantinopel', pos: [28.95, 41.02], etikett: [0, -1] },
            alexandria: { navn: 'Alexandria', pos: [29.9, 31.25], etikett: [0, -1] },
            messina: { navn: 'Messina', pos: [15.6, 38.15] },
            venezia: { navn: 'Venezia', pos: [12.4, 45.4], etikett: [0, -1] },
            genova: { navn: 'Genova', pos: [8.9, 44.4], etikett: [0, -1] },
            marseille: { navn: 'Marseille', pos: [5.3, 43.3], etikett: [0, -1] },
            barcelona: { navn: 'Barcelona', pos: [2.2, 41.4] },
            lisboa: { navn: 'Lisboa', pos: [-9.3, 38.7] },
            bordeaux: { navn: 'Bordeaux', pos: [-1.0, 45.2], etikett: [0, -1] },
            london: { navn: 'London', pos: [-1.0, 51.7], etikett: [0, -1] },
            brugge: { navn: 'Brugge', pos: [3.9, 51.1] },
            lubeck: { navn: 'Lübeck', pos: [10.8, 53.95] },
            danzig: { navn: 'Danzig', pos: [18.7, 54.4] },
            bergen: { navn: 'Bergen', pos: [5.32, 60.39], etikett: [0, -1] },
        },
        sund: [
            ORESUND,
            [
                [25.8, 39.8],
                [26.4, 40.2],
                [27.2, 40.6],
                [28.9, 40.95],
                [29.1, 41.3],
            ],
            [
                [15.6, 38.6],
                [15.6, 37.7],
            ],
            [
                [-7, 35.95],
                [-4, 35.95],
            ],
            [
                [36.4, 44.9],
                [35.4, 44.7],
            ],
        ],
    },
];

// Elver, innsjøer og fjellkjeder til det malte sjøkartet. Omtrentlige punkter langs de ekte løpene.
const NATUR: Record<
    string,
    { elver: P[][]; sjoer: P[][]; fjell: { hoyde: number; bredde: number; p: P[] }[] }
> = {
    sild: {
        elver: [
            [
                [13.7, 51.1],
                [12.7, 51.8],
                [11.7, 52.4],
                [11.3, 53.05],
                [10.2, 53.25],
                [9.2, 53.55],
                [8.7, 53.9],
            ],
            [
                [9.4, 51.8],
                [9.1, 52.5],
                [8.6, 53.0],
                [8.4, 53.6],
            ],
            [
                [15.6, 51.9],
                [14.7, 52.5],
                [14.4, 53.3],
                [14.3, 53.8],
            ],
        ],
        sjoer: [
            [
                [12.5, 53.35],
                [12.6, 53.5],
                [12.85, 53.45],
                [12.8, 53.3],
            ],
        ],
        fjell: [],
    },
    oster: {
        elver: [
            [
                [19.6, 51.5],
                [18.8, 52.9],
                [18.9, 53.7],
                [18.95, 54.35],
            ],
            [
                [15.0, 51.6],
                [14.6, 52.6],
                [14.4, 53.3],
                [14.3, 53.8],
            ],
            [
                [23.9, 54.3],
                [23.0, 55.0],
                [21.3, 55.3],
            ],
            [
                [26.0, 56.2],
                [24.9, 56.7],
                [24.1, 57.05],
            ],
        ],
        sjoer: [
            [
                [12.6, 58.6],
                [13.4, 59.2],
                [14.0, 58.9],
                [13.4, 58.5],
            ],
            [
                [14.4, 58.0],
                [14.6, 58.7],
                [14.9, 58.7],
                [14.7, 58.1],
            ],
        ],
        fjell: [],
    },
    vest: {
        elver: [
            [
                [19.6, 51.0],
                [18.8, 52.6],
                [18.9, 53.5],
                [18.95, 54.2],
            ],
            [
                [15.0, 51.2],
                [14.6, 52.2],
                [14.4, 53.2],
                [14.5, 53.8],
            ],
            [
                [13.7, 51.1],
                [12.7, 51.8],
                [11.7, 52.4],
                [11.3, 53.05],
                [10.2, 53.4],
                [9.2, 53.6],
            ],
            [
                [7.0, 50.0],
                [6.7, 51.2],
                [6.0, 51.8],
                [4.9, 51.85],
                [4.1, 52.0],
            ],
            [
                [-2.0, 51.6],
                [-1.2, 51.6],
                [0.0, 51.5],
                [0.6, 51.5],
            ],
        ],
        sjoer: [
            [
                [12.6, 58.6],
                [13.4, 59.2],
                [14.0, 58.9],
                [13.4, 58.5],
            ],
            [
                [14.4, 58.0],
                [14.6, 58.7],
                [14.9, 58.7],
                [14.7, 58.1],
            ],
        ],
        fjell: [
            {
                hoyde: 1,
                bredde: 46,
                p: [
                    [8.2, 59.2],
                    [8.0, 61.5],
                    [9.5, 63.5],
                ],
            },
            {
                hoyde: 0.7,
                bredde: 34,
                p: [
                    [-4.6, 56.8],
                    [-3.0, 55.2],
                    [-2.2, 54.0],
                ],
            },
        ],
    },
    ost: { elver: [], sjoer: [], fjell: [] },
    hansa: {
        elver: [
            [
                [8.6, 47.6],
                [7.6, 47.7],
                [7.8, 48.6],
                [8.4, 49.5],
                [8.2, 50.0],
                [7.6, 50.4],
                [7.0, 50.9],
                [6.7, 51.5],
                [6.0, 51.9],
                [4.9, 51.9],
                [4.1, 52.0],
            ],
            [
                [15.4, 50.2],
                [14.4, 50.4],
                [13.7, 51.1],
                [12.7, 51.8],
                [11.7, 52.4],
                [11.0, 53.0],
                [10.0, 53.5],
                [9.0, 53.9],
            ],
            [
                [9.7, 51.4],
                [9.4, 52.0],
                [9.1, 52.6],
                [8.8, 53.1],
                [8.5, 53.6],
            ],
            [
                [18.0, 50.0],
                [17.0, 51.1],
                [15.6, 51.9],
                [14.7, 52.5],
                [14.4, 53.3],
                [14.3, 53.8],
            ],
            [
                [19.9, 50.0],
                [21.6, 50.6],
                [21.1, 52.2],
                [19.5, 52.6],
                [18.6, 53.1],
                [18.8, 53.9],
                [18.9, 54.35],
            ],
            [
                [25.5, 53.6],
                [24.0, 54.2],
                [23.8, 55.0],
                [22.0, 55.1],
                [21.2, 55.3],
            ],
            [
                [31.0, 55.6],
                [28.5, 55.7],
                [26.4, 56.4],
                [25.0, 56.7],
                [24.1, 57.0],
            ],
            [
                [31.3, 58.3],
                [31.5, 59.0],
                [32.0, 59.8],
                [32.3, 60.1],
            ],
            [
                [31.0, 59.9],
                [30.4, 59.85],
            ],
            [
                [28.1, 59.0],
                [28.1, 59.45],
            ],
            [
                [-1.8, 51.7],
                [-1.0, 51.5],
                [0.0, 51.5],
                [0.6, 51.5],
            ],
            [
                [4.6, 47.9],
                [3.3, 48.4],
                [2.4, 48.8],
                [1.2, 49.3],
                [0.3, 49.45],
            ],
            [
                [10.9, 62.5],
                [11.1, 61.4],
                [11.6, 60.6],
                [11.1, 59.9],
                [10.95, 59.2],
            ],
            [
                [12.3, 58.4],
                [11.95, 57.7],
            ],
            [
                [14.2, 61.8],
                [14.9, 60.8],
                [16.2, 60.3],
                [17.4, 60.6],
            ],
            [
                [34.0, 54.0],
                [31.8, 53.2],
                [30.6, 51.6],
                [30.6, 50.4],
            ],
        ],
        sjoer: [
            [
                [12.4, 58.45],
                [12.5, 58.9],
                [13.1, 59.35],
                [13.7, 59.3],
                [14.1, 58.9],
                [13.8, 58.65],
                [13.3, 58.65],
                [13.0, 58.35],
            ],
            [
                [14.2, 57.8],
                [14.4, 58.3],
                [14.75, 58.8],
                [15.0, 58.75],
                [14.8, 58.3],
                [14.45, 57.9],
            ],
            [
                [16.2, 59.45],
                [16.8, 59.55],
                [17.8, 59.45],
                [17.6, 59.3],
                [16.8, 59.35],
            ],
            [
                [27.2, 58.8],
                [27.5, 59.0],
                [28.0, 58.9],
                [27.9, 58.3],
                [28.3, 57.9],
                [27.9, 57.9],
                [27.4, 58.3],
            ],
            [
                [31.0, 60.0],
                [31.2, 60.7],
                [30.3, 61.2],
                [30.9, 61.7],
                [32.0, 61.2],
                [32.9, 60.6],
                [32.5, 60.15],
            ],
            [
                [31.0, 58.45],
                [31.5, 58.45],
                [31.65, 58.2],
                [31.1, 58.15],
            ],
            [
                [27.5, 61.2],
                [27.8, 61.5],
                [28.5, 61.4],
                [28.9, 61.6],
                [29.0, 61.2],
                [28.2, 61.05],
            ],
        ],
        fjell: [
            {
                hoyde: 1,
                bredde: 78,
                p: [
                    [7.2, 58.9],
                    [7.3, 59.8],
                    [7.6, 60.6],
                    [8.3, 61.5],
                    [9.5, 62.4],
                    [11.5, 63.2],
                    [13.2, 64.6],
                ],
            },
            {
                hoyde: 0.55,
                bredde: 45,
                p: [
                    [9.0, 59.6],
                    [9.8, 60.6],
                    [11.0, 61.6],
                    [12.8, 62.4],
                ],
            },
            {
                hoyde: 0.6,
                bredde: 40,
                p: [
                    [-5.4, 56.4],
                    [-4.4, 57.0],
                    [-4.2, 57.8],
                ],
            },
            {
                hoyde: 0.35,
                bredde: 26,
                p: [
                    [-2.0, 53.2],
                    [-2.3, 54.2],
                    [-2.6, 55.2],
                ],
            },
            {
                hoyde: 0.45,
                bredde: 26,
                p: [
                    [-3.7, 52.0],
                    [-3.8, 52.9],
                ],
            },
            {
                hoyde: 0.5,
                bredde: 24,
                p: [
                    [10.3, 51.8],
                    [10.9, 51.6],
                ],
            },
            {
                hoyde: 0.55,
                bredde: 34,
                p: [
                    [12.4, 50.4],
                    [13.6, 50.7],
                    [15.6, 50.8],
                    [17.0, 50.2],
                ],
            },
            {
                hoyde: 0.9,
                bredde: 44,
                p: [
                    [18.4, 49.4],
                    [20.2, 49.3],
                    [22.4, 49.1],
                    [24.4, 48.4],
                ],
            },
            {
                hoyde: 0.35,
                bredde: 30,
                p: [
                    [5.0, 50.0],
                    [6.2, 50.2],
                    [7.6, 50.3],
                ],
            },
        ],
    },
};

// Kapittel 5 har naturen fra vest, og elvene og sjøene i øst
NATUR.ost = {
    elver: [
        ...NATUR.vest.elver,
        [
            [31.0, 55.6],
            [28.5, 55.7],
            [26.4, 56.4],
            [25.0, 56.7],
            [24.1, 57.0],
        ],
        [
            [25.5, 53.6],
            [24.0, 54.2],
            [23.8, 55.0],
            [22.0, 55.1],
            [21.2, 55.3],
        ],
    ],
    sjoer: NATUR.vest.sjoer,
    fjell: NATUR.vest.fjell,
};

// Den åpne verdenen har naturen fra hansakartet i nord, og sin egen i sør
NATUR.verden = {
    elver: [
        ...NATUR.hansa.elver,
        // Loire, Garonne, Rhône
        [
            [3.9, 45.2],
            [3.2, 47.0],
            [1.9, 47.9],
            [0.1, 47.3],
            [-1.6, 47.2],
            [-2.2, 47.25],
        ],
        [
            [1.0, 42.9],
            [1.4, 43.6],
            [0.3, 44.3],
            [-0.5, 44.9],
            [-1.0, 45.5],
        ],
        [
            [6.6, 46.4],
            [5.0, 45.8],
            [4.8, 44.6],
            [4.7, 43.4],
        ],
        // Ebro, Tajo, Duero, Guadalquivir
        [
            [-4.0, 43.0],
            [-1.8, 42.2],
            [-0.2, 41.3],
            [0.8, 40.7],
        ],
        [
            [-2.0, 40.5],
            [-4.0, 39.8],
            [-6.8, 39.7],
            [-8.6, 39.2],
            [-9.2, 38.65],
        ],
        [
            [-3.0, 41.8],
            [-5.6, 41.5],
            [-7.4, 41.1],
            [-8.7, 41.15],
        ],
        [
            [-3.0, 38.0],
            [-4.8, 37.9],
            [-6.0, 37.4],
            [-6.4, 36.8],
        ],
        // Po, Tiber, Donau, Nilen
        [
            [7.3, 44.9],
            [9.2, 45.1],
            [11.0, 45.0],
            [12.4, 44.95],
        ],
        [
            [12.1, 43.7],
            [12.6, 42.6],
            [12.3, 41.75],
        ],
        [
            [9.0, 48.2],
            [11.4, 48.75],
            [13.5, 48.6],
            [16.4, 48.2],
            [18.8, 47.8],
            [19.0, 46.0],
            [20.5, 45.0],
            [22.6, 44.5],
            [25.5, 43.7],
            [28.0, 44.6],
            [29.6, 45.2],
        ],
        [
            [31.3, 27.0],
            [31.2, 30.1],
            [30.6, 30.9],
            [30.4, 31.4],
        ],
        [
            [31.2, 30.1],
            [31.6, 30.9],
            [31.85, 31.5],
        ],
    ],
    sjoer: NATUR.hansa.sjoer,
    fjell: [
        ...NATUR.hansa.fjell,
        // Alpene, Pyreneene, Sentralmassivet
        {
            hoyde: 1,
            bredde: 44,
            p: [
                [6.9, 44.4],
                [6.9, 45.8],
                [8.4, 46.5],
                [10.6, 46.8],
                [13.2, 47.2],
            ],
        },
        {
            hoyde: 0.85,
            bredde: 26,
            p: [
                [-1.4, 43.0],
                [0.6, 42.6],
                [2.2, 42.4],
            ],
        },
        {
            hoyde: 0.45,
            bredde: 34,
            p: [
                [2.8, 45.6],
                [3.4, 44.5],
            ],
        },
        // Spania
        {
            hoyde: 0.55,
            bredde: 28,
            p: [
                [-6.6, 43.0],
                [-4.6, 43.1],
            ],
        },
        {
            hoyde: 0.5,
            bredde: 26,
            p: [
                [-6.0, 40.4],
                [-3.6, 41.0],
            ],
        },
        {
            hoyde: 0.8,
            bredde: 26,
            p: [
                [-4.2, 37.0],
                [-2.6, 37.2],
            ],
        },
        // Italia og Balkan
        {
            hoyde: 0.6,
            bredde: 24,
            p: [
                [9.8, 44.4],
                [12.6, 43.2],
                [13.8, 42.1],
                [15.4, 40.7],
                [16.3, 39.2],
            ],
        },
        {
            hoyde: 0.75,
            bredde: 32,
            p: [
                [15.2, 45.2],
                [17.4, 43.9],
                [19.6, 42.7],
                [21.2, 40.6],
                [21.8, 39.0],
            ],
        },
        {
            hoyde: 0.6,
            bredde: 28,
            p: [
                [22.9, 43.0],
                [25.4, 42.7],
            ],
        },
        // Anatolia, Atlas
        {
            hoyde: 0.8,
            bredde: 40,
            p: [
                [30.0, 37.0],
                [33.5, 37.2],
                [36.0, 38.4],
            ],
        },
        {
            hoyde: 0.85,
            bredde: 40,
            p: [
                [-7.5, 31.6],
                [-4.0, 33.4],
                [1.0, 35.2],
                [6.4, 35.4],
            ],
        },
    ],
};

const verden = JSON.parse(readFileSync('public/data/world/countries-50m.json', 'utf8'));
// Slått sammen til bare land: dagens grenser hører ikke hjemme i middelalderen
const land = topojson.merge(verden, verden.objects.countries.geometries) as never;

/** Tar bort punktene som ligger på en rett strek, så de lange veiene ikke fyller fila. */
function tynn(p: P[]): P[] {
    if (p.length < 3) return p;
    const [[ax, ay], [bx, by]] = [p[0], p.at(-1)!];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    let [verst, ved] = [0, 0];
    p.forEach(([x, y], i) => {
        const d = Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / l;
        if (d > verst) [verst, ved] = [d, i];
    });
    if (verst < 1.6 && l < 90) return [p[0], p.at(-1)!];
    if (verst < 1.6) ved = p.length >> 1;
    return [...tynn(p.slice(0, ved + 1)), ...tynn(p.slice(ved)).slice(1)];
}

const bare = process.argv.slice(2);
for (const k of KAPITLER) {
    if (bare.length && !bare.includes(k.id)) continue;
    const [W, H] = k.maal ?? [1600, 900];
    const [[x0, y0], [x1, y1]] = k.ramme;
    const punkter: P[] = [];
    for (let i = 0; i <= 10; i++) {
        const x = x0 + ((x1 - x0) * i) / 10;
        punkter.push([x, y0], [x, y1]);
    }
    const proj = geoConicConformal()
        .parallels([y0 + (y1 - y0) * 0.2, y0 + (y1 - y0) * 0.8])
        .rotate([-(x0 + x1) / 2, 0])
        .fitExtent(
            [
                [50, k.topp],
                [W - 50, H - 90],
            ],
            { type: 'MultiPoint', coordinates: punkter }
        )
        .clipExtent(
            k.felt
                ? [
                      [-1500, -KANT / (k.press?.k ?? 1)],
                      [4400, 4000],
                  ]
                : [
                      [-KANT, -KANT / (k.press?.k ?? 1)],
                      [W + KANT, H + KANT],
                  ]
        );

    const kart = (p: P): P => {
        const [x, y] = proj(p) as P;
        return press([x, y]);
    };
    const press = ([x, y]: P): P => {
        if (!k.press) return [x, y];
        const bred = W / 2 + (x - W / 2) * k.press.bredere;
        const q = k.sorpress;
        if (!q || y < q.y - 40)
            return [bred, y < k.press.y ? k.press.y - (k.press.y - y) * k.press.k : y];
        // Overgangen er myk, så kysten ikke får en knekk
        const u = Math.min(1, (y - q.y + 40) / 200);
        const inn =
            bred < q.vest[0]
                ? q.vest[0] + (bred - q.vest[0]) * q.vest[1]
                : bred > q.ost[0]
                  ? q.ost[0] + (bred - q.ost[0]) * q.ost[1]
                  : bred;
        return [bred + (inn - bred) * u, y > q.y ? q.y + (y - q.y) * q.k : y];
    };

    if (k.id !== 'pest')
        funn[k.id] = Object.fromEntries(
            Object.entries(FUNN)
                .map(([id, p]) => [id, kart(p).map(Math.round) as P] as const)
                .filter(([, [x, y]]) =>
                    k.felt
                        ? x > k.felt[0] + 60 && x < k.felt[2] - 60 && y > 40 && y < k.felt[3] - 60
                        : x > 30 && x < W - 30 && y > 40 && y < H - 40
                )
        );

    // Kystlinja som ringer
    const ringer: P[][] = [];
    let ring: P[] = [];
    geoPath(proj, {
        moveTo: (x: number, y: number) => void (ring = [press([x, y])]),
        lineTo: (x: number, y: number) => void ring.push(press([x, y])),
        closePath: () => void ringer.push(ring),
        arc: () => {},
        beginPath: () => {},
    } as never)(land);
    const areal = (r: P[]) =>
        Math.abs(
            r.reduce((s, p, i) => {
                const q = r[(i + 1) % r.length];
                return s + p[0] * q[1] - q[0] * p[1];
            }, 0) / 2
        );
    const store = ringer.filter((r) => areal(r) > 25);
    const sti = store
        .map((r) => {
            let ut = '';
            let sist: P | null = null;
            for (const p of r) {
                if (sist && Math.hypot(p[0] - sist[0], p[1] - sist[1]) < 1.6) continue;
                ut +=
                    (sist ? 'L' : 'M') +
                    Math.round(p[0] * 10) / 10 +
                    ',' +
                    Math.round(p[1] * 10) / 10;
                sist = p;
            }
            return ut + 'Z';
        })
        .join('');

    // Rutenett over sjøen
    const M = k.felt ? 400 : 200;
    const nx = (W + 2 * M) / C;
    const ny = ((k.felt?.[3] ?? H + M) + M) / C;
    const erLand = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) {
        const y = j * C - M + C / 2;
        const kryss: number[] = [];
        for (const r of store)
            for (let i = 0; i < r.length; i++) {
                const a = r[i];
                const b = r[(i + 1) % r.length];
                if (a[1] > y !== b[1] > y)
                    kryss.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
            }
        kryss.sort((a, b) => a - b);
        for (let n = 0; n + 1 < kryss.length; n += 2)
            for (let i = 0; i < nx; i++) {
                const x = i * C - M + C / 2;
                if (x >= kryss[n] && x <= kryss[n + 1]) erLand[j * nx + i] = 1;
            }
    }
    const celle = (p: P) => [Math.floor((p[0] + M) / C), Math.floor((p[1] + M) / C)];
    const trangt = new Uint8Array(nx * ny);
    for (const s of k.sund)
        for (let n = 0; n + 1 < s.length; n++) {
            const a = kart(s[n]);
            const b = kart(s[n + 1]);
            for (let t = 0; t <= 1; t += 0.01) {
                const [i, j] = celle([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
                for (const [di, dj] of [
                    [0, 0],
                    [1, 0],
                    [0, 1],
                    [-1, 0],
                    [0, -1],
                ]) {
                    erLand[(j + dj) * nx + i + di] = 0;
                    trangt[(j + dj) * nx + i + di] = 1;
                }
            }
        }
    // Avstand til land, så skipene holder seg litt ute i sjøen
    const naer = new Float32Array(nx * ny);
    for (let j = 3; j < ny - 3; j++)
        for (let i = 3; i < nx - 3; i++) {
            if (trangt[j * nx + i]) continue;
            let d = 4;
            for (let dj = -3; dj <= 3; dj++)
                for (let di = -3; di <= 3; di++)
                    if (erLand[(j + dj) * nx + i + di]) d = Math.min(d, Math.hypot(di, dj));
            naer[j * nx + i] = d < 4 ? (4 - d) * 0.9 : 0;
        }

    const byer = Object.entries(k.byer).map(([id, b]) => {
        const p = kart(b.pos);
        return {
            id,
            navn: b.navn,
            x: Math.round(p[0]),
            y: Math.round(p[1]),
            over: b.etikett?.[1] === -1,
        };
    });

    // Største sammenhengende hav, så ingen by havner i en innsjø
    const hav = new Uint8Array(nx * ny);
    {
        const start = celle(kart(k.hav));
        const ko = [start[1] * nx + start[0]];
        hav[ko[0]] = 1;
        while (ko.length) {
            const c = ko.pop()!;
            for (const d of [1, -1, nx, -nx]) {
                const n = c + d;
                if (n < 0 || n >= nx * ny || erLand[n] || hav[n]) continue;
                hav[n] = 1;
                ko.push(n);
            }
        }
    }
    const havn = (b: { id: string; x: number; y: number }) => {
        const [ci, cj] = celle([b.x, b.y]);
        let best = -1;
        let bd = 1e9;
        for (let j = Math.max(0, cj - 40); j < Math.min(ny, cj + 40); j++)
            for (let i = Math.max(0, ci - 40); i < Math.min(nx, ci + 40); i++)
                if (hav[j * nx + i] && Math.hypot(i - ci, j - cj) < bd) {
                    bd = Math.hypot(i - ci, j - cj);
                    best = j * nx + i;
                }
        console.log(`  ${b.id}: ${Math.round(bd * C)} enheter til sjøen`);
        return best;
    };
    const innland = (id: string) => !!k.byer[id].innland;
    const fra = byer.map((b) => (innland(b.id) ? -1 : havn(b)));

    const unna = byer.find((b) => b.id === k.unna);
    const omvei = (i: number, j: number) => {
        if (!unna) return 0;
        const [x, y] = [i * C - M - unna.x, j * C - M - unna.y];
        return Math.hypot(x, y) < 92 ? 5 : 0;
    };
    const lengden = (til: number, forrige: Int32Array) => {
        let n = 0;
        for (let c = til; forrige[c] >= 0; c = forrige[c]) {
            const d = Math.abs(c - forrige[c]);
            n += d === 1 || d === nx ? C : C * Math.SQRT2;
        }
        return n;
    };
    const veier: Record<string, number[]> = {};
    for (let a = 0; a < byer.length; a++) {
        if (innland(byer[a].id)) continue;
        // Dijkstra fra havna til alle celler
        const kost = new Float32Array(nx * ny).fill(1e9);
        const forrige = new Int32Array(nx * ny).fill(-1);
        const kasser: number[][] = [];
        const legg = (c: number, v: number) => (
            (kasser[Math.floor(v)] ??= []).push(c),
            (kost[c] = v)
        );
        legg(fra[a], 0);
        for (let v = 0; v < kasser.length; v++)
            for (let q = 0; q < (kasser[v]?.length ?? 0); q++) {
                const c = kasser[v][q];
                if (Math.floor(kost[c]) !== v) continue;
                const i = c % nx;
                const j = (c / nx) | 0;
                for (let dj = -1; dj <= 1; dj++)
                    for (let di = -1; di <= 1; di++) {
                        if (!di && !dj) continue;
                        if (i + di < 0 || i + di >= nx || j + dj < 0 || j + dj >= ny) continue;
                        const n = c + dj * nx + di;
                        if (!hav[n]) continue;
                        const ny_ =
                            kost[c] +
                            Math.hypot(di, dj) *
                                (1 + naer[n] + (byer[a].id === k.unna ? 0 : omvei(i, j)));
                        if (ny_ < kost[n] - 1e-4) {
                            forrige[n] = c;
                            legg(n, ny_);
                        }
                    }
            }
        for (let b = a + 1; b < byer.length; b++) {
            if (innland(byer[b].id)) continue;
            const sorpaa = [a, b].some((i) => k.sor?.byer.includes(byer[i].id));
            // Kostnaden regnes i ruter, og er aldri mindre enn lengden
            if (sorpaa && forrige[fra[b]] >= 0 && lengden(fra[b], forrige) > k.sor!.lengst)
                continue;
            const raa: P[] = [];
            for (let c = fra[b]; c >= 0; c = forrige[c])
                raa.push([(c % nx) * C - M + 2, ((c / nx) | 0) * C - M + 2]);
            if (raa.at(-1) && forrige[fra[b]] < 0)
                throw new Error(`Ingen sjøvei ${byer[a].id}-${byer[b].id}`);
            raa.reverse();
            // Glatt: glidende snitt, tynn ut, og la endene være selve byen
            let g = raa;
            for (let r = 0; r < 3; r++)
                g = g.map((_, i) => {
                    const u = g.slice(Math.max(0, i - 3), i + 4);
                    return [
                        u.reduce((s, p) => s + p[0], 0) / u.length,
                        u.reduce((s, p) => s + p[1], 0) / u.length,
                    ];
                });
            const ut: P[] = [[byer[a].x, byer[a].y]];
            for (const p of g)
                if (Math.hypot(p[0] - ut.at(-1)![0], p[1] - ut.at(-1)![1]) >= 9) ut.push(p);
            const e: P = [byer[b].x, byer[b].y];
            while (ut.length > 1 && Math.hypot(e[0] - ut.at(-1)![0], e[1] - ut.at(-1)![1]) < 9)
                ut.pop();
            ut.push(e);
            veier[`${byer[a].id}|${byer[b].id}`] = (sorpaa ? tynn(ut) : ut)
                .flat()
                .map((v) => Math.round(v));
        }
    }
    const natur = NATUR[k.id];
    if (natur) {
        const xy = (l: P[]) => l.flatMap((p) => kart(p).map((v) => Math.round(v)));
        const ut = {
            elver: natur.elver.map(xy),
            sjoer: natur.sjoer.map(xy),
            fjell: natur.fjell.map((f) => ({ ...f, p: xy(f.p) })),
        };
        writeFileSync(`src/games/nettverk/kart/${k.id}-natur.json`, JSON.stringify(ut) + '\n');
    }
    const json = JSON.stringify({ id: k.id, bredde: W, hoyde: H, land: sti, byer, veier });
    writeFileSync(`src/games/nettverk/kart/${k.id}.json`, json + '\n');
    console.log(
        `${k.id}: ${byer.length} byer, ${Object.keys(veier).length} veier, ${(json.length / 1024) | 0} kB`
    );
}
writeFileSync('src/games/nettverk/kart/funn.json', JSON.stringify(funn) + '\n');
