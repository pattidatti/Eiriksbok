// Brett på egen hånd. Fem nivåer, og banken stokkes om så hvert brett er nytt.

import { PUZZLES } from './bank';
import { parse, type Grid } from './grid';
import { PARTS, type PuzzleSet } from './lessons';
import { reshuffle, seeded } from './random';

export interface Level {
    id: 'rolig' | 'lett' | 'middels' | 'vanskelig' | 'ekspert';
    name: string;
    text: string;
}

export const LEVELS: Level[] = [
    { id: 'rolig', name: 'Rolig', text: 'Mange tall er på plass' },
    { id: 'lett', name: 'Lett', text: 'Løses med streker' },
    { id: 'middels', name: 'Middels', text: 'Færre tall, let litt lenger' },
    { id: 'vanskelig', name: 'Vanskelig', text: 'Du trenger blyanten' },
    { id: 'ekspert', name: 'Ekspert', text: 'Bare for sudokumestere' },
];

/** Så mange brett med lite hjelp før vi foreslår neste nivå. */
export const READY_AFTER = 2;
/** Så mange hint regnes som «lite hjelp». */
export const FEW_HINTS = 2;

export const findLevel = (id: string | null) => LEVELS.find((level) => level.id === id);

export const nextLevel = (level: Level): Level | undefined => LEVELS[LEVELS.indexOf(level) + 1];

/** Et nytt brett. Samme frø gir samme brett. */
export function deal(set: PuzzleSet, seed = Math.floor(Math.random() * 2 ** 31)): Grid {
    const random = seeded(seed);
    const list = PUZZLES[set];
    return reshuffle(parse(list[Math.floor(random() * list.length)]), random);
}

/** Nivået som passer eleven nå, ut fra leksjonene og brettene hen har klart. */
export function suggestLevel(done: ReadonlySet<string>, good: Record<string, number>): Level {
    const finished = (part: number) => PARTS[part].lessons.every(({ id }) => done.has(id));
    let at = finished(4) ? 4 : finished(3) ? 3 : finished(2) ? 1 : 0;
    while (at < LEVELS.length - 1 && (good[LEVELS[at].id] ?? 0) >= READY_AFTER) at++;
    return LEVELS[at];
}
