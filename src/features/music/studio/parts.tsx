import type { ReactNode } from 'react';

interface IconButtonProps {
    label: string;
    onClick: () => void;
    children: ReactNode;
    on?: boolean;
    disabled?: boolean;
    className?: string;
}

/** Rund knapp med bare et tegn. Navnet vises når pekeren hviler på den. */
export function IconButton({ label, onClick, children, on, disabled, className }: IconButtonProps) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={on}
            disabled={disabled}
            onClick={onClick}
            className={`pressable focus-ring grid size-10 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-35 ${
                className ?? (on ? 'bg-aksent text-white' : 'bg-pille text-blekk hover:bg-valgt')
            }`}
        >
            {children}
        </button>
    );
}

interface SmallButtonProps {
    onClick: () => void;
    children: ReactNode;
    on?: boolean;
    disabled?: boolean;
    title?: string;
}

export function SmallButton({ onClick, children, on, disabled, title }: SmallButtonProps) {
    return (
        <button
            type="button"
            title={title}
            aria-pressed={on}
            disabled={disabled}
            onClick={onClick}
            className={`pressable focus-ring inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-under font-bold whitespace-nowrap transition-colors disabled:opacity-40 ${
                on ? 'bg-blekk text-white' : 'bg-pille text-blekk hover:bg-valgt'
            }`}
        >
            {children}
        </button>
    );
}

interface DialProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    /** Verdien dobbeltklikk går tilbake til. */
    rest: number;
    show: (value: number) => string;
    onChange: (value: number) => void;
}

/** En glider med navn og verdi. Dobbeltklikk nullstiller. */
export function Dial({ label, value, min, max, step = 0.01, rest, show, onChange }: DialProps) {
    return (
        <label className="block min-w-0">
            <span className="flex items-baseline justify-between gap-2 text-under">
                <span className="font-bold text-blekk">{label}</span>
                <span className="text-dempet tabular-nums">{show(value)}</span>
            </span>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                onDoubleClick={() => onChange(rest)}
                className="mt-1 h-5 w-full cursor-pointer accent-aksent"
            />
        </label>
    );
}

interface PickerProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: { id: string; label: string }[];
}

export function Picker({ label, value, onChange, options }: PickerProps) {
    return (
        <select
            aria-label={label}
            title={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="focus-ring h-9 shrink-0 rounded-full border-2 border-linje bg-side px-3 text-under font-bold text-blekk"
        >
            {options.map((option) => (
                <option key={option.id} value={option.id}>
                    {option.label}
                </option>
            ))}
        </select>
    );
}
