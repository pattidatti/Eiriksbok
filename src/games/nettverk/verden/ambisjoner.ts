// Det eleven kan sette seg fore. Hver ambisjon har tre trinn, og hvert trinn gir noe som varer resten av spillet.
// Den som velger silda, får altså et annet hus enn den som velger skipene. Nye ambisjoner legges bare til her.
import { BYGG, type SildVare } from '../sild';
import { VERDENSBYER, VERDENSFARVANN } from './data';
import type { Virkning } from './tilstand';
import { stokk } from './tilfeldig';
import type { Verden } from './verden';

export interface Ambisjonsdef {
    id: string;
    tittel: string;
    /** Bildet på kortet: en vare eller et bygg. */
    bilde: string;
    /** Det eleven skal klare. */
    tekst: (n: number) => string;
    maal: [number, number, number];
    naa: (g: Verden) => number;
    /** Tallet ved starten, når bare det som skjer etterpå, skal telle. */
    start?: (g: Verden) => number;
    /** Går det an å nå målet nå? */
    kan: (g: Verden, maal: number) => boolean;
    /** Det eleven får, og hvordan det sies på kortet. */
    evne: (n: number) => Virkning;
    evnetekst: string;
    /** Varene det gjelder, så rådgiveren kan hjelpe. */
    varer?: SildVare[];
    /** Det som fører mot målet, så rådgiveren kan dra i den retningen. */
    liker?: Partial<
        Record<'bygg' | 'utvid' | 'vei' | 'skip' | 'speid' | 'voks' | 'kontor' | 'verk', number>
    >;
    /** Et første råd til den som ikke vet hvor det skal begynne. */
    raad: string;
}

const pros = (n: number, k: number) => 1 + n * k;
/** «Selg så mange av varen»: de vanligste ambisjonene. */
const selg = (
    id: string,
    tittel: string,
    vare: SildVare,
    navn: string,
    maal: [number, number, number],
    evne: (n: number) => Virkning,
    evnetekst: string,
    raad: string
): Ambisjonsdef => ({
    id,
    tittel,
    bilde: vare,
    tekst: (n) => `Selg ${n} ${navn}`,
    maal,
    naa: (g) => g.s.solgt[vare],
    start: (g) => g.s.solgt[vare],
    // Varen må kunne lages, og minst to byer må ville ha den
    kan: (g) =>
        g.kanLages(vare) &&
        g.byer.filter((b) => g.bydata(b.id).marked.some((m) => m.vare === vare)).length > 1,
    evne,
    evnetekst,
    varer: [vare],
    raad,
});
const trinn = (g: Verden, n: number) =>
    g.byer.reduce((x, b) => x + b.tomter.filter((t) => t && t.trinn >= n).length, 0);
const nivaaer = (g: Verden) => g.byer.reduce((x, b) => x + b.nivaa, 0);
const skip = (g: Verden) => g.s.ruter.reduce((x, r) => x + r.farkoster.length, 0);
const alle = (g: Verden, slag: 'kontor' | 'katedral' | 'raadhus') =>
    g.byer.reduce((x, b) => x + g.antall(b.id, slag), 0);

export const AMBISJONER: Ambisjonsdef[] = [
    selg(
        'sildekongen',
        'Sildekongen',
        'saltsild',
        'tønner saltsild',
        [50, 140, 300],
        (n) => ({ arbeid: { fiske: pros(n, 0.2), salteri: pros(n, 0.2) } }),
        'Fiskebuer og salterier arbeider 20 % fortere',
        'Flere fiskebuer i Skanør gir mer sild. Husk salt og tønner.'
    ),
    selg(
        'kornkammeret',
        'Kornkammeret',
        'korn',
        'korn',
        [60, 180, 400],
        (n) => ({ arbeid: { korngard: pros(n, 0.2) } }),
        'Korngårdene gir 20 % mer',
        'Danzig og Stralsund har god jord. Folk i nord betaler godt for korn.'
    ),
    selg(
        'olbaronen',
        'Ølbaronen',
        'ol',
        'tønner øl',
        [40, 130, 280],
        (n) => ({ arbeid: { bryggeri: pros(n, 0.2) } }),
        'Bryggeriene arbeider 20 % fortere',
        'Et bryggeri trenger korn og tønner. Byene i nord er tørste.'
    ),
    selg(
        'kledehandleren',
        'Kledehandleren',
        'klede',
        'ruller klede',
        [30, 100, 220],
        (n) => ({ arbeid: { veveri: pros(n, 0.2), sauegard: pros(n, 0.2) } }),
        'Vevere og sauebønder arbeider 20 % fortere',
        'Hent ull fra England til veveriene i Brugge.'
    ),
    selg(
        'pelsjegeren',
        'Skatter fra skogen',
        'pels',
        'pelser',
        [20, 70, 160],
        (n) => ({ pris: { pels: pros(n, 0.12), voks: pros(n, 0.12) } }),
        'Folk betaler 12 % mer for pels og voks',
        'Jegerne i Novgorod bytter pels mot klede.'
    ),
    selg(
        'tommerkongen',
        'Tømmerkongen',
        'tommer',
        'stokker tømmer',
        [30, 100, 220],
        (n) => ({ bygg: 1 - n * 0.07 }),
        'Det blir 7 % billigere å bygge',
        'Tømmerhoggerne må ha korn. Byene i vest mangler skog.'
    ),
    selg(
        'vinhandleren',
        'Vinhandleren',
        'vin',
        'tønner vin',
        [20, 70, 160],
        (n) => ({ pris: { vin: pros(n, 0.12), klede: pros(n, 0.08) } }),
        'Folk betaler mer for vin og klede',
        'Et vinhus i Köln trenger tønner.'
    ),
    selg(
        'torrfisken',
        'Tørrfiskhandleren',
        'torrfisk',
        'bunter tørrfisk',
        [40, 130, 280],
        (n) => ({ arbeid: { torrfisk: pros(n, 0.2) } }),
        'Tørrfiskbryggene arbeider 20 % fortere',
        'Send korn til Bergen, så får du tørrfisk igjen.'
    ),
    selg(
        'smedmesteren',
        'Smedmesteren',
        'redskap',
        'redskaper',
        [20, 70, 150],
        (n) => ({ arbeid: { smie: pros(n, 0.2), gruve: pros(n, 0.2) } }),
        'Smier og gruver arbeider 20 % fortere',
        'Jernet kommer fra fjellene i nord. En smie trenger også ved.'
    ),
    selg(
        'krydderhandleren',
        'Krydderhandleren',
        'krydder',
        'sekker krydder',
        [15, 50, 120],
        (n) => ({ pris: { krydder: pros(n, 0.12), silke: pros(n, 0.12) } }),
        'Folk betaler 12 % mer for krydder og silke',
        'I Aleksandria bytter de krydder mot sølv. Alle byene i nord vil ha det.'
    ),
    selg(
        'silkeveien',
        'Silkeveien',
        'silke',
        'ruller silke',
        [15, 45, 110],
        (n) => ({ bestilling: pros(n, 0.15) }),
        'Du får 15 % mer for bestillinger',
        'I Konstantinopel bytter de silke mot klede.'
    ),
    selg(
        'olivenlunden',
        'Olivenlunden',
        'olje',
        'krukker olivenolje',
        [30, 100, 220],
        (n) => ({ arbeid: { oljepresse: pros(n, 0.2), vinhus: pros(n, 0.2) } }),
        'Oljepresser og vinhus arbeider 20 % fortere',
        'En oljepresse trenger tønner. Bygg en bøkker i nærheten.'
    ),
    selg(
        'solvherren',
        'Sølvherren',
        'solv',
        'barrer sølv',
        [20, 70, 160],
        (n) => ({ farkost: 1 - n * 0.08, vei: 1 - n * 0.08 }),
        'Skip, vogner og veier blir 8 % billigere',
        'Gruvene ved Praha trenger korn. Kjøpmenn i øst vil ha sølvet.'
    ),
    {
        id: 'oppdageren',
        tittel: 'Oppdageren',
        bilde: 'kompass',
        tekst: (n) => `Finn ${n} byer`,
        maal: [7, 14, 24],
        naa: (g) => g.byer.length,
        kan: (g, n) => g.byer.length + g.rykter.length >= Math.min(n, g.byer.length + 1),
        evne: (n) => ({ skipfart: pros(n, 0.1) }),
        evnetekst: 'Skipene seiler 10 % fortere',
        liker: { speid: 3 },
        raad: 'Trykk på et spørsmålstegn på kartet og send et skip for å se.',
    },
    {
        id: 'byggherren',
        tittel: 'Byggherren',
        bilde: 'raadhus',
        tekst: (n) => `La byer vokse ${n} ganger`,
        maal: [2, 5, 9],
        naa: nivaaer,
        start: nivaaer,
        kan: (g, n) => g.byer.reduce((x, b) => x + 3 - b.nivaa, 0) >= n * 1.5,
        evne: (n) => ({ salg: pros(n, 0.08) }),
        evnetekst: 'Folk kjøper 8 % oftere',
        liker: { voks: 3 },
        raad: 'Gå inn i en by og se hva folk trenger. Når de er fornøyde, kan den vokse.',
    },
    {
        id: 'storbyen',
        tittel: 'Storbyen',
        bilde: 'katedral',
        tekst: (n) =>
            n === 1 ? 'La én by vokse så stor den kan bli' : `Få ${n} byer så store de kan bli`,
        maal: [1, 3, 6],
        naa: (g) => g.byer.filter((b) => b.nivaa >= 3).length,
        kan: (g, n) => g.byer.filter((b) => b.nivaa > 0).length > n,
        evne: (n) => ({ pris: { alt: pros(n, 0.05) } }),
        evnetekst: 'Folk betaler 5 % mer for alt',
        liker: { voks: 3 },
        raad: 'Velg en by som ligger midt i handelen din, og gi folk der det de ber om.',
    },
    {
        id: 'kontorene',
        tittel: 'Kontorer i det fremmede',
        bilde: 'kontor',
        tekst: (n) =>
            n === 1 ? 'Bygg et kontor i en fremmed by' : `Ha kontor i ${n} fremmede byer`,
        maal: [1, 3, 5],
        naa: (g) => alle(g, 'kontor'),
        kan: (g, n) =>
            g.byer.filter((b) => VERDENSBYER[b.id].fremmed).length >= n && alle(g, 'kontor') < n,
        evne: (n) => ({ toll: 1 - n * 0.25 }),
        evnetekst: 'Tollen i fremmede byer blir lavere',
        liker: { kontor: 5 },
        raad: 'Selg 25 varer i en fremmed by, så får du lov til å bygge kontor der.',
    },
    {
        id: 'vennene',
        tittel: 'Vennenes hus',
        bilde: 'brev',
        tekst: (n) => `Få ${n} venner`,
        maal: [3, 7, 12],
        naa: (g) => g.venner,
        kan: (g, n) => g.venner < n && g.byer.length >= n,
        evne: (n) => ({ bestilling: pros(n, 0.15) }),
        evnetekst: 'Du får 15 % mer for bestillinger',
        raad: 'Svar når folk skriver, og lever det de ber om.',
    },
    {
        id: 'ordholderen',
        tittel: 'Et ord er et ord',
        bilde: 'brev',
        tekst: (n) => `Lever ${n} bestillinger i tide`,
        maal: [3, 8, 16],
        naa: (g) => g.s.folk.levert,
        start: (g) => g.s.folk.levert,
        kan: (g) => g.byer.length > 4,
        evne: (n) => ({ bestilling: pros(n, 0.15) }),
        evnetekst: 'Du får 15 % mer for bestillinger',
        raad: 'Ta bare imot bestillinger på varer du alt lager.',
    },
    {
        id: 'flaten',
        tittel: 'Flåteherren',
        bilde: 'skip',
        tekst: (n) => `Ha ${n} skip og vogner`,
        maal: [10, 22, 40],
        naa: skip,
        kan: (g, n) => skip(g) < n,
        evne: (n) => ({ farkost: 1 - n * 0.12 }),
        evnetekst: 'Skip og vogner blir 12 % billigere',
        liker: { skip: 4 },
        raad: 'Trykk på en vei der skipene er fulle, og kjøp ett til.',
    },
    {
        id: 'veibyggeren',
        tittel: 'Veibyggeren',
        bilde: 'vogn',
        tekst: (n) => `Ha ${n} veier i gang`,
        maal: [7, 14, 24],
        naa: (g) => g.s.ruter.length,
        kan: (g, n) => g.s.ruter.length < n,
        evne: (n) => ({ vei: 1 - n * 0.15, vognfart: pros(n, 0.15) }),
        evnetekst: 'Nye veier blir billigere, og vognene går fortere',
        liker: { vei: 3 },
        raad: 'Dra fra en by til en annen for å lage en vei.',
    },
    {
        id: 'mesteren',
        tittel: 'Mesterne',
        bilde: 'verktoy',
        tekst: (n) => `Bygg ut ${n} bygg så langt det går`,
        maal: [2, 6, 14],
        naa: (g) => trinn(g, 3),
        start: (g) => trinn(g, 3),
        kan: (g, n) =>
            g.byer.reduce(
                (x, b) => x + b.tomter.filter((t) => t && !BYGG[t.slag].fast && t.trinn < 3).length,
                0
            ) >= n,
        evne: (n) => ({ arbeid: { alt: pros(n, 0.06) } }),
        evnetekst: 'Alle bygg arbeider 6 % fortere',
        liker: { utvid: 4 },
        raad: 'Trykk på et bygg som har mye å gjøre, og bygg det ut.',
    },
    {
        id: 'enekongen',
        tittel: 'Her er det jeg som selger',
        bilde: 'rivalhus',
        tekst: (n) =>
            n === 1 ? 'Få bort et fremmed handelshus' : `Få bort ${n} fremmede handelshus`,
        maal: [1, 3, 6],
        naa: (g) => g.v.rivaler!.tatt,
        start: (g) => g.v.rivaler!.tatt,
        kan: (g, n) => g.v.rivaler!.hus.reduce((x, r) => x + r.hus.length, 0) >= n,
        evne: (n) => ({ salg: pros(n, 0.07) }),
        evnetekst: 'Folk kjøper 7 % oftere',
        liker: {},
        raad: 'Trykk på huset til et annet handelshus i en by. Der kan du kjøpe dem ut eller presse prisen.',
    },
    {
        id: 'katedralene',
        tittel: 'Byggmesteren',
        bilde: 'katedral',
        tekst: (n) => (n === 1 ? 'Bygg en katedral' : `Bygg ${n} katedraler`),
        maal: [1, 2, 4],
        naa: (g) => alle(g, 'katedral'),
        kan: (g, n) =>
            alle(g, 'katedral') < n &&
            g.eier > 14 * n &&
            g.byer.filter((b) => b.nivaa > 1 && !g.innland(b.id)).length >= n,
        evne: (n) => ({ salg: pros(n, 0.08) }),
        evnetekst: 'Folk kjøper 8 % oftere',
        liker: { kontor: 6, verk: 6 },
        raad: 'En by får bygge stor kirke når den har vokst to ganger. Se etter hammeren på bykartet.',
    },
    {
        id: 'fredpahavet',
        tittel: 'Fred på havet',
        bilde: 'skip',
        tekst: (n) => `Jag bort ${n} sjørøverskip`,
        maal: [2, 4, 8],
        naa: (g) => g.v.jaget,
        start: (g) => g.v.jaget,
        // Regissøren sørger for at sjørøverne kommer når eleven har valgt dette
        kan: (g) =>
            g.eier >= 16 && g.s.ruter.some((r) => VERDENSFARVANN.some((w) => g.krysser(r, w))),
        evne: (n) => ({ skipfart: pros(n, 0.08) }),
        evnetekst: 'Skipene seiler 8 % fortere',
        raad: 'Sjørøverne holder til der du seiler mest. Kommer de, må du ha kampskip klare.',
    },
    {
        id: 'sjoherren',
        tittel: 'Herren over havet',
        bilde: 'verft',
        tekst: (n) => (n === 1 ? 'Vinn et sjøslag' : `Vinn ${n} sjøslag`),
        maal: [1, 3, 7],
        naa: (g) => g.v.sjo!.seire,
        start: (g) => g.v.sjo!.seire,
        // Det må være noen å slåss mot, nå eller snart
        kan: (g) =>
            !!g.v.sjo!.krig ||
            (g.eier >= 16 && g.s.ruter.some((r) => VERDENSFARVANN.some((w) => g.krysser(r, w)))),
        evne: (n) => ({ mannskap: pros(n, 0.06), kampskip: 1 - n * 0.08 }),
        evnetekst: '6 % flere folk på hvert kampskip, og skipene blir 8 % billigere',
        raad: 'Bygg et skipsverft ved vannet, og ha en flåte klar.',
    },
    {
        id: 'alt',
        tittel: 'Litt av alt',
        bilde: 'vogn',
        tekst: (n) => `Selg ${n} ulike varer på ett år`,
        maal: [7, 10, 13],
        naa: (g) => g.slagIAar,
        kan: (g, n) => {
            const kan = new Set(
                g.byer
                    .flatMap((b) => g.bydata(b.id).marked.map((m) => m.vare))
                    .filter((v) => g.kanLages(v))
            );
            return kan.size >= n && g.slagIAar < n;
        },
        evne: (n) => ({ last: pros(n, 0.1) }),
        evnetekst: 'Skip og vogner tar 10 % mer',
        raad: 'Se hvilke varer byene ønsker seg, og bygg noe du ikke har fra før.',
    },
    {
        id: 'bankhuset',
        tittel: 'Bankhuset',
        bilde: 'mynt',
        tekst: (n) => `Ha ${n.toLocaleString('nb-NO')} mark i kista`,
        maal: [2500, 10000, 40000],
        naa: (g) => g.s.mark,
        kan: (g, n) => g.s.mark < n * 0.7 && g.eier > 14 + n / 800,
        evne: () => ({}),
        evnetekst: 'Pengene i kista vokser 2 % hvert år',
        raad: 'Spar pengene en stund, og se på veiene som ikke tjener noe.',
    },
];
const etterId = new Map(AMBISJONER.map((a) => [a.id, a]));
export const ambisjon = (id: string) => etterId.get(id)!;

/** Går det an å ta fatt på neste trinn av ambisjonen nå? */
export function mulig(g: Verden, a: Ambisjonsdef) {
    const n = g.v.evner[a.id] ?? 0;
    if (n >= 3) return false;
    const maal = a.maal[n];
    return a.kan(g, maal) && a.naa(g) - (a.start?.(g) ?? 0) < maal;
}

/** Tre ambisjoner av ulikt slag: helst én om varer, én om verden og én eleven alt har begynt på. */
export function nyeTilbud(g: Verden, ikke?: string): string[] {
    const klare = stokk(
        AMBISJONER.filter((a) => a.id !== ikke && mulig(g, a)),
        () => g.tall()
    );
    const vare = klare.filter((a) => a.varer);
    const annet = klare.filter((a) => !a.varer);
    const begynt = klare.filter((a) => g.v.evner[a.id]);
    const ut: Ambisjonsdef[] = [];
    // Den som nettopp har begynt, skal få lyst til å se seg om
    // Er det sjørøvere på havet, er det dem folk snakker om
    const forst = klare.find((a) =>
        g.evnetall
            ? (a.id === 'fredpahavet' || a.id === 'sjoherren') && g.roverne
            : a.id === 'oppdageren'
    );
    for (const a of [forst, vare[0], begynt[0], annet[0], annet[1], vare[1], ...klare])
        if (a && !ut.includes(a) && ut.length < 3) ut.push(a);
    return ut.map((a) => a.id);
}
