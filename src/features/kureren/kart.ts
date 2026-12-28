// Byen i gråboksen. '#' er hus, '.' er gate, 'p' er portrom.
// Månen står øverst til venstre, så husene kaster skygge én rute mot høyre og nedover.

export interface Punkt {
    x: number;
    y: number;
}

const TEGNING = [
    '################################',
    '#..............................#',
    '#..............................#',
    '#..######..#####..##.##..####..#',
    '#..######..####p..##.##..####..#',
    '#..........#####..##.##........#',
    '#..######..p####..##.##..####..#',
    '#..######..#####..##.##..####..#',
    '#..............................#',
    '#..............................#',
    '#..###.##..........#####..###..#',
    '#..###.##..........p####..###..#',
    '#..###.##....##...............p#',
    '#..###.p#..........#####..###..#',
    '#..###.##..........####p..###..#',
    '#..............................#',
    'p..............................#',
    '################################',
];

export const BREDDE = TEGNING[0].length;
export const HOYDE = TEGNING.length;

const tegnPaa = (x: number, y: number) => TEGNING[y]?.[x] ?? '#';
export const erHus = (x: number, y: number) => tegnPaa(Math.floor(x), Math.floor(y)) === '#';
export const erPortrom = (x: number, y: number) => tegnPaa(Math.floor(x), Math.floor(y)) === 'p';
export const erSkygge = (x: number, y: number) => {
    const rx = Math.floor(x);
    const ry = Math.floor(y);
    return erPortrom(rx, ry) || erHus(rx - 1, ry) || erHus(rx, ry - 1) || erHus(rx - 1, ry - 1);
};

export type StedId = 'kari' | 'olav' | 'trapp' | 'baat';

export interface Sted extends Punkt {
    id: StedId;
    navn: string;
    /** Et menneske åpner døra og ser hvem du er. Et gjemmested gjør ikke det. */
    serDeg: boolean;
    /** Runden vakta går dagen etter at stedet er brukt. */
    post: Punkt[];
}

const midt = (x: number, y: number): Punkt => ({ x: x + 0.5, y: y + 0.5 });

/** Et portrom, så eleven alltid kan stå trygt og se an vaktene før natta begynner. */
export const HJEM = midt(0, 16);
export const TRYKKERI = midt(13, 8);

export const STEDER: Sted[] = [
    {
        id: 'kari',
        navn: 'Kari',
        serDeg: true,
        ...midt(20, 9),
        post: [midt(21, 9), midt(24, 9)],
    },
    {
        id: 'olav',
        navn: 'Olav',
        serDeg: true,
        ...midt(26, 8),
        post: [midt(24, 8), midt(28, 8)],
    },
    {
        id: 'trapp',
        navn: 'Under trappa',
        serDeg: false,
        ...midt(1, 1),
        post: [midt(1, 2), midt(4, 2)],
    },
    {
        id: 'baat',
        navn: 'Under båten',
        serDeg: false,
        ...midt(30, 16),
        post: [midt(30, 15), midt(27, 15)],
    },
];

export const finnSted = (id: StedId) => STEDER.find((s) => s.id === id)!;

/** Rundene vaktene går hver natt. */
export const FASTE_RUNDER: Punkt[][] = [
    [midt(10, 8), midt(17, 8), midt(17, 2), midt(10, 2)],
    [midt(24, 9), midt(24, 15), midt(17, 15), midt(17, 9)],
];

/** Vaktene som leter ved huset ditt når noen har røpet deg. */
export const HJEMMEVAKTER: Punkt[][] = [
    [midt(8, 15), midt(2, 15), midt(2, 9), midt(8, 9)],
    [midt(9, 2), midt(9, 9), midt(2, 9), midt(2, 2)],
];

/** Korteste vei i ruter, uten startruta. Tom liste hvis målet ikke kan nås. */
export const finnVei = (fra: Punkt, til: Punkt): Punkt[] => {
    const start = Math.floor(fra.y) * BREDDE + Math.floor(fra.x);
    const maal = Math.floor(til.y) * BREDDE + Math.floor(til.x);
    if (start === maal) return [];
    const forrige = new Map<number, number>([[start, -1]]);
    const ko = [start];
    for (let i = 0; i < ko.length && !forrige.has(maal); i++) {
        const x = ko[i] % BREDDE;
        const y = Math.floor(ko[i] / BREDDE);
        for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
        ]) {
            const n = (y + dy) * BREDDE + x + dx;
            if (erHus(x + dx, y + dy) || forrige.has(n)) continue;
            forrige.set(n, ko[i]);
            ko.push(n);
        }
    }
    if (!forrige.has(maal)) return [];
    const vei: Punkt[] = [];
    for (let n = maal; n !== start; n = forrige.get(n)!)
        vei.unshift(midt(n % BREDDE, Math.floor(n / BREDDE)));
    return vei;
};

/** Hvor langt en rett strek kommer før den treffer et hus. */
export const straale = (fra: Punkt, vinkel: number, lengde: number): number => {
    const dx = Math.cos(vinkel);
    const dy = Math.sin(vinkel);
    for (let d = 0; d < lengde; d += 0.08) if (erHus(fra.x + dx * d, fra.y + dy * d)) return d;
    return lengde;
};

export const friSikt = (a: Punkt, b: Punkt) => {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    return straale(a, Math.atan2(b.y - a.y, b.x - a.x), d) >= d;
};

/** Er det plass til å gå rett fram, også på hver side av streken? */
export const friBane = (a: Punkt, b: Punkt) =>
    [
        [0.29, 0.29],
        [-0.29, 0.29],
        [0.29, -0.29],
        [-0.29, -0.29],
    ].every(([x, y]) => friSikt({ x: a.x + x, y: a.y + y }, { x: b.x + x, y: b.y + y }));
