// Reirene: hvem som bor hvor ute i landet, og når de kommer tilbake. Samme kode i spillet og på tjeneren.

import {
    BYRADIUS,
    DALGROTTA,
    LAND,
    STED,
    bakke,
    elvVed,
    hoyde,
    landsdel,
    vannflate,
    veiVed,
    type Land,
} from './kart';
import { funnIVeien } from './funn';
import { gardI, gardVed, type Gard } from './gardene';
import { nyttKryp, type Dyr, type Kryp } from './kryp';
import { rutetall } from './tall';

export const REIR = 92;
/** Hvor tett det er med reir, og hvem som bor der. */
// prettier-ignore
const BOR: Record<Land, { tett: number; hvem: [Dyr, number, number][]; styrke: number }> = {
    dal:   { tett: 0.32, hvem: [['ulv', 1, 2], ['tusse', 1, 2]], styrke: 1 },
    skog:  { tett: 0.42, hvem: [['edderkopp', 1, 3], ['ulv', 2, 3]], styrke: 1.5 },
    kyst:  { tett: 0.24, hvem: [['tusse', 2, 4], ['troll', 1, 1]], styrke: 1.7 },
    fjell: { tett: 0.42, hvem: [['troll', 1, 1], ['ulv', 2, 3]], styrke: 2 },
    ild:   { tett: 0.42, hvem: [['tusse', 3, 5], ['troll', 1, 2]], styrke: 3.3 },
    taake: { tett: 0.42, hvem: [['edderkopp', 2, 3], ['troll', 1, 1]], styrke: 2.7 },
};
export type Reir = {
    x: number;
    z: number;
    dyr: Dyr;
    n: number;
    styrke: number;
    id: string;
    land: Land;
    /** De har tatt en gård. Da er de spredt utover tunet, og den første er sjefen deres. */
    gard?: boolean;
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
                  styrke: g.styrke,
                  id: `${i},${j}`,
                  land: 'dal',
                  gard: true,
              }
            : null;
    const x = (i + 0.2 + rutetall(i, j, 21) * 0.6) * REIR,
        z = (j + 0.2 + rutetall(i, j, 22) * 0.6) * REIR,
        land = landsdel(x, z);
    if (!land) return null;
    const b = BOR[land as Land];
    if (!b || rutetall(i, j, 23) > b.tett * trykk) return null;
    if (Math.hypot(x, z) < BYRADIUS + 62 || Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z) < 50)
        return null;
    if (hoyde(x, z) < 2 || veiVed(x, z).d < 24 || elvVed(x, z).d < 14) return null;
    if (Math.hypot(hoyde(x + 4, z) - hoyde(x - 4, z), hoyde(x, z + 4) - hoyde(x, z - 4)) / 8 > 0.6)
        return null;
    if (STED.some((s) => s.i && Math.hypot(s.x - x, s.z - z) < 46) || gardVed(x, z, 60))
        return null;
    const rute = `${i},${j}`;
    if (!TORT.has(rute)) TORT.set(rute, tort(x, z) && !funnIVeien(x, z, 7));
    if (!TORT.get(rute)) return null;
    const [dyr, a, c] = b.hvem[rutetall(i, j, 24) < 0.6 ? 0 : 1];
    return {
        x,
        z,
        dyr,
        n: a + Math.floor(rutetall(i, j, 25) * (c - a + 1)),
        styrke: b.styrke,
        id: rute,
        land: land as Land,
    };
};

/** Hvilken vei leiren vender. Åpningen på hiet er foran. */
export const reirvend = (i: number, j: number) => ((i * 7 + j * 13) % 8) * 0.785;

/** De som bor i et reir, på plass. */
const fyll = (r: Reir, i: number, j: number): Kryp[] => {
    const ut: Kryp[] = [];
    for (let n = 0; n < r.n; n++) {
        // Ulvene ligger i en bue foran hiet, ikke inne i steinene. De andre sitter rundt.
        // På en gård går de fritt mellom husene.
        const hi = r.dyr === 'ulv' && !r.gard,
            sjef = r.gard && !n && r.dyr !== 'troll',
            a = hi ? reirvend(i, j) + (n - (r.n - 1) / 2) * 1.05 : (n / r.n) * 6.283,
            d = hi ? 3 : !r.gard ? 2.4 : sjef ? 1.5 : 7.5,
            k = nyttKryp(
                r.dyr,
                r.x + (hi ? Math.sin(a) : Math.cos(a)) * d,
                r.z + (hi ? Math.cos(a) : Math.sin(a)) * d,
                r.styrke * (sjef ? 2.2 : 1)
            );
        if (sjef) k.stor = 1.5;
        k.land = r.land;
        k.bo = r.id;
        ut.push(k);
    }
    return ut;
};
/** Ruta en gård ligger i. Det er også navnet på reiret der. */
export const gardrute = (g: Gard) => `${Math.floor(g.x / REIR)},${Math.floor(g.z / REIR)}`;
/** De som har tatt en gård. Er dere flere som kommer for å jage dem, er de flere også. */
export const lagGard = (g: Gard, folk = 1): Kryp[] => {
    const [i, j] = gardrute(g).split(',').map(Number),
        r = reirI(i, j)!,
        flere = (folk - 1) * (g.n > 3 ? 2 : 1);
    return fyll({ ...r, n: Math.round(Math.min(g.n * 2.5, g.n + flere)) }, i, j);
};

/** Fyller reirene nær eleven, tømmer dem langt unna, og husker hvem som er slått. */
export class Reirvakt {
    private levende = new Set<string>();
    /** Reir som er tømt, og når de er fulle igjen. */
    private tomt = new Map<string, number>();
    glem() {
        this.levende.clear();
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
                if (!this.er(id, naa) && !gardI(i, j, REIR)) this.tomt.set(id, naa + 200);
            }
    }
    steg(
        naa: number,
        folk: { x: number; z: number }[],
        liste: Kryp[],
        trykk: (x: number, z: number) => number,
        nye: (k: Kryp) => void,
        bort: (l: Kryp[]) => void
    ) {
        for (const p of folk) {
            const i0 = Math.floor(p.x / REIR),
                j0 = Math.floor(p.z / REIR);
            for (let j = j0 - 1; j <= j0 + 1; j++)
                for (let i = i0 - 1; i <= i0 + 1; i++) {
                    const id = `${i},${j}`;
                    if (this.er(id, naa)) continue;
                    const r = reirI(i, j, trykk(i * REIR, j * REIR));
                    if (!r || Math.hypot(r.x - p.x, r.z - p.z) > 95) continue;
                    for (const k of fyll(r, i, j)) nye(k);
                    this.levende.add(id);
                }
        }
        for (const id of this.levende) {
            const l = liste.filter((k) => k.bo === id);
            if (!l.length) {
                this.levende.delete(id);
                const [i, j] = id.split(',').map(Number);
                this.tomt.set(id, naa + (gardI(i, j, REIR) ? 1500 : 200));
            } else if (
                l.every((k) => folk.every((p) => Math.hypot(k.hx - p.x, k.hz - p.z) > 130))
            ) {
                bort(l);
                this.levende.delete(id);
            }
        }
    }
}

// prettier-ignore
const LEIR: Record<Land, { hvem: Dyr[]; hovding: Dyr; styrke: number; antall: number }> = {
    dal:   { hvem: ['ulv', 'ulv', 'tusse'], hovding: 'ulv', styrke: 1.1, antall: 7 },
    skog:  { hvem: ['edderkopp'], hovding: 'edderkopp', styrke: 1.5, antall: 7 },
    kyst:  { hvem: ['tusse', 'tusse', 'troll'], hovding: 'troll', styrke: 1.7, antall: 8 },
    fjell: { hvem: ['troll', 'ulv', 'ulv'], hovding: 'troll', styrke: 2, antall: 7 },
    ild:   { hvem: ['tusse', 'troll'], hovding: 'troll', styrke: 3.3, antall: 8 },
    taake: { hvem: ['edderkopp', 'troll'], hovding: 'troll', styrke: 2.7, antall: 8 },
};
export const leirstorrelse = (i: number) => LEIR[STED[i].land as Land].antall + 1;
/** Monstrene i en leir. `andel` er hvor mye av den som står igjen, 0-1. Høvdingen er den siste som faller. */
export const lagLeir = (i: number, andel: number): Kryp[] => {
    const p = STED[i],
        land = p.land as Land,
        L = LEIR[land],
        n = Math.max(1, Math.round(leirstorrelse(i) * andel)),
        ut: Kryp[] = [];
    for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.283 + 0.7,
            d = k ? 9 + (k % 3) * 4 : 3.4,
            troll = L.hovding === 'troll',
            q = nyttKryp(
                k ? L.hvem[k % L.hvem.length] : L.hovding,
                p.x + Math.sin(a) * d,
                p.z + Math.cos(a) * d,
                L.styrke * (k ? 1 : troll ? 1.7 : 3.4)
            );
        if (!k) q.stor = troll ? 1.35 : 1.75;
        q.land = land;
        q.bo = `L${i}`;
        ut.push(q);
    }
    return ut;
};
/** Det en leir er verdt for den som slår den. */
export const leirlonn = (i: number) => 40 + LAND[STED[i].land as Land].niva * 3;
