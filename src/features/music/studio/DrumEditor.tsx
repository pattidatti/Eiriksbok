import { useRef, useState, type PointerEvent } from 'react';
import { noteOn } from './engine';
import { usePlayhead } from './hooks';
import { DRUMS } from './instruments';
import { mapClip, newId, TRACK_COLORS, type Clip, type Note, type Track } from './model';
import { SmallButton } from './parts';
import { edit } from './store';

const CELL = 30;
const ROW = 25;
const NAMES = 132;
const STEP = 0.25;
const WEAK = 0.45;
const STRONG = 0.9;

interface DrumEditorProps {
    clip: Clip;
    track: Track;
}

const at = (note: Note, drum: number, step: number) =>
    note.pitch === drum && Math.round(note.at / STEP) === step;

export function DrumEditor({ clip, track }: DrumEditorProps) {
    const [weak, setWeak] = useState(false);
    const line = useRef<HTMLDivElement>(null);
    const steps = Math.max(1, Math.round(clip.src / STEP));

    usePlayhead((beat) => {
        if (!line.current) return;
        const inside = beat >= clip.at && beat < clip.at + clip.len;
        line.current.style.opacity = inside ? '1' : '0';
        const step = Math.floor(((beat - clip.at) % clip.src) / STEP);
        line.current.style.transform = `translateX(${step * CELL}px)`;
    });

    const paint = (drum: number, step: number, on: boolean, stroke: string) => {
        const vel = weak ? WEAK : STRONG;
        edit(
            (p) =>
                mapClip(p, clip.id, (c) => {
                    const rest = c.notes.filter((n) => !at(n, drum, step));
                    const hit = { id: newId(), at: step * STEP, len: STEP, pitch: drum, vel };
                    return { ...c, notes: on ? [...rest, hit] : rest };
                }),
            stroke
        );
        if (on) noteOn(track, drum, vel);
    };

    /** Ett trykk setter eller fjerner et slag. Dra for å fylle flere ruter. */
    const start = (event: PointerEvent, drum: number, step: number) => {
        if (event.button !== 0) return;
        event.preventDefault();
        const old = clip.notes.find((n) => at(n, drum, step));
        const same = old && Math.abs(old.vel - (weak ? WEAK : STRONG)) < 0.2;
        const on = !same;
        const stroke = `slag${newId()}`;
        paint(drum, step, on, stroke);
        const seen = new Set([`${drum}-${step}`]);
        const move = (e: globalThis.PointerEvent) => {
            const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-rute]');
            const id = cell?.getAttribute('data-rute');
            if (!id || seen.has(id)) return;
            seen.add(id);
            const [d, s] = id.split('-').map(Number);
            paint(d, s, on, stroke);
        };
        const end = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', end);
            window.removeEventListener('pointercancel', end);
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', end);
        window.addEventListener('pointercancel', end);
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center gap-2 overflow-x-auto px-3 py-1.5">
                <SmallButton on={!weak} onClick={() => setWeak(false)}>
                    Vanlig slag
                </SmallButton>
                <SmallButton on={weak} onClick={() => setWeak(true)}>
                    Svakt slag
                </SmallButton>
                <SmallButton
                    disabled={clip.notes.length === 0}
                    onClick={() => edit((p) => mapClip(p, clip.id, (c) => ({ ...c, notes: [] })))}
                >
                    Tøm
                </SmallButton>
                <span className="text-under whitespace-nowrap text-dempet">
                    Trykk i rutene for å sette inn eller fjerne slag. Dra for å fylle flere.
                </span>
            </div>
            <div className="min-h-0 flex-1 overflow-auto overscroll-contain border-t border-linje">
                <div className="flex" style={{ width: NAMES + steps * CELL + 20 }}>
                    <div className="sticky left-0 z-10 shrink-0 bg-side" style={{ width: NAMES }}>
                        {DRUMS.map(({ name }, drum) => (
                            <button
                                key={name}
                                type="button"
                                onClick={() => noteOn(track, drum, STRONG)}
                                className="focus-ring block w-full truncate px-3 text-left text-under font-bold text-blekk hover:bg-pille"
                                style={{ height: ROW }}
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                    <div className="relative touch-none select-none">
                        {DRUMS.map(({ name }, drum) => (
                            <div key={name} className="flex" style={{ height: ROW }}>
                                {Array.from({ length: steps }, (_, step) => {
                                    const hit = clip.notes.find((n) => at(n, drum, step));
                                    const beat = Math.floor(step / 4);
                                    return (
                                        <button
                                            key={step}
                                            type="button"
                                            data-rute={`${drum}-${step}`}
                                            aria-label={`${name}, slag ${beat + 1}, del ${(step % 4) + 1}`}
                                            aria-pressed={Boolean(hit)}
                                            onPointerDown={(e) => start(e, drum, step)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') paint(drum, step, !hit, '');
                                            }}
                                            className={`focus-ring shrink-0 p-0.5 ${step % 16 === 0 && step > 0 ? 'border-l-2 border-blekk' : ''}`}
                                            style={{ width: CELL }}
                                        >
                                            <span
                                                className={`block h-full rounded-md ${
                                                    hit
                                                        ? `${TRACK_COLORS[track.color]} border-2 border-blekk ${hit.vel < 0.6 ? 'scale-75 opacity-70' : ''}`
                                                        : beat % 2 === 0
                                                          ? 'bg-pille'
                                                          : 'bg-slate-200'
                                                }`}
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        ))}
                        <div
                            ref={line}
                            className="pointer-events-none absolute inset-y-0 left-0 rounded-md border-2 border-korall"
                            style={{ width: CELL }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
