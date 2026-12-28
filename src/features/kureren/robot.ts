// Robotene som passer på at dum plan taper og klok plan vinner.

import { BREDDE, erHus, finnSted, finnVei, HOYDE, TRYKKERI, type Punkt, type StedId } from './kart';
import { kanSe, lagNatt, STEG, steg, stegVakt, TALL, type Natt, type Nett } from './sim';

const spillVei = (n: Natt, vei: (Punkt | null)[], lop: boolean, takt?: number) => {
    let igjen = 0;
    for (const p of vei) {
        // En lik takt per rute holder roboten i samme tid som planen.
        igjen += takt ?? 0;
        let brukt = 0;
        while (!n.slutt && brukt < 200) {
            const s = n.spiller;
            const framme = !p || Math.hypot(p.x - s.x, p.y - s.y) < (lop ? 0.12 : 0.06);
            if (takt ? igjen < STEG && framme : framme) break;
            if (takt && igjen < -1) break;
            steg(n, framme ? { dx: 0, dy: 0, lop: false } : { dx: p.x - s.x, dy: p.y - s.y, lop });
            igjen -= STEG;
            brukt++;
        }
        if (n.slutt) return;
    }
};

const staa = (n: Natt, ferdig: () => boolean) => {
    for (let i = 0; i < 60 && !n.slutt && !ferdig(); i++) steg(n, { dx: 0, dy: 0, lop: false });
};

/** Korteste vei, uten å se på vaktene. */
export const rettFram = (nett: Nett, til: StedId, lop: boolean): Natt => {
    const n = lagNatt(nett);
    for (const maal of [TRYKKERI, finnSted(til)]) {
        spillVei(n, finnVei(n.spiller, maal), lop);
        const hadde = n.pakke;
        staa(n, () => n.pakke !== hadde);
    }
    return n;
};

const TAKT = 1 / TALL.gaa + 0.03;
const ruteAv = (p: Punkt) => Math.floor(p.y) * BREDDE + Math.floor(p.x);

/** Finner en vei i tid og rom der ingen ser deg, også om vaktene hadde sett litt lenger. */
const planlegg = (n: Natt, maal: Punkt, margin: number): (Punkt | null)[] | null => {
    const spok: Natt = structuredClone(n);
    const sett: Uint8Array[] = [];
    const maks = 260;
    const trygg = (t: number, r: number) => {
        while (sett.length <= t) {
            const lag = new Uint8Array(BREDDE * HOYDE);
            const antall = Math.round(TAKT / STEG);
            for (let i = 0; i < antall; i++) {
                spok.tid += STEG;
                for (const v of spok.vakter) stegVakt(spok, v, STEG, true);
                if (i % 4 !== 0 && i !== antall - 1) continue;
                for (let k = 0; k < lag.length; k++) {
                    const p = { x: (k % BREDDE) + 0.5, y: Math.floor(k / BREDDE) + 0.5 };
                    if (!lag[k] && !erHus(p.x, p.y))
                        lag[k] = spok.vakter.some((v) => kanSe(v, p, margin)) ? 1 : 0;
                }
            }
            sett.push(lag);
        }
        return !sett[t][r];
    };
    const slutt = ruteAv(maal);
    const staaTid = Math.ceil((TALL.vedDor + 0.1) / TAKT);
    type Node = { r: number; fra: Node | null };
    let lag: Node[] = [{ r: ruteAv(n.spiller), fra: null }];
    for (let t = 0; t < maks; t++) {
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
                                : { x: (p.r % BREDDE) + 0.5, y: Math.floor(p.r / BREDDE) + 0.5 }
                        );
                    return vei;
                }
            }
            for (const d of [0, 1, -1, BREDDE, -BREDDE]) {
                const r = node.r + d;
                if (nye.has(r) || erHus(r % BREDDE, Math.floor(r / BREDDE)) || !trygg(t, r))
                    continue;
                nye.set(r, { r, fra: node });
            }
        }
        lag = [...nye.values()];
        if (!lag.length) return null;
    }
    return null;
};

/** Venter til vaktene har passert, og holder seg unna synet deres. Null hvis det ikke går. */
export const forsiktig = (nett: Nett, til: StedId, margin = 0.4): Natt | null => {
    const n = lagNatt(nett);
    for (const maal of [TRYKKERI, finnSted(til)]) {
        const vei = planlegg(n, maal, margin);
        if (!vei) return null;
        spillVei(n, vei, false, TAKT);
        const hadde = n.pakke;
        staa(n, () => n.pakke !== hadde);
    }
    return n;
};
