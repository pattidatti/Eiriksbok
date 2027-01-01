// Det monstrene gjør i en hendelse: hvem som kommer, hva de holder på med, og når de er ferdige med det.
// Samme kode i spillet og på tjeneren. Er du alene, kjører maskinen din manuset. Er dere flere, kjører
// tjeneren det, og alle ser det samme. Det dere ser og hører rundt monstrene, står i mappa hendelser/.
//
// Alt en hendelse trenger å huske, ligger i `Manus`. Derfor kan den flyttes fra maskinen din til tjeneren
// og tilbake igjen midt i, uten at noe forsvinner.

import { bakke, vannflate, veiVed } from './kart';
import {
    ARTER,
    URO,
    gjorLeder,
    gjorSjef,
    livFor,
    nyttKryp,
    sjefen,
    skad,
    tilpassSjef,
    uro,
    type Dyr,
    type Kryp,
    type Mal,
    type Sjef,
    type Treff,
} from './kryp';
import { JOBBKAMPER, type Flokkvalg, type Kjempende } from './jobbkamper';
import { klem, lagTilfeldig, vinkel, type Tilfeldig } from './tall';
import { SKRIVEREN } from './trollfolk';

export type Manus = {
    /** Kortet i scener.ts, og et nummer ingen andre hendelser har. */
    id: string;
    nr: number;
    /** Midten, retningen fra eleven og dit, og frøet alle bygger de samme tingene av. */
    x: number;
    z: number;
    r: number;
    fro: number;
    /** Sekunder siden den begynte, hvor langt den er kommet, og sekunder siden den kom dit. */
    t: number;
    fase: number;
    ft: number;
    /** Hvor sterke monstrene er, og hvor mange flere enn vanlig. */
    styrke: number;
    mer: number;
    /** Det den som begynte, har med seg, som biter: VENN, FORSTE og FRED. */
    flagg: number;
    /** Så mange monstre er kommet. -1 er at ingen er satt ut ennå. */
    n: number;
    /** Alle som kom, er slått. */
    tomt?: boolean;
    /** Monstrene er ferdige med sitt og lever videre som vanlige monstre. */
    over?: boolean;
    /** Tall hendelsen husker selv. */
    d: number[];
};
export const VENN = 1,
    FORSTE = 2,
    FRED = 4;
/** En elev, slik monstrene ser den. */
export type Med = {
    id: number;
    x: number;
    z: number;
    /** Dit eleven ser, og farten. */
    r: number;
    fart: number;
    /** Trygg i byen eller slått ned. Ved et bål eller hjemme. */
    borte: boolean;
    lys: boolean;
    /** Høyt oppe under vingen. Der ser de små deg ikke. */
    oppe?: boolean;
};
export type Bane = {
    liste: Kryp[];
    folk: Med[];
    kolliderer: (p: { x: number; z: number }, r: number) => void;
    ny: (k: Kryp) => void;
    fjern: (k: Kryp) => void;
};
/** Så langt fra et bål de små monstrene holder seg, i meter. */
export const LYSRING = 6.4;
const LENGST = 320;

/* ---------- monstre som slåss mot hverandre ---------- */
/** Et monster som er målet til et annet, har dette lagt til nummeret sitt. */
const KRYPMAL = 1e6;
/** Hvilke lag som slåss mot hverandre. */
const KRIG: Record<string, string> = { ulver: 'tusser', tusser: 'ulver' };
/** To lag som slåss: hver av dem er et mål for det andre laget. */
export const krigsmaal = (liste: Kryp[]): Mal[] =>
    liste
        .filter((k) => k.lag && KRIG[k.lag] && k.t !== 'dod')
        .map((k) => ({
            id: KRYPMAL + k.id,
            x: k.x,
            z: k.z,
            r: ARTER[k.dyr].r,
            ute: false,
            skjult: false,
            bare: KRIG[k.lag!],
        }));
/** Ett monster traff et annet. Svarer med det som ble truffet. */
export const slossKryp = (liste: Kryp[], id: number, skade: number, fra: Kryp, hendt: Treff[]) => {
    const k = liste.find((q) => q.id === id - KRYPMAL);
    if (!k || k.t === 'dod') return null;
    k.avAndre = true;
    // De er seige mot hverandre, så slagsmålet varer til du rekker fram.
    skad(k, skade * 0.45, fra.x, fra.z, 5, hendt);
    // Den er fortsatt sint på dem den slåss mot, ikke på deg.
    k.sint = 0;
    return k;
};

/* ---------- det manusene har å leke med ---------- */
const hyp = Math.hypot,
    AVSTAND = (a: { x: number; z: number }, b: { x: number; z: number }) =>
        hyp(a.x - b.x, a.z - b.z);
/** Et punkt `fram` meter videre bort fra eleven og `side` meter til høyre. */
export const ved = (m: Pick<Manus, 'x' | 'z' | 'r'>, fram: number, side = 0): [number, number] => {
    const s = Math.sin(m.r),
        c = Math.cos(m.r);
    return [m.x + s * fram - c * side, m.z + c * fram + s * side];
};
const fri = (x: number, z: number) => vannflate(x, z) < bakke(x, z) - 0.1;
/** Er den ute etter noen akkurat nå? */
export const jaktet = (k: Kryp) => ['jag', 'varsel', 'slag', 'pust'].includes(k.t);
/** Holder hjemmet der den er, så den ikke gir opp og går tilbake. */
const hjemHer = (k: Kryp) => {
    k.hx = k.x;
    k.hz = k.z;
};
/** Den som er midt i noe, lar seg ikke lokke hjem eller leter. */
const paaPlass = (k: Kryp) => {
    if (k.t === 'let' || k.t === 'hjem') k.t = 'ro';
    hjemHer(k);
};
class Regi {
    readonly m: Manus;
    readonly b: Bane;
    readonly folk: Med[];
    readonly R: Tilfeldig;
    constructor(m: Manus, b: Bane) {
        this.m = m;
        this.b = b;
        const l = b.folk.filter((f) => !f.borte);
        this.folk = l.length ? l : b.folk;
        this.R = lagTilfeldig(m.fro);
    }
    ny(
        dyr: Dyr,
        [x, z]: [number, number],
        o: { stor?: number; vaken?: number; lag?: string; styrke?: number; sint?: number } = {}
    ) {
        const k = nyttKryp(dyr, x, z, o.styrke ?? this.m.styrke);
        Object.assign(k, o, { styrke: k.styrke, rolle: [this.m.nr, this.m.n++] });
        k.r = Math.atan2(this.m.x - x, this.m.z - z);
        this.b.ny(k);
        this.l = null;
        return k;
    }
    /** Den med denne rollen, hvis den lever. */
    k(i: number) {
        return this.levende.find((k) => k.rolle![1] === i);
    }
    private l: Kryp[] | null = null;
    get levende() {
        return (this.l ??= levende(this.m, this.b.liste));
    }
    /** Den nærmeste eleven, og hvor langt unna den er. */
    naermest(p: { x: number; z: number } = this.m): { f: Med | null; d: number } {
        let f: Med | null = null,
            d = 1e9;
        for (const q of this.folk) {
            const e = AVSTAND(p, q);
            if (e < d) [f, d] = [q, e];
        }
        return { f, d };
    }
    bytt(fase: number) {
        this.m.fase = fase;
        this.m.ft = 0;
    }
    /** Et øyeblikk i fasen, som bare kommer én gang. */
    naa(tid: number, dt: number) {
        return this.m.ft > tid && this.m.ft - dt <= tid;
    }
}
type Skrift = {
    /** Setter ut de som er der fra begynnelsen. */
    lag?: (q: Regi) => void;
    /** Det som må flytte seg jevnt på skjermen også mens tjeneren bestemmer. */
    flytt?: (q: Regi, dt: number) => void;
    /** Svarer ja når monstrene er ferdige med sitt. */
    steg?: (q: Regi, dt: number) => boolean | void;
    /** En elev gjorde noe. */
    valg?: (q: Regi, v: string, av: Med) => void;
    /** Noen monstrene går etter, som ikke er en elev, og hva som skjer når de treffer. */
    maal?: (m: Manus) => { x: number; z: number; bare: string } | null;
    treff?: (m: Manus, skade: number, fra: Kryp) => void;
};

/* ---------- tyvene på enga: den aller første kampen ---------- */
const engtyvene: Skrift = {
    lag(q) {
        // Tre små og en stor som bestemmer. Kommer dere flere, er det litt mer å ta seg av.
        const n = 4 + Math.min(3, q.m.mer);
        for (let i = 0; i < n; i++) {
            const a = (i / n) * 6.283 + 0.4;
            q.ny('tusse', [q.m.x + Math.cos(a) * 1.5, q.m.z + Math.sin(a) * 1.5], {
                vaken: 0.35,
                // Den første er sjefen: høyere, og han slår hardere.
                stor: i ? 0.95 : 1.4,
                styrke: i ? 0.6 : 1,
            });
        }
    },
    steg(q) {
        const { m, levende: l } = q;
        if (!l.length) return true;
        // Kommer noen nær, ser de deg, og da løper de mot deg alle sammen.
        if (!m.fase && q.folk.some((f) => !f.oppe && AVSTAND(f, m) < 8.5)) q.bytt(1);
        for (const k of l) {
            // De drar i lokket fra hver sin side.
            const a = (k.rolle![1] / m.n) * 6.283 + Math.sin(m.t * 0.6 + k.rolle![1]) * 0.35;
            k.vaken = m.fase ? 1 : 0.35;
            k.vei = { x: m.x + Math.cos(a) * 1.25, z: m.z + Math.sin(a) * 1.25, fart: 0.35 };
            if (k.t === 'ro' && AVSTAND(k.vei, k) < 0.9) k.r = Math.atan2(m.x - k.x, m.z - k.z);
        }
        // De gir seg ikke før de er jaget, uansett hvor lenge du venter.
        m.t = Math.min(m.t, 200);
    },
};

/* ---------- tyvene som krangler ---------- */
const tyvene: Skrift = {
    lag(q) {
        const n = 3 + Math.min(2, q.m.mer);
        for (let i = 0; i < n; i++) {
            const a = (i / n) * 6.283;
            q.ny('tusse', [q.m.x + Math.sin(a) * 1.9, q.m.z + Math.cos(a) * 1.9], {
                vaken: 0.4,
                stor: i ? 1 : 1.25,
            });
        }
    },
    steg(q) {
        const { m, levende: l } = q;
        if (!l.length) return true;
        for (const k of l) {
            // De drar i kista hver sin vei.
            const i = k.rolle![1],
                a = (i / m.n) * 6.283 + Math.sin(m.t * 0.7 + i) * 0.4;
            k.vaken = 0.4;
            k.lag = m.fase ? (i ? 'tusser' : 'ulver') : undefined;
            k.vei = { x: m.x + Math.sin(a) * 1.6, z: m.z + Math.cos(a) * 1.6, fart: 0.35 };
            if (k.t === 'ro' && AVSTAND(k.vei, k) < 0.8) k.r = Math.atan2(m.x - k.x, m.z - k.z);
        }
        // Venter du lenge nok, ryker de i tottene på hverandre.
        if (!m.fase && m.t > 34 && l.length > 1 && q.naermest().d < 40)
            if (l.every((k) => k.t === 'ro')) q.bytt(1);
    },
    valg(q, v, av) {
        if (v !== 'kiste') return;
        for (const k of q.levende)
            // Den som har ryggen til, merker det ikke med en gang.
            if (Math.abs(vinkel(k.r, Math.atan2(av.x - k.x, av.z - k.z))) < 1.5) k.sint = 8;
        q.bytt(2);
        q.m.over = true;
    },
};

/* ---------- trollet som sover ---------- */
const sporene: Skrift = {
    lag(q) {
        q.ny('troll', [q.m.x, q.m.z], { stor: 1.15 });
        if (q.m.mer > 1) q.ny('troll', ved(q.m, 4.6, 1), { stor: 0.95 });
        for (const k of q.levende) {
            k.t = 'nede';
            k.sover = true;
        }
        q.m.d = [0];
    },
    steg(q, dt) {
        const { m, levende: l } = q;
        if (!l.length) return true;
        // Løper noen, våkner det. Står dere stille innimellom, sover det videre.
        m.d[0] = Math.max(0, m.d[0] + uro(q.folk, l[0]) * dt);
        const vaakner = m.d[0] > URO.vaakner || l.some((k) => !k.sover || k.liv < k.maks);
        for (const k of l) {
            // Uroen telles her, for den gjelder dem begge.
            k.teller = 0;
            k.vx = k.vz = 0;
            // Den første kan være våken alt, fordi den fikk et slag.
            if (vaakner && k.sover) {
                k.t = 'pust';
                k.tid = 0.6 + k.rolle![1] * 0.8;
                k.sint = 12;
            } else if (!vaakner) {
                k.t = 'nede';
                k.tid = 1;
            }
            k.sover = !vaakner;
        }
        if (vaakner) q.bytt(1);
        return vaakner;
    },
    valg(q, v) {
        if (v === 'kiste') q.m.d[0] = (q.m.d[0] ?? 0) + 0.45;
    },
};

/* ---------- ulver etter en hjort ---------- */
/** d: plassen til hjorten, livet, vinkelen den løper i rundt deg, siden, og hvor lenge den har hatt fred. */
const jakten: Skrift = {
    lag(q) {
        const side = q.R() < 0.5 ? -1 : 1,
            [x, z] = ved(q.m, 4, side * 26),
            n = 2 + Math.min(3, q.m.mer);
        q.m.d = [x, z, 46, side > 0 ? 0 : Math.PI, side, 0];
        for (let i = 0; i < n; i++)
            q.ny('ulv', ved(q.m, 4 + i * 2.4 - 2, side * (34 + i * 2)), {
                lag: 'jegere',
                vaken: 0.45,
            });
    },
    flytt(q, dt) {
        const { d, fase, t, r } = q.m,
            { f } = q.naermest({ x: d[0], z: d[1] });
        if (fase || !f) return;
        // Hjorten løper i en stor bue rundt deg, så du rekker å gripe inn.
        d[3] += dt * 0.24 * d[4];
        const bue = (v: number): [number, number] => [
            f.x + Math.sin(v + r) * 19,
            f.z + Math.cos(v + r) * 19,
        ];
        let [x, z] = t < 3 ? [q.m.x, q.m.z] : bue(d[3]);
        // Er det vann foran, svinger den videre rundt.
        for (let i = 0; i < 5 && !fri(x, z); i++) [x, z] = bue((d[3] += 0.5 * d[4]));
        const e = hyp(x - d[0], z - d[1]);
        if (e < 1) return;
        // Den blir sliten. Etter en stund tar de den igjen.
        const fart = klem(6 - Math.max(0, t - 8) * 0.13, 2.8, d[2] < 20 ? 4.3 : 6) * dt,
            p = { x: d[0] + ((x - d[0]) / e) * fart, z: d[1] + ((z - d[1]) / e) * fart };
        q.b.kolliderer(p, 0.6);
        d[0] = p.x;
        d[1] = p.z;
    },
    steg(q, dt) {
        const { m, levende: l } = q,
            { d } = m;
        for (const k of l) {
            const i = k.rolle![1];
            k.lag = 'jegere';
            if (k.t === 'ro' || k.t === 'let' || k.t === 'hjem') paaPlass(k);
            // Er hjorten død, spiser de, og lar deg være hvis du holder avstand.
            k.vaken = m.fase ? 0.3 : 0.45;
            k.vei =
                m.fase === 2
                    ? {
                          x: d[0] + Math.sin(i * 2) * 1.4,
                          z: d[1] + Math.cos(i * 2) * 1.4,
                          fart: 0.4,
                      }
                    : { x: d[0], z: d[1], fart: 1 };
        }
        if (m.fase) return m.ft > (m.fase === 2 ? 16 : 4);
        if (d[2] <= 0) {
            q.bytt(2);
            return;
        }
        const vekk = l.every(
            (k) =>
                ['aate', 'spis', 'nede'].includes(k.t) || k.blind > 0 || k.brenner > 0 || k.sint > 0
        );
        d[5] = vekk ? d[5] + dt : 0;
        if (!l.length || d[5] > 3) q.bytt(1);
        return m.t > 50;
    },
    maal: (m) => (m.fase ? null : { x: m.d[0], z: m.d[1], bare: 'jegere' }),
    treff(m, skade) {
        m.d[2] -= (skade * 2.4) / Math.max(2, m.n);
    },
};

/* ---------- trollet med sauen ---------- */
/** Fase 0: det bærer. Fase 1: sauen er fri. d: retningen det går i. */
const sauetroll: Skrift = {
    lag(q) {
        q.m.d = [q.m.r + (q.R() < 0.5 ? 1.35 : -1.35)];
        q.ny('troll', [q.m.x, q.m.z], { vaken: 0.5, stor: 1.08 });
        // Er dere mange, har det med seg noen som passer på.
        for (let i = 1; i < q.m.mer; i++)
            q.ny('tusse', ved(q.m, 3, i % 2 ? 4 : -4), { vaken: 0.5 });
    },
    steg(q) {
        const { m } = q,
            k = q.k(0);
        if (!k) {
            q.bytt(1);
            return true;
        }
        if (m.fase) {
            k.vaken = 1;
            // Det merker ikke med en gang at armen er tom.
            if (m.ft < 0.9) return false;
            if (m.d[1]) k.sint = 8;
            return true;
        }
        for (const p of q.levende) {
            p.vaken = 0.5;
            if (p.t === 'ro') hjemHer(p);
            p.vei = {
                x: p.x + Math.sin(m.d[0]) * 20,
                z: p.z + Math.cos(m.d[0]) * 20,
                fart: p === k ? 0.5 : 0.36,
            };
        }
        // Det slipper sauen når det spiser, faller eller får nok juling.
        if (k.t === 'spis' || k.t === 'nede' || k.liv < k.maks * 0.55) q.bytt(1);
        return m.t > 60 && q.naermest(k).d > 50;
    },
    valg(q, v) {
        if (v !== 'dra' || q.m.fase) return;
        q.bytt(1);
        q.m.d[1] = 1;
    },
};

/* ---------- krigen mellom ulver og tusser ---------- */
const krigen: Skrift = {
    lag(q) {
        const mer = Math.min(3, q.m.mer);
        for (let i = 0; i < 3 + Math.floor(mer / 2); i++)
            q.ny('ulv', ved(q.m, -3 + i * 3, -8 - (i % 2)), { vaken: 0.38, lag: 'ulver' });
        for (let i = 0; i < 4 + Math.ceil(mer / 2); i++)
            q.ny('tusse', ved(q.m, -4 + i * 2.6, 8 + (i % 2)), { vaken: 0.38, lag: 'tusser' });
    },
    steg(q) {
        const { m, levende: l } = q;
        for (const k of l) {
            paaPlass(k);
            k.vaken = 0.38;
            k.lag = k.dyr === 'ulv' ? 'ulver' : 'tusser';
            k.vei = { x: m.x, z: m.z, fart: 0.6 };
        }
        return !l.length || m.t > 200;
    },
};

/* ---------- tussen med skatten ---------- */
/** Fase 0: den teller. Fase 1: den løper. Fase 2: den kom seg unna. */
const skattetusse: Skrift = {
    lag(q) {
        q.ny('tusse', [q.m.x, q.m.z], { vaken: 0, stor: 1.05, styrke: 1.3 });
    },
    steg(q) {
        const { m } = q,
            k = q.k(0);
        if (!k) return true;
        if (['jag', 'varsel', 'slag', 'let', 'hjem', 'pust'].includes(k.t)) k.t = 'ro';
        hjemHer(k);
        k.vaken = 0;
        k.sint = 0;
        const { f, d } = q.naermest(k);
        if (!m.fase) {
            // Den sitter og teller, til den får øye på noen.
            k.vei = null;
            k.mx = k.x;
            k.mz = k.z;
            if (f && (d < (f.fart < 2.6 ? 6 : 15) || k.liv < k.maks)) q.bytt(1);
            return;
        }
        if (!f || m.ft > 32 || d > 60) {
            // Den graver seg ned og er borte.
            q.bytt(2);
            q.b.fjern(k);
            return true;
        }
        // Løper i sikksakk bort fra den nærmeste.
        const v = Math.atan2(k.x - f.x, k.z - f.z) + Math.sin(m.ft * 1.7) * 0.75;
        let ut = v;
        for (const p of [0, 0.7, -0.7, 1.4, -1.4, 2.2])
            if (fri(k.x + Math.sin(v + p) * 6, k.z + Math.cos(v + p) * 6)) {
                ut = v + p;
                break;
            }
        k.vei = {
            x: k.x + Math.sin(ut) * 8,
            z: k.z + Math.cos(ut) * 8,
            fart: d < 14 ? 1.5 : 1.1,
        };
    },
};

/* ---------- kjøpmannen som blir overfalt ---------- */
/** Fase 0: overfallet. 1: reddet. 2: de tok lasset. 3: de fikk betalt. d: plassen til kusken, livet, og
 * hvor lenge alle har vært opptatt, og om noen er nær. */
export const veiretning = (m: Manus) => {
    const e = veiVed(m.x, m.z).d,
        a = veiVed(m.x + 4, m.z).d - e,
        b = veiVed(m.x, m.z + 4).d - e;
    return Math.atan2(-b, a) + (m.fro % 2 ? 0 : Math.PI);
};
const overfallet: Skrift = {
    lag(q) {
        const n = 3 + Math.min(3, q.m.mer);
        q.m.d = [q.m.x + 1.6, q.m.z, 60, 0, 0];
        for (let i = 0; i < n; i++) {
            const a = (i / n) * 6.283;
            q.ny('tusse', [q.m.x + Math.sin(a) * 4.4, q.m.z + Math.cos(a) * 4.4], {
                lag: 'tusser',
                vaken: 0.55,
            });
        }
    },
    steg(q, dt) {
        const { m, levende: l } = q;
        if (m.fase === 3) {
            for (const k of l) {
                k.vaken = 0;
                k.lag = undefined;
                const a = Math.atan2(k.x - m.x, k.z - m.z);
                k.t = 'ro';
                k.hx = k.x + Math.sin(a) * 40;
                k.hz = k.z + Math.cos(a) * 40;
                k.vei = { x: k.hx, z: k.hz, fart: 1.1 };
            }
            return m.ft > 12;
        }
        if (m.fase) return true;
        // De danser rundt vogna og plukker ned ting.
        for (const k of l) {
            const a = m.t * 0.5 + (k.rolle![1] / m.n) * 6.283;
            k.lag = 'tusser';
            k.vaken = 0.55;
            k.vei = { x: m.x + Math.sin(a) * 2.6, z: m.z + Math.cos(a) * 2.6, fart: 0.6 };
            hjemHer(k);
        }
        // Er alle opptatt med noe annet, stikker han av med lasset. Åte og røyk virker like godt som sverd.
        const opptatt = l.every(
            (k) => ['aate', 'spis', 'nede', 'let'].includes(k.t) || k.blind > 0 || k.brenner > 0
        );
        m.d[3] = opptatt ? m.d[3] + dt : 0;
        // Han holder ut til noen er på vei bort til ham.
        m.d[4] = q.naermest().d < 26 ? 1 : 0;
        if (!l.length || m.d[3] > 1.6) q.bytt(1);
        else if (m.d[2] <= 0) q.bytt(2);
        return m.fase > 0;
    },
    valg(q, v) {
        if (v === 'betal' && !q.m.fase) q.bytt(3);
    },
    maal: (m) => (m.fase ? null : { x: m.d[0], z: m.d[1], bare: 'tusser' }),
    treff(m, skade, fra) {
        m.d[2] -= ((skade * 1.65) / Math.max(3, m.n)) * (m.d[4] ? 1 : 0.2);
        m.d[0] += Math.sin(fra.r) * 0.3;
        m.d[1] += Math.cos(fra.r) * 0.3;
    },
};

/* ---------- ulveungen ---------- */
/** Fase 0: den er skadet. 1: moren er sint. 2: noen hjalp den. */
const ungen: Skrift = {
    lag(q) {
        q.ny('ulv', [q.m.x, q.m.z], { stor: 0.55, vaken: 0, styrke: 0.5 });
        q.ny('ulv', ved(q.m, 8, 4), {
            stor: 1.45,
            vaken: 0,
            styrke: 1.25 + 0.3 * Math.min(3, q.m.mer),
        });
    },
    steg(q, dt) {
        const { m } = q,
            ung = q.k(0),
            mor = q.k(1);
        if (m.fase === 2) {
            // Moren leder ungen vekk, og snur seg én gang.
            const [x, z] = ved(m, 60, 20);
            for (const k of [ung, mor]) {
                if (!k) continue;
                paaPlass(k);
                k.vaken = 0;
            }
            if (mor) mor.vei = { x, z, fart: m.ft < 3 ? 0 : 0.6 };
            if (ung && mor) ung.vei = m.ft < 2 ? null : { x: mor.x, z: mor.z, fart: 0.75 };
            if (m.ft < 14) return;
            for (const k of [ung, mor]) if (k) q.b.fjern(k);
            return true;
        }
        if (!mor) return true;
        if (!m.fase && (!ung || ung.liv < ung.maks || mor.liv < mor.maks)) {
            q.bytt(1);
            mor.sint = 30;
        }
        if (ung) ung.vaken = 0;
        mor.vaken = m.fase ? 1 : 0;
        if (m.fase || !ung) return;
        // Ungen halter i ring. Moren stiller seg mellom dere.
        ung.vei = {
            x: m.x + Math.sin(m.t * 0.5) * 0.9,
            z: m.z + Math.cos(m.t * 0.5) * 0.9,
            fart: 0.12,
        };
        const { f, d } = q.naermest(ung);
        if (!f) return;
        const a = Math.atan2(f.x - ung.x, f.z - ung.z),
            foran = d < 16 ? 2.4 : 6;
        mor.vei = {
            x: ung.x + Math.sin(a + 0.7) * foran,
            z: ung.z + Math.cos(a + 0.7) * foran,
            fart: 0.5,
        };
        if (AVSTAND(mor.vei, mor) < 0.9)
            mor.r += Math.sin(Math.atan2(f.x - mor.x, f.z - mor.z) - mor.r) * dt * 6;
    },
    valg(q, v) {
        if (v === 'hjelp' && !q.m.fase) q.bytt(2);
    },
};

/* ---------- raset: det som jager dyra ---------- */
const raset: Skrift = {
    steg(q, dt) {
        const { m, levende: l } = q,
            [bx, bz] = ved(m, -90);
        if (!m.n) {
            if (m.t < 3.4) return;
            m.d = [0];
            q.ny('troll', ved(m, 20), { stor: 1.25, vaken: 0.62 });
            if (m.mer > 1) q.ny('troll', ved(m, 29, 7), { stor: 0.95, vaken: 0.62 });
            return;
        }
        if (!l.length) return true;
        // Det går videre samme vei som dyra. Står dere stille, eller går til side, ser det dere kanskje ikke.
        const stille = q.folk.every((f) => f.fart < 2.6 || AVSTAND(f, l[0]) > 40);
        for (const k of l) {
            k.vaken = stille ? 0.4 : 0.72;
            k.vei = { x: bx, z: bz, fart: 0.62 };
            if (k.t === 'ro') hjemHer(k);
        }
        if (l[0].t === 'ro') m.d[0] += dt;
        return m.d[0] > 38 || (m.d[0] > 20 && q.naermest(l[0]).d > 45);
    },
};

/* ---------- følgeren ---------- */
/** Fase 0: de uler. 1: øynene. 2: den følger etter. 3: angrepet. 4: lyset holder dem unna. 5: de kjenner deg
 * igjen. d: hvem den følger. */
export const FOLGER = { ul: 0, oyne: 1, folger: 2, angrep: 3, lys: 4, venn: 5 };
const folgeren: Skrift = {
    steg(q) {
        const { m, levende: l } = q,
            // Den tar den som går i mørket. Sitter alle ved et bål, våger den seg ikke fram.
            iMorket = q.folk.filter((f) => !f.lys),
            lys = !iMorket.length,
            valg = lys ? q.folk : iMorket,
            maal =
                valg.find((f) => f.id === m.d[0]) ??
                (l[0] ? [...valg].sort((a, b) => AVSTAND(a, l[0]) - AVSTAND(b, l[0]))[0] : valg[0]);
        if (!maal) return m.t > 60;
        m.d = [maal.id];
        const rundt = (v: number, d: number): [number, number] => [
                maal.x + Math.sin(v) * d,
                maal.z + Math.cos(v) * d,
            ],
            bak = maal.r + Math.PI;
        if (m.fase === FOLGER.ul) {
            if (m.ft > 9) q.bytt(FOLGER.oyne);
        } else if (m.fase === FOLGER.oyne) {
            if (m.ft < 9) return;
            q.bytt(FOLGER.folger);
            q.ny('ulv', rundt(bak, 27), { vaken: 0, stor: 1.12 });
        } else if (m.fase === FOLGER.folger) {
            const k = l[0];
            if (!k) return true;
            if (k.sint > 0) {
                q.bytt(FOLGER.angrep);
                return;
            }
            // Den holder seg bak deg. Snur du deg, stopper den. Går du mot den, rygger den.
            const v = Math.atan2(k.x - maal.x, k.z - maal.z),
                d = AVSTAND(k, maal),
                ser = Math.abs(vinkel(maal.r, v)) < 0.5,
                [x, z] = rundt(v + klem(vinkel(v, bak), -0.5, 0.5), ser ? Math.max(d, 17) : 15);
            k.vaken = 0;
            k.vei =
                ser && d > 16
                    ? null
                    : { x, z, fart: d < 13 ? 0.9 : klem(maal.fart / 5.4, 0.35, 1) };
            if (!k.vei) {
                k.mx = k.x;
                k.mz = k.z;
                k.r += Math.sin(Math.atan2(maal.x - k.x, maal.z - k.z) - k.r) * 0.1;
            }
            hjemHer(k);
            k.t = 'ro';
            if (m.flagg & VENN && m.ft > 9) q.bytt(FOLGER.venn);
            else if (lys && m.ft > 5) q.bytt(FOLGER.lys);
            else if (m.ft > (m.flagg & FORSTE ? 17 : 13)) {
                const n = 1 + Math.min(4, m.mer);
                for (let i = 1; i < n; i++)
                    q.ny('ulv', rundt(v + (i % 2 ? 0.9 : -0.9) * Math.ceil(i / 2), 21), {
                        vaken: 0,
                    });
                q.bytt(FOLGER.angrep);
            }
        } else if (m.fase === FOLGER.angrep) {
            if (!l.length) return true;
            for (const k of l)
                if (m.ft < 1.1) {
                    if (k.sint <= 0) k.vaken = 0;
                } else if (k.vaken !== 1 || k.vei) {
                    // Knurringa kommer først, så du rekker å snu deg.
                    k.vaken = 1;
                    k.vei = null;
                    k.t = 'jag';
                }
            if (lys && m.ft > 12) q.bytt(FOLGER.lys);
            return m.ft > 60;
        } else {
            for (const k of l) {
                const { f } = q.naermest(k),
                    v = f ? Math.atan2(k.x - f.x, k.z - f.z) : 0;
                k.vaken = 0;
                k.vei = { x: k.x + Math.sin(v) * 30, z: k.z + Math.cos(v) * 30, fart: 0.8 };
                hjemHer(k);
                k.t = 'ro';
            }
            return m.ft > 6;
        }
    },
};

/* ---------- kråkene: den som la dyret der, vil ha det tilbake ---------- */
const kraakene: Skrift = {
    valg(q, v) {
        if (v !== 'let' || q.m.n > 0 || q.m.flagg & FRED || q.R() < 0.45) return;
        q.m.n = Math.max(0, q.m.n);
        for (let i = 0; i <= Math.min(2, q.m.mer); i++)
            q.ny(q.m.fro % 2 ? 'ulv' : 'edderkopp', ved(q.m, 15 + i * 2, q.R() * 16 - 8), {
                sint: 6,
            });
        q.m.over = true;
    },
};

/* ---------- vevvakta: de som spant inn Vetle, slipper seg ned fra trærne ---------- */
const vevvakt: Skrift = {
    lag(q) {
        const n = 3 + Math.min(2, q.m.mer);
        for (let i = 0; i < n; i++) {
            const v = (i / n) * 6.283 + 0.6;
            q.ny('edderkopp', [q.m.x + Math.sin(v) * 9, q.m.z + Math.cos(v) * 9], { sint: 12 });
        }
    },
    steg: (q) => !q.levende.length || q.m.t > 240,
};

/* ---------- kampene i historiene: flokker som kommer etter hverandre ---------- */
/** Er dere flere, kommer det flere av disse. Et troll får med seg tusser. */
const KOMMERFLERE: Dyr[] = ['ulv', 'edderkopp', 'draug', 'gloso'];
/** Ødelagt: det du skulle passe på, falt. Kampen er tapt, og du kan prøve igjen. */
export const TAPT = 9;
/** Så lenge er speilet klart igjen etter at det har blendet noen, og så lenge ligger de. */
export const BLEND = { hvert: 9, ligger: 2.8, langt: 17, sjef: 4 };
const flokkene = (o: Flokkvalg): Skrift => {
    const slipp = (q: Regi, bolge: number) => {
        const { m } = q,
            l = [...o.kom[bolge]],
            sist = bolge === o.kom.length - 1,
            igjen = 12 - m.n - o.kom.slice(bolge + 1).reduce((a, b) => a + b.length, 0);
        // Er dere flere, kommer det flere. Men aldri så mange at siste flokk ikke får plass.
        for (let i = 0; i < Math.min(sist ? 2 : 1, m.mer) && l.length < igjen; i++)
            l.push(KOMMERFLERE.find((d) => l[0].startsWith(d)) ?? 'tusse');
        l.forEach((hvem, i) => {
            const staar = !bolge && o.plasser?.[i],
                a = (i / l.length) * 6.283 + bolge * 1.9 + (m.fro % 63) / 10,
                d = !bolge && o.ring ? 2.8 : (o.ut ?? 15),
                leder = hvem.endsWith('leder'),
                dyr = (leder ? hvem.slice(0, -5) : hvem in ARTER ? hvem : 'tusse') as Dyr,
                k = q.ny(
                    dyr,
                    staar
                        ? [m.x + staar[0], m.z + staar[1]]
                        : [m.x + Math.sin(a) * d, m.z + Math.cos(a) * d],
                    { styrke: m.styrke * (o.ganger ?? 1), stor: leder ? 1 : 0.95 + (i % 3) * 0.06 }
                );
            if (!leder && !(hvem in ARTER)) k.verv = hvem as 'skjold';
            if (leder) gjorLeder(k);
            if (o.maal) k.lag = 'tusser';
            if (!staar && !(o.ring && !bolge)) k.sint = 14;
            if (o.sover && !bolge) {
                k.sover = true;
                k.t = 'nede';
            }
        });
        m.fase = bolge + 1;
        m.ft = 0;
    };
    return {
        lag(q) {
            q.m.d = [o.maal ?? 0, 0];
            slipp(q, 0);
        },
        steg(q, dt) {
            const { m, levende: l } = q;
            m.d[1] = Math.max(0, m.d[1] - dt);
            if (o.maal && m.d[0] <= 0) {
                // De fikk det som de ville, og løper sin vei. Blir de, møter du dem og de neste på en gang.
                for (const k of l) k.redd ??= 1.2 + (k.rolle![1] % 3) * 0.5;
                q.bytt(TAPT);
                return true;
            }
            if (o.ring && m.fase === 1) {
                const naer = q.naermest().d < o.ring || l.some((k) => k.liv < k.maks);
                for (const k of l) {
                    const a = m.t * 0.6 + (k.rolle![1] / m.n) * 6.283;
                    if (naer) {
                        k.vei = null;
                        k.sint = Math.max(k.sint, 8);
                    } else
                        k.vei = {
                            x: m.x + Math.sin(a) * 2.9,
                            z: m.z + Math.cos(a) * 2.9,
                            fart: 0.6,
                        };
                    hjemHer(k);
                }
            } else if (!o.plasser || m.fase > 1 || (!o.sover && l.length < 3))
                // De er ute etter deg, og går ikke hjem før det er avgjort. De siste på plassen sin kommer også.
                for (const k of l) {
                    const { f, d } = q.naermest(k);
                    k.sint = Math.max(k.sint, 2);
                    paaPlass(k);
                    // Går du et stykke unna, kommer de etter.
                    k.vei = f && !k.lag && d > 14 && d < 70 ? { x: f.x, z: f.z, fart: 0.75 } : null;
                }
            // Våkner den ene av bråket, eller faller den, sover ikke de andre videre.
            if (o.sover && (l.some((k) => !k.sover) || (m.fase === 1 && l.length < m.n)))
                for (const k of l)
                    if (k.sover) {
                        k.sover = false;
                        k.t = 'pust';
                        k.tid = 1.1;
                        k.sint = 14;
                    }
            // Den neste flokken kommer når det nesten er tomt.
            if (m.fase < o.kom.length && l.length < 2 && !l.some((k) => k.sover)) {
                // `l` er de som var her før. Falt de to siste samtidig, er det fortsatt en flokk igjen.
                slipp(q, m.fase);
                return false;
            }
            return m.fase >= o.kom.length && !l.length;
        },
        valg(q, v) {
            // Å skjære siv rett ved et troll som sover, bør gjøres litt om gangen.
            if (v === 'skjaer')
                for (const k of q.levende) if (k.sover) k.teller += URO.vaakner * 0.55;
            if (v !== 'blink' || q.m.d[1] > 0) return;
            q.m.d[1] = BLEND.hvert;
            for (const k of q.levende)
                if (AVSTAND(k, q.m) < BLEND.langt) blend(k, tungere(k) ? 1.4 : BLEND.ligger);
        },
        ...(o.maal && {
            maal: (m: Manus) => ({ x: m.x, z: m.z, bare: 'tusser' }),
            treff(m: Manus, skade: number) {
                // Er dere mange, slår også mange på det.
                m.d[0] -= skade * 0.13 * (3 / Math.max(3, 3 + m.mer));
            },
        }),
    };
};
const tungere = (k: Kryp) => k.dyr === 'troll' || (k.stor ?? 1) > 1.2;
/** Lyset fra speilet: den slipper det den holder på med, og ser ingenting. */
const blend = (k: Kryp, tid: number) => {
    k.t = 'nede';
    k.tid = tid;
    k.slag = 0;
    k.vx = k.vz = 0;
};
/** En sjef ute i landet, og de som kommer når han er halvveis slått. */
const sjefskamp = (
    hvem: Sjef,
    dyr: Dyr,
    hjelp: Kjempende[][],
    /** Så store og sterke er de som kommer. Ungene til en sjef er små. */
    smaa = 1
): Skrift => ({
    lag(q) {
        const k = gjorSjef(q.ny(dyr, [q.m.x, q.m.z]), hvem);
        tilpassSjef(k, q.folk.length);
        q.m.d = [0, 0];
    },
    steg(q, dt) {
        const { m, levende: l } = q,
            k = l.find((p) => sjefen(p));
        m.d[1] = Math.max(0, m.d[1] - dt);
        if (!k) {
            // Uten sjefen vil ingen av dem slåss mer.
            for (const p of l) p.redd ??= 1.2 + (p.rolle![1] % 3) * 0.5;
            return !l.length;
        }
        if (m.fase < hjelp.length && k.liv < k.maks * (m.fase ? 0.33 : 0.66)) {
            hjelp[m.fase].forEach((h, i) => {
                const a = i * 2.4 + m.fase,
                    p = q.ny(
                        h in ARTER ? (h as Dyr) : 'tusse',
                        [m.x + Math.sin(a) * 13, m.z + Math.cos(a) * 13],
                        smaa < 1 ? { styrke: m.styrke * smaa, stor: 0.5 + smaa * 0.5 } : {}
                    );
                if (!(h in ARTER)) p.verv = h as 'skjold';
                p.sint = 14;
            });
            q.bytt(m.fase + 1);
        }
        for (const p of l) if (p !== k && !p.redd) paaPlass(p);
    },
    valg(q, v) {
        const k = q.levende.find((p) => sjefen(p));
        if (v !== 'blink' || !k || q.m.d[1] > 0) return;
        // Løfter han våpenet, mister han det. Ellers snur han seg bare bort et øyeblikk.
        const godt = k.t === 'varsel';
        q.m.d[1] = godt ? BLEND.hvert : 3.5;
        blend(k, godt ? BLEND.sjef : 0.9);
    },
});

/** Skriveren som ropte på Svartboka. Han er en diger draug, og vekker flere når han blir redd. */
const bokskriver: Skrift = {
    lag(q) {
        const k = q.ny('draug', [q.m.x, q.m.z], { stor: SKRIVEREN.stor });
        k.liv = k.maks = Math.round(
            livFor(k) * SKRIVEREN.liv * (1 + 0.35 * (Math.min(q.folk.length, 6) - 1))
        );
        k.sint = 30;
    },
    steg(q) {
        const { m, levende: l } = q,
            k = l.find((p) => (p.stor ?? 1) >= SKRIVEREN.stor - 0.02);
        if (!k) {
            for (const p of l) p.redd ??= 1.2 + (p.rolle![1] % 3) * 0.5;
            return !l.length;
        }
        if (m.fase < 2 && k.liv < k.maks * (m.fase ? 0.33 : 0.66)) {
            for (let i = 0; i < 1 + m.fase; i++) {
                const a = i * 2.4 + m.fase;
                q.ny('draug', [k.x + Math.sin(a) * 7, k.z + Math.cos(a) * 7], {}).sint = 14;
            }
            q.bytt(m.fase + 1);
        }
        for (const p of l) if (p !== k && !p.redd) paaPlass(p);
    },
};

const SKRIFT: Record<string, Skrift> = {
    ...Object.fromEntries(Object.entries(JOBBKAMPER).map(([id, q]) => [id, flokkene(q)])),
    aasvogn: flokkene({
        kom: [
            ['tusse', 'tusse', 'tusse'],
            ['tusse', 'kaster', 'tusse'],
        ],
        ring: 13,
        ut: 16,
    }),
    aasvarde: flokkene({
        kom: [
            ['tusse', 'tusse', 'tusse', 'skjold'],
            ['gloso', 'kaster', 'tusseleder'],
        ],
        ut: 17,
    }),
    aasspeil: flokkene({
        kom: [
            ['tusse', 'tusse', 'tusse'],
            ['tusse', 'tusse', 'skjold'],
            ['tusse', 'kaster', 'tusse', 'tusseleder'],
        ],
        ut: 19,
        maal: 100,
    }),
    aaslokk: flokkene({
        kom: [
            ['tusse', 'tusse', 'tusse'],
            ['tusse', 'skjold', 'gloso', 'kaster'],
        ],
        ut: 18,
    }),
    aasleir: flokkene({
        kom: [['vakt', 'skjold', 'kaster', 'tusse', 'skjold']],
        plasser: [
            [-15, 6],
            [-8, 3],
            [3, 9],
            [6, -2],
            [-1, -8],
        ],
    }),
    aasgrind: flokkene({
        kom: [
            ['tusse', 'tusse', 'tusse'],
            ['gloso', 'kaster', 'tusseleder'],
        ],
        ut: 17,
    }),
    gneisten: sjefskamp('gneist', 'tusse', [
        ['tusse', 'tusse'],
        ['tusse', 'skjold'],
    ]),
    aasulver: flokkene({
        kom: [
            ['ulv', 'ulv', 'ulv'],
            ['ulv', 'ulv', 'ulvleder'],
        ],
        ut: 17,
    }),
    aastroll: flokkene({ kom: [['troll'], ['tusse', 'tusse']], ut: 9 }),
    elvbrygge: flokkene({
        kom: [
            ['tusse', 'tusse', 'tusse'],
            ['tusse', 'kaster', 'skjold', 'tusse'],
        ],
        ring: 14,
        ut: 15,
    }),
    elvulver: flokkene({
        kom: [
            ['ulv', 'ulv', 'ulv'],
            ['ulv', 'ulv', 'ulvleder'],
        ],
        ring: 13,
        ut: 16,
    }),
    elvleir: flokkene({
        kom: [
            ['vakt', 'tusse', 'kaster', 'skjold'],
            ['gloso', 'tusseleder'],
        ],
        plasser: [
            [-10, -5],
            [-3, 5],
            [6, 3],
            [2, -6],
        ],
        ut: 16,
    }),
    elvtroll: flokkene({
        kom: [['troll'], ['tusse', 'tusse']],
        plasser: [[0, 0]],
        sover: true,
        ut: 15,
    }),
    elvbaat: flokkene({
        kom: [
            ['tusse', 'kaster', 'tusse'],
            ['tusse', 'tusseleder'],
        ],
        ut: 14,
    }),
    anders: sjefskamp('anders', 'tusse', []),
    bokbaal: flokkene({
        kom: [
            ['tusse', 'kaster', 'tusse', 'tusse'],
            ['tusse', 'skjold', 'tusseleder'],
        ],
        ganger: 0.82,
        ring: 15,
        ut: 16,
    }),
    bokgrav: flokkene({
        kom: [
            ['draug', 'draug'],
            ['draug', 'draug', 'draug'],
        ],
        ut: 8,
    }),
    bokhaand: flokkene({
        kom: [
            ['edderkopp', 'edderkopp', 'edderkopp'],
            ['edderkopp', 'edderkopp', 'edderkoppleder'],
        ],
        ganger: 0.72,
        ut: 12,
    }),
    bokring: flokkene({
        kom: [
            ['draug', 'draug', 'draug'],
            ['draug', 'gloso', 'draug'],
        ],
        ut: 8,
    }),
    bokskriver,
    husport: flokkene({
        kom: [
            ['edderkopp', 'edderkopp', 'edderkopp'],
            ['edderkopp', 'edderkopp', 'edderkoppleder'],
        ],
        ganger: 0.72,
        ut: 14,
    }),
    hushull: flokkene({
        kom: [
            ['edderkopp', 'edderkopp', 'edderkopp'],
            ['draug', 'draug', 'draug'],
        ],
        ut: 6,
    }),
    hussti: flokkene({
        kom: [
            ['gloso', 'gloso'],
            ['edderkopp', 'gloso', 'edderkopp'],
        ],
        ut: 16,
    }),
    hussnelle: flokkene({
        kom: [
            ['edderkopp', 'edderkopp', 'edderkopp'],
            ['edderkopp', 'gloso', 'edderkopp'],
            ['edderkopp', 'edderkopp', 'edderkoppleder'],
        ],
        ganger: 0.6,
        ut: 19,
        maal: 110,
    }),
    nostemor: sjefskamp(
        'noste',
        'edderkopp',
        [
            ['edderkopp', 'edderkopp'],
            ['edderkopp', 'edderkopp', 'edderkopp'],
        ],
        0.4
    ),
    vevvakt,
    engtyvene,
    tyvene,
    sporene,
    jakten,
    sauetroll,
    krigen,
    skattetusse,
    overfallet,
    ungen,
    raset,
    folgeren,
    kraakene,
};

/* ---------- det spillet og tjeneren kaller ---------- */
export const harManus = (id: string) => id in SKRIFT;
/** De levende monstrene i en hendelse, i samme rekkefølge som de kom. */
export const levende = (m: Pick<Manus, 'nr'>, liste: Kryp[]) =>
    liste
        .filter((k) => k.rolle?.[0] === m.nr && k.t !== 'dod' && k.liv > 0)
        .sort((a, b) => a.rolle![1] - b.rolle![1]);
/** Monstrene er ferdige med hendelsen, og lever videre som alle andre. */
export const slippManus = (m: Pick<Manus, 'nr'>, liste: Kryp[]) => {
    for (const k of levende(m, liste)) {
        k.vei = null;
        k.vaken = 1;
        k.lag = undefined;
    }
};
/** Ett steg. Kalles til hendelsen er glemt, også etter at monstrene er ferdige med sitt. */
export const stegManus = (m: Manus, dt: number, b: Bane) => {
    const s = SKRIFT[m.id];
    m.t += dt;
    m.ft += dt;
    if (!s) return;
    if (!m.over) {
        if (m.n < 0) {
            m.n = 0;
            s.lag?.(new Regi(m, b));
        } else {
            s.flytt?.(new Regi(m, b), dt);
            if (s.steg?.(new Regi(m, b), dt) || m.t > LENGST) m.over = true;
        }
        if (m.over) slippManus(m, b.liste);
    }
    m.tomt = m.n > 0 && !levende(m, b.liste).length;
};
/** Bare det som må gli jevnt, mens tjeneren bestemmer resten. */
export const glidManus = (m: Manus, dt: number, b: Bane) => {
    m.t += dt;
    m.ft += dt;
    if (!m.over && m.n >= 0) SKRIFT[m.id]?.flytt?.(new Regi(m, b), dt);
};
/** En elev gjorde noe som monstrene bryr seg om. */
export const valgManus = (m: Manus, v: string, av: Med, b: Bane) => {
    const for_ = m.over;
    SKRIFT[m.id]?.valg?.(new Regi(m, b), v, av);
    if (m.over && !for_) slippManus(m, b.liste);
};
/** Den monstrene i hendelsen går etter, når det ikke er en elev. */
export const manusmaal = (m: Manus): Mal[] => {
    const p = !m.over && m.n > 0 && SKRIFT[m.id]?.maal?.(m);
    return p ? [{ id: -m.nr, r: 0.5, ute: false, skjult: false, ...p }] : [];
};
export const treffManus = (m: Manus, skade: number, fra: Kryp) =>
    SKRIFT[m.id]?.treff?.(m, skade, fra);
/** Der det skjer nå: hos monstrene, eller i midten. */
export const stedet = (m: Manus, liste: Kryp[]): { x: number; z: number } => {
    const [k] = m.over ? [] : levende(m, liste);
    return k ?? m;
};
const to = (n: number) => Math.round(n * 100) / 100;
/** Det samme manuset, kort nok til å sendes. */
export const kortManus = (m: Manus): Manus => ({
    ...m,
    x: to(m.x),
    z: to(m.z),
    r: to(m.r),
    t: to(m.t),
    ft: to(m.ft),
    styrke: to(m.styrke),
    d: m.d.map(to),
});
const tall = (v: unknown, fra: number, til: number) =>
    typeof v === 'number' && Number.isFinite(v) && v >= fra && v <= til;
/** Så mye mer kan det bli av at dere er mange. Er en hel klasse samlet, skal det fortsatt gå an å slåss. */
export const MERMAKS = 9;
/** Er dette et manus noen kan ha laget på ordentlig? */
export const gyldigManus = (m: Manus): boolean =>
    !!m &&
    typeof m === 'object' &&
    typeof m.id === 'string' &&
    tall(m.nr, 1, 2 ** 52) &&
    tall(m.x, -8000, 8000) &&
    tall(m.z, -8000, 8000) &&
    tall(m.r, -20, 20) &&
    tall(m.fro, 0, 2 ** 31) &&
    tall(m.t, 0, LENGST) &&
    tall(m.fase, 0, 9) &&
    tall(m.ft, 0, LENGST) &&
    tall(m.styrke, 0.3, 8) &&
    tall(m.mer, 0, MERMAKS) &&
    tall(m.flagg, 0, 7) &&
    tall(m.n, -1, 12) &&
    !m.over &&
    Array.isArray(m.d) &&
    m.d.length <= 8 &&
    m.d.every((v) => tall(v, -9000, 9000));
