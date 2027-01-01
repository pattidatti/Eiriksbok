import { describe, expect, it } from 'vitest';
import { PUZZLES } from './bank';
import { nudge, why } from './explain';
import { applyStep, fillNotes, hintFor, isSolved, loadGame, newGame, put, saveGame } from './game';
import { candidates, conflicts, digitsIn, parse, shapeOf, type Grid } from './grid';
import { LESSON_FOR, LESSONS, type PuzzleSet, type Task } from './lessons';
import { deal, LEVELS, suggestLevel } from './levels';
import { solve, stepsWith, TECHNIQUES, type Technique } from './solver';

/** Teller løsninger uten å bruke knepene, så løseren blir sjekket av noe annet enn seg selv. */
function solutions(grid: Grid, limit = 2): number {
    const notes = candidates(grid);
    let best = -1;
    for (let c = 0; c < grid.length; c++) {
        if (grid[c]) continue;
        if (best < 0 || digitsIn(notes[c]).length < digitsIn(notes[best]).length) best = c;
    }
    if (best < 0) return 1;
    let found = 0;
    for (const d of digitsIn(notes[best])) {
        grid[best] = d;
        found += solutions(grid, limit - found);
        grid[best] = 0;
        if (found >= limit) break;
    }
    return found;
}

const valid = (grid: Grid) =>
    shapeOf(grid).units.every(
        ({ cells }) => new Set(cells.map((c) => grid[c])).size === cells.length
    ) && !grid.includes(0);

const sets = Object.keys(PUZZLES) as PuzzleSet[];

describe('brettene', () => {
    it.each(sets)('%s har nøyaktig én løsning, også når de stokkes', (set) => {
        for (const text of PUZZLES[set]) expect(solutions(parse(text))).toBe(1);
        for (let seed = 0; seed < 10; seed++) {
            const puzzle = deal(set, seed);
            expect(solutions(puzzle.slice())).toBe(1);
            const { solved, grid } = solve(puzzle);
            expect(solved && valid(grid)).toBe(true);
        }
    });

    it('krever bare knep eleven alt har lært', () => {
        const known = new Set<Technique>(['last', 'only']);
        for (const lesson of LESSONS) {
            for (const technique of TECHNIQUES) {
                if (LESSON_FOR[technique] === lesson.id) known.add(technique);
            }
            if (lesson.id === 'streker') known.add('box');
            for (const task of lesson.tasks) {
                if (task.kind !== 'solve') continue;
                for (const text of PUZZLES[task.set]) {
                    const allowed = TECHNIQUES.filter((technique) => known.has(technique));
                    expect(solve(parse(text), allowed).solved, `${lesson.id} ${text}`).toBe(true);
                }
            }
        }
    });
});

describe('leksjonene', () => {
    type Small = Exclude<Task, { kind: 'solve' }>;
    const tasks = LESSONS.flatMap(({ id, tasks: list }) =>
        list.flatMap((task, i) =>
            task.kind === 'solve' ? [] : [[`${id} ${i + 1}`, task] as [string, Small]]
        )
    );

    it.each(tasks)('%s bryter ingen regler og har riktig svar', (_, task) => {
        const { grid } = task;
        grid.forEach((digit, cell) => {
            if (digit) expect(conflicts(grid, cell, digit)).toEqual([]);
        });
        if (task.kind === 'fill') {
            const { cell, digit } = task.step.place!;
            // Bare ett tall kan være riktig, uansett hvilket knep eleven bruker.
            const work = grid.slice();
            work[cell] = digit;
            expect(solutions(work, 1)).toBe(1);
            for (const other of shapeOf(grid).digits) {
                if (other === digit || conflicts(grid, cell, other).length > 0) continue;
                work[cell] = other;
                expect(solutions(work, 1)).toBe(0);
            }
        }
        if (task.kind === 'find' || task.kind === 'strike') {
            const answer = solve(grid).grid;
            if (task.kind === 'find') {
                for (const cell of task.cells) expect(answer[cell]).toBe(task.digit);
            } else {
                for (const { cell, digit } of task.step.remove)
                    expect(answer[cell]).not.toBe(digit);
                const { cell, digit } = task.next.place!;
                expect(answer[cell]).toBe(digit);
            }
        }
    });

    it('har bare ett mønster å finne', () => {
        for (const [name, task] of tasks) {
            if (task.kind !== 'strike') continue;
            const { technique, unit, digits, pattern } = task.step;
            const same = stepsWith(technique, task.grid).filter((step) =>
                technique === 'pair' ? step.unit === unit : step.digits[0] === digits[0]
            );
            const others = same.filter(
                (step) =>
                    (technique === 'xwing' || step.unit === unit) &&
                    step.pattern.some((cell) => !pattern.includes(cell))
            );
            expect(others, name).toEqual([]);
        }
    });

    it('har egne id-er', () => {
        expect(new Set(LESSONS.map(({ id }) => id)).size).toBe(LESSONS.length);
        for (const id of Object.values(LESSON_FOR)) {
            expect(LESSONS.some((lesson) => lesson.id === id)).toBe(true);
        }
    });
});

describe('hintene', () => {
    it.each(LEVELS.map(({ id }) => id))('fører hele veien i mål på %s', (id) => {
        for (let seed = 0; seed < 5; seed++) {
            let game = newGame(deal(id, seed));
            for (let i = 0; i < 400 && !isSolved(game); i++) {
                const hint = hintFor(game);
                expect(hint).not.toBeNull();
                if (hint?.kind === 'notes') game = fillNotes(game);
                if (hint?.kind !== 'step') continue;
                expect(nudge(hint.step).text).not.toMatch(/undefined/);
                expect(why(hint.step).text).not.toMatch(/undefined/);
                game = applyStep(game, hint.step);
            }
            expect(isSolved(game)).toBe(true);
        }
    });

    it('peker på det gale tallet først', () => {
        const game = newGame(deal('lett', 1));
        const cell = game.puzzle.indexOf(0);
        const wrong = (game.solution[cell] % 9) + 1;
        expect(hintFor(put(game, cell, wrong))).toEqual({ kind: 'wrong', cell });
    });
});

describe('lagring og nivåer', () => {
    it('henter fram et påbegynt brett, men ikke et ødelagt', () => {
        const game = newGame(deal('lett', 2));
        const cell = game.puzzle.indexOf(0);
        const saved = saveGame(put(game, cell, game.solution[cell]));
        expect(loadGame(saved)?.grid[cell]).toBe(game.solution[cell]);
        expect(loadGame({ ...saved, grid: '123' })).toBeNull();
        expect(loadGame(undefined)).toBeNull();
    });

    it('foreslår vanskeligere brett etter hvert', () => {
        expect(suggestLevel(new Set(), {}).id).toBe('rolig');
        expect(suggestLevel(new Set(), { rolig: 2 }).id).toBe('lett');
        expect(suggestLevel(new Set(LESSONS.map(({ id }) => id)), {}).id).toBe('ekspert');
    });
});
