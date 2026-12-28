import { X } from 'lucide-react';
import type { Place } from './band';

interface ChordRowProps {
    names: string[];
    place: Place | null;
    onRemove?: (index: number) => void;
    /** Hvordan det gikk på hver akkord i øvelsen. */
    results?: (boolean | null)[];
}

/** Akkordene bandet spiller, én takt hver. */
export function ChordRow({ names, place, onRemove, results }: ChordRowProps) {
    const counting = place !== null && place.bar < 0;
    const now = place && !counting ? place.bar % names.length : -1;
    const next = counting ? 0 : now >= 0 && names.length > 1 ? (now + 1) % names.length : -1;
    const beat = place ? Math.floor(place.step / 2) : -1;

    return (
        <ol className="flex flex-wrap gap-2" aria-label="Akkordene">
            {names.map((name, i) => {
                const active = i === now;
                const result = results?.[i];
                const color =
                    result === true
                        ? 'bg-emerald-200 text-blekk'
                        : result === false
                          ? 'bg-rose-200 text-blekk'
                          : active
                            ? 'bg-blekk text-white'
                            : 'bg-side text-blekk';
                const judged = result === true ? 'Truffet' : result === false ? 'Bom' : null;
                const beats = [0, 1, 2, 3].map((b) => (
                    <span
                        key={b}
                        className={`size-2 rounded-full ${b <= beat ? 'bg-gul' : 'bg-white/35'}`}
                    />
                ));
                const upcoming = i === next ? (counting ? beat + 1 : 'Neste') : null;
                const note = judged ?? (active ? beats : upcoming);
                return (
                    <li
                        key={i}
                        aria-current={active ? 'true' : undefined}
                        className={`relative flex h-15 min-w-17 flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border-2 ${color} ${
                            i === next
                                ? 'border-korall'
                                : active
                                  ? 'border-blekk'
                                  : 'border-transparent'
                        }`}
                    >
                        <span className="text-xl leading-none font-extrabold">{name}</span>
                        {note && (
                            <span className="flex h-3.5 items-center gap-1 text-sm leading-none font-medium">
                                {note}
                            </span>
                        )}
                        {onRemove && (
                            <button
                                type="button"
                                onClick={() => onRemove(i)}
                                aria-label={`Fjern ${name}`}
                                className="focus-ring absolute -top-2 -right-1 grid size-7 place-items-center rounded-full bg-blekk text-white hover:bg-aksent"
                            >
                                <X className="size-4" />
                            </button>
                        )}
                    </li>
                );
            })}
        </ol>
    );
}
