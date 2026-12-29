// Været. Det følger bare av klokka og stedet, så alle som er på samme sted, ser det samme.
// Tida er delt i bolker på fem minutter. I hver bolk trekkes det om det kommer en byge i hver landsdel.

import { bland, jevn, rutetall } from './tall';

/** Hvor lenge én bolk varer, i sekunder. */
export const BOLK = 300;
export type Vaeret = {
    /** Regn, 0-1. */
    regn: number;
    /** Snø i fjellet, 0-1. */
    sno: number;
    /** Aske i Ildlandet, 0-1. */
    aske: number;
    /** Tåkedotter som driver langs bakken, 0-1. */
    dotter: number;
    /** Hvor overskyet det er, 0-1. */
    sky: number;
    /** Hvor våt bakken er, 0-1. Den tørker sakte etter regnet. */
    vaat: number;
    /** Regnbuen når regnet gir seg, 0-1. */
    bue: number;
};
export const pentVaer = (): Vaeret => ({
    regn: 0,
    sno: 0,
    aske: 0,
    dotter: 0,
    sky: 0,
    vaat: 0,
    bue: 0,
});
/** Sjansen for en byge i én bolk: dal, skog, kyst, fjell, ild og tåke. Mest er det pent. */
const SJANSE = [0.2, 0.28, 0.24, 0.45, 0.5, 0];

const lagByge = { regn: 0, sky: 0, vaat: 0, bue: 0 };
/** Bygen i en landsdel akkurat nå. Den begynner og slutter alltid i samme bolk. */
export const byge = (tid: number, land: number, ut = lagByge) => {
    const b = Math.floor(tid / BOLK),
        s = tid - b * BOLK;
    ut.regn = ut.sky = ut.vaat = ut.bue = 0;
    if (rutetall(b % 1e6, land, 61) >= SJANSE[land]) return ut;
    const fra = 30 + rutetall(b % 1e6, land, 62) * 45,
        til = fra + 75 + rutetall(b % 1e6, land, 63) * 55,
        styrke = 0.55 + 0.45 * rutetall(b % 1e6, land, 64);
    ut.regn = styrke * jevn(s, fra, fra + 16) * (1 - jevn(s, til, til + 16));
    ut.sky = jevn(s, fra - 24, fra + 6) * (1 - jevn(s, til - 2, til + 34));
    ut.vaat = jevn(s, fra + 4, fra + 34) * (1 - jevn(s, til + 14, til + 90));
    ut.bue = jevn(s, til + 2, til + 20) * (1 - jevn(s, til + 58, til + 80));
    return ut;
};

/**
 * Været der du står. `w` er hvor mye av hver landsdel det er her, `y` er hvor høyt du er,
 * `klokke` er timen på himmelen (0-24) og `tid` er sekunder.
 */
export const vaerVed = (
    tid: number,
    w: ArrayLike<number>,
    y: number,
    klokke: number,
    ut: Vaeret = pentVaer()
) => {
    ut.regn = ut.sno = ut.aske = ut.dotter = ut.sky = ut.vaat = ut.bue = 0;
    let sum = 0.001;
    for (let i = 0; i < 6; i++) sum += w[i];
    for (let i = 0; i < 6; i++) {
        const k = w[i] / sum;
        if (k < 0.02) continue;
        const b = byge(tid, i);
        if (i < 3) {
            ut.regn += k * b.regn;
            ut.vaat += k * b.vaat;
            ut.bue += k * b.bue;
            ut.sky += k * b.sky;
        } else if (i === 3) {
            // I fjellet snør det nesten alltid litt høyt oppe, og av og til mye.
            const hoyt = jevn(y, 70, 170);
            ut.sno += k * hoyt * (0.22 + 0.78 * b.regn);
            ut.sky += k * hoyt * b.sky * 0.7;
        } else if (i === 4) {
            ut.aske += k * (0.35 + 0.65 * b.regn);
            ut.sky += k * b.sky * 0.35;
        } else ut.dotter += k;
    }
    // Morgendis i dalen og ved havet. Noen morgener er tettere enn andre.
    const morgen = jevn(klokke, 4.6, 5.8) * (1 - jevn(klokke, 7.2, 8.6)),
        lavt = (w[0] + w[1] * 0.6 + w[2]) / sum;
    ut.dotter = Math.max(
        ut.dotter,
        morgen *
            lavt *
            (1 - jevn(y, 35, 70)) *
            bland(0.35, 0.8, rutetall(Math.floor(tid / BOLK / 4) % 1e6, 3, 66))
    );
    return ut;
};
