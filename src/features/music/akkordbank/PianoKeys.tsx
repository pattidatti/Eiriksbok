interface PianoKeysProps {
    from: number;
    to: number;
    /** Navn på tangenter som skal stå fram. */
    marked: Map<number, string>;
    /** Tangentene som klinger nå. */
    sounding?: number[];
    /** Tangenter som er feil. */
    wrong?: number[];
    onPress: (midi: number) => void;
    /** Tangentene er brytere som blir stående nede. */
    toggles?: boolean;
}

const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'H'];
const isBlack = (midi: number) => NAMES[midi % 12].length === 2;

/** Pianotangenter som kan trykkes på. */
export function PianoKeys({
    from,
    to,
    marked,
    sounding = [],
    wrong = [],
    onPress,
    toggles,
}: PianoKeysProps) {
    const keys = Array.from({ length: to - from + 1 }, (_, i) => from + i);
    const white = keys.filter((midi) => !isBlack(midi));
    const width = 100 / white.length;

    const color = (midi: number) => {
        if (wrong.includes(midi)) return 'bg-rose-300 text-blekk';
        if (sounding.includes(midi)) return 'bg-korall text-blekk';
        if (marked.has(midi)) return 'bg-aksent text-white';
        return isBlack(midi)
            ? 'bg-blekk text-white hover:bg-slate-700'
            : 'bg-side text-dempet hover:bg-pille';
    };

    const pianoKey = (midi: number) => {
        const black = isBlack(midi);
        const name = NAMES[midi % 12];
        return (
            <button
                key={midi}
                type="button"
                data-midi={midi}
                aria-label={`${marked.get(midi) ?? name}, ${Math.floor((midi - from) / 12) + 1}. oktav`}
                aria-pressed={toggles ? marked.has(midi) : undefined}
                onClick={() => onPress(midi)}
                className={`focus-ring flex cursor-pointer touch-manipulation items-end justify-center pb-2 font-bold transition-colors duration-100 select-none ${color(midi)} ${
                    black
                        ? 'absolute top-0 h-[60%] -translate-x-1/2 rounded-b-md border-2 border-t-0 border-band text-xs sm:text-sm'
                        : 'min-w-0 flex-1 rounded-b-lg text-sm sm:text-lg'
                }`}
                style={
                    black
                        ? {
                              left: `${white.filter((w) => w < midi).length * width}%`,
                              width: `${width * 0.7}%`,
                          }
                        : undefined
                }
            >
                {marked.get(midi) ?? (black ? '' : name)}
            </button>
        );
    };

    return (
        <div role="group" aria-label="Piano" data-testid="piano" className="relative h-44 w-full">
            <div className="flex h-full gap-0.5">{white.map(pianoKey)}</div>
            {keys.filter(isBlack).map(pianoKey)}
        </div>
    );
}
