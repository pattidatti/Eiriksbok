import { useEffect, useRef, useState, type DragEvent, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { emptyClip, moveSelection, putClip, scenesToTimeline, seek, selectClip } from './actions';
import { ClipView } from './ClipView';
import { CurveLane } from './CurveLane';
import { dropItem } from './dnd';
import { drag, usePlayhead } from './hooks';
import { clipMenu, emptyMenu } from './menus';
import {
    BEATS_PER_BAR,
    barFloor,
    clipEnd,
    cutClip,
    findClip,
    newId,
    projectEnd,
    snapTo,
    type Clip,
    type Project,
    type Track,
} from './model';
import { useLayoutKind } from './screen';
import { edit, get, set, showPanel, useStudio } from './store';
import { NewTrack } from './SessionView';
import { grab, usePinch } from './touch';
import { TrackHeader } from './TrackHeader';

interface Moving {
    clip: Clip;
    trackId: string;
    copy?: boolean;
}

/** Hvor tett klippene fester seg. Nærbilde gir finere steg. */
const gridFor = (zoom: number) => (zoom >= 48 ? 0.25 : zoom >= 28 ? 0.5 : 1);

export function Timeline({ project }: { project: Project }) {
    const zoom = useStudio((s) => s.zoom);
    const trackId = useStudio((s) => s.trackId);
    const clipId = useStudio((s) => s.clipId);
    const showCurves = useStudio((s) => s.showCurves);
    const curveOf = useStudio((s) => s.curveOf);
    const range = useStudio((s) => s.range);
    const layout = useLayoutKind();
    const compact = layout !== 'bred';
    const HEAD = compact ? 112 : 224;
    const LANE = compact ? 68 : 56;
    const RULER = compact ? 52 : 40;
    const LOOP = compact ? 24 : 16;
    const scroller = useRef<HTMLDivElement>(null);
    const line = useRef<HTMLDivElement>(null);
    const [moving, setMoving] = useState<Moving | null>(null);
    const [over, setOver] = useState<string | null>(null);
    const [slide, setSlide] = useState(0);

    const bars = Math.max(32, Math.ceil(projectEnd(project) / BEATS_PER_BAR) + 8);
    const width = bars * BEATS_PER_BAR * zoom;
    const barWidth = BEATS_PER_BAR * zoom;
    const grid = gridFor(zoom);
    const everyBar = zoom >= 11 ? 1 : 4;

    usePlayhead((beat, on) => {
        const x = Math.max(0, beat) * zoom;
        if (line.current) line.current.style.transform = `translateX(${x}px)`;
        const box = scroller.current;
        if (!on || !box) return;
        // Bla til neste side når streken når kanten.
        const room = box.clientWidth - HEAD;
        if (x > box.scrollLeft + room - 24 || x < box.scrollLeft)
            box.scrollLeft = Math.max(0, x - 60);
    });

    // Et klipp som er satt inn utenfor skjermen, blar vi fram til.
    useEffect(() => {
        const box = scroller.current;
        const found = findClip(get().project, clipId);
        if (!box || !found || found.scene !== null) return;
        const x = found.clip.at * get().zoom;
        const room = box.clientWidth - HEAD;
        const end = x + Math.min(room / 2, found.clip.len * get().zoom);
        if (end > box.scrollLeft + room || x + 20 < box.scrollLeft) {
            box.scrollTo({ left: Math.max(0, x - room / 3), behavior: 'smooth' });
        }
    }, [clipId, HEAD]);

    /** Zoom som holder stedet `x` punkter fra venstre kant i ro. */
    const zoomAround = (x: number) => {
        const box = scroller.current!;
        const from = get().zoom;
        const beat = (box.scrollLeft + x - HEAD) / from;
        return (ratio: number) => {
            const next = Math.min(120, Math.max(4, from * ratio));
            flushSync(() => set({ zoom: next }));
            box.scrollLeft = beat * next - x + HEAD;
        };
    };
    usePinch(scroller, zoomAround);

    const beatAt = (event: { clientX: number }) => {
        const box = scroller.current!;
        return (event.clientX - box.getBoundingClientRect().left - HEAD + box.scrollLeft) / zoom;
    };

    const moveClip = (event: PointerEvent, track: Track, clip: Clip) => {
        event.stopPropagation();
        if (event.button !== 0) return;
        if (event.shiftKey) return extend(track, clipEnd(clip), clip.at);
        const marked = get().range;
        const many =
            marked?.tracks.includes(track.id) &&
            marked.from <= clip.at + 1e-6 &&
            marked.to >= clipEnd(clip) - 1e-6 &&
            (marked.tracks.length > 1 || marked.to - marked.from > clip.len + 1e-6);
        if (many) {
            let by = 0;
            grab(event, {
                move: (dx, _, e) => {
                    by = Math.max(-marked!.from, snapTo(dx / zoom, e.altKey ? 0.01 : grid));
                    setSlide(by);
                },
                end: (moved) => {
                    setSlide(0);
                    if (moved) moveSelection(by);
                    else selectClip(track, clip, null);
                },
            });
            return;
        }
        const chosen = clip.id === clipId;
        const from = project.tracks.indexOf(track);
        let latest: Moving | null = null;
        let copy = false;
        grab(event, {
            start: () => selectClip(track, clip, null),
            tap: () => chosen && showPanel('klipp'),
            move: (dx, dy, e) => {
                const target = project.tracks[from + Math.round(dy / LANE)];
                const to = target?.kind === track.kind ? target : track;
                const at = Math.max(0, snapTo(clip.at + dx / zoom, e.altKey ? 0.01 : grid));
                copy = e.ctrlKey || e.metaKey;
                latest = { clip: { ...clip, at }, trackId: to.id, copy };
                setMoving(latest);
            },
            end: () => {
                setMoving(null);
                if (!latest) return;
                putClip(latest.trackId, copy ? { ...latest.clip, id: newId() } : latest.clip);
            },
        });
    };

    /** Shift og klikk: området vokser hit, over alle sporene imellom. */
    const extend = (track: Track, at: number, other = at) => {
        const now = get().range;
        const anchor = project.tracks.findIndex(({ id }) => id === (now?.tracks[0] ?? trackId));
        const here = project.tracks.indexOf(track);
        const [a, b] = [Math.min(anchor, here), Math.max(anchor, here)];
        const start = now ?? { from: get().cursor, to: get().cursor };
        set({
            clipId: null,
            range: {
                from: Math.min(start.from, at, other),
                to: Math.max(start.to, at, other),
                tracks: project.tracks.slice(Math.max(0, a), b + 1).map(({ id }) => id),
            },
        });
    };

    /** Dra i tomt felt for å merke tid på ett eller flere spor. */
    const markRange = (event: PointerEvent, track: Track) => {
        if (event.button !== 0) return;
        const start = snapTo(Math.max(0, beatAt(event)), grid);
        if (event.shiftKey) return extend(track, start);
        const row = project.tracks.indexOf(track);
        const stand = () => set({ trackId: track.id, clipId: null, range: null, cursor: start });
        const mark = (dx: number, dy: number, e: globalThis.PointerEvent) => {
            const end = Math.max(0, snapTo(start + dx / zoom, e.altKey ? 0.01 : grid));
            const goal = Math.min(
                project.tracks.length - 1,
                Math.max(0, row + Math.round(dy / LANE))
            );
            const tracks = project.tracks
                .slice(Math.min(row, goal), Math.max(row, goal) + 1)
                .map(({ id }) => id);
            const [from, to] = [Math.min(start, end), Math.max(start, end)];
            set({ range: to > from ? { from, to, tracks } : null, cursor: from });
        };
        grab(event, { start: stand, move: mark });
    };

    /** Høyre kant gjør klippet lengre eller kortere. Venstre kant tar bort starten. */
    const trimClip = (event: PointerEvent, track: Track, clip: Clip) => {
        event.stopPropagation();
        selectClip(track, clip, null);
        let latest: Clip | null = null;
        drag(
            event,
            (dx) => {
                const at = snapTo(clip.at + dx / zoom, grid);
                const from = Math.min(clipEnd(clip) - grid, Math.max(clip.at, at));
                const { bpm } = project;
                latest = { ...cutClip(clip, from, clipEnd(clip), bpm), id: clip.id };
                setMoving({ clip: latest, trackId: track.id });
            },
            () => {
                setMoving(null);
                if (latest) putClip(track.id, latest);
            }
        );
    };

    const stretchClip = (event: PointerEvent, track: Track, clip: Clip) => {
        event.stopPropagation();
        selectClip(track, clip, null);
        let latest: Clip | null = null;
        drag(
            event,
            (dx) => {
                const end = snapTo(clipEnd(clip) + dx / zoom, grid);
                latest = { ...clip, len: Math.max(grid, end - clip.at) };
                setMoving({ clip: latest, trackId: track.id });
            },
            () => {
                setMoving(null);
                if (latest) putClip(track.id, latest);
            }
        );
    };

    const dropZone = (key: string, id?: string) => ({
        onDragOver: (e: DragEvent) => {
            e.preventDefault();
            setOver(key);
        },
        onDragLeave: () => setOver(null),
        onDrop: (e: DragEvent) => {
            setOver(null);
            dropItem(e, { trackId: id, at: Math.max(0, barFloor(beatAt(e))) });
        },
    });

    const paintLoop = (event: PointerEvent) => {
        const start = Math.max(0, Math.floor(beatAt(event)));
        drag(
            event,
            (dx) => {
                const end = Math.max(0, snapTo(start + dx / zoom, 1));
                const [from, to] = [Math.min(start, end), Math.max(start, end)];
                if (to > from) edit((p) => ({ ...p, loop: { on: true, from, to } }), 'lokke');
            },
            (moved) => {
                if (!moved) edit((p) => ({ ...p, loop: { ...p.loop, on: !p.loop.on } }));
            }
        );
    };
    const pickPlace = (event: PointerEvent) => {
        const go = (e: { clientX: number }) => seek(snapTo(Math.max(0, beatAt(e)), grid));
        go(event);
        drag(event, (_, __, e) => go(e));
    };

    const lines = {
        backgroundImage: `linear-gradient(to right, var(--color-linje) 1px, transparent 1px)${zoom >= 16 ? ', linear-gradient(to right, var(--color-pille) 1px, transparent 1px)' : ''}`,
        backgroundSize: `${barWidth * everyBar}px 100%, ${zoom}px 100%`,
    };
    const { loop } = project;

    return (
        <div
            ref={scroller}
            data-tidslinje
            onWheel={(e) => {
                if (!e.ctrlKey) return;
                // Zoom rundt pekeren, så det eleven ser på, blir stående.
                const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
                zoomAround(x)(e.deltaY < 0 ? 1.2 : 1 / 1.2);
            }}
            className="relative min-h-0 flex-1 overflow-auto overscroll-contain bg-side"
        >
            <div className="relative" style={{ width: HEAD + width, minHeight: '100%' }}>
                <div className="sticky top-0 z-30 flex" style={{ height: RULER }}>
                    <div
                        className={`sticky left-0 z-10 flex shrink-0 items-center border-r border-b border-linje bg-side text-under font-bold text-dempet ${compact ? 'justify-around' : 'px-3'}`}
                        style={{ width: HEAD }}
                    >
                        {compact
                            ? [
                                  { name: 'Mindre', by: 1 / 1.5, Icon: ZoomOut },
                                  { name: 'Større', by: 1.5, Icon: ZoomIn },
                              ].map(({ name, by, Icon }) => (
                                  <button
                                      key={name}
                                      type="button"
                                      aria-label={name}
                                      onClick={() => zoomAround(HEAD)(by)}
                                      className="pressable focus-ring grid size-11 place-items-center rounded-full text-blekk"
                                  >
                                      <Icon className="size-5" />
                                  </button>
                              ))
                            : 'Spor'}
                    </div>
                    <div
                        className="relative border-b border-linje bg-band select-none"
                        style={{ width }}
                    >
                        <div
                            title="Dra for å velge hva som skal gå i ring. Trykk for å skru av og på."
                            onPointerDown={paintLoop}
                            className="absolute inset-x-0 top-0 cursor-ew-resize touch-none"
                            style={{ height: LOOP }}
                        >
                            <div
                                className={`absolute top-0.5 bottom-0.5 rounded-full ${loop.on ? 'bg-aksent' : 'bg-linje'}`}
                                style={{
                                    left: loop.from * zoom,
                                    width: (loop.to - loop.from) * zoom,
                                }}
                            />
                        </div>
                        <div
                            data-linjal
                            onPointerDown={pickPlace}
                            className="absolute inset-x-0 bottom-0 cursor-pointer touch-none"
                            style={{ top: LOOP }}
                        >
                            {Array.from({ length: Math.ceil(bars / everyBar) }, (_, i) => (
                                <span
                                    key={i}
                                    className="absolute text-sm font-bold text-dempet tabular-nums"
                                    style={{ left: i * everyBar * barWidth + 4 }}
                                >
                                    {i * everyBar + 1}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {project.tracks.map((track) => (
                    <div key={track.id} className="flex" style={{ height: LANE }}>
                        <div
                            className="sticky left-0 z-20 shrink-0 border-r border-linje"
                            style={{ width: HEAD }}
                        >
                            <TrackHeader track={track} selected={track.id === trackId} />
                        </div>
                        <div
                            data-spor={track.name}
                            data-hold
                            onPointerDown={(e) => {
                                markRange(e, track);
                            }}
                            onContextMenu={(e) =>
                                emptyMenu(e, track, snapTo(Math.max(0, beatAt(e)), grid))
                            }
                            onDoubleClick={(e) => emptyClip(track.id, beatAt(e))}
                            {...dropZone(track.id, track.id)}
                            className={`relative border-b border-linje ${over === track.id ? 'bg-valgt' : track.id === trackId ? 'bg-band' : ''}`}
                            style={{ width, ...lines }}
                        >
                            {(moving
                                ? track.clips.filter(
                                      ({ id }) => moving.copy || id !== moving.clip.id
                                  )
                                : track.clips
                            )
                                .concat(moving?.trackId === track.id ? [moving.clip] : [])
                                .map((clip) => (
                                    <div
                                        key={
                                            clip === moving?.clip && moving.copy ? 'kopi' : clip.id
                                        }
                                        data-klipp={clip.name}
                                        data-hold
                                        onPointerDown={(e) => moveClip(e, track, clip)}
                                        onDoubleClick={(e) => {
                                            e.stopPropagation();
                                            showPanel('klipp');
                                        }}
                                        onContextMenu={(e) => clipMenu(e, track, clip, null)}
                                        className={`absolute top-1 bottom-1 cursor-grab rounded-lg ${
                                            clip.id === clipId
                                                ? 'z-10 outline-3 outline-aksent'
                                                : ''
                                        } ${track.mute ? 'opacity-40' : ''}`}
                                        style={{ left: clip.at * zoom, width: clip.len * zoom - 1 }}
                                    >
                                        <ClipView
                                            clip={clip}
                                            track={track}
                                            zoom={zoom}
                                            bpm={project.bpm}
                                            height={LANE - 8}
                                        />
                                        <span
                                            title="Dra for å ta bort starten"
                                            onPointerDown={(e) => trimClip(e, track, clip)}
                                            className={`absolute top-0 h-full cursor-ew-resize touch-none rounded-l-lg ${compact ? `-left-5 w-6 bg-aksent ${clip.id === clipId ? '' : 'hidden'}` : 'left-0 w-1.5 hover:bg-blekk/50'}`}
                                        />
                                        <span
                                            data-hale
                                            title="Dra for å gjøre klippet kortere eller lengre"
                                            onPointerDown={(e) => stretchClip(e, track, clip)}
                                            className={`absolute top-0 h-full cursor-ew-resize touch-none rounded-r-lg ${compact ? `-right-5 w-6 bg-aksent ${clip.id === clipId ? '' : 'hidden'}` : 'right-0 w-2.5 bg-blekk/20 hover:bg-blekk/50'}`}
                                        />
                                    </div>
                                ))}
                            {range?.tracks.includes(track.id) && (
                                <div
                                    data-omrade
                                    className="pointer-events-none absolute inset-y-0 border-x border-aksent bg-aksent/20"
                                    style={{
                                        left: (range.from + slide) * zoom,
                                        width: (range.to - range.from) * zoom,
                                    }}
                                />
                            )}
                            {showCurves && (
                                <CurveLane
                                    id={curveOf[track.id] ?? 'volum'}
                                    track={track}
                                    zoom={zoom}
                                    width={width}
                                    height={LANE - 1}
                                />
                            )}
                        </div>
                    </div>
                ))}

                <div
                    {...dropZone('nytt')}
                    className={`flex min-h-24 items-start ${over === 'nytt' ? 'bg-valgt' : ''}`}
                >
                    <div className="sticky left-0 flex max-w-[100vw] flex-wrap items-center gap-2 px-3 py-3">
                        <NewTrack />
                        {projectEnd(project) === 0 &&
                            project.tracks.some((t) => t.slots.some(Boolean)) && (
                                <button
                                    type="button"
                                    onClick={scenesToTimeline}
                                    className="pressable focus-ring inline-flex h-11 items-center rounded-full bg-blekk px-5 text-under font-bold text-white"
                                >
                                    Lag låt av scenene
                                </button>
                            )}
                        {project.tracks.length === 0 && (
                            <span className="ml-3 text-under text-dempet">
                                {compact
                                    ? 'Eller hent noe fra biblioteket.'
                                    : 'Eller dra noe fra biblioteket hit.'}
                            </span>
                        )}
                    </div>
                </div>

                <div
                    className="pointer-events-none absolute z-10 overflow-hidden"
                    style={{
                        top: LOOP,
                        left: HEAD,
                        width,
                        height: RULER - LOOP + project.tracks.length * LANE,
                    }}
                >
                    <div ref={line} className="h-full w-0.5 bg-korall" />
                </div>
            </div>
        </div>
    );
}
