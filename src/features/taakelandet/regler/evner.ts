// Det du får for å gå opp i nivå. Hvert nivå på lista gir noe du merker når du spiller.

import { BYGG, BYGGTING } from './teig';
import { KLOSS, KLOSSER } from './klosser';
import { HENT, type Vekst } from './natur';
import { niva, type Spiller } from './spiller';
import { OPPSKRIFTER, TING, UTSTYRNAVN, type Ferdighet } from './ting';

type Evne = { f: Ferdighet; niva: number; ikon: string; navn: string; om: string };
// prettier-ignore
export const EVNER = {
    trefall:    { f: 'hogge', niva: 3, ikon: 'tre', navn: 'Trefall', om: 'Treet som faller, tar med seg trærne det treffer.' },
    dobbelved:  { f: 'hogge', niva: 7, ikon: 'tre', navn: 'God ved', om: 'Hvert fjerde tre gir dobbelt så mye.' },
    virvelhugg: { f: 'hogge', niva: 12, ikon: 'oks1', navn: 'Virvelhugg', om: 'Det tredje hugget treffer alle trær rundt deg.' },
    malmsyn:    { f: 'grave', niva: 3, ikon: 'kobbermalm', navn: 'Malmsyn', om: 'Malm og leire i nærheten glitrer.' },
    sprenge:    { f: 'grave', niva: 6, ikon: 'ild', navn: 'Sprengning', om: 'Ildkrukkene dine knuser stein og malm.' },
    dyptak:     { f: 'grave', niva: 12, ikon: 'hakke1', navn: 'Dypt hakk', om: 'Det tredje hakket er dobbelt så sterkt.' },
    storfisk:   { f: 'fiske', niva: 4, ikon: 'fisk', navn: 'Storfisk', om: 'Av og til får du to fisker på én gang.' },
    skattefiske:{ f: 'fiske', niva: 8, ikon: 'gullskaal', navn: 'Skattefiske', om: 'Av og til kroker du noe helt annet enn fisk.' },
    gronn:      { f: 'dyrke', niva: 3, ikon: 'urt', navn: 'Grønne fingre', om: 'Du får dobbelt så mye når du plukker urter.' },
    matglede:   { f: 'koke', niva: 6, ikon: 'stek', navn: 'Matglede', om: 'Alt du spiser, fyller også pusten.' },
    storkrukke: { f: 'brygge', niva: 5, ikon: 'olje', navn: 'Store krukker', om: 'Krukkene dine rekker lenger ut.' },
    byks:       { f: 'slaas', niva: 3, ikon: 'vaapen1', navn: 'Byks', om: 'Du kaster deg lenger fram når du slår.' },
    stupslag:   { f: 'slaas', niva: 5, ikon: 'vaapen2', navn: 'Stupslag', om: 'Slå mens du er i lufta, og smell i bakken.' },
    virvel:     { f: 'slaas', niva: 9, ikon: 'vaapen3', navn: 'Virvel', om: 'Det tredje slaget treffer alle rundt deg.' },
    rullehugg:  { f: 'slaas', niva: 14, ikon: 'vaapen2', navn: 'Rullehugg', om: 'Et slag rett etter en rull er dobbelt så hardt.' },
    kattefot:   { f: 'klatre', niva: 3, ikon: 'klaer1', navn: 'Kattefot', om: 'Du tåler å falle dobbelt så langt.' },
    vindkast:   { f: 'klatre', niva: 5, ikon: 'vinge', navn: 'Vindkast', om: 'Hopp mens du svever, og vinden løfter deg én gang.' },
    fjellgeit:  { f: 'klatre', niva: 9, ikon: 'tau', navn: 'Fjellgeit', om: 'Du klatrer nesten dobbelt så fort.' },
} satisfies Record<string, Evne>;
export type Evnen = keyof typeof EVNER;
export const kan = (s: Spiller, e: Evnen) => niva(s, EVNER[e].f) >= EVNER[e].niva;

export type Belonning = { niva: number; navn: string; om: string; ikon: string; evne?: boolean };
const STAMME: Partial<Record<Vekst, string>> = {
    stein: 'stein',
    kobber: 'kobbermalm',
    jern: 'jern',
    varmestein: 'varmestein',
    stjernemalm: 'stjernemalm',
    is: 'iskrystall',
};
let minne: Record<string, Belonning[]> | null = null;
/** Alt en ferdighet låser opp, i rekkefølge: evner, oppskrifter, klosser og ting å hente. */
export const belonninger = (f: Ferdighet): Belonning[] => {
    if (!minne) {
        const ut: Record<string, Belonning[]> = {},
            legg = (q: Ferdighet, b: Belonning) => (ut[q] ??= []).push(b);
        for (const e of Object.values(EVNER)) legg(e.f, { ...e, evne: true });
        for (const o of OPPSKRIFTER)
            legg(
                o.ferdighet,
                'ting' in o.ut
                    ? {
                          niva: o.niva,
                          navn: TING[o.ut.ting].navn,
                          om: TING[o.ut.ting].om,
                          ikon: o.ut.ting,
                      }
                    : 'sekk' in o.ut
                      ? {
                            niva: o.niva,
                            navn: `Sekk med ${o.ut.sekk} plasser`,
                            om: 'Du kan bære mer.',
                            ikon: 'sekk',
                        }
                      : {
                            niva: o.niva,
                            navn: UTSTYRNAVN(o.ut.utstyr, o.ut.trinn),
                            om: 'Nytt utstyr du kan lage.',
                            ikon: `${o.ut.utstyr}${o.ut.trinn}`,
                        }
            );
        for (const k of KLOSSER)
            legg('snekre', {
                niva: KLOSS[k].niva,
                navn: KLOSS[k].navn,
                om: 'Ny byggekloss.',
                ikon: `kloss:${k}`,
            });
        for (const b of BYGGTING)
            if (BYGG[b].gruppe !== 'Gammelt' && !BYGG[b].krever)
                legg('snekre', {
                    niva: BYGG[b].niva,
                    navn: BYGG[b].navn,
                    om: BYGG[b].om,
                    ikon: `bygg:${b}`,
                });
        for (const [v, h] of Object.entries(HENT))
            if (h.niva)
                legg(h.ferdighet, {
                    niva: h.niva,
                    navn: h.navn,
                    om: 'Nå kan du hente dette.',
                    ikon: STAMME[v as Vekst] ?? h.ut[0][0],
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
    smi: 'Nærmere neste oppskrift',
    snekre: 'Nærmere neste kloss',
    koke: 'Nærmere neste rett',
    brygge: 'Nærmere neste krukke',
    sy: 'Nærmere neste plagg',
    slaas: 'Hardere slag og mer liv',
    klatre: 'Mer pust og raskere klatring',
};
