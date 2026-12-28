import { Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import type { Mine } from './storage';
import {
    BUILDING,
    jamChordName,
    keyName,
    MAX_CHORDS,
    progressionsFor,
    sameChords,
    type JamChord,
    type Key,
} from './theory';

interface ChordPickerProps {
    tone: Key;
    chords: JamChord[];
    mine: Mine[];
    canSave: boolean;
    onChords: (chords: JamChord[]) => void;
    onSave: () => void;
    onOpenMine: (mine: Mine) => void;
    onDeleteMine: (index: number) => void;
}

const CARD =
    'pressable focus-ring min-h-14 rounded-xl px-4 py-2 text-left leading-tight transition-colors';

/** Panelet der eleven velger en ferdig akkordrekke, eller setter sammen sin egen. */
export function ChordPicker({
    tone,
    chords,
    mine,
    canSave,
    onChords,
    onSave,
    onOpenMine,
    onDeleteMine,
}: ChordPickerProps) {
    const preview = (list: JamChord[], key = tone) => {
        const names = list.map((chord) => jamChordName(key, chord));
        return names.length > 5 ? `${names.length} takter` : names.join(' ');
    };

    return (
        <div className="flex flex-col gap-5 rounded-flate bg-side p-4 sm:p-5">
            <section>
                <h2 className="mb-2.5 font-bold text-blekk">Ferdige akkordrekker</h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                    {progressionsFor(tone.mood).map(({ id, name, chords: list }) => {
                        const on = sameChords(list, chords);
                        return (
                            <button
                                key={id}
                                type="button"
                                aria-pressed={on}
                                onClick={() => onChords(list)}
                                className={`${CARD} ${on ? 'bg-blekk text-white' : 'bg-pille text-blekk hover:bg-valgt'}`}
                            >
                                <span className="block font-bold">{name}</span>
                                <span
                                    className={`block text-sm font-medium ${on ? 'text-himmel' : 'text-dempet'}`}
                                >
                                    {preview(list)}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </section>

            <section>
                <h2 className="mb-2.5 font-bold text-blekk">
                    Bygg din egen: trykk på akkordene i den rekkefølgen du vil
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                    {BUILDING[tone.mood].map((chord) => (
                        <button
                            key={`${chord.up}${chord.quality}`}
                            type="button"
                            disabled={chords.length >= MAX_CHORDS}
                            onClick={() => onChords([...chords, chord])}
                            className="pressable focus-ring min-h-11 min-w-14 rounded-full bg-pille px-4 font-bold text-blekk hover:bg-valgt disabled:opacity-45"
                        >
                            + {jamChordName(tone, chord)}
                        </button>
                    ))}
                    <span className="ml-auto flex gap-2">
                        <Button
                            variant="rolig"
                            size="liten"
                            disabled={chords.length === 0}
                            onClick={() => onChords([])}
                        >
                            Tøm
                        </Button>
                        <Button size="liten" disabled={!canSave} onClick={onSave}>
                            Lagre akkordene
                        </Button>
                    </span>
                </div>
            </section>

            {mine.length > 0 && (
                <section>
                    <h2 className="mb-2.5 font-bold text-blekk">Mine akkordrekker</h2>
                    <ul className="flex flex-wrap gap-2">
                        {mine.map((item, i) => {
                            const key = { root: item.root, mood: item.mood };
                            return (
                                <li key={i} className="flex items-center rounded-xl bg-pille">
                                    <button
                                        type="button"
                                        onClick={() => onOpenMine(item)}
                                        className={`${CARD} hover:bg-valgt`}
                                    >
                                        <span className="block font-bold text-blekk">
                                            {item.name ?? preview(item.chords, key)}
                                        </span>
                                        <span className="block text-sm font-medium text-dempet">
                                            {item.name ? preview(item.chords, key) : keyName(key)}
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onDeleteMine(i)}
                                        aria-label={`Slett ${item.name ?? preview(item.chords, key)}`}
                                        className="focus-ring grid size-11 place-items-center rounded-xl text-dempet hover:text-blekk"
                                    >
                                        <Trash2 className="size-5" />
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}
        </div>
    );
}
