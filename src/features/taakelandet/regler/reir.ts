// Reirene: hvem som bor hvor ute i landet, og når de kommer tilbake. Samme kode i spillet og på tjeneren.

import {
    BYRADIUS,
    DALGROTTA,
    LEIRRADIUS,
    STED,
    bakke,
    elvVed,
    hoyde,
    landsdel,
    leirplass,
    vannflate,
    veiVed,
    type Land,
} from './kart';
import { vedNyby } from './nyby';
import {
    BAKHOLDTID,
    FOLGE,
    SLIPPER,
    bakholdene,
    fyllBakhold,
    vervIFlokk,
    type Bakhold,
} from './bakhold';
import { BASER, BASERADIUS } from './baser';
import { FESTNINGER, RINGTID, festningNaer, fyllRing, ringbo, type Festning } from './festninger';
import { funnIVeien } from './funn';
import { gardI, gardVed, type Gard } from './gardene';
import {
    LEDERNIVA,
    giSlekt,
    erLeder,
    gjorFlokkleder,
    gjorLeder,
    nyttKryp,
    styrkeFor,
    type Dyr,
    type Kryp,
} from './kryp';
import { slektIFlokk } from './slekter';
import { nivaVed } from './nivaer';
import { gruveVed } from './gruver';
import { REIR, antallI, fyllStor, storleirI, storleirNaer, LEIRTID } from './storleirer';
import { iAasoppdrag } from './aasfolk';
import { iElvoppdrag } from './elvfolk';
import { iHusoppdrag } from './husfolk';
import { iBokoppdrag } from './trollfolk';
import { iJobb } from './jobbene';
import { iSkogoppdrag } from './skogfolk';
import { rutetall } from './tall';
import { paaFeltet } from './tomter';
import { BORTE, FORAN, STREIFTID, SYNLIG, streifRundt, type Streif } from './streif';

export { REIR };
/** Hvor tett det er med reir, og hvem som bor der: slag, fra og til hvor mange, og hvor stor del av reirene. */
// prettier-ignore
const BOR: Record<Land, { tett: number; hvem: [Dyr, number, number, number][] }> = {
    dal:   { tett: 0.32, hvem: [['ulv', 3, 5, 0.42], ['gloso', 2, 3, 0.18], ['ork', 3, 4, 0.14], ['orm', 3, 4, 0.12], ['tusse', 3, 5, 0.14]] },
    skog:  { tett: 0.42, hvem: [['edderkopp', 3, 5, 0.42], ['ork', 3, 5, 0.24], ['ulv', 4, 6, 0.16], ['gast', 3, 4, 0.1], ['troll', 1, 1, 0.08]] },
    kyst:  { tett: 0.24, hvem: [['draug', 4, 6, 0.32], ['ork', 4, 6, 0.24], ['tusse', 4, 7, 0.12], ['orm', 3, 4, 0.1], ['troll', 1, 2, 0.22]] },
    fjell: { tett: 0.42, hvem: [['troll', 1, 2, 0.35], ['ork', 4, 6, 0.25], ['ulv', 4, 7, 0.2], ['stein', 2, 3, 0.2]] },
    ild:   { tett: 0.42, hvem: [['ork', 4, 6, 0.25], ['gloso', 3, 5, 0.2], ['tusse', 5, 7, 0.15], ['orm', 3, 4, 0.12], ['troll', 2, 3, 0.28]] },
    taake: { tett: 0.42, hvem: [['edderkopp', 4, 6, 0.28], ['gast', 3, 5, 0.22], ['draug', 4, 6, 0.18], ['ork', 4, 6, 0.12], ['troll', 1, 2, 0.2]] },
};
export type Reir = {
    x: number;
    z: number;
    dyr: Dyr;
    n: number;
    niva: number;
    id: string;
    land: Land;
    /** De har tatt en gård. Da er de spredt utover tunet, og den første er sjefen deres. */
    gard?: boolean;
    /** En stor leir med palisade, vakter og høvding (storleirer.ts). */
    stor?: boolean;
};
/** Er det tørt under hele leiren? Et tjern kan ligge midt i en slette. */
const tort = (x: number, z: number) => {
    for (const [a, b] of [
        [0, 0],
        [6, 0],
        [-6, 0],
        [0, 6],
        [0, -6],
    ])
        if (vannflate(x + a, z + b) > bakke(x + a, z + b) - 0.15) return false;
    return true;
};
const TORT = new Map<string, boolean>();
export const reirI = (i: number, j: number, trykk = 1): Reir | null => {
    const g = gardI(i, j, REIR);
    if (g)
        return trykk
            ? {
                  x: g.x,
                  z: g.z,
                  dyr: g.dyr,
                  n: g.n,
                  niva: g.niva,
                  id: `${i},${j}`,
                  land: 'dal',
                  gard: true,
              }
            : null;
    const s = storleirI(i, j);
    if (s)
        return {
            x: s.x,
            z: s.z,
            dyr: s.folk,
            n: antallI(s),
            niva: s.niva,
            id: `${i},${j}`,
            land: s.land,
            stor: true,
        };
    const x = (i + 0.2 + rutetall(i, j, 21) * 0.6) * REIR,
        z = (j + 0.2 + rutetall(i, j, 22) * 0.6) * REIR,
        land = landsdel(x, z);
    if (!land) return null;
    const b = BOR[land as Land];
    if (!b || rutetall(i, j, 23) > b.tett * trykk) return null;
    if (Math.hypot(x, z) < BYRADIUS + 62 || Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z) < 50)
        return null;
    if (vedNyby(x, z, 45)) return null;
    if (storleirNaer(x, z, 60) || festningNaer(x, z, 95) || gruveVed(x, z, 62)) return null;
    if (hoyde(x, z) < 2 || veiVed(x, z).d < 24 || elvVed(x, z).d < 14) return null;
    if (Math.hypot(hoyde(x + 4, z) - hoyde(x - 4, z), hoyde(x, z + 4) - hoyde(x, z - 4)) / 8 > 0.6)
        return null;
    if (
        STED.some((s) => s.i && iBaseland(s.i, x, z, 24)) ||
        iSkogoppdrag(x, z, 38) ||
        iAasoppdrag(x, z, 20) ||
        iElvoppdrag(x, z, 20) ||
        iHusoppdrag(x, z, 20) ||
        iBokoppdrag(x, z, 20) ||
        iJobb(x, z, 42) ||
        gardVed(x, z, 60) ||
        paaFeltet(x, z, 14)
    )
        return null;
    const rute = `${i},${j}`;
    if (!TORT.has(rute)) TORT.set(rute, tort(x, z) && !funnIVeien(x, z, 7));
    if (!TORT.get(rute)) return null;
    const niva = nivaVed(x, z);
    let u = rutetall(i, j, 24),
        [dyr, a, c] = b.hvem[b.hvem.length - 1];
    for (const h of b.hvem)
        if ((u -= h[3]) < 0) {
            [dyr, a, c] = h;
            break;
        }
    // Den som er helt ny, møter noe som er lettere å lese enn en som stormer.
    if (dyr === 'gloso' && niva < 3) dyr = 'tusse';
    // Orkene kommer først når du kan litt mer.
    if (dyr === 'ork' && niva < 7) dyr = 'ulv';
    if (dyr === 'orm' && niva < 2) dyr = 'ulv';
    return {
        x,
        z,
        dyr,
        // De aller første du møter, er bare to.
        n: niva < 3 ? 2 : a + Math.floor(rutetall(i, j, 25) * (c - a + 1)),
        niva,
        id: rute,
        land: land as Land,
    };
};

/** Hvilken vei leiren vender. Åpningen på hiet er foran. */
export const reirvend = (i: number, j: number) =>
    storleirI(i, j)?.vend ?? ((i * 7 + j * 13) % 8) * 0.785;

/** Hvem som gjør hva i en flokk: tusser med skjold og stein, og ulver med en leder. De svakeste er bare like. */
const ordne = (k: Kryp, nr: number, n: number, niva: number) => {
    if (k.dyr === 'tusse') k.verv = vervIFlokk(nr, n, niva);
    else if (k.dyr === 'ulv' && !nr && n > 2 && niva >= 4) gjorFlokkleder(k);
};
/** De som bor i et reir, på plass. */
const fyll = (r: Reir, i: number, j: number): Kryp[] => {
    if (r.stor) return fyllStor(storleirI(i, j)!);
    const ut: Kryp[] = [];
    for (let n = 0; n < r.n; n++) {
        // Ulvene ligger i en bue foran hiet, ikke inne i steinene. De andre sitter rundt.
        // På en gård går de fritt mellom husene.
        const hi = r.dyr === 'ulv' && !r.gard,
            sjef = r.gard && !n && r.dyr !== 'troll',
            a = hi
                ? reirvend(i, j) + (n - (r.n - 1) / 2) * Math.min(1.05, 2.8 / (r.n - 1))
                : (n / r.n) * 6.283,
            d = hi ? 3 + (n % 2) * (r.n > 3 ? 1.5 : 0) : !r.gard ? 2.4 : sjef ? 1.5 : 7.5,
            k = nyttKryp(
                r.dyr,
                r.x + (hi ? Math.sin(a) : Math.cos(a)) * d,
                r.z + (hi ? Math.cos(a) : Math.sin(a)) * d,
                styrkeFor(r.niva + (sjef ? 2 : 0))
            );
        if (!r.gard) giSlekt(k, slektIFlokk(r.dyr, r.land, r.niva, r.x, r.z, n));
        if (sjef) gjorLeder(k);
        else if (!r.gard) ordne(k, n, r.n, r.niva);
        // Draugene ligger i hauger mellom steinene til noen kommer.
        if (r.dyr === 'draug' || r.dyr === 'stein') Object.assign(k, { sover: true, t: 'nede' });
        k.land = r.land;
        k.bo = r.id;
        ut.push(k);
    }
    return ut;
};
const VAKEN = 0.7;
/** En smågruppe på plass, samlet om stedet sitt. */
const fyllStreif = (id: string, s: Streif): Kryp[] =>
    Array.from({ length: s.n }, (_, n) => {
        const a = (n / s.n) * 6.283 + s.x,
            d = s.n > 1 ? 2.2 : 0,
            k = nyttKryp(s.dyr, s.x + Math.cos(a) * d, s.z + Math.sin(a) * d, styrkeFor(s.niva));
        giSlekt(k, slektIFlokk(s.dyr, s.land, s.niva, s.x, s.z, n));
        // Steinfolket ligger som vanlige steiner til noen løper forbi.
        if (s.dyr === 'stein') Object.assign(k, { sover: true, t: 'nede' });
        k.land = s.land;
        k.bo = id;
        // De ser litt kortere enn de andre, så du velger selv om du går bort til dem eller forbi.
        k.vaken = VAKEN;
        return k;
    });
/** Ruta en gård ligger i. Det er også navnet på reiret der. */
export const gardrute = (g: Gard) => `${Math.floor(g.x / REIR)},${Math.floor(g.z / REIR)}`;
/** De som har tatt en gård. Er dere flere som kommer for å jage dem, er de flere også. */
export const lagGard = (g: Gard, folk = 1): Kryp[] => {
    const [i, j] = gardrute(g).split(',').map(Number),
        r = reirI(i, j)!,
        flere = (folk - 1) * (g.n > 3 ? 2 : 1);
    return fyll({ ...r, n: Math.round(Math.min(g.n * 2.5, g.n + flere)) }, i, j);
};

/* ---------- flokkene som går ---------- */
export type Vandring = {
    id: string;
    x: number;
    z: number;
    dyr: Dyr;
    n: number;
    niva: number;
    land: Land;
};
const RUNDE = 30,
    HJORNER = 8,
    /** Meter i sekundet når de rusler. */
    RUSLER = 1.9;
const VANDRER = new Map<string, Vandring | null>();
const STREIFER: Record<Land, Dyr> = {
    dal: 'ulv',
    skog: 'ulv',
    kyst: 'draug',
    fjell: 'ork',
    ild: 'ork',
    taake: 'gast',
};
const punktet = (v: { x: number; z: number }, n: number) => {
    const a = (n / HJORNER) * 6.283;
    return { x: v.x + Math.sin(a) * RUNDE, z: v.z + Math.cos(a) * RUNDE };
};
/** Flokken som går rundt i denne ruta, der det ikke bor noen fra før. */
export const flokkI = (i: number, j: number): Vandring | null => {
    const id = `P${i},${j}`;
    if (VANDRER.has(id)) return VANDRER.get(id)!;
    const lag = (): Vandring | null => {
        if (rutetall(i, j, 61) > 0.7) return null;
        const x = (i + 0.5) * REIR,
            z = (j + 0.5) * REIR,
            land = landsdel(x, z);
        if (!land || land === 'hav' || !BOR[land]) return null;
        if (Math.hypot(x, z) < BYRADIUS + 200 || Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z) < 90)
            return null;
        if (storleirNaer(x, z, 75) || festningNaer(x, z, 110) || gruveVed(x, z, 85)) return null;
        if (STED.some((s) => s.i && iBaseland(s.i, x, z, 45)) || gardVed(x, z, 90)) return null;
        if (paaFeltet(x, z, RUNDE)) return null;
        // De skal ikke rusle inn midt i en historie på Åsene eller ved Elva.
        if (
            iAasoppdrag(x, z, RUNDE + 15) ||
            iElvoppdrag(x, z, RUNDE + 15) ||
            iHusoppdrag(x, z, RUNDE + 15) ||
            iBokoppdrag(x, z, RUNDE + 15) ||
            iJobb(x, z, RUNDE + 15)
        )
            return null;
        for (let a = -1; a <= 1; a++)
            for (let b = -1; b <= 1; b++) {
                const r = reirI(i + a, j + b, 9);
                // De går gjerne forbi et reir, men ikke rett gjennom det.
                if (r && Math.abs(Math.hypot(r.x - x, r.z - z) - RUNDE) < 9) return null;
            }
        // Hele runden må være tørr og grei å gå, og ikke krysse veien.
        let for_ = hoyde(punktet({ x, z }, HJORNER - 1).x, punktet({ x, z }, HJORNER - 1).z);
        for (let n = 0; n < HJORNER; n++) {
            const p = punktet({ x, z }, n),
                h = hoyde(p.x, p.z);
            if (h < 2 || Math.abs(h - for_) > 9 || veiVed(p.x, p.z).d < 18) return null;
            if (vannflate(p.x, p.z) > bakke(p.x, p.z) - 0.15 || funnIVeien(p.x, p.z, 4))
                return null;
            for_ = h;
        }
        const niva = nivaVed(x, z);
        return {
            id,
            x,
            z,
            dyr: STREIFER[land],
            n: niva < 3 ? 2 : 3 + Math.floor(rutetall(i, j, 62) * 2),
            niva,
            land,
        };
    };
    const v = lag();
    VANDRER.set(id, v);
    return v;
};
/** Hvor flokken er på runden sin når klokka er `naa`. */
const vandret = (v: Vandring, naa: number, nr: number) => {
    const bit = (2 * RUNDE * Math.sin(Math.PI / HJORNER)) / RUSLER,
        t = naa / bit + rutetall(Math.round(v.x), Math.round(v.z), 63) * HJORNER,
        a = punktet(v, Math.floor(t)),
        b = punktet(v, Math.floor(t) + 1),
        u = t - Math.floor(t),
        s = (nr - (v.n - 1) / 2) * 1.7;
    return { x: a.x + (b.x - a.x) * u + s, z: a.z + (b.z - a.z) * u + (nr % 2) * 1.6 };
};

/** Hvor lenge det er tomt etter at den siste er slått. */
const pause = (id: string, i: number, j: number) =>
    id[0] === 'S'
        ? STREIFTID
        : id[0] === 'F'
          ? RINGTID
          : id[0] === 'B'
            ? BAKHOLDTID
            : id[0] === 'P'
              ? 200
              : gardI(i, j, REIR)
                ? 1500
                : storleirI(i, j)
                  ? LEIRTID
                  : 200;
/** Fyller reirene nær eleven, tømmer dem langt unna, og husker hvem som er slått. */
export class Reirvakt {
    private levende = new Set<string>();
    /** Reir som er tømt, og når de er fulle igjen. */
    private tomt = new Map<string, number>();
    /** Når ulvene i et bakhold begynte å følge etter noen. */
    private folger = new Map<string, number>();
    /** Klokka, som sier hvor bakholdene er nå. */
    private klokke: () => number;
    constructor(klokke: () => number = Date.now) {
        this.klokke = klokke;
    }
    glem() {
        this.levende.clear();
        this.folger.clear();
    }
    er(bo: string, naa: number) {
        return this.levende.has(bo) || (this.tomt.get(bo) ?? 0) > naa;
    }
    /** Er reiret tømt akkurat nå? */
    tom(bo: string, naa: number) {
        return !this.levende.has(bo) && (this.tomt.get(bo) ?? 0) > naa;
    }
    /** Noen andre har passet på disse til nå. */
    overta(bo: string) {
        this.levende.add(bo);
        this.tomt.delete(bo);
    }
    /** Reirene her som ingen bor i akkurat nå, er tømt av noen, og fylles ikke med det samme. Gårdene gjelder
     * det ikke for: der er det `gjort` hos hver elev som sier om de er jaget. */
    ro(naa: number, x: number, z: number) {
        const i0 = Math.floor(x / REIR),
            j0 = Math.floor(z / REIR);
        for (let j = j0 - 1; j <= j0 + 1; j++)
            for (let i = i0 - 1; i <= i0 + 1; i++) {
                const id = `${i},${j}`;
                const s = storleirI(i, j);
                // En stor leir langt unna er bare ikke fylt ennå.
                if (s && Math.hypot(s.x - x, s.z - z) > 95) continue;
                if (!this.er(id, naa) && !gardI(i, j, REIR))
                    this.tomt.set(id, naa + pause(id, i, j));
                if (!this.er(`P${id}`, naa)) this.tomt.set(`P${id}`, naa + 200);
            }
        for (const { id } of streifRundt(x, z, SYNLIG))
            if (!this.er(id, naa)) this.tomt.set(id, naa + STREIFTID);
        // Edderkoppene viser seg ikke før du er rett under dem.
        for (const b of bakholdene(this.klokke()))
            if (
                Math.hypot(b.x - x, b.z - z) < (b.slag === 'spinn' ? SLIPPER : 90) &&
                !this.er(b.id, naa)
            )
                this.tomt.set(b.id, naa + BAKHOLDTID);
        // Ringene de som kom hit alt har tatt.
        const f = festningNaer(x, z, 95);
        for (let n = 0; f && n < f.deler.length; n++)
            if (!this.er(ringbo(f, n), naa)) this.tomt.set(ringbo(f, n), naa + RINGTID);
    }
    private vandrere(
        naa: number,
        p: { x: number; z: number },
        i: number,
        j: number,
        nye: (k: Kryp) => void
    ) {
        if (this.er(`P${i},${j}`, naa)) return;
        const v = flokkI(i, j);
        if (!v) return;
        const s = vandret(v, naa, 0),
            d = Math.hypot(s.x - p.x, s.z - p.z);
        // De skal komme gående, ikke dukke opp foran deg.
        if (d > 95 || d < 40) return;
        for (let nr = 0; nr < v.n; nr++) {
            const h = vandret(v, naa, nr),
                k = nyttKryp(v.dyr, h.x, h.z, styrkeFor(v.niva));
            giSlekt(k, slektIFlokk(v.dyr, v.land, v.niva, v.x, v.z, nr));
            ordne(k, nr, v.n, v.niva);
            k.land = v.land;
            k.bo = v.id;
            nye(k);
        }
        this.levende.add(v.id);
    }
    /** De små gruppene rundt eleven. */
    private streif(
        naa: number,
        folk: { x: number; z: number }[],
        trykk: (x: number, z: number) => number,
        nye: (k: Kryp) => void
    ) {
        for (const p of folk)
            for (const { id, s } of streifRundt(p.x, p.z, SYNLIG)) {
                // Ingen dukker opp rett foran noen, og de kommer ikke på en gård du har ryddet.
                if (this.er(id, naa) || !trykk(s.x, s.z)) continue;
                if (folk.some((q) => Math.hypot(s.x - q.x, s.z - q.z) < FORAN)) continue;
                for (const k of fyllStreif(id, s)) nye(k);
                this.levende.add(id);
            }
    }
    /** Bakholdene langs veien, for dem som er klare for det. */
    private bakhold<P extends { x: number; z: number }>(
        naa: number,
        folk: P[],
        klar: (p: P, b: Bakhold) => boolean,
        nye: (k: Kryp) => void
    ) {
        for (const b of bakholdene(this.klokke())) {
            const p = folk.find(
                (q) => Math.hypot(b.x - q.x, b.z - q.z) < (b.slag === 'spinn' ? SLIPPER : 90)
            );
            if (!p || this.er(b.id, naa)) continue;
            // Kommer en som er ny, sammen med de andre, er det fred for alle.
            const her = folk.filter((q) => Math.hypot(b.x - q.x, b.z - q.z) < 110);
            // Bare edderkoppene får dukke opp rett foran deg. De andre skal stå der når du kommer.
            if (b.slag !== 'spinn' && her.some((q) => Math.hypot(b.x - q.x, b.z - q.z) < 38))
                continue;
            if (!her.every((q) => klar(q, b))) continue;
            for (const k of fyllBakhold(b, p, her.length)) nye(k);
            this.levende.add(b.id);
        }
    }
    /** Ulvene løper langs med deg inne mellom trærne, og kommer nærmere til slutt. */
    private folge(id: string, l: Kryp[], naa: number, folk: { x: number; z: number }[]) {
        const rolige = l.filter((k) => k.t === 'ro' && k.dyr === 'ulv');
        if (!rolige.length || rolige.length < l.length) return;
        const k0 = l[0],
            p = folk.reduce((a, b) =>
                Math.hypot(a.x - k0.x, a.z - k0.z) < Math.hypot(b.x - k0.x, b.z - k0.z) ? a : b
            ),
            dx = k0.x - p.x,
            dz = k0.z - p.z,
            d = Math.hypot(dx, dz) || 1;
        if (d > 46) {
            // Du kom deg unna, eller er ikke framme ennå.
            for (const k of l) k.vei = null;
            this.folger.delete(id);
            return;
        }
        if (!this.folger.has(id)) this.folger.set(id, naa);
        const angrep = naa - this.folger.get(id)! > FOLGE.tid,
            ut = angrep ? FOLGE.naer : FOLGE.ute;
        l.forEach((k, nr) => {
            const s = (nr - (l.length - 1) / 2) * 2;
            k.hx = p.x + (dx / d) * ut - (dz / d) * s;
            k.hz = p.z + (dz / d) * ut + (dx / d) * s;
            k.vei = { x: k.hx, z: k.hz, fart: 1 };
            if (angrep) k.vaken = 1;
        });
    }
    steg<P extends { x: number; z: number }>(
        naa: number,
        folk: P[],
        liste: Kryp[],
        trykk: (x: number, z: number) => number,
        nye: (k: Kryp) => void,
        bort: (l: Kryp[]) => void,
        /** Har alle her tatt festningen i dag? Da står den tom til i morgen. */
        tatt: (f: Festning) => boolean = () => false,
        /** Kan denne eleven møte et bakhold nå? Den som er helt ny, eller midt i en historie, får gå i fred. */
        klar: (p: P, b: Bakhold) => boolean = () => false
    ) {
        this.bakhold(naa, folk, klar, nye);
        this.streif(naa, folk, trykk, nye);
        for (const f of FESTNINGER) {
            if (!folk.some((p) => Math.hypot(f.x - p.x, f.z - p.z) < 95)) continue;
            const ferdig = tatt(f);
            for (let n = 0; n < f.deler.length; n++) {
                const bo = ringbo(f, n);
                // En ring du har tatt, er tom så lenge du er her.
                if (this.tom(bo, naa) && !this.tom(ringbo(f, 2), naa))
                    this.tomt.set(bo, naa + RINGTID);
                if (ferdig || this.er(bo, naa)) continue;
                for (const k of fyllRing(f, n)) nye(k);
                this.levende.add(bo);
            }
        }
        for (const p of folk) {
            const i0 = Math.floor(p.x / REIR),
                j0 = Math.floor(p.z / REIR);
            for (let j = j0 - 1; j <= j0 + 1; j++)
                for (let i = i0 - 1; i <= i0 + 1; i++) {
                    const id = `${i},${j}`;
                    this.vandrere(naa, p, i, j, nye);
                    if (this.er(id, naa)) continue;
                    const r = reirI(i, j, trykk(i * REIR, j * REIR));
                    if (!r || Math.hypot(r.x - p.x, r.z - p.z) > 95) continue;
                    for (const k of fyll(r, i, j)) nye(k);
                    this.levende.add(id);
                }
        }
        // Sortert på reir én gang, for med en hel klasse er det mange av begge deler.
        const bor = new Map<string, Kryp[]>();
        for (const k of liste) {
            if (!k.bo) continue;
            const b = bor.get(k.bo);
            if (b) b.push(k);
            else bor.set(k.bo, [k]);
        }
        for (const id of this.levende) {
            const l = bor.get(id) ?? [];
            if (id[0] === 'B') this.folge(id, l, naa, folk);
            if (id[0] === 'P') {
                const [i, j] = id.slice(1).split(',').map(Number),
                    v = flokkI(i, j);
                // Hjemmet deres flytter seg langs runden, så de går videre også etter en jakt.
                if (v)
                    l.forEach((k, nr) => {
                        const h = vandret(v, naa, nr);
                        k.hx = h.x;
                        k.hz = h.z;
                        k.vei = { ...h, fart: Math.hypot(h.x - k.x, h.z - k.z) > 4 ? 0.6 : 0.3 };
                    });
            }
            if (!l.length) {
                this.levende.delete(id);
                const [i, j] = id.split(',').map(Number);
                this.tomt.set(id, naa + pause(id, i, j));
            } else if (
                l.every((k) =>
                    folk.every(
                        (p) => Math.hypot(k.hx - p.x, k.hz - p.z) > (id[0] === 'S' ? BORTE : 130)
                    )
                )
            ) {
                bort(l);
                this.levende.delete(id);
                // Er høvdingen slått, kommer ikke en ny med det samme, selv om du går fra resten.
                const [i, j] = id.split(',').map(Number);
                if (id[0] === 'F' || id[0] === 'B' || id[0] === 'S') continue;
                if (id[0] !== 'P' && storleirI(i, j) && !l.some(erLeder))
                    this.tomt.set(id, naa + LEIRTID);
            }
        }
    }
}

// prettier-ignore
const LEIR: Record<Land, { hvem: Dyr[]; hovding: Dyr; antall: number }> = {
    dal:   { hvem: ['ulv', 'gloso', 'tusse'], hovding: 'ulv', antall: 7 },
    skog:  { hvem: ['edderkopp', 'ork', 'edderkopp'], hovding: 'edderkopp', antall: 7 },
    kyst:  { hvem: ['draug', 'ork', 'troll'], hovding: 'troll', antall: 8 },
    fjell: { hvem: ['troll', 'ork', 'ulv'], hovding: 'troll', antall: 7 },
    ild:   { hvem: ['gloso', 'troll', 'ork'], hovding: 'troll', antall: 8 },
    taake: { hvem: ['gast', 'edderkopp', 'troll'], hovding: 'troll', antall: 8 },
};
/** Er dette for nær basen eller leirplassen ved sted `i`? Der skal det ikke bo noen fra før. */
const iBaseland = (i: number, x: number, z: number, kant: number) => {
    const s = STED[i],
        l = leirplass(i);
    return (
        Math.hypot(s.x - x, s.z - z) < BASERADIUS + kant ||
        Math.hypot(l.x - x, l.z - z) < LEIRRADIUS + kant
    );
};
export const leirstorrelse = (i: number) => LEIR[STED[i].land as Land].antall + 1;
/** Monstrene i en leir. `andel` er hvor mye av den som står igjen, 0-1. Høvdingen er den siste som faller. */
export const lagLeir = (i: number, andel: number): Kryp[] => {
    const p = leirplass(i),
        land = STED[i].land as Land,
        L = LEIR[land],
        // Leiren er det første du tar deg av på et nytt sted.
        niva = BASER[i].fra + 1,
        n = Math.max(1, Math.round(leirstorrelse(i) * andel)),
        ut: Kryp[] = [];
    for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.283 + 0.7,
            d = k ? 9 + (k % 3) * 4 : 3.4,
            q = nyttKryp(
                k ? L.hvem[k % L.hvem.length] : L.hovding,
                p.x + Math.sin(a) * d,
                p.z + Math.cos(a) * d,
                styrkeFor(niva + (k ? 0 : LEDERNIVA))
            );
        giSlekt(q, slektIFlokk(q.dyr, land, niva, p.x, p.z, k));
        if (!k) gjorLeder(q);
        q.land = land;
        q.bo = `L${i}`;
        ut.push(q);
    }
    return ut;
};
/** Det en leir er verdt for den som slår den. */
export const leirlonn = (i: number) => 40 + BASER[i].fra * 3;
