// Historien i Åsene: «Varden som lyver». Tusser tenner den gale varden, så folk løper feil vei mens geitene blir
// stjålet. Alle tror det er Jorunn, som passer varden. To mindre historier hører til: ulven som går blant geitene,
// og Halvard som vil opp på toppen én gang til.
// Rene regler uten grafikk. Det du ser og gjør, står i hendelser/aasene.ts.

import { fraBasen, naerLinja, trinnet, type Bok, type Eier, type P } from './fortelling';
import type { Replikk } from './krims';
import type { Tingen } from './ting';

export const AASENE = 2;
const ved = fraBasen(AASENE);

/* ---------- stedene ---------- */
/** Vogna til Torgeir, midt på veien inn til Åsene. */
export const VOGNA = ved(-205, 1);
/** Varden til Jorunn. Her står speilet. */
export const STORVARDEN = ved(-102, -144);
/** Der tussene tente, så alle løp feil vei. */
export const FALSK = ved(132, 90);
/** De andre vardene i kjeden. De tennes når alt er over. */
export const KJEDEN: P[] = [ved(378, -3), ved(-262, -58)];
/** Leiren til tussene, og varden på bakken ved siden av. */
export const LEIR = ved(108, -244);
export const LOKKEVARDEN = ved(51, -219);
/** Grinda geitene står bak, og stien de løper hjem. */
export const GRINDA = ved(119, -255);
export const LEIRRAD = 21;
/** Beitet nede i basen, der geitene går til vanlig. */
export const BEITET = ved(-30, 25);
/** Ulvesporet fra beitet og opp til hiet. */
export const ULVESPOR: P[] = [
    ved(-36, 40),
    ved(-44, 62),
    ved(-40, 86),
    ved(-52, 110),
    ved(-60, 136),
    ved(-56, 160),
    ved(-70, 184),
];
export const HIET = ved(-74, 198);
/** Stien fra basen og opp til Storvarden. Halvveis står trollet i veien. */
export const VARDESTI: P[] = [
    ved(-22, -40),
    ved(-40, -62),
    ved(-52, -86),
    ved(-74, -104),
    ved(-88, -124),
    ved(-98, -138),
];
export const TROLLPLASS = ved(-56, -90);

const nede: [P, number][] = [
    [VOGNA, 5],
    [STORVARDEN, 8],
    [FALSK, 6],
    [LOKKEVARDEN, 4],
    [LEIR, LEIRRAD + 2],
    [HIET, 7],
    ...KJEDEN.map((p): [P, number] => [p, 4]),
];
/** Her er gresset tråkket ned. */
export const nedtraakketAas = (x: number, z: number) =>
    Math.hypot(x - ved(0, 0).x, z - ved(0, 0).z) < 420 &&
    (nede.some(([p, r]) => Math.hypot(p.x - x, p.z - z) < r) ||
        naerLinja(ULVESPOR, x, z, 1) ||
        naerLinja(VARDESTI, x, z, 1.2));
const FREDET: [P, number][] = [
    [VOGNA, 52],
    [STORVARDEN, 48],
    [FALSK, 34],
    [LOKKEVARDEN, 34],
    [LEIR, 52],
    [HIET, 30],
];
/** Ingen monstre bygger reir her, og ingen ligger i bakhold. */
export const iAasoppdrag = (x: number, z: number, kant: number) =>
    FREDET.some(([p, r]) => Math.hypot(p.x - x, p.z - z) < r + kant);

/* ---------- oppdragene ---------- */
export type Aasoppdrag = 'varde' | 'ulv' | 'halvard';
/** Tallet er hvor mange skritt du har tatt når dette er gjort. */
export const V = {
    vogn: 1,
    torgeir: 2,
    jorunn: 3,
    aske: 4,
    plan: 5,
    speil: 6,
    holdt: 7,
    lokket: 8,
    vakter: 9,
    geiter: 10,
    gneist: 11,
    ferdig: 12,
} as const;
export const U = { sett: 1, hi: 2, flokk: 3, baand: 4, ferdig: 5 } as const;
export const H = { spurt: 1, stol: 2, troll: 3, ferdig: 4 } as const;

/** Den som er i land, kan begynne. */
export const kjent = (s: Eier) => !!s.gjort.iland;

/* ---------- det de sier ---------- */
/** Høyst ti ord i hver. */
export const SIER = {
    rop: ['Hjelp! De tar geitene mine!', 'Vekk! Vekk med dere!', 'Er det noen der? Hjelp!'],
    torgeir: [
        ['torgeir', 'Takk! De tok geitene mine. Alle sammen!', 'prate'],
        ['torgeir', 'Varden brant. Den betyr: Kom og hjelp!', 'peke'],
        ['torgeir', 'Så alle løp dit. Og da kom tussene.', 'prate'],
        ['torgeir', 'Søstera mi, Jorunn, passer varden. Spør HENNE!', 'peke'],
    ],
    torgeirVent: ['Spør Jorunn. Hun står ved bålet.', 'En varde tenner ikke seg selv.'],
    folkSint: ['Hun lurte oss alle sammen!', 'Vi løp hele natta. For ingenting!'],
    jorunn: [
        ['jorunn', 'Jeg tente den ikke! Ingen tror meg.', 'prate'],
        ['jorunn', 'Min varde er i vest. Den er iskald.', 'prate'],
        ['jorunn', 'Se der! Nå brenner det igjen! I øst!', 'peke'],
        ['jorunn', 'Løp! Så ser du hvem som gjør det!', 'peke'],
    ],
    jorunnVent: ['Løp opp til ilden i øst!', 'Se etter spor i aska.'],
    aske: ['Små føtter i aska. Det var tusser!', 'Og de er her ennå.'],
    plan: [
        ['jorunn', 'Tusser! De lurer oss med vår egen varde.', 'prate'],
        ['jorunn', 'Da bruker vi ikke ild. Vi bruker sola!', 'juble'],
        ['jorunn', 'Lag et speil av blankt kobber og skinn.', 'peke'],
        ['jorunn', 'Så møtes vi oppe på Storvarden.', 'peke'],
    ],
    planVent: ['Fire kobbermalm og ett skinn. Gni det blankt!', 'Vi møtes på Storvarden.'],
    speil: [
        ['jorunn', 'Se! De blinker tilbake fra alle gårdene!', 'juble'],
        ['jorunn', 'Nå kan ingen lure oss mer.', 'prate'],
        ['jorunn', 'Å nei. Tussene så det også. De kommer!', 'peke'],
    ],
    hold: ['De slår på speilet! Stopp dem!', 'Snu speilet mot dem! De tåler ikke lyset!'],
    knust: [
        ['jorunn', 'Det falt! Vi reiser det igjen.', 'prate'],
        ['jorunn', 'Si fra når du er klar.', 'prate'],
    ],
    holdt: [
        ['jorunn', 'Vi klarte det! Ser du røyken i øst?', 'peke'],
        ['jorunn', 'Der er leiren deres. Og geitene. Og HAN.', 'prate'],
        ['jorunn', 'Gneisten. Han med den brennende stokken.', 'prate'],
        ['jorunn', 'Nå lurer vi DEM. Tenn varden ved leiren!', 'juble'],
        ['jorunn', 'Ta med speilet. Gneisten hater lys.', 'peke'],
    ],
    holdtVent: ['Tenn varden ved leiren. Så løper de dit.', 'Blend ham når han løfter stokken.'],
    lokket: ['De så det! De kommer!', 'Nå er det få igjen i leiren. Inn!'],
    vakterBorte: 'Der er geitene! Åpne grinda.',
    geiter: ['Løp hjem, alle sammen!', 'Tussene vil ha geitene tilbake!'],
    geiterUte: 'Alle geitene er ute. Men hvem er det som kommer?',
    gneist: ['HVEM TENTE MIN VARDE?', 'Ilden er MIN!', 'Brenn! Brenn!'],
    blendet: ['AU! Øynene mine!', 'Ta vekk den sola!'],
    krukke: ['Ei lita krukke. Det ligger en lapp i den.', '«Hjelp. Han hører alt.»'],
    hjem: [
        ['torgeir', 'De er hjemme! Alle sammen! Selv Litla!', 'juble'],
        ['torgeir', 'Jorunn... Jeg skulle trodd på deg.', 'prate'],
        ['jorunn', 'Ja. Det skulle du. Jeg vil ha ost.', 'prate'],
        ['jorunn', 'Den bølga på krukka er merket til Eilif.', 'peke'],
        ['jorunn', 'Han bor ved Elva. Noen der trenger hjelp!', 'peke'],
    ],
    torgeirEtter: ['Litla spiste hatten min i dag.', 'Vil du ha ost? Jorunn har tatt resten.'],
    jorunnEtter: ['Nå passer vi vardene på skift.', 'Følg veien til Elva. Eilif venter.'],

    ulvSer: 'Store ulvespor. Midt blant geitene. Men ingen er redde.',
    ulvHi: 'Gammelulven! Den er alene. Og noen kommer.',
    ulvVant: 'Den går ikke etter geitene. Den passer på dem!',
    ulvBaand: 'Et halsbånd. Da ser alle at den hører til.',
    ulvPaa: 'Den legger hodet inntil hånda di.',
    ulvHjem: [
        ['torgeir', 'En ulv? Som passer på geitene MINE?', 'prate'],
        ['torgeir', 'Så det er derfor ingen er borte i år.', 'prate'],
        ['torgeir', 'Da skal den få ost, den også.', 'juble'],
    ],

    halvardFoer: ['Jeg passet varden i femti år.', 'Bena mine går ikke opp lenger.'],
    halvard: [
        ['halvard', 'Jeg passet Storvarden i femti år.', 'prate'],
        ['halvard', 'Nå bærer ikke bena meg opp lenger.', 'prate'],
        ['halvard', 'Jeg vil bare se utsikten én gang til.', 'peke'],
        ['halvard', 'Du er sterk. Lag en stol til ryggen!', 'juble'],
    ],
    halvardVent: ['Seks tre og ett tau. Jeg er ikke tung.', 'Jeg har spist lite. Med vilje!'],
    halvardOpp: 'Hei! Så høyt! Følg stien opp til varden!',
    halvardBaeres: ['Til venstre! Nei, andre venstre!', 'Jeg var raskere. For femti år siden.'],
    halvardTroll: 'TROLL! Sett meg ned! Nei, ikke sett meg ned!',
    halvardVarsel: ['Dukk!', 'Rull nå!', 'Pass på klubba!', 'Bak det! Bak det!'],
    halvardVant: 'Ha! Så du trynet på det?',
    halvardTopp: [
        ['halvard', 'Der er det. Hele landet.', 'prate'],
        ['halvard', 'Der nede ble jeg født. Der, ved mølla.', 'peke'],
        ['halvard', 'Takk. Nå går jeg ned selv. I morgen.', 'juble'],
        ['halvard', 'Ta denne. Jeg fant den her for lenge siden.', 'peke'],
    ],
    halvardEtter: ['Jeg blir her litt til.', 'Se! Nå blinker de fra gården ved veien.'],
} satisfies Record<string, string | string[] | Replikk[]>;

export const AASBOKA: Bok<Aasoppdrag> = {
    id: 'aas',
    base: AASENE,
    navn: 'I Åsene',
    oppdrag: {
        varde: {
            tittel: 'Varden som lyver',
            foer: ['Noe brenner i øst', 'Veien fra Klokkeheim mot Åsene'],
            start: 'Torgeir på veien til Åsene',
            ikon: 'solspeil',
            kobber: 260,
            kan: kjent,
            sagt: SIER.torgeir,
            skritt: [
                { gjort: 'Jaget tussene fra vogna', skal: 'Hjelp mannen ved vogna på veien' },
                { gjort: 'Snakket med Torgeir', skal: 'Snakk med Torgeir' },
                { gjort: 'Snakket med Jorunn', skal: 'Snakk med Jorunn ved bålet i Åsene' },
                {
                    gjort: 'Fant ut hvem som tente varden',
                    skal: 'Løp opp til varden som brenner',
                },
                { gjort: 'Fortalte Jorunn om tussene', skal: 'Fortell Jorunn om tussene' },
                {
                    gjort: 'Satte speilet på Storvarden',
                    skal: 'Sett et solspeil på Storvarden',
                    raad: '4 kobbermalm og 1 skinn på arbeidsbenken',
                },
                { gjort: 'Passet på speilet', skal: 'Hold tussene unna speilet' },
                { gjort: 'Lokket tussene ut av leiren', skal: 'Tenn varden ved tusseleiren' },
                { gjort: 'Slo vaktene i leiren', skal: 'Slå vaktene i leiren' },
                { gjort: 'Slapp ut alle geitene', skal: 'Åpne grinda, og pass på geitene' },
                {
                    gjort: 'Slo Gneisten',
                    skal: 'Slå Gneisten',
                    raad: 'Blend ham med speilet når han løfter stokken',
                },
                { gjort: 'Så geitene komme hjem', skal: 'Gå hjem til Torgeir og Jorunn' },
            ],
        },
        ulv: {
            tittel: 'Ulven i flokken',
            foer: ['Rare spor blant geitene', 'Beitet i Åsene'],
            start: 'Sporene på beitet i Åsene',
            ikon: 'halsbaand',
            kobber: 160,
            kan: (s) => (s.gjort['aas:varde'] ?? 0) >= V.ferdig,
            sagt: [],
            skritt: [
                { gjort: 'Så ulvespor blant geitene', skal: 'Se på sporene på beitet' },
                { gjort: 'Fulgte sporet til hiet', skal: 'Følg ulvesporet' },
                { gjort: 'Slåss sammen med Gammelulven', skal: 'Hjelp Gammelulven' },
                {
                    gjort: 'Ga ulven et halsbånd',
                    skal: 'Gi Gammelulven et halsbånd',
                    raad: '2 skinn og 1 kobbermalm på arbeidsbenken',
                },
                { gjort: 'Fortalte Torgeir om ulven', skal: 'Fortell Torgeir om ulven' },
            ],
        },
        halvard: {
            tittel: 'Halvard vil opp',
            foer: ['Den gamle ser mot toppen', 'Benken ved bålet i Åsene'],
            start: 'Halvard ved bålet i Åsene',
            ikon: 'baerestol',
            kobber: 180,
            kan: (s) => (s.gjort['aas:varde'] ?? 0) >= V.holdt,
            sagt: SIER.halvard,
            skritt: [
                { gjort: 'Snakket med Halvard', skal: 'Snakk med Halvard' },
                {
                    gjort: 'Løftet Halvard opp på ryggen',
                    skal: 'Lag en bærestol til Halvard',
                    raad: '6 tre og 1 tau på arbeidsbenken',
                },
                { gjort: 'Slo trollet på stien', skal: 'Bær Halvard opp til Storvarden' },
                { gjort: 'Så landet fra toppen', skal: 'Bær Halvard helt opp på toppen' },
            ],
        },
    },
};
/** Oppskriftene til oppdragene. Du ser dem først når du trenger dem. */
export const FOR_AASENE: Record<string, (s: Eier) => boolean> = {
    solspeil: (s) => trinnet(s, AASBOKA, 'varde') === V.plan,
    halsbaand: (s) => trinnet(s, AASBOKA, 'ulv') === U.flokk,
    baerestol: (s) => trinnet(s, AASBOKA, 'halvard') === H.spurt,
};
/** Kamp-erfaring for de store skrittene, i antall vanlige fiender. */
export const KAMPLONN: Partial<Record<number, number>> = {
    [V.torgeir]: 4,
    [V.aske]: 6,
    [V.holdt]: 9,
    [V.geiter]: 9,
    [V.ferdig]: 14,
};
export const AASTING: Tingen[] = ['solspeil', 'halsbaand', 'baerestol'];
