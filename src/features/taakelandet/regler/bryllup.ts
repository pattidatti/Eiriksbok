// Bryllupet i berget: et brev kom hundre år for sent. Astrid ble tatt inn i berget, og i natt gifter
// huldrefolket henne bort. Du må se ut som en av dem, danse som en av dem, og stoppe det hele.
// Rene regler uten grafikk. Tjeneren bruker den samme planen.
//
// Alt om historien står i `sp.gjort`:
//   bryllup        hvor langt du har kommet, se TRINN
//   bryllup:grim   du kan slåtten til Fossegrimen
//   tatt:<frø>:p   dørene som er åpnet i berget i dag, som en bit per dør

import type { Plan, Planrom, Replikk } from './krims';
import type { Spiller } from './spiller';
import { klem } from './tall';
import type { Tingen } from './ting';

export type P = { x: number; z: number };

/* ---------- rommene ---------- */
export const ROM = { gang: 1, sal: 2, kjokken: 3, foss: 4, brud: 5, vielse: 6 } as const;
/** Dørene har samme nummer som rommet de går inn til. */
export const DOR = { sal: 2, kjokken: 3, foss: 4, brud: 5, vielse: 6 } as const;
const GANGEN = { x: 0, z: 0 };
export const SALEN = { x: 0, z: -31 };
const KJOKKENET = { x: -34, z: -24 },
    FOSSEN = { x: 34, z: -26 },
    BRUDEROM = { x: 0, z: -66 };
export const VIELSEN = { x: 0, z: -101 };
const romliste: Planrom[] = [
    { i: 1, ...GANGEN, y: 0, r: 7, slag: 'rom' },
    { i: 2, ...SALEN, y: -1.4, r: 15.5, slag: 'rom' },
    { i: 3, ...KJOKKENET, y: -1.4, r: 8.6, slag: 'rom' },
    { i: 4, ...FOSSEN, y: -2.6, r: 10, slag: 'rom' },
    { i: 5, ...BRUDEROM, y: -2.2, r: 8, slag: 'rom' },
    { i: 6, ...VIELSEN, y: -3.6, r: 16.5, slag: 'sal' },
];

/* ---------- folk og ting der inne ---------- */
/** Dansegulvet midt i salen. */
export const GULVET = { ...SALEN, r: 5.4 };
export const DORVAKT = { x: 2.7, z: -5.2, r: 0.3 };
export const SPILLEMANN = { x: -9.8, z: SALEN.z - 8.4, r: 0.86 };
/** Langbordene, med fat som bugner. */
export const BORD: (P & { r: number })[] = [
    { x: 10.2, z: SALEN.z + 7, r: -0.95 },
    { x: -10.2, z: SALEN.z + 7, r: 0.95 },
];
export const KAKA: P = { x: 8.9, z: SALEN.z + 6 };
/** Trollet foran brudekammeret. */
export const VAKTA = { x: 0, z: SALEN.z - 12.6, r: 0 };
/** Der trollet sitter når det har spist: ved siden av døra. */
export const SOVEPLASS = { x: 6.2, z: SALEN.z - 11.4, r: -0.7 };
export const KOKKA = { x: KJOKKENET.x - 1.2, z: KJOKKENET.z - 5.4, r: 0.1 };
export const GRYTA: P = { x: KJOKKENET.x + 1.6, z: KJOKKENET.z - 3.6 };
export const GRYNSEKK: P = { x: KJOKKENET.x + 4.6, z: KJOKKENET.z + 3.4 };
/** Draumeblomstene lyser i sprekkene. */
export const BLOMSTER: P[] = [
    { x: KJOKKENET.x - 5.8, z: KJOKKENET.z + 1.8 },
    { x: KJOKKENET.x - 2.6, z: KJOKKENET.z + 5.6 },
    { x: KJOKKENET.x + 5.6, z: KJOKKENET.z - 2 },
];
export const GRIMEN = { x: FOSSEN.x + 3.6, z: FOSSEN.z - 3.4, r: -0.75 };
export const FOSS = { x: FOSSEN.x + 6.6, z: FOSSEN.z - 6, r: -0.83 };
export const HESTEN = { x: FOSSEN.x - 5.4, z: FOSSEN.z - 3.8, r: 0.9 };
export const KVAEN: P = { x: FOSSEN.x + 1.8, z: FOSSEN.z + 7.4 };
export const BENKEN = { x: FOSSEN.x - 4.2, z: FOSSEN.z + 5.6, r: 2.5 };
export const ASTRID = { x: 0, z: BRUDEROM.z - 3.6, r: 0 };
/** Speilet og kista i brudekammeret. */
export const SPEILET = { x: ASTRID.x - 1.9, z: ASTRID.z - 2.6, r: 0.5 };
export const BRUDEKISTA = { x: ASTRID.x + 3.1, z: ASTRID.z - 1.8, r: -0.5 };
/** Vielsen: brudgommen og bruden på hver sin side av steinen. */
export const BRUDGOM = { x: 0, z: VIELSEN.z };
export const BRUDEBUR = { x: 0, z: VIELSEN.z - 12.4 };

const holde = (l: P[], r: number) => l.map((p): [number, number, number] => [p.x, p.z, r]);
export const BRYLLUPSPLAN: Plan = {
    fest: true,
    rom: romliste,
    ganger: [
        [0, 1, 2.6],
        [1, 2, 2.4],
        [1, 3, 2.4],
        [1, 4, 2.7],
        [4, 5, 2.7],
    ],
    porter: [
        { id: DOR.sal, gang: 0 },
        { id: DOR.kjokken, gang: 1 },
        { id: DOR.foss, gang: 2 },
        { id: DOR.brud, gang: 3 },
        { id: DOR.vielse, gang: 4 },
    ],
    baal: [
        { rom: ROM.sal, x: SALEN.x + 11.6, z: SALEN.z - 5.6 },
        { rom: ROM.brud, x: BRUDEROM.x - 5, z: BRUDEROM.z + 1.6 },
    ],
    soyler: [0.785, 2.356, 3.927, 5.498].map((v) => [
        VIELSEN.x + Math.sin(v) * 11.8,
        VIELSEN.z + Math.cos(v) * 11.8,
        0.95,
    ]),
    olje: [],
    holdes: [
        [SALEN.x, SALEN.z, 9],
        ...holde([DORVAKT, SPILLEMANN, KOKKA, GRYNSEKK, KVAEN, ASTRID], 1.8),
        ...holde([VAKTA, SOVEPLASS, GRYTA, GRIMEN, HESTEN, BENKEN, ...BORD], 2.6),
        ...holde(BLOMSTER, 1.4),
        [FOSS.x, FOSS.z, 4],
        [BRUDEBUR.x, BRUDEBUR.z, 2.4],
        [VIELSEN.x, VIELSEN.z, 8],
    ],
    hauger: [],
    trone: [BRUDEBUR.x, BRUDEBUR.z - 60, 0],
    soner: { 1: 0, 2: 5, 3: 0, 4: 1, 5: 4, 6: 5 },
};

/* ---------- berget ute ---------- */
/** Berget står på flat mark sørvest for byen. Om natta løfter det seg på fire gullsøyler. */
export const BERGET = { x: -148, z: 163, r: 13 };
/** Mot byen. Der går du inn under kanten. */
export const INNGANG = { v: Math.atan2(148, -163) };
export const LOFT = 4.6;
/** Mørkt nok til at berget åpner seg. */
export const erFest = (klokke: number) => klokke > 20.2 || klokke < 5;
/** Per Post går utenfor den vestre porten med veska si. */
export const PER = { x: -76, z: 22, r: -1.2 };

/* ---------- takta ---------- */
/** Slag i minuttet: dansen, og de tre delene av kampen. */
export const TEMPO = { dans: 104, kamp: [112, 126, 141] } as const;
/** Hvor langt fra slaget du er, i sekunder. Minus er for tidlig. `slag` teller slagene i musikken. */
export const avstandTilSlag = (slag: number, bpm: number) => ((slag - Math.round(slag)) * 60) / bpm;
export type Treffer = 'midt' | 'nesten' | 'utenfor';
export const VINDU = { midt: 0.1, nesten: 0.185 };
export const traff = (avstand: number): Treffer => {
    const d = Math.abs(avstand);
    return d <= VINDU.midt ? 'midt' : d <= VINDU.nesten ? 'nesten' : 'utenfor';
};
/** Så mange slag på takta må til før gjestene tror på deg. */
export const DANSEMAAL = 12;
/** Poengene i dansen. Bommer du, mister du ett, men aldri det du har bak deg. */
export const dansepoeng = (naa: number, t: Treffer) =>
    klem(naa + (t === 'utenfor' ? -1 : 1), 0, DANSEMAAL);
/** Et slag på takta er mye mer verdt. Lange rekker gir litt til. */
export const taktfaktor = (t: Treffer, rekke: number) =>
    t === 'utenfor' ? 0.4 : (t === 'midt' ? 1.7 : 1.25) * (1 + Math.min(rekke, 10) * 0.04);
/** Hvilken del av kampen han er i: 0, 1 eller 2. */
export const kampdel = (liv: number, maks: number) =>
    liv > maks * 0.67 ? 0 : liv > maks * 0.34 ? 1 : 2;
/** Et varsel som skal slutte på et slag. Svarer med hvor lenge det skal vare. */
export const paaSlaget = (tid: number, slag: number, bpm: number) => {
    const s = 60 / bpm;
    return (Math.max(1, Math.round(slag + tid / s)) - slag) * s;
};

/* ---------- slåtten til Fossegrimen ---------- */
/** Fem strenger av lys henger i fossen. Han spiller et stykke av slåtten på dem, og så er det din tur. */
export const STRENGER = 5;
/** Slåtten i tre stykker. Tallene er strengene fra venstre. Takta di teller ikke, bare rekkefølgen. */
export const VENDINGER: number[][] = [
    [0, 2, 4],
    [4, 3, 2, 3],
    [0, 2, 4, 3, 0],
];
/** Fra fossens egne mål til gulvet: `x` er til siden, `z` er ut mot deg. */
export const vedFossen = (x: number, z: number): P => ({
    x: FOSS.x + x * Math.cos(FOSS.r) + z * Math.sin(FOSS.r),
    z: FOSS.z - x * Math.sin(FOSS.r) + z * Math.cos(FOSS.r),
});
/** Hvor langt det er mellom strengene, og hvor de begynner og slutter. */
export const STRENG = { mellom: 0.62, z: 1.35, bunn: 0.5, topp: 4.7 };
export const strengX = (i: number) => (i - (STRENGER - 1) / 2) * STRENG.mellom;
/** Strengen som er nærmest der du trykket på skjermen. `x` er hvor hver streng står. Utenfor gir -1. */
export const naermestStreng = (x: number[], trykk: number) => {
    const halv = Math.abs(x[1] - x[0]) * 0.75,
        d = x.map((q) => Math.abs(q - trykk)),
        i = d.indexOf(Math.min(...d));
    return d[i] <= halv ? i : -1;
};
/** Du slo an en streng. */
export const strengsvar = (fasit: number[], spilt: number, streng: number) =>
    fasit[spilt] !== streng ? 'feil' : spilt + 1 >= fasit.length ? 'ferdig' : 'riktig';

/* ---------- brudgommen ---------- */
export const GYLLEN = { navn: 'Brudgommen Gyllenhale', liv: 1100, niva: 8 };

/* ---------- historien ---------- */
export const TRINN = {
    /** Per har gitt deg brevet. Du trenger en hale. */
    hale: 1,
    /** Du er i berget. */
    inne: 2,
    /** Astrid er fri. */
    hjem: 3,
    ferdig: 4,
} as const;
type Eier = Pick<Spiller, 'gjort'>;
export const trinnet = (s: Eier) => s.gjort.bryllup ?? 0;
export const kanBegynne = (s: Eier) => !trinnet(s) && !!s.gjort.iland && (s.gjort.haug ?? 0) >= 4;
export const iGang = (s: Eier) => trinnet(s) > 0 && trinnet(s) < TRINN.ferdig;
export const videre = (s: Eier, til: number) => {
    if (trinnet(s) >= til) return false;
    s.gjort.bryllup = til;
    return true;
};
/** Oppskriftene til oppdraget. Du ser dem først når du trenger dem. */
export const FOR_BRYLLUPET: Record<string, (s: Eier) => boolean> = {
    falskhale: (s) => trinnet(s) >= TRINN.hale,
    sovegrot: (s) => trinnet(s) >= TRINN.inne,
    felestreng: (s) => trinnet(s) >= TRINN.inne,
};
export const BRYLLUPSTING: Tingen[] = [
    'falskhale',
    'sovegrot',
    'felestreng',
    'draumeblom',
    'gryn',
    'hestehaar',
    'kvae',
];

/* ---------- det de sier ---------- */
/** Høyst ti ord i hver, og én ting om gangen. */
export const SIER = {
    roper: 'Du der! Kan du lese gammel skrift?',
    foer: ['Post! Post! Å nei, det var et løv.', 'Jeg har aldri mistet et brev. Aldri!'],
    start: [
        ['per', 'Se her! Et brev bak hylla. Hundre år gammelt!', 'prate'],
        ['per', '«Hjelp! Jeg blir giftet bort i berget i natt.»', 'prate'],
        ['per', '«Kom når månen er oppe. Hilsen Astrid.»', 'prate'],
        ['per', 'Astrid var storesøsteren min. Jeg var fire år.', 'prate'],
        ['per', 'I berget går tida sakte. Kanskje hun er der ennå!', 'peke'],
        ['per', 'Alle der inne har hale. Lag deg en!', 'peke'],
    ],
    trengerHale: ['En hale! Tau og skinn på arbeidsbenken.', 'Uten hale kaster de deg rett ut.'],
    harHale: [
        'Fin hale! Nå ligner du på en ku.',
        'Berget er sørvest for Klokkeheim. Gå når det er mørkt!',
    ],
    paaVei: ['Fant du henne? Skynd deg!', 'Ikke spis noe der inne! Husk det!'],
    hjem: [
        ['astrid', 'Per? Lille Per? Er det deg?', 'prate'],
        ['per', 'Astrid! Du har ikke blitt en dag eldre!', 'juble'],
        ['astrid', 'Og du har fått skjegg!', 'juble'],
        ['per', 'Jeg har spart kakestykket ditt. I hundre år.', 'prate'],
        ['astrid', 'Ta krona. Jeg trenger den ikke!', 'peke'],
    ],
    etter: ['Astrid spiser fortsatt kake.', 'De danser i berget hver natt. Bare gå inn!'],
    astridEtter: [
        'Alt er så høyt nå! Og hestene er borte.',
        'Per sa god natt til MEG. Det er rart!',
    ],
} satisfies Record<string, string | string[] | Replikk[]>;
/** Det du hører inne i berget. */
export const ROPER = {
    vakt: [
        'Stopp! Snu deg. Vis halen!',
        'Ingen hale? Da er du et MENNESKE!',
        'Så fin og lodden! Velkommen!',
    ],
    stirrer: ['Hvem er det?', 'Er det en av oss?', 'Dans, så får vi se!'],
    danset: ['Heia! Den kan danse!', 'Halen svinger så fint!'],
    dansebom: ['Hi hi!', 'To venstre bein!', 'Au! Tåa mi!'],
    kake: ['Så god... Hvorfor kan jeg ikke slutte å danse?!', 'Hi hi! Den spiste kaka!'],
    kokka: ['Rør i gryta om du vil!', 'Ikke ta blomstene. Man sovner av dem!'],
    troll: [
        'Ingen forbi! Bruden pynter seg.',
        'Magen min rumler. Ingen gir meg grøt.',
        'GRØT!',
        'Så god... så... zzz...',
    ],
    grim: [
        'Strengen røk! Og bryllupet er NÅ!',
        'Hestehår og kvae. Så blir det en streng.',
        'En ny streng! Hør nå. Gjør som meg!',
        'En gang til. Hør godt etter!',
        'Du kan den! Da spiller jeg når du roper.',
    ],
    hest: ['Vrinsk!', 'Prrr!', 'IIIHI!'],
    astrid: [
        'Er det ikke fint? Jeg skal gifte meg! Tror jeg.',
        'Skrev JEG dette? I går kveld...',
        'Lille Per! Hundre ÅR? Få meg UT!',
        'Han dør ikke. Men han må danse!',
    ],
    vielse: ['Har noen noe å si?', 'JA! JEG!', 'Et MENNESKE! Halen er FALSK!', 'Spill, Fossegrim!'],
    fortere: ['Fortere!', 'FORTERE!'],
    slutt: ['Føttene mine! De stopper ikke!', 'Jeg er fri! Løp! Sola står opp!'],
    fest: ['Der er den som stoppet bryllupet!', 'Beste festen på tusen år!', 'Dans med oss!'],
};
/** Navnet på hvert sted, og hva du skal gjøre der. */
export const ROMTEKST: Record<number, [navn: string, gjor: string]> = {
    [ROM.sal]: ['Festsalen', 'Alle ser på deg. Dans!'],
    [ROM.kjokken]: ['Kjøkkenet', 'Her lager de alt du ikke må spise'],
    [ROM.foss]: ['Fossegrimen', 'Ingen spiller fele som ham'],
    [ROM.brud]: ['Brudekammeret', 'Finn Astrid'],
    [ROM.vielse]: ['Vielsen', 'Stopp bryllupet!'],
};
