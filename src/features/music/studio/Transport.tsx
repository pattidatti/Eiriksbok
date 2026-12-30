import { useRef, useState } from 'react';
import { CornerUpLeft, Magnet, Play, Square } from 'lucide-react';
import { capture, followTimeline, gridPlays, record, toggle } from './actions';
import { Blink } from './Blink';
import { usePlayhead, write } from './hooks';
import { clamp, MAX_BPM, MIN_BPM, setTempo, type Project } from './model';
import { IconButton } from './parts';
import { edit, useStudio } from './store';

/* Knappene som styrer låta. De samme på pc og mobil. */

export function PlayButton() {
    const stopped = useStudio((s) => s.mode === 'stopp');
    return (
        <IconButton
            label={stopped ? 'Spill (mellomrom)' : 'Stopp (mellomrom)'}
            onClick={() => toggle()}
            className="relative size-10! bg-blekk text-white pointer-coarse:size-11!"
        >
            {!stopped && (
                <Blink share={0.25} className="inset-0 rounded-full ring-4 ring-aksent/50" />
            )}
            {stopped ? (
                <Play className="size-5 fill-current" />
            ) : (
                <Square className="size-4 fill-current" />
            )}
        </IconButton>
    );
}

export function RecordButton() {
    const mode = useStudio((s) => s.mode);
    const view = useStudio((s) => s.view);
    return (
        <IconButton
            label={
                mode === 'opptak'
                    ? 'Stopp opptaket (R)'
                    : view === 'rute'
                      ? 'Ta opp det du starter i rutenettet, til tidslinja (R)'
                      : 'Ta opp på sporet du har valgt (R)'
            }
            onClick={() => void record()}
            className={
                mode === 'opptak' || mode === 'teller'
                    ? 'animate-pulse bg-rose-600 text-white'
                    : 'bg-rose-100 text-rose-600 hover:bg-rose-200'
            }
        >
            <span className="size-4 rounded-full bg-current" />
        </IconButton>
    );
}

/** Tar vare på det eleven nettopp gjorde. Lyser når det er noe å fange. */
export function CatchButton() {
    const ready = useStudio((s) => s.canCatch && s.mode !== 'opptak' && s.mode !== 'teller');
    return (
        <IconButton
            label="Fang: ta vare på det du nettopp spilte eller skrudde på (N)"
            onClick={capture}
            className={
                ready
                    ? 'bg-gul text-blekk hover:brightness-95'
                    : 'bg-pille text-dempet hover:bg-valgt'
            }
        >
            <Magnet
                className={`size-5 transition-transform duration-200 ${ready ? 'motion-safe:scale-110' : ''}`}
            />
        </IconButton>
    );
}

/** Vises først når eleven har spilt noe. */
export function CatchThis() {
    const ready = useStudio((s) => s.canCatch);
    if (!ready) return null;
    return (
        <button
            type="button"
            onClick={capture}
            title="Gjør det du nettopp spilte, om til et klipp (N)"
            className="pressable focus-ring inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-gul px-3.5 text-under font-bold whitespace-nowrap text-blekk pointer-coarse:h-11 starting:scale-75"
        >
            <Magnet className="size-4" /> Fang det
        </button>
    );
}

/** Vises på tidslinja når det er klipp fra rutenettet som høres. */
export function LiveButton({ small }: { small?: boolean }) {
    // Tegnes på nytt når noe startes i rutenettet.
    useStudio((s) => s.launches);
    const here = useStudio((s) => s.view === 'tid' && s.mode === 'spiller');
    if (!here || !gridPlays()) return null;
    return (
        <button
            type="button"
            onClick={followTimeline}
            aria-label="Hør tidslinja"
            title="Du hører klipp fra rutenettet nå. Trykk for å høre tidslinja (F10)."
            className={`pressable focus-ring flex h-9 shrink-0 items-center justify-center gap-1 rounded-full bg-korall text-under font-bold whitespace-nowrap text-blekk pointer-coarse:h-11 ${small ? 'px-2.5' : 'px-3'}`}
        >
            <CornerUpLeft className="size-4" /> {small ? 'Hør låta' : 'Hør tidslinja'}
        </button>
    );
}

/** Takt og slag. Teller ned før et opptak. */
export function Place({ className }: { className: string }) {
    const mode = useStudio((s) => s.mode);
    const place = useRef<HTMLSpanElement>(null);
    usePlayhead((beat) => {
        const { cursor } = useStudio.getState();
        const at = Math.floor(beat + 1e-6);
        write(
            place.current,
            beat < cursor && mode === 'teller'
                ? String(clamp(5 - Math.ceil(cursor - beat), 1, 4))
                : `${Math.floor(at / 4) + 1}.${(at % 4) + 1}`
        );
    });
    return (
        <span
            ref={place}
            role="status"
            aria-label="Takt og slag"
            className={`shrink-0 text-center text-xl font-extrabold tabular-nums ${className} ${mode === 'teller' ? 'text-rose-600' : 'text-blekk'}`}
        />
    );
}

/** Snitt av de siste trykkene. En pause på to sekunder starter forfra. */
let taps: number[] = [];
function tapTempo(): number | null {
    const now = performance.now();
    if (now - (taps[taps.length - 1] ?? 0) > 2000) taps = [];
    taps = [...taps.slice(-7), now];
    return taps.length < 3 ? null : (60_000 * (taps.length - 1)) / (now - taps[0]);
}

export function Tempo({ project, tap = true }: { project: Project; tap?: boolean }) {
    const [text, setText] = useState(String(Math.round(project.bpm)));
    const save = () => {
        const bpm = clamp(Math.round(Number(text)) || project.bpm, MIN_BPM, MAX_BPM);
        setText(String(bpm));
        if (bpm !== project.bpm) edit((p) => setTempo(p, bpm));
    };
    return (
        <div
            title={`Tempo, slag i minuttet (${MIN_BPM}-${MAX_BPM})`}
            className="flex h-9 shrink-0 items-center gap-1 rounded-full border-2 pointer-coarse:h-11 border-linje pl-1 text-under font-bold text-blekk"
        >
            <input
                type="number"
                aria-label="Tempo"
                min={MIN_BPM}
                max={MAX_BPM}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={save}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                }}
                className="w-12 rounded-full bg-transparent text-center outline-none focus:bg-band"
            />
            {tap && (
                <button
                    type="button"
                    title="Trykk i takt flere ganger for å sette tempoet"
                    onClick={() => {
                        const bpm = tapTempo();
                        if (bpm === null) return;
                        edit((p) => setTempo(p, clamp(Math.round(bpm), MIN_BPM, MAX_BPM)), 'tapp');
                    }}
                    className="focus-ring h-full rounded-r-full bg-pille px-2.5 hover:bg-valgt"
                >
                    Tapp
                </button>
            )}
        </div>
    );
}
