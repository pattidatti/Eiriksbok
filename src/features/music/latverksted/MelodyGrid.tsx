import { memo, useRef, useState, type PointerEvent } from 'react';
import { BAR_STEPS, PART_STEPS, type MelodyNote } from './song';
import { chordTones, ROWS, stepName, type Key } from './theory';

interface MelodyGridProps {
    songKey: Key;
    chords: (number | null)[];
    melody: MelodyNote[];
    onPlace: (note: MelodyNote) => void;
    onRemove: (note: MelodyNote) => void;
    /** Eleven skal høre tonen med en gang. */
    onHear: (row: number) => void;
}

const ROW_LIST = Array.from({ length: ROWS }, (_, i) => ROWS - 1 - i);
const pct = (steps: number) => `${(steps / PART_STEPS) * 100}%`;

/** Bakgrunnen: lyse ruter er toner som hører til akkorden i takten. */
const Squares = memo(function Squares({ chords }: { chords: (number | null)[] }) {
    return ROW_LIST.map((row) => (
        <div key={row} className="flex flex-1">
            {Array.from({ length: PART_STEPS }, (_, step) => {
                const chord = chords[Math.floor(step / BAR_STEPS)];
                const fits = chord !== null && chordTones(chord).includes(row % 7);
                return (
                    <span
                        key={step}
                        className={`flex-1 border-b border-band ${fits ? 'bg-himmel/70' : 'bg-side'} ${
                            step % BAR_STEPS === 0
                                ? 'border-l-2 border-l-slate-400'
                                : step % 2 === 0
                                  ? 'border-l border-l-linje'
                                  : 'border-l border-l-band'
                        }`}
                    />
                );
            })}
        </div>
    ));
});

/** Trykk for å sette en tone, dra for å gjøre den lengre, trykk på den for å ta den bort. */
export function MelodyGrid({
    songKey,
    chords,
    melody,
    onPlace,
    onRemove,
    onHear,
}: MelodyGridProps) {
    const boardRef = useRef<HTMLDivElement>(null);
    const [draft, setDraft] = useState<MelodyNote | null>(null);

    const squareAt = (e: PointerEvent) => {
        const box = boardRef.current!.getBoundingClientRect();
        const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));
        return {
            step: clamp(
                Math.floor(((e.clientX - box.left) / box.width) * PART_STEPS),
                PART_STEPS - 1
            ),
            row:
                ROWS - 1 - clamp(Math.floor(((e.clientY - box.top) / box.height) * ROWS), ROWS - 1),
        };
    };

    const down = (e: PointerEvent) => {
        if (e.button !== 0) return;
        const { step, row } = squareAt(e);
        const hit = melody.find((n) => n.row === row && step >= n.at && step < n.at + n.length);
        if (hit) {
            onRemove(hit);
            return;
        }
        e.currentTarget.setPointerCapture(e.pointerId);
        setDraft({ at: step, row, length: 1 });
        onHear(row);
    };

    const move = (e: PointerEvent) => {
        if (!draft) return;
        const room = BAR_STEPS - (draft.at % BAR_STEPS);
        const length = Math.min(room, Math.max(1, squareAt(e).step - draft.at + 1));
        if (length !== draft.length) setDraft({ ...draft, length });
    };

    const up = () => {
        if (draft) onPlace(draft);
        setDraft(null);
    };

    return (
        <div className="flex">
            <div className="flex w-10 shrink-0 flex-col" aria-hidden="true">
                {ROW_LIST.map((row) => (
                    <span
                        key={row}
                        className="flex flex-1 items-center text-under font-bold text-dempet"
                    >
                        {stepName(songKey, row)}
                    </span>
                ))}
            </div>
            <div
                ref={boardRef}
                role="group"
                aria-label={`Melodi med ${melody.length} toner`}
                data-testid="melodi"
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={() => setDraft(null)}
                className="relative flex h-52 min-w-0 flex-1 cursor-pointer touch-none flex-col overflow-hidden rounded-lg select-none"
            >
                <Squares chords={chords} />
                {[...melody, ...(draft ? [draft] : [])].map((note) => (
                    <span
                        key={`${note.at}-${note.row}-${note === draft}`}
                        className="lat-tone pointer-events-none absolute p-px"
                        data-at={note.at}
                        data-end={note.at + note.length}
                        style={{
                            left: pct(note.at),
                            width: pct(note.length),
                            top: `${((ROWS - 1 - note.row) / ROWS) * 100}%`,
                            height: `${100 / ROWS}%`,
                        }}
                    >
                        <span className="block h-full rounded-md bg-aksent" />
                    </span>
                ))}
            </div>
        </div>
    );
}
