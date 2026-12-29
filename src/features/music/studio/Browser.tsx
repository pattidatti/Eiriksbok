import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
    AudioLines,
    Drum,
    Guitar,
    Headphones,
    ListMusic,
    Mic,
    Music,
    Piano,
    Plus,
    Search,
    SlidersHorizontal,
    Trash2,
    Volume2,
} from 'lucide-react';
import { addAudioFile, emptyClip, trackOf } from './actions';
import { allBlocks, blockTrack, findAny, findBlock, STYLES } from './blocks/blocks';
import { progressionNames, setProgression } from './blocks/place';
import { newDevice, DEVICES, type Device } from './devices';
import { dragItem, loadItem, type Item } from './dnd';
import { audition, sampleSounds, stopAudition, tryOn } from './engine';
import {
    CHAINS,
    LOOPS,
    loopClip,
    loopTrack,
    LOOP_STYLES,
    type Loop,
    type LoopGroup,
} from './loops';
import { newTrack, type Clip, type Project, type Track } from './model';
import { SmallButton } from './parts';
import { useLayoutKind } from './screen';
import { deleteKit, findOwnKit, OWN, readyKit, useOwnKits, type OwnKit } from './kits';
import { Resizer } from './Resizer';
import { resetPart, resizePart, useSizes } from './size';
import { KITS, SOUND_GROUPS, INSTRUMENTS } from './sounds';
import { get, set, useStudio, type ShelfId } from './store';
import { RecordHere } from './TouchKeys';

const SHELVES: { id: ShelfId; name: string; Icon: typeof Drum }[] = [
    { id: 'beats', name: 'Beats', Icon: Drum },
    { id: 'bass', name: 'Bass', Icon: Guitar },
    { id: 'akkorder', name: 'Akkorder', Icon: ListMusic },
    { id: 'melodi', name: 'Melodi', Icon: Music },
    { id: 'lyder', name: 'Lyder', Icon: Piano },
    { id: 'sett', name: 'Trommer', Icon: AudioLines },
    { id: 'effekter', name: 'Effekter', Icon: SlidersHorizontal },
    { id: 'mine', name: 'Opptak', Icon: Mic },
];
const LOOP_SHELF: Partial<Record<ShelfId, LoopGroup>> = {
    beats: 'Trommer',
    bass: 'Bass',
    akkorder: 'Akkorder',
    melodi: 'Melodi',
};

interface Row extends Item {
    name: string;
    hint?: string;
    title?: string;
}
interface Group {
    name: string;
    rows: Row[];
}

const loopRows = (group: LoopGroup): Group[] => {
    const rows = (loops: readonly Loop[]) =>
        loops.map(({ id, name }): Row => ({ kind: 'loop', id, name }));
    const blocks = allBlocks().filter((b) => b.group === group);
    return [
        ...LOOP_STYLES[group].map((style) => ({
            name: style,
            rows: rows(LOOPS.filter((l) => l.group === group && l.style === style)),
        })),
        // Byggeklossene ligger etter de vanlige løkkene, stil for stil.
        ...[...STYLES.map(({ name }) => name), 'Overganger og pynt'].map((style) => ({
            name: `Klosser: ${style}`,
            rows: rows(blocks.filter((b) => b.style === style)),
        })),
    ].filter((entry) => entry.rows.length > 0);
};

const FIXED: Partial<Record<ShelfId, Group[]>> = {
    beats: loopRows('Trommer'),
    bass: loopRows('Bass'),
    akkorder: loopRows('Akkorder'),
    melodi: loopRows('Melodi'),
    lyder: SOUND_GROUPS.map((name) => ({
        name,
        rows: INSTRUMENTS.filter((i) => i.group === name).map((i) => ({
            kind: 'synth',
            id: i.id,
            name: i.name,
        })),
    })),
    sett: [{ name: 'Trommesett', rows: KITS.map(({ id, name }) => ({ kind: 'drums', id, name })) }],
    effekter: [
        {
            name: 'Ferdige kjeder',
            rows: CHAINS.map(({ id, name, text }) => ({ kind: 'chain', id, name, title: text })),
        },
        ...(['Lyd', 'Toner'] as const).map((group) => ({
            name: group === 'Lyd' ? 'Effekter' : 'Endrer tonene',
            rows: DEVICES.filter((d) => d.group === group).map(({ id, name, text }): Row => ({
                kind: 'device',
                id,
                name,
                title: text,
            })),
        })),
    ],
};

/** Hvert opptak én gang, også når det ligger flere steder i låta. */
function ownSounds(project: Project): Group[] {
    const seen = new Set<string>();
    const rows = project.tracks.flatMap((track) =>
        [...track.clips, ...track.slots].flatMap((clip): Row[] => {
            if (!clip?.audio || seen.has(clip.audio.id)) return [];
            seen.add(clip.audio.id);
            return [{ kind: 'clip', id: clip.id, name: clip.name || 'Opptak', hint: track.name }];
        })
    );
    return [{ name: 'I dette prosjektet', rows }];
}

function search(project: Project, words: string, kits: OwnKit[]): Group[] {
    const parts = words.toLowerCase().split(/\s+/).filter(Boolean);
    return SHELVES.map(({ id, name }) => ({
        name,
        rows: (id === 'sett' ? kitGroups(kits) : (FIXED[id] ?? ownSounds(project))).flatMap(
            (group) =>
                group.rows.filter((row) => {
                    const text =
                        `${row.name} ${row.title ?? ''} ${group.name} ${name}`.toLowerCase();
                    return parts.every((part) => text.includes(part));
                })
        ),
    })).filter((group) => group.rows.length > 0);
}

const isBeat = (clip: Clip | null) => clip !== null && !clip.off && clip.notes.length > 5;

/** Trommesett og lyder kan prøves rett på sporet mens låta går. Da høres bare én av dem. */
function trialFor(row: Row): { track: Track; part: Partial<Track> } | null {
    const { mode, trackId } = get();
    const track = trackOf(trackId);
    if (mode !== 'spiller' || track?.kind !== row.kind) return null;
    if (row.kind === 'synth') {
        return {
            track,
            part: { sound: row.id, synth: undefined, prisme: undefined, sample: undefined },
        };
    }
    const own = findOwnKit(row.id);
    return { track, part: { sound: own?.sound ?? row.id, pads: own?.pads } };
}

/** Effekter prøves på det valgte sporet når det har noe å spille, ellers på noen akkorder. */
function sampleFor(row: Row, project: Project, progression: string) {
    const clipOf = (id: string, bars = 2) =>
        loopClip(findAny(id), project.key, progression, 0, bars);
    if (row.kind === 'loop') {
        const loop = findAny(row.id);
        const block = findBlock(row.id);
        return {
            track: block ? blockTrack(block) : loopTrack(loop, 0),
            clip: clipOf(loop.id, loop.kind === 'drums' ? 2 : 4),
        };
    }
    if (row.kind === 'drums') {
        const own = findOwnKit(row.id);
        const sound = own?.sound ?? row.id;
        // Har eleven en beat fra før, prøves settet på den.
        const mine = trackOf(get().trackId);
        const beat = mine?.kind === 'drums' && [...mine.clips, ...mine.slots].find(isBeat);
        const base = beat ? mine : newTrack('drums', '', sound, 0);
        const clip = beat ? { ...beat, at: 0, len: Math.min(beat.src, 8) } : clipOf('b-pop', 1);
        return { track: { ...base, sound, pads: own?.pads }, clip };
    }
    if (row.kind === 'synth') {
        const sound = INSTRUMENTS.find((i) => i.id === row.id)!;
        const { group } = sound;
        const long = /Strykere|Stemme|Rare lyder|teppe/i.test(group);
        const low = group === 'Prisme: knurr' || group === 'Dubstep og neuro';
        const tune = /bass/i.test(group)
            ? 'ba-pop'
            : low
              ? 'dubstep.bass.5'
              : long
                ? 'ak-lang'
                : group === 'Prisme: akkorder'
                  ? 'pop.akkorder.0'
                  : 'me-krok';
        return { track: newTrack('synth', '', row.id, 0), clip: clipOf(tune, long ? 1 : 2) };
    }
    const devices: Device[] =
        row.kind === 'chain' ? CHAINS.find((c) => c.id === row.id)!.make() : [newDevice(row.id)];
    const chosen = trackOf(get().trackId);
    const own = chosen && [...chosen.clips, ...chosen.slots].find((c) => c && !c.audio);
    const base: Track = own ? chosen : newTrack('synth', '', 'elpiano', 0);
    const clip = own ? { ...own, at: 0, len: Math.min(own.src, 8) } : clipOf('ak-klubb');
    return { track: { ...base, devices: [...(own ? base.devices : []), ...devices] }, clip };
}

/** Egne trommesett først, så de som følger med. */
const kitGroups = (kits: OwnKit[]): Group[] => [
    ...(kits.length > 0
        ? [
              {
                  name: 'Dine sett',
                  rows: kits.map(({ id, name }): Row => ({ kind: 'drums', id: OWN + id, name })),
              },
          ]
        : []),
    ...FIXED.sett!,
];

const keyOf = (row: Row) => `${row.kind}:${row.id}`;

export function Browser({ project }: { project: Project }) {
    const shelf = useStudio((s) => s.shelf);
    const progression = useStudio((s) => s.progression);
    const listen = useStudio((s) => s.listen);
    const aim = useStudio((s) => s.aim);
    const layout = useLayoutKind();
    const { browser: width, scale } = useSizes();
    const compact = layout !== 'bred';
    const aimed = compact && aim ? project.tracks.find(({ id }) => id === aim.trackId) : undefined;
    const [words, setWords] = useState('');
    const [picked, setPicked] = useState<string | null>(null);
    const [playing, setPlaying] = useState<string | null>(null);
    /** Lyden som prøves på et spor mens låta går. */
    const [trying, setTrying] = useState<{ row: Row; on: string } | null>(null);
    const trackId = useStudio((s) => s.trackId);
    const list = useRef<HTMLDivElement>(null);
    const file = useRef<HTMLInputElement>(null);
    /** Eleven blar med piltastene fra søkefeltet, og skriver ikke. */
    const browsing = useRef(false);
    const kits = useOwnKits((s) => s.kits);
    const groups = words.trim()
        ? search(project, words, kits)
        : shelf === 'sett'
          ? kitGroups(kits)
          : (FIXED[shelf] ?? ownSounds(project));
    const rows = groups.flatMap((group) => group.rows);

    // Et annet spor eller en annen hylle avslutter prøvingen.
    useEffect(() => () => stopAudition(), [trackId, shelf]);
    useEffect(() => {
        if (shelf === 'sett') kits.forEach((kit) => void readyKit(kit));
    }, [shelf, kits]);

    const play = (row: Row) => {
        stopAudition();
        if (row.kind === 'clip') return;
        const id = keyOf(row);
        const done = () => {
            setPlaying((now) => (now === id ? null : now));
            setTrying((now) => (now?.row === row ? null : now));
        };
        const trial = trialFor(row);
        if (trial) {
            void tryOn(trial.track.id, trial.part, done);
            setTrying({ row, on: trial.track.name });
        } else {
            const { track, clip } = sampleFor(row, project, get().progression);
            audition(track, clip, project, done);
        }
        setPlaying(id);
    };
    const pick = (row: Row, heard = listen) => {
        setPicked(keyOf(row));
        if (heard) play(row);
    };
    const load = (row: Row) => {
        stopAudition();
        const music = row.kind === 'loop' || row.kind === 'clip';
        loadItem(row, aimed && music ? aim! : undefined);
        // På mobil dekker biblioteket låta. Vis eleven hva som skjedde.
        if (layout !== 'mobil' && layout !== 'liggende') return;
        set({ browser: false, aim: null, ...(music && { panel: null }) });
    };

    const onKey = (e: KeyboardEvent) => {
        const at = rows.findIndex((row) => keyOf(row) === picked);
        const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        const inSearch = e.target instanceof HTMLInputElement;
        const run = (action: () => void) => {
            e.preventDefault();
            e.stopPropagation();
            action();
        };
        if (by) {
            const next = rows[Math.min(rows.length - 1, Math.max(0, at + by))];
            if (!next) return;
            browsing.current = true;
            run(() => {
                pick(next);
                list.current
                    ?.querySelector(`[data-vare="${keyOf(next)}"]`)
                    ?.scrollIntoView({ block: 'nearest' });
            });
        } else if (e.key === ' ' && inSearch && browsing.current && sampleSounds()) {
            run(stopAudition);
        } else if (e.key === 'Enter' && rows[Math.max(0, at)]) {
            const row = rows[Math.max(0, at)];
            run(() => (e.shiftKey ? play(row) : load(row)));
        } else if (e.key === 'ArrowRight' && !inSearch && rows[at]) run(() => play(rows[at]));
        else if (e.key === 'Escape') {
            run(() => {
                stopAudition();
                setWords('');
                (e.target as HTMLElement).blur();
            });
        }
    };

    return (
        <aside
            aria-label="Bibliotek"
            onKeyDown={onKey}
            className={`flex bg-side ${compact ? 'min-h-0 flex-1' : 'relative shrink-0 border-r border-linje'} ${layout === 'mobil' ? 'flex-col' : ''}`}
            style={compact ? undefined : { width: `${width / 16}rem` }}
        >
            {!compact && (
                <Resizer
                    upright
                    title="Dra for å gjøre biblioteket bredere"
                    size={() => width * scale}
                    onResize={(size) => resizePart('browser', size)}
                    onReset={() => resetPart('browser')}
                    className="-right-0.75"
                />
            )}
            <nav
                aria-label="Hyller"
                className={`shrink-0 overflow-y-auto bg-band ${layout === 'mobil' ? 'grid grid-cols-4' : compact ? 'grid w-40 grid-cols-2' : 'flex w-19 flex-col'}`}
            >
                {SHELVES.map(({ id, name, Icon }) => {
                    const on = shelf === id && !words.trim();
                    return (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={on}
                            onClick={() => {
                                setWords('');
                                set({ shelf: id });
                                list.current?.scrollTo(0, 0);
                            }}
                            className={`focus-ring flex min-h-13 flex-1 flex-col items-center justify-center gap-0.5 text-[max(var(--minst,13px),0.8125rem)] font-bold transition-colors ${on ? 'studio-topp' : 'text-blekk hover:bg-valgt'}`}
                        >
                            <Icon className="size-5" aria-hidden />
                            {name}
                        </button>
                    );
                })}
            </nav>
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                {aimed && aim && (
                    <div className="flex shrink-0 items-center gap-2 overflow-x-auto px-2 pt-2">
                        <RecordHere trackId={aimed.id} />
                        {aimed.kind !== 'audio' && (
                            <SmallButton onClick={() => emptyClip(aimed.id)}>
                                Lag klippet selv
                            </SmallButton>
                        )}
                        <span className="text-under whitespace-nowrap text-dempet">
                            {aimed.name}, rad {aim.scene + 1}
                        </span>
                    </div>
                )}
                <div className="flex items-center gap-1 p-2">
                    <label className="flex h-9 min-w-0 flex-1 items-center gap-1.5 rounded-full pointer-coarse:h-11 border-2 border-linje px-2.5 focus-within:border-aksent">
                        <Search className="size-4 shrink-0 text-dempet" aria-hidden />
                        <input
                            data-sok
                            type="search"
                            aria-label="Søk i biblioteket"
                            placeholder="Søk"
                            value={words}
                            onChange={(e) => {
                                browsing.current = false;
                                setWords(e.target.value);
                            }}
                            className="w-full min-w-0 bg-transparent text-under text-blekk outline-none"
                        />
                    </label>
                    <button
                        type="button"
                        aria-pressed={listen}
                        aria-label="Hør med en gang"
                        title="Hør med en gang du velger noe"
                        onClick={() => {
                            stopAudition();
                            set({ listen: !listen });
                        }}
                        className={`pressable focus-ring grid size-9 shrink-0 place-items-center rounded-full pointer-coarse:size-11 ${listen ? 'bg-aksent text-white' : 'bg-pille text-blekk'}`}
                    >
                        <Headphones className="size-4" />
                    </button>
                </div>
                {LOOP_SHELF[shelf] && shelf !== 'beats' && !words.trim() && (
                    <label className="block px-2 pb-2 text-[max(var(--minst,13px),0.8125rem)] font-bold text-blekk">
                        Akkorder
                        <select
                            value={progression}
                            onChange={(e) => setProgression(e.target.value)}
                            className="focus-ring mt-0.5 h-9 w-full pointer-coarse:h-11 rounded-lg border-2 border-linje bg-side px-1.5 text-under"
                        >
                            {progressionNames(project.key).map(({ id, name }) => (
                                <option key={id} value={id}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
                {shelf === 'mine' && (
                    <div className="px-2 pb-2">
                        <button
                            type="button"
                            onClick={() => file.current?.click()}
                            className="pressable focus-ring h-9 w-full rounded-full bg-pille pointer-coarse:h-11 text-under font-bold text-blekk hover:bg-valgt"
                        >
                            Hent lydfil
                        </button>
                        <input
                            ref={file}
                            type="file"
                            accept="audio/*"
                            hidden
                            onChange={(e) => {
                                const chosen = e.target.files?.[0];
                                e.target.value = '';
                                if (chosen) void addAudioFile(chosen);
                            }}
                        />
                    </div>
                )}
                <div
                    ref={list}
                    data-hylle
                    tabIndex={0}
                    role="listbox"
                    aria-label="Innhold"
                    className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-2 outline-none"
                >
                    {rows.length === 0 && (
                        <p className="px-3 py-4 text-under text-dempet">
                            {words.trim()
                                ? 'Fant ikke noe. Prøv et kortere ord.'
                                : 'Her kommer det du spiller inn. Du kan også hente en lydfil.'}
                        </p>
                    )}
                    {groups.map((group) => (
                        <div key={group.name}>
                            {group.rows.length > 0 && (
                                <h3 className="sticky top-0 z-10 bg-side px-3 pt-1.5 pb-0.5 text-[max(var(--minst,13px),0.8125rem)] font-extrabold text-dempet">
                                    {group.name}
                                </h3>
                            )}
                            <div
                                className={compact && layout !== 'mobil' ? 'grid grid-cols-2' : ''}
                            >
                                {group.rows.map((row) => {
                                    const id = keyOf(row);
                                    const on = picked === id;
                                    return (
                                        <div
                                            key={id}
                                            data-vare={id}
                                            role="option"
                                            aria-selected={on}
                                            draggable={!compact}
                                            title={
                                                playing === id
                                                    ? 'Trykk igjen eller bruk mellomrom for å stoppe'
                                                    : (row.title ??
                                                      'Dobbeltklikk eller dra for å bruke')
                                            }
                                            onDragStart={(e) => {
                                                stopAudition();
                                                dragItem(e, row);
                                            }}
                                            onClick={(e) => {
                                                if (e.detail > 1) return;
                                                // Et nytt trykk på det som høres, stopper det.
                                                if (playing === id) stopAudition();
                                                else pick(row);
                                            }}
                                            onDoubleClick={() => load(row)}
                                            className={`group flex items-center gap-1 pr-1 pl-3 text-blekk ${compact ? 'h-12 min-w-0 text-base' : 'h-8 cursor-grab text-under'} ${on ? 'bg-valgt font-bold' : 'hover:bg-band'}`}
                                        >
                                            <span className="min-w-0 flex-1 truncate">
                                                {row.name}
                                            </span>
                                            {row.hint && (
                                                <span className="truncate text-[max(var(--minst,13px),0.8125rem)] text-dempet">
                                                    {row.hint}
                                                </span>
                                            )}
                                            {playing === id && (
                                                <Volume2 className="size-4 shrink-0 animate-pulse text-aksent" />
                                            )}
                                            {row.id.startsWith(OWN) && (
                                                <button
                                                    type="button"
                                                    tabIndex={-1}
                                                    aria-label={`Slett ${row.name}`}
                                                    title="Slett settet"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        stopAudition();
                                                        deleteKit(row.id);
                                                    }}
                                                    onDoubleClick={(e) => e.stopPropagation()}
                                                    className={`pressable grid shrink-0 place-items-center rounded-full text-dempet hover:text-blekk ${compact ? 'size-11' : 'size-7'}`}
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                tabIndex={-1}
                                                aria-label={`Bruk ${row.name}`}
                                                title="Bruk"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setPicked(id);
                                                    load(row);
                                                }}
                                                onDoubleClick={(e) => e.stopPropagation()}
                                                className={`pressable grid shrink-0 place-items-center rounded-full ${compact ? 'size-11' : 'size-7'} ${on || !compact ? 'bg-blekk text-white' : 'text-blekk'} ${on || compact ? '' : 'opacity-0 group-hover:opacity-100'}`}
                                            >
                                                <Plus className="size-4" />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
                {trying && (
                    <div
                        role="status"
                        className="flex shrink-0 flex-wrap items-center gap-1 border-t-2 border-blekk bg-gul px-2 py-2 text-under font-bold text-blekk"
                    >
                        <span className="w-full break-words">
                            Du hører {trying.row.name} på {trying.on}
                        </span>
                        <SmallButton on onClick={() => load(trying.row)} title="Enter">
                            Behold
                        </SmallButton>
                        <SmallButton onClick={stopAudition}>Tilbake</SmallButton>
                    </div>
                )}
            </div>
        </aside>
    );
}
