import type { PointerEvent, ReactNode } from 'react';
import { Dices, Maximize2, RotateCcw } from 'lucide-react';
import { prismeOf } from '../engine';
import { TRACK_COLORS, type Track } from '../model';
import { useLayoutKind } from '../screen';
import { hotSwap } from '../shortcuts';
import { findInstrument } from '../sounds';
import { set } from '../store';
import { canPrisme } from './prisme';
import { PrismeKnob } from './PrismeKnob';
import { WaveView } from './PrismeGraphs';
import { madePatch, openPrisme, surpriseMe } from './play';
import { load, useWatch } from './state';

interface HeadProps {
    onClick: () => void;
    title: string;
    disabled?: boolean;
    children: ReactNode;
}
export function HeadButton({ onClick, title, disabled, children }: HeadProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={title}
            disabled={disabled}
            className="pressable focus-ring flex h-6 shrink-0 items-center gap-1 rounded-full bg-side px-2.5 text-[max(var(--minst,13px),0.8125rem)] font-bold whitespace-nowrap text-blekk disabled:opacity-40 pointer-coarse:h-9"
        >
            {children}
        </button>
    );
}

export function Unsafe() {
    if (canPrisme()) return null;
    return (
        <p className="rounded-lg bg-fag-historie-svak px-3 py-1.5 text-[max(var(--minst,13px),0.8125rem)] text-blekk">
            Nettleseren får ikke startet denne synthen her, så du hører en enklere lyd. Åpne siden
            med https, så virker den.
        </p>
    );
}

/** Synthen i feltet nederst: de fire makroene og en knapp til resten. */
export function PrismeBox({ track }: { track: Track }) {
    const layout = useLayoutKind();
    const wrap = layout === 'mobil' || layout === 'fold';
    useWatch(track.id);
    const patch = prismeOf(track);
    if (!patch) return null;
    const made = madePatch(track);
    const knob = (id: string, size?: number, label?: string) => (
        <PrismeKnob
            key={id}
            id={id}
            trackId={track.id}
            patch={patch}
            rest={made.values[id]}
            size={size}
            label={label}
            curved={Boolean(track.curves[`prisme.${id}`])}
        />
    );
    const open = (e: PointerEvent) => e.button === 0 && openPrisme(track.id);
    return (
        <section
            aria-label="Prisme"
            className={`flex shrink-0 flex-col overflow-hidden rounded-rad border-2 border-linje bg-band ${wrap ? 'w-full' : ''}`}
        >
            <h3
                className={`flex min-h-8 items-center gap-1.5 px-3 text-under font-bold text-blekk ${wrap ? 'flex-wrap py-1' : ''} ${TRACK_COLORS[track.color]}`}
            >
                <span className="mr-2">{findInstrument(track.sound).name}</span>
                <HeadButton
                    onClick={() => {
                        hotSwap();
                        set({ shelf: 'lyder' });
                    }}
                    title="Finn en annen lyd (Q)"
                >
                    Bytt lyd
                </HeadButton>
                <HeadButton onClick={() => surpriseMe(track)} title="Lag en tilfeldig lyd">
                    <Dices className="size-4" />
                    Overrask meg
                </HeadButton>
                {(track.prisme || wrap) && (
                    <HeadButton
                        disabled={!track.prisme}
                        onClick={() => load(track.id, undefined)}
                        title="Tilbake til slik lyden var"
                    >
                        <RotateCcw className="size-3.5" />
                        Nullstill
                    </HeadButton>
                )}
            </h3>
            <div className={`flex gap-3 p-2.5 ${wrap ? 'flex-wrap' : ''}`}>
                <div className={`flex flex-col gap-2 ${wrap ? 'w-full' : 'w-52'}`}>
                    <div onPointerUp={open} className="cursor-pointer" title="Åpne synthen">
                        <WaveView patch={patch} x="a" className="h-20" />
                    </div>
                    <button
                        type="button"
                        onClick={() => openPrisme(track.id)}
                        className="pressable focus-ring flex h-8 items-center justify-center gap-2 rounded-full bg-blekk px-4 text-under font-bold text-white pointer-coarse:h-11"
                    >
                        <Maximize2 className="size-4" />
                        Åpne synthen
                    </button>
                </div>
                <div className="flex flex-col justify-center gap-2">
                    <Unsafe />
                    <div className={`flex items-start gap-2 ${wrap ? 'flex-wrap' : ''}`}>
                        {[1, 2, 3, 4].map((n) =>
                            knob(`m${n}`, 60, patch.macros[n - 1] || `Makro ${n}`)
                        )}
                        <span
                            className={wrap ? 'basis-full' : 'mx-1 w-0.5 self-stretch bg-linje'}
                        />
                        {knob('f_apning', 60)}
                        {knob('e1_r', 60)}
                        {knob('ut', 60)}
                    </div>
                </div>
            </div>
        </section>
    );
}
