import { safeLocalStorage } from '../../utils/safeStorage';
import type { SavedGame } from './game';

export interface Saved {
    /** Brett eleven holder på med: «brett:lett» eller «leksjon:rolig». */
    games: Record<string, SavedGame>;
    /** Løste brett per nivå. */
    solved: Record<string, number>;
    /** Løste brett med lite hjelp per nivå. */
    good: Record<string, number>;
    /** Vis gale tall med en gang. */
    showErrors: boolean;
}

const KEY = 'sudoku.v1';

export function loadSaved(): Saved {
    const start: Saved = { games: {}, solved: {}, good: {}, showErrors: true };
    try {
        return { ...start, ...(JSON.parse(safeLocalStorage.getItem(KEY) as string) ?? {}) };
    } catch {
        return start;
    }
}

export const store = (saved: Saved) => safeLocalStorage.setItem(KEY, JSON.stringify(saved));

/** Leksjonene ligger i «Min læring», så de følger eleven til en ny maskin. */
export const lessonActivity = (id: string) => `sudoku-leksjon-${id}`;
export const lessonKey = (id: string) => `practice-game:${lessonActivity(id)}`;
