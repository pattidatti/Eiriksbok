// Oppskriften på hver storby: hvor det er by, gatene, og de store byggverkene med historien sin.
// Alle punkter er i de samme enhetene som i byPlan.ts, der vannet, broene og kaiene står. Lübeck har sin egen plan.
// Tomtene velges av `npx tsx scripts/nettverk-storbyer.mts`, som skriver kart/storbyer.json. Kjør det når noe her endres.
import type { Husstil, P } from '../byPlan';
import { SOROPPSKRIFTER } from './sorbyer';
import type { Bydel, Verkslag } from './storby';

/** Fargene på de store byggverkene og muren: teglstein, gråstein, hvitkalket eller gul sandstein. */
export type Drakt = 'tegl' | 'stein' | 'hvit' | 'sand';
export interface Verktekst {
    navn: string;
    tekst: string;
    /** Navnet på hvert trinn, når det er et annet enn det vanlige. */
    trinn?: string[];
    /** Kirken har to tårn foran i stedet for ett. */
    toTaarn?: true;
    /** Kirken har kuppel, eller er en moské. */
    kuppel?: 'kirke' | 'moske';
    /** Omtrent her skal det stå. Skriptet finner nærmeste ledige plass. */
    ved?: P;
}
export interface Oppskrift {
    /** Der husene får stå. Flere flater når byen ligger på begge sider av vann. */
    by: P[][];
    /** Gatene som kommer i tillegg til dem i byPlan.ts. */
    gater: P[][];
    /** Bydelen til hver tomt, i den rekkefølgen de åpner. `m` er utenfor byen, `h` havna, `t` torget, `s` håndverkerne, `k` kirken. */
    tomter: string;
    aapner: [number, number, number, number];
    /** Der tomtene utenfor byen helst skal ligge. */
    ute?: P[];
    verk: Partial<Record<Verkslag, Verktekst>>;
    drakt: Drakt;
    hoyVegg?: true;
    kran?: 'port' | 'vippe';
    /** Husene i en ung by, og husene som kommer når byen blir rik. */
    ung: Husstil;
    rik: Husstil[];
    torg?: P;
    merke?: P;
    /** Merket til byen er selve kirken som bygges, så inne i byen vises bare byggverket. */
    merkeErKirke?: true;
    mur?: P[];
    port?: P;
    /** Veien skipene seiler inn. Mangler i byer uten havn. */
    innseiling?: P[];
    /** Veien vognene kommer når de må fraktes over vannet på en flåte det siste stykket. */
    ferge?: P[];
}
export const DELTEGN: Record<string, Bydel> = {
    m: 'markene',
    h: 'havna',
    t: 'torget',
    s: 'handverk',
    k: 'kirken',
};

export const OPPSKRIFTER: Record<string, Oppskrift> = {
    ...SOROPPSKRIFTER,
    luneburg: {
        by: [
            [
                [418, 330],
                [492, 208],
                [665, 150],
                [830, 138],
                [1000, 150],
                [1160, 208],
                [1240, 330],
                [1250, 535],
                [1180, 670],
                [1000, 735],
                [830, 746],
                [660, 735],
                [484, 670],
                [408, 535],
            ],
        ],
        gater: [
            [
                [500, 305],
                [690, 300],
                [970, 300],
                [1150, 305],
            ],
            [
                [470, 580],
                [690, 600],
                [970, 600],
                [1190, 580],
            ],
            [
                [560, 245],
                [548, 440],
                [560, 650],
            ],
            [
                [830, 200],
                [830, 302],
            ],
        ],
        tomter: 'smt sk msm tk',
        aapner: [3, 5, 8, 10],
        torg: [830, 520],
        merke: [830, 418],
        verk: {
            raadhus: {
                navn: 'Rådhuset',
                tekst: 'Saltet gjorde Lüneburg rik. Rådhuset ble bygd ut i flere hundre år, og det står der fortsatt.',
                trinn: ['Rådssalen', 'Tårnet med klokkene'],
            },
            hospital: {
                navn: 'Hospitalet',
                tekst: 'Arbeidet i den varme salthytta var hardt. Her kunne gamle og syke få hjelp.',
            },
            kirke: {
                navn: 'Johanneskirken',
                tekst: 'Tårnet er 108 meter høyt og heller mer enn to meter. Det er ikke lett å bygge så høyt.',
                trinn: ['Koret', 'Kirkerommet', 'Det skjeve tårnet'],
            },
            mur: {
                navn: 'Bymuren',
                tekst: 'Vogner med salt kjørte ut gjennom porten dag etter dag, på vei til Lübeck.',
            },
        },
        drakt: 'tegl',
        ung: 'bindingsverk',
        rik: ['tegl', 'trappegavl'],
        port: [660, 760],
    },
    skanor: {
        by: [
            [
                [400, 180],
                [620, 112],
                [900, 150],
                [1130, 185],
                [1200, 270],
                [1080, 420],
                [900, 510],
                [760, 610],
                [600, 645],
                [450, 560],
                [385, 380],
            ],
        ],
        gater: [
            [
                [690, 510],
                [860, 450],
                [1010, 370],
                [1040, 332],
            ],
            [
                [470, 336],
                [480, 460],
                [690, 510],
            ],
            [
                [800, 180],
                [820, 335],
                [860, 450],
            ],
            [
                [1000, 200],
                [1010, 332],
            ],
        ],
        tomter: 'hhst hm hs',
        aapner: [4, 6, 7, 8],
        verk: {
            raadhus: {
                navn: 'Fogdehuset',
                tekst: 'Fogden var kongens mann på markedet. Han passet på ro og orden og krevde inn skatten.',
                trinn: ['Huset', 'Retten'],
            },
            kirke: {
                navn: 'St. Olofs kirke',
                tekst: 'Kirken fikk navn etter Olav den hellige. Hver høst kom tusenvis av fiskere og kjøpmenn hit.',
                trinn: ['Koret', 'Kirkerommet', 'Tårnet'],
            },
        },
        drakt: 'tegl',
        ung: 'telt',
        rik: ['telt', 'bindingsverk'],
        innseiling: [
            [1760, 520],
            [1500, 560],
            [1300, 620],
            [1100, 690],
        ],
    },
    hamburg: {
        by: [
            [
                [430, 250],
                [600, 132],
                [790, 140],
                [890, 262],
                [1050, 270],
                [1190, 215],
                [1310, 330],
                [1325, 640],
                [1250, 688],
                [420, 680],
                [392, 440],
            ],
        ],
        gater: [
            [
                [500, 250],
                [470, 192],
                [380, 40],
            ],
            [
                [490, 330],
                [668, 330],
                [890, 330],
            ],
            [
                [470, 590],
                [668, 590],
                [908, 660],
                [1026, 660],
                [1250, 640],
            ],
            [
                [500, 250],
                [510, 454],
                [500, 640],
            ],
            [
                [820, 250],
                [830, 452],
                [830, 640],
            ],
            [
                [1100, 300],
                [1110, 465],
                [1110, 654],
            ],
            [
                [1230, 310],
                [1235, 476],
                [1230, 640],
            ],
            [
                [1100, 350],
                [1230, 350],
            ],
        ],
        tomter: 'mhst msht skm hsk',
        aapner: [4, 8, 11, 14],
        torg: [668, 392],
        verk: {
            raadhus: {
                navn: 'Rådhuset',
                tekst: 'Hamburg og Lübeck lovet å hjelpe hverandre mot røvere. Slike avtaler ble starten på Hansaen.',
            },
            kran: {
                navn: 'Havnekrana',
                tekst: 'Inne i krana går menn i et stort hjul. Slik løfter de tunge tønner med øl opp i skipet.',
            },
            hospital: {
                navn: 'Hospitalet',
                tekst: 'Hospitalet tok imot syke, gamle og folk på reise. Rike borgere betalte for maten.',
            },
            kirke: {
                navn: 'Petrikirken',
                tekst: 'Dette er en av de eldste kirkene i Hamburg. Dørhåndtaket er et løvehode fra 1342.',
                trinn: ['Koret', 'Kirkerommet', 'Tårnet'],
            },
            mur: {
                navn: 'Bymuren',
                tekst: 'Alle som kjører inn gjennom porten, må betale. Om natta er porten stengt.',
            },
        },
        drakt: 'tegl',
        ung: 'bindingsverk',
        rik: ['bindingsverk', 'tegl', 'trappegavl'],
        mur: [
            [396, 690],
            [368, 440],
            [412, 232],
            [590, 110],
            [778, 98],
        ],
        port: [470, 192],
        innseiling: [
            [-260, 900],
            [60, 830],
            [300, 790],
        ],
    },
    stralsund: {
        by: [
            [
                [430, 290],
                [620, 268],
                [1190, 268],
                [1285, 330],
                [1280, 545],
                [1190, 590],
                [1170, 750],
                [760, 780],
                [480, 750],
                [470, 640],
                [440, 560],
                [396, 480],
            ],
        ],
        gater: [
            [
                [480, 350],
                [694, 345],
                [960, 345],
                [1190, 350],
            ],
            [
                [830, 285],
                [830, 453],
                [830, 645],
            ],
            [
                [1110, 300],
                [1120, 451],
                [1105, 645],
                [960, 642],
            ],
            [
                [540, 700],
                [694, 725],
                [960, 730],
                [1100, 700],
                [1105, 645],
            ],
            [
                [530, 454],
                [545, 560],
                [694, 560],
            ],
        ],
        tomter: 'mhst mhs hkm tsk',
        aapner: [4, 7, 10, 13],
        verk: {
            raadhus: {
                navn: 'Rådhuset',
                tekst: 'Veggen foran er mye høyere enn huset bak. Byen ville vise at den var like rik som Lübeck.',
                trinn: ['Rådssalen', 'Den høye veggen'],
            },
            kran: {
                navn: 'Havnekrana',
                tekst: 'Inne i krana går menn i et stort hjul, og tønnene løftes rett opp av skipet.',
            },
            hospital: {
                navn: 'Hospitalet',
                tekst: 'Heilgeist-hospitalet lå nede ved havna. Der bodde gamle og syke som ikke hadde andre.',
            },
            kirke: {
                navn: 'Nikolaikirken',
                toTaarn: true,
                tekst: 'Sankt Nikolai passet på sjøfolk. Kirken står vegg i vegg med rådhuset.',
            },
            mur: {
                navn: 'Bymuren',
                tekst: 'Med vann på nesten alle kanter og en mur rundt byen var Stralsund vanskelig å ta.',
            },
        },
        hoyVegg: true,
        drakt: 'tegl',
        ung: 'bindingsverk',
        rik: ['tegl', 'trappegavl'],
        mur: [
            [392, 268],
            [372, 480],
            [458, 640],
            [462, 770],
            [760, 806],
            [1186, 776],
            [1212, 610],
            [1306, 556],
            [1312, 280],
        ],
        port: [694, 798],
        innseiling: [
            [1800, 60],
            [1500, 130],
            [1300, 190],
        ],
    },
    kobenhavn: {
        by: [
            [
                [400, 220],
                [560, 142],
                [900, 132],
                [1130, 150],
                [1165, 240],
                [1120, 400],
                [1095, 520],
                [980, 655],
                [640, 670],
                [430, 690],
                [384, 500],
            ],
        ],
        gater: [
            [
                [642, 230],
                [645, 110],
                [640, -30],
            ],
            [
                [490, 300],
                [642, 300],
                [888, 300],
                [1100, 290],
            ],
            [
                [480, 575],
                [642, 575],
                [888, 575],
                [1040, 565],
            ],
            [
                [765, 230],
                [765, 438],
                [765, 640],
            ],
            [
                [510, 240],
                [515, 438],
                [500, 640],
            ],
            [
                [1010, 220],
                [1010, 438],
                [1000, 566],
            ],
        ],
        tomter: 'mhst mhs smk hsk',
        aapner: [4, 7, 10, 13],
        verk: {
            hospital: {
                navn: 'Helligåndshuset',
                tekst: 'Huset tok imot syke og fattige fra slutten av 1200-tallet. En del av det står i København i dag.',
            },
            kran: {
                navn: 'Havnekrana',
                tekst: 'København betyr «kjøpmennenes havn». Med ei kran går det fort å tømme skipene.',
            },
            kirke: {
                navn: 'Vår Frue kirke',
                tekst: 'I denne kirken ble mange av de danske kongene kronet og gift.',
                trinn: ['Koret', 'Kirkerommet', 'Tårnet'],
            },
            mur: {
                navn: 'Bymuren',
                tekst: 'Hansaen angrep København flere ganger. Da var det godt å ha en mur.',
            },
        },
        drakt: 'tegl',
        ung: 'bindingsverk',
        rik: ['bindingsverk', 'tegl'],
        mur: [
            [392, 716],
            [360, 480],
            [380, 214],
            [548, 118],
            [900, 106],
            [1150, 126],
        ],
        port: [700, 112],
        innseiling: [
            [1750, 300],
            [1560, 520],
            [1440, 700],
            [1200, 770],
        ],
    },
    danzig: {
        by: [
            [
                [400, 230],
                [560, 152],
                [820, 132],
                [1040, 170],
                [1082, 300],
                [1082, 680],
                [900, 706],
                [560, 706],
                [402, 640],
            ],
        ],
        gater: [
            [
                [612, 640],
                [612, 736],
                [612, 900],
            ],
            [
                [480, 250],
                [490, 438],
                [480, 640],
            ],
            [
                [975, 230],
                [980, 438],
                [975, 670],
            ],
            [
                [440, 305],
                [735, 300],
                [1060, 300],
            ],
            [
                [440, 565],
                [735, 560],
                [1060, 560],
            ],
        ],
        tomter: 'mhst mshm tsk mhs',
        aapner: [4, 8, 11, 14],
        torg: [735, 438],
        verk: {
            raadhus: {
                navn: 'Rådhuset',
                tekst: 'Rådhuset har et av de høyeste tårnene i byen, så alle ser hvem som bestemmer.',
                trinn: ['Rådssalen', 'Klokketårnet'],
            },
            kran: {
                navn: 'Den store krana',
                tekst: 'Krana var også en byport. Den ble en av de største i Europa og kunne løfte master på skipene.',
            },
            hospital: {
                navn: 'Hospitalet',
                tekst: 'Hospitalet fikk penger fra kjøpmenn som tjente godt på korn.',
            },
            kirke: {
                navn: 'Mariakirken',
                tekst: 'Arbeidet begynte i 1343 og tok nesten 160 år. Det er en av de største teglkirkene i verden.',
                trinn: ['Koret', 'Kirkerommet', 'Tårnet'],
            },
            mur: {
                navn: 'Bymuren',
                tekst: 'Bøndene kjører kornet inn gjennom porten. Alle vogner må betale.',
            },
        },
        kran: 'port',
        drakt: 'tegl',
        ung: 'bindingsverk',
        rik: ['korn', 'trappegavl', 'tegl'],
        mur: [
            [1064, 128],
            [820, 100],
            [548, 118],
            [374, 210],
            [356, 440],
            [376, 660],
            [540, 736],
            [900, 740],
            [1066, 730],
        ],
        port: [612, 736],
        innseiling: [
            [1190, -260],
            [1215, -60],
            [1232, 140],
        ],
    },
    stockholm: {
        by: [
            [
                [605, 250],
                [705, 148],
                [830, 122],
                [955, 148],
                [1030, 230],
                [1054, 370],
                [1028, 495],
                [975, 615],
                [850, 662],
                [700, 672],
                [625, 615],
                [605, 480],
                [595, 350],
            ],
            [
                [1100, 590],
                [1155, 450],
                [1150, 340],
                [1190, 300],
                [1305, 305],
                [1338, 385],
                [1326, 500],
                [1336, 625],
                [1265, 680],
                [1130, 670],
            ],
        ],
        gater: [
            [
                [690, 240],
                [690, 350],
                [690, 480],
            ],
            [
                [690, 240],
                [830, 250],
                [960, 245],
                [980, 360],
                [980, 475],
                [940, 600],
                [830, 645],
                [690, 640],
            ],
            [
                [452, 498],
                [440, 640],
            ],
            [
                [1250, 340],
                [1240, 480],
                [1230, 640],
            ],
        ],
        tomter: 'mmst hs mk h',
        aapner: [4, 6, 8, 9],
        torg: [830, 420],
        ute: [
            [380, 600],
            [470, 640],
            [400, 510],
            [500, 560],
        ],
        verk: {
            raadhus: {
                navn: 'Rådhuset',
                tekst: 'Rådhuset lå ved Stortorget, midt på den lille øya. Mange av borgerne i byen var tyske.',
            },
            hospital: {
                navn: 'Helgeandshuset',
                tekst: 'Huset for syke og fattige sto på en liten holme. Holmen heter fortsatt Helgeandsholmen.',
            },
            kran: {
                navn: 'Havnekrana',
                tekst: 'Jern er noe av det tyngste som finnes. Uten kran må det bæres om bord.',
            },
            kirke: {
                navn: 'Storkyrkan',
                tekst: 'Kirken ligger rett ved slottet. Her har svenske konger blitt kronet og gift.',
                trinn: ['Koret', 'Kirkerommet', 'Tårnet'],
            },
        },
        drakt: 'tegl',
        ung: 'tommer',
        rik: ['rodt', 'trappegavl'],
        innseiling: [
            [1760, 420],
            [1560, 560],
            [1460, 760],
            [1250, 790],
        ],
    },
    visby: {
        by: [
            [
                [432, 615],
                [428, 420],
                [444, 262],
                [572, 154],
                [780, 130],
                [1000, 136],
                [1190, 174],
                [1260, 320],
                [1258, 565],
                [1140, 640],
                [980, 664],
                [800, 676],
                [610, 650],
                [480, 588],
            ],
        ],
        gater: [
            [
                [695, 245],
                [740, 180],
                [776, 106],
                [790, -30],
            ],
            [
                [540, 240],
                [695, 245],
                [880, 240],
                [980, 300],
            ],
            [
                [560, 366],
                [560, 540],
                [695, 555],
            ],
            [
                [830, 241],
                [830, 364],
                [830, 520],
                [935, 550],
            ],
            [
                [1080, 303],
                [1090, 470],
                [964, 500],
            ],
            [
                [1180, 304],
                [1186, 500],
                [1090, 470],
            ],
            [
                [935, 550],
                [1100, 600],
                [1186, 500],
            ],
        ],
        tomter: 'mhst mhs smk hsk',
        aapner: [4, 7, 10, 13],
        verk: {
            raadhus: {
                navn: 'Rådhuset',
                tekst: 'I rådet satt det både tyske og gotlandske kjøpmenn. Loven fantes på begge språk.',
            },
            hospital: {
                navn: 'St. Görans hospital',
                tekst: 'Her bodde folk med spedalskhet, en farlig hudsykdom. Derfor lå huset utenfor muren.',
                ved: [330, 250],
            },
            kran: {
                navn: 'Havnekrana',
                tekst: 'Inne i krana går menn i et stort hjul, og varene løftes rett opp av skipet.',
            },
            kirke: {
                navn: 'Mariakirken',
                toTaarn: true,
                tekst: 'Tyske kjøpmenn betalte for kirken. Oppe under taket hadde de lager for varene sine.',
                trinn: ['Koret', 'Kirkerommet', 'Tårnene'],
            },
            mur: {
                navn: 'Ringmuren',
                tekst: 'Muren er over tre kilometer lang, og det meste av den står fortsatt.',
                trinn: ['Pæler og voll', 'Mur av kalkstein', 'Den store porten'],
            },
        },
        drakt: 'stein',
        ung: 'tommer',
        rik: ['stein', 'trappegavl'],
        port: [780, 106],
        innseiling: [
            [-250, 860],
            [80, 820],
            [360, 780],
        ],
    },
    bergen: {
        by: [
            [
                [380, 300],
                [560, 244],
                [900, 238],
                [1150, 252],
                [1205, 330],
                [1190, 510],
                [1150, 602],
                [430, 602],
                [345, 550],
                [330, 420],
            ],
        ],
        gater: [
            [
                [420, 335],
                [675, 330],
                [935, 330],
                [1160, 335],
            ],
            [
                [390, 535],
                [675, 535],
                [935, 535],
                [1170, 530],
            ],
            [
                [505, 334],
                [505, 536],
            ],
            [
                [805, 330],
                [805, 536],
            ],
            [
                [1070, 334],
                [1070, 533],
            ],
            [
                [340, 435],
                [150, 420],
                [-60, 380],
            ],
        ],
        tomter: 'hhst mhs khm sk',
        aapner: [4, 7, 10, 12],
        verk: {
            hospital: {
                navn: 'St. Jørgens hospital',
                tekst: 'Her bodde folk med spedalskhet, en farlig hudsykdom. I dag er stedet et museum.',
            },
            kran: {
                navn: 'Vippekrana',
                tekst: 'På Bryggen sto det kraner med en lang arm. To mann kunne vippe tunge bunter med tørrfisk.',
                trinn: ['Den første armen', 'Flere armer'],
            },
            kirke: {
                navn: 'Mariakirken',
                toTaarn: true,
                tekst: 'Mariakirken er den eldste bygningen i Bergen. De tyske kjøpmennene fikk den som sin egen kirke.',
                trinn: ['Koret', 'Kirkerommet', 'De to tårnene'],
            },
        },
        kran: 'vippe',
        drakt: 'stein',
        ung: 'tommer',
        rik: ['bryggen'],
        innseiling: [
            [-260, 800],
            [60, 790],
            [380, 760],
        ],
    },
    brugge: {
        by: [
            [
                [424, 250],
                [600, 134],
                [900, 114],
                [1140, 144],
                [1250, 260],
                [1280, 490],
                [1250, 670],
                [480, 684],
                [402, 560],
                [386, 400],
            ],
        ],
        gater: [
            [
                [740, 255],
                [740, 100],
                [740, -30],
            ],
            [
                [520, 240],
                [520, 398],
            ],
            [
                [520, 260],
                [680, 260],
                [820, 250],
                [900, 260],
            ],
            [
                [820, 250],
                [820, 396],
            ],
            [
                [1030, 230],
                [1030, 397],
            ],
            [
                [1030, 260],
                [1190, 260],
                [1190, 396],
            ],
            [
                [500, 500],
                [500, 640],
                [630, 640],
            ],
            [
                [740, 570],
                [960, 570],
                [1160, 570],
                [1160, 670],
            ],
            [
                [830, 570],
                [830, 670],
            ],
        ],
        tomter: 'hsts mhst khs mhk',
        aapner: [4, 8, 11, 14],
        torg: [860, 330],
        merke: [742, 366],
        verk: {
            hospital: {
                navn: 'St. Jans hospital',
                tekst: 'Hospitalet er over 800 år gammelt. Munker og nonner stelte de syke i en stor sal.',
            },
            kran: {
                navn: 'Den store krana',
                tekst: 'Folk kom langveisfra for å se krana i Brugge. På toppen satt en figur av en trane.',
            },
            kirke: {
                navn: 'Vår Frue kirke',
                tekst: 'Tårnet er av teglstein og over 110 meter høyt. Det er blant de høyeste i verden av sitt slag.',
                trinn: ['Koret', 'Kirkerommet', 'Tårnet'],
            },
            mur: {
                navn: 'Byportene',
                tekst: 'Vindmøller sto på vollene rundt byen, og fire av de gamle portene finnes ennå.',
                trinn: ['Voll og grav', 'Mur av teglstein', 'Den store porten'],
            },
        },
        drakt: 'tegl',
        ung: 'bindingsverk',
        rik: ['trappegavl', 'tegl'],
        mur: [
            [398, 700],
            [368, 520],
            [360, 400],
            [404, 236],
            [590, 110],
            [900, 88],
            [1160, 120],
            [1282, 250],
            [1310, 420],
        ],
        port: [740, 100],
        innseiling: [
            [1800, 960],
            [1500, 860],
            [1300, 800],
        ],
    },
    london: {
        by: [
            [
                [440, 182],
                [700, 134],
                [1000, 134],
                [1175, 184],
                [1235, 300],
                [1240, 420],
                [1195, 560],
                [1160, 636],
                [470, 636],
                [446, 520],
                [434, 300],
            ],
        ],
        gater: [
            [
                [490, 290],
                [678, 285],
                [922, 285],
                [1170, 290],
            ],
            [
                [480, 515],
                [678, 515],
                [922, 515],
                [1160, 515],
            ],
            [
                [555, 200],
                [560, 390],
                [555, 610],
            ],
            [
                [800, -60],
                [800, 200],
                [800, 393],
                [800, 620],
            ],
            [
                [1050, 210],
                [1050, 393],
                [1050, 600],
            ],
        ],
        tomter: 'mhst mhst smk hsk',
        aapner: [4, 8, 11, 14],
        torg: [678, 455],
        verk: {
            hospital: {
                navn: 'St. Bartholomews hospital',
                tekst: 'Hospitalet ble startet i 1123. Det er fortsatt et sykehus i dag, over 900 år senere.',
            },
            kran: {
                navn: 'Krana ved Stalhof',
                tekst: 'Hansaens gård i London het Stalhof. Den lå rett ved elva og hadde sin egen kai.',
            },
            kirke: {
                navn: 'St. Pauls-katedralen',
                tekst: 'Dette var en av de lengste kirkene i Europa. Den brant ned i 1666, og en ny ble bygd.',
                trinn: ['Koret', 'Kirkerommet', 'Det høye spiret'],
            },
            mur: {
                navn: 'Bishopsgate',
                tekst: 'Romerne bygde muren. Hansaen fikk rettigheter i byen mot å holde denne porten i stand.',
                trinn: ['Nye pæler', 'Muren blir hel igjen', 'Den store porten'],
            },
        },
        drakt: 'stein',
        ung: 'bindingsverk',
        rik: ['bindingsverk', 'trappegavl'],
        mur: [
            [414, 640],
            [404, 400],
            [414, 164],
            [580, 112],
            [800, 98],
            [1040, 106],
            [1200, 156],
            [1268, 300],
            [1276, 470],
        ],
        port: [800, 98],
        innseiling: [
            [1850, 700],
            [1600, 730],
            [1380, 760],
        ],
    },
    riga: {
        by: [
            [
                [424, 676],
                [408, 480],
                [428, 266],
                [538, 168],
                [745, 132],
                [1000, 146],
                [1140, 200],
                [1176, 330],
                [1170, 520],
                [1186, 682],
            ],
        ],
        gater: [
            [
                [672, 200],
                [672, 116],
                [672, -30],
            ],
            [
                [470, 335],
                [672, 330],
                [938, 330],
                [1140, 335],
            ],
            [
                [470, 575],
                [672, 570],
                [938, 570],
                [1140, 570],
            ],
            [
                [545, 230],
                [550, 451],
                [545, 650],
            ],
            [
                [1060, 230],
                [1064, 447],
                [1060, 650],
            ],
        ],
        tomter: 'mhst mhs mts khm',
        aapner: [4, 7, 10, 13],
        torg: [672, 392],
        verk: {
            raadhus: {
                navn: 'Rådhuset',
                tekst: 'Rådhuset lå midt i byen, ved torget. Rett ved siden av holdt unge kjøpmenn til.',
            },
            kran: {
                navn: 'Havnekrana',
                tekst: 'Tømmer og lin kommer flytende nedover elva Daugava. Krana løfter det om bord i skipene.',
            },
            hospital: {
                navn: 'Hospitalet',
                tekst: 'Rike kjøpmenn ga penger til hospitalet, der gamle og syke fikk seng og mat.',
            },
            kirke: {
                navn: 'Domkirken',
                tekst: 'Biskop Albert startet arbeidet i 1211. Kirken er en av de største ved Østersjøen.',
                trinn: ['Koret', 'Kirkerommet', 'Tårnet'],
            },
            mur: {
                navn: 'Bymuren',
                tekst: 'Muren hadde mange tårn. Ett av dem står ennå og heter Krutttårnet.',
            },
        },
        drakt: 'tegl',
        ung: 'tommer',
        rik: ['tegl', 'trappegavl'],
        port: [672, 116],
        innseiling: [
            [-260, 860],
            [80, 830],
            [360, 800],
        ],
    },
    reval: {
        by: [
            [
                [428, 288],
                [900, 268],
                [1240, 280],
                [1350, 300],
                [1338, 545],
                [1198, 672],
                [1000, 722],
                [765, 728],
                [540, 698],
                [434, 608],
                [414, 430],
            ],
        ],
        gater: [
            [
                [610, 300],
                [610, 472],
            ],
            [
                [610, 350],
                [895, 352],
                [1150, 350],
                [1290, 350],
            ],
            [
                [1020, 351],
                [1016, 460],
            ],
            [
                [1150, 300],
                [1156, 458],
                [1146, 640],
                [988, 650],
            ],
            [
                [540, 575],
                [742, 575],
                [988, 570],
                [1250, 555],
            ],
            [
                [865, 462],
                [865, 690],
            ],
            [
                [540, 474],
                [540, 640],
                [742, 650],
            ],
        ],
        tomter: 'mhst mhs smt khm',
        aapner: [4, 7, 10, 13],
        verk: {
            raadhus: {
                navn: 'Rådhuset',
                tekst: 'Rådhuset i Reval ble ferdig i 1404 og står der fortsatt. I dag heter byen Tallinn.',
                trinn: ['Rådssalen', 'Det tynne tårnet'],
            },
            kran: {
                navn: 'Havnekrana',
                tekst: 'Alt saltet som skal til Russland, går over kaia her. Det er mange tunge sekker.',
            },
            hospital: {
                navn: 'Helligåndshospitalet',
                tekst: 'Ved siden av lå en liten kirke for dem som bodde der. Den står ennå, med en gammel klokke.',
            },
            kirke: {
                navn: 'Olaikirken',
                tekst: 'Kirken har navn etter Olav den hellige. Spiret ble så høyt at sjøfolk brukte det som merke.',
                trinn: ['Koret', 'Kirkerommet', 'Spiret'],
            },
            mur: {
                navn: 'Bymuren',
                tekst: 'Over tjue av tårnene i muren står fortsatt. Ett av dem heter Tykke Margareta.',
                trinn: ['Pæler og voll', 'Mur av kalkstein', 'Den store porten'],
            },
        },
        drakt: 'stein',
        ung: 'tommer',
        rik: ['stein', 'trappegavl'],
        port: [742, 754],
        innseiling: [
            [1800, 40],
            [1500, 110],
            [1300, 170],
        ],
    },
    novgorod: {
        by: [
            [
                [868, 250],
                [960, 184],
                [1150, 174],
                [1310, 250],
                [1346, 420],
                [1320, 615],
                [1200, 685],
                [880, 695],
                [866, 480],
            ],
            [
                [392, 252],
                [636, 262],
                [652, 440],
                [648, 640],
                [440, 675],
                [364, 560],
                [352, 380],
            ],
        ],
        gater: [
            [
                [410, 260],
                [470, 110],
                [470, -30],
            ],
            [
                [900, 305],
                [1085, 300],
                [1290, 305],
            ],
            [
                [900, 575],
                [1085, 570],
                [1290, 570],
            ],
            [
                [960, 303],
                [960, 446],
                [960, 660],
            ],
            [
                [400, 340],
                [636, 340],
            ],
            [
                [410, 565],
                [636, 565],
            ],
            [
                [540, 340],
                [540, 448],
                [540, 640],
            ],
        ],
        tomter: 'mhst mst khs mk',
        aapner: [4, 7, 10, 12],
        verk: {
            kran: {
                navn: 'Kaia ved Volkhov',
                tekst: 'Varene kom i små båter oppover elva Volkhov. Tunge stokker av voks måtte løftes i land.',
                trinn: ['Vinsjen', 'To vinsjer'],
            },
            kirke: {
                navn: 'Peterskirken',
                tekst: 'De tyske kjøpmennene bodde i Peterhof. De dyreste varene låste de inn i kirken.',
                trinn: ['Steinkirken', 'Lageret under taket', 'Tårnet'],
                ved: [1150, 500],
            },
            mur: {
                navn: 'Borgmuren',
                tekst: 'Borgen i Novgorod heter Detinets. På 1300-tallet fikk den nye murer av stein.',
                trinn: ['Pæler og voll', 'Mur av stein', 'Den store porten'],
            },
        },
        drakt: 'hvit',
        ung: 'tommer',
        rik: ['tommer'],
        mur: [
            [366, 300],
            [366, 200],
            [410, 124],
            [530, 100],
            [630, 128],
            [664, 210],
            [664, 300],
        ],
        port: [470, 110],
        innseiling: [
            [742, -260],
            [742, -60],
            [748, 100],
        ],
    },
    oslo: {
        by: [
            [
                [424, 330],
                [560, 234],
                [900, 194],
                [1200, 214],
                [1330, 300],
                [1340, 520],
                [1290, 632],
                [1195, 662],
                [620, 668],
                [575, 540],
                [430, 515],
            ],
        ],
        gater: [
            [
                [480, 330],
                [715, 325],
                [965, 325],
                [1290, 335],
            ],
            [
                [840, 240],
                [840, 434],
            ],
            [
                [1100, 250],
                [1100, 434],
                [1095, 650],
            ],
            [
                [624, 555],
                [886, 560],
                [1095, 555],
                [1290, 545],
            ],
            [
                [1220, 333],
                [1230, 434],
                [1230, 550],
            ],
        ],
        tomter: 'mhst mhs mks hm',
        aapner: [4, 7, 10, 12],
        verk: {
            raadhus: {
                navn: 'Rådstua',
                tekst: 'I rådstua møttes rådmennene som styrte byen. Kongen bodde også i Oslo i denne tida.',
                trinn: ['Møtesalen', 'Kjelleren'],
            },
            hospital: {
                navn: 'St. Laurentius hospital',
                tekst: 'Her fikk syke og gamle et sted å bo. Slike hus var ofte de eneste sykehusene i byen.',
            },
            kran: {
                navn: 'Havnekrana',
                tekst: 'Oslo selger mye tømmer. Med ei kran går det fortere å løfte stokkene om bord.',
            },
            kirke: {
                navn: 'Hallvardskatedralen',
                tekst: 'Kirken har navn etter St. Hallvard, som er i byvåpenet til Oslo. I dag er bare grunnmuren igjen.',
                trinn: ['Koret', 'Kirkerommet', 'Tårnet'],
            },
        },
        drakt: 'stein',
        ung: 'tommer',
        rik: ['tommer', 'bryggen'],
        innseiling: [
            [640, 1300],
            [600, 1060],
            [560, 880],
        ],
    },
    trondheim: {
        by: [
            [
                [434, 268],
                [900, 250],
                [1160, 258],
                [1182, 400],
                [1178, 540],
                [1100, 625],
                [950, 700],
                [700, 730],
                [510, 695],
                [400, 690],
                [376, 480],
            ],
        ],
        gater: [
            [
                [470, 335],
                [665, 330],
                [915, 330],
                [1140, 335],
            ],
            [
                [430, 530],
                [665, 530],
                [915, 530],
                [1130, 520],
            ],
            [
                [540, 332],
                [540, 530],
            ],
            [
                [790, 280],
                [790, 425],
                [790, 530],
            ],
            [
                [1040, 290],
                [1040, 424],
                [1040, 524],
            ],
        ],
        tomter: 'mhst mhs mkh sk',
        aapner: [4, 7, 10, 12],
        verk: {
            hospital: {
                navn: 'Trondhjems Hospital',
                tekst: 'Hospitalet ble startet i 1277. I dag er det sykehjem, og det har holdt på hele tida.',
            },
            kran: {
                navn: 'Vippekrana',
                tekst: 'Ei lang arm av tre løfter tørrfisken fra båtene. To mann klarer det alene.',
                trinn: ['Den første armen', 'Flere armer'],
            },
            kirke: {
                navn: 'Nidarosdomen',
                toTaarn: true,
                tekst: 'Kirken er bygd over graven til Olav den hellige. Den brant i 1328 og måtte bygges opp igjen.',
                trinn: ['Koret', 'Kirkerommet', 'Tårnene'],
                ved: [560, 640],
            },
        },
        kran: 'vippe',
        drakt: 'stein',
        merkeErKirke: true,
        ung: 'tommer',
        rik: ['bryggen'],
        innseiling: [
            [1800, 40],
            [1500, 90],
            [1300, 150],
        ],
    },
    boston: {
        by: [
            [
                [834, 250],
                [930, 134],
                [1080, 144],
                [1290, 204],
                [1346, 330],
                [1336, 600],
                [1250, 690],
                [850, 700],
                [836, 480],
            ],
            [
                [404, 300],
                [560, 274],
                [620, 292],
                [626, 600],
                [590, 630],
                [424, 625],
                [386, 450],
            ],
        ],
        gater: [
            [
                [870, 305],
                [1070, 300],
                [1280, 305],
            ],
            [
                [870, 580],
                [1070, 575],
                [1280, 580],
            ],
            [
                [945, 303],
                [945, 448],
                [945, 670],
            ],
            [
                [500, 320],
                [500, 449],
                [500, 600],
            ],
        ],
        tomter: 'mhst mhs smk hm',
        aapner: [4, 7, 10, 12],
        verk: {
            raadhus: {
                navn: 'Gildehallen',
                tekst: 'Et gilde var en klubb for kjøpmenn. De spiste sammen, hjalp hverandre og styrte handelen.',
                trinn: ['Festsalen', 'Kjøkkenet og kjelleren'],
            },
            kran: {
                navn: 'Ullkrana',
                tekst: 'En sekk med ull kunne veie over 150 kilo. Uten kran må fire mann bære den.',
            },
            kirke: {
                navn: 'St. Botolphs kirke',
                tekst: 'Arbeidet begynte i 1309. Tårnet er 83 meter høyt og synes langt ute på havet.',
                trinn: ['Koret', 'Kirkerommet', 'Tårnet'],
            },
        },
        drakt: 'stein',
        ung: 'bindingsverk',
        rik: ['bindingsverk', 'tegl'],
        innseiling: [
            [760, 1200],
            [740, 1000],
            [706, 860],
        ],
    },
    koln: {
        by: [
            [
                [1064, 144],
                [800, 124],
                [572, 138],
                [424, 202],
                [372, 335],
                [368, 515],
                [414, 636],
                [532, 710],
                [780, 742],
                [1064, 736],
            ],
        ],
        gater: [
            [
                [592, 690],
                [592, 752],
                [592, 910],
            ],
            [
                [430, 325],
                [592, 320],
                [838, 320],
                [1060, 325],
            ],
            [
                [430, 575],
                [592, 570],
                [838, 570],
                [1060, 575],
            ],
            [
                [480, 230],
                [480, 444],
                [480, 650],
            ],
            [
                [715, 240],
                [715, 443],
                [715, 690],
            ],
            [
                [960, 220],
                [960, 442],
                [960, 660],
            ],
        ],
        tomter: 'mhst msht skm hsk',
        aapner: [4, 8, 11, 14],
        verk: {
            raadhus: {
                navn: 'Rådhuset',
                tekst: 'Köln hadde et av de første rådhusene i Tyskland. Her møttes byene i Hansaen i 1367.',
                trinn: ['Hansasalen', 'Tårnet'],
            },
            hospital: {
                navn: 'Hospitalet',
                tekst: 'Mange kom til Köln for å be ved graven til de tre vise menn. De trengte et sted å sove.',
            },
            kirke: {
                navn: 'Kölnerdomen',
                toTaarn: true,
                tekst: 'Arbeidet begynte i 1248. I 1880 var kirken endelig ferdig, over 600 år senere.',
                trinn: ['Koret', 'Kirkerommet', 'De to tårnene'],
                ved: [790, 232],
            },
            mur: {
                navn: 'Bymuren',
                tekst: 'Muren går i en halvsirkel rundt byen og er over sju kilometer lang.',
            },
        },
        drakt: 'stein',
        merkeErKirke: true,
        ung: 'bindingsverk',
        rik: ['trappegavl', 'bindingsverk'],
        port: [592, 752],
        innseiling: [
            [1232, 1200],
            [1240, 1000],
            [1245, 820],
        ],
    },
};
