// Folk: hver kroppsdel er ett tegnekall for alle i synet, så hundre elever koster omtrent som én.
// Kroppen er et lite skjelett. Først regnes stillingen ut (`stilling`), så legges delene på plass.

import * as T from 'three';
import { bland, jevn, klem, rutetall, vinkel } from '../regler/tall';
import { REDSKAP, VAAPEN, type Utstyr } from '../regler/ting';
import { felles, stoff, kvalitet } from './bygg';
import { figurdeler, glattdel, type Figurdel } from './folkdeler';
import { GLATT } from './former';
import { ROLLER, glattrolle, rolledeler, type Rolle, type Rolledel } from './roller';
import type { Maal, Stil } from './stiler/felles';

const MAKS = 120,
    /** Lenger unna enn dette vises ikke øynene. */
    OYNE = 17;
export type Haar = 'skjegg' | 'fletter' | 'kort' | 'lue' | 'hale' | 'krolle';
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
    metall: T.Color;
    /** Det figuren eier. Klær, våpen på ryggen og verktøy tegnes etter dette. */
    utstyr: Utstyr | null;
    /** Det folk i byen holder på med. */
    gjor: 'hamre' | 'feie' | 'vinke' | 'prate' | 'sitte' | 'ri' | 'baere' | null;
    maske: boolean;
    /** Folk med en jobb har egne klær og noe i hendene. */
    rolle: Rolle | null;
    bunt: number;
    f: {
        kjole: T.Color;
        bukse: T.Color;
        hud: T.Color;
        haar: T.Color;
        kappe: T.Color | null;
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
    };
};
const HUD = ['#f7cfae', '#ecb98f', '#cf9468', '#a06a47', '#fbdcc2', '#7d4f35'],
    HAAR = ['#e9bd62', '#9a5730', '#d6752f', '#54392a', '#f3dfa8', '#382a36'],
    KJOLE = [
        '#d2553d',
        '#3f86b8',
        '#5ea566',
        '#e2a03c',
        '#8f69c4',
        '#c06f3e',
        '#469c95',
        '#d3738f',
    ];
export const tilfeldigUtseende = (r: () => number): Utseende => {
    const v = <X>(l: X[]) => l[Math.floor(r() * l.length)];
    return {
        kjole: v(KJOLE),
        bukse: v(['#6a5644', '#7b6d58', '#4a5870']),
        hud: v(HUD),
        haar: v(HAAR),
        hode: v(['skjegg', 'fletter', 'kort', 'hale', 'krolle', 'fletter', 'kort'] as Haar[]),
    };
};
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
    metall: new T.Color('#b8bcc6'),
    utstyr: null,
    gjor: null,
    maske: false,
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
        sekk: u.sekk ? new T.Color(u.sekk) : null,
    },
    m: { t: 0, r: 0, hell: 0, fart: 0, brems: 0, blink: 0, treff: 0, luft: 0, lande: 0, ut: 0 },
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
    if (f.gjor && !(f.rolle && f.gjor === 'prate')) syssel(f, t, u);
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

const HVIT = new T.Color(3.2, 3.2, 3.2),
    EN = new T.Color(1, 1, 1),
    MET = new T.Color(),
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
/** Der leddene sitter, i meter. En annen stil har andre mål, men det samme skjelettet. */
export const VANLIG: Maal = {
    hofte: 0.625,
    hofteX: 0.1,
    laar: 0.285,
    kropp: 0.52,
    skX: 0.235,
    skY: 0.565,
    over: 0.232,
    under: 0.205,
    ut: 0,
    hodeY: 0.675,
    hodeZ: 0.01,
    oyeY: 0.278,
    kappeY: 0.645,
    kappeZ: -0.03,
    ryggY: 0.7,
    ryggZ: -0.22,
    vaapen: 1,
    steg: 1,
};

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
const LITE_SKYGGE: Figurdel[] = ['kropp', 'hode', 'laar', 'vinge', 'fjern'];

export class Folk {
    /** Delene som tegnes, i to utgaver: fine til dem som er nær, og grove til resten. */
    private sett_: Partial<Record<Figurdel, T.InstancedMesh>>[] = [{}, {}];
    private naa = 0;
    /** Der kameraet er. Uten det tegnes alle fint, også langt borte. */
    oye: { x: number; y: number; z: number } | null = null;
    /** Lenger unna enn dette tegnes folk som én enkel form. */
    langt = 27;
    /** Så nær må de være for å få de fineste delene. 0 gir grove til alle. */
    fint = 11;
    /** Klærne og tingene til dem som har en jobb. */
    private roller: Partial<Record<string, T.InstancedMesh>> = {};
    private til: T.Object3D;
    private vanlig = stoff();
    private tosidig = stoff({ side: T.DoubleSide });
    /** Bare til bildene i vinduene: ekstra glatte former, som kastes etterpå. */
    private glatt: boolean;
    /** Et annet formspråk enn det vanlige. Se `stiler/`. */
    private stil: Stil | null;
    private maal: Maal;
    /** Streken rundt hver del, i stilene som har det. */
    private strek = new Map<T.InstancedMesh, T.InstancedMesh>();
    constructor(til: T.Object3D, glatt = false, stil: Stil | null = null) {
        this.til = til;
        this.glatt = glatt;
        this.stil = stil;
        this.maal = stil?.maal ?? VANLIG;
        stil?.stoff?.(this.vanlig);
        stil?.stoff?.(this.tosidig);
    }
    /** Tegner streken rundt en del. Den deler plassene med delen selv. */
    private medStrek(n: T.InstancedMesh, maks: number) {
        if (!this.stil?.strek) return;
        const m = new T.InstancedMesh(n.geometry, this.stil.strek, maks);
        m.instanceMatrix = n.instanceMatrix;
        m.frustumCulled = false;
        m.count = 0;
        this.til.add(m);
        this.strek.set(n, m);
    }
    private form<X>(vanlig: () => X, fin: () => X) {
        if (!this.glatt) return vanlig();
        GLATT.paa = true;
        const g = fin();
        GLATT.paa = false;
        return g;
    }
    /** Lager én del første gang noen trenger den. */
    private lag(k: Figurdel) {
        const to = ['laar', 'legg', 'overarm', 'underarm', 'haand'].includes(k),
            n = new T.InstancedMesh(
                this.stil?.del(k, this.naa === 1) ??
                    this.form(
                        () => figurdeler(this.naa === 1)[k],
                        () => glattdel(k)
                    ),
                k === 'kappe' || k === 'vinge' || k === 'maske' ? this.tosidig : this.vanlig,
                to ? MAKS * 2 : MAKS
            );
        n.castShadow = (kvalitet.hoy ? SKYGGE : LITE_SKYGGE).includes(k);
        n.receiveShadow = k !== 'oyne';
        n.frustumCulled = false;
        n.instanceMatrix.setUsage(T.DynamicDrawUsage);
        n.setColorAt(0, HVIT);
        n.count = 0;
        this.til.add(n);
        if (k !== 'oyne') this.medStrek(n, to ? MAKS * 2 : MAKS);
        return (this.sett_[this.naa][k] = n);
    }
    private *alle() {
        for (const s of this.sett_) for (const k in s) yield s[k as Figurdel]!;
        for (const k in this.roller) yield this.roller[k]!;
    }
    /** Legger en del av rolledrakten på plass. */
    private paakledd(r: Rolle, d: Rolledel, m: T.Matrix4) {
        if (this.stil ? !this.stil.rolle(r, d) : !ROLLER[r].deler[d]) return;
        let n = this.roller[r + d];
        if (!n) {
            const g =
                this.stil?.rolle(r, d) ??
                this.form(
                    () => rolledeler(r)[d]!,
                    () => glattrolle(r, d)
                );
            n = this.roller[r + d] = new T.InstancedMesh(g, this.tosidig, 4);
            n.frustumCulled = false;
            n.castShadow = kvalitet.hoy && d !== 'bryst';
            n.receiveShadow = true;
            n.setColorAt(0, EN);
            this.til.add(n);
            n.count = 0;
            this.medStrek(n, 4);
        }
        if (n.count >= 4) return;
        m.toArray(n.instanceMatrix.array, n.count * 16);
        EN.toArray(n.instanceColor!.array, n.count * 3);
        n.count++;
    }
    /** Det som er i hånda, står rett opp uansett hvordan armen er bøyd. */
    private iHaand(r: Rolle, d: 'hoyre' | 'venstre', arm: T.Matrix4) {
        P.set(0, -this.maal.under - 0.045, 0.01).applyMatrix4(arm);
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
    private sett(k: Figurdel, m: T.Matrix4, c: T.Color) {
        const n = this.sett_[this.naa][k] ?? this.lag(k);
        if (n.count >= n.instanceMatrix.count) return;
        m.toArray(n.instanceMatrix.array, n.count * 16);
        c.toArray(n.instanceColor!.array, n.count * 3);
        n.count++;
    }
    tom() {
        for (const n of this.alle()) n.count = 0;
    }
    ferdig() {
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
        for (const [n, m] of this.strek) {
            m.count = n.count;
            m.visible = n.count > 0;
        }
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
        f.spiser = Math.max(0, f.spiser - dt);
    }
    tegn(f: Figur) {
        const g = f.stor,
            M = this.maal,
            t = felles.tid.value;
        this.husk(f, t);
        let naer = true;
        if (this.oye) {
            const dx = f.x - this.oye.x,
                dz = f.z - this.oye.z;
            naer = dx * dx + dz * dz < OYNE * OYNE;
            this.naa = dx * dx + dz * dz < this.fint * this.fint ? 0 : 1;
            if (dx * dx + dz * dz > this.langt * this.langt) {
                const bob = Math.abs(Math.sin(f.fase)) * 0.08 * f.fart;
                lok.compose(
                    P.set(f.x, f.y + bob + f.hopp, f.z),
                    Q.setFromEuler(E.set(f.fart * 0.14 - f.ned * 1.4, f.r, 0, 'YXZ')),
                    S.setScalar(g)
                );
                return this.sett('fjern', lok, f.blink > 0 ? HVIT : f.f.kjole);
            }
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
            hell = f.svever * -m.hell * 0.6;
        rot.compose(
            P.set(
                f.x,
                f.y + (midt + f.hopp + fall * 0.17 + sv * 0.06 * Math.sin(t * 2.1)) * g,
                f.z
            ),
            Q.setFromEuler(
                E.set(rull * 6.283 + legges - fall * 1.45 + f.svever * 0.32, f.r, hell, 'YXZ')
            ),
            S.set(g * (1 + f.kvetsj), g * (1 - f.kvetsj * 0.9), g * (1 + f.kvetsj))
        );
        const y0 = -midt - Z.senk;
        // Vingen først, i samme retning som kroppen, men ikke med i svaiet.
        if (m.ut > 0.02) {
            const b = m.ut * (1 + 0.12 * Math.sin(m.ut * Math.PI));
            this.legg(
                'vinge',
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
        }
        // Lange bein tar kortere steg, ellers går de i spagat når de løper.
        if (M.steg < 1 && f.luft < 0.5) {
            const kort = bland(1, M.steg, Math.min(1, f.fart));
            Z.hl *= kort;
            Z.vl *= kort;
        }
        const bukse = c(f.f.bukse),
            hud = c(f.f.hud),
            tray = c(f.f.kjole);
        for (const s of [-1, 1]) {
            const l = s < 0 ? Z.hl : Z.vl,
                k = s < 0 ? Z.hk : Z.vk;
            this.legg(
                'laar',
                rot,
                A,
                s * M.hofteX,
                M.hofte + y0,
                0,
                l,
                s * 0.08,
                s * (f.gjor === 'ri' ? 0.85 : 0.03),
                1,
                1,
                1,
                bukse
            );
            this.legg('legg', A, B, 0, -M.laar, 0, k, 0, 0, 1, 1, 1, bukse);
        }
        const utst = f.utstyr;
        // Lange kjoler følger beina, så knærne ikke stikker gjennom.
        if (this.stil?.skjort)
            this.legg(
                'skjort',
                rot,
                A,
                0,
                M.kropp + y0,
                0,
                (Z.hl + Z.vl) * 0.4,
                0,
                0,
                1,
                1,
                1 + Math.min(1.5, Math.abs(Z.hl - Z.vl) * 0.95),
                tray
            );
        this.legg(
            'kropp',
            rot,
            bryst,
            0,
            M.kropp + y0,
            0,
            Z.boy,
            Z.vri,
            Z.hell,
            1,
            1 + Math.sin(t * 2.1 + f.id * 1.7) * 0.006,
            1,
            tray
        );
        if (utst?.klaer) this.sett(utst.klaer === 2 ? 'vest2' : 'vest1', bryst, c(EN));
        this.legg('hode', bryst, C, 0, M.hodeY, M.hodeZ, Z.nikk, Z.se, -Z.hell * 0.6, 1, 1, 1, hud);
        this.sett(f.hode, C, c(f.hode === 'lue' ? f.f.kjole : f.f.haar));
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
            this.legg('oyne', C, A, 0, M.oyeY, 0, 0, 0, 0, 1, Math.min(1, lukket), 1, EN);
        }
        if (f.f.kappe)
            this.legg(
                'kappe',
                bryst,
                A,
                0,
                M.kappeY,
                M.kappeZ,
                0.1 + f.fart * 0.62 + f.luft * 0.7 + Math.sin(t * 5 + f.id) * 0.05 * (1 + f.fart),
                Z.vri * -0.3,
                m.hell * 0.2,
                1,
                1,
                1,
                c(f.f.kappe)
            );
        if (f.f.sekk) {
            const b = 0.86 + 0.34 * f.bunt;
            this.legg(
                'ryggsekk',
                bryst,
                A,
                0,
                0,
                0,
                0,
                0,
                Math.sin(f.fase) * 0.03 * f.fart,
                1,
                1,
                1,
                c(f.f.sekk)
            );
            if (b > 1.02) {
                // Full sekk: en bylt til på toppen.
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
                    c(f.f.sekk)
                );
            }
        }
        /* armene, og det høyre hånd holder */
        this.legg('overarm', bryst, A, M.skX, M.skY, 0, Z.vs, Z.vr, Z.vu + M.ut, 1, 1, 1, tray);
        this.legg('underarm', A, B, 0, -M.over, 0, Z.va, 0, 0, 1, 1, 1, tray);
        this.legg('haand', B, C, 0, -M.under, 0, 0, 0.4, 0, 1, 1, 1, hud);
        if (f.rolle && naer) this.iHaand(f.rolle, 'venstre', B);
        this.legg('overarm', bryst, A, -M.skX, M.skY, 0, Z.hs, Z.hr, Z.hu - M.ut, 1, 1, 1, tray);
        this.legg('underarm', A, B, 0, -M.over, 0, Z.ha, 0, 0, 1, 1, 1, tray);
        this.legg('haand', B, C, 0, -M.under, 0, 0, -0.4, 0, 1, 1, 1, hud);
        if (f.rolle && naer && !f.holder) this.iHaand(f.rolle, 'hoyre', B);
        const fri =
            f.kast <= 0 && !rull && f.klatrer < 0.4 && f.svever < 0.4 && sv < 0.4 && f.spiser <= 0;
        if (f.fisker >= 0)
            this.legg('stang', B, C, 0, -M.under - 0.06, 0.02, Z.hh, 0, 0, 1, 1, 1, EN);
        else if (f.holder && fri) {
            const [d, farge] = this.redskap(f);
            this.legg(
                d,
                B,
                C,
                0,
                -M.under - 0.055,
                0.025,
                Z.hh + 0.15,
                0,
                0,
                1.12 * M.vaapen,
                1.12 * M.vaapen,
                1.12 * M.vaapen,
                c(farge)
            );
        } else if (utst) {
            // Våpenet henger på skrå over ryggen når hendene er opptatt med noe annet.
            const v = utst.vaapen,
                d: Figurdel = v === 3 ? 'sverd3' : v ? 'sverd' : 'klubbe';
            this.legg(
                d,
                bryst,
                C,
                -0.2,
                M.ryggY,
                M.ryggZ - (f.f.sekk ? 0.21 : 0),
                1.5708 - 0.06,
                0,
                -0.5,
                M.vaapen,
                M.vaapen,
                M.vaapen,
                c(MET.set(v ? VAAPEN[v].metall : '#ffffff'))
            );
        }
    }
    private redskap(f: Figur): [Figurdel, T.Color] {
        const u = f.utstyr;
        switch (f.holder) {
            case 'oks':
            case 'hakke': {
                const n = u ? u[f.holder] : 1;
                return [n ? f.holder : `${f.holder}0`, u ? MET.set(REDSKAP[n].metall) : f.metall];
            }
            case 'sverd':
                return [
                    u?.vaapen === 3 ? 'sverd3' : 'sverd',
                    u ? MET.set(VAAPEN[u.vaapen || 1].metall) : f.metall,
                ];
            case 'hammer':
            case 'kost':
                return [f.holder, EN];
            default:
                return ['klubbe', EN];
        }
    }
    dispose() {
        for (const m of this.alle()) {
            m.removeFromParent();
            m.dispose();
            if (this.glatt) m.geometry.dispose();
        }
        for (const m of this.strek.values()) {
            m.removeFromParent();
            m.dispose();
        }
        this.vanlig.dispose();
        this.tosidig.dispose();
    }
}
/** En figur med jobb, ferdig kledd. */
export const nyRolle = (r: Rolle): Figur => {
    const f = nyFigur(ROLLER[r]);
    f.rolle = r;
    f.stor = ROLLER[r].stor ?? 1;
    return f;
};
