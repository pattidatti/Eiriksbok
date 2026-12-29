// Folk: hver kroppsdel er ett tegnekall for alle i synet, så hundre elever koster omtrent som én.
// Kroppen er et lite skjelett. Først regnes stillingen ut (`stilling`), så legges delene på plass.

import * as T from 'three';
import { bland, jevn, klem, lagTilfeldig, rutetall, vinkel } from '../regler/tall';
import type { Utstyr } from '../regler/ting';
import { lesPaa } from '../regler/skatter';
import { FARGER, FRISYRER, KAPPER, lesUtseende, type Valg } from '../regler/utseende';
import { felles, folkestoff, omrisstoff, kvalitet } from './bygg';
import {
    HAAR as FRISYRENE,
    figurdeler,
    glattdel,
    trykt,
    type Figurdel,
    type Haar,
    type Hatthaar,
} from './folkdeler';
import { GLATT } from './former';
import { prove } from './forhaand';
import { ETTER_OYET } from './frisikt';
import { Mengde, bestillMengden, mengdestoffer, type Niva } from './mengde';
import type { Oyrolle } from './oyroller';
import { ROLLER, glattrolle, rolledeler, type Rolle as Byrolle, type Rolledel } from './roller';
import {
    KAPPEDEL,
    Stas,
    VAAPENDEL,
    VINGEDEL,
    dekkerHaaret,
    staspaa,
    type Liv,
    type Stasdel,
    type Staspaa,
    type Utgave,
} from './stas';
import { stasform } from './stasdeler';
import { synes } from './syn';
import {
    Utrustning,
    beinfarge,
    ermefarge,
    handfarge,
    hjelmen,
    iKamp,
    skjoldFramme,
} from './utrustning';

const MAKS = 120,
    /** Lenger unna enn dette vises ikke øynene. */
    OYNE = 17,
    /** Så langt unna ser du hva folk har på seg fra samlingen. */
    STASEN = 90,
    /** Så høy må en figur være i bildet, i piksler, for å få alle detaljene, den grove formen og den enkle.
     * Blir den lavere, får den den minste. Du er selv rundt 170 høy på en Chromebook. */
    PIKSLER = [165, 104, 62],
    /** Og så mange får dem på en gang, uten deg selv. Da koster en hel klasse nesten like mye som noen få. */
    MANGE = [3, 6, 14],
    /** Det samme på Enkel. Der får ingen alle detaljene. */
    LITEMANGE = [0, 4, 8],
    /** Litt slark, så ingen skifter fram og tilbake når de står akkurat på grensa. */
    SLARK = 1.07,
    /** Rustningene har mange deler. Så stor må du være for å få dem helt fine, og for å få dem grove. */
    RUSTFIN = 260,
    RUSTGROV = 165;
type Rolle = Byrolle | Oyrolle;
export type Utseende = {
    kjole: string;
    bukse: string;
    hud: string;
    haar: string;
    hode: Haar;
    kappe?: string;
    sekk?: string;
};
export type Figur = {
    x: number;
    y: number;
    z: number;
    /** Retningen kroppen står, og den vil stå. */
    r: number;
    vilR: number;
    fart: number;
    fase: number;
    /** 0-1 gjennom et slag, ellers -1. */
    slag: number;
    kombo: number;
    rull: number;
    blink: number;
    kvetsj: number;
    /** 0-1: hvor mye figuren er i lufta, henger i en bergvegg, svever eller svømmer. */
    luft: number;
    klatrer: number;
    svever: number;
    svommer: number;
    /** 0-1: hvor mye du stuper med vingen, og hvor mye du vakler på en kant. */
    stuper?: number;
    vakler?: number;
    /** Hvor mye den henger ut til siden på ryggen av et dyr. */
    lener?: number;
    /** Tegnes som seg selv også langt borte, der andre blir til én enkel form. */
    helt?: boolean;
    /** Farten opp og ned, i meter i sekundet. */
    vy: number;
    /** 0-1 gjennom et drag med fiskestanga, ellers -1. */
    fisker: number;
    hopp: number;
    ned: number;
    kast: number;
    /** Sekunder igjen av å spise. Sett den til 1, så går den ned av seg selv. */
    spiser: number;
    stor: number;
    holder: 'oks' | 'hakke' | 'sverd' | 'klubbe' | 'hammer' | 'kost' | null;
    /** Holder vakt: skjoldet er på armen hele tida, og sverdet på ryggen. */
    vakt?: boolean;
    /** Det figuren eier. Klær, våpen på ryggen og verktøy tegnes etter dette. */
    utstyr: Utstyr | null;
    /** Det folk i byen holder på med. */
    gjor:
        | 'hamre'
        | 'feie'
        | 'vinke'
        | 'prate'
        | 'peke'
        | 'sitte'
        | 'ri'
        | 'baere'
        | 'hjelpe'
        | 'juble'
        | null;
    maske: boolean;
    /** Det figuren har på seg fra samlingen. Settes med `pynt`. */
    stas: Staspaa;
    /** 0-1: løfter noe over hodet med begge hender. */
    loft: number;
    /** Følget holder seg unna, så det ikke dekker ansiktet i nærbilde. */
    alene: boolean;
    /** Folk med en jobb har egne klær og noe i hendene. */
    rolle: Rolle | null;
    bunt: number;
    f: {
        kjole: T.Color;
        bukse: T.Color;
        hud: T.Color;
        haar: T.Color;
        kappe: T.Color | null;
        /** Kappene du får for å slå en kjempe, har sin egen modell. */
        kappedel: 'gullkappe' | 'rimkappe' | 'glokappe' | null;
        sekk: T.Color | null;
    };
    hode: Utseende['hode'];
    id: number;
    /** Det kroppen husker fra forrige bilde, så bevegelsene får tyngde. */
    m: {
        t: number;
        r: number;
        hell: number;
        fart: number;
        brems: number;
        blink: number;
        treff: number;
        luft: number;
        lande: number;
        ut: number;
        /** 0-1: skjoldet på vei fra ryggen til armen. */
        skjold: number;
        /** Hvor fint det figuren har på seg, ble tegnet sist. */
        niva: 0 | Niva;
        rust: Utgave;
        /** Der følget er, veien det ser, og hvor langt det har kommet. */
        fx: number;
        fy: number;
        fz: number;
        fr: number;
        fv: number;
        ft: number;
    };
};
const HUD = FARGER.hud,
    HAAR = FARGER.haar.slice(0, 6),
    KJOLE = FARGER.kjole.slice(0, 8);
export const tilfeldigUtseende = (r: () => number): Utseende => {
    const v = <X>(l: X[]) => l[Math.floor(r() * l.length)];
    return {
        kjole: v(KJOLE),
        bukse: v(FARGER.bukse.slice(0, 3)),
        hud: v(HUD),
        haar: v(HAAR),
        hode: v(['skjegg', 'fletter', 'kort', 'hale', 'krolle', 'fletter', 'kort'] as Haar[]),
    };
};
/** Slik ser eleven med dette tallet ut: satt sammen i speilet, eller tilfeldig. */
export const elevUtseende = (n: number): Utseende => {
    const v = lesUtseende(n);
    if (!v) return { ...tilfeldigUtseende(lagTilfeldig(n)), sekk: '#c79a63' };
    return {
        kjole: FARGER.kjole[v.kjole],
        bukse: FARGER.bukse[v.bukse],
        hud: FARGER.hud[v.hud],
        haar: FARGER.haar[v.haar],
        hode: FRISYRER[v.hode],
        kappe: KAPPER[v.kappe - 1]?.farge,
        sekk: '#c79a63',
    };
};
/** Valgene som gir figuren eleven har nå, også når den var tilfeldig. */
export const valgNaa = (n: number): Valg => {
    const v = lesUtseende(n);
    if (v) return v;
    const u = elevUtseende(n),
        nr = (l: readonly string[], x: string) => Math.max(0, l.indexOf(x));
    return {
        hode: nr(FRISYRER, u.hode),
        haar: nr(FARGER.haar, u.haar),
        hud: nr(FARGER.hud, u.hud),
        kjole: nr(FARGER.kjole, u.kjole),
        bukse: nr(FARGER.bukse, u.bukse),
        kappe: 0,
    };
};
/** Bytter klær og hår på en figur som alt er i verden. */
export const kle = (f: Figur, u: Utseende) => {
    const ny = nyFigur(u);
    f.f = ny.f;
    f.hode = u.hode;
};
/** Tar på figuren det eleven har valgt fra samlingen. */
export const pynt = (f: Figur, paa: number | undefined) => {
    f.stas = staspaa(lesPaa(paa));
};
/** Våpen fra samlingen på ryggen: skaftet nede ved venstre hofte, den store enden over høyre skulder. */
const PAA_RYGGEN = new T.Matrix4()
        .makeTranslation(-0.05, 0.27, 0)
        .multiply(new T.Matrix4().makeRotationZ(0.62))
        .multiply(new T.Matrix4().makeRotationX(-Math.PI / 2 - 0.06)),
    LENGER_BAK = new T.Matrix4();
const SEIERSKAPPE = ['gullkappe', 'rimkappe', 'glokappe'] as const;
let nr = 0;
export const nyFigur = (u: Utseende): Figur => ({
    x: 0,
    y: 0,
    z: 0,
    r: 0,
    vilR: 0,
    fart: 0,
    fase: 0,
    slag: -1,
    kombo: 1,
    rull: 0,
    blink: 0,
    kvetsj: 0,
    luft: 0,
    klatrer: 0,
    svever: 0,
    svommer: 0,
    vy: 0,
    fisker: -1,
    hopp: 0,
    ned: 0,
    kast: 0,
    spiser: 0,
    stor: 1,
    holder: null,
    utstyr: null,
    gjor: null,
    maske: false,
    stas: {},
    loft: 0,
    alene: false,
    rolle: null,
    bunt: 0,
    hode: u.hode,
    id: ++nr,
    f: {
        kjole: new T.Color(u.kjole),
        bukse: new T.Color(u.bukse),
        hud: new T.Color(u.hud),
        haar: new T.Color(u.haar),
        kappe: u.kappe ? new T.Color(u.kappe) : null,
        kappedel: SEIERSKAPPE[KAPPER.findIndex((k) => k.farge === u.kappe)] ?? null,
        sekk: u.sekk ? new T.Color(u.sekk) : null,
    },
    m: {
        t: 0,
        r: 0,
        hell: 0,
        fart: 0,
        brems: 0,
        blink: 0,
        treff: 0,
        luft: 0,
        lande: 0,
        ut: 0,
        skjold: 0,
        niva: 3,
        rust: 3,
        fx: 1e6,
        fy: 0,
        fz: 0,
        fr: 0,
        fv: 0,
        ft: 0,
    },
});
export const drei = (f: { r: number; vilR: number }, dt: number, fart = 14) => {
    f.r += vinkel(f.r, f.vilR) * Math.min(1, dt * fart);
};

/* ---------- stillingen: hvor mye hvert ledd er bøyd ---------- */
/** Høyre er hånda med redskapet (egen -x). Vinklene er i radianer, og armene henger rett ned på null. */
export type Stilling = {
    /** Skulder (fram er minus), rundt, ut til siden, albue, håndledd. */
    hs: number;
    hr: number;
    hu: number;
    ha: number;
    hh: number;
    vs: number;
    vr: number;
    vu: number;
    va: number;
    /** Kroppen: vridd, bøyd fram, lagt over. Hodet: opp og ned, til siden. */
    vri: number;
    boy: number;
    hell: number;
    nikk: number;
    se: number;
    /** Lår og kne på hver side, og hvor mye hoftene er senket. */
    hl: number;
    hk: number;
    vl: number;
    vk: number;
    senk: number;
};
const LEDD = [
    'hs',
    'hr',
    'hu',
    'ha',
    'hh',
    'vs',
    'vr',
    'vu',
    'va',
    'vri',
    'boy',
    'hell',
    'nikk',
    'se',
    'hl',
    'hk',
    'vl',
    'vk',
    'senk',
] as const;
const p = (d: Partial<Stilling>): Partial<Stilling> => d;
/** Hvert slag har tre bilder: spenn, treff og etterpå. Imellom glir kroppen fra det ene til det neste. */
const HUGG = {
    fraHoyre: [
        p({
            hs: -1.5,
            hr: -1.35,
            hu: 0,
            ha: -1.35,
            hh: 0.5,
            vs: -0.95,
            vr: 0.1,
            vu: 0.35,
            va: -1.5,
            vri: -0.85,
            boy: -0.04,
            senk: 0.03,
        }),
        p({
            hs: -1.42,
            hr: 0.05,
            hu: 0,
            ha: -0.12,
            hh: 1.35,
            vs: 0.45,
            vr: 0,
            vu: 0.55,
            va: -0.9,
            vri: 0.3,
            boy: 0.2,
            senk: 0.08,
        }),
        p({
            hs: -1.15,
            hr: 0.95,
            hu: 0,
            ha: -0.45,
            hh: 1.3,
            vs: 0.7,
            vr: 0,
            vu: 0.6,
            va: -0.8,
            vri: 0.75,
            boy: 0.16,
            senk: 0.06,
        }),
    ],
    fraVenstre: [
        p({
            hs: -1.45,
            hr: 1.15,
            hu: 0,
            ha: -1.5,
            hh: 0.6,
            vs: -0.6,
            vr: 0,
            vu: 0.4,
            va: -1.3,
            vri: 0.7,
            boy: -0.02,
            senk: 0.03,
        }),
        p({
            hs: -1.42,
            hr: 0.0,
            hu: 0,
            ha: -0.12,
            hh: 1.35,
            vs: -0.6,
            vr: 0.3,
            vu: 0.5,
            va: -1.1,
            vri: -0.25,
            boy: 0.18,
            senk: 0.08,
        }),
        p({
            hs: -1.3,
            hr: -1.2,
            hu: 0,
            ha: -0.3,
            hh: 1.25,
            vs: -0.9,
            vr: 0.3,
            vu: 0.4,
            va: -1.2,
            vri: -0.75,
            boy: 0.12,
            senk: 0.05,
        }),
    ],
    ovenfra: [
        p({
            hs: -3.0,
            hr: 0.15,
            hu: 0,
            ha: -1.1,
            hh: 0.2,
            vs: -2.9,
            vr: -0.25,
            vu: 0,
            va: -1.1,
            vri: -0.12,
            boy: -0.3,
            senk: -0.05,
            nikk: -0.2,
        }),
        p({
            hs: -1.15,
            hr: 0.2,
            hu: 0,
            ha: -0.1,
            hh: 1.3,
            vs: -1.2,
            vr: -0.4,
            vu: 0,
            va: -0.15,
            vri: 0.1,
            boy: 0.55,
            senk: 0.14,
            nikk: -0.25,
        }),
        p({
            hs: -0.75,
            hr: 0.2,
            hu: 0,
            ha: -0.12,
            hh: 1.3,
            vs: -0.85,
            vr: -0.4,
            vu: 0,
            va: -0.2,
            vri: 0.12,
            boy: 0.6,
            senk: 0.15,
            nikk: -0.3,
        }),
    ],
    hoggHoyre: [
        p({
            hs: -2.35,
            hr: -0.95,
            hu: 0,
            ha: -1.35,
            hh: 0.4,
            vs: -1.9,
            vr: -1.0,
            vu: 0,
            va: -1.2,
            vri: -0.8,
            boy: -0.12,
            senk: 0.02,
        }),
        p({
            hs: -1.25,
            hr: 0.05,
            hu: 0,
            ha: -0.12,
            hh: 1.35,
            vs: -1.25,
            vr: -0.55,
            vu: 0,
            va: -0.3,
            vri: 0.3,
            boy: 0.32,
            senk: 0.12,
        }),
        p({
            hs: -1.05,
            hr: 0.45,
            hu: 0,
            ha: -0.2,
            hh: 1.35,
            vs: -1.05,
            vr: -0.2,
            vu: 0,
            va: -0.5,
            vri: 0.5,
            boy: 0.32,
            senk: 0.12,
        }),
    ],
    hoggVenstre: [
        p({
            hs: -2.3,
            hr: 0.95,
            hu: 0,
            ha: -1.4,
            hh: 0.4,
            vs: -2.3,
            vr: 0.5,
            vu: 0,
            va: -1.3,
            vri: 0.75,
            boy: -0.12,
            senk: 0.02,
        }),
        p({
            hs: -1.25,
            hr: 0.05,
            hu: 0,
            ha: -0.12,
            hh: 1.35,
            vs: -1.25,
            vr: -0.5,
            vu: 0,
            va: -0.3,
            vri: -0.2,
            boy: 0.32,
            senk: 0.12,
        }),
        p({
            hs: -1.05,
            hr: -0.35,
            hu: 0,
            ha: -0.2,
            hh: 1.35,
            vs: -1.05,
            vr: -0.8,
            vu: 0,
            va: -0.3,
            vri: -0.45,
            boy: 0.32,
            senk: 0.12,
        }),
    ],
} satisfies Record<string, Partial<Stilling>[]>;
const Z = Object.fromEntries(LEDD.map((k) => [k, 0])) as Stilling;
/** Drar stillingen mot en annen. */
const mot = (til: Partial<Stilling>, k: number) => {
    if (k <= 0) return;
    for (const l in til) {
        const q = l as keyof Stilling;
        Z[q] += (til[q]! - Z[q]) * k;
    }
};
const hugget = (f: Figur): Partial<Stilling>[] => {
    if (f.holder === 'hakke' || f.holder === 'hammer' || f.kombo === 3) return HUGG.ovenfra;
    if (f.holder === 'oks') return f.kombo === 2 ? HUGG.hoggVenstre : HUGG.hoggHoyre;
    return f.kombo === 2 ? HUGG.fraVenstre : HUGG.fraHoyre;
};
const stilling = (f: Figur, t: number) => {
    const g = Math.sin(f.fase),
        c = Math.cos(f.fase),
        lop = Math.min(1.25, f.fart),
        ro = 1 - Math.min(1, f.fart * 1.6),
        m = f.m,
        u = f.id * 1.7,
        // Rolig blikk: ser et sted en stund, så et annet.
        k = Math.floor(t / 3.3 + u),
        kf = jevn(t / 3.3 + u - k, 0, 0.22),
        se = bland(rutetall(k - 1, f.id, 5) - 0.5, rutetall(k, f.id, 5) - 0.5, kf),
        opp = bland(rutetall(k - 1, f.id, 6) - 0.5, rutetall(k, f.id, 6) - 0.5, kf),
        pust = Math.sin(t * 2.1 + u),
        vekt = Math.sin(t * 0.62 + u);
    Z.hs = g * 0.95 * lop - 0.05 * lop + pust * 0.02;
    Z.hr = -0.12 * lop;
    Z.hu = -(0.17 + 0.1 * lop + pust * 0.012);
    Z.ha = -(0.22 + 1.2 * lop + 0.25 * lop * Math.max(0, -g));
    Z.hh = 0.1;
    Z.vs = -g * 0.95 * lop - 0.05 * lop - pust * 0.02;
    Z.vr = 0.12 * lop;
    Z.vu = 0.17 + 0.1 * lop + pust * 0.012;
    Z.va = -(0.22 + 1.2 * lop + 0.25 * lop * Math.max(0, g));
    Z.vri = g * 0.2 * lop + vekt * 0.05 * ro;
    Z.boy = 0.17 * lop * lop - m.brems * 0.3 + pust * 0.012 * ro;
    Z.hell = -m.hell * 0.35 + vekt * 0.035 * ro;
    Z.nikk = -Z.boy * 0.7 + (opp * 0.28 - 0.02) * ro;
    Z.se = se * 1.35 * ro - Z.vri * 0.7 + klem(vinkel(f.r, f.vilR), -0.7, 0.7) * 0.6;
    // Beina: foten løftes på vei fram, og kneet er nesten rett når den tar i bakken.
    Z.vl = g * 0.9 * lop - 0.12 * lop - vekt * 0.03 * ro;
    Z.vk = Math.max(0, -c) * 1.5 * lop + 0.16 * lop + 0.03;
    Z.hl = -g * 0.9 * lop - 0.12 * lop + vekt * 0.03 * ro;
    Z.hk = Math.max(0, c) * 1.5 * lop + 0.16 * lop + 0.03;
    Z.senk = 0.02 * lop - Math.abs(g) * 0.075 * lop + (0.006 - pust * 0.006) * ro;
    if (f.holder && f.slag < 0) {
        const h = f.holder === 'kost' ? 0 : 1;
        Z.hs = Z.hs * 0.55 - 0.25 * h;
        Z.ha = -0.75 * h - 0.5 * lop;
        Z.hh = 0.35;
    }
    if (f.rolle) {
        mot(ROLLER[f.rolle].pose, 1);
        Z.ha += 0.05 * Math.sin(t * 1.9 + u);
        Z.va += 0.04 * Math.sin(t * 1.5 + u * 2);
        if (f.gjor === 'prate') {
            Z.nikk += 0.07 * Math.sin(t * 4.1 + u);
            Z.hs += 0.16 * Math.sin(t * 2.6 + u);
            Z.se *= 0.4;
        }
    }
    if (f.rolle && f.gjor === 'vinke' && ROLLER[f.rolle].vink) hilse(f, t, u);
    else if (f.gjor && !(f.rolle && f.gjor === 'prate')) syssel(f, t, u);
    if (f.spiser > 0) {
        const s = Math.min(1, f.spiser * 6, (1 - Math.min(1, f.spiser)) * 8 + 0.2),
            tygg = Math.sin(t * 17);
        mot(
            p({
                hs: -1.55,
                hr: 0.62,
                hu: 0,
                ha: -1.95 + tygg * 0.1,
                hh: 0.2,
                nikk: 0.1 + tygg * 0.05,
                se: 0,
            }),
            s
        );
    }
    if (f.kast > 0) {
        const s = 1 - f.kast / 0.34,
            v = jevn(s, 0.2, 0.62);
        mot(
            p({
                hs: bland(-3.5, -0.7, v),
                hr: bland(-0.3, 0.35, v),
                hu: 0,
                ha: bland(-1.3, -0.15, v),
                vs: bland(-1.5, 0.6, v),
                vu: 0.35,
                va: -0.4,
                vri: bland(-0.75, 0.6, v),
                boy: bland(-0.2, 0.35, v),
                nikk: 0,
            }),
            Math.min(1, s * 9, (1 - s) * 5)
        );
    }
    if (f.slag >= 0) {
        const s = f.slag,
            [a, b, e] = hugget(f),
            x = (n: number) => n * n;
        if (s < 0.26) mot(a, 1 - x(1 - s / 0.26));
        else if (s < 0.42) {
            mot(a, 1);
            mot(b, x((s - 0.26) / 0.16));
        } else if (s < 0.64) {
            mot(b, 1);
            mot(e, 1 - x(1 - (s - 0.42) / 0.22));
        } else mot(e, 1 - jevn(s, 0.64, 1));
        // Et steg fram i slaget når du står stille.
        const steg = jevn(s, 0.2, 0.42) * (1 - jevn(s, 0.66, 1)) * ro,
            vs = f.kombo === 2 ? -1 : 1;
        mot(
            vs > 0
                ? p({ vl: -0.75, vk: 0.75, hl: 0.62, hk: 0.3 })
                : p({ hl: -0.75, hk: 0.75, vl: 0.62, vk: 0.3 }),
            steg
        );
        Z.nikk -= Z.boy * 0.5 * (steg + 0.2);
        Z.se = -Z.vri * 0.8;
    }
    // Skjoldet holdes foran kroppen, også midt i et slag.
    if (m.skjold > 0 && f.utstyr?.skjold)
        mot(p({ vs: -0.62, vr: -0.2, vu: 0.34, va: -1.3 }), m.skjold * (f.slag < 0 ? 0.9 : 0.75));
    if (f.fisker >= 0) {
        const s = f.fisker,
            ut = jevn(s, 0.12, 0.2),
            inn = jevn(s, 0.9, 0.97),
            rykk = Math.sin(t * 2.4) * 0.03;
        const hs = bland(bland(-2.6, -0.85 + rykk, ut), -1.7, inn);
        mot(
            p({
                hs,
                hr: 0.25,
                hu: 0,
                ha: bland(-1.2, -0.75, ut),
                hh: bland(-0.4, 0.25, ut),
                vs: hs - 0.1,
                vr: -0.5,
                vu: 0,
                va: -0.95,
                vri: bland(-0.35, 0.05, ut),
                boy: bland(-0.2, 0.06, ut) - 0.25 * inn,
                hl: -0.2,
                hk: 0.2,
                vl: 0.15,
                vk: 0.12,
                senk: 0.03,
                nikk: 0.12,
                se: 0,
            }),
            Math.min(1, s * 14)
        );
    }
    if (m.lande > 0)
        mot(
            p({
                senk: 0.24,
                hl: -0.95,
                hk: 1.5,
                vl: -0.75,
                vk: 1.35,
                boy: 0.42,
                hu: -0.7,
                vu: 0.7,
            }),
            m.lande * 0.8
        );
    if (f.luft > 0.01) {
        const o = jevn(f.vy, -3, 3),
            v = Math.sin(t * 15) * 0.28;
        mot(
            p({
                hs: bland(-0.5 + v, -2.35, o),
                hr: 0,
                hu: bland(-1.55, -0.45, o),
                ha: bland(-0.4, -0.7, o),
                vs: bland(-0.5 - v, -2.0, o),
                vr: 0,
                vu: bland(1.55, 0.5, o),
                va: bland(-0.4, -0.8, o),
                hl: bland(-0.75, 0.35, o),
                hk: bland(1.15, 0.8, o),
                vl: bland(-0.25, -1.15, o),
                vk: bland(0.7, 1.5, o),
                vri: 0,
                boy: bland(0.1, 0.02, o),
                nikk: bland(0.25, -0.25, o),
                se: 0,
                senk: 0,
            }),
            f.luft * (f.slag >= 0 ? 0.5 : 1)
        );
    }
    if (f.klatrer > 0.01)
        mot(
            p({
                hs: -2.75 + 0.42 * g,
                hr: 0.1,
                hu: -0.22,
                ha: -0.75 - 0.5 * g,
                vs: -2.75 - 0.42 * g,
                vr: -0.1,
                vu: 0.22,
                va: -0.75 + 0.5 * g,
                hl: -1.05 - 0.45 * g,
                hk: 1.55 + 0.35 * g,
                vl: -1.05 + 0.45 * g,
                vk: 1.55 - 0.35 * g,
                vri: g * 0.14,
                boy: 0.1,
                hell: g * 0.07,
                nikk: -0.42,
                se: 0,
                senk: 0.05,
            }),
            f.klatrer
        );
    if (f.svever > 0.01) {
        const v = Math.sin(t * 2.3) * 0.1;
        mot(
            p({
                hs: -2.95,
                hr: 0,
                hu: -0.24,
                ha: -0.12,
                vs: -2.95,
                vr: 0,
                vu: 0.24,
                va: -0.12,
                vri: 0,
                boy: -0.08,
                hell: 0,
                hl: 0.38 + v,
                hk: 0.5 - v,
                vl: 0.16 - v,
                vk: 0.75 + v,
                nikk: -0.35,
                se: 0,
                senk: 0,
            }),
            f.svever
        );
    }
    if (f.svommer > 0.01) {
        const w = t * 5.2,
            frem = Math.min(1, f.fart * 1.6),
            pl = Math.sin(t * 9) * 0.35;
        mot(
            p({
                hs: bland(-0.9 + Math.sin(t * 3) * 0.25, -Math.PI - (w % (Math.PI * 2)), frem),
                hr: 0,
                hu: bland(-0.95, -0.2, frem),
                ha: bland(-0.7, -0.35, frem),
                vs: bland(-0.9 - Math.sin(t * 3) * 0.25, -(w % (Math.PI * 2)), frem),
                vr: 0,
                vu: bland(0.95, 0.2, frem),
                va: bland(-0.7, -0.35, frem),
                hl: pl * 0.8,
                hk: 0.35 - pl * 0.4,
                vl: -pl * 0.8,
                vk: 0.35 + pl * 0.4,
                vri: 0.28 * Math.sin(w) * frem,
                boy: 0,
                nikk: bland(-0.3, -1.05, frem),
                se: 0,
                senk: 0,
            }),
            f.svommer
        );
    }
    if (f.rull > 0)
        mot(
            p({
                hs: -1.2,
                hr: 0.4,
                hu: 0,
                ha: -1.7,
                vs: -1.2,
                vr: -0.4,
                vu: 0,
                va: -1.7,
                hl: -1.75,
                hk: 2.2,
                vl: -1.75,
                vk: 2.2,
                boy: 0.75,
                vri: 0,
                hell: 0,
                nikk: 0.6,
                se: 0,
                senk: 0,
            }),
            Math.min(1, (0.38 - f.rull) * 14, f.rull * 9 + 0.15)
        );
    if (f.loft > 0)
        mot(
            p({
                hs: -2.85,
                hr: 0,
                hu: -0.1,
                ha: -0.25,
                vs: -2.85,
                vr: 0,
                vu: 0.1,
                va: -0.25,
                vri: 0,
                boy: -0.1,
                hell: 0,
                nikk: -0.22,
                se: 0,
                hl: -0.05,
                hk: 0.05,
                vl: 0.12,
                vk: 0.1,
                senk: -0.015,
            }),
            f.loft
        );
    if (m.treff > 0)
        mot(
            p({
                boy: -0.42,
                hs: -0.7,
                hu: -0.95,
                vs: -0.9,
                vu: 0.95,
                va: -0.5,
                nikk: -0.35,
                hl: 0.25,
                vl: -0.4,
                vk: 0.5,
            }),
            m.treff
        );
    if (f.ned > 0)
        mot(
            p({
                hs: -0.25,
                hr: 0,
                hu: -1.15,
                ha: -0.35,
                vs: -0.45,
                vr: 0,
                vu: 0.8,
                va: -0.6,
                hl: -0.12,
                hk: 0.12,
                vl: -0.4,
                vk: 0.75,
                boy: 0,
                vri: 0,
                hell: 0,
                nikk: 0.15,
                se: 0.4,
                senk: 0,
            }),
            f.ned
        );
};
/** De som har noe i høyre hånd, vinker med den venstre, eller nikker og bukker litt. */
const hilse = (f: Figur, t: number, u: number) => {
    const s = Math.sin(t * 8 + u);
    if (ROLLER[f.rolle!].vink === 'venstre')
        mot(p({ vs: -2.9, vr: 0, vu: 0.25 + s * 0.32, va: -0.35 + s * 0.2, nikk: -0.05 }), 1);
    else {
        const b = 0.5 + 0.5 * Math.sin(t * 4.2 + u);
        Z.boy += 0.13 * b;
        Z.nikk += 0.16 * b;
        Z.senk += 0.02 * b;
        Z.se = 0;
    }
};
/** Folk i byen har noe å gjøre på. */
const syssel = (f: Figur, t: number, u: number) => {
    const s = Math.sin(t * 2.6 + u);
    if (f.gjor === 'vinke')
        mot(
            p({
                hs: -2.9,
                hr: 0,
                hu: -0.25 + Math.sin(t * 8 + u) * 0.32,
                ha: -0.35 + Math.sin(t * 8 + u) * 0.2,
                vs: 0.05,
                va: -0.9,
                vu: 0.55,
                nikk: -0.05,
            }),
            1
        );
    else if (f.gjor === 'prate')
        mot(
            p({
                hs: -0.55 + s * 0.35,
                hu: -0.25 - 0.2 * Math.sin(t * 1.7 + u),
                ha: -1.35 + s * 0.4,
                vs: -0.25 - 0.3 * Math.sin(t * 1.9 + u),
                va: -1.1,
                nikk: 0.07 * Math.sin(t * 4.1 + u),
            }),
            1
        );
    else if (f.gjor === 'peke')
        // Armen rett fram, med et lite rykk i hånda: der borte!
        mot(
            p({
                hs: -1.5 + 0.06 * Math.sin(t * 7 + u),
                hr: 0,
                hu: -0.08,
                ha: -0.06,
                nikk: -0.04,
                se: 0,
                boy: 0.05,
                vri: 0.12,
            }),
            1
        );
    else if (f.gjor === 'feie')
        mot(
            p({
                hs: -0.95 + s * 0.12,
                hr: 0.35 + s * 0.35,
                hu: 0,
                ha: -0.75,
                hh: 1.25,
                vs: -1.35,
                vr: -0.35 + s * 0.35,
                vu: 0,
                va: -0.7,
                vri: s * 0.3,
                boy: 0.22,
                nikk: 0.25,
                se: 0,
            }),
            1
        );
    else if (f.gjor === 'sitte')
        mot(
            p({
                hs: -0.75,
                hu: -0.1,
                ha: -0.65,
                vs: -0.75,
                vu: 0.1,
                va: -0.65,
                hl: -1.5,
                hk: 1.45,
                vl: -1.42,
                vk: 1.38,
                boy: 0.05,
                senk: 0.33,
            }),
            1
        );
    else if (f.gjor === 'ri')
        mot(
            p({
                hs: -0.85,
                hr: 0.1,
                hu: -0.12,
                ha: -0.5,
                vs: -0.85,
                vr: -0.1,
                vu: 0.12,
                va: -0.5,
                hl: -0.8,
                hk: 0.9,
                vl: -0.8,
                vk: 0.9,
                boy: 0.16,
            }),
            1
        );
    else if (f.gjor === 'hjelpe')
        // Bøyd over en venn, med begge hendene ned mot hen.
        mot(
            p({
                hs: -1.35 + s * 0.12,
                hu: -0.12,
                ha: -0.25,
                vs: -1.35 - s * 0.12,
                vu: 0.12,
                va: -0.25,
                hl: -0.85,
                hk: 1.2,
                vl: 0.1,
                vk: 0.75,
                boy: 0.62,
                senk: 0.16,
                nikk: 0.2,
            }),
            1
        );
    else if (f.gjor === 'juble')
        mot(
            p({
                hs: -2.9,
                hu: -0.3 + Math.sin(t * 11 + u) * 0.22,
                ha: -0.25,
                vs: -2.9,
                vu: 0.3 - Math.sin(t * 11 + u) * 0.22,
                va: -0.25,
                boy: -0.12,
                nikk: -0.18,
                senk: 0.05 * Math.abs(Math.sin(t * 11 + u)),
            }),
            1
        );
    else if (f.gjor === 'baere')
        mot(
            p({
                hs: -1.0,
                hr: 0.05,
                hu: -0.05,
                ha: -0.65,
                vs: -1.0,
                vr: -0.05,
                vu: 0.05,
                va: -0.65,
                boy: -0.1,
            }),
            1
        );
};

const HAARET = new Set<string>(FRISYRENE.flatMap((k) => [k, `${k}H`])),
    HVIT = new T.Color(3.2, 3.2, 3.2),
    EN = new T.Color(1, 1, 1),
    rot = new T.Matrix4(),
    bryst = new T.Matrix4(),
    A = new T.Matrix4(),
    B = new T.Matrix4(),
    C = new T.Matrix4(),
    lok = new T.Matrix4(),
    P = new T.Vector3(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    S = new T.Vector3();
/** Leddene i meter fra bakken. */
const HOFTE = 0.625,
    LAAR = 0.285,
    OVERARM = 0.232,
    UNDERARM = 0.205,
    KJOLEN = 0.52;

/** Bare de store delene kaster skygge. Resten synes ikke i skyggen likevel. */
const SKYGGE: Figurdel[] = [
    'laar',
    'legg',
    'overarm',
    'underarm',
    'kropp',
    'hode',
    'kappe',
    'ryggsekk',
    'vinge',
    'fjern',
];
/** På Enkel har de langt unna ingen skygge. Den er bare et par piksler. */
const LITE_SKYGGE: Figurdel[] = ['kropp', 'hode', 'laar', 'vinge'];

/** Legger den grove formen etter den fine i samme buffer, så skyggen kan tegne den i stedet. */
const medSkygge = (fin: T.BufferGeometry, grov: T.BufferGeometry) => {
    const g = new T.BufferGeometry(),
        n = fin.attributes.position.count,
        m = grov.attributes.position.count;
    for (const k in fin.attributes) {
        const a = fin.attributes[k],
            l = new Float32Array((n + m) * a.itemSize);
        l.set(a.array);
        l.set(grov.attributes[k].array, n * a.itemSize);
        g.setAttribute(k, new T.BufferAttribute(l, a.itemSize));
    }
    g.setDrawRange(0, n);
    return { g, skygge: () => g.setDrawRange(n, m), vanlig: () => g.setDrawRange(0, n) };
};

export class Folk {
    /** Delene som tegnes, i to utgaver: fine til dem som er nær, og grove til resten. */
    private sett_: Partial<Record<Figurdel | Hatthaar, T.InstancedMesh>>[] = [{}, {}];
    /** Alt fra samlingen, i ett tegnekall. */
    readonly stas: Stas;
    /** Rustning, våpen og sekk. */
    private utrustning: Utrustning;
    private naa = 0;
    /** De som står foran kameraet mens du feirer noe, tegnes ikke. */
    skjul: ((f: Figur) => boolean) | null = null;
    /** Får vite om hver figur som er i bildet. Navnene over hodet bruker det. */
    vist: ((f: Figur) => void) | null = null;
    /** Hvor enkel figuren som tegnes nå, er: 0 har alle detaljene, og 3 er den minste. */
    private niva: 0 | Niva = 0;
    private rust: Utgave = 0;
    /** Kroppen ligger i mengden, sammen med alle de andre på samme nivå. */
    private iMengden = false;
    private mengde: Mengde | null = null;
    /** Hvor langt unna alle i forrige bilde var, og hvor langt ut de nærmeste av dem står. */
    private avstand: number[] = [];
    private lengst = [Infinity, Infinity, Infinity];
    /** Den som alt har detaljene, beholder dem til to har gått forbi. Da blinker ingen fram og tilbake. */
    private slipp = [Infinity, Infinity, Infinity];
    /** Hvor mange piksler en meter er, en meter unna kameraet. */
    skjerm = 740;
    /** Der kameraet er. Uten det tegnes alle fint, også langt borte. */
    oye: { x: number; y: number; z: number } | null = null;
    /** Eleven selv: alltid med alle detaljer, også når kameraet trekker seg unna mens du flyr. */
    selv: Figur | null = null;
    /** Lenger unna enn dette tegnes folk som én enkel form. */
    langt = 27;
    /** På Enkel får ingen de fineste delene. */
    enkel = false;
    /** Klærne og tingene til dem som har en jobb. */
    private roller: Partial<Record<string, T.InstancedMesh>> = {};
    /** Former med både det som synes og skyggen. De hører bare til denne flokken. */
    private egne: T.BufferGeometry[] = [];
    private til: T.Object3D;
    // Uten årer og sprekker: hud og kjole er verken tre eller stein.
    private vanlig = folkestoff({}, 0);
    private tosidig = folkestoff({ side: T.DoubleSide }, 0);
    /** Bare til bildene i vinduene: ekstra glatte former, som kastes etterpå. */
    private glatt: boolean;
    /** `straks` er til stillbilder: alt må være bygd før bildet tas. */
    constructor(til: T.Object3D, glatt = false, straks = glatt) {
        this.til = til;
        this.glatt = glatt;
        this.stas = new Stas(til, straks);
        if (!straks) bestillMengden();
        this.utrustning = new Utrustning(til, this.stas);
    }
    private form<X>(vanlig: () => X, fin: () => X) {
        if (!this.glatt) return vanlig();
        GLATT.paa = true;
        const g = fin();
        GLATT.paa = false;
        return g;
    }
    /** Lager én del første gang noen trenger den. */
    private lag(k: Figurdel | Hatthaar) {
        const to = ['laar', 'legg', 'overarm', 'underarm', 'haand'].includes(k),
            under = k.endsWith('H'),
            del = (under ? k.slice(0, -1) : k) as Figurdel,
            g = this.form(
                // På lang avstand er alle en liten, enkel form.
                () => (k === 'fjern' ? stasform('folk:fjern', 2) : figurdeler(this.naa === 1)[del]),
                () => glattdel(del)
            ),
            skygge = (kvalitet.hoy ? SKYGGE : LITE_SKYGGE).includes(del),
            // Skyggen er mye grovere enn bildet, så den tegnes av en form med få trekanter.
            par =
                skygge && !under && !this.glatt && k !== 'fjern'
                    ? medSkygge(
                          g,
                          kvalitet.niva > 1 ? figurdeler(true)[del] : stasform(`folk:${del}`, 2)
                      )
                    : null,
            n = new T.InstancedMesh(
                par?.g ?? (under ? trykt(g) : g),
                k === 'kappe' || k === 'vinge' || k === 'maske' ? this.tosidig : this.vanlig,
                to ? MAKS * 2 : MAKS
            );
        n.castShadow = skygge;
        if (par) {
            n.onBeforeShadow = par.skygge;
            n.onAfterShadow = par.vanlig;
            this.egne.push(par.g);
        }
        n.receiveShadow = k !== 'oyne';
        n.renderOrder = ETTER_OYET;
        n.frustumCulled = false;
        n.instanceMatrix.setUsage(T.DynamicDrawUsage);
        n.setColorAt(0, HVIT);
        n.count = 0;
        this.til.add(n);
        return (this.sett_[this.naa][k] = n);
    }
    private tykk = { value: 0 };
    private omriss = omrisstoff(this.tykk);
    private rammer = new Map<T.InstancedMesh, T.InstancedMesh>();
    /** Det skjermkortet må kunne før noen trenger omrisset. */
    prover = () => {
        const [m, skygge] = mengdestoffer();
        return [prove(this.omriss), prove(m, false, skygge)];
    };
    /** Et lyst omriss rundt den som nettopp ble tegnet, hvis hen var den første. `styrke` er 0-1. */
    ramme(styrke: number) {
        for (const r of this.rammer.values()) r.visible = false;
        if (styrke < 0.05) return;
        this.tykk.value = 0.034 * styrke;
        for (const s of this.sett_)
            for (const k in s) {
                const n = s[k as Figurdel]!;
                if (!n.count || k === 'oyne') continue;
                let r = this.rammer.get(n);
                if (!r) {
                    r = new T.InstancedMesh(n.geometry, this.omriss, 2);
                    r.renderOrder = ETTER_OYET;
                    r.frustumCulled = false;
                    r.instanceMatrix.setUsage(T.DynamicDrawUsage);
                    this.rammer.set(n, r);
                    this.til.add(r);
                }
                const l = Math.min(2, n.count) * 16;
                r.instanceMatrix.array.set(n.instanceMatrix.array.subarray(0, l));
                r.instanceMatrix.needsUpdate = true;
                r.count = l / 16;
                r.visible = true;
            }
    }
    private *alle() {
        for (const s of this.sett_) for (const k in s) yield s[k as Figurdel | Hatthaar]!;
        for (const k in this.roller) yield this.roller[k]!;
    }
    /** Legger en del av rolledrakten på plass. */
    private paakledd(r: Rolle, d: Rolledel, m: T.Matrix4) {
        if (!ROLLER[r].deler[d]) return;
        let n = this.roller[r + d];
        if (!n) {
            const g = this.form(
                () => rolledeler(r)[d]!,
                () => glattrolle(r, d)
            );
            n = this.roller[r + d] = new T.InstancedMesh(g, this.tosidig, 4);
            n.renderOrder = ETTER_OYET;
            n.frustumCulled = false;
            n.castShadow = kvalitet.hoy && d !== 'bryst';
            n.receiveShadow = true;
            n.setColorAt(0, EN);
            this.til.add(n);
            n.count = 0;
        }
        if (n.count >= 4) return;
        m.toArray(n.instanceMatrix.array, n.count * 16);
        EN.toArray(n.instanceColor!.array, n.count * 3);
        n.count++;
    }
    /** Det som er i hånda, står rett opp uansett hvordan armen er bøyd. */
    private iHaand(r: Rolle, d: 'hoyre' | 'venstre', arm: T.Matrix4) {
        P.set(0, -UNDERARM - 0.045, 0.01).applyMatrix4(arm);
        this.paakledd(r, d, lok.copy(bryst).setPosition(P));
    }
    /** Legger en del på plass i forhold til `b`, og gir plassen videre i `ut` til den neste delen. */
    private legg(
        k: Figurdel | null,
        b: T.Matrix4,
        ut: T.Matrix4,
        x: number,
        y: number,
        z: number,
        rx: number,
        ry: number,
        rz: number,
        sx: number,
        sy: number,
        sz: number,
        c: T.Color
    ) {
        lok.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz));
        ut.multiplyMatrices(b, lok);
        if (k) this.sett(k, ut, c);
        return ut;
    }
    private sett(k: Figurdel | Hatthaar, m: T.Matrix4, c: T.Color) {
        if (this.iMengden && this.mengde!.har(k)) return this.mengde!.legg(k, m, c);
        // Under en hatt ser du bare kanten av håret, så der holder det alltid med den grove formen.
        if (HAARET.has(k) && (this.iMengden || (this.rust && k.endsWith('H')))) {
            const id = `folk:${k}` as const;
            if (this.stas.har(id, this.rust)) return this.stas.legg(id, m, this.rust, c, false);
        }
        const n = this.sett_[this.naa][k] ?? this.lag(k);
        if (n.count >= n.instanceMatrix.count) return;
        m.toArray(n.instanceMatrix.array, n.count * 16);
        c.toArray(n.instanceColor!.array, n.count * 3);
        n.count++;
    }
    tom() {
        for (const n of this.alle()) n.count = 0;
        this.stas.tom();
        this.utrustning.tom();
        this.mengde?.tom();
    }
    ferdig() {
        this.stas.ferdig();
        this.mengde?.ferdig();
        this.utrustning.ferdig(felles.tid.value);
        // Står en hel klasse tett, er det bare de nærmeste som får alle detaljene.
        const l = this.avstand.sort((a, b) => a - b),
            grense = (n: number) => (l.length > n ? (l[n - 1] + l[n]) / 2 : Infinity);
        (this.enkel ? LITEMANGE : MANGE).forEach((n, i) => {
            this.lengst[i] = n ? grense(n) : 0;
            this.slipp[i] = n ? grense(n + 1) : 0;
        });
        l.length = 0;
        for (const n of this.alle()) {
            n.visible = n.count > 0;
            if (!n.count) continue;
            n.instanceMatrix.clearUpdateRanges();
            n.instanceMatrix.addUpdateRange(0, n.count * 16);
            n.instanceMatrix.needsUpdate = true;
            n.instanceColor!.clearUpdateRanges();
            n.instanceColor!.addUpdateRange(0, n.count * 3);
            n.instanceColor!.needsUpdate = true;
        }
    }
    /** Hvor enkel kan figuren være uten at det synes? Det kommer an på hvor stor den er i bildet. */
    private velg(f: Figur, d: number) {
        const hoy = (1.75 * f.stor * this.skjerm) / Math.max(d, 0.5),
            for_ = f.m.niva;
        let n = 0;
        while (
            n < 3 &&
            (for_ <= n
                ? hoy * SLARK < PIKSLER[n] || d >= this.slipp[n]
                : hoy < PIKSLER[n] || d > this.lengst[n])
        )
            n++;
        const selv = f === this.selv;
        if (selv) n = this.enkel ? 1 : 0;
        // Er det fullt, får den en enklere form.
        this.iMengden = n > 0 && !selv;
        if (this.iMengden) {
            this.mengde ??= new Mengde(this.til);
            while (n < 3 && !this.mengde.ny(n as Niva)) n++;
            if (n === 3) this.iMengden = this.mengde.ny(3);
        }
        f.m.niva = this.niva = n as 0 | Niva;
        this.naa = n ? 1 : 0;
        const over = (grense: number, u: Utgave) =>
            hoy * (f.m.rust <= u ? SLARK : 1) > grense ? u : null;
        f.m.rust = this.rust =
            n > 1 || selv
                ? (n as Utgave)
                : n
                  ? (over(RUSTGROV, 1) ?? 1.5)
                  : (over(RUSTFIN, 0) ?? 1);
    }
    /** Kroppen henger litt etter: den lener seg i svingen, bremser og bøyer knærne når den lander. */
    private husk(f: Figur, t: number) {
        const m = f.m,
            dt = klem(t - m.t, 0, 0.1);
        m.t = t;
        if (dt <= 0) return;
        const snu = klem(vinkel(m.r, f.r) / dt / 7, -1, 1) * Math.min(1, f.fart),
            ned = klem((m.fart - f.fart) / dt / 6, -0.3, 1);
        m.r = f.r;
        m.fart = f.fart;
        m.hell += (snu - m.hell) * Math.min(1, dt * 9);
        m.brems += (ned - m.brems) * Math.min(1, dt * 11);
        if (f.blink > 0 && m.blink <= 0) m.treff = 1;
        m.blink = f.blink;
        m.treff = Math.max(0, m.treff - dt * 3.6);
        if (m.luft > 0.6 && f.luft < m.luft - 0.05 && f.svommer < 0.1)
            m.lande = Math.max(m.lande, 1);
        m.luft = f.luft;
        m.lande = Math.max(0, m.lande - dt * 4.2);
        m.ut += ((f.svever > 0.3 ? 1 : 0) - m.ut) * Math.min(1, dt * 11);
        m.skjold = klem(m.skjold + (skjoldFramme(f) ? dt : -dt) * 6, 0, 1);
        f.spiser = Math.max(0, f.spiser - dt);
    }
    tegn(f: Figur) {
        const g = f.stor,
            t = felles.tid.value;
        if (this.skjul?.(f)) return;
        this.husk(f, t);
        let naer = true;
        if (this.oye) {
            const dx = f.x - this.oye.x,
                dz = f.z - this.oye.z;
            if (!synes(f.x, f.y + g, f.z, 1.5 * g, 3)) return;
            this.vist?.(f);
            naer = dx * dx + dz * dz < OYNE * OYNE;
            const d = Math.hypot(dx, dz);
            if (d > this.langt && !f.helt) {
                const bob = Math.abs(Math.sin(f.fase)) * 0.08 * f.fart;
                lok.compose(
                    P.set(f.x, f.y + bob + f.hopp, f.z),
                    Q.setFromEuler(E.set(f.fart * 0.14 - f.ned * 1.4, f.r, 0, 'YXZ')),
                    S.setScalar(g)
                );
                this.iMengden = false;
                this.naa = 1;
                this.sett('fjern', lok, f.blink > 0 ? HVIT : f.f.kjole);
                // Den som svever, ser du på vingen, uansett hvor langt unna.
                if (f.svever > 0.3 && !VINGEDEL[f.stas.vinge ?? '']) {
                    rot.copy(lok);
                    const farge = f.f.kappe ?? f.f.kjole;
                    this.legg('vinge', rot, A, 0, 1.6, 0.02, -0.22, 0, 0, 1, 1, 1, farge);
                    lok.copy(rot);
                }
                // Hatten, kappa og vingen er det du kjenner folk på når de er langt unna.
                if (d < STASEN) {
                    this.fjernstas(f, t);
                    this.utrustning.fjernt(f, rot, f.f.kjole);
                }
                return;
            }
            if (f !== this.selv) this.avstand.push(d);
            this.velg(f, d);
        }
        stilling(f, t);
        const m = f.m,
            rull = f.rull > 0 ? 1 - f.rull / 0.38 : 0,
            sv = f.svommer,
            frem = Math.min(1, f.fart * 1.6),
            legges = sv * bland(0.35, 1.22, frem),
            // Punktet kroppen vrir seg rundt: midt på når den ruller eller svømmer, ellers føttene.
            midt = rull ? 0.56 : sv * 0.95,
            fall = f.ned > 0 ? f.ned + Math.sin(Math.min(1, f.ned) * Math.PI) * 0.12 : 0,
            c = (q: T.Color) => (f.blink > 0 ? HVIT : q),
            vakl = f.vakler ?? 0,
            hell = f.svever * -m.hell * 0.6 + vakl * Math.sin(t * 17) * 0.13 + (f.lener ?? 0);
        rot.compose(
            P.set(
                f.x,
                f.y + (midt + f.hopp + fall * 0.17 + sv * 0.06 * Math.sin(t * 2.1)) * g,
                f.z
            ),
            Q.setFromEuler(
                E.set(
                    rull * 6.283 +
                        legges -
                        fall * 1.45 +
                        f.svever * (0.32 + (f.stuper ?? 0) * 0.95) +
                        vakl * Math.sin(vakl * 9) * 0.34,
                    f.r,
                    hell,
                    'YXZ'
                )
            ),
            S.set(g * (1 + f.kvetsj), g * (1 - f.kvetsj * 0.9), g * (1 + f.kvetsj))
        );
        const y0 = -midt - Z.senk,
            // Hattene og kappene er rikere enn resten av figuren, så de blir enkle litt før.
            grov = this.niva === 1 ? this.rust : this.niva,
            rust = this.rust,
            liv: Liv = { t, fart: f.fart, vei: f.fase, sving: m.hell, fro: f.id * 1.7 };
        // Vingen først, i samme retning som kroppen, men ikke med i svaiet.
        if (m.ut > 0.02) {
            const b = m.ut * (1 + 0.12 * Math.sin(m.ut * Math.PI)),
                egen = VINGEDEL[f.stas.vinge ?? ''];
            this.legg(
                egen ? null : 'vinge',
                rot,
                A,
                0,
                1.6,
                0.02,
                -0.22 + Math.sin(t * 2.3) * 0.03,
                0,
                0,
                0.12 + 0.88 * b,
                0.35 + 0.65 * b,
                0.3 + 0.7 * b,
                f.f.kappe ?? f.f.kjole
            );
            if (egen) this.stas.legg(egen, A, grov);
        }
        const utst = f.utstyr,
            U = this.utrustning,
            blink = c(EN),
            bukse = c(beinfarge(utst, f.f.bukse)),
            hud = c(f.f.hud),
            hand = c(handfarge(utst, f.f.hud)),
            egen = c(f.f.kjole),
            tray = c(ermefarge(utst, f.f.kjole));
        for (const s of [-1, 1]) {
            const l = s < 0 ? Z.hl : Z.vl,
                k = s < 0 ? Z.hk : Z.vk;
            this.legg(
                'laar',
                rot,
                A,
                s * 0.1,
                HOFTE + y0,
                0,
                l,
                s * 0.08,
                s * (f.gjor === 'ri' ? 0.85 : 0.03),
                1,
                1,
                1,
                bukse
            );
            this.legg('legg', A, B, 0, -LAAR, 0, k, 0, 0, 1, 1, 1, bukse);
            if (utst) U.skinne(f, 'legg', B, s as 1 | -1, rust, blink);
        }
        this.legg(
            // Brynja dekker hele kjolen. Du selv har den på innerst, for den trengs til omrisset
            // når noe står foran deg.
            utst?.klaer && f !== this.selv ? null : 'kropp',
            rot,
            bryst,
            0,
            KJOLEN + y0,
            0,
            Z.boy,
            Z.vri,
            Z.hell,
            1,
            1 + Math.sin(t * 2.1 + f.id * 1.7) * 0.006,
            1,
            egen
        );
        if (utst?.klaer) {
            U.bryst(f, bryst, rust, egen);
            // På Enkel er det bare kjolen som kaster skygge.
            if (this.iMengden && !kvalitet.hoy) this.mengde!.skygge(bryst);
        }
        this.legg('hode', bryst, C, 0, 0.675, 0.01, Z.nikk, Z.se, -Z.hell * 0.6, 1, 1, 1, hud);
        const hatt = f.maske ? undefined : f.stas.hatt;
        this.sett(
            dekkerHaaret(hatt) || hjelmen(f) ? `${f.hode}H` : f.hode,
            C,
            c(f.hode === 'lue' ? f.f.kjole : f.f.haar)
        );
        if (hatt) this.stas.hatt(hatt, C, grov, liv);
        U.hjelm(f, C, rust, egen);
        if (f.rolle && naer) {
            this.paakledd(f.rolle, 'hode', C);
            this.paakledd(f.rolle, 'bryst', bryst);
            if (this.glatt) this.paakledd(f.rolle, 'bak', bryst);
        }
        if (f.maske) this.sett('maske', C, c(EN));
        else if (naer) {
            const b = (t + f.id * 1.31) % (2.6 + (f.id % 5) * 0.5),
                lukket =
                    f.ned > 0.6 || m.treff > 0.5
                        ? 0.14
                        : b < 0.13
                          ? 0.12 + Math.abs(b - 0.065) * 13
                          : 1;
            this.legg('oyne', C, A, 0, 0.278, 0, 0, 0, 0, 1, Math.min(1, lukket), 1, EN);
        }
        const kappedel = KAPPEDEL[f.stas.kappe ?? ''] ?? f.f.kappedel;
        if (f.f.kappe || kappedel)
            this.legg(
                kappedel ? null : 'kappe',
                bryst,
                A,
                0,
                0.645,
                -0.03,
                0.1 + f.fart * 0.62 + f.luft * 0.7 + Math.sin(t * 5 + f.id) * 0.05 * (1 + f.fart),
                Z.vri * -0.3,
                m.hell * 0.2,
                1,
                1,
                1,
                c(f.f.kappe ?? EN)
            );
        if (kappedel) this.stas.legg(kappedel, A, grov);
        // Kappa skjuler sekken, så folk ser kappa. En sekk fra samlingen vil du vise fram.
        const medKappe = !!(kappedel || f.f.kappe),
            skjult = !!kappedel && !f.stas.sekk,
            sekk = utst && !skjult ? utst.sekk : 0,
            egenSekk = !!f.stas.sekk && (!!sekk || (!utst && !!f.f.sekk));
        if (egenSekk) {
            lok.makeRotationZ(Math.sin(f.fase) * 0.03 * f.fart);
            this.stas.sekk(f.stas.sekk!, A.multiplyMatrices(bryst, lok), grov, liv);
        } else if (sekk) U.sekk(f, bryst, sekk, rust, blink);
        else if (!utst && f.f.sekk && !skjult) this.veisekk(f, bryst, c(f.f.sekk));
        /* armene, og det høyre hånd holder */
        this.legg('overarm', bryst, A, 0.235, 0.565, 0, Z.vs, Z.vr, Z.vu, 1, 1, 1, tray);
        this.legg('underarm', A, B, 0, -OVERARM, 0, Z.va, 0, 0, 1, 1, 1, tray);
        this.legg('haand', B, C, 0, -UNDERARM, 0, 0, 0.4, 0, 1, 1, 1, hand);
        if (f.rolle && naer) this.iHaand(f.rolle, 'venstre', B);
        const bak = utst ? U.rygg(f, egenSekk ? 0 : sekk, egenSekk, medKappe) : 0;
        if (utst) {
            U.skulder(f, bryst, 1, Z.vs, Z.vu, rust, blink);
            U.skinne(f, 'arm', B, 1, rust, blink);
            if (utst.skjold)
                U.skjold(f, bryst, B, bak + (utst.vaapen && !f.holder ? 0.1 : 0.05), rust, egen);
        }
        this.legg('overarm', bryst, A, -0.235, 0.565, 0, Z.hs, Z.hr, Z.hu, 1, 1, 1, tray);
        this.legg('underarm', A, B, 0, -OVERARM, 0, Z.ha, 0, 0, 1, 1, 1, tray);
        this.legg('haand', B, C, 0, -UNDERARM, 0, 0, -0.4, 0, 1, 1, 1, hand);
        if (utst) {
            U.skulder(f, bryst, -1, Z.hs, Z.hu, rust, blink);
            U.skinne(f, 'arm', B, -1, rust, blink);
        }
        if (f.rolle && naer && !f.holder) this.iHaand(f.rolle, 'hoyre', B);
        const fri =
                f.kast <= 0 &&
                !rull &&
                f.klatrer < 0.4 &&
                f.svever < 0.4 &&
                sv < 0.4 &&
                f.spiser <= 0,
            slaass = iKamp(f),
            // Et våpen fra samlingen går foran det du har smidd. Du velger selv hvordan du ser ut.
            eget = VAAPENDEL[f.stas.vaapen ?? ''];
        if (f.fisker >= 0)
            this.legg('stang', B, C, 0, -UNDERARM - 0.06, 0.02, Z.hh, 0, 0, 1, 1, 1, EN);
        else if (f.holder && fri) {
            if (f.holder === 'hammer' || f.holder === 'kost')
                this.legg(
                    f.holder,
                    B,
                    C,
                    0,
                    -UNDERARM - 0.055,
                    0.025,
                    Z.hh + 0.15,
                    0,
                    0,
                    1.12,
                    1.12,
                    1.12,
                    blink
                );
            else
                this.stas.paa(
                    (slaass && eget) || iHaanda(f),
                    B,
                    rust,
                    0,
                    -UNDERARM - 0.055,
                    0.025,
                    Z.hh + 0.15,
                    0,
                    0,
                    slaass && eget ? 1.05 : 1.12,
                    1,
                    slaass ? egen : blink
                );
        } else if (eget && utst?.vaapen) {
            // Den store enden stikker opp over skulderen, så alle ser hva du har.
            this.stas.legg(
                eget,
                C.multiplyMatrices(
                    bryst,
                    LENGER_BAK.makeTranslation(0, 0, -bak - 0.07).multiply(PAA_RYGGEN)
                ),
                grov
            );
        } else if (utst?.vaapen) U.vaapen(f, bryst, bak, rust, egen);
        if (utst && rust < 2) U.redskap(f, bryst, rust, egen);
        if (utst) U.sett(f, rot, grov, t);
        if (f.stas.folge && !f.alene) this.stas.folge(f, grov, t);
    }
    /** Bare klærne, uten noen inni: til bildet av dem i vinduet. */
    plagg(kjole: string, trinn: number, m: T.Matrix4) {
        const farge = new T.Color(kjole);
        this.niva = this.rust = 0;
        this.naa = 0;
        this.iMengden = false;
        if (!trinn) return this.sett('kropp', m, farge);
        this.stas.legg(`brynje${trinn}` as Stasdel, m, 0, farge);
        if (trinn < 2) return;
        for (const s of [1, -1])
            this.stas.legg(
                `skulder${trinn}` as Stasdel,
                A.makeRotationY(s > 0 ? 0 : Math.PI)
                    .setPosition(s * 0.225, 0.575, 0)
                    .premultiply(m)
            );
    }
    /** Det du ser av stasen på lang avstand, i den grove utgaven. `lok` er der figuren står. */
    private fjernstas(f: Figur, t: number) {
        const { hatt, kappe, vinge } = f.stas,
            liv: Liv = { t, fart: f.fart, vei: f.fase, sving: 0, fro: f.id * 1.7 };
        rot.copy(lok);
        if (hatt && !f.maske)
            this.stas.hatt(hatt, C.makeTranslation(0, 1.195, 0.01).premultiply(rot), 2, liv);
        const k = KAPPEDEL[kappe ?? ''] ?? f.f.kappedel;
        if (k) this.stas.paa(k, rot, 2, 0, 1.165, -0.03, 0.1 + f.fart * 0.5);
        const v = VINGEDEL[vinge ?? ''];
        if (f.svever > 0.3 && v) this.stas.paa(v, rot, 2, 0, 1.6, 0.02, -0.22);
    }
    /** Sekken til folk på veien, med en bylt til på toppen når den er full. */
    private veisekk(f: Figur, bryst: T.Matrix4, farge: T.Color) {
        const b = 0.86 + 0.34 * f.bunt,
            sleng = Math.sin(f.fase) * 0.03 * f.fart;
        this.legg('ryggsekk', bryst, A, 0, 0, 0, 0, 0, sleng, 1, 1, 1, farge);
        if (b > 1.02)
            this.legg(
                'ryggsekk',
                bryst,
                A,
                0,
                0.36,
                -0.12,
                0,
                0,
                0,
                0.62,
                0.62 * (b - 0.6),
                0.7,
                farge
            );
    }
    dispose() {
        for (const m of this.alle()) {
            m.removeFromParent();
            m.dispose();
            if (this.glatt) m.geometry.dispose();
        }
        for (const g of this.egne) g.dispose();
        for (const r of this.rammer.values()) {
            r.removeFromParent();
            r.dispose();
        }
        this.omriss.dispose();
        this.stas.dispose();
        this.utrustning.dispose();
        this.mengde?.dispose();
        this.vanlig.dispose();
        this.tosidig.dispose();
    }
}
/** Det figuren har i hånda. Folk uten eget utstyr får det som er vanligst i landet: jern. */
const iHaanda = (f: Figur): Stasdel => {
    const u = f.utstyr,
        slag = f.holder === 'oks' || f.holder === 'hakke' ? f.holder : 'vaapen';
    return `${slag}${(u && u[slag]) || (f.holder === 'klubbe' ? 1 : 3)}` as Stasdel;
};
/** En figur med jobb, ferdig kledd. */
export const nyRolle = (r: Rolle): Figur => {
    const f = nyFigur(ROLLER[r]);
    f.rolle = r;
    f.stor = ROLLER[r].stor ?? 1;
    return f;
};
