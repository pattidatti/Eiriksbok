// Kartet over storbyene: elver, gater, broer, kaier og bymuren. Hvor tomtene og byggverkene står, er i storby.ts.
// Lübeck lå på en øy mellom elvene Trave og Wakenitz. Kartet er dreid, så havna langs Trave ligger nederst.
import type { Byplan, P } from '../byPlan';
import { STORBYER } from './storby';

export interface Storplan extends Byplan {
    /** Hele kartet: venstre, topp, høyre, bunn. */
    felt: [number, number, number, number];
    /** Der husene får stå. */
    by: P[];
    /** Veien skipene seiler inn, og veiene vognene kommer på: fra vest og fra øst. */
    innseiling: P[];
    veier: [P[], P[]];
    /** Der varene bæres til. */
    havn: P;
    mur: P[];
    /** Byporten i muren. */
    port: P;
    /** Hvor stor kirken eller porten byen er kjent for, er her. */
    merkest: number;
}

const HOLSTEN: P[] = [
    [590, 858],
    [562, 975],
    [476, 1012],
    [446, 1168],
    [424, 1250],
    [290, 1330],
    [-260, 1440],
];
const BREITE: P[] = [
    [895, 862],
    [896, 740],
    [980, 702],
    [992, 540],
    [1030, 420],
    [1168, 322],
    [1185, 228],
    [1196, 60],
    [1270, -220],
];
export const STORPLAN: Record<string, Storplan> = {
    lubeck: {
        felt: [-160, -140, 2160, 1440],
        merke: [424, 1238],
        merkest: 1.02,
        tomter: STORBYER.lubeck.tomter.map((t) => t.p),
        gater: [
            {
                p: [
                    [895, 862],
                    [892, 1022],
                ],
                b: 24,
            },
            { p: HOLSTEN, b: 24 },
            { p: BREITE, b: 24 },
            {
                p: [
                    [476, 1012],
                    [700, 1022],
                    [1250, 1022],
                    [1470, 985],
                    [1640, 860],
                ],
                b: 24,
            },
            {
                p: [
                    [590, 858],
                    [900, 862],
                    [1255, 862],
                    [1480, 838],
                    [1640, 830],
                ],
                b: 20,
            },
            {
                p: [
                    [440, 690],
                    [700, 700],
                    [890, 732],
                    [1080, 706],
                    [1330, 676],
                    [1500, 656],
                    [1640, 626],
                ],
                b: 20,
            },
            {
                p: [
                    [590, 858],
                    [596, 690],
                    [606, 560],
                    [650, 430],
                    [780, 350],
                    [1100, 368],
                ],
                b: 20,
            },
            {
                p: [
                    [1252, 1022],
                    [1255, 862],
                    [1262, 684],
                    [1268, 500],
                    [1238, 390],
                    [1172, 316],
                ],
                b: 20,
            },
            // Veien rundt byen, til skogen og åkrene
            {
                p: [
                    [1610, 196],
                    [1400, 196],
                    [1190, 180],
                    [860, 204],
                    [560, 232],
                    [340, 380],
                    [256, 560],
                    [250, 760],
                    [330, 960],
                ],
                b: 14,
            },
        ],
        elver: [
            {
                // Trave
                p: [
                    [-300, 960],
                    [100, 985],
                    [430, 1080],
                    [800, 1134],
                    [1200, 1134],
                    [1560, 1066],
                    [1800, 930],
                    [1960, 760],
                    [2120, 650],
                    [2500, 560],
                ],
                b: 128,
            },
            {
                // Wakenitz
                p: [
                    [1690, -300],
                    [1720, 60],
                    [1696, 300],
                    [1706, 520],
                    [1720, 720],
                    [1800, 930],
                ],
                b: 62,
            },
        ],
        broer: [{ a: [474, 1008], b: [444, 1160], bred: 28, stein: true }],
        kaier: [{ x: 690, y: 1044, b: 660, h: 28 }],
        skip: [
            [990, 1112],
            [820, 1108],
            [1290, 1096],
            [690, 1106],
            [1100, 1128],
        ],
        vogner: [
            [690, 866],
            [790, 868],
            [980, 868],
            [1080, 868],
        ],
        innseiling: [
            [2300, 610],
            [2120, 650],
            [1960, 760],
            [1800, 925],
            [1560, 1070],
            [1400, 1110],
        ],
        veier: [HOLSTEN, BREITE],
        havn: [892, 1022],
        torg: [890, 728],
        bakke: ['#dccf96', '#b3b574'],
        vann: ['#93bdb0', '#4f8086'],
        stil: 'tegl',
        tak: ['#a8412a', '#8c3a22', '#b8502f', '#9a4a35'],
        rundt: 'aaker',
        by: [
            [470, 985],
            [418, 860],
            [418, 690],
            [440, 520],
            [540, 390],
            [720, 306],
            [960, 262],
            [1190, 252],
            [1420, 262],
            [1580, 320],
            [1648, 420],
            [1660, 720],
            [1600, 900],
            [1460, 1010],
            [900, 1040],
        ],
        mur: [
            [432, 1010],
            [396, 880],
            [394, 690],
            [418, 500],
            [524, 370],
            [710, 284],
            [955, 240],
            [1186, 230],
            [1424, 240],
            [1598, 302],
            [1664, 400],
        ],
        port: [1186, 232],
    },
};
