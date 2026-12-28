import { ChevronLeft, ChevronRight, Copy, Plus, Repeat, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { MAX_PARTS, PART_NAMES, type Part, type PartName } from './song';

interface PartBarProps {
    parts: Part[];
    selected: Part;
    playing: string | null;
    onSelect: (id: string) => void;
    onAdd: (name: PartName) => void;
    onChange: (part: Part) => void;
    onMove: (by: -1 | 1) => void;
    onCopy: () => void;
    onRemove: () => void;
}

const COLORS: Record<PartName, string> = {
    Intro: 'bg-green-100',
    Vers: 'bg-himmel',
    Bro: 'bg-violet-200',
    Refreng: 'bg-gul',
    Mellomspill: 'bg-teal-100',
    Outro: 'bg-orange-100',
};

const TOOL =
    'pressable focus-ring grid size-11 place-items-center rounded-full bg-pille text-blekk hover:bg-valgt disabled:opacity-40';

/** Formen på låta: delene i rekkefølge, og det eleven kan gjøre med den valgte. */
export function PartBar({
    parts,
    selected,
    playing,
    onSelect,
    onAdd,
    onChange,
    onMove,
    onCopy,
    onRemove,
}: PartBarProps) {
    const [adding, setAdding] = useState(false);
    const index = parts.findIndex(({ id }) => id === selected.id);
    const full = parts.length >= MAX_PARTS;

    return (
        <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <ol className="flex flex-wrap items-center gap-2" aria-label="Delene i låta">
                    {parts.map((part) => (
                        <li key={part.id}>
                            <button
                                type="button"
                                aria-pressed={part.id === selected.id}
                                onClick={() => onSelect(part.id)}
                                className={`pressable focus-ring min-h-11 rounded-rad px-4.5 font-bold text-blekk ${COLORS[part.name]} ${
                                    part.id === selected.id
                                        ? 'ring-3 ring-blekk'
                                        : part.id === playing
                                          ? 'ring-3 ring-aksent'
                                          : ''
                                }`}
                            >
                                {part.name}
                                {part.times > 1 && ` ×${part.times}`}
                            </button>
                        </li>
                    ))}
                    <li>
                        <button
                            type="button"
                            disabled={full}
                            aria-expanded={adding}
                            onClick={() => setAdding(!adding)}
                            className="pressable focus-ring flex min-h-11 items-center gap-1.5 rounded-rad border-2 border-dashed border-linje px-4 font-bold text-blekk hover:bg-band disabled:opacity-40"
                        >
                            <Plus className="size-5" /> Ny del
                        </button>
                    </li>
                </ol>
                <div className="flex gap-1.5" role="group" aria-label={`Endre ${selected.name}`}>
                    <button
                        type="button"
                        className={TOOL}
                        disabled={index === 0}
                        onClick={() => onMove(-1)}
                        aria-label="Flytt delen fram"
                        title="Flytt delen fram"
                    >
                        <ChevronLeft className="size-5" />
                    </button>
                    <button
                        type="button"
                        className={TOOL}
                        disabled={index === parts.length - 1}
                        onClick={() => onMove(1)}
                        aria-label="Flytt delen bakover"
                        title="Flytt delen bakover"
                    >
                        <ChevronRight className="size-5" />
                    </button>
                    <button
                        type="button"
                        className={`${TOOL} flex! w-auto! items-center gap-1.5 px-3.5 font-bold`}
                        onClick={() => onChange({ ...selected, times: (selected.times % 4) + 1 })}
                        aria-label={`Spilles ${selected.times} ganger. Trykk for å endre.`}
                        title="Hvor mange ganger delen spilles"
                    >
                        <Repeat className="size-5" /> {selected.times}
                    </button>
                    <button
                        type="button"
                        className={TOOL}
                        disabled={full}
                        onClick={onCopy}
                        aria-label="Kopier delen"
                        title="Kopier delen"
                    >
                        <Copy className="size-5" />
                    </button>
                    <button
                        type="button"
                        className={TOOL}
                        disabled={parts.length === 1}
                        onClick={onRemove}
                        aria-label="Fjern delen"
                        title="Fjern delen"
                    >
                        <Trash2 className="size-5" />
                    </button>
                </div>
            </div>
            {adding && !full && (
                <div
                    className="flex flex-wrap items-center gap-2"
                    role="group"
                    aria-label="Velg del"
                >
                    {PART_NAMES.map((name) => (
                        <button
                            key={name}
                            type="button"
                            onClick={() => {
                                onAdd(name);
                                setAdding(false);
                            }}
                            className={`pressable focus-ring min-h-11 rounded-rad px-4 font-bold text-blekk ${COLORS[name]}`}
                        >
                            {name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
