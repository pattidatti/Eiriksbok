import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { ROLE_STYLE, type Role } from './theory';

export interface NeckTone {
    label: string;
    role: Role;
    /** Dempet: utenfor stedet hånda står. */
    faint?: boolean;
}

export interface Spot {
    string: number;
    fret: number;
}

interface NeckProps {
    label: string;
    /** Løse strenger som MIDI-toner, tykkeste først. */
    tuning: number[];
    names: string[];
    frets: number;
    toneAt: (midi: number, spot: Spot) => NeckTone | null;
    /** Det skjermleseren sier om et sted. Uten den røper halsen ikke hva tonen heter. */
    describe?: (midi: number) => string;
    sounding: Spot | null;
    /** `at` er når eleven trykket, i millisekunder. */
    onPlay: (midi: number, spot: Spot, at: number) => void;
    left?: boolean;
    /** Båndet som skal være synlig på små skjermer. */
    focusFret?: number;
}

const SINGLE = [3, 5, 7, 9, 15, 17, 19, 21];
const COLUMN = 54;

/** Gripebrettet, tegnet slik det ser ut når du ser ned på gitaren: tykkeste streng nederst. */
export function Neck({
    label,
    tuning,
    names,
    frets,
    toneAt,
    describe,
    sounding,
    onPlay,
    left = false,
    focusFret = 0,
}: NeckProps) {
    const scroller = useRef<HTMLDivElement>(null);
    const strings = tuning.map((_, i) => i).reverse();
    const columns = Array.from({ length: frets + 1 }, (_, fret) => fret);
    // Båndene blir smalere oppover halsen, som på en ekte gitar.
    const grid = {
        gridTemplateColumns: `1.75rem ${columns.map((f) => (f === 0 ? '0.72fr' : `${(2 ** (-f / 26)).toFixed(3)}fr`)).join(' ')}`,
        minWidth: 28 + (frets + 1) * COLUMN,
    };

    useEffect(() => {
        const box = scroller.current;
        if (!box) return;
        const at = Math.max(0, focusFret - 1) * COLUMN;
        box.scrollTo({ left: left ? -at : at, behavior: 'smooth' });
    }, [focusFret, left]);

    const move = (e: KeyboardEvent, { string, fret }: Spot) => {
        const step = left ? -1 : 1;
        const to = {
            ArrowRight: [string, fret + step],
            ArrowLeft: [string, fret - step],
            ArrowUp: [string + 1, fret],
            ArrowDown: [string - 1, fret],
        }[e.key];
        if (!to) return;
        e.preventDefault();
        scroller.current?.querySelector<HTMLElement>(`[data-spot="${to[0]}-${to[1]}"]`)?.focus();
    };

    return (
        <div
            ref={scroller}
            dir={left ? 'rtl' : 'ltr'}
            role="group"
            aria-label={label}
            className="overflow-x-auto pb-1"
        >
            <div className="grid text-center font-bold text-dempet tabular-nums" style={grid}>
                <span />
                {columns.map((fret) => (
                    <span
                        key={fret}
                        className={`pb-1 ${SINGLE.includes(fret) || fret === 12 ? 'text-blekk' : 'text-sm leading-6 font-medium'}`}
                    >
                        {fret}
                    </span>
                ))}
            </div>
            {strings.map((string, row) => (
                <div key={string} className="grid" style={grid}>
                    <span
                        dir="ltr"
                        className="grid place-items-center font-bold text-blekk"
                        aria-hidden="true"
                    >
                        {names[string]}
                    </span>
                    {columns.map((fret) => {
                        const spot = { string, fret };
                        const midi = tuning[string] + fret;
                        const tone = toneAt(midi, spot);
                        const active = sounding?.string === string && sounding.fret === fret;
                        const middle = tuning.length / 2;
                        const dot =
                            (SINGLE.includes(fret) && row === middle - 1) ||
                            (fret === 12 && (row === middle - 2 || row === middle));
                        const where =
                            fret === 0
                                ? `løs streng ${string + 1}, ${names[string]}`
                                : `streng ${string + 1}, ${names[string]}, bånd ${fret}`;
                        return (
                            <button
                                key={fret}
                                type="button"
                                data-spot={`${string}-${fret}`}
                                data-midi={midi}
                                tabIndex={string === tuning.length - 1 && fret === 0 ? 0 : -1}
                                aria-label={[describe?.(midi), where].filter(Boolean).join(', ')}
                                onKeyDown={(e) => move(e, spot)}
                                onPointerDown={(e: PointerEvent) => {
                                    // Med mus høres tonen idet knappen går ned. Med finger kan det være rulling.
                                    if (e.pointerType === 'mouse' && e.button === 0) {
                                        onPlay(midi, spot, e.timeStamp);
                                    }
                                }}
                                onClick={(e: MouseEvent) => {
                                    const type = (e.nativeEvent as globalThis.PointerEvent)
                                        .pointerType;
                                    if (e.detail === 0 || type !== 'mouse') {
                                        onPlay(midi, spot, e.timeStamp);
                                    }
                                }}
                                className={`group relative grid h-10 place-items-center outline-none ${
                                    fret === 0
                                        ? 'border-e-8 border-slate-300 bg-stone-700'
                                        : 'border-e-2 border-stone-400 bg-stone-800'
                                } ${row === 0 ? 'first-of-type:rounded-ss-rad last-of-type:rounded-se-rad' : ''} ${
                                    row === tuning.length - 1
                                        ? 'first-of-type:rounded-es-rad last-of-type:rounded-ee-rad'
                                        : ''
                                }`}
                            >
                                {dot && (
                                    <span className="absolute -bottom-2 left-1/2 z-10 size-4 -translate-x-1/2 rounded-full bg-stone-500" />
                                )}
                                <span
                                    className={`absolute inset-x-0 top-1/2 -translate-y-1/2 ${active ? 'bg-korall' : 'bg-stone-300'}`}
                                    style={{ height: 1.5 + (tuning.length - 1 - string) * 0.6 }}
                                />
                                <span
                                    dir="ltr"
                                    className={`relative z-20 grid size-8 place-items-center rounded-full text-base leading-none font-bold transition-transform duration-100 group-focus-visible:ring-4 group-focus-visible:ring-himmel ${
                                        tone
                                            ? `${ROLE_STYLE[tone.role]} ${tone.faint ? 'opacity-35' : ''}`
                                            : 'group-hover:bg-white/25'
                                    } ${active ? 'scale-125 ring-4 ring-white' : 'group-hover:scale-110'}`}
                                >
                                    {tone?.label}
                                </span>
                            </button>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}
