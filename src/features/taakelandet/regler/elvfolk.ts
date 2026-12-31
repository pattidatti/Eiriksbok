// Historien ved Elva: «Krukkene som kom flytende». Jon, sønnen til pottemakeren, er borte. Krukker med lapper fra
// ham flyter ned elva, og tussene fisker dem opp før noen får lest dem. To mindre historier hører til: båten som
// slet seg, og ringen Berta fant i en fisk.
// Rene regler uten grafikk. Det du ser og gjør, står i hendelser/elva.ts, og hendelser/jon.ts nede i Dalgrotta.

import { fraBasen, naerLinja, trinnet, type Bok, type Eier, type P } from './fortelling';
import type { Replikk } from './krims';
import type { Tingen } from './ting';

export const ELVA = 1;
const ved = fraBasen(ELVA);

/* ---------- stedene ---------- */
/** Brygga nedenfor basen, og plassen foran den der alt skjer. */
export const BRYGGA = ved(98, 170);
export const PLASSEN = ved(94, 155);
/** Pottemakeriet til Eilif, rett ved leira. */
export const EILIFS = ved(76, 153);
/** Krukka ulvene drar på, nede ved vannet. */
export const ULVEKRUKKA = ved(-26, 208);
/** Leiren tussene har på den andre siden av brua. */
export const LEIR = ved(205, 236);
export const LEIRKRUKKA = ved(208, 239);
/** Sivet der trollet sover. */
export const SIVET = ved(262, 148);
/** Båten som slet seg. */
export const BAATEN = ved(-54, 262);
/** Vraket av båten til Anders. */
export const VRAKET = ved(-74, 306);
/** Stien langs elva, fra brygga og nedover. */
export const ELVESTI: P[] = [
    ved(82, 162),
    ved(58, 163),
    ved(34, 170),
    ved(12, 182),
    ved(-8, 196),
    ved(-28, 214),
    ved(-44, 236),
    ved(-56, 258),
    ved(-68, 282),
    ved(-76, 302),
];
const nede: [P, number][] = [
    [PLASSEN, 9],
    [ULVEKRUKKA, 5],
    [LEIR, 13],
    [SIVET, 5],
    [BAATEN, 5],
    [VRAKET, 6],
];
/** Her er gresset tråkket ned. */
export const nedtraakketElv = (x: number, z: number) =>
    Math.hypot(x - ved(0, 0).x, z - ved(0, 0).z) < 380 &&
    (nede.some(([p, r]) => Math.hypot(p.x - x, p.z - z) < r) || naerLinja(ELVESTI, x, z, 1.1));
const FREDET: [P, number][] = [
    [PLASSEN, 62],
    [EILIFS, 40],
    [ULVEKRUKKA, 34],
    [LEIR, 44],
    [SIVET, 34],
    [BAATEN, 32],
    [VRAKET, 36],
];
/** Ingen monstre bygger reir her, og ingen ligger i bakhold. */
export const iElvoppdrag = (x: number, z: number, kant: number) =>
    FREDET.some(([p, r]) => Math.hypot(p.x - x, p.z - z) < r + kant);

/* ---------- oppdragene ---------- */
export type Elvoppdrag = 'krukke' | 'baat' | 'ring';
/** Så langt er du kommet i historien om krukkene. */
export const E = {
    brygga: 1,
    eilif: 2,
    ulv: 3,
    leir: 4,
    plan: 5,
    siv: 6,
    jon: 7,
    ute: 8,
    ferdig: 9,
} as const;
export const B = { spurt: 1, slaatt: 2, ferdig: 3 } as const;
export const R = { spurt: 1, slaatt: 2, ring: 3, ferdig: 4 } as const;
/** Rommet i Dalgrotta der Jon sitter. Det er rommet med bålet. */
export const JONS_ROM = 6;
/** Dem som kommer når han roper, i hver sin flokk. */
export const JONS_FLOKKER = [
    ['tusse', 'tusse', 'tusse'],
    ['skjold', 'tusse', 'kaster', 'tusse'],
    ['tusse', 'tusseleder', 'skjold', 'tusse'],
] as const;
/** Så sterke er de, om du ikke er sterkere selv. */
export const JONS_NIVA: [fra: number, til: number] = [9, 13];
export const kjent = (s: Eier) => !!s.gjort.iland;
/** Er Jon i Dalgrotta og venter, eller slåss dere der nå? */
export const jonNede = (s: Eier) => {
    const t = trinnet(s, ELVBOKA, 'krukke');
    return t >= E.siv && t < E.ute;
};

/* ---------- det de sier ---------- */
/** Høyst ti ord i hver. */
export const SIER = {
    rop: ['Hjelp! De tar krukkene mine!', 'Tusser på brygga! Hjelp!', 'Slipp den! Den er min!'],
    reddet: 'Er de borte? Fikk de med seg krukkene?',
    eilif: [
        ['eilif', 'Takk! Se her. Denne krukka kom flytende.', 'prate'],
        ['eilif', 'Det er Jon, sønnen min, som har laget den.', 'prate'],
        ['eilif', 'Han dro for å grave leire. Fire dager siden!', 'prate'],
        ['eilif', 'Han sender lapper. Og tussene fisker dem opp!', 'peke'],
        ['eilif', 'Ei krukke fløt forbi. Følg elva nedover!', 'peke'],
    ],
    eilifVent: ['Følg elva nedover. Se etter krukka!', 'Jon lager bølger på krukkene sine.'],
    ulvSer: 'Der er krukka! Men ulvene fant den først.',
    ulvVant: 'Krukka er hel. Hva står på lappen?',
    lapp1: ['«Pappa! Jeg er under jorda.', 'De har en krukke til, over brua.»'],
    leirSer: 'Der er leiren. Og der er krukka.',
    leirVant: 'Nå er krukka din.',
    lapp2: ['«Dalgrotta. Det sjette rommet.', 'Kom stille. Han hører alt.»'],
    plan: [
        ['eilif', 'Dalgrotta? Der bor Haugkallen!', 'prate'],
        ['eilif', 'Han hører alt. Krukker som klirrer også.', 'prate'],
        ['eilif', 'Så vi pakker krukkene i siv. Da er de stille.', 'peke'],
        ['eilif', 'Sivet vokser oppover elva. Der trollet sover.', 'peke'],
        ['eilif', 'Jon er flink til å kaste. Gi ham krukkene!', 'juble'],
    ],
    planVent: [
        'Sivet står oppover elva, forbi brua.',
        'List deg rundt trollet. Eller slå det. Du velger!',
    ],
    trollSer: 'Sss. Det sover midt i sivet.',
    zzz: ['Zzz ...', 'Grrr ... zzz ...', 'Mmm ... geit ... zzz'],
    trollVaakner: 'Oi. Det sov ikke så tungt.',
    sivTatt: 'Nok siv til en hel kurv.',
    kurvVent: [
        'Lag kurven på arbeidsbenken oppe i basen.',
        'Jon er i det sjette rommet. Skynd deg!',
    ],
    hentVent: ['Er Jon med deg? Hvor er han?', 'Dalgrotta. Det sjette rommet. Vær så snill!'],

    jonRop: ['Pst! Her borte!', 'Er det noen der? Ikke rop!'],
    jon: [
        ['jon', 'Du fant krukkene mine! Hysj! Han hører alt.', 'prate'],
        ['jon', 'De tok meg da jeg gravde leire.', 'prate'],
        ['jon', 'Er det krukker i den kurven? Gi meg dem!', 'juble'],
        ['jon', 'Å nei. Jeg ropte. Nå kommer de!', 'peke'],
    ],
    jonUten: [
        'Hysj! Har du noe jeg kan kaste?',
        'Pappa pakker krukkene i siv. Da klirrer de ikke.',
    ],
    jonKaster: ['Ta den!', 'Der smalt det!', 'Bak deg! Jeg tar ham!', 'Flere krukker!', 'Slå nå!'],
    jonFlokk: ['Der kommer det flere!', 'Den store er sjefen deres!'],
    jonVant: [
        ['jon', 'Vi vant! Så du de kastene?', 'juble'],
        ['jon', 'Haugkallen er lenger nede. Han venter vi med.', 'prate'],
        ['jon', 'Jeg klatrer opp stigen. Vi ses hos pappa!', 'peke'],
    ],
    hjem: [
        ['eilif', 'Jon! Du er hjemme! Du er helt grå av leire!', 'juble'],
        ['jon', 'Krukkene dine er best, pappa. De smeller høyest!', 'juble'],
        ['eilif', 'Ta denne. Og ta med et brev, er du snill.', 'peke'],
        ['eilif', 'Det er til Gunnhild, søstera mi på Skogkanten.', 'peke'],
        ['jon', 'Bli sterk først. Haugkallen vokter veien dit!', 'prate'],
    ],
    eilifEtter: [
        'Hils til Gunnhild på Skogkanten!',
        'Jon sover med krukke på hodet nå. For sikkerhets skyld.',
    ],
    jonEtter: [
        'Haugkallen slår tregt. Rull når han løfter klubba!',
        'Jeg kan treffe en tusse på tretti meter.',
    ],

    signyFoer: ['Båten min! Hvor ble det av båten min?', 'Den lå her i går. Med tau og alt!'],
    signy: [
        ['signy', 'Tussene kuttet tauet, og båten min fløt av gårde.', 'prate'],
        ['signy', 'Den står fast nede i svingen. Jeg ser masta.', 'peke'],
        ['signy', 'Og nå bor det tusser i den. I BÅTEN MIN!', 'prate'],
        ['signy', 'Ta med et tau, så drar du den løs.', 'peke'],
    ],
    signyVent: ['Følg stien nedover elva. Ta med et tau!', 'Den er blå. Den heter Lomvi.'],
    baatSer: 'Der er båten. Og den er full av tusser.',
    baatVant: 'Tom båt. Nå trenger den bare et tau.',
    baatLos: ['Hiv ... og hiv!', 'Den flyter! Jeg tror den vil hjem.'],
    signyTakk: [
        ['signy', 'Lomvi! Se på deg! Fiskebein i hele bunnen!', 'juble'],
        ['signy', 'Ta sydvesten min. Du har fortjent den.', 'peke'],
    ],
    signyEtter: ['I morgen skal vi ut og fiske, Lomvi og jeg.', 'Nå har jeg to tau på henne.'],

    bertaFoer: ['Jeg skulle bare rense en fisk.', 'Den ringen har jeg sett før.'],
    berta: [
        ['berta', 'Se hva som lå i fisken. En ring!', 'prate'],
        ['berta', 'Jeg ga den til Anders. For førti år siden.', 'prate'],
        ['berta', 'Vi skulle gifte oss. Så tok elva båten hans.', 'prate'],
        ['berta', 'De sier han går rundt vraket ennå. Og leter.', 'peke'],
        ['berta', 'Ta den med til ham. Jeg tør ikke.', 'prate'],
    ],
    bertaVent: ['Vraket ligger lengst nede på stien.', 'Er du redd? Det er jeg også.'],
    vrakSer: ['Hvem ... tok ... ringen ...', 'Er det du ... som har den?'],
    anders: ['GI ... MEG ... DEN!', 'Kald ... så kald ...', 'Hvor er ... Berta?'],
    andersKne: 'Han kneler. Han slåss ikke mer. Han venter.',
    andersTakk: ['Ringen ... Så hun husker meg.', 'Si til Berta ... at jeg fant hjem.'],
    bertaTakk: [
        ['berta', 'Fant han hjem? Sa han det?', 'prate'],
        ['berta', 'Da kan jeg sove i natt. Takk.', 'prate'],
        ['berta', 'Ta denne. Anders hadde den med fra havet.', 'peke'],
    ],
    bertaEtter: ['Elva er stille i kveld.', 'Jeg satte en lykt på vraket. Så han ser.'],
} satisfies Record<string, string | string[] | Replikk[]>;

export const ELVBOKA: Bok<Elvoppdrag> = {
    id: 'elv',
    base: ELVA,
    navn: 'Ved Elva',
    oppdrag: {
        krukke: {
            tittel: 'Krukkene som kom flytende',
            foer: ['Noe flyter i elva', 'Brygga nedenfor Elva'],
            start: 'Eilif på brygga ved Elva',
            ikon: 'krukkekurv',
            kobber: 340,
            kan: kjent,
            sagt: SIER.eilif,
            skritt: [
                { gjort: 'Jaget tussene fra brygga', skal: 'Hjelp dem som roper på brygga' },
                { gjort: 'Snakket med Eilif', skal: 'Snakk med Eilif på brygga' },
                { gjort: 'Tok krukka fra ulvene', skal: 'Finn krukka nedover elva' },
                {
                    gjort: 'Tok krukka fra leiren over brua',
                    skal: 'Ta krukka i leiren over brua',
                },
                { gjort: 'Fortalte Eilif hvor Jon er', skal: 'Fortell Eilif hvor Jon er' },
                { gjort: 'Skar sivet ved trollet', skal: 'Skjær siv der trollet sover' },
                {
                    gjort: 'Fant Jon i Dalgrotta',
                    skal: 'Finn Jon i det sjette rommet i Dalgrotta',
                    raad: 'Skyssen til Byen er raskest',
                },
                { gjort: 'Slåss sammen med Jon', skal: 'Slåss sammen med Jon' },
                { gjort: 'Så Jon komme hjem', skal: 'Gå hjem til Eilif og Jon' },
            ],
        },
        baat: {
            tittel: 'Båten som slet seg',
            foer: ['Noen mangler en båt', 'Brygga nedenfor Elva'],
            start: 'Signy på brygga ved Elva',
            ikon: 'tau',
            kobber: 180,
            kan: (s) => (s.gjort['elv:krukke'] ?? 0) >= E.eilif,
            sagt: SIER.signy,
            skritt: [
                { gjort: 'Snakket med Signy', skal: 'Snakk med Signy' },
                { gjort: 'Tok båten tilbake', skal: 'Finn båten nedover elva' },
                { gjort: 'Fikk Lomvi hjem', skal: 'Dra båten løs, og gå til Signy' },
            ],
        },
        ring: {
            tittel: 'Ringen i fisken',
            foer: ['Noen fant noe i en fisk', 'Brygga nedenfor Elva'],
            start: 'Berta på brygga ved Elva',
            ikon: 'edelstein',
            kobber: 220,
            kan: (s) => (s.gjort['elv:krukke'] ?? 0) >= E.plan,
            sagt: SIER.berta,
            skritt: [
                { gjort: 'Snakket med Berta', skal: 'Snakk med Berta' },
                { gjort: 'Møtte Anders ved vraket', skal: 'Gå til vraket nederst på stien' },
                { gjort: 'Ga Anders ringen', skal: 'Gi Anders ringen' },
                { gjort: 'Fortalte det til Berta', skal: 'Gå tilbake til Berta' },
            ],
        },
    },
};
/** Oppskriften til kurven. Du ser den først når du trenger den. */
export const FOR_ELVA: Record<string, (s: Eier) => boolean> = {
    krukkekurv: (s) => trinnet(s, ELVBOKA, 'krukke') === E.siv,
};
/** Kamp-erfaring for de store skrittene, i antall vanlige fiender. */
export const KAMPLONN: Partial<Record<number, number>> = {
    [E.eilif]: 4,
    [E.ulv]: 5,
    [E.leir]: 6,
    [E.siv]: 6,
    [E.ute]: 12,
    [E.ferdig]: 10,
};
export const ELVTING: Tingen[] = ['krukkekurv'];
