// Viser eleven veien: hvor målet er akkurat nå, og hvilken knapp som passer.

import {
    BYRADIUS,
    DALGROTTA,
    LAND,
    LEIRTAKET,
    STED,
    bakke,
    vannflate,
    type Land,
} from './regler/kart';
import { SETT, funnRundt, harGjort } from './regler/funn';
import { HULER } from './regler/huler';
import { HENT } from './regler/natur';
import { antall, type Tingen } from './regler/ting';
import { naaMaal, type Sted } from './regler/spiller';
import { ENGA, VINGEKISTE } from './apning';
import { skiltet } from './scene/teiger';
import type { Spill } from './spill';
import type { Vink } from './stand';

export type Peiling = {
    x: number;
    y: number;
    z: number;
    ikon: string;
    /** Du går feil vei, og pila rører på seg så du ser den. */
    feil?: boolean;
};
type Punkt = { x: number; z: number; y?: number } | null;

const naermest = <P extends { x: number; z: number }>(l: P[], x: number, z: number) =>
    l.reduce<P | null>(
        (a, b) => (!a || Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a),
        null
    );
/** Nærmeste vann som er dypt nok til å fiske i. */
const vannet = (x: number, z: number): Punkt => {
    for (let d = 4; d < 260; d += 6)
        for (let a = 0; a < 6.28; a += Math.max(0.12, 5 / d)) {
            const X = x + Math.sin(a) * d,
                Z = z + Math.cos(a) * d,
                y = vannflate(X, Z);
            if (y - bakke(X, Z) > 0.6) return { x: X, z: Z, y: y + 1.6 };
        }
    return null;
};
const punktet = (s: Spill, sted?: Sted): Punkt => {
    const { x, z } = s.jeg,
        benk = (b: string) => s.by.soner.find((q) => q.slag === 'benk' && q.benk === b) ?? null;
    switch (sted) {
        case 'vingekiste':
            return { ...VINGEKISTE, y: bakke(VINGEKISTE.x, VINGEKISTE.z) + 1.6 };
        case 'eng':
            return { ...ENGA, y: bakke(ENGA.x, ENGA.z) + 1.6 };
        case 'hind': {
            const h = s.funn.dyr.ri.frieren;
            return h && { x: h.x, z: h.z, y: h.y + 3 };
        }
        case 'tre': {
            if (Math.hypot(x, z) < BYRADIUS) return null;
            const t = naermest(
                [...s.natur.naert(x, z, 45)].filter((q) => HENT[q.slag]?.redskap === 'oks'),
                x,
                z
            );
            return t && { x: t.x, z: t.z, y: bakke(t.x, t.z) + 3.4 };
        }
        case 'leire': {
            const l = naermest(
                [...s.natur.naert(x, z, 40)].filter((q) => q.slag === 'leire'),
                x,
                z
            );
            return l ? { x: l.x, z: l.z, y: bakke(l.x, l.z) + 1.6 } : LEIRTAKET;
        }
        case 'vann':
            return vannet(x, z) ?? LEIRTAKET;
        case 'ovn':
            return benk('ovn');
        case 'benk':
            return benk('arbeidsbenk');
        case 'smie': {
            // Først malm, så barrer i ovnen, og til slutt smia.
            const har = (t: Tingen) => antall(s.sp.sekk, t),
                mangler = 3 - har('barre');
            if (mangler < 1) return benk('smie');
            if (har('kobbermalm') >= mangler * 2) return benk('ovn');
            const k = naermest(
                [...s.natur.naert(x, z, 90)].filter((q) => q.slag === 'kobber'),
                x,
                z
            );
            return k ? { x: k.x, z: k.z, y: bakke(k.x, k.z) + 2.4 } : DALGROTTA;
        }
        case 'grotte':
            return DALGROTTA;
        case 'ishall':
        case 'glo': {
            // Det er langt dit. Fra byen er vogna den raskeste veien.
            const h = HULER.find((q) => q.id === sted)!;
            return Math.hypot(x, z) < 500 && s.sp.penger >= 20
                ? (s.by.soner.find((q) => q.slag === 'skyss') ?? h)
                : h;
        }
        case 'ledig':
            return s.samfunn.ledig();
        case 'teig':
            return s.sp.teig && !s.bygging.hjemme ? skiltet(s.sp.teig) : null;
        case 'monster': {
            const k = naermest(
                s.fiender.liste.filter(
                    (q) => q.t !== 'dod' && ['jag', 'varsel', 'slag', 'pust'].includes(q.t)
                ),
                x,
                z
            );
            if (k && Math.hypot(k.x - x, k.z - z) < 90)
                return { x: k.x, z: k.z, y: s.gulv(k.x, k.z) + 2.4 };
            return s.leirer.naermest(x, z);
        }
        case 'rart': {
            // Det nærmeste stedet av et slag eleven ikke har sett før.
            const f = naermest(
                funnRundt(x, z, 1100, 3).filter(
                    (q) => !s.sp.gjort[`slag:${q.slag}`] && !harGjort(s.sp, q, SETT)
                ),
                x,
                z
            );
            return f && { x: f.x, z: f.z, y: f.y + 4 };
        }
        case 'tatt': {
            // Det nærmeste stedet monstrene har tatt.
            let d = 1e9,
                best: Punkt = null;
            STED.forEach((q, i) => {
                const a = Math.hypot(q.x - x, q.z - z);
                if (i && s.samfunn.w.stengt[i] && a < d) {
                    d = a;
                    best = q;
                }
            });
            return best;
        }
    }
    return null;
};
/** Et oppdrag uten fast sted: dit du finner det, og til tavla når du har nok. */
const oppdraget = (s: Spill): Punkt => {
    const o = s.sp.oppdrag?.o;
    if (!o || o.slag === 'sted') return null;
    if (o.slag === 'jakt') return punktet(s, 'monster');
    if (s.samfunn.framdrift() >= o.n) return s.by.soner.find((q) => q.slag === 'tavle') ?? null;
    if (o.ting === 'leire') return punktet(s, 'leire');
    const kilder = STED.filter((q) => q.i && LAND[q.land as Land].vare === o.ting);
    return naermest(kilder, s.jeg.x, s.jeg.z);
};
/** Hvor nær målet du har vært siden du fikk det. Går du tjue meter bort fra det, er det feil vei. */
const naer = { nokkel: '', x: 0, z: 0, d: 1e9, feil: 0 };
const feilVei = (s: Spill, nokkel: string, p: { x: number; z: number }) => {
    const d = Math.hypot(p.x - s.jeg.x, p.z - s.jeg.z);
    // Et nytt mål, eller et mål som flytter seg, som en hind.
    if (naer.nokkel !== nokkel || Math.hypot(p.x - naer.x, p.z - naer.z) > 12)
        Object.assign(naer, { nokkel, d, feil: 0 });
    naer.x = p.x;
    naer.z = p.z;
    if (d < naer.d) Object.assign(naer, { d, feil: 0 });
    else if (d > naer.d + 20 && d > 40) {
        // Pila rører på seg en liten stund, og så får du gå i fred hvis det er dit du vil.
        naer.feil ||= s.naa;
        if (s.naa - naer.feil > 7) Object.assign(naer, { d: d - 0.01, feil: 0 });
    }
    return naer.feil > 0;
};
let sist: { nokkel: string; tid: number; p: Peiling | null } = { nokkel: '', tid: -9, p: null };
/** Det eleven skal finne nå, som et punkt i verden og et bilde. */
export const peilingen = (s: Spill): Peiling | null => {
    if (s.hule) return null;
    const m = naaMaal(s.sp),
        opp = s.samfunn.peiling() ?? oppdraget(s),
        nokkel = opp ? 'oppdrag' : (m?.id ?? '');
    // Nærmeste tre og monster regnes ikke ut på nytt i hvert bilde.
    if (sist.nokkel === nokkel && s.naa - sist.tid < 0.35 && s.naa >= sist.tid) return sist.p;
    const p = opp ?? (m && punktet(s, m.sted)),
        y = p && 'y' in p ? (p.y as number | undefined) : undefined;
    sist = {
        nokkel,
        tid: s.naa,
        p: p && {
            x: p.x,
            z: p.z,
            y: y ?? s.gulv(p.x, p.z) + 2.6,
            ikon: opp ? 'merke' : m!.ikon,
            feil: feilVei(s, nokkel, p),
        },
    };
    return sist.p;
};
/** Knappen som passer akkurat nå. Den slutter å lyse når eleven har skjønt den. */
export const vinket = (s: Spill): Vink | null => {
    const g = s.sp.gjort,
        k = s.kropp,
        j = s.jeg,
        paaStup = !s.hule && j.y > 52 && Math.hypot(j.x - 26, j.z - 322) < 60;
    if (s.bygging.valgt || s.tavle.s.vindu) return null;
    // Vingen slår seg ut av seg selv de første gangene, så her holder det å hoppe.
    if (g.vinge && !g.landet && paaStup && k.modus === 'gaa' && j.z < 309)
        return { knapp: 'hopp', tekst: 'Hopp ut' };
    if ((g.rullet ?? 0) < 3 && s.fiender.truer(j.x, j.z))
        return { knapp: 'rull', tekst: 'Rull unna' };
    if (s.tavle.s.slaar !== 'vaapen' && (g.hentet ?? 0) < 4)
        return { knapp: 'slag', tekst: 'Hold inne' };
    if (
        (g.drept ?? 0) < 2 &&
        s.fiender.liste.some((q) => q.t !== 'dod' && Math.hypot(q.x - j.x, q.z - j.z) < 4)
    )
        return { knapp: 'slag', tekst: 'Slå' };
    if ((g.bygd ?? 0) < 3 && s.bygging.hjemme && antall(s.sp.sekk, 'tre') > 0)
        return { knapp: 'bygg', tekst: 'Bygg' };
    return null;
};
