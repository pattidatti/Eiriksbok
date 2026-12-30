// Hvordan folk går og løper. Føttene følger en bane og står fast i bakken, og kne og hofte regnes ut etter det.
// Kroppen har også treghet: den lener seg når farten endrer seg, og hår og tøy kommer etter.

import { bland, jevn, klem, vinkel } from '../regler/tall';
import type { Figur } from './figur';
import type { Maal } from './stiler/felles';

/** 0 når du går, 1 når du løper. `fart` er figurens egen: 1 er seks meter i sekundet. */
const lopet = (fart: number) => jevn(fart, 0.5, 0.88);
/**
 * Hvor fort beina veksler, i radianer i sekundet. Et steg er en halv runde (π). Løper du, er det omtrent
 * tre steg i sekundet: hvert steg er langt, og du er i lufta imellom.
 */
export const gangtakt = (fart: number) => bland(6 + 8.2 * fart, 5 + 4.1 * fart, lopet(fart));

/** Fra ankelen ned til bakken, og fram til tåballen. */
export const ANKEL = 0.07;
const TAA = 0.12,
    HAEL = 0.07,
    RUNDT = Math.PI * 2;

/** Ei fjær: et tall som jager et annet, med treghet, så det svinger litt forbi. */
type Fjaer = { x: number; v: number };
const fjaer = (): Fjaer => ({ x: 0, v: 0 });
const dra = (q: Fjaer, til: number, hz: number, demp: number, dt: number) => {
    // Små skritt, ellers løper den løpsk når bildet hakker.
    const n = Math.max(1, Math.ceil(dt * 50)),
        h = dt / n,
        w = hz * RUNDT;
    for (let i = 0; i < n; i++) {
        q.v += (w * w * (til - q.x) - 2 * demp * w * q.v) * h;
        q.x += q.v * h;
    }
};

/** Det kroppen husker for å bevege seg mykt. */
export const nyGange = () => ({
    klar: false,
    x: 0,
    y: 0,
    z: 0,
    r: 0,
    fase: 0,
    /** Farten framover, til siden (mot venstre) og oppover, i meter i sekundet. */
    vf: 0,
    vs: 0,
    vy: 0,
    /** Det samme, men tregere. Forskjellen er hvor hardt figuren starter, stopper og svinger. */
    tf: 0,
    ts: 0,
    ty: 0,
    /** Meter figuren kommer på to steg, og om den går baklengs (0-1). */
    steg: 0,
    bak: 0,
    /** Hvor langt hoftene vris mot den veien figuren går. */
    skraa: 0,
    /** Hvor hardt den starter (over null) eller stopper (under null). */
    kraft: 0,
    len: fjaer(),
    side: fjaer(),
    ned: fjaer(),
    haar: fjaer(),
    haarS: fjaer(),
    toy: fjaer(),
    toyS: fjaer(),
});
export type Gange = ReturnType<typeof nyGange>;

/** Måler hvordan figuren faktisk flytter seg. Da virker det likt for eleven, venner og folk i byen. */
export const maalGange = (f: Figur, q: Gange, dt: number, naer: boolean) => {
    const dx = (f.x - q.x) / f.stor,
        dy = (f.y - q.y) / f.stor,
        dz = (f.z - q.z) / f.stor,
        dfase = f.fase - q.fase,
        snu = vinkel(q.r, f.r) / Math.max(dt, 0.001);
    q.x = f.x;
    q.y = f.y;
    q.z = f.z;
    q.r = f.r;
    q.fase = f.fase;
    // Første gang, etter et hopp i kartet, og når noen kommer i syne igjen.
    if (!q.klar || dx * dx + dy * dy + dz * dz > 6 || dt >= 0.1) {
        q.klar = true;
        q.tf = q.vf;
        q.ts = q.vs;
        q.kraft = q.ty = q.vy = 0;
        return;
    }
    const s = Math.sin(f.r),
        c = Math.cos(f.r),
        k = Math.min(1, dt * 16);
    q.vf += ((dx * s + dz * c) / dt - q.vf) * k;
    q.vs += ((dx * c - dz * s) / dt - q.vs) * k;
    q.vy += (klem(dy / dt, -14, 14) - q.vy) * k;
    const treg = Math.min(1, dt * 5.5);
    q.tf += (q.vf - q.tf) * treg;
    q.ts += (q.vs - q.ts) * treg;
    q.ty += (q.vy - q.ty) * Math.min(1, dt * 9);
    if (Math.abs(dfase) > 0.0001 && Math.abs(dfase) < 2) {
        const l = Math.hypot(dx, dz);
        q.steg += (klem((l / Math.abs(dfase)) * RUNDT, 0, 5.6) - q.steg) * Math.min(1, dt * 14);
        q.bak += ((dfase < 0 ? 1 : 0) - q.bak) * Math.min(1, dt * 12);
    }
    const fart = Math.hypot(q.vf, q.vs),
        vei = fart > 0.6 ? Math.atan2(q.vs, q.vf) : 0,
        // Går figuren baklengs, er det ryggen som peker dit den skal.
        mot = Math.abs(vei) > Math.PI / 2 ? vinkel(Math.PI, vei) : vei;
    q.skraa += (klem(mot, -0.75, 0.75) - q.skraa) * Math.min(1, dt * 10);
    const af = klem(q.vf - q.tf, -5, 5),
        as = klem(q.vs - q.ts, -5, 5),
        ay = klem(q.vy - q.ty, -6, 6),
        gaar = Math.min(1, f.fart);
    q.kraft = af;
    dra(q.len, af * 0.075, 2.6, 0.6, dt);
    dra(q.side, -as * 0.05 - klem(snu / 8, -1, 1) * 0.16 * gaar, 2.4, 0.6, dt);
    dra(q.ned, klem(-ay * 0.012, -0.05, 0.05), 3.4, 0.4, dt);
    // Hår og tøy svinger bare hos dem som er nær nok til at det synes.
    if (!naer) return;
    const dask = Math.sin(f.fase * 2) * 0.16 * gaar;
    dra(q.haar, klem(q.vf * 0.05 + af * 0.1 - q.vy * 0.05, -0.5, 0.85) + dask, 2.3, 0.28, dt);
    dra(q.haarS, klem(-q.vs * 0.05 - as * 0.08 + snu * 0.05, -0.6, 0.6), 2.1, 0.26, dt);
    dra(q.toy, klem(q.vf * 0.06 + af * 0.12 - q.vy * 0.06, -0.12, 0.8) + dask * 0.6, 1.7, 0.35, dt);
    dra(q.toyS, klem(-as * 0.07 + snu * 0.05, -0.4, 0.4), 1.6, 0.35, dt);
};

/** Ett bein: hofte og kne, og hvor mye foten peker ned. */
export type Bein = { l: number; k: number; fot: number };
/** Finner vinklene som setter tåballen der den skal være. `z` er framover fra der figuren står. */
const ben = (ut: Bein, M: Maal, hofte: number, z: number, y: number, fot: number) => {
    const l1 = M.laar,
        l2 = M.hofte - M.laar - ANKEL,
        s = Math.sin(fot),
        c = Math.cos(fot),
        dy = y + ANKEL * c + TAA * s - hofte,
        dz = z + TAA - (TAA * c - ANKEL * s),
        d = klem(Math.hypot(dy, dz), Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.9985),
        k = Math.PI - Math.acos(klem((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
    ut.l = Math.atan2(-dz, -dy) - Math.atan2(l2 * Math.sin(k), l1 + l2 * Math.cos(k));
    ut.k = k;
    ut.fot = fot;
};
/** Fra `a` til `b`, med gitt fart inn og ut. */
const hermite = (a: number, b: number, va: number, vb: number, t: number) => {
    const t2 = t * t,
        t3 = t2 * t;
    return (
        a * (2 * t3 - 3 * t2 + 1) + va * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + vb * (t3 - t2)
    );
};

const V: Bein = { l: 0, k: 0, fot: 0 },
    H: Bein = { l: 0, k: 0, fot: 0 };
/** Beina og høyden på hoftene, akkurat nå. Venstre fot settes ned når fasen er 0, og høyre et halvt steg etter. */
export const gang = { V, H, hofte: 0, lop: 0, mengde: 0, midt: 0 };
export const regnGang = (f: Figur, M: Maal, q: Gange) => {
    const mengde = jevn(f.fart, 0.02, 0.22),
        lop = lopet(f.fart),
        bein = M.hofte,
        // Så langt kan en fot dra seg bakover mens den står i bakken.
        rekk = bein * bland(0.98, 1.2, lop) * bland(1, M.steg, lop * 0.5),
        // Så stor del av runden står foten i bakken. Løper du med lange steg, står den kortere,
        // ellers ville den sklidd.
        D = Math.min(
            bland(0.6, 0.37, lop),
            bland(0.6, Math.max(0.22, rekk / Math.max(q.steg, 0.1)), lop)
        ),
        tur = Math.min(q.steg * D, rekk) * mengde,
        fram = tur * bland(0.52, 0.42, lop),
        bak = tur - fram,
        kort = klem(tur / (bein * 0.8), 0, 1),
        loft = bland(0.075, 0.36, lop) * bein * bland(0.45, 1, kort) * mengde,
        av = bland(0.62, 0.95, lop) * kort,
        ned = bland(-0.3, -0.06, lop) * kort,
        u0 = (((f.fase / RUNDT) % 1) + 1) % 1,
        // Midt i steget er kroppen høyest når du går, og lavest når du løper.
        sving = Math.cos((u0 - D / 2) * 2 * RUNDT);
    gang.lop = lop;
    gang.mengde = mengde;
    gang.midt = Math.cos((u0 - D / 2) * RUNDT);
    gang.hofte =
        bein *
        (bland(0.985, bland(0.965, 0.925, lop), mengde) +
            sving * bland(0.018, -0.04, lop) * kort * mengde);
    for (const [ut, u] of [
        [V, u0],
        [H, (u0 + 0.5) % 1],
    ] as const) {
        if (u < D) {
            const s = u / D,
                p = bland(ned, 0, jevn(s, 0, 0.2)) + av * jevn(s, 0.52, 1) ** 1.3;
            // Hælen tar i først, og foten ruller av over tærne.
            ben(ut, M, gang.hofte, fram - tur * s, p < 0 ? -Math.sin(p) * (TAA + HAEL) : 0, p);
        } else {
            const w = (u - D) / (1 - D),
                v = (-tur * (1 - D)) / D,
                p =
                    w < 0.3
                        ? bland(av, bland(0.75, 1.5, lop) * mengde, jevn(w, 0, 0.3))
                        : bland(bland(0.75, 1.5, lop) * mengde, ned, jevn(w, 0.3, 0.94)),
                h = loft * Math.sin(Math.PI * w ** 0.8) * bland(1, 1.25 - 0.5 * w, lop);
            ben(
                ut,
                M,
                gang.hofte,
                hermite(-bak, fram, v * bland(0.5, 0.55, lop), v * bland(0.3, 0.45, lop), w),
                h + (p < 0 ? -Math.sin(p) * (TAA + HAEL) * w : 0),
                p
            );
        }
    }
};

/** Hvor langt under hofta det laveste punktet på foten er. */
export const dybde = (M: Maal, l: number, k: number, fot: number) => {
    const p = l + k + klem(fot - l - k, -0.7, 0.85),
        y =
            M.laar * Math.cos(l) +
            (M.hofte - M.laar - ANKEL) * Math.cos(l + k) +
            ANKEL * Math.cos(p);
    return y + Math.max(TAA * Math.sin(p), -HAEL * Math.sin(p));
};
