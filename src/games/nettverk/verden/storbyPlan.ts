// Kartet over storbyene: elver, gater, broer, kaier og bymuren. Hvor tomtene og byggverkene står, er i storby.ts.
// Lübeck er tegnet for hånd. De andre byene lages av den gamle planen i byPlan.ts og oppskriften i storbyer.ts.
// Lübeck lå på en øy mellom elvene Trave og Wakenitz. Kartet er dreid, så havna langs Trave ligger nederst.
import { BYPLAN, type Byplan, type Husstil, type P } from '../byPlan';
import { STORBYER } from './storby';
import { type Drakt, type Oppskrift, OPPSKRIFTER } from './storbyer';

export interface Storplan extends Byplan {
    /** Hele kartet: venstre, topp, høyre, bunn. */
    felt: [number, number, number, number];
    /** Der husene får stå. Flere flater når byen ligger på begge sider av vann. */
    by: P[][];
    /** Veien skipene seiler inn, og veiene vognene kommer på: fra vest og fra øst. */
    innseiling: P[];
    /** Mangler når veien skal finnes i gatenettet. */
    veier?: [P[], P[]];
    /** Der varene bæres til. */
    havn: P;
    mur: P[];
    /** Byporten i muren. */
    port: P;
    /** Hvor stor kirken eller porten byen er kjent for, er her. */
    merkest: number;
    /** Merket er selve kirken som bygges, og vises bare på kartet. */
    merkeErKirke?: true;
    toTaarn: boolean;
    kuppel?: 'kirke' | 'moske';
    /** Må vognene fraktes over vannet på en flåte? */
    ferge?: true;
    /** Rådhuset har den høye veggen med hull i, som i Lübeck. */
    hoyVegg?: true;
    /** Krana er en byport, som i Danzig, eller en lang arm på en stolpe, som i Norge. */
    kran?: 'port' | 'vippe';
    drakt: Drakt;
    ung: Husstil;
    rik: Husstil[];
    /** Der det er tett skog. */
    skog?: (x: number, y: number) => boolean;
    /** Kyrne og sauene. Mangler når de skal finne seg et jorde selv. */
    dyr?: P[];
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
            [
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
        toTaarn: true,
        hoyVegg: true,
        drakt: 'tegl',
        ung: 'bindingsverk',
        rik: ['tegl', 'trappegavl'],
        skog: (x, y) => (x < 420 && y < 330) || y < -40 || x > 1840 || (x < 60 && y > 640),
        dyr: [
            [560, 60],
            [596, 74],
            [532, 84],
            [1590, 60],
            [1626, 82],
            [150, 760],
            [186, 776],
            [130, 796],
            [1240, 30],
        ],
    },
};

/** Fra enhetene i byPlan.ts til storbyens egne. Det samme tallet står i scripts/nettverk-storbyer.mts. */
export const K = 1.42;
const stor = (p: P): P => [p[0] * K, p[1] * K];
/** Veier og elver som ender nær kanten av kartet, fortsetter ut av det. */
function utAvKartet(p: P[]): P[] {
    const forleng = (a: P, b: P): P[] => {
        const kant = b[0] < 330 || b[0] > 1930 || b[1] < 10 || b[1] > 1150;
        const ute = b[0] < 0 || b[0] > 2220 || b[1] < -60 || b[1] > 1320;
        if (!kant || ute) return [];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [[b[0] + ((b[0] - a[0]) / l) * 1100, b[1] + ((b[1] - a[1]) / l) * 1100]];
    };
    const n = p.length;
    return [...forleng(p[1], p[0]), ...p, ...forleng(p[n - 2], p[n - 1])];
}
/** Sjøen fortsetter langt utenfor kartet, så ingen ser hvor den slutter. */
const helhavet = (p: P[]): P[] =>
    p.map(([x, y]) => [
        x < 40 ? x - 900 : x > 2210 ? x + 900 : x,
        y < -30 ? y - 900 : y > 1290 ? y + 900 : y,
    ]);
function fraOppskrift(id: string, o: Oppskrift): Storplan {
    const g = BYPLAN[id];
    const alle = (l: P[][]) => l.map((p) => p.map(stor));
    const kaier = g.kaier.map((k) =>
        k.b > k.h
            ? { ...k, x: k.x * K, y: k.y * K, b: k.b * K, h: 28 }
            : { ...k, x: k.x * K, y: k.y * K, b: 28, h: k.h * K }
    );
    /** Gatene stopper midt på kaia, ikke ute i vannet. */
    const tilKaia = (p: P[]) =>
        p.map(([x, y]): P => {
            for (const k of kaier) {
                const langsX = k.b > k.h;
                if (langsX && x > k.x && x < k.x + k.b && y > k.y - 20 && y < k.y + 70)
                    return [x, k.y + 12];
                if (!langsX && y > k.y && y < k.y + k.h && x > k.x - 20 && x < k.x + 70)
                    return [k.x + 12, y];
            }
            return [x, y];
        });
    const torg = stor(o.torg ?? g.torg);
    const { verk } = STORBYER[id];
    const [kai] = kaier;
    return {
        ...g,
        felt: [20 * K, -30 * K, 1560 * K, 920 * K],
        // Er merket selve kirken som bygges, glir bildet på kartet over i den
        merke: o.merkeErKirke ? verk.kirke! : stor(o.merke ?? g.merke),
        merkest: 0.95,
        tomter: STORBYER[id].tomter.map((t) => t.p),
        gater: [
            ...g.gater.map((x, i) => ({
                p: utAvKartet(tilKaia(x.p.map(stor))),
                b: i < 2 ? 24 : 21,
            })),
            ...alle(o.gater).map((p) => ({ p: tilKaia(p), b: 20 })),
        ],
        elver: g.elver?.map((e) => ({ p: utAvKartet(e.p.map(stor)), b: e.b * K })),
        sjo: g.sjo && alle(g.sjo).map(helhavet),
        land: g.land && alle(g.land).map(helhavet),
        broer: g.broer?.map((b) => ({ ...b, a: stor(b.a), b: stor(b.b), bred: b.bred * 0.95 })),
        kaier,
        skip: g.skip.map(stor),
        // Vognene stiller seg på rad ved torget
        vogner: [-66, 66, -132, 132].map((x): P => [torg[0] + x, torg[1] + 58]),
        torg,
        fri: undefined,
        by: alle(o.by),
        innseiling: (o.innseiling ?? []).map(stor),
        havn: kai && o.innseiling ? [kai.x + kai.b / 2, kai.y + kai.h / 2] : torg,
        mur: (o.verk.mur ? (o.mur ?? g.mur!) : []).map(stor),
        port: verk.mur ?? [0, 0],
        merkeErKirke: o.merkeErKirke,
        toTaarn: !!o.verk.kirke?.toTaarn,
        kuppel: o.verk.kirke?.kuppel,
        ...(o.ferge && {
            ferge: true as const,
            veier: [1, 2].map(() => o.ferge!.map(stor).reverse()) as [P[], P[]],
        }),
        hoyVegg: o.hoyVegg,
        kran: o.kran,
        drakt: o.drakt,
        ung: o.ung,
        rik: o.rik,
    };
}
/** Er dette ute på vannet? */
export const paaVann = (plan: Storplan, x: number, y: number) =>
    inneI(plan.sjo ?? [], x, y) && !inneI(plan.land ?? [], x, y);
/** Ligger punktet inne i en av flatene? */
export const inneI = (flater: P[][], x: number, y: number) =>
    flater.some((p) => {
        let inne = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const [[ax, ay], [bx, by]] = [p[i], p[j]];
            if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inne = !inne;
        }
        return inne;
    });
for (const [id, o] of Object.entries(OPPSKRIFTER)) STORPLAN[id] = fraOppskrift(id, o);
