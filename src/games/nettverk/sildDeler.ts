// Kjøpmannen: ett spill i fem kapitler. Byene, pengene, veiene og skipene følger med
// hele veien. Hvert kapittel gjør kartet større og gir de gamle byene noe nytt å ønske seg.
// Reglene som alltid gjelder, står i sild.ts.
import ostJson from './kart/ost.json';
import osterJson from './kart/oster.json';
import sildJson from './kart/sild.json';
import vestJson from './kart/vest.json';
import { type Kart, Sjokart } from './felles';
import { type Byggslag, type Sild, type SildVare } from './sild';

export interface Oppdrag {
    tittel: string;
    tekst: string;
    maal: number;
    lonn: number;
    naa: (g: Sild) => number;
    /** Alle byer som kjøper varen, vil ha så mye av den. Da sender de andre byene den videre. */
    venter?: { vare: SildVare; antall: number };
}
/** Et ekstra mål for den som vil mer. Gir ingen penger. */
export interface Bragd {
    id: string;
    tittel: string;
    tekst: string;
    naa: (g: Sild) => boolean;
    /** Går det an å nå målet nå? Ellers vises det ikke. */
    kan?: (g: Sild) => boolean;
}
export type KapittelId = 'sild' | 'oster' | 'nord' | 'konge' | 'pels';
/** Kartene: ett for hvert kapittel i reisen, og ett for den åpne verdenen. */
export type DelId = KapittelId | 'verden';
/** Når noe dukker opp: kapittel og oppdrag, begge fra 0. */
type Naar = [number, number];

/** Alt om en by, for hele reisen. Rekkefølgen i `marked` må ikke endres, for lagringen teller i den. */
export interface Bydata {
    fra: Naar;
    tomter: number;
    bygg: [Byggslag, ...Naar][];
    /** Det folk kjøper, hva de betaler, sekunder mellom hvert kjøp, og kapittelet det begynner i. */
    marked: { vare: SildVare; pris: number; tid: number; kap: number }[];
    /** Det folk må ha fått for at byen skal vokse, trinn for trinn. */
    vokser: Partial<Record<SildVare, number>>[];
}
const m = (vare: SildVare, pris: number, tid: number, kap: number) => ({ vare, pris, tid, kap });

export const BYER: Record<string, Bydata> = {
    lubeck: {
        fra: [0, 0],
        tomter: 4,
        bygg: [
            ['hogst', 0, 0],
            ['bokker', 0, 2],
            ['salteri', 0, 2],
            ['lager', 0, 2],
            ['raadhus', 0, 4],
            ['smie', 1, 1],
            ['bryggeri', 1, 1],
            ['verft', 3, 1],
            ['katedral', 2, 0],
        ],
        marked: [
            m('saltsild', 12, 7, 0),
            m('salt', 9, 7, 0),
            m('sild', 2, 3, 0),
            m('korn', 5, 8, 1),
            m('ol', 8, 7, 1),
            m('redskap', 13, 10, 1),
            m('torrfisk', 9, 8, 2),
            m('klede', 17, 8, 2),
            m('voks', 22, 6, 4),
        ],
        vokser: [{ saltsild: 8 }, { korn: 20, ol: 10 }, { torrfisk: 15, klede: 15 }],
    },
    luneburg: {
        fra: [0, 1],
        tomter: 3,
        bygg: [
            ['saltverk', 0, 0],
            ['lager', 0, 2],
        ],
        marked: [
            m('saltsild', 13, 14, 0),
            m('korn', 6, 8, 1),
            m('ol', 10, 9, 1),
            m('klede', 18, 11, 2),
        ],
        vokser: [{ saltsild: 10 }, { korn: 15, ol: 8 }, { klede: 10 }],
    },
    skanor: {
        fra: [0, 2],
        tomter: 4,
        bygg: [
            ['fiske', 0, 0],
            ['salteri', 0, 0],
            ['bokker', 0, 0],
            ['lager', 0, 0],
        ],
        marked: [m('korn', 7, 7, 1), m('ol', 12, 8, 1), m('klede', 20, 8, 2)],
        vokser: [{ korn: 12, ol: 8 }, { klede: 12 }],
    },
    hamburg: {
        fra: [0, 3],
        tomter: 3,
        bygg: [
            ['hogst', 0, 0],
            ['bokker', 0, 0],
            ['lager', 0, 0],
            ['korngard', 2, 0],
            ['bryggeri', 1, 1],
        ],
        marked: [
            m('saltsild', 15, 2.4, 0),
            m('salt', 10, 8, 0),
            m('korn', 6, 8, 1),
            m('ol', 9, 8, 1),
            m('torrfisk', 9, 6, 2),
            m('klede', 16, 7, 2),
            m('voks', 20, 7, 4),
            m('pels', 28, 8, 4),
        ],
        vokser: [{ saltsild: 20 }, { korn: 15, ol: 10 }, { torrfisk: 15, klede: 15 }],
    },
    danzig: {
        fra: [1, 0],
        tomter: 4,
        bygg: [
            ['korngard', 0, 0],
            ['lager', 0, 0],
            ['hogst', 1, 1],
            ['bokker', 1, 1],
            ['bryggeri', 1, 1],
        ],
        marked: [
            m('saltsild', 14, 6, 1),
            m('ol', 9, 7, 1),
            m('redskap', 18, 5, 1),
            m('klede', 18, 7, 2),
            m('pels', 27, 9, 4),
            m('voks', 20, 9, 4),
        ],
        vokser: [{ saltsild: 12 }, { redskap: 15, ol: 10 }, { klede: 15 }],
    },
    stockholm: {
        fra: [1, 0],
        tomter: 3,
        bygg: [
            ['gruve', 1, 1],
            ['hogst', 1, 1],
            ['lager', 1, 1],
        ],
        marked: [
            m('korn', 6, 1.8, 1),
            m('saltsild', 14, 9, 1),
            m('ol', 13, 7, 1),
            m('klede', 20, 9, 2),
        ],
        vokser: [{ korn: 25 }, { saltsild: 12, ol: 12 }, { klede: 12 }],
    },
    visby: {
        fra: [1, 3],
        tomter: 3,
        bygg: [
            ['bryggeri', 0, 0],
            ['smie', 0, 0],
            ['hogst', 0, 0],
            ['lager', 0, 0],
        ],
        marked: [
            m('korn', 7, 8, 1),
            m('ol', 12, 7, 1),
            m('redskap', 17, 9, 1),
            m('saltsild', 15, 9, 1),
            m('klede', 20, 9, 2),
        ],
        vokser: [{ korn: 12 }, { saltsild: 10, redskap: 8 }, { klede: 10 }],
    },
    bergen: {
        fra: [2, 0],
        tomter: 3,
        bygg: [
            ['torrfisk', 0, 0],
            ['lager', 0, 0],
            ['kontor', 2, 2],
        ],
        marked: [
            m('korn', 6, 5, 2),
            m('ol', 14, 6, 2),
            m('klede', 22, 6, 2),
            m('redskap', 18, 9, 2),
            m('voks', 21, 9, 4),
        ],
        vokser: [{ korn: 15 }, { ol: 12 }, { klede: 12, redskap: 8 }],
    },
    brugge: {
        fra: [2, 1],
        tomter: 3,
        bygg: [
            ['veveri', 0, 0],
            ['lager', 0, 0],
            ['kontor', 2, 2],
        ],
        marked: [
            m('torrfisk', 12, 5, 2),
            m('ol', 13, 6, 2),
            m('klede', 15, 8, 2),
            m('saltsild', 15, 7, 2),
            m('pels', 34, 6, 4),
            m('voks', 25, 6, 4),
        ],
        vokser: [{ torrfisk: 15 }, { ol: 10, saltsild: 10 }, { klede: 15 }],
    },
    london: {
        fra: [2, 1],
        tomter: 3,
        bygg: [
            ['sauegard', 0, 0],
            ['lager', 0, 0],
            ['kontor', 2, 2],
        ],
        marked: [
            m('torrfisk', 11, 6, 2),
            m('klede', 18, 6, 2),
            m('korn', 7, 7, 2),
            m('saltsild', 15, 8, 2),
            m('pels', 36, 6, 4),
            m('voks', 24, 7, 4),
        ],
        vokser: [{ torrfisk: 15 }, { korn: 15, saltsild: 10 }, { klede: 15 }],
    },
    stralsund: {
        fra: [3, 0],
        tomter: 3,
        bygg: [
            ['hogst', 0, 0],
            ['lager', 0, 0],
            ['bryggeri', 0, 0],
            ['verft', 3, 1],
        ],
        marked: [
            m('saltsild', 14, 8, 3),
            m('ol', 13, 6, 3),
            m('klede', 19, 8, 3),
            m('torrfisk', 10, 8, 3),
            m('voks', 21, 8, 4),
            m('pels', 27, 9, 4),
        ],
        vokser: [{ ol: 10 }, { klede: 10, torrfisk: 10 }],
    },
    novgorod: {
        fra: [4, 0],
        tomter: 3,
        bygg: [
            ['pelshandel', 0, 0],
            ['voksbod', 0, 0],
            ['lager', 0, 0],
            ['kontor', 4, 1],
        ],
        marked: [
            m('klede', 26, 7, 4),
            m('saltsild', 20, 6, 4),
            m('salt', 14, 7, 4),
            m('ol', 16, 8, 4),
        ],
        vokser: [{ saltsild: 12 }, { klede: 12, ol: 8 }, { saltsild: 15, klede: 20 }],
    },
};

/** Landeveiene, hvor mye de buer sørover, og kapittelet de åpner i. */
export const LANDEVEIER: Record<string, [number, number]> = {
    'hamburg|lubeck': [0, 0],
    'lubeck|luneburg': [0, 0],
    'hamburg|luneburg': [0, 0],
    'danzig|lubeck': [110, 1],
    'brugge|hamburg': [60, 2],
    'lubeck|stralsund': [20, 3],
    'danzig|stralsund': [60, 3],
};
/** Byen uten havn. */
export const INNLAND = 'luneburg';
/** Byene i øst, der havet fryser om vinteren. */
export const ISBYER = ['danzig', 'stockholm', 'visby', 'novgorod'];
/** Fremmede byer, som tar toll av alt som selges til eleven har kontor der. */
export const FREMMEDE = ['bergen', 'brugge', 'london', 'novgorod'];
/** De tre fremmede byene i kapittel 3. */
const NORDSJOEN = FREMMEDE.slice(0, 3);
/** Skip mellom disse byene og resten må gjennom Øresund. */
export const VESTPAA = ['bergen', 'brugge', 'london', 'hamburg'];
/** Kongen tar denne byen, og flåten ligger i den andre. */
export const KONGEN = { by: 'skanor', havn: 'stralsund' };

/** Havområdene der sjørøverne ligger i kapittel 5, på kartet ost.json. `r` er hvor langt unna de ser skip. */
export interface Farvann {
    id: string;
    navn: string;
    x: number;
    y: number;
    r: number;
}
export const FARVANN: Farvann[] = [
    { id: 'bornholm', navn: 'Bornholm', x: 922, y: 498, r: 70 },
    { id: 'gotland', navn: 'Gotland', x: 1108, y: 446, r: 70 },
    { id: 'finskebukta', navn: 'Finskebukta', x: 1200, y: 262, r: 60 },
];

/**
 * Et råd til eleven. Med én by peker en hånd på byen, og på en ledig tomt når rådet er å bygge.
 * Med to byer drar hånda en vei mellom dem, eller peker på veien når den finnes.
 */
export type Raad = string | [tekst: string, by: string, til?: string];

export interface Del {
    id: DelId;
    nr: number;
    tittel: string;
    kart: Sjokart;
    /** Når havet i øst stenger om høsten og åpner om våren. */
    is: [number, number] | null;
    /** Når det stormer på havet. */
    storm: [number, number] | null;
    /** Alt nytt koster mer etter hvert som byene blir rike. */
    dyrere: number;
    /** Farten til skipene og vognene på dette kartet. */
    skipfart: number;
    vognfart: number;
    /** Hvor mye mer hver farkost tar. Sene farkoster med stor last gir et roligere kart. */
    last: number;
    /** Hvor fort tida går. Under 1 når det er mange byer å holde styr på. */
    tempo: number;
    /** Byene som har varehylla på venstre side, så den ikke dekker veiene. */
    venstre: string[];
    /** Hvor det dyrkes korn, til beskjeden om innhøstingen. */
    kornby: string;
    oppdrag: Oppdrag[];
    bragder: Bragd[];
    /** Hvor mange år på kapittelet som gir tre og to stjerner. */
    stjerner: [number, number];
    /** Det som sies når året blir uvanlig. */
    spaadom: string;
    /** Neste fornuftige grep, til hjelpeteksten nederst. */
    /** Rådet nederst på skjermen, og hvor det gjelder. */
    hint: (g: Sild) => Raad;
    /** Kortet når kapittelet er slutt. `videre` peker mot det neste. */
    slutt: { tittel: string; fakta: string; videre?: string };
}

const finnes = (g: Sild, by: string) => by in g.s.byer;
const har = (g: Sild, slag: Byggslag, by?: string) =>
    g.byer.some((b) => (!by || b.id === by) && g.antall(b.id, slag) > 0);
const vei = (g: Sild, a: string, b: string) =>
    !!(g.finnRute('land', a, b) || g.finnRute('sjo', a, b));
const koblet = (g: Sild, by: string) => g.s.ruter.some((r) => r.a === by || r.b === by);
const nivaa = (g: Sild, by: string) => g.s.byer[by]?.nivaa ?? 0;
const beste = (g: Sild, v: SildVare) => Math.max(g.s.iAar[v] ?? 0, g.s.bestAar[v] ?? 0);

export const varer = (n: number) => `${n} ${n === 1 ? 'vare' : 'varer'}`;

const SILD: Del = {
    id: 'sild',
    nr: 1,
    tittel: 'Sild og salt',
    kart: new Sjokart(sildJson as unknown as Kart),
    is: null,
    storm: null,
    dyrere: 1,
    skipfart: 1,
    vognfart: 1,
    last: 1,
    tempo: 1,
    venstre: ['hamburg'],
    kornby: '',
    oppdrag: [
        {
            tittel: 'De første tømmerstokkene',
            tekst: 'Skaff 5 ved i Lübeck',
            maal: 5,
            lonn: 40,
            naa: (g) => g.s.laget.ved,
        },
        {
            tittel: 'Hvitt gull',
            tekst: 'Selg 6 salt i Lübeck',
            maal: 6,
            lonn: 90,
            naa: (g) => g.solgtI('lubeck', 'salt'),
        },
        {
            tittel: 'Sild i tønne',
            tekst: 'Lag 8 tønner saltsild',
            maal: 8,
            lonn: 100,
            naa: (g) => g.s.laget.saltsild,
        },
        {
            tittel: 'Fisk hele året',
            tekst: 'Selg 25 tønner saltsild',
            maal: 25,
            lonn: 120,
            naa: (g) => g.s.solgt.saltsild,
        },
        {
            tittel: 'Byen vokser',
            tekst: 'Folk i Lübeck er mette. Gå inn og la byen vokse',
            maal: 1,
            lonn: 80,
            naa: (g) => nivaa(g, 'lubeck'),
        },
        {
            tittel: 'Det store sildeåret',
            tekst: 'Selg 30 tønner saltsild på ett år',
            maal: 30,
            lonn: 100,
            naa: (g) => beste(g, 'saltsild'),
        },
    ],
    bragder: [
        {
            id: 'raadhus',
            tittel: 'Byens stolthet',
            tekst: 'Bygg et rådhus i Lübeck',
            naa: (g) => har(g, 'raadhus'),
            kan: (g) => g.s.kap > 0 || g.s.oppdrag > 3,
        },
        {
            id: 'host',
            tittel: 'Mesterhøsten',
            tekst: 'Lag 40 tønner saltsild på én høst',
            naa: (g) => g.s.sesong.laget >= 40,
            kan: (g) => g.kanLages('saltsild'),
        },
        {
            id: 'venner',
            tittel: 'Godt likt',
            tekst: 'Få en venn i to byer. Svar når folk skriver',
            naa: (g) => g.venner >= 2,
            kan: (g) => g.s.kap > 0 || g.s.oppdrag > 2,
        },
    ],
    stjerner: [6, 9],
    spaadom: 'Fiskerne spår mye sild til høsten. Legg ekstra salt og tønner på lager!',
    hint: (g) => {
        const s = g.s;
        if (s.oppdrag === 0)
            return har(g, 'hogst')
                ? 'Folk feller trær i skogen og bærer veden ned til kaia.'
                : ['Velkommen til Lübeck! Trykk på en ledig tomt og bygg skogshogst.', 'lubeck'];
        if (s.oppdrag === 1) {
            if (!har(g, 'saltverk'))
                return [
                    'Lüneburg har saltvann i grunnen. Trykk på byen og bygg et saltverk.',
                    'luneburg',
                ];
            if (!vei(g, 'lubeck', 'luneburg'))
                return [
                    'Saltverket trenger ved. Dra en vei fra Lübeck til Lüneburg.',
                    'lubeck',
                    'luneburg',
                ];
            return 'Vogna tar ved den ene veien og salt den andre.';
        }
        if (s.oppdrag === 2) {
            if (!har(g, 'fiske'))
                return ['Silda svømmer inn til Skanør hver høst. Bygg fiskebuer der.', 'skanor'];
            if (!har(g, 'salteri'))
                return ['Fersk sild råtner fort. Bygg et salteri i Skanør.', 'skanor'];
            if (!har(g, 'bokker'))
                return [
                    'Silda skal ligge i tønner. Bygg en bøkker i Lübeck, der veden er.',
                    'lubeck',
                ];
            if (!vei(g, 'lubeck', 'skanor'))
                return ['Dra en sjøvei fra Lübeck til Skanør.', 'lubeck', 'skanor'];
            if (!g.host) return 'Få salt og tønner på lager i Skanør før silda kommer til høsten.';
            return 'Silda er her! Nå trengs både salt og tønner i Skanør.';
        }
        if (!koblet(g, 'hamburg'))
            return [
                'Hamburg kjøper også saltsild, og betaler mer. Koble den til.',
                'lubeck',
                'hamburg',
            ];
        if (s.oppdrag === 4)
            return g.klar('lubeck')
                ? [
                      'Gå inn i Lübeck og trykk «La byen vokse». Da får du en ny tomt, og flere folk handler.',
                      'lubeck',
                  ]
                : 'Folk i Lübeck trenger litt mer saltsild før byen kan vokse.';
        if (!g.host && s.byer.skanor.lager.salt < 10)
            return 'Lite salt i Skanør. Prøv å utvide saltverket, eller send flere vogner.';
        return '';
    },
    slutt: {
        tittel: 'Du styrer sildehandelen!',
        fakta: 'Slik var det på ordentlig: Hver høst kom enorme mengder sild til Øresund. Fersk sild råtner fort, så den måtte saltes med en gang. Saltet kom fra Lüneburg, og kjøpmenn fra Lübeck fraktet det til Skanør. Kirken sa at folk ikke fikk spise kjøtt på mange av dagene i året. Da spiste de fisk.',
        videre: 'Folk i øst vil også ha saltsild. Skipene dine er klare til å seile lenger enn før.',
    },
};

const OSTER: Del = {
    id: 'oster',
    nr: 2,
    tittel: 'Korn og is',
    kart: new Sjokart(osterJson as unknown as Kart),
    is: [0.9, 0.18],
    storm: null,
    dyrere: 2.5,
    skipfart: 1,
    vognfart: 0.85,
    last: 1.3,
    tempo: 0.9,
    venstre: ['hamburg'],
    kornby: 'Danzig',
    oppdrag: [
        {
            tittel: 'Korn over havet',
            tekst: 'Selg 10 korn i Stockholm',
            maal: 10,
            lonn: 150,
            naa: (g) => g.solgtI('stockholm', 'korn'),
        },
        {
            tittel: 'Jern fra nord',
            tekst: 'Hent opp 12 jern i Stockholm',
            maal: 12,
            lonn: 150,
            naa: (g) => g.s.laget.jern,
        },
        {
            tittel: 'Når havet stenger',
            tekst: 'Selg 16 korn i Stockholm på én vinter, mens skipene ligger i havn',
            maal: 16,
            lonn: 200,
            naa: (g) => Math.max(g.s.vinter, g.s.bestVinter),
        },
        {
            tittel: 'Lübeck vokser',
            tekst: 'Gi folk i Lübeck korn og øl, og la byen vokse til trinn 2',
            maal: 2,
            lonn: 200,
            naa: (g) => nivaa(g, 'lubeck'),
        },
        {
            tittel: 'Østersjøens smeder',
            tekst: 'Selg 24 redskaper på ett år',
            maal: 24,
            lonn: 250,
            naa: (g) => beste(g, 'redskap'),
        },
    ],
    bragder: [
        {
            id: 'fiskost',
            tittel: 'Sild til hele Østersjøen',
            tekst: 'Selg 10 saltsild i Danzig, Stockholm og Visby',
            naa: (g) =>
                ['danzig', 'stockholm', 'visby'].every(
                    (b) => finnes(g, b) && g.solgtI(b, 'saltsild') >= 10
                ),
            kan: (g) => finnes(g, 'visby') && g.kanLages('saltsild'),
        },
        {
            id: 'mett',
            tittel: 'Mett hele vinteren',
            tekst: 'Selg 24 korn i Stockholm på én vinter',
            naa: (g) => Math.max(g.s.vinter, g.s.bestVinter) >= 24,
            kan: (g) => g.s.kap > 1 || g.s.oppdrag > 1,
        },
    ],
    stjerner: [6, 9],
    spaadom: 'Bøndene spår en lang vinter. Fyll lagrene i nord før havet stenger!',
    hint: (g) => {
        const s = g.s;
        if (s.oppdrag === 0) {
            if (!har(g, 'korngard'))
                return [
                    'Rundt Danzig er det god jord. Trykk på byen og bygg en korngård.',
                    'danzig',
                ];
            if (!koblet(g, 'stockholm'))
                return ['Stockholm trenger korn. Dra en sjøvei fra Danzig.', 'danzig', 'stockholm'];
            if (!vei(g, 'danzig', 'lubeck') && !vei(g, 'lubeck', 'stockholm'))
                return [
                    'Koble de nye byene til Lübeck også. Folk i øst kjøper saltsilda di.',
                    'lubeck',
                    'danzig',
                ];
            return 'Kornet høstes på sensommeren. Et lagerhus i Danzig gir plass til mer.';
        }
        if (s.oppdrag === 1) {
            if (!har(g, 'gruve'))
                return ['Det er jern i fjellet ved Stockholm. Bygg en gruve der.', 'stockholm'];
            return 'Gruvefolk må ha mat. Gruva står stille når kornet tar slutt.';
        }
        if (s.oppdrag === 2) {
            if (!har(g, 'lager', 'stockholm'))
                return [
                    'Om vinteren fryser havet i øst. Bygg et lagerhus i Stockholm.',
                    'stockholm',
                ];
            return 'Om høsten sparer folk i Stockholm korn til vinteren. Send nok fra Danzig før havet stenger.';
        }
        if (s.oppdrag === 3) {
            if (!har(g, 'bryggeri'))
                return [
                    'Et bryggeri lager øl av korn. Bygg et i Lübeck, der bøkkeren er.',
                    'lubeck',
                ];
            if (!vei(g, 'danzig', 'lubeck'))
                return ['Kornet må fram til Lübeck. Dra en vei dit.', 'danzig', 'lubeck'];
            return ['Gå inn i Lübeck og se hva folk trenger for at byen skal vokse.', 'lubeck'];
        }
        if (!har(g, 'smie'))
            return 'Jern og ved blir til redskaper i en smie. Danzig betaler best.';
        return '';
    },
    slutt: {
        tittel: 'Du holder Østersjøen i gang!',
        fakta: 'Slik var det på ordentlig: Om vinteren lå skipene i havn, for stormer, mørke og is gjorde seilas farlig. Det som trengtes, måtte være på plass før vinteren. Kornet kom fra de store slettene rundt Danzig. Sverige hadde jern i fjellene og sendte det ut over Stockholm. Hver by hadde noe de andre manglet, og derfor trengte de hverandre.',
        videre: 'I vest ligger Bergen, Brugge og London. De har tørrfisk, ull og klede, men de tar toll av fremmede.',
    },
};

const NORD: Del = {
    id: 'nord',
    nr: 3,
    tittel: 'Ull og tørrfisk',
    kart: new Sjokart(vestJson as unknown as Kart),
    is: [0.9, 0.18],
    storm: [0.8, 0.9],
    dyrere: 5,
    skipfart: 1.1,
    vognfart: 0.65,
    last: 1.6,
    tempo: 0.7,
    venstre: ['london', 'hamburg'],
    kornby: 'Danzig',
    oppdrag: [
        {
            tittel: 'Fisk mot korn',
            tekst: 'Skaff 10 tørrfisk i Bergen',
            maal: 10,
            lonn: 250,
            naa: (g) => g.s.laget.torrfisk,
        },
        {
            tittel: 'Ull over havet',
            tekst: 'Vev 10 klede i Brugge',
            maal: 10,
            lonn: 250,
            naa: (g) => g.s.laget.klede,
        },
        {
            tittel: 'Slutt på tollen',
            tekst: 'Bygg et kontor i en fremmed by',
            maal: 1,
            lonn: 250,
            naa: (g) => NORDSJOEN.filter((b) => har(g, 'kontor', b)).length,
        },
        {
            tittel: 'Hansaens kontorer',
            tekst: 'Ha kontor i Bergen, Brugge og London',
            maal: 3,
            lonn: 300,
            naa: (g) => NORDSJOEN.filter((b) => har(g, 'kontor', b)).length,
        },
        {
            tittel: 'Klede til alle',
            tekst: 'Selg 4 klede i hver av 7 byer',
            maal: 28,
            lonn: 300,
            naa: (g) =>
                g.byer
                    .map((b) => Math.min(4, g.solgtI(b.id, 'klede')))
                    .sort((a, b) => b - a)
                    .slice(0, 7)
                    .reduce((n, x) => n + x, 0),
        },
    ],
    bragder: [
        {
            id: 'ol',
            tittel: 'Øl til vest',
            tekst: 'Selg 10 øl i Bergen og 10 i Brugge',
            naa: (g) => ['bergen', 'brugge'].every((b) => finnes(g, b) && g.solgtI(b, 'ol') >= 10),
            kan: (g) => finnes(g, 'brugge'),
        },
        {
            id: 'storbyer',
            tittel: 'Fem byer i vekst',
            tekst: 'Få fem byer til å vokse til trinn 2',
            naa: (g) => g.byer.filter((b) => b.nivaa > 1).length >= 5,
        },
    ],
    stjerner: [6, 9],
    spaadom: 'Kongene trenger penger til krig. I år er tollen ekstra høy!',
    hint: (g) => {
        const s = g.s;
        if (s.oppdrag === 0) {
            if (!har(g, 'torrfisk'))
                return [
                    'I Bergen kan du bytte korn mot tørrfisk. Bygg en tørrfiskbrygge der.',
                    'bergen',
                ];
            if (!koblet(g, 'bergen'))
                return [
                    'Fiskerne i Bergen vil ha korn. Dra en sjøvei dit fra Lübeck eller Danzig.',
                    'lubeck',
                    'bergen',
                ];
            return 'En korngård i Hamburg gir kortere vei til Bergen enn kornet fra Danzig.';
        }
        if (s.oppdrag === 1) {
            if (!har(g, 'sauegard'))
                return ['England har mye ull. Bygg en sauegård i London.', 'london'];
            if (!har(g, 'veveri')) return ['I Brugge kan de veve. Bygg et veveri der.', 'brugge'];
            if (!vei(g, 'brugge', 'london'))
                return ['Ulla må til Brugge. Dra en sjøvei fra London.', 'london', 'brugge'];
            return 'Tørrfisk selger godt i Brugge og London. Har de vei til Bergen?';
        }
        if (s.oppdrag < 4) {
            const klar = NORDSJOEN.find((b) => !har(g, 'kontor', b) && g.tilKontor(b) === null);
            if (klar)
                return [
                    `${g.kart.by(klar).navn} vil gi deg egne rettigheter. Bygg et kontor der, så slipper du toll.`,
                    klar,
                ];
            const b = NORDSJOEN.filter((x) => !har(g, 'kontor', x)).sort(
                (x, y) => (g.tilKontor(x) ?? 0) - (g.tilKontor(y) ?? 0)
            )[0];
            return b
                ? `Byen må trenge deg først. Selg ${varer(g.tilKontor(b)!)} til i ${g.kart.by(b).navn}.`
                : '';
        }
        if (s.oppdrag === 4 && !vei(g, 'brugge', 'hamburg'))
            return [
                'Kledet må ut til de andre byene. Koble Brugge til Hamburg.',
                'brugge',
                'hamburg',
            ];
        return s.oppdrag === 4
            ? 'De gamle byene dine vil også ha klede. Når det fram til dem?'
            : '';
    },
    slutt: {
        tittel: 'Du har kontorer rundt hele Nordsjøen!',
        fakta: 'Slik var det på ordentlig: Hansaen hadde fire store kontorer i utlandet: i Bergen, Brugge, London og Novgorod. Kongene og byene trengte varene kjøpmennene kom med. Derfor fikk hansaen egne rettigheter, som lavere toll. I Bergen byttet de korn mot tørrfisk fra Nord-Norge. Kontoret deres lå på Bryggen, og husrekkene der kan du se i dag.',
        videre: 'Men noen liker ikke at byene er blitt så rike. Kongen av Danmark ser mot Øresund ...',
    },
};

const FORBUND = ['stralsund', 'danzig', 'hamburg'];
const KONGE: Del = {
    ...NORD,
    id: 'konge',
    nr: 4,
    tittel: 'Byene mot kongen',
    dyrere: 9,
    oppdrag: [
        {
            tittel: 'Byene må stå sammen',
            tekst: 'Selg 8 varer i Stralsund, i Danzig og i Hamburg',
            maal: 24,
            lonn: 300,
            naa: (g) => FORBUND.reduce((n, b) => n + Math.min(8, g.nyHandel(b)), 0),
        },
        {
            tittel: 'En felles flåte',
            tekst: 'Bygg 3 kogger',
            maal: 3,
            lonn: 300,
            naa: (g) => g.s.kongen.kogger,
        },
        {
            tittel: 'Fri vei i Øresund',
            tekst: 'Press kongens makt under 50',
            maal: 50,
            lonn: 300,
            naa: (g) => (g.s.kongen.fred ? 50 : Math.ceil(100 - g.s.kongen.makt)),
        },
        {
            tittel: 'Freden i Stralsund',
            tekst: 'Press kongens makt ned til 0, så Skanør blir fri',
            maal: 100,
            lonn: 400,
            naa: (g) => (g.s.kongen.fred ? 100 : Math.min(99, Math.floor(100 - g.s.kongen.makt))),
        },
        {
            tittel: 'Hansaens gullalder',
            tekst: 'Få 6 byer til å vokse til trinn 2 eller mer',
            maal: 6,
            lonn: 500,
            naa: (g) => g.byer.filter((b) => b.nivaa > 1).length,
        },
    ],
    bragder: [
        {
            id: 'flaate',
            tittel: 'Hele flåten',
            tekst: 'Ha 8 kogger før freden kommer',
            naa: (g) => g.s.kongen.kogger >= 8,
            kan: (g) => g.krigen && g.s.oppdrag > 0,
        },
        {
            id: 'allevenner',
            tittel: 'Venner overalt',
            tekst: 'Få en venn i 11 byer',
            naa: (g) => g.venner >= 11,
            kan: (g) => g.s.kap > 3 || g.s.oppdrag > 0,
        },
        {
            id: 'katedral',
            tittel: 'Katedralen',
            tekst: 'Bygg den ferdig i Lübeck, i tre trinn',
            naa: (g) =>
                g.byer.some((b) => b.tomter.some((t) => t?.slag === 'katedral' && t.trinn > 2)),
        },
        {
            id: 'verden',
            tittel: 'Lübeck, Hansaens dronning',
            tekst: 'Få Lübeck til å vokse til trinn 3',
            naa: (g) => nivaa(g, 'lubeck') > 2,
        },
    ],
    stjerner: [6, 9],
    spaadom: 'Kongen har fått nye venner. I år vokser makta hans fortere!',
    hint: (g) => {
        const s = g.s;
        const k = s.kongen;
        if (s.oppdrag === 0) {
            if (!koblet(g, 'stralsund'))
                return [
                    'Stralsund vil være med mot kongen. Dra en vei dit fra Lübeck eller Danzig.',
                    'lubeck',
                    'stralsund',
                ];
            const igjen = FORBUND.find((b) => g.nyHandel(b) < 8);
            return igjen
                ? `${g.kart.by(igjen).navn} blir med når du har solgt ${varer(8 - g.nyHandel(igjen))} til der.`
                : '';
        }
        if (s.oppdrag === 1) {
            if (!har(g, 'verft'))
                return [
                    'Nå er byene enige. Bygg et skipsverft i Lübeck eller Stralsund.',
                    'stralsund',
                ];
            return 'Verftet trenger 3 ved og 3 klede til hver kogge. Får det nok klede fra Brugge?';
        }
        if (s.oppdrag < 4) {
            if (k.sulten) return 'Flåten har ikke mat! Send korn fra Danzig til Stralsund.';
            if (k.kogger < 5)
                return 'Flere kogger tar makta fra kongen fortere. Men alle må ha mat.';
            return 'Flåten stenger kongen inne. Pass på at det er korn i Stralsund.';
        }
        return s.oppdrag === 4
            ? 'Det er fred! Gå inn i byene og se hva folk trenger for å vokse.'
            : '';
    },
    slutt: {
        tittel: 'Byene er sterkest når de står sammen!',
        fakta: 'Slik var det på ordentlig: Kong Valdemar av Danmark tok Visby i 1361 og ville tjene mer på Øresund. I 1367 ble mange byer enige om å stå sammen mot ham. De bygde en felles flåte og angrep borgene hans. I freden i Stralsund i 1370 fikk hansaen styre fire borger i Skåne i 15 år, og Skanør var en av dem. Byene hadde ingen konge selv, men sammen var de sterkere enn én.',
        videre: 'Langt øst i skogene ligger Novgorod. Der kan du få pels og voks. Men på veien dit ligger det sjørøvere ...',
    },
};

const PELS: Del = {
    ...NORD,
    id: 'pels',
    nr: 5,
    tittel: 'Pels og sjørøvere',
    kart: new Sjokart(ostJson as unknown as Kart),
    dyrere: 13,
    skipfart: 1.3,
    oppdrag: [
        {
            tittel: 'Skinn fra skogen',
            tekst: 'Skaff 10 pels i Novgorod',
            maal: 10,
            lonn: 400,
            naa: (g) => g.s.laget.pels,
        },
        {
            tittel: 'Vaktskip',
            tekst: 'Jag bort 3 sjørøverskip',
            maal: 3,
            lonn: 500,
            naa: (g) => g.s.rovere.jaget,
        },
        {
            tittel: 'Lys i kirkene',
            tekst: 'Selg 20 voks. Kirkene lager lys av den',
            maal: 20,
            lonn: 500,
            naa: (g) => g.s.solgt.voks,
        },
        {
            tittel: 'Kontoret i øst',
            tekst: 'Bygg et kontor i Novgorod',
            maal: 1,
            lonn: 500,
            naa: (g) => (har(g, 'kontor', 'novgorod') ? 1 : 0),
        },
        {
            tittel: 'Fri sjø',
            tekst: 'Jag sjørøverne bort fra alle de 3 farvannene',
            maal: 3,
            lonn: 700,
            naa: (g) => g.frie,
        },
        {
            tittel: 'Fra skogen til London',
            tekst: 'Selg 6 pels i hver av 4 byer',
            maal: 24,
            lonn: 1000,
            venter: { vare: 'pels', antall: 6 },
            naa: (g) =>
                g.byer
                    .map((b) => Math.min(6, g.solgtI(b.id, 'pels')))
                    .sort((a, b) => b - a)
                    .slice(0, 4)
                    .reduce((n, x) => n + x, 0),
        },
    ],
    bragder: [
        {
            id: 'fest',
            tittel: 'Pels til hele Europa',
            tekst: 'Selg 25 pels på ett år',
            naa: (g) => beste(g, 'pels') >= 25,
        },
        {
            id: 'kontorer',
            tittel: 'De fire kontorene',
            tekst: 'Ha kontor i Bergen, Brugge, London og Novgorod',
            naa: (g) => FREMMEDE.every((b) => har(g, 'kontor', b)),
            kan: (g) => g.s.oppdrag > 0,
        },
        {
            id: 'novgorod',
            tittel: 'Venner i øst',
            tekst: 'La Novgorod vokse til trinn 2',
            naa: (g) => nivaa(g, 'novgorod') > 1,
            kan: (g) => har(g, 'pelshandel'),
        },
    ],
    stjerner: [6, 9],
    spaadom: 'Sjørøverne har fått nye skip. I år kommer de fortere tilbake!',
    hint: (g) => {
        const s = g.s;
        if (s.oppdrag === 0) {
            if (!har(g, 'pelshandel'))
                return [
                    'Folk i Novgorod jakter i de store skogene. Bygg en pelshandel der.',
                    'novgorod',
                ];
            if (!koblet(g, 'novgorod'))
                return [
                    'Jegerne vil ha klede for skinnene. Dra en sjøvei til Novgorod.',
                    'lubeck',
                    'novgorod',
                ];
            return 'Når kledet fram til Novgorod? Det kommer fra veveriet i Brugge.';
        }
        if (s.oppdrag === 1)
            return s.ruter.some((r) => r.vakt)
                ? 'Vaktskipet seiler fram og tilbake og jager ett skip hver gang det møter dem.'
                : 'Skipene dine trenger hjelp. Trykk «Send vakt» på lista over sjørøvere.';
        if (s.oppdrag === 2)
            return har(g, 'voksbod')
                ? 'Bøndene vil ha salt for voksen. Når det fram fra Lüneburg?'
                : ['Bygg en voksbod i Novgorod. Alle kirkene vil ha voks til lys.', 'novgorod'];
        if (s.oppdrag === 3) {
            const n = g.tilKontor('novgorod');
            return n
                ? `Selg ${varer(n)} til i Novgorod, så får du bygge kontor der. Folk liker saltsild.`
                : [
                      'Nå er du velkommen. Bygg et kontor i Novgorod, så slipper du tollen.',
                      'novgorod',
                  ];
        }
        if (s.oppdrag === 4) {
            const w = FARVANN.find(
                (x) =>
                    s.rovere.skip[x.id] > 0 &&
                    !s.ruter.some((r) => r.vakt && g.farlig(r).includes(x.id))
            );
            if (!w) return 'Vaktskipene er i gang. Jo flere det er, jo fortere går det.';
            return g.vaktvei(w.id)
                ? `Ingen passer på ved ${w.navn}. Trykk «Send vakt» på lista over sjørøvere.`
                : [
                      `Ingen av veiene dine går forbi ${w.navn}. Dra en vei fra Danzig til Visby.`,
                      'danzig',
                      'visby',
                  ];
        }
        return s.oppdrag === 5
            ? 'London og Brugge betaler best for pels. Kommer den så langt?'
            : '';
    },
    slutt: {
        tittel: 'Du handler fra London til Novgorod!',
        fakta: 'Slik var det på ordentlig: Hansaen hadde et kontor i Novgorod som het Peterhof. Der byttet de klede, salt og sild mot pels og voks. Rike folk ville ha pels på klærne, og kirkene trengte voks til lys. På 1390-tallet tok sjørøvere mange skip i Østersjøen. De holdt til i Visby til 1398. Noen av dem kalte seg Likedelerne, for de delte byttet likt. Byene sendte ut egne skip for å jage dem.',
    },
};

/** Året spillet begynner. */
export const STARTAAR = 1343;
export const DELER: Del[] = [SILD, OSTER, NORD, KONGE, PELS];
export const DELNR = { sild: 0, oster: 1, nord: 2, konge: 3, pels: 4 } satisfies Record<
    KapittelId,
    number
>;
