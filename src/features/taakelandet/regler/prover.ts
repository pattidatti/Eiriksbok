// Prøvene hos mestrene. Hver mester har ei rekke. Du lager, finner eller slår noe, får noe igjen for det, og da
// viser mesteren deg den neste. Rekkene henger sammen: smia trenger krukker, og kokken vil ha fisk fra kysten.
// Bare rene regler her. Vinduet er mestervindu.tsx, og `Prover` i mestrene.ts kobler dem til spillet.

import type { Benk } from './ting';
import { nykommer } from './rolig';
import * as brua from './brutroll';
import * as krims from './krims';
import * as skog from './skogfolk';
import { ferdig as jobbFerdig, jobben, raadet } from './jobber';
import { AASBOKA } from './aasfolk';
import { ELVBOKA } from './elvfolk';
import { SVARTBOKA } from './trollfolk';
import { HUSBOKA } from './husfolk';
import { ferdige } from './fortelling';
import { BASER } from './baser';
import { hvemEr } from './byfolk';
import { STED } from './kart';
import { KOSETING, kosetingene, mangler as kosMangler } from './kos';
import { MAALNIVA, gjor, niva, teller, tren, type Sted, type Spiller } from './spiller';
import { TAK, VEGGER, huset, type Huset } from './rommet';
import { BYGG, SKJOTEPRIS, type Teig } from './teig';
import {
    FERDIGHET,
    TING,
    legg,
    type Ferdighet,
    type Oppskrift,
    type Sekk,
    type Tingen,
    type Utstyr,
    grad,
} from './ting';

export type Mester = 'smed' | 'snekker' | 'kokk' | 'krukkemaker' | 'marked' | 'vaktsjef';
/** Rekkefølgen er lagret hos den som følger en prøve. Nye mestre legges sist. */
export const MESTRENE: Mester[] = ['smed', 'snekker', 'kokk', 'krukkemaker', 'marked', 'vaktsjef'];
/** Navnene står i byfolk.ts, sammen med alle de andre i byen. */
const mester = (rolle: Mester, ferdighet: Ferdighet, kappe: string) => ({
    navn: hvemEr(rolle)!.navn as string,
    ferdighet,
    kappe,
});
export const MESTER: Record<Mester, ReturnType<typeof mester>> = {
    smed: mester('smed', 'smi', 'smedkappe'),
    snekker: mester('snekker', 'snekre', 'snekkerkappe'),
    kokk: mester('kokk', 'koke', 'kokkekappe'),
    krukkemaker: mester('krukkemaker', 'brygge', 'krukkekappe'),
    marked: mester('marked', 'sy', 'handelskappe'),
    vaktsjef: mester('vaktsjef', 'slaas', 'vaktkappe'),
};
export const erMester = (r: string): r is Mester => r in MESTER;

/** Hvor pila skal peke mens du holder på. Noen steder finnes bare for prøvene. */
export type Provested =
    | Sted
    | `benk:${Benk}`
    | `natur:${'kobber' | 'jern' | 'leire' | 'urt' | 'siv' | 'stein' | 'is' | 'varmestein' | 'silke' | 'stjernemalm'}`
    | `dyr:${'ulv' | 'tusse' | 'troll'}`
    | 'vann'
    | 'hav'
    | 'hule'
    | 'marked'
    | 'enga'
    /** En monsterleir ved en av veiene. */
    | 'leir'
    /** Tyven i byen, og hula han løp til. */
    | 'krims'
    | 'haug'
    | 'bryllup'
    | 'brutroll'
    | 'skogen'
    /** Historiene i Åsene og ved Elva. */
    | 'aas'
    | 'elv'
    | 'svart'
    | 'hus'
    /** Tråden nede i Rothulen. */
    | 'rot'
    /** Jon i Dalgrotta. */
    | 'jon'
    /** En prøve der mesteren er ute og trenger deg. */
    | `jobb:${string}`;
export type Krav = {
    /** Det som telles, med få ord. */
    navn: string;
    ikon: string;
    n: number;
    naa: (s: Spiller) => number;
    /** Teller bare det du gjør etter at du fikk prøven. */
    fra?: boolean;
    sted?: Provested;
    /** Utstyret du skal ha, oppskriften du skal bruke, eller krukka du trenger for å klare det. */
    paa?: [keyof Utstyr, number];
    lag?: string;
    bruk?: Tingen[];
    /** Det du skal gjøre nå, når navnet og tallet ikke sier nok. */
    raad?: (s: Spiller, har: number) => string;
    /** Gjelder det en gammel lagring, holder dette. */
    gammel?: (s: Spiller) => boolean;
};
export type Lonn = {
    mynter: number;
    xp: [Ferdighet, number][];
    ting?: [Tingen, number][];
    /** Oppskrifter mesteren lærer deg. */
    laer?: string[];
    /** Steder du får vite om. De kommer på kartet. */
    steder?: number[];
};
export type Prove = {
    id: string;
    mester: Mester;
    /** Høyst ti ord. */
    tekst: string;
    ikon: string;
    /** Det mesteren sier når du får prøven. Høyst ti ord i hver. */
    sier: string[];
    /** Og når du er ferdig. */
    takk: string;
    krav: Krav[];
    /** Nøkler i `gjort` som må være der først. Se FORST. */
    forst: string[];
    /** Så flink bør du være. Det står i vinduet, men stopper ingen. */
    niva?: [Ferdighet, number];
    lonn: Lonn;
};

/* ---------- kravene ---------- */
/** Har gjort noe, uansett når. */
const har = (navn: string, ikon: string, hva: string, n = 1, sted?: Provested): Krav => ({
    navn,
    ikon,
    n,
    naa: (s) => teller(s, hva),
    sted,
});
/** Må gjøres etter at prøven er gitt. */
const naa = (navn: string, ikon: string, hva: string, n: number, sted?: Provested): Krav => ({
    ...har(navn, ikon, hva, n, sted),
    fra: true,
});
/** Har utstyr som er minst så godt. Den som har noe bedre, skal ikke gå baklengs. */
const paa = (navn: string, del: keyof Utstyr, trinn: number, sted?: Provested): Krav => ({
    navn,
    ikon: `${del}${trinn}`,
    n: 1,
    naa: (s) => (s.utstyr[del] >= trinn ? 1 : 0),
    paa: [del, trinn],
    sted,
});
const eldre = (k: Krav, gammel: (s: Spiller) => boolean): Krav => ({ ...k, gammel });
/** Mesteren er ute og trenger deg. Alt du gjør der, står i jobbene.ts. */
const jobb = (id: string, navn: string, ikon: string): Krav => ({
    navn,
    ikon,
    n: 1,
    naa: (s) => +jobbFerdig(s, jobben(id)!),
    sted: `jobb:${id}`,
    raad: (s) => raadet(s, id),
});
/** Jobben, og det du lager mens du holder på. Den som alt har det, slipper å lage det på nytt. */
const medJobb = (id: string, navn: string, ikon: string, ...l: Krav[]): Krav[] => [
    eldre(jobb(id, navn, ikon), (s) => l.every((k) => k.naa(s) >= k.n)),
    ...l,
];
/** Noe huset ditt må ha. Klossene må henge sammen, så en løs dør på gresset teller ikke. */
const paaHuset = (
    navn: string,
    del: 'vegg' | 'dor' | 'tak',
    n: number,
    tall: (h: Huset) => number,
    raad: (har: number, h: Huset) => string
): Krav => ({
    navn,
    ikon: `kloss:${del}`,
    n,
    naa: (s) => tall(huset(s.teig?.klosser)),
    sted: 'teig',
    raad: (s, har) => raad(har, huset(s.teig?.klosser)),
    // Før var det nok å ha satt ned så mange klosser.
    gammel: (s) => teller(s, `bygd:${del}`) >= n,
});
/** «Prøv krakk, bord og teppe»: det du kan lage nå, og ikke har. */
const prov = (s: Spiller, t: Teig) => {
    const l = KOSETING.filter((k) => kosMangler(t).includes(BYGG[k].navn.toLowerCase()))
        .sort((a, b) => +(BYGG[a].niva > niva(s, 'snekre')) - +(BYGG[b].niva > niva(s, 'snekre')))
        .slice(0, 3)
        .map((k) => BYGG[k].navn.toLowerCase());
    return `Sett inn ${l.join(', ').replace(/, ([^,]*)$/, ' eller $1')}`;
};

/**
 * Et ordentlig oppdrag eller en gård: alt der du hjelper noen. Har du ikke gjort noe av det, er det Rolf på
 * torget som trenger deg. `oppdrag` er småjobbene fra før.
 */
const HJULPET: Krav = {
    navn: 'Hjulpet',
    ikon: 'bygg:banner',
    n: 1,
    naa: (s) =>
        teller(s, 'gard:*') +
        (s.gjort.oppdrag ?? 0) +
        +(krims.trinnet(s) >= krims.TRINN.ferdig) +
        +(brua.trinnet(s) >= brua.TRINN.ferdig) +
        (Object.keys(skog.TRINN) as skog.Skogoppdrag[]).filter(
            (o) => skog.trinnet(s, o) >= skog.TRINN[o].ferdig
        ).length +
        ferdige(s, AASBOKA) +
        ferdige(s, ELVBOKA) +
        ferdige(s, SVARTBOKA) +
        ferdige(s, HUSBOKA),
    sted: 'krims',
    raad: () => 'Hjelp Rolf på torget',
};

type Rad = [
    tekst: string,
    ikon: string,
    sier: string[],
    takk: string,
    krav: Krav[],
    lonn: Lonn,
    mer?: { forst?: string[]; niva?: [Ferdighet, number] },
];
const GLO = [
    'sverdglo',
    'okseglo',
    'hakkeglo',
    'hjelmglo',
    'skjoldglo',
    'klaerglo',
    'bukserglo',
    'skuldreglo',
];
const beste = (s: Spiller) =>
    Math.max(s.utstyr.vaapen, s.utstyr.oks, s.utstyr.hakke, s.utstyr.hjelm, s.utstyr.skjold);
/** Prøvene, i rekkefølge hos hver mester. `jobb` er en hendelse ute i landet, se jobbene.ts. */
// prettier-ignore
const RADER: Record<Mester, Rad[]> = {
    smed: [
        ['Smi ditt første sverd', 'vaapen2',
            ['Klubba di er fin. Men den biter ikke.', 'Hent kobber på knausen utenfor porten.'],
            'Det er et ordentlig sverd. Det kommer til å vare.',
            [paa('Sverd av kobber', 'vaapen', 2, 'smie')],
            { mynter: 15, xp: [['smi', 20], ['grave', 20]] }],
        ['Hakk Embla fri med ei kobberhakke', 'hakke2',
            ['Jeg skal hente malm i Kobbergruva.', 'Møt meg der. Ta med hakka di!'],
            'Du hakket meg fri! Det glemmer jeg aldri.',
            medJobb('smed2', 'Embla er fri', 'hakke2', paa('Kobberhakke', 'hakke', 2, 'natur:kobber')),
            { mynter: 25, xp: [['smi', 60], ['grave', 40]], ting: [['barre', 2]] },
            { niva: ['smi', 3] }],
        ['Røyk ut glosoa i kullmila', 'ild',
            ['Smia er kald. Jeg drar til kullmila i nord.', 'Møt meg der. Det er noe rart med den.'],
            'Hør, nå synger smia igjen!',
            [jobb('smed3', 'Kull til smia', 'ild')],
            { mynter: 60, xp: [['smi', 120]], ting: [['skinn', 2]] },
            { forst: ['prove:krukkemaker1'] }],
        ['Smi hjelm og skjold av kobber', 'hjelm2',
            ['Jeg har satt opp ei smie ute i nord.', 'Møt meg der. Noen kaster stein på den!'],
            'Nå ser du ut som en av vaktene.',
            medJobb('smed4', 'Steinkasterne er jaget', 'hjelm2', paa('Kobberhjelm', 'hjelm', 2, 'benk:smie'), paa('Kobberskjold', 'skjold', 2, 'benk:smie')),
            { mynter: 70, xp: [['smi', 160], ['grave', 120]] },
            { niva: ['smi', 7] }],
        ['Smelt jern i gruva på Passet', 'jern',
            ['Nord for Klokkeheim ligger Passet.', 'Der er det jern i berget. Møt meg der oppe!'],
            'Kjenn så tung den er! Nå viser jeg deg noe.',
            [jobb('smed5', 'Ditt første jern', 'jernbarre')],
            { mynter: 110, xp: [['smi', 180], ['grave', 150]], laer: ['jernbarre'], steder: [8] },
            { forst: ['prove:smed2'], niva: ['grave', 12] }],
        ['Smi et sverd av jern', 'vaapen3',
            ['Jern må ha mye varme og mye ved.', 'Slå hardt, og slå mens det gløder.'],
            'Jeg har ikke smidd et finere selv.',
            [paa('Jernsverd', 'vaapen', 3, 'benk:smie')],
            { mynter: 160, xp: [['smi', 260], ['slaas', 1000]] },
            { niva: ['smi', 18] }],
        ['Smi full drakt av jern', 'klaer3',
            ['Nå kan du jern. Vis meg alt sammen.', 'Hjelm, skjold og brynje.'],
            'Snart kan jeg ikke lære deg mer.',
            [paa('Jernhjelm', 'hjelm', 3, 'benk:smie'), paa('Jernskjold', 'skjold', 3, 'benk:smie'), paa('Jernbrynje', 'klaer', 3, 'benk:smie')],
            { mynter: 300, xp: [['smi', 460], ['grave', 460]], steder: [11] },
            { niva: ['smi', 24] }],
        ['Hold smia i Ildlandet varm', 'varmestein',
            ['Øst for fjellene slutter steinen aldri å gløde.', 'Det står ei smie der. Hjelp meg å tenne den!'],
            'Den blir aldri kald. Nå skal du lære hemmeligheten.',
            [jobb('smed8', 'Smia i Ildlandet', 'varmestein')],
            { mynter: 380, xp: [['smi', 580]], laer: GLO, steder: [12] },
            { niva: ['grave', 24] }],
        ['Smi et våpen som gløder', 'vaapen4',
            ['Varmestein og jern i samme slag.', 'Få har klart det. Jeg klarte det én gang.'],
            'Det lyser opp hele smia!',
            [paa('Glødende sverd', 'vaapen', 4, 'benk:smie')],
            { mynter: 500, xp: [['smi', 700], ['grave', 460]], steder: [17] },
            { niva: ['smi', 27] }],
        ['Smi noe av en stjerne', 'vaapen5',
            ['Bak tåka ligger det stjerner på bakken.', 'Ingen i Klokkeheim har smidd av dem.'],
            'Nå er det du som er mesteren.',
            [{ navn: 'Noe av stjernemalm', ikon: 'stjernemalm', n: 1, naa: (s) => (beste(s) >= 5 || grad(s.utstyr.klaer) >= 5 ? 1 : 0), sted: 'natur:stjernemalm' }],
            { mynter: 1000, xp: [['smi', 1300]] },
            { niva: ['smi', 33] }],
    ],
    snekker: [
        ['Hjelp Tyra ned fra tårnet', 'tau',
            ['Jeg skal opp i klatretårnet utenfor byen.', 'Møt meg der, så lærer du å lage tau!'],
            'Godt tau! Det kan du klatre i når du vil.',
            [jobb('snekker1', 'Tau fra toppen', 'tau')],
            { mynter: 25, xp: [['snekre', 40], ['hogge', 20]], ting: [['skinn', 1]] }],
        ['Rydd veien nordover med kobberøks', 'oks2',
            ['Noen har sperret nordveien med stokker!', 'Smi ei kobberøks hos Embla. Så møtes vi der.'],
            'Hør så fint det synger i øksa!',
            medJobb('snekker2', 'Stokker på veien', 'tre', paa('Kobberøks', 'oks', 2, 'natur:kobber')),
            { mynter: 35, xp: [['hogge', 100]] },
            { forst: ['prove:smed1'], niva: ['smi', 2] }],
        ['Bygg et hus med dør og tak', 'kloss:tak',
            ['Et telt er ikke et hjem.', 'Lag et ordentlig hus på tomta di.'],
            'Der vil jeg gjerne på besøk.',
            [
                paaHuset('Vegger', 'vegg', VEGGER, (h) => h.vegger, (n) => `Vegger ${n} av ${VEGGER}`),
                paaHuset('Dør', 'dor', 1, (h) => h.dor, () => 'Sett inn en dør i huset'),
                paaHuset('Tak', 'tak', TAK, (h) => h.tak, () => 'Legg tak på huset'),
                paaHuset('Ingen hull i vegger og tak', 'vegg', 1, (h) => +h.tett, (_, h) => h.raad),
            ],
            { mynter: 50, xp: [['snekre', 150]], ting: [['skinn', 2]] },
            { forst: ['teig'] }],
        ['Gjør huset koselig med fire ting', 'bygg:peis',
            ['Fire vegger er ikke nok.', 'Hva med et bord, en lykt og et teppe?'],
            'Nå får jeg ikke lyst til å gå hjem.',
            [{ navn: 'Koselige ting', ikon: 'bygg:bord', n: 4, naa: (s) => (s.teig ? kosetingene(s.teig).length : 0), sted: 'teig', raad: (s) => (s.teig ? prov(s, s.teig) : '') }],
            { mynter: 70, xp: [['snekre', 160]], ting: [['tre', 15]] },
            { niva: ['snekre', 4] }],
        ['Fell et tre oppå et troll', 'oks2',
            ['Et troll har tatt tømmerveien i nord.', 'Møt meg der, og ta med øksa!'],
            'Ha! Det skal jeg fortelle på vertshuset.',
            [eldre(jobb('snekker5', 'Trollet på tømmerveien', 'oks2'), (s) => (s.gjort.hogd ?? 0) > 60)],
            { mynter: 80, xp: [['hogge', 210]], ting: [['aate', 2]] },
            { niva: ['hogge', 5] }],
        ['Redd folkene i edderkoppreiret', 'silke',
            ['Jegerne på Skogkanten er borte.', 'Det er edderkopper der. Store. Møt meg der!'],
            'Så sterk! Den bruker vi i brua.',
            [jobb('snekker6', 'Jegerne er fri', 'silke')],
            { mynter: 110, xp: [['snekre', 210]], laer: ['tauSilke'], steder: [3] }],
        ['Bygg i stein, med portbue', 'kloss:steindor',
            ['Tre råtner. Stein blir stående.', 'Vis meg en vegg som varer.'],
            'Den står her når vi er borte.',
            [har('Steinvegger', 'kloss:steinvegg', 'bygd:steinvegg', 10, 'teig'), har('Portbue', 'kloss:steindor', 'bygd:steindor', 1, 'teig')],
            { mynter: 160, xp: [['snekre', 320]], ting: [['stein', 40]] },
            { forst: ['teig'], niva: ['snekre', 7] }],
        ['Bygg ferdig skipet i Havna', 'tegn:baat',
            ['Jeg bygger et skip i Havna. Et stort et.', 'Kom og hjelp meg før uværet kommer!'],
            'En dag seiler det. Med ditt jern i.',
            [jobb('snekker8', 'Skipet er ferdig', 'tegn:baat')],
            { mynter: 360, xp: [['snekre', 580], ['hogge', 280]], steder: [6] },
            { forst: ['prove:smed5'], niva: ['smi', 15] }],
        ['Bygg et tårn med trapp og spir', 'kloss:spir',
            ['Bygg så høyt at du ser Klokkeheim.', 'Trapp opp, og spir på toppen.'],
            'Jeg kan se det helt herfra!',
            [{ navn: 'Trapper', ikon: 'kloss:trapp', n: 4, naa: (s) => teller(s, 'bygd:trapp') + teller(s, 'bygd:steintrapp'), sted: 'teig' }, har('Tårnspir', 'kloss:spir', 'bygd:spir', 1, 'teig')],
            { mynter: 420, xp: [['snekre', 820]], ting: [['tre', 40]] },
            { forst: ['teig'], niva: ['snekre', 12] }],
        ['Bygg en borg som alle ser', 'kloss:murkrone',
            ['Hus kan mange bygge.', 'Nå vil jeg se en borg.'],
            'Jeg har ikke mer å lære deg.',
            [har('Klosser', 'kloss:steinvegg', 'bygd', 200, 'teig'), har('Murkroner', 'kloss:murkrone', 'bygd:murkrone', 16, 'teig')],
            { mynter: 900, xp: [['snekre', 1300]] },
            { forst: ['teig'], niva: ['snekre', 10] }],
    ],
    kokk: [
        ['Lag mat til to slitne vakter', 'stekfisk',
            ['To vakter sitter utslitt nede ved elva.', 'Møt meg der. Ta med fiskestanga!'],
            'Mat er like viktig som sverd. Husk det!',
            [jobb('kokk1', 'Mette vakter', 'stekfisk')],
            { mynter: 20, xp: [['koke', 45], ['fiske', 20]] }],
        ['Kok tre fiskesupper til vaktene', 'fiskesuppe',
            ['Tre vakter står ute i øst uten mat.', 'Møt meg der, så koker vi suppe!'],
            'De slikker bollene! Her, lær en ny rett.',
            [jobb('kokk2', 'Mette vaktposter', 'fiskesuppe')],
            { mynter: 55, xp: [['koke', 90], ['fiske', 60]], laer: ['suppe'] },
            { niva: ['koke', 3] }],
        ['Lag en åker og høst den', 'bygg:aaker',
            ['Hvorfor lete etter urter?', 'La dem vokse rett utenfor døra di.'],
            'Ferske urter! Kjenn så godt det lukter.',
            [har('Urteåker', 'bygg:aaker', 'bygd:aaker', 1, 'teig'), eldre(naa('Høstet', 'urt', 'host', 1, 'teig'), (s) => (s.gjort['bygd:aaker'] ?? 0) > 0)],
            { mynter: 50, xp: [['dyrke', 120]], ting: [['urt', 8]] },
            { forst: ['teig'], niva: ['snekre', 2] }],
        ['Fisk i havet med folk i Havna', 'fisk',
            ['Elvefisk smaker elv. Jeg vil ha hav!', 'Følg veien sørover til Havna.'],
            'Den lukter salt og eventyr.',
            [eldre(jobb('kokk4', 'Fangsten er i land', 'fisk'), (s) => (s.gjort['fisket:kyst'] ?? 0) > 25)],
            { mynter: 95, xp: [['fiske', 200], ['koke', 100]], steder: [6] }],
        ['Kok mat til vaktene midt i kampen', 'suppe',
            ['Vaktleiren i øst blir angrepet hele tida.', 'De må ha mat for å holde ut. Kom!'],
            'Uten deg hadde vi sultet i hjel.',
            [jobb('kokk5', 'Leiren holder stand', 'suppe')],
            { mynter: 130, xp: [['koke', 220]] },
            { forst: ['prove:vaktsjef2'], niva: ['koke', 4] }],
        ['Bygg et iskammer på Isen', 'iskrystall',
            ['Maten min blir dårlig om sommeren.', 'På Isen kan vi bygge et rom som aldri smelter.'],
            'Så kaldt! Nå varer maten i ukevis.',
            [jobb('kokk6', 'Iskammeret står', 'iskrystall')],
            { mynter: 170, xp: [['koke', 320], ['grave', 200]], steder: [10] },
            { forst: ['prove:smed2'], niva: ['grave', 8] }],
        ['Få tre åkre til å gro', 'urt',
            ['Én åker er en hage.', 'Tre åkre er en gård. Bli bonde!'],
            'Hele Klokkeheim kan spise av dette.',
            [{ navn: 'Åkre hjemme', ikon: 'bygg:aaker', n: 3, naa: (s) => s.teig?.bygg.filter((b) => b.t === 'aaker').length ?? 0, sted: 'teig' }, eldre(naa('Høstet', 'urt', 'host', 6, 'teig'), (s) => niva(s, 'dyrke') > 8)],
            { mynter: 180, xp: [['dyrke', 380], ['koke', 260]], ting: [['urt', 20]] },
            { forst: ['teig'] }],
        ['Fang en gullfisk', 'fisk',
            ['Den er gul, og den er lur.', 'Bare de aller flinkeste får den på kroken.'],
            'Den er ekte! Vi slipper den ut igjen.',
            [eldre(naa('Gullfisk', 'fisk', 'gullfisk', 1, 'vann'), (s) => niva(s, 'fiske') > 16)],
            { mynter: 320, xp: [['fiske', 560], ['koke', 380]] },
            { niva: ['fiske', 14] }],
        ['Lag kongens gjestebud', 'gullskaal',
            ['Hele Klokkeheim skal spise sammen!', 'Langbordet står utenfor porten. Kom og hjelp meg!'],
            'Fra i dag kaller alle deg mester.',
            [jobb('kokk9', 'Fest for alle', 'gullskaal')],
            { mynter: 700, xp: [['koke', 1160]] }],
    ],
    krukkemaker: [
        ['Grav leire og brenn krukker', 'krukke',
            ['Jeg har gravd en ovn ved leirtaket.', 'Møt meg der i vest, så brenner vi krukker!'],
            'Så du? De løp som gale!',
            [jobb('krukkemaker1', 'Brente krukker', 'krukke')],
            { mynter: 20, xp: [['brygge', 40], ['grave', 20]], ting: [['urt', 2]] }],
        ['Tenn på to monstre', 'ild',
            ['Fyll krukka med ved. Så blir det ild.', 'Kast den, men ikke på gresset ditt.'],
            'Så du? De løp rett i vannet!',
            [eldre(jobb('krukkemaker1', 'Tusser som brant', 'ild'), (s) => (s.gjort['kast:ild'] ?? 0) > 4)],
            { mynter: 40, xp: [['brygge', 90]], ting: [['krukke', 3]] },
            { forst: ['prove:krukkemaker1'] }],
        ['Lok ulvene bort fra vogna til Leif', 'aate',
            ['Jeg kjører et lass med krukker i vest.', 'Møt meg der. Det er mange ulver nå.'],
            'Lur er bedre enn sterk.',
            [eldre(jobb('krukkemaker3', 'Vogna er reddet', 'aate'), (s) => (s.gjort['kast:aate'] ?? 0) > 2)],
            { mynter: 45, xp: [['brygge', 120]], laer: ['is'], ting: [['iskrystall', 3]] }],
        ['Frys trollet som er for sterkt', 'is',
            ['Det bor et troll i vest. Det er altfor sterkt.', 'Møt meg der. Jeg har en idé!'],
            'Knus! Den lyden blir jeg aldri lei av.',
            [eldre(jobb('krukkemaker4', 'Trollet er knust', 'is'), (s) => (s.gjort['kast:is'] ?? 0) > 2)],
            { mynter: 65, xp: [['brygge', 160]], laer: ['olje'], ting: [['fett', 3]] },
            { niva: ['brygge', 3] }],
        ['Brenn porten til tusseleiren', 'olje',
            ['Tussene har stjålet krukkene mine!', 'De gjemmer seg i sørvest. Møt meg utenfor porten.'],
            'Jeg lukter røyk i flere dager nå!',
            [eldre(jobb('krukkemaker5', 'Tusseleiren er tatt', 'olje'), (s) => (s.gjort['kast:olje'] ?? 0) > 3)],
            { mynter: 95, xp: [['brygge', 200]], ting: [['krukke', 6]] },
            { niva: ['brygge', 5] }],
        ['Hold vakttårnet sammen med Leif', 'ild',
            ['Sigrun mangler folk til vakttårnet i sørøst.', 'Jeg tar vakta. Blir du med?'],
            'Tårnet står! Nå kan tåka bare komme.',
            [jobb('krukkemaker6', 'Vakttårnet står', 'ild')],
            { mynter: 240, xp: [['brygge', 340]] },
            { forst: ['prove:vaktsjef4'], niva: ['brygge', 5] }],
        ['Spreng deg inn til gruvefolkene', 'ild',
            ['Ei gruve i sørvest har rast sammen!', 'Det er folk der inne. Møt meg der, fort!'],
            'Bang! Jeg elsker jobben min.',
            [eldre(jobb('krukkemaker7', 'Gruvefolkene er ute', 'ild'), (s) => niva(s, 'grave') > 14)],
            { mynter: 220, xp: [['brygge', 460], ['grave', 320]], ting: [['krukke', 9]] },
            { niva: ['grave', 6] }],
        ['Brenn krukka som lyser i Tåka', 'varmestein',
            ['Jeg drømmer om ei krukke som lyser.', 'Jeg drar til Sørtåka for å lage den. Finn meg!'],
            'Se! Den lyser. Den er din, mester.',
            [jobb('krukkemaker8', 'Krukka som lyser', 'varmestein')],
            { mynter: 800, xp: [['brygge', 1160]] },
            { forst: ['prove:smed8'], niva: ['grave', 32] }],
    ],
    marked: [
        ['Redd varene til Solveig, og selg dem', 'tegn:mynt',
            ['Jeg drar ut med vogna på sørveien.', 'Møt meg der, så skal du lære å selge!'],
            'Du har teft for dette.',
            [eldre(jobb('marked1', 'Fornøyde kunder', 'tegn:mynt'), (s) => teller(s, 'solgt:*') > 4)],
            { mynter: 20, xp: [['sy', 40]], ting: [['skinn', 1]] }],
        ['Sy ei hette, og følg Solveig hjem', 'hjelm1',
            ['Det uler langs sørveien om kvelden.', 'Møt meg ved vogna. Jeg vil ikke gå alene!'],
            'Hjemme! Og hetta di kler deg.',
            medJobb('marked2', 'Solveig er trygt hjemme', 'hjelm1', paa('Skinnhette', 'hjelm', 1, 'monster')),
            { mynter: 30, xp: [['sy', 80]], ting: [['skinn', 3]] },
            { niva: ['sy', 2] }],
        ['Hjelp noen som trenger deg', 'bygg:banner',
            ['Noen der ute har det vanskelig nå.', 'Hjelper du folk, husker de deg.'],
            'Folk snakker om deg allerede.',
            [HJULPET],
            { mynter: 40, xp: [['sy', 120]], ting: [['skinn', 2]] },
            { forst: ['sovet'] }],
        ['Sy en sekk av skinn', 'sekk2',
            ['Jeg har funnet sporet etter tyvene.', 'Det går nordøstover. Møt meg der det slutter!'],
            'Nå får du med deg halve skogen!',
            medJobb('marked4', 'Gjemmestedet er tømt', 'sekk2', paa('Skinnsekk', 'sekk', 2, 'monster')),
            { mynter: 60, xp: [['sy', 180]] },
            { niva: ['sy', 4] }],
        ['Følg vogna, og selg ved elva', 'silke',
            ['Ved elva i vest mangler de alt.', 'Jeg drar dit med vogna. Blir du med?'],
            'Slik blir man rik. En tur om gangen.',
            [jobb('marked5', 'Varene er solgt', 'silke')],
            { mynter: 130, xp: [['sy', 260]], ting: [['silke', 4]], steder: [3, 6] }],
        ['Sy den store vandresekken', 'sekk3',
            ['Silke gjør sekken lett og sterk.', 'Da kan du gå i dagevis.'],
            'Den kunne jeg solgt for mye!',
            [paa('Vandresekk', 'sekk', 3, 'benk:arbeidsbenk')],
            { mynter: 200, xp: [['sy', 400]] },
            { niva: ['sy', 9] }],
        ['Selg varer fra fem land', 'tegn:verden',
            ['Skog, kyst, fjell, ild og tåke.', 'Har du noe fra dem alle?'],
            'Fem land! Det har ingen gjort før.',
            [{ navn: 'Land', ikon: 'tegn:verden', n: 5, naa: (s) => ['silke', 'fett', 'jern', 'varmestein', 'stjernemalm'].filter((t) => s.gjort[`solgt:${t}`]).length, sted: 'marked' }],
            { mynter: 500, xp: [['sy', 700]], steder: [11, 14] }],
        ['Sy den største sekken i landet', 'sekk4',
            ['Jeg har hørt om en sekk så stor …', 'Sy den, så er du bedre enn meg.'],
            'Nå må jeg passe meg for deg!',
            [paa('Storsekk', 'sekk', 4, 'benk:arbeidsbenk')],
            { mynter: 900, xp: [['sy', 1000]] },
            { niva: ['sy', 18] }],
    ],
    vaktsjef: [
        ['Ta tilbake pengekassa på enga', 'bygg:kiste',
            ['Tusser stjal pengekassa vår i natt!', 'De løp ut på enga. Jeg blir med deg!'],
            'Alt er her! Klokkeheim takker deg.',
            [eldre(jobb('vaktsjef1', 'Pengekassa', 'bygg:kiste'), (s) => !!s.gjort.tyver)],
            { mynter: 35, xp: [['slaas', 100]], ting: [['stek', 2]] }],
        ['Tøm en leir', 'bygg:kiste',
            ['Noe har slått leir ute i landet.', 'Slå alle som holder til der.'],
            'Bra. Nå er det trygt å gå forbi.',
            [eldre(naa('Leir', 'bygg:kiste', 'leir', 1, 'monster'), (s) => !!s.gjort.leir)],
            { mynter: 45, xp: [['slaas', 400]], ting: [['ild', 2]] },
            { forst: ['prove:smed1'] }],
        ['Jag tussene bort fra Solbakken', 'bygg:hus',
            ['Tussene har tatt en gård i øst.', 'Folkene bor i telt. Hjelp dem hjem.'],
            'De har alt tent lys i vinduene.',
            [har('Gård', 'bygg:hus', 'gard:*', 1, 'gard')],
            { mynter: 70, xp: [['slaas', 900]], ting: [['suppe', 2]] },
            { forst: ['sovet'] }],
        ['Kom deg til bålet i Dalgrotta', 'iskrystall',
            ['Alt det vonde kommer fra Dalgrotta.', 'Finn bålet i rom seks. Der er du trygg.'],
            'Du kom helt ned til bålet. Det gjør ikke alle.',
            [paa('Kobberhjelm', 'hjelm', 2, 'benk:smie'), har('Rom', 'iskrystall', 'rom', 6, 'grotte')],
            { mynter: 90, xp: [['slaas', 2000]], ting: [['ild', 3], ['suppe', 2]] },
            { forst: ['prove:vaktsjef3'] }],
        ['Slå Haugkallen', 'bygg:hode',
            ['Han sitter innerst i Dalgrotta.', 'Han er stor. Du må være lur.'],
            'Hele Klokkeheim skal høre om dette!',
            [har('Haugkallen', 'bygg:hode', 'kjempe:dal', 1, 'grotte')],
            { mynter: 180, xp: [['slaas', 4000]] }],
        ['Tøm tre hemmelige huler', 'tegn:hule',
            ['Det finnes flere huler enn på kartet.', 'Spør Marit. Hun hører alt.'],
            'Tre færre steder å gjemme seg.',
            [eldre({ ...har('Huler', 'tegn:hule', 'kiste:*', 3, 'hule'), raad: (s) => (s.gjort.rykter ? 'Let etter åpningen til en gjemt hule' : '') }, (s) => teller(s, 'hule:*') > 3)],
            { mynter: 220, xp: [['slaas', 8000]], ting: [['olje', 3]] }],
        ['Jag monstrene bort fra en vei', 'bygg:banner',
            ['De slår leir ved veiene våre, én etter én.', 'Se på kartet. Velg en leir, og jag dem bort.'],
            'Nå tør folk å gå på veien igjen.',
            [eldre(naa('Sted', 'bygg:banner', 'befridd', 1, 'leir'), (s) => (s.gjort.tattsted ?? 0) > 1)],
            { mynter: 300, xp: [['slaas', 16000]] }],
        ['Slå Rimkallen under Isen', 'is',
            ['Lengst nord er det en hall av is.', 'Han som bor der, fryser alt han ser.'],
            'Jeg fryser bare av å høre om det.',
            [har('Rimkallen', 'is', 'kjempe:ishall', 1, 'sted:10')],
            { mynter: 500, xp: [['slaas', 60000]], steder: [10] },
            { forst: ['kjempe:dal'] }],
        ['Slå Glokallen ved Krateret', 'varmestein',
            ['Den siste kjempa bor i ilden.', 'Ingen har kommet tilbake fra ham.'],
            'Vaktene står rett når du går forbi.',
            [har('Glokallen', 'varmestein', 'kjempe:glo', 1, 'sted:12')],
            { mynter: 1000, xp: [['slaas', 130000]], steder: [12] }],
    ],
};
export const PROVER: Prove[] = MESTRENE.flatMap((mester) =>
    RADER[mester].map(([tekst, ikon, sier, takk, krav, lonn, mer], i) => ({
        id: `${mester}${i + 1}`,
        mester,
        tekst,
        ikon,
        sier,
        takk,
        krav,
        lonn,
        forst: mer?.forst ?? [],
        niva: mer?.niva,
    }))
);
export const rekka = (m: Mester) => PROVER.filter((p) => p.mester === m);
export const proven = (id: string) => PROVER.find((p) => p.id === id);

/* ---------- hvor du er ---------- */
export const klart = (s: Pick<Spiller, 'gjort'>, p: Prove) => !!s.gjort[`prove:${p.id}`];
/** Den mesteren vil at du skal gjøre nå, eller null når rekka er ferdig. */
export const provaHos = (s: Spiller, m: Mester) => rekka(m).find((p) => !klart(s, p)) ?? null;
/** Det som må til før en prøve kan begynne, når det ikke er en annen prøve. */
const FORST: Record<string, string> = {
    teig: 'Skaff deg en tomt først',
    sovet: 'Kom tilbake i morgen',
    'kjempe:dal': 'Slå Haugkallen først',
};
/** Hvorfor du må vente med prøven, eller tom tekst. */
export const venterPaa = (s: Spiller, p: Prove) => {
    const q = p.forst.find((k) => !s.gjort[k]);
    if (!q) return '';
    const f = q.startsWith('prove:') && proven(q.slice(6));
    return f ? `${MESTER[f.mester].navn} må hjelpe deg først` : FORST[q];
};
/** Mesteren som må hjelpe deg først. Da peker pila dit. */
export const hjelperen = (s: Spiller, p: Prove): Mester | null => {
    const q = p.forst.find((k) => !s.gjort[k]);
    return (q?.startsWith('prove:') && proven(q.slice(6))?.mester) || null;
};
const startnokkel = (p: Prove, i: number) => `pf:${p.id}:${i}`;
export const moett = (s: Spiller, m: Mester) => !!s.gjort[`mott:${m}`];
/** Du har fått prøven, og det du gjør, teller. */
export const igang = (s: Spiller, p: Prove) =>
    moett(s, p.mester) && !klart(s, p) && !venterPaa(s, p);
/** Hvor langt du er kommet med hvert krav. */
export const framgang = (s: Spiller, p: Prove) =>
    p.krav.map((k, i) => {
        const n = k.naa(s),
            fra = k.fra ? (s.gjort[startnokkel(p, i)] ?? n) : 0;
        return Math.max(0, Math.min(k.n, n - fra));
    });
/** Alt er gjort. Nå kan du gå til mesteren. */
export const kanLeveres = (s: Spiller, p: Prove) =>
    igang(s, p) && framgang(s, p).every((n, i) => n >= p.krav[i].n);
/** Det første kravet som ikke er oppfylt. Det er det pila viser. */
export const mangler = (s: Spiller, p: Prove): Krav | null => {
    const f = framgang(s, p);
    return p.krav.find((k, i) => f[i] < k.n) ?? null;
};
/** Du møter mesteren, eller får en ny prøve. Fra nå av teller det du gjør. Svarer ja hvis noe er nytt. */
export const begynn = (s: Spiller, m: Mester) => {
    const p = moett(s, m) ? provaHos(s, m) : null;
    if (!p || venterPaa(s, p)) return false;
    let nytt = false;
    // Nevner mesteren et sted, er det på kartet fra nå av.
    for (const q of STED)
        if (q.i && [p.tekst, ...p.sier].some((l) => l.includes(q.navn)))
            s.gjort[`hort:${q.i}`] ??= 1;
    p.krav.forEach((k, i) => {
        const q = startnokkel(p, i);
        if (!k.fra || s.gjort[q] !== undefined) return;
        s.gjort[q] = k.naa(s);
        nytt = true;
    });
    return nytt;
};
/** Mesteren har bedt deg om dette. */
export const hort = (s: Pick<Spiller, 'gjort'>, p: Prove) => !!s.gjort[`sett:${p.id}`];
/** Merket over hodet: noe nytt å høre om. */
export const merketHos = (s: Spiller, m: Mester): 'ny' | null => {
    const p = provaHos(s, m);
    if (!p) return null;
    if (kanLeveres(s, p) || venterPaa(s, p) || s.gjort[`sett:${p.id}`]) return null;
    // Den første dagen roper bare én mester om gangen, ellers vet du ikke hvor du skal begynne.
    // Den du selv har valgt å følge, får alltid si fra. Og er det ingen nye igjen, får de du kjenner det.
    if (nykommer(s) && (s.gjort.prove ?? 0) < 3 && MESTRENE[(s.gjort.folger ?? 0) - 1] !== m) {
        const neste = s.gjort['prove:smed1'] ? nyMester(s) : 'smed';
        if (neste && m !== neste) return null;
    }
    return 'ny';
};
/** Mesterkappa du får når hele rekka er ferdig. */
export const FERDIGMERKE = (m: Mester) => `mester:${m}`;

/* ---------- å bli ferdig ---------- */
const slettStart = (s: Spiller, p: Prove) =>
    p.krav.forEach((_, i) => delete s.gjort[startnokkel(p, i)]);
const merk = (s: Spiller, p: Prove) => {
    s.gjort[`prove:${p.id}`] = 1;
    gjor(s, 'prove');
    delete s.gjort[`sett:${p.id}`];
    // Valgte du å få vist vei til det første oppdraget, gjelder ikke valget det neste. Da går runden videre.
    if (nummeret(p) === 0 && MESTRENE[(s.gjort.folger ?? 0) - 1] === p.mester)
        delete s.gjort.folger;
    slettStart(s, p);
    for (const i of p.lonn.steder ?? []) s.gjort[`hort:${i}`] = 1;
    if (!provaHos(s, p.mester)) s.gjort[FERDIGMERKE(p.mester)] = 1;
};
/**
 * Består prøven, og gir trening, oppskrifter og steder. Myntene og tingene deler
 * spillet ut, så de kan fly bort til deg. Svarer med ferdighetene som gikk opp, eller null hvis noe mangler.
 */
export const fullfor = (s: Spiller, p: Prove): [Ferdighet, number][] | null => {
    if (!kanLeveres(s, p)) return null;
    merk(s, p);
    return p.lonn.xp.flatMap(([f, n]): [Ferdighet, number][] => {
        const opp = tren(s, f, n);
        return opp ? [[f, opp]] : [];
    });
};
/** Myntene og tingene du får, rett i lomma. Brukes av testene, som ikke har en verden de kan fly gjennom. */
export const taLonn = (s: Spiller, p: Prove) => {
    s.penger += p.lonn.mynter;
    for (const [t, n] of p.lonn.ting ?? []) legg(s.bank as Sekk, t, legg(s.sekk, t, n));
};
/** Hva noe er verdt i byen, i kobber. */
export const verdt = (l: [Tingen, number][]) => l.reduce((a, [t, n]) => a + TING[t].pris * n, 0);

/* ---------- det mestrene lærer bort ---------- */
/** Oppskriftene en mester må vise deg, og hvem det er. */
export const LAERES: Record<string, Prove> = Object.fromEntries(
    PROVER.flatMap((p) => (p.lonn.laer ?? []).map((id) => [id, p]))
);
/** Hvem som må lære deg dette først, eller null når du kan det. De som spilte før prøvene kom, kan alt. */
export const laeresAv = (s: Spiller, op: Pick<Oppskrift, 'id'>): Mester | null => {
    const p = LAERES[op.id];
    return !p || s.gjort['laert:alt'] || s.gjort[`lagd:${op.id}`] || klart(s, p) ? null : p.mester;
};
/** Et sted langt unna er på kartet når du har vært der eller hørt om det. */
export const hortOm = (s: Spiller, i: number) =>
    !i || !!s.gjort['hort:alt'] || !!s.gjort[`hort:${i}`] || s.steder.includes(i);

/* ---------- hvilken prøve du følger ---------- */
/** Prøvene du holder på med nå, én per mester du har møtt. */
export const mine = (s: Spiller) =>
    MESTRENE.filter((m) => moett(s, m)).flatMap((m) => {
        const p = provaHos(s, m);
        return p && !venterPaa(s, p) ? [p] : [];
    });
/** Tallet i `folger` når du heller vil følge eventyret enn en prøve. */
export const EVENTYRET = 99;
/** Og tallet når det er vingen du vil følge. */
export const VINGEN = 98;
/** Hvor langt du har kommet hos mesteren. */
const nummeret = (p: Prove) => rekka(p.mester).indexOf(p);
/** Målene i historien der du slåss. */
export const KAMPMAAL = ['kast', 'trollhule', 'gard', 'hule', 'rom', 'kjempe'];
/**
 * Kamp og arbeid i byen bytter på å komme først, så du aldri lager ting i en halvtime uten å slåss. Prøvene hos
 * Sigrun og kampene i historien teller som kamp, og prøvene hos de andre mestrene som arbeid.
 */
export const kampensTur = (s: Spiller) => {
    const n = (kamp: boolean) =>
        PROVER.filter((p) => (p.mester === 'vaktsjef') === kamp && klart(s, p)).length;
    return n(true) + +!!s.gjort.kast + +!!s.gjort.trollhule <= n(false);
};
/** Rekkefølgen du møter dem i. Sigrun kommer rett etter Embla, så du får bruke det nye sverdet. */
const MOTER: Mester[] = ['smed', 'vaktsjef', 'snekker', 'kokk', 'krukkemaker', 'marked'];
/**
 * Første runde: pila tar deg innom alle, én etter én, før den viser vei til nummer to hos noen. Svarer med
 * mesteren som står for tur, eller null når du har gjort det første oppdraget hos alle.
 */
export const iRunden = (s: Spiller): Mester | null =>
    MOTER.find((m) => {
        const p = rekka(m)[0];
        return !klart(s, p) && !venterPaa(s, p);
    }) ?? null;
/** Et senere oppdrag mens runden ennå går. Det kan du gjøre om du vil, men spillet sender deg ikke dit. */
export const senere = (s: Spiller, p: Prove) => nummeret(p) > 0 && !!iRunden(s);
/** Den du har valgt. Har du ikke valgt, er det en du kan levere, og ellers den det er tur til. */
export const folger = (s: Spiller): Prove | null => {
    const l = mine(s).filter((p) => !forTidlig(s, p)),
        valgt = MESTRENE[(s.gjort.folger ?? 0) - 1];
    const runde = iRunden(s);
    // I runden er det ingen annen enn den neste. Har du ikke møtt hen, finner du hen først (nyMester).
    if (runde)
        return (
            l.find((p) => p.mester === valgt) ??
            l.find((p) => kanLeveres(s, p)) ??
            l.find((p) => p.mester === runde) ??
            null
        );
    const kamp = l.find((p) => p.mester === 'vaktsjef'),
        arbeid = l.filter((p) => p !== kamp).sort((a, b) => nummeret(a) - nummeret(b))[0];
    return (
        l.find((p) => p.mester === valgt) ??
        l.find((p) => kanLeveres(s, p)) ??
        (kampensTur(s) ? (kamp ?? arbeid) : (arbeid ?? kamp)) ??
        null
    );
};
/**
 * Det nivået du bør ha for å dra dit prøven sender deg: det laveste på basen der tingene finnes. Prøvene som ikke
 * står her, klarer du rundt Byen. Basene står i VERDENSPLAN.md, del 8.
 */
const HENTES_VED: Record<string, number> = {
    snekker6: 3,
    marked6: 3,
    kokk4: 6,
    smed5: 8,
    smed6: 8,
    smed7: 8,
    snekker8: 8,
    kokk6: 10,
    vaktsjef8: 10,
    smed8: 11,
    smed9: 11,
    vaktsjef9: 12,
    krukkemaker8: 16,
    marked7: 16,
    smed10: 16,
};
/** Prøvene i Dalgrotta. Nivåene er de samme som i historien. */
const TRENGER: Record<string, number> = { vaktsjef4: MAALNIVA.hule, vaktsjef5: MAALNIVA.kjempe };
/** Så mange nivåer under det laveste på basen kan du være og likevel klare deg. */
const FOER = 2;
/**
 * Prøven sender deg til et sted som er altfor farlig for deg ennå. Du kan gjøre den likevel, men pila tar deg
 * ikke dit før du er klar, med mindre du har valgt prøven selv.
 */
export const forTidlig = (s: Spiller, p: Prove) => {
    const i = HENTES_VED[p.id];
    return (
        niva(s, 'slaas') < (TRENGER[p.id] ?? (i === undefined ? 0 : BASER[i].fra - FOER)) &&
        !kanLeveres(s, p) &&
        MESTRENE[(s.gjort.folger ?? 0) - 1] !== p.mester
    );
};
export const folg = (s: Spiller, m: Mester) => {
    s.gjort.folger = MESTRENE.indexOf(m) + 1;
};
/** Den første mesteren du ikke har møtt, og som har en prøve til deg. */
export const nyMester = (s: Spiller): Mester | null =>
    MOTER.find((m) => {
        const p = provaHos(s, m);
        return !!p && !moett(s, m) && !venterPaa(s, p);
    }) ?? null;

/** Det er arbeid som står for tur, og hos de du kjenner, er du alt forbi den første prøven. */
export const vilMoete = (s: Spiller) => {
    const l = mine(s).filter((p) => p.mester !== 'vaktsjef' && !forTidlig(s, p));
    return !kampensTur(s) && l.every((p) => nummeret(p) > 0);
};

/** Når du har klart tre prøver, gir Torkel deg landet ditt gratis. */
export const skjotepris = (s: Spiller) => ((s.gjort.prove ?? 0) >= 3 ? 0 : SKJOTEPRIS);

/* ---------- de som spilte før ---------- */
/** Kravet er oppfylt i en gammel lagring, der ingen har talt siden prøven ble gitt. */
const gammeltNok = (s: Spiller, k: Krav) => (k.gammel ? k.gammel(s) : k.naa(s) >= k.n);
/**
 * Den som spilte før prøvene kom, får dem hen alt har klart, uten et ras av feiringer. Alt annet hen kunne, kan
 * hen fortsatt: oppskriftene og stedene på kartet blir ikke tatt bort.
 */
export const godkjennGamle = (s: Spiller) => {
    const g = s.gjort;
    if (g.prover) return;
    g.prover = 1;
    // Embla og du har alt møtt hverandre.
    if (g.mottatt) g['mott:smed'] ??= 1;
    // Er du ikke kommet til byen ennå, møter du mestrene som alle andre.
    if (!g.mottatt && !g.teig && !g['kjempe:dal']) return;
    g['laert:alt'] = g['hort:alt'] = 1;
    for (const p of PROVER)
        if (
            !klart(s, p) &&
            p.forst.every((k) => k.startsWith('prove:') || g[k]) &&
            p.krav.every((k) => gammeltNok(s, k))
        )
            merk(s, p);
    for (const m of MESTRENE) if (rekka(m).some((p) => klart(s, p))) g[`mott:${m}`] ??= 1;
};
/** «Smi nivå 7», når du ikke er der ennå. */
export const nivakravet = (s: Spiller, p: Prove) =>
    p.niva && niva(s, p.niva[0]) < p.niva[1] ? `${FERDIGHET[p.niva[0]]} nivå ${p.niva[1]}` : '';
/** Prøvene som er ferdige i `ny`, og ikke var det i `gammel`. Høyst fire, for flere rekker ingen mellom to lagringer. */
export const nyeProver = (gammel: Pick<Spiller, 'gjort'>, ny: Pick<Spiller, 'gjort'>) =>
    PROVER.filter((p) => klart(ny, p) && !klart(gammel, p)).slice(0, 4);
