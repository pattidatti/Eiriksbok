// Hvem som bor hvor ute i verden, og hva som skjer når de slår, faller og dør.

import {
    BYRADIUS,
    DALGROTTA,
    STED,
    elvVed,
    hoyde,
    landsdel,
    veiVed,
    type Land,
} from './regler/kart';
import {
    ARTER,
    nyttKryp,
    spre,
    stegKryp,
    type Dyr,
    type Kryp,
    type Mal,
    type Treff,
} from './regler/kryp';
import { gjor } from './regler/spiller';
import { klem, lagTilfeldig, rutetall } from './regler/tall';
import { lyd } from './lyd';
import type { Syn } from './scene/monstre';
import type { Spill } from './spill';

const REIR = 92,
    R = lagTilfeldig(17);
/** Hvor tett det er med reir, og hvem som bor der. */
// prettier-ignore
const BOR: Record<Land, { tett: number; hvem: [Dyr, number, number][]; styrke: number }> = {
    dal:   { tett: 0.2, hvem: [['ulv', 1, 2], ['tusse', 1, 2]], styrke: 1 },
    skog:  { tett: 0.42, hvem: [['edderkopp', 1, 3], ['ulv', 2, 3]], styrke: 1.5 },
    kyst:  { tett: 0.24, hvem: [['tusse', 2, 4], ['troll', 1, 1]], styrke: 1.7 },
    fjell: { tett: 0.42, hvem: [['troll', 1, 1], ['ulv', 2, 3]], styrke: 2 },
    ild:   { tett: 0.42, hvem: [['tusse', 3, 5], ['troll', 1, 2]], styrke: 2.7 },
    taake: { tett: 0.42, hvem: [['edderkopp', 2, 3], ['troll', 1, 1]], styrke: 2.2 },
};
/** Hvert land har sin egen farge på monstrene. */
export const TONE: Partial<Record<Land, [number, number, number]>> = {
    kyst: [0.55, 1.05, 1.15],
    fjell: [0.92, 0.98, 1.12],
    ild: [1.45, 0.62, 0.45],
    taake: [0.55, 0.45, 0.95],
};
export type Reir = {
    x: number;
    z: number;
    dyr: Dyr;
    n: number;
    styrke: number;
    id: string;
    tone?: [number, number, number];
};
export const reirI = (i: number, j: number, trykk = 1): Reir | null => {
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
    if (STED.some((s) => s.i && Math.hypot(s.x - x, s.z - z) < 46)) return null;
    const [dyr, a, c] = b.hvem[rutetall(i, j, 24) < 0.6 ? 0 : 1];
    return {
        x,
        z,
        dyr,
        n: a + Math.floor(rutetall(i, j, 25) * (c - a + 1)),
        styrke: b.styrke,
        id: `${i},${j}`,
        tone: TONE[land as Land],
    };
};

export class Fiender {
    liste: Kryp[] = [];
    readonly syn = new Map<number, Syn>();
    private s: Spill;
    private levende = new Map<string, Kryp[]>();
    /** Reir eleven har tømt, og når de er fulle igjen. */
    private tomt = new Map<string, number>();
    private vent = 0;
    fare = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    legg(k: Kryp) {
        this.liste.push(k);
        this.syn.set(k.id, { y: this.s.gulv(k.x, k.z), fase: R() * 6, vis: 0, helling: 0 });
        return k;
    }
    tom() {
        this.liste = [];
        this.syn.clear();
        this.levende.clear();
    }
    fjern(l: Kryp[]) {
        this.liste = this.liste.filter((k) => !l.includes(k));
        for (const k of l) this.syn.delete(k.id);
    }
    /** Fyller reirene nær eleven og tømmer dem langt unna. */
    private reirene() {
        const { jeg, naa } = this.s,
            i0 = Math.floor(jeg.x / REIR),
            j0 = Math.floor(jeg.z / REIR);
        for (let j = j0 - 1; j <= j0 + 1; j++)
            for (let i = i0 - 1; i <= i0 + 1; i++) {
                const id = `${i},${j}`;
                if (this.levende.has(id) || (this.tomt.get(id) ?? 0) > naa) continue;
                const r = reirI(i, j, this.s.trykkVed(i * REIR, j * REIR));
                if (!r || Math.hypot(r.x - jeg.x, r.z - jeg.z) > 95) continue;
                const l: Kryp[] = [];
                for (let n = 0; n < r.n; n++) {
                    const a = (n / r.n) * 6.283;
                    const k = nyttKryp(
                        r.dyr,
                        r.x + Math.cos(a) * 2.4,
                        r.z + Math.sin(a) * 2.4,
                        r.styrke
                    );
                    k.tone = r.tone;
                    l.push(this.legg(k));
                }
                this.levende.set(id, l);
            }
        for (const [id, l] of this.levende) {
            if (l.every((k) => !this.liste.includes(k))) {
                this.levende.delete(id);
                this.tomt.set(id, naa + 200);
            } else if (l.every((k) => Math.hypot(k.hx - jeg.x, k.hz - jeg.z) > 130)) {
                this.liste = this.liste.filter((k) => !l.includes(k));
                for (const k of l) this.syn.delete(k.id);
                this.levende.delete(id);
            }
        }
    }
    steg(dt: number) {
        const s = this.s,
            j = s.jeg;
        if (!s.hule && (this.vent -= dt) <= 0) {
            this.vent = 0.6;
            this.reirene();
        }
        const hendt: Treff[] = [],
            mal: Mal[] = [
                {
                    id: 0,
                    x: j.x,
                    z: j.z,
                    r: 0.35,
                    ute: j.rull > 0.04 || s.usaarbar > 0,
                    skjult:
                        s.nede > 0 ||
                        (!s.hule && Math.hypot(j.x, j.z) < BYRADIUS + 6) ||
                        (s.stoffer.rute(j.x, j.z)?.royk ?? 0) > 0.4,
                },
            ];
        const o = {
            stoffer: s.stoffer,
            mal,
            r: R,
            kolliderer: s.kolliderer,
            seer: s.hule?.seer,
            veien: s.hule?.veien,
            lengst: s.hule ? 70 : 42,
        };
        let fare = 0;
        for (const k of this.liste) {
            stegKryp(k, dt, o, hendt);
            const v = this.syn.get(k.id)!,
                y = s.gulv(k.x, k.z);
            v.y += (y - v.y) * Math.min(1, dt * 14);
            v.vis = Math.min(1, v.vis + dt * 3);
            v.fase += dt * k.fart * (k.dyr === 'troll' || k.dyr === 'kjempe' ? 5.2 : 13);
            const a = ARTER[k.dyr],
                d = Math.hypot(k.x - j.x, k.z - j.z);
            v.helling = Math.atan2(s.gulv(k.x + Math.sin(k.r), k.z + Math.cos(k.r)) - y, 1);
            if (['jag', 'varsel', 'slag', 'pust'].includes(k.t))
                fare = Math.max(fare, klem(1.4 - d / 18, 0, 1));
            // Store dyr rister bakken når de går.
            if (
                a.tung > 2 &&
                k.fart > 0.3 &&
                k.t !== 'dod' &&
                Math.sin(v.fase) * Math.sin(v.fase - dt * k.fart * 5.2) < 0 &&
                d < 18
            ) {
                s.kamera.stot((k.dyr === 'kjempe' ? 0.09 : 0.03) * (1 - d / 18));
                lyd('dunk', (k.dyr === 'kjempe' ? 0.35 : 0.16) * (1 - d / 18));
            }
        }
        this.fare += (fare - this.fare) * Math.min(1, dt * 2);
        spre(this.liste);
        this.hendt(hendt);
        this.liste = this.liste.filter((k) => {
            if (k.t !== 'dod' || k.tid < 0.9) return true;
            this.syn.delete(k.id);
            const y = s.gulv(k.x, k.z);
            s.effekter.sprut(k.x, y + 0.5, k.z, 12, ['#efe6ff', '#c9b8ee'], {
                fart: 2.5,
                opp: 3,
                s: 0.3,
                g: 1,
                liv: 0.8,
                sprett: false,
            });
            return false;
        });
        /* eleven går ikke gjennom dem */
        for (const k of this.liste) {
            if (k.t === 'dod' || j.rull > 0) continue;
            const m = ARTER[k.dyr].r + 0.3,
                dx = j.x - k.x,
                dz = j.z - k.z,
                d = Math.hypot(dx, dz);
            if (d < m && d > 0.01) {
                j.x += (dx / d) * (m - d);
                j.z += (dz / d) * (m - d);
            }
        }
    }
    hendt(l: Treff[]) {
        for (const h of l) this.hendte(h);
    }
    private hendte(h: Treff) {
        const s = this.s,
            k = h.fra,
            y = s.gulv(k.x, k.z),
            d = Math.hypot(k.x - s.jeg.x, k.z - s.jeg.z),
            v = klem(1.3 - d / 26, 0, 1),
            tung = ARTER[k.dyr].tung > 2;
        switch (h.slag) {
            case 'treff':
                s.skadet(h.skade, k.x, k.z, h.kast);
                break;
            case 'varsel':
                lyd('varsel', v * (tung ? 1 : 0.5));
                break;
            case 'oppdaget':
                s.tall.vis('!', k.x, y + 2.2, k.z, 'utrop', 1.4);
                if (k.dyr === 'kjempe') lyd('brol', 1);
                else lyd('varsel', v * 0.5);
                break;
            case 'slam':
                if (tung) {
                    const f = ARTER[k.dyr].rekke * 0.6;
                    lyd('dunk', v);
                    s.kamera.stot((k.dyr === 'kjempe' ? 0.5 : 0.28) * v);
                    s.knusIs(
                        k.x + Math.sin(k.r) * f,
                        k.z + Math.cos(k.r) * f,
                        ARTER[k.dyr].rekke * 0.75
                    );
                    s.effekter.sprut(
                        k.x + Math.sin(k.r) * f,
                        s.gulv(k.x, k.z) + 0.1,
                        k.z + Math.cos(k.r) * f,
                        k.dyr === 'kjempe' ? 34 : 20,
                        ['#b8a68a', '#8f8296', '#d8c8a8'],
                        { fart: 7, opp: 5, s: 0.26 }
                    );
                } else lyd('sving', v);
                break;
            case 'snublet':
            case 'sklir':
                lyd('snubl', v);
                s.kamera.stot(tung ? 0.2 * v : 0);
                s.tall.vis(
                    h.slag === 'snublet' ? 'Snublet!' : 'Skled!',
                    k.x,
                    y + 1.6,
                    k.z,
                    'ord',
                    1
                );
                s.effekter.sprut(k.x, y + 0.2, k.z, 12, ['#ffffff', '#d8c8a8'], {
                    fart: 4,
                    opp: 3,
                });
                break;
            case 'spiser':
                lyd('gurgl', v);
                s.tall.vis('Nam!', k.x, y + 1.8, k.z, 'ord', 1);
                break;
            case 'tent':
                lyd('brann', v);
                s.effekter.sprut(k.x, y + 0.8, k.z, 16, ['#ffb63c', '#ff7a2e'], {
                    fart: 3,
                    opp: 5,
                    s: 0.2,
                    g: 2,
                    glo: true,
                });
                break;
            case 'dod': {
                const a = ARTER[k.dyr];
                lyd('fall', v);
                s.gaXp('slaas', a.xp * k.styrke);
                gjor(s.sp, 'drept');
                gjor(s.sp, `drept:${k.dyr}`);
                s.drepte(k);
                for (const [t, sjanse] of a.slipp)
                    if (R() < sjanse) s.slippTing(t, 1, k.x, y + 0.8, k.z);
                const kobber = Math.round(
                    (1 + R()) * k.styrke ** 0.5 * (k.dyr === 'kjempe' ? 55 : tung ? 3 : 1)
                );
                s.faPenger(kobber, k.x, y + 1, k.z);
                break;
            }
        }
    }
}
