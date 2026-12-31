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
    | 'kjole'
    | 'hest'
    | 'skjold';
export type Bysted = {
    id: string;
    /** Rollen i scene/roller.ts. Den er også id-en på navnelappen. */
    rolle: string;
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
    { id: 'marked', rolle: 'marked', navn: 'Markedet', skilt: 'kurv', farge: '#a8482f', hvem: 'Solveig', gjor: 'Handelshallen' },
    { id: 'smie', rolle: 'smed', navn: 'Smia', skilt: 'ambolt', farge: '#3c4a63', hvem: 'Embla', gjor: 'Smed' },
    { id: 'bank', rolle: 'bank', navn: 'Banken', skilt: 'mynt', farge: '#2f5f7c', hvem: 'Birk', gjor: 'Passer på penger' },
    { id: 'vertshus', rolle: 'vert', navn: 'Vertshuset', skilt: 'seng', farge: '#7c3a52', hvem: 'Marit', gjor: 'Mat og seng' },
    { id: 'gryte', rolle: 'kokk', navn: 'Gryta', skilt: 'gryte', farge: '#a35a24', hvem: 'Oda', gjor: 'Kokk' },
    { id: 'arbeidsbenk', rolle: 'snekker', navn: 'Snekkeren', skilt: 'hammer', farge: '#4f6b3a', hvem: 'Tyra', gjor: 'Snekker' },
    { id: 'ovn', rolle: 'krukkemaker', navn: 'Krukkemakeren', skilt: 'krukke', farge: '#356b66', hvem: 'Leif', gjor: 'Krukkemaker' },
    { id: 'speil', rolle: 'klesbod', navn: 'Klesbutikken', skilt: 'kjole', farge: '#6b4a8c', hvem: 'Signe', gjor: 'Klær' },
    { id: 'kartrom', rolle: 'kart', navn: 'Kartrommet', skilt: 'kart', farge: '#2f6f86', hvem: 'Inga', gjor: 'Tegner kart' },
    { id: 'tomt', rolle: 'tomt', navn: 'Tomtekontoret', skilt: 'hus', farge: '#3d6e4a', hvem: 'Torkel', gjor: 'Selger tomter' },
    { id: 'skyss', rolle: 'kusk', navn: 'Skyssen', skilt: 'hjul', farge: '#6f4a2c', hvem: 'Jens', gjor: 'Kjører deg langt' },
    { id: 'stall', rolle: 'stall', navn: 'Stallen', skilt: 'hest', farge: '#7a5a2a', hvem: 'Ragna', gjor: 'Kan alt om dyr' },
    { id: 'vakt', rolle: 'vaktsjef', navn: 'Øvingsplassen', skilt: 'skjold', farge: '#33518f', hvem: 'Sigrun', gjor: 'Vaktsjef' },
] as const satisfies readonly Bysted[];
export type Bystedid = (typeof BYSTEDER)[number]['id'];
export const bysted = (id: string): Bysted | undefined => BYSTEDER.find((q) => q.id === id);

/** Så langt unna ser du navnet på dem du kan snakke med, på folk langs veien, og på dem som bare går forbi. */
export const NAVNLANGT = { jobb: 21, vei: 15, vanlig: 4.6 };
/** Rolf roper ut på torget. Han har ikke noe skilt og ikke noe vindu, men han har et oppdrag til deg. */
const ROLF = { hvem: 'Rolf', gjor: 'Utroper' };
/** Navnelappen til den som har denne rollen i byen. */
export const hvemEr = (rolle: string) => {
    const q = rolle === 'utroper' ? ROLF : BYSTEDER.find((k) => k.rolle === rolle);
    return q && { id: rolle, navn: q.hvem, rolle: q.gjor, langt: NAVNLANGT.jobb };
};
/** De andre som står ved et arbeid i byen. De har navn, men ikke noe vindu. */
export const HJELPERE: Record<string, { navn: string; gjor: string }> = {
    frukt: { navn: 'Gerd', gjor: 'Selger frukt' },
    fisk: { navn: 'Torbjørn', gjor: 'Selger fisk' },
    krukker: { navn: 'Siri', gjor: 'Selger krukker' },
    feier: { navn: 'Ola', gjor: 'Feier gata' },
    gjest1: { navn: 'Eirik', gjor: 'Gjest' },
    gjest2: { navn: 'Hanna', gjor: 'Gjest' },
};
/** Det hjelperne sier når du går bort til dem. */
export const HJELPEPRAT: Record<string, string> = {
    frukt: 'Epler! Plukket i dag!',
    fisk: 'Fersk fisk! Nesten levende ennå.',
    krukker: 'Leif brenner krukkene. Jeg selger dem.',
    feier: 'Jeg feier, og folk tråkker. Hver dag.',
    gjest1: 'Suppa til Oda er god i dag.',
    gjest2: 'Jeg bare sitter her. Det er fint.',
};
/** Ungene som løper rundt treet på torget. */
export const BARNA = ['Pia', 'Adam', 'Jonas'];
/** Navnelappen til en som står ved et arbeid i byen: en av mestrene, eller en av hjelperne. */
export const hvemStaar = (hvem: string) => {
    const h = HJELPERE[hvem];
    return h ? { id: hvem, navn: h.navn, rolle: h.gjor, langt: 9 } : hvemEr(hvem);
};
/** Det folk med en rolle gjør, når de er et annet sted enn i byen. Der er det ikke Embla som er smed. */
export const YRKE: Record<string, string> = {
    marked: 'Handler',
    bank: 'Bank',
    vert: 'Vert',
    tomt: 'Måler opp land',
    kart: 'Tegner kart',
    kusk: 'Kusk',
    stall: 'Passer dyr',
    smed: 'Smed',
    krukkemaker: 'Krukkemaker',
    snekker: 'Snekker',
    kokk: 'Kokk',
    utroper: 'Utroper',
    vaktsjef: 'Vaktsjef',
};

/* ---------- alle de andre ---------- */
// prettier-ignore
const MENN = ['Aksel', 'Asgeir', 'Bendik', 'Einar', 'Erling', 'Frode', 'Gunnar', 'Halvor', 'Ivar', 'Kåre', 'Lars', 'Magnus', 'Njål', 'Olav', 'Peder', 'Samir', 'Sigurd', 'Trygve', 'Vegard', 'Yusuf'],
    // prettier-ignore
    KVINNER = ['Amina', 'Astrid', 'Berit', 'Dagny', 'Eli', 'Frida', 'Gro', 'Hedda', 'Idun', 'Kaia', 'Liv', 'Maja', 'Nora', 'Petra', 'Ronja', 'Selma', 'Tuva', 'Vilde', 'Ylva', 'Åse'];
/** Et navn til en som ikke står på lista. Samme tall gir samme navn hos alle. */
export const folkenavnet = (hode: string, n: number) => {
    const i = Math.floor(Math.abs(n)),
        l = hode === 'skjegg' ? MENN : hode === 'fletter' ? KVINNER : i % 2 ? MENN : KVINNER;
    return l[(i >> 1) % l.length];
};
/** Et tall som hører til et sted i landet, så den som bor der, alltid heter det samme. */
export const stedstall = (x: number, z: number) =>
    Math.abs(Math.round(x * 3.1) * 73 + Math.round(z * 2.3) * 179);
/** Navnelappen til en som ikke har fast plass i byen. */
export const enSom = (
    hode: string,
    n: number,
    rolle?: string,
    langt = rolle ? NAVNLANGT.vei : NAVNLANGT.vanlig
) => ({ navn: folkenavnet(hode, n), rolle, langt });
export const FASTE_NAVN: string[] = [...BYSTEDER.map((q) => q.hvem), ROLF.hvem];
export const ANDRE_NAVN = [...MENN, ...KVINNER];
