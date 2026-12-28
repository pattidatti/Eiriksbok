import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Replace } from 'lucide-react';
import { touch } from './actions';
import { repeatCurves } from './curves';
import { placeIn, usePlayhead } from './hooks';
import { padName } from './kits';
import { mapClip, newId, TRACK_COLORS, type Clip, type Note, type Track } from './model';
import { SmallButton } from './parts';
import { DRUMS } from './sounds';
import { useCompact } from './screen';
import { useScale } from './size';
import { edit, set, showPanel } from './store';
import { grab } from './touch';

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
    const compact = useCompact();
    const scale = useScale();
    const [CELL, ROW, NAMES] = (compact ? [42, 42, 128] : [30, 24, 148]).map((v) => v * scale);
    const [weak, setWeak] = useState(false);
    const line = useRef<HTMLDivElement>(null);
    const scroller = useRef<HTMLDivElement>(null);
    useEffect(() => {
        // Spiller klippet bare trommer langt nede på lista, viser vi dem.
        const first = Math.min(...clip.notes.map((n) => n.pitch));
        if (scroller.current && first > 5 && first < 99) {
            scroller.current.scrollTop = (first - 1) * ROW;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [clip.id]);
    const steps = Math.max(1, Math.round(clip.src / STEP));

    usePlayhead((beat) => {
        if (!line.current) return;
        const place = placeIn(track.id, clip, beat);
        line.current.style.opacity = place === null ? '0' : '1';
        const step = Math.floor((place ?? 0) / STEP);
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
        if (on) touch(track, drum, vel);
    };

    /** Ett trykk setter eller fjerner et slag. Dra for å fylle flere ruter. */
    const start = (event: PointerEvent, drum: number, step: number) => {
        if (event.button !== 0) return;
        if (event.pointerType === 'mouse') event.preventDefault();
        const old = clip.notes.find((n) => at(n, drum, step));
        const same = old && Math.abs(old.vel - (weak ? WEAK : STRONG)) < 0.2;
        const on = !same;
        const stroke = `slag${newId()}`;
        const seen = new Set([`${drum}-${step}`]);
        const move = (_: number, __: number, e: globalThis.PointerEvent) => {
            const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-rute]');
            const id = cell?.getAttribute('data-rute');
            if (!id || seen.has(id)) return;
            seen.add(id);
            const [d, s] = id.split('-').map(Number);
            paint(d, s, on, stroke);
        };
        grab(event, { start: () => paint(drum, step, on, stroke), move });
    };

    const double = () => {
        const again = clip.notes.map((n) => ({ ...n, id: newId(), at: n.at + clip.src }));
        edit((p) =>
            mapClip(p, clip.id, (c) => ({
                ...c,
                src: c.src * 2,
                len: Math.max(c.len, c.src * 2),
                notes: [...c.notes, ...again],
                curves: repeatCurves(c.curves, c.src, c.src * 2),
            }))
        );
    };
    /** Litt nytt i rytmen: noen svake ekstraslag, og noen hi-hat-slag som blir borte. */
    const vary = () =>
        edit((p) =>
            mapClip(p, clip.id, (c) => {
                const notes = c.notes.filter((n) => n.pitch !== 4 || Math.random() > 0.12);
                for (let i = 0; i < Math.max(2, steps / 8); i++) {
                    const step = Math.floor(Math.random() * steps);
                    const drum = [0, 1, 3, 4, 10][Math.floor(Math.random() * 5)];
                    if (step % 4 === 0 || notes.some((n) => at(n, drum, step))) continue;
                    notes.push({ id: newId(), at: step * STEP, len: STEP, pitch: drum, vel: WEAK });
                }
                return { ...c, notes };
            })
        );

    const swap = (drum: number) => {
        set({ pad: drum, trackId: track.id });
        showPanel('enheter');
        touch(track, drum, STRONG);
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
                <SmallButton onClick={double} title="Dobbelt så langt mønster">
                    Doble
                </SmallButton>
                <SmallButton
                    disabled={clip.notes.length === 0}
                    onClick={vary}
                    title="Endrer rytmen litt. Trykk flere ganger, og angre hvis det ble feil."
                >
                    Varier
                </SmallButton>
                <span className="text-under whitespace-nowrap text-dempet">
                    {compact
                        ? 'Trykk i rutene. Hold inne og dra for å fylle flere.'
                        : 'Trykk i rutene. Dra for å fylle flere.'}
                </span>
            </div>
            <div
                ref={scroller}
                className="min-h-0 flex-1 overflow-auto overscroll-contain border-t border-linje"
            >
                <div className="flex" style={{ width: NAMES + steps * CELL + 20 }}>
                    <div className="sticky left-0 z-10 shrink-0 bg-side" style={{ width: NAMES }}>
                        {DRUMS.map((name, drum) => (
                            <div key={name} className="group flex" style={{ height: ROW }}>
                                <button
                                    type="button"
                                    onClick={() => touch(track, drum, STRONG)}
                                    title="Trykk for å høre"
                                    className={`focus-ring min-w-0 flex-1 truncate text-left ${compact ? 'pl-2' : 'pl-3'} text-under font-bold text-blekk hover:bg-pille`}
                                >
                                    {padName(track, drum)}
                                </button>
                                <button
                                    type="button"
                                    aria-label={`Bytt ${padName(track, drum)}`}
                                    title="Bytt denne trommen"
                                    onClick={() => swap(drum)}
                                    className="focus-ring grid w-7 shrink-0 pointer-coarse:w-6 place-items-center text-dempet hover:bg-pille hover:text-blekk"
                                >
                                    <Replace className="size-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <div data-hold className="relative select-none">
                        {DRUMS.map((name, drum) => (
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
