// Viser eleven veien: hvor målet er akkurat nå, og hvilken knapp som passer.

import {
    BYRADIUS,
    DALGROTTA,
    LAND,
    LEIRTAKET,
    STED,
    UTKIKKEN,
    bakke,
    type Land,
} from './regler/kart';
import { SETT, funnRundt, harGjort } from './regler/funn';
import { HENT } from './regler/natur';
import { TROLLHULA } from './regler/huler';
import { vinkel } from './regler/tall';
import { antall, type Tingen } from './regler/ting';
import { LYSENE, naaMaal, type Maal, type Sted } from './regler/spiller';
import { urolig } from './brukspill';
import { skiltet } from './scene/teiger';
import type { Spill } from './spill';
import { gevinst, type Vink } from './stand';

export type Peiling = {
    x: number;
    y: number;
    z: number;
    ikon: string;
    /** Du går feil vei, og pila rører på seg så du ser den. */
    feil?: boolean;
    /** Punktet er bare porten på veien. Så langt er det fra den og helt fram. */
    videre?: number;
};
type Punkt = { x: number; z: number; y?: number } | null;

const naermest = <P extends { x: number; z: number }>(l: P[], x: number, z: number) =>
    l.reduce<P | null>(
        (a, b) => (!a || Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a),
        null
    );
/** Porten i bymuren som er nærmest deg. Der står det noen og vinker første gang. */
export const porten = (s: Spill) => {
    const a = Math.atan2(s.jeg.x, s.jeg.z),
        p = s.by.portene.reduce((m, v) =>
            Math.abs(vinkel(v, a)) < Math.abs(vinkel(m, a)) ? v : m
        );
    return { x: Math.sin(p) * (BYRADIUS + 9), z: Math.cos(p) * (BYRADIUS + 9), a: p };
};
/** Den mesteren målet gjelder. */
const mesteren = (s: Spill, rolle: string): Punkt =>
    s.by.arbeid.find((q) => q.rolle === (rolle === 'neste' ? 'smed' : rolle)) ?? null;
const punktet = (s: Spill, sted?: Sted): Punkt => {
    const { x, z } = s.jeg,
        [slag, navn] = sted?.split(':') ?? [],
        benk = (b: string) => s.by.soner.find((q) => q.slag === 'benk' && q.benk === b) ?? null;
    if (slag === 'oy') return s.oya.punkt(navn);
    if (slag === 'mester') return mesteren(s, navn);
    switch (sted) {
        case 'stall':
            return s.by.brukssted('stall') ?? null;
        case 'vinge':
            return UTKIKKEN;
        case 'tre': {
            if (Math.hypot(x, z) < BYRADIUS) return porten(s);
            const t = naermest(
                [...s.natur.naert(x, z, 45)].filter(
                    (q) => HENT[q.slag]?.redskap === 'oks' && q.slag !== 'ung'
                ),
                x,
                z
            );
            return t && { x: t.x, z: t.z, y: bakke(t.x, t.z) + 3.4 };
        }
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
        case 'trollhule':
            return TROLLHULA;
        case 'port': {
            const v = s.dagen.vert;
            return v ? { x: v.x, z: v.z, y: v.y + 2.8 } : porten(s);
        }
        case 'tavle':
            return s.by.soner.find((q) => q.slag === 'tavle') ?? null;
        case 'gard':
            return s.gardene.neste;
        case 'lysene': {
            // Det nærmeste av dem. Fra byen er vogna den raskeste veien.
            const l = naermest(
                LYSENE.filter((q) => !s.sp.gjort[`lys:${q.id}`]).map((q) =>
                    STED.find((p) => p.navn === q.sted)!
                ),
                x,
                z
            );
            return Math.hypot(x, z) < 500 && s.sp.penger >= 20
                ? (s.by.soner.find((q) => q.slag === 'skyss') ?? l)
                : l;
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
    }
    return null;
};
/** Et oppdrag uten fast sted: dit du finner det, og til tavla når du har nok. */
const oppdraget = (s: Spill): Punkt => {
    const o = s.samfunn.fulgt?.o;
    if (!o || o.slag === 'sted' || o.slag === 'gard') return null;
    if (o.slag === 'jakt') return punktet(s, 'monster');
    if (s.samfunn.framdrift() >= o.n) return s.by.soner.find((q) => q.slag === 'tavle') ?? null;
    if (o.ting === 'leire') {
        const l = naermest(
            [...s.natur.naert(s.jeg.x, s.jeg.z, 40)].filter((q) => q.slag === 'leire'),
            s.jeg.x,
            s.jeg.z
        );
        return l ? { x: l.x, z: l.z, y: bakke(l.x, l.z) + 1.6 } : LEIRTAKET;
    }
    const kilder = STED.filter((q) => q.i && LAND[q.land as Land].vare === o.ting);
    return naermest(kilder, s.jeg.x, s.jeg.z);
};
/** I en hule er det bare den hula som teller. Alt annet venter til du er ute igjen. */
const gjelderHula = (s: Spill, sted?: Sted) =>
    s.hule!.h.sted ? sted === 'trollhule' && s.hule!.h.sted.id === TROLLHULA.id : sted === 'grotte';
/** Målet som et sted på kartet. Det som flytter seg eller finnes overalt, står ikke der. */
export const maalPaaKartet = (s: Spill) => {
    const m = s.hule ? null : naaMaal(s.sp);
    if (!m || ['tre', 'monster', 'rart', 'lysene', 'teig'].includes(m.sted ?? 'tre')) return null;
    const p = punktet(s, m.sted);
    return p && { x: p.x, z: p.z, navn: m.tekst };
};
/** Målet eleven skal se nå, eller null. */
export const maaletNaa = (s: Spill): Maal | null => {
    // Mens gården reiser seg eller lysene tennes, er det bare det du skal se på.
    if (s.gardene.feirer || s.lysene.viser) return null;
    const m = naaMaal(s.sp);
    if (m?.id === 'sov' && s.dagen.storre) return { ...m, id: 'stille', tekst: 'Sitt helt stille' };
    if (m?.id === 'by' && s.dagen.vert && s.sp.gjort.hilst)
        return { ...m, id: 'embla', tekst: 'Bli med Embla til smia' };
    // Hvor langt ned du er, står øverst på skjermen. To tall om det samme er ett for mye.
    if (m?.id === 'rom') return { ...m, n: ['rom', 1] };
    // Den store kista er åpnet. Da er det bare å komme seg ut igjen.
    if (s.hule?.h.sted && s.hule.tatt.has('kH'))
        return {
            id: 'opp',
            tekst: 'Klatre ut av hula',
            ikon: 'kloss:trapp',
            n: ['ute', 1],
            ferdig: () => false,
        };
    return m && s.hule && !gjelderHula(s, m.sted) ? null : m && s.oya.maalet(m);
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
/** Står muren mellom deg og målet, viser pila til porten. */
const gjennomPorten = (s: Spill, p: { x: number; z: number; y?: number }) => {
    const { x, z } = s.jeg,
        her = Math.hypot(x, z),
        der = Math.hypot(p.x, p.z),
        ut = her < BYRADIUS - 1 && der > BYRADIUS + 3,
        inn = her > BYRADIUS + 1 && her < BYRADIUS + 150 && der < BYRADIUS - 3;
    if ((!ut && !inn) || s.kropp.modus === 'sveve') return p;
    const R = BYRADIUS + (ut ? 6 : -5);
    let best = p,
        kort = 1e9;
    for (const v of s.by.portene) {
        const q = { x: Math.sin(v) * R, z: Math.cos(v) * R },
            l = Math.hypot(q.x - x, q.z - z) + Math.hypot(q.x - p.x, q.z - p.z);
        if (l < kort) {
            kort = l;
            best = q;
        }
    }
    return best;
};
let sist: { nokkel: string; tid: number; p: Peiling | null } = { nokkel: '', tid: -9, p: null };
/** Det eleven skal finne nå, som et punkt i verden og et bilde. */
export const peilingen = (s: Spill): Peiling | null => {
    if (s.hule || s.kamera.flyr) return null;
    const maal = naaMaal(s.sp),
        m = maal && s.oya.maalet(maal),
        opp = s.samfunn.peiling() ?? oppdraget(s),
        flagg = s.samfunn.merke,
        nokkel = flagg ? `flagg${flagg.x},${flagg.z}` : opp ? 'oppdrag' : (m?.id ?? '');
    // Nærmeste tre og monster regnes ikke ut på nytt i hvert bilde.
    if (sist.nokkel === nokkel && s.naa - sist.tid < 0.35 && s.naa >= sist.tid) return sist.p;
    const q = opp ?? (m && punktet(s, m.sted)),
        p = q && gjennomPorten(s, q),
        y = p && 'y' in p ? (p.y as number | undefined) : undefined;
    sist = {
        nokkel,
        tid: s.naa,
        p: p && {
            x: p.x,
            z: p.z,
            y: y ?? s.gulv(p.x, p.z) + 2.6,
            ikon: flagg?.ikon ?? (opp ? 'merke' : m!.ikon),
            feil: feilVei(s, nokkel, p),
            videre: Math.hypot(q!.x - p.x, q!.z - p.z),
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
    const oyvink = s.oya.vink();
    if (oyvink) return oyvink;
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
    // Vises bare for den som har mus, og bare til hen har snudd seg med den én gang.
    // Aldri midt i en kamp, i ei hule eller oppå noe annet du skal lese.
    if (
        !g.musa &&
        s.dagen.harMus &&
        !s.styring.medSpak &&
        !s.kamera.flyr &&
        !s.kamera.fram &&
        !s.hule &&
        !urolig(s) &&
        !s.skatter.opptatt &&
        !gevinst(s.tavle.s)
    )
        return { knapp: 'styr', tekst: 'Hold og snu deg' };
    return null;
};
