// Det den åpne verdenen må huske i tillegg til byene, skipene og pengene (sild.ts). Ren JSON.
import type { Byggslag, SildVare } from '../sild';

/** Ambisjonen eleven holder på med. */
export interface Ambisjon {
    id: string;
    /** Trinnet, fra 0. */
    trinn: number;
    /** Tallet ved starten. Bare det som skjer etterpå, teller. */
    fra: number;
}
export interface Logg {
    aar: number;
    tekst: string;
    /** Hvilken leder i slekta det skjedde under. Null er den første. */
    leder?: number;
}
/** En hendelse som er i gang. */
export interface Paagaar {
    id: string;
    by?: string;
    vare?: SildVare;
    farvann?: string;
    /** Handelshuset det gjelder. */
    hus?: string;
    /** Menneskene i slekta det gjelder, det et barn kan lære, og portrettet på kortet. */
    folk?: Person[];
    trekk?: string[];
    ansikt?: string;
    /** Hvor gammelt handelshuset blir, når det er jubileum. */
    tall?: number;
    /** Tida hendelsen begynte og slutter. */
    fra: number;
    til: number;
    /** Svaret til eleven. Mangler til kortet er besvart. */
    valg?: number;
    /** Gikk det eleven våget, bra? */
    vant?: boolean;
}
export interface Person {
    navn: string;
    /** Er det en kvinne? */
    k: boolean;
    /** Året i spillet personen ble født. Det er negativt for den som er født før 1340. */
    fodt: number;
    /** Tallet ansiktet tegnes ut fra. */
    fro: number;
    /** Det personen er god til (slekt.ts). Barn har det ikke før de har vært i lære. */
    lynne?: string;
}
/** Familien som eier handelshuset. */
export interface Slekt {
    etternavn: string;
    leder: Person;
    /** Året lederen tok over. */
    fra: number;
    make: Person | null;
    barn: Person[];
    tidligere: (Person & { fra: number; til: number; byer: number; bygg: number })[];
    /** Året det tidligst kan bli bryllup. */
    fri: number;
    /** Det siste jubileet som er feiret, i år. */
    jubileum?: number;
    /** Lederen er død eller vil gi seg, og noen må ta over. */
    slutt?: 'dod' | 'gir';
}
/** Et hus en rival eier i en by. */
export interface Rivalhus {
    by: string;
    plass: number;
    /** Varen de selger der, i stedet for eleven. */
    vare: SildVare;
    trinn: number;
    /** Tida krigen om prisene er over, og tida avtalen med eleven går ut. */
    krig?: number;
    ro?: number;
}
export interface RivalSt {
    id: string;
    mark: number;
    /** Hva de synes om eleven, fra -100 til 60. */
    forhold: number;
    /** Når de tenker seg om neste gang. */
    neste: number;
    hus: Rivalhus[];
    /** Skipene, og hvor langt de har seilt av turen fram og tilbake. */
    skip: { a: string; b: string; d: number }[];
}
/** En som passer på en region for eleven (faktor.ts). */
export interface FaktorSt {
    id: string;
    ordre: 'skip' | 'alt' | 'fri';
    neste: number;
    /** Hvor mange ting hjelperen har ordnet, og hva det har kostet. */
    gjort: number;
    brukt: number;
}
export interface Verdensstat {
    v: 1;
    /** Tallet alt det tilfeldige regnes ut fra. */
    fro: number;
    /** Hvor langt ut i de tilfeldige tallene vi er kommet. */
    kast: number;
    /** Hvor godt betalt hver vare er i hver by nå, i forhold til vanlig pris. Rekkefølgen er den samme som i `marked`. */
    priser: Record<string, number[]>;
    /** «by|vare» som eleven ikke vil selge. */
    sperret: string[];
    /** Skip som er ute og ser etter nye byer. */
    speidere: { by: string; fra: string; ferdig: number; tar: number }[];
    ambisjon: Ambisjon | null;
    /** Ambisjonene eleven kan velge mellom nå. */
    tilbud: string[];
    /** Hvor mange trinn av hver ambisjon som er nådd. */
    evner: Record<string, number>;
    /** Hvor godt folk tror på eleven, fra 0 til 100. */
    omdomme: number;
    hendelse: Paagaar | null;
    /** Tidligste tid for neste hendelse. */
    neste: number;
    /** Hendelsene som har vært, den siste sist. */
    vaert: string[];
    /** Sjørøverskip som er jaget, i alle år. */
    jaget: number;
    /** Det viktigste som har skjedd. */
    logg: Logg[];
    /** De andre handelshusene: de som er her, de som har gitt opp, og hvor mange hus eleven har fått bort. */
    rivaler?: {
        hus: RivalSt[];
        ute: string[];
        tatt: number;
        /** Året det neste huset kan komme. */
        neste: number;
    };
    faktorer?: FaktorSt[];
    slekt?: Slekt;
    pest?: {
        /** Året den kommer neste gang, og hvor mange ganger den har vært her. */
        neste: number;
        ganger: number;
        /** Byene som er syke, og de som mangler folk etterpå, med tida det går over. */
        syk: Record<string, number>;
        etter: Record<string, number>;
        /** Byene som er rammet denne gangen. */
        hatt: string[];
    };
    /** Hoppet eleven over starten? */
    hoppet?: true;
}

/** Det en ambisjon eller en hendelse gjør med reglene. Tallene ganges sammen. */
export interface Virkning {
    /** Farten til byggene, for ett slag eller for alle. */
    arbeid?: Partial<Record<Byggslag | 'alt', number>>;
    /** Det folk betaler. */
    pris?: Partial<Record<SildVare | 'alt', number>>;
    /** Gjelder prisen og arbeidet bare i denne byen? */
    by?: string;
    skipfart?: number;
    vognfart?: number;
    last?: number;
    /** Det det koster å bygge, å kjøpe farkoster og å åpne veier. */
    bygg?: number;
    farkost?: number;
    vei?: number;
    /** Betalingen for bestillinger. */
    bestilling?: number;
    /** Tollen i de fremmede byene. */
    toll?: number;
    /** Hvor fort folk kjøper. */
    salg?: number;
}
