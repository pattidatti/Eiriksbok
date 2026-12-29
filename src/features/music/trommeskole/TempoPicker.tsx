import { Minus, Plus } from 'lucide-react';

interface TempoPickerProps {
    bpm: number;
    onBpm: (bpm: number) => void;
    min?: number;
    max?: number;
}

const ROUND =
    'pressable focus-ring grid size-11 shrink-0 place-items-center rounded-full bg-side text-blekk hover:bg-pille';

/** Tempo med store tall, to knapper og en skyver. */
export function TempoPicker({ bpm, onBpm, min = 40, max = 220 }: TempoPickerProps) {
    const set = (next: number) => onBpm(Math.min(max, Math.max(min, next)));
    return (
        <div>
            <div className="flex items-center justify-between gap-3">
                <button
                    type="button"
                    aria-label="Saktere"
                    onClick={() => set(bpm - 1)}
                    className={ROUND}
                >
                    <Minus className="size-5" />
                </button>
                <p className="text-center leading-tight text-dempet">
                    <span className="block text-4xl font-extrabold text-blekk tabular-nums">
                        {bpm}
                    </span>
                    slag i minuttet
                </p>
                <button
                    type="button"
                    aria-label="Fortere"
                    onClick={() => set(bpm + 1)}
                    className={ROUND}
                >
                    <Plus className="size-5" />
                </button>
            </div>
            <input
                type="range"
                aria-label="Slag i minuttet"
                min={min}
                max={max}
                value={bpm}
                onChange={(e) => set(Number(e.target.value))}
                className="focus-ring mt-3 block w-full accent-aksent"
            />
        </div>
    );
}
