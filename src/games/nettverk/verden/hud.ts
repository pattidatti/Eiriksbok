import type { SildVare } from '../sild';
import type { Verkslag } from './storby';
import type { Slagsvar } from './sjokrig';
import type { Ordre } from './sjoslag';
import type { Knep, Logg, Skipstype } from './tilstand';

export interface Slektning {
    navn: string;
    ansikt: string;
    alder: number;
    /** Det personen er god til, og hva det gjør. Null for barn som ikke har vært i lære. */
    lynne: string | null;
    evne: string | null;
}
/** Et kort for en ambisjon: hva den går ut på, og hva eleven får. */
export interface Ambisjonskort {
    id: string;
    tittel: string;
    bilde: string;
    tekst: string;
    evne: string;
    /** Trinnet, fra 0 til 2. */
    trinn: number;
    lonn: number;
}
export interface Kampskip {
    id: number;
    navn: string;
    type: Skipstype;
    /** Hvor mange av folkene som er friske, fra 0 til 1. */
    hel: number;
    laant: boolean;
}
/** Hvem som er sterkest: 1 er eleven, 0 er jevnt og -1 er fienden. */
export type Jevnt = number;
/** Alt om kampskipene, sjørøverne og krigen. */
export interface SjoHud {
    /** Er det noe å vise ennå? */
    finnes: boolean;
    aapen: boolean;
    krig: {
        /** Fra -100 (kongen vinner) til 100 (eleven vinner). */
        stilling: number;
        brev: boolean;
        kaperpris: number;
        vilHaFred: boolean;
        kongen: string;
        jevnt: Jevnt;
        stengt: boolean;
    } | null;
    /** Avtalen om Øresund. */
    sund: string | null;
    trusler: { id: string; navn: string; skip: number; jevnt: Jevnt; paaVei: boolean }[];
    /** Sekundene sjørøverne lar eleven være. */
    betalt: number;
    flaater: { id: number; admiral: string; ansikt: string; skip: Kampskip[]; gjor: string }[];
    kjop: { type: Skipstype; navn: string; pris: number }[];
    plass: boolean;
    lonn: number;
    valgt: {
        id: number;
        x: number;
        y: number;
        admiral: string;
        ansikt: string;
        seire: number;
        knep: { navn: string; tekst: string };
        skip: Kampskip[];
        gjor: string;
        hjemme: boolean;
        kanDele: boolean;
        lonn: number;
    } | null;
    /** Skipene som kan bygges på verftet eleven har trykket på. */
    verft: {
        bygger: { type: Skipstype; del: number | null } | null;
        valg: {
            type: Skipstype;
            navn: string;
            tekst: string;
            pris: number;
            varer: { vare: SildVare; antall: number; maal: number }[];
            hindring: string | null;
        }[];
    } | null;
    /** To flåter har møtt hverandre. */
    moete: {
        sted: string;
        mot: string;
        admiral: string;
        ansikt: string;
        rover: boolean;
        vi: Kampskip[];
        de: Kampskip[];
        jevnt: Jevnt;
        forste: boolean;
    } | null;
    slag: {
        sted: string;
        mot: string;
        rover: boolean;
        admiral: string;
        ansikt: string;
        ordre: [Ordre, Ordre];
        /** Folkene på hver side, målt mot den største flåten ved starten. */
        folk: [number, number];
        skip: [number, number];
        vind: number;
        styrke: number;
        knep: { slag: Knep; navn: string } | null;
        auto: boolean;
        tid: number;
        ferdig: 0 | 1 | 2 | null;
        tekst: string | null;
        /** Er dette et av de første slagene? */
        ny: boolean;
    } | null;
    resultat: Slagsvar | null;
}
/** Det skjermen viser i den åpne verdenen, i tillegg til det som gjelder handelen. */
export interface VerdenHud {
    ambisjon: (Ambisjonskort & { naa: number; maal: number }) | null;
    /** Ambisjonene eleven skal velge mellom nå, og den som nettopp er nådd. */
    velg: {
        tilbud: Ambisjonskort[];
        naadd: (Ambisjonskort & { evnenaa: string }) | null;
        /** Eleven har aldri valgt før. */
        forste: boolean;
    } | null;
    /** En hendelse som venter på svar. */
    kort: {
        id: string;
        tittel: string;
        bilde: string;
        slag: 'god' | 'ond' | 'valg';
        tekst: string;
        valg: { knapp: string; hjelp: string; pris: number; kan: boolean; ansikt?: string }[];
    } | null;
    /** Det som skjedde etter svaret. */
    svar: { tittel: string; bilde: string; tekst: string; fakta?: string } | null;
    /** Hendelsen som virker nå, og hvor mye av den som er igjen, fra 0 til 1. */
    hendelse: { merke: string; slag: 'god' | 'ond' | 'valg'; igjen: number; sted: string } | null;
    /** Et sted eleven har hørt om, der skjermen skal vise kortet. */
    speid: {
        by: string;
        x: number;
        y: number;
        rykte: string;
        fra: string;
        land: boolean;
        pris: number;
        tar: number;
        /** Sekunder til skipet er framme. Null når ingen er sendt. */
        igjen: number | null;
    } | null;
    /** Det store byggverket eleven har trykket på i en storby. */
    verk: {
        slag: Verkslag;
        x: number;
        y: number;
        navn: string;
        tekst: string;
        trinn: { navn: string; gir: string }[];
        /** Hvor mange trinn som er ferdige. */
        naa: number;
        /** Prisen for neste trinn. Null når alt er ferdig. */
        pris: number | null;
        aar: number;
        /** Hvor langt arbeidet er kommet, og sekundene som er igjen. */
        del: number | null;
        sek: number;
        /** Mangler arbeiderne ved? */
        tom: boolean;
        /** Byggverket byggmesteren holder på med et annet sted i byen. */
        opptatt: string | null;
    } | null;
    /** Huset til et annet handelshus, når eleven har trykket på det. */
    rival: {
        x: number;
        y: number;
        id: string;
        navn: string;
        leder: string;
        farge: string;
        /** Hva de synes om eleven, i ett ord, og om det er godt (1) eller dårlig (-1). */
        forhold: string;
        smil: number;
        by: string;
        vare: SildVare;
        /** Hvor mye av krigen eller avtalen som er igjen, fra 0 til 1. */
        krig: number | null;
        ro: number | null;
        kjop: number;
        krigpris: number;
        avtale: number;
        /** Vil de snakke om en avtale? */
        vil: boolean;
    } | null;
    /** De andre handelshusene, til siden om handelshuset. */
    rivaler: {
        id: string;
        navn: string;
        leder: string;
        lynne: string;
        farge: string;
        forhold: string;
        smil: number;
        /** Fra 0 til 1. */
        varme: number;
        hus: { by: string; vare: SildVare }[];
        gave: number | null;
    }[];
    regioner: {
        id: string;
        navn: string;
        hvem: string;
        ansikt: string;
        om: string;
        /** Hvor mange av byene som er med i handelen, og hvor mange som trengs. */
        med: [number, number];
        kan: boolean;
        pris: number;
        lonn: number;
        ordre: 'skip' | 'alt' | 'fri' | null;
        gjort: number;
        brukt: number;
    }[];
    /** Slekta som eier handelshuset. */
    slekt: {
        navn: string;
        leder: Slektning;
        /** Året lederen tok over, og så mange år det er siden. */
        fra: number;
        aar: number;
        make: Slektning | null;
        barn: Slektning[];
        tidligere: {
            navn: string;
            ansikt: string;
            fra: number;
            til: number;
            byer: number;
            bygg: number;
        }[];
        /** Kan lederen gi nøklene videre? */
        kanGi: boolean;
    };
    /** Navnet på en hjelper eleven kan ansette nå. */
    ledig: string | null;
    byer: [number, number];
    omdomme: number;
    grad: string;
    /** Neste grad, og hvor mye omdømme den krever. */
    neste: [string, number] | null;
    evner: { tittel: string; bilde: string; trinn: number; tekst: string }[];
    evnetall: [number, number];
    logg: Logg[];
    /** Er siden om handelshuset åpen? */
    hus: boolean;
    sjo: SjoHud;
    /** Prisene for varen eleven har trykket på, by for by. */
    pris: {
        vare: SildVare;
        byer: {
            navn: string;
            pris: number;
            pil: number;
            rival?: { navn: string; farge: string };
        }[];
    } | null;
}
