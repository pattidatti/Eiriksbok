import { useRef, useState, type DragEvent, type PointerEvent } from 'react';
import { Plus } from 'lucide-react';
import { addAudioFile, addLoop, addTrack, emptyClip, putClip, seek } from './actions';
import { ClipView } from './ClipView';
import { CurveLane } from './CurveLane';
import { drag, usePlayhead } from './hooks';
import { LOOPS } from './loops';
import {
    BEATS_PER_BAR,
    barFloor,
    clipEnd,
    projectEnd,
    snapTo,
    type Clip,
    type Project,
    type Track,
} from './model';
import { edit, set, useStudio } from './store';
import { TrackHeader } from './TrackHeader';

const HEAD = 224;
const LANE = 56;
const RULER = 40;

interface Moving {
    clip: Clip;
    trackId: string;
}

/** Hvor tett klippene fester seg. Nærbilde gir finere steg. */
const gridFor = (zoom: number) => (zoom >= 48 ? 0.25 : zoom >= 28 ? 0.5 : 1);

export function Timeline({ project }: { project: Project }) {
    const { zoom, trackId, clipId, showCurves } = useStudio();
    const scroller = useRef<HTMLDivElement>(null);
    const line = useRef<HTMLDivElement>(null);
    const [moving, setMoving] = useState<Moving | null>(null);
    const [over, setOver] = useState<string | null>(null);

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

    const beatAt = (event: { clientX: number }) => {
        const box = scroller.current!;
        return (event.clientX - box.getBoundingClientRect().left - HEAD + box.scrollLeft) / zoom;
    };

    const moveClip = (event: PointerEvent, track: Track, clip: Clip) => {
        event.stopPropagation();
        set({ trackId: track.id, clipId: clip.id });
        const from = project.tracks.indexOf(track);
        let latest: Moving | null = null;
        drag(
            event,
            (dx, dy) => {
                const target = project.tracks[from + Math.round(dy / LANE)];
                const to = target?.kind === track.kind ? target : track;
                const at = Math.max(0, snapTo(clip.at + dx / zoom, grid));
                latest = { clip: { ...clip, at }, trackId: to.id };
                setMoving(latest);
            },
            () => {
                setMoving(null);
                if (latest) putClip(latest.trackId, latest.clip);
            }
        );
    };

    const stretchClip = (event: PointerEvent, track: Track, clip: Clip) => {
        event.stopPropagation();
        set({ trackId: track.id, clipId: clip.id });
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

    const drop = (event: DragEvent, id?: string) => {
        event.preventDefault();
        setOver(null);
        const at = Math.max(0, barFloor(beatAt(event)));
        const loop = LOOPS.find((l) => l.id === event.dataTransfer.getData('text/plain'));
        const file = event.dataTransfer.files[0];
        if (loop) addLoop(loop, event.dataTransfer.getData('text/rekke'), { trackId: id, at });
        else if (file) void addAudioFile(file, { trackId: id, at });
    };
    const dropZone = (key: string, id?: string) => ({
        onDragOver: (e: DragEvent) => {
            e.preventDefault();
            setOver(key);
        },
        onDragLeave: () => setOver(null),
        onDrop: (e: DragEvent) => drop(e, id),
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
            className="relative min-h-0 flex-1 overflow-auto overscroll-contain bg-side"
        >
            <div className="relative" style={{ width: HEAD + width, minHeight: '100%' }}>
                <div className="sticky top-0 z-30 flex" style={{ height: RULER }}>
                    <div
                        className="sticky left-0 z-10 flex items-center border-r border-b border-linje bg-side px-3 text-under font-bold text-dempet"
                        style={{ width: HEAD }}
                    >
                        Spor
                    </div>
                    <div
                        className="relative border-b border-linje bg-band select-none"
                        style={{ width }}
                    >
                        <div
                            title="Dra for å velge hva som skal gå i ring. Trykk for å skru av og på."
                            onPointerDown={paintLoop}
                            className="absolute inset-x-0 top-0 h-4 cursor-ew-resize touch-none"
                        >
                            <div
                                className={`absolute top-0.5 h-3 rounded-full ${loop.on ? 'bg-aksent' : 'bg-linje'}`}
                                style={{
                                    left: loop.from * zoom,
                                    width: (loop.to - loop.from) * zoom,
                                }}
                            />
                        </div>
                        <div
                            data-linjal
                            onPointerDown={pickPlace}
                            className="absolute inset-x-0 top-4 bottom-0 cursor-pointer touch-none"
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
                            onPointerDown={(e) => {
                                set({ trackId: track.id, clipId: null });
                                const at = snapTo(Math.max(0, beatAt(e)), grid);
                                if (e.button === 0) seek(at);
                            }}
                            onDoubleClick={(e) => emptyClip(track.id, beatAt(e))}
                            {...dropZone(track.id, track.id)}
                            className={`relative border-b border-linje ${over === track.id ? 'bg-valgt' : track.id === trackId ? 'bg-band' : ''}`}
                            style={{ width, ...lines }}
                        >
                            {(moving
                                ? track.clips.filter(({ id }) => id !== moving.clip.id)
                                : track.clips
                            )
                                .concat(moving?.trackId === track.id ? [moving.clip] : [])
                                .map((clip) => (
                                    <div
                                        key={clip.id}
                                        data-klipp={clip.name}
                                        onPointerDown={(e) => moveClip(e, track, clip)}
                                        onDoubleClick={(e) => {
                                            e.stopPropagation();
                                            set({ panel: 'rediger' });
                                        }}
                                        className={`absolute top-1 bottom-1 cursor-grab touch-none rounded-lg ${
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
                                            data-hale
                                            title="Dra for å gjøre klippet kortere eller lengre"
                                            onPointerDown={(e) => stretchClip(e, track, clip)}
                                            className="absolute top-0 right-0 h-full w-2.5 cursor-ew-resize touch-none rounded-r-lg bg-blekk/20 hover:bg-blekk/50"
                                        />
                                    </div>
                                ))}
                            {showCurves && (
                                <CurveLane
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
                    <div className="sticky left-0 flex items-center gap-2 px-3 py-3">
                        <span className="mr-1 inline-flex items-center gap-1 text-under font-bold text-blekk">
                            <Plus className="size-4" /> Nytt spor:
                        </span>
                        {(
                            [
                                ['drums', 'band', 'Trommer'],
                                ['synth', 'piano', 'Instrument'],
                                ['audio', '', 'Mikrofon'],
                            ] as const
                        ).map(([kind, sound, name]) => (
                            <button
                                key={kind}
                                type="button"
                                onClick={() => addTrack(kind, sound)}
                                className="pressable focus-ring h-9 rounded-full bg-pille px-4 text-under font-bold text-blekk hover:bg-valgt"
                            >
                                {name}
                            </button>
                        ))}
                        {project.tracks.length === 0 && (
                            <span className="ml-3 text-under text-dempet">
                                Eller dra en løkke eller en lydfil hit.
                            </span>
                        )}
                    </div>
                </div>

                <div
                    className="pointer-events-none absolute top-4 bottom-0 z-10 overflow-hidden"
                    style={{ left: HEAD, width }}
                >
                    <div ref={line} className="h-full w-0.5 bg-korall" />
                </div>
            </div>
        </div>
    );
}
