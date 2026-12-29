import { useEffect, useRef, useState, type DragEvent, type PointerEvent } from 'react';
import { ArrowRightToLine, CornerDownLeft, Mic, Play, Plus, Spline, Square } from 'lucide-react';
import {
    addScene,
    addTrack,
    emptyClip,
    launchClip,
    launchScene,
    putSlot,
    recordSlot,
    stopAll,
    selectClip,
    stopTrack,
} from './actions';
import { dropItem } from './dnd';
import { Blink } from './Blink';
import { heardBeat, isRunning, liveTracks } from './engine';
import { GOALS, rowNow } from './follow';
import { clipMenu, emptyMenu, newTrackMenu, renameScene, sceneMenu, trackMenu } from './menus';
import { Channel, Glow, MainChannel } from './Mixer';
import { newId, setSlot, TRACK_COLORS, type Clip, type Project, type Track } from './model';
import { onPulse } from './pulse';
import { Resizer } from './Resizer';
import { useLayoutKind } from './screen';
import { resetPart, resizePart, useSizes } from './size';
import { themeOf, useTheme } from './theme';
import { edit, set, showPanel, useStudio } from './store';
import { grab, isFinger, pressing, wasFinger } from './touch';

/** Hvilke klipp som går og hvilke som venter. Ser etter noen ganger i sekundet. */
function useLive() {
    const read = () => {
        const now: Record<string, string | null> = {};
        const next: Record<string, string | null> = {};
        liveTracks().forEach((entry, id) => {
            if (entry.now) now[id] = entry.now.clipId;
            if (entry.next) next[id] = entry.next.clipId;
        });
        return { now, next, row: rowNow(), running: isRunning() };
    };
    const [state, setState] = useState(read);
    const seen = useRef('');
    useEffect(() => {
        return onPulse(() => {
            const fresh = read();
            const mark = JSON.stringify(fresh);
            if (mark === seen.current) return;
            seen.current = mark;
            setState(fresh);
        });
    }, []);
    return state;
}

export function SessionView({ project }: { project: Project }) {
    const trackId = useStudio((s) => s.trackId);
    const scene = useStudio((s) => s.scene);
    const clipId = useStudio((s) => s.clipId);
    const panel = useStudio((s) => s.panel);
    const mixer = useStudio((s) => s.mixer);
    const browser = useStudio((s) => s.browser);
    const recording = useStudio((s) => s.slotRecording);
    const live = useLive();
    const [over, setOver] = useState<string | null>(null);
    const [moving, setMoving] = useState<{ key: string; x: number; y: number } | null>(null);
    const layout = useLayoutKind();
    const compact = layout !== 'bred';
    const { column: wide, scale } = useSizes();
    const dark = useTheme((s) => themeOf(s).dark);
    const small = compact || panel !== null;
    // Med et felt åpent på Fold trenger klippene plassen selv.
    const covered = layout === 'fold' && (panel !== null || browser);
    const mixerOn = mixer && layout !== 'liggende' && !covered;
    // Fingre trenger høyere rader enn en mus.
    const [column, scenes, line] = (
        !compact
            ? [wide, project.follows?.some(Boolean) ? 158 : 132, 34]
            : [
                  layout === 'mobil' ? 118 : 126,
                  layout === 'mobil' ? 98 : 126,
                  layout === 'mobil' ? 46 : 48,
              ]
    ).map((size) => size * scale);
    // Knappene for nytt spor blir til ett pluss når de ellers ville havnet under scenene.
    const tight = compact ? project.tracks.length > 0 : project.tracks.length > 6;
    const top = compact ? 'h-11' : 'h-8';

    const dropZone = (key: string, target: { trackId?: string; scene?: number }) => ({
        onDragOver: (e: DragEvent) => {
            e.preventDefault();
            setOver(key);
        },
        onDragLeave: () => setOver(null),
        onDrop: (e: DragEvent) => {
            setOver(null);
            dropItem(e, target);
        },
    });

    /** Dra et klipp til en annen rute. Med Ctrl blir det en kopi. */
    const moveSlot = (event: PointerEvent, track: Track, clip: Clip, from: number) => {
        // Avspillingsknappen i klippet skal ikke åpne det.
        const chosen = clip.id === clipId && !(event.target as Element).closest('button');
        const start = `${track.id}/${from}`;
        let goal: { id: string; scene: number } | null = null;
        grab(event, {
            start: () => selectClip(track, clip, from),
            tap: () => chosen && showPanel('klipp'),
            move: (x, y, e) => {
                setMoving({ key: start, x, y });
                const cell = document
                    .elementsFromPoint(e.clientX, e.clientY)
                    .map((el) => el.closest<HTMLElement>('[data-rute]'))
                    .find((el) => el && el.dataset.rute !== start);
                const [id, row] = cell?.dataset.rute?.split('/') ?? [];
                const target = project.tracks.find((t) => t.id === id);
                goal = target?.kind === track.kind ? { id, scene: Number(row) } : null;
                setOver(goal ? `${id}/${row}` : null);
            },
            end: () => {
                setMoving(null);
                setOver(null);
                if (!goal) return;
                const { id, scene: row } = goal;
                const copy = (event.nativeEvent as globalThis.PointerEvent).ctrlKey;
                if (copy) return putSlot(id, row, { ...clip, id: newId() });
                edit((p) => ({
                    ...p,
                    tracks: p.tracks
                        .map((t) => (t.id === track.id ? setSlot(t, from, null) : t))
                        .map((t) => (t.id === id ? setSlot(t, row, clip) : t)),
                }));
                set({ trackId: id, scene: row, clipId: clip.id });
            },
        });
    };

    /** Åpner klossene som passer i denne ruta. Lydspor får opptakene i biblioteket. */
    const fill = (track: Track, row: number) => {
        set({ trackId: track.id, scene: row, clipId: null });
        if (track.kind !== 'audio') return showPanel('klosser');
        set({ aim: { trackId: track.id, scene: row }, browser: true, shelf: 'mine' });
    };

    const rowWaits = (row: number) =>
        project.tracks.some((t) => t.slots[row] && live.next[t.id] === t.slots[row].id) &&
        project.tracks.every((t) => !live.next[t.id] || live.next[t.id] === t.slots[row]?.id);

    const cell = (track: Track, row: number) => {
        const key = `${track.id}/${row}`;
        const clip = track.slots[row];
        const here = track.id === trackId && row === scene;
        const taping = recording?.trackId === track.id && recording.scene === row;
        const waits = clip ? live.next[track.id] === clip.id : false;
        const plays = clip ? live.now[track.id] === clip.id && live.running : false;
        const lifted = moving?.key === key;
        const start = pressing(() => launchClip(track.id, row));
        const stand = () => set({ trackId: track.id, scene: row, clipId: null });
        return (
            <div
                key={key}
                data-rute={key}
                {...dropZone(key, { trackId: track.id, scene: row })}
                onContextMenu={(e) =>
                    clip ? clipMenu(e, track, clip, row) : emptyMenu(e, track, undefined, row)
                }
                className={`group relative border-b border-linje p-0.5 ${over === key ? 'bg-himmel' : ''}`}
                style={{ height: line }}
            >
                {plays && dark && !clip?.off && (
                    <Glow trackId={track.id} color={TRACK_COLORS[track.color]} />
                )}
                {clip ? (
                    <div
                        data-klipp={clip.name}
                        data-hold
                        onPointerDown={(e) => moveSlot(e, track, clip, row)}
                        onDoubleClick={() => showPanel('klipp')}
                        className={`relative flex h-full cursor-grab items-center overflow-hidden rounded-md ${TRACK_COLORS[track.color]} ${
                            clipId === clip.id ? 'outline-3 outline-aksent' : ''
                        } ${clip.off ? 'opacity-40' : ''} ${lifted ? 'pointer-events-none z-40 opacity-80 shadow-lg' : ''}`}
                        style={
                            lifted
                                ? { transform: `translate(${moving.x}px, ${moving.y}px)` }
                                : undefined
                        }
                    >
                        <button
                            type="button"
                            aria-label={`Start ${clip.name || 'klippet'}`}
                            title="Start på neste takt (Enter)"
                            {...start}
                            onPointerDown={(e) => {
                                // Et langt trykk her skal fortsatt kunne løfte klippet.
                                if (!isFinger(e)) e.stopPropagation();
                                start.onPointerDown(e);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') launchClip(track.id, row);
                            }}
                            className={`focus-ring grid h-full shrink-0 place-items-center text-blekk ${compact ? 'w-10' : 'w-7'} hover:bg-blekk/15`}
                        >
                            {taping ? (
                                <span className="size-3 animate-pulse rounded-full bg-rose-600" />
                            ) : (
                                <Play
                                    className={`size-4 ${plays || waits ? 'fill-emerald-700 text-emerald-700' : 'fill-current'}`}
                                />
                            )}
                        </button>
                        <span className="min-w-0 flex-1 truncate pr-1 text-sm font-bold text-blekk">
                            {clip.name || 'Klipp'}
                        </span>
                        {clip.follow && (
                            <CornerDownLeft
                                aria-label="Går videre av seg selv"
                                className="mr-1 size-3.5 shrink-0 text-blekk"
                            />
                        )}
                        {clip.curves && (
                            <Spline
                                aria-label="Har bevegelser"
                                className="mr-1 size-3.5 shrink-0 text-blekk"
                            />
                        )}
                        {plays && <Progress trackId={track.id} length={clip.src} />}
                        {waits && <Blink className="inset-0 rounded-md bg-side/55" />}
                    </div>
                ) : (
                    <div
                        {...pressing(stand)}
                        onDoubleClick={() => emptyClip(track.id)}
                        className={`flex h-full items-center rounded-md ${compact ? '' : 'px-1.5'} ${here ? 'outline-2 outline-aksent' : ''}`}
                    >
                        {taping ? (
                            <button
                                type="button"
                                onClick={() => void recordSlot(track.id, row)}
                                className="focus-ring flex h-full w-full animate-pulse items-center gap-1.5 rounded-md bg-rose-600 px-2 text-sm font-bold text-white"
                            >
                                <Square className="size-3 fill-current" /> Ferdig
                            </button>
                        ) : (
                            <button
                                type="button"
                                tabIndex={-1}
                                aria-label={`Spill inn på ${track.name} her`}
                                title="Spill inn her. Trykk en gang til når du er ferdig."
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={() => void recordSlot(track.id, row)}
                                className={`pressable grid place-items-center rounded-full hover:bg-rose-100 ${compact ? 'size-11' : 'size-6'} ${here ? '' : 'pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100'}`}
                            >
                                <span
                                    className={`rounded-full bg-rose-600 ${compact ? 'size-4' : 'size-3'}`}
                                />
                            </button>
                        )}
                        {!taping && (compact ? here : track.kind !== 'audio') && (
                            <button
                                type="button"
                                tabIndex={-1}
                                aria-label={`Finn noe til ${track.name} her`}
                                title="Finn en kloss (K)"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={() => fill(track, row)}
                                className={`pressable ml-auto grid place-items-center rounded-full text-blekk ${compact ? 'size-11' : `size-6 ${here ? '' : 'pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100'}`}`}
                            >
                                <span
                                    className={`grid place-items-center rounded-full bg-pille ${compact ? 'size-8' : 'size-6'}`}
                                >
                                    <Plus className={compact ? 'size-5' : 'size-4'} />
                                </span>
                            </button>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="min-h-0 flex-1 overflow-auto overscroll-contain bg-side" data-rutenett>
            <div className="flex min-h-full w-max min-w-full">
                {project.tracks.map((track) => {
                    const on = track.id === trackId;
                    const stopping = live.next[track.id] === null;
                    const busy = Boolean(live.now[track.id]) && live.running;
                    return (
                        <div
                            key={track.id}
                            data-spor={track.name}
                            className={`relative flex shrink-0 flex-col border-r border-linje ${on ? 'bg-band' : ''} ${track.mute ? 'opacity-60' : ''}`}
                            style={{ width: column }}
                        >
                            {!compact && (
                                <Resizer
                                    upright
                                    title="Dra for å gjøre sporene bredere"
                                    size={() => column}
                                    onResize={(size) => resizePart('column', size)}
                                    onReset={() => resetPart('column')}
                                    className="-right-0.75"
                                />
                            )}
                            <button
                                type="button"
                                onClick={() => {
                                    if (wasFinger() && on && !clipId) showPanel('enheter');
                                    else if (compact) set({ trackId: track.id, clipId: null });
                                    else
                                        set({
                                            trackId: track.id,
                                            clipId: track.slots[scene]?.id ?? null,
                                        });
                                }}
                                onDoubleClick={() => showPanel('enheter')}
                                onContextMenu={(e) => trackMenu(e, track)}
                                {...dropZone(track.id, { trackId: track.id })}
                                title="Dobbeltklikk for lyd og effekter"
                                className={`focus-ring sticky top-0 z-20 ${top} shrink-0 truncate px-2 text-left text-under font-bold text-blekk ${TRACK_COLORS[track.color]} ${on ? 'shadow-[inset_0_-4px_0_var(--color-blekk)]' : ''} ${over === track.id ? 'brightness-90' : ''}`}
                            >
                                {track.name}
                            </button>
                            {project.scenes.map((_, row) => cell(track, row))}
                            <button
                                type="button"
                                onClick={() => stopTrack(track.id)}
                                aria-label={`Stopp ${track.name}`}
                                title="Stopp klippet på dette sporet"
                                className={`focus-ring relative grid ${compact ? 'h-10' : 'h-7'} shrink-0 place-items-center hover:bg-valgt ${busy ? 'text-blekk' : 'text-slate-400'}`}
                            >
                                <Square className="size-3.5 fill-current" />
                                {stopping && <Blink className="inset-0 bg-aksent/30" />}
                            </button>
                            <span className="flex-1" />
                            {mixerOn && (
                                <div
                                    className={`sticky bottom-0 z-20 border-t-2 border-linje ${on ? 'bg-valgt' : 'bg-band'}`}
                                >
                                    <Channel track={track} small={small} />
                                </div>
                            )}
                        </div>
                    );
                })}

                <div
                    {...dropZone('nytt', {})}
                    className={`flex flex-1 flex-col items-start gap-2 pt-10 ${tight ? 'min-w-14 px-1.5' : 'min-w-44 px-3'} ${over === 'nytt' ? 'bg-valgt' : ''}`}
                >
                    {tight ? (
                        <button
                            type="button"
                            aria-label="Nytt spor"
                            title="Nytt spor"
                            onClick={newTrackMenu}
                            className="pressable focus-ring grid size-11 place-items-center rounded-full bg-pille text-blekk hover:bg-valgt"
                        >
                            <Plus className="size-5" />
                        </button>
                    ) : (
                        <NewTrack />
                    )}
                    {!tight && project.tracks.length < 3 && (
                        <p className="max-w-64 text-under text-dempet">
                            Dra en beat eller en lyd hit fra biblioteket, så får du et nytt spor.
                        </p>
                    )}
                </div>

                <div
                    className="sticky right-0 z-30 flex shrink-0 flex-col border-l-2 border-linje bg-side"
                    style={{ width: scenes }}
                >
                    <div
                        className={`sticky top-0 z-20 flex ${top} shrink-0 items-center justify-between studio-topp pr-1 pl-3 text-under font-bold`}
                    >
                        Scener
                        <button
                            type="button"
                            onClick={() => addScene()}
                            aria-label="Ny scene"
                            title="Ny scene (Ctrl + I)"
                            className={`focus-ring grid place-items-center rounded-full hover:bg-white/20 ${compact ? 'size-10' : 'size-7'}`}
                        >
                            <Plus className="size-4" />
                        </button>
                    </div>
                    {project.scenes.map((name, row) => (
                        <div
                            key={row}
                            onContextMenu={(e) => sceneMenu(e, row)}
                            onDoubleClick={() => renameScene(row)}
                            className={`flex shrink-0 items-center border-b border-linje ${row === scene ? 'bg-valgt' : ''}`}
                            style={{ height: line }}
                        >
                            <button
                                type="button"
                                aria-label={`Start scenen ${name || row + 1}`}
                                title="Start alle klippene i scenen (Shift + Enter)"
                                {...pressing(() => {
                                    launchScene(row);
                                    if (compact) set({ scene: row });
                                })}
                                onKeyDown={(e) => e.key === 'Enter' && launchScene(row)}
                                className="focus-ring relative flex h-full min-w-0 flex-1 items-center gap-1.5 px-2 text-left text-under font-bold text-blekk hover:bg-pille"
                            >
                                <Play
                                    className={`size-4 shrink-0 ${live.running && live.row === row ? 'fill-emerald-700 text-emerald-700' : 'fill-current'}`}
                                />
                                <span className="truncate">{name || row + 1}</span>
                                {rowWaits(row) && <Blink className="inset-0 bg-aksent/25" />}
                            </button>
                            {project.follows?.[row] && (
                                <button
                                    type="button"
                                    title={`Etter ${project.follows[row].bars} takter: ${GOALS.find((g) => g.id === project.follows![row]!.to)?.row}`}
                                    aria-label="Hva skjer etterpå?"
                                    onClick={() => set({ sheet: { id: 'etter', scene: row } })}
                                    className="focus-ring mr-1 flex h-6 shrink-0 items-center rounded-full bg-pille px-1.5 text-[max(var(--minst,13px),0.8125rem)] font-bold text-blekk tabular-nums hover:bg-valgt pointer-coarse:h-9"
                                >
                                    {project.follows[row].bars}
                                    <CornerDownLeft className="size-3.5" />
                                </button>
                            )}
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={stopAll}
                        className={`focus-ring flex shrink-0 items-center gap-2 px-2.5 text-[max(var(--minst,13px),0.8125rem)] font-bold text-blekk hover:bg-pille ${compact ? 'h-10' : 'h-7'}`}
                    >
                        <Square className="size-3.5 shrink-0 fill-current" />{' '}
                        {layout === 'mobil' ? 'Stopp' : 'Stopp alle'}
                    </button>
                    <button
                        type="button"
                        onClick={() => set({ sheet: { id: 'form' } })}
                        title="Bygg en hel låt av radene"
                        className={`focus-ring flex shrink-0 items-center gap-1.5 px-2.5 text-[max(var(--minst,13px),0.8125rem)] font-bold text-aksent hover:bg-pille ${compact ? 'h-10' : 'h-7'}`}
                    >
                        <ArrowRightToLine className="size-4 shrink-0" /> Lag låt
                    </button>
                    <span className="flex-1" />
                    {mixerOn && (
                        <div className="sticky bottom-0 z-20 border-t-2 border-linje bg-pille">
                            <MainChannel project={project} small={small} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

/** En tynn strek som viser hvor i mønsteret klippet er. */
function Progress({ trackId, length }: { trackId: string; length: number }) {
    const bar = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        return onPulse(() => {
            const start = liveTracks().get(trackId)?.now?.start ?? 0;
            const at = Math.max(0, heardBeat() - start) % length;
            // Hundredeler holder: klippet er bare drøyt hundre punkter bredt.
            const size = (at / length).toFixed(2);
            if (bar.current) bar.current.style.transform = `scaleX(${size})`;
        });
    }, [trackId, length]);
    return (
        <span
            ref={bar}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1 origin-left bg-blekk"
        />
    );
}

export function NewTrack() {
    const style =
        'pressable focus-ring inline-flex h-9 items-center gap-1.5 pointer-coarse:h-11 rounded-full bg-pille px-3.5 text-under font-bold text-blekk hover:bg-valgt';
    return (
        <>
            <button type="button" className={style} onClick={() => addTrack('drums', 'band')}>
                <Plus className="size-4" /> Trommer
            </button>
            <button type="button" className={style} onClick={() => addTrack('synth', 'piano')}>
                <Plus className="size-4" /> Instrument
            </button>
            <button type="button" className={style} onClick={() => addTrack('audio', '')}>
                <Mic className="size-4" /> Mikrofon
            </button>
        </>
    );
}
