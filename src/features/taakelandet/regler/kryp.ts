// Monstrene. Ren regning uten grafikk, så den kan kjøres i tester, i spillet og på tjeneren.

import {
    bukken,
    bukkesaar,
    bukkesoner,
    skadBukk,
    stegBukk,
    type Brua,
    type Bukkeslag,
} from './bukk';
import { DRONN, TVIST } from './haug';
import { evneslag, type Evneslag } from './aktiv';
import { VAKLER, VAKLER_STOR, VERNDYTT } from './motvern';
import { klem, vinkel, type Tilfeldig } from './tall';
import { naerLinje, type Stoffer } from './stoffer';
import type { Land } from './kart';
import { KAMPXP, kampxpFor, type Tingen } from './ting';
import { KNEP, KNEPENE, type Knep } from './knep';
import type { Plass } from './taktikk';
import { KASTERE, VIKER, slekten, type Slektsnavn } from './slekter';

export type Dyr =
    | 'ulv'
    | 'tusse'
    | 'edderkopp'
    | 'troll'
    | 'kjempe'
    | 'gloso'
    | 'draug'
    | 'ork'
    | 'gast'
    | 'orm'
    | 'stein';
export type Art = {
    navn: string;
    liv: number;
    fart: number;
    /** Hvor bred den er, og hvor langt den når. */
    r: number;
    rekke: number;
    skade: number;
    /** Tida den varsler slaget, slår og puster ut etterpå. */
    varsel: number;
    pust: number;
    syn: number;
    /** Hvor vid slagvifta er, i radianer til hver side. */
    vifte: number;
    /** Hvor langt den kaster seg fram i slaget. */
    kast: number;
    /** Hvor mange vanlige fiender den er verdt når du får kamp-XP. */
    xp: number;
    tung: number;
    sult: number;
    slipp: [Tingen, number][];
};
// prettier-ignore
export const ARTER: Record<Dyr, Art> = {
    ulv:       { navn: 'Ulv', liv: 26, fart: 7.2, r: 0.5, rekke: 2.2, skade: 7, varsel: 0.5, pust: 1.0, syn: 17, vifte: 0.7, kast: 3.2, xp: 1, tung: 1, sult: 1, slipp: [['kjott', 1], ['skinn', 0.7], ['fett', 0.35]] },
    tusse:     { navn: 'Tusse', liv: 22, fart: 5.4, r: 0.35, rekke: 1.9, skade: 9, varsel: 0.4, pust: 0.8, syn: 15, vifte: 0.9, kast: 2.2, xp: 1, tung: 0.8, sult: 1.2, slipp: [['kobbermalm', 0.5], ['fett', 0.4], ['iskrystall', 0.2]] },
    edderkopp: { navn: 'Edderkopp', liv: 34, fart: 4.7, r: 0.6, rekke: 2.4, skade: 10, varsel: 0.6, pust: 1.1, syn: 15, vifte: 0.6, kast: 3.6, xp: 1, tung: 1.1, sult: 0.8, slipp: [['silke', 1], ['silke', 0.4]] },
    troll:     { navn: 'Troll', liv: 130, fart: 2.9, r: 1.4, rekke: 4.1, skade: 18, varsel: 0.95, pust: 1.5, syn: 16, vifte: 1.15, kast: 0.6, xp: 3, tung: 4, sult: 2.5, slipp: [['fett', 1], ['fett', 0.6], ['gullskaal', 0.3]] },
    kjempe:    { navn: 'Haugkallen', liv: 444, fart: 3.1, r: 1.7, rekke: 5.2, skade: 10, varsel: 1.05, pust: 1.7, syn: 21, vifte: 1.25, kast: 1.4, xp: 25, tung: 12, sult: 2, slipp: [['gullskaal', 1], ['gullskaal', 1], ['iskrystall', 1]] },
    // Nye legges til sist, for rekkefølgen går over nettet (nett/pakker.ts).
    gloso:     { navn: 'Gloso', liv: 34, fart: 5.4, r: 0.6, rekke: 2.1, skade: 8, varsel: 0.6, pust: 1.2, syn: 17, vifte: 0.7, kast: 1.4, xp: 1, tung: 1.6, sult: 1.6, slipp: [['kjott', 1], ['fett', 0.6], ['skinn', 0.4]] },
    draug:     { navn: 'Draug', liv: 25, fart: 3.5, r: 0.45, rekke: 2.3, skade: 10, varsel: 0.75, pust: 1.2, syn: 14, vifte: 0.9, kast: 1.4, xp: 1, tung: 1, sult: 0.6, slipp: [['kobbermalm', 0.5], ['fett', 0.4], ['iskrystall', 0.2]] },
    ork:       { navn: 'Ork', liv: 36, fart: 4.8, r: 0.55, rekke: 2.5, skade: 10, varsel: 0.65, pust: 1.1, syn: 16, vifte: 0.85, kast: 1.8, xp: 1, tung: 1.5, sult: 1.4, slipp: [['kobbermalm', 0.6], ['skinn', 0.5], ['fett', 0.4]] },
    gast:      { navn: 'Gast', liv: 24, fart: 4.4, r: 0.45, rekke: 2.2, skade: 9, varsel: 0.65, pust: 1.3, syn: 16, vifte: 0.8, kast: 1.6, xp: 1, tung: 0.8, sult: 0.4, slipp: [['silke', 0.4], ['iskrystall', 0.25]] },
    orm:       { navn: 'Orm', liv: 27, fart: 5, r: 0.45, rekke: 2.2, skade: 9, varsel: 0.5, pust: 1.2, syn: 14, vifte: 0.6, kast: 2.4, xp: 1, tung: 1, sult: 1, slipp: [['skinn', 0.9], ['kjott', 0.5]] },
    stein:     { navn: 'Steinkall', liv: 48, fart: 3.2, r: 0.75, rekke: 2.6, skade: 11, varsel: 0.85, pust: 1.5, syn: 14, vifte: 1, kast: 0.5, xp: 1.4, tung: 1.9, sult: 0.3, slipp: [['kobbermalm', 0.9], ['kobbermalm', 0.4]] },
};
/**
 * Glosoa stormer rett fram. Hun låser retningen litt før hun løper, så ett skritt til siden er nok.
 * Etterpå er hun andpusten, og løper hun i en vegg eller et tre, blir hun svimmel.
 */
export const STORM = {
    slag: 4,
    varsel: 0.95,
    laast: 0.4,
    fart: 13.5,
    tid: 0.85,
    bred: 0.8,
    langt: 13,
    hvert: 4.5,
    pust: 1.9,
    svimmel: 2.8,
    hardt: 1.15,
};
/** Draugen faller i en haug og reiser seg igjen. Knuser du haugen, eller brenner han, er han borte for godt. */
export const HAUG = { ligger: 3.2, liv: 0.2, reist: 0.45, ganger: 2, rister: 1.1 };
export type Tilstand =
    'ro' | 'jag' | 'varsel' | 'slag' | 'pust' | 'aate' | 'spis' | 'nede' | 'let' | 'hjem' | 'dod';
/**
 * Oppgaven en tusse har i en leir. Vakten blåser i horn når den ser deg, kasteren kaster stein fra avstand,
 * og skjoldet må tas bakfra eller med det tunge slaget.
 */
export type Verv = 'vakt' | 'kaster' | 'skjold' | Sjef | Bukkeslag;
/** Sjefene i festningene. Hver av dem har to slag bare han har. */
export type Sjef =
    'barke' | 'draug' | 'fimbul' | 'slagg' | 'vev' | 'brud' | 'gneist' | 'anders' | 'noste';
export type Sjefen = {
    navn: string;
    dyr: Dyr;
    /** Ganger livet, skaden og farten til dyret han er laget av. */
    liv: number;
    skade: number;
    fart: number;
    xp: number;
    stor: number;
    /** Hvor bred han er og hvor langt han når, i meter, og hvor lenge han varsler et vanlig slag. */
    bred: number;
    rekke: number;
    varsel: number;
    /** De to store slagene, på skift. */
    slag: [Storslag, Storslag];
};
// prettier-ignore
export const SJEFER: Record<Sjef, Sjefen> = {
    barke:  { navn: 'Barkekallen',  dyr: 'troll',     liv: 3.2, skade: 0.8, fart: 1,    xp: 36, stor: 1.4, bred: 1.82, rekke: 4.92, varsel: 0.95, slag: ['rot', 'stokk'] },
    draug:  { navn: 'Draugkapteinen', dyr: 'tusse',   liv: 19,  skade: 1.35, fart: 0.72, xp: 36, stor: 3.7, bred: 1.3,  rekke: 4.4,  varsel: 0.9,  slag: ['bolge', 'anker'] },
    fimbul: { navn: 'Fimbulven',    dyr: 'ulv',       liv: 16,  skade: 1.3, fart: 0.72, xp: 36, stor: 3.3, bred: 1.5,  rekke: 4.3,  varsel: 0.75, slag: ['sprang', 'rimpust'] },
    slagg:  { navn: 'Slaggkongen',  dyr: 'troll',     liv: 3.2, skade: 0.8, fart: 0.95, xp: 36, stor: 1.5, bred: 1.9,  rekke: 5,    varsel: 1,    slag: ['glohagl', 'sprekk'] },
    vev:    { navn: 'Vevmora',      dyr: 'edderkopp', liv: 13.4, skade: 1.5, fart: 0.95, xp: 36, stor: 3.6, bred: 1.8, rekke: 4.6,  varsel: 0.85, slag: ['vev', 'skjul'] },
    // Brudgommen i Huldreberget. Livet hans står i huler.ts.
    brud:   { navn: 'Brudgommen Gyllenhale', dyr: 'tusse', liv: 19, skade: 1.1, fart: 0.85, xp: 36, stor: 3.3, bred: 1.15, rekke: 4.3, varsel: 0.95, slag: ['ringdans', 'virvel'] },
    // Tussen som tenner den gale varden i Åsene. Han er sjef i en leir, og ikke i en festning.
    gneist: { navn: 'Gneisten',    dyr: 'tusse',     liv: 9,   skade: 1.05, fart: 0.9, xp: 20, stor: 2.5, bred: 0.9,  rekke: 3.6,  varsel: 0.85, slag: ['ildsving', 'ildspor'] },
    // Han som druknet i Elva for førti år siden, og leter etter ringen sin.
    anders: { navn: 'Anders',      dyr: 'tusse',     liv: 17, skade: 1,    fart: 0.62, xp: 20, stor: 2.35, bred: 0.85, rekke: 3.4,  varsel: 0.95, slag: ['flom', 'kulper'] },
    // Hun som spinner under Skogkanten, og tok huset til Rusk.
    noste:  { navn: 'Nøstemor',    dyr: 'edderkopp', liv: 7, skade: 0.6, fart: 0.9, xp: 26, stor: 3.1, bred: 1.55, rekke: 4.2,  varsel: 0.85, slag: ['noster', 'garn'] },
};
/** Rekkefølgen går over nettet. Nye legges til sist, og det er plass til femten. */
export const VERV: Verv[] = [
    'vakt',
    'kaster',
    'skjold',
    'barke',
    'draug',
    'fimbul',
    'slagg',
    'vev',
    'brud',
    'kje',
    'bukk',
    'bruse',
    'gneist',
    'anders',
    'noste',
];
export type Kryp = {
    id: number;
    dyr: Dyr;
    x: number;
    z: number;
    r: number;
    liv: number;
    maks: number;
    /** Ganger livet. Nivået og skaden følger av den, så bare dette tallet går mellom elev og tjener. */
    styrke: number;
    t: Tilstand;
    tid: number;
    hx: number;
    hz: number;
    mx: number;
    mz: number;
    /** Hvem den er sint på. */
    mal: number;
    vx: number;
    vz: number;
    brenner: number;
    olje: number;
    kald: number;
    /** Sekunder igjen den er blind i røyk. */
    blind: number;
    fart: number;
    /** Tauene den har lært å hoppe over. */
    lart: number[];
    aate: number;
    slag: number;
    /** Sekunder til sjefen bruker et av de store slagene sine, og hvor mange han har brukt. */
    neste?: number;
    runde?: number;
    truffet: number;
    sint: number;
    teller: number;
    /** Høvdinger er større enn de andre. */
    stor?: number;
    /** Den sover til noen bråker eller slår den. */
    sover?: boolean;
    /** Landet de hører til, som gir dem farge. */
    land?: Land;
    verv?: Verv;
    /** Varianten i familien (slekter.ts). Uten er den helt vanlig. */
    slekt?: Slektsnavn;
    /** Sekunder igjen den er raskere, fordi noen trommer eller uler. */
    ivrig?: number;
    /** Sekunder igjen en kaster går bakover, vekk fra deg. */
    viker?: number;
    /** Plassen dens når flokken slåss sammen (taktikk.ts). */
    plass?: Plass;
    /** Reiret, leiren eller rommet de bor i. */
    bo?: string;
    /** Rimkallen sklir ikke på isen sin, og Glokallen tar ikke fyr. */
    taaler?: 'is' | 'ild';
    /** Kong Krimskrams. Han tar fart og stuper mot deg, og treffer han en vegg, blir han svimmel. */
    konge?: boolean;
    /** Øretvisten. Han graver seg ned og spretter opp under deg, og bare trommehinna velter ham. */
    tvist?: boolean;
    /** Den ble dyttet så hardt at den glir litt før den får feste igjen. */
    glir?: number;
    /** En aktiv evne holder den nede så lenge, og vanlige slag vekker den ikke. */
    lammet?: number;
    /** Sekunder til han stuper igjen, og hvor mange ganger han har ropt på hjelp. */
    ladd?: number;
    hjelp?: number;
    /** Draugen ligger i en haug, og så mange ganger har han reist seg. */
    haug?: boolean;
    reist?: number;
    /** Kongen er falt, og tussen stikker av. Så mange sekunder er det til den er borte. */
    redd?: number;
    /** Hvem de holder sammen med i en scene. Bare slike slåss mot andre enn eleven. */
    lag?: string;
    /** Så mye ser den av eleven, 0-1. Den som er opptatt med noe, ser dårligere. */
    vaken?: number;
    /** Dit den går når den er rolig, og hvor fort. Hendelsene styrer den med dette. */
    vei?: { x: number; z: number; fart: number } | null;
    /** Hendelsen den er med i, og hvilken av dem den er (regler/manus.ts). */
    rolle?: [hendelse: number, nr: number];
    /** Hvor lenge den har presset mot noe uten å komme videre, sekunder igjen den går til siden, og hvilken. */
    treg?: number;
    unna?: number;
    side?: number;
    /** Hvor den sist sto fast, og hvor mange ganger på rad det var i nærheten av samme ting. */
    fast?: { x: number; z: number; n: number };
    /** Sekunder igjen den husker hvor slaget kom fra. Da slår den dit, også når den ikke ser noen. */
    svar?: number;
    /** Hvor nær åta den har kommet, og hvor lenge det er siden den kom nærmere. */
    aatevei?: { d: number; t: number };
    /** Åta den ga opp å komme fram til. */
    lei?: number;
    /** Den er slått av noen andre enn eleven. Da får eleven ingen poeng for den. */
    avAndre?: boolean;
};
export type Mal = {
    id: number;
    x: number;
    z: number;
    r: number;
    ute: boolean;
    /** Trygg i byen eller nede for telling. */ skjult: boolean;
    /** Bare de som er på dette laget, bryr seg om målet. */
    bare?: string;
    /** Farten i meter i sekundet. Den som sover, hører bare dem som løper. */
    fart?: number;
};
export type Treff =
    | { slag: 'treff'; mal: number; skade: number; fra: Kryp; kast: number }
    | {
          slag:
              | 'dod'
              | 'varsel'
              | 'slam'
              | 'snublet'
              | 'sklir'
              | 'spiser'
              | 'tent'
              | 'oppdaget'
              | 'svimmel'
              | 'brol'
              | 'horn'
              | 'blokk'
              /** Den store bukken henger etter klauvene. */
              | 'henger'
              /** Draugen faller i en haug, og reiser seg igjen. */
              | 'smuldrer'
              | 'reiser'
              /** Trommene eller ulingen gjør de andre raskere. */
              | 'tromme';
          fra: Kryp;
      };
export type Omgivelse = {
    stoffer: Stoffer;
    mal: Mal[];
    r: Tilfeldig;
    /** Skyver punktet ut av vegger, stein og trær. */
    kolliderer: (p: { x: number; z: number }, r: number) => void;
    /** Er det gulv hele veien mellom to punkter? */
    seer?: (ax: number, az: number, bx: number, bz: number) => boolean;
    /** Står det en palisade imellom? Den stopper både blikk og slag, men ikke steiner. */
    sperret?: (ax: number, az: number, bx: number, bz: number) => boolean;
    /** Neste punkt på veien mot målet, når det er vegger imellom. */
    veien?: (ax: number, az: number, bx: number, bz: number, r: number) => { x: number; z: number };
    /** Er det en kant her, og går det så fort at den ikke klarer å stoppe? */
    utfor?: (x: number, z: number, vx: number, vz: number) => boolean;
    /** Brua til trollet. Bare bukkene bryr seg om den. */
    bru?: Brua;
    lengst: number;
    /** Bål som holder de små monstrene unna: de går rundt i mørket utenfor lyset. */
    lys?: { x: number; z: number; r: number }[];
};

/* ---------- nivået ---------- */
/** Så mye av grunnlivet og grunnskaden den får i tillegg for hvert nivå. */
const LIVPER = 0.07,
    SKADEPER = 0.12;
export const styrkeFor = (niva: number) => 1 + LIVPER * (niva - 1);
export const nivaAv = (k: Pick<Kryp, 'styrke'>) =>
    Math.max(1, Math.round((k.styrke - 1) / LIVPER) + 1);
/** De som er svakere enn nivå 1, bor på øya og i de første scenene. */
export const skadeganger = (styrke: number) =>
    styrke < 1 ? 0.45 + 0.55 * styrke : 1 + ((styrke - 1) * SKADEPER) / LIVPER;
/** Lederen i en flokk er mye større enn de andre, og tåler mer. Kjempene er store fra før. */
export const erLeder = (k: Pick<Kryp, 'dyr' | 'stor'>) => k.dyr !== 'kjempe' && (k.stor ?? 1) > 1.2;
const LEDERLIV = 2.5;
export const LEDERNIVA = 5;
export const sjefen = (k: Pick<Kryp, 'verv'>) =>
    k.verv && k.verv in SJEFER ? SJEFER[k.verv as Sjef] : null;
export const livFor = (k: Pick<Kryp, 'dyr' | 'stor' | 'styrke' | 'verv' | 'slekt'>) =>
    Math.round(
        (bukken(k)?.liv ?? ARTER[k.dyr].liv) *
            k.styrke *
            (slekten(k)?.liv ?? 1) *
            (sjefen(k)?.liv ?? 1) *
            (erLeder(k) && !sjefen(k) ? LEDERLIV : 1)
    );
/** Hvor store lederne er ved siden av sine egne. */
export const STORLEDER: Record<Dyr, number> = {
    ulv: 1.63,
    tusse: 1.59,
    edderkopp: 2.15,
    troll: 1.31,
    kjempe: 1,
    gloso: 1.6,
    draug: 1.5,
    ork: 1.4,
    gast: 1.5,
    orm: 1.6,
    stein: 1.5,
};
/** Gjør den til en variant av familien sin. */
export const giSlekt = (k: Kryp, slekt: Slektsnavn | null) => {
    if (!slekt || k.konge || k.tvist || sjefen(k) || bukken(k)) return k;
    k.slekt = slekt;
    k.verv ??= slekten(k)!.verv;
    k.liv = k.maks = livFor(k);
    return k;
};
/** Gjør den til leder for flokken. */
export const gjorLeder = (k: Kryp) => {
    k.stor = STORLEDER[k.dyr];
    k.liv = k.maks = livFor(k);
    return k;
};
/** Den som går først i en ulveflokk. Den er litt større og tre nivåer over de andre, men ingen høvding. */
const FLOKKLEDER = 1.19;
export const erFlokkleder = (k: Pick<Kryp, 'dyr' | 'stor'>) =>
    k.dyr === 'ulv' && Math.abs((k.stor ?? 1) - FLOKKLEDER) < 0.015;
export const gjorFlokkleder = (k: Kryp) => {
    k.styrke = styrkeFor(nivaAv(k) + 3);
    k.stor = FLOKKLEDER;
    k.liv = k.maks = livFor(k);
    return k;
};
/** Så lenge nøler resten når lederen faller, i sekunder. */
const NOLER = 2.2;
/** Lederen falt. Resten av flokken nøler, og da er det din tur. Svarer ja når det var noen igjen. */
export const lederFalt = (l: Kryp[], leder: Kryp) => {
    if (!erFlokkleder(leder) || !leder.bo) return false;
    const resten = l.filter((k) => k !== leder && k.bo === leder.bo && k.t !== 'dod');
    for (const k of resten) {
        k.t = 'pust';
        k.tid = NOLER;
        k.slag = 0;
    }
    return resten.length > 0;
};
/** Gjør den til sjefen i en festning. */
export const gjorSjef = (k: Kryp, sjef: Sjef) => {
    k.verv = sjef;
    k.stor = SJEFER[sjef].stor;
    k.liv = k.maks = livFor(k);
    return k;
};
/** De som venter innerst i ei hule. Alle er kjemper, bortsett fra brudgommen og den store bukken. */
export const erHulesjef = (k: Pick<Kryp, 'dyr' | 'verv'>) =>
    k.dyr === 'kjempe' || k.verv === 'brud' || k.verv === 'bruse';
/** Er dere flere, tåler sjefen mer. Det settes før kampen, aldri midt i den. `liv` er for dem som har sitt eget. */
export const tilpassSjef = (k: Kryp, elever: number, liv = livFor(k)) => {
    const maks = Math.round(liv * (1 + 0.35 * (klem(elever, 1, 6) - 1)));
    if (k.t === 'ro' && k.maks !== maks) k.liv = k.maks = maks;
};
/** Kamp-XP: ti for hvert nivå. Troll og ledere gir mer. */
export const xpAv = (k: Pick<Kryp, 'dyr' | 'stor' | 'styrke' | 'verv'>) =>
    KAMPXP * nivaAv(k) * (sjefen(k)?.xp ?? bukken(k)?.xp ?? ARTER[k.dyr].xp * (erLeder(k) ? 5 : 1));
/** Så stor del av XP-en du får når fienden er 0, 1, 2 … nivåer under deg. */
const UNDER = [1, 0.8, 0.55, 0.3, 0.1];
/**
 * Det du faktisk får. Fiender langt under deg lærer deg nesten ingenting, så den som slåss mye, ikke løper fra
 * stedet hen skal til. Sjefene er engangskamper og gir alltid alt.
 */
export const xpMot = (
    k: Parameters<typeof xpAv>[0] & Parameters<typeof nivaAv>[0],
    niva: number
) => {
    const under = Math.max(0, niva - nivaAv(k));
    return sjefen(k) || bukken(k)
        ? xpAv(k)
        : Math.max(1, Math.round(xpAv(k) * (UNDER[under] ?? 0.05)));
};
/** Tussene på øya gir akkurat nok til nivå 2 når alle fire er slått, og lite til overs. */
const OYLITEN = 15;
export const oyXp = (k: Parameters<typeof xpMot>[0] & Pick<Kryp, 'bo'>, niva: number) =>
    k.bo !== 'oya' ? xpMot(k, niva) : erLeder(k) ? kampxpFor(2) + 5 - 3 * OYLITEN : OYLITEN;
/** Hvor mye det hjelper stedet at den er borte. */
export const jaktverdi = (k: Pick<Kryp, 'styrke'>) => 0.35 * k.styrke;
/** Hvor bred den er og hvor langt den når. Trollene er store fra før, så der teller ikke størrelsen. */
type Stort = Pick<Kryp, 'dyr' | 'stor' | 'verv' | 'slekt'>;
const vokser = (k: Stort) => (ARTER[k.dyr].tung > 2 ? 1 : (k.stor ?? 1) * (slekten(k)?.stor ?? 1));
export const breddeAv = (k: Stort) => sjefen(k)?.bred ?? bukken(k)?.r ?? ARTER[k.dyr].r * vokser(k);
export const rekkeAv = (k: Stort) =>
    sjefen(k)?.rekke ?? (bukken(k) ? 5 : ARTER[k.dyr].rekke * vokser(k));
/** Hvor tung den er. En sjef lar seg ikke dytte, uansett hva slags dyr han er. */
export const tungAv = (k: Pick<Kryp, 'dyr' | 'verv'>) =>
    bukken(k)?.tung ?? Math.max(ARTER[k.dyr].tung, sjefen(k) ? 5 : 0);

let nr = 1;
export const nyId = () => nr++;
export const nyttKryp = (dyr: Dyr, x: number, z: number, styrke = 1, id = nr++): Kryp => {
    const liv = Math.round(ARTER[dyr].liv * styrke);
    return {
        id,
        dyr,
        x,
        z,
        r: 0,
        liv,
        maks: liv,
        styrke,
        t: 'ro',
        tid: 1,
        hx: x,
        hz: z,
        mx: x,
        mz: z,
        mal: 0,
        vx: 0,
        vz: 0,
        brenner: 0,
        olje: 0,
        kald: 0,
        blind: 0,
        fart: 0,
        lart: [],
        aate: 0,
        slag: 0,
        truffet: 0,
        sint: 0,
        teller: 0,
    };
};
/** Gasten er bare halvt her når den ikke angriper. */
export const gjennomsiktig = (k: Pick<Kryp, 'dyr' | 't'>) =>
    k.dyr === 'gast' && ['ro', 'jag', 'let', 'hjem'].includes(k.t);
/** Den som ligger nede eller spiser, tar halvannen gang så mye. Den som sover, får seg en ordentlig smell. */
export const saarbar = (k: Kryp) =>
    bukken(k)
        ? bukkesaar(k)
        : k.sover
          ? k.dyr === 'stein'
              ? 2
              : 4
          : k.t === 'nede' || k.t === 'spis'
            ? k.konge || k.tvist
                ? 2
                : 1.5
            : // Så lenge kongen har gryta på hodet, preller det meste av.
              k.konge && harGryta(k)
              ? 0.5
              : // Du ser tvers gjennom gasten til den angriper. Slå når den er tett.
                gjennomsiktig(k)
                ? 0.5
                : // Skallet til Øretvisten er hardt, og under jorda når du ham nesten ikke.
                  k.tvist
                  ? graver(k)
                      ? 0.05
                      : 0.4
                  : 1;
/** Det kongen har på seg, faller av når han mister livet sitt: først gryta, så kappa. */
export const KONGEDEL = { gryte: 0.68, kappe: 0.34 };
export const harGryta = (k: Kryp) => k.liv > k.maks * KONGEDEL.gryte;
export const harKappa = (k: Kryp) => k.liv > k.maks * KONGEDEL.kappe;
/** Farten når kongen stuper, hvor lenge han holder på, hvor lenge han er svimmel etterpå, og hva det koster å stå i veien. */
export const STUP = { fart: 12.5, tid: 1.6, svimmel: 3.6, hvert: 5.5, varsel: 0.95, skade: 7 };
/** Hver gang kongen mister noe, kommer det to tusser løpende. Svarer med de nye. */
export const kongenRoper = (l: Kryp[]): Kryp[] => {
    const k = l.find((q) => q.konge && q.t !== 'dod');
    if (!k) return [];
    const n = harGryta(k) ? 0 : harKappa(k) ? 1 : 2;
    if (n <= (k.hjelp ?? 0)) return [];
    k.hjelp = n;
    return [-1, 1].map((s) => {
        const t = nyttKryp('tusse', k.hx + s * 9, k.hz + 3.5, 1);
        t.sint = 20;
        return t;
    });
};
/** Halvveis slått kaller Øretvisten på lusa si. Svarer med de nye. */
export const tvistenRoper = (l: Kryp[]): Kryp[] => {
    const k = l.find((q) => q.tvist && q.t !== 'dod');
    if (!k) return [];
    const n = k.liv < k.maks * 0.3 ? 2 : k.liv < k.maks * 0.65 ? 1 : 0;
    if (n <= (k.hjelp ?? 0)) return [];
    k.hjelp = n;
    return [0, 1, 2].map((i) => {
        const t = nyttKryp(
            'edderkopp',
            k.hx + Math.sin(i * 2.1) * 10,
            k.hz + Math.cos(i * 2.1) * 9 - 4,
            1
        );
        t.sint = 20;
        return t;
    });
};
/** Når kongen er falt, vil ingen av de små slåss mer. */
export const ungeneRommer = (l: Kryp[]) => {
    const k = l.find((q) => (q.konge || q.tvist) && q.t === 'dod');
    if (!k) return;
    // Lusa til Øretvisten klarer seg ikke uten ham.
    if (k.tvist) {
        for (const t of l)
            if (t.t !== 'dod' && t.dyr === 'edderkopp' && t.z > 100)
                Object.assign(t, { t: 'dod', tid: 0, liv: 0 });
        return;
    }
    for (const t of l) {
        if (t.redd || t.t === 'dod' || t.dyr !== 'tusse' || Math.hypot(t.x - k.x, t.z - k.z) > 34)
            continue;
        const v = Math.atan2(t.x - k.x, t.z - k.z);
        t.redd = 3.2;
        t.t = 'ro';
        t.sint = t.svar = 0;
        t.sover = false;
        t.vei = { x: t.x + Math.sin(v) * 16, z: t.z + Math.cos(v) * 16, fart: 1.25 };
    }
};
/** Verdiene `slag` har når vakten løfter hornet, og når kasteren sikter. Over STEIN er resten avstanden i kvarte meter. */
/** Den som blir skutt på: hvor langt unna du må være, hvor fort den løper, og hvor bredt den svinger. */
export const SKUTT = { fra: 7, fart: 1.35, sving: 0.75, takt: 5 };
const HORN = 2,
    STEIN = 10;
/** Øretvisten er under gulvet og på vei mot deg. */
export const graver = (k: Pick<Kryp, 'slag'>) => k.slag === TVIST.grav.slag;
/** Glosoa tar sats, eller er på vei. */
export const stormer = (k: Pick<Kryp, 'dyr' | 'slekt' | 'verv'>) =>
    !sjefen(k) && (k.slekt ? slekten(k)!.knep === 'storm' : k.dyr === 'gloso');
export const stormlop = (k: Pick<Kryp, 'dyr' | 'slag' | 'slekt' | 'verv'>) =>
    k.slag === STORM.slag && stormer(k);
export const HORNTID = 1.5,
    STEINTID = 1.05,
    /** Så langt fra midten av ringen treffer steinen. */
    STEINBREDDE = 1.35,
    STEINLANGT = 15;

/* ---------- de store slagene til sjefene ---------- */
/** Et sted det kommer til å treffe: en ring (kan ha et trygt hull i midten), en bane eller en vifte. */
export type Sone =
    | { form: 'ring'; x: number; z: number; r: number; hull?: number }
    | { form: 'bane'; x: number; z: number; v: number; l: number; b: number }
    | { form: 'vifte'; x: number; z: number; v: number; l: number; halv: number };
type Her = Pick<Kryp, 'x' | 'z' | 'r' | 'slag'>;
export type Storslag =
    | 'stokk'
    | 'rot'
    | 'bolge'
    | 'anker'
    | 'sprang'
    | 'rimpust'
    | 'glohagl'
    | 'sprekk'
    | 'vev'
    | 'skjul'
    | 'ringdans'
    | 'virvel'
    | 'ildsving'
    | 'ildspor'
    | 'flom'
    | 'kulper'
    | 'noster'
    | 'garn'
    | Knep;
/** `slag` på monsteret er 100 for hvert nummer her, pluss avstanden til eleven i kvarte meter. Nye legges til sist. */
const KODER: Storslag[] = [
    'rot',
    'bolge',
    'anker',
    'sprang',
    'rimpust',
    'glohagl',
    'sprekk',
    'vev',
    'skjul',
    'ringdans',
    'virvel',
    'ildsving',
    'ildspor',
    'flom',
    'kulper',
    'noster',
    'garn',
    ...KNEPENE,
];
/** Stokken fikk sitt eget tall før de andre slagene kom. */
const STOKK = 3,
    KODE = 100;
export const slagkode = (navn: Storslag, d: number) =>
    navn === 'stokk' ? STOKK : KODE * (KODER.indexOf(navn) + 1) + klem(Math.round(d * 4), 0, 99);
/** Hvilket stort slag han lader opp, og hvor langt fram det siktes. */
export const storslag = (k: Pick<Kryp, 'slag'>): { navn: Storslag; d: number } | null => {
    if (k.slag === STOKK) return { navn: 'stokk', d: 0 };
    const n = Math.floor(k.slag / KODE);
    return n > 0 && KODER[n - 1] ? { navn: KODER[n - 1], d: (k.slag % KODE) / 4 } : null;
};
export const STOKKLANG = 24,
    STOKKBRED = 1.5,
    ROTBRED = 1.75,
    BOLGELANG = 22,
    NOSTELANG = 20;
const ut = (k: Her, v: number, d: number) => ({
        x: k.x + Math.sin(v) * d,
        z: k.z + Math.cos(v) * d,
    }),
    ringen = (p: { x: number; z: number }, r: number, hull?: number): Sone => ({
        form: 'ring',
        ...p,
        r,
        hull,
    }),
    banen = (k: Her, v: number, l: number, b: number): Sone => ({
        form: 'bane',
        x: k.x,
        z: k.z,
        v,
        l,
        b,
    }),
    /** Tilfeldig, men likt hos alle som ser det samme slaget. */
    terning = (k: Her, i: number) => {
        const s = Math.sin((k.slag + Math.round(k.r * 50) * 7) * 12.9898 + i * 78.233) * 43758.5;
        return s - Math.floor(s);
    };
export type Stor = {
    /** Tida du har på deg til å komme deg unna. */
    tid: number;
    /** Hvor hardt det kaster deg. Minus drar deg inntil ham. */
    kast: number;
    soner: (k: Her, d: number) => Sone[];
    /** Her går du fri, selv om det er inne i en sone. */
    trygge?: (k: Her, d: number) => Sone[];
};
export const STORSLAG: Record<Storslag, Stor> = {
    ...KNEP,
    /** Barkekallen: en stokk rett fram, og røtter i fem ringer. */
    stokk: { tid: 1.35, kast: 10, soner: (k) => [banen(k, k.r, STOKKLANG, STOKKBRED)] },
    rot: {
        tid: 1.55,
        kast: 10,
        soner: (k, d) => {
            const m = ut(k, k.r, d);
            return [
                ringen(m, ROTBRED),
                ...[0, 1, 2, 3].map((i) =>
                    ringen(ut({ ...k, ...m }, k.r + 0.785 + i * 1.571, 4), ROTBRED)
                ),
            ];
        },
    },
    /** Draugkapteinen: tre bølger i hver sin retning, og ankeret i en stor sving. Tett inntil ham går du fri. */
    bolge: {
        tid: 1.5,
        kast: 13,
        soner: (k) => [-0.62, 0, 0.62].map((v) => banen(k, k.r + v, BOLGELANG, 1.7)),
    },
    anker: { tid: 1.5, kast: -9, soner: (k) => [ringen(k, 11.5, 4.6)] },
    /** Fimbulven: et sprang dit du står, og en pust av rim i en stor vifte. */
    sprang: { tid: 1.4, kast: 12, soner: (k, d) => [ringen(ut(k, k.r, d), 4.2)] },
    rimpust: {
        tid: 1.5,
        kast: 6,
        soner: (k) => [{ form: 'vifte', x: k.x, z: k.z, v: k.r, l: 13, halv: 0.6 }],
    },
    /** Slaggkongen: glødende slagg fra lufta, og sprekker i et kryss ut fra hammeren. */
    glohagl: {
        tid: 1.75,
        kast: 6,
        soner: (k, d) => {
            const m = ut(k, k.r, d);
            return [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) =>
                ringen(
                    i
                        ? ut(
                              { ...k, ...m },
                              i * 0.785 + terning(k, i),
                              3.6 + terning(k, i + 20) * 4.6
                          )
                        : m,
                    1.8
                )
            );
        },
    },
    sprekk: {
        tid: 1.5,
        kast: 10,
        soner: (k) => [
            ringen(k, 4.4),
            ...[0, 1, 2, 3].map((i) => banen(k, k.r + i * 1.571, 20, 1.35)),
        ],
    },
    /** Vevmora: tråder i en stjerne, og mørket som fyller hele hallen. Da må du inn i en lys flekk. */
    vev: {
        tid: 1.55,
        kast: 5,
        soner: (k) => [
            ringen(k, 3),
            ...[0, 1, 2, 3, 4, 5, 6].map((i) => banen(k, k.r + (i * Math.PI * 2) / 7, 19, 1.05)),
        ],
    },
    skjul: {
        tid: 2.7,
        kast: 5,
        soner: (k) => [ringen(k, 24)],
        trygge: (k, d) =>
            [0.55, 2.5, -1.7].map((v, i) =>
                ringen(ut(k, k.r + v + terning(k, i) * 0.5, i ? 6.2 : klem(d, 4.8, 7.5)), 2.6)
            ),
    },
    /** Brudgommen: tre ringer med plass til å danse imellom, og fire vifter som snur seg rundt ham. */
    ringdans: {
        tid: 1.9,
        kast: 9,
        soner: (k) => [ringen(k, 3.6), ringen(k, 9.2, 6.2), ringen(k, 15.4, 12)],
    },
    virvel: {
        tid: 1.6,
        kast: 9,
        soner: (k) =>
            [0, 1, 2, 3].map((i) => ({
                form: 'vifte' as const,
                x: k.x,
                z: k.z,
                v: k.r + i * 1.571,
                l: 17,
                halv: 0.46,
            })),
    },
    /** Gneisten: den brennende stokken i en stor bue foran ham, og tre striper av ild. Bak ham er du trygg. */
    ildsving: {
        tid: 1.35,
        kast: 9,
        soner: (k) => [{ form: 'vifte', x: k.x, z: k.z, v: k.r, l: 8.2, halv: 1.5 }],
    },
    ildspor: {
        tid: 1.5,
        kast: 6,
        soner: (k) => [-0.55, 0, 0.55].map((v) => banen(k, k.r + v, 17, 1.25)),
    },
    /** Anders: to bølger side om side, med tørt land midt imellom, og kulper på rekke som suger deg inn til ham. */
    flom: {
        tid: 1.5,
        kast: 11,
        soner: (k) =>
            [-3.4, 3.4].map((d) => banen({ ...k, ...ut(k, k.r + Math.PI / 2, d) }, k.r, 20, 2)),
    },
    kulper: {
        tid: 1.45,
        kast: -8,
        soner: (k) =>
            [3.2, 7, 11.4, 16.4].map((d, i) =>
                ringen(ut(k, k.r + (i % 2 ? 0.14 : -0.14), d), 1.7 + i * 0.4)
            ),
    },
    /** Nøstemor: fem digre nøster som ruller ut, aldri helt likt, og garn i to ringer med plass til deg imellom. */
    noster: {
        tid: 1.5,
        kast: 9,
        soner: (k) =>
            [0, 1, 2, 3, 4].map((i) =>
                banen(k, k.r + (i - 2) * 0.62 + (terning(k, i) - 0.5) * 0.3, NOSTELANG, 1.45)
            ),
    },
    garn: { tid: 1.7, kast: -8, soner: (k) => [ringen(k, 3.8), ringen(k, 13.5, 6.9)] },
};
const iSone = (q: Sone, x: number, z: number, r: number) => {
    const dx = x - q.x,
        dz = z - q.z,
        d = Math.hypot(dx, dz);
    if (q.form === 'ring') return d < q.r + r && (!q.hull || d > q.hull - r);
    if (q.form === 'vifte')
        return d < q.l + r && (d < 1 || Math.abs(vinkel(q.v, Math.atan2(dx, dz))) < q.halv + r / d);
    const fram = dx * Math.sin(q.v) + dz * Math.cos(q.v),
        side = dx * Math.cos(q.v) - dz * Math.sin(q.v);
    return fram > -0.5 && fram < q.l && Math.abs(side) < q.b + r;
};
/** Alle stedene slaget den lader opp, kommer til å treffe. Gjelder steiner og de store slagene til sjefene. */
export const soner = (k: Her & Pick<Kryp, 'verv' | 'dyr' | 'slekt'>): Sone[] => {
    if (bukken(k)) return bukkesoner(k);
    if (stormlop(k)) return [banen(k, k.r, STORM.fart * STORM.tid, STORM.bred)];
    if (sikter(k)) return [{ form: 'ring', ...steinmaal(k), r: STEINBREDDE }];
    if (graver(k)) return [{ form: 'ring', x: k.x, z: k.z, r: TVIST.grav.r }];
    const q = storslag(k);
    return q ? STORSLAG[q.navn].soner(k, q.d) : [];
};
export const tryggeSoner = (k: Her): Sone[] => {
    const q = storslag(k);
    return (q && STORSLAG[q.navn].trygge?.(k, q.d)) || [];
};
/** Treffer det slaget den lader opp nå, akkurat her? */
export const treffesAv = (
    k: Her & Pick<Kryp, 'verv' | 'dyr' | 'slekt'>,
    x: number,
    z: number,
    r = 0
) => soner(k).some((q) => iSone(q, x, z, r)) && !tryggeSoner(k).some((q) => iSone(q, x, z, -r));
/** Et slag som treffer et sted du kan se, og ikke der våpenet lander. */
export const langt = (k: Pick<Kryp, 'slag' | 'dyr' | 'slekt' | 'verv'>) =>
    sikter(k) || graver(k) || stormlop(k) || !!storslag(k);
/** Hvor lang tid den bruker på å gjøre seg klar akkurat nå. */
export const varseltid = (k: Pick<Kryp, 'dyr' | 't' | 'slag' | 'verv' | 'slekt'>) => {
    if (blaaser(k)) return HORNTID;
    if (sikter(k)) return STEINTID;
    if (graver(k)) return TVIST.grav.tid;
    if (stormlop(k)) return STORM.varsel;
    const q = storslag(k);
    if (bukken(k)) return bukken(k)!.varsel;
    return q ? STORSLAG[q.navn].tid : (sjefen(k)?.varsel ?? ARTER[k.dyr].varsel);
};
/** Kong Krimskrams har også et slag nummer 2, men han stormer. */
export const blaaser = (k: Pick<Kryp, 't' | 'slag' | 'dyr'>) =>
    (k.dyr === 'tusse' || k.dyr === 'ork') && k.t === 'varsel' && k.slag === HORN;
export const sikter = (k: Pick<Kryp, 'slag'>) => k.slag >= STEIN && k.slag < KODE;
/** Der steinen lander. */
export const steinmaal = (k: Pick<Kryp, 'x' | 'z' | 'r' | 'slag'>) => {
    const d = (k.slag - STEIN) / 4;
    return { x: k.x + Math.sin(k.r) * d, z: k.z + Math.cos(k.r) * d };
};
/** Fra så hardt et dytt er slaget tungt nok til å slå skjoldet til side. */
const TUNGT = 8;
/** Tar skjoldet av for slaget? Bare forfra, og bare mens den holder det oppe. */
export const dekker = (k: Kryp, dytt: number, fraX: number, fraZ: number) =>
    k.verv === 'skjold' &&
    dytt > 0 &&
    dytt < TUNGT &&
    !k.sover &&
    !['nede', 'spis', 'slag', 'pust', 'dod'].includes(k.t) &&
    Math.abs(vinkel(k.r, Math.atan2(fraX - k.x, fraZ - k.z))) < 1.15;
/** Så mye slaget gjør, når vi regner med skjold og om den ligger nede. */
export const virkning = (k: Kryp, skade: number, fraX: number, fraZ: number, dytt: number) =>
    Math.max(1, Math.round(skade * saarbar(k) * (dekker(k, dytt, fraX, fraZ) ? 0.15 : 1)));
/** Hornet har gått: alle i leiren kommer dit vakten står. */
export const alarm = (l: Kryp[], fra: Kryp) => {
    for (const k of l) {
        if (k === fra || !k.bo || k.bo !== fra.bo || !['ro', 'hjem', 'let'].includes(k.t)) continue;
        k.t = 'let';
        k.tid = 9;
        k.sint = 14;
        k.mx = fra.mx;
        k.mz = fra.mz;
    }
};
/** Trommene går, eller ulven uler: alle i flokken blir raskere en stund. */
export const IVRIG = { tid: 6, fart: 1.3, naer: 16 };
export const tromme = (l: Kryp[], fra: Kryp) => {
    for (const k of l) {
        if (k === fra || k.t === 'dod' || k.sover || k.bo !== fra.bo) continue;
        if (Math.hypot(k.x - fra.x, k.z - fra.z) > IVRIG.naer) continue;
        k.ivrig = IVRIG.tid;
        k.sint = Math.max(k.sint, 8);
        k.neste = Math.min(k.neste ?? 0, 1);
    }
};
/** Så mye en pil dytter. Tallet går over nettet og forteller at det var en pil. */
export const PILDYTT = 0.8;
/** En som får en pil i seg, stormer mot skytteren så lenge, i sekunder. */
export const PILSINT = 4;
export const skad = (
    k: Kryp,
    skade: number,
    fraX: number,
    fraZ: number,
    dytt: number,
    hendt: Treff[],
    /** Navnet på evnen eller formelen som traff. */
    navn?: Evneslag
) => {
    if (k.t === 'dod') return 0;
    // Slaget traff skjoldet til eleven. Da vakler den, og blir ikke dyttet så langt.
    const vern = Math.abs(dytt - VERNDYTT) < 0.01,
        evne = evneslag(navn),
        forbi = !!evne && dytt >= TUNGT,
        // De aktive evnene går forbi skjold, så skaden regnes før dyttet byttes ut.
        s = virkning(k, skade, fraX, fraZ, dytt);
    if (vern) dytt = 2;
    if (evne) dytt = bukken(k) ? Math.max(6, evne.flytt ?? 0) : (evne.flytt ?? dytt);
    const dekket = !vern && !forbi && dekker(k, dytt, fraX, fraZ),
        blaaste = blaaser(k);
    if (bukken(k)) return skadBukk(k, s, fraX, fraZ, dytt, hendt);
    if (dekket) hendt.push({ slag: 'blokk', fra: k });
    k.liv -= s;
    k.truffet = 0.16;
    k.sint = 8;
    if (Math.abs(dytt - PILDYTT) < 0.01) k.ivrig = Math.max(k.ivrig ?? 0, PILSINT);
    if (dytt > 0) {
        k.mx = fraX;
        k.mz = fraZ;
        k.svar = 2.5;
    }
    const tung = tungAv(k),
        dx = k.x - fraX,
        dz = k.z - fraZ,
        d = Math.hypot(dx, dz) || 1;
    k.vx += ((dx / d) * dytt * (dekket ? 0.3 : 1)) / tung;
    k.vz += ((dz / d) * dytt * (dekket ? 0.3 : 1)) / tung;
    if (tung < 2 && dytt > 5) k.glir = 0.2;
    if (
        k.liv <= 0 &&
        k.dyr === 'draug' &&
        k.t !== 'nede' &&
        k.brenner <= 0 &&
        (k.reist ?? 0) < HAUG.ganger
    ) {
        k.liv = Math.max(1, Math.round(k.maks * HAUG.liv));
        k.t = 'nede';
        k.tid = HAUG.ligger;
        k.haug = true;
        k.slag = k.vx = k.vz = 0;
        hendt.push({ slag: 'smuldrer', fra: k });
    } else if (k.liv <= 0) {
        k.liv = 0;
        k.t = 'dod';
        k.tid = 0;
        hendt.push({ slag: 'dod', fra: k });
    } else if (vern && !k.konge && !k.tvist) {
        k.t = 'pust';
        k.tid = sjefen(k) || tung > 2 ? VAKLER_STOR : VAKLER;
        k.slag = 0;
    } else if (evne?.t && !k.konge && !k.tvist && !k.haug && !sjefen(k) && k.dyr !== 'kjempe') {
        // Sjefene lar seg ikke stoppe. De store kommer seg fortere.
        if (evne.svimmel) hendt.push({ slag: 'svimmel', fra: k });
        k.t = evne.t;
        k.tid = k.lammet = (evne.tid ?? 0) * (tung > 2 ? 0.5 : 1);
        k.sover = false;
        k.sint = 8;
        k.slag = 0;
        // De som skal bli stående, stopper. De som blåses bort, flyr.
        if (evne.flytt) k.vx = k.vz = 0;
    } else if (k.tvist && Math.abs(dytt - DRONN) < 0.01) {
        // Trommehinna drønner, og han ruller over på ryggen.
        if (k.t !== 'nede') hendt.push({ slag: 'svimmel', fra: k });
        k.t = 'nede';
        k.tid = TVIST.velt;
        k.slag = 0;
        k.vx = k.vz = 0;
    } else if (
        tung < 2 &&
        dytt > 0 &&
        (dytt > 5 || blaaste) &&
        k.t !== 'slag' &&
        !((k.lammet ?? 0) > 0)
    ) {
        k.t = 'pust';
        // Et tungt slag i skjoldet gjør at den mister det et øyeblikk.
        k.tid = k.verv === 'skjold' ? 1.4 : 0.35;
        k.slag = 0;
    } else if (k.t === 'spis' || k.t === 'ro' || k.t === 'let' || k.t === 'hjem') {
        k.t = 'jag';
        k.tid = 0;
    }
    return s;
};
const velt = (k: Kryp, tid: number, hendt: Treff[], slag: 'snublet' | 'sklir') => {
    if (k.t === 'nede' || k.t === 'dod') return;
    k.t = 'nede';
    k.tid = tid;
    hendt.push({ slag, fra: k });
};
/** Det du mister når kongen treffer deg. */
const KONGESKADE = 14;
/** Så fort kan du gå uten at den som sover, hører det. */
export const LISTEFART = 2.6;
/** Så urolig er den når den rører på seg og grynter, og når den våkner. */
export const URO = { grynt: 0.4, vaakner: 1.4 };
/** Hvor urolig noen gjør den som sover, hvert sekund. Står alle stille, faller den til ro igjen. */
export const uro = (
    folk: { x: number; z: number; fart?: number }[],
    k: { x: number; z: number }
) => {
    let n = 0;
    for (const f of folk) {
        const d = Math.hypot(f.x - k.x, f.z - k.z);
        if (d < 13.5 && (f.fart ?? 0) >= LISTEFART) n = Math.max(n, (14 - d) / 5);
    }
    return n || -0.8;
};
/** Den som sover, våkner når noen slår den, tenner på den eller løper for nær. */
const sovVidere = (k: Kryp, dt: number, o: Omgivelse, hendt: Treff[]) => {
    const r = o.stoffer.rute(k.x, k.z),
        folk = o.mal.filter((m) => !m.skjult && !m.bare);
    k.teller = Math.max(0, k.teller + uro(folk, k) * dt);
    if (k.teller < URO.vaakner && !k.truffet && !(r && r.ild > 0)) {
        k.t = 'nede';
        k.tid = 1;
        k.fart = 0;
        return true;
    }
    k.sover = false;
    k.teller = 0;
    k.sint = 10;
    k.t = 'pust';
    // Den bruker litt tid på å komme seg opp. Det er sjansen din.
    k.tid = 1.1;
    hendt.push({ slag: 'oppdaget', fra: k });
    return false;
};
/** Så lenge Fimbulven er i lufta før han lander. */
export const SPRANGTID = 0.45;
/** Slagene der den hopper dit ringen er. */
export const SPRETTER = new Set<Storslag>(['sprang', 'byks']);
export const stegKryp = (k: Kryp, dt: number, o: Omgivelse, hendt: Treff[]) => {
    if (bukken(k)) return stegBukk(k, dt, o, hendt);
    const a = ARTER[k.dyr],
        tung = tungAv(k),
        r = o.stoffer.rute(k.x, k.z);
    k.truffet = Math.max(0, k.truffet - dt);
    k.sint = Math.max(0, k.sint - dt);
    if (k.t === 'dod') {
        k.tid += dt;
        k.fart = 0;
        return;
    }
    if (k.sover && sovVidere(k, dt, o, hendt)) return;
    if (k.redd && (k.redd -= dt) <= 0) {
        k.t = 'dod';
        k.liv = k.tid = 0;
        return;
    }
    k.tid -= dt;
    if (k.lammet) k.lammet = Math.max(0, k.lammet - dt);
    const so = stormer(k),
        sl = sjefen(k) || k.konge || k.tvist ? null : slekten(k),
        kn = sl && sl.knep !== 'storm' ? sl.knep : null;
    k.ivrig = Math.max(0, (k.ivrig ?? 0) - dt);
    if ((k.konge || k.tvist || so) && (k.t === 'jag' || k.t === 'pust'))
        // Flere sammen stormer ikke på likt. Da får du se hver av dem.
        k.ladd = (k.ladd ?? (so ? (k.id % 3) * 0.8 : 2.5)) - dt;
    k.kald = r && r.is > 0 && k.taaler !== 'is' ? 1 : Math.max(0, k.kald - dt);
    k.olje = r && r.olje > 0 ? 8 : Math.max(0, k.olje - dt);
    // Inne i røyk mister den deg av syne.
    k.blind = r && r.royk > 0.4 ? 1.2 : Math.max(0, k.blind - dt);
    const forst = k.brenner <= 0;
    if (r && r.ild > 0 && k.taaler !== 'ild') k.brenner = Math.max(k.brenner, k.olje > 0 ? 6 : 2.5);
    if (k.brenner > 0) {
        if (forst) hendt.push({ slag: 'tent', fra: k });
        k.brenner -= dt;
        if (r && r.vann > 0) k.brenner = 0;
        k.teller += dt;
        if (k.teller > 0.5) {
            k.teller = 0;
            // Olje i pelsen gjør brannen dobbelt så vond.
            skad(k, (k.olje > 0 ? 11 : 5) + k.maks * 0.012, k.x, k.z, 0, hendt);
            if (k.liv <= 0) return;
        }
    }
    // Snubletau. I røyk ser den det ikke, ellers lærer den til neste gang.
    if (k.fart > 0.35 && k.t !== 'nede')
        for (const t of o.stoffer.tau) {
            if (t.brenner > 0 || naerLinje(t, k.x, k.z) > 0.45) continue;
            if (k.lart.includes(t.id) && k.blind <= 0) continue;
            k.lart.push(t.id);
            const fast = o.stoffer.aate.some((q) => naerLinje(t, q.x, q.z) < 2);
            velt(k, (fast ? 4 : 2.2) + (t.stivt ? 1.2 : 0), hendt, 'snublet');
            break;
        }
    let mal: Mal | null = null,
        naer = 1e9,
        vektet = 1e9;
    for (const m of o.mal) {
        if (m.skjult || (m.bare && m.bare !== k.lag)) continue;
        const d = Math.hypot(m.x - k.x, m.z - k.z),
            // Er den opptatt med noe, må du nærmere før den merker deg.
            // Vakten ser dårlig bakover, så du kan snike deg inn på den.
            bak =
                k.verv === 'vakt' &&
                k.t === 'ro' &&
                Math.abs(vinkel(k.r, Math.atan2(m.x - k.x, m.z - k.z))) > 1.7,
            v = m.bare || k.sint > 0 ? d : (d / (k.vaken ?? 1)) * (bak ? 2.4 : 1);
        if (v < vektet) {
            vektet = v;
            naer = d;
            mal = m;
        }
    }
    let seer =
        !!mal &&
        !k.redd &&
        k.blind <= 0 &&
        vektet < a.syn * (k.sint > 0 ? 1.7 : 1) &&
        (!o.seer || naer < 3 || o.seer(k.x, k.z, mal.x, mal.z)) &&
        !o.sperret?.(k.x, k.z, mal.x, mal.z);
    // Får den et slag og ikke ser hvem som slo, går den løs på stedet det kom fra. Ingen står og tar imot.
    k.svar = Math.max(0, (k.svar ?? 0) - dt);
    if (!seer && !k.redd && k.svar > 0) {
        mal = { id: k.mal, x: k.mx, z: k.mz, r: 0.35, ute: false, skjult: false };
        naer = Math.hypot(k.mx - k.x, k.mz - k.z);
        seer = true;
    }
    const hjemme = Math.hypot(k.x - k.hx, k.z - k.hz),
        // Kjempa blir i salen sin.
        sjef = sjefen(k),
        lengst = k.dyr === 'kjempe' ? 17 : sjef ? 15 : o.lengst,
        // Står du innen rekkevidde, slår den, også litt lenger ute enn den ellers går.
        // Har den nettopp fått et slag, kaster den seg fram fra litt lengre hold. Ellers kunne du dytte
        // en liten en bakover på isen til den var slått ned.
        svarer = tung < 2 && k.svar > 0 ? 0.7 : 0,
        naar =
            !!mal &&
            naer < rekkeAv(k) * 0.86 + mal.r + svarer &&
            hjemme < lengst + 3 &&
            !o.sperret?.(k.x, k.z, mal.x, mal.z),
        // Er du utenfor salen, går kjempa tilbake til plassen sin i stedet for å stå i døra.
        ute = k.dyr === 'kjempe' && !!mal && Math.hypot(mal.x - k.hx, mal.z - k.hz) > lengst + 1;
    if (sjef) k.neste = k.t === 'ro' ? 2.5 : (k.neste ?? 2.5) - dt;
    // Knepene kommer ikke på likt fra en hel flokk.
    else if (kn) k.neste = k.t === 'ro' ? 1 + (k.id % 4) * 0.7 : (k.neste ?? 1.5) - dt;
    // Åte er sterkere enn sinne, men ikke midt i et slag.
    if (['ro', 'jag', 'let', 'hjem'].includes(k.t)) {
        for (const q of o.stoffer.aate) {
            const d = Math.hypot(q.x - k.x, q.z - k.z);
            if (d < (q.stekt ? 26 : 13) && hjemme < lengst * 1.5 && q.id !== k.lei) {
                k.t = 'aate';
                k.aate = q.id;
                k.tid = 9;
                k.aatevei = { d, t: 0 };
                break;
            }
        }
    }
    let vilX = 0,
        vilZ = 0,
        vil = 0;
    /** Den som venter på tur, går sidelengs og holder øye med deg. */
    let serPaa: number | null = null;
    const mot = (x: number, z: number, fart: number) => {
        const p = o.veien ? o.veien(k.x, k.z, x, z, breddeAv(k)) : { x, z },
            d = Math.hypot(p.x - k.x, p.z - k.z) || 1;
        vilX = (p.x - k.x) / d;
        vilZ = (p.z - k.z) / d;
        vil = fart;
    };
    switch (k.t) {
        case 'ro':
            if (seer && !ute) {
                k.t = 'jag';
                k.mal = mal!.id;
                k.mx = mal!.x;
                k.mz = mal!.z;
                if (k.verv === 'vakt') {
                    k.t = 'varsel';
                    k.slag = HORN;
                    k.tid = HORNTID;
                }
                hendt.push({ slag: 'oppdaget', fra: k });
            } else if (k.tid <= 0) {
                const v = o.r() * 6.283,
                    d = o.r() * 6;
                k.mx = k.hx + Math.cos(v) * d;
                k.mz = k.hz + Math.sin(v) * d;
                k.tid = 3 + o.r() * 5;
            } else if (k.vei) {
                if (Math.hypot(k.vei.x - k.x, k.vei.z - k.z) > 0.6)
                    mot(k.vei.x, k.vei.z, a.fart * k.vei.fart);
            } else if (Math.hypot(k.mx - k.x, k.mz - k.z) > 0.7) mot(k.mx, k.mz, a.fart * 0.28);
            break;
        case 'jag': {
            if (!mal || !seer) {
                k.t = 'let';
                // Er du bak palisaden, trenger den tid til å løpe rundt.
                k.tid = mal && o.sperret?.(k.x, k.z, mal.x, mal.z) ? 8 : 3.5;
                break;
            }
            k.mx = mal.x;
            k.mz = mal.z;
            k.mal = mal.id;
            if (!naar && (hjemme > lengst || (ute && hjemme > lengst - 4))) {
                if (ute && !k.svar) hendt.push({ slag: 'brol', fra: k });
                k.t = 'hjem';
                break;
            }
            // Er det andres tur, venter den på plassen sin. Slår du den, slår den tilbake.
            const venter = !!k.plass && !k.plass.tur && !mal.bare && !((k.svar ?? 0) > 0 && naar),
                faarKnep = !k.plass || k.plass.knep || mal.bare;
            // Kongen tar sats når du er et stykke unna.
            if (k.konge && (k.ladd ?? 1) <= 0 && naer < 18) {
                k.t = 'varsel';
                k.slag = 2;
                k.tid = STUP.varsel;
                k.ladd = STUP.hvert;
                k.r = Math.atan2(mal.x - k.x, mal.z - k.z);
                hendt.push({ slag: 'varsel', fra: k });
                break;
            }
            if (k.tvist && (k.ladd ?? 1) <= 0 && naer < 24) {
                k.t = 'varsel';
                k.slag = TVIST.grav.slag;
                k.tid = TVIST.grav.tid;
                // Halvveis slått blir han sint, og graver oftere.
                k.ladd = TVIST.grav.hvert * (k.liv < k.maks / 2 ? 0.68 : 1);
                hendt.push({ slag: 'brol', fra: k });
                break;
            }
            if (so && faarKnep && (k.ladd ?? 1) <= 0 && naer < STORM.langt && !mal.bare) {
                k.t = 'varsel';
                k.slag = STORM.slag;
                k.tid = STORM.varsel;
                k.ladd = STORM.hvert;
                k.r = Math.atan2(mal.x - k.x, mal.z - k.z);
                hendt.push({ slag: 'varsel', fra: k });
                break;
            }
            // Ilden skremmer de små. De går rundt deg i mørket til de blir sinte nok.
            const ild =
                tung < 2 &&
                k.sint <= 0 &&
                !mal.bare &&
                o.lys?.find((q) => Math.hypot(q.x - mal!.x, q.z - mal!.z) < q.r);
            if (ild) {
                const v = Math.atan2(k.x - ild.x, k.z - ild.z) + (k.id % 2 ? 0.45 : -0.45),
                    ut = ild.r + 2.6 + (k.id % 3) * 1.3;
                mot(ild.x + Math.sin(v) * ut, ild.z + Math.cos(v) * ut, a.fart * 0.42);
                break;
            }
            if (sjef && !mal.bare && naer < 18 && (k.neste ?? 0) <= 0) {
                // De to store slagene på skift. Når han er halvveis slått, kommer de tettere.
                k.runde = (k.runde ?? 0) + 1;
                k.neste = k.liv < k.maks / 2 ? 2.6 : 4.4;
                k.t = 'varsel';
                k.r = Math.atan2(mal.x - k.x, mal.z - k.z);
                k.slag = slagkode(sjef.slag[k.runde % 2 ? 0 : 1], naer);
                k.tid = varseltid(k);
                hendt.push({ slag: 'brol', fra: k });
                break;
            }
            if (
                kn &&
                faarKnep &&
                !mal.bare &&
                (k.neste ?? 0) <= 0 &&
                naer >= sl!.naer[0] &&
                naer <= sl!.naer[1] * (k.stor && k.stor > 1.2 ? 1.2 : 1)
            ) {
                if (KASTERE.has(kn)) k.viker = VIKER.tid;
                k.neste = sl!.hvert * (0.85 + o.r() * 0.3) * ((k.ivrig ?? 0) > 0 ? 0.7 : 1);
                k.t = 'varsel';
                k.r = Math.atan2(mal.x - k.x, mal.z - k.z);
                k.slag = slagkode(kn, naer);
                k.tid = varseltid(k);
                hendt.push({ slag: 'varsel', fra: k });
                break;
            }
            if (kn && (k.viker ?? 0) > 0 && naer < VIKER.til && !mal.bare && hjemme < lengst) {
                k.viker! -= dt;
                mot(2 * k.x - mal.x, 2 * k.z - mal.z, a.fart * VIKER.fart);
                break;
            }
            if (naar && !venter) {
                k.t = 'varsel';
                k.slag = k.dyr === 'kjempe' ? Math.floor(o.r() * 2) : 0;
                k.tid = varseltid(k);
                k.r = Math.atan2(mal.x - k.x, mal.z - k.z);
                hendt.push({ slag: 'varsel', fra: k });
                break;
            }
            if (k.verv === 'kaster' && faarKnep && naer < STEINLANGT && !mal.bare) {
                k.t = 'varsel';
                k.r = Math.atan2(mal.x - k.x, mal.z - k.z);
                k.slag = STEIN + Math.round(naer * 4);
                k.tid = STEINTID;
                hendt.push({ slag: 'varsel', fra: k });
                break;
            }
            // Skyter du på dem fra langt hold, løper de i sikksakk, så fort de kan. De tunge bare går på.
            const skutt = !mal.bare && tung <= 2 && naer > SKUTT.fra && (k.svar ?? 0) > 0,
                sikksakk = (x: number, z: number) => {
                    const v = Math.sin(k.tid * SKUTT.takt + k.id * 2) * SKUTT.sving,
                        dx = x - k.x,
                        dz = z - k.z;
                    mot(
                        k.x + dx * Math.cos(v) + dz * Math.sin(v),
                        k.z + dz * Math.cos(v) - dx * Math.sin(v),
                        // Pilen i kroppen gjør den alt rask. De to skal ikke legges oppå hverandre.
                        (a.fart * SKUTT.fart) / (k.ivrig ? IVRIG.fart : 1)
                    );
                };
            if (venter) {
                const p = k.plass!,
                    her = Math.atan2(k.x - mal.x, k.z - mal.z),
                    // Aldri tvers gjennom deg, men rundt.
                    v = her + klem(vinkel(her, p.v), -0.55, 0.55),
                    q = { x: mal.x + Math.sin(v) * p.d, z: mal.z + Math.cos(v) * p.d };
                o.kolliderer(q, breddeAv(k));
                const l = Math.hypot(q.x - k.x, q.z - k.z);
                if (l > 0.35) {
                    if (skutt) sikksakk(q.x, q.z);
                    // Bakover går det sakte, så du når igjen den du går etter.
                    else
                        mot(
                            q.x,
                            q.z,
                            a.fart *
                                (naer < p.d - 0.6 ? (p.unna ? 0.95 : 0.35) : klem(l / 2.5, 0.3, 1))
                        );
                }
                if (naer < p.d + 4 && !skutt) serPaa = Math.atan2(mal.x - k.x, mal.z - k.z);
                break;
            }
            // Flere samtidig går ikke i kø, men sirkler rundt.
            const side = ((k.id * 37) % 7) / 7 - 0.5,
                b = naer > 5 ? side * 1.1 : side * 0.3,
                vx = mal.x - k.x,
                vz = mal.z - k.z;
            const sx = mal.x + vz * b * 0.5,
                sz = mal.z - vx * b * 0.5;
            // Er det vegg ved siden av deg, går den rett på. Ellers ble den stående midt i rommet.
            const p = o.veien?.(k.x, k.z, sx, sz, breddeAv(k));
            if (skutt && (!p || (p.x === sx && p.z === sz))) sikksakk(sx, sz);
            else if (!p || (p.x === sx && p.z === sz)) mot(sx, sz, a.fart);
            else mot(mal.x, mal.z, a.fart);
            break;
        }
        case 'varsel':
            if (blaaser(k)) {
                if (mal)
                    k.r += klem(vinkel(k.r, Math.atan2(mal.x - k.x, mal.z - k.z)), -5 * dt, 5 * dt);
                if (k.tid > 0) break;
                k.t = 'jag';
                k.slag = 0;
                hendt.push({ slag: 'horn', fra: k });
                break;
            }
            if (graver(k) && mal && k.tid > TVIST.grav.stopp && naer > 0.4) {
                k.r = Math.atan2(mal.x - k.x, mal.z - k.z);
                mot(mal.x, mal.z, TVIST.grav.fart);
            }
            if (mal && stormlop(k) && k.tid > STORM.laast)
                k.r += klem(vinkel(k.r, Math.atan2(mal.x - k.x, mal.z - k.z)), -4 * dt, 4 * dt);
            if (mal && !langt(k) && k.tid > varseltid(k) * 0.4)
                k.r += klem(vinkel(k.r, Math.atan2(mal.x - k.x, mal.z - k.z)), -3 * dt, 3 * dt);
            if (k.tid < SPRANGTID && SPRETTER.has(storslag(k)?.navn ?? 'stokk')) {
                // Han er i lufta. Ringen ligger stille mens han nærmer seg den.
                const igjen = (k.slag % KODE) / 4,
                    d = igjen * klem(dt / Math.max(k.tid + dt, dt), 0, 1),
                    p = { x: k.x + Math.sin(k.r) * d, z: k.z + Math.cos(k.r) * d };
                o.kolliderer(p, breddeAv(k));
                k.x = p.x;
                k.z = p.z;
                k.slag = KODE * Math.floor(k.slag / KODE) + klem((igjen - d) * 4, 0, 99);
            }
            if (k.tid <= 0) {
                k.t = 'slag';
                k.teller = -1;
                if (k.konge && k.slag === 2) {
                    k.tid = STUP.tid;
                    // Farten må være der med en gang, ellers ser det ut som om han står mot en vegg.
                    k.vx = Math.sin(k.r) * STUP.fart;
                    k.vz = Math.cos(k.r) * STUP.fart;
                    break;
                }
                if (stormlop(k)) {
                    k.tid = STORM.tid;
                    k.vx = Math.sin(k.r) * STORM.fart;
                    k.vz = Math.cos(k.r) * STORM.fart;
                    break;
                }
                k.tid = 0.22;
                if (storslag(k)?.navn === 'spok') {
                    // Gasten er borte der den sto, og kommer opp i ringen.
                    const p = steinmaal({ ...k, slag: STEIN + (k.slag % KODE) });
                    o.kolliderer(p, breddeAv(k));
                    k.x = p.x;
                    k.z = p.z;
                    k.slag -= k.slag % KODE;
                }
                if (!langt(k)) {
                    k.vx += Math.sin(k.r) * a.kast * 5;
                    k.vz += Math.cos(k.r) * a.kast * 5;
                }
            }
            break;
        case 'slag':
            if (stormlop(k)) {
                k.vx = Math.sin(k.r) * STORM.fart;
                k.vz = Math.cos(k.r) * STORM.fart;
                for (const m of o.mal)
                    if (
                        k.teller < 0 &&
                        !m.ute &&
                        !m.bare &&
                        Math.hypot(m.x - k.x, m.z - k.z) < breddeAv(k) + m.r + 0.35 &&
                        !o.sperret?.(k.x, k.z, m.x, m.z)
                    ) {
                        k.teller = 0;
                        const skade =
                            a.skade * STORM.hardt * skadeganger(k.styrke) * (sl?.skade ?? 1);
                        hendt.push({
                            slag: 'treff',
                            mal: m.id,
                            skade: Math.round(skade),
                            fra: k,
                            kast: 10,
                        });
                    }
                if (k.tid <= 0) {
                    k.t = 'pust';
                    k.tid = STORM.pust;
                    k.slag = 0;
                }
                break;
            }
            if (k.konge && k.slag === 2) {
                k.vx = Math.sin(k.r) * STUP.fart;
                k.vz = Math.cos(k.r) * STUP.fart;
                for (const m of o.mal)
                    if (
                        k.teller < 0 &&
                        !m.ute &&
                        !m.bare &&
                        Math.hypot(m.x - k.x, m.z - k.z) < a.r + m.r + 0.5
                    ) {
                        k.teller = 0;
                        hendt.push({
                            slag: 'treff',
                            mal: m.id,
                            skade: STUP.skade,
                            fra: k,
                            kast: 12,
                        });
                    }
                if (k.tid <= 0) {
                    k.t = 'pust';
                    k.tid = a.pust * 0.6;
                }
                break;
            }
            if (k.teller < 0 && k.tid < 0.14) {
                k.teller = 0;
                hendt.push({ slag: 'slam', fra: k });
                const fjernt = langt(k);
                if (storslag(k)?.navn === 'tromme') hendt.push({ slag: 'tromme', fra: k });
                for (const m of o.mal) {
                    if (m.ute || (m.bare && m.bare !== k.lag)) continue;
                    if (fjernt) {
                        if (treffesAv(k, m.x, m.z))
                            hendt.push({
                                slag: 'treff',
                                mal: m.id,
                                skade: Math.round(
                                    a.skade *
                                        skadeganger(k.styrke) *
                                        (sjef?.skade ?? sl?.skade ?? 1)
                                ),
                                fra: k,
                                kast: STORSLAG[storslag(k)?.navn ?? 'vev'].kast,
                            });
                        continue;
                    }
                    const d = Math.hypot(m.x - k.x, m.z - k.z);
                    // Kjempas andre slag er et tramp som treffer rundt hele kroppen.
                    const rundt = k.dyr === 'kjempe' && k.slag === 1;
                    if (
                        d < rekkeAv(k) * (rundt ? 0.95 : 1) + m.r &&
                        !o.sperret?.(k.x, k.z, m.x, m.z) &&
                        (rundt ||
                            d < 0.8 ||
                            Math.abs(vinkel(k.r, Math.atan2(m.x - k.x, m.z - k.z))) < a.vifte)
                    )
                        hendt.push({
                            slag: 'treff',
                            mal: m.id,
                            skade: k.konge
                                ? KONGESKADE
                                : Math.round(
                                      a.skade *
                                          skadeganger(k.styrke) *
                                          (sjef?.skade ?? sl?.skade ?? 1)
                                  ),
                            fra: k,
                            kast: tung > 2 ? 11 : 5,
                        });
                }
            }
            if (k.tid <= 0) {
                k.t = 'pust';
                k.tid = (sjef ? 1.5 : a.pust) * (sikter(k) ? 2 : 1) * (0.8 + o.r() * 0.4);
                k.slag = 0;
                // På is mister de store fotfestet når de slår.
                if (r && r.is > 0 && tung > 2 && k.taaler !== 'is')
                    velt(k, r.olje > 0 ? 4.5 : 3.2, hendt, 'sklir');
            }
            break;
        case 'pust':
            if (k.tid <= 0) k.t = 'jag';
            break;
        case 'let':
            // Går dit den sist så noen, og leter litt.
            if (seer) k.t = 'jag';
            else if (k.tid <= 0) k.t = 'hjem';
            else if (k.blind > 0) {
                const v = k.id + o.stoffer.aate.length + k.tid * 2.1;
                vilX = Math.sin(v);
                vilZ = Math.cos(v);
                vil = a.fart * 0.35;
            } else if (Math.hypot(k.mx - k.x, k.mz - k.z) > 1) mot(k.mx, k.mz, a.fart * 0.55);
            break;
        case 'hjem':
            if (hjemme < 1.5) {
                k.t = 'ro';
                k.liv = k.maks;
                k.lart = [];
                k.reist = 0;
                if (k.konge) k.hjelp = 0;
            } else if (seer && (naar || (!ute && hjemme < lengst * 0.7))) k.t = 'jag';
            else mot(k.hx, k.hz, a.fart * 0.8);
            break;
        case 'aate': {
            const q = o.stoffer.aate.find((v) => v.id === k.aate);
            if (!q || k.tid <= 0) {
                k.t = 'let';
                k.tid = 2;
                break;
            }
            const d = Math.hypot(q.x - k.x, q.z - k.z),
                vei = (k.aatevei ??= { d, t: 0 });
            if (d < vei.d - 0.25) {
                vei.d = d;
                vei.t = 0;
            } else if ((vei.t += dt) > 1.3 && d > breddeAv(k) + 0.7) {
                // En annen står i veien. Da gir den opp åta, og husker hvem den var sint på.
                k.lei = q.id;
                k.t = seer ? 'jag' : 'let';
                k.tid = 2;
                break;
            }
            if (d < breddeAv(k) + 0.7) {
                k.t = 'spis';
                k.tid = q.frossen ? 6 : 3.6;
                k.r = Math.atan2(q.x - k.x, q.z - k.z);
                hendt.push({ slag: 'spiser', fra: k });
            } else mot(q.x, q.z, a.fart * 0.75);
            break;
        }
        case 'spis': {
            const q = o.stoffer.aate.find((v) => v.id === k.aate);
            if (q) {
                q.igjen -= a.sult * dt;
                if (q.olje) k.olje = 12;
            }
            if (!q || k.tid <= 0) {
                k.t = 'let';
                k.tid = 2.5;
            }
            break;
        }
        case 'nede':
            if (k.tid > 0) break;
            k.t = seer ? 'jag' : 'let';
            if (k.haug) {
                k.haug = false;
                k.reist = (k.reist ?? 0) + 1;
                k.liv = Math.max(k.liv, Math.round(k.maks * HAUG.reist));
                k.t = 'pust';
                k.tid = 0.6;
                hendt.push({ slag: 'reiser', fra: k });
            }
            break;
    }
    if (k.brenner > 0 && tung <= 2 && ['jag', 'let', 'ro', 'aate'].includes(k.t)) {
        // Små dyr i brann løper i panikk.
        const v = k.id * 2.4 + k.brenner * 3.1;
        vilX = Math.sin(v);
        vilZ = Math.cos(v);
        vil = a.fart * 1.15;
    }
    if (sjef) vil *= sjef.fart;
    else if (sl) vil *= sl.fart;
    if (k.ivrig) vil *= IVRIG.fart;
    // Skjoldet er tungt.
    if (k.verv === 'skjold') vil *= 0.8;
    if (r && r.kald > 0 && k.taaler !== 'is') vil *= 0.45;
    if (vil > 0 && (k.unna ?? 0) > 0) {
        // Den sto fast i et hjørne. Nå går den på skrå rundt det.
        k.unna! -= dt;
        const v = Math.atan2(vilX, vilZ) + (k.side ?? 1) * 1.25;
        vilX = Math.sin(v);
        vilZ = Math.cos(v);
    }
    const glatt =
        r && r.is > 0 && k.taaler !== 'is' ? (r.olje > 0 ? 0.6 : 1.1) : r && r.olje > 0 ? 3 : 14;
    // Små dyr som løper på is, faller lett.
    if (r && r.is > 0 && tung <= 2 && vil > a.fart * 0.9 && o.r() < dt * 0.9)
        velt(k, 1.7, hendt, 'sklir');
    if ((k.glir ?? 0) > 0) k.glir! -= dt;
    const f = Math.min(1, dt * (o.utfor && (k.glir ?? 0) > 0 ? 0.8 : glatt));
    const iStorm = k.t === 'slag' && stormlop(k),
        stuper = iStorm || (k.t === 'slag' && k.konge && k.slag === 2);
    if (stuper) {
        // Farten er satt over. Ingenting bremser ham før veggen gjør det.
    } else if (k.t !== 'slag') {
        k.vx += (vilX * vil - k.vx) * f;
        k.vz += (vilZ * vil - k.vz) * f;
    } else {
        k.vx *= Math.exp(-5 * dt);
        k.vz *= Math.exp(-5 * dt);
    }
    const p = { x: k.x + k.vx * dt, z: k.z + k.vz * dt };
    if (a.tung <= 2 && o.utfor?.(p.x, p.z, k.vx, k.vz)) {
        // Over kanten og ned.
        k.x = p.x;
        k.z = p.z;
        k.t = 'dod';
        k.liv = k.tid = 0;
        hendt.push({ slag: 'dod', fra: k });
        return;
    }
    o.kolliderer(p, breddeAv(k));
    if (stuper && Math.hypot(p.x - k.x, p.z - k.z) < (iStorm ? STORM : STUP).fart * dt * 0.55) {
        // Rett i veggen. Nå er det din tur.
        k.t = 'nede';
        k.tid = (iStorm ? STORM : STUP).svimmel;
        k.vx = k.vz = 0;
        k.slag = 0;
        hendt.push({ slag: 'svimmel', fra: k });
    }
    if (vil > 0.3 && k.t !== 'slag') {
        const kom = Math.hypot(p.x - k.x, p.z - k.z) > Math.hypot(k.vx, k.vz) * dt * 0.35;
        k.treg = kom ? Math.max(0, (k.treg ?? 0) - dt * 2) : (k.treg ?? 0) + dt;
        if (k.treg > 0.6) {
            k.treg = 0;
            // Kommer den videre, holder den på samme side av huset. Står den i samme krok igjen, snur den.
            const q = k.fast,
                flyttet = q ? Math.hypot(p.x - q.x, p.z - q.z) : 99,
                n = flyttet < 14 ? q!.n + 1 : 0;
            k.fast = { x: p.x, z: p.z, n };
            k.unna = Math.min(3.2, 0.9 + n * 0.7);
            k.side ??= k.id % 2 ? 1 : -1;
            if (flyttet < 1.3) k.side = -k.side;
            // Den som bare rusler, finner et annet sted å gå.
            if (k.t === 'ro') k.tid = 0;
        }
    }
    k.x = p.x;
    k.z = p.z;
    k.fart = Math.hypot(k.vx, k.vz) / a.fart;
    if (serPaa !== null) k.r += vinkel(k.r, serPaa) * Math.min(1, dt * 8);
    else if (vil > 0.1 && k.t !== 'nede')
        k.r +=
            vinkel(k.r, Math.atan2(vilX, vilZ)) * Math.min(1, dt * (k.verv === 'skjold' ? 2.6 : 9));
};
/** Kryp skal ikke stå oppi hverandre. */
export const spre = (l: Kryp[]) => {
    for (let i = 0; i < l.length; i++)
        for (let j = i + 1; j < l.length; j++) {
            const a = l[i],
                b = l[j];
            if (a.t === 'dod' || b.t === 'dod') continue;
            const m = breddeAv(a) + breddeAv(b),
                dx = b.x - a.x,
                dz = b.z - a.z,
                d = Math.hypot(dx, dz);
            if (d >= m || d < 1e-4) continue;
            const s = ((m - d) / d) * 0.5,
                ta = tungAv(a),
                tb = tungAv(b),
                q = tb / (ta + tb);
            a.x -= dx * s * q;
            a.z -= dz * s * q;
            b.x += dx * s * (1 - q);
            b.z += dz * s * (1 - q);
        }
};
