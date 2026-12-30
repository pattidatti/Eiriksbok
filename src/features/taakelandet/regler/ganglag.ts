// Hvordan et dyr med fire bein går, traver og løper. Regner bare: vinkler i hofter og knær, og hvor høyt og
// skrått kroppen ligger. Kroppen senkes alltid til det laveste beinet når bakken, så føttene aldri svever.

import { bland, jevn, klem } from './tall';

/** Høyden på hofta og kneet, og hvor de er framover på dyret. Foran og bak. */
export type Beinmaal = {
    foran: { hofte: number; kne: number; z: number };
    bak: { hofte: number; kne: number; z: number };
};
/** Rekkefølgen er venstre foran, høyre foran, venstre bak, høyre bak. Pluss er bakover. */
export type Ganglag = {
    bein: [number, number, number, number];
    kne: [number, number, number, number];
    /** Hvor mye kroppen løftes, og hvor mye den vipper. Pluss er nesa ned. */
    loft: number;
    vipp: number;
    /** Ryggen krummes og strekkes i galopp. */
    boy: number;
    /** Hodet nikker i takt. */
    nikk: number;
};
type Lag = {
    /** Når hver fot settes ned, i deler av en runde. */
    naar: readonly [number, number, number, number];
    /** Hvor stor del av runden foten er i bakken. */
    nede: number;
    /** Hvor langt dyret kommer på en runde, for et dyr med bein på én meter. */
    lengde: number;
    /** Hvor mye kneet bøyes når foten er i lufta. */
    loft: number;
};
const GAA: Lag = { naar: [0.25, 0.75, 0, 0.5], nede: 0.64, lengde: 1.5, loft: 0.75 },
    TRAV: Lag = { naar: [0, 0.5, 0.5, 0], nede: 0.46, lengde: 2.5, loft: 1.15 },
    GALOPP: Lag = { naar: [0.42, 0.56, 0, 0.13], nede: 0.3, lengde: 4.6, loft: 1.35 };
export const nyttGanglag = (): Ganglag => ({
    bein: [0, 0, 0, 0],
    kne: [0, 0, 0, 0],
    loft: 0,
    vipp: 0,
    boy: 0,
    nikk: 0,
});
/** Hvor mye dyret traver og galopperer når det beveger seg så fort, 0-1. */
const blanding = (fart: number) => ({ t: jevn(fart, 2.2, 3.6), g: jevn(fart, 6.2, 8) });
/** Hvor mange runder beina går per sekund. */
export const takt = (fart: number, m: Beinmaal) => {
    const { t, g } = blanding(fart),
        l = bland(bland(GAA.lengde, TRAV.lengde, t), GALOPP.lengde, g);
    return fart / (l * m.foran.hofte);
};
const ett = (lag: Lag, i: number, fase: number, ut: [number, number]) => {
    let u = (fase - lag.naar[i]) % 1;
    if (u < 0) u += 1;
    // Foten i bakken går like fort bakover som dyret går framover.
    const a = Math.asin(Math.min(0.92, (lag.lengde * lag.nede) / 2)) * 0.92;
    if (u < lag.nede) {
        const v = u / lag.nede;
        ut[0] = bland(-a, a, v);
        ut[1] = 0.1 * Math.sin(v * Math.PI);
    } else {
        const v = (u - lag.nede) / (1 - lag.nede);
        ut[0] = bland(a, -a, v * v * (3 - 2 * v)) - 0.12 * Math.sin(v * Math.PI);
        ut[1] = lag.loft * Math.sin(Math.min(1, v * 1.08) * Math.PI) ** 1.2;
    }
};
const A: [number, number] = [0, 0],
    B: [number, number] = [0, 0],
    C: [number, number] = [0, 0];
/**
 * Regner ut stillingen. `fase` er antall runder, `fart` er meter i sekundet, og `luft` er farten opp og ned når
 * dyret hopper, ellers null. `svom` er når det svømmer.
 */
export const gang = (
    ut: Ganglag,
    m: Beinmaal,
    fase: number,
    fart: number,
    luft: number | null = null,
    svom = false
): Ganglag => {
    const { t, g } = blanding(fart),
        gaar = jevn(fart, 0.05, 0.9);
    if (luft !== null) {
        // I hoppet: beina samles på vei opp og strekkes fram på vei ned.
        const n = klem(-luft / 9, -1, 1),
            f = bland(-0.95, -0.75, (n + 1) / 2),
            b = bland(0.95, 0.35, (n + 1) / 2);
        ut.bein[0] = f;
        ut.bein[1] = f + 0.16;
        ut.bein[2] = b;
        ut.bein[3] = b - 0.14;
        ut.kne[0] = bland(1.7, 0.35, (n + 1) / 2);
        ut.kne[1] = ut.kne[0] * 0.9;
        ut.kne[2] = bland(0.25, 0.9, (n + 1) / 2);
        ut.kne[3] = ut.kne[2];
        ut.loft = 0;
        ut.vipp = klem(-luft * 0.036, -0.32, 0.34);
        ut.boy = -0.05;
        ut.nikk = 0;
        return ut;
    }
    let lavest = 1e9;
    for (let i = 0; i < 4; i++) {
        ett(GAA, i, fase, A);
        if (t > 0) {
            ett(TRAV, i, fase, B);
            A[0] = bland(A[0], B[0], t);
            A[1] = bland(A[1], B[1], t);
        }
        if (g > 0) {
            ett(GALOPP, i, fase, C);
            A[0] = bland(A[0], C[0], g);
            A[1] = bland(A[1], C[1], g);
        }
        let v = A[0] * gaar,
            k = A[1] * gaar;
        if (svom) {
            v = 0.35 * Math.sin((fase + i * 0.27) * 6.283) - 0.2;
            k = 0.9 + 0.5 * Math.cos((fase + i * 0.27) * 6.283);
        }
        ut.bein[i] = v;
        ut.kne[i] = k;
        const q = i < 2 ? m.foran : m.bak;
        lavest = Math.min(
            lavest,
            q.hofte - (q.hofte - q.kne) * Math.cos(v) - q.kne * Math.cos(v + k)
        );
    }
    const runde = fase * 6.283;
    if (svom) {
        ut.loft = 0;
        ut.vipp = -0.09 + 0.03 * Math.sin(runde);
        ut.boy = 0;
        ut.nikk = -0.12;
        return ut;
    }
    // Rett etter at det siste forbeinet slipper bakken, er hele dyret i lufta.
    const sprang = Math.max(0, Math.cos((fase - 0.92) * 6.283)) ** 3;
    ut.loft =
        -lavest + g * 0.2 * sprang * m.foran.hofte + t * (1 - g) * 0.03 * Math.abs(Math.sin(runde));
    ut.vipp = g * 0.085 * Math.sin(runde + 0.9) * gaar;
    ut.boy = g * 0.13 * Math.sin(runde + 2.2) * gaar;
    ut.nikk =
        gaar *
        (bland(0.05 * Math.sin(runde * 2 + 0.6), 0.03 * Math.sin(runde * 2), t) * (1 - g) +
            g * 0.1 * Math.sin(runde - 0.4));
    return ut;
};
