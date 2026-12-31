// Selve brettet: størrelser, rader, kolonner og bokser. Ren regning, ingen React.
// Et brett er en liste med tall, rute for rute. 0 er en tom rute.
// Notater er ett tall per rute der bit n betyr «n kan stå her».

export type Size = 4 | 6 | 9;
export type Grid = number[];
export type UnitKind = 'row' | 'col' | 'box';

export interface Unit {
    kind: UnitKind;
    index: number;
    cells: number[];
}

export interface Shape {
    size: Size;
    boxRows: number;
    boxCols: number;
    units: Unit[];
    /** Raden, kolonnen og boksen til hver rute, i den rekkefølgen. */
    unitsOf: Unit[][];
    /** Alle rutene som ikke kan ha samme tall som ruta selv. */
    peers: number[][];
    digits: number[];
    /** Notatet der alle tallene er med. */
    all: number;
}

function makeShape(size: Size, boxRows: number, boxCols: number): Shape {
    const digits = Array.from({ length: size }, (_, i) => i + 1);
    const cells = Array.from({ length: size * size }, (_, i) => i);
    const row = (c: number) => Math.floor(c / size);
    const col = (c: number) => c % size;
    const box = (c: number) =>
        Math.floor(row(c) / boxRows) * (size / boxCols) + Math.floor(col(c) / boxCols);
    const make = (kind: UnitKind, of: (c: number) => number): Unit[] =>
        digits.map((d) => ({ kind, index: d - 1, cells: cells.filter((c) => of(c) === d - 1) }));
    const units = [...make('row', row), ...make('col', col), ...make('box', box)];
    const unitsOf = cells.map((c) => units.filter((unit) => unit.cells.includes(c)));
    const peers = cells.map((c) => [
        ...new Set(unitsOf[c].flatMap((unit) => unit.cells).filter((other) => other !== c)),
    ]);
    const all = digits.reduce((mask, d) => mask | (1 << d), 0);
    return { size, boxRows, boxCols, units, unitsOf, peers, digits, all };
}

export const SHAPES: Record<Size, Shape> = {
    4: makeShape(4, 2, 2),
    6: makeShape(6, 2, 3),
    9: makeShape(9, 3, 3),
};

export const shapeOf = (grid: Grid): Shape => SHAPES[Math.sqrt(grid.length) as Size];

/** «12.4 .... » blir et brett. Punktum er tom rute, mellomrom og linjeskift hoppes over. */
export const parse = (text: string): Grid =>
    [...text.replace(/\s/g, '')].map((sign) => (sign === '.' ? 0 : Number(sign)));

export const format = (grid: Grid): string => grid.map((d) => d || '.').join('');

export const has = (mask: number, digit: number) => (mask & (1 << digit)) !== 0;

export const digitsIn = (mask: number): number[] => {
    const found: number[] = [];
    for (let d = 1; d <= 9; d++) if (has(mask, d)) found.push(d);
    return found;
};

/** Hvilke tall reglene tillater i hver tomme rute. */
export function candidates(grid: Grid): number[] {
    const { peers, all } = shapeOf(grid);
    return grid.map((value, cell) => {
        if (value) return 0;
        let mask = all;
        for (const peer of peers[cell]) mask &= ~(1 << grid[peer]);
        return mask;
    });
}

/** Rutene som gjør at tallet ikke kan stå her. Tom liste: ingen regel brytes. */
export const conflicts = (grid: Grid, cell: number, digit: number): number[] =>
    shapeOf(grid).peers[cell].filter((peer) => grid[peer] === digit);
