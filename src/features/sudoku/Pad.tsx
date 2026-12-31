import type { ReactNode } from 'react';
import { digitsIn } from './grid';

interface PadProps {
    digits: number[];
    onDigit: (digit: number) => void;
    /** Så mange av hvert tall som mangler. Ingen igjen: tallet er ferdig. */
    left?: number[];
    /** Tallene skrives som notater. */
    pencil?: boolean;
    /** Notatene i valgt rute, så knappene viser hva som er på. */
    on?: number;
}

/** Talltastene. Én rad under brettet på høykant, tre i bredden ved siden av brettet. */
export function Pad({ digits, onDigit, left, pencil, on = 0 }: PadProps) {
    const noted = digitsIn(on);
    return (
        <div
            role="group"
            aria-label={pencil ? 'Notater' : 'Tall'}
            className="grid touch-manipulation gap-1 select-none sm:gap-2 landscape:!grid-cols-3"
            style={{ gridTemplateColumns: `repeat(${digits.length}, minmax(0, 1fr))` }}
        >
            {digits.map((digit) => {
                const done = left?.[digit] === 0;
                const active = pencil && noted.includes(digit);
                return (
                    <button
                        key={digit}
                        type="button"
                        disabled={done}
                        aria-pressed={pencil ? active : undefined}
                        aria-label={left ? `${digit}, ${left[digit]} igjen` : String(digit)}
                        onClick={() => onDigit(digit)}
                        className={`pressable focus-ring flex h-14 min-w-0 flex-col items-center justify-center rounded-xl border-2 leading-none font-bold transition-colors disabled:opacity-25 landscape:h-11 landscape:lg:h-16 ${
                            active
                                ? 'border-blekk bg-gul text-blekk'
                                : pencil
                                  ? 'border-dashed border-slate-400 bg-side text-dempet'
                                  : 'border-transparent bg-pille text-blekk hover:bg-valgt'
                        }`}
                    >
                        <span className={pencil ? 'text-lg' : 'text-2xl'}>{digit}</span>
                        {left && !pencil && (
                            <span
                                aria-hidden="true"
                                className="mt-1 text-xs font-medium text-dempet tabular-nums landscape:hidden landscape:lg:block"
                            >
                                {left[digit]}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

interface ToolProps {
    icon: ReactNode;
    label: string;
    onClick: () => void;
    disabled?: boolean;
    pressed?: boolean;
    /** Blinker rolig: eleven har stått stille en stund. */
    pulse?: boolean;
}

export function Tool({ icon, label, onClick, disabled, pressed, pulse }: ToolProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-pressed={pressed}
            className={`pressable focus-ring flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-sm leading-tight font-bold transition-colors disabled:opacity-35 ${
                pressed ? 'bg-blekk text-white' : 'text-blekk hover:bg-pille'
            } ${pulse ? 'sudoku-puls bg-gul' : ''}`}
        >
            {icon}
            {label}
        </button>
    );
}
