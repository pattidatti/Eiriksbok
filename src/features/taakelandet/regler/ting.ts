// Alt du kan bære, og det du kan lage av det. Prisene er byens grunnpriser i kobbermynter.

import type { Land } from './kart';

export type Vare =
    | 'tre'
    | 'planke'
    | 'stein'
    | 'siv'
    | 'leire'
    | 'kobbermalm'
    | 'urt'
    | 'kjott'
    | 'skinn'
    | 'iskrystall'
    | 'silke'
    | 'fett'
    | 'jern'
    | 'varmestein'
    | 'stjernemalm';
export type Krukke = 'ild' | 'olje' | 'is' | 'aate' | 'royk' | 'tau';
/** Runene risses ved en runestein, og blir borte når du bruker dem. */
export type Rune = 'leirrune' | 'skinnrune' | 'silkerune' | 'jernrune';
export type Tingen =
    | Vare
    | Krukke
    | Rune
    | 'krukke'
    | 'barre'
    | 'jernbarre'
    | 'stek'
    | 'stekfisk'
    | 'suppe'
    | 'gullskaal'
    | 'edelstein'
    | 'fisk'
    | 'fiskesuppe'
    | 'trollhaar'
    | 'oerevoks'
    | 'gripekrok'
    | 'kloepinne'
    | 'oerepropp'
    | 'falskhale'
    | 'gryn'
    | 'draumeblom'
    | 'sovegrot'
    | 'hestehaar'
    | 'kvae'
    | 'felestreng'
    | 'bukkeragg'
    | 'knekthorn'
    | 'trollhorn'
    | 'sperring'
    | 'fakkel'
    | 'husdor'
    | 'barnestovel'
    | 'barnelykt'
    | 'hoggergryte'
    | 'solspeil'
    | 'halsbaand'
    | 'baerestol'
    | 'krukkekurv'
    | 'snelle';
export type Ferdighet =
    | 'hogge'
    | 'grave'
    | 'fiske'
    | 'dyrke'
    | 'smi'
    | 'snekre'
    | 'koke'
    | 'brygge'
    | 'sy'
    | 'slaas'
    | 'naerkamp'
    | 'bue'
    | 'klatre'
    | 'trolldom';

export type Info = {
    navn: string;
    /** Så mange får plass på én plass i sekken. */
    stabel: number;
    pris: number;
    om: string;
    slag: 'vare' | 'krukke' | 'mat' | 'skatt' | 'rune';
};
// prettier-ignore
export const TING: Record<Tingen, Info> = {
    tre:         { navn: 'Tre', stabel: 40, pris: 1, slag: 'vare', om: 'Hogg det av trær. Brukes til nesten alt.' },
    planke:      { navn: 'Planke', stabel: 40, pris: 3, slag: 'vare', om: 'Saget av en stokk. Brua trenger fem.' },
    stein:       { navn: 'Stein', stabel: 40, pris: 1, slag: 'vare', om: 'Hakk den løs fra steinblokker.' },
    siv:         { navn: 'Siv', stabel: 40, pris: 1, slag: 'vare', om: 'Lange strå fra kanten av vannet. Flett en sekk av dem.' },
    leire:       { navn: 'Leire', stabel: 40, pris: 2, slag: 'vare', om: 'Grav den opp ved elva. Alle krukker er laget av leire.' },
    kobbermalm:  { navn: 'Kobbermalm', stabel: 40, pris: 3, slag: 'vare', om: 'Stein med kobber i. Smelt den i ovnen.' },
    urt:         { navn: 'Urter', stabel: 40, pris: 2, slag: 'vare', om: 'Gir tykk røyk når de brenner.' },
    kjott:       { navn: 'Kjøtt', stabel: 40, pris: 2, slag: 'vare', om: 'Stek det i gryta, eller lag åte.' },
    skinn:       { navn: 'Skinn', stabel: 40, pris: 4, slag: 'vare', om: 'Tykt skinn fra ulv. Sy klær av det.' },
    iskrystall:  { navn: 'Iskrystall', stabel: 40, pris: 5, slag: 'vare', om: 'Smelter aldri. Vokser i huler og høyt til fjells.' },
    silke:       { navn: 'Silke', stabel: 40, pris: 5, slag: 'vare', om: 'Sterk tråd fra edderkoppene i Storskogen.' },
    fett:        { navn: 'Fett', stabel: 40, pris: 6, slag: 'vare', om: 'Fra dyr. Smelter til olje.' },
    jern:        { navn: 'Jernmalm', stabel: 40, pris: 8, slag: 'vare', om: 'Hakk den løs i Jerngruva ved Passet.' },
    varmestein:  { navn: 'Varmestein', stabel: 40, pris: 13, slag: 'vare', om: 'Glør av seg selv. Finnes i Ildlandet.' },
    stjernemalm: { navn: 'Stjernemalm', stabel: 40, pris: 17, slag: 'vare', om: 'Falt ned bak tåka.' },
    krukke:      { navn: 'Tom krukke', stabel: 40, pris: 3, slag: 'vare', om: 'Fyll den med noe ved arbeidsbenken.' },
    barre:       { navn: 'Kobberbarre', stabel: 40, pris: 10, slag: 'vare', om: 'Smeltet kobber, klart for smia.' },
    jernbarre:   { navn: 'Jernbarre', stabel: 40, pris: 26, slag: 'vare', om: 'Hardere enn kobber.' },
    ild:         { navn: 'Ildkrukke', stabel: 10, pris: 8, slag: 'krukke', om: 'Brenner. Tenner olje, gress og tau.' },
    olje:        { navn: 'Oljekrukke', stabel: 10, pris: 11, slag: 'krukke', om: 'Glatt. Tar fyr av den minste gnist.' },
    is:          { navn: 'Iskrukke', stabel: 10, pris: 10, slag: 'krukke', om: 'Fryser bakken. Alle sklir, du også.' },
    aate:        { navn: 'Åte', stabel: 10, pris: 8, slag: 'krukke', om: 'Lukter kjøtt. Monstre går dit og spiser.' },
    royk:        { navn: 'Røykkrukke', stabel: 10, pris: 8, slag: 'krukke', om: 'Ingen ser noe inne i røyken.' },
    tau:         { navn: 'Tau', stabel: 10, pris: 9, slag: 'krukke', om: 'Strekk det ut. Den som løper over, faller.' },
    stek:        { navn: 'Stek', stabel: 10, pris: 6, slag: 'mat', om: 'Gir 25 liv.' },
    stekfisk:    { navn: 'Stekt fisk', stabel: 10, pris: 6, slag: 'mat', om: 'Gir 20 liv.' },
    suppe:       { navn: 'Urtesuppe', stabel: 10, pris: 9, slag: 'mat', om: 'Gir 45 liv, litt etter litt.' },
    fisk:        { navn: 'Fisk', stabel: 40, pris: 3, slag: 'vare', om: 'Fersk fra vannet. Kok suppe av den.' },
    fiskesuppe:  { navn: 'Fiskesuppe', stabel: 10, pris: 11, slag: 'mat', om: 'Gir 35 liv og full pust.' },
    gullskaal:   { navn: 'Gullskål', stabel: 5, pris: 30, slag: 'skatt', om: 'Gammel og verdifull. Selg den i Klokkeheim.' },
    edelstein:   { navn: 'Edelstein', stabel: 20, pris: 22, slag: 'skatt', om: 'Ligger av og til inni en stein. Verdt mye i Klokkeheim.' },
    trollhaar:   { navn: 'Trollhår', stabel: 40, pris: 5, slag: 'vare', om: 'Tykt som tau, og mye sterkere. Fra ryggen til et troll.' },
    oerevoks:    { navn: 'Ørevoks', stabel: 40, pris: 12, slag: 'vare', om: 'Gult som gull. Ikke lukt på det.' },
    gripekrok:   { navn: 'Gripekrok', stabel: 1, pris: 36, slag: 'vare', om: 'Kast den, og hold deg fast.' },
    kloepinne:   { navn: 'Kløpinne', stabel: 1, pris: 20, slag: 'vare', om: 'Tre meter lang. Laget for en veldig stor rygg.' },
    oerepropp:   { navn: 'Ørepropper', stabel: 1, pris: 34, slag: 'vare', om: 'Myke og tette. Nå hører du ingen som hvisker.' },
    falskhale:   { navn: 'Falsk hale', stabel: 1, pris: 24, slag: 'vare', om: 'Med dusk ytterst. Bind den godt fast!' },
    gryn:        { navn: 'Gryn', stabel: 40, pris: 2, slag: 'vare', om: 'Kok grøt av dem.' },
    draumeblom:  { navn: 'Draumeblom', stabel: 40, pris: 6, slag: 'vare', om: 'Lyser i mørket. Lukt på den, og du gjesper.' },
    sovegrot:    { navn: 'Sovegrøt', stabel: 1, pris: 22, slag: 'vare', om: 'Et troll kan ikke si nei til grøt.' },
    hestehaar:   { navn: 'Hestehår', stabel: 40, pris: 4, slag: 'vare', om: 'Langt og sterkt. Spør hesten først.' },
    kvae:        { navn: 'Kvae', stabel: 40, pris: 5, slag: 'vare', om: 'Klissete saft fra et gammelt tre.' },
    felestreng:  { navn: 'Felestreng', stabel: 1, pris: 26, slag: 'vare', om: 'Stram den godt, så synger den.' },
    bukkeragg:   { navn: 'Bukkeragg', stabel: 40, pris: 4, slag: 'vare', om: 'Lang og stri. Den lukter geit.' },
    knekthorn:   { navn: 'Knekt horn', stabel: 1, pris: 8, slag: 'vare', om: 'Det lekker luft. Bind det med ragg.' },
    trollhorn:   { navn: 'Trollhorn', stabel: 1, pris: 30, slag: 'vare', om: 'Blås, så flyr alt som står foran deg.' },
    sperring:    { navn: 'Sperring', stabel: 6, pris: 9, slag: 'vare', om: 'Sett den på brua. Bukker ser seg ikke for.' },
    fakkel:      { navn: 'Fakkel', stabel: 1, pris: 9, slag: 'vare', om: 'Brenner lenge. Silke tåler ikke ild.' },
    husdor:      { navn: 'Dør', stabel: 1, pris: 18, slag: 'vare', om: 'Med håndtak. Passer til et lite hus.' },
    barnestovel: { navn: 'Liten støvel', stabel: 1, pris: 2, slag: 'vare', om: 'Det står «Tiril» sydd inni. Vis den til noen.' },
    barnelykt:   { navn: 'Lykta til Tiril', stabel: 1, pris: 20, slag: 'vare', om: 'Støvelen henger under. Så kjenner hun den.' },
    hoggergryte: { navn: 'Hoggergryte', stabel: 1, pris: 18, slag: 'vare', om: 'Nok til en hel base. Hell den i den store gryta.' },
    solspeil:    { navn: 'Solspeil', stabel: 1, pris: 30, slag: 'vare', om: 'Blankt kobber på stramt skinn. Fanger sola.' },
    halsbaand:   { navn: 'Halsbånd', stabel: 1, pris: 16, slag: 'vare', om: 'Til en ulv som ikke er farlig. Med et merke av kobber.' },
    baerestol:   { navn: 'Bærestol', stabel: 1, pris: 20, slag: 'vare', om: 'Til ryggen din. Den som sitter, ser bakover.' },
    krukkekurv:  { navn: 'Krukkekurv', stabel: 1, pris: 26, slag: 'vare', om: 'Krukkene til Eilif, pakket i siv. Den klirrer ikke.' },
    snelle:      { navn: 'Diger snelle', stabel: 1, pris: 24, slag: 'vare', om: 'Med sveiv. Passer til en tråd så tykk som et tau.' },
    leirrune:    { navn: 'Leirrune', stabel: 10, pris: 9, slag: 'rune', om: 'Til Hjemgang. Den smuldrer når du bruker den.' },
    skinnrune:   { navn: 'Skinnrune', stabel: 10, pris: 20, slag: 'rune', om: 'Til Berggrep. Skinn rundt en bit kobber.' },
    silkerune:   { navn: 'Silkerune', stabel: 10, pris: 30, slag: 'rune', om: 'Til Veihopp og Vennekall. Tråden peker dit du vil.' },
    jernrune:    { navn: 'Jernrune', stabel: 10, pris: 62, slag: 'rune', om: 'Til Lynslag og Steinham. Tung og kald.' },
};
export const KRUKKER: Krukke[] = ['ild', 'olje', 'is', 'aate', 'royk', 'tau'];
export const RUNER: Rune[] = ['leirrune', 'skinnrune', 'silkerune', 'jernrune'];
export const LANDVARE: Record<Land, Vare> = {
    dal: 'leire',
    skog: 'silke',
    kyst: 'fett',
    fjell: 'jern',
    ild: 'varmestein',
    taake: 'stjernemalm',
};

/* ---------- utstyr ---------- */
/** 0 er ingenting. Så kommer tre, stein og skinn, og etter det kobber, jern, glo og stjerne. */
export type Trinn = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
/**
 * Rustningen finnes i to slag. 2-5 er smidd, og 6-9 er sydd på de samme fire nivåene, slik dragonhide står
 * ved siden av plate i OSRS. Trinn 1 er skinnet alle begynner med, og det er sydd og smidd likt. Bare
 * `klaer`, `hjelm`, `skuldre` og `bukser` har de sydde.
 */
export const erSydd = (n: number) => n > 5;
/** Hvor fint noe er, fra 0 til 5, enten det er smidd eller sydd. */
export const grad = (n: number) => (n > 5 ? n - 4 : n) as 0 | 1 | 2 | 3 | 4 | 5;
/** Alle tallene som skiller sydd fra smidd. */
export const SYDD = {
    /** Så stor del av vernet til den smidde delen får du i den sydde. */
    vern: 0.8,
    /** Så mye mindre skade gjør buen for hver smidde del du har på. */
    buetap: { klaer: 0.1, bukser: 0.07, hjelm: 0.04, skuldre: 0.03 },
    /** Så mye mindre pust klatringen koster for hver sydde del. */
    klatring: 0.05,
} as const;
export const RUSTPLASSER = ['klaer', 'hjelm', 'skuldre', 'bukser'] as const;
export type Rustplass = (typeof RUSTPLASSER)[number];
export const erRustplass = (k: string): k is Rustplass =>
    (RUSTPLASSER as readonly string[]).includes(k);
/** Hvor stor del av bueskaden som er igjen når du har dette på deg. */
export const bueVirkning = (u: Partial<Utstyr>) =>
    RUSTPLASSER.reduce((a, k) => {
        const n = u[k] ?? 0;
        return n > 1 && !erSydd(n) ? a - SYDD.buetap[k] : a;
    }, 1);
/** Så stor del av pusten klatringen koster deg. */
export const klatrepust = (u: Utstyr) =>
    1 - SYDD.klatring * RUSTPLASSER.filter((k) => erSydd(u[k])).length;
/** De fire smidde (trinn 2-5), og så de sydde utgavene av dem. */
const medSydd = (smidd: { navn: string; vern: number }[], navn: string[]) => [
    ...smidd,
    ...navn.map((navn, i) => ({ navn, vern: Math.round(smidd[i + 2].vern * SYDD.vern) })),
];
/** Det du har på deg og i hendene. Alt dette ser de andre på deg. */
export type Utstyr = {
    vaapen: Trinn;
    oks: Trinn;
    hakke: Trinn;
    /** Brynja. Den heter klær her fordi den en gang var alt du hadde på kroppen. */
    klaer: Trinn;
    hjelm: Trinn;
    skjold: Trinn;
    skuldre: Trinn;
    bukser: Trinn;
    stovler: Trinn;
    hansker: Trinn;
    belte: Trinn;
    kappe: Trinn;
    amulett: Trinn;
    ring1: Trinn;
    ring2: Trinn;
    /** 0 er lommene i kjolen. Se SEKKENE. */
    sekk: Trinn;
    /** Buen henger på ryggen ved siden av sverdet, så du kan veksle når du vil. */
    bue: Trinn;
    /** Våpenet du holder med begge hender. Står det noe her, bruker du det i stedet for sverdet og skjoldet. */
    tohand: Trinn;
};
export const TOMT: Utstyr = {
    vaapen: 0,
    oks: 0,
    hakke: 0,
    klaer: 0,
    hjelm: 0,
    skjold: 0,
    sekk: 0,
    skuldre: 0,
    bukser: 0,
    stovler: 0,
    hansker: 0,
    belte: 0,
    kappe: 0,
    amulett: 0,
    ring1: 0,
    ring2: 0,
    bue: 0,
    tohand: 0,
};
/**
 * Utstyr fra før kroppen ble delt i flere plasser: brynja var bukser og skuldre også, så den som hadde den, får
 * alle tre. Brukes på gamle lagringer, og på elever som har en eldre side oppe.
 */
export const heltUtstyr = (u: Partial<Utstyr>): Utstyr => ({
    ...TOMT,
    bukser: u.klaer ?? 0,
    skuldre: u.klaer ?? 0,
    ...u,
});
/** Fargen på hvert trinn: metallet i sverd, økser, hjelmer og skjold. */
export const METALL = ['#ffffff', '#8f93a5', '#e08a4e', '#c9d2e0', '#ff8a3c', '#9fe0ff'] as const;
/** `bue` er fargen på lyset som følger våpenet når du slår. */
export const VAAPEN = [
    { navn: 'Bare nevene', kraft: 2.5, metall: '#ffffff', bue: '#e9e4f5' },
    { navn: 'Klubbe', kraft: 6, metall: '#a87443', bue: '#f3d9a8' },
    { navn: 'Kobbersverd', kraft: 8, metall: METALL[2], bue: '#ffa45c' },
    { navn: 'Jernsverd', kraft: 10, metall: METALL[3], bue: '#cfe0ff' },
    { navn: 'Glosverd', kraft: 11.2, metall: METALL[4], bue: '#ff6a1f' },
    { navn: 'Stjernesverd', kraft: 12.3, metall: METALL[5], bue: '#6fd0ff' },
];
export const REDSKAP = [
    { navn: 'ingenting', kraft: 0, metall: METALL[0] },
    { navn: 'stein', kraft: 1, metall: METALL[1] },
    { navn: 'kobber', kraft: 1.6, metall: METALL[2] },
    { navn: 'jern', kraft: 2.4, metall: METALL[3] },
    { navn: 'glo', kraft: 3.1, metall: METALL[4] },
    { navn: 'stjerne', kraft: 4, metall: METALL[5] },
];
export const BUER = [
    { navn: 'Ingen bue', kraft: 0, metall: '#ffffff', bue: '#e9e4f5' },
    { navn: 'Jaktbue', kraft: 6.4, metall: '#a9764a', bue: '#f3d9a8' },
    { navn: 'Langbue', kraft: 8, metall: '#8a5c38', bue: '#cfe0ff' },
    { navn: 'Silkebue', kraft: 9, metall: '#d9bd86', bue: '#fff2b0' },
];
/** Så mange piler får koggeret plass til. */
export const MAKSPILER = 200;
/** Den første buen kommer med litt å skyte med. */
export const FORSTEPILER = 30;
/** Så langt ut i draget slippes pila. */
export const SLIPP = 0.5;
/** Så langt rekker en pil når du sikter på noen. */
export const SKUDDREKKE = 18;
/** Våpnene for to hender. De slår saktere og mye hardere, og du kan ikke holde skjold samtidig. */
export const TOHAND = [
    { navn: 'Ingenting', kraft: 0, metall: '#ffffff', bue: '#e9e4f5' },
    { navn: 'Tømmerklubbe', kraft: 11.5, metall: '#a87443', bue: '#f3d9a8' },
    { navn: 'Kobberslagsverd', kraft: 15.5, metall: METALL[2], bue: '#ffa45c' },
    { navn: 'Jernslagsverd', kraft: 19, metall: METALL[3], bue: '#cfe0ff' },
];
/** `vern` er poeng. Alle delene legges sammen, og hvert kampnivå gir ett til. Se `slipper`. */
export const KLAER = medSydd(
    [
        { navn: 'Ullkjole', vern: 0 },
        { navn: 'Skinnvest', vern: 8 },
        { navn: 'Kobberbrynje', vern: 15 },
        { navn: 'Ringbrynje', vern: 27 },
        { navn: 'Glorustning', vern: 38 },
        { navn: 'Stjernerustning', vern: 55 },
    ],
    ['Naglevest', 'Skogsvest', 'Gloskinnvest', 'Stjerneskinnvest']
);
export const BUKSER = medSydd(
    [
        { navn: 'Vanlig bukse', vern: 0 },
        { navn: 'Skinnbukse', vern: 5 },
        { navn: 'Kobberbukse', vern: 9 },
        { navn: 'Jernbukse', vern: 16 },
        { navn: 'Globukse', vern: 22 },
        { navn: 'Stjernebukse', vern: 32 },
    ],
    ['Naglebukse', 'Skogsbukse', 'Gloskinnbukse', 'Stjerneskinnbukse']
);
export const SKULDRE = medSydd(
    [
        { navn: 'Ingenting på skuldrene', vern: 0 },
        { navn: 'Skinnskuldre', vern: 3 },
        { navn: 'Kobberskuldre', vern: 6 },
        { navn: 'Jernskuldre', vern: 10 },
        { navn: 'Gloskuldre', vern: 15 },
        { navn: 'Stjerneskuldre', vern: 22 },
    ],
    ['Nagleskuldre', 'Skogsskuldre', 'Gloskinnskuldre', 'Stjerneskinnskuldre']
);
export const HJELM = medSydd(
    [
        { navn: 'Ingen hjelm', vern: 0 },
        { navn: 'Skinnhette', vern: 4 },
        { navn: 'Kobberhjelm', vern: 9 },
        { navn: 'Jernhjelm', vern: 17 },
        { navn: 'Glohjelm', vern: 25 },
        { navn: 'Stjernehjelm', vern: 37 },
    ],
    ['Naglehette', 'Skogshette', 'Gloskinnhette', 'Stjerneskinnhette']
);
export const SKJOLD = [
    { navn: 'Ikke noe skjold', vern: 0 },
    { navn: 'Treskjold', vern: 5 },
    { navn: 'Kobberskjold', vern: 10 },
    { navn: 'Jernskjold', vern: 19 },
    { navn: 'Gloskjold', vern: 27 },
    { navn: 'Stjerneskjold', vern: 40 },
];
/**
 * Disse gir ikke vern. Hver av dem gjør én ting, og alltid den samme. `pluss` er andelen du får i tillegg, og
 * `stabel` er hvor mange krukker eller hvor mye mat du får i én bunke.
 */
export const STOVLER = [
        { navn: 'Vanlige sko', pluss: 0 },
        { navn: 'Skinnstøvler', pluss: 0.03 },
    ],
    HANSKER = [
        { navn: 'Bare hender', pluss: 0 },
        { navn: 'Silkehansker', pluss: 0.08 },
    ],
    BELTE = [
        { navn: 'Ikke noe belte', stabel: 10 },
        { navn: 'Skinnbelte', stabel: 13 },
        // Flettet av tråden til Nøstemor. Du får det på Skogkanten, og kan ikke lage det.
        { navn: 'Nøstebelte', stabel: 16 },
    ],
    KAPPE = [
        { navn: 'Ingen kappe', pluss: 0 },
        { navn: 'Silkekappe', pluss: 0.1 },
    ],
    AMULETT = [{ navn: 'Ingen amulett' }],
    RING = [{ navn: 'Ingen ring' }];
/** Så mange krukker noen kan ha i én bunke, med det beste beltet som er planlagt. Tjeneren godtar opp til dette. */
export const STORSTABEL = 20;
/** Vernet ditt. Uten nivå er det bare utstyret som teller, som når to elever slåss i Tåkelandet. */
export const vernAv = (u: Utstyr, niva = 1) =>
    KLAER[u.klaer].vern +
    BUKSER[u.bukser].vern +
    SKULDRE[u.skuldre].vern +
    HJELM[u.hjelm].vern +
    SKJOLD[u.skjold].vern +
    niva -
    1;
/** Hvor stor del av et slag som kommer gjennom. Hundre vern stopper halvparten. */
export const slipper = (vern: number) => 100 / (100 + vern);
/** Er alt som gir vern, av det samme, er det et helt sett. Svarer med trinnet, eller 0. */
export const settet = (u: Utstyr): Trinn =>
    // Det finnes ikke sydde skjold, så et sydd sett er helt uten.
    [u.hjelm, erSydd(u.klaer) ? u.klaer : u.skjold, u.bukser, u.skuldre].every((n) => n === u.klaer)
        ? u.klaer
        : 0;

/* ---------- oppskrifter ---------- */
/** `toppstein` er runesteinen på toppen av en klatrevei. De sterkeste runene kan bare risses der. */
export type Runebenk = 'runestein' | 'toppstein';
export type Verkbenk = 'arbeidsbenk' | 'ovn' | 'smie' | 'gryte';
export type Benk = Verkbenk | Runebenk;
export type Oppskrift = {
    id: string;
    benk: Benk;
    ferdighet: Ferdighet;
    niva: number;
    xp: number;
    inn: [Tingen, number][];
    ut:
        | { ting: Tingen; n: number }
        | { utstyr: keyof Utstyr; trinn: number }
        /** En ny sekk. Tallet er plassen i SEKKENE. */
        | { sekk: number }
        /** Piler. De ligger i koggeret på ryggen, ikke i sekken. */
        | { piler: number };
};
const o = (
    id: string,
    benk: Benk,
    ferdighet: Ferdighet,
    niva: number,
    xp: number,
    inn: [Tingen, number][],
    ut: Oppskrift['ut']
): Oppskrift => ({ id, benk, ferdighet, niva, xp, inn, ut });
const ting = (t: Tingen, n = 1) => ({ ting: t, n }),
    paa = (utstyr: keyof Utstyr, trinn: number) => ({ utstyr, trinn });
/**
 * Nivåene er lagt slik at det alltid er noe nytt rett foran deg: tre og skinn med en gang, kobber den første
 * kvelden, jern etter noen dager, og glo og stjerne langt der framme.
 */
// prettier-ignore
export const OPPSKRIFTER: Oppskrift[] = [
    // Det første du lager, av det som ligger på bakken.
    o('oks1',       'arbeidsbenk', 'snekre', 1,  12, [['tre', 3], ['stein', 1]], paa('oks', 1)),
    o('planke',     'arbeidsbenk', 'snekre', 1,   4, [['tre', 2]], ting('planke')),
    o('sekk1',      'arbeidsbenk', 'sy',     1,  30, [['siv', 6]], { sekk: 1 }),
    o('hakke1',     'arbeidsbenk', 'snekre', 1,  14, [['tre', 3], ['stein', 2]], paa('hakke', 1)),
    o('klubbe',     'arbeidsbenk', 'snekre', 1,  16, [['tre', 4]], paa('vaapen', 1)),
    o('skjold1',    'arbeidsbenk', 'snekre', 1,  20, [['tre', 5], ['siv', 2]], paa('skjold', 1)),
    o('piler',      'arbeidsbenk', 'snekre', 1,   6, [['tre', 1], ['stein', 1]], { piler: 20 }),
    o('bue1',       'arbeidsbenk', 'snekre', 1,  30, [['tre', 4], ['urt', 2]], paa('bue', 1)),
    o('bue2',       'arbeidsbenk', 'snekre', 8,  90, [['planke', 4], ['skinn', 3]], paa('bue', 2)),
    o('bue3',       'arbeidsbenk', 'snekre', 16, 220, [['planke', 6], ['silke', 4]], paa('bue', 3)),
    // Krukker og tau.
    o('ild',        'arbeidsbenk', 'brygge', 1,  12, [['krukke', 1], ['tre', 1]], ting('ild')),
    o('royk',       'arbeidsbenk', 'brygge', 1,  12, [['krukke', 1], ['urt', 1]], ting('royk')),
    o('aate',       'arbeidsbenk', 'brygge', 1,  12, [['krukke', 1], ['kjott', 1]], ting('aate')),
    o('is',         'arbeidsbenk', 'brygge', 3,  16, [['krukke', 1], ['iskrystall', 1]], ting('is')),
    o('olje',       'arbeidsbenk', 'brygge', 5,  18, [['krukke', 1], ['fett', 1]], ting('olje')),
    o('tauUrt',     'arbeidsbenk', 'snekre', 1,  12, [['urt', 3]], ting('tau')),
    o('tauSilke',   'arbeidsbenk', 'snekre', 5,  20, [['silke', 1]], ting('tau', 2)),
    // Skinn og silke.
    o('hjelm1',     'arbeidsbenk', 'sy',     2,  40, [['skinn', 2]], paa('hjelm', 1)),
    o('klaer1',     'arbeidsbenk', 'sy',     3,  30, [['skinn', 2]], paa('klaer', 1)),
    o('bukser1',    'arbeidsbenk', 'sy',     3,  18, [['skinn', 1]], paa('bukser', 1)),
    o('skuldre1',   'arbeidsbenk', 'sy',     3,  12, [['skinn', 1]], paa('skuldre', 1)),
    o('belte1',     'arbeidsbenk', 'sy',     4,  40, [['skinn', 2], ['siv', 2]], paa('belte', 1)),
    o('stovler1',   'arbeidsbenk', 'sy',     6,  60, [['skinn', 3]], paa('stovler', 1)),
    o('hansker1',   'arbeidsbenk', 'sy',     8,  80, [['silke', 2], ['skinn', 1]], paa('hansker', 1)),
    o('kappe1',     'arbeidsbenk', 'sy',     10, 110, [['silke', 5]], paa('kappe', 1)),
    o('sekk2',      'arbeidsbenk', 'sy',     4,  70, [['skinn', 4], ['siv', 6]], { sekk: 2 }),
    o('sekk3',      'arbeidsbenk', 'sy',     9,  140, [['skinn', 6], ['silke', 3]], { sekk: 3 }),
    o('sekk4',      'arbeidsbenk', 'sy',     18, 260, [['skinn', 10], ['silke', 8]], { sekk: 4 }),
    // Sydd rustning: like fin som den fra smia, men buen skyter fullt i den.
    o('hjelmsy2', 'arbeidsbenk', 'sy', 5, 40, [['skinn', 2], ['barre', 1]], paa('hjelm', 6)),
    o('skuldresy2', 'arbeidsbenk', 'sy', 5, 25, [['skinn', 1], ['barre', 1]], paa('skuldre', 6)),
    o('buksersy2', 'arbeidsbenk', 'sy', 6, 35, [['skinn', 2], ['barre', 1]], paa('bukser', 6)),
    o('klaersy2', 'arbeidsbenk', 'sy', 7, 50, [['skinn', 4], ['barre', 1]], paa('klaer', 6)),
    o('hjelmsy3', 'arbeidsbenk', 'sy', 12, 90, [['skinn', 3], ['silke', 2], ['jernbarre', 1]], paa('hjelm', 7)),
    o('skuldresy3', 'arbeidsbenk', 'sy', 12, 50, [['skinn', 2], ['silke', 1]], paa('skuldre', 7)),
    o('buksersy3', 'arbeidsbenk', 'sy', 13, 75, [['skinn', 3], ['silke', 2], ['jernbarre', 1]], paa('bukser', 7)),
    o('klaersy3', 'arbeidsbenk', 'sy', 14, 120, [['skinn', 5], ['silke', 3], ['jernbarre', 2]], paa('klaer', 7)),
    o('hjelmsy4', 'arbeidsbenk', 'sy', 17, 110, [['skinn', 3], ['silke', 2], ['varmestein', 3]], paa('hjelm', 8)),
    o('skuldresy4', 'arbeidsbenk', 'sy', 17, 60, [['skinn', 2], ['varmestein', 2]], paa('skuldre', 8)),
    o('buksersy4', 'arbeidsbenk', 'sy', 18, 90, [['skinn', 3], ['silke', 2], ['varmestein', 3]], paa('bukser', 8)),
    o('klaersy4', 'arbeidsbenk', 'sy', 18, 140, [['skinn', 5], ['silke', 3], ['varmestein', 5]], paa('klaer', 8)),
    o('hjelmsy5', 'arbeidsbenk', 'sy', 21, 180, [['skinn', 3], ['silke', 3], ['stjernemalm', 3]], paa('hjelm', 9)),
    o('skuldresy5', 'arbeidsbenk', 'sy', 21, 90, [['skinn', 2], ['stjernemalm', 2]], paa('skuldre', 9)),
    o('buksersy5', 'arbeidsbenk', 'sy', 22, 140, [['skinn', 3], ['silke', 3], ['stjernemalm', 2]], paa('bukser', 9)),
    o('klaersy5', 'arbeidsbenk', 'sy', 22, 220, [['skinn', 5], ['silke', 4], ['stjernemalm', 4]], paa('klaer', 9)),
    // Ovnen.
    o('krukke',     'ovn',         'grave',  1,  14, [['leire', 2], ['tre', 1]], ting('krukke', 3)),
    o('barre',      'ovn',         'smi',    1,  16, [['kobbermalm', 2], ['tre', 1]], ting('barre')),
    o('jernbarre',  'ovn',         'smi',    15, 30, [['jern', 2], ['tre', 2]], ting('jernbarre')),
    // Kobber.
    o('tohand1',    'arbeidsbenk', 'snekre', 3,  40, [['tre', 8], ['stein', 4]], paa('tohand', 1)),
    o('sverd1',     'smie',        'smi',    1,  60, [['barre', 3], ['tre', 1]], paa('vaapen', 2)),
    o('oks2',       'smie',        'smi',    2,  40, [['barre', 2], ['tre', 2]], paa('oks', 2)),
    o('hakke2',     'smie',        'smi',    3,  40, [['barre', 2], ['tre', 2]], paa('hakke', 2)),
    o('hjelm2',     'smie',        'smi',    5,  60, [['barre', 3], ['skinn', 1]], paa('hjelm', 2)),
    o('skjold2',    'smie',        'smi',    7,  70, [['barre', 4], ['tre', 3]], paa('skjold', 2)),
    o('skuldre2',   'smie',        'smi',    6,  22, [['barre', 1], ['skinn', 1]], paa('skuldre', 2)),
    o('bukser2',    'smie',        'smi',    8,  33, [['barre', 2], ['skinn', 1]], paa('bukser', 2)),
    o('klaer2',     'smie',        'smi',    9,  55, [['barre', 4], ['skinn', 1]], paa('klaer', 2)),
    // Jern.
    o('oks3',       'smie',        'smi',    16, 120, [['jernbarre', 2], ['tre', 2]], paa('oks', 3)),
    o('hakke3',     'smie',        'smi',    16, 120, [['jernbarre', 2], ['tre', 2]], paa('hakke', 3)),
    o('tohand2',    'smie',        'smi',    8, 140, [['barre', 6], ['tre', 3]], paa('tohand', 2)),
    o('tohand3',    'smie',        'smi',    22, 280, [['jernbarre', 6], ['tre', 3]], paa('tohand', 3)),
    o('sverd2',     'smie',        'smi',    18, 160, [['jernbarre', 3], ['tre', 1]], paa('vaapen', 3)),
    o('hjelm3',     'smie',        'smi',    20, 160, [['jernbarre', 3], ['skinn', 2]], paa('hjelm', 3)),
    o('skjold3',    'smie',        'smi',    22, 180, [['jernbarre', 4], ['tre', 4]], paa('skjold', 3)),
    o('skuldre3',   'smie',        'smi',    21, 50, [['jernbarre', 1], ['skinn', 1]], paa('skuldre', 3)),
    o('bukser3',    'smie',        'smi',    23, 80, [['jernbarre', 2], ['skinn', 1]], paa('bukser', 3)),
    o('klaer3',     'smie',        'smi',    24, 130, [['jernbarre', 4], ['skinn', 2]], paa('klaer', 3)),
    // Glo: metallet fra Ildlandet, som aldri blir kaldt.
    o('sverdglo',   'smie',        'smi',    27, 320, [['varmestein', 6], ['jernbarre', 3]], paa('vaapen', 4)),
    o('okseglo',    'smie',        'smi',    26, 260, [['varmestein', 4], ['jernbarre', 2]], paa('oks', 4)),
    o('hakkeglo',   'smie',        'smi',    26, 260, [['varmestein', 4], ['jernbarre', 2]], paa('hakke', 4)),
    o('hjelmglo',   'smie',        'smi',    28, 320, [['varmestein', 6], ['jernbarre', 3]], paa('hjelm', 4)),
    o('skjoldglo',  'smie',        'smi',    29, 340, [['varmestein', 8], ['jernbarre', 4]], paa('skjold', 4)),
    o('skuldreglo', 'smie',        'smi',    28, 90, [['varmestein', 2], ['jernbarre', 1]], paa('skuldre', 4)),
    o('bukserglo',  'smie',        'smi',    29, 140, [['varmestein', 4], ['jernbarre', 2]], paa('bukser', 4)),
    o('klaerglo',   'smie',        'smi',    30, 230, [['varmestein', 6], ['jernbarre', 3]], paa('klaer', 4)),
    // Stjerne: det fineste som finnes.
    o('sverd3',     'smie',        'smi',    34, 500, [['stjernemalm', 4], ['jernbarre', 2]], paa('vaapen', 5)),
    o('oksstjerne', 'smie',        'smi',    33, 420, [['stjernemalm', 3], ['jernbarre', 2]], paa('oks', 5)),
    o('hakkestjerne', 'smie',      'smi',    33, 420, [['stjernemalm', 3], ['jernbarre', 2]], paa('hakke', 5)),
    o('hjelmstjerne', 'smie',      'smi',    35, 520, [['stjernemalm', 5], ['jernbarre', 3]], paa('hjelm', 5)),
    o('skjoldstjerne', 'smie',     'smi',    36, 560, [['stjernemalm', 6], ['jernbarre', 4]], paa('skjold', 5)),
    o('skuldrestjerne', 'smie',    'smi',    35, 160, [['stjernemalm', 2], ['jernbarre', 1]], paa('skuldre', 5)),
    o('bukserstjerne', 'smie',     'smi',    36, 240, [['stjernemalm', 3], ['jernbarre', 2]], paa('bukser', 5)),
    o('klaerstjerne', 'smie',      'smi',    37, 400, [['stjernemalm', 5], ['jernbarre', 3]], paa('klaer', 5)),
    // Til oppdraget om haugen. Se haug.ts for når du ser dem.
    o('gripekrok',  'smie',        'smi',    1,  60, [['barre', 2], ['tau', 1]], ting('gripekrok')),
    o('kloepinne',  'arbeidsbenk', 'snekre', 1,  60, [['tre', 4], ['trollhaar', 2]], ting('kloepinne')),
    o('oerepropp',  'arbeidsbenk', 'sy',     1,  60, [['oerevoks', 2], ['trollhaar', 1]], ting('oerepropp')),
    // Til bryllupet i berget. Se bryllup.ts.
    o('falskhale',  'arbeidsbenk', 'sy',     1,  60, [['tau', 1], ['skinn', 1]], ting('falskhale')),
    o('felestreng', 'arbeidsbenk', 'snekre', 1,  60, [['hestehaar', 3], ['kvae', 1]], ting('felestreng')),
    o('sovegrot',   'gryte',       'koke',   1,  60, [['gryn', 2], ['draumeblom', 2]], ting('sovegrot')),
    // Til brua. Se brutroll.ts.
    o('trollhorn',  'arbeidsbenk', 'snekre', 1,  60, [['knekthorn', 1], ['bukkeragg', 3]], ting('trollhorn')),
    o('sperring',   'arbeidsbenk', 'snekre', 1,  20, [['tre', 3], ['bukkeragg', 1]], ting('sperring', 2)),
    // Til oppdragene på Skogkanten. Se skogfolk.ts.
    o('fakkel',     'arbeidsbenk', 'snekre', 1,  40, [['tre', 2], ['kvae', 1]], ting('fakkel')),
    o('husdor',     'arbeidsbenk', 'snekre', 1,  80, [['tre', 8], ['tau', 1]], ting('husdor')),
    o('barnelykt',  'arbeidsbenk', 'snekre', 1,  80, [['barnestovel', 1], ['krukke', 1], ['silke', 1]], ting('barnelykt')),
    o('hoggergryte', 'gryte',      'koke',   1,  80, [['kjott', 4], ['urt', 3]], ting('hoggergryte')),
    // Til historien i Åsene. Se aasfolk.ts.
    o('solspeil',   'arbeidsbenk', 'snekre', 1,  80, [['kobbermalm', 4], ['skinn', 1]], ting('solspeil')),
    o('halsbaand',  'arbeidsbenk', 'snekre', 1,  60, [['skinn', 2], ['kobbermalm', 1]], ting('halsbaand')),
    o('baerestol',  'arbeidsbenk', 'snekre', 1,  80, [['tre', 6], ['tau', 1]], ting('baerestol')),
    o('krukkekurv', 'arbeidsbenk', 'snekre', 1,  80, [['siv', 4], ['tre', 2]], ting('krukkekurv')),
    // Til historien om huset som forsvant. Se husfolk.ts.
    o('snelle', 'arbeidsbenk', 'snekre', 1, 120, [['tre', 10], ['tau', 1]], ting('snelle')),
    o('tauHaar',    'arbeidsbenk', 'snekre', 1,  16, [['trollhaar', 1]], ting('tau', 3)),
    // Gryta.
    o('stekfisk',   'gryte',       'koke',   1,  12, [['fisk', 1]], ting('stekfisk')),
    o('stek',       'gryte',       'koke',   1,  12, [['kjott', 1]], ting('stek')),
    o('fiskesuppe', 'gryte',       'koke',   3,  18, [['fisk', 2], ['urt', 1]], ting('fiskesuppe')),
    o('suppe',      'gryte',       'koke',   4,  24, [['kjott', 1], ['urt', 2]], ting('suppe')),
    // Runesteinen. De dyre runene trenger en billig, så varene fra begynnelsen alltid er verdt noe.
    o('leirrune',   'runestein',   'trolldom', 1,  20, [['stein', 2], ['leire', 2], ['urt', 1]], ting('leirrune')),
    o('skinnrune',  'runestein',   'trolldom', 10, 45, [['kobbermalm', 3], ['skinn', 2]], ting('skinnrune')),
    o('silkerune',  'toppstein',   'trolldom', 16, 70, [['silke', 3], ['leirrune', 1]], ting('silkerune')),
    o('jernrune',   'toppstein',   'trolldom', 32, 140, [['jern', 3], ['fett', 2], ['skinnrune', 1]], ting('jernrune')),
];
const STEINTING = ['', 'Stein', 'Kobber', 'Jern', 'Glo', 'Stjerne'];
/** Alt som finnes på hver plass, i rekkefølge fra ingenting til det beste. Øks og hakke deler REDSKAP. */
const PAA_PLASSEN = () => ({
    bue: BUER,
    tohand: TOHAND,
    vaapen: VAAPEN,
    klaer: KLAER,
    hjelm: HJELM,
    skjold: SKJOLD,
    skuldre: SKULDRE,
    bukser: BUKSER,
    stovler: STOVLER,
    hansker: HANSKER,
    belte: BELTE,
    kappe: KAPPE,
    amulett: AMULETT,
    ring1: RING,
    ring2: RING,
    sekk: SEKKENE,
    oks: REDSKAP,
    hakke: REDSKAP,
});
/** Det beste trinnet som finnes på en plass. Null betyr at det ikke er laget noe til den ennå. */
export const toppen = (k: keyof Utstyr) => PAA_PLASSEN()[k].length - 1;
export const UTSTYRNAVN = (k: keyof Utstyr, trinn: number) =>
    k === 'oks' || k === 'hakke'
        ? trinn
            ? STEINTING[trinn] + (k === 'oks' ? 'øks' : 'hakke')
            : `Ingen ${k === 'oks' ? 'øks' : 'hakke'}`
        : PAA_PLASSEN()[k][trinn].navn;
export const BENKNAVN: Record<Benk, string> = {
    arbeidsbenk: 'Arbeidsbenken',
    ovn: 'Ovnen',
    smie: 'Smia',
    gryte: 'Gryta',
    runestein: 'Runesteinen',
    toppstein: 'Runesteinen på toppen',
};

/* ---------- sekken ---------- */
/** Det du bærer ting i. De første har du bare lommer, og de blir fort fulle. */
export const SEKKENE = [
    { navn: 'Lommer', plasser: 4 },
    { navn: 'Sivsekk', plasser: 10 },
    { navn: 'Skinnsekk', plasser: 16 },
    { navn: 'Vandresekk', plasser: 20 },
    { navn: 'Storsekk', plasser: 24 },
];
export const LOMMER = SEKKENE[0].plasser;
export const MAKSSEKK = SEKKENE[4].plasser;
/** Hvilken sekk det er, ut fra hvor mange plasser den har. */
export const sekktrinn = (plasser: number) =>
    SEKKENE.reduce<number>((a, q, i) => (plasser >= q.plasser ? i : a), 0) as Trinn;
/** Sekkene handelsmannen selger, og hva de koster i kobber. Du kan også sy dem selv. */
export const SEKKSALG = [
    { plasser: 16, pris: 90 },
    { plasser: 20, pris: 220 },
    { plasser: MAKSSEKK, pris: 550 },
];
export type Sekkvare = (typeof SEKKSALG)[number];
/** Den største sekken du har råd til, hvis den er større enn den du har. */
export const raadTilSekk = (s: Sekk, penger: number): Sekkvare | null =>
    SEKKSALG.filter((q) => q.plasser > s.length && q.pris <= penger).at(-1) ?? null;
/** Det du kan spise, det beste først. */
export const MAT: [Tingen, number][] = [
    ['suppe', 45],
    ['fiskesuppe', 35],
    ['stek', 25],
    ['stekfisk', 20],
];
export type Plass = { t: Tingen; n: number } | null;
export type Sekk = Plass[];
export const tomSekk = (n: number = LOMMER): Sekk => Array.from({ length: n }, () => null);
/** Sekkene til dem som har belte på, og hvor mange krukker og hvor mye mat det er plass til i hver bunke. */
const BELTENE = new WeakMap<Sekk, number>();
/** Beltet hører til sekken du bærer. Banken og haugene på bakken har det ikke. */
export const spennBelte = (s: Sekk, trinn: Trinn) =>
    trinn ? BELTENE.set(s, BELTE[trinn].stabel) : BELTENE.delete(s);
/** I lommene får du bare plass til ti av hver ting. */
export const stabelI = (s: Sekk, t: Tingen) => {
    const { stabel, slag } = TING[t];
    if (slag === 'krukke' || slag === 'mat') return Math.max(stabel, BELTENE.get(s) ?? 0);
    return s.length <= LOMMER ? Math.min(10, stabel) : stabel;
};
export const antall = (s: Sekk, t: Tingen) => s.reduce((a, p) => a + (p?.t === t ? p.n : 0), 0);
/** Legger i sekken. Gir tilbake det det ikke var plass til. */
export const legg = (s: Sekk, t: Tingen, n = 1) => {
    const maks = stabelI(s, t);
    for (const p of s)
        if (n && p?.t === t && p.n < maks) {
            const k = Math.min(n, maks - p.n);
            p.n += k;
            n -= k;
        }
    for (let i = 0; i < s.length && n; i++)
        if (!s[i]) {
            const k = Math.min(n, maks);
            s[i] = { t, n: k };
            n -= k;
        }
    return n;
};
export const plassTil = (s: Sekk, t: Tingen) =>
    s.reduce(
        (a, p) => a + (!p ? stabelI(s, t) : p.t === t ? Math.max(0, stabelI(s, t) - p.n) : 0),
        0
    );
export const ta = (s: Sekk, t: Tingen, n = 1) => {
    if (antall(s, t) < n) return false;
    for (let i = s.length - 1; i >= 0 && n; i--) {
        const p = s[i];
        if (p?.t !== t) continue;
        const k = Math.min(n, p.n);
        p.n -= k;
        n -= k;
        if (!p.n) s[i] = null;
    }
    return true;
};
export const ledige = (s: Sekk) => s.filter((p) => !p).length;
export const harTil = (s: Sekk, op: Oppskrift, bank?: Sekk) =>
    op.inn.every(([t, n]) => antall(s, t) + (bank ? antall(bank, t) : 0) >= n);
/** Tar det som trengs, fra sekken først og så fra banken. */
const brukOpp = (s: Sekk, op: Oppskrift, bank?: Sekk) => {
    for (const [t, n] of op.inn) {
        const fraSekk = Math.min(n, antall(s, t));
        ta(s, t, fraSekk);
        if (bank && n > fraSekk) ta(bank, t, n - fraSekk);
    }
};
/** Lager tingen. Gir false hvis noe mangler eller sekken er full etterpå. */
export const lag = (s: Sekk, op: Oppskrift, bank?: Sekk): boolean => {
    if (!harTil(s, op, bank)) return false;
    if ('ting' in op.ut) {
        const prove = s.map((p) => (p ? { ...p } : null));
        brukOpp(
            prove,
            op,
            bank?.map((p) => (p ? { ...p } : null))
        );
        if (legg(prove, op.ut.ting, op.ut.n)) return false;
    }
    brukOpp(s, op, bank);
    if ('ting' in op.ut) legg(s, op.ut.ting, op.ut.n);
    return true;
};

/* ---------- tunge hugg ---------- */
/** Øksa og hakka svinges tregere enn våpnene, og hvert hugg biter litt mindre. Til sammen tar et tre eller en
 * stein rundt 70 % lengre tid enn om de var lette. */
export const TUNG = {
    /** Så mye lenger varer svinget. */
    tid: 1.35,
    /** Så langt må svinget være kommet før det neste kan starte, mellom 0 og 1. */
    igjen: 0.72,
    kraft: 1 / 1.2,
};
export const medRedskap = (holder: string | null) => holder === 'oks' || holder === 'hakke';

/* ---------- ferdigheter ---------- */
export const FERDIGHET: Record<Ferdighet, string> = {
    hogge: 'Hogge',
    grave: 'Grave',
    fiske: 'Fiske',
    dyrke: 'Dyrke',
    smi: 'Smi',
    snekre: 'Snekre',
    koke: 'Koke',
    brygge: 'Brygge',
    sy: 'Sy',
    slaas: 'Kampnivå',
    naerkamp: 'Nærkamp',
    bue: 'Bue',
    klatre: 'Klatre',
    trolldom: 'Trolldom',
};
export const MAKSNIVA = 99;
/** Trær og stein gir lite i starten, så de første nivåene i Hogge og Grave ikke raser forbi. Fullt fra nivå 14. */
export const sankeXp = (f: Ferdighet, xp: number, niva: number) =>
    f === 'hogge' || f === 'grave' ? xp * Math.min(1, 0.35 + 0.05 * (Math.max(1, niva) - 1)) : xp;
/** Så mye trening trenger du for å komme til et nivå. Hvert nivå krever ti prosent mer enn det forrige. */
export const xpFor = (niva: number) => Math.ceil((25 * (1.1 ** (niva - 1) - 1)) / 0.1);
export const nivaFor = (xp: number) =>
    Math.min(MAKSNIVA, Math.floor(1 + Math.log((xp * 0.1) / 25 + 1 + 1e-9) / Math.log(1.1)));

/* ---------- kampnivået ---------- */
/** Så mye XP gir en vanlig fiende for hvert nivå den har. */
export const KAMPXP = 10;
/** Dette ene tallet styrer hvor lang tid hele stigen tar. Med 120 slåtte i timen gir det rundt 300 timer. */
const TREGHET = 0.95;
/** De første nivåene krever så mange ganger mer, så de ikke raser forbi. Toner ut mot nivå 40. */
const SEIGHET = 1.2;
/** Helt i starten kommer nivåene tettere, så den første halvtimen ikke står stille. */
const TRAPP = [0, 1 / 6, 0.4, 0.65];
const slaatteFoer = (niva: number) => Math.round(4 + TREGHET * niva ** 1.5);
/** Hvert nivå krever 70 % mer enn før, for nivåene raste forbi. */
const HARDERE = 1.7;
const slaatteMellom = (niva: number) =>
    (4 + TREGHET * niva ** 1.5) *
    (1 + SEIGHET * (TRAPP[niva] ?? 1) * Math.min(1, Math.max(0, (40 - niva) / 25)));
/** Hvor mange på ditt eget nivå du må slå for å komme til det neste. */
export const slaatteFor = (niva: number) => Math.round(HARDERE * slaatteMellom(niva));
const stige = (antall: (niva: number) => number) => {
    const s = [0, 0];
    for (let n = 1; n < MAKSNIVA; n++) s.push(s[n] + antall(n) * KAMPXP * n);
    return s;
};
const KAMPSTIGE = stige(slaatteFor);
export const kampxpFor = (niva: number) => KAMPSTIGE[Math.min(MAKSNIVA, Math.max(1, niva))];
export const kampnivaFor = (xp: number) => {
    let n = 1;
    while (n < MAKSNIVA && xp >= KAMPSTIGE[n + 1]) n++;
    return n;
};
/** Stigene før nivåene ble seigere, og så før de ble 70 % seigere. Brukes bare til å flytte dem som har spilt. */
const FOERSTIGE = stige(slaatteFoer);
const MELLOMSTIGE = stige((niva) => Math.round(slaatteMellom(niva)));
/** Samme nivå på den nye stigen, og like langt på vei til det neste. */
const flyttStige = (xp: number, fra: number[]) => {
    let n = 1;
    while (n < MAKSNIVA && xp >= fra[n + 1]) n++;
    if (n === MAKSNIVA) return kampxpFor(n);
    const del = Math.max(0, (xp - fra[n]) / (fra[n + 1] - fra[n]));
    return Math.min(
        kampxpFor(n + 1) - 1,
        Math.round(kampxpFor(n) + del * (kampxpFor(n + 1) - kampxpFor(n)))
    );
};
export const seigereKampxp = (xp: number) => flyttStige(xp, FOERSTIGE);
export const hardereKampxp = (xp: number) => flyttStige(xp, MELLOMSTIGE);
/**
 * Så mye seigere enn grunnstigen ferdighetene er, så det alltid er noe å strekke seg etter. Sy står ikke her:
 * det du syr, lager du bare én gang, så en seigere stige ville stengt deg ute. Klatre står heller ikke her.
 */
const SEIG: Partial<Record<Ferdighet, number>> = {
    smi: 3,
    hogge: 2,
    grave: 2,
    fiske: 2,
    dyrke: 2,
    koke: 2,
    brygge: 2,
    snekre: 2,
};
/** Det første nivået kommer like fort som før, og så tar det seg opp. Toner ut mot nivå 40. */
const seighet = (f: Ferdighet, niva: number) =>
    1 +
    ((SEIG[f] ?? 1) - 1) *
        ([0, 0, 0.3, 0.5, 0.75][niva] ?? 1) *
        Math.min(1, Math.max(0, (40 - niva) / 25));
/** Kampnivået, og de to måtene å slåss på, har samme stige. Den er ikke den samme som håndverkene har. */
export const erKamp = (f: Ferdighet) =>
    f === 'slaas' || f === 'naerkamp' || f === 'bue' || f === 'trolldom';
export const xpTil = (f: Ferdighet, niva: number) =>
    erKamp(f) ? kampxpFor(niva) : Math.ceil(xpFor(niva) * seighet(f, niva));
export const nivaI = (f: Ferdighet, xp: number) => {
    if (erKamp(f)) return kampnivaFor(xp);
    let n = 1;
    while (n < MAKSNIVA && xp >= xpTil(f, n + 1)) n++;
    return n;
};
/** Samme nivå i en ferdighet på den seigere stigen, og like langt på vei til det neste. */
export const seigereXp = (f: Ferdighet, xp: number) => {
    const n = nivaFor(xp);
    if (n === MAKSNIVA) return Math.max(xp, xpTil(f, n));
    const del = Math.max(0, (xp - xpFor(n)) / (xpFor(n + 1) - xpFor(n)));
    return Math.min(
        xpTil(f, n + 1) - 1,
        Math.round(xpTil(f, n) + del * (xpTil(f, n + 1) - xpTil(f, n)))
    );
};
/** Fra den gamle stigen til den nye, med samme nivå og like langt på vei til det neste. */
export const nyKampxp = (xp: number) => {
    const n = nivaFor(xp),
        del = n < MAKSNIVA ? (xp - xpFor(n)) / (xpFor(n + 1) - xpFor(n)) : 0;
    return Math.round(
        kampxpFor(n) + Math.max(0, del) * (kampxpFor(Math.min(MAKSNIVA, n + 1)) - kampxpFor(n))
    );
};
export type Xp = Record<Ferdighet, number>;
export const nullXp = (): Xp => Object.fromEntries(Object.keys(FERDIGHET).map((k) => [k, 0])) as Xp;

/** Hva nivåene gir. Det viktigste er nye ting og nye steder, ikke bare mer kraft. */
export const LAASER: Partial<Record<Ferdighet, [number, string][]>> = {
    klatre: [
        [20, 'Snarveier over fjellet'],
        [50, 'Hylla bak fossen'],
    ],
};
/** Hvert kampnivå gir alltid 2 liv og 1 vern. Hvert nivå i Nærkamp eller Bue gir 1 % skade på den måten. */
export const skadeAv = (vaapen: number, niva = 1) => VAAPEN[vaapen].kraft * (1 + (niva - 1) * 0.01);
/** Ett slag med begge hender. */
export const tohandAv = (trinn: number, niva = 1) => TOHAND[trinn].kraft * (1 + (niva - 1) * 0.01);
/** Skaden i det du slåss med på nært hold. */
export const naerAv = (u: Pick<Utstyr, 'vaapen' | 'tohand'>, niva = 1) =>
    u.tohand ? tohandAv(u.tohand, niva) : skadeAv(u.vaapen, niva);
/** Ett vanlig skudd. Sverdet slår litt hardere over tid, for med bue står du på trygg avstand. */
export const skuddAv = (u: Partial<Utstyr>, niva = 1) =>
    BUER[u.bue ?? 0].kraft * 1.15 * (1 + (niva - 1) * 0.01) * bueVirkning(u);
export const livAv = (niva: number) => 60 + (niva - 1) * 2;
