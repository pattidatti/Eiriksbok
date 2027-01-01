// Ridedyrene: hvem de er, hva de kan, og hvordan du får dem. Noen kjøpes, noen vinnes, noen må temmes, og ett
// kommer bare til den som har lett lenge. Salen lager du selv, i fem trinn, og alle dyrene dine bruker den samme.
// Bare rene regler her. Stallen er scene/stall.ts, vinduet stallvindu.tsx, og selve ridninga scene/ri.ts.

import type { Land } from './kart';
import { GARDER } from './gardene';
import { TRINN, trinnet } from './skogfolk';
import { teller, type Spiller } from './spiller';
import { TING, antall, ta, type Sekk, type Tingen, type Trinn } from './ting';

export type Ridedyrid =
    | 'hest'
    | 'ku'
    | 'villsvin'
    | 'geit'
    | 'elg'
    | 'rev'
    | 'bjorn'
    | 'jerv'
    | 'hvithjort'
    | 'ildvaer'
    | 'isbjorn'
    | 'stjernehjort'
    /** De ville dyrene fra før det var stall. De som hadde dem, har dem fortsatt. */
    | 'hjort'
    | 'hind';
/** Rekkefølgen er lagret og sendes til de andre. Nye dyr legges sist. */
export const RIDEDYRENE: Ridedyrid[] = [
    'hest',
    'ku',
    'villsvin',
    'geit',
    'elg',
    'rev',
    'bjorn',
    'jerv',
    'hvithjort',
    'ildvaer',
    'isbjorn',
    'stjernehjort',
    'hjort',
    'hind',
];
/** Det dyret kan som ingen andre kan. Spillet spør om dette mens du rir. */
export type Dyreevne =
    /** Du får sakte tilbake liv. */
    | 'melk'
    /** Roter opp ting fra bakken mens dere løper. */
    | 'snuser'
    /** Hopper høyt og klatrer opp bratte bakker. */
    | 'klatrer'
    /** Svømmer nesten like fort som den løper. */
    | 'svommer'
    /** Lander mykt, samme hvor høyt dere faller. */
    | 'myk'
    /** Små monstre tør ikke komme nær. */
    | 'skremmer'
    /** Du faller ikke av når noe slår deg. */
    | 'seig'
    /** Ild og glør gjør dere ingenting. */
    | 'ildfast'
    /** Vannet fryser under føttene. */
    | 'fryser'
    /** Faller sakte, som en stjerne. */
    | 'svever'
    /** Lyser opp natta, og det gror der den går. */
    | 'lyser';
/** Et sted et vilt dyr står og venter på den som vil temme det. */
export type Temming = {
    x: number;
    z: number;
    land: Land;
    /** Det dyret vil ha før du får komme nær. */
    mat: [Tingen, number];
    /** Den kommer bare fram når det er mørkt. */
    natt?: boolean;
    /** Så lenge må du holde deg fast, og så hardt den kaster på seg, 1-3. */
    tid: number;
    vill: number;
};
export type Dyrekrav = {
    tekst: string;
    ikon: string;
    n: number;
    naa: (s: Spiller) => number;
};
export type Ridedyr = {
    navn: string;
    /** Slik det står i en setning: «Ri på elgen». */
    den: string;
    om: string;
    /** Det dyret kan, i få ord. */
    kan?: string;
    evne?: Dyreevne;
    /** Farten til fots ganget med dette. */
    fart: number;
    spenst: number;
    /** 1 er vanlig, 2 er sjelden, 3 ser du bare hos dem som har spilt lenge. */
    sjelden: 1 | 2 | 3;
    /** Så fin sal må du ha. */
    sal: Trinn;
    /** Få ord om hvordan du får den. Høyst ti. */
    hint: string;
    krav?: Dyrekrav[];
    pris?: number;
    tem?: Temming;
    /** Dyret eldre utgaver av spillet tegner i stedet: 1 hjort, 2 hind, 3 geit. */
    gammel: 1 | 2 | 3;
};
const telle = (tekst: string, ikon: string, hva: string, n: number): Dyrekrav => ({
    tekst,
    ikon,
    n,
    naa: (s) => teller(s, hva),
});
// prettier-ignore
const HJORTEFRO = 30;
export const RIDEDYR: Record<Ridedyrid, Ridedyr> = {
    hest: {
        navn: 'Fjordhest',
        den: 'fjordhesten',
        om: 'Snill, sterk og alltid sulten.',
        fart: 1.5,
        spenst: 1.15,
        sjelden: 1,
        sal: 1,
        gammel: 2,
        hint: 'Klar et oppdrag hos en mester',
        // Den som har slått Haugkallen, har vist hva han kan.
        krav: [
            {
                tekst: 'Klar et oppdrag hos en mester',
                ikon: 'tegn:rang',
                n: 1,
                naa: (s) => Math.max(teller(s, 'prove'), s.gjort['kjempe:dal'] ? 1 : 0),
            },
        ],
    },
    ku: {
        navn: 'Ku',
        den: 'kua',
        om: 'Hun vil helst bare tygge.',
        kan: 'Du får liv igjen mens du rir',
        evne: 'melk',
        fart: 1.35,
        spenst: 1,
        sjelden: 1,
        sal: 1,
        gammel: 3,
        hint: 'Kjøp henne av Ragna',
        pris: 90,
    },
    geit: {
        navn: 'Fjellgeit',
        den: 'geita',
        om: 'Hun klatrer opp på alt. Alt.',
        kan: 'Hopper høyt og klatrer bratt',
        evne: 'klatrer',
        fart: 1.55,
        spenst: 1.65,
        sjelden: 1,
        sal: 1,
        gammel: 3,
        hint: 'Tem henne på Fjellet',
        tem: { x: 190, z: -1540, land: 'fjell', mat: ['urt', 3], tid: 8, vill: 1 },
    },
    villsvin: {
        navn: 'Villsvin',
        den: 'villsvinet',
        om: 'Trynet er alltid nede i jorda.',
        kan: 'Snuser opp ting mens dere løper',
        evne: 'snuser',
        fart: 1.6,
        spenst: 1.1,
        sjelden: 1,
        sal: 2,
        gammel: 3,
        hint: 'Fyll den tomme gryta på Skogkanten',
        // Det kjenner lukta. Før måtte du gjøre tolv småjobber, og den som har gjort det, har det klart.
        krav: [
            {
                tekst: 'Hjelp Borgar med den tomme gryta',
                ikon: 'hoggergryte',
                n: 1,
                naa: (s) =>
                    (s.gjort.oppdrag ?? 0) >= 12 || trinnet(s, 'gryte') >= TRINN.gryte.ferdig
                        ? 1
                        : 0,
            },
        ],
    },
    elg: {
        navn: 'Elg',
        den: 'elgen',
        om: 'Skogens konge. Han vet det godt selv.',
        kan: 'Svømmer fort',
        evne: 'svommer',
        fart: 1.7,
        spenst: 1.25,
        sjelden: 2,
        sal: 2,
        gammel: 1,
        hint: 'Tem ham i Storskogen',
        tem: { x: -2772, z: 68, land: 'skog', mat: ['siv', 8], tid: 11, vill: 1.7 },
    },
    rev: {
        navn: 'Storrev',
        den: 'storreven',
        om: 'Den lille reven har en storebror.',
        kan: 'Lander alltid mykt',
        evne: 'myk',
        fart: 1.75,
        spenst: 1.35,
        sjelden: 2,
        sal: 2,
        gammel: 3,
        hint: 'Følg den lille reven åtte ganger',
        krav: [telle('Turer med den lille reven', 'tegn:rev', 'rev', 8)],
    },
    bjorn: {
        navn: 'Bjørn',
        den: 'bjørnen',
        om: 'Myk som ei dyne. Sterk som et hus.',
        kan: 'Små monstre holder seg unna',
        evne: 'skremmer',
        fart: 1.8,
        spenst: 1.1,
        sjelden: 2,
        sal: 3,
        gammel: 1,
        hint: 'Gjør alle de tre gårdene fri',
        krav: [telle('Gårder du har gjort fri', 'bygg:hytte', 'gard:*', GARDER.length)],
    },
    jerv: {
        navn: 'Jerv',
        den: 'jerven',
        om: 'Liten, sur og helt uten frykt.',
        kan: 'Du faller ikke av når noe slår',
        evne: 'seig',
        fart: 1.85,
        spenst: 1.2,
        sjelden: 2,
        sal: 3,
        gammel: 3,
        hint: 'Kjøp den av Ragna. Den er dyr',
        pris: 1500,
    },
    ildvaer: {
        navn: 'Ildvær',
        den: 'ildværen',
        om: 'Hornene slukner aldri. Ikke klapp dem.',
        kan: 'Tåler ild og glør',
        evne: 'ildfast',
        fart: 1.95,
        spenst: 1.35,
        sjelden: 3,
        sal: 4,
        gammel: 3,
        hint: 'Tem den i Ildlandet',
        tem: { x: 3610, z: -520, land: 'ild', mat: ['varmestein', 6], tid: 14, vill: 2.4 },
    },
    isbjorn: {
        navn: 'Isbjørn',
        den: 'isbjørnen',
        om: 'Den eide isen før Rimkallen kom.',
        kan: 'Løper på vann, som fryser til is',
        evne: 'fryser',
        fart: 2,
        spenst: 1.15,
        sjelden: 3,
        sal: 4,
        gammel: 1,
        hint: 'Slå Rimkallen på Fjellet',
        krav: [telle('Slå Rimkallen', 'bygg:hode', 'kjempe:ishall', 1)],
    },
    hvithjort: {
        navn: 'Hvit hjort',
        den: 'den hvite hjorten',
        om: 'Den viser seg bare for den som leter.',
        kan: 'Lyser i mørket. Blomster gror i sporene',
        evne: 'lyser',
        fart: 2.05,
        spenst: 1.4,
        sjelden: 3,
        sal: 4,
        gammel: 1,
        hint: '',
        krav: [telle('Lysfrø', 'bygg:lyktetre', 'lysfro', HJORTEFRO)],
    },
    stjernehjort: {
        navn: 'Stjernehjort',
        den: 'stjernehjorten',
        om: 'Den falt ned bak tåka og ble der.',
        kan: 'Faller sakte, som en stjerne',
        evne: 'svever',
        fart: 2.1,
        spenst: 1.5,
        sjelden: 3,
        sal: 5,
        gammel: 1,
        hint: 'Tem den i Tåkelandet om natta',
        tem: {
            x: 5514,
            z: 2336,
            land: 'taake',
            mat: ['stjernemalm', 8],
            natt: true,
            tid: 18,
            vill: 3,
        },
    },
    hjort: {
        navn: 'Hjort',
        den: 'hjorten',
        om: 'Han valgte deg før det fantes en stall.',
        fart: 2,
        spenst: 1.25,
        sjelden: 2,
        sal: 0,
        gammel: 1,
        hint: '',
    },
    hind: {
        navn: 'Hind',
        den: 'hinden',
        om: 'Hun valgte deg før det fantes en stall.',
        fart: 1.9,
        spenst: 1.3,
        sjelden: 2,
        sal: 0,
        gammel: 2,
        hint: '',
    },
};
/** Slik står de i stallen: de enkleste først. De gamle ville dyrene er bare med hos dem som har dem. */
export const REKKA: Ridedyrid[] = [
    'hest',
    'ku',
    'geit',
    'villsvin',
    'elg',
    'rev',
    'bjorn',
    'jerv',
    'ildvaer',
    'isbjorn',
    'stjernehjort',
];
/**
 * Dyrene denne eleven kan se i stallen. Lysfrøene deles ikke ut lenger, så den hvite hjorten venter på sin egen
 * historie. Den som alt hadde funnet nok frø, kan fortsatt hente den.
 */
export const rekkaFor = (s: Pick<Spiller, 'gjort'>): Ridedyrid[] =>
    (s.gjort.lysfro ?? 0) >= HJORTEFRO ? [...REKKA, 'hvithjort'] : REKKA;

/* ---------- salen ---------- */
export type Salinfo = {
    navn: string;
    om: string;
    trengs: [Tingen, number][];
    /** Nivået i sying, og treninga du får for å lage den. */
    niva: number;
    xp: number;
};
/** Salen, trinn for trinn. Null er bare et ullteppe. */
// prettier-ignore
export const SALER: Salinfo[] = [
    { navn: 'Ullteppe', om: 'Det klør litt.', trengs: [], niva: 1, xp: 0 },
    { navn: 'Skinnsal', om: 'Sydd av deg selv. Den knirker.', trengs: [['skinn', 5], ['tre', 6]], niva: 1, xp: 60 },
    { navn: 'Kobbersal', om: 'Spenner og bissel av kobber.', trengs: [['skinn', 8], ['barre', 5]], niva: 6, xp: 140 },
    { navn: 'Jernsal', om: 'Høy rygg, stigbøyler og et dekken i din farge.', trengs: [['skinn', 10], ['jernbarre', 5]], niva: 14, xp: 280 },
    { navn: 'Glosal', om: 'Dekkenet gløder i kanten. Dyret får panser i panna.', trengs: [['silke', 12], ['varmestein', 8], ['jernbarre', 3]], niva: 24, xp: 460 },
    { navn: 'Stjernesal', om: 'Sydd med tråder som falt ned bak tåka.', trengs: [['silke', 20], ['stjernemalm', 8], ['iskrystall', 6]], niva: 36, xp: 800 },
];
export const salen = (s: Pick<Spiller, 'gjort'>) =>
    Math.min(5, Math.max(0, s.gjort.sal ?? 0)) as Trinn;
/** Salen du kan lage nå, eller null når du har den fineste. */
export const nesteSal = (s: Pick<Spiller, 'gjort'>) =>
    salen(s) < 5 ? ((salen(s) + 1) as Trinn) : null;
export const harTilSal = (sekk: Sekk, bank: Sekk, trinn: Trinn) =>
    SALER[trinn].trengs.every(([t, n]) => antall(sekk, t) + antall(bank, t) >= n);
/** Tar det du trenger fra sekken først, og så fra kista. */
export const betal = (sekk: Sekk, bank: Sekk, trengs: [Tingen, number][]) => {
    if (!trengs.every(([t, n]) => antall(sekk, t) + antall(bank, t) >= n)) return false;
    for (const [t, n] of trengs) {
        const her = Math.min(n, antall(sekk, t));
        if (her) ta(sekk, t, her);
        if (n > her) ta(bank, t, n - her);
    }
    return true;
};

/* ---------- dyrene dine ---------- */
type Eier = Pick<Spiller, 'gjort'>;
export const harDyr = (s: Eier, id: Ridedyrid) => !!s.gjort[`dyr:${id}`];
export const mineDyr = (s: Eier) => RIDEDYRENE.filter((id) => harDyr(s, id));
export const nummerAv = (id: Ridedyrid) => RIDEDYRENE.indexOf(id) + 1;
/** Dyret som kommer når du plystrer. */
export const valgtDyr = (s: Eier): Ridedyrid | null => {
    const id = RIDEDYRENE[(s.gjort.dyret ?? 0) - 1];
    return id && harDyr(s, id) ? id : (mineDyr(s)[0] ?? null);
};
export const velgDyr = (s: Eier, id: Ridedyrid) => {
    if (!harDyr(s, id)) return;
    s.gjort.dyret = nummerAv(id);
    // Åpner du spillet i en eldre utgave, får du det dyret som likner mest.
    s.gjort.ridyr = RIDEDYR[id].gammel;
};
/** Dyret er ditt. Svarer `false` hvis du hadde det fra før. */
export const faaDyr = (s: Eier, id: Ridedyrid) => {
    if (harDyr(s, id)) return false;
    s.gjort[`dyr:${id}`] = 1;
    // Nøkkelen til målet «Få ditt eget ridedyr».
    s.gjort.ri ??= 1;
    velgDyr(s, id);
    return true;
};
/** De som hadde en hjort, en hind eller ei geit før stallen kom, har den fortsatt. */
export const fornyRidedyr = (s: Eier) => {
    const g = s.gjort;
    if (!g.ridyr || g.dyret) return;
    faaDyr(s, (['hjort', 'hind', 'geit'] as const)[Math.min(3, Math.max(1, g.ridyr)) - 1]);
};
export type Status = 'har' | 'klar' | 'mangler';
/** Kan du hente det hos Ragna nå? Et dyr som må temmes, er klart når du har salen og maten til det. */
export const statusFor = (s: Spiller, id: Ridedyrid): Status => {
    if (harDyr(s, id)) return 'har';
    const d = RIDEDYR[id];
    if (salen(s) < d.sal || !rekkaFor(s).includes(id)) return 'mangler';
    if (d.krav?.some((k) => k.naa(s) < k.n)) return 'mangler';
    if (d.pris && s.penger < d.pris) return 'mangler';
    if (d.tem && antall(s.sekk, d.tem.mat[0]) < d.tem.mat[1]) return 'mangler';
    return 'klar';
};
/** Alt som trengs, til lista i vinduet. */
export const kravFor = (s: Spiller, id: Ridedyrid) => {
    const d = RIDEDYR[id],
        ut: { tekst: string; ikon: string; har: number; n: number }[] = [];
    if (d.sal)
        ut.push({
            tekst: SALER[d.sal].navn,
            ikon: `sal${d.sal}`,
            har: salen(s) >= d.sal ? 1 : 0,
            n: 1,
        });
    for (const k of d.krav ?? [])
        ut.push({ tekst: k.tekst, ikon: k.ikon, har: Math.min(k.n, k.naa(s)), n: k.n });
    if (d.pris)
        ut.push({ tekst: 'Kobber', ikon: 'tegn:mynt', har: Math.min(d.pris, s.penger), n: d.pris });
    if (d.tem) {
        const [t, n] = d.tem.mat;
        ut.push({ tekst: TING[t].navn, ikon: t, har: Math.min(n, antall(s.sekk, t)), n });
    }
    return ut;
};
/** Henter dyret hos Ragna: betaler hvis det koster noe. Ville dyr må temmes der de bor. */
export const hentDyr = (s: Spiller, id: Ridedyrid) => {
    const d = RIDEDYR[id];
    if (d.tem || statusFor(s, id) !== 'klar') return false;
    s.penger -= d.pris ?? 0;
    return faaDyr(s, id);
};

/* ---------- farten ---------- */
/** Farten til fots, i meter i sekundet, og den høyeste tjeneren regner med. */
export const GANGFART = 6.3;
export const MAKSFART = 14;
/** En god sal gjør dyret litt raskere. */
export const fartMed = (id: Ridedyrid, sal: Trinn) =>
    RIDEDYR[id].fart + Math.max(0, sal - 1) * 0.02;

/* ---------- til de andre ---------- */
/** Hvor i tallet med flagg dyret (fire biter) og salen (tre biter) ligger. */
const DYRBIT = 19,
    SALBIT = 23,
    GAMMELBIT = 8;
/** Stormfuglen. Den er ikke noe ridedyr, men de som har fanget den, sitter på den. */
export const FUGL = 4 << GAMMELBIT;
/** Pakker dyret og salen inn i flaggene. De gamle bitene fylles med det dyret som likner mest. */
export const medDyr = (flagg: number, id: Ridedyrid | null, sal: Trinn) =>
    id
        ? flagg | (RIDEDYR[id].gammel << GAMMELBIT) | (nummerAv(id) << DYRBIT) | (sal << SALBIT)
        : flagg;
/** Leser dem ut igjen. En eldre utgave sender bare de gamle bitene. */
export const lesDyr = (flagg: number): { id: Ridedyrid; sal: Trinn } | null => {
    const gammel = (flagg >> GAMMELBIT) & 7;
    // Fire er stormfuglen, som ikke bor i noen stall.
    if (!gammel || gammel & 4) return null;
    const id = RIDEDYRENE[((flagg >> DYRBIT) & 15) - 1];
    if (id) return { id, sal: Math.min(5, (flagg >> SALBIT) & 7) as Trinn };
    return { id: (['hjort', 'hind', 'geit'] as const)[gammel - 1], sal: 0 };
};
