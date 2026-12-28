import { useEffect, useRef } from 'react';
import { ROLE_STYLE, type Tone } from './theory';

const CODES = [
    'KeyA',
    'KeyS',
    'KeyD',
    'KeyF',
    'KeyG',
    'KeyH',
    'KeyJ',
    'KeyK',
    'KeyL',
    'Semicolon',
    'Quote',
];
const LETTERS = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ø', 'Æ'];

interface ToneKeysProps {
    notes: number[];
    tones: Map<number, Tone>;
    numbers?: boolean;
    sounding: number | null;
    onPlay: (midi: number, at: number) => void;
}

/** Skalaen på rekke. Bokstavene er tastene på tastaturet, så eleven kan spille uten gitar. */
export function ToneKeys({ notes, tones, numbers, sounding, onPlay }: ToneKeysProps) {
    const latest = useRef({ notes, onPlay });
    useEffect(() => {
        latest.current = { notes, onPlay };
    });
    useEffect(() => {
        const listen = (e: KeyboardEvent) => {
            if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
            if ((e.target as HTMLElement | null)?.closest?.('input, textarea, select')) return;
            const midi = latest.current.notes[CODES.indexOf(e.code)];
            if (midi === undefined) return;
            e.preventDefault();
            latest.current.onPlay(midi, e.timeStamp);
        };
        window.addEventListener('keydown', listen);
        return () => window.removeEventListener('keydown', listen);
    }, []);

    return (
        <div
            role="group"
            aria-label="Spill med tastaturet"
            className="flex flex-wrap gap-1.5 sm:flex-nowrap"
        >
            {notes.map((midi, i) => {
                const tone = tones.get(midi % 12);
                if (!tone) return null;
                return (
                    <button
                        key={midi}
                        type="button"
                        onPointerDown={(e) => {
                            if (e.button === 0) onPlay(midi, e.timeStamp);
                        }}
                        onClick={(e) => {
                            if (e.detail === 0) onPlay(midi, e.timeStamp);
                        }}
                        aria-label={`${tone.name}, tast ${LETTERS[i]}`}
                        className={`focus-ring flex h-12 min-w-12 flex-1 touch-manipulation items-center justify-center gap-2 rounded-xl border-2 leading-none font-bold transition-transform duration-75 ${ROLE_STYLE[tone.role]} ${
                            sounding === midi
                                ? 'translate-y-0.5 border-blekk'
                                : 'border-linje hover:border-aksent'
                        }`}
                    >
                        {numbers ? tone.number : tone.name}
                        <kbd className="hidden rounded bg-blekk/10 px-1.5 py-1 font-sans text-sm font-medium sm:inline">
                            {LETTERS[i]}
                        </kbd>
                    </button>
                );
            })}
        </div>
    );
}
