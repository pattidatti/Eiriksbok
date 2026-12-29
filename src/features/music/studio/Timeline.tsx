import {
    useEffect,
    useRef,
    useState,
    type DragEvent,
    type PointerEvent,
    type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { ArrowRightToLine, LocateFixed, ScanSearch, ZoomIn, ZoomOut } from 'lucide-react';
import { emptyClip, moveSelection, putClip, seek, selectClip } from './actions';
import { ClipView } from './ClipView';
import { CurveLane } from './CurveLane';
import { dropItem } from './dnd';
import { heardBeat } from './engine';
import { drag, usePlayhead } from './hooks';
import { energyAt } from './arrange';
import { markMenu, rulerMenu, clipMenu, emptyMenu } from './menus';
import {
    BEATS_PER_BAR,
    barFloor,
    clamp,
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
import { Overview } from './Overview';
import { Resizer } from './Resizer';
import { useLayoutKind } from './screen';
import { resetPart, resizePart, useSizes } from './size';
import { edit, get, set, showPanel, useStudio } from './store';
import { NewTrack } from './SessionView';
import { grab, usePinch } from './touch';
import { TrackHeader } from './TrackHeader';
import { dragRuler, dragSurface, useWheel } from './view';

interface Moving {
    clip: Clip;
    trackId: string;
    copy?: boolean;
}

export const MIN_ZOOM = 2;
export const MAX_ZOOM = 160;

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
    const { scale, head, lane } = useSizes();
    const HEAD = Math.round((compact ? 112 : head) * scale);
    // På mobil trenger knappene i spornavnet plassen, så der blir sporene aldri lavere.
    const LANE = Math.round((compact ? Math.max(68, lane) : lane) * scale);
    const { marks = [] } = project;
    const inGrid = project.tracks.some((t) => t.slots.some(Boolean));
    const MARK = marks.length > 0 ? Math.round((compact ? 30 : 24) * scale) : 0;
    const RULER = Math.round((compact ? 52 : 40) * scale) + MARK;
    const LOOP = Math.round((compact ? 24 : 16) * scale);
    const playing = useStudio((s) => s.mode !== 'stopp');
    const follow = useStudio((s) => s.follow);
    /** Stedet tidslinja blar til av seg selv. Alt annet er eleven som blar. */
    const own = useRef(-1);
    const scroller = useRef<HTMLDivElement>(null);
    const line = useRef<HTMLDivElement>(null);
    const [moving, setMoving] = useState<Moving | null>(null);
    const [over, setOver] = useState<string | null>(null);
    const [slide, setSlide] = useState(0);

    const bars = Math.max(32, Math.ceil(projectEnd(project) / BEATS_PER_BAR) + 8);
    const width = bars * BEATS_PER_BAR * zoom;
    const barWidth = BEATS_PER_BAR * zoom;
    const grid = gridFor(zoom);
    const everyBar = zoom >= 11 * scale ? 1 : zoom >= 3.4 * scale ? 4 : 8;

    usePlayhead((beat, on) => {
        const x = Math.max(0, beat) * zoom;
        if (line.current) line.current.style.transform = `translateX(${x}px)`;
        const box = scroller.current;
        if (!on || !box || !get().follow) return;
        // Bla til neste side når streken når kanten.
        const room = box.clientWidth - HEAD;
        if (x > box.scrollLeft + room - 24 || x < box.scrollLeft) {
            box.scrollLeft = Math.max(0, x - 60);
            own.current = box.scrollLeft;
        }
    });
    /** Blar eleven bort fra streken mens låta går, skal tidslinja bli der eleven er. */
    const scrolled = () => {
        const box = scroller.current;
        if (!box || !get().follow || get().mode === 'stopp') return;
        if (Math.abs(box.scrollLeft - own.current) < 2) return;
        const x = heardBeat() * get().zoom - box.scrollLeft;
        if (x < 0 || x > box.clientWidth - HEAD) set({ follow: false });
    };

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

    const setZoom = (wanted: number, left: (zoom: number) => number) => {
        const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, wanted));
        flushSync(() => set({ zoom: next }));
        scroller.current!.scrollLeft = left(next);
    };
    /** Zoom som holder stedet `x` punkter fra venstre kant i ro. */
    const zoomAround = (x: number) => {
        const box = scroller.current!;
        const from = get().zoom;
        const beat = (box.scrollLeft + x - HEAD) / from;
        return (ratio: number) => setZoom(from * ratio, (next) => beat * next - x + HEAD);
    };
    usePinch(scroller, zoomAround);
    useWheel(scroller, {
        zoomAround,
        onHeight: (ratio) => resizePart('lane', LANE * ratio),
        sideways: (target) => {
            const box = scroller.current!;
            return (
                target.closest('[data-linjal]') !== null || box.scrollHeight <= box.clientHeight + 1
            );
        },
    });
    const showAll = () => {
        const room = scroller.current!.clientWidth - HEAD - 24;
        setZoom(room / Math.max(16, projectEnd(project)), () => 0);
    };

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
        const { from: a, to: b, on } = project.loop;
        const beat = beatAt(event);
        const near = 7 / zoom;
        const side = Math.abs(beat - a) < near ? -1 : Math.abs(beat - b) < near ? 1 : 0;
        if (on && (side !== 0 || (beat > a && beat < b))) {
            // Ta i kantene for å strekke ringen, eller midt i for å flytte den.
            drag(
                event,
                (dx) => {
                    const by = snapTo(dx / zoom, 1);
                    const shift = Math.max(-a, by);
                    const from = side === 1 ? a : side === -1 ? clamp(a + by, 0, b - 1) : a + shift;
                    const to = side === -1 ? b : side === 1 ? Math.max(a + 1, b + by) : b + shift;
                    edit((p) => ({ ...p, loop: { on: true, from, to } }), 'lokke');
                },
                (moved) => {
                    if (!moved) edit((p) => ({ ...p, loop: { ...p.loop, on: false } }));
                }
            );
            return;
        }
        const start = Math.max(0, Math.floor(beat));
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
    const onRuler = (event: PointerEvent) => {
        const at = snapTo(Math.max(0, beatAt(event)), grid);
        dragRuler(event, { box: scroller.current!, zoomAround, onClick: () => seek(at) });
    };

    const lines = {
        backgroundImage: `linear-gradient(to right, var(--color-takt) 1px, transparent 1px)${zoom >= 16 ? ', linear-gradient(to right, var(--color-rute) 1px, transparent 1px)' : ''}`,
        backgroundSize: `${barWidth * everyBar}px 100%, ${zoom}px 100%`,
    };
    const { loop } = project;

    return (
        <div className="relative flex min-h-0 flex-1 flex-col">
            <Overview
                project={project}
                box={scroller}
                beats={bars * BEATS_PER_BAR}
                zoom={zoom}
                head={HEAD}
                zoomAround={zoomAround}
                setZoom={(next, left) => setZoom(next, () => left)}
            />
            {projectEnd(project) === 0 && (
                <div
                    className="pointer-events-none absolute right-0 bottom-0 z-20 flex flex-col items-center justify-center gap-3 p-4 text-center"
                    style={{ left: HEAD, top: RULER }}
                >
                    <p className="max-w-sm rounded-flate bg-side/90 px-3 py-1 text-kort text-blekk">
                        {inGrid
                            ? 'Her blir låta til. Radene i rutenettet blir vers og refreng.'
                            : compact
                              ? 'Tomt her ennå. Hent en beat i biblioteket.'
                              : 'Tomt her ennå. Dra en beat hit fra biblioteket.'}
                    </p>
                    {inGrid && (
                        <button
                            type="button"
                            onClick={() => set({ sheet: { id: 'form' } })}
                            className="pressable focus-ring pointer-events-auto inline-flex h-11 items-center gap-2 rounded-full bg-blekk px-5 text-under font-bold text-white"
                        >
                            <ArrowRightToLine className="size-5" /> Lag låt av scenene
                        </button>
                    )}
                </div>
            )}
            {playing && !follow && (
                <button
                    type="button"
                    onClick={() => set({ follow: true })}
                    title="La tidslinja bla med streken igjen"
                    className="pressable focus-ring absolute right-5 bottom-5 z-40 flex h-9 items-center gap-1.5 rounded-full bg-korall px-4 text-under font-bold text-blekk shadow-lg pointer-coarse:h-11"
                >
                    <LocateFixed className="size-4" /> Følg låta
                </button>
            )}
            <div
                ref={scroller}
                data-tidslinje
                onScroll={scrolled}
                onPointerDownCapture={(e) => dragSurface(e, scroller.current!)}
                className="studio-rull relative min-h-0 flex-1 overflow-auto overscroll-contain bg-side"
            >
                <div className="relative" style={{ width: HEAD + width, minHeight: '100%' }}>
                    <div className="sticky top-0 z-30 flex" style={{ height: RULER }}>
                        <div
                            className={`sticky left-0 z-10 flex shrink-0 items-center border-r border-b border-linje bg-side text-under font-bold text-dempet ${compact ? 'justify-around' : 'gap-0.5 pr-2 pl-3'}`}
                            style={{ width: HEAD }}
                        >
                            {!compact && (
                                <>
                                    <span className="flex-1">Spor</span>
                                    <ViewButton
                                        name="Zoom ut (-)"
                                        onClick={() => zoomAround(HEAD)(1 / 1.5)}
                                    >
                                        <ZoomOut className="size-4.5" />
                                    </ViewButton>
                                    <ViewButton
                                        name="Zoom inn (+)"
                                        onClick={() => zoomAround(HEAD)(1.5)}
                                    >
                                        <ZoomIn className="size-4.5" />
                                    </ViewButton>
                                    <ViewButton name="Se hele låta (W)" onClick={showAll}>
                                        <ScanSearch className="size-4.5" />
                                    </ViewButton>
                                    <Resizer
                                        upright
                                        title="Dra for å gjøre feltet bredere"
                                        size={() => HEAD}
                                        onResize={(size) => resizePart('head', size)}
                                        onReset={() => resetPart('head')}
                                        className="-right-0.5"
                                    />
                                </>
                            )}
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
                                : null}
                        </div>
                        <div
                            className="relative border-b border-linje bg-band select-none"
                            style={{ width }}
                        >
                            {marks.map(({ at, name }, i) => {
                                const to =
                                    marks[i + 1]?.at ?? Math.max(at + 4, projectEnd(project));
                                return (
                                    <button
                                        key={i}
                                        type="button"
                                        data-merke={name}
                                        title="Trykk for å gå hit. Høyreklikk for flere valg."
                                        onClick={() => seek(at)}
                                        onContextMenu={(e) => markMenu(e, i, at, to)}
                                        className="focus-ring absolute top-0 overflow-hidden rounded-md bg-side text-left text-[max(var(--minst,13px),0.8125rem)] font-bold text-blekk hover:brightness-95"
                                        style={{
                                            left: at * zoom,
                                            width: (to - at) * zoom - 2,
                                            height: MARK - 2,
                                        }}
                                    >
                                        <span
                                            className="absolute inset-0 bg-himmel"
                                            style={{
                                                opacity: 0.25 + 0.75 * energyAt(project, at, to),
                                            }}
                                        />
                                        <span className="relative truncate px-1.5">{name}</span>
                                    </button>
                                );
                            })}
                            <div
                                title="Dra for å velge hva som skal gå i ring. Dra i kantene for å endre den. Trykk for å skru av og på."
                                onPointerDown={paintLoop}
                                className="absolute inset-x-0 cursor-crosshair touch-none"
                                style={{ top: MARK, height: LOOP }}
                            >
                                <div
                                    className={`absolute top-0.5 bottom-0.5 rounded-full ${loop.on ? 'cursor-grab border-x-8 border-blekk bg-aksent' : 'bg-linje'}`}
                                    style={{
                                        left: loop.from * zoom,
                                        width: (loop.to - loop.from) * zoom,
                                    }}
                                />
                            </div>
                            <div
                                data-linjal
                                title="Dra ned for å zoome inn, opp for å zoome ut, og til siden for å bla. Trykk for å flytte streken."
                                onPointerDown={onRuler}
                                onDoubleClick={showAll}
                                className="absolute inset-x-0 bottom-0 cursor-zoom-in touch-none"
                                onContextMenu={(e) => rulerMenu(e, barFloor(beatAt(e)))}
                                style={{ top: MARK + LOOP }}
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
                                <TrackHeader
                                    track={track}
                                    selected={track.id === trackId}
                                    low={LANE < 50 * scale}
                                />
                                {!compact && (
                                    <Resizer
                                        title="Dra for å gjøre sporene høyere"
                                        size={() => LANE}
                                        onResize={(size) => resizePart('lane', size)}
                                        onReset={() => resetPart('lane')}
                                        className="-bottom-0.5"
                                    />
                                )}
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
                                                clip === moving?.clip && moving.copy
                                                    ? 'kopi'
                                                    : clip.id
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
                                            style={{
                                                left: clip.at * zoom,
                                                width: clip.len * zoom - 1,
                                            }}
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
                        </div>
                    </div>

                    <div
                        className="pointer-events-none absolute z-10 overflow-hidden"
                        style={{
                            top: MARK + LOOP,
                            left: HEAD,
                            width,
                            height: RULER - MARK - LOOP + project.tracks.length * LANE,
                        }}
                    >
                        <div ref={line} className="h-full w-0.5 bg-korall will-change-transform" />
                    </div>
                </div>
            </div>
        </div>
    );
}

interface ViewButtonProps {
    name: string;
    onClick: () => void;
    children: ReactNode;
}
const ViewButton = ({ name, onClick, children }: ViewButtonProps) => (
    <button
        type="button"
        aria-label={name}
        title={name}
        onClick={onClick}
        className="pressable focus-ring grid size-8 place-items-center rounded-full text-blekk hover:bg-pille"
    >
        {children}
    </button>
);
