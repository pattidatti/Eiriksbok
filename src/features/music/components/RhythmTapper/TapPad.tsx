import { useEffect, useRef } from 'react';
import type { Rating } from '../../lib/rhythmTypes';

export interface PadFlash {
    /** Nytt tall for hvert trykk, så animasjonen starter på nytt. */
    id: number;
    text: string;
    rating: Rating;
}

interface TapPadProps {
    label: string;
    hint: string;
    /** Rytmen går: hvert trykk teller i samme øyeblikk som fingeren treffer. */
    live: boolean;
    disabled?: boolean;
    flash?: PadFlash | null;
    onStart: () => void;
    onTap: (atMs: number) => void;
}

const FLASH_COLORS: Record<Rating, string> = {
    perfect: 'bg-green-700',
    good: 'bg-amber-700',
    off: 'bg-orange-800',
    miss: 'bg-rose-700',
};

/** Den store flaten: starter rytmen, og er tromma når den går. Mellomrom gjør det samme. */
export function TapPad({ label, hint, live, disabled, flash, onStart, onTap }: TapPadProps) {
    const padRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const takesSpace = (e: KeyboardEvent) => {
            if (e.code !== 'Space') return false;
            const target = e.target instanceof HTMLElement ? e.target : null;
            if (target?.closest('input, textarea, select')) return false;
            // Den som går rundt med Tab, må kunne bruke mellomrom på andre knapper.
            const other = target?.closest('button, a');
            return live || !other || other === padRef.current;
        };
        const down = (e: KeyboardEvent) => {
            if (!takesSpace(e)) return;
            e.preventDefault();
            if (e.repeat || disabled) return;
            if (live) onTap(e.timeStamp);
            else onStart();
        };
        // Firefox klikker på knappen når mellomrom slippes.
        const up = (e: KeyboardEvent) => {
            if (takesSpace(e)) e.preventDefault();
        };
        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);
        return () => {
            window.removeEventListener('keydown', down);
            window.removeEventListener('keyup', up);
        };
    }, [live, disabled, onStart, onTap]);

    return (
        <button
            ref={padRef}
            type="button"
            disabled={disabled}
            onPointerDown={(e) => {
                if (live && e.button === 0) onTap(e.timeStamp);
            }}
            onClick={() => {
                if (!live) onStart();
            }}
            className="focus-ring relative flex h-36 w-full touch-none flex-col items-center justify-center overflow-hidden rounded-flate bg-blekk text-white transition-transform duration-75 select-none active:scale-[0.98] disabled:opacity-60"
        >
            {live && flash && (
                <span
                    key={flash.id}
                    className={`rytme-glimt absolute inset-0 ${FLASH_COLORS[flash.rating]}`}
                />
            )}
            <span className="relative text-3xl font-extrabold" aria-live="off">
                {live && flash ? flash.text : label}
            </span>
            <span className="relative mt-1.5 text-base text-himmel">{hint}</span>
        </button>
    );
}
