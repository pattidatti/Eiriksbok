// Reglene i reisen gjennom Hansaen. Eleven setter opp produksjonen selv. Byene og de fem
// kapitlene er beskrevet i sildDeler.ts.
// Fagregelen i del 1: silda kommer til Øresund bare om høsten, og fersk sild råtner fort. Skal den kunne
// selges, må salt og tønner ligge klare i Skanør FØR silda kommer. Da kan folk spise fisk hele året.
// Ingenting kan tapes. Eleven løser oppdrag i sitt eget tempo.
import type { Verkslag, VerkSt } from './verden/storby';
import { type Hendelse, type Vei } from './felles';
import type { Verdensstat } from './verden/tilstand';
import {
    type Bestilling,
    type Folket,
    kanLeveres,
    kanSkrive,
    MAKS_BEST,
    nesteBrev,
    nyttFolk,
    person,
    type Person,
    VENNER,
} from './folk';
import {
    BYER,
    type Bragd,
    type Bydata,
    type Del,
    DELER,
    FARVANN,
    type Farvann,
    FREMMEDE,
    INNLAND,
    ISBYER,
    KONGEN,
    LANDEVEIER,
    varer,
    VESTPAA,
} from './sildDeler';

export type SildVare =
    | 'ved'
    | 'salt'
    | 'tonner'
    | 'sild'
    | 'saltsild'
    | 'korn'
    | 'ol'
    | 'jern'
    | 'redskap'
    | 'torrfisk'
    | 'ull'
    | 'klede'
    | 'pels'
    | 'voks'
    | 'tommer'
    | 'lin'
    | 'vin'
    | 'kobber'
    | 'solv'
    | 'vaapen'
    | 'olje'
    | 'silke'
    | 'krydder'
    | 'glass'
    | 'papir';
export const SILDVARER: SildVare[] = [
    'ved',
    'korn',
    'jern',
    'salt',
    'tonner',
    'sild',
    'saltsild',
    'ol',
    'redskap',
    'torrfisk',
    'ull',
    'klede',
    'pels',
    'voks',
    'tommer',
    'lin',
    'vin',
    'kobber',
    'solv',
    'vaapen',
    'olje',
    'silke',
    'krydder',
    'glass',
    'papir',
];
export const VARENAVN: Record<SildVare, string> = {
    ved: 'ved',
    salt: 'salt',
    tonner: 'tønner',
    sild: 'fersk sild',
    saltsild: 'saltsild',
    korn: 'korn',
    ol: 'øl',
    jern: 'jern',
    redskap: 'redskaper',
    torrfisk: 'tørrfisk',
    ull: 'ull',
    klede: 'klede',
    pels: 'pels',
    voks: 'voks',
    tommer: 'tømmer',
    lin: 'lin',
    vin: 'vin',
    kobber: 'kobber',
    solv: 'sølv',
    vaapen: 'våpen',
    olje: 'olivenolje',
    silke: 'silke',
    krydder: 'krydder',
    glass: 'glass',
    papir: 'papir',
};

export type Byggslag =
    | 'hogst'
    | 'saltverk'
    | 'bokker'
    | 'fiske'
    | 'salteri'
    | 'lager'
    | 'korngard'
    | 'gruve'
    | 'bryggeri'
    | 'smie'
    | 'torrfisk'
    | 'sauegard'
    | 'veveri'
    | 'pelshandel'
    | 'voksbod'
    | 'sagbruk'
    | 'linaker'
    | 'vinhus'
    | 'kobbergruve'
    | 'solvgruve'
    | 'vaapensmie'
    | 'saltdam'
    | 'oljepresse'
    | 'silkebod'
    | 'krydderbod'
    | 'glassverk'
    | 'papirmolle'
    | 'kontor'
    | 'verft'
    | 'katedral'
    | 'raadhus'
    | 'boder'
    /** Eies av et annet handelshus (verden/rival.ts). */
    | 'rivalhus';
interface Bygg {
    navn: string;
    pris: number;
    inn: SildVare[];
    ut: SildVare | null;
    /** Hvor mye som kommer ut hver gang, og hvor mange sekunder det tar. */
    antall: number;
    tid: number;
    tekst: string;
    /** Når på året arbeidet kan gjøres, fra 0 til 1. */
    sesong?: [number, number];
    /** Kan ikke utvides. */
    fast?: true;
    /** Hvor mange av hver vare som går med hver gang. Vanligvis én. */
    mengde?: number;
}
export const BYGG: Record<Byggslag, Bygg> = {
    hogst: {
        navn: 'Skogshogst',
        pris: 40,
        inn: [],
        ut: 'ved',
        antall: 1,
        tid: 2.6,
        tekst: 'Feller trær til ved og planker.',
    },
    saltverk: {
        navn: 'Saltverk',
        pris: 60,
        inn: ['ved'],
        ut: 'salt',
        antall: 2,
        tid: 4,
        tekst: 'Koker saltvann fra grunnen til det bare er salt igjen. Det trengs mye ved.',
    },
    bokker: {
        navn: 'Bøkker',
        pris: 50,
        inn: ['ved'],
        ut: 'tonner',
        antall: 1,
        tid: 3.2,
        tekst: 'En bøkker lager tønner av tre.',
    },
    fiske: {
        navn: 'Fiskebuer',
        pris: 50,
        inn: [],
        ut: 'sild',
        antall: 1,
        tid: 1,
        tekst: 'Fisker sild. Den kommer bare om høsten.',
        sesong: [0.58, 0.92],
    },
    salteri: {
        navn: 'Salteri',
        pris: 70,
        inn: ['sild', 'salt', 'tonner'],
        ut: 'saltsild',
        antall: 1,
        tid: 0.8,
        tekst: 'Renser silda og legger den i tønner med salt. Da holder den seg lenge.',
    },
    lager: {
        navn: 'Lagerhus',
        pris: 50,
        inn: [],
        ut: null,
        antall: 0,
        tid: 1,
        tekst: 'Gir plass til mer av hver vare.',
    },
    korngard: {
        navn: 'Korngård',
        pris: 50,
        inn: [],
        ut: 'korn',
        antall: 1,
        tid: 0.75,
        tekst: 'Dyrker korn på de store slettene rundt byen.',
        sesong: [0.45, 0.75],
    },
    gruve: {
        navn: 'Jerngruve',
        pris: 70,
        inn: ['korn'],
        ut: 'jern',
        antall: 2,
        tid: 4,
        tekst: 'Henter jern ut av fjellet. Gruvefolkene må ha korn å spise.',
    },
    bryggeri: {
        navn: 'Bryggeri',
        pris: 60,
        inn: ['korn', 'tonner'],
        ut: 'ol',
        antall: 2,
        tid: 4,
        tekst: 'Brygger øl av korn. Nesten alle drakk svakt øl til maten.',
    },
    smie: {
        navn: 'Smie',
        pris: 80,
        inn: ['jern', 'ved'],
        ut: 'redskap',
        antall: 1,
        tid: 2.6,
        tekst: 'Smir ploger, økser og spader av jern.',
    },
    torrfisk: {
        navn: 'Tørrfiskbrygge',
        pris: 60,
        inn: ['korn'],
        ut: 'torrfisk',
        antall: 2,
        tid: 3,
        tekst: 'Fiskere fra Nordland kommer med tørket torsk og vil ha korn for den. Tørrfisk kan ligge i årevis.',
    },
    sauegard: {
        navn: 'Sauegård',
        pris: 50,
        inn: [],
        ut: 'ull',
        antall: 1,
        tid: 2.4,
        tekst: 'Klipper sauene. Engelsk ull var regnet som den beste.',
    },
    veveri: {
        navn: 'Veveri',
        pris: 80,
        inn: ['ull'],
        ut: 'klede',
        antall: 1,
        tid: 2.6,
        tekst: 'Vever ull til klede, et tykt og varmt stoff som mange ville ha.',
    },
    pelshandel: {
        navn: 'Pelshandel',
        pris: 70,
        inn: ['klede'],
        ut: 'pels',
        antall: 3,
        tid: 4,
        tekst: 'Jegere kommer med skinn fra de store skogene, mest av ekorn. De vil ha klede for skinnene.',
    },
    voksbod: {
        navn: 'Voksbod',
        pris: 60,
        inn: ['salt'],
        ut: 'voks',
        antall: 2,
        tid: 3,
        tekst: 'Bønder samler voks fra ville bier i skogen. De vil ha salt for den.',
    },
    sagbruk: {
        navn: 'Tømmerplass',
        pris: 70,
        inn: ['korn'],
        ut: 'tommer',
        antall: 3,
        tid: 4,
        tekst: 'Hogger store trær og fløter dem ned til byen. Hoggerne må ha korn å spise.',
    },
    linaker: {
        navn: 'Linåker',
        pris: 60,
        inn: [],
        ut: 'lin',
        antall: 1,
        tid: 2.6,
        tekst: 'Dyrker lin. Av stilkene lager folk tråd til skjorter, seil og tau.',
    },
    vinhus: {
        navn: 'Vinhus',
        pris: 90,
        inn: ['tonner'],
        ut: 'vin',
        antall: 2,
        tid: 4,
        tekst: 'Kjøper vin fra bøndene langs elva og tapper den på tønner.',
    },
    kobbergruve: {
        navn: 'Kobbergruve',
        pris: 80,
        inn: ['korn'],
        ut: 'kobber',
        antall: 2,
        tid: 4,
        tekst: 'Henter kobber ut av fjellene. Av kobber laget folk kjeler, klokker og tak på kirkene.',
    },
    solvgruve: {
        navn: 'Sølvgruve',
        pris: 110,
        inn: ['korn'],
        ut: 'solv',
        antall: 3,
        tid: 5,
        tekst: 'Hogger sølv ut av fjellet. Det er tungt og mørkt der nede, og gruvefolkene spiser mye.',
    },
    vaapensmie: {
        navn: 'Våpensmie',
        pris: 110,
        inn: ['jern', 'kobber'],
        ut: 'vaapen',
        antall: 1,
        tid: 2.8,
        tekst: 'Smir sverd, hjelmer og rustninger av jern, med pynt av kobber.',
    },
    saltdam: {
        navn: 'Saltdammer',
        pris: 60,
        inn: [],
        ut: 'salt',
        antall: 1,
        tid: 0.9,
        tekst: 'Slipper havet inn i grunne dammer. Sola tørker bort vannet, og saltet ligger igjen. Det trengs ikke ved.',
        sesong: [0.4, 0.75],
    },
    oljepresse: {
        navn: 'Oljepresse',
        pris: 80,
        inn: ['tonner'],
        ut: 'olje',
        antall: 2,
        tid: 3.6,
        tekst: 'Knuser oliven og presser ut oljen. Folk brukte den til mat, lamper og såpe.',
    },
    silkebod: {
        navn: 'Silkeverksted',
        pris: 140,
        inn: ['klede'],
        ut: 'silke',
        antall: 2,
        tid: 5,
        tekst: 'Larver spinner tråden, og folk vever den til skinnende stoff. De bytter den mot varmt klede fra nord.',
    },
    krydderbod: {
        navn: 'Krydderhandel',
        pris: 140,
        inn: ['solv'],
        ut: 'krydder',
        antall: 3,
        tid: 5,
        tekst: 'Pepper og kanel kommer med skip og kameler fra India. Selgerne vil ha sølv for det.',
    },
    glassverk: {
        navn: 'Glassverk',
        pris: 120,
        inn: ['ved', 'salt'],
        ut: 'glass',
        antall: 1,
        tid: 2.8,
        tekst: 'Smelter sand til glass i ovner som brenner dag og natt, og blåser det til flasker og beger.',
    },
    papirmolle: {
        navn: 'Papirmølle',
        pris: 90,
        inn: ['lin'],
        ut: 'papir',
        antall: 2,
        tid: 3.6,
        tekst: 'Banker gamle filler av lin til grøt og lager ark av den. Papir var mye billigere enn skinn.',
    },
    kontor: {
        navn: 'Kontor',
        pris: 500,
        inn: [],
        ut: null,
        antall: 0,
        tid: 1,
        tekst: 'Her bor og arbeider hansakjøpmennene. De har fått egne rettigheter av kongen eller byen.',
        fast: true,
    },
    verft: {
        navn: 'Skipsverft',
        pris: 800,
        inn: ['ved', 'klede'],
        ut: null,
        antall: 0,
        tid: 12,
        mengde: 3,
        tekst: 'Bygger kogger til den felles flåten. De trenger planker til skroget og klede til seilet.',
        fast: true,
    },
    katedral: {
        navn: 'Katedral',
        pris: 2500,
        inn: [],
        ut: null,
        antall: 0,
        tid: 1,
        tekst: 'Rike kjøpmenn ga penger til store kirker. Ofte tok det over hundre år å bygge dem.',
    },
    raadhus: {
        navn: 'Rådhus',
        pris: 450,
        inn: [],
        ut: null,
        antall: 0,
        tid: 1,
        tekst: 'Her møtes kjøpmennene som styrer byen. Folk kommer langveisfra for å handle.',
        fast: true,
    },
    rivalhus: {
        navn: 'Et annet handelshus',
        pris: 0,
        inn: [],
        ut: null,
        antall: 0,
        tid: 1,
        tekst: 'Her selger noen andre varene sine.',
        fast: true,
    },
    boder: {
        navn: 'Boder',
        pris: 80,
        inn: [],
        ut: null,
        antall: 0,
        tid: 1,
        tekst: 'Små utsalg der folk kan kjøpe varene dine hver dag, ikke bare når det er marked.',
        fast: true,
    },
};

export const TALL = {
    /** Ett år, i sekunder. */
    aar: 84,
    plass: 12,
    lagerhus: 16,
    /** Så lenge en tønne fersk sild holder seg på land, i snitt. */
    raatner: 16,
    vogn: { last: 5, fart: 32, kai: 1.4, pris: 25 },
    skip: { last: 10, fart: 52, kai: 2, pris: 45 },
    /** Det koster å la en by vokse, trinn for trinn. */
    vokser: [100, 700, 3000],
    /** Så mye fortere et bygg arbeider for hvert trinn, og så mye mer folk betaler i en by med rådhus. */
    trinn: 0.8,
    raadhus: 1.25,
    /** Dagen på året da Stockholm begynner å spare korn til vinteren. */
    sparer: 0.6,
    /** Så mye mer folk betaler i en by der eleven har en venn. */
    venn: 1.1,
    /** Så stor del av salget fremmede byer tar i toll, vanligvis og i dyre år. */
    toll: [0.5, 0.75],
    /** Det eleven får for hvert sted han eller hun finner på kartet. */
    funn: 15,
    /** Så mye må være solgt i en by før hansaen får ha kontor der. */
    kontor: 25,
    /** Farten skipene holder i høststormene. */
    storm: 0.6,
    /** Kongen i del 4. Makta går fra 100 til 0. */
    konge: {
        kogger: 10,
        /** Sekunder en kogge klarer seg på ett korn. */
        mat: 13,
        /** Så mye makt hver kogge tar fra kongen hvert sekund, og så mye han får igjen. */
        press: 0.15,
        vekst: [0.15, 0.28],
        /** Over dette tar kongens skip varer i Øresund. */
        sundet: 50,
    },
    /** Sjørøverne i del 5. */
    rovere: {
        /** Så mange skip ligger det i hvert farvann. */
        skip: 6,
        /** Sekunder til de får et nytt skip, vanligvis og i et uvanlig år. */
        nytt: [36, 24],
        /** Sekunder de holder seg unna etter et ran, og etter en kamp. */
        ro: 7,
        gjem: 14,
        /** Lønna for hvert skip vaktene jager bort. */
        lonn: 150,
        /** Prisen for et vaktskip i del 1. Den stiger som alt annet. */
        vakt: 60,
        fart: 45,
    },
};

export type Veislag = 'land' | 'sjo';
export interface Farkost {
    id: number;
    fra: string;
    til: string;
    d: number;
    kai: number;
    last: Partial<Record<SildVare, number>>;
    /** Har kongen vært om bord på denne turen? */
    tatt?: boolean;
}
export interface Kongen {
    makt: number;
    kogger: number;
    /** Hvor mye av neste korn som er spist. */
    spist: number;
    sulten: boolean;
    /** I år: sekunder flåten sultet, og varer kongen tok. */
    sultet: number;
    tok: number;
    fred: boolean;
}
/** Sjørøverne i del 5, og hvordan det går i hvert farvann. */
export interface Rovere {
    /** Skip igjen, sekunder til neste skip kommer, og sekunder de holder seg i ro etter et ran og en kamp. */
    skip: Record<string, number>;
    ny: Record<string, number>;
    ro: Record<string, number>;
    gjem: Record<string, number>;
    jaget: number;
    /** Varer de tok i år. */
    tok: number;
    /** De lar skipene være til da, hvis eleven har betalt dem. */
    fredTil: number;
    /** Vaktskip byene spleiser på. */
    gratis: number;
}
export interface Vakt {
    fra: string;
    d: number;
}
export interface Rute {
    id: number;
    slag: Veislag;
    a: string;
    b: string;
    farkoster: Farkost[];
    /** Varene eleven ikke vil ha med på denne veien. */
    stopp: SildVare[];
    /** Hvor fulle farkostene pleier å være, fra 0 til 1. */
    fylt?: number;
    /** Vaktskipet som seiler fram og tilbake og holder sjørøverne unna. */
    vakt?: Vakt;
}
export interface ByggSt {
    slag: Byggslag;
    /** 1, 2 eller 3. */
    trinn: number;
    /** 0-1: hvor langt arbeidet er kommet. Null når det venter. */
    del: number | null;
    /** Varene som mangler akkurat nå. */
    mangler: SildVare[];
    /** Sekunder uten arbeid. */
    stille: number;
    /** Hvor mye av tida bygget har arbeidet i det siste, fra 0 til 1. */
    flid?: number;
}
export interface BySt {
    id: string;
    lager: Record<SildVare, number>;
    tomter: (ByggSt | null)[];
    marked: number[];
    solgt: Partial<Record<SildVare, number>>;
    /** Det folk har fått siden byen vokste sist. */
    spist: Partial<Record<SildVare, number>>;
    nivaa: number;
    raatt: number;
    /** De store byggverkene, i byene som har slike (verden/storby.ts). */
    verk?: Partial<Record<Verkslag, VerkSt>>;
}
export interface Sesong {
    laget: number;
    raatnet: number;
    /** Sekunder et bygg sto stille fordi varen manglet, eller en by var tom for den. */
    mangel: Partial<Record<string, number>>;
}
/** Alt som må lagres. Ren JSON, så spillet kan fortsette en annen dag. */
export interface Tilstand {
    v: 3;
    /** Kapittelet, fra 0, og tida da det begynte. */
    kap: number;
    kapTid: number;
    /** Stjernene for kapitlene som er ferdige. */
    stjerner: number[];
    startet: boolean;
    tid: number;
    mark: number;
    byer: Record<string, BySt>;
    ruter: Rute[];
    nr: number;
    oppdrag: number;
    /** Laget og solgt i alt, solgt i år, og mest solgt på ett år. */
    laget: Record<SildVare, number>;
    solgt: Record<SildVare, number>;
    iAar: Partial<Record<SildVare, number>>;
    bestAar: Partial<Record<SildVare, number>>;
    /** Korn solgt i Stockholm mens havet er stengt. */
    vinter: number;
    bestVinter: number;
    /** Notater fra sesongen, til rapporten etterpå. */
    sesong: Sesong;
    raatnet: number;
    /** Toll betalt i hver by i år. */
    toll: Record<string, number>;
    /** Ekstramålene eleven har nådd. */
    bragder: string[];
    kongen: Kongen;
    /** Sekunder siden noe ble solgt, og hvor mange lån eleven har fått. */
    tomt: number;
    laan: number;
    /** Handelen i hver by da kapittelet begynte. */
    handelFor: Record<string, number>;
    folk: Folket;
    rovere: Rovere;
    /** Stedene eleven har funnet på kartet (funn.ts). */
    funn: string[];
    /** Bare i den åpne verdenen (verden/verden.ts). */
    verden?: Verdensstat;
}

const landveier = new Map<string, Vei>();
/** Veien over land: nesten rett, med en liten sving. */
function landvei(del: Del, a: string, b: string, bue: number): Vei {
    const kart = del.kart;
    const k = `${del.id}|${a}|${b}`;
    const v = landveier.get(k);
    if (v) return v;
    const [p, q] = a < b ? [kart.by(a), kart.by(b)] : [kart.by(b), kart.by(a)];
    const [dx, dy] = [q.x - p.x, q.y - p.y];
    const pkt: number[] = [];
    for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const o = Math.sin(t * Math.PI * 2) * (bue ? 0.02 : 0.06);
        pkt.push(p.x + dx * t - dy * o, p.y + dy * t + dx * o + bue * 4 * t * (1 - t));
    }
    if (a > b) {
        const s: number[] = [];
        for (let i = pkt.length - 2; i >= 0; i -= 2) s.push(pkt[i], pkt[i + 1]);
        pkt.splice(0, pkt.length, ...s);
    }
    const l = [0];
    for (let i = 2; i < pkt.length; i += 2)
        l.push(l[l.length - 1] + Math.hypot(pkt[i] - pkt[i - 2], pkt[i + 1] - pkt[i - 1]));
    const ny = { p: pkt, l, lengde: l[l.length - 1] };
    landveier.set(k, ny);
    return ny;
}

const tomt = () => Object.fromEntries(SILDVARER.map((v) => [v, 0])) as Record<SildVare, number>;
const nyKonge = (): Kongen => ({
    makt: 100,
    kogger: 0,
    spist: 0,
    sulten: false,
    sultet: 0,
    tok: 0,
    fred: false,
});
const nyeRovere = (): Rovere => ({
    skip: {},
    ny: {},
    ro: {},
    gjem: {},
    jaget: 0,
    tok: 0,
    fredTil: 0,
    gratis: 0,
});
export const nySesong = (): Sesong => ({ laget: 0, raatnet: 0, mangel: {} });
const mellom = (d: number, [a, b]: [number, number]) => (a < b ? d >= a && d < b : d >= a || d < b);

export const nyBy = (id: string, data: Bydata): BySt => ({
    id,
    lager: tomt(),
    tomter: Array(data.tomter).fill(null),
    marked: data.marked.map((m) => m.tid),
    solgt: {},
    spist: {},
    nivaa: 0,
    raatt: 0,
});

export const nyTilstand = (): Tilstand => ({
    v: 3,
    kap: 0,
    kapTid: 0,
    stjerner: [],
    startet: false,
    tid: 0,
    mark: 200,
    byer: {},
    ruter: [],
    nr: 1,
    oppdrag: 0,
    laget: tomt(),
    solgt: tomt(),
    iAar: {},
    bestAar: {},
    vinter: 0,
    bestVinter: 0,
    sesong: nySesong(),
    raatnet: 0,
    toll: {},
    bragder: [],
    kongen: nyKonge(),
    tomt: 0,
    laan: 0,
    handelFor: {},
    folk: nyttFolk(),
    rovere: nyeRovere(),
    funn: [],
});

/** Lønna for en bestilling, i forhold til det varene koster, kapittel for kapittel. */
const BESTLONN = [1.2, 1.6, 2.2, 3, 3.6];

/** Varer folk gjerne kjøper, men som også trengs i et verksted. Folk nøyer seg med litt mindre, så noe kommer fram. */
const SPARES: SildVare[] = ['klede', 'pels', 'solv', 'kobber', 'lin', 'redskap'];

export class Sild {
    s: Tilstand;
    hendelser: Hendelse[] = [];

    constructor(lagret?: Tilstand) {
        this.s = lagret ?? nyTilstand();
        this.fyllUt();
        this.nyeByer();
        this.hendelser = [];
    }

    /** Reiser som ble lagret før folkene, sjørøverne og de nye varene kom med. */
    private fyllUt() {
        const s = this.s;
        s.folk ??= nyttFolk();
        s.rovere ??= nyeRovere();
        s.funn ??= [];
        for (const b of Object.values(s.byer)) {
            b.lager = { ...tomt(), ...b.lager };
            for (const m of this.bydata(b.id).marked.slice(b.marked.length)) b.marked.push(m.tid);
        }
        s.laget = { ...tomt(), ...s.laget };
        s.solgt = { ...tomt(), ...s.solgt };
    }

    // Reisen og den åpne verdenen (verden/verden.ts) deler reglene. Det som skiller dem, spørres det om her.
    /** Alle byene som finnes, også de eleven ikke har sett ennå. */
    get alleByer(): Record<string, Bydata> {
        return BYER;
    }
    bydata(by: string): Bydata {
        return this.alleByer[by];
    }
    /** Hvor mye landeveien buer, og kapittelet den åpner i. */
    protected landevei(a: string, b: string): [number, number] | undefined {
        return LANDEVEIER[a < b ? `${a}|${b}` : `${b}|${a}`];
    }
    /** Byer uten havn. */
    innland(by: string): boolean {
        return by === INNLAND;
    }
    /** Byer der havet fryser om vinteren. */
    protected isby(by: string) {
        return ISBYER.includes(by);
    }
    /** Farvannene der det kan ligge sjørøvere, og om de er med i spillet nå. */
    get farvannene(): Farvann[] {
        return FARVANN;
    }
    protected get harRovere() {
        return this.del.id === 'pels';
    }
    /** Kan personen skrive til eleven nå? */
    kjenner(p: Person) {
        return !p.verden && this.naadd(...p.fra);
    }
    /** Hvor godt en bestilling betales, og hvor mye mer folk ber om enn i starten. */
    get bestilling() {
        return { lonn: BESTLONN[this.s.kap], mer: this.s.kap };
    }
    /** Det folk betaler for varen, før venner, rådhus og toll. */
    markedspris(_by: string, m: { vare: SildVare; pris: number }) {
        return m.pris;
    }

    /** Kapittelet eleven er i. */
    get del(): Del {
        return DELER[this.s.kap];
    }
    get kart() {
        return this.del.kart;
    }
    /** Er vi kommet til dette kapittelet og oppdraget? */
    protected naadd(kap: number, oppdrag: number) {
        return this.s.kap > kap || (this.s.kap === kap && this.s.oppdrag >= oppdrag);
    }
    private lagesNaa = { k: '', v: new Set<SildVare>() };
    /**
     * Kan eleven få tak i varen nå? Ja, når et bygg som lager den, er åpnet i en by på kartet, og det samme
     * gjelder alt bygget trenger. Ingen i spillet skal be om noe som ikke kan lages ennå.
     */
    kanLages(v: SildVare) {
        const k = `${this.s.kap}|${this.s.oppdrag}|${this.krigen}|${this.byer.length}`;
        if (this.lagesNaa.k === k) return this.lagesNaa.v.has(v);
        const kan = new Set<SildVare>();
        const bygg = this.byer
            .filter((b) => !this.lukket(b.id))
            .flatMap((b) => this.bydata(b.id).bygg)
            .filter(([, kap, oppdrag]) => this.naadd(kap, oppdrag))
            .map(([slag]) => BYGG[slag]);
        for (let n = -1; n < kan.size;) {
            n = kan.size;
            for (const b of bygg) if (b.ut && b.inn.every((x) => kan.has(x))) kan.add(b.ut);
        }
        this.lagesNaa = { k, v: kan };
        return kan.has(v);
    }
    /** Er bygget åpnet i denne byen? */
    protected aapnet(by: string, slag: Byggslag) {
        return this.bydata(by).bygg.some(
            ([x, kap, oppdrag]) => x === slag && this.naadd(kap, oppdrag)
        );
    }
    /** Sekunder på klokka til eleven. Tida går roligere når det er mye å holde styr på. */
    sek(t: number) {
        return Math.round(t / this.del.tempo);
    }
    /** Byene dukker opp på kartet når eleven er kommet langt nok. */
    protected nyeByer() {
        for (const [id, b] of Object.entries(this.alleByer))
            if (!this.s.byer[id] && this.naadd(...b.fra)) {
                this.s.byer[id] = nyBy(id, b);
                this.si('ny-by', { by: id });
            }
    }
    /** Handelen i byen siden dette kapittelet begynte. */
    nyHandel(by: string) {
        return by in this.s.byer ? this.handel(by) - (this.s.handelFor[by] ?? 0) : 0;
    }
    /** Årene kapittelet har vart, regnet fra 1. */
    get kapAar() {
        return Math.floor((this.s.tid - this.s.kapTid) / TALL.aar) + 1;
    }
    get sisteDel() {
        return this.s.kap === DELER.length - 1;
    }
    /** Videre til neste kapittel. Alt eleven har bygd, blir med. */
    nesteKapittel() {
        const s = this.s;
        if (!this.ferdig || this.sisteDel) return false;
        const lengder = s.ruter.map((r) => this.vei(r.slag, r.a, r.b).lengde);
        s.kap++;
        s.oppdrag = 0;
        s.kapTid = s.tid;
        s.iAar = {};
        s.bestAar = {};
        s.vinter = s.bestVinter = 0;
        s.sesong = nySesong();
        s.handelFor = Object.fromEntries(this.byer.map((b) => [b.id, this.handel(b.id)]));
        // Kartet er tegnet på nytt, så skipene flyttes like langt ut på den nye veien
        s.ruter.forEach((r, i) => {
            const k = this.vei(r.slag, r.a, r.b).lengde / lengder[i];
            for (const f of r.farkoster) f.d *= k;
        });
        this.nyeByer();
        // Tar kongen byen, faller bestillingen derfra bort
        s.folk.best = s.folk.best.filter((b) => kanLeveres(this, b) && this.kanLages(b.vare));
        if (s.folk.brev && !kanSkrive(this, s.folk.brev)) s.folk.brev = null;
        if (this.del.id === 'konge') this.si('kongen');
        return true;
    }

    get byer() {
        return Object.values(this.s.byer);
    }
    get aar() {
        return Math.floor(this.s.tid / TALL.aar);
    }
    /** Hvor langt på året det er, fra 0 til 1. */
    get dag() {
        return (this.s.tid / TALL.aar) % 1;
    }
    /** Er sesongen for fiske eller innhøsting i gang? */
    iSesong(slag: Byggslag) {
        const s = BYGG[slag].sesong;
        return !s || mellom(this.dag, s);
    }
    get host() {
        return this.iSesong('fiske');
    }
    /** Hvert tredje år er uvanlig: mye sild i del 1, lang vinter i del 2. */
    uvanlig(aar: number) {
        return aar >= 2 && aar % 3 === 2;
    }
    /** Når isen går. En lang vinter varer lenger utpå våren. */
    get vinteren(): [number, number] | null {
        const is = this.del.is;
        return is && [is[0], is[1] + (this.uvanlig(this.aar) ? 0.09 : 0)];
    }
    get stengt() {
        return !!this.vinteren && mellom(this.dag, this.vinteren);
    }
    /** Høststormene på Nordsjøen. Da går skipene saktere. */
    get storm() {
        return !!this.del.storm && mellom(this.dag, this.del.storm);
    }
    /** Byen kongen holder stengt til det blir fred. */
    lukket(by: string) {
        return this.krigen && by === KONGEN.by;
    }
    /** Er striden med kongen i gang? */
    get krigen() {
        return this.del.id === 'konge' && !this.s.kongen.fred;
    }
    /** Er sjørøverne kommet, og er det noen igjen av dem? */
    get roverne() {
        return Object.values(this.s.rovere.skip).some((n) => n > 0);
    }
    /** Lar sjørøverne skipene være fordi eleven har betalt? */
    get betalt() {
        return this.s.tid < this.s.rovere.fredTil;
    }
    /** Farvannene sjørøverne er jaget bort fra. */
    get frie() {
        return Object.values(this.s.rovere.skip).filter((n) => !n).length;
    }
    /** Farvannene denne sjøveien går gjennom, og hvor langt ute på veien de ligger. */
    farvann(slag: Veislag, a: string, b: string): { id: string; d: number }[] {
        if (slag !== 'sjo' || !this.harRovere) return [];
        const { farvannene } = this;
        return farvannene
            .map((w) => ({ id: w.id, ...this.naermest(a, b, w) }))
            .filter((w, i) => w.naer < farvannene[i].r)
            .map(({ id, d }) => ({ id, d }));
    }
    /** Farvannene på denne veien der det fortsatt ligger sjørøvere. */
    farlig(r: Rute) {
        return this.farvann(r.slag, r.a, r.b)
            .map((w) => w.id)
            .filter((id) => this.s.rovere.skip[id] > 0);
    }
    vaktpris() {
        const r = this.s.rovere;
        if (r.gratis) return 0;
        // Et verft i en av byene bygger dem billigere
        const verft = this.byer.some((b) => this.antall(b.id, 'verft'));
        const k = verft ? 0.6 : 1;
        return Math.round((TALL.rovere.vakt * this.del.dyrere * k) / 10) * 10;
    }
    kjopVakt(id: number): boolean {
        const r = this.s.ruter.find((x) => x.id === id);
        const pris = this.vaktpris();
        if (!r || r.vakt || this.s.mark < pris || !this.farlig(r).length) return false;
        if (this.s.rovere.gratis) this.s.rovere.gratis--;
        this.s.mark -= pris;
        r.vakt = { fra: r.a, d: 0 };
        this.si('vakt', { by: r.a });
        return true;
    }

    /** Veien gjennom farvannet som trenger vaktskip mest: den der det seiler flest skip. */
    vaktvei(farvann: string): Rute | null {
        const mulig = this.s.ruter.filter((r) => !r.vakt && this.farlig(r).includes(farvann));
        return mulig.sort((a, b) => b.farkoster.length - a.farkoster.length)[0] ?? null;
    }

    /** Ligger skipene på denne veien i havn til isen går? */
    frosset(r: Rute) {
        return r.slag === 'sjo' && this.stengt && (this.isby(r.a) || this.isby(r.b));
    }
    /** Stopper kongen skipene i Øresund? */
    get sundetStengt() {
        return this.krigen && this.s.kongen.makt >= TALL.konge.sundet;
    }
    /** Ekstramålene fra alle kapitlene til nå. */
    get bragder(): Bragd[] {
        return DELER.slice(0, this.s.kap + 1).flatMap((d) => d.bragder);
    }
    /** Ekstramålene som er nådd eller går an å nå nå. */
    get bragderNaa() {
        return this.bragder.filter((b) => this.s.bragder.includes(b.id) || (b.kan?.(this) ?? true));
    }
    /** Hvor stor del av salget byen tar i toll. */
    toll(by: string) {
        if (!FREMMEDE.includes(by) || this.antall(by, 'kontor')) return 0;
        return TALL.toll[this.uvanlig(this.aar) ? 1 : 0];
    }
    /** Alt som er solgt i byen til nå. */
    handel(by: string) {
        return Object.values(this.s.byer[by]?.solgt ?? {}).reduce((n, x) => n + x, 0);
    }
    /** Det neste som skjer i året, til linja øverst. */
    get neste(): { tekst: string; sek: number } {
        const til = (d: number) => ((d - this.dag + 1) % 1) * TALL.aar;
        const v = this.vinteren;
        if (this.del.id === 'konge') {
            const [a, b] = BYGG.korngard.sesong!;
            return this.iSesong('korngard')
                ? { tekst: 'Kornet er høstet om', sek: til(b) }
                : { tekst: 'Kornet er modent om', sek: til(a) };
        }
        if (this.del.storm) {
            const [a, b] = BYGG.korngard.sesong!;
            const [c, d] = this.del.storm;
            if (this.storm) return { tekst: 'Stormen gir seg om', sek: til(d) };
            if (this.dag >= d || this.dag < a) return { tekst: 'Kornet er modent om', sek: til(a) };
            if (this.dag < b) return { tekst: 'Kornet er høstet om', sek: til(b) };
            return { tekst: 'Stormene kommer om', sek: til(c) };
        }
        // Silda er ikke noe å vente på før Skanør er på kartet
        if (!v && !('skanor' in this.s.byer)) return { tekst: 'Nytt år om', sek: til(0) };
        if (!v) {
            const [a, b] = BYGG.fiske.sesong!;
            return this.host
                ? { tekst: 'Silda drar om', sek: til(b) }
                : { tekst: 'Silda kommer om', sek: til(a) };
        }
        const [a, b] = BYGG.korngard.sesong!;
        if (this.stengt) return { tekst: 'Havet åpner om', sek: til(v[1]) };
        if (this.dag < a) return { tekst: 'Kornet er modent om', sek: til(a) };
        if (this.dag < b) return { tekst: 'Kornet er høstet om', sek: til(b) };
        return { tekst: 'Havet stenger om', sek: til(v[0]) };
    }
    solgtI(by: string, v: SildVare) {
        return this.s.byer[by]?.solgt[v] ?? 0;
    }
    get ferdig() {
        return this.s.oppdrag >= this.del.oppdrag.length;
    }

    si(type: string, h: Partial<Hendelse> = {}) {
        this.hendelser.push({ type, ...h });
    }

    antall(by: string, slag: Byggslag) {
        return this.s.byer[by]?.tomter.filter((t) => t?.slag === slag).length ?? 0;
    }

    plass(by: string) {
        let n = TALL.plass;
        for (const t of this.s.byer[by].tomter)
            if (t?.slag === 'lager') n += TALL.lagerhus * t.trinn;
        return n;
    }

    /** Eleven har funnet et sted på kartet. Gir en liten slant første gang. */
    finn(id: string) {
        if (this.s.funn.includes(id)) return false;
        this.s.funn.push(id);
        this.s.mark += TALL.funn;
        return true;
    }

    // --- Elevens grep ---------------------------------------------------------

    /** Det som kan bygges i byen. Med `plass`: på akkurat den tomta. */
    kanBygge(by: string, _plass?: number): Byggslag[] {
        if (this.lukket(by)) return [];
        return this.bydata(by)
            .bygg.filter(([b, kap, oppdrag]) => {
                if (!this.naadd(kap, oppdrag)) return false;
                if (!BYGG[b].inn.every((v) => this.kanLages(v))) return false;
                if (!BYGG[b].fast && b !== 'katedral') return true;
                // Av disse holder det med én
                if (this.antall(by, b)) return false;
                if (b === 'verft') return this.krigen || this.del.id === 'pels';
                return b !== 'kontor' || this.handel(by) >= TALL.kontor;
            })
            .map(([b]) => b);
    }
    /** Det et bygg koster nå. Prisene stiger etter hvert som byene blir rikere. */
    byggpris(slag: Byggslag) {
        const k = BYGG[slag].fast || slag === 'katedral' ? 1 : this.del.dyrere;
        return Math.round((BYGG[slag].pris * k) / 5) * 5;
    }
    /** Hvor mye som gjenstår å selge før byen kan få kontor. Null når det ikke gjelder. */
    tilKontor(by: string): number | null {
        const n = TALL.kontor - this.handel(by);
        return n > 0 && this.aapnet(by, 'kontor') ? n : null;
    }

    bygg(by: string, plass: number, slag: Byggslag): boolean {
        const b = this.s.byer[by];
        const pris = this.byggpris(slag);
        if (
            b.tomter[plass] !== null ||
            !this.kanBygge(by, plass).includes(slag) ||
            this.s.mark < pris
        )
            return false;
        this.s.mark -= pris;
        b.tomter[plass] = { slag, trinn: 1, del: null, mangler: [], stille: 0 };
        this.si('bygd', { by, tall: plass, tekst: slag });
        return true;
    }

    /** Prisen for å utvide et bygg ett trinn, eller null når det ikke går. */
    utvidpris(t: ByggSt) {
        const v = BYGG[t.slag];
        return v.fast || t.trinn >= 3
            ? null
            : Math.round((this.byggpris(t.slag) * 1.4 * t.trinn) / 5) * 5;
    }
    utvid(by: string, plass: number): boolean {
        const t = this.s.byer[by].tomter[plass];
        const pris = t && this.utvidpris(t);
        if (!t || !pris || this.s.mark < pris) return false;
        this.s.mark -= pris;
        t.trinn++;
        this.si('utvidet', { by, tall: plass });
        return true;
    }

    riv(by: string, plass: number): boolean {
        const t = this.s.byer[by].tomter[plass];
        if (!t) return false;
        this.s.mark += this.rivpris(t);
        this.s.byer[by].tomter[plass] = null;
        for (const v of SILDVARER)
            this.s.byer[by].lager[v] = Math.min(this.plass(by), this.s.byer[by].lager[v]);
        this.si('revet', { by, tall: plass });
        return true;
    }

    rivpris(t: ByggSt) {
        return Math.floor((BYGG[t.slag].pris * t.trinn) / 2);
    }

    vei(slag: Veislag, a: string, b: string): Vei {
        return slag === 'land'
            ? landvei(this.del, a, b, this.landevei(a, b)?.[0] ?? 0)
            : this.kart.vei(a, b);
    }

    /** Hvilke veier som går an mellom to byer, og hva de koster. Første farkost er med. */
    veivalg(a: string, b: string): { slag: Veislag; pris: number; lengde: number }[] {
        if (a === b || !this.s.byer[a] || !this.s.byer[b] || this.lukket(a) || this.lukket(b))
            return [];
        const ut: { slag: Veislag; pris: number; lengde: number }[] = [];
        const k = this.del.dyrere;
        const land = this.landevei(a, b);
        if (land && this.s.kap >= land[1]) {
            const l = this.vei('land', a, b).lengde;
            ut.push({ slag: 'land', pris: Math.round(((30 + l * 0.15) * k) / 5) * 5, lengde: l });
        }
        if (!this.innland(a) && !this.innland(b) && this.kart.har(a, b))
            ut.push({ slag: 'sjo', pris: 60 * k, lengde: this.kart.vei(a, b).lengde });
        return ut.filter((v) => !this.finnRute(v.slag, a, b));
    }

    finnRute(slag: Veislag, a: string, b: string) {
        return this.s.ruter.find(
            (r) => r.slag === slag && ((r.a === a && r.b === b) || (r.a === b && r.b === a))
        );
    }

    koble(slag: Veislag, a: string, b: string): Rute | null {
        const v = this.veivalg(a, b).find((x) => x.slag === slag);
        if (!v || this.s.mark < v.pris) return null;
        this.s.mark -= v.pris;
        const r: Rute = { id: this.s.nr++, slag, a, b, farkoster: [], stopp: [] };
        this.s.ruter.push(r);
        this.nyFarkost(r);
        this.si('koblet', { by: b, tekst: slag });
        return r;
    }

    protected nyFarkost(r: Rute) {
        const fra = r.farkoster.length % 2 ? r.b : r.a;
        r.farkoster.push({ id: this.s.nr++, fra, til: fra, d: 0, kai: 0.3, last: {} });
    }

    /** Slår en vare av eller på for en vei. */
    veksle(id: number, v: SildVare) {
        const r = this.s.ruter.find((x) => x.id === id);
        if (r) r.stopp = r.stopp.includes(v) ? r.stopp.filter((x) => x !== v) : [...r.stopp, v];
    }

    /** Hvor mye én farkost tar. Senere i reisen er de større og roligere. */
    lasterom(slag: Veislag) {
        return Math.round(TALL[slag === 'land' ? 'vogn' : 'skip'].last * this.del.last);
    }
    protected fart(slag: Veislag) {
        return slag === 'land'
            ? TALL.vogn.fart * this.del.vognfart
            : TALL.skip.fart * this.del.skipfart;
    }
    /** Sekunder en tur tar for eleven. */
    turtid(slag: Veislag, lengde: number) {
        return this.sek(lengde / this.fart(slag));
    }

    farkostpris(r: Rute) {
        return (
            Math.round((TALL[r.slag === 'land' ? 'vogn' : 'skip'].pris * this.del.dyrere) / 5) * 5
        );
    }

    kjopFarkost(id: number): boolean {
        const r = this.s.ruter.find((x) => x.id === id);
        if (!r || this.s.mark < this.farkostpris(r) || r.farkoster.length >= 6) return false;
        this.s.mark -= this.farkostpris(r);
        this.nyFarkost(r);
        this.si('farkost', { by: r.a });
        return true;
    }

    /** Selger en farkost for halv pris. Den siste kan ikke selges. */
    selgFarkost(id: number): boolean {
        const r = this.s.ruter.find((x) => x.id === id);
        if (!r || r.farkoster.length < 2) return false;
        const f = r.farkoster.pop()!;
        for (const v of SILDVARER) this.legg(f.fra, v, f.last[v] ?? 0);
        this.s.mark += Math.floor(this.farkostpris(r) / 2);
        return true;
    }

    /** Om høsten legger folk i Stockholm korn på lager til vinteren. Det skjer av seg selv. */
    sparer(by: string) {
        const is = this.del.is;
        return (
            by === 'stockholm' && !!is && this.naadd(1, 2) && mellom(this.dag, [TALL.sparer, is[0]])
        );
    }
    /** Holdes varen av til vinteren akkurat nå? Når lageret er fullt, går resten til folk. */
    holdes(by: string, v: SildVare) {
        const korn = this.s.byer[by].lager.korn;
        return v === 'korn' && this.sparer(by) && korn < this.plass(by) - 1;
    }

    // --- Byene vokser -----------------------------------------------------------

    /** Det folk trenger for at byen skal kunne vokse, og hvor mye de har fått. */
    behov(by: string): { vare: SildVare; antall: number; maal: number }[] {
        const b = this.s.byer[by];
        const behov = this.bydata(by).vokser[b.nivaa] ?? {};
        return SILDVARER.filter((v) => behov[v]).map((v) => ({
            vare: v,
            antall: b.spist[v] ?? 0,
            maal: behov[v]!,
        }));
    }
    /** Det av behovene eleven kan gjøre noe med nå. Resten kommer senere i reisen. */
    behovNaa(by: string) {
        return this.behov(by).filter((x) => x.antall >= x.maal || this.kanLages(x.vare));
    }
    /** Har folk fått alt de trenger, så byen kan vokse? */
    klar(by: string) {
        const behov = this.behov(by);
        return behov.length > 0 && behov.every((x) => x.antall >= x.maal);
    }
    vokspris(by: string) {
        return TALL.vokser[this.s.byer[by].nivaa] ?? 0;
    }
    /** Byen vokser: nye hus, flere som handler, og ofte en ny tomt. */
    voks(by: string): boolean {
        const b = this.s.byer[by];
        const pris = this.vokspris(by);
        if (this.lukket(by) || !this.klar(by) || this.s.mark < pris) return false;
        this.s.mark -= pris;
        b.nivaa++;
        b.spist = {};
        this.nyeTomter(b);
        this.si('vokst', { by, tall: b.nivaa });
        return true;
    }
    protected nyeTomter(b: BySt) {
        if (b.nivaa < 3 && b.tomter.length < 6) b.tomter.push(null);
    }
    /** Mangler byen denne varen før den kan vokse, eller til en bestilling? */
    protected savner(by: string, v: SildVare) {
        const b = this.s.byer[by];
        const best = this.s.folk.best.find((x) => x.vare === v && person(x.hvem).by === by);
        const venter = this.del.oppdrag[this.s.oppdrag]?.venter;
        const kjoper = venter?.vare === v && this.bydata(by).marked.some((m) => m.vare === v);
        return Math.max(
            best ? best.maal - best.naa : 0,
            kjoper ? venter.antall - this.solgtI(by, v) : 0,
            (this.bydata(by).vokser[b.nivaa]?.[v] ?? 0) - (b.spist[v] ?? 0)
        );
    }

    // --- Folk som skriver ---------------------------------------------------------

    /** Er personen i byen blitt en venn? Da betaler folk der litt mer. */
    venn(by: string) {
        return this.s.folk.venner.some((id) => person(id).by === by);
    }
    get venner() {
        return VENNER.filter((p) => this.s.folk.venner.includes(p.id)).length;
    }
    protected blirVenn(id: string) {
        if (this.s.folk.venner.includes(id)) return;
        this.s.folk.venner.push(id);
        this.si('venn', { by: person(id).by, tekst: id });
    }
    /** Ja til en bestilling. */
    lov(): boolean {
        const f = this.s.folk;
        const b = f.brev;
        if (!b || b.valg || f.best.length >= MAKS_BEST) return false;
        f.best.push({
            hvem: b.hvem,
            vare: b.vare!,
            maal: b.antall!,
            naa: 0,
            lonn: b.lonn!,
            frist: this.s.tid + TALL.aar,
            vent: 1,
        });
        this.besvart(20);
        this.finnGjerne();
        return true;
    }
    /** Nei til en bestilling. Personen spør igjen senere. */
    avslaa() {
        if (this.s.folk.brev && !this.s.folk.brev.valg) this.besvart(45);
    }
    /** Eleven klarer ikke bestillingen likevel. Det er greit. */
    avbestill(hvem: string) {
        const f = this.s.folk;
        f.best = f.best.filter((b) => b.hvem !== hvem);
        f.spurt[hvem] = this.s.tid;
    }
    /** Svaret på et vanskelig valg. */
    velg(nr: 0 | 1): boolean {
        const f = this.s.folk;
        if (!f.brev?.valg) return false;
        const p = person(f.brev.hvem);
        const svar = p.valg!.svar[nr];
        if (this.s.mark < (svar.koster ?? 0)) return false;
        this.s.mark -= svar.koster ?? 0;
        svar.gjor?.(this);
        f.svart.push(p.id);
        this.besvart(50);
        if (svar.venn) this.blirVenn(p.id);
        return true;
    }
    protected besvart(ro: number) {
        const f = this.s.folk;
        f.spurt[f.brev!.hvem] = this.s.tid;
        f.brev = null;
        f.neste = this.s.tid + ro;
    }
    /** En bestilling er levert. */
    protected holdtLofte() {}
    /** Fristen er ute. Sant når bestillingen faller bort. I reisen er det nok at tillegget blir borte. */
    protected forSent(_b: Bestilling) {
        return false;
    }
    protected folkene(dt: number) {
        const f = this.s.folk;
        for (const b of [...f.best]) {
            const p = person(b.hvem);
            if (this.s.tid > b.frist && this.forSent(b)) continue;
            b.vent -= dt;
            if (b.vent > 0 || this.s.byer[p.by].lager[b.vare] < 1) continue;
            b.vent = 0.5;
            b.naa++;
            const m = this.bydata(p.by).marked.find((m) => m.vare === b.vare)!;
            this.salg(this.s.byer[p.by], b.vare, this.markedspris(p.by, m));
            this.si('overlevert', { by: p.by, vare: b.vare, tall: b.naa / b.maal });
            if (b.naa < b.maal) continue;
            const ekstra = this.s.tid <= b.frist ? Math.round(b.lonn / 2) : 0;
            this.s.mark += b.lonn + ekstra;
            f.best = f.best.filter((x) => x !== b);
            f.levert++;
            f.spurt[p.id] = this.s.tid;
            f.neste = Math.max(f.neste, this.s.tid + 20);
            this.si('levert', { by: p.by, tekst: p.id, tall: b.lonn + ekstra });
            this.blirVenn(p.id);
            this.holdtLofte();
        }
    }
    /** Eleven sitter med brevet oppe. Da skal det ikke forsvinne. */
    leser = false;
    /** Kommer det et nytt brev? Spørres en gang i sekundet. */
    protected posten() {
        const f = this.s.folk;
        // Isen er borte, eller krigen er over: da er spørsmålet ikke noe å svare på
        if (f.brev?.valg && !this.leser && person(f.brev.hvem).valg!.naar?.(this) === false)
            f.brev = null;
        if (!this.naadd(0, 3) || f.brev || f.best.length >= MAKS_BEST || this.s.tid < f.neste)
            return;
        if (!f.neste) return void (f.neste = this.s.tid + 6);
        f.brev = nesteBrev(this);
        if (f.brev) this.si('brev', { by: person(f.brev.hvem).by, tekst: f.brev.hvem });
        else f.neste = this.s.tid + 5;
    }

    // --- Tiden går ------------------------------------------------------------

    protected legg(by: string, v: SildVare, n: number) {
        const l = this.s.byer[by].lager;
        l[v] = Math.min(this.plass(by), l[v] + n);
    }

    steg(dt: number) {
        // Året begynner først når eleven har bygd noe
        if (!this.s.startet) {
            if (!this.s.ruter.length && !this.byer.some((b) => b.tomter.some(Boolean))) return;
            this.s.startet = true;
        }
        const [aar, dag, host, stengt] = [this.aar, this.dag, this.host, this.stengt];
        const korn = this.iSesong('korngard');
        this.s.tid += dt;
        this.sesongen(dag, host, stengt, korn);
        if (this.aar !== aar) {
            for (const v of SILDVARER)
                this.s.bestAar[v] = Math.max(this.s.bestAar[v] ?? 0, this.s.iAar[v] ?? 0);
            this.s.iAar = {};
            this.si('aar');
            if (this.del.id === 'konge') this.krigsrapport();
            else if (!this.roverrapport()) this.tollrapport();
            this.nyttAar();
            this.s.toll = {};
        }
        if (Math.floor(this.s.tid) !== Math.floor(this.s.tid - dt)) {
            this.finnGjerne();
            this.posten();
        }
        for (const b of this.byer) {
            // I en by kongen har tatt, står alt stille
            if (this.lukket(b.id)) continue;
            for (const [i, t] of b.tomter.entries()) if (t) this.arbeid(b, t, i, dt);
            this.selg(b, dt);
            this.raatne(b, dt);
        }
        this.folkene(dt);
        for (const r of this.s.ruter) for (const f of r.farkoster) this.kjor(r, f, dt);
        if (this.krigen) this.krig(dt);
        if (this.harRovere) this.sjorovere(dt);
        // Ingen skal sitte fast uten penger: går alt i stå, låner byrådet ut litt
        this.s.tomt += dt;
        if (this.s.tomt > 40 && this.s.mark < 60) {
            this.s.tomt = 0;
            this.s.laan++;
            this.s.mark += 60;
            this.si('laan', { tall: 60 });
        }
        const o = this.del.oppdrag[this.s.oppdrag];
        if (o && o.naa(this) >= o.maal) {
            this.s.oppdrag++;
            this.s.mark += o.lonn;
            if (this.ferdig) this.s.stjerner[this.s.kap] = this.stjerner;
            this.si('oppdrag', { tekst: o.tittel, tall: o.lonn });
            this.nyeByer();
        }
        for (const x of this.bragder)
            if (!this.s.bragder.includes(x.id) && x.naa(this)) {
                this.s.bragder.push(x.id);
                this.si('bragd', { tekst: x.tittel });
            }
    }

    /** Kalles når året er omme. */
    protected nyttAar() {}

    /** Flåten spiser korn, og kongen mister makt så lenge den er mett. */
    private krig(dt: number) {
        const k = this.s.kongen;
        const t = TALL.konge;
        if (k.fred || !k.kogger) return;
        const lager = this.s.byer[KONGEN.havn].lager;
        k.spist += (k.kogger * dt) / t.mat;
        const sulten = k.sulten;
        if (k.spist >= 1) {
            if (lager.korn >= 1) {
                lager.korn--;
                k.spist--;
                k.sulten = false;
            } else {
                k.spist = 1;
                k.sulten = true;
            }
        }
        if (k.sulten) k.sultet += dt;
        if (k.sulten !== sulten) this.si(k.sulten ? 'sulten' : 'mett');
        const stengt = this.sundetStengt;
        const vekst = t.vekst[this.uvanlig(this.aar) ? 1 : 0];
        k.makt = Math.min(100, k.makt + (vekst - (k.sulten ? 0 : k.kogger * t.press)) * dt);
        if (stengt && !this.sundetStengt) this.si('sundet');
        if (k.makt > 0) return;
        k.makt = 0;
        k.fred = true;
        this.si('fred');
    }

    /** Sjørøverne kommer når eleven har fått tak i pels, og vaktskipene jager dem bort igjen. */
    private sjorovere(dt: number) {
        const v = this.s.rovere;
        const t = TALL.rovere;
        if (!Object.keys(v.skip).length) {
            if (this.s.oppdrag < 1) return;
            this.roverneKommer();
            return;
        }
        for (const { id } of this.farvannene) {
            v.ro[id] = Math.max(0, v.ro[id] - dt);
            v.gjem[id] = Math.max(0, v.gjem[id] - dt);
            // Et farvann som er fritt, forblir fritt
            if (!v.skip[id] || v.skip[id] >= t.skip) continue;
            v.ny[id] -= dt;
            if (v.ny[id] > 0) continue;
            v.ny[id] = t.nytt[this.uvanlig(this.aar) ? 1 : 0];
            v.skip[id]++;
        }
        for (const r of this.s.ruter) {
            const w = r.vakt;
            if (!w || this.frosset(r)) continue;
            const til = w.fra === r.a ? r.b : r.a;
            const for_ = w.d;
            w.d += t.fart * dt;
            for (const x of this.farvann('sjo', w.fra, til))
                if (for_ < x.d && w.d >= x.d) this.kamp(r, x.id);
            if (w.d < this.vei('sjo', w.fra, til).lengde) continue;
            w.fra = til;
            w.d = 0;
        }
    }
    /** Sjørøverne legger seg i farvannene. */
    protected roverneKommer(antall: (id: string) => number = () => TALL.rovere.skip) {
        const v = this.s.rovere;
        for (const w of this.farvannene) {
            v.skip[w.id] = antall(w.id);
            v.ny[w.id] = TALL.rovere.nytt[0];
            v.ro[w.id] = TALL.rovere.ro;
            v.gjem[w.id] = 0;
        }
        this.si('sjorovere');
    }
    /** Vaktskipet møter sjørøverne og jager ett av skipene. */
    private kamp(r: Rute, id: string) {
        const v = this.s.rovere;
        if (!v.skip[id] || v.gjem[id]) return;
        v.skip[id]--;
        v.jaget++;
        v.ro[id] = v.gjem[id] = TALL.rovere.gjem;
        v.ny[id] = TALL.rovere.nytt[this.uvanlig(this.aar) ? 1 : 0];
        this.s.mark += TALL.rovere.lonn;
        this.si('jaget', { tekst: id, skip: r.id, tall: TALL.rovere.lonn });
        if (v.skip[id]) return;
        this.si('fritt', { tekst: id });
        if (!this.roverne) this.si('frisjo');
    }
    /** Sjørøverne tar halve lasten på skip som seiler uten vakt. */
    private ran(r: Rute, f: Farkost) {
        if (f.tatt || r.vakt || !this.roverne || this.betalt) return;
        const v = this.s.rovere;
        for (const w of this.farvann(r.slag, f.fra, f.til)) {
            if (f.d < w.d || f.d > w.d + 30 || !v.skip[w.id] || v.ro[w.id]) continue;
            f.tatt = true;
            const n = this.halver(f);
            if (!n) return;
            v.ro[w.id] = TALL.rovere.ro;
            v.tok += n;
            this.si('ranet', { tall: n, skip: f.id, tekst: w.id });
            return;
        }
    }
    /** Tar halve lasten, og sier hvor mye det ble. */
    protected halver(f: Farkost) {
        let n = 0;
        for (const v of SILDVARER) {
            const tar = Math.ceil((f.last[v] ?? 0) / 2);
            f.last[v] = (f.last[v] ?? 0) - tar;
            n += tar;
        }
        return n;
    }
    protected roverrapport() {
        const v = this.s.rovere;
        const { tok } = v;
        v.tok = 0;
        if (this.del.id !== 'pels' || !this.roverne || this.kapAar < 2) return false;
        if (!tok) {
            this.si('rapport', { tekst: 'Sjørøverne tok ingenting fra deg i fjor. Godt seilt!' });
            return true;
        }
        const uten = this.s.ruter.filter((r) => !r.vakt && this.farlig(r).length).length;
        this.si('rapport', {
            tekst: `Sjørøverne tok ${tok} varer fra skipene dine i fjor. ${uten === 1 ? 'Én vei' : `${uten} veier`} i øst mangler vaktskip.`,
        });
        return true;
    }

    private krigsrapport() {
        const k = this.s.kongen;
        if (!k.fred && (k.tok || k.sultet > 3)) {
            const tok = k.tok ? `Kongen tok ${k.tok} varer fra skipene dine i fjor.` : '';
            const sult =
                k.sultet > 3
                    ? `Flåten manglet korn i ${this.sek(k.sultet)} sekunder. Send mer korn til Stralsund.`
                    : k.kogger
                      ? 'Flåten hadde mat hele året.'
                      : 'En felles flåte kan stoppe ham.';
            this.si('rapport', { tekst: `${tok} ${sult}`.trim() });
        }
        k.tok = k.sultet = 0;
    }

    protected tollrapport() {
        const [verst] = Object.entries(this.s.toll).sort((a, b) => b[1] - a[1]);
        if (!verst) return;
        const sum = Object.values(this.s.toll).reduce((n, x) => n + x, 0);
        const navn = this.kart.by(verst[0]).navn;
        const igjen = this.tilKontor(verst[0]);
        const raad = this.antall(verst[0], 'kontor')
            ? 'Nå har du kontor der og slipper toll.'
            : igjen
              ? `Selg ${varer(igjen)} til i ${navn}, så får du bygge kontor der.`
              : this.aapnet(verst[0], 'kontor')
                ? `Bygg et kontor i ${navn}, så slipper du tollen der.`
                : 'Senere kan du bygge kontorer og slippe tollen.';
        this.si('rapport', {
            tekst: `Du betalte ${sum} mark i toll i fjor. Mest gikk til ${navn}. ${raad}`,
        });
    }

    /** Skiftene i året: beskjeder, spådommer og rapporten når sesongen er over. */
    protected sesongen(dag: number, host: boolean, stengt: boolean, korn: boolean) {
        const s = this.s;
        const forbi = (d: number) => dag < d && this.dag >= d;
        if (this.del.id === 'oster' && s.oppdrag >= 2 && forbi(TALL.sparer)) this.si('sparer');
        if (this.del.id === 'konge') {
            if (forbi(0.08) && this.uvanlig(this.aar) && s.kongen.kogger && !s.kongen.fred)
                this.si('spaadom');
            if (this.iSesong('korngard') && !korn) this.si('kornet');
            return;
        }
        if (this.del.storm) {
            if (forbi(0.08) && this.uvanlig(this.aar)) this.si('spaadom');
            if (this.iSesong('korngard') && !korn) this.si('kornet');
            if (forbi(this.del.storm[0])) this.si('storm');
            if (this.stengt && !stengt) this.si('stenger');
            return;
        }
        if (!this.del.is) {
            if (!('skanor' in s.byer)) return;
            if (forbi(0.08) && this.uvanlig(this.aar)) this.si('spaadom');
            if (this.host === host) return;
            if (this.host) {
                s.sesong = nySesong();
                this.si('silda-kommer');
            } else {
                this.si('silda-drar');
                if (this.antall('skanor', 'fiske'))
                    this.si('rapport', { tekst: this.sildrapport() });
            }
            return;
        }
        if (forbi(0.5) && this.uvanlig(this.aar + 1)) this.si('spaadom');
        if (this.iSesong('korngard') && !korn) this.si('kornet');
        if (this.stengt === stengt) return;
        if (this.stengt) {
            s.sesong = nySesong();
            s.vinter = 0;
            this.si('stenger');
        } else {
            s.bestVinter = Math.max(s.bestVinter, s.vinter);
            this.si('aapner');
            if (s.byer.stockholm.solgt.korn) this.si('rapport', { tekst: this.vinterrapport() });
        }
    }

    private sildrapport() {
        const { laget, raatnet, mangel } = this.s.sesong;
        const verst = (['salt', 'tonner', 'sild'] as const)
            .map((v) => ({ v, t: mangel[v] ?? 0 }))
            .sort((a, b) => b.t - a.t)[0];
        const start = `Du saltet ${laget} tønner sild, og ${raatnet} sild råtnet.`;
        if (!this.antall('skanor', 'salteri'))
            return `${start} Et salteri i Skanør kan redde mer av silda.`;
        if (verst.t < 4) return `${start} Alt gikk rundt. Godt planlagt!`;
        if (verst.v === 'sild')
            return `${start} Salteriet kunne tatt mer. Bygg eller utvid fiskebuene.`;
        return `${start} Salteriet sto stille i ${this.sek(verst.t)} sekunder fordi det manglet ${VARENAVN[verst.v]}.`;
    }

    private vinterrapport() {
        const tom = this.s.sesong.mangel.stockholm ?? 0;
        const start = `Du solgte ${this.s.vinter} korn i Stockholm mens havet var stengt.`;
        if (tom < 4) return `${start} Byen hadde mat hele vinteren!`;
        const raad =
            this.antall('stockholm', 'lager') || !this.kanBygge('stockholm').includes('lager')
                ? 'Send mer korn dit før havet stenger.'
                : 'Et lagerhus i Stockholm hjelper.';
        return `${start} Så var det tomt i ${this.sek(tom)} sekunder. ${raad}`;
    }

    private arbeid(b: BySt, t: ByggSt, plass: number, dt: number) {
        const v = BYGG[t.slag];
        const verft = t.slag === 'verft';
        const kongen = this.s.kongen;
        if (!v.ut && !verft) return;
        const mengde = v.mengde ?? 1;
        if (this.iSesong(t.slag))
            t.flid =
                (t.flid ?? 0) + ((t.del === null ? 0 : 1) - (t.flid ?? 0)) * Math.min(1, dt / 15);
        if (t.del === null) {
            t.mangler = v.inn.filter((x) => b.lager[x] < mengde);
            const fullt = v.ut
                ? b.lager[v.ut] >= this.plass(b.id)
                : kongen.fred || kongen.kogger >= TALL.konge.kogger;
            if (verft && fullt) t.mangler = [];
            const holdes = v.inn.some((x) => this.holdes(b.id, x));
            if (holdes) t.mangler = t.mangler.filter((x) => x !== 'korn');
            if (holdes || t.mangler.length || fullt || !this.iSesong(t.slag)) {
                t.stille += dt;
                const m = this.s.sesong.mangel;
                if (t.slag === 'salteri' && this.host && t.mangler.length) {
                    // Bare den varen det virkelig står på: mangler silda også, er det den
                    const v = t.mangler.find((x) => x === 'sild') ?? t.mangler[0];
                    m[v] = (m[v] ?? 0) + dt;
                }
                return;
            }
            for (const x of v.inn) b.lager[x] -= mengde;
            t.del = 0;
            t.stille = 0;
        }
        t.del += (dt / v.tid) * (1 + (t.trinn - 1) * TALL.trinn) * this.fangst(t.slag, b.id, plass);
        if (t.del < 1) return;
        t.del = null;
        if (!v.ut) {
            kongen.kogger++;
            this.si('kogge', { by: b.id, tall: plass });
            return;
        }
        this.legg(b.id, v.ut, v.antall);
        this.s.laget[v.ut] += v.antall;
        if (v.ut === 'saltsild') this.s.sesong.laget++;
        this.si('laget', { by: b.id, vare: v.ut, tall: plass });
    }

    /** I et godt sildeår biter silda mye bedre. */
    protected fangst(slag: Byggslag, _by: string, _plass: number): number {
        return slag === 'fiske' && this.uvanlig(this.aar) ? 1.6 : 1;
    }

    /** Det du sitter igjen med: mer når byen har rådhus eller en venn, mindre når den tar toll. */
    pris(by: string, pris: number) {
        const venn = this.venn(by) ? TALL.venn : 1;
        const full = Math.round(pris * venn * (this.antall(by, 'raadhus') ? TALL.raadhus : 1));
        return full - Math.round(full * this.toll(by));
    }

    /** Får folk kjøpe varen? I den åpne verdenen kan eleven holde den tilbake. */
    protected selges(_by: string, _v: SildVare) {
        return true;
    }
    /** Hvor ofte folk kjøper. En by som har vokst, kjøper oftere. */
    protected kjopelyst(b: BySt) {
        return 1 + b.nivaa * 0.35;
    }
    /** Folk kjøper. */
    protected selg(b: BySt, dt: number) {
        const lyst = this.kjopelyst(b);
        this.bydata(b.id).marked.forEach((m, i) => {
            if (m.kap > this.s.kap) return;
            b.marked[i] -= dt * lyst;
            if (b.marked[i] > 0) return;
            if (m.vare === 'korn' && b.id === 'stockholm' && this.stengt && b.lager.korn < 1) {
                const t = this.s.sesong.mangel;
                t[b.id] = (t[b.id] ?? 0) + dt;
            }
            if (this.holdes(b.id, m.vare) || !this.selges(b.id, m.vare))
                return void (b.marked[i] = 0);
            // Litt salt holdes av til videre handel, og klede til verftet og jegerne
            const klede = m.vare === 'klede' && this.verksted(b.id, 'klede');
            const spares = klede || this.gjerne.has(`${b.id}|${m.vare}`);
            if (b.lager[m.vare] < (spares ? 5 : m.vare === 'salt' ? 3 : 1))
                return void (b.marked[i] = 0);
            b.marked[i] = m.tid;
            this.salg(b, m.vare, this.markedspris(b.id, m));
        });
    }
    /** Én vare går fra lageret til folk, og eleven får betalt. */
    protected salg(b: BySt, vare: SildVare, grunnpris: number) {
        b.lager[vare]--;
        const pris = this.pris(b.id, grunnpris);
        this.s.mark += pris;
        const toll = Math.round(grunnpris * this.toll(b.id));
        if (toll) this.s.toll[b.id] = (this.s.toll[b.id] ?? 0) + toll;
        this.s.tomt = 0;
        this.s.solgt[vare]++;
        this.si('solgt', { by: b.id, vare: vare, tall: pris });
        b.solgt[vare] = (b.solgt[vare] ?? 0) + 1;
        if (vare === 'korn' && b.id === 'stockholm' && this.stengt) this.s.vinter++;
        this.s.iAar[vare] = (this.s.iAar[vare] ?? 0) + 1;
        const behov = this.bydata(b.id).vokser[b.nivaa];
        if (!behov?.[vare] || this.klar(b.id)) return;
        b.spist[vare] = Math.min(behov[vare]!, (b.spist[vare] ?? 0) + 1);
        if (this.klar(b.id)) this.si('klar', { by: b.id });
    }

    private raatne(b: BySt, dt: number) {
        if (!b.lager.sild) return void (b.raatt = 0);
        b.raatt += (b.lager.sild * dt) / TALL.raatner;
        if (b.raatt < 1) return;
        b.raatt -= 1;
        b.lager.sild--;
        this.s.raatnet++;
        this.s.sesong.raatnet++;
        this.si('raatnet', { by: b.id });
    }

    // --- Farkostene finner selv ut hva de skal ta med -----------------------------

    protected verksted(by: string, v: SildVare) {
        // Verftet bruker bare klede og ved mens krigen varer
        return this.s.byer[by].tomter.some(
            (t) => t && BYGG[t.slag].inn.includes(v) && (t.slag !== 'verft' || this.krigen)
        );
    }
    /** Har byen bruk for varen selv? */
    bruker(by: string, v: SildVare) {
        const flaate = this.krigen && by === KONGEN.havn && this.s.oppdrag > 0;
        if (v === 'korn' && flaate) return true;
        return (
            this.bydata(by).marked.some((m) => m.vare === v && m.kap <= this.s.kap) ||
            this.verksted(by, v)
        );
    }

    /** Antall strekk fra `by` til nærmeste by som bruker varen, uten å reise innom `uten`. */
    private strekk(by: string, v: SildVare, uten: string): number {
        const ko: [string, number][] = [[by, 0]];
        const sett = new Set([by, uten]);
        while (ko.length) {
            const [x, n] = ko.shift()!;
            if (this.bruker(x, v)) return n;
            for (const r of this.s.ruter) {
                if (r.stopp.includes(v)) continue;
                const y = r.a === x ? r.b : r.b === x ? r.a : null;
                if (y && !sett.has(y)) {
                    sett.add(y);
                    ko.push([y, n + 1]);
                }
            }
        }
        return Infinity;
    }

    /** «by|vare» der folk nøyer seg med litt mindre, fordi en annen by trenger varen for å vokse. */
    private gjerne = new Set<string>();
    protected finnGjerne() {
        this.gjerne.clear();
        for (const v of SILDVARER)
            for (const b of this.byer) {
                const maa = this.savner(b.id, v) || (SPARES.includes(v) && this.verksted(b.id, v));
                if (!maa) continue;
                const ko = [b.id];
                const sett = new Set(ko);
                while (ko.length) {
                    const x = ko.shift()!;
                    if (x !== b.id && !this.savner(x, v)) this.gjerne.add(`${x}|${v}`);
                    for (const r of this.s.ruter) {
                        if (r.stopp.includes(v)) continue;
                        const y = r.a === x ? r.b : r.b === x ? r.a : null;
                        if (y && !sett.has(y)) {
                            sett.add(y);
                            ko.push(y);
                        }
                    }
                }
            }
    }

    /** Hvor mye av varen byen må ha: til verkstedene, eller for å vokse. */
    private maaHa(by: string, v: SildVare) {
        const verksted = this.verksted(by, v) ? Math.max(0, 6 - this.s.byer[by].lager[v]) : 0;
        return Math.max(verksted, this.savner(by, v));
    }
    /** Det samme for alle byene som nås gjennom `by`, uten å reise innom `uten`. */
    private savnBak(by: string, v: SildVare, uten: string): number {
        let sum = 0;
        const ko = [by];
        const sett = new Set([by, uten]);
        while (ko.length) {
            const x = ko.shift()!;
            sum += this.maaHa(x, v);
            for (const r of this.s.ruter) {
                if (r.stopp.includes(v)) continue;
                const y = r.a === x ? r.b : r.b === x ? r.a : null;
                if (y && !sett.has(y)) {
                    sett.add(y);
                    ko.push(y);
                }
            }
        }
        return sum;
    }

    protected paaVei(by: string, v: SildVare) {
        let n = 0;
        for (const r of this.s.ruter)
            for (const f of r.farkoster) if (f.til === by && f.kai <= 0) n += f.last[v] ?? 0;
        return n;
    }

    /** Hvor mye av varen som bør reise fra a til b nå. */
    protected overskudd(a: string, b: string, v: SildVare): number {
        const her = Math.floor(this.s.byer[a].lager[v]);
        if (!her) return 0;
        const plassB = this.plass(b);
        const der = this.s.byer[b].lager[v] + this.paaVei(b, v);
        const ledig = Math.floor(plassB - der);
        const til = this.strekk(b, v, a);
        if (til === Infinity || ledig < 1) return 0;
        if (this.bruker(a, v)) {
            if (v === 'sild' || (v === 'korn' && this.sparer(a))) return 0;
            // Verkstedene går foran torget: salt til silda er mer verdt enn salt til suppa
            if (this.verksted(b, v) && !this.verksted(a, v))
                return Math.max(0, Math.min(her - 2, ledig));
            // Så kommer byen som må ha varen, også når den ligger flere stopp unna
            const savn = this.maaHa(a, v) ? 0 : this.savnBak(b, v, a);
            if (savn) return Math.max(0, Math.min(her - 1, ledig, Math.ceil(savn - der)));
            // Ellers får den som har minst
            const jevnt = Math.floor((her / this.plass(a) - der / plassB - 0.1) * this.plass(a));
            return Math.max(0, Math.min(jevnt, her - 2, ledig));
        }
        return Math.min(her, ledig);
    }

    /** Kongens skip tar halve lasten når skipene skal gjennom Øresund. */
    protected stopp(r: Rute, f: Farkost) {
        if (f.tatt || r.slag !== 'sjo' || !this.sundetStengt) return;
        if (
            VESTPAA.includes(f.fra) === VESTPAA.includes(f.til) ||
            f.d < this.sundpunkt(f.fra, f.til)
        )
            return;
        f.tatt = true;
        const n = this.halver(f);
        if (!n) return;
        this.s.kongen.tok += n;
        this.si('tatt', { tall: n, skip: f.id });
    }
    /** Hvor langt ute på ruta skipet er når det passerer kongens borg. */
    private sundpunkt(a: string, b: string) {
        return this.naermest(a, b, this.kart.by(KONGEN.by)).d;
    }
    private punkter = new Map<string, { d: number; naer: number }>();
    /** Stedet på sjøveien som ligger nærmest punktet: hvor langt ute det er, og hvor nær. */
    protected naermest(a: string, b: string, s: { id: string; x: number; y: number }) {
        const k = `${this.del.id}|${a}|${b}|${s.id}`;
        const funnet = this.punkter.get(k);
        if (funnet) return funnet;
        const v = this.kart.vei(a, b);
        const best = { d: 0, naer: Infinity };
        for (let i = 0; i < v.l.length; i++) {
            const l = Math.hypot(v.p[i * 2] - s.x, v.p[i * 2 + 1] - s.y);
            if (l < best.naer) [best.naer, best.d] = [l, v.l[i]];
        }
        this.punkter.set(k, best);
        return best;
    }

    protected kjor(r: Rute, f: Farkost, dt: number) {
        const t = TALL[r.slag === 'land' ? 'vogn' : 'skip'];
        if (f.kai > 0) {
            // Om vinteren blir skipene i øst liggende i havn, og ingen får seile til en by kongen har tatt
            if (this.frosset(r) || this.lukket(r.a) || this.lukket(r.b)) return;
            f.kai -= dt;
            if (f.kai > 0) return;
            const til = f.fra === r.a ? r.b : r.a;
            f.last = {};
            const rom = this.lasterom(r.slag);
            let plass = rom;
            const mulig = SILDVARER.filter((v) => !r.stopp.includes(v)).map((v) => ({
                v,
                n: this.overskudd(f.fra, til, v),
            }));
            // Én av hver etter tur, så en vare ikke fyller hele skipet
            for (let tok = true; tok && plass > 0;) {
                tok = false;
                for (const m of mulig) {
                    if (m.n < 1 || plass < 1) continue;
                    m.n--;
                    plass--;
                    tok = true;
                    f.last[m.v] = (f.last[m.v] ?? 0) + 1;
                    this.s.byer[f.fra].lager[m.v]--;
                }
            }
            r.fylt = (r.fylt ?? 0.5) * 0.75 + (1 - plass / rom) * 0.25;
            f.til = til;
            f.d = 0;
            f.tatt = false;
            return;
        }
        f.d += this.fart(r.slag) * dt * (r.slag === 'sjo' && this.storm ? TALL.storm : 1);
        this.stopp(r, f);
        this.ran(r, f);
        if (f.d < this.vei(r.slag, f.fra, f.til).lengde) return;
        f.fra = f.til;
        f.d = 0;
        f.kai = t.kai * this.kaitid(r.slag, f.til);
        let n = 0;
        for (const v of SILDVARER) {
            let x = f.last[v] ?? 0;
            if (v === 'sild' && x) {
                // Halvparten av den ferske silda er råtten når skipet kommer fram
                const tapt = Math.ceil(x / 2);
                x -= tapt;
                this.s.raatnet += tapt;
                this.s.sesong.raatnet += tapt;
                this.si('raatnet', { by: f.fra, tall: tapt });
            }
            this.legg(f.fra, v, x);
            n += x;
        }
        f.last = {};
        if (n) this.si('losset', { by: f.fra, tall: n });
        this.framme(r, f.fra);
    }
    /** Hvor lang tid det tar å laste her, i forhold til vanlig. */
    protected kaitid(_slag: Veislag, _by: string) {
        return 1;
    }
    /** En farkost er kommet fram til en by. */
    protected framme(_r: Rute, _by: string) {}

    /** Stjernene for kapittelet slik det går nå. */
    get stjerner() {
        const [tre, to] = this.del.stjerner;
        return this.kapAar <= tre ? 3 : this.kapAar <= to ? 2 : 1;
    }
}
