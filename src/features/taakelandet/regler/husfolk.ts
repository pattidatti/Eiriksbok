// Den siste historien på Skogkanten: «Huset som forsvant». Noe har dratt huset til Rusk ned i jorda, og edderkoppene
// er rett bak ham når han kommer løpende til porten. Tråden de spinner, går til Rothulen, og der sitter Nøstemor.
// Rene regler uten grafikk. Det du ser og gjør, står i hendelser/huset.ts, og hendelser/rothula.ts nede i hula.

import { fraBasen, naerLinja, trinnet, type Bok, type Eier, type P } from './fortelling';
import { HULER } from './huler';
import type { Replikk } from './krims';
import { HUSET, SKOGKANTEN, TRINN, altGjort, trinnet as iSkogen } from './skogfolk';
import type { Tingen } from './ting';

const ved = fraBasen(SKOGKANTEN);

/* ---------- stedene ---------- */
/** Plassen utenfor østporten, der dere slåss første gang. */
export const PORTPLASSEN = ved(37, 20);
/** Der Rusk stopper, like innenfor porten. */
export const INNENFOR = ved(27.5, 12.5);
/** Hullet etter huset. */
export const HULLET: P = { x: HUSET.x, z: HUSET.z };
export const ROTHULEN = HULER.find((h) => h.id === 'rot')!;
/** Tråden fra hullet til hula. Den går i en bue utenom den store monsterleiren. */
export const TRAADEN: P[] = [
    ved(48, 80),
    ved(50, 60),
    ved(55, 34),
    ved(60, 4),
    ved(76, -24),
    ved(104, -40),
    ved(138, -50),
    ved(170, -52),
    ved(198, -46),
    ved(216, -34),
    ved(214, -22),
];
/** Halvveis ligger noen og venter. */
export const HALVVEIS = ved(100, -38);
/** Snella står et stykke fra åpningen, så det er plass til det som kommer ut. */
export const SNELLA = ved(206, -48);
/** Her lander Nøstemor. */
export const DAGSLYSET = ved(190, -56);
/** Der huset står når alt er over: like utenfor østporten, hos hoggerne. */
export const NYHUSET = { ...ved(42, 1), r: 0.75 };

const FREDET: [P, number][] = [
    [PORTPLASSEN, 30],
    [HULLET, 34],
    [HALVVEIS, 32],
    [SNELLA, 44],
    [DAGSLYSET, 36],
];
/** Ingen monstre bygger reir her, og ingen ligger i bakhold. */
export const iHusoppdrag = (x: number, z: number, kant: number) =>
    FREDET.some(([p, r]) => Math.hypot(p.x - x, p.z - z) < r + kant);
/** Her er gresset tråkket ned. */
export const nedtraakketHus = (x: number, z: number) =>
    Math.hypot(x - ved(100, 0).x, z - ved(100, 0).z) < 170 &&
    (Math.hypot(SNELLA.x - x, SNELLA.z - z) < 5 ||
        Math.hypot(DAGSLYSET.x - x, DAGSLYSET.z - z) < 7 ||
        Math.hypot(NYHUSET.x - x, NYHUSET.z - z) < 5 ||
        naerLinja(TRAADEN, x, z, 1.1));

/* ---------- hvor langt du er ---------- */
export type Husoppdrag = 'hus';
export const H = {
    porten: 1,
    rusk: 2,
    hullet: 3,
    sti: 4,
    traad: 5,
    snelle: 6,
    drar: 7,
    slaatt: 8,
    ferdig: 9,
} as const;
/** Vetle er nede fra treet, og Rusk har fått døra si. */
export const klarForHuset = (s: Eier) =>
    iSkogen(s, 'vev') >= TRINN.vev.ferdig && iSkogen(s, 'dor') >= TRINN.dor.ferdig;
/** Så sterk må du være før det skjer noe med huset. */
export const HUSNIVA = 12;
/** Er det ikke mer å gjøre på Skogkanten nå? Da er det eventyrene rundt Byen som er det neste. `n` er nivået i kamp. */
export const ferdigISkogen = (s: Eier, n: number) =>
    altGjort(s) && (n < HUSNIVA || trinnet(s, HUSBOKA, 'hus') >= H.ferdig);
/** Er tråden nede i Rothulen din å ta? */
export const traadNede = (s: Eier) => trinnet(s, HUSBOKA, 'hus') === H.sti;

/* ---------- det de sier ---------- */
/** Høyst ti ord i hver. */
export const SIER = {
    stille: ['Så stille det er i dag. Ingen fugler.', 'Hørte du det? Noe som løper?'],
    hamrer: ['SLIPP MEG INN!', 'DE ER RETT BAK MEG!', 'Åpne! Det er meg! Rusk!'],
    hogger: ['Bak meg, Rusk!', 'Ta den med øksa!', 'Kom an, åttebeinte!'],
    kaster: ['Der har du ild!', 'Brenn, silke!', 'Den var fra meg!'],
    portVant: 'De er borte. Hva har han på ryggen? En dør?',
    rusk: [
        ['rusk', 'Huset mitt er borte! Bare døra er igjen!', 'prate'],
        ['rusk', 'Det gikk rett ned i jorda. Slurp!', 'peke'],
        ['gunnhild', 'Et helt hus? Hva drar ned et helt hus?', 'prate'],
        ['vetle', 'Jeg hørte henne nynne da jeg hang der.', 'prate'],
        ['vetle', 'Ikke edderkoppene. Hun som er moren deres.', 'prate'],
        ['rusk', 'Jeg viser deg hullet. Du går først!', 'peke'],
    ],
    ruskVent: ['Du går først. Jeg er rett bak deg!', 'Hullet er der huset mitt sto.'],
    hullSer: 'Hullet er enormt. Og noe kryper opp av det!',
    hullVant: 'Det henger en tykk tråd ned i hullet.',
    hullet: [
        ['rusk', 'Hun har knyttet en tråd rundt huset mitt!', 'peke'],
        ['rusk', 'Og dratt det av gårde under jorda.', 'prate'],
        ['rusk', 'Men en tråd kan man dra i. Begge veier!', 'juble'],
        ['rusk', 'Lag ei diger snelle! Jeg er sterk. Jeg sveiver.', 'juble'],
    ],
    snelleVent: ['Ei diger snelle! Så drar vi henne ut.', 'Jeg har øvd. Se på armene mine!'],
    stiSer: 'Noen har lagt seg over tråden. De venter.',
    stiVant: 'Fri vei. Tråden går mot Rothulen.',
    hulaVent: ['Tråden går inn der. Jeg er for stor.', 'Finn enden. Jeg passer på utsida.'],

    nynn: [
        'Mm-mmm-mmm ...',
        'Tvinne, tvinne, liten tråd ...',
        'Mm-mmm ... hvem trår i garnet mitt?',
    ],
    nynnSer: 'Noen nynner. Vetle hadde rett.',
    huletSer: 'Der er huset til Rusk! Hun har spunnet det inn.',
    traadTatt: ['HVEM TOK TRÅDEN MIN?', 'Jeg har enden! Ut herfra!'],

    snelleKlar: [
        ['rusk', 'Du har enden! Du er helt klissete!', 'juble'],
        ['rusk', 'Sett ned snella her. Så sveiver jeg!', 'peke'],
    ],
    snelleOppe: [
        ['rusk', 'Hold dem unna snella! Den er bare av tre!', 'peke'],
        ['rusk', 'Hiiiv! Hun er tung!', null],
    ],
    sveiver: ['Hiiiv!', 'Hun kommer! Jeg kjenner det!', 'Ikke la dem ta snella!', 'Litt til!'],
    snelleRoek: 'De ødela snella! Vi reiser den igjen.',
    kommer: 'HVEM DRAR I GARNET MITT?',
    nostemor: [
        'Jeg skal strikke deg en grav!',
        'Stå stille, så går det fortere!',
        'Mine barn! Mitt garn! MITT HUS!',
        'Du ville blitt en fin vott!',
    ],
    ruskHeier: [
        'Pass deg for nøstene!',
        'Hun er redd for lyset!',
        'Slå henne! Hun tok kjøkkenet mitt!',
    ],
    vant: [
        ['rusk', 'Du slo henne! Og huset kom ut også!', 'juble'],
        ['rusk', 'Det er helt klissete. Men det er mitt!', 'juble'],
        ['rusk', 'Jeg vil ikke bo alene mer. Tror jeg.', 'prate'],
        ['rusk', 'Går vi til Gunnhild? Du kan spørre henne.', 'prate'],
    ],
    ruskHjem: ['Spør du Gunnhild for meg? Jeg tør ikke.', 'Jeg bærer huset. Du bærer spørsmålet.'],
    hjem: [
        ['gunnhild', 'Lever dere? Alle sammen? Selv huset?', 'juble'],
        ['gunnhild', 'Rusk kan bo her. Vi trenger en som løfter.', 'prate'],
        ['rusk', 'Får jeg? Med dør og alt?', 'juble'],
        ['vetle', 'Jeg flettet et belte av tråden hennes.', 'peke'],
        ['gunnhild', 'Ingen er så sterk som den som har venner.', 'juble'],
    ],
    ruskEtter: [
        'Hvem der? Bare spør! Jeg har dør!',
        'I dag løftet jeg elleve stokker. Og Vetle.',
        'Mamma lurer sikkert på hvor jeg er.',
    ],
} satisfies Record<string, string | string[] | Replikk[]>;

export const HUSBOKA: Bok<Husoppdrag> = {
    id: 'hus',
    gruppe: 'skog',
    base: SKOGKANTEN,
    navn: 'Huset som forsvant',
    oppdrag: {
        hus: {
            tittel: 'Huset som forsvant',
            foer: ['Skogen er altfor stille', 'Bålet på Skogkanten'],
            start: 'Rusk ved østporten på Skogkanten',
            ikon: 'snelle',
            kobber: 420,
            kan: klarForHuset,
            sagt: SIER.rusk,
            skritt: [
                { gjort: 'Holdt østporten sammen med hoggerne', skal: 'Hjelp dem ved østporten' },
                { gjort: 'Snakket med Rusk', skal: 'Snakk med Rusk' },
                { gjort: 'Så hullet etter huset', skal: 'Finn hullet der huset sto' },
                { gjort: 'Fulgte tråden til Rothulen', skal: 'Følg tråden gjennom skogen' },
                {
                    gjort: 'Tok enden på tråden',
                    skal: 'Finn enden på tråden i Rothulen',
                    raad: 'Følg nynningen innover',
                },
                { gjort: 'Satte opp snella', skal: 'Sett opp snella utenfor hula' },
                { gjort: 'Passet på Rusk mens han sveivet', skal: 'Hold dem unna snella' },
                { gjort: 'Slo Nøstemor', skal: 'Slå Nøstemor' },
                { gjort: 'Fikk Rusk hjem til hoggerne', skal: 'Gå hjem til Gunnhild' },
            ],
        },
    },
};
/** Oppskriften til snella. Du ser den først når du trenger den. */
export const FOR_HUSET: Record<string, (s: Eier) => boolean> = {
    snelle: (s) => {
        const t = trinnet(s, HUSBOKA, 'hus');
        return t >= H.hullet && t < H.snelle;
    },
};
/** Kamp-erfaring for de store skrittene, i antall vanlige fiender. */
export const KAMPLONN: Partial<Record<number, number>> = {
    [H.porten]: 6,
    [H.hullet]: 6,
    [H.sti]: 6,
    [H.traad]: 8,
    [H.drar]: 9,
    [H.slaatt]: 14,
    [H.ferdig]: 12,
};
export const HUSTING: Tingen[] = ['snelle'];
