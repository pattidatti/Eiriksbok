// Hvem som bor i byen, hva de gjør, og hvor du finner dem. Alt som viser vei, leser denne lista: skiltene på
// husene, navnene over hodet, kartet, kompasset og «Hvem leter du etter?». Legg til en person her, så er
// hen med overalt.

/** Bildene på skiltene. De er tegnet i drakt/skilttegn.ts. */
export type Skilt =
    | 'kurv'
    | 'mynt'
    | 'seng'
    | 'hus'
    | 'kart'
    | 'hjul'
    | 'ambolt'
    | 'krukke'
    | 'hammer'
    | 'gryte'
    | 'rull'
    | 'kjole'
    | 'hest';
export type Bysted = {
    id: string;
    /** Det som står på skiltet og på kartet. */
    navn: string;
    skilt: Skilt;
    /** Fargen på platen, så stedene er ulike også når du ser dem på lang avstand. */
    farge: string;
    /** Den som jobber der, og det som står under navnet. */
    hvem: string;
    gjor: string;
};
// prettier-ignore
export const BYSTEDER = [
    { id: 'marked', navn: 'Markedet', skilt: 'kurv', farge: '#a8482f', hvem: 'Solveig', gjor: 'Kjøp og selg' },
    { id: 'smie', navn: 'Smia', skilt: 'ambolt', farge: '#3c4a63', hvem: 'Embla', gjor: 'Smed' },
    { id: 'bank', navn: 'Banken', skilt: 'mynt', farge: '#2f5f7c', hvem: 'Birk', gjor: 'Bank' },
    { id: 'vertshus', navn: 'Vertshuset', skilt: 'seng', farge: '#7c3a52', hvem: 'Marit', gjor: 'Vertshus' },
    { id: 'tavle', navn: 'Tavla', skilt: 'rull', farge: '#93662e', hvem: 'Rolf', gjor: 'Nyheter og oppdrag' },
    { id: 'gryte', navn: 'Gryta', skilt: 'gryte', farge: '#a35a24', hvem: 'Oda', gjor: 'Kokk' },
    { id: 'arbeidsbenk', navn: 'Snekkeren', skilt: 'hammer', farge: '#4f6b3a', hvem: 'Tyra', gjor: 'Snekker' },
    { id: 'ovn', navn: 'Krukkemakeren', skilt: 'krukke', farge: '#356b66', hvem: 'Leif', gjor: 'Krukkemaker' },
    { id: 'speil', navn: 'Klesboden', skilt: 'kjole', farge: '#6b4a8c', hvem: 'Signe', gjor: 'Klær' },
    { id: 'kartrom', navn: 'Kartrommet', skilt: 'kart', farge: '#2f6f86', hvem: 'Inga', gjor: 'Tegner kart' },
    { id: 'tomt', navn: 'Tomtekontoret', skilt: 'hus', farge: '#3d6e4a', hvem: 'Torkel', gjor: 'Selger tomter' },
    { id: 'skyss', navn: 'Skyssen', skilt: 'hjul', farge: '#6f4a2c', hvem: 'Jens', gjor: 'Kjører deg langt' },
    { id: 'stall', navn: 'Stallen', skilt: 'hest', farge: '#7a5a2a', hvem: 'Ragna', gjor: 'Kan alt om dyr' },
] as const satisfies readonly Bysted[];
export type Bystedid = (typeof BYSTEDER)[number]['id'];
export const bysted = (id: string): Bysted | undefined => BYSTEDER.find((q) => q.id === id);

/** Det du ser over hodet på noen. */
export type Hvem = {
    navn: string;
    /** Det hen gjør, i en liten linje under navnet. */
    rolle?: string;
    /** Så langt unna ser du navnet, i meter. Folk som bare går forbi, har navn først når du er helt nær. */
    langt?: number;
    /** Et lite merke over navnet: noen har noe nytt til deg. */
    nytt?: boolean;
    /** Synes også gjennom vegger, dempet. Bare for den du følger etter. */
    gjennom?: boolean;
};
/** Så langt unna ser du navnet på dem du kan snakke med, og på dem som bare er i nærheten. */
export const NAVNLANGT = { jobb: 21, vei: 15, vanlig: 4.6 };
/** Navnelappen til den som jobber på et av stedene i byen. */
export const hvemPaa = (id: Bystedid): Hvem => {
    const q = bysted(id)!;
    return { navn: q.hvem, rolle: q.gjor, langt: NAVNLANGT.jobb };
};

/* ---------- alle de andre ---------- */
// prettier-ignore
const MENN = ['Aksel', 'Asgeir', 'Bendik', 'Einar', 'Erling', 'Frode', 'Gunnar', 'Halvor', 'Ivar', 'Kåre', 'Lars', 'Magnus', 'Njål', 'Olav', 'Peder', 'Samir', 'Sigurd', 'Trygve', 'Vegard', 'Yusuf'],
    // prettier-ignore
    KVINNER = ['Amina', 'Astrid', 'Berit', 'Dagny', 'Eli', 'Frida', 'Gro', 'Hedda', 'Idun', 'Kaia', 'Liv', 'Maja', 'Nora', 'Petra', 'Ronja', 'Selma', 'Tuva', 'Vilde', 'Ylva', 'Åse'];
const SKJEGG = 'skjegg';
/** Et navn til en som ikke står på lista. Samme tall gir samme navn hos alle. */
export const folkenavnet = (hode: string, n: number) => {
    const l = hode === SKJEGG ? MENN : hode === 'fletter' ? KVINNER : n % 2 ? MENN : KVINNER,
        i = Math.floor(Math.abs(n) / 2) % l.length;
    return l[i];
};
export const FASTE_NAVN: string[] = BYSTEDER.map((q) => q.hvem);
export const ANDRE_NAVN = [...MENN, ...KVINNER];
