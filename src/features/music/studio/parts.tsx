import {
    useState,
    type KeyboardEvent,
    type MouseEvent,
    type PointerEvent,
    type ReactNode,
} from 'react';
import { drag } from './hooks';
import { isFinger } from './touch';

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
            className={`pressable focus-ring grid size-9 shrink-0 pointer-coarse:size-11 place-items-center rounded-full transition-colors disabled:opacity-35 ${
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
            className={`pressable focus-ring inline-flex h-9 shrink-0 items-center gap-1.5 pointer-coarse:h-11 rounded-full px-3.5 text-under font-bold whitespace-nowrap transition-colors disabled:opacity-40 ${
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
                <span className="whitespace-nowrap text-dempet tabular-nums">{show(value)}</span>
            </span>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                onDoubleClick={() => onChange(rest)}
                className="mt-1 h-5 w-full pointer-coarse:h-9 cursor-pointer accent-aksent"
            />
        </label>
    );
}

interface PickerProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: { id: string; label: string }[];
    className?: string;
}

export function Picker({ label, value, onChange, options, className = '' }: PickerProps) {
    return (
        <select
            aria-label={label}
            title={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`focus-ring h-9 shrink-0 rounded-full border-2 pointer-coarse:h-11 border-linje bg-side px-3 text-under font-bold text-blekk ${className}`}
        >
            {options.map((option) => (
                <option key={option.id} value={option.id}>
                    {option.label}
                </option>
            ))}
        </select>
    );
}

interface KnobProps {
    label: string;
    value: number;
    min: number;
    max: number;
    rest: number;
    show: (value: number) => string;
    onChange: (value: number) => void;
    onContextMenu?: (event: MouseEvent) => void;
    /** Viser at en kurve styrer verdien. */
    curved?: boolean;
    size?: number;
    hideText?: boolean;
}

const START = 135;
const SWEEP = 270;
const spot = (degrees: number, r: number) => {
    const a = (degrees * Math.PI) / 180;
    return `${(20 + r * Math.cos(a)).toFixed(2)} ${(20 + r * Math.sin(a)).toFixed(2)}`;
};
const arc = (from: number, to: number) =>
    `M${spot(from, 16)}A16 16 0 ${to - from > 180 ? 1 : 0} 1 ${spot(to, 16)}`;

/** Knott. Dra opp og ned for å skru, dobbeltklikk nullstiller. Shift gir små steg. */
export function Knob(props: KnobProps) {
    const { label, value, min, max, rest, show, onChange, onContextMenu, curved } = props;
    const { size = 44, hideText } = props;
    const part = (value - min) / (max - min);
    const angle = START + part * SWEEP;
    // Knotter med minus og pluss fylles fra midten.
    const middle = min < 0 ? START + (-min / (max - min)) * SWEEP : START;
    const [bubble, setBubble] = useState<{ x: number; y: number } | null>(null);
    const put = (v: number) => onChange(Math.min(max, Math.max(min, v)));

    const turn = (event: PointerEvent) => {
        event.stopPropagation();
        let at = part;
        let last = 0;
        // Fingeren dekker tallet, så det vises over den mens eleven skrur.
        const box = event.currentTarget.getBoundingClientRect();
        const finger = isFinger(event);
        drag(
            event,
            (_, dy, e) => {
                at = Math.min(1, Math.max(0, at - (dy - last) / (e.shiftKey ? 900 : 150)));
                last = dy;
                put(min + at * (max - min));
                if (finger) setBubble({ x: box.left + box.width / 2, y: box.top - 28 });
            },
            () => setBubble(null)
        );
    };
    const onKey = (e: KeyboardEvent) => {
        const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        e.stopPropagation();
        put(value + (by * (max - min)) / (e.shiftKey ? 200 : 40));
    };
    return (
        <div
            className="flex w-16 shrink-0 flex-col items-center"
            title={`${label}: ${show(value)}`}
            onContextMenu={onContextMenu}
        >
            {!hideText && (
                <span className="-mx-2 max-w-20 truncate text-[max(var(--minst,13px),0.8125rem)] leading-4 font-bold text-blekk">
                    {label}
                </span>
            )}
            <div
                role="slider"
                tabIndex={0}
                aria-label={label}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={value}
                aria-valuetext={show(value)}
                onPointerDown={turn}
                onDoubleClick={() => onChange(rest)}
                onKeyDown={onKey}
                className="focus-ring relative cursor-ns-resize touch-none rounded-full"
            >
                {bubble && (
                    <span
                        style={{ left: bubble.x, top: Math.max(24, bubble.y) }}
                        className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blekk px-4 py-1.5 text-lg font-bold whitespace-nowrap text-white tabular-nums"
                    >
                        {show(value)}
                    </span>
                )}
                <svg
                    style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }}
                    viewBox="0 0 40 40"
                    fill="none"
                    aria-hidden
                >
                    <circle cx={20} cy={20} r={11.5} className="fill-side stroke-linje" />
                    <path
                        d={arc(START, START + SWEEP)}
                        className="stroke-linje"
                        strokeWidth={4}
                        strokeLinecap="round"
                    />
                    {Math.abs(angle - middle) > 1 && (
                        <path
                            d={arc(Math.min(middle, angle), Math.max(middle, angle))}
                            className={curved ? 'stroke-korall' : 'stroke-aksent'}
                            strokeWidth={4}
                            strokeLinecap="round"
                        />
                    )}
                    <path
                        d={`M${spot(angle, 4)}L${spot(angle, 10.5)}`}
                        className="stroke-blekk"
                        strokeWidth={3}
                        strokeLinecap="round"
                    />
                </svg>
            </div>
            {!hideText && (
                <span className="-mt-1 text-[max(var(--minst,13px),0.8125rem)] whitespace-nowrap text-dempet tabular-nums">
                    {show(value)}
                </span>
            )}
        </div>
    );
}
