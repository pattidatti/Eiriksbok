// Robotene som passer på at dum plan taper og klok plan vinner.

import type { By, Punkt } from './by';
import { kanSe, lagNatt, STEG, steg, stegVakt, TALL, type Brett, type Natt } from './sim';

const STILLE = { dx: 0, dy: 0, lop: false };

const spillVei = (n: Natt, vei: (Punkt | null)[], lop: boolean, takt?: number) => {
    let igjen = 0;
    for (const p of vei) {
        // En lik takt per rute holder roboten i samme tid som planen.
        igjen += takt ?? 0;
        for (let brukt = 0; !n.slutt && brukt < 200; brukt++) {
            const s = n.spiller;
            const framme = !p || Math.hypot(p.x - s.x, p.y - s.y) < (lop ? 0.12 : 0.06);
            if (takt ? igjen < STEG && framme : framme) break;
            if (takt && igjen < -1) break;
            steg(n, framme ? STILLE : { dx: p.x - s.x, dy: p.y - s.y, lop });
            igjen -= STEG;
        }
        if (n.slutt) return;
    }
};

const staaVedMaal = (n: Natt) => {
    const foer = n.etappe;
    for (let i = 0; i < 80 && !n.slutt && n.etappe === foer; i++) steg(n, STILLE);
};

/** Stedet roboten skal til på denne etappen. `valg` er en id eleven kunne ha valgt. */
const maalFor = (brett: Brett, i: number, valg?: string) => {
    const { steder } = brett.etapper[i];
    return steder.find((s) => s.id === valg) ?? steder[0];
};

/** Korteste vei, uten å se på vaktene. */
export const rettFram = (brett: Brett, lop: boolean, valg?: string): Natt => {
    const n = lagNatt(brett);
    for (let i = 0; i < brett.etapper.length && !n.slutt; i++) {
        spillVei(n, brett.by.finnVei(n.spiller, maalFor(brett, i, valg)), lop);
        staaVedMaal(n);
    }
    return n;
};

export const TAKT = 1 / TALL.gaa + 0.03;
const ruteAv = (by: By, p: Punkt) => Math.floor(p.y) * by.bredde + Math.floor(p.x);

/** Finner en vei i tid og rom der ingen ser deg, også om vaktene hadde sett litt lenger. */
export const planlegg = (
    n: Natt,
    maal: Punkt,
    margin: number,
    staa: number
): (Punkt | null)[] | null => {
    const { by } = n.brett;
    const b = by.bredde;
    const spok: Natt = {
        ...n,
        spiller: { ...n.spiller },
        hendelser: [],
        vakter: n.vakter.map((v) => ({ ...v, vei: [...v.vei] })),
    };
    const sett: Uint8Array[] = [];
    const trygg = (t: number, r: number) => {
        while (sett.length <= t) {
            const lag = new Uint8Array(b * by.hoyde);
            const antall = Math.round(TAKT / STEG);
            for (let i = 0; i < antall; i++) {
                spok.tid += STEG;
                for (const v of spok.vakter) stegVakt(spok, v, STEG, true);
                if (i % 4 !== 0 && i !== antall - 1) continue;
                for (let k = 0; k < lag.length; k++) {
                    const p = { x: (k % b) + 0.5, y: Math.floor(k / b) + 0.5 };
                    if (!lag[k] && !by.erHus(p.x, p.y))
                        lag[k] = spok.vakter.some((v) => kanSe(by, v, p, margin)) ? 1 : 0;
                }
            }
            sett.push(lag);
        }
        return !sett[t][r];
    };
    const slutt = ruteAv(by, maal);
    const staaTid = Math.ceil((staa + 0.1) / TAKT);
    type Node = { r: number; fra: Node | null };
    let lag: Node[] = [{ r: ruteAv(by, n.spiller), fra: null }];
    for (let t = 0; t < 260; t++) {
        const nye = new Map<number, Node>();
        for (const node of lag) {
            if (node.r === slutt) {
                let holder = true;
                for (let i = 0; i < staaTid; i++) holder &&= trygg(t + i, slutt);
                if (holder) {
                    const vei: (Punkt | null)[] = [];
                    for (let p: Node | null = node; p?.fra; p = p.fra)
                        vei.unshift(
                            p.r === p.fra.r
                                ? null
                                : { x: (p.r % b) + 0.5, y: Math.floor(p.r / b) + 0.5 }
                        );
                    return vei;
                }
            }
            for (const d of [0, 1, -1, b, -b]) {
                const r = node.r + d;
                if (nye.has(r) || by.erHus(r % b, Math.floor(r / b)) || !trygg(t, r)) continue;
                // Den som går bak, må også være trygg.
                if (n.folge && !trygg(t, node.r)) continue;
                nye.set(r, { r, fra: node });
            }
        }
        lag = [...nye.values()];
        if (!lag.length) return null;
    }
    return null;
};

/** Venter til vaktene har passert, og holder seg unna synet deres. Null hvis det ikke går. */
export const forsiktig = (brett: Brett, valg?: string, margin = 0.4): Natt | null => {
    const n = lagNatt(brett);
    for (let i = 0; i < brett.etapper.length && !n.slutt; i++) {
        const vei = planlegg(
            n,
            maalFor(brett, i, valg),
            margin,
            brett.etapper[i].staa ?? TALL.vedDor
        );
        if (!vei) return null;
        spillVei(n, vei, false, TAKT);
        staaVedMaal(n);
    }
    return n;
};
