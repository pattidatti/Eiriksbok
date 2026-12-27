// Delene i den rolige utgaven av Hansaen. Hver del har sitt eget kart, sine byer og sin egen
// vri på årstidene. Reglene som gjelder alle delene, står i sild.ts.
import kongeJson from './kart/konge.json';
import nordJson from './kart/nord.json';
import osterJson from './kart/oster.json';
import sildJson from './kart/sild.json';
import { type Kart, Sjokart } from './felles';
import { type Byggslag, type Sild, type SildVare } from './sild';

export interface Oppdrag {
    tittel: string;
    tekst: string;
    maal: number;
    lonn: number;
    naa: (g: Sild) => number;
}
/** Et ekstra mål for den som vil mer. Gir ingen penger. */
export interface Bragd {
    id: string;
    tittel: string;
    tekst: string;
    naa: (g: Sild) => boolean;
}
export type DelId = 'sild' | 'oster' | 'nord' | 'konge';
export interface Del {
    id: DelId;
    nr: number;
    kart: Sjokart;
    startaar: number;
    startmark: number;
    /** Hvor på året spillet begynner, fra 0 til 1. */
    startdag: number;
    byer: Record<
        string,
        {
            tomter: number;
            bygg: Byggslag[];
            /** Det folk kjøper, hva de betaler, og sekunder mellom hvert kjøp. */
            marked: { vare: SildVare; pris: number; tid: number }[];
        }
    >;
    /** Byene uten havn. */
    innland: string[];
    /** Landeveiene som går an, «a|b» i alfabetisk rekkefølge, og hvor mye de buer sørover. */
    land: Record<string, number>;
    /** Når havet stenger om høsten og åpner om våren. */
    is: [number, number] | null;
    /** Når det stormer på havet. */
    storm: [number, number] | null;
    /** Fremmede byer, som tar toll av alt som selges til eleven har kontor der. */
    toll: string[];
    /** Hvor mye fortere skipene går på et kart med lange avstander. */
    skipfart?: number;
    /** Kongens by, byen der flåten ligger, og byen vest for Øresund. */
    kongen?: { by: string; havn: string; vest: string };
    /** Byene som har varehylla på venstre side, så den ikke dekker veiene. */
    venstre: string[];
    /** Hvor det dyrkes korn, til beskjeden om innhøstingen. */
    kornby: string;
    /** Varen som telles for hvert år, og maten som får byene til å vokse. */
    hovedvare: SildVare;
    /** Er den satt, telles alt som selges i denne byen i stedet. */
    hovedby?: string;
    /** Der katedralen kan bygges når alle oppdragene er løst. */
    hjemby: string;
    mat: SildVare;
    oppdrag: Oppdrag[];
    bragder: Bragd[];
    /** Årene som gir tre og to stjerner. */
    stjerner: [number, number];
    /** Det som sies når året blir uvanlig. */
    spaadom: string;
    /** Neste fornuftige grep, til hjelpeteksten nederst. */
    hint: (g: Sild) => string;
    slutt: { tittel: string; fakta: string };
}

const har = (g: Sild, slag: Byggslag, by?: string) =>
    g.byer.some((b) => (!by || b.id === by) && g.antall(b.id, slag) > 0);
const vei = (g: Sild, a: string, b: string) =>
    !!(g.finnRute('land', a, b) || g.finnRute('sjo', a, b));
const rik: Bragd = {
    id: 'rik',
    tittel: 'Full pengekiste',
    tekst: 'Ha 1000 mark',
    naa: (g) => g.s.mark >= 1000,
};
const katedral = (navn: string): Bragd => ({
    id: 'katedral',
    tittel: 'Katedralen',
    tekst: `Bygg den ferdig i ${navn}, når oppdragene er løst`,
    naa: (g) => g.byer.some((b) => b.tomter.some((t) => t?.slag === 'katedral' && t.trinn > 2)),
});
const raadhus = (navn: string): Oppdrag => ({
    tittel: 'Byens stolthet',
    tekst: `Bygg et rådhus i ${navn}`,
    maal: 1,
    lonn: 60,
    naa: (g) => (har(g, 'raadhus') ? 1 : 0),
});

const SILD: Del = {
    id: 'sild',
    nr: 1,
    kart: new Sjokart(sildJson as unknown as Kart),
    startaar: 1360,
    startmark: 200,
    startdag: 0,
    byer: {
        lubeck: {
            tomter: 4,
            bygg: ['hogst', 'bokker', 'salteri', 'lager', 'raadhus', 'katedral'],
            marked: [
                { vare: 'saltsild', pris: 12, tid: 7 },
                { vare: 'salt', pris: 9, tid: 7 },
                { vare: 'sild', pris: 2, tid: 3 },
            ],
        },
        hamburg: {
            tomter: 3,
            bygg: ['hogst', 'bokker', 'lager'],
            marked: [
                { vare: 'saltsild', pris: 15, tid: 2.4 },
                { vare: 'salt', pris: 10, tid: 8 },
            ],
        },
        luneburg: {
            tomter: 3,
            bygg: ['saltverk', 'lager'],
            marked: [{ vare: 'saltsild', pris: 13, tid: 14 }],
        },
        skanor: { tomter: 4, bygg: ['fiske', 'salteri', 'bokker', 'lager'], marked: [] },
    },
    innland: ['luneburg'],
    land: { 'hamburg|lubeck': 0, 'lubeck|luneburg': 0, 'hamburg|luneburg': 0 },
    is: null,
    storm: null,
    toll: [],
    venstre: ['hamburg'],
    kornby: '',
    hovedvare: 'saltsild',
    hjemby: 'lubeck',
    mat: 'saltsild',
    oppdrag: [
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
        raadhus('Lübeck'),
        {
            tittel: 'Det store sildeåret',
            tekst: 'Selg 33 tønner saltsild på ett år',
            maal: 33,
            lonn: 0,
            naa: (g) => Math.max(g.s.iAar, g.s.bestAar),
        },
    ],
    bragder: [
        rik,
        katedral('Lübeck'),
        {
            id: 'storby',
            tittel: 'To storbyer',
            tekst: 'Få Lübeck og Hamburg til å vokse to ganger',
            naa: (g) => g.s.byer.lubeck.nivaa > 1 && g.s.byer.hamburg.nivaa > 1,
        },
        {
            id: 'host',
            tittel: 'Mesterhøsten',
            tekst: 'Lag 40 tønner saltsild på én høst',
            naa: (g) => g.s.sesong.laget >= 40,
        },
    ],
    stjerner: [5, 8],
    spaadom: 'Fiskerne spår mye sild til høsten. Legg ekstra salt og tønner på lager!',
    hint: (g) => {
        const s = g.s;
        if (s.oppdrag === 0) {
            if (!har(g, 'hogst')) return 'Lübeck har skog. Trykk på byen og bygg skogshogst.';
            if (!har(g, 'saltverk'))
                return 'Lüneburg har saltvann i grunnen. Bygg et saltverk der.';
            if (!vei(g, 'lubeck', 'luneburg'))
                return 'Saltverket trenger ved fra Lübeck. Dra en vei mellom byene.';
            return 'Vogna tar ved den ene veien og salt den andre.';
        }
        if (s.oppdrag === 1) {
            if (!har(g, 'fiske'))
                return 'Silda svømmer inn til Skanør hver høst. Bygg fiskebuer der.';
            if (!har(g, 'salteri')) return 'Fersk sild råtner fort. Bygg et salteri i Skanør.';
            if (!har(g, 'bokker')) return 'Silda skal ligge i tønner. Bygg en bøkker.';
            if (!vei(g, 'lubeck', 'skanor')) return 'Dra en sjøvei fra Lübeck til Skanør.';
            if (!g.host) return 'Få salt og tønner på lager i Skanør før silda kommer til høsten.';
            return 'Silda er her! Nå trengs både salt og tønner i Skanør.';
        }
        if (!s.ruter.some((r) => r.a === 'hamburg' || r.b === 'hamburg'))
            return 'Hamburg kjøper også saltsild, og betaler mer. Koble den til.';
        if (s.oppdrag === 3) return 'Et rådhus er dyrt, men da betaler folk i byen mer for varene.';
        if (!g.host && s.byer.skanor.lager.salt < 10)
            return 'Lite salt i Skanør. Prøv å utvide saltverket, eller send flere vogner.';
        return '';
    },
    slutt: {
        tittel: 'Du styrer sildehandelen!',
        fakta: 'Slik var det på ordentlig: Hver høst kom enorme mengder sild til Øresund. Fersk sild råtner fort, så den måtte saltes med en gang. Saltet kom fra Lüneburg, og kjøpmenn fra Lübeck fraktet det til Skanør. Kirken sa at folk ikke fikk spise kjøtt på mange av dagene i året. Da spiste de fisk. Den som hadde salt på riktig sted til riktig tid, tjente derfor godt.',
    },
};

const OSTER: Del = {
    id: 'oster',
    nr: 2,
    kart: new Sjokart(osterJson as unknown as Kart),
    startaar: 1370,
    startmark: 260,
    startdag: 0.22,
    byer: {
        danzig: {
            tomter: 4,
            bygg: ['korngard', 'hogst', 'bokker', 'bryggeri', 'lager', 'raadhus', 'katedral'],
            marked: [
                { vare: 'ol', pris: 8, tid: 7 },
                { vare: 'redskap', pris: 18, tid: 5 },
            ],
        },
        lubeck: {
            tomter: 4,
            bygg: ['smie', 'bryggeri', 'hogst', 'bokker', 'lager'],
            marked: [
                { vare: 'korn', pris: 5, tid: 8 },
                { vare: 'ol', pris: 8, tid: 7 },
                { vare: 'redskap', pris: 13, tid: 10 },
            ],
        },
        visby: {
            tomter: 3,
            bygg: ['bryggeri', 'smie', 'lager'],
            marked: [
                { vare: 'korn', pris: 7, tid: 8 },
                { vare: 'ol', pris: 12, tid: 7 },
                { vare: 'redskap', pris: 17, tid: 9 },
            ],
        },
        stockholm: {
            tomter: 3,
            bygg: ['gruve', 'hogst', 'lager'],
            marked: [
                { vare: 'korn', pris: 6, tid: 1.8 },
                { vare: 'ol', pris: 13, tid: 7 },
            ],
        },
    },
    innland: [],
    land: { 'danzig|lubeck': 110 },
    is: [0.9, 0.18],
    storm: null,
    toll: [],
    venstre: [],
    kornby: 'Danzig',
    hovedvare: 'redskap',
    hjemby: 'danzig',
    mat: 'korn',
    oppdrag: [
        {
            tittel: 'Korn over havet',
            tekst: 'Selg 10 korn i Stockholm',
            maal: 10,
            lonn: 90,
            naa: (g) => g.solgtI('stockholm', 'korn'),
        },
        {
            tittel: 'Jern fra nord',
            tekst: 'Hent opp 12 jern i Stockholm',
            maal: 12,
            lonn: 100,
            naa: (g) => g.s.laget.jern,
        },
        {
            tittel: 'Når havet stenger',
            tekst: 'Selg 16 korn i Stockholm på én vinter, mens skipene ligger i havn',
            maal: 16,
            lonn: 120,
            naa: (g) => Math.max(g.s.vinter, g.s.bestVinter),
        },
        raadhus('Danzig'),
        {
            tittel: 'Østersjøens smeder',
            tekst: 'Selg 24 redskaper på ett år',
            maal: 24,
            lonn: 0,
            naa: (g) => Math.max(g.s.iAar, g.s.bestAar),
        },
    ],
    bragder: [
        rik,
        katedral('Danzig'),
        {
            id: 'ol',
            tittel: 'Øl til alle',
            tekst: 'Selg 5 øl i hver by',
            naa: (g) => g.byer.every((b) => g.solgtI(b.id, 'ol') >= 5),
        },
        {
            id: 'mett',
            tittel: 'Mett hele vinteren',
            tekst: 'Selg 24 korn i Stockholm på én vinter',
            naa: (g) => Math.max(g.s.vinter, g.s.bestVinter) >= 24,
        },
    ],
    stjerner: [7, 10],
    spaadom: 'Bøndene spår en lang vinter. Fyll lagrene i nord før havet stenger!',
    hint: (g) => {
        const s = g.s;
        if (s.oppdrag === 0) {
            if (!har(g, 'korngard'))
                return 'Rundt Danzig er det god jord. Trykk på byen og bygg en korngård.';
            if (!vei(g, 'danzig', 'stockholm') && !vei(g, 'danzig', 'visby'))
                return 'Stockholm trenger korn. Dra en sjøvei fra Danzig.';
            return 'Kornet høstes på sensommeren. Et lagerhus i Danzig gir plass til mer.';
        }
        if (s.oppdrag === 1) {
            if (!har(g, 'gruve')) return 'Det er jern i fjellet ved Stockholm. Bygg en gruve der.';
            return 'Gruvefolk må ha mat. Gruva står stille når kornet tar slutt.';
        }
        if (s.oppdrag === 2) {
            if (!har(g, 'lager', 'stockholm'))
                return 'Om vinteren seiler ingen skip. Bygg et lagerhus i Stockholm.';
            if (!s.byer.stockholm.spar)
                return 'Gå inn i Stockholm og trykk «Spar til vinteren», så lageret fylles opp.';
            return 'Fyll Stockholm med korn før havet stenger. Flere skip fra Danzig går fortere.';
        }
        if (!har(g, 'smie'))
            return 'Jern og ved blir til redskaper i en smie. Danzig betaler best.';
        if (s.oppdrag === 3) return 'Et rådhus er dyrt, men da betaler folk i byen mer for varene.';
        return '';
    },
    slutt: {
        tittel: 'Du holdt Østersjøen i gang!',
        fakta: 'Slik var det på ordentlig: Om vinteren lå skipene i havn, for stormer, mørke og is gjorde seilas farlig. Det som trengtes, måtte være på plass før vinteren. Kornet kom fra de store slettene rundt Danzig. Sverige hadde jern i fjellene og sendte det ut over Stockholm. Hver by hadde noe de andre manglet, og derfor trengte de hverandre.',
    },
};

const FREMMEDE = ['bergen', 'brugge', 'london'];
const NORD: Del = {
    id: 'nord',
    nr: 3,
    kart: new Sjokart(nordJson as unknown as Kart),
    startaar: 1380,
    startmark: 260,
    startdag: 0.3,
    byer: {
        hamburg: {
            tomter: 4,
            bygg: ['korngard', 'hogst', 'bokker', 'bryggeri', 'lager', 'katedral'],
            marked: [
                { vare: 'torrfisk', pris: 8, tid: 6 },
                { vare: 'klede', pris: 16, tid: 7 },
            ],
        },
        bergen: {
            tomter: 3,
            bygg: ['torrfisk', 'lager', 'kontor'],
            marked: [
                { vare: 'korn', pris: 6, tid: 5 },
                { vare: 'ol', pris: 14, tid: 6 },
                { vare: 'klede', pris: 22, tid: 6 },
            ],
        },
        brugge: {
            tomter: 3,
            bygg: ['veveri', 'lager', 'kontor'],
            marked: [
                { vare: 'torrfisk', pris: 12, tid: 5 },
                { vare: 'ol', pris: 13, tid: 6 },
                { vare: 'klede', pris: 15, tid: 8 },
            ],
        },
        london: {
            tomter: 3,
            bygg: ['sauegard', 'lager', 'kontor'],
            marked: [
                { vare: 'torrfisk', pris: 11, tid: 6 },
                { vare: 'klede', pris: 18, tid: 6 },
            ],
        },
    },
    innland: [],
    land: { 'brugge|hamburg': 60 },
    is: null,
    storm: [0.8, 0.94],
    toll: FREMMEDE,
    venstre: ['london'],
    kornby: 'Hamburg',
    hovedvare: 'klede',
    hjemby: 'hamburg',
    mat: 'torrfisk',
    oppdrag: [
        {
            tittel: 'Fisk mot korn',
            tekst: 'Skaff 10 tørrfisk i Bergen',
            maal: 10,
            lonn: 90,
            naa: (g) => g.s.laget.torrfisk,
        },
        {
            tittel: 'Ull over havet',
            tekst: 'Vev 10 klede i Brugge',
            maal: 10,
            lonn: 100,
            naa: (g) => g.s.laget.klede,
        },
        {
            tittel: 'Slutt på tollen',
            tekst: 'Bygg et kontor i en fremmed by',
            maal: 1,
            lonn: 100,
            naa: (g) => FREMMEDE.filter((b) => har(g, 'kontor', b)).length,
        },
        {
            tittel: 'Hansaens kontorer',
            tekst: 'Ha kontor i Bergen, Brugge og London',
            maal: 3,
            lonn: 120,
            naa: (g) => FREMMEDE.filter((b) => har(g, 'kontor', b)).length,
        },
        {
            tittel: 'Klede til alle',
            tekst: 'Selg 50 klede på ett år',
            maal: 50,
            lonn: 0,
            naa: (g) => Math.max(g.s.iAar, g.s.bestAar),
        },
    ],
    bragder: [
        rik,
        katedral('Hamburg'),
        {
            id: 'ol',
            tittel: 'Hamburger øl',
            tekst: 'Selg 10 øl i Bergen og 10 i Brugge',
            naa: (g) => g.solgtI('bergen', 'ol') >= 10 && g.solgtI('brugge', 'ol') >= 10,
        },
        {
            id: 'storby',
            tittel: 'Mat til storbyene',
            tekst: 'Få Hamburg, Brugge og London til å vokse to ganger',
            naa: (g) => ['hamburg', 'brugge', 'london'].every((b) => g.s.byer[b].nivaa > 1),
        },
    ],
    stjerner: [7, 10],
    spaadom: 'Kongene trenger penger til krig. I år er tollen ekstra høy!',
    hint: (g) => {
        const s = g.s;
        if (s.oppdrag === 0) {
            if (!har(g, 'korngard')) return 'Trykk på Hamburg og bygg en korngård.';
            if (!har(g, 'torrfisk'))
                return 'I Bergen kan du bytte korn mot tørrfisk. Bygg en tørrfiskbrygge der.';
            if (!vei(g, 'bergen', 'hamburg')) return 'Dra en sjøvei fra Hamburg til Bergen.';
            return 'Fiskerne vil ha korn for fisken. Et lagerhus i Hamburg gir plass til mer.';
        }
        if (s.oppdrag === 1) {
            if (!har(g, 'sauegard')) return 'England har mye ull. Bygg en sauegård i London.';
            if (!har(g, 'veveri')) return 'I Brugge kan de veve. Bygg et veveri der.';
            if (!vei(g, 'brugge', 'london')) return 'Ulla må til Brugge. Dra en sjøvei fra London.';
            return 'Tørrfisk selger godt i Brugge og London. Har de vei til Bergen?';
        }
        if (s.oppdrag < 4) {
            const klar = FREMMEDE.find((b) => !har(g, 'kontor', b) && g.tilKontor(b) === null);
            if (klar)
                return `${g.kart.by(klar).navn} vil gi deg egne rettigheter. Bygg et kontor der, så slipper du toll.`;
            const b = FREMMEDE.filter((x) => !har(g, 'kontor', x)).sort(
                (x, y) => (g.tilKontor(x) ?? 0) - (g.tilKontor(y) ?? 0)
            )[0];
            return b
                ? `Byen må trenge deg først. Selg ${g.tilKontor(b)} varer til i ${g.kart.by(b).navn}.`
                : '';
        }
        return s.oppdrag === 4 ? 'Bergen betaler best for klede. Får veveriet nok ull?' : '';
    },
    slutt: {
        tittel: 'Du har kontorer rundt hele Nordsjøen!',
        fakta: 'Slik var det på ordentlig: Hansaen hadde fire store kontorer i utlandet: i Bergen, Brugge, London og Novgorod. Kongene og byene trengte varene kjøpmennene kom med. Derfor fikk hansaen egne rettigheter, som lavere toll. I Bergen byttet de korn mot tørrfisk fra Nord-Norge. Kontoret deres lå på Bryggen, og husrekkene der kan du se i dag.',
    },
};

const FORBUND = ['stralsund', 'danzig', 'kampen'];
const KONGE: Del = {
    id: 'konge',
    nr: 4,
    kart: new Sjokart(kongeJson as unknown as Kart),
    startaar: 1367,
    startmark: 400,
    startdag: 0.4,
    byer: {
        lubeck: {
            tomter: 4,
            bygg: ['hogst', 'bokker', 'bryggeri', 'verft', 'lager', 'katedral'],
            marked: [
                { vare: 'korn', pris: 5, tid: 7 },
                { vare: 'klede', pris: 16, tid: 8 },
            ],
        },
        stralsund: {
            tomter: 3,
            bygg: ['hogst', 'verft', 'lager'],
            marked: [
                { vare: 'ol', pris: 12, tid: 9 },
                { vare: 'klede', pris: 18, tid: 9 },
            ],
        },
        danzig: {
            tomter: 4,
            bygg: ['korngard', 'hogst', 'bokker', 'lager'],
            marked: [
                { vare: 'ol', pris: 14, tid: 4 },
                { vare: 'klede', pris: 18, tid: 7 },
            ],
        },
        kampen: {
            tomter: 3,
            bygg: ['sauegard', 'veveri', 'lager'],
            marked: [
                { vare: 'korn', pris: 8, tid: 4 },
                { vare: 'ol', pris: 13, tid: 6 },
                { vare: 'ved', pris: 4, tid: 4 },
            ],
        },
        skanor: {
            tomter: 3,
            bygg: ['bryggeri', 'lager'],
            marked: [
                { vare: 'korn', pris: 7, tid: 4 },
                { vare: 'ol', pris: 13, tid: 4 },
                { vare: 'klede', pris: 22, tid: 5 },
            ],
        },
    },
    innland: [],
    land: { 'lubeck|stralsund': 20, 'danzig|stralsund': 60 },
    is: null,
    storm: null,
    toll: [],
    skipfart: 1.6,
    kongen: { by: 'skanor', havn: 'stralsund', vest: 'kampen' },
    venstre: ['lubeck'],
    kornby: 'Danzig',
    hovedvare: 'klede',
    hovedby: 'skanor',
    hjemby: 'lubeck',
    mat: 'korn',
    oppdrag: [
        {
            tittel: 'Byene må stå sammen',
            tekst: 'Selg 6 varer i Stralsund, i Danzig og i Kampen',
            maal: 18,
            lonn: 120,
            naa: (g) => FORBUND.reduce((n, b) => n + Math.min(6, g.handel(b)), 0),
        },
        {
            tittel: 'En felles flåte',
            tekst: 'Bygg 3 kogger',
            maal: 3,
            lonn: 120,
            naa: (g) => g.s.kongen.kogger,
        },
        {
            tittel: 'Fri vei i Øresund',
            tekst: 'Press kongens makt under 50',
            maal: 50,
            lonn: 100,
            naa: (g) => (g.s.kongen.fred ? 50 : Math.ceil(100 - g.s.kongen.makt)),
        },
        {
            tittel: 'Freden i Stralsund',
            tekst: 'Press kongens makt ned til 0',
            maal: 100,
            lonn: 150,
            naa: (g) => (g.s.kongen.fred ? 100 : Math.min(99, Math.floor(100 - g.s.kongen.makt))),
        },
        {
            tittel: 'Handel i fred',
            tekst: 'Selg 25 varer i Skanør på ett år',
            maal: 25,
            lonn: 0,
            naa: (g) => Math.max(g.s.iAar, g.s.bestAar),
        },
    ],
    bragder: [
        rik,
        katedral('Lübeck'),
        {
            id: 'flaate',
            tittel: 'Hele flåten',
            tekst: 'Ha 8 kogger før freden kommer',
            naa: (g) => g.s.kongen.kogger >= 8,
        },
    ],
    stjerner: [8, 11],
    spaadom: 'Kongen har fått nye venner. I år vokser makta hans fortere!',
    hint: (g) => {
        const s = g.s;
        const k = s.kongen;
        if (s.oppdrag === 0) {
            if (!har(g, 'korngard')) return 'Danzig har god jord. Bygg en korngård der.';
            if (!har(g, 'bryggeri'))
                return 'Alle byene vil ha øl. Bygg et bryggeri i Lübeck, med hogst og bøkker ved siden av.';
            if (!har(g, 'bokker')) return 'Øl må ha tønner. Bygg en bøkker.';
            if (!har(g, 'hogst')) return 'Bøkkeren trenger ved. Bygg skogshogst.';
            const uten = ['danzig', 'stralsund', 'kampen'].find(
                (b) => !s.ruter.some((r) => r.a === b || r.b === b)
            );
            if (uten) return `${g.kart.by(uten).navn} har ingen vei ennå. Koble den til de andre.`;
            const igjen = FORBUND.find((b) => g.handel(b) < 6);
            return igjen
                ? `${g.kart.by(igjen).navn} blir med når du har solgt ${6 - g.handel(igjen)} varer til der.`
                : '';
        }
        if (s.oppdrag === 1) {
            if (!har(g, 'veveri') || !har(g, 'sauegard'))
                return 'Seil lages av klede. Bygg sauegård og veveri i Kampen.';
            if (!har(g, 'verft'))
                return 'Nå er byene enige. Bygg et skipsverft i Lübeck eller Stralsund.';
            return 'Verftet trenger 3 ved og 3 klede til hver kogge.';
        }
        if (s.oppdrag < 4) {
            if (k.sulten) return 'Flåten har ikke mat! Send korn fra Danzig til Stralsund.';
            if (k.kogger < 5)
                return 'Flere kogger tar makta fra kongen fortere. Men alle må ha mat.';
            return 'Flåten stenger kongen inne. Pass på at det er korn i Stralsund.';
        }
        if (s.oppdrag === 4 && !s.ruter.some((r) => r.a === 'skanor' || r.b === 'skanor'))
            return 'Det er fred, og Skanør er åpen for handel. Dra en vei dit!';
        return '';
    },
    slutt: {
        tittel: 'Kongen måtte gi seg!',
        fakta: 'Slik var det på ordentlig: Kong Valdemar av Danmark tok Visby i 1361 og ville ha høyere toll i Øresund. I 1367 ble mange byer enige om å stå sammen mot ham. De bygde en felles flåte, stengte handelen og angrep borgene hans. I freden i Stralsund i 1370 fikk hansaen styre fire borger i Skåne i 15 år. Byene hadde ingen konge selv, men sammen var de sterkere enn én.',
    },
};

export const DELER: Record<DelId, Del> = { sild: SILD, oster: OSTER, nord: NORD, konge: KONGE };
