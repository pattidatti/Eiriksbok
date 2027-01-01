// Historien om Svartboka: Haldis i skogkanten nord for Elva eier ei bok med formler. Tussene har revet den i tre, og
// han som skrev den, har den siste sida. Når boka er hel, kan du trolldom.
// Rene regler uten grafikk. Det du ser og gjør, står i hendelser/svartboka.ts, og formlene i trolldom.ts.

import { fraBasen, naerLinja, type Bok, type P } from './fortelling';
import type { Replikk } from './krims';

const ELVA = 1,
    ved = fraBasen(ELVA);

/* ---------- stedene ---------- */
/** Hytta til Haldis, og plassen foran den der hun står. */
export const HYTTA = ved(20, -200);
/** Runesteinen hennes. Hit tar Hjemgang deg når steinringen har lukket seg. */
export const RUNESTEINEN = ved(28, -189);
/** Bålet der tussene brenner blader fra boka. */
export const BRENNBAALET = ved(-20, -90);
/** Gravhaugen. De døde vil ha bladene sine tilbake. */
export const GRAVHAUGEN = ved(40, -150);
/** Foten av steinhånda. Selve hånda er `kv4` i klatreveier.ts. */
export const STEINHAANDA = ved(-80, -140);
/** Steinringen der Skriveren holder til, og hvor bred den er. */
export const STEINRINGEN = ved(200, 20);
export const RINGBREDDE = 11;
/** Stien mellom dem. */
export const BOKSTI: P[] = [
    BRENNBAALET,
    ved(-6, -124),
    ved(6, -160),
    ved(18, -186),
    ved(34, -172),
    ved(40, -158),
];
const nede: [P, number][] = [
    [HYTTA, 6],
    [RUNESTEINEN, 4],
    [BRENNBAALET, 7],
    [GRAVHAUGEN, 6],
    [STEINRINGEN, RINGBREDDE + 1],
];
/** Her er gresset tråkket ned. */
export const nedtraakketBok = (x: number, z: number) =>
    Math.hypot(x - ved(0, 0).x, z - ved(0, 0).z) < 260 &&
    (nede.some(([p, r]) => Math.hypot(p.x - x, p.z - z) < r) || naerLinja(BOKSTI, x, z, 0.9));
const FREDET: [P, number][] = [
    [HYTTA, 42],
    [BRENNBAALET, 36],
    [GRAVHAUGEN, 34],
    [STEINHAANDA, 34],
    [STEINRINGEN, 40],
];
/** Ingen monstre bygger reir her, og ingen ligger i bakhold. */
export const iBokoppdrag = (x: number, z: number, kant: number) =>
    FREDET.some(([p, r]) => Math.hypot(p.x - x, p.z - z) < r + kant);

/* ---------- oppdraget ---------- */
export type Bokoppdrag = 'boka';
/** Så langt er du kommet. */
export const S = {
    haldis: 1,
    baal: 2,
    grav: 3,
    haand: 4,
    /** Boka er sydd sammen, og du kan trolldom. */
    bok: 5,
    /** Du har risset en rune. */
    rune: 6,
    /** Du kom deg ut av steinringen med Hjemgang, og Skriveren kom etter. */
    ute: 7,
    slaatt: 8,
    ferdig: 9,
} as const;
/** Nivået i kamp før Haldis roper på deg. */
export const BOKNIVA = 12;
/** Så høyt i Trolldom er du minst når oppdraget er over. Da får du Trollvind. */
export const SLUTTNIVA = 4;
export const SKRIVEREN = { navn: 'Skriveren', stor: 2.15, liv: 1.7 };

/* ---------- det de sier ---------- */
/** Høyst ti ord i hver. */
export const SIER = {
    lokk: ['Hei, du der! Kan du lese?', 'Noen har revet boka mi i biter!'],
    haldis: [
        ['haldis', 'Se her. Permen er alt jeg har igjen.', 'prate'],
        ['haldis', 'Tussene rev Svartboka mi i tre. I natt!', 'prate'],
        ['haldis', 'Nå brenner de sidene for å varme tærne!', 'prate'],
        ['haldis', 'Ser du røyken? Løp, før alt er aske!', 'peke'],
    ],
    baalSer: 'De brenner boka! Jeg må skynde meg.',
    baalVant: 'Fort, ut av bålet med sidene!',
    tatt1: 'Litt svidd. Og spor av bare føtter mot gravhaugen.',
    gravSer: 'En gravhaug. Og sider fra boka oppå.',
    gravRop: ['Vår ... bok ...', 'Legg ... den ... ned ...'],
    gravVant: 'Ligg stille nå.',
    tatt2: 'Vinden tok resten. Helt opp på steinhånda!',
    haandSer: 'Sidene sitter fast der oppe. Jeg må klatre.',
    haandVant: 'Fritt fram. Opp!',
    tatt3: 'Alle tre! Nå må jeg hjem til Haldis.',
    haldisVent: ['Følg røyken! Der er de!', 'Har du alle tre? Nei? Hva venter du på?'],
    bok: [
        ['haldis', 'Alle tre! Gi meg nål og tråd.', 'juble'],
        ['haldis', 'Sånn. Ta den. Jeg ser så dårlig nå.', 'prate'],
        ['haldis', 'Gnist er gratis. Prøv den på en tusse!', 'peke'],
        ['haldis', 'Hjemgang trenger ei rune. Riss den på steinen min.', 'peke'],
    ],
    bokVent: ['Stein, leire og ei urt. Det er alt.', 'Steinen min står rett der borte.'],
    rune: [
        ['haldis', 'Fin rune! Litt skjev. Det er jeg også.', 'juble'],
        ['haldis', 'Men den siste sida mangler. Skriveren har den.', 'prate'],
        ['haldis', 'Han skrev boka. Så døde han, og ble sur.', 'prate'],
        ['haldis', 'Steinringen hans slipper ingen ut. Ingen!', 'peke'],
        ['haldis', 'Men du har jo Hjemgang. Lurt, hva?', 'juble'],
    ],
    runeVent: ['Steinringen ligger øst for Elva.', 'Har du runa? Uten den kommer du aldri hjem.'],
    ringSer: 'Så stille det er her.',
    lukket: 'Steinene lukker seg!',
    lukketEr: ['Ingen ... går ... ut.', 'Gi meg ... boka!'],
    fulgte: 'Du tok ham med HIT? Slå ham!',
    skriver: ['Boka ... er MIN!', 'Jeg skrev ... HVERT ORD!', 'Blekk ... og bein!'],
    skriverVant: 'Støv og blekk. Og den siste sida.',
    slutt: [
        ['haldis', 'Der gikk Skriveren. Han skrev stygt også.', 'juble'],
        ['haldis', 'Sterke formler trenger sterke runer.', 'prate'],
        ['haldis', 'De aller sterkeste risser du bare høyt oppe.', 'peke'],
        ['haldis', 'På toppen av et steintroll. Ja, du må klatre!', 'peke'],
        ['haldis', 'Ta disse runene. Og blås litt på noen!', 'juble'],
    ],
    etter: [
        'Folk i Handelshallen betaler godt for runer.',
        'Har du blåst en tusse utfor en kant? Prøv!',
        'Det står mer i boka når du blir flinkere.',
    ],
} satisfies Record<string, string | string[] | Replikk[]>;

export const SVARTBOKA: Bok<Bokoppdrag> = {
    id: 'svart',
    base: ELVA,
    navn: 'Svartboka',
    gruppe: 'elv',
    oppdrag: {
        boka: {
            tittel: 'Boka som ble revet i tre',
            foer: ['Noen har mistet ei bok', 'Hytta nord for Elva'],
            start: 'Haldis i hytta nord for Elva',
            ikon: 'tegn:svartbok',
            kobber: 420,
            kan: (s) => (s.gjort['svart:klar'] ?? 0) > 0,
            sagt: SIER.haldis,
            skritt: [
                { gjort: 'Snakket med Haldis', skal: 'Snakk med Haldis nord for Elva' },
                { gjort: 'Reddet sidene fra bålet', skal: 'Redd sidene tussene brenner' },
                { gjort: 'Tok sidene på gravhaugen', skal: 'Ta sidene på gravhaugen' },
                { gjort: 'Klatret opp etter sidene', skal: 'Klatre opp på steinhånda' },
                { gjort: 'Fikk Svartboka av Haldis', skal: 'Gå til Haldis med sidene' },
                { gjort: 'Risset ei leirrune', skal: 'Riss ei leirrune på runesteinen' },
                {
                    gjort: 'Kom ut av steinringen med Hjemgang',
                    skal: 'Finn den siste sida i steinringen',
                    raad: 'Ta med ei leirrune',
                },
                { gjort: 'Slo Skriveren', skal: 'Slå Skriveren hos Haldis' },
                { gjort: 'Ga Haldis den siste sida', skal: 'Snakk med Haldis' },
            ],
        },
    },
};
/** Kamp-erfaring for de store skrittene, i antall vanlige fiender. */
export const KAMPLONN: Partial<Record<number, number>> = {
    [S.baal]: 5,
    [S.grav]: 6,
    [S.haand]: 6,
    [S.ute]: 6,
    [S.ferdig]: 12,
};
