// Alt folk sier på øya, og når på dagen det skjer. Hvem som gjør hva, står i hendelser/oya.ts.
//
// Reglene for replikkene: aldri mer enn ti ord, bare ord en 14-åring bruker, og én ting om gangen. Resten viser
// læreren med kroppen. Testene i oya.test.ts passer på.

/** Vilja heter `kaptein` her, for hun er den samme på båten og på brygga ved byen. */
export type Oyrolle = 'tora' | 'ask' | 'runa' | 'nils' | 'sverre' | 'kaptein';
export type Gest = 'vinke' | 'peke' | 'prate' | 'juble' | null;
/** Hvem som sier det, hva, hva kroppen gjør, og det hen peker på. */
export type Linje = [hvem: Oyrolle, tekst: string, gest?: Gest, mot?: string];
/** De som bor på øya, i den rekkefølgen du møter dem. */
export const OYFOLK: { id: Oyrolle; navn: string; jobb: string }[] = [
    { id: 'tora', navn: 'Tora', jobb: 'Strandfinner' },
    { id: 'ask', navn: 'Ask', jobb: 'Snekker' },
    { id: 'runa', navn: 'Runa', jobb: 'Kurvfletter' },
    { id: 'nils', navn: 'Nils', jobb: 'Fisker' },
    { id: 'sverre', navn: 'Sverre', jobb: 'Vakt' },
    { id: 'kaptein', navn: 'Vilja', jobb: 'Kaptein' },
];
/** Hva hver av dem sier når det er de som har noe å lære deg. Nøkkelen er målet du er på. */
export const SIER: Record<string, Linje[]> = {
    plukk: [
        ['tora', 'Bølgene tok båten, men du lever!', 'prate'],
        ['tora', 'Plukk tre pinner og en stein.', 'peke', 'pinner'],
    ],
    oks: [['tora', 'Fint! Lag øksa di her på stubben.', 'peke', 'stubbe']],
    hogg: [['tora', 'For ei øks! Hogg ned et tre.', 'peke', 'skog']],
    bru: [
        ['ask', 'Hei! Brua røk i stormen.', 'prate'],
        ['ask', 'Sag planker på bukken. Så legger vi dem.', 'peke', 'bukk'],
    ],
    siv: [
        ['runa', 'Så bra at brua er hel!', 'prate'],
        ['runa', 'Plukk siv borte ved tjernet.', 'peke', 'siv'],
    ],
    sekk: [
        ['runa', 'Lommene er fulle!', 'prate'],
        ['runa', 'Flett en sekk av sivet på benken.', 'peke', 'benk'],
    ],
    fisk: [
        ['nils', 'Havet tok kreftene dine. Lån stanga mi!', 'prate'],
        ['nils', 'Dra når duppen går under!', 'peke', 'dupp'],
    ],
    mat: [['nils', 'For en fin fisk! Stek den på bålet.', 'peke', 'baal']],
    hakke: [
        ['runa', 'Et ras sperrer veien nordover.', 'peke', 'ras'],
        ['runa', 'Lag ei hakke på benken min.', 'peke', 'benk'],
    ],
    ras: [['runa', 'Hakk deg gjennom, stein for stein.', 'peke', 'ras']],
    klubbe: [
        ['sverre', 'Du er jo ikke en tusse! Velkommen.', 'prate'],
        ['sverre', 'De tok seilet til Vilja.', 'peke', 'leir'],
        ['sverre', 'Lag ei klubbe på benken her.', 'peke', 'sverrebenk'],
    ],
    dukke: [['sverre', 'Slå på halmdukka!', 'peke', 'dukker']],
    skjold: [['sverre', 'Lag et skjold også. Da gjør det mindre vondt.', 'peke', 'sverrebenk']],
    seil: [['sverre', 'Kom, jeg viser deg veien!', 'prate']],
    baat: [
        ['kaptein', 'Seilet mitt! Så modig du er.', 'juble'],
        ['kaptein', 'Heng det på masta.', 'peke', 'baat'],
    ],
    reis: [['kaptein', 'Klar? Fastlandet venter på deg.', 'peke', 'land']],
};
/** Det de sier idet du får det til. Nøkkelen er målet du nettopp ble ferdig med. */
export const ETTER: Record<string, Linje> = {
    hogg: ['tora', 'Ta veden til Ask ved brua.', 'peke', 'bru'],
    sekk: ['runa', 'Så fin den ble!', 'juble'],
    fisk: ['nils', 'Der har vi den!', 'juble'],
    mat: ['nils', 'Nå har du krefter igjen!', 'juble'],
    dukke: ['sverre', 'Slik ja! Du er sterk.', 'juble'],
    skjold: ['sverre', 'Nå er du klar.', 'juble'],
};
/** Det de sier når det ikke er deres tur. */
export const ELLERS: Record<Oyrolle, string[]> = {
    tora: ['Havet gir, og havet tar.', 'Så god du er med øksa!', 'Jeg fant et skjell i dag.'],
    ask: ['Den brua holder i hundre år.', 'Bjørk er best til bruer.', 'Hør så fint det banker!'],
    runa: ['Siv, over og under, over og under.', 'Sekken kler deg!', 'Tjernet er fullt av fisk.'],
    nils: [
        'Hysj. Du skremmer fisken.',
        'Den største slapp unna. Igjen.',
        'Fyret der ute er gammelt.',
    ],
    sverre: ['Jeg holder øye med dem.', 'Tusser er små, men sinte.', 'Bank gjerne på dukka.'],
    kaptein: [
        'Uten seil kommer vi ingen vei.',
        'Vinden er god i dag.',
        'Ser du fjellene der borte?',
    ],
};
/** Klokka på øya følger historien: morgen på stranda, sol over tunet, og kveld når du seiler. */
export const KLOKKA: Record<string, number> = {
    tora: 7.6,
    plukk: 7.8,
    oks: 8.2,
    hogg: 8.6,
    bru: 9.2,
    siv: 10,
    sekk: 10.6,
    fisk: 11.4,
    mat: 12.4,
    hakke: 13.4,
    ras: 14.2,
    klubbe: 15.2,
    dukke: 15.7,
    skjold: 16.2,
    seil: 17.2,
    baat: 18.6,
    reis: 19.1,
};
/** Det de roper når du er på vei, men ikke har sett dem ennå. */
export const ROPER: Record<string, string> = {
    bru: 'Hallo! Kom hit med veden!',
    siv: 'Hei! Velkommen til tunet!',
    fisk: 'Sulten? Kom hit!',
    klubbe: 'Stopp! Hvem der?',
    baat: 'Er det seilet mitt?',
};
/** Det tussene skryter av mens de danser rundt bålet. */
export const TUSSEPRAT = [
    'Vårt telt! Vårt!',
    'Rødt er finest!',
    'Ingen tør ta det!',
    'Hi hi hi!',
    'Dans, dans!',
];
