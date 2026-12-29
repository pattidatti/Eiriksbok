import { useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { ArrowDown, ArrowUp, Check, Copy, Trash2, Wand2 } from 'lucide-react';
import { findKey } from '../latverksted/theory';
import { touch } from './actions';
import { patchOf } from './engine';
import { repeatCurves } from './curves';
import { drag, placeIn, usePlayhead, useRoom } from './hooks';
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
import { IconButton, Picker, SmallButton } from './parts';
import { edit, get, set, useStudio } from './store';
import { ToolStrip } from './ToolStrip';
import { useCompact } from './screen';
import { useScale } from './size';
import { dragRuler, dragSurface, useWheel } from './view';
import { grab as hold, isFinger, usePinch, wasFinger } from './touch';
import { PULSE_NAMES, PULSE_RATES } from './synth';

const STRENGTH = 66;
let copied: Note[] = [];
const ROWS = HIGH_PITCH - LOW_PITCH + 1;
const LANES = [
    { id: 'styrke', name: 'Styrke', title: 'Hvor sterk hver tone er' },
    { id: 'sjanse', name: 'Sjanse', title: 'Hvor ofte hver tone blir spilt' },
    { id: 'puls', name: 'Puls', title: 'Hvor fort lyden wobler på hver tone' },
];
const GRIDS = [
    { id: '1', label: '1/4' },
    { id: '0.5', label: '1/8' },
    { id: '0.25', label: '1/16' },
    { id: '0.125', label: '1/32' },
    { id: String(1 / 3), label: 'Triol' },
];
/** Så mange punkter kan ett slag fylle. */
const WIDEST = 320;
const TRIPLET = String(1 / 3);

interface PianoRollProps {
    clip: Clip;
    track: Track;
    keyId: string;
}

export function PianoRoll({ clip, track, keyId }: PianoRollProps) {
    const key = findKey(keyId);
    const compact = useCompact();
    const scale = useScale();
    const [ROW, KEYS_WIDTH] = (compact ? [28, 66] : [16, 64]).map((v) => Math.round(v * scale));
    const RULER = Math.round((compact ? 30 : 22) * scale);
    const [gridId, setGridId] = useState('0.5');
    // Klippet fyller feltet til eleven zoomer selv.
    const [zoomed, setZoom] = useState<{ id: string; zoom: number } | null>(null);
    const [chord, setChord] = useState(false);
    const [onlyKey, setOnlyKey] = useState(true);
    const [lane, setLane] = useState('styrke');
    const synth = patchOf(track);
    const [tools, setTools] = useState(false);
    const chances = lane === 'sjanse';
    const pulses = synth !== null && lane === 'puls';
    const draw = useStudio((s) => s.draw);
    const [picked, setPicked] = useState<string[]>([]);
    const [draft, setDraft] = useState<Note[] | null>(null);
    const [frame, setFrame] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
    const scroller = useRef<HTMLDivElement>(null);
    const line = useRef<HTMLDivElement>(null);
    const lastLength = useRef(0);
    const grid = Number(gridId);
    const notes = draft ?? clip.notes;
    const room = useRoom(scroller);
    // Hele klippet får plass, men på mobil må en tone være bred nok til å treffe.
    const fits = clamp((room - KEYS_WIDTH - 44) / clip.src, (compact ? 40 : 22) * scale, WIDEST);
    const zoom = zoomed?.id === clip.id ? zoomed.zoom : fits;
    const width = clip.src * zoom;

    usePlayhead((beat) => {
        if (!line.current) return;
        const at = placeIn(track.id, clip, beat);
        line.current.style.opacity = at === null ? '0' : '1';
        line.current.style.transform = `translateX(${(at ?? 0) * zoom}px)`;
    });

    const zoomNow = useRef(zoom);
    useEffect(() => {
        zoomNow.current = zoom;
    });
    const zoomAround = (x: number) => {
        const box = scroller.current!;
        const from = zoomNow.current;
        const beat = (box.scrollLeft + x - KEYS_WIDTH) / from;
        return (ratio: number) => {
            const now = zoomNow.current;
            const next = clamp(from * ratio, 8, WIDEST);
            if (next === now) return;
            flushSync(() => setZoom({ id: clip.id, zoom: next }));
            box.scrollLeft = beat * next - x + KEYS_WIDTH;
        };
    };
    usePinch(scroller, zoomAround);
    useWheel(scroller, {
        zoomAround,
        sideways: (target) => target.closest('[data-linjal]') !== null,
    });
    const showAll = () => {
        setZoom({ id: clip.id, zoom: clamp((room - KEYS_WIDTH - 24) / clip.src, 8, WIDEST) });
        scroller.current!.scrollLeft = 0;
    };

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
    }, [clip.id, ROW]);

    /** Verktøyene kan legge tonene et helt annet sted. Da følger ruta etter. */
    const follow = (notes: Note[]) => {
        const box = scroller.current;
        if (!box || notes.length === 0) return;
        const sorted = notes.map((n) => n.pitch).sort((a, b) => a - b);
        const top = (HIGH_PITCH - sorted[sorted.length >> 1]) * ROW - box.clientHeight / 2;
        if (Math.abs(top - box.scrollTop) > box.clientHeight / 4)
            box.scrollTo({ top, behavior: 'smooth' });
    };

    const save = (next: Note[], tag = '') =>
        edit((p) => mapClip(p, clip.id, (c) => ({ ...c, notes: next })), tag);

    const remove = (ids: string[]) => {
        save(clip.notes.filter((n) => !ids.includes(n.id)));
        setPicked([]);
    };

    const patch = (change: (n: Note) => Note, tag = '') =>
        save(
            clip.notes.map((n) => (picked.length === 0 || picked.includes(n.id) ? change(n) : n)),
            tag
        );
    const straighten = () =>
        patch((n) => ({ ...n, at: Math.min(snapTo(n.at, grid), clip.src - grid) }));
    const louder = (by: number) =>
        patch((n) => ({ ...n, vel: clamp(n.vel + by, 0.05, 1) }), 'styrke');
    /** Legger tonene inn igjen et stykke senere i klippet. */
    const insert = (all: Note[], shift: number) => {
        const fresh = all
            .map((n) => ({ ...n, id: newId(), at: n.at + shift }))
            .filter((n) => n.at < clip.src - 0.01);
        if (fresh.length === 0) return;
        save([...clip.notes, ...fresh]);
        setPicked(fresh.map((n) => n.id));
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
    const stretch = (by: number) => {
        patch((n) => ({ ...n, at: n.at * by, len: n.len * by }));
        if (picked.length > 0) return;
        edit((p) =>
            mapClip(p, clip.id, (c) => ({
                ...c,
                src: Math.max(1, c.src * by),
                len: c.len === c.src ? Math.max(1, c.src * by) : c.len,
            }))
        );
    };
    const backwards = () => {
        const all = picked.length ? clip.notes.filter((n) => picked.includes(n.id)) : clip.notes;
        const from = picked.length ? Math.min(...all.map((n) => n.at)) : 0;
        const to = picked.length ? Math.max(...all.map((n) => n.at + n.len)) : clip.src;
        patch((n) => ({ ...n, at: Math.max(0, from + to - n.at - n.len) }));
    };

    const onKey = (e: KeyboardEvent) => {
        if (get().focus !== 'panel' || get().menu || document.querySelector('dialog[open]')) return;
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
        const mine = clip.notes.filter((n) => picked.includes(n.id));
        const some = mine.length > 0;
        const up = { ArrowUp: 1, ArrowDown: -1 }[e.key];
        const side = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        let run: (() => void) | undefined;
        if (e.altKey) return;
        if (e.ctrlKey || e.metaKey) {
            if (e.shiftKey) return;
            const first = Math.min(...mine.map((n) => n.at));
            const last = Math.max(...mine.map((n) => n.at + n.len));
            run = up
                ? () => louder(up * 0.05)
                : {
                      KeyA: () => setPicked(clip.notes.map((n) => n.id)),
                      KeyU: straighten,
                      KeyC: some ? () => (copied = mine) : undefined,
                      KeyX: some
                          ? () => {
                                copied = mine;
                                remove(picked);
                            }
                          : undefined,
                      KeyV: copied.length ? () => insert(copied, grid) : undefined,
                      KeyD: some
                          ? () => insert(mine, Math.max(grid, snapTo(last - first, grid)))
                          : undefined,
                      Digit1: () => setGridId(String(Math.max(0.125, grid / 2))),
                      Digit2: () => setGridId(String(Math.min(1, grid * 2))),
                      Digit3: () => setGridId(gridId === TRIPLET ? '0.5' : TRIPLET),
                  }[e.code];
        } else if (some && up) {
            const step = e.shiftKey ? 12 : 1;
            run = () =>
                patch(
                    (n) => ({ ...n, pitch: clamp(n.pitch + up * step, LOW_PITCH, HIGH_PITCH) }),
                    'piltast'
                );
        } else if (some && side) {
            const by = side * grid;
            run = () =>
                patch(
                    (n) =>
                        e.shiftKey
                            ? { ...n, len: clamp(n.len + by, grid / 2, clip.src - n.at) }
                            : { ...n, at: clamp(n.at + by, 0, clip.src - 0.05) },
                    'pilside'
                );
        } else if (some && (e.key === 'Delete' || e.key === 'Backspace')) {
            run = () => remove(picked);
        } else if (some && e.key === 'Escape') run = () => setPicked([]);
        else if (e.code === 'KeyK' && !get().keys) run = () => setOnlyKey(!onlyKey);
        if (!run) return;
        e.preventDefault();
        e.stopPropagation();
        run();
    };
    const latestKey = useRef(onKey);
    useEffect(() => {
        latestKey.current = onKey;
    });
    useEffect(() => {
        const listener = (e: KeyboardEvent) => latestKey.current(e);
        // Før snarveiene til hele Studio, så Delete tar tonene og ikke klippet.
        window.addEventListener('keydown', listener, true);
        return () => window.removeEventListener('keydown', listener, true);
    }, []);

    const listen = (pitch: number) => {
        touch(track, pitch);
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
        if (event.button !== 0) return;
        const finger = isFinger(event);
        if (finger || event.shiftKey || !draw) {
            let ids: string[] = [];
            hold(event, {
                start: () => setPicked([]),
                // Med finger: trykk gir en tone, sveip ruller, og hold inne og dra merker flere.
                tap: () => draw && create(x, y),
                move: (dx, dy) => {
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
                end: () => setFrame(null),
            });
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

    const addAt = (event: MouseEvent<HTMLDivElement>) => {
        if (draw || wasFinger()) return;
        const box = event.currentTarget.getBoundingClientRect();
        create(event.clientX - box.left, event.clientY - box.top);
    };
    const create = (x: number, y: number) => {
        const pitch = fit(HIGH_PITCH - Math.floor(y / ROW));
        const at = Math.floor(x / zoom / grid + 1e-6) * grid;
        if (at >= clip.src - 1e-6) return;
        const fresh = chordOn(pitch).map((p) => ({
            id: newId(),
            at,
            len: Math.min(Math.max(grid, lastLength.current), clip.src - at),
            pitch: p,
            vel: 0.8,
        }));
        fresh.forEach((n) => listen(n.pitch));
        save([...clip.notes, ...fresh]);
        setPicked(fresh.map((n) => n.id));
    };

    const grab = (event: PointerEvent, note: Note, stretch: boolean) => {
        event.stopPropagation();
        if (event.button !== 0) return;
        // Toner som ikke er valgt, skal ikke stå i veien når fingeren ruller.
        if (isFinger(event) && !picked.includes(note.id)) {
            const choose = () => {
                setPicked([note.id]);
                listen(note.pitch);
            };
            return hold(event, { tap: choose, move: () => undefined });
        }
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

    /** Dra stolpene under tonene for å endre styrken. */
    const setStrength = (event: PointerEvent<HTMLDivElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const paint = (e: { clientX: number; clientY: number }) => {
            const at = (e.clientX - box.left) / zoom;
            const high = clamp(1 - (e.clientY - box.top) / STRENGTH, 0, 1);
            // Nederst følger tonen farten på synthen. Høyere opp går pulsen fortere.
            const step = Math.round(high * PULSE_RATES.length) - 1;
            const change = pulses
                ? { pulse: step < 0 ? undefined : step }
                : chances
                  ? { chance: high > 0.94 ? undefined : Math.max(0.05, high) }
                  : { vel: Math.max(0.05, high) };
            const near = clip.notes
                .map((n) => Math.abs(n.at - at))
                .reduce((a, b) => Math.min(a, b), Infinity);
            if (near > 0.3) return;
            edit(
                (p) =>
                    mapClip(p, clip.id, (c) => ({
                        ...c,
                        notes: c.notes.map((n) =>
                            Math.abs(Math.abs(n.at - at) - near) < 1e-6 &&
                            (picked.length === 0 || picked.includes(n.id))
                                ? { ...n, ...change }
                                : n
                        ),
                    })),
                'stolpe'
            );
        };
        paint(event);
        drag(event, (_, __, e) => paint(e));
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

    /** Flytter de valgte tonene ett trinn, og hopper over toner utenfor tonearten. */
    const shift = (by: number) => {
        const [first] = clip.notes.filter((n) => picked.includes(n.id));
        if (!first) return;
        const move = (pitch: number) => {
            let p = pitch + by;
            while (onlyKey && Math.abs(by) === 1 && !inScale(key, p)) p += by;
            return clamp(p, LOW_PITCH, HIGH_PITCH);
        };
        patch((n) => ({ ...n, pitch: move(n.pitch) }), 'trinn');
        listen(move(first.pitch));
    };
    const again = () => {
        const mine = clip.notes.filter((n) => picked.includes(n.id));
        const first = Math.min(...mine.map((n) => n.at));
        const last = Math.max(...mine.map((n) => n.at + n.len));
        insert(mine, Math.max(grid, snapTo(last - first, grid)));
    };
    /** Det som ligger på piltaster og Delete på pc, for de valgte tonene. */
    const picks = (
        <>
            <SmallButton onClick={() => remove(picked)}>
                <Trash2 className="size-4" /> Slett
            </SmallButton>
            <IconButton label="Opp ett trinn" onClick={() => shift(1)}>
                <ArrowUp className="size-5" />
            </IconButton>
            <IconButton label="Ned ett trinn" onClick={() => shift(-1)}>
                <ArrowDown className="size-5" />
            </IconButton>
            <SmallButton onClick={again}>
                <Copy className="size-4" /> Kopi
            </SmallButton>
            <SmallButton onClick={() => setPicked([])} on>
                <Check className="size-4" /> Ferdig
            </SmallButton>
            <SmallButton onClick={() => shift(12)}>Oktav opp</SmallButton>
            <SmallButton onClick={() => shift(-12)}>Oktav ned</SmallButton>
            <SmallButton onClick={() => louder(0.1)}>Sterkere</SmallButton>
            <SmallButton onClick={() => louder(-0.1)}>Svakere</SmallButton>
        </>
    );

    return (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center gap-2 overflow-x-auto px-3 py-1.5">
                {compact && picked.length > 0 && picks}
                {!(compact && picked.length > 0) && (
                    <>
                        <SmallButton
                            on={draw}
                            onClick={() => set({ draw: !draw })}
                            title="Trykk i rutene for å lage toner. Shift og dra for å merke flere (B)"
                        >
                            Tegn
                        </SmallButton>
                        <SmallButton
                            on={chord}
                            onClick={() => setChord(!chord)}
                            title="Sett inn hele akkorder"
                        >
                            Akkord
                        </SmallButton>
                        <SmallButton
                            on={tools}
                            onClick={() => setTools(!tools)}
                            title="Lag nye toner, eller gjør om på dem du har"
                        >
                            <Wand2 className="size-4" /> Verktøy
                        </SmallButton>
                        <SmallButton
                            on={onlyKey}
                            onClick={() => setOnlyKey(!onlyKey)}
                            title="Bare toner som passer i tonearten"
                        >
                            Bare {key.name}
                        </SmallButton>
                        <Picker
                            label="Rutenett"
                            value={gridId}
                            onChange={setGridId}
                            options={GRIDS}
                        />
                        <SmallButton
                            onClick={straighten}
                            title="Flytt tonene til nærmeste rute (Ctrl + U)"
                        >
                            Rett opp
                        </SmallButton>
                        <SmallButton
                            onClick={double}
                            title="Dobbelt så langt mønster, med det samme en gang til"
                        >
                            Doble
                        </SmallButton>
                        <SmallButton onClick={() => stretch(0.5)} title="Dobbelt så fort">
                            Raskere
                        </SmallButton>
                        <SmallButton onClick={() => stretch(2)} title="Halvt så fort">
                            Saktere
                        </SmallButton>
                        <SmallButton onClick={backwards} title="Spill tonene baklengs">
                            Baklengs
                        </SmallButton>
                        <SmallButton
                            onClick={showAll}
                            title="Se hele klippet. Dra i taktlinja for å zoome."
                        >
                            Se alt
                        </SmallButton>
                        <span
                            className={`text-under whitespace-nowrap text-dempet ${compact || picked.length > 0 ? '' : 'max-[1700px]:hidden'}`}
                        >
                            {picked.length > 0
                                ? `${picked.length} valgt`
                                : compact
                                  ? 'Trykk for en tone. Hold inne og dra for å merke flere.'
                                  : draw
                                    ? 'Trykk for en tone. Shift og dra for å merke flere.'
                                    : 'Dra for å merke toner. Dobbeltklikk for en ny.'}
                        </span>
                    </>
                )}
            </div>
            {tools && (
                <ToolStrip
                    clip={clip}
                    keyId={keyId}
                    drums={false}
                    picked={picked}
                    onMade={follow}
                    onClose={() => setTools(false)}
                />
            )}
            <div
                ref={scroller}
                onPointerDownCapture={(e) => dragSurface(e, scroller.current!)}
                className="relative min-h-0 flex-1 overflow-auto overscroll-contain border-t border-linje"
            >
                <div
                    className="sticky top-0 z-30 flex border-b border-linje bg-band"
                    style={{ width: KEYS_WIDTH + width + 40, height: RULER }}
                >
                    <span
                        className="sticky left-0 z-10 shrink-0 border-r border-linje bg-band"
                        style={{ width: KEYS_WIDTH }}
                    />
                    <div
                        data-linjal
                        title="Dra ned for å zoome inn, opp for å zoome ut, og til siden for å bla. Dobbeltklikk viser alt."
                        onPointerDown={(e) =>
                            dragRuler(e, {
                                box: scroller.current!,
                                zoomAround,
                                onClick: () => undefined,
                            })
                        }
                        onDoubleClick={showAll}
                        className="relative shrink-0 cursor-zoom-in touch-none overflow-hidden select-none"
                        style={{ width }}
                    >
                        {Array.from(
                            { length: Math.ceil(clip.src / (zoom >= 40 * scale ? 1 : 4)) },
                            (_, i) => i * (zoom >= 40 * scale ? 1 : 4)
                        ).map((beat) => (
                            <span
                                key={beat}
                                className={`absolute inset-y-0 border-l pl-1 text-[max(var(--minst,13px),0.8125rem)] leading-snug tabular-nums ${beat % 4 === 0 ? 'border-slate-400 font-bold text-blekk' : 'border-linje text-dempet'}`}
                                style={{ left: beat * zoom }}
                            >
                                {beat % 4 === 0
                                    ? beat / 4 + 1
                                    : `${Math.floor(beat / 4) + 1}.${(beat % 4) + 1}`}
                            </span>
                        ))}
                    </div>
                </div>
                <div
                    className="flex"
                    style={{ width: KEYS_WIDTH + width + 40, height: ROWS * ROW }}
                >
                    <div
                        className="studio-tangenter sticky left-0 z-20 shrink-0 bg-side"
                        style={{ width: KEYS_WIDTH }}
                    >
                        {rows.map(({ pitch, name, inside, tonic }) => (
                            <button
                                key={pitch}
                                type="button"
                                tabIndex={-1}
                                onPointerDown={() => listen(pitch)}
                                className={`block w-full border-r border-b border-linje pr-2 text-right text-[max(var(--minst,13px),0.8125rem)] leading-none ${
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
                        data-hold
                        onPointerDown={place}
                        onDoubleClick={addAt}
                        className="relative shrink-0 cursor-crosshair border-r-2 border-blekk"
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
                                    'linear-gradient(to right, var(--color-takt) 1px, transparent 1px), linear-gradient(to right, var(--color-rute) 1px, transparent 1px)',
                                backgroundSize: `${4 * zoom}px 100%, ${Math.max(grid, 8 / zoom) * zoom}px 100%`,
                            }}
                        />
                        {notes.map((note) => (
                            <div
                                key={note.id}
                                data-tone={note.pitch}
                                onPointerDown={(e) => grab(e, note, false)}
                                onDoubleClick={(e) => {
                                    e.stopPropagation();
                                    if (!wasFinger()) remove([note.id]);
                                }}
                                onContextMenu={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    if (!wasFinger()) remove([note.id]);
                                }}
                                className={`absolute cursor-grab rounded border border-blekk ${TRACK_COLORS[track.color]} ${
                                    picked.includes(note.id)
                                        ? 'z-10 touch-none outline-2 outline-aksent'
                                        : ''
                                }`}
                                style={{
                                    left: note.at * zoom,
                                    top: (HIGH_PITCH - note.pitch) * ROW,
                                    opacity:
                                        note.chance === undefined ? 1 : 0.35 + 0.6 * note.chance,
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
                                    className={`absolute top-0 h-full cursor-ew-resize touch-none ${
                                        !compact
                                            ? 'right-0 w-2'
                                            : picked.includes(note.id)
                                              ? '-right-6 w-6 rounded-r-lg bg-aksent'
                                              : 'hidden'
                                    }`}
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
                            className="pointer-events-none absolute inset-y-0 left-0 w-0.5 bg-korall will-change-transform"
                        />
                    </div>
                </div>
                <div
                    // Når verktøyene er åpne, trenger tonene plassen.
                    className={`sticky bottom-0 z-30 border-t-2 border-linje bg-side ${tools ? 'hidden' : 'flex'}`}
                    style={{ width: KEYS_WIDTH + width + 40, height: STRENGTH }}
                >
                    <div
                        className="sticky left-0 z-10 flex shrink-0 flex-col bg-side px-1 pt-1 text-[max(var(--minst,13px),0.8125rem)] font-bold text-dempet"
                        style={{ width: KEYS_WIDTH }}
                    >
                        {LANES.filter(({ id }) => synth || id !== 'puls').map(
                            ({ id, name, title }) => (
                                <button
                                    key={id}
                                    type="button"
                                    title={title}
                                    aria-pressed={lane === id}
                                    onClick={() => setLane(id)}
                                    className={`focus-ring rounded px-1 text-left leading-5 ${lane === id ? 'bg-blekk text-white' : ''}`}
                                >
                                    {name}
                                </button>
                            )
                        )}
                    </div>
                    <div
                        data-styrke
                        onPointerDown={setStrength}
                        className="relative shrink-0 cursor-ns-resize touch-none border-r-2 border-blekk bg-band"
                        style={{ width }}
                    >
                        {pulses &&
                            notes.map((note) => (
                                <span
                                    key={note.id}
                                    className={`pointer-events-none absolute overflow-hidden border-t-4 pl-0.5 text-[max(var(--minst,13px),0.8125rem)] leading-4 font-bold whitespace-nowrap ${note.pulse === undefined ? 'border-linje text-dempet' : 'border-aksent text-blekk'}`}
                                    style={{
                                        left: note.at * zoom,
                                        width: Math.max(6, note.len * zoom - 2),
                                        top:
                                            (1 - ((note.pulse ?? -1) + 1) / PULSE_RATES.length) *
                                            (STRENGTH - 22),
                                    }}
                                >
                                    {note.pulse === undefined
                                        ? ''
                                        : PULSE_NAMES[note.pulse]
                                              .replace('1/', '')
                                              .replace(' triol', 't')}
                                </span>
                            ))}
                        {!pulses &&
                            notes.map((note) => (
                                <span
                                    key={note.id}
                                    className={`pointer-events-none absolute bottom-0 w-1.5 rounded-t ${picked.includes(note.id) ? 'bg-aksent' : 'bg-blekk'}`}
                                    style={{
                                        left: note.at * zoom,
                                        height:
                                            (chances ? (note.chance ?? 1) : note.vel) *
                                            (STRENGTH - 6),
                                    }}
                                />
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
