// Delene i den rolige utgaven av Hansaen. Hver del har sitt eget kart, sine byer og sin egen
// vri på årstidene. Reglene som gjelder alle delene, står i sild.ts.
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
export type DelId = 'sild' | 'oster';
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
    /** Varen som telles for hvert år, og maten som får byene til å vokse. */
    hovedvare: SildVare;
    mat: SildVare;
    oppdrag: Oppdrag[];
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
            bygg: ['hogst', 'bokker', 'salteri', 'lager', 'raadhus'],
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
    hovedvare: 'saltsild',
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
    stjerner: [6, 9],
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
            bygg: ['korngard', 'hogst', 'bokker', 'bryggeri', 'lager', 'raadhus'],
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
    hovedvare: 'redskap',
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

export const DELER: Record<DelId, Del> = { sild: SILD, oster: OSTER };
