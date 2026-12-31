// Lager brettene til Sudoku på Øving: src/features/sudoku/bank.ts.
//
//   npx tsx scripts/sudoku-bank.mts
//
// To ting havner i banken:
//   PUZZLES    hele brett, sortert etter hvilke knep de krever
//   EXAMPLES   stillinger der ett bestemt knep er det eleven trenger, til leksjonene
//
// Alt kommer fra samme frø, så to kjøringer gir samme fil. Endres en stilling, må eleven ikke
// merke det: leksjonene regner ut forklaringen selv fra stillingen (se lessons.ts).

import { writeFileSync } from 'node:fs';
import {
    candidates,
    digitsIn,
    format,
    has,
    SHAPES,
    type Grid,
    type Size,
} from '../src/features/sudoku/grid';
import { reshuffle, seeded, shuffled } from '../src/features/sudoku/random';
import {
    apply,
    nextStep,
    solve,
    stepsWith,
    type Step,
    type Technique,
} from '../src/features/sudoku/solver';

const random = seeded(20261231);

function fullGrid(size: Size): Grid {
    const { boxRows, boxCols } = SHAPES[size];
    // På 4×4 holder ett mønster som stokkes. Større brett fylles rute for rute.
    if (size === 4) {
        const base = Array.from({ length: 16 }, (_, c) => {
            const row = Math.floor(c / 4);
            return (((row % boxRows) * boxCols + Math.floor(row / boxRows) + (c % 4)) % 4) + 1;
        });
        return reshuffle(base, random);
    }
    const grid: Grid = Array(size * size).fill(0);
    const fill = (): boolean => {
        const notes = candidates(grid);
        let best = -1;
        for (let c = 0; c < grid.length; c++) {
            if (grid[c]) continue;
            if (best < 0 || digitsIn(notes[c]).length < digitsIn(notes[best]).length) best = c;
        }
        if (best < 0) return true;
        for (const d of shuffled(digitsIn(notes[best]), random)) {
            grid[best] = d;
            if (fill()) return true;
        }
        grid[best] = 0;
        return false;
    };
    fill();
    return grid;
}

/** Fjerner tall så lenge brettet fortsatt kan løses med de tillatte knepene. */
function dig(size: Size, allowed: Technique[], givens: number): Grid {
    const grid = fullGrid(size);
    let left = grid.length;
    for (const cell of shuffled([...grid.keys()], random)) {
        if (left <= givens) break;
        const old = grid[cell];
        grid[cell] = 0;
        if (solve(grid, allowed).solved) left--;
        else grid[cell] = old;
    }
    return grid;
}

interface Recipe {
    size: Size;
    count: number;
    /** Brettet skal ha mellom så mange tall fra start. */
    givens: [number, number];
    allowed: Technique[];
    /** Minst ett av disse knepene må trengs. */
    needs?: Technique[];
}

const EASY: Technique[] = ['last', 'box'];
const SINGLES: Technique[] = ['last', 'box', 'line', 'only'];
const NOTES: Technique[] = [...SINGLES, 'point', 'pair'];
const ALL: Technique[] = [...NOTES, 'hiddenPair', 'xwing'];

const RECIPES: Record<string, Recipe> = {
    four1: { size: 4, count: 4, givens: [11, 11], allowed: ['last'] },
    four2: { size: 4, count: 4, givens: [8, 8], allowed: ['last', 'box', 'only'] },
    four3: { size: 4, count: 4, givens: [5, 5], allowed: SINGLES },
    six1: { size: 6, count: 4, givens: [25, 25], allowed: EASY },
    six2: { size: 6, count: 4, givens: [16, 16], allowed: ['last', 'box', 'line'] },
    rolig: { size: 9, count: 24, givens: [47, 47], allowed: EASY },
    lett: { size: 9, count: 30, givens: [38, 38], allowed: ['last', 'box', 'line'] },
    middels: { size: 9, count: 30, givens: [27, 31], allowed: SINGLES, needs: ['only'] },
    vanskelig: { size: 9, count: 30, givens: [22, 30], allowed: NOTES, needs: ['point', 'pair'] },
    ekspert: { size: 9, count: 30, givens: [20, 30], allowed: ALL, needs: ['hiddenPair', 'xwing'] },
};

const puzzles: Record<string, string[]> = {};
for (const [id, { size, count, givens, allowed, needs }] of Object.entries(RECIPES)) {
    const found = new Set<string>();
    while (found.size < count) {
        const grid = dig(size, allowed, givens[0]);
        if (grid.filter(Boolean).length > givens[1]) continue;
        const { used } = solve(grid, allowed);
        if (needs && !needs.some((technique) => used[technique])) continue;
        found.add(format(grid));
    }
    puzzles[id] = [...found];
    console.log(id, found.size);
}

// ---------------------------------------------------------------------------
// Stillinger til leksjonene

interface Example {
    grid: string;
    cells: number[];
    digit?: number;
}

/** Går gjennom et brett steg for steg og ser på hver stilling underveis. */
function* positions(size: Size, allowed: Technique[], givens: number) {
    for (;;) {
        const grid = dig(size, allowed, givens);
        const notes = candidates(grid);
        for (;;) {
            const step = nextStep(grid, notes, { allowed });
            if (!step) break;
            yield { grid: grid.slice(), notes: notes.slice() };
            apply(step, grid, notes);
        }
    }
}

const filled = (grid: Grid) => grid.filter(Boolean).length;

/** Stillinger der tallet kan plasseres, og der grunnen er tydelig på brettet. */
function placing(
    size: Size,
    technique: Technique,
    count: number,
    good: (step: Step, grid: Grid) => boolean
): Example[] {
    const found: Example[] = [];
    for (const { grid } of positions(size, SINGLES, size === 9 ? 30 : 14)) {
        const step = shuffled(stepsWith(technique, grid), random).find((s) => good(s, grid));
        if (!step) continue;
        // Forskjellige tall i eksemplene, så ikke alt handler om det samme.
        if (found.some(({ digit }) => digit === step.digits[0])) continue;
        found.push({ grid: format(grid), cells: [step.place!.cell], digit: step.digits[0] });
        if (found.length === count) return found;
    }
    return found;
}

/** Alle plassene til ett tall kan finnes med streker, én etter én. */
function everyPlace(size: Size, missing: number, count: number): Example[] {
    const found: Example[] = [];
    for (const { grid } of positions(size, SINGLES, size === 9 ? 34 : 14)) {
        for (const digit of SHAPES[size].digits) {
            if (size - grid.filter((d) => d === digit).length !== missing) continue;
            const work = grid.slice();
            const cells: number[] = [];
            for (;;) {
                const step = stepsWith('box', work).find((s) => s.digits[0] === digit);
                if (!step) break;
                work[step.place!.cell] = digit;
                cells.push(step.place!.cell);
            }
            if (cells.length !== missing || found.some((one) => one.digit === digit)) continue;
            found.push({ grid: format(grid), cells, digit });
            break;
        }
        if (found.length >= count) return found;
    }
    return found;
}

/**
 * Stillinger der knepet stryker notater, og der det rett etterpå finnes et tall å sette inn
 * på akkurat det stedet eleven ser på.
 */
function striking(
    technique: Technique,
    count: number,
    good: (step: Step, grid: Grid, next: Step) => boolean
): Example[] {
    const found: Example[] = [];
    for (const { grid } of positions(9, ALL, 22)) {
        const notes = candidates(grid);
        // Bare rene stillinger: ingen notater er strøket fra før.
        if (SINGLES.some((single) => stepsWith(single, grid, notes).length > 0)) continue;
        const steps = stepsWith(technique, grid, notes);
        for (const step of shuffled(steps, random)) {
            // Eleven skal lete etter ett mønster. Da må det ikke finnes et annet som også stemmer.
            const twin = steps.some(
                (other) =>
                    (technique === 'xwing'
                        ? other.digits[0] === step.digits[0]
                        : other.unit === step.unit && technique === 'pair') &&
                    other.pattern.some((cell) => !step.pattern.includes(cell))
            );
            if (twin) continue;
            const after = notes.slice();
            apply(step, grid.slice(), after);
            const next = followUp(technique, step, grid, after);
            if (!next || !good(step, grid, next)) continue;
            const last = found.at(-1);
            if (last && last.digit === step.digits[0]) continue;
            found.push({ grid: format(grid), cells: step.pattern, digit: step.digits[0] });
            break;
        }
        if (found.length === count) return found;
    }
    return found;
}

function followUp(technique: Technique, step: Step, grid: Grid, notes: number[]) {
    if (technique === 'pair') {
        return stepsWith('only', grid, notes).find(({ place }) =>
            step.unit.cells.includes(place!.cell)
        );
    }
    const places = [...stepsWith('box', grid, notes), ...stepsWith('line', grid, notes)];
    if (technique === 'hiddenPair') {
        return places.find(
            ({ unit }) => unit.kind === step.unit.kind && unit.index === step.unit.index
        );
    }
    return places.find(({ digits }) => digits[0] === step.digits[0]);
}

const empties = (step: Step, grid: Grid) => step.unit.cells.filter((c) => !grid[c]).length;

const examples: Record<string, Example[]> = {
    sixBox: placing(6, 'box', 4, (s, g) => s.because.length === 2 && empties(s, g) >= 4),
    sixAll: everyPlace(6, 4, 1),
    nineLast: ['row', 'col', 'box'].flatMap((kind) =>
        placing(9, 'last', 1, (s, g) => s.unit.kind === kind && filled(g) < 60)
    ),
    box: placing(
        9,
        'box',
        5,
        (s, g) => s.because.length >= 3 && empties(s, g) >= 5 && filled(g) < 50
    ),
    all: everyPlace(9, 5, 2),
    line: ['row', 'col', 'row', 'col'].flatMap((kind) =>
        placing(
            9,
            'line',
            1,
            (s, g) => s.unit.kind === kind && s.because.length >= 3 && empties(s, g) >= 4
        )
    ),
    only: placing(9, 'only', 4, (s, g) => {
        const own = SHAPES[9].unitsOf[s.place!.cell].map(
            ({ cells }) => cells.filter((c) => g[c]).length
        );
        return !s.fromNotes && filled(g) < 50 && own.every((n) => n >= 3 && n <= 6);
    }),
    notes: [2, 3, 3].map((size) => {
        for (const { grid } of positions(9, SINGLES, 32)) {
            const cell = candidates(grid).findIndex((mask) => digitsIn(mask).length === size);
            if (cell >= 0 && random() < 0.3) return { grid: format(grid), cells: [cell] };
        }
        throw new Error('umulig');
    }),
    point: striking(
        'point',
        3,
        (s, _, next) => s.unit.kind === 'box' && next.unit.kind === 'box' && s.remove.length >= 2
    ),
    pair: striking('pair', 3, (s, g) => empties(s, g) >= 4 && empties(s, g) <= 6),
    hiddenPair: striking('hiddenPair', 3, (s, g) => empties(s, g) >= 5 && empties(s, g) <= 7),
    xwing: striking('xwing', 3, (s, g) => {
        const notes = candidates(g);
        return notes.filter((mask) => has(mask, s.digits[0])).length <= 20;
    }),
};
for (const [id, list] of Object.entries(examples)) console.log(id, list.length);

const list = (items: string[]) => items.map((item) => `        ${item},\n`).join('');
const file = `// Laget av scripts/sudoku-bank.mts. Ikke rediger for hånd.

export const PUZZLES = {
${Object.entries(puzzles)
    .map(([id, grids]) => `    ${id}: [\n${list(grids.map((g) => `'${g}'`))}    ],\n`)
    .join('')}};

export interface Example {
    grid: string;
    /** Ruta eller rutene leksjonen handler om. */
    cells: number[];
    digit?: number;
}

export const EXAMPLES = {
${Object.entries(examples)
    .map(
        ([id, items]) =>
            `    ${id}: [\n${list(
                items.map(
                    ({ grid, cells, digit }) =>
                        `{ grid: '${grid}', cells: [${cells.join(', ')}]${digit ? `, digit: ${digit}` : ''} }`
                )
            )}    ],\n`
    )
    .join('')}} satisfies Record<string, Example[]>;
`;
writeFileSync(new URL('../src/features/sudoku/bank.ts', import.meta.url), file);
