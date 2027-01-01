// Hvordan kroppen står akkurat nå: hvor mye hvert ledd er bøyd når folk går, slår, hopper, sitter og prater.

import { SLIPP, medRedskap } from '../regler/ting';
import { bland, jevn, klem, rutetall, vinkel } from '../regler/tall';
import type { Figur } from './figur';
import { gang, regnGang } from './gang';
import { ROLLER } from './roller';
import type { Maal } from './stiler/felles';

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
    /** Hoftene: vridd, lagt over, bøyd fram, og flyttet til siden og framover. */
    bv: number;
    bh: number;
    bt: number;
    bx: number;
    bz: number;
    /** Hvor mye føttene peker ned, målt mot bakken. 0 er flatt. */
    hf: number;
    vf: number;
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
    'bv',
    'bh',
    'bt',
    'bx',
    'bz',
    'hf',
    'vf',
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
export const Z = Object.fromEntries(LEDD.map((k) => [k, 0])) as Stilling;
/** Drar stillingen mot en annen. */
const mot = (til: Partial<Stilling>, k: number) => {
    if (k <= 0) return;
    for (const l in til) {
        const q = l as keyof Stilling;
        Z[q] += (til[q]! - Z[q]) * k;
    }
    // Nye bein uten egne føtter: da står føttene flatt.
    if (til.hl !== undefined && til.hf === undefined) {
        Z.hf -= Z.hf * k;
        Z.vf -= Z.vf * k;
    }
};
const hugget = (f: Figur): Partial<Stilling>[] => {
    if (f.holder === 'hakke' || f.holder === 'hammer' || f.kombo === 3) return HUGG.ovenfra;
    if (f.holder === 'oks') return f.kombo === 2 ? HUGG.hoggVenstre : HUGG.hoggHoyre;
    return f.kombo === 2 ? HUGG.fraVenstre : HUGG.fraHoyre;
};
/** Begge hender om grepet: venstre arm følger den høyre, og hele overkroppen er med. */
const toHender = (f: Figur) => {
    if (f.slag < 0) {
        // Klar, med våpenet på skrå opp foran brystet.
        Z.hs = Z.hs * 0.25 - 0.55;
        Z.ha = -1.15;
        // Rett opp foran brystet. På bildet i boka senker vi den, så ansiktet synes.
        Z.hh = f.alene ? 1.1 : -0.15;
    }
    Z.hr = Z.hr * 0.4 + 0.42;
    Z.hu *= 0.3;
    Z.vs = Z.hs + 0.08;
    Z.va = Z.ha - 0.15;
    Z.vr = -0.62;
    Z.vu = 0.08;
    Z.vri *= 1.3;
};
/** Så mye før eller etter resten av kroppen hvert ledd kommer i et hugg. Hofta leder an, og hånda kommer sist. */
const FORAN: Partial<Record<keyof Stilling, number>> = {
    vri: 0.035,
    boy: 0.02,
    hs: 0,
    hr: 0,
    ha: -0.015,
    hh: -0.03,
    vs: -0.02,
    va: -0.05,
    nikk: 0.04,
};
/** Der et ledd er i hugget: spenn, treff og etterpå, og til slutt tilbake. */
const iHugget = (fra: number, a: number, b: number, e: number, s: number) => {
    const inn = (n: number) => 1 - (1 - n) * (1 - n);
    if (s < 0.24) return bland(fra, a, inn(Math.max(0, s) / 0.24));
    if (s < 0.4) return bland(a, b, ((s - 0.24) / 0.16) ** 2.2);
    if (s < 0.62) return bland(b, e, inn((s - 0.4) / 0.22));
    return bland(e, fra, jevn(s, 0.62, 1));
};

/** Øksa og hakka: et langt spenn, et kort og hardt hugg, og så sitter bladet fast et øyeblikk før det dras ut. */
const iTungtHugg = (fra: number, a: number, b: number, e: number, s: number) => {
    if (s < 0.3) return bland(fra, a, jevn(Math.max(0, s), 0, 0.3));
    if (s < 0.4) return bland(a, b, ((s - 0.3) / 0.1) ** 3);
    // Bladet spretter litt tilbake, og blir stående.
    if (s < 0.58) return bland(b, e, Math.sin(((s - 0.4) / 0.18) * Math.PI) * 0.35);
    return bland(b, fra, jevn(s, 0.58, 1));
};

/** Det de som ikke har noe å gjøre, finner på mens de står. */
const TIDSFORDRIV: Partial<Stilling>[] = [
    // Klør seg i nakken.
    { hs: -2.35, hr: 0.35, hu: -0.75, ha: -2.15, nikk: 0.16, se: 0.3, hell: 0.06, vri: -0.1 },
    // Hendene i sida.
    {
        hs: 0.28,
        hr: -0.75,
        hu: -0.72,
        ha: -1.5,
        vs: 0.28,
        vr: 0.75,
        vu: 0.72,
        va: -1.5,
        boy: -0.07,
        nikk: 0,
    },
    // Skygger for øynene og speider.
    { hs: -1.75, hr: 0.5, hu: -0.35, ha: -1.95, hh: 0.4, vri: 0.38, se: 0.45, boy: 0.08, bv: 0.1 },
    // Strekker på seg.
    {
        hs: -2.8,
        hr: 0,
        hu: -0.5,
        ha: -0.7,
        vs: -2.8,
        vr: 0,
        vu: 0.5,
        va: -0.7,
        boy: -0.22,
        nikk: -0.3,
        se: 0,
        bt: -0.08,
    },
];
const PUSLETID = 6.5;

const NOKLER = 7;
/** Husker hvor kroppen var, så den glir fra den ene tingen til den neste i stedet for å hoppe. */
export const nyMinne = () => ({
    sist: new Float32Array(LEDD.length),
    rest: new Float32Array(LEDD.length),
    nokkel: new Float32Array(NOKLER).fill(-9),
    /** Hvor mye som er igjen av overgangen, 0-1. */
    igjen: 0,
    klar: false,
});
export type Minne = ReturnType<typeof nyMinne>;
const SYSLER = [
        null,
        'hamre',
        'feie',
        'vinke',
        'prate',
        'sitte',
        'ri',
        'baere',
        'hjelpe',
        'juble',
        'peke',
        'smi',
        'snekre',
        'fyre',
        'rore',
        'trylle',
    ],
    HOLDER = [null, 'oks', 'hakke', 'sverd', 'klubbe', 'hammer', 'kost', 'bue', 'tohand'],
    naa = new Float32Array(NOKLER);
const LEST = new Float32Array(LEDD.length);
/** Skrevet rett ut, for dette går for alle figurer i hvert bilde. */
const lesZ = () => {
    LEST[0] = Z.hs;
    LEST[1] = Z.hr;
    LEST[2] = Z.hu;
    LEST[3] = Z.ha;
    LEST[4] = Z.hh;
    LEST[5] = Z.vs;
    LEST[6] = Z.vr;
    LEST[7] = Z.vu;
    LEST[8] = Z.va;
    LEST[9] = Z.vri;
    LEST[10] = Z.boy;
    LEST[11] = Z.hell;
    LEST[12] = Z.nikk;
    LEST[13] = Z.se;
    LEST[14] = Z.hl;
    LEST[15] = Z.hk;
    LEST[16] = Z.vl;
    LEST[17] = Z.vk;
    LEST[18] = Z.senk;
    LEST[19] = Z.bv;
    LEST[20] = Z.bh;
    LEST[21] = Z.bt;
    LEST[22] = Z.bx;
    LEST[23] = Z.bz;
    LEST[24] = Z.hf;
    LEST[25] = Z.vf;
};
const overgang = (f: Figur, m: Minne, dt: number) => {
    const slaar = f.slag >= 0;
    naa[0] = SYSLER.indexOf(f.gjor);
    // Våpenet legges bort når det passer. Bare nye hugg er en ny bevegelse.
    naa[1] = HOLDER.indexOf(f.holder);
    naa[2] = slaar ? f.kombo : 0;
    naa[3] = f.rull > 0 ? 1 : 0;
    naa[4] = f.kast > 0 ? 1 : 0;
    naa[5] = f.fisker >= 0 ? 1 : 0;
    naa[6] = f.spiser > 0 ? 1 : 0;
    let nytt = false;
    for (let i = 0; i < NOKLER; i++) {
        if (naa[i] !== m.nokkel[i]) nytt = true;
        m.nokkel[i] = naa[i];
    }
    lesZ();
    if (!m.klar || dt >= 0.1) m.igjen = 0;
    else if (nytt) {
        for (let i = 0; i < LEDD.length; i++) m.rest[i] = klem(m.sist[i] - LEST[i], -3, 3);
        m.igjen = 1;
    }
    // Som oftest er det ingen overgang, og da er det bare å huske stillingen.
    if (m.igjen > 0.01) {
        for (let i = 0; i < LEDD.length; i++) Z[LEDD[i]] = LEST[i] += m.rest[i] * m.igjen;
        m.igjen *= Math.exp(-dt * (slaar || f.rull > 0 || f.kast > 0 ? 26 : 11));
    }
    m.sist.set(LEST);
    m.klar = true;
};

export const stilling = (f: Figur, t: number, M: Maal, dt: number) => {
    const m = f.m,
        q = m.gange;
    regnGang(f, M, q);
    const { mengde, lop, V, H } = gang,
        g = Math.sin(f.fase),
        // Venstre fot er foran når denne er 1, og bak når den er -1.
        c = Math.cos(f.fase),
        // Armene henger litt etter beina.
        arm = Math.cos(f.fase - 0.35),
        to = Math.cos(f.fase * 2 - 0.9),
        fram = mengde * (1 - q.bak * 0.55),
        kraft = Math.min(1.2, f.fart),
        ro = 1 - mengde,
        u = f.id * 1.7,
        // Rolig blikk: ser et sted en stund, så et annet.
        k = Math.floor(t / 3.3 + u),
        kf = jevn(t / 3.3 + u - k, 0, 0.16),
        se = bland(rutetall(k - 1, f.id, 5) - 0.5, rutetall(k, f.id, 5) - 0.5, kf),
        opp = bland(rutetall(k - 1, f.id, 6) - 0.5, rutetall(k, f.id, 6) - 0.5, kf),
        pust = Math.sin(t * 2.1 + u),
        // Står på det ene beinet en stund, og så på det andre.
        vekt = klem(Math.sin(t * 0.5 + u) * 2.2, -1, 1) * ro;
    // Beina.
    Z.vl = V.l;
    Z.vk = V.k;
    Z.vf = V.fot;
    Z.hl = H.l;
    Z.hk = H.k;
    Z.hf = H.fot;
    Z.senk = 0;
    // Hoftene følger beinet som er foran, og skuldrene går motsatt vei.
    Z.bv = -c * bland(0.13, 0.24, lop) * mengde + q.skraa * mengde;
    Z.bh = gang.midt * bland(0.055, 0.075, lop) * mengde + vekt * 0.075;
    Z.bt = 0.1 * lop * fram + q.len.x * 0.35;
    Z.bx = gang.midt * bland(0.022, 0.014, lop) * mengde + vekt * 0.045;
    Z.bz = 0;
    Z.vri = c * bland(0.11, 0.3, lop) * mengde + q.skraa * 0.35 * mengde - vekt * 0.05;
    Z.boy =
        (bland(0.045, 0.24, lop) * fram + to * 0.035 * lop) * (0.6 + 0.4 * kraft) +
        q.len.x +
        q.ned.x * 1.5 +
        pust * 0.014 * ro;
    Z.hell = q.side.x - Z.bh * 0.75;
    // Hodet holder seg rolig og ser dit figuren skal.
    Z.nikk = -Z.boy * 0.8 + to * 0.02 * mengde + (opp * 0.3 - 0.02) * ro;
    Z.se = se * 1.35 * ro - Z.vri * 0.85 + klem(vinkel(f.r, f.vilR), -0.8, 0.8) * 0.7;
    // Armene pendler fra skulderen. Albuen bøyer seg på vei fram og strekker seg bak.
    const ut = bland(0.36, 0.95, lop) * mengde * (1 - q.bak * 0.4),
        albue = bland(0.3 + 0.12 * mengde, 1.5, lop),
        spill = bland(0.2, 0.42, lop) * mengde;
    Z.vs = arm * ut - 0.1 * lop + 0.06 * ro - pust * 0.018 * ro - q.len.x * 0.7;
    Z.hs = -arm * ut - 0.1 * lop - 0.02 * ro + pust * 0.018 * ro - q.len.x * 0.7;
    Z.va = -(albue - arm * spill + 0.1 * ro);
    Z.ha = -(albue + arm * spill);
    // På vei fram svinger hånda litt inn foran brystet.
    Z.vr = (0.1 + 0.16 * Math.max(0, -arm)) * -lop * mengde;
    Z.hr = (0.1 + 0.16 * Math.max(0, arm)) * lop * mengde;
    Z.vu = 0.15 + 0.13 * lop + pust * 0.014 + Math.max(0, q.side.x) * 0.9;
    Z.hu = -(0.17 + 0.13 * lop + pust * 0.014) + Math.min(0, q.side.x) * 0.9;
    Z.hh = 0.1;
    // Klokka står på null i speilet. Der skal eleven stå rolig.
    if (t > 0 && ro > 0.9 && !f.rolle && !f.gjor && !f.holder && f.slag < 0 && !f.alene) {
        const n = Math.floor(t / PUSLETID + u),
            s = t / PUSLETID + u - n,
            hva = Math.floor(rutetall(n, f.id, 9) * 7);
        if (hva < TIDSFORDRIV.length) {
            mot(TIDSFORDRIV[hva], jevn(s, 0.08, 0.17) * (1 - jevn(s, 0.46, 0.57)));
            if (!hva)
                Z.ha += Math.sin(t * 15) * 0.1 * jevn(s, 0.15, 0.2) * (1 - jevn(s, 0.4, 0.46));
        }
    }
    // Bråstopp: det ene beinet settes fram og tar imot, og kroppen kommer etter.
    const brems = klem(-q.kraft * 0.36 - 0.35, 0, 1) * ro * (1 - q.bak);
    if (brems > 0 && f.slag < 0 && !f.gjor)
        mot(
            p({ vl: -0.72, vk: 0.42, vf: -0.12, hl: 0.12, hk: 0.75, hf: 0.45, vu: 0.55, hu: -0.5 }),
            brems
        );
    if (f.holder && f.slag < 0) {
        const h = f.holder === 'kost' ? 0 : 1;
        Z.hs = Z.hs * 0.6 - 0.22 * h;
        Z.ha = Z.ha * 0.5 - 0.5 * h;
        Z.hh = 0.35;
    }
    if (f.rolle) {
        mot(ROLLER[f.rolle].pose, 1);
        Z.ha += 0.05 * Math.sin(t * 1.9 + u);
        Z.va += 0.04 * Math.sin(t * 1.5 + u * 2);
        // Det de bærer, gynger litt når de går.
        Z.hs += (0.07 * to - 0.08 * c) * mengde;
        Z.vs += (0.07 * to + 0.08 * c) * mengde;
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
    if (f.holder === 'bue' && f.slag >= 0) {
        // Venstre arm rett fram med buen, høyre hånd drar strengen til haka, og slipper.
        const dra = jevn(f.slag, 0.05, SLIPP - 0.04),
            slipp = jevn(f.slag, SLIPP, SLIPP + 0.14),
            s = jevn(f.slag, 0, 0.14) * (1 - jevn(f.slag, 0.76, 1));
        mot(
            p({
                vs: -1.55,
                vr: 0.45,
                vu: 0.12,
                va: -0.05,
                hs: bland(-1.45, -1.25, dra) + slipp * 0.25,
                hr: bland(0.55, 0.3, dra),
                hu: bland(0.1, 0.75, dra) + slipp * 0.25,
                ha: bland(-0.9, -2.35, dra) + slipp * 0.7,
                hh: 0.1,
                vri: -0.55,
                nikk: 0.04,
                se: 0.55,
            }),
            s
        );
        mot(p({ vl: -0.35, vk: 0.3, hl: 0.3, hk: 0.2, hf: 0.45 }), s * ro);
    } else if (f.slag >= 0) {
        const s = f.slag,
            [a, b, e] = hugget(f),
            tungt = medRedskap(f.holder),
            vei = tungt ? iTungtHugg : iHugget;
        for (const l in a) {
            const n = l as keyof Stilling;
            if (n === 'senk') continue;
            Z[n] = vei(Z[n], a[n]!, b[n] ?? a[n]!, e[n] ?? a[n]!, s + (FORAN[n] ?? 0));
        }
        // Hofta snur seg før skuldrene, og hele kroppen legger seg inn i hugget.
        const hofte = vei(0, a.vri!, b.vri!, e.vri!, s + 0.07),
            inn = tungt
                ? jevn(s, 0.3, 0.4) * (1 - jevn(s, 0.62, 0.98))
                : jevn(s, 0.2, 0.4) * (1 - jevn(s, 0.62, 0.98)),
            spenn = tungt
                ? jevn(s, 0, 0.28) * (1 - jevn(s, 0.3, 0.4))
                : jevn(s, 0, 0.2) * (1 - jevn(s, 0.24, 0.36));
        // Med tungt redskap lener du deg langt bakover, og kaster hele vekta inn i hugget.
        if (tungt) {
            Z.boy += inn * 0.22 - spenn * 0.26;
            Z.vri *= 1 + 0.25 * (inn + spenn);
        }
        Z.bv = Z.bv * 0.4 + hofte * 0.5;
        Z.bt += inn * 0.14 - spenn * 0.05;
        Z.hell += -hofte * 0.22;
        // Et steg fram i slaget når du står stille. Vekta ligger bak først, og så på det fremste beinet.
        const steg = jevn(s, 0.16, 0.38) * (1 - jevn(s, 0.66, 1)) * ro,
            vs = f.kombo === 2 ? -1 : 1;
        Z.bz += (inn * 0.1 - spenn * 0.07) * ro;
        mot(
            vs > 0
                ? p({ vl: -0.98, vk: 0.98, hl: 0.52, hk: 0.34, vf: 0, hf: 0.7 })
                : p({ hl: -0.98, hk: 0.98, vl: 0.52, vk: 0.34, hf: 0, vf: 0.7 }),
            steg
        );
        mot(p({ vl: -0.42, vk: 0.75, hl: -0.12, hk: 0.62 }), spenn * ro * 0.8);
        Z.nikk -= Z.boy * 0.5 * (steg + 0.2);
        Z.se = -Z.vri * 0.85;
    }
    if (f.holder === 'tohand') toHender(f);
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
                hl: -1.0,
                hk: 1.62,
                vl: -0.8,
                vk: 1.42,
                hf: 0.12,
                vf: 0.12,
                boy: 0.5,
                nikk: -0.3,
                hu: -0.7,
                vu: 0.7,
            }),
            m.lande * 0.8
        );
    if (f.luft > 0.01) {
        const o = jevn(f.vy, -3, 3),
            v = Math.sin(t * 11) * 0.2,
            // Beina er strake i satsen, og trekkes opp på toppen.
            sats = jevn(f.vy, 4, 8);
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
                hl: bland(bland(-0.75, 0.3, o), 0.42, sats),
                hk: bland(bland(1.15, 0.95, o), 0.18, sats),
                vl: bland(bland(-0.25, -1.2, o), -0.95, sats),
                vk: bland(bland(0.7, 1.6, o), 1.3, sats),
                hf: 1.6,
                vf: 0.9,
                bv: 0,
                bh: 0,
                bx: 0,
                vri: 0,
                boy: bland(0.16, -0.06, o) + q.len.x * 0.6,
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
                hf: 1.7,
                vf: 1.7,
                bv: 0,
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
                hf: 1.7,
                vf: 1.7,
                bv: 0,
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
                hf: 0.6,
                vf: 0.6,
                bv: 0,
                bh: 0,
                boy: 0.85,
                vri: 0,
                hell: 0,
                nikk: 0.7,
                se: 0,
                senk: 0,
            }),
            Math.min(1, (0.38 - f.rull) * 14, jevn(f.rull, 0, 0.13))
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
    overgang(f, m.minne, dt);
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
                vs: -0.55,
                vr: -0.5 + s * 0.2,
                vu: 0,
                va: -1.6,
                vri: s * 0.3,
                boy: 0.22,
                nikk: 0.25,
                se: 0,
            }),
            1
        );
    else if (f.gjor === 'smi' || f.gjor === 'snekre') {
        // Hammeren løftes rolig og går fort ned. Den smeller når takten er 0,7, som i lager.ts.
        const k = f.takt ?? 0,
            opp = k < 0.55 ? k / 0.55 : k < 0.7 ? 1 - (k - 0.55) / 0.15 : 0,
            tung = f.gjor === 'smi';
        mot(
            p({
                hs: -0.75 - opp * (tung ? 1.7 : 0.9),
                hr: 0.1,
                hu: -0.12,
                ha: -0.35 - opp * 1.1,
                // Venstre hånd holder det du jobber med.
                vs: -0.95,
                vr: -0.3,
                vu: 0.05,
                va: -0.7,
                boy: 0.34 - opp * 0.22,
                nikk: 0.22,
                vri: opp * 0.25,
                senk: tung ? 0.06 : 0.1,
            }),
            1
        );
    } else if (f.gjor === 'fyre') {
        // Ned på det ene kneet, og ved og malm skyves inn i ovnen.
        const inn = Math.sin((f.takt ?? 0) * Math.PI * 2);
        mot(
            p({
                hs: -1.05 - inn * 0.4,
                hu: -0.1,
                ha: -0.6 + inn * 0.35,
                vs: -1.05 - inn * 0.4,
                vu: 0.1,
                va: -0.6 + inn * 0.35,
                hl: -1.1,
                hk: 1.6,
                vl: 0.15,
                vk: 1.1,
                boy: 0.36 + inn * 0.14,
                senk: 0.24,
                nikk: 0.1,
            }),
            1
        );
    } else if (f.gjor === 'trylle') {
        // Armene løftes mot himmelen, og hendene tegner i lufta.
        const v = (f.takt ?? 0) * Math.PI * 2;
        mot(
            p({
                hs: -2.25 + Math.sin(v) * 0.16,
                hr: 0.3 + Math.cos(v) * 0.22,
                hu: -0.35,
                ha: -0.55,
                vs: -2.25 - Math.sin(v) * 0.16,
                vr: -0.3 - Math.cos(v) * 0.22,
                vu: 0.35,
                va: -0.55,
                nikk: -0.28,
                boy: -0.06,
            }),
            1
        );
    } else if (f.gjor === 'rore') {
        // Rundt og rundt i gryta, med begge hender om sleiva.
        const v = (f.takt ?? 0) * Math.PI * 2,
            fram = Math.sin(v) * 0.28,
            side = Math.cos(v) * 0.32;
        mot(
            p({
                hs: -0.95 + fram,
                hr: 0.2 + side,
                hu: -0.05,
                ha: -0.85 - fram * 0.6,
                vs: -0.85 + fram,
                vr: -0.45 + side,
                vu: 0,
                va: -1.0 - fram * 0.6,
                vri: side * 0.35,
                boy: 0.26,
                nikk: 0.28,
                senk: 0.05,
            }),
            1
        );
    } else if (f.gjor === 'sitte')
        mot(
            p({
                hs: -0.32 + s * 0.02,
                hr: 0.18,
                hu: -0.12,
                ha: -1.0,
                vs: -0.36 - s * 0.02,
                vr: -0.18,
                vu: 0.12,
                va: -0.95,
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
