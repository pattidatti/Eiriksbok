// Prøvene der mesteren er ute i landet og trenger deg. Hver jobb er en rekke skritt, og tallet i `sp.gjort` er hvor
// mange av dem du har tatt. Her står hva som skal gjøres, hvem som er der, hva som står der og hva de sier.
// Rene regler uten grafikk. Hvordan det ser ut og virker, står i hendelser/jobb.ts, og modellene i scene/jobbdeler.ts.
//
// En ny jobb er en ny rad i `JOBBER`, og et krav med `jobben(id)` i prover.ts. Kampene står i jobbkamper.ts.

import type { P } from './fortelling';
import { JOBBER } from './jobbene';
import type { Replikk } from './krims';
import type { Mester, Prove } from './prover';
import type { Spiller } from './spiller';
import {
    OPPSKRIFTER,
    SEKKENE,
    antall,
    type Benk,
    type Ferdighet,
    type Tingen,
    type Utstyr,
    grad,
} from './ting';

/** Det du må lage: en ting, eller et plagg eller redskap og trinnet det skal ha. */
export type Lages = Tingen | [keyof Utstyr, number];
type Felles = {
    /** Det du skal gjøre, med høyst ti ord, og hvordan. */
    skal: string;
    raad?: string;
    ikon?: string;
    /** Det de sier når skrittet begynner. «deg» er det du selv tenker. */
    si?: readonly Replikk[];
    /** Det de roper om igjen mens du holder på. */
    rop?: readonly Replikk[];
};
/** Noe du må få til i kampen, og det mesteren gir deg hvis du har gått tom. */
export type Krevet = { teller: string; n: number; gir?: readonly Tingen[]; tips: string };
export type Steg = Felles &
    (
        | { slag: 'moet'; hvem: string; r?: number }
        | {
              slag: 'kamp';
              kort: string;
              p: P;
              /** Så nær må du være før den begynner. */
              r: number;
              /** De som slåss sammen med deg. */
              med?: readonly string[];
              krever?: Krevet;
              /** Det de mister når de er slått. */
              faa?: readonly [Tingen, number][];
              /** Du skal passe på noe. Det heter dette i streken øverst, og `tapt` ropes når det faller. */
              vern?: string;
              tapt?: string;
              /** Det den største heter. Den får en egen strek øverst. */
              sjef?: string;
          }
        | { slag: 'hent'; ting: Tingen; n: number; p?: P }
        | { slag: 'lag'; hva: Lages; n?: number }
        | {
              slag: 'gjor';
              p: readonly (P & { y?: number })[];
              r?: number;
              knapp: string;
              /** Sekunder på hvert sted, og hva figuren gjør så lenge. */
              tid: number;
              figur: 'smi' | 'snekre' | 'fyre' | 'rore' | 'baere';
              bruk?: readonly [Tingen, number][];
              faa?: readonly [Tingen, number][];
              ov?: [Ferdighet, number];
              /** Redskapet du må ha. Et bedre redskap gjør det fortere. */
              med?: ['oks' | 'hakke', number];
              /** Det smeller, og steinen blir borte. */
              smell?: true;
          }
        | { slag: 'opp'; p: P; y: number; r: number }
        /** Noen går en vei, og du går sammen med dem. */
        | { slag: 'folg'; hvem: string; vei: readonly P[]; fart?: number }
        /** Kundene sier hva de trenger, og du finner fram det rette av varene på vogna. */
        | { slag: 'selg'; kunder: readonly Kunde[]; varer: readonly Vare[] }
    );
/** `sier` er en gåte: hen sier hva som er galt, og aldri hva tingen heter. */
export type Kunde = { hvem: string; vil: Tingen; sier: string; takk: string };
export type Vare = { ting: Tingen; m: string; p: P & { y?: number } };
/** Noen som er der. `sted` er hvor de er fra hvert skritt: [fra skritt, sted]. */
export type Jobbfolk = {
    /** Rollen i byen, eller navnet på en som bare finnes her. */
    rolle?: Mester;
    navn?: string;
    gjor?: string;
    klaer?: {
        kjole: string;
        bukse: string;
        hud: string;
        haar: string;
        hode: string;
        ansikt?: number;
    };
    sted: readonly (readonly [fra: number, p: (P & { y?: number }) | null | 'deg'])[];
    /** Det de gjør når ingen snakker, fra et skritt til et annet. */
    figur?: readonly (readonly [
        fra: number,
        til: number,
        hva: 'vinke' | 'sitte' | 'hamre' | 'prate',
    ])[];
    mot?: P;
    holder?: 'sverd' | 'oks' | 'hakke' | 'hammer';
};
/** Noe som står der. Uten `fra` og `til` står det så lenge jobben varer. */
export type Jobbting = {
    m: string;
    p: P;
    r?: number;
    y?: number;
    s?: number;
    fra?: number;
    til?: number;
    /** Så langt ut støter du borti det. */
    hinder?: number;
    /** Det kan klatres i, og du kan stå oppå. Høyden i meter. `hinder` er hvor bredt det er. */
    hoyde?: number;
    /** Halve lengden når det er avlangt. Da er `hinder` halve bredden. */
    lang?: number;
    /** Det ruller etter denne personen. */
    folger?: string;
    /** Det du har satt opp, blir stående for alltid. */
    blir?: true;
    /** Borte når du har gjort jobben på dette stedet i skrittet `fra`-`til` handler om: nummeret i `p`. */
    bit?: [steg: number, nr: number];
    /** Kommer når du har gjort jobben på dette stedet. Du har bygd det. */
    bygd?: [steg: number, nr: number];
};
/** Her finner du det du trenger. Det vokser fram igjen etter en stund. */
export type Kilde = {
    ting: Tingen;
    n: number;
    p: readonly (P & { y?: number })[];
    m: string;
    knapp: string;
    lyd: 'plukk' | 'stein' | 'hugg';
    ov?: [Ferdighet, number];
    fra?: number;
};
export type Jobb = {
    id: string;
    mester: Mester;
    /** Midten av alt sammen, og plassen som må være ledig rundt. */
    sted: P;
    rydd: readonly (readonly [P, number])[];
    /** Høydene måles herfra når alt står på samme berg. */
    fot?: P;
    /** Det som står på pila før du har møtt mesteren. */
    lokk: string;
    /** Mesteren står i byen til du har snakket med hen der. */
    fraByen?: true;
    /** Denne prøven er også bestått når jobben er gjort. */
    ogsaa?: string;
    steg: readonly Steg[];
    folk: Record<string, Jobbfolk>;
    ting: readonly Jobbting[];
    kilder?: readonly Kilde[];
    benker?: readonly {
        benk: Benk;
        p: P & { y?: number };
        r: number;
        fra?: number;
        til?: number;
    }[];
    baal?: readonly (P & {
        h: number;
        s: number;
        fra?: number;
        til?: number;
        farge?: [string, string];
    })[];
    /** Der du våkner hvis du faller. */
    vaakner?: P;
    /** Fargen på bakken folk har tråkket ned. `null` der det ikke er jord, som på isen. */
    jord?: string | null;
};

/**
 * Det mesteren hjelper deg med akkurat nå. Står dere midt i noe som haster, skal du ikke måtte øve først, så disse
 * oppskriftene klarer du uansett nivå. Fylles av `Jobber` i hendelser/jobb.ts.
 */
export const HJELPES = new Set<string>();
export const jobben = (id: string) => JOBBER.find((j) => j.id === id);
type Eier = Pick<Spiller, 'gjort'>;
export const nokkel = (id: string) => `jobb:${id}`;
/** Hvor langt du er kommet. En gammel lagring kan ha et tall som er for stort. */
export const trinnet = (s: Eier, j: Jobb) => Math.min(j.steg.length, s.gjort[nokkel(j.id)] ?? 0);
export const ferdig = (s: Eier, j: Jobb) => trinnet(s, j) >= j.steg.length;
/** Har du det du skulle lage? */
export const harLaget = (s: Spiller, hva: Lages, n = 1) =>
    Array.isArray(hva)
        ? grad(s.utstyr[hva[0]]) >= hva[1] ||
          (hva[0] === 'sekk' && s.sekk.length >= SEKKENE[hva[1]].plasser)
        : antall(s.sekk, hva) >= n;
export const oppskriften = (hva: Lages) =>
    OPPSKRIFTER.find((o) =>
        Array.isArray(hva)
            ? 'utstyr' in o.ut
                ? o.ut.utstyr === hva[0] && o.ut.trinn === hva[1]
                : 'sekk' in o.ut && hva[0] === 'sekk' && o.ut.sekk === hva[1]
            : 'ting' in o.ut && o.ut.ting === hva
    );
/** Det du skal gjøre nå, slik det står under målet. */
export const raadet = (s: Spiller, id: string) => {
    const j = jobben(id);
    if (!j) return '';
    const q = j.steg[trinnet(s, j)];
    if (!q) return '';
    if (q.slag === 'moet') return j.lokk;
    if (q.slag === 'hent') return `${q.skal} (${Math.min(q.n, antall(s.sekk, q.ting))} av ${q.n})`;
    return q.skal;
};
/** Jobben en prøve hører til, også når to prøver gjøres på én tur. */
export const jobbFor = (p: Pick<Prove, 'id'>) =>
    JOBBER.find((j) => j.id === p.id || j.ogsaa === p.id);
export { JOBBER };
