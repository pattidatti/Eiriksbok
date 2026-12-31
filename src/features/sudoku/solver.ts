// Løser sudoku slik et menneske gjør: ett steg om gangen, og alltid det letteste knepet først.
// Hintene, leksjonene og vanskelighetsgraden bygger alle på stegene herfra. Derfor kan et brett
// aldri kreve noe annet enn knepene i TECHNIQUES.

import { candidates, digitsIn, has, shapeOf, type Grid, type Unit } from './grid';

/** Fra lettest til vanskeligst. */
export const TECHNIQUES = [
    'last', // siste tomme rute i en rad, kolonne eller boks
    'box', // tallet har bare én plass i boksen
    'line', // tallet har bare én plass i raden eller kolonnen
    'only', // bare ett tall passer i ruta
    'point', // tallet må stå på én linje i boksen, og stenger resten av linja
    'pair', // to ruter med de samme to notatene
    'hiddenPair', // to tall som bare har de samme to rutene
    'xwing', // tallet danner et rektangel over to rader og to kolonner
] as const;

export type Technique = (typeof TECHNIQUES)[number];

export interface Mark {
    cell: number;
    digit: number;
}

export interface Step {
    technique: Technique;
    /** Tallene det handler om. */
    digits: number[];
    /** Tallet som kan settes inn. Mangler når steget bare stryker notater. */
    place?: Mark;
    /** Notatene som kan strykes. */
    remove: Mark[];
    /** Raden, kolonnen eller boksen eleven skal se på. */
    unit: Unit;
    /** Linja eller boksen notatene strykes fra (bare `point`). */
    other?: Unit;
    /** Rutene som er selve mønsteret: tvillingene, rektangelet. */
    pattern: number[];
    /** Tall på brettet som er grunnen til at det må være slik. */
    because: number[];
    /** Strek fra et tall til en rute det stenger. */
    lines: [number, number][];
    /** Grunnen står i notatene, ikke i tallene på brettet. */
    fromNotes: boolean;
}

const count = (mask: number) => digitsIn(mask).length;
const bit = (digit: number) => 1 << digit;

/** Færrest mulig like tall som til sammen stenger alle de andre tomme rutene. */
function blockers(grid: Grid, cells: number[], digit: number) {
    const { peers } = shapeOf(grid);
    const left = new Set(cells);
    const because: number[] = [];
    const lines: [number, number][] = [];
    const sources = grid.flatMap((value, cell) => (value === digit ? [cell] : []));
    while (left.size > 0) {
        let best: { source: number; hits: number[] } | null = null;
        for (const source of sources) {
            const hits = peers[source].filter((cell) => left.has(cell));
            if (hits.length > (best?.hits.length ?? 0)) best = { source, hits };
        }
        if (!best) return { because, lines, complete: false };
        because.push(best.source);
        for (const hit of best.hits) {
            left.delete(hit);
            lines.push([best.source, hit]);
        }
    }
    return { because, lines, complete: true };
}

function lastSteps(grid: Grid): Step[] {
    const { units, digits } = shapeOf(grid);
    return units.flatMap((unit) => {
        const empty = unit.cells.filter((cell) => !grid[cell]);
        if (empty.length !== 1) return [];
        const digit = digits.find((d) => !unit.cells.some((cell) => grid[cell] === d))!;
        return [
            {
                technique: 'last' as const,
                digits: [digit],
                place: { cell: empty[0], digit },
                remove: [],
                unit,
                pattern: [],
                because: unit.cells.filter((cell) => grid[cell]),
                lines: [],
                fromNotes: false,
            },
        ];
    });
}

function onePlaceSteps(grid: Grid, notes: number[], technique: 'box' | 'line'): Step[] {
    const { units, digits } = shapeOf(grid);
    const steps: Step[] = [];
    for (const unit of units) {
        if ((unit.kind === 'box') !== (technique === 'box')) continue;
        for (const digit of digits) {
            const open = unit.cells.filter((cell) => has(notes[cell], digit));
            if (open.length !== 1) continue;
            const others = unit.cells.filter((cell) => !grid[cell] && cell !== open[0]);
            const { because, lines, complete } = blockers(grid, others, digit);
            steps.push({
                technique,
                digits: [digit],
                place: { cell: open[0], digit },
                remove: [],
                unit,
                pattern: [],
                because,
                lines,
                fromNotes: !complete,
            });
        }
    }
    return steps;
}

function onlySteps(grid: Grid, notes: number[]): Step[] {
    const { peers, unitsOf, digits } = shapeOf(grid);
    return grid.flatMap((value, cell) => {
        if (value || count(notes[cell]) !== 1) return [];
        const [digit] = digitsIn(notes[cell]);
        const because = digits.flatMap((d) => {
            if (d === digit) return [];
            const source = peers[cell].find((peer) => grid[peer] === d);
            return source === undefined ? [] : [source];
        });
        return [
            {
                technique: 'only' as const,
                digits: [digit],
                place: { cell, digit },
                remove: [],
                unit: unitsOf[cell][2],
                pattern: [],
                because,
                lines: [],
                fromNotes: because.length < digits.length - 1,
            },
        ];
    });
}

const notesStep = (
    step: Pick<Step, 'technique' | 'digits' | 'remove' | 'unit' | 'pattern' | 'other'>
): Step => ({ ...step, because: [], lines: [], fromNotes: true });

/** Notatene for tallene i `digits` som kan strykes i `cells`. */
const strike = (notes: number[], cells: number[], digits: number[]): Mark[] =>
    cells.flatMap((cell) =>
        digits.filter((d) => has(notes[cell], d)).map((digit) => ({ cell, digit }))
    );

function pointSteps(grid: Grid, notes: number[]): Step[] {
    const { units, unitsOf, digits } = shapeOf(grid);
    const steps: Step[] = [];
    for (const unit of units) {
        for (const digit of digits) {
            const open = unit.cells.filter((cell) => has(notes[cell], digit));
            if (open.length < 2) continue;
            for (const other of unitsOf[open[0]]) {
                // En rad og en kolonne deler bare én rute, så den ene av de to er alltid en boks.
                if (other === unit || !open.every((cell) => other.cells.includes(cell))) continue;
                const rest = other.cells.filter((cell) => !unit.cells.includes(cell));
                const remove = strike(notes, rest, [digit]);
                if (remove.length === 0) continue;
                steps.push(
                    notesStep({
                        technique: 'point',
                        digits: [digit],
                        remove,
                        unit,
                        other,
                        pattern: open,
                    })
                );
            }
        }
    }
    return steps;
}

const pairsOf = <T>(items: T[]): [T, T][] =>
    items.flatMap((a, i) => items.slice(i + 1).map((b): [T, T] => [a, b]));

function pairSteps(grid: Grid, notes: number[]): Step[] {
    return shapeOf(grid).units.flatMap((unit) =>
        pairsOf(unit.cells.filter((cell) => count(notes[cell]) === 2))
            .filter(([a, b]) => notes[a] === notes[b])
            .flatMap((pattern) => {
                const digits = digitsIn(notes[pattern[0]]);
                const rest = unit.cells.filter((cell) => !pattern.includes(cell));
                const remove = strike(notes, rest, digits);
                if (remove.length === 0) return [];
                return [notesStep({ technique: 'pair', digits, remove, unit, pattern })];
            })
    );
}

function hiddenPairSteps(grid: Grid, notes: number[]): Step[] {
    const { units, digits: allDigits } = shapeOf(grid);
    return units.flatMap((unit) => {
        const places = (digit: number) => unit.cells.filter((cell) => has(notes[cell], digit));
        return pairsOf(allDigits.filter((digit) => places(digit).length === 2)).flatMap(
            (digits) => {
                const pattern = places(digits[0]);
                if (!places(digits[1]).every((cell) => pattern.includes(cell))) return [];
                const others = allDigits.filter((d) => !digits.includes(d));
                const remove = strike(notes, pattern, others);
                if (remove.length === 0) return [];
                return [notesStep({ technique: 'hiddenPair', digits, remove, unit, pattern })];
            }
        );
    });
}

function xwingSteps(grid: Grid, notes: number[]): Step[] {
    const { units, unitsOf, digits, size } = shapeOf(grid);
    const steps: Step[] = [];
    for (const [kind, across] of [
        ['row', 1],
        ['col', 0],
    ] as const) {
        const lines = units.filter((unit) => unit.kind === kind);
        const spot = (cell: number) => (across === 1 ? cell % size : Math.floor(cell / size));
        for (const digit of digits) {
            const two = lines
                .map((unit) => ({ unit, open: unit.cells.filter((c) => has(notes[c], digit)) }))
                .filter(({ open }) => open.length === 2);
            for (const [a, b] of pairsOf(two)) {
                if (!a.open.every((cell, i) => spot(cell) === spot(b.open[i]))) continue;
                const pattern = [...a.open, ...b.open];
                const rest = a.open
                    .flatMap((cell) => unitsOf[cell][across].cells)
                    .filter((cell) => !pattern.includes(cell));
                const remove = strike(notes, rest, [digit]);
                if (remove.length === 0) continue;
                steps.push(
                    notesStep({
                        technique: 'xwing',
                        digits: [digit],
                        remove,
                        unit: a.unit,
                        other: b.unit,
                        pattern,
                    })
                );
            }
        }
    }
    return steps;
}

/** Alle stegene som finnes akkurat nå med ett bestemt knep. */
export function stepsWith(technique: Technique, grid: Grid, notes = candidates(grid)): Step[] {
    switch (technique) {
        case 'last':
            return lastSteps(grid);
        case 'box':
        case 'line':
            return onePlaceSteps(grid, notes, technique);
        case 'only':
            return onlySteps(grid, notes);
        case 'point':
            return pointSteps(grid, notes);
        case 'pair':
            return pairSteps(grid, notes);
        case 'hiddenPair':
            return hiddenPairSteps(grid, notes);
        case 'xwing':
            return xwingSteps(grid, notes);
    }
}

/**
 * Det letteste steget videre. Finnes det flere like lette, velges ett i ruta eleven har valgt,
 * ellers det som er enklest å se.
 */
export function nextStep(
    grid: Grid,
    notes = candidates(grid),
    { allowed = TECHNIQUES as readonly Technique[], near = -1 } = {}
): Step | null {
    for (const technique of allowed) {
        const steps = stepsWith(technique, grid, notes);
        if (steps.length === 0) continue;
        const cost = (step: Step) =>
            (step.place?.cell === near ? -100 : 0) +
            (step.fromNotes ? 20 : 0) +
            step.because.length;
        return steps.reduce((best, step) => (cost(step) < cost(best) ? step : best));
    }
    return null;
}

/** Gjør steget: setter inn tallet eller stryker notatene. Endrer listene den får. */
export function apply(step: Step, grid: Grid, notes: number[]): void {
    if (step.place) {
        const { cell, digit } = step.place;
        grid[cell] = digit;
        notes[cell] = 0;
        for (const peer of shapeOf(grid).peers[cell]) notes[peer] &= ~bit(digit);
    }
    for (const { cell, digit } of step.remove) notes[cell] &= ~bit(digit);
}

export interface Solution {
    grid: Grid;
    solved: boolean;
    /** Hvor mange ganger hvert knep trengtes. */
    used: Partial<Record<Technique, number>>;
}

/** Løser brettet bare med de tillatte knepene. Klarer den det, finnes det bare én løsning. */
export function solve(puzzle: Grid, allowed: readonly Technique[] = TECHNIQUES): Solution {
    const grid = puzzle.slice();
    const notes = candidates(grid);
    const used: Solution['used'] = {};
    for (;;) {
        const step = nextStep(grid, notes, { allowed });
        if (!step) return { grid, solved: !grid.includes(0), used };
        used[step.technique] = (used[step.technique] ?? 0) + 1;
        apply(step, grid, notes);
    }
}
