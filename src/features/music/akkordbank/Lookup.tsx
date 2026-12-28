import { useEffect, useMemo, useState } from 'react';
import { ListMusic, Play, Plus, Square, Volume2, X } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { SearchField } from '../../../components/ui/SearchField';
import { playPlucks, stopPlucks } from '../audio/pluck';
import { playNotes, stopSound, type Note } from '../components/EarTrainer/logic/sounds';
import {
    chordName,
    friends,
    MAX_MINE,
    parseChord,
    pianoNotes,
    pitchClasses,
    QUALITIES,
    qualityOf,
    rootName,
    sameChord,
    toneNames,
    toneRoles,
    type Chord,
} from './chords';
import { GripDiagram } from './GripDiagram';
import { gripNotes, gripsFor, type FrettedId } from './grips';
import { PianoKeys } from './PianoKeys';

interface LookupProps {
    mine: Chord[];
    onMine: (mine: Chord[]) => void;
}

type InstrumentId = 'piano' | FrettedId;

const INSTRUMENTS: { id: InstrumentId; name: string }[] = [
    { id: 'piano', name: 'Piano' },
    { id: 'gitar', name: 'Gitar' },
    { id: 'ukulele', name: 'Ukulele' },
];

const STRUM_GAP = 0.03;
const ROW_SECONDS = 1.1;

const pill = (on: boolean) =>
    `pressable focus-ring min-h-11 rounded-full px-4 font-bold transition-colors ${
        on ? 'bg-blekk text-white' : 'bg-pille text-blekk hover:bg-valgt'
    }`;

/** Slå opp en akkord, hør den, og se hvordan den gripes. */
export function Lookup({ mine, onMine }: LookupProps) {
    const [instrument, setInstrument] = useState<InstrumentId>('piano');
    const [chord, setChord] = useState<Chord>({ root: 0, quality: 'dur' });
    const [gripIndex, setGripIndex] = useState(0);
    const [search, setSearch] = useState('');
    /** Tonen som klinger: tangent på piano, streng på gitar og ukulele. */
    const [sounding, setSounding] = useState<number[]>([]);
    /** Plassen i «Mine akkorder» som spilles nå. */
    const [rowAt, setRowAt] = useState<number | null>(null);

    useEffect(
        () => () => {
            stopSound();
            stopPlucks();
        },
        []
    );

    const names = toneNames(chord);
    const roles = toneRoles(chord);
    const quality = qualityOf(chord);
    const grips = useMemo(
        () => (instrument === 'piano' ? [] : gripsFor(chord, instrument)),
        [chord, instrument]
    );
    const grip = grips[Math.min(gripIndex, grips.length - 1)];
    const nameOf = (midi: number) => names[pitchClasses(chord).indexOf(midi % 12)];

    const gripTones =
        instrument === 'piano'
            ? []
            : gripNotes(grip, instrument).map((m) => m !== null && nameOf(m));
    /** Toner i akkorden som grepet hopper over. */
    const left = instrument === 'piano' ? [] : names.filter((name) => !gripTones.includes(name));

    /** Tonene slik instrumentet spiller dem, og hvor de vises. */
    const sound = (which: Chord, gripAt = 0): { midi: number; place: number }[] => {
        if (instrument === 'piano') return pianoNotes(which).map((midi) => ({ midi, place: midi }));
        const all = gripsFor(which, instrument);
        return gripNotes(all[Math.min(gripAt, all.length - 1)], instrument).flatMap(
            (midi, place) => (midi === null ? [] : [{ midi, place }])
        );
    };

    const perform = (notes: Note[], onNote: (index: number | null) => void) => {
        stopSound();
        stopPlucks();
        void (instrument === 'piano' ? playNotes : playPlucks)(notes, onNote);
    };

    const playChord = (which: Chord, gripAt = 0) => {
        const tones = sound(which, gripAt);
        const gap = instrument === 'piano' ? 0 : STRUM_GAP;
        setRowAt(null);
        perform(
            tones.map(({ midi }, i) => ({ midi, at: i * gap, length: 1.8, volume: 0.7 })),
            (i) => setSounding(i === null ? [] : tones.map(({ place }) => place))
        );
    };

    const playSlowly = () => {
        const tones = sound(chord, gripIndex);
        setRowAt(null);
        perform(
            tones.map(({ midi }, i) => ({ midi, at: i * 0.5, length: 0.9 })),
            (i) => setSounding(i === null ? [] : [tones[i].place])
        );
    };

    const playOne = (midi: number, place: number) => {
        setRowAt(null);
        perform([{ midi, at: 0, length: 1 }], (i) => setSounding(i === null ? [] : [place]));
    };

    const show = (next: Chord) => {
        setChord(next);
        setGripIndex(0);
    };
    const choose = (next: Chord) => {
        setSearch('');
        show(next);
        playChord(next);
    };

    const playRow = () => {
        if (rowAt !== null) {
            stopSound();
            stopPlucks();
            setRowAt(null);
            setSounding([]);
            return;
        }
        const gap = instrument === 'piano' ? 0 : STRUM_GAP;
        const tones = mine.flatMap((item, at) =>
            sound(item).map(({ midi }, i) => ({ midi, at, time: at * ROW_SECONDS + i * gap, i }))
        );
        perform(
            tones.map(({ midi, time }) => ({ midi, at: time, length: ROW_SECONDS, volume: 0.65 })),
            (index) => {
                if (index === null) {
                    setRowAt(null);
                    setSounding([]);
                } else if (tones[index].i === 0) {
                    const { at } = tones[index];
                    setRowAt(at);
                    show(mine[at]);
                    setSounding(sound(mine[at]).map(({ place }) => place));
                }
            }
        );
    };

    const typed = (text: string) => {
        setSearch(text);
        const found = parseChord(text);
        if (found) show(found);
    };
    const unknown = search.trim() !== '' && !parseChord(search);

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div className="flex gap-2" role="group" aria-label="Instrument">
                    {INSTRUMENTS.map(({ id, name }) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={id === instrument}
                            onClick={() => {
                                stopSound();
                                stopPlucks();
                                setSounding([]);
                                setRowAt(null);
                                setGripIndex(0);
                                setInstrument(id);
                            }}
                            className={pill(id === instrument)}
                        >
                            {name}
                        </button>
                    ))}
                </div>
                <form
                    className="w-full sm:ml-auto sm:w-72"
                    onSubmit={(e) => {
                        e.preventDefault();
                        const found = parseChord(search);
                        if (found) playChord(found);
                    }}
                >
                    <SearchField
                        value={search}
                        onChange={typed}
                        placeholder="Skriv en akkord: Am7"
                        label="Skriv en akkord"
                    />
                </form>
            </div>
            {unknown && (
                <p role="status" className="text-under text-dempet">
                    Fant ikke «{search}». Prøv for eksempel C, F#m, Bb eller Gsus4.
                </p>
            )}

            <div className="flex flex-col gap-2">
                <div
                    className="grid grid-cols-6 gap-1.5 md:grid-cols-12"
                    role="group"
                    aria-label="Grunntone"
                >
                    {Array.from({ length: 12 }, (_, root) => (
                        <button
                            key={root}
                            type="button"
                            aria-pressed={root === chord.root}
                            onClick={() => choose({ ...chord, root })}
                            className={pill(root === chord.root)}
                        >
                            {rootName({ root, quality: chord.quality })}
                        </button>
                    ))}
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Type akkord">
                    {QUALITIES.map(({ id, name }) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={id === chord.quality}
                            onClick={() => choose({ ...chord, quality: id })}
                            className={pill(id === chord.quality)}
                        >
                            {name}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex flex-col gap-4 rounded-flate bg-band p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                    <h2 className="text-tittel text-blekk" data-testid="akkord">
                        {chordName(chord)}
                    </h2>
                    <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Tonene i akkorden">
                        {names.map((name, i) => (
                            <li key={roles[i]} className="leading-tight">
                                <span className="block text-xl font-extrabold text-blekk">
                                    {name}
                                </span>
                                <span className="text-under text-dempet">{roles[i]}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="w-full text-lg text-blekk lg:ml-auto lg:w-auto lg:max-w-sm">
                        {quality.text}
                    </p>
                </div>

                {instrument === 'piano' ? (
                    <PianoKeys
                        from={60}
                        to={83}
                        marked={new Map(pianoNotes(chord).map((midi, i) => [midi, names[i]]))}
                        sounding={sounding}
                        onPress={(midi) => playOne(midi, midi)}
                    />
                ) : (
                    <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
                        <GripDiagram
                            grip={grip}
                            instrument={instrument}
                            tones={gripNotes(grip, instrument).map((midi) =>
                                midi === null ? null : nameOf(midi)
                            )}
                            sounding={sounding.length === 1 ? sounding[0] : null}
                            onString={(i) => playOne(gripNotes(grip, instrument)[i]!, i)}
                        />
                        <div className="flex max-w-md flex-col gap-3 text-base text-blekk">
                            {grips.length > 1 && (
                                <div
                                    className="flex flex-wrap gap-2"
                                    role="group"
                                    aria-label="Velg grep"
                                >
                                    {grips.map(({ name }, i) => (
                                        <button
                                            key={name}
                                            type="button"
                                            aria-pressed={grips[i] === grip}
                                            onClick={() => {
                                                setGripIndex(i);
                                                playChord(chord, i);
                                            }}
                                            className={`pressable focus-ring min-h-11 rounded-full px-4 font-bold ${
                                                grips[i] === grip
                                                    ? 'bg-blekk text-white'
                                                    : 'bg-side text-blekk hover:bg-valgt'
                                            }`}
                                        >
                                            {name}
                                        </button>
                                    ))}
                                </div>
                            )}
                            <p>
                                {grip.frets.includes(0) && '○ er en løs streng.'}
                                {grip.frets.includes(null) && ' × er en streng du ikke spiller.'}
                                {grip.fingers &&
                                    ' Tallene er fingrene: 1 er pekefingeren, 4 er lillefingeren.'}
                            </p>
                            {left.length > 0 && (
                                <p>
                                    {left.join(' og ')} er ikke med i dette grepet. Det er vanlig,
                                    og akkorden låter riktig likevel.
                                </p>
                            )}
                            <p className="text-dempet">Trykk på en streng for å høre den.</p>
                        </div>
                    </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                    <Button
                        variant="aksent"
                        onClick={() => playChord(chord, gripIndex)}
                        icon={<Volume2 className="size-5" />}
                    >
                        Hør akkorden
                    </Button>
                    <Button
                        variant="lys"
                        onClick={playSlowly}
                        icon={<ListMusic className="size-5" />}
                    >
                        Tone for tone
                    </Button>
                    <Button
                        variant="lys"
                        disabled={mine.length >= MAX_MINE}
                        onClick={() => onMine([...mine, chord])}
                        icon={<Plus className="size-5" />}
                    >
                        Legg i Mine akkorder
                    </Button>
                    <div
                        className="flex flex-wrap items-center gap-2 lg:ml-auto"
                        role="group"
                        aria-label="Prøv sammen med"
                    >
                        <span className="font-bold text-blekk">Prøv etterpå:</span>
                        {friends(chord).map((friend) => (
                            <button
                                key={chordName(friend)}
                                type="button"
                                onClick={() => choose(friend)}
                                className="pressable focus-ring min-h-11 min-w-12 rounded-full bg-himmel px-3.5 font-bold text-blekk hover:brightness-95"
                            >
                                {chordName(friend)}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <section className="flex flex-wrap items-center gap-2" aria-label="Mine akkorder">
                <h3 className="mr-1 text-kort text-blekk">Mine akkorder</h3>
                {mine.length === 0 && (
                    <p className="text-dempet">
                        Legg til flere akkorder, så kan du spille dem på rad.
                    </p>
                )}
                {mine.map((item, i) => (
                    <span
                        key={i}
                        className={`flex items-center rounded-full ${
                            rowAt === i
                                ? 'bg-korall'
                                : rowAt === null && sameChord(item, chord)
                                  ? 'bg-valgt'
                                  : 'bg-pille'
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() => choose(item)}
                            className="focus-ring min-h-11 rounded-full pr-1 pl-4 font-bold text-blekk"
                        >
                            {chordName(item)}
                        </button>
                        <button
                            type="button"
                            onClick={() => onMine(mine.filter((_, n) => n !== i))}
                            aria-label={`Ta bort ${chordName(item)}, nummer ${i + 1}`}
                            className="focus-ring grid size-11 place-items-center rounded-full text-dempet hover:text-blekk"
                        >
                            <X className="size-4" />
                        </button>
                    </span>
                ))}
                {mine.length > 1 && (
                    <Button
                        size="liten"
                        onClick={playRow}
                        icon={
                            rowAt === null ? (
                                <Play className="size-5 fill-current" />
                            ) : (
                                <Square className="size-5 fill-current" />
                            )
                        }
                    >
                        {rowAt === null ? 'Spill på rad' : 'Stopp'}
                    </Button>
                )}
            </section>
        </div>
    );
}
