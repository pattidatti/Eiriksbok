// Kartet og veiene. Ingen tegning og ingen React her, så robotene i scripts/nettverk-verden-sim.mts
// spiller nøyaktig samme spill som eleven.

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

/** Noe som skjedde, til lyd og animasjon. Tegneren tømmer lista. */
export interface Hendelse {
    type: string;
    by?: string;
    skip?: number;
    vare?: string;
    tekst?: string;
    tall?: number;
}

export const STEG = 1 / 30;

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
