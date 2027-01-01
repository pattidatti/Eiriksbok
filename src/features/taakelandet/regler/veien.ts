// Det neste du må gjøre for å komme videre med en prøve. Mangler du malm, er det malm. Har du malm, er det
// ovnen. Pila viser alltid ett skritt om gangen, og aldri noe du ikke kan ennå.

import { synligOppskrift } from './oppdragsting';
import {
    MESTER,
    kanLeveres,
    laeresAv,
    maaLeveres,
    mangler,
    framgang,
    type Krav,
    type Prove,
    type Provested,
} from './prover';
import { STED } from './kart';
import { HENT } from './natur';
import { niva, type Spiller } from './spiller';
import {
    FERDIGHET,
    OPPSKRIFTER,
    TING,
    antall,
    type Benk,
    type Ferdighet,
    type Oppskrift,
    type Tingen,
} from './ting';

export type Skritt = {
    ikon: string;
    /** Det du skal gjøre, i noen få ord. */
    tekst: string;
    sted?: Provested;
    har: number;
    av: number;
};
export const VED: Record<Benk, string> = {
    arbeidsbenk: 'Lag det på arbeidsbenken',
    ovn: 'Bruk ovnen',
    smie: 'Bruk smia',
    gryte: 'Bruk gryta',
};
/** Hvor du finner det som ikke kan lages. */
const KILDE: Partial<Record<Tingen, [tekst: string, sted: Provested]>> = {
    tre: ['Hogg trær', 'tre'],
    stein: ['Hakk løs stein', 'natur:stein'],
    siv: ['Plukk siv ved vannet', 'natur:siv'],
    leire: ['Grav leire ved elva', 'natur:leire'],
    kobbermalm: ['Hakk ut kobber', 'natur:kobber'],
    urt: ['Plukk urter', 'natur:urt'],
    kjott: ['Slå ulver for kjøtt', 'dyr:ulv'],
    skinn: ['Slå ulver for skinn', 'dyr:ulv'],
    fett: ['Slå tusser for fett', 'dyr:tusse'],
    fisk: ['Fisk ved vannet', 'vann'],
    silke: ['Finn silke i skogen', 'natur:silke'],
    iskrystall: ['Hakk ut iskrystaller', 'natur:is'],
    jern: ['Hakk ut jern', 'natur:jern'],
    varmestein: ['Hakk ut varmestein', 'natur:varmestein'],
    stjernemalm: ['Hakk ut stjernemalm', 'natur:stjernemalm'],
    gullskaal: ['Slå troll for gull', 'dyr:troll'],
};
/** «Hakk ut jern». Tomt for det du lager selv, eller får i et oppdrag. */
export const kilden = (t: Tingen) => KILDE[t]?.[0] ?? '';
/** Hvordan du blir flinkere når nivået er for lavt. */
const OV: Record<Ferdighet, [tekst: string, lag: Tingen | null, sted?: Provested]> = {
    hogge: ['hogg flere trær', null, 'tre'],
    grave: ['hakk mer stein og malm', null, 'natur:kobber'],
    fiske: ['fisk mer', null, 'vann'],
    dyrke: ['plukk urter', null, 'natur:urt'],
    smi: ['smelt barrer', 'barre'],
    snekre: ['bygg mer hjemme', null, 'teig'],
    koke: ['lag mer mat', 'stekfisk'],
    brygge: ['fyll krukker', 'ild'],
    sy: ['finn silke', null, 'natur:silke'],
    slaas: ['slå monstre', null, 'monster'],
    naerkamp: ['slåss med sverdet', null, 'monster'],
    bue: ['skyte monstre med buen', null, 'monster'],
    klatre: ['klatre mer', null],
};
const eier = (s: Spiller, t: Tingen) => antall(s.sekk, t) + antall(s.bank, t);
const oppskriftPaa = (s: Spiller, t: Tingen) => {
    const l = OPPSKRIFTER.filter(
        (o) => 'ting' in o.ut && o.ut.ting === t && synligOppskrift(s, o.id) && !laeresAv(s, o)
    );
    // Kan det lages på flere måter, velges den du er flink nok til og har mest av.
    return (
        l.find((o) => niva(s, o.ferdighet) >= o.niva && o.inn.every(([q, n]) => eier(s, q) >= n)) ??
        l.find((o) => niva(s, o.ferdighet) >= o.niva) ??
        l[0]
    );
};
/** Du er ikke flink nok ennå. Da er det øving som er neste. */
const oving = (s: Spiller, f: Ferdighet, n: number, dybde: number): Skritt => {
    const [tekst, ting, sted] = OV[f],
        q = ting && mot(s, ting, eier(s, ting) + 1, dybde + 1);
    return {
        ikon: q?.ikon ?? `ferdighet:${f}`,
        tekst: `${FERDIGHET[f]} nivå ${n}: ${tekst}`,
        sted: q?.sted ?? sted,
        har: niva(s, f),
        av: n,
    };
};
/** Det neste for å lage noe `ganger` ganger. */
const lage = (s: Spiller, op: Oppskrift, ganger: number, dybde: number): Skritt | null => {
    if (niva(s, op.ferdighet) < op.niva) return oving(s, op.ferdighet, op.niva, dybde);
    for (const [t, n] of op.inn) {
        const q = mot(s, t, n * ganger, dybde + 1);
        if (q) return q;
    }
    return null;
};
/** Det neste for å ha `n` av en ting, eller null når du har nok. */
const mot = (s: Spiller, t: Tingen, n: number, dybde = 0): Skritt | null => {
    const har = eier(s, t);
    if (har >= n || dybde > 6) return null;
    const op = oppskriftPaa(s, t);
    if (op && 'ting' in op.ut)
        return (
            lage(s, op, Math.ceil((n - har) / op.ut.n), dybde) ?? {
                ikon: t,
                tekst: VED[op.benk],
                sted: `benk:${op.benk}`,
                har,
                av: n,
            }
        );
    const [tekst, sted] = KILDE[t] ?? [TING[t].navn, undefined];
    // Malm som er for hard, krever bedre hakke først.
    const malm = Object.values(HENT).find(
            (h) => h?.redskap === 'hakke' && h.ut.some(([u]) => u === t)
        ),
        hakke = malm?.trinn ?? 0,
        flink = malm?.niva ?? 0;
    if (s.utstyr.hakke < hakke) return utstyret(s, 'hakke', hakke, dybde + 1);
    if (niva(s, 'grave') < flink) return oving(s, 'grave', flink, dybde);
    return { ikon: t, tekst, sted, har, av: n };
};
/** Det neste du mangler for å lage et bestemt utstyr. */
export const utstyret = (s: Spiller, del: string, trinn: number, dybde = 0): Skritt | null => {
    const op = OPPSKRIFTER.find((o) =>
        'utstyr' in o.ut
            ? o.ut.utstyr === del && o.ut.trinn === trinn
            : 'sekk' in o.ut && del === 'sekk' && o.ut.sekk === trinn
    );
    if (!op || dybde > 4) return null;
    return (
        lage(s, op, 1, dybde) ?? {
            ikon: `${del}${trinn}`,
            tekst: VED[op.benk],
            sted: `benk:${op.benk}`,
            har: 0,
            av: 1,
        }
    );
};
/** Når det bare er å dra dit og gjøre det. Tallet og navnet står alt i prøven, så her står det hvor. */
const DIT: Partial<Record<Provested, string>> = {
    enga: 'Følg myntene ut av porten',
    monster: 'Finn en leir med monstre',
    gard: 'Gå til gården',
    grotte: 'Gå ned i Dalgrotta',
    hule: 'Spør Marit på vertshuset',
    leir: 'Finn leiren ved veien',
    marked: 'Selg til Solveig på torget',
    teig: 'Bygg det hjemme',
    tre: 'Finn et stort tre',
    vann: 'Fisk ved vannet',
    hav: 'Fisk ved havet',
};
const hvor = (k: Krav) =>
    k.sted?.startsWith('sted:')
        ? `Dra til ${STED[+k.sted.slice(5)].navn}`
        : k.navn === 'Høstet'
          ? 'Høst åkeren når den er moden'
          : ((k.sted && DIT[k.sted]) ?? k.navn);
const forKravet = (s: Spiller, k: Krav, har: number): Skritt => {
    const q =
        (k.lever && mot(s, k.lever, k.n)) ||
        (k.paa && utstyret(s, ...k.paa)) ||
        (k.lag &&
            lage(
                s,
                OPPSKRIFTER.find((o) => o.id === k.lag)!,
                1,
                0
            )) ||
        k.bruk?.reduce<Skritt | null>((a, t) => a ?? mot(s, t, 1), null);
    return q || { ikon: k.ikon, tekst: k.raad?.(s, har) || hvor(k), sted: k.sted, har, av: k.n };
};
/** Det neste du skal gjøre i en prøve. Er alt gjort, er det å gå tilbake til mesteren. */
export const skrittet = (s: Spiller, p: Prove): Skritt => {
    // Alt er gjort. Den er bestått så snart du får igjen pusten, og da trenger du ikke gå noe sted.
    if (kanLeveres(s, p) && !maaLeveres(p))
        return { ikon: p.ikon, tekst: p.tekst, har: 1, av: 1 };
    if (kanLeveres(s, p))
        return {
            ikon: p.ikon,
            tekst: `Gå til ${MESTER[p.mester].navn}`,
            sted: `mester:${p.mester}`,
            har: 1,
            av: 1,
        };
    const k = mangler(s, p) ?? p.krav[0];
    return forKravet(s, k, framgang(s, p)[p.krav.indexOf(k)]);
};
/** Det neste du mangler for å bygge noe som koster `koster`, eller null når du har alt. */
export const varene = (s: Spiller, koster: [Tingen, number][]): Skritt | null =>
    koster.reduce<Skritt | null>((a, [t, n]) => a ?? mot(s, t, n), null);
