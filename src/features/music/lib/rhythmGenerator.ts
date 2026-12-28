import type { NoteValue, RestValue, RhythmEvent, RhythmPattern } from './rhythmTypes';
import { BEATS_PER_BAR, NOTE_BEATS, PATTERN_BEATS } from './rhythmTypes';

type Cell = (NoteValue | RestValue)[];

const FJERDEDEL: Cell = ['4n'];
const HALVNOTE: Cell = ['2n'];
const PAUSE: Cell = ['4r'];
const TO_ATTEDELER: Cell = ['8n', '8n'];
const PAUSE_OG_ATTEDEL: Cell = ['8r', '8n'];
const PUNKTERT: Cell = ['4n.', '8n'];
const SYNKOPE: Cell = ['8n', '4n', '8n'];

interface Level {
    id: number;
    name: string;
    cells: Cell[];
    /** Det nye på nivået. Hver rytme har minst én av disse. */
    news: Cell[];
}

export const LEVELS: Level[] = [
    { id: 1, name: 'Lange og korte', cells: [FJERDEDEL, FJERDEDEL, HALVNOTE], news: [HALVNOTE] },
    { id: 2, name: 'Pauser', cells: [FJERDEDEL, FJERDEDEL, HALVNOTE, PAUSE], news: [PAUSE] },
    { id: 3, name: 'Åttedeler', cells: [FJERDEDEL, TO_ATTEDELER, HALVNOTE], news: [TO_ATTEDELER] },
    {
        id: 4,
        name: 'Mellom slagene',
        cells: [FJERDEDEL, TO_ATTEDELER, PAUSE, PAUSE_OG_ATTEDEL],
        news: [PAUSE_OG_ATTEDEL],
    },
    {
        id: 5,
        name: 'Synkoper',
        cells: [FJERDEDEL, TO_ATTEDELER, PAUSE_OG_ATTEDEL, PUNKTERT, SYNKOPE],
        news: [PUNKTERT, SYNKOPE],
    },
];

const length = (cell: Cell) => cell.reduce((sum, value) => sum + NOTE_BEATS[value], 0);
const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
const isRest = (value: NoteValue | RestValue): value is RestValue => value.endsWith('r');

/** Fyller én takt med hele byggeklosser, så ingen note henger over taktstreken. */
function makeBar(cells: Cell[]): Cell[] {
    const bar: Cell[] = [];
    let used = 0;
    while (used < BEATS_PER_BAR) {
        const cell = pick(cells.filter((c) => length(c) <= BEATS_PER_BAR - used));
        bar.push(cell);
        used += length(cell);
    }
    return bar;
}

function isGood(cells: Cell[], level: Level): boolean {
    const notes = cells.flat().filter((value) => !isRest(value)).length;
    return (
        // Første slag er alltid en tone, så eleven har noe å starte på.
        !isRest(cells[0][0]) &&
        notes >= 4 &&
        new Set(cells).size > 1 &&
        cells.some((cell) => level.news.includes(cell))
    );
}

const key = (events: RhythmEvent[]) => events.map((e) => e.value).join(' ');

export function generatePattern(levelId: number, previous?: RhythmPattern): RhythmPattern {
    const level = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
    let events: RhythmEvent[] = [];
    for (let attempt = 0; attempt < 100; attempt++) {
        const cells = [...makeBar(level.cells), ...makeBar(level.cells)];
        let beat = 0;
        events = cells.flat().map((value): RhythmEvent => {
            const at = beat;
            beat += NOTE_BEATS[value];
            return isRest(value)
                ? { kind: 'rest', value, beat: at }
                : { kind: 'note', value, beat: at };
        });
        if (beat !== PATTERN_BEATS || !isGood(cells, level)) continue;
        if (!previous || key(events) !== key(previous.events)) break;
    }
    return { id: `${levelId}:${key(events)}`, level: levelId, events };
}

/** Slagene der eleven skal trykke. */
export function noteBeats(pattern: RhythmPattern): number[] {
    return pattern.events.filter((e) => e.kind === 'note').map((e) => e.beat);
}
