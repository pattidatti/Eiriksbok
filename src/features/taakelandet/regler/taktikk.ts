// Flokken slåss sammen. Uten dette løper alle rett på deg og ender i én klump. Med det omringer de deg, noen få
// slår mens resten venter på tur, kasterne står bak, og den som er såret, trekker seg unna.
// Kjøres én gang i hvert steg, før `stegKryp`. Ingenting herfra går over nettet: den som styrer flokken, regner det ut.

import { breddeAv, erLeder, sjefen, tungAv, type Dyr, type Kryp } from './kryp';
import { KASTERE, slekten } from './slekter';
import { klem, vinkel } from './tall';

export type Plass = {
    /** Retningen fra deg til plassen dens, i radianer, og hvor langt ute den venter. */
    v: number;
    d: number;
    /** Er det dens tur til å gå inn og slå? */
    tur: boolean;
    /** Får den bruke knepet sitt utenfra nå? */
    knep: boolean;
    /** Sekunder den har hatt tur, og sekunder til den kan få tur igjen. */
    tid: number;
    hvil: number;
    /** Sekunder igjen den holder seg unna fordi den er såret. Uten tall har den ikke gjort det ennå. */
    unna?: number;
};
/** Så langt ute venter de, og så fort de går rundt deg imens, i radianer i sekundet. */
const VENT: Partial<Record<Dyr, { d: number; rundt: number; hvil?: number }>> = {
    // Ulvene går i ring rundt byttet. Draugene og steinfolket bare stenger veien.
    // Draugene er trege, for de reiser seg igjen når du har slått dem.
    ulv: { d: 5, rundt: 0.5 },
    tusse: { d: 4.2, rundt: 0.2 },
    edderkopp: { d: 4.8, rundt: 0.25 },
    gloso: { d: 6.5, rundt: 0.15 },
    draug: { d: 3.8, rundt: 0, hvil: 2.6 },
    ork: { d: 4.4, rundt: 0.1 },
    gast: { d: 5.2, rundt: -0.35 },
    orm: { d: 4.4, rundt: -0.2 },
    stein: { d: 3.8, rundt: 0 },
    troll: { d: 6, rundt: 0 },
};
const BAK = 8,
    /** De som er redde for livet sitt. De andre slåss til siste slutt. */
    FEIGE = new Set<Dyr>(['tusse', 'ulv', 'edderkopp']),
    /** Den som ikke kommer fram på så lang tid, gir turen videre. */
    TUR = 5,
    HVIL = 1.3;
/** Så mange slår på likt. To kommer fra hver sin side, og i en stor flokk er det alltid noen på vei inn. */
export const paaLikt = (n: number) => (n < 5 ? 2 : n < 8 ? 3 : 5);

const OPPTATT = new Set(['varsel', 'slag']),
    KAMP = new Set(['jag', 'varsel', 'slag', 'pust']);
const kaster = (k: Kryp) => {
    const s = slekten(k);
    return k.verv === 'kaster' || (!!s && (s.knep === 'tromme' || KASTERE.has(s.knep as never)));
};

const flokken = (l: Kryp[], dt: number, sjef: boolean) => {
    const m = l.find((k) => k.t === 'jag') ?? l[0],
        fra = (k: Kryp) => Math.atan2(k.x - m.mx, k.z - m.mz),
        unna = (k: Kryp) => Math.hypot(k.x - m.mx, k.z - m.mz) - breddeAv(k),
        n = l.length,
        // En sjef slår selv når han vil. Da er det færre av de andre som går inn samtidig.
        maks = paaLikt(n) - (sjef ? 1 : 0);
    // Hver får sin del av ringen, i samme rekkefølge som de alt står i. Da slipper noen å gå rundt hele deg.
    const rekke = l.map((k) => [fra(k), k] as const).sort((a, b) => a[0] - b[0]),
        // To av dem stiller seg på hver sin side. Tre eller flere stenger ringen.
        del = 6.283 / n;
    let sx = 0,
        sz = 0;
    rekke.forEach(([v], i) => {
        sx += Math.sin(v - i * del);
        sz += Math.cos(v - i * del);
    });
    const start = Math.atan2(sx, sz);
    let opptatt = 0;
    rekke.forEach(([, k], i) => {
        const vent = VENT[k.dyr] ?? VENT.tusse!,
            p = (k.plass ??= { v: 0, d: 0, tur: false, knep: false, tid: 0, hvil: 0 });
        p.v = start + i * del + vent.rundt * dt * 4;
        p.d = breddeAv(k) + (kaster(k) ? BAK : vent.d);
        p.hvil = Math.max(0, p.hvil - dt);
        if (
            p.unna === undefined &&
            n > 2 &&
            FEIGE.has(k.dyr) &&
            !erLeder(k) &&
            k.liv < k.maks * 0.35
        )
            p.unna = 3;
        if (p.unna) {
            p.unna = Math.max(0, p.unna - dt);
            p.d += 3;
        }
        if (p.tur) {
            p.tid += dt;
            if (k.t === 'pust' || p.unna || (p.tid > TUR && k.t === 'jag')) {
                p.tur = false;
                p.hvil = vent.hvil ?? HVIL;
            }
        }
        if (p.tur || OPPTATT.has(k.t)) opptatt++;
    });
    // Turen går til den nærmeste som er klar, og helst til en som står på en annen kant enn de som alt er på vei.
    while (opptatt < maks) {
        let beste: Kryp | null = null,
            best = 1e9;
        for (const k of l) {
            const p = k.plass!;
            if (p.tur || p.hvil > 0 || p.unna || k.t !== 'jag' || kaster(k)) continue;
            // Høvdingen lar de andre gå først.
            if (erLeder(k) && n > 2) continue;
            let v = unna(k);
            for (const q of l)
                if (q !== k && q.plass!.tur)
                    v += 3 * klem(1.6 - Math.abs(vinkel(fra(q), fra(k))), 0, 1.6);
            if (v < best) [beste, best] = [k, v];
        }
        if (!beste) break;
        beste.plass!.tur = true;
        beste.plass!.tid = 0;
        opptatt++;
    }
    for (const k of l) k.plass!.knep = k.plass!.tur || (opptatt < maks && !k.plass!.unna);
};
/** Deler dem som slåss i flokker, én for hver elev de er etter. */
export const taktikk = (alle: Kryp[], dt: number) => {
    const flokker = new Map<number, Kryp[]>();
    // Kong Krimskrams, Øretvisten og lederne i historiene har sine egne kamper. Der er alt satt opp fra før.
    const egen = alle.some(
        (k) => (k.konge || k.tvist || (k.rolle && (erLeder(k) || sjefen(k)))) && k.t !== 'dod'
    );
    const sjef = alle.some((k) => sjefen(k) && KAMP.has(k.t));
    for (const k of alle) {
        if (
            egen ||
            sjefen(k) ||
            !KAMP.has(k.t) ||
            k.lag ||
            !VENT[k.dyr] ||
            k.sover ||
            k.redd ||
            tungAv(k) > 8
        ) {
            if (k.plass && !KAMP.has(k.t)) k.plass = undefined;
            continue;
        }
        const f = flokker.get(k.mal);
        if (f) f.push(k);
        else flokker.set(k.mal, [k]);
    }
    for (const f of flokker.values())
        if (f.length > 1) flokken(f, dt, sjef);
        else f[0].plass = undefined;
};
