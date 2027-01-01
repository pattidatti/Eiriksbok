// Et helt brett mens eleven løser det: tall, notater, angre og hint. Ren logikk, ingen React.

import { candidates, format, has, parse, shapeOf, type Grid, type Unit } from './grid';
import { apply, nextStep, solve, type Step, type Technique } from './solver';

export interface Game {
    /** Brettet slik det var fra start. */
    puzzle: Grid;
    solution: Grid;
    grid: Grid;
    notes: number[];
    /** Hvor mange hint eleven har fått, per knep. */
    hints: Partial<Record<Technique, number>>;
    past: { grid: Grid; notes: number[] }[];
}

const MAX_UNDO = 200;

/** Slik lagres et påbegynt brett. */
export interface SavedGame {
    puzzle: string;
    grid: string;
    notes: number[];
    hints: Game['hints'];
}

export const newGame = (puzzle: Grid): Game => ({
    puzzle,
    solution: solve(puzzle).grid,
    grid: puzzle.slice(),
    notes: puzzle.map(() => 0),
    hints: {},
    past: [],
});

export const saveGame = ({ puzzle, grid, notes, hints }: Game): SavedGame => ({
    puzzle: format(puzzle),
    grid: format(grid),
    notes,
    hints,
});

/** Et lagret brett, eller `null` hvis det ikke henger sammen lenger. */
export function loadGame(saved: SavedGame | undefined): Game | null {
    try {
        if (!saved) return null;
        const start = newGame(parse(saved.puzzle));
        const grid = parse(saved.grid);
        const ok =
            !start.solution.includes(0) &&
            grid.length === start.puzzle.length &&
            saved.notes.length === grid.length &&
            start.puzzle.every((digit, cell) => !digit || grid[cell] === digit);
        return ok ? { ...start, grid, notes: saved.notes, hints: saved.hints ?? {} } : null;
    } catch {
        return null;
    }
}

const step = (game: Game, grid: Grid, notes: number[]): Game => ({
    ...game,
    grid,
    notes,
    past: [...game.past, { grid: game.grid, notes: game.notes }].slice(-MAX_UNDO),
});

export const isWrong = ({ grid, solution }: Game, cell: number) =>
    grid[cell] !== 0 && grid[cell] !== solution[cell];

export const isSolved = ({ grid, solution }: Game) =>
    grid.every((digit, cell) => digit === solution[cell]);

/** Setter inn et tall. Notater med samme tall i raden, kolonnen og boksen viskes ut. */
export function put(game: Game, cell: number, digit: number): Game {
    if (game.puzzle[cell] || game.grid[cell] === digit) return game;
    const grid = game.grid.slice();
    const notes = game.notes.slice();
    grid[cell] = digit;
    notes[cell] = 0;
    // Et galt tall skal ikke ødelegge notatene som er riktige.
    if (digit === game.solution[cell]) {
        for (const peer of shapeOf(grid).peers[cell]) notes[peer] &= ~(1 << digit);
    }
    return step(game, grid, notes);
}

export function toggleNote(game: Game, cell: number, digit: number): Game {
    if (game.grid[cell]) return game;
    const notes = game.notes.slice();
    notes[cell] ^= 1 << digit;
    return step(game, game.grid, notes);
}

export function erase(game: Game, cell: number): Game {
    if (game.puzzle[cell] || (!game.grid[cell] && !game.notes[cell])) return game;
    const grid = game.grid.slice();
    const notes = game.notes.slice();
    grid[cell] = 0;
    notes[cell] = 0;
    return step(game, grid, notes);
}

export function undo(game: Game): Game {
    const last = game.past.at(-1);
    return last ? { ...game, ...last, past: game.past.slice(0, -1) } : game;
}

/** Fyller ut notatene. Det eleven alt har strøket med rette, blir strøket. */
export function fillNotes(game: Game): Game {
    const notes = candidates(game.grid).map((mask, cell) => {
        const own = mask & game.notes[cell];
        return has(own, game.solution[cell]) ? own : mask;
    });
    return step(game, game.grid, notes);
}

export function applyStep(game: Game, hint: Step): Game {
    if (hint.place) return put(game, hint.place.cell, hint.place.digit);
    const notes = game.notes.slice();
    apply(hint, game.grid.slice(), notes);
    return step(game, game.grid, notes);
}

export const countHint = (game: Game, { technique }: Step): Game => ({
    ...game,
    hints: { ...game.hints, [technique]: (game.hints[technique] ?? 0) + 1 },
});

export type Hint =
    | { kind: 'wrong'; cell: number }
    | { kind: 'step'; step: Step }
    /** Notater mangler, og uten dem går det ikke an å komme videre. */
    | { kind: 'notes' };

/** Den beste hjelpen akkurat nå. */
export function hintFor(game: Game, near = -1): Hint | null {
    const wrong = game.grid.findIndex((_, cell) => isWrong(game, cell));
    if (wrong >= 0) return { kind: 'wrong', cell: wrong };
    const all = candidates(game.grid);
    // Først det som kan ses rett på brettet.
    const plain = nextStep(game.grid, all, { allowed: ['last', 'box', 'line', 'only'], near });
    if (plain) return { kind: 'step', step: plain };
    const complete = game.grid.every(
        (digit, cell) => digit || has(game.notes[cell], game.solution[cell])
    );
    if (!complete) return { kind: 'notes' };
    const notes = all.map((mask, cell) => mask & game.notes[cell]);
    const found = nextStep(game.grid, notes, { near });
    return found ? { kind: 'step', step: found } : null;
}

/** Rader, kolonner og bokser som ble fulle av tallet i ruta. */
export const filledBy = ({ grid, solution }: Game, cell: number): Unit[] =>
    shapeOf(grid).unitsOf[cell].filter((unit) => unit.cells.every((c) => grid[c] === solution[c]));

export const hintCount = ({ hints }: Pick<Game, 'hints'>) =>
    Object.values(hints).reduce((sum, n) => sum + n, 0);
