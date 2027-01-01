// Jobbene, i den rekkefølgen elevene møter dem. Se jobber.ts for hva hver del betyr.

import type { Jobb } from './jobber';
import type { P } from './fortelling';
import { embla2, sigrun1, solveig1, solveig2, tyra2 } from './jobbrundt';
import { embla5, embla8, leif8, oda4, oda6, tyra6, tyra8 } from './jobbfjernt';
import {
    embla3,
    embla4,
    tyra5,
    oda2,
    oda5,
    oda9,
    leif3,
    leif4,
    leif5,
    leif6,
    leif7,
    solveig4,
    solveig5,
} from './jobbland';

const ved = (p: P, x: number, z: number): P => ({ x: p.x + x, z: p.z + z });

/* ---------- Tyra på klatretårnet ---------- */
/** Toppen av steinhånda ved byen (kv1 i klatreveier.ts), tauet ned fra den, og plassen foran. */
const TAARN: P = { x: -50, z: -134 },
    TOPP: P = { x: -54.4, z: -135.2 },
    TAUET: P = { x: -56.2, z: -135.7 },
    FORAN: P = { x: -36, z: -133 };
const tyra1: Jobb = {
    id: 'snekker1',
    mester: 'snekker',
    sted: TAARN,
    fot: TAARN,
    rydd: [[FORAN, 11]],
    lokk: 'Noen roper fra klatretårnet',
    steg: [
        { slag: 'moet', hvem: 'snekker', r: 30, skal: 'Gå til klatretårnet' },
        {
            slag: 'kamp',
            kort: 'jtaarn',
            p: FORAN,
            r: 19,
            skal: 'Jag tussene bort fra tårnet',
            si: [
                ['snekker', 'Hei! Her oppe! Jeg kommer ikke ned!', 'vinke'],
                ['snekker', 'Tussene tok stigen min. De hogger den opp!', 'peke'],
            ],
            rop: [
                ['snekker', 'Bak deg!'],
                ['snekker', 'Det var min stige, din tjuv!'],
                ['snekker', 'Ja! Ta den!'],
            ],
        },
        {
            slag: 'hent',
            ting: 'urt',
            n: 6,
            skal: 'Plukk urter ved foten av tårnet',
            si: [
                ['snekker', 'Du er god! Men stigen er blitt til ved.', 'prate'],
                ['snekker', 'Jeg trenger tau. Det tvinner vi av urter.', 'prate'],
            ],
        },
        {
            slag: 'lag',
            hva: 'tau',
            n: 2,
            skal: 'Tvinn to tau ved verktøykassa',
            si: [['snekker', 'Bruk verktøykassa mi. Den står der nede!', 'peke']],
        },
        {
            slag: 'opp',
            p: TOPP,
            y: 11,
            r: 2.6,
            skal: 'Klatre opp til Tyra med tauet',
            ikon: 'tau',
            si: [['snekker', 'Nå kommer det morsomme. Hopp fra finger til finger!', 'juble']],
            rop: [
                ['snekker', 'Lyse tak kan du klatre i!'],
                ['snekker', 'Ikke se ned!'],
            ],
        },
        {
            slag: 'gjor',
            p: [{ ...TOPP, y: 11 }],
            r: 3.2,
            knapp: 'Fest tauet',
            tid: 2.6,
            figur: 'snekre',
            bruk: [['tau', 2]],
            ov: ['klatre', 20],
            skal: 'Fest tauet på toppen',
            ikon: 'tau',
            si: [['snekker', 'Du klarte det! Knyt det rundt fingeren her.', 'juble']],
        },
    ],
    folk: {
        snekker: {
            rolle: 'snekker',
            sted: [
                [0, { ...ved(TOPP, 0.9, 0.5), y: 11 }],
                [6, ved(TAUET, -0.6, -0.15)],
            ],
            figur: [[0, 4, 'vinke']],
            mot: FORAN,
        },
    },
    ting: [
        { m: 'stigeved', p: ved(FORAN, 0.4, 0.6), r: 0.5 },
        { m: 'verktoykasse', p: ved(FORAN, -1.5, -9.5), r: 0.9, hinder: 0.9 },
        { m: 'taustige11', p: TAUET, r: -1.84, fra: 6, hoyde: 11, blir: true },
    ],
    kilder: [
        {
            ting: 'urt',
            n: 2,
            m: 'urtebusk',
            knapp: 'Plukk urter',
            lyd: 'plukk',
            ov: ['dyrke', 4],
            p: [
                ved(FORAN, 5, 7),
                ved(FORAN, -3, 9),
                ved(FORAN, 6, -7),
                ved(FORAN, -5.5, -4.5),
                ved(FORAN, 8, 1),
            ],
        },
    ],
    benker: [{ benk: 'arbeidsbenk', p: ved(FORAN, -1.5, -9.5), r: 2.2 }],
    baal: [{ ...ved(FORAN, 2.4, 2.2), h: 0.3, s: 0.9, til: 2 }],
};

/* ---------- Leif ved leirtaket ---------- */
const LEIF: P = { x: -140, z: 62 },
    OVNEN = ved(LEIF, 0, 0);
const leif1: Jobb = {
    id: 'krukkemaker1',
    ogsaa: 'krukkemaker2',
    mester: 'krukkemaker',
    sted: LEIF,
    rydd: [[LEIF, 15]],
    lokk: 'Det ryker fra leirtaket i vest',
    steg: [
        { slag: 'moet', hvem: 'krukkemaker', r: 11, skal: 'Finn Leif ved leirtaket' },
        {
            slag: 'hent',
            ting: 'leire',
            n: 2,
            skal: 'Grav opp leire i skråningen',
            si: [
                ['krukkemaker', 'Der er du! Ovnen er varm, men tom.', 'vinke'],
                ['krukkemaker', 'Grav leire der borte, i de røde gropene.', 'peke'],
            ],
        },
        {
            slag: 'gjor',
            p: [OVNEN],
            r: 3.2,
            knapp: 'Legg leira i ovnen',
            tid: 2.4,
            figur: 'fyre',
            bruk: [['leire', 2]],
            ov: ['brygge', 8],
            skal: 'Legg leira i ovnen',
            ikon: 'leire',
            si: [['krukkemaker', 'Fin leire! Inn i ovnen med den.', 'prate']],
        },
        {
            slag: 'kamp',
            kort: 'jleire',
            vern: 'Ovnen',
            p: OVNEN,
            r: 20,
            skal: 'Pass på ovnen mens krukkene brenner',
            tapt: 'Krukkene knuste! Vi prøver en gang til.',
            si: [['krukkemaker', 'Hysj. Tusser! De vil ha krukkene våre!', 'peke']],
            rop: [
                ['krukkemaker', 'Hold dem unna ovnen!'],
                ['krukkemaker', 'Ikke la dem nå fram!'],
            ],
        },
        {
            slag: 'gjor',
            p: [OVNEN],
            r: 3.2,
            knapp: 'Ta ut krukkene',
            tid: 1.4,
            figur: 'fyre',
            faa: [['krukke', 3]],
            ov: ['brygge', 8],
            skal: 'Ta krukkene ut av ovnen',
            ikon: 'krukke',
            si: [['krukkemaker', 'De er ferdige! Akkurat i tide.', 'juble']],
        },
        {
            slag: 'lag',
            hva: 'ild',
            n: 3,
            skal: 'Fyll krukkene med ved ved benken',
            raad: 'Veden ligger i stabelen',
            si: [
                ['krukkemaker', 'Hører du? Nå kommer hele flokken.', 'peke'],
                ['krukkemaker', 'Fyll krukkene med ved. Da blir det ild!', 'prate'],
            ],
        },
        {
            slag: 'kamp',
            kort: 'jild',
            p: OVNEN,
            r: 22,
            skal: 'Kast ild på tussene',
            ikon: 'ild',
            krever: {
                teller: 'brent',
                n: 2,
                gir: ['ild'],
                tips: 'Her! Kast ilden midt i flokken!',
            },
            si: [['krukkemaker', 'Vent til de står tett. Så kaster du!', 'prate']],
            rop: [
                ['krukkemaker', 'Kast nå!'],
                ['krukkemaker', 'Ha! Se, de løper!'],
            ],
        },
    ],
    folk: {
        krukkemaker: {
            rolle: 'krukkemaker',
            sted: [[0, ved(LEIF, 3.2, 1.6)]],
            figur: [[0, 1, 'vinke']],
            mot: OVNEN,
        },
    },
    ting: [
        { m: 'jordovn', p: OVNEN, r: -1.2, hinder: 1.3 },
        { m: 'vedstabel', p: ved(LEIF, 6.4, -4.4), r: 0.4, hinder: 1.2 },
        { m: 'krukkerad', p: ved(LEIF, 3.4, 5.2), r: 2.4, hinder: 0.7, fra: 5 },
        { m: 'pakkebenk', p: ved(LEIF, 6.2, 2.6), r: -1.5, hinder: 1 },
    ],
    kilder: [
        {
            ting: 'leire',
            n: 1,
            m: 'leirgrop',
            knapp: 'Grav leire',
            lyd: 'stein',
            ov: ['grave', 6],
            p: [ved(LEIF, -9, -4), ved(LEIF, -11, 1.5), ved(LEIF, -8.5, 6.5)],
        },
        {
            ting: 'tre',
            n: 3,
            m: '',
            knapp: 'Ta ved fra stabelen',
            lyd: 'hugg',
            p: [ved(LEIF, 6.4, -4.4)],
            fra: 5,
        },
    ],
    benker: [{ benk: 'arbeidsbenk', p: ved(LEIF, 6.2, 2.6), r: 2.2, fra: 5 }],
    baal: [{ ...OVNEN, h: 0.9, s: 0.6, fra: 0 }],
};

/* ---------- Oda ved elva ---------- */
const ODA: P = { x: -138, z: -148 },
    VAKT1 = ved(ODA, -3.4, 1.8),
    VAKT2 = ved(ODA, -3.2, -2.6);
const oda1: Jobb = {
    id: 'kokk1',
    mester: 'kokk',
    sted: ODA,
    rydd: [[ODA, 14]],
    lokk: 'Det lukter bål nede ved elva',
    steg: [
        { slag: 'moet', hvem: 'kokk', r: 11, skal: 'Finn Oda ved elva' },
        {
            slag: 'hent',
            ting: 'fisk',
            n: 2,
            p: { x: -125.5, z: -144 },
            skal: 'Fang to fisker i elva',
            si: [
                ['kokk', 'Endelig noen med fiskestang!', 'vinke'],
                ['kokk', 'Vaktene har ikke spist på to dager.', 'peke'],
                ['vakt1', 'Jeg klarer ikke å løfte sverdet engang.'],
            ],
        },
        {
            slag: 'lag',
            hva: 'stekfisk',
            n: 2,
            skal: 'Stek fisken i gryta',
            si: [['kokk', 'For noen feite fisker! Rett i gryta.', 'juble']],
        },
        {
            slag: 'gjor',
            p: [VAKT1, VAKT2],
            r: 2.6,
            knapp: 'Gi vakta mat',
            tid: 0.7,
            figur: 'baere',
            bruk: [['stekfisk', 1]],
            faa: [['stekfisk', 3]],
            skal: 'Gi vaktene hver sin fisk',
            ikon: 'stekfisk',
            si: [['kokk', 'Kjenn den lukta! Gi dem hver sin.', 'peke']],
        },
        {
            slag: 'kamp',
            kort: 'jmat',
            p: ODA,
            r: 22,
            med: ['vakt1', 'vakt2'],
            skal: 'Slå ulvene sammen med vaktene',
            raad: 'Spis fisk når du mister liv',
            ikon: 'stekfisk',
            si: [
                ['vakt1', 'Mm! Nå er jeg meg selv igjen.', 'juble'],
                ['kokk', 'Ulver! De har kjent lukta. Ta litt mat selv!', 'peke'],
            ],
            rop: [
                ['vakt1', 'Kom an, ulv!'],
                ['vakt2', 'For fisken!'],
                ['kokk', 'Spis hvis du blir skadet!'],
            ],
        },
    ],
    folk: {
        kokk: {
            rolle: 'kokk',
            sted: [[0, ved(ODA, 1.6, 2.2)]],
            figur: [[0, 1, 'vinke']],
            mot: ODA,
        },
        vakt1: {
            navn: 'Njål',
            gjor: 'Vakt',
            klaer: {
                kjole: '#4a6a9c',
                bukse: '#4a4050',
                hud: '#e2ac86',
                haar: '#7a4a2c',
                hode: 'skjegg',
                ansikt: 1,
            },
            sted: [[0, VAKT1]],
            figur: [[0, 4, 'sitte']],
            mot: ODA,
            holder: 'sverd',
        },
        vakt2: {
            navn: 'Hedda',
            gjor: 'Vakt',
            klaer: {
                kjole: '#4a6a9c',
                bukse: '#3f5570',
                hud: '#8d5a3c',
                haar: '#2c2230',
                hode: 'fletter',
                ansikt: 3,
            },
            sted: [[0, VAKT2]],
            figur: [[0, 4, 'sitte']],
            mot: ODA,
            holder: 'sverd',
        },
    },
    ting: [{ m: 'feltgryte', p: ODA, hinder: 0.9 }],
    benker: [{ benk: 'gryte', p: ODA, r: 2.6 }],
    baal: [{ ...ODA, h: 0.1, s: 0.6 }],
};

export const JOBBER: readonly Jobb[] = [
    tyra1,
    leif1,
    oda1,
    sigrun1,
    embla2,
    solveig1,
    solveig2,
    tyra2,
    embla3,
    embla4,
    tyra5,
    oda2,
    oda5,
    oda9,
    leif3,
    leif4,
    leif5,
    leif6,
    leif7,
    solveig4,
    solveig5,
    embla5,
    embla8,
    leif8,
    oda4,
    oda6,
    tyra6,
    tyra8,
];
/** Er dette midt i en jobb? Da skal ikke villdyr og leirer ligge her. */
export const iJobb = (x: number, z: number, d: number) =>
    JOBBER.some((j) =>
        [j.sted, ...j.rydd.map(([p]) => p)].some((p) => Math.hypot(p.x - x, p.z - z) < d)
    );
