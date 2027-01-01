// Jobbene litt lenger ute rundt Klokkeheim: Embla 3 og 4, Tyra 5, Oda 2, 5 og 9, Leif 3 til 7, og Solveig 4 og 5.
// Se jobber.ts for hva hver del betyr.

import type { P } from './fortelling';
import { foran, person, stokk, ta, vakt, ved } from './jobbhjelp';
import type { Jobb } from './jobber';

/* ---------- Embla: gloso i kullmila ---------- */
const MILA: P = { x: 38, z: -200 },
    HULLENE = [0, 1, 2].map((i) =>
        ved(MILA, Math.sin((i * 6.283) / 3) * 4.1, Math.cos((i * 6.283) / 3) * 4.1)
    );
export const embla3: Jobb = {
    id: 'smed3',
    mester: 'smed',
    sted: MILA,
    rydd: [[MILA, 15]],
    lokk: 'Embla står fast ved kullmila',
    steg: [
        { slag: 'moet', hvem: 'smed', r: 13, skal: 'Finn Embla ved kullmila' },
        {
            slag: 'lag',
            hva: 'ild',
            n: 3,
            skal: 'Fyll tre krukker med ild',
            si: [
                ['smed', 'Smia trenger kull. Men hør! Noe grynter der inne.', 'peke'],
                ['smed', 'Ei gloso har flyttet inn. Vi røyker den ut!', 'prate'],
                ['smed', 'Leif sendte krukker. Ved har jeg nok av.', 'peke'],
            ],
        },
        {
            slag: 'gjor',
            p: HULLENE,
            r: 2.9,
            knapp: 'Kast ild inn i hullet',
            tid: 0.5,
            figur: 'baere',
            bruk: [['ild', 1]],
            smell: true,
            ov: ['brygge', 10],
            skal: 'Kast ild i hullene i mila',
            ikon: 'ild',
            si: [['smed', 'Tre hull, tre krukker. Så må den ut!', 'juble']],
        },
        {
            slag: 'kamp',
            kort: 'jmila',
            p: MILA,
            r: 26,
            med: ['smed'],
            skal: 'Slå glosoa sammen med Embla',
            raad: 'Spring til siden når den stormer',
            faa: [['skinn', 2]],
            si: [
                ['smed', 'Der kommer den! Ikke stå foran den!', 'peke'],
                ['smed', 'Den har visst fått venner også.', 'peke'],
            ],
            rop: [
                ['smed', 'Ta den når den har stormet forbi!'],
                ['smed', 'Det er mitt kull!'],
            ],
        },
        {
            slag: 'gjor',
            p: [HULLENE[0]],
            r: 3,
            knapp: 'Ta ut kullet',
            tid: 1.4,
            figur: 'baere',
            faa: [['kobbermalm', 3]],
            skal: 'Ta ut kull til smia',
            ikon: 'ild',
            si: [['smed', 'Mila er vår igjen. Kjenn så varmt kullet er!', 'juble']],
        },
    ],
    folk: {
        smed: {
            rolle: 'smed',
            sted: [[0, ved(MILA, -7.4, 5.6)]],
            figur: [[0, 1, 'vinke']],
            mot: MILA,
            holder: 'hammer',
        },
    },
    ting: [
        { m: 'kullmile', p: MILA, hinder: 3.3 },
        { m: 'pakkebenk', p: ved(MILA, 7.6, 7), r: -2.3, hinder: 1 },
        { m: 'vedstabel', p: ved(MILA, 1.2, 10.5), r: 0.1, hinder: 1.2 },
        { m: 'krukkerad', p: ved(MILA, -4.8, 9.2), r: 0.4, hinder: 0.7 },
        { m: 'bergkant3', p: ved(MILA, -11, -5), hinder: 3, hoyde: 3.6 },
    ],
    kilder: [
        ta('krukke', 3, '', 'Ta tre krukker', [ved(MILA, -4.8, 9.2)]),
        ta('tre', 3, '', 'Ta ved fra stabelen', [ved(MILA, 1.2, 10.5)]),
    ],
    benker: [{ benk: 'arbeidsbenk', p: ved(MILA, 7.6, 7), r: 2.4 }],
    baal: [0, 1, 2].map((i) => ({ ...HULLENE[i], h: 0.5, s: 0.8, fra: 3, til: 4 })),
};

/* ---------- Embla: steinkasterne ---------- */
const FELTSMIA: P = { x: 150, z: -256 },
    KANTEN = ved(FELTSMIA, -11, -7);
export const embla4: Jobb = {
    id: 'smed4',
    mester: 'smed',
    sted: FELTSMIA,
    rydd: [[FELTSMIA, 16]],
    lokk: 'Det regner stein over Embla',
    steg: [
        { slag: 'moet', hvem: 'smed', r: 13, skal: 'Finn Embla ved feltsmia' },
        {
            slag: 'kamp',
            kort: 'jstein',
            p: FELTSMIA,
            r: 26,
            skal: 'Slå dem som kaster stein',
            raad: 'Løp helt inntil dem som kaster',
            si: [
                ['smed', 'Dukk! De kaster stein på smia mi!', 'peke'],
                ['smed', 'Kan du ta dem? Jeg må redde ilden!', 'peke'],
            ],
            rop: [
                ['smed', 'Au! Den traff ambolten!'],
                ['smed', 'Spring i sikksakk!'],
            ],
        },
        {
            slag: 'lag',
            hva: ['hjelm', 2],
            skal: 'Smi en kobberhjelm',
            si: [
                ['smed', 'De kommer tilbake. Med større stein.', 'prate'],
                ['smed', 'Smi en hjelm, før noen blir truffet!', 'peke'],
            ],
        },
        {
            slag: 'lag',
            hva: ['skjold', 2],
            skal: 'Smi et kobberskjold',
            si: [['smed', 'Den passer! Og så noe å holde foran deg.', 'juble']],
        },
        {
            slag: 'kamp',
            kort: 'jstein2',
            p: FELTSMIA,
            r: 26,
            med: ['smed'],
            skal: 'Stå imot steinene med skjoldet',
            raad: 'Hold opp skjoldet når de kaster',
            si: [['smed', 'Her kommer de! Opp med skjoldet!', 'peke']],
            rop: [
                ['smed', 'Hør så fint det klinger!'],
                ['smed', 'Skjoldet holder. Gå på!'],
            ],
        },
        {
            slag: 'opp',
            p: KANTEN,
            y: 3.6,
            r: 2.9,
            skal: 'Klatre opp til steinlageret deres',
            si: [['smed', 'De har lagret stein der oppe. Klatre opp!', 'peke']],
        },
        {
            slag: 'gjor',
            p: [
                { ...ved(KANTEN, 1.5, 1), y: 3.6 },
                { ...ved(KANTEN, -1.5, 0.9), y: 3.6 },
                { ...ved(KANTEN, 0, -1.6), y: 3.6 },
            ],
            r: 1.9,
            knapp: 'Velt steinen utfor',
            tid: 0.9,
            figur: 'baere',
            faa: [['stein', 6]],
            skal: 'Velt steinene utfor kanten',
            ikon: 'stein',
        },
        {
            slag: 'kamp',
            kort: 'jstein3',
            p: FELTSMIA,
            r: 26,
            med: ['smed'],
            skal: 'Slå steinkasterne en siste gang',
            si: [['smed', 'Nå har de ingen stein igjen. Kom!', 'juble']],
            rop: [
                ['smed', 'Nå må de slåss som folk!'],
                ['smed', 'Den med skjoldet er sjefen!'],
            ],
        },
    ],
    folk: {
        smed: {
            rolle: 'smed',
            sted: [[0, ved(FELTSMIA, 1.6, 3.4)]],
            mot: FELTSMIA,
            holder: 'hammer',
        },
    },
    ting: [
        { m: 'smie', p: ved(FELTSMIA, 5, 0.6), r: -1.7, hinder: 1.1 },
        { m: 'ovn', p: ved(FELTSMIA, 4.4, 6.2), r: -2.3, hinder: 1.2 },
        { m: 'vedstabel', p: ved(FELTSMIA, -0.6, 9), r: 0.1, hinder: 1.2 },
        { m: 'skinnrull', p: ved(FELTSMIA, -4.4, 6.4), r: 0.8, hinder: 0.6 },
        { m: 'bergkant3', p: KANTEN, hinder: 3, hoyde: 3.6 },
        { m: 'blokk', p: ved(KANTEN, 1.5, 1), r: 1, y: 3.6, s: 0.6, bit: [6, 0] },
        { m: 'blokk', p: ved(KANTEN, -1.5, 0.9), r: 3, y: 3.6, s: 0.55, bit: [6, 1] },
        { m: 'blokk', p: ved(KANTEN, 0, -1.6), r: 5, y: 3.6, s: 0.62, bit: [6, 2] },
    ],
    kilder: [
        {
            ting: 'kobbermalm',
            n: 5,
            m: 'malmhaug',
            knapp: 'Hakk ut kobber',
            lyd: 'stein',
            ov: ['grave', 12],
            p: [ved(FELTSMIA, 10, 4), ved(FELTSMIA, 10.6, -2.6), ved(FELTSMIA, 7.4, -7.4)],
        },
        ta('tre', 10, '', 'Ta ved fra stabelen', [ved(FELTSMIA, -0.6, 9)]),
        ta('skinn', 1, '', 'Ta et skinn', [ved(FELTSMIA, -4.4, 6.4)]),
    ],
    benker: [
        { benk: 'smie', p: ved(FELTSMIA, 5, 0.6), r: 2.3 },
        { benk: 'ovn', p: ved(FELTSMIA, 4.4, 6.2), r: 2.3 },
    ],
};

/* ---------- Tyra: trollet på tømmerveien ---------- */
const HOGSTEN: P = { x: -46, z: -312 };
export const tyra5: Jobb = {
    id: 'snekker5',
    mester: 'snekker',
    sted: HOGSTEN,
    rydd: [[HOGSTEN, 6]],
    lokk: 'Et troll står på tømmerveien',
    steg: [
        { slag: 'moet', hvem: 'snekker', r: 12, skal: 'Finn Tyra på tømmerveien' },
        {
            slag: 'kamp',
            kort: 'jtomme',
            p: HOGSTEN,
            r: 26,
            krever: { teller: 'felt:dyr', n: 1, tips: 'Et til! Hogg et tre ned i hodet på det!' },
            skal: 'Fell et tre oppå trollet',
            raad: 'Lok trollet til et tre, og hogg',
            ikon: 'oks2',
            faa: [['tre', 8]],
            si: [
                ['snekker', 'Sverd biter dårlig på det der.', 'peke'],
                ['snekker', 'Men et tre! Lok det dit, og hogg!', 'peke'],
            ],
            rop: [
                ['snekker', 'Hogg fra andre siden av treet!'],
                ['snekker', 'Et stort tre slår hardest!'],
                ['snekker', 'Opp på steinen hvis det blir for farlig!'],
            ],
        },
        {
            slag: 'gjor',
            p: [ved(HOGSTEN, 3.5, 5), ved(HOGSTEN, 4, 0.4), ved(HOGSTEN, 3.4, -4.2)],
            r: 3,
            knapp: 'Hogg stokken',
            tid: 1.5,
            figur: 'smi',
            med: ['oks', 1],
            faa: [['tre', 6]],
            ov: ['hogge', 16],
            skal: 'Hogg opp stokkene trollet la der',
            ikon: 'oks2',
            si: [['snekker', 'Ha! Rett i skallen! Nå rydder vi veien.', 'juble']],
        },
        {
            slag: 'kamp',
            kort: 'jtomme2',
            p: HOGSTEN,
            r: 26,
            med: ['snekker'],
            skal: 'Slå vennene til trollet',
            si: [['snekker', 'Det der hørte noen. Se opp!', 'peke']],
            rop: [
                ['snekker', 'Flere trær, flere troll!'],
                ['snekker', 'Dette er min vei!'],
            ],
        },
    ],
    folk: {
        snekker: {
            rolle: 'snekker',
            sted: [[0, ved(HOGSTEN, 7, 8)]],
            figur: [[0, 1, 'vinke']],
            mot: HOGSTEN,
            holder: 'oks',
        },
    },
    ting: [
        ...stokk(ved(HOGSTEN, 3.5, 5), 0.3, { bit: [2, 0] }),
        ...stokk(ved(HOGSTEN, 4, 0.4), -0.2, { bit: [2, 1] }),
        ...stokk(ved(HOGSTEN, 3.4, -4.2), 0.15, { bit: [2, 2] }),
        { m: 'bergkant3', p: ved(HOGSTEN, -8, 3), hinder: 3, hoyde: 3.6 },
    ],
};

/* ---------- Oda: suppe til vaktpostene ---------- */
const POSTEN: P = { x: 234, z: 136 },
    P1 = ved(POSTEN, 22, -20),
    P2 = ved(POSTEN, -22, -20),
    P3 = ved(POSTEN, -12, 27);
export const oda2: Jobb = {
    id: 'kokk2',
    mester: 'kokk',
    sted: POSTEN,
    rydd: [
        [POSTEN, 10],
        [P1, 5],
        [P2, 6],
        [P3, 5],
    ],
    lokk: 'Det lukter suppe i øst',
    steg: [
        { slag: 'moet', hvem: 'kokk', r: 12, skal: 'Finn Oda ved feltgryta' },
        {
            slag: 'lag',
            hva: 'fiskesuppe',
            n: 3,
            skal: 'Kok tre fiskesupper i gryta',
            si: [
                ['kokk', 'Tre vakter har stått her siden i går.', 'prate'],
                ['kokk', 'De har ikke spist. Hjelp meg å koke!', 'peke'],
            ],
        },
        {
            slag: 'gjor',
            p: [P1],
            r: 2.9,
            knapp: 'Gi bort suppa',
            tid: 0.6,
            figur: 'baere',
            bruk: [['fiskesuppe', 1]],
            ov: ['koke', 8],
            skal: 'Gi suppe til den første vakta',
            ikon: 'fiskesuppe',
            si: [['kokk', 'Løp mens den er varm! Jeg passer gryta.', 'vinke']],
        },
        {
            slag: 'kamp',
            kort: 'jlukt',
            p: P1,
            r: 30,
            med: ['v1'],
            skal: 'Slå ulvene som luktet suppa',
            si: [
                ['v1', 'Å, varm suppe! Takk!', 'juble'],
                ['v1', 'Men … ulvene lukter den også!', 'peke'],
            ],
            rop: [['v1', 'De får ikke et eneste drypp!']],
        },
        {
            slag: 'gjor',
            p: [{ ...P2, y: 3.6 }],
            r: 2.9,
            knapp: 'Gi bort suppa',
            tid: 0.6,
            figur: 'baere',
            bruk: [['fiskesuppe', 1]],
            ov: ['koke', 8],
            skal: 'Klatre opp med suppe til vakta',
            ikon: 'fiskesuppe',
            si: [['v1', 'Runa står oppe på steinen. Klatre opp til henne!', 'peke']],
        },
        {
            slag: 'gjor',
            p: [P3],
            r: 2.9,
            knapp: 'Gi bort suppa',
            tid: 0.6,
            figur: 'baere',
            bruk: [['fiskesuppe', 1]],
            ov: ['koke', 8],
            skal: 'Gi suppe til den siste vakta',
            ikon: 'fiskesuppe',
            si: [
                ['v2', 'Så godt! Jeg ser Aslak herfra.', 'juble'],
                ['v2', 'Skynd deg! Det er ulver rundt ham!', 'peke'],
            ],
        },
        {
            slag: 'kamp',
            kort: 'jlukt2',
            p: P3,
            r: 30,
            med: ['v3', 'kokk'],
            skal: 'Slå hele ulveflokken',
            si: [
                ['v3', 'Nå har jeg krefter igjen. Kom an!', 'juble'],
                ['kokk', 'Ingen rører maten min!', null],
            ],
            rop: [
                ['v3', 'Der er lederen deres!'],
                ['kokk', 'Jeg har ei tung sleiv!'],
            ],
        },
    ],
    folk: {
        kokk: {
            rolle: 'kokk',
            sted: [
                [0, ved(POSTEN, 1.9, 1.2)],
                [6, ved(P3, 3, -2.4)],
            ],
            figur: [[0, 1, 'vinke']],
            mot: POSTEN,
        },
        v1: vakt('Torgny', 0, { sted: [[0, ved(P1, 0.8, 0.6)]], mot: POSTEN }),
        v2: vakt('Runa', 1, { sted: [[0, { ...ved(P2, 0.9, 0.7), y: 3.6 }]], mot: POSTEN }),
        v3: vakt('Aslak', 2, { sted: [[0, ved(P3, 0.8, 0.6)]], mot: POSTEN }),
    },
    ting: [
        { m: 'feltgryte', p: POSTEN, hinder: 0.9 },
        { m: 'kasse', p: ved(POSTEN, -4, 2), r: 0.5, hinder: 0.6 },
        { m: 'kasse', p: ved(POSTEN, 4.4, -2.6), r: -0.4, hinder: 0.6 },
        { m: 'bergkant3', p: P2, hinder: 3, hoyde: 3.6 },
        { m: 'flagg', p: ved(P1, -2, 1), r: 0.5 },
        { m: 'flagg', p: ved(P3, 2, -1), r: 2 },
    ],
    kilder: [
        ta('fisk', 6, 'ting:fisk', 'Ta fisk fra kassa', [ved(POSTEN, -4, 2, 0.66)]),
        ta('urt', 3, 'ting:urt', 'Ta urter fra kassa', [ved(POSTEN, 4.4, -2.6, 0.66)]),
    ],
    benker: [{ benk: 'gryte', p: POSTEN, r: 2.6 }],
    baal: [{ ...POSTEN, h: 0.1, s: 0.6 }],
};

/* ---------- Oda: mat midt i kampen ---------- */
const LEIREN: P = { x: 374, z: -32 };
export const oda5: Jobb = {
    id: 'kokk5',
    mester: 'kokk',
    sted: LEIREN,
    rydd: [[LEIREN, 16]],
    lokk: 'Vaktleiren i øst er omringet',
    steg: [
        { slag: 'moet', hvem: 'kokk', r: 15, skal: 'Kom deg til vaktleiren i øst' },
        {
            slag: 'kamp',
            kort: 'jleir',
            p: LEIREN,
            r: 26,
            med: ['v1', 'v2'],
            skal: 'Slå det første angrepet',
            faa: [['kjott', 4]],
            si: [
                ['kokk', 'Endelig! De angriper hele tida!', 'vinke'],
                ['kokk', 'Hjelp vaktene, så passer jeg gryta!', 'peke'],
            ],
            rop: [
                ['v1', 'Jeg er så … sulten …'],
                ['v2', 'Hold dem unna gryta!'],
            ],
        },
        {
            slag: 'lag',
            hva: 'stek',
            n: 2,
            skal: 'Stek to kjøttstykker i gryta',
            si: [['kokk', 'Fort! Stek noe før de kommer igjen!', 'peke']],
        },
        {
            slag: 'gjor',
            p: [ved(LEIREN, -5, 3), ved(LEIREN, 5.4, 2.6)],
            r: 2.9,
            knapp: 'Gi bort maten',
            tid: 0.5,
            figur: 'baere',
            bruk: [['stek', 1]],
            ov: ['koke', 8],
            skal: 'Gi mat til de to vaktene',
            ikon: 'stek',
        },
        {
            slag: 'kamp',
            kort: 'jleir2',
            p: LEIREN,
            r: 26,
            med: ['v1', 'v2'],
            skal: 'Slå det andre angrepet',
            si: [
                ['v1', 'Mm! Nå kjenner jeg armene mine igjen.', 'juble'],
                ['v2', 'Her kommer de! Bak telta!', 'peke'],
            ],
            rop: [
                ['v1', 'For Oda!'],
                ['v2', 'Jeg tar de til venstre!'],
            ],
        },
        {
            slag: 'lag',
            hva: 'suppe',
            n: 2,
            skal: 'Kok to gryter suppe',
            si: [['kokk', 'Det siste blir det verste. Kok suppe!', 'peke']],
        },
        {
            slag: 'gjor',
            p: [ved(LEIREN, -5, 3), ved(LEIREN, 5.4, 2.6)],
            r: 2.9,
            knapp: 'Gi bort suppa',
            tid: 0.5,
            figur: 'baere',
            bruk: [['suppe', 1]],
            ov: ['koke', 10],
            skal: 'Gi suppe til vaktene',
            ikon: 'suppe',
        },
        {
            slag: 'kamp',
            kort: 'jleir3',
            p: LEIREN,
            r: 26,
            med: ['v1', 'v2'],
            skal: 'Slå det siste angrepet',
            si: [
                ['v2', 'Jeg har aldri vært så sterk! Kom!', 'juble'],
                ['v1', 'Se opp! De har med et troll!', 'peke'],
            ],
            rop: [
                ['kokk', 'Mat er like viktig som sverd!'],
                ['v1', 'Ta trollet fra siden!'],
            ],
        },
    ],
    folk: {
        kokk: { rolle: 'kokk', sted: [[0, ved(LEIREN, 1.9, -1.4)]], mot: LEIREN },
        v1: vakt('Gudrun', 5, { sted: [[0, ved(LEIREN, -5, 3)]], mot: LEIREN }),
        v2: vakt('Sigve', 4, { sted: [[0, ved(LEIREN, 5.4, 2.6)]], mot: LEIREN }),
    },
    ting: [
        { m: 'feltgryte', p: LEIREN, hinder: 0.9 },
        { m: 'telt', p: ved(LEIREN, -9, -6), r: 0.9, hinder: 1.7 },
        { m: 'telt', p: ved(LEIREN, 9, -6.4), r: -0.9, hinder: 1.7 },
        { m: 'telt', p: ved(LEIREN, 0.4, -11), r: 0, hinder: 1.7 },
        { m: 'flagg', p: ved(LEIREN, 3.4, -8) },
        { m: 'kasse', p: ved(LEIREN, -3.8, -3), r: 0.5, hinder: 0.6 },
        { m: 'kasse', p: ved(LEIREN, 3.8, -3.6), r: -0.3, hinder: 0.6 },
        { m: 'bergkant3', p: ved(LEIREN, -12, 7), hinder: 3, hoyde: 3.6 },
    ],
    kilder: [
        ta('kjott', 4, 'ting:kjott', 'Ta kjøtt fra kassa', [ved(LEIREN, -3.8, -3, 0.66)]),
        ta('urt', 4, 'ting:urt', 'Ta urter fra kassa', [ved(LEIREN, 3.8, -3.6, 0.66)]),
    ],
    benker: [{ benk: 'gryte', p: LEIREN, r: 2.6 }],
    baal: [{ ...LEIREN, h: 0.1, s: 0.6 }],
};

/* ---------- Oda: gjestebudet ---------- */
const BORDET: P = { x: 38, z: -92 },
    PLASSER = [-2.8, -1.1, 1.1, 2.8];
/** De du har hjulpet. De kommer når bordet er dekket, og setter seg på benkene. */
const gjest = (navn: string, gjor: string, i: number, kjole: string) => {
    const side = i < 4 ? 1 : -1;
    return person(navn, gjor, i, kjole, {
        sted: [
            [0, null],
            [5, ved(BORDET, PLASSER[i % 4], side * 1.9)],
        ],
        figur: [[5, 9, 'prate']],
        mot: ved(BORDET, PLASSER[i % 4], 0),
    });
};
export const oda9: Jobb = {
    id: 'kokk9',
    mester: 'kokk',
    sted: BORDET,
    rydd: [[BORDET, 15]],
    lokk: 'Oda dekker til fest utenfor porten',
    steg: [
        { slag: 'moet', hvem: 'kokk', r: 13, skal: 'Finn Oda ved langbordet' },
        {
            slag: 'lag',
            hva: 'suppe',
            n: 4,
            skal: 'Kok fire gryter suppe',
            si: [
                ['kokk', 'I dag skal hele Klokkeheim spise sammen!', 'juble'],
                ['kokk', 'Alle du har hjulpet, kommer. Vi begynner med suppa!', 'prate'],
            ],
        },
        {
            slag: 'lag',
            hva: 'fiskesuppe',
            n: 4,
            skal: 'Kok fire fiskesupper',
            si: [['kokk', 'Det lukter himmelsk! Nå fisken.', 'juble']],
        },
        {
            slag: 'gjor',
            p: [
                ...[-2.6, -0.9, 0.9, 2.6].map((x) => ved(BORDET, x, 2)),
                ...[-1.8, 1.8].map((x) => ved(BORDET, x, -2)),
            ],
            r: 1.9,
            knapp: 'Sett fram mat',
            tid: 0.5,
            figur: 'baere',
            ov: ['koke', 12],
            skal: 'Dekk langbordet',
            ikon: 'suppe',
            si: [['kokk', 'Skåler på bordet! De kan komme når som helst.', 'peke']],
        },
        {
            slag: 'kamp',
            kort: 'jfest',
            p: BORDET,
            r: 26,
            med: ['kokk', 'v1'],
            skal: 'Jag dem som vil stjele maten',
            si: [
                ['v1', 'Oda! Det kommer noen som ikke er bedt!', 'peke'],
                ['kokk', 'Ikke i dag! Ut av festen min!', 'peke'],
            ],
            rop: [
                ['kokk', 'Den suppa er til folk!'],
                ['v1', 'Beskytt bordet!'],
            ],
        },
        {
            slag: 'gjor',
            p: [ved(BORDET, 4.9, 0)],
            r: 2.6,
            knapp: 'Løft skåla',
            tid: 1.6,
            figur: 'baere',
            skal: 'Skål med alle du har hjulpet',
            ikon: 'gullskaal',
            si: [
                ['g1', 'Der er du! Du reddet meg fra ulvene!', 'juble'],
                ['g2', 'Uten deg hadde jeg ikke hatt noe hus.', 'vinke'],
                ['kokk', 'Skåla av gull er din i dag. Løft den!', 'juble'],
            ],
        },
    ],
    folk: {
        kokk: {
            rolle: 'kokk',
            sted: [
                [0, ved(BORDET, 6, 5.4)],
                [5, ved(BORDET, 5.8, -1.4)],
            ],
            figur: [[0, 1, 'vinke']],
            mot: BORDET,
        },
        v1: vakt('Torgny', 0, { sted: [[0, ved(BORDET, -8, 3)]], mot: ved(BORDET, -12, 8) }),
        g1: gjest('Ylva', 'Gjest', 1, '#a8553f'),
        g2: gjest('Torvald', 'Gjest', 0, '#7a8f4a'),
        g3: gjest('Brita', 'Gjest', 3, '#8a6aa0'),
        g4: gjest('Kåre', 'Gjest', 2, '#5b6fa8'),
        g5: gjest('Runa', 'Vakt', 5, '#3f6fc4'),
        g6: gjest('Halvard', 'Smed', 4, '#6a5a50'),
        g7: gjest('Signe', 'Gjest', 7, '#c98a3c'),
        g8: gjest('Aslak', 'Vakt', 6, '#3f6fc4'),
    },
    ting: [
        { m: 'langbord', p: BORDET },
        ...[-2.6, 0, 2.6].map((x) => ({ m: '', p: ved(BORDET, x, 0), hinder: 1.3 })),
        ...[-2.6, -0.9, 0.9, 2.6].map((x, i) => ({
            m: 'skaalmat',
            p: ved(BORDET, x, 0.34),
            y: 1.07,
            fra: 4,
            r: i,
        })),
        ...[-1.8, 1.8].map((x, i) => ({
            m: 'skaalmat',
            p: ved(BORDET, x, -0.34),
            y: 1.07,
            fra: 4,
            r: i,
        })),
        { m: 'ting:gullskaal', p: ved(BORDET, 3.1, 0), y: 1.07, fra: 4 },
        { m: 'feltgryte', p: ved(BORDET, 8.4, 6.4), hinder: 0.9 },
        { m: 'kasse', p: ved(BORDET, 11.4, 4.4), r: 0.6, hinder: 0.6 },
        { m: 'kasse', p: ved(BORDET, 11.2, 7), r: -0.2, hinder: 0.6 },
        { m: 'kasse', p: ved(BORDET, 9, 10), r: 1.2, hinder: 0.6 },
        { m: 'flagg', p: ved(BORDET, -5.4, -3) },
        { m: 'flagg', p: ved(BORDET, 5.4, -4.4), r: 0.4 },
    ],
    kilder: [
        ta('kjott', 4, 'ting:kjott', 'Ta kjøtt fra kassa', [ved(BORDET, 11.4, 4.4, 0.66)]),
        ta('urt', 8, 'ting:urt', 'Ta urter fra kassa', [ved(BORDET, 11.2, 7, 0.66)]),
        ta('fisk', 8, 'ting:fisk', 'Ta fisk fra kassa', [ved(BORDET, 9, 10, 0.66)]),
    ],
    benker: [{ benk: 'gryte', p: ved(BORDET, 8.4, 6.4), r: 2.6 }],
    baal: [{ ...ved(BORDET, 8.4, 6.4), h: 0.1, s: 0.6 }],
};

/* ---------- Leif: ulvene ved vogna ---------- */
const LASSET: P = { x: -298, z: 66 };
export const leif3: Jobb = {
    id: 'krukkemaker3',
    mester: 'krukkemaker',
    sted: LASSET,
    rydd: [[LASSET, 13]],
    lokk: 'Ulver har tatt vogna til Leif',
    steg: [
        { slag: 'moet', hvem: 'krukkemaker', r: 11, skal: 'Finn Leif ved vogna' },
        {
            slag: 'lag',
            hva: 'aate',
            n: 2,
            skal: 'Fyll to krukker med kjøtt',
            si: [
                ['krukkemaker', 'Hysj! Ulvene har lagt seg rundt vogna mi.', 'peke'],
                ['krukkemaker', 'Kjøtt i krukka, så glemmer de oss helt.', 'prate'],
            ],
        },
        {
            slag: 'kamp',
            kort: 'jaate',
            p: LASSET,
            r: 24,
            krever: {
                teller: 'lurt',
                n: 1,
                gir: ['aate'],
                tips: 'Kast åte først! Så slår du mens de spiser.',
            },
            skal: 'Kast åte til ulvene, og slå',
            raad: 'Kast åte, og slå mens de spiser',
            ikon: 'aate',
            si: [['krukkemaker', 'Kast krukka dit du vil ha dem!', 'peke']],
            rop: [
                ['krukkemaker', 'Se, de ser ikke på deg engang!'],
                ['krukkemaker', 'Lur er bedre enn sterk!'],
            ],
        },
        {
            slag: 'gjor',
            p: [ved(LASSET, 3.4, 2), ved(LASSET, -3, 3.4), ved(LASSET, -2, -3.6)],
            r: 2.6,
            knapp: 'Løft kassa på vogna',
            tid: 1,
            figur: 'baere',
            faa: [['krukke', 2]],
            skal: 'Løft kassene opp på vogna',
            ikon: 'krukke',
            si: [['krukkemaker', 'Krukkene er hele! Hjelp meg å laste.', 'juble']],
        },
        {
            slag: 'kamp',
            kort: 'jaate2',
            p: LASSET,
            r: 24,
            med: ['krukkemaker'],
            skal: 'Slå resten av flokken',
            si: [['krukkemaker', 'Å nei. De er ferdige med å spise.', 'peke']],
            rop: [['krukkemaker', 'Den store er sjefen!']],
        },
    ],
    folk: {
        krukkemaker: {
            rolle: 'krukkemaker',
            sted: [
                [0, ved(LASSET, 15, 12)],
                [3, ved(LASSET, 2.6, -2)],
            ],
            mot: LASSET,
        },
    },
    ting: [
        { m: 'vogn', p: LASSET, r: 0.6, hinder: 1.5 },
        { m: 'kasse', p: ved(LASSET, 3.4, 2), r: 0.4, hinder: 0.6, bit: [3, 0] },
        { m: 'kasse', p: ved(LASSET, -3, 3.4), r: 1.4, hinder: 0.6, bit: [3, 1] },
        { m: 'kasse', p: ved(LASSET, -2, -3.6), r: 2.2, hinder: 0.6, bit: [3, 2] },
        { m: 'pakkebenk', p: ved(LASSET, 18, 9), r: -1.2, hinder: 1 },
        { m: 'krukkerad', p: ved(LASSET, 18.4, 13.4), r: 0.4, hinder: 0.7 },
        { m: 'kasse', p: ved(LASSET, 13, 15.4), r: 0.5, hinder: 0.6 },
        { m: 'bergkant3', p: ved(LASSET, -10, 6), hinder: 3, hoyde: 3.6 },
    ],
    kilder: [
        ta('krukke', 2, '', 'Ta to krukker', [ved(LASSET, 18.4, 13.4)]),
        ta('kjott', 2, 'ting:kjott', 'Ta kjøtt fra kassa', [ved(LASSET, 13, 15.4, 0.66)]),
    ],
    benker: [{ benk: 'arbeidsbenk', p: ved(LASSET, 18, 9), r: 2.4 }],
};

/* ---------- Leif: trollet som må fryses ---------- */
const MYRA: P = { x: -340, z: -4 };
export const leif4: Jobb = {
    id: 'krukkemaker4',
    mester: 'krukkemaker',
    sted: MYRA,
    rydd: [[MYRA, 14]],
    lokk: 'Leif gjemmer seg for et troll',
    steg: [
        { slag: 'moet', hvem: 'krukkemaker', r: 11, skal: 'Finn Leif i vest' },
        {
            slag: 'lag',
            hva: 'is',
            n: 2,
            skal: 'Lag to krukker med is',
            si: [
                ['krukkemaker', 'Ikke gå dit! Trollet er altfor sterkt.', 'peke'],
                ['krukkemaker', 'Men hva om det ikke kan røre seg?', 'prate'],
            ],
        },
        {
            slag: 'kamp',
            kort: 'jfrys',
            p: MYRA,
            r: 22,
            krever: {
                teller: 'knust',
                n: 1,
                gir: ['is'],
                tips: 'Frys først, og slå mens det er blått!',
            },
            skal: 'Frys trollet, og slå det',
            raad: 'Kast is, og slå mens det er frosset',
            ikon: 'is',
            si: [['krukkemaker', 'Kast når det løfter klubba!', 'peke']],
            rop: [
                ['krukkemaker', 'Slå mens det er blått!'],
                ['krukkemaker', 'Flere krukker står ved benken!'],
            ],
        },
        {
            slag: 'gjor',
            p: [ved(MYRA, 1, -1)],
            r: 3,
            knapp: 'Let i haugen til trollet',
            tid: 1.5,
            figur: 'baere',
            faa: [['fett', 2]],
            skal: 'Let i haugen til trollet',
            ikon: 'fett',
            si: [['krukkemaker', 'Knus! Den lyden blir jeg aldri lei av.', 'juble']],
        },
        {
            slag: 'kamp',
            kort: 'jfrys2',
            p: MYRA,
            r: 24,
            med: ['krukkemaker'],
            skal: 'Slå tussene som eide haugen',
            si: [['krukkemaker', 'Den haugen var visst ikke bare trollets.', 'peke']],
            rop: [['krukkemaker', 'Jeg har flere krukker!']],
        },
    ],
    folk: {
        krukkemaker: {
            rolle: 'krukkemaker',
            sted: [
                [0, ved(MYRA, 16, 8)],
                [3, ved(MYRA, 3.6, 2)],
            ],
            mot: MYRA,
        },
    },
    ting: [
        { m: 'malmhaug', p: ved(MYRA, 1, -1), s: 1.5, hinder: 0.9 },
        { m: 'pakkebenk', p: ved(MYRA, 19, 5), r: -1.2, hinder: 1 },
        { m: 'krukkerad', p: ved(MYRA, 19.6, 9.6), r: 0.4, hinder: 0.7 },
        { m: 'kasse', p: ved(MYRA, 14, 11.6), r: 0.5, hinder: 0.6 },
        { m: 'bergkant3', p: ved(MYRA, -9, 6), hinder: 3, hoyde: 3.6 },
    ],
    kilder: [
        ta('krukke', 2, '', 'Ta to krukker', [ved(MYRA, 19.6, 9.6)]),
        ta('iskrystall', 2, 'ting:iskrystall', 'Ta is fra kassa', [ved(MYRA, 14, 11.6, 0.66)]),
    ],
    benker: [{ benk: 'arbeidsbenk', p: ved(MYRA, 19, 5), r: 2.4 }],
};

/* ---------- Leif: porten av tømmer ---------- */
const PORTEN: P = { x: -242, z: 290 },
    FRA = 1.9,
    po = foran(PORTEN, FRA),
    INNE = po(0, -9);
export const leif5: Jobb = {
    id: 'krukkemaker5',
    mester: 'krukkemaker',
    sted: PORTEN,
    rydd: [
        [po(0, 6), 10],
        [INNE, 11],
    ],
    lokk: 'Tussene har stengt seg inne',
    steg: [
        { slag: 'moet', hvem: 'krukkemaker', r: 12, skal: 'Finn Leif ved tusseleiren' },
        {
            slag: 'lag',
            hva: 'olje',
            n: 2,
            skal: 'Fyll to krukker med olje',
            si: [
                ['krukkemaker', 'De har stjålet krukkene mine og stengt porten.', 'peke'],
                ['krukkemaker', 'Den er for tykk for øksa. Men tømmer brenner!', 'prate'],
            ],
        },
        {
            slag: 'gjor',
            p: [po(-1.5, 1.4), po(1.5, 1.4)],
            r: 2.4,
            knapp: 'Hell olje på porten',
            tid: 0.9,
            figur: 'baere',
            bruk: [['olje', 1]],
            ov: ['brygge', 12],
            skal: 'Hell olje på porten',
            ikon: 'olje',
            si: [['krukkemaker', 'Olje først. Den er bare glatt alene.', 'prate']],
        },
        {
            slag: 'lag',
            hva: 'ild',
            n: 1,
            skal: 'Fyll en krukke med ild',
            si: [['krukkemaker', 'Og så ild. Stå langt unna!', 'juble']],
        },
        {
            slag: 'gjor',
            p: [po(0, 3.4)],
            r: 3,
            knapp: 'Kast ild på porten',
            tid: 0.5,
            figur: 'baere',
            bruk: [['ild', 1]],
            smell: true,
            ov: ['brygge', 14],
            skal: 'Tenn på porten',
            ikon: 'ild',
        },
        {
            slag: 'kamp',
            kort: 'jporten',
            p: INNE,
            r: 9,
            krever: {
                teller: 'oljet',
                n: 1,
                gir: ['olje', 'ild'],
                tips: 'Prøv på dem også! Olje først, så ild.',
            },
            skal: 'Gå inn i tusseleiren',
            raad: 'Kast olje på dem, og så ild',
            ikon: 'olje',
            si: [
                ['krukkemaker', 'Porten er borte! Inn med deg!', 'juble'],
                ['krukkemaker', 'Her, ta olje og ild med deg.', 'prate'],
            ],
            rop: [
                ['krukkemaker', 'Olje, så ild! Husk rekkefølgen!'],
                ['krukkemaker', 'Jeg så røyken helt herfra!'],
            ],
        },
        {
            slag: 'gjor',
            p: [po(-4, -13), po(4, -13)],
            r: 2.6,
            knapp: 'Ta tilbake krukkene',
            tid: 0.9,
            figur: 'baere',
            faa: [['krukke', 3]],
            skal: 'Ta tilbake krukkene til Leif',
            ikon: 'krukke',
            si: [['krukkemaker', 'Der er krukkene mine!', 'juble']],
        },
    ],
    folk: {
        krukkemaker: {
            rolle: 'krukkemaker',
            sted: [
                [0, po(4, 9)],
                [6, po(0, -6)],
            ],
            mot: PORTEN,
        },
    },
    ting: [
        { m: 'tommerport', p: PORTEN, r: FRA, til: 5 },
        ...[-2.2, 0, 2.2].map((x) => ({ m: '', p: po(x, 0), hinder: 1.2, til: 5 })),
        ...[-1, 1].flatMap((k) => [
            { m: 'paeler', p: po(k * 6.4, -0.9), r: FRA + k * 0.28 },
            { m: 'paeler', p: po(k * 10.6, -5), r: FRA + k * 1.1 },
            { m: 'paeler', p: po(k * 11.6, -11.2), r: FRA + k * 1.6 },
            { m: 'paeler', p: po(k * 9.4, -16.9), r: FRA + k * 2.3 },
            { m: 'paeler', p: po(k * 3.4, -19.2), r: FRA + k * 3 },
            ...[
                [4.4, -0.3],
                [6.4, -0.9],
                [8.4, -1.5],
                [9.8, -3.2],
                [10.6, -5],
                [11.2, -7],
                [11.6, -9.3],
                [11.6, -11.2],
                [11.5, -13.2],
                [10.5, -15.2],
                [9.2, -17],
                [7.6, -18.4],
                [5.4, -19],
                [3.4, -19.2],
                [1.2, -19.3],
            ].map(([x, z]) => ({ m: '', p: po(k * x, z), hinder: 1.1 })),
        ]),
        { m: 'krukkerad', p: po(-4, -14), r: FRA, hinder: 0.7, til: 7 },
        { m: 'krukkerad', p: po(4, -14), r: FRA, hinder: 0.7, til: 7 },
        { m: 'pakkebenk', p: po(8, 9.6), r: FRA - 2.4, hinder: 1 },
        { m: 'kasse', p: po(-5.4, 9), r: 0.5, hinder: 0.6 },
        { m: 'kasse', p: po(-3, 12), r: 1.5, hinder: 0.6 },
        { m: 'vedstabel', p: po(2, 13.4), r: FRA, hinder: 1.2 },
    ],
    kilder: [
        ta('krukke', 2, 'ting:krukke', 'Ta to krukker', [
            { ...po(-5.4, 9), y: 0.66 } as P & { y: number },
        ]),
        ta('fett', 2, 'ting:fett', 'Ta fett fra kassa', [
            { ...po(-3, 12), y: 0.66 } as P & { y: number },
        ]),
        ta('tre', 2, '', 'Ta ved fra stabelen', [po(2, 13.4)]),
        ta('olje', 2, 'ting:olje', 'Ta olje', [po(6, 5)], 5),
        ta('ild', 2, 'ting:ild', 'Ta ild', [po(7.6, 4.4)], 5),
    ],
    benker: [{ benk: 'arbeidsbenk', p: po(8, 9.6), r: 2.4 }],
    baal: [
        ...[-2.2, 0, 2.2].map((x) => ({ ...po(x, 0), h: 0.3, s: 1.3, fra: 5, til: 6 })),
        { ...INNE, h: 0.1, s: 0.8 },
    ],
};

/* ---------- Leif: vakttårnet ---------- */
const TAARNET: P = { x: 304, z: 192 };
export const leif6: Jobb = {
    id: 'krukkemaker6',
    mester: 'krukkemaker',
    sted: TAARNET,
    rydd: [[TAARNET, 17]],
    lokk: 'Leif holder vakttårnet helt alene',
    steg: [
        { slag: 'moet', hvem: 'krukkemaker', r: 13, skal: 'Finn Leif ved vakttårnet' },
        {
            slag: 'lag',
            hva: 'ild',
            n: 4,
            skal: 'Fyll fire krukker med ild',
            si: [
                ['krukkemaker', 'Vaktene har brukt opp alt. Nå er det oss.', 'prate'],
                ['krukkemaker', 'De kommer snart, og de vil rive tårnet.', 'peke'],
            ],
        },
        {
            slag: 'opp',
            p: TAARNET,
            y: 6.4,
            r: 1.9,
            skal: 'Klatre opp i vakttårnet',
            si: [['krukkemaker', 'Kast ovenfra, så når de deg ikke. Opp!', 'peke']],
        },
        {
            slag: 'kamp',
            kort: 'jtaarnet',
            p: TAARNET,
            r: 26,
            tapt: 'De fikk has på tårnet. Vi prøver igjen!',
            skal: 'Forsvar vakttårnet',
            raad: 'Kast krukker ned på dem',
            ikon: 'ild',
            si: [['krukkemaker', 'Der er de! Kast når de står tett!', 'peke']],
            rop: [
                ['krukkemaker', 'Flere krukker i kassa her nede!'],
                ['krukkemaker', 'De hogger i beina på tårnet!'],
            ],
        },
        {
            slag: 'lag',
            hva: 'olje',
            n: 2,
            skal: 'Fyll to krukker med olje',
            si: [['krukkemaker', 'Det kommer flere. Vi trenger olje også!', 'peke']],
        },
        {
            slag: 'kamp',
            kort: 'jtaarnet2',
            p: TAARNET,
            r: 26,
            med: ['krukkemaker'],
            tapt: 'De fikk has på tårnet. Vi prøver igjen!',
            skal: 'Hold tårnet til de gir seg',
            raad: 'Olje først, så ild',
            ikon: 'olje',
            si: [
                ['krukkemaker', 'Hør! Bakken rister.', 'prate'],
                ['krukkemaker', 'De har med seg et troll!', 'peke'],
            ],
            rop: [
                ['krukkemaker', 'Trollet må ikke nå tårnet!'],
                ['krukkemaker', 'Nå kan tåka bare komme!'],
            ],
        },
    ],
    folk: {
        krukkemaker: {
            rolle: 'krukkemaker',
            sted: [[0, ved(TAARNET, 5, 5.4)]],
            figur: [[0, 1, 'vinke']],
            mot: TAARNET,
        },
    },
    ting: [
        { m: 'vakttarn', p: TAARNET, hinder: 1.9, hoyde: 6.4 },
        { m: 'pakkebenk', p: ved(TAARNET, 8.6, 1), r: -1.5, hinder: 1 },
        { m: 'vedstabel', p: ved(TAARNET, 8, 7.4), r: 0.6, hinder: 1.2 },
        { m: 'krukkerad', p: ved(TAARNET, 3.4, 9), r: 0.2, hinder: 0.7 },
        { m: 'kasse', p: ved(TAARNET, 7.6, -3), r: 0.4, hinder: 0.6 },
        { m: 'flagg', p: ved(TAARNET, -3.6, -2) },
    ],
    kilder: [
        ta('krukke', 6, '', 'Ta krukker', [ved(TAARNET, 3.4, 9)]),
        ta('tre', 4, '', 'Ta ved fra stabelen', [ved(TAARNET, 8, 7.4)]),
        ta('fett', 2, 'ting:fett', 'Ta fett fra kassa', [ved(TAARNET, 7.6, -3, 0.66)]),
    ],
    benker: [{ benk: 'arbeidsbenk', p: ved(TAARNET, 8.6, 1), r: 2.4 }],
};

/* ---------- Leif: gruva som raste ---------- */
const RASET: P = { x: -200, z: 234 },
    MOT = 0.5,
    ra = foran(RASET, MOT);
export const leif7: Jobb = {
    id: 'krukkemaker7',
    mester: 'krukkemaker',
    sted: RASET,
    rydd: [[ra(0, 6), 14]],
    lokk: 'Noen banker inne i berget',
    steg: [
        { slag: 'moet', hvem: 'krukkemaker', r: 12, skal: 'Finn Leif ved den raste gruva' },
        {
            slag: 'lag',
            hva: 'ild',
            n: 4,
            skal: 'Fyll fire krukker med ild',
            si: [
                ['krukkemaker', 'Hysj! Hører du bankingen? De sitter fast der inne!', 'peke'],
                ['krukkemaker', 'Å hakke tar hele dagen. Ild tar et øyeblikk.', 'prate'],
            ],
        },
        {
            slag: 'gjor',
            p: [ra(-1.6, 4.4), ra(1.5, 4.6)],
            r: 3,
            knapp: 'Spreng steinen',
            tid: 0.5,
            figur: 'baere',
            bruk: [['ild', 1]],
            smell: true,
            ov: ['grave', 20],
            skal: 'Spreng de ytterste steinene',
            ikon: 'ild',
        },
        {
            slag: 'kamp',
            kort: 'jraset',
            p: ra(0, 7),
            r: 24,
            med: ['krukkemaker'],
            skal: 'Slå det som krøp ut av berget',
            si: [['krukkemaker', 'Det var ikke gruvefolk! Edderkopper!', 'peke']],
            rop: [
                ['krukkemaker', 'Jeg hater edderkopper!'],
                ['krukkemaker', 'Ikke la dem spytte på deg!'],
            ],
        },
        {
            slag: 'gjor',
            p: [ra(-0.8, 2.2), ra(0.9, 2)],
            r: 3.4,
            knapp: 'Spreng steinen',
            tid: 0.5,
            figur: 'baere',
            bruk: [['ild', 1]],
            smell: true,
            ov: ['grave', 20],
            skal: 'Spreng de innerste steinene',
            ikon: 'ild',
            si: [['g1', 'Hallo! Vi er her inne! Skynd dere!', null]],
        },
        {
            slag: 'kamp',
            kort: 'jraset2',
            p: ra(0, 7),
            r: 24,
            med: ['krukkemaker', 'g1'],
            skal: 'Få gruvefolkene trygt ut',
            si: [
                ['g1', 'Takk! Men den store er rett bak oss!', 'peke'],
                ['g2', 'Den har åtte bein og sju er sinte!', null],
            ],
            rop: [
                ['g1', 'Jeg har fortsatt hakka mi!'],
                ['krukkemaker', 'Bang! Jeg elsker jobben min!'],
            ],
        },
    ],
    folk: {
        krukkemaker: {
            rolle: 'krukkemaker',
            sted: [[0, ra(4.6, 8.4)]],
            figur: [[0, 1, 'vinke']],
            mot: RASET,
        },
        g1: person('Vidar', 'Gruvearbeider', 3, '#6a5a50', {
            sted: [
                [0, ra(-0.5, -0.9)],
                [5, ra(-4, 6.4)],
            ],
            mot: ra(0, 8),
            holder: 'hakke',
        }),
        g2: person('Oddny', 'Gruvearbeider', 1, '#7d5b46', {
            sted: [
                [0, ra(0.6, -1)],
                [5, ra(-5.6, 9)],
            ],
            mot: ra(0, 8),
        }),
    },
    ting: [
        { m: 'stollen', p: RASET, r: MOT },
        { m: '', p: ra(-3.6, -1), hinder: 2.5 },
        { m: '', p: ra(3.6, -1), hinder: 2.5 },
        { m: '', p: ra(0, -4.4), hinder: 2.9 },
        { m: 'blokk', p: ra(-1.6, 4.4), r: 1, s: 1.3, hinder: 1.2, bit: [2, 0] },
        { m: 'blokk', p: ra(1.5, 4.6), r: 2.4, s: 1.35, hinder: 1.2, bit: [2, 1] },
        { m: 'blokk', p: ra(-0.8, 2.2), r: 3.3, s: 1.1, hinder: 1, bit: [4, 0] },
        { m: 'blokk', p: ra(0.9, 2), r: 5, s: 1.15, hinder: 1, bit: [4, 1] },
        { m: 'pakkebenk', p: ra(9, 9), r: MOT - 2.2, hinder: 1 },
        { m: 'vedstabel', p: ra(6.6, 13), r: MOT, hinder: 1.2 },
        { m: 'krukkerad', p: ra(1.4, 14), r: MOT, hinder: 0.7 },
        { m: 'bergkant3', p: ra(-10, 11), hinder: 3, hoyde: 3.6 },
    ],
    kilder: [
        ta('krukke', 4, '', 'Ta krukker', [ra(1.4, 14)]),
        ta('tre', 4, '', 'Ta ved fra stabelen', [ra(6.6, 13)]),
    ],
    benker: [{ benk: 'arbeidsbenk', p: ra(9, 9), r: 2.4 }],
};

/* ---------- Solveig: tyvenes gjemmested ---------- */
const GJEMMET: P = { x: 276, z: -284 },
    TOPPEN = ved(GJEMMET, -9, -4);
export const solveig4: Jobb = {
    id: 'marked4',
    mester: 'marked',
    sted: GJEMMET,
    rydd: [[GJEMMET, 15]],
    lokk: 'Solveig har funnet et spor',
    steg: [
        { slag: 'moet', hvem: 'marked', r: 12, skal: 'Finn Solveig der sporet slutter' },
        {
            slag: 'kamp',
            kort: 'jgjem',
            p: GJEMMET,
            r: 24,
            skal: 'Slå tyvene som holder vakt',
            si: [
                ['marked', 'Se! Sporet etter tyvene slutter her.', 'peke'],
                ['marked', 'Og der er de. Jeg venter her, jeg.', 'prate'],
            ],
            rop: [
                ['marked', 'Den lille har hatten min!'],
                ['marked', 'Ikke la dem løpe!'],
            ],
        },
        {
            slag: 'opp',
            p: TOPPEN,
            y: 5.4,
            r: 3.3,
            skal: 'Klatre opp til gjemmestedet',
            si: [['marked', 'Tyvene klatret alltid opp dit. Se etter!', 'peke']],
        },
        {
            slag: 'lag',
            hva: ['sekk', 2],
            skal: 'Sy en skinnsekk av det du finner',
            si: [
                ['deg', 'Så mye! Dette får jeg aldri med meg.'],
                ['marked', 'Sy en større sekk! Ta skinn og siv der oppe.', 'vinke'],
            ],
        },
        {
            slag: 'gjor',
            p: [
                { ...ved(TOPPEN, 1.9, -0.8), y: 5.4 },
                { ...ved(TOPPEN, -1.8, -1.2), y: 5.4 },
                { ...ved(TOPPEN, 0.2, 2), y: 5.4 },
            ],
            r: 1.9,
            knapp: 'Pakk i sekken',
            tid: 0.8,
            figur: 'baere',
            faa: [
                ['silke', 2],
                ['fett', 2],
            ],
            skal: 'Pakk alt tyvene har gjemt',
            ikon: 'sekk2',
        },
        {
            slag: 'kamp',
            kort: 'jgjem2',
            p: GJEMMET,
            r: 24,
            skal: 'Slå tyvene som kommer hjem',
            si: [['marked', 'De kommer hjem! Og sjefen er med!', 'peke']],
            rop: [
                ['marked', 'Nå får du med deg halve skogen!'],
                ['marked', 'Ta sjefen, så løper resten!'],
            ],
        },
    ],
    folk: {
        marked: {
            rolle: 'marked',
            sted: [[0, ved(GJEMMET, 9, 9)]],
            figur: [[0, 1, 'vinke']],
            mot: GJEMMET,
        },
    },
    ting: [
        { m: 'bergkant4', p: TOPPEN, hinder: 3.6, hoyde: 5.4 },
        { m: 'kasse', p: ved(TOPPEN, 1.9, -0.8), y: 5.4, r: 0.4, bit: [4, 0] },
        { m: 'kasse', p: ved(TOPPEN, -1.8, -1.2), y: 5.4, r: 1.2, bit: [4, 1] },
        { m: 'kasse', p: ved(TOPPEN, 0.2, 2), y: 5.4, r: 2, bit: [4, 2] },
        { m: 'pakkebenk', p: ved(GJEMMET, 6, 6.4), r: -2.3, hinder: 1 },
        { m: 'baal', p: GJEMMET, hinder: 0.8 },
        { m: 'stokk', p: ved(GJEMMET, 0.6, 3.4), r: 0.1, s: 0.6, hinder: 0.6 },
    ],
    kilder: [
        ta('skinn', 4, 'skinnrull', 'Ta skinn', [
            ved(TOPPEN, -0.4, -2.6, 5.4),
            ved(GJEMMET, -3, 6),
        ]),
        ta('siv', 6, 'ting:siv', 'Ta siv', [ved(TOPPEN, -2.4, 0.9, 5.4), ved(GJEMMET, 3.4, -5)]),
    ],
    benker: [{ benk: 'arbeidsbenk', p: ved(GJEMMET, 6, 6.4), r: 2.4 }],
    baal: [{ ...GJEMMET, h: 0.2, s: 0.7 }],
};

/* ---------- Solveig: karavanen i vest ---------- */
const VEI: P[] = [
        { x: -288, z: 157 },
        { x: -280, z: 153 },
        { x: -272, z: 148.5 },
        { x: -264, z: 144 },
        { x: -258, z: 140 },
        { x: -253, z: 137.5 },
    ],
    BAKHOLDET = VEI[2],
    FRAMME = VEI[5];
const kjoper = (navn: string, i: number, kjole: string, x: number, z: number) =>
    person(navn, 'Bor ved elva', i, kjole, {
        sted: [
            [0, null],
            [4, ved(FRAMME, x, z)],
        ],
        mot: FRAMME,
    });
export const solveig5: Jobb = {
    id: 'marked5',
    mester: 'marked',
    sted: BAKHOLDET,
    rydd: [[BAKHOLDET, 8]],
    lokk: 'Solveig venter med vogna i vest',
    steg: [
        { slag: 'moet', hvem: 'marked', r: 12, skal: 'Finn Solveig på vestveien' },
        {
            slag: 'folg',
            hvem: 'marked',
            vei: VEI.slice(1, 3),
            fart: 2.8,
            skal: 'Følg vogna til Solveig',
            si: [
                ['marked', 'Ved elva mangler de alt. Der tjener vi mest!', 'prate'],
                ['marked', 'Veien er farlig. Hold deg tett ved vogna.', 'peke'],
            ],
        },
        {
            slag: 'kamp',
            kort: 'jkara',
            p: BAKHOLDET,
            r: 24,
            skal: 'Slå røverne som stopper vogna',
            si: [['marked', 'Et bakhold! Beskytt vogna!', 'peke']],
            rop: [
                ['marked', 'Silken! Ikke slå på silken!'],
                ['marked', 'De kommer fra begge sider!'],
            ],
        },
        {
            slag: 'folg',
            hvem: 'marked',
            vei: VEI.slice(3),
            fart: 2.8,
            skal: 'Følg vogna ned til elva',
            si: [['marked', 'Alt er helt! Kom, ned bakken.', 'juble']],
        },
        {
            slag: 'selg',
            skal: 'Gi hver kunde det de trenger',
            ikon: 'tegn:mynt',
            si: [['marked', 'De har ventet på oss. Hør hva de trenger!', 'vinke']],
            varer: [
                { ting: 'silke', m: 'ting:silke', p: ved(FRAMME, -2.6, -3) },
                { ting: 'fett', m: 'ting:fett', p: ved(FRAMME, -0.8, -3.6) },
                { ting: 'tau', m: 'ting:tau', p: ved(FRAMME, 1.2, -3.6) },
                { ting: 'suppe', m: 'ting:suppe', p: ved(FRAMME, 3, -3) },
            ],
            kunder: [
                {
                    hvem: 'k1',
                    vil: 'silke',
                    sier: 'Jeg gifter meg, men kjolen klør fælt!',
                    takk: 'Så mykt! Nå gleder jeg meg.',
                },
                {
                    hvem: 'k2',
                    vil: 'fett',
                    sier: 'Hjulet mitt hyler så ungene våkner.',
                    takk: 'Hør! Ikke en lyd!',
                },
                {
                    hvem: 'k3',
                    vil: 'tau',
                    sier: 'Båten min driver av sted hver natt.',
                    takk: 'Nå ligger den der til i morgen!',
                },
                {
                    hvem: 'k4',
                    vil: 'suppe',
                    sier: 'Jeg har gått i to dager uten mat.',
                    takk: 'Åh. Nå klarer jeg to dager til.',
                },
            ],
        },
        {
            slag: 'kamp',
            kort: 'jkara2',
            p: FRAMME,
            r: 24,
            skal: 'Slå røversjefen som vil ha pengene',
            si: [['marked', 'De kom etter oss! De vil ha pengene!', 'peke']],
            rop: [['marked', 'Den som reiser langt, tjener mest!']],
        },
    ],
    folk: {
        marked: {
            rolle: 'marked',
            sted: [
                [0, VEI[0]],
                [2, BAKHOLDET],
                [4, FRAMME],
            ],
            figur: [[0, 1, 'vinke']],
            mot: BAKHOLDET,
        },
        k1: kjoper('Ragna', 1, '#8a6aa0', -5.4, 2),
        k2: kjoper('Eivind', 0, '#7a8f4a', -2.6, 5),
        k3: kjoper('Tora', 3, '#5b6fa8', 1.6, 5.4),
        k4: kjoper('Sjur', 2, '#a8553f', 4.6, 2.6),
    },
    ting: [{ m: 'vogn', p: ved(VEI[0], -2, 1.4), r: 2, folger: 'marked' }],
};
