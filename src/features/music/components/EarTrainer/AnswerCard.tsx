import type { ModeId, Option } from './logic/exercises';

export type CardState = 'open' | 'right' | 'wrong' | 'faded';

interface AnswerCardProps {
    mode: ModeId;
    option: Option;
    shortcut: number;
    /** Mange svar: uten tegning, så alle får plass på skjermen. */
    compact: boolean;
    state: CardState;
    playing: boolean;
    onClick: () => void;
}

const COLORS: Record<CardState, string> = {
    open: 'bg-pille text-blekk hover:bg-valgt',
    right: 'bg-green-700 text-white',
    wrong: 'bg-rose-700 text-white animate-shake',
    faded: 'bg-band text-dempet hover:bg-pille',
};

/** Tegner avstanden mellom tonene, eller slagene i takten. */
function Shape({ mode, steps }: { mode: ModeId; steps: number[] }) {
    if (mode === 'rhythm') {
        return (
            <svg viewBox={`0 0 ${steps[0] * 16 + 6} 28`} className="h-7" aria-hidden="true">
                {Array.from({ length: steps[0] }, (_, i) => (
                    <circle key={i} cx={11 + i * 16} cy={14} r={i ? 4.5 : 9} fill="currentColor" />
                ))}
            </svg>
        );
    }
    const stacked = mode === 'chord';
    return (
        <svg viewBox="0 0 44 44" className="size-11" aria-hidden="true">
            {steps.map((step, i) => (
                <rect
                    key={i}
                    x={stacked ? 10 : 3 + i * 21}
                    y={37 - step * 2.8}
                    width={stacked ? 24 : 17}
                    height={6}
                    rx={3}
                    fill="currentColor"
                />
            ))}
        </svg>
    );
}

export function AnswerCard({
    mode,
    option,
    shortcut,
    compact,
    state,
    playing,
    onClick,
}: AnswerCardProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`pressable focus-ring flex ${compact ? 'min-h-16' : 'min-h-20'} min-w-0 items-center gap-3 rounded-rad px-4 py-2 text-left transition-colors ${COLORS[state]} ${playing ? 'ring-3 ring-aksent' : ''}`}
        >
            {!compact && (
                <span className="shrink-0">
                    <Shape mode={mode} steps={option.steps} />
                </span>
            )}
            <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-lg font-extrabold">{option.name}</span>
                <span className="mt-0.5 block text-under">{option.hint}</span>
            </span>
            {shortcut <= 9 && !compact && (
                <kbd className="hidden self-start font-sans text-sm font-bold opacity-70 lg:block">
                    {shortcut}
                </kbd>
            )}
        </button>
    );
}
