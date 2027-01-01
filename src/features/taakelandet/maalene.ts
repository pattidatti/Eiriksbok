// Viser eleven veien: hvor målet er akkurat nå, og hvilken knapp som passer.

import { BYRADIUS, DALGROTTA, STED, bakke } from './regler/kart';
import { HENT } from './regler/natur';
import { TROLLHULA } from './regler/huler';
import { vinkel } from './regler/tall';
import { Folger } from './regler/folger';
import { topperNaer, type Topp } from './regler/topper';
import { steget, vingemaal } from './regler/vinge';
import { TING, antall, type Tingen } from './regler/ting';
import {
    EVENTYRET,
    MESTER,
    MESTRENE,
    VINGEN,
    KAMPMAAL,
    folger,
    hort,
    forTidlig,
    kanLeveres,
    klart,
    mangler,
    mine,
    moett,
    kampensTur,
    iRunden,
    senere,
    nyMester,
    vilMoete,
    proven,
    type Mester,
    type Prove,
    type Provested,
} from './regler/prover';
import { AASBOKA, AASENE, VOGNA } from './regler/aasfolk';
import { ELVA } from './regler/elvfolk';
import { HYTTA } from './regler/trollfolk';
import { trinnet } from './regler/fortelling';
import { SKOGKANTEN } from './regler/skogfolk';
import { ANNET } from './regler/logg';
import { LYSENE, MAAL, MAALNIVA, naaMaal, niva, paaOya, teller, type Maal } from './regler/spiller';
import { skrittet, utstyret, varene } from './regler/veien';
import { BYGG } from './regler/teig';
import { VED } from './dagen';
import { BYSTEDER } from './regler/byfolk';
import { nesteSving } from './pilvei';
import { provepunkt } from './provesteder';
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
    /** Punktet er bare en sving på veien. Så langt er det fra den og helt fram. */
    videre?: number;
    /** Der veien ender. */
    til?: { x: number; z: number; id?: string };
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
/** Den nærmeste toppen du ikke har vært på. Der øver du deg i å klatre. Regnes ut igjen når du har gått et stykke. */
const topp = { x: 1e9, z: 1e9, l: [] as Topp[] };
const toppen = (s: Spill): Punkt => {
    const { x, z } = s.jeg;
    if (Math.hypot(topp.x - x, topp.z - z) > 150)
        Object.assign(topp, { x, z, l: topperNaer(x, z, 1100) });
    const t = naermest(
        topp.l.filter((q) => !s.sp.gjort[`t:${q.id}`]),
        x,
        z
    );
    return t && { x: t.x, z: t.z, y: t.y + 3 };
};
export const punktet = (s: Spill, sted?: Provested): Punkt => {
    if (sted === 'krims') return s.tyven.punkt;
    if (sted === 'haug') return s.borghild.punkt;
    if (sted === 'bryllup') return s.perpost.punkt;
    if (sted === 'brutroll') return s.brutrollet.punkt;
    if (sted === 'skogen') return s.skogen.punkt;
    // Er du langt unna, er det dit veien til basen går.
    if (sted === 'aas')
        return s.aasene.punkt ?? (trinnet(s.sp, AASBOKA, 'varde') ? STED[AASENE] : VOGNA);
    if (sted === 'elv') return s.elva.punkt ?? STED[ELVA];
    if (sted === 'svart') return s.svartboka.punkt ?? HYTTA;
    if (sted === 'jon') return s.jon.punkt;
    if (sted === 'hus') return s.huset.punkt ?? STED[SKOGKANTEN];
    if (sted === 'rot') return s.rothula.punkt;
    const prove = sted && provepunkt(s, sted);
    if (prove !== undefined && sted) return prove;
    const { x, z } = s.jeg,
        [slag, navn] = sted?.split(':') ?? [],
        benk = (b: string) => s.by.soner.find((q) => q.slag === 'benk' && q.benk === b) ?? null;
    if (slag === 'oy') return s.oya.pila(navn);
    if (slag === 'mester') {
        const tyra = navn === 'snekker' ? s.tomtebesok.tyra : null,
            ute = tyra ?? s.jobber.punktFor(navn as Mester) ?? s.jobber.ute(navn);
        if (ute) return { x: ute.x, z: ute.z };
        // `y` i lista er hvor høyt over gulvet hen står, ikke hvor i verden.
        // Er Embla ute og viser deg vei, er det henne du skal til, ikke den tomme ambolten.
        const m = (navn === 'smed' && s.dagen.embla) || s.by.arbeid.find((q) => q.rolle === navn);
        return m ? { x: m.x, z: m.z } : null;
    }
    switch (sted) {
        case 'stall': {
            const r = s.by.brukssted('stall');
            return r ? { x: r.x, z: r.z } : null;
        }
        case 'vinge':
            return s.falk.punkt;
        case 'reir':
            return s.falk.reiret;
        case 'topp':
            return toppen(s);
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
        case 'bue': {
            // Først ved, så urter til strengen, og til slutt benken.
            if (antall(s.sp.sekk, 'tre') < 4) return punktet(s, 'tre');
            if (antall(s.sp.sekk, 'urt') < 2)
                return provepunkt(s, 'natur:urt') ?? punktet(s, 'port');
            return provepunkt(s, 'benk:arbeidsbenk') ?? punktet(s, 'mester:smed');
        }
        case 'grotte':
            return DALGROTTA;
        case 'trollhule':
            return TROLLHULA;
        case 'port': {
            const v = s.dagen.vert;
            if (v) return { x: v.x, z: v.z, y: v.y + 3.7 };
            // Er du alt inne i byen, står hun ved ambolten.
            return Math.hypot(x, z) < BYRADIUS ? punktet(s, 'mester:smed') : porten(s);
        }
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
    }
    return null;
};
/** I en hule er det bare den hula som teller. Alt annet venter til du er ute igjen. */
const gjelderHula = (s: Spill, sted?: Provested) =>
    s.hule!.h.sted ? sted === 'trollhule' && s.hule!.h.sted.id === TROLLHULA.id : sted === 'grotte';
/** Ikke alt du går inn i er ei hule. */
const veienUt = (s: Spill) =>
    s.brutroll.her ? 'Gå av brua' : s.haug.her ? 'Klatre ned' : 'Klatre ut av hula';
/** Det neste i den faste historien, eller null når det er noe annet du skal se på. */
const maaletNaa = (s: Spill): Maal | null => {
    // Mens gården reiser seg eller lysene tennes, er det bare det du skal se på.
    if (s.gardene.feirer || s.lysene.viser) return null;
    const m = naaMaal(s.sp, !!s.hule);
    if (m?.id === 'sov' && s.dagen.storre) return { ...m, id: 'stille', tekst: 'Sitt helt stille' };
    // Hvor langt ned du er, står øverst på skjermen. To tall om det samme er ett for mye.
    if (m?.id === 'rom') return { ...m, n: ['rom', 1] };
    // Den store kista er åpnet. Da er det bare å komme seg ut igjen.
    if (s.hule?.h.sted && s.hule.tatt.has('kH'))
        return {
            id: 'opp',
            tekst: veienUt(s),
            ikon: 'kloss:trapp',
            n: ['ute', 1],
            ferdig: () => false,
        };
    // Bålet er målet for den første turen. Haugkallen er for sterk ennå, og stigen opp står rett ved bålet.
    if (
        s.hule &&
        !s.hule.h.sted &&
        teller(s.sp, 'rom') >= 6 &&
        !s.sp.gjort['kjempe:dal'] &&
        !klart(s.sp, proven('vaktsjef4')!) &&
        niva(s.sp, 'slaas') < MAALNIVA.kjempe
    )
        return {
            id: 'opp',
            tekst: 'Klatre opp stigen ved bålet',
            ikon: 'kloss:trapp',
            n: ['ute', 1],
            ferdig: () => false,
        };
    return m && s.hule && !gjelderHula(s, m.sted) ? null : m && s.oya.maalet(m);
};

/* ---------- det du holder på med ---------- */
export type Naa = {
    id: string;
    tekst: string;
    /** Det neste du skal gjøre, når det er noe annet enn det som står i teksten. */
    om: string;
    ikon: string;
    sted?: Provested;
    har: number;
    av: number;
    /** Mesteren prøven hører til. */
    hos?: Mester;
};
/** De faste målene som går foran alt annet: veien til byen, hjemmet ditt og den første natta. */
const FASTE = ['by', 'skjote', 'teig', 'ly', 'baal', 'natt', 'stille', 'sov'],
    /** Mål i historien som også er en prøve. Holder du på med den, står det bare én gang. */
    SAMME: Record<string, string> = {
        gard: 'vaktsjef3',
        rustning: 'smed4',
        hule: 'vaktsjef4',
        rom: 'vaktsjef4',
        kjempe: 'vaktsjef5',
    };
/** Det du må ha i sekken før du kan gjøre det målet sier. */
const TRENGS: Record<string, [Tingen, number][]> = {
    ly: BYGG.telt.koster,
    baal: [['tre', VED]],
    kast: [['ild', 1]],
};
/** Historiene i basene. Målet i eventyret er da det neste skrittet i historien. */
const HISTORIER: Record<string, string> = {
    aasene: 'aas',
    elva: 'elv',
    svartboka: 'svart',
    huset: 'hus',
};
const eventyret = (s: Spill, m: Maal): Naa => {
    const h = HISTORIER[m.id] && s.historier[HISTORIER[m.id]].maal;
    if (h) return h;
    // Bålet brant ut før natta kom. Da må du tenne det på nytt.
    if (m.id === 'natt' && !s.dagen.vedBaal(30)) {
        const b = eventyret(
            s,
            MAAL.find((q) => q.id === 'baal')!
        );
        return b.om ? b : { ...b, har: 0 };
    }
    const q =
        // Hjelmen krever barrer og litt øving. Uten hint står du ved smia og vet ikke hvorfor det ikke går.
        m.id === 'rustning'
            ? utstyret(s.sp, 'hjelm', 2)
            : TRENGS[m.id] && varene(s.sp, TRENGS[m.id]);
    // På vei til en base er det ingenting å telle ennå.
    if (m.id in HISTORIER)
        return { id: m.id, tekst: m.tekst, om: '', ikon: m.ikon, sted: m.sted, har: 0, av: 1 };
    return {
        id: m.id,
        tekst: m.tekst,
        om: q?.tekst ?? '',
        ikon: q?.ikon ?? m.ikon,
        sted: q?.sted ?? m.sted,
        har: q?.har ?? Math.min(m.n[1], teller(s.sp, m.n[0])),
        av: q?.av ?? m.n[1],
    };
};
const somProve = (s: Spill, p: Prove): Naa => {
    // Har hen ikke bedt deg om det ennå, er målet å finne hen og høre hva det er.
    if (!hort(s.sp, p) && !kanLeveres(s.sp, p))
        return { ...hilsPaa(s, p.mester, 'Snakk med'), id: `prove:${p.id}`, hos: p.mester };
    const jobb = kanLeveres(s.sp, p) ? null : s.jobber.maaletFor(p.id),
        q = skrittet(s.sp, p);
    if (jobb)
        return {
            id: `prove:${p.id}`,
            tekst: p.tekst,
            om: jobb.om,
            ikon: jobb.ikon || p.ikon,
            sted: q.sted,
            har: 0,
            av: 1,
            hos: p.mester,
        };
    return {
        id: `prove:${p.id}`,
        tekst: p.tekst,
        om: q.tekst === p.tekst ? '' : q.tekst,
        // Skal du lage flere ting, er det den du mangler som vises.
        ikon: (p.krav.length > 1 && mangler(s.sp, p)?.ikon) || p.ikon,
        sted: q.sted,
        har: q.har,
        av: q.av,
        hos: p.mester,
    };
};
/** En mester du ikke har snakket med. */
const hilsPaa = (s: Spill, m: Mester, ord = 'Hils på'): Naa => {
    const q = BYSTEDER.find((b) => b.rolle === m)!,
        lokk = s.jobber.lokk(m);
    return {
        id: `hils:${m}`,
        tekst: `${lokk ? 'Finn' : ord} ${MESTER[m].navn}`,
        om: lokk || q.gjor,
        ikon: `skilt:${q.id}`,
        sted: `mester:${m}`,
        har: 0,
        av: 1,
    };
};
/** De tre første prøvene er hos tre ulike mestre, så du har vært innom hele byen før du får et sted å bo. */
const deTreForste = (s: Spill): Naa[] => {
    const { sp } = s,
        p = folger(sp),
        ny = nyMester(sp);
    return p
        ? [somProve(s, p)]
        : ny
          ? [hilsPaa(s, ny)]
          : mine(sp)
                .slice(0, 1)
                .map((q) => somProve(s, q));
};
/** Hvor du finner det Falk mangler. */
const HENTES: Partial<Record<Tingen, Provested>> = {
    tre: 'tre',
    silke: 'natur:silke',
    skinn: 'dyr:ulv',
};
/** Vingen du bygger. Den tar lang tid, så den står sammen med alt det andre og er aldri i veien. */
const vingen = (s: Spill): Naa[] => {
    const v = vingemaal(s.sp);
    if (!v) return [];
    const har = (t: Tingen) => antall(s.sp.sekk, t),
        sted: Provested =
            v.sted === 'vinge' || v.sted === 'reir' || v.sted === 'topp'
                ? v.sted
                : v.sted === 'jernbarre'
                  ? har('jern') >= 2
                      ? 'benk:ovn'
                      : 'natur:jern'
                  : (HENTES[v.sted] ?? 'vinge'),
        mangler = v.sted in TING ? TING[v.sted as Tingen] : null;
    return [
        { ...v, id: 'vinge', om: v.om || `Falk trenger ${mangler?.navn.toLowerCase()}.`, sted },
    ];
};
/**
 * Alt du holder på med. Det første er det pila viser vei til. Først er det bare én ting om
 * gangen. Når den første natta er over, er det prøven du følger som står først, og eventyret rett etter.
 */
export const gjoremaal = (s: Spill): Naa[] => {
    const l = alleMaal(s),
        id = s.hule || s.nede > 0 ? null : s.jobber.midtI,
        p = id && mine(s.sp).find((q) => q.id === id);
    // Midt i et oppdrag ute i landet er det den som gjelder, med mindre du har gått over til noe annet.
    const { folger: mester, 'folger:stor': stort } = s.sp.gjort,
        byttet =
            (!!stort && stort !== ANNET) || (!!mester && !!p && MESTRENE[mester - 1] !== p.mester);
    if (!p || byttet || (l[0] && NATTA.includes(l[0].id)) || l[0]?.id === `prove:${id}`) return l;
    return [somProve(s, p), ...l.filter((q) => q.id !== `prove:${id}`)];
};
const alleMaal = (s: Spill): Naa[] => {
    const l = andreMaal(s),
        gjor = s.krims.gjoremaal;
    // Nede i hula til Kong Krimskrams er det rommet du står i som gjelder.
    if (gjor)
        return l[0]?.id === 'opp'
            ? l
            : [
                  {
                      id: `krims:rom${s.krims.rom}`,
                      tekst: gjor,
                      om: '',
                      ikon: 'tegn:hule',
                      sted: 'krims',
                      har: 0,
                      av: 1,
                  },
              ];
    // Mens trollungen våkner, er det den du skal se på.
    if (s.borghild.opptatt) return [];
    const paa = s.haug.gjoremaal;
    if (paa)
        return l[0]?.id === 'opp'
            ? l
            : [{ id: `haug:${paa.tekst}`, ikon: 'tegn:hule', sted: 'haug', ...paa }];
    const fest = s.bryllup.gjoremaal;
    if (fest)
        return l[0]?.id === 'opp'
            ? l
            : [{ id: `bryllup:${fest.tekst}`, ikon: 'tegn:hule', sted: 'bryllup', ...fest }];
    const bru = s.brutroll.gjoremaal;
    if (bru)
        return l[0]?.id === 'opp'
            ? l
            : [{ id: `brutroll:${bru.tekst}`, ikon: 'tegn:hule', sted: 'brutroll', ...bru }];
    const jon = s.jon.gjoremaal;
    if (jon) return [{ id: `jon:${jon.tekst}`, ikon: 'krukkekurv', sted: 'jon', ...jon }];
    const rot = s.rothula.gjoremaal;
    if (rot) return [{ id: `hus:rot:${rot.tekst}`, ikon: 'snelle', sted: 'rot', ...rot }];
    // Holder du på med et stort eventyr, går det foran, med mindre du har valgt noe annet i oppdragsboka.
    // Men natta venter ikke på noen.
    const t = s.hule || s.falk.laaner || paaOya(s.sp) ? null : stortMaal(s);
    if (!t) return l;
    const uten = l.filter((q) => q.id !== t.id);
    if (s.sp.gjort['folger:stor'] === ANNET) return [...uten, t];
    return l[0] && NATTA.includes(l[0].id) ? [l[0], t, ...uten.slice(1)] : [t, ...uten];
};
const NATTA = ['baal', 'natt', 'stille', 'sov'];
/** Det store eventyret du har valgt, eller det første som er i gang. */
const stortMaal = (s: Spill): Naa | null => {
    // Rekkefølgen er den samme som i `stortFra`. Oppdragene på stedet du er, går foran de andre.
    const [tyven, haugen, bryllup, brutroll, skogen, aasene, elva, huset, , svart] = [
        s.tyven.maal,
        s.borghild.maal,
        s.perpost.maal,
        s.brutrollet.maal,
        s.skogen.maal,
        s.aasene.maal,
        s.elva.maal,
        s.huset.maal,
        null,
        s.svartboka.maal,
    ];
    const valgt = [tyven, haugen, bryllup, brutroll, skogen, aasene, elva, huset, null, svart][
        (s.sp.gjort['folger:stor'] ?? 0) - 1
    ];
    return (
        valgt ??
        huset ??
        svart ??
        skogen ??
        aasene ??
        elva ??
        tyven ??
        haugen ??
        bryllup ??
        brutroll
    );
};
const andreMaal = (s: Spill): Naa[] => {
    if (s.gardene.feirer || s.lysene.viser) return [];
    // På prøveturen er det bare Falk og ringene du skal se på.
    if (s.falk.laaner) {
        const [har, av] = s.falk.ringer;
        return [{ id: 'prove', tekst: 'Følg Falk', om: '', ikon: 'vinge', sted: 'vinge', har, av }];
    }
    const { sp } = s,
        m = maaletNaa(s);
    if (s.hule) {
        const p = m ? null : mine(sp).find((q) => gjelderHula(s, skrittet(sp, q).sted));
        if (m || p) return [m ? eventyret(s, m) : somProve(s, p!)];
        // Haugkallen er slått, og det er ingenting mer å gjøre her nede.
        return !s.hule.h.sted && sp.gjort['kjempe:dal']
            ? [
                  {
                      id: 'opp',
                      tekst: veienUt(s),
                      om: '',
                      ikon: 'kloss:trapp',
                      sted: undefined,
                      har: 0,
                      av: 1,
                  },
              ]
            : [];
    }
    if (m?.id === 'sverd') {
        if (s.dagen.viserVei)
            return [
                {
                    ...eventyret(s, m),
                    tekst: `Bli med Embla til ${s.dagen.viserVei}`,
                    id: 'embla',
                    sted: 'port',
                },
            ];
        return [moett(sp, 'smed') ? somProve(s, proven('smed1')!) : hilsPaa(s, 'smed')];
    }
    if (m?.id === 'prover') return deTreForste(s);
    if (paaOya(sp) || (m && FASTE.includes(m.id))) return m ? [eventyret(s, m)] : [];
    const valgt = folger(sp),
        runde = iRunden(sp),
        prover = mine(sp)
            .filter((p) => !forTidlig(sp, p) && (p === valgt || hort(sp, p) || !senere(sp, p)))
            .sort((a, b) => +(b === valgt) - +(a === valgt))
            .slice(0, 3)
            .map((p) => somProve(s, p)),
        // Kjenner du noen fra før, møter du en ny mester når det er arbeid som står for tur.
        // I runden er det den neste du ikke har møtt. Etterpå en ny mester når det er arbeid som står for tur.
        ny = runde
            ? !valgt && !moett(sp, runde)
                ? runde
                : null
            : !prover.length ||
                (valgt && !sp.gjort.folger && !kanLeveres(sp, valgt) && vilMoete(sp))
              ? nyMester(sp)
              : null,
        // Er vingen alt som er igjen av historien, står den bare én gang.
        hist =
            m &&
            !(m.id === 'vinge' && steget(sp)) &&
            !prover.some((p) => p.id === `prove:${SAMME[m.id]}`)
                ? [eventyret(s, m)]
                : [],
        falk = vingen(s);
    if (ny) prover.unshift(hilsPaa(s, ny));
    // Kampene i historien bytter med prøvene, med mindre du har valgt selv eller har noe å levere.
    if (
        !sp.gjort.folger &&
        hist.length &&
        !runde &&
        KAMPMAAL.includes(m!.id) &&
        kampensTur(sp) &&
        !(valgt && kanLeveres(sp, valgt))
    )
        return [...hist, ...prover, ...falk];
    if (sp.gjort.folger === VINGEN && falk.length) return [...falk, ...prover, ...hist];
    // Reisen går foran prøvene, om du ikke har valgt noe annet selv. Etter Elva er det rett ned til Haugkallen.
    const historie =
        !!m &&
        sp.gjort['folger:stor'] !== ANNET &&
        (m.id in HISTORIER ||
            m.id === 'skogkanten' ||
            (m.id in SAMME && MAAL.find((q) => q.id === 'elva')!.ferdig(sp)));
    // Er målet også en prøve, er det den som står først.
    if (historie && !hist.length) {
        const i = prover.findIndex((p) => p.id === `prove:${SAMME[m.id]}`);
        if (i > 0) prover.unshift(...prover.splice(i, 1));
    }
    return historie || sp.gjort.folger === EVENTYRET
        ? [...hist, ...prover, ...falk]
        : [...prover, ...hist, ...falk];
};
/** Målet som et sted på kartet. Det som flytter seg eller finnes overalt, står ikke der. */
export const maalPaaKartet = (s: Spill) => {
    const [m] = s.hule ? [] : gjoremaal(s);
    if (!m?.sted || /^(tre|monster|rart|lysene|teig|vann|hav|(natur|dyr):.*)$/.test(m.sted))
        return null;
    const p = punktet(s, m.sted);
    return p && { x: p.x, z: p.z, navn: m.tekst };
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
/** Punktet vises litt etter litt, så merket går jevnt sammen med en som beveger seg. */
const jevnet = new Folger();
/** Så langt må det være igjen, og så mye må vogna spare deg for, før pila går til skyssen i stedet. */
const LANGT = 900,
    SPART = 700,
    /** Så langt går du gjerne tilbake for å slippe resten. */
    KUSKVEI = 230;
let vogna = { nokkel: '', tid: -9, v: null as null | { p: Punkt; tekst: string } };
/**
 * Er du i nærheten av en vogn, og målet er langt unna, går pila til kusken. Da slipper du å gå i fem minutter gjennom steder
 * du alt har vært. Går du ut på veien likevel, viser pila rett til målet igjen.
 */
export const skyssVei = (s: Spill, m?: Naa) => {
    if (
        !m?.sted ||
        s.hule ||
        paaOya(s.sp) ||
        /^(tre|monster|vann|hav|(natur|dyr|benk):.*)$/.test(m.sted)
    )
        return null;
    if (vogna.nokkel === m.id && s.naa - vogna.tid < 0.5 && s.naa >= vogna.tid) return vogna.v;
    const { x, z } = s.jeg,
        q = punktet(s, m.sted),
        fra = q ? Math.hypot(q.x - x, q.z - z) : 0,
        kusk =
            fra > LANGT &&
            naermest(
                [...s.by.soner, ...s.samfunn.soner].filter((k) => k.slag === 'skyss'),
                x,
                z
            );
    vogna = { nokkel: m.id, tid: s.naa, v: null };
    const dit = kusk ? Math.hypot(kusk.x - x, kusk.z - z) : 0;
    if (!q || !kusk || dit > KUSKVEI) return null;
    const til = s.samfunn
        .skyss()
        .filter((k) => k.pris <= s.sp.penger)
        .map((k) => ({ navn: k.navn, igjen: Math.hypot(k.x - q.x, k.z - q.z) }))
        .sort((a, b) => a.igjen - b.igjen)[0];
    if (til && til.igjen + dit < fra - SPART)
        vogna.v = { p: { x: kusk.x, z: kusk.z }, tekst: `Ta skyss til ${til.navn}` };
    return vogna.v;
};
/** Det eleven skal finne nå, som et punkt i verden og et bilde. */
export const peilingen = (s: Spill): Peiling | null => {
    const p = finnPeiling(s);
    return p && { ...p, ...jevnet.ved(sist.nokkel, sist.tid, p, s.naa) };
};
const finnPeiling = (s: Spill): Peiling | null => {
    if (s.hule || s.kamera.flyr) return null;
    const [m] = gjoremaal(s),
        flagg = s.samfunn.merke,
        nokkel = flagg ? `flagg${flagg.x},${flagg.z}` : (m?.id ?? '');
    // Nærmeste tre og monster regnes ikke ut på nytt i hvert bilde.
    if (sist.nokkel === nokkel && s.naa - sist.tid < 0.35 && s.naa >= sist.tid) return sist.p;
    const q = flagg ?? skyssVei(s, m)?.p ?? (m && punktet(s, m.sted)),
        sving = q && nesteSving(s, q),
        p = sving ?? q,
        y = sving || !q || !('y' in q) ? undefined : q.y;
    sist = {
        nokkel,
        tid: s.naa,
        p: p && {
            x: p.x,
            z: p.z,
            y: y ?? s.gulv(p.x, p.z) + 2.6,
            ikon: flagg?.ikon ?? m!.ikon,
            feil: feilVei(s, nokkel, p),
            videre: sving?.videre ?? 0,
            til: { x: q!.x, z: q!.z, id: flagg?.id },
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
    if (s.bygging.valgt || s.tavle.s.vindu === 'speil' || s.temming.paa) return null;
    const oyvink = s.oya.vink();
    if (oyvink) return oyvink;
    // Vingen slår seg ut av seg selv de første gangene, så her holder det å hoppe.
    if (
        s.falk.laaner
            ? paaStup && k.modus === 'gaa' && j.z < 312
            : g.vinge && !g.landet && paaStup && k.modus === 'gaa' && j.z < 309
    )
        return { knapp: 'hopp', tekst: 'Hopp ut' };
    if ((g.rullet ?? 0) < 3 && s.fiender.truer(j.x, j.z))
        return { knapp: 'rull', tekst: 'Rull unna' };
    // Til skjoldet har tatt imot to slag, sier spillet fra når noen hever våpenet mot deg.
    if (
        s.motvern.har &&
        (g.vernet ?? 0) < 2 &&
        s.fiender.liste.some(
            (q) => (q.t === 'jag' || q.t === 'varsel') && Math.hypot(q.x - j.x, q.z - j.z) < 5
        )
    )
        return { knapp: 'vern', tekst: 'Vern når den slår' };
    if (s.tavle.s.slaar !== 'vaapen' && (g.hentet ?? 0) < 4)
        return { knapp: 'slag', tekst: 'Hold inne' };
    if (
        (g.drept ?? 0) < 2 &&
        s.fiender.liste.some((q) => q.t !== 'dod' && Math.hypot(q.x - j.x, q.z - j.z) < 4)
    )
        return { knapp: 'slag', tekst: 'Slå' };
    if (s.bygging.hjemme && antall(s.sp.sekk, 'tre') > 0) {
        // Er det her du skal bygge nå, står det ved hammeren. Ellers lyser den bare de første gangene.
        const m = gjoremaal(s)[0];
        if (m?.sted === 'teig' && /^(kloss|bygg):/.test(m.ikon) && m.har < m.av)
            return { knapp: 'bygg', tekst: 'Bygg her' };
        if ((g.bygd ?? 0) < 3) return { knapp: 'bygg', tekst: 'Bygg' };
    }
    // Vises bare for den som har mus eller trackpad, og bare til hen har snudd seg med den én gang.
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
        return { knapp: 'styr', tekst: s.styring.trackpad ? 'Se deg rundt' : 'Hold og snu deg' };
    return null;
};
