// Muren rundt byen er en ring med noen få porter. Her regnes det ut hvilken vei pila skal peke når muren står
// mellom deg og målet: til porten, og rundt muren hvis porten er på den andre siden.

import { BYRADIUS } from './kart';
import { vinkel } from './tall';

type P = { x: number; z: number };
/** Neste sted du skal til, og hvor langt det er derfra og helt fram. */
export type Neste = P & { videre: number };

const lengde = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z),
    paa = (v: number, r: number): P => ({ x: Math.sin(v) * r, z: Math.cos(v) * r }),
    /** Utenfor og innenfor porten, og så langt fra midten du går når du følger muren. */
    UTE = BYRADIUS + 9,
    INNE = BYRADIUS - 6,
    RUNDT = BYRADIUS + 14;
/** Går den rette streken så nær midten at muren står i veien? */
const gjennomByen = (a: P, b: P, r: number) => {
    const dx = b.x - a.x,
        dz = b.z - a.z,
        l = dx * dx + dz * dz,
        t = l ? Math.max(0, Math.min(1, -(a.x * dx + a.z * dz) / l)) : 0;
    return Math.hypot(a.x + dx * t, a.z + dz * t) < r;
};
/** Er du i en portåpning? Der er du både ute og inne. */
const iPorten = (p: P, porter: number[]) => {
    const r = Math.hypot(p.x, p.z);
    return (
        r > INNE - 2 &&
        r < UTE + 2 &&
        porter.some((v) => Math.abs(vinkel(Math.atan2(p.x, p.z), v)) * r < 4)
    );
};
/** Veien fra et sted utenfor muren til et annet, uten å gå tvers gjennom byen. */
const utenfor = (a: P, b: P): Neste => {
    const va = Math.atan2(a.x, a.z),
        d = vinkel(va, Math.atan2(b.x, b.z));
    // Et mål tett inntil muren går du rett på når du står utenfor det.
    if (Math.abs(d) < 0.12 || !gjennomByen(a, b, BYRADIUS + 6)) return { ...b, videre: 0 };
    const // Hvor langt rundt du ser før muren krummer seg bort.
        ser = Math.acos(Math.min(1, RUNDT / Math.max(RUNDT, Math.hypot(a.x, a.z)))) + 0.42,
        q = paa(va + Math.sign(d || 1) * Math.min(Math.abs(d), ser), RUNDT);
    return {
        ...q,
        videre: Math.max(0, Math.abs(d) - ser) * RUNDT + Math.abs(Math.hypot(b.x, b.z) - RUNDT),
    };
};
/** Null når muren ikke er i veien. Da kan du gå rett på, eller mellom husene. */
export const forbiMuren = (jeg: P, maal: P, porter: number[]): Neste | null => {
    const her = Math.hypot(jeg.x, jeg.z),
        der = Math.hypot(maal.x, maal.z),
        inne = her < BYRADIUS,
        maalInne = der < BYRADIUS;
    if (inne && maalInne) return null;
    if (!inne && !maalInne) {
        // Midt i porten: helt ut først, så du ikke går på tårnet ved siden av.
        const port =
            her < UTE - 2 && lengde(jeg, maal) > 12 && porter.find((v) => iPorten(jeg, [v]));
        if (typeof port === 'number') {
            const ut = paa(port, UTE);
            return { ...ut, videre: lengde(ut, maal) };
        }
        // Langt unna er det nok å gå mot målet. Byen ser du når du kommer dit.
        const q = her < BYRADIUS + 160 ? utenfor(jeg, maal) : null;
        return q && q.videre ? { ...q, videre: lengde(q, maal) } : null;
    }
    let best: Neste | null = null,
        kort = 1e9;
    for (const v of porter) {
        const ute = paa(v, UTE),
            innenfor = paa(v, INNE),
            q = inne ? { ...innenfor, videre: 0 } : utenfor(jeg, ute),
            til = iPorten(jeg, [v]) ? 0 : lengde(jeg, q) + q.videre,
            fra = lengde(ute, innenfor) + lengde(inne ? ute : innenfor, maal);
        if (til + fra >= kort) continue;
        kort = til + fra;
        best = { x: q.x, z: q.z, videre: q.videre + fra };
        // Står du ved porten, er det neste på den andre siden.
        if (iPorten(jeg, [v]) || lengde(jeg, inne ? innenfor : ute) < 5) {
            const n = inne ? ute : innenfor;
            best = { ...n, videre: lengde(n, maal) };
        }
    }
    return best;
};
