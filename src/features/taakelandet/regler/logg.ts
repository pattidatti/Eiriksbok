// Oppdragsboka: alt du har gjort, det du holder på med, og hvor du begynner på det neste.
// Alt leses ut av det som alt er lagret hos eleven, så den som har spilt lenge, får hele historien med.
// Bare rene regler her. Vinduet er ../logg.tsx.

import { BYSTEDER } from './byfolk';
import * as brua from './brutroll';
import * as fest from './bryllup';
import { GARDER, erFri } from './gardene';
import * as haug from './haug';
import * as krims from './krims';
import {
    MESTER,
    MESTRENE,
    framgang,
    klart,
    moett,
    provaHos,
    rekka,
    venterPaa,
    type Mester,
} from './prover';
import { MAAL, naaMaal, paaOya, teller, type Spiller } from './spiller';
import { DELENE, VINGEDELER, steget, vingemaal } from './vinge';
import { antall } from './ting';
import type { Tatt } from './verden';

export type Status = 'paagaar' | 'ny' | 'ferdig';
export type Gruppe = 'eventyr' | 'store' | 'mestre' | 'tavla' | 'gaarder' | 'vinge';
export const GRUPPENAVN: Record<Gruppe, string> = {
    eventyr: 'Eventyret ditt',
    store: 'Store oppdrag',
    mestre: 'Prøver hos mestrene',
    tavla: 'Fra oppslagstavla',
    gaarder: 'Gårdene',
    vinge: 'Vingen',
};
export type Steg = {
    tekst: string;
    gjort: boolean;
    /** Her er du nå. */
    naa?: boolean;
    /** Navnet på det stegene under hører til. */
    over?: boolean;
    om?: string;
    har?: number;
    av?: number;
};
/** Det vinduet skal gjøre når eleven vil ha pila dit. */
export type Vei =
    | { slag: 'eventyr' | 'vinge' }
    | { slag: 'stort'; hvem: StortId }
    | { slag: 'mester'; hvem: Mester }
    | { slag: 'tavla'; tatt: Tatt }
    | { slag: 'gard'; id: string };
export type Side = {
    id: string;
    gruppe: Gruppe;
    status: Status;
    tittel: string;
    /** Bildet, et navn fra ikonene. */
    ikon: string;
    /** Hvem som satte deg i gang, og hvor. */
    start?: string;
    /** Kan ikke begynne ennå. Da står det her hva som må til. */
    laast?: string;
    steg: Steg[];
    /** Så mange steg som ikke vises ennå. */
    skjult: number;
    /** Det de sa da det begynte. */
    sagt?: [string, string][];
    lonn?: string;
    vei?: Vei;
};

/* ---------- de fire store ---------- */
export const STORE = ['tyven', 'haugen', 'bryllupet', 'brutrollet'] as const;
export type StortId = (typeof STORE)[number];
/** Tallet i `gjort['folger:stor']` når pila heller skal vise vei til noe annet enn et stort oppdrag. */
export const ANNET = 9;
/** Hvilket stort oppdrag et mål hører til, som tallet i `folger:stor`, eller null. */
export const stortFra = (maalId: string) => {
    const i = ['krims', 'haug', 'bryllup', 'brutroll'].indexOf(maalId.split(':')[0]);
    return i < 0 ? null : i + 1;
};

type Eier = Pick<Spiller, 'gjort' | 'sekk'>;
/** Teksten når det er gjort, teksten før, om det er gjort, og et råd. */
type Rad = [gjort: string, skal: string, ferdig: boolean, raad?: string];
type Stort = {
    tittel: string;
    ikon: string;
    start: string;
    lonn: string;
    trinn: number;
    ferdig: number;
    kan: boolean;
    laast: string;
    /** Det du har gjort, i rekkefølge, og om det er gjort. */
    steg: Rad[];
    sagt: [string, string][];
};
const NAVN: Record<string, string> = {
    utroper: 'Rolf',
    borghild: 'Borghild',
    per: 'Per Post',
    astrid: 'Astrid',
    troll: 'Brutrollet',
};
const sagt = (l: [string, string, ...unknown[]][]): [string, string][] =>
    l.map(([hvem, tekst]) => [NAVN[hvem] ?? hvem, tekst]);

const store = (s: Eier): Record<StortId, Stort> => {
    const k = krims.trinnet(s),
        h = haug.trinnet(s),
        b = fest.trinnet(s),
        t = brua.trinnet(s),
        K = krims.TRINN,
        H = haug.TRINN,
        B = fest.TRINN,
        T = brua.TRINN,
        har = (ting: 'gripekrok' | 'falskhale') => antall(s.sekk, ting) > 0;
    return {
        tyven: {
            tittel: 'Tyven i byen',
            ikon: 'skilt:tavle',
            start: 'Rolf ved oppslagstavla i byen',
            lonn: 'Krona til tussekongen',
            trinn: k,
            ferdig: K.ferdig,
            kan: krims.kanBegynne(s),
            laast: 'Smi ditt første sverd først.',
            steg: [
                ['Rolf fortalte at klokka hans var stjålet', 'Snakk med Rolf', k >= K.spor],
                [
                    'Fant spor hos Oda ved gryta',
                    'Se etter spor hos Oda ved gryta',
                    k >= K.finn || krims.sett(s, 'kokk'),
                ],
                [
                    'Fant spor hos Signe i klesbutikken',
                    'Se etter spor hos Signe i klesbutikken',
                    k >= K.finn || krims.sett(s, 'klesbod'),
                ],
                ['Fortalte Rolf hva du fant', 'Fortell Rolf hva du fant', k >= K.finn],
                ['Avslørte tyven på torget', 'Finn tyven på torget', k >= K.jakt],
                ['Løp etter tyven til hula', 'Løp etter tyven', k >= K.hule],
                [
                    'Slo Kong Krimskrams og tok tingene tilbake',
                    'Ta tingene tilbake i hula',
                    k >= K.lever,
                ],
                ['Ga tingene til Rolf', 'Gå til Rolf med tingene', k >= K.ferdig],
            ],
            sagt: sagt(krims.SIER.start),
        },
        haugen: {
            tittel: 'Haugen som gikk sin vei',
            ikon: 'gripekrok',
            start: 'Borghild øst for byen',
            lonn: 'En pipe fra Borghild',
            trinn: h,
            ferdig: H.ferdig,
            kan: haug.kanBegynne(s),
            laast: 'Gjør ferdig «Tyven i byen» først.',
            steg: [
                ['Borghild fortalte at huset hennes gikk', 'Snakk med Borghild', h >= H.opp],
                [
                    'Lagde en gripekrok',
                    'Lag en gripekrok i smia',
                    h >= H.rygg || (h >= H.opp && har('gripekrok')),
                    '2 kobberbarrer og 1 tau',
                ],
                [
                    'Kom deg opp på ryggen til trollungen',
                    'Kom deg opp på ryggen til trollungen',
                    h >= H.rygg,
                    'Ved den bøyde furua',
                ],
                ['Vekket trollungen', 'Vekk trollungen', h >= H.hjem],
                ['Ga huset tilbake til Borghild', 'Gi huset tilbake til Borghild', h >= H.ferdig],
            ],
            sagt: sagt(haug.SIER.start),
        },
        bryllupet: {
            tittel: 'Bryllupet i berget',
            ikon: 'falskhale',
            start: 'Per Post vest for byen',
            lonn: 'Brudekrona til Astrid',
            trinn: b,
            ferdig: B.ferdig,
            kan: fest.kanBegynne(s),
            laast: 'Gjør ferdig «Haugen som gikk sin vei» først.',
            steg: [
                ['Per viste deg det gamle brevet', 'Snakk med Per Post', b >= B.hale],
                [
                    'Lagde en falsk hale',
                    'Lag en falsk hale på arbeidsbenken',
                    b >= B.inne || (b >= B.hale && har('falskhale')),
                    '1 tau og 1 skinn',
                ],
                [
                    'Gikk inn i berget',
                    'Gå inn i berget når månen er oppe',
                    b >= B.inne,
                    'Sørvest for byen, om natta',
                ],
                [
                    'Stoppet bryllupet og fikk Astrid ut',
                    'Stopp bryllupet og få Astrid ut',
                    b >= B.hjem,
                ],
                ['Snakket med Per og Astrid', 'Snakk med Per og Astrid', b >= B.ferdig],
            ],
            sagt: sagt(fest.SIER.start),
        },
        brutrollet: {
            tittel: 'Brutrollet har fri',
            ikon: 'trollhorn',
            start: 'Trollet som gråter ved brua i vest',
            lonn: 'En gave fra brutrollet',
            trinn: t,
            ferdig: T.ferdig,
            kan: brua.kanBegynne(s),
            laast: 'Kom deg til fastlandet først.',
            steg: [
                ['Sa ja til å passe brua', 'Snakk med brutrollet', t >= T.vakt],
                [
                    'Dyttet alle bukkene i elva',
                    'Dytt alle bukkene i elva',
                    t >= T.hjem,
                    'Pass brua en natt',
                ],
                [
                    'Snakket med brutrollet da det kom hjem',
                    'Snakk med brutrollet når det er hjemme',
                    t >= T.ferdig,
                ],
            ],
            sagt: sagt(brua.SIER.start),
        },
    };
};

/** Gjort til nå, det du er på, og hvor mange steg som gjenstår etter det. */
const sporet = (l: Rad[], iGang: boolean) => {
    const naa = iGang ? l.findIndex((q) => !q[2]) : -1;
    // Bare det du har gjort og det du står på. Spor hos to personer kan tas i hvilken rekkefølge du vil.
    const steg: Steg[] = l.flatMap(([gjort, skal, ferdig, om], i): Steg[] =>
        ferdig
            ? [{ tekst: gjort, gjort: true }]
            : i === naa
              ? [{ tekst: skal, gjort: false, naa: true, om }]
              : []
    );
    return { steg, skjult: l.length - steg.length };
};
const storsidene = (s: Eier): Side[] => {
    if (paaOya(s)) return [];
    const alle = store(s);
    return STORE.map((id): Side => {
        const q = alle[id],
            status: Status = !q.trinn ? 'ny' : q.trinn >= q.ferdig ? 'ferdig' : 'paagaar',
            laast = status === 'ny' && !q.kan;
        return {
            id,
            gruppe: 'store',
            status,
            // Det du ikke kan begynne på ennå, røper boka ikke.
            tittel: laast ? 'Et ukjent eventyr' : q.tittel,
            ikon: laast ? 'tegn:laas' : q.ikon,
            start: laast ? undefined : q.start,
            laast: laast ? q.laast : undefined,
            ...(status === 'ny' ? { steg: [], skjult: 0 } : sporet(q.steg, status === 'paagaar')),
            sagt: status === 'ny' ? undefined : q.sagt,
            lonn: laast ? undefined : q.lonn,
            vei: laast || status === 'ferdig' ? undefined : { slag: 'stort', hvem: id },
        };
    });
};

/* ---------- den faste historien ---------- */
const KAPITLER: [id: string, tittel: string, start: string, foerste: string][] = [
    ['oya', 'Øya der alt begynner', 'Tora på stranda', 'tora'],
    ['byen', 'Veien til byen', 'Embla utenfor porten', 'by'],
    ['natta', 'Den første natta', 'Ditt eget sted', 'ly'],
    ['under', 'Det som bor under bakken', 'Byen og Dalgrotta', 'kast'],
    ['landet', 'Ut i landet', 'Hele landet', 'ridedyr'],
];
const eventyret = (s: Spiller): Side[] => {
    const naa = naaMaal(s),
        fra = KAPITLER.map(([, , , m]) => MAAL.findIndex((q) => q.id === m)),
        naaI = naa ? MAAL.indexOf(naa) : MAAL.length;
    return KAPITLER.flatMap(([id, tittel, start], i): Side[] => {
        // Kapitlene du ikke har kommet til, står ikke i boka.
        if (fra[i] > naaI) return [];
        const del = MAAL.slice(fra[i], fra[i + 1] ?? MAAL.length),
            steg: Steg[] = del.flatMap((m): Steg[] => {
                const gjort = m.ferdig(s);
                if (!gjort && m !== naa) return [];
                const [hva, n] = m.n;
                return [
                    {
                        tekst: m.tekst,
                        gjort,
                        naa: !gjort || undefined,
                        ...(!gjort && n > 1 ? { har: Math.min(n, teller(s, hva)), av: n } : {}),
                    },
                ];
            }),
            ferdig = del.every((m) => m.ferdig(s));
        return [
            {
                id: `kap:${id}`,
                gruppe: 'eventyr',
                status: ferdig ? 'ferdig' : 'paagaar',
                tittel,
                ikon: (naa && del.includes(naa) ? naa : del[0]).ikon,
                start,
                steg,
                skjult: del.length - steg.length,
                vei: ferdig ? undefined : { slag: 'eventyr' },
            },
        ];
    });
};

/* ---------- mestrene ---------- */
const mestrene = (s: Spiller): Side[] => {
    const g = s.gjort;
    if (paaOya(s) || !(g.hilst || g.mottatt || g.skjote || g.teig || g.prove)) return [];
    return MESTRENE.flatMap((m): Side[] => {
        const l = rekka(m),
            p = provaHos(s, m),
            sted = BYSTEDER.find((q) => q.rolle === m)!,
            mott = moett(s, m),
            gjorte: Steg[] = l
                .filter((q) => klart(s, q))
                .map((q) => ({ tekst: q.tekst, gjort: true })),
            felles = {
                id: `mester:${m}`,
                gruppe: 'mestre' as const,
                tittel: `Prøvene hos ${MESTER[m].navn}`,
                ikon: `skilt:${sted.id}`,
                start: `${MESTER[m].navn}, ${sted.navn.toLowerCase()} i byen`,
            };
        if (!p) return [{ ...felles, status: 'ferdig', steg: gjorte, skjult: 0 }];
        const venter = venterPaa(s, p),
            vei: Vei = { slag: 'mester', hvem: m };
        if (!mott)
            return [
                {
                    ...felles,
                    status: gjorte.length ? 'paagaar' : 'ny',
                    laast: venter || undefined,
                    steg: gjorte,
                    skjult: l.length - gjorte.length,
                    vei: venter ? undefined : vei,
                },
            ];
        const f = framgang(s, p),
            krav: Steg[] = venter
                ? [{ tekst: venter, gjort: false, naa: true }]
                : p.krav.map((k, i) => ({
                      tekst: k.navn,
                      gjort: f[i] >= k.n,
                      naa: f[i] < k.n || undefined,
                      har: k.n > 1 ? f[i] : undefined,
                      av: k.n > 1 ? k.n : undefined,
                  }));
        if (!venter && krav.every((k) => k.gjort))
            krav.push({ tekst: `Gå til ${MESTER[m].navn}`, gjort: false, naa: true });
        return [
            {
                ...felles,
                status: 'paagaar',
                steg: [...gjorte, { tekst: p.tekst, gjort: false, over: true }, ...krav],
                skjult: l.length - gjorte.length - 1,
                sagt: p.sier.map((t) => [MESTER[m].navn, t]),
                lonn: `${p.lonn.mynter} kobber`,
                vei,
            },
        ];
    });
};

/* ---------- tavla, gårdene og vingen ---------- */
export type Framdrift = (t: Tatt) => number;
const tavla = (s: Spiller, framdrift: Framdrift): Side[] => {
    const ut = (s.oppdragene ?? [])
        // Gårdene har sine egne sider.
        .filter((t) => !t.o.gard)
        .map((t): Side => {
            const har = Math.min(t.o.n, framdrift(t)),
                lever = t.o.slag === 'lever';
            return {
                id: `tavla:${t.o.id}`,
                gruppe: 'tavla',
                status: 'paagaar',
                tittel: t.o.tekst,
                ikon: t.o.ting ?? (t.o.slag === 'jakt' ? 'vaapen2' : 'bygg:banner'),
                start: 'Oppslagstavla i byen',
                steg: [
                    { tekst: 'Tok oppdraget fra tavla', gjort: true },
                    {
                        tekst: t.o.om,
                        gjort: har >= t.o.n,
                        naa: har < t.o.n || undefined,
                        har,
                        av: t.o.n,
                    },
                    ...(lever
                        ? [
                              {
                                  tekst: 'Lever på tavla',
                                  gjort: false,
                                  naa: har >= t.o.n || undefined,
                              },
                          ]
                        : []),
                ],
                skjult: 0,
                lonn: `${t.o.lonn} kobber`,
                vei: { slag: 'tavla', tatt: t },
            };
        });
    const antallFerdige = s.gjort.oppdrag ?? 0;
    if (antallFerdige) {
        const husket = s.logg ?? [];
        ut.push({
            id: 'tavla:ferdige',
            gruppe: 'tavla',
            status: 'ferdig',
            tittel: `${antallFerdige} oppdrag gjort`,
            ikon: 'bygg:banner',
            start: 'Oppslagstavla i byen',
            steg: [...husket]
                .reverse()
                .map((q) => ({ tekst: `${q.tekst} (${q.lonn} kobber)`, gjort: true })),
            skjult: Math.max(0, antallFerdige - husket.length),
        });
    }
    return ut;
};
const gaardene = (s: Spiller): Side[] =>
    paaOya(s)
        ? []
        : GARDER.flatMap((g): Side[] => {
              const fri = erFri(s.gjort, g),
                  tatt = (s.oppdragene ?? []).some((t) => t.o.gard === g.id),
                  kjent =
                      fri ||
                      tatt ||
                      !!s.gjort[`sett:${g.id}`] ||
                      (!!s.gjort.tavlelest && g === GARDER.find((q) => !erFri(s.gjort, q)));
              if (!kjent) return [];
              return [
                  {
                      id: `gard:${g.id}`,
                      gruppe: 'gaarder',
                      status: fri ? 'ferdig' : tatt ? 'paagaar' : 'ny',
                      tittel: g.navn,
                      ikon: 'bygg:hus',
                      start: tatt || fri ? 'Oppslagstavla i byen' : `Gården ${g.navn}`,
                      steg: fri
                          ? [{ tekst: g.tekst, gjort: true }]
                          : [{ tekst: g.tekst, gjort: false, naa: tatt || undefined, om: g.om }],
                      skjult: 0,
                      lonn: `${g.lonn} kobber`,
                      vei: fri ? undefined : { slag: 'gard', id: g.id },
                  },
              ];
          });
const vingen = (s: Spiller): Side[] => {
    const d = steget(s),
        g = s.gjort;
    if (paaOya(s) || (!g.vinge && !g.hilst && !g.mottatt && !g['mott:falk'])) return [];
    const i =
            d === null
                ? DELENE.length + 2
                : d === 'hils'
                  ? 0
                  : d === 'prove'
                    ? DELENE.length + 1
                    : DELENE.indexOf(d) + 1,
        alle = [
            'Møtte Falk på Utkikken',
            ...DELENE.map((q) => `Bygde ${VINGEDELER[q].navn.toLowerCase()}`),
            'Prøvde vingen',
        ],
        status: Status = d === null ? 'ferdig' : d === 'hils' ? 'ny' : 'paagaar',
        maal = vingemaal(s),
        steg: Steg[] = alle.slice(0, i).map((tekst) => ({ tekst, gjort: true }));
    if (status === 'paagaar' && maal)
        steg.push({
            tekst: maal.tekst,
            gjort: false,
            naa: true,
            om: maal.om,
            ...(maal.av > 1 ? { har: maal.har, av: maal.av } : {}),
        });
    return [
        {
            id: 'vinge',
            gruppe: 'vinge',
            status,
            tittel: 'Glidevingen',
            ikon: 'vinge',
            start: 'Falk på Utkikken',
            steg,
            skjult: status === 'ny' ? 0 : alle.length - steg.length,
            vei: status === 'ferdig' ? undefined : { slag: 'vinge' },
        },
    ];
};

/** Alle sidene i boka, i den rekkefølgen de står. */
export const loggen = (s: Spiller, framdrift: Framdrift): Side[] => [
    ...eventyret(s),
    ...storsidene(s),
    ...mestrene(s),
    ...tavla(s, framdrift),
    ...gaardene(s),
    ...vingen(s),
];
