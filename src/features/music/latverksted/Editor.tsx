import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Minus, Play, Plus, Share2, Square, Undo2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useProgressStore } from '../../progress/useProgressStore';
import { MelodyGrid } from './MelodyGrid';
import { PartBar } from './PartBar';
import { playSong, preview, STYLES, type Position } from './player';
import {
    BARS,
    clampBpm,
    MOODS,
    newId,
    newPart,
    PART_STEPS,
    placeNote,
    shareLink,
    type BandId,
    type Part,
    type PartName,
    type Song,
} from './song';
import { chordMidi, chordName, chordSteps, findKey, KEYS, stepToMidi, type Key } from './theory';

const SheetMusic = lazy(() => import('./SheetMusic'));

interface EditorProps {
    song: Song;
    saved: boolean;
    onChange: (song: Song) => void;
    onClose: () => void;
}

const BAND: { id: BandId; name: string }[] = [
    { id: 'drums', name: 'Trommer' },
    { id: 'bass', name: 'Bass' },
    { id: 'piano', name: 'Piano' },
];

const UNDO_STEPS = 50;
const ROUND =
    'pressable focus-ring grid size-11 place-items-center rounded-full bg-side text-blekk hover:bg-valgt';
const SELECT =
    'focus-ring h-11 rounded-full border-2 border-linje bg-side pr-2 pl-4 text-base font-bold text-blekk';

export function Editor({ song, saved, onChange, onClose }: EditorProps) {
    const [partId, setPartId] = useState(song.parts[0].id);
    const [bar, setBar] = useState(0);
    const [playMode, setPlayMode] = useState<'part' | 'song' | null>(null);
    const [playingPart, setPlayingPart] = useState<string | null>(null);
    const [history, setHistory] = useState<Song[]>([]);
    const [shared, setShared] = useState<string | null>(null);
    const [showNotes, setShowNotes] = useState(true);
    const songRef = useRef(song);
    const stopRef = useRef<() => void>(() => undefined);
    const lineRef = useRef<HTMLDivElement>(null);
    const boardRef = useRef<HTMLDivElement>(null);
    const lastEdit = useRef('');

    useEffect(() => {
        songRef.current = song;
    }, [song]);
    useEffect(() => () => stopRef.current(), []);

    const part = song.parts.find(({ id }) => id === partId) ?? song.parts[0];
    const key = findKey(song.key);

    /** `edit` samler skriving i samme felt til ett steg i Angre. */
    const change = (next: Partial<Song>, edit = '') => {
        if (!edit || edit !== lastEdit.current) {
            setHistory((all) => [...all, song].slice(-UNDO_STEPS));
        }
        lastEdit.current = edit;
        onChange({ ...song, ...next });
    };
    const changePart = (next: Part, edit?: string) =>
        change({ parts: song.parts.map((old) => (old.id === next.id ? next : old)) }, edit);

    const undo = () => {
        const previous = history.at(-1);
        if (!previous) return;
        lastEdit.current = '';
        setHistory(history.slice(0, -1));
        onChange(previous);
    };

    /* --- Avspilling --- */

    const showPosition = (position: Position | null) => {
        setPlayingPart(position?.part ?? null);
        const line = lineRef.current;
        const board = boardRef.current;
        if (!line || !board) return;
        line.hidden = position === null;
        if (!position) {
            board
                .querySelectorAll('.lat-klinger')
                .forEach((el) => el.classList.remove('lat-klinger'));
            return;
        }
        line.style.left = `${((position.step + 0.5) / PART_STEPS) * 100}%`;
        // Tonene som klinger nå, løftes fram uten at hele rutenettet tegnes på nytt.
        board.querySelectorAll<HTMLElement>('.lat-tone').forEach((el) => {
            const { at, end } = el.dataset;
            el.classList.toggle(
                'lat-klinger',
                position.step >= Number(at) && position.step < Number(end)
            );
        });
    };

    const stop = () => {
        stopRef.current();
        setPlayMode(null);
        showPosition(null);
    };

    const finished = () => {
        setPlayMode(null);
        showPosition(null);
        const now = songRef.current;
        const tones = now.parts.reduce((sum, { melody }) => sum + melody.length, 0);
        // En låt med minst to deler og egen melodi, hørt til slutt, er en ferdig oppgave.
        if (now.parts.length < 2 || tones < 8) return;
        useProgressStore.getState().recordActivity({
            kind: 'practice-game',
            activityId: `musikk/latverksted/${now.id}`,
            subjectId: 'musikk',
            title: 'Låtverksted',
        });
    };

    const play = (mode: 'part' | 'song') => {
        stopRef.current();
        setPlayMode(mode);
        stopRef.current = playSong({
            getSong: () => songRef.current,
            from: mode === 'part' ? part.id : song.parts[0].id,
            loopPart: mode === 'part',
            onPosition: (position) => {
                if (mode === 'song' && position.step === 0) setPartId(position.part);
                showPosition(position);
            },
            onEnd: finished,
        });
    };

    const selectPart = (id: string) => {
        setPartId(id);
        setBar(0);
        if (playMode === 'part') {
            stopRef.current();
            stopRef.current = playSong({
                getSong: () => songRef.current,
                from: id,
                loopPart: true,
                onPosition: showPosition,
                onEnd: finished,
            });
        } else if (playMode === 'song') stop();
    };

    const keys = useRef<(e: KeyboardEvent) => void>(() => undefined);
    useEffect(() => {
        keys.current = (e) => {
            const target = e.target instanceof HTMLElement ? e.target : null;
            if (target?.closest('input, textarea, select')) return;
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                undo();
            } else if (e.code === 'Space' && !e.repeat && !target?.closest('button, a')) {
                e.preventDefault();
                if (playMode) stop();
                else play('part');
            }
        };
    });
    useEffect(() => {
        const listen = (e: KeyboardEvent) => keys.current(e);
        window.addEventListener('keydown', listen);
        return () => window.removeEventListener('keydown', listen);
    }, []);

    /* --- Endringer --- */

    const pickChord = (step: number | null) => {
        const chords = part.chords.map((old, i) => (i === bar ? step : old));
        changePart({ ...part, chords });
        if (step !== null && !playMode) void preview(chordMidi(key, step), 0.5);
        // Neste takt står klar, så fire trykk gir fire akkorder.
        setBar((bar + 1) % BARS);
    };

    const addPart = (name: PartName) => {
        const mood = MOODS.find((m) => findKey(m.key).minor === key.minor) ?? MOODS[0];
        const added = newPart(name, name === 'Refreng' ? mood.chorus : part.chords);
        change({ parts: [...song.parts, added] });
        selectPart(added.id);
    };

    const movePart = (by: -1 | 1) => {
        const parts = [...song.parts];
        const from = parts.indexOf(part);
        parts.splice(from, 1);
        parts.splice(from + by, 0, part);
        change({ parts });
    };

    const copyPart = () => {
        const copy = { ...part, id: newId() };
        const parts = [...song.parts];
        parts.splice(parts.indexOf(part) + 1, 0, copy);
        change({ parts });
        selectPart(copy.id);
    };

    const removePart = () => {
        const at = song.parts.indexOf(part);
        const parts = song.parts.filter(({ id }) => id !== part.id);
        change({ parts });
        selectPart(parts[Math.max(0, at - 1)].id);
    };

    const changeKey = (next: Key) => {
        const allowed = chordSteps(next);
        change({
            key: next.id,
            // Dur og moll har hver sin akkord som ikke brukes. Den byttes til grunnakkorden.
            parts: song.parts.map((p) => ({
                ...p,
                chords: p.chords.map((c) => (c === null || allowed.includes(c) ? c : 0)),
            })),
        });
    };

    const share = async () => {
        const link = await shareLink(song);
        try {
            await navigator.clipboard.writeText(link);
            setShared('');
            window.setTimeout(() => setShared(null), 2500);
        } catch {
            // Uten tilgang til utklippstavla får eleven kopiere lenken selv.
            setShared(link);
        }
    };

    return (
        <div
            className="flex flex-col gap-3.5"
            onClick={(e) => {
                // En knapp som er klikket med mus, beholder fokus og ville tatt neste mellomrom.
                const active = document.activeElement;
                if (e.detail > 0 && active instanceof HTMLButtonElement) active.blur();
            }}
        >
            <header className="flex flex-wrap items-center gap-3">
                <Button
                    variant="rolig"
                    size="liten"
                    onClick={onClose}
                    icon={<ArrowLeft className="size-5" />}
                >
                    Alle låter
                </Button>
                <h1 className="sr-only">Låtverksted</h1>
                <input
                    type="text"
                    value={song.title}
                    maxLength={60}
                    onChange={(e) => change({ title: e.target.value }, 'title')}
                    placeholder="Gi låta et navn"
                    aria-label="Navnet på låta"
                    className="focus-ring h-12 min-w-0 flex-1 basis-60 rounded-rad bg-transparent px-3 text-seksjon text-blekk placeholder:text-dempet hover:bg-band"
                />
                <span className="text-under text-dempet" aria-live="polite">
                    {saved ? 'Lagret på maskinen' : 'Maskinen lar oss ikke lagre. Del lenken!'}
                </span>
                <Button
                    variant="rolig"
                    size="liten"
                    onClick={undo}
                    disabled={history.length === 0}
                    icon={<Undo2 className="size-5" />}
                >
                    Angre
                </Button>
                <Button
                    size="liten"
                    onClick={() => void share()}
                    icon={
                        shared === '' ? <Check className="size-5" /> : <Share2 className="size-5" />
                    }
                >
                    {shared === '' ? 'Lenken er kopiert' : 'Del låta'}
                </Button>
            </header>
            {shared && (
                <input
                    readOnly
                    value={shared}
                    aria-label="Lenke til låta"
                    onFocus={(e) => e.target.select()}
                    className="focus-ring h-11 rounded-rad border-2 border-linje px-4 text-under"
                />
            )}

            <PartBar
                parts={song.parts}
                selected={part}
                playing={playingPart}
                onSelect={selectPart}
                onAdd={addPart}
                onChange={(next) => changePart(next)}
                onMove={movePart}
                onCopy={copyPart}
                onRemove={removePart}
            />

            <div className="rounded-flate bg-band p-4">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="mr-1 font-bold text-blekk">Akkord i takt {bar + 1}</span>
                    {chordSteps(key).map((step) => (
                        <button
                            key={step}
                            type="button"
                            onClick={() => pickChord(step)}
                            aria-pressed={part.chords[bar] === step}
                            className={`pressable focus-ring min-h-11 min-w-14 rounded-full px-4 text-lg font-bold ${
                                part.chords[bar] === step
                                    ? 'bg-blekk text-white'
                                    : 'bg-side text-blekk hover:bg-valgt'
                            }`}
                        >
                            {chordName(key, step)}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => pickChord(null)}
                        className="pressable focus-ring min-h-11 rounded-full px-4 font-bold text-dempet hover:bg-side"
                    >
                        Ingen
                    </button>
                    <span className="ml-auto text-under text-dempet">
                        Blå ruter passer til akkorden. Dra for en lang tone.
                    </span>
                </div>

                <div className="mb-1.5 ml-10 grid grid-cols-4 gap-1.5">
                    {part.chords.map((step, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => {
                                setBar(i);
                                if (step !== null && !playMode) {
                                    void preview(chordMidi(key, step), 0.5);
                                }
                            }}
                            aria-pressed={i === bar}
                            aria-label={`Takt ${i + 1}: ${step === null ? 'ingen akkord' : chordName(key, step)}`}
                            className={`pressable focus-ring min-h-11 rounded-xl text-xl font-extrabold ${
                                i === bar ? 'bg-blekk text-white' : 'bg-himmel text-blekk'
                            }`}
                        >
                            {step === null ? '-' : chordName(key, step)}
                        </button>
                    ))}
                </div>

                <div className="relative" ref={boardRef}>
                    <MelodyGrid
                        songKey={key}
                        chords={part.chords}
                        melody={part.melody}
                        onPlace={(note) =>
                            changePart({ ...part, melody: placeNote(part.melody, note) })
                        }
                        onRemove={(note) =>
                            changePart({ ...part, melody: part.melody.filter((n) => n !== note) })
                        }
                        onHear={(row) => {
                            if (!playMode) void preview([stepToMidi(key, row)], 0.8);
                        }}
                    />
                    <div className="pointer-events-none absolute inset-y-0 right-0 left-10">
                        <div
                            ref={lineRef}
                            hidden
                            data-testid="spillelinje"
                            className="absolute inset-y-0 w-1 -translate-x-1/2 rounded-full bg-korall"
                        />
                    </div>
                </div>

                <div className="mt-2 ml-10 grid grid-cols-4 gap-1.5">
                    {part.lyrics.map((line, i) => (
                        <input
                            key={i}
                            type="text"
                            value={line}
                            maxLength={80}
                            placeholder={i === 0 ? 'Skriv teksten her' : ''}
                            aria-label={`Tekst i takt ${i + 1}`}
                            onChange={(e) =>
                                changePart(
                                    {
                                        ...part,
                                        lyrics: part.lyrics.map((old, n) =>
                                            n === i ? e.target.value : old
                                        ),
                                    },
                                    `${part.id}-tekst-${i}`
                                )
                            }
                            className="focus-ring h-11 min-w-0 rounded-xl bg-side px-3 text-base text-blekk placeholder:text-dempet"
                        />
                    ))}
                </div>
            </div>

            <div className="z-20 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-flate bg-valgt px-4 py-2.5 md:sticky md:bottom-3 md:shadow-lg">
                {playMode ? (
                    <Button
                        variant="aksent"
                        onClick={stop}
                        icon={<Square className="size-5 fill-current" />}
                    >
                        Stopp
                    </Button>
                ) : (
                    <>
                        <Button
                            variant="aksent"
                            onClick={() => play('part')}
                            icon={<Play className="size-5 fill-current" />}
                        >
                            Spill delen
                        </Button>
                        <Button variant="lys" onClick={() => play('song')}>
                            Hele låta
                        </Button>
                    </>
                )}
                <div className="flex gap-1.5" role="group" aria-label="Bandet i denne delen">
                    {BAND.map(({ id, name }) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={part.band[id]}
                            onClick={() =>
                                changePart({
                                    ...part,
                                    band: { ...part.band, [id]: !part.band[id] },
                                })
                            }
                            className={`pressable focus-ring min-h-11 rounded-full px-4 font-bold ${
                                part.band[id]
                                    ? 'bg-blekk text-white'
                                    : 'bg-side text-dempet line-through'
                            }`}
                        >
                            {name}
                        </button>
                    ))}
                </div>
                <select
                    aria-label="Stil"
                    value={song.style}
                    onChange={(e) => {
                        const style = STYLES.find(({ id }) => id === e.target.value);
                        if (style) change({ style: style.id });
                    }}
                    className={SELECT}
                >
                    {STYLES.map(({ id, name }) => (
                        <option key={id} value={id}>
                            {name}
                        </option>
                    ))}
                </select>
                <select
                    aria-label="Toneart"
                    value={song.key}
                    onChange={(e) => changeKey(findKey(e.target.value))}
                    className={SELECT}
                >
                    {KEYS.map(({ id, name }) => (
                        <option key={id} value={id}>
                            {name}
                        </option>
                    ))}
                </select>
                <div className="ml-auto flex items-center gap-2" role="group" aria-label="Tempo">
                    <button
                        type="button"
                        className={ROUND}
                        aria-label="Saktere"
                        onClick={() => change({ bpm: clampBpm(song.bpm - 4) }, 'bpm')}
                    >
                        <Minus className="size-5" />
                    </button>
                    <span className="w-14 text-center leading-tight font-extrabold text-blekk tabular-nums">
                        {song.bpm}
                        <span className="block text-sm font-medium text-dempet">tempo</span>
                    </span>
                    <button
                        type="button"
                        className={ROUND}
                        aria-label="Raskere"
                        onClick={() => change({ bpm: clampBpm(song.bpm + 4) }, 'bpm')}
                    >
                        <Plus className="size-5" />
                    </button>
                </div>
            </div>

            <section className="rounded-flate border-2 border-linje p-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-kort text-blekk">{part.name} som noter</h2>
                    <button
                        type="button"
                        aria-expanded={showNotes}
                        onClick={() => setShowNotes(!showNotes)}
                        className="focus-ring min-h-11 rounded-lg px-2 font-bold text-blekk hover:underline"
                    >
                        {showNotes ? 'Skjul' : 'Vis'}
                    </button>
                </div>
                {showNotes && (
                    <Suspense fallback={<div className="h-48" />}>
                        <SheetMusic part={part} songKey={key} />
                    </Suspense>
                )}
            </section>
        </div>
    );
}
