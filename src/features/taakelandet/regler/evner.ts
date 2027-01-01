// Det du får for å gå opp i nivå. Hvert nivå på lista gir noe du merker når du spiller.

import { tilOppdrag } from './oppdragsting';
import { BYGG, BYGGTING } from './teig';
import { KLOSS, KLOSSER } from './klosser';
import { gruveMed } from './gruver';
import { HENT, type Vekst } from './natur';
import { niva, type Spiller } from './spiller';
import { FORMLENE, FORMLER } from './trolldom';
import { FLYNIVA, arvet } from './vinge';
import {
    SEKKENE,
    OPPSKRIFTER,
    TING,
    UTSTYRNAVN,
    type Ferdighet,
    type Oppskrift,
    type Tingen,
} from './ting';

type Evne = {
    f: Ferdighet;
    niva: number;
    ikon: string;
    navn: string;
    om: string;
    /** Nivået før, for dem som hadde vingen før du måtte bygge den. Ingen mister noe de har. */
    foer?: number;
};
// prettier-ignore
export const EVNER = {
    trefall:    { f: 'hogge', niva: 3, ikon: 'tre', navn: 'Trefall', om: 'Treet som faller, tar med seg trærne det treffer.' },
    dobbelved:  { f: 'hogge', niva: 7, ikon: 'tre', navn: 'God ved', om: 'Hvert fjerde tre gir dobbelt så mye.' },
    virvelhugg: { f: 'hogge', niva: 12, ikon: 'oks2', navn: 'Virvelhugg', om: 'Det tredje hugget treffer alle trær rundt deg.' },
    letthogg:   { f: 'hogge', niva: 18, ikon: 'oks3', navn: 'Ett hugg', om: 'Små trær faller på første hugg.' },
    skogvokter: { f: 'hogge', niva: 25, ikon: 'tre', navn: 'Skogvokter', om: 'Trærne du feller, vokser opp igjen dobbelt så fort.' },
    malmsyn:    { f: 'grave', niva: 3, ikon: 'kobbermalm', navn: 'Malmsyn', om: 'Malm og leire i nærheten glitrer.' },
    sprenge:    { f: 'grave', niva: 6, ikon: 'ild', navn: 'Sprengning', om: 'Ildkrukkene dine knuser stein og malm.' },
    dyptak:     { f: 'grave', niva: 12, ikon: 'hakke2', navn: 'Dypt hakk', om: 'Det tredje hakket er dobbelt så sterkt.' },
    rikaare:    { f: 'grave', niva: 18, ikon: 'jern', navn: 'Rik åre', om: 'Hver femte malm gir dobbelt så mye.' },
    jordskjelv: { f: 'grave', niva: 50, ikon: 'hakke4', navn: 'Jordskjelv', om: 'Det tredje hakket treffer alle steiner rundt deg.' },
    skarptblikk:{ f: 'grave', niva: 60, ikon: 'edelstein', navn: 'Skarpt blikk', om: 'Du finner edelsteiner dobbelt så ofte.' },
    seigaare:   { f: 'grave', niva: 70, ikon: 'varmestein', navn: 'Seig åre', om: 'Hver fjerde stein holder til ett hakk til. Slå igjen!' },
    raskgrunn:  { f: 'grave', niva: 80, ikon: 'stein', navn: 'Levende berg', om: 'Steinene du hakker, kommer mye fortere tilbake.' },
    kongeaare:  { f: 'grave', niva: 90, ikon: 'stjernemalm', navn: 'Kongeåre', om: 'Hver tredje malm gir dobbelt så mye.' },
    bergkonge:  { f: 'grave', niva: 99, ikon: 'hakke5', navn: 'Bergkonge', om: 'Alt du hakker løs, gir én ekstra.' },
    storfisk:   { f: 'fiske', niva: 4, ikon: 'fisk', navn: 'Storfisk', om: 'Av og til får du to fisker på én gang.' },
    skattefiske:{ f: 'fiske', niva: 8, ikon: 'gullskaal', navn: 'Skattefiske', om: 'Av og til kroker du noe helt annet enn fisk.' },
    gullfisk:   { f: 'fiske', niva: 14, ikon: 'fisk', navn: 'Gullfisk', om: 'Av og til biter en gullfisk. Den er verdt 30 kobber.' },
    gronn:      { f: 'dyrke', niva: 3, ikon: 'urt', navn: 'Grønne fingre', om: 'Du får dobbelt så mye når du plukker urter.' },
    rikavling:  { f: 'dyrke', niva: 7, ikon: 'urt', navn: 'Rik avling', om: 'Åkrene dine gir dobbelt så mye.' },
    blomsterspor:{ f: 'dyrke', niva: 12, ikon: 'bygg:blomster', navn: 'Blomsterspor', om: 'Det spretter fram blomster der du går. Alle kan se dem.' },
    dobbeltstop:{ f: 'smi', niva: 8, ikon: 'barre', navn: 'Dobbeltstøp', om: 'Hver fjerde barre blir til to.' },
    hjemmekos:  { f: 'snekre', niva: 14, ikon: 'bygg:peis', navn: 'Hjemmekos', om: 'Under ditt eget tak får du fort tilbake liv.' },
    matglede:   { f: 'koke', niva: 6, ikon: 'stek', navn: 'Matglede', om: 'Alt du spiser, fyller også pusten.' },
    rauskokk:   { f: 'koke', niva: 10, ikon: 'suppe', navn: 'Raus kokk', om: 'Hver tredje rett blir til to.' },
    storkrukke: { f: 'brygge', niva: 5, ikon: 'olje', navn: 'Store krukker', om: 'Krukkene dine rekker lenger ut.' },
    raskhand:   { f: 'brygge', niva: 9, ikon: 'ild', navn: 'Rask hånd', om: 'Hver fjerde krukke du kaster, har du fortsatt i sekken.' },
    sterksom:   { f: 'sy', niva: 5, ikon: 'klaer1', navn: 'Sterke sømmer', om: 'Klærne dine tar av for litt av hvert slag.' },
    varmeklaer: { f: 'sy', niva: 12, ikon: 'klaer3', navn: 'Varme klær', om: 'Du får tilbake liv fortere, også ute i villmarka.' },
    seil:       { f: 'sy', niva: 17, foer: 5, ikon: 'vinge', navn: 'Større seil', om: 'Vingen synker saktere, så du kommer lenger.' },
    silkeseil:  { f: 'sy', niva: 24, foer: 12, ikon: 'silke', navn: 'Silkeseil', om: 'Vingen er lett som en fjær. Du kan sveve over hele dalen.' },
    byks:       { f: 'naerkamp', niva: 3, ikon: 'vaapen2', navn: 'Byks', om: 'Du kaster deg lenger fram når du slår.' },
    stupslag:   { f: 'naerkamp', niva: 5, ikon: 'vaapen3', navn: 'Stupslag', om: 'Slå mens du er i lufta, og smell i bakken.' },
    virvel:     { f: 'naerkamp', niva: 9, ikon: 'vaapen5', navn: 'Virvel', om: 'Det tredje slaget treffer alle rundt deg.' },
    stormlop:   { f: 'naerkamp', niva: 10, ikon: 'vaapen3', navn: 'Stormløp', om: 'Ny knapp med sverd: løp rett inn i fienden, så den blir svimmel.' },
    bakkesmell: { f: 'naerkamp', niva: 10, ikon: 'vaapen4', navn: 'Bakkesmell', om: 'Ny knapp med tohåndsvåpen: alle rundt deg går i bakken.' },
    fallhugg:   { f: 'naerkamp', niva: 22, ikon: 'vaapen5', navn: 'Fallhugg', om: 'Ny knapp med sverd: hopp ned på fienden. Jo høyere du hopper fra, jo hardere.' },
    flerrehugg: { f: 'naerkamp', niva: 22, ikon: 'vaapen5', navn: 'Flerrehugg', om: 'Ny knapp med tohåndsvåpen: ett bredt sveip som slår hele flokken bakover.' },
    rullehugg:  { f: 'naerkamp', niva: 14, ikon: 'vaapen3', navn: 'Rullehugg', om: 'Et slag rett etter en rull er dobbelt så hardt.' },
    hurtigskudd: { f: 'bue', niva: 5, ikon: 'bue1', navn: 'Hurtigskudd', om: 'Du spenner buen raskere.' },
    bindepil:   { f: 'bue', niva: 10, ikon: 'bue2', navn: 'Bindepil', om: 'Ny knapp med bue: pila holder fienden fast i bakken.' },
    taupil:     { f: 'bue', niva: 22, ikon: 'tau', navn: 'Taupil', om: 'Ny knapp med bue: skyt et tau opp på en kant, og klatre opp i full fart.' },
    gjennomslag: { f: 'bue', niva: 11, ikon: 'bue2', navn: 'Gjennomslag', om: 'Det tredje skuddet går tvers gjennom.' },
    livsgnist:  { f: 'slaas', niva: 20, ikon: 'vaapen5', navn: 'Livsgnist', om: 'Du får igjen litt liv når du slår ned et monster.' },
    kattefot:   { f: 'klatre', niva: 3, ikon: 'klaer1', navn: 'Kattefot', om: 'Du tåler å falle dobbelt så langt.' },
    godtgrep:   { f: 'klatre', niva: 5, ikon: 'tau', navn: 'Godt grep', om: 'Du blir mye mindre sliten når du klatrer.' },
    vindkast:   { f: 'klatre', niva: 24, foer: 5, ikon: 'vinge', navn: 'Vindkast', om: 'Hopp mens du svever, og vinden løfter deg én gang.' },
    fjellgeit:  { f: 'klatre', niva: 9, ikon: 'tau', navn: 'Fjellgeit', om: 'Du klatrer nesten dobbelt så fort.' },
    hoyhopp:    { f: 'klatre', niva: 14, ikon: 'klaer3', navn: 'Høyhopp', om: 'Du hopper mye høyere enn før.' },
    medvind:    { f: 'klatre', niva: 30, foer: 20, ikon: 'vinge', navn: 'Medvind', om: 'Hopp tre ganger mens du svever. Vinden løfter deg hver gang.' },
} satisfies Record<string, Evne>;
export type Evnen = keyof typeof EVNER;
export const kan = (s: Spiller, e: Evnen) => {
    const q: Evne = EVNER[e];
    return niva(s, q.f) >= (arvet(s) ? (q.foer ?? q.niva) : q.niva);
};

export type Belonning = {
    niva: number;
    navn: string;
    om: string;
    ikon: string;
    evne?: boolean;
    /** Det du lager på en benk. */
    op?: Oppskrift;
    /** Det du bygger på tomta, og hva det koster. */
    koster?: [Tingen, number][];
    /** Det du henter ute, og redskapen du må ha. */
    hent?: (typeof HENT)[Vekst];
};
const STAMME: Partial<Record<Vekst, string>> = {
    stein: 'stein',
    kobber: 'kobbermalm',
    jern: 'jern',
    varmestein: 'varmestein',
    stjernemalm: 'stjernemalm',
    is: 'iskrystall',
    edelstein: 'edelstein',
};
let minne: Record<string, Belonning[]> | null = null;
/** Alt en ferdighet låser opp, i rekkefølge: evner, oppskrifter, klosser og ting å hente. */
/** Evnene du får akkurat på dette nivået. */
export const evnerPaa = (f: Ferdighet, niva: number) =>
    Object.values(EVNER).filter((e) => e.f === f && e.niva === niva);
export const belonninger = (f: Ferdighet): Belonning[] => {
    if (!minne) {
        const ut: Record<string, Belonning[]> = {},
            legg = (q: Ferdighet, b: Belonning) => (ut[q] ??= []).push(b);
        for (const e of Object.values(EVNER)) legg(e.f, { ...e, evne: true });
        legg('klatre', {
            niva: FLYNIVA,
            navn: 'Prøvetur med Falk',
            om: 'Nå tåler du høyden. Falk på Utkikken lar deg prøve en glidevinge.',
            ikon: 'vinge',
            evne: true,
        });
        for (const f of FORMLENE) {
            const { navn, niva, om, rune } = FORMLER[f];
            legg('trolldom', {
                niva,
                navn,
                om: rune ? `${om} Bruker en ${TING[rune].navn.toLowerCase()}.` : om,
                ikon: `formel:${f}`,
                evne: true,
            });
        }
        for (const o of OPPSKRIFTER.filter((q) => !tilOppdrag(q.id)))
            legg(
                o.ferdighet,
                'ting' in o.ut
                    ? {
                          niva: o.niva,
                          navn: TING[o.ut.ting].navn,
                          om: TING[o.ut.ting].om,
                          ikon: o.ut.ting,
                          op: o,
                      }
                    : 'sekk' in o.ut
                      ? {
                            niva: o.niva,
                            navn: SEKKENE[o.ut.sekk].navn,
                            om: `Du kan bære mer: ${SEKKENE[o.ut.sekk].plasser} plasser.`,
                            ikon: `sekk${o.ut.sekk}`,
                            op: o,
                        }
                      : 'piler' in o.ut
                        ? {
                              niva: o.niva,
                              navn: 'Piler',
                              om: 'Noe å skyte med.',
                              ikon: 'pil',
                              op: o,
                          }
                        : {
                              niva: o.niva,
                              navn: UTSTYRNAVN(o.ut.utstyr, o.ut.trinn),
                              om: 'Nytt utstyr du kan lage.',
                              ikon: `${o.ut.utstyr}${o.ut.trinn}`,
                              op: o,
                          }
            );
        for (const k of KLOSSER)
            legg('snekre', {
                niva: KLOSS[k].niva,
                navn: KLOSS[k].navn,
                om: 'Ny byggekloss.',
                ikon: `kloss:${k}`,
                koster: KLOSS[k].koster,
            });
        for (const b of BYGGTING)
            if (BYGG[b].gruppe !== 'Gammelt' && !BYGG[b].krever)
                legg('snekre', {
                    niva: BYGG[b].niva,
                    navn: BYGG[b].navn,
                    om: BYGG[b].om,
                    ikon: `bygg:${b}`,
                    koster: BYGG[b].koster,
                });
        for (const [v, h] of Object.entries(HENT))
            if (h.niva)
                legg(h.ferdighet, {
                    niva: h.niva,
                    navn: h.navn,
                    om: gruveMed(v)
                        ? `Finnes i ${gruveMed(v)!.navn}, ${gruveMed(v)!.hvor}.`
                        : 'Nå kan du hente dette.',
                    ikon: STAMME[v as Vekst] ?? h.ut[0][0],
                    hent: h,
                });
        for (const l of Object.values(ut)) l.sort((a, b) => a.niva - b.niva);
        minne = ut;
    }
    return minne[f] ?? [];
};
/** Det som alltid blir litt bedre, også på nivåer uten noe eget på lista. */
export const LITT: Record<Ferdighet, string> = {
    hogge: 'Trærne faller fortere',
    grave: 'Steinen sprekker fortere',
    fiske: 'Fisken biter fortere',
    dyrke: 'Oftere en urt ekstra',
    smi: 'Nye ting å smi',
    snekre: 'Nye klosser å bygge med',
    koke: 'Nye retter å lage',
    brygge: 'Nye krukker å lage',
    sy: 'Nye klær å sy',
    slaas: '+2 liv og +1 vern',
    naerkamp: '+1 % skade med sverd og klubbe',
    bue: '+1 % skade med bue',
    klatre: 'Du klatrer fortere og orker mer',
    trolldom: '+1 % skade med formler',
};
