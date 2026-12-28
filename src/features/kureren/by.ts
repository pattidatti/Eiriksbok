// Et kart. '#' er hus eller tett skog, '.' er åpent, 'p' er et portrom (eller et kratt) å gjemme seg i.
// Månen står øverst til venstre, så alt høyt kaster skygge én rute mot høyre og nedover.

export interface Punkt {
    x: number;
    y: number;
}

/** Midten av en rute. */
export const midt = (x: number, y: number): Punkt => ({ x: x + 0.5, y: y + 0.5 });

export class By {
    readonly bredde: number;
    readonly hoyde: number;
    readonly tema: 'by' | 'skog';
    private tegning: string[];

    constructor(tegning: string[], tema: 'by' | 'skog' = 'by') {
        this.tegning = tegning;
        this.bredde = tegning[0].length;
        this.hoyde = tegning.length;
        this.tema = tema;
    }

    private paa = (x: number, y: number) => this.tegning[Math.floor(y)]?.[Math.floor(x)] ?? '#';
    erHus = (x: number, y: number) => this.paa(x, y) === '#';
    erPortrom = (x: number, y: number) => this.paa(x, y) === 'p';
    erSkygge = (x: number, y: number) =>
        this.erPortrom(x, y) ||
        this.erHus(x - 1, y) ||
        this.erHus(x, y - 1) ||
        this.erHus(x - 1, y - 1);

    /** Korteste vei i ruter, uten startruta. Tom liste hvis målet ikke kan nås. */
    finnVei = (fra: Punkt, til: Punkt): Punkt[] => {
        const b = this.bredde;
        const start = Math.floor(fra.y) * b + Math.floor(fra.x);
        const maal = Math.floor(til.y) * b + Math.floor(til.x);
        if (start === maal) return [];
        const forrige = new Map<number, number>([[start, -1]]);
        const ko = [start];
        for (let i = 0; i < ko.length && !forrige.has(maal); i++) {
            const x = ko[i] % b;
            const y = Math.floor(ko[i] / b);
            for (const [dx, dy] of [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
            ]) {
                const n = (y + dy) * b + x + dx;
                if (this.erHus(x + dx, y + dy) || forrige.has(n)) continue;
                forrige.set(n, ko[i]);
                ko.push(n);
            }
        }
        if (!forrige.has(maal)) return [];
        const vei: Punkt[] = [];
        for (let n = maal; n !== start; n = forrige.get(n)!)
            vei.unshift(midt(n % b, Math.floor(n / b)));
        return vei;
    };

    /** Hvor langt en rett strek kommer før den treffer noe høyt. */
    straale = (fra: Punkt, vinkel: number, lengde: number): number => {
        const dx = Math.cos(vinkel);
        const dy = Math.sin(vinkel);
        for (let d = 0; d < lengde; d += 0.08)
            if (this.erHus(fra.x + dx * d, fra.y + dy * d)) return d;
        return lengde;
    };

    friSikt = (a: Punkt, b: Punkt) => {
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        return this.straale(a, Math.atan2(b.y - a.y, b.x - a.x), d) >= d;
    };

    /** Er det plass til å gå rett fram, også på hver side av streken? */
    friBane = (a: Punkt, b: Punkt) =>
        [
            [0.29, 0.29],
            [-0.29, 0.29],
            [0.29, -0.29],
            [-0.29, -0.29],
        ].every(([x, y]) => this.friSikt({ x: a.x + x, y: a.y + y }, { x: b.x + x, y: b.y + y }));
}
