// Saken: en læringssti som en sak eleven løser. Én ting på skjermen om gangen.
// Hvert stopp går likt: se hvor du er, gjør noe, få én setning som forklarer det, og ta med
// et spor videre. Artikkelen kommer inn som et vitne: eleven leser for å finne beviset.

export interface Spor {
    id: string;
    navn: string;
    /** Det sporet viser, i én setning. */
    tekst: string;
}

export interface Artikkel {
    tittel: string;
    url: string;
    film?: string;
}

interface MedBilde {
    /** Filnavn i /images/, uten endelse. */
    bilde: string;
    /** Hvilken del av bildet som må synes, som i object-position. */
    utsnitt?: string;
}

export interface Valg {
    tekst: string;
    svar: string;
    /** Går videre. Uten denne får eleven velge en gang til. */
    videre?: boolean;
}

export type Skjerm =
    /** Hvor og når er vi? Én eller to setninger. */
    | ({ type: 'scene'; tid?: string; tekst: string; knapp?: string } & MedBilde)
    /** Eleven prøver selv. Labben er en egen komponent, eller et spill vi har fra før. */
    | { type: 'lab'; navn: 'makt' | 'gaard' | 'haer' }
    /** Eleven står i valget. Hvert svar har en følge. */
    | ({ type: 'valg'; tid?: string; tekst: string; valg: Valg[] } & MedBilde)
    /** Eleven må bruke et spor fra før. */
    | ({ type: 'bruk'; tekst: string; riktig: string; svar: Record<string, string> } & MedBilde)
    /** Én setning om det eleven nettopp gjorde, og et nytt spor. */
    | ({
          type: 'laert';
          tekst: string;
          ekte: string;
          spor: string;
      } & MedBilde)
    /** Et utdrag av artikkelen. Eleven leser, hører eller ser film, og finner beviset. */
    | ({
          type: 'vitne';
          oppdrag: string;
          setninger: { tekst: string; svar: string; bevis?: boolean }[];
          artikkel: Artikkel;
      } & MedBilde)
    /** Den ene lengre teksten i saken. Ett spørsmål om gangen, svaret er et avsnitt. */
    | {
          type: 'avhoer';
          oppdrag: string;
          avsnitt: string[];
          spoersmaal: { tekst: string; avsnitt: number; svar: string }[];
          artikkel: Artikkel;
      };

export interface Stopp {
    id: string;
    navn: string;
    tid: string;
    bilde: string;
    skjermer: Skjerm[];
}

export interface Brikke {
    id: string;
    tekst: string;
    /** Brikka som må falle først. */
    trenger?: string;
    /** Spørsmålet eleven får når brikka står på feil plass. */
    hint: string;
}

export interface Mistenkt {
    id: string;
    navn: string;
    bilde: string;
    grunn: string;
    motstander: string;
    /** Hva som skjer når eleven svarer med hvert av sporene. */
    svar: Record<string, { tekst: string; treff: boolean }>;
}

export interface Sak {
    id: string;
    tittel: string;
    spoersmaal: string;
    bilde: string;
    aapning: Extract<Skjerm, { type: 'scene' }>[];
    spor: Spor[];
    stopp: Stopp[];
    dommen: {
        bilde: string;
        brikker: Brikke[];
        faller: string;
        mistenkte: Mistenkt[];
    };
    artikler: Artikkel[];
}
