// Det alle kapitlene deler: kartet, rutene og skipene. Ingen tegning og ingen React her,
// så robotene i scripts/nettverk-sim.mts spiller nøyaktig samme spill som eleven.

export interface By {
    id: string;
    navn: string;
    x: number;
    y: number;
    /** Navnet står over byen i stedet for under. */
    over: boolean;
}

export interface Kart {
    id: string;
    bredde: number;
    hoyde: number;
    land: string;
    byer: By[];
    /** «a|b» → x,y,x,y ... langs sjøveien fra a til b. */
    veier: Record<string, number[]>;
}

export interface Vei {
    p: number[];
    /** Avstand fra start til hvert punkt. */
    l: number[];
    lengde: number;
}

export interface Skip {
    id: number;
    rute: number;
    fra: string;
    til: string;
    /** Hvor langt skipet har kommet på veien fra → til. */
    d: number;
    retning: 1 | -1;
    /** Sekunder igjen ved kai. Over 0 ligger skipet i `fra`. */
    kai: number;
}

export interface Rute {
    id: number;
    stopp: string[];
}

/** Noe som skjedde, til lyd og animasjon. Tegneren tømmer lista. */
export interface Hendelse {
    type: string;
    by?: string;
    skip?: number;
    vare?: string;
    tekst?: string;
    tall?: number;
}

export type Rng = () => number;

export const STEG = 1 / 30;

/** Fast tilfeldighet (mulberry32): samme frø gir samme runde. */
export function lagRng(fro: number): Rng {
    let a = fro >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), a | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export class Sjokart {
    readonly byer = new Map<string, By>();
    private readonly veier = new Map<string, Vei>();

    readonly kart: Kart;

    constructor(kart: Kart) {
        this.kart = kart;
        for (const b of kart.byer) this.byer.set(b.id, b);
        for (const [k, p] of Object.entries(kart.veier)) {
            const [a, b] = k.split('|');
            this.veier.set(k, maal(p));
            const snudd: number[] = [];
            for (let i = p.length - 2; i >= 0; i -= 2) snudd.push(p[i], p[i + 1]);
            this.veier.set(`${b}|${a}`, maal(snudd));
        }
    }

    by(id: string): By {
        const b = this.byer.get(id);
        if (!b) throw new Error(`Ukjent by: ${id}`);
        return b;
    }

    /** Går det et skip rett mellom byene? De lengste turene må gå innom en by på veien. */
    har(a: string, b: string) {
        return this.veier.has(`${a}|${b}`);
    }
    vei(a: string, b: string): Vei {
        const v = this.veier.get(`${a}|${b}`);
        if (!v) throw new Error(`Ingen vei: ${a}-${b}`);
        return v;
    }
}

function maal(p: number[]): Vei {
    const l = [0];
    for (let i = 2; i < p.length; i += 2)
        l.push(l[l.length - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]));
    return { p, l, lengde: l[l.length - 1] };
}

/** Punkt og retning et stykke ut på en vei. */
export function punktPaa(v: Vei, d: number): { x: number; y: number; vinkel: number } {
    // Første punkt som ligger lenger ute enn d
    let [i, j] = [1, v.l.length - 1];
    while (i < j) {
        const m = (i + j) >> 1;
        if (v.l[m] < d) i = m + 1;
        else j = m;
    }
    const t = Math.max(0, Math.min(1, (d - v.l[i - 1]) / (v.l[i] - v.l[i - 1] || 1)));
    const [ax, ay, bx, by] = [v.p[i * 2 - 2], v.p[i * 2 - 1], v.p[i * 2], v.p[i * 2 + 1]];
    return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, vinkel: Math.atan2(by - ay, bx - ax) };
}

/** Neste stopp for et skip som ligger i `fra`. Snur i enden av ruta. */
export function nesteStopp(
    r: Rute,
    s: Skip,
    apen: (id: string) => boolean = () => true
): { til: string; retning: 1 | -1 } | null {
    const i = r.stopp.indexOf(s.fra);
    if (i < 0) return null;
    for (const ret of [s.retning, -s.retning as 1 | -1])
        for (let j = i + ret; j >= 0 && j < r.stopp.length; j += ret)
            if (apen(r.stopp[j])) return { til: r.stopp[j], retning: ret };
    return null;
}
