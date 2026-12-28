import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { findKey } from '../latverksted/theory';
import { noteOn } from './engine';
import { drag, usePlayhead } from './hooks';
import {
    clamp,
    HIGH_PITCH,
    inScale,
    LOW_PITCH,
    mapClip,
    newId,
    pitchName,
    scaleOf,
    snapTo,
    TRACK_COLORS,
    type Clip,
    type Note,
    type Track,
} from './model';
import { Picker, SmallButton } from './parts';
import { edit } from './store';

const ROW = 16;
const KEYS_WIDTH = 64;
const ROWS = HIGH_PITCH - LOW_PITCH + 1;
const GRIDS = [
    { id: '1', label: 'Fjerdedel' },
    { id: '0.5', label: 'Åttedel' },
    { id: '0.25', label: 'Sekstendedel' },
    { id: String(1 / 3), label: 'Triol' },
];

interface PianoRollProps {
    clip: Clip;
    track: Track;
    keyId: string;
}

export function PianoRoll({ clip, track, keyId }: PianoRollProps) {
    const key = findKey(keyId);
    const [gridId, setGridId] = useState('0.5');
    const [zoom, setZoom] = useState(44);
    const [chord, setChord] = useState(false);
    const [onlyKey, setOnlyKey] = useState(true);
    const [picked, setPicked] = useState<string[]>([]);
    const [draft, setDraft] = useState<Note[] | null>(null);
    const [frame, setFrame] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
    const scroller = useRef<HTMLDivElement>(null);
    const line = useRef<HTMLDivElement>(null);
    const lastLength = useRef(0);
    const grid = Number(gridId);
    const notes = draft ?? clip.notes;
    const width = clip.src * zoom;

    usePlayhead((beat) => {
        if (!line.current) return;
        const inside = beat >= clip.at && beat < clip.at + clip.len;
        line.current.style.opacity = inside ? '1' : '0';
        line.current.style.transform = `translateX(${((beat - clip.at) % clip.src) * zoom}px)`;
    });

    // Vis tonene som finnes når klippet åpnes, ellers området rundt midten.
    useEffect(() => {
        const pitches = clip.notes.map((n) => n.pitch);
        const middle = pitches.length
            ? (Math.max(...pitches) + Math.min(...pitches)) / 2
            : track.sound.includes('bass')
              ? 36
              : 65;
        const box = scroller.current;
        if (box) box.scrollTop = (HIGH_PITCH - middle) * ROW - box.clientHeight / 2;
        // Bare når et nytt klipp åpnes, ikke for hver tone.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [clip.id]);

    const save = (next: Note[], tag = '') =>
        edit((p) => mapClip(p, clip.id, (c) => ({ ...c, notes: next })), tag);

    const remove = (ids: string[]) => {
        save(clip.notes.filter((n) => !ids.includes(n.id)));
        setPicked([]);
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (picked.length === 0 || e.target instanceof HTMLInputElement) return;
            if (e.key === 'Delete' || e.key === 'Backspace') {
                e.preventDefault();
                e.stopPropagation();
                remove(picked);
            }
            const up = { ArrowUp: 1, ArrowDown: -1 }[e.key];
            if (up) {
                e.preventDefault();
                const step = e.shiftKey ? 12 : 1;
                save(
                    clip.notes.map((n) =>
                        picked.includes(n.id)
                            ? { ...n, pitch: clamp(n.pitch + up * step, LOW_PITCH, HIGH_PITCH) }
                            : n
                    ),
                    'piltast'
                );
            }
        };
        // Før snarveiene til hele Studio, så Delete tar tonene og ikke klippet.
        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
    });

    const listen = (pitch: number) => {
        const off = noteOn(track, pitch);
        window.setTimeout(off, 260);
    };
    const fit = (pitch: number) => {
        let p = clamp(pitch, LOW_PITCH, HIGH_PITCH);
        if (onlyKey) while (!inScale(key, p)) p -= 1;
        return p;
    };

    /** Akkorden på tonen: hopp over annenhver tone i skalaen. */
    const chordOn = (pitch: number) => {
        const scale = scaleOf(key);
        const step = scale.indexOf((((pitch - key.tonic) % 12) + 12) % 12);
        if (!chord || step === -1) return [pitch];
        return [0, 2, 4].map(
            (add) =>
                pitch - scale[step] + scale[(step + add) % 7] + 12 * Math.floor((step + add) / 7)
        );
    };

    const place = (event: PointerEvent<HTMLDivElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const [x, y] = [event.clientX - box.left, event.clientY - box.top];
        if (event.shiftKey) {
            let ids: string[] = [];
            drag(
                event,
                (dx, dy) => {
                    const area = {
                        x: Math.min(x, x + dx),
                        y: Math.min(y, y + dy),
                        w: Math.abs(dx),
                        h: Math.abs(dy),
                    };
                    setFrame(area);
                    ids = clip.notes
                        .filter((n) => {
                            const top = (HIGH_PITCH - n.pitch) * ROW;
                            return (
                                n.at * zoom < area.x + area.w &&
                                (n.at + n.len) * zoom > area.x &&
                                top < area.y + area.h &&
                                top + ROW > area.y
                            );
                        })
                        .map((n) => n.id);
                    setPicked(ids);
                },
                () => setFrame(null)
            );
            return;
        }
        const pitch = fit(HIGH_PITCH - Math.floor(y / ROW));
        const at = Math.floor(x / zoom / grid + 1e-6) * grid;
        if (at >= clip.src - 1e-6) return;
        const len = Math.min(Math.max(grid, lastLength.current), clip.src - at);
        const fresh = chordOn(pitch).map((p) => ({ id: newId(), at, len, pitch: p, vel: 0.8 }));
        const ids = fresh.map((n) => n.id);
        fresh.forEach((n) => listen(n.pitch));
        setPicked(ids);
        let latest = [...clip.notes, ...fresh];
        setDraft(latest);
        drag(
            event,
            (dx) => {
                const long = Math.max(grid, snapTo(x / zoom + dx / zoom - at, grid));
                const size = Math.min(long, clip.src - at);
                lastLength.current = size;
                latest = latest.map((n) => (ids.includes(n.id) ? { ...n, len: size } : n));
                setDraft(latest);
            },
            () => {
                setDraft(null);
                save(latest);
            }
        );
    };

    const grab = (event: PointerEvent, note: Note, stretch: boolean) => {
        event.stopPropagation();
        const ids = picked.includes(note.id)
            ? picked
            : event.shiftKey
              ? [...picked, note.id]
              : [note.id];
        setPicked(ids);
        if (!stretch) listen(note.pitch);
        let latest: Note[] | null = null;
        let heard = note.pitch;
        const first = Math.min(...clip.notes.filter((n) => ids.includes(n.id)).map((n) => n.at));
        drag(
            event,
            (dx, dy) => {
                if (stretch) {
                    const len = Math.max(
                        grid / 2,
                        snapTo(note.at + note.len + dx / zoom, grid) - note.at
                    );
                    lastLength.current = len;
                    latest = clip.notes.map((n) =>
                        ids.includes(n.id)
                            ? { ...n, len: clamp(n.len + len - note.len, 0.05, clip.src - n.at) }
                            : n
                    );
                } else {
                    const time = Math.max(-first, snapTo(note.at + dx / zoom, grid) - note.at);
                    const pitch = fit(note.pitch - Math.round(dy / ROW));
                    if (pitch !== heard) listen(pitch);
                    heard = pitch;
                    latest = clip.notes.map((n) => {
                        if (!ids.includes(n.id)) return n;
                        const moved = n.id === note.id ? pitch : fit(n.pitch + pitch - note.pitch);
                        return { ...n, at: Math.min(n.at + time, clip.src - 0.05), pitch: moved };
                    });
                }
                setDraft(latest);
            },
            () => {
                setDraft(null);
                if (latest) save(latest);
            }
        );
    };

    const chosen = clip.notes.filter((n) => picked.includes(n.id));
    const targets = chosen.length ? chosen : clip.notes;
    const change = (map: (n: Note) => Note, tag = '') => {
        const ids = new Set(targets.map((n) => n.id));
        save(
            clip.notes.map((n) => (ids.has(n.id) ? map(n) : n)),
            tag
        );
    };

    const rows = useMemo(
        () =>
            Array.from({ length: ROWS }, (_, i) => {
                const pitch = HIGH_PITCH - i;
                const tonic = (pitch - key.tonic) % 12 === 0;
                return { pitch, inside: inScale(key, pitch), tonic, name: pitchName(key, pitch) };
            }),
        [key]
    );

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center gap-2 overflow-x-auto px-3 py-1.5">
                <SmallButton
                    on={chord}
                    onClick={() => setChord(!chord)}
                    title="Sett inn hele akkorder"
                >
                    Akkord
                </SmallButton>
                <SmallButton
                    on={onlyKey}
                    onClick={() => setOnlyKey(!onlyKey)}
                    title="Bare toner som passer i tonearten"
                >
                    Bare {key.name}
                </SmallButton>
                <Picker label="Rutenett" value={gridId} onChange={setGridId} options={GRIDS} />
                <SmallButton
                    disabled={targets.length === 0}
                    onClick={() =>
                        change((n) => ({ ...n, at: Math.min(snapTo(n.at, grid), clip.src - grid) }))
                    }
                    title="Flytt tonene til nærmeste rute"
                >
                    Rett opp rytmen
                </SmallButton>
                <SmallButton
                    disabled={targets.length === 0}
                    onClick={() =>
                        change((n) => ({ ...n, pitch: Math.max(LOW_PITCH, n.pitch - 12) }))
                    }
                    title="Flytt tonene en oktav ned"
                >
                    Oktav ned
                </SmallButton>
                <SmallButton
                    disabled={targets.length === 0}
                    onClick={() =>
                        change((n) => ({ ...n, pitch: Math.min(HIGH_PITCH, n.pitch + 12) }))
                    }
                    title="Flytt tonene en oktav opp"
                >
                    Oktav opp
                </SmallButton>
                <label className="flex items-center gap-2 text-under font-bold whitespace-nowrap text-blekk">
                    Styrke
                    <input
                        type="range"
                        min={0.1}
                        max={1}
                        step={0.05}
                        disabled={targets.length === 0}
                        value={targets[0]?.vel ?? 0.8}
                        onChange={(e) => {
                            const vel = Number(e.target.value);
                            change((n) => ({ ...n, vel }), 'styrke');
                        }}
                        className="w-24 accent-aksent"
                    />
                </label>
                <SmallButton
                    onClick={() => setZoom(zoom >= 88 ? 22 : zoom * 2)}
                    title="Bytt størrelse"
                >
                    Zoom
                </SmallButton>
                <span className="text-under whitespace-nowrap text-dempet">
                    {picked.length > 0
                        ? `${picked.length} valgt`
                        : 'Trykk for en tone. Shift og dra for å velge flere.'}
                </span>
            </div>
            <div
                ref={scroller}
                className="relative min-h-0 flex-1 overflow-auto overscroll-contain border-t border-linje"
            >
                <div
                    className="flex"
                    style={{ width: KEYS_WIDTH + width + 40, height: ROWS * ROW }}
                >
                    <div
                        className="sticky left-0 z-20 shrink-0 bg-side"
                        style={{ width: KEYS_WIDTH }}
                    >
                        {rows.map(({ pitch, name, inside, tonic }) => (
                            <button
                                key={pitch}
                                type="button"
                                tabIndex={-1}
                                onPointerDown={() => listen(pitch)}
                                className={`block w-full border-r border-b border-linje pr-2 text-right text-[13px] leading-none ${
                                    name.length > 1
                                        ? 'bg-slate-700 text-white'
                                        : 'bg-side text-blekk'
                                } ${tonic ? 'font-extrabold' : inside ? 'font-bold' : 'opacity-60'}`}
                                style={{ height: ROW }}
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                    <div
                        data-toner
                        onPointerDown={place}
                        className="relative shrink-0 cursor-crosshair touch-none border-r-2 border-blekk"
                        style={{ width }}
                    >
                        {rows.map(({ pitch, inside, tonic }, i) => (
                            <div
                                key={pitch}
                                className={`absolute inset-x-0 border-b border-linje/60 ${tonic ? 'bg-valgt' : inside ? 'bg-side' : 'bg-slate-200/70'}`}
                                style={{ top: i * ROW, height: ROW }}
                            />
                        ))}
                        <div
                            className="absolute inset-0"
                            style={{
                                backgroundImage:
                                    'linear-gradient(to right, var(--color-slate-400) 1px, transparent 1px), linear-gradient(to right, var(--color-linje) 1px, transparent 1px)',
                                backgroundSize: `${4 * zoom}px 100%, ${Math.max(grid, 8 / zoom) * zoom}px 100%`,
                            }}
                        />
                        {notes.map((note) => (
                            <div
                                key={note.id}
                                data-tone={note.pitch}
                                onPointerDown={(e) => grab(e, note, false)}
                                onDoubleClick={() => remove([note.id])}
                                onContextMenu={(e) => {
                                    e.preventDefault();
                                    remove([note.id]);
                                }}
                                className={`absolute cursor-grab touch-none rounded border border-blekk ${TRACK_COLORS[track.color]} ${
                                    picked.includes(note.id) ? 'outline-2 outline-aksent' : ''
                                }`}
                                style={{
                                    left: note.at * zoom,
                                    top: (HIGH_PITCH - note.pitch) * ROW,
                                    width: Math.max(5, note.len * zoom),
                                    height: ROW - 1,
                                }}
                            >
                                <span
                                    className="block h-full rounded-l bg-blekk/50"
                                    style={{ width: 3, opacity: note.vel }}
                                />
                                <span
                                    onPointerDown={(e) => grab(e, note, true)}
                                    className="absolute top-0 right-0 h-full w-2 cursor-ew-resize touch-none"
                                />
                            </div>
                        ))}
                        {frame && (
                            <div
                                className="absolute border-2 border-aksent bg-aksent/10"
                                style={{
                                    left: frame.x,
                                    top: frame.y,
                                    width: frame.w,
                                    height: frame.h,
                                }}
                            />
                        )}
                        <div
                            ref={line}
                            className="pointer-events-none absolute inset-y-0 left-0 w-0.5 bg-korall"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
