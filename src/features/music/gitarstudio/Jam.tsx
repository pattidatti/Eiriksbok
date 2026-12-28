import { useState } from 'react';
import { ChevronDown, Minus, Play, Plus, Square } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Choices } from '../../../components/ui/Choices';
import { useSpaceKey } from '../rytmebank/useSpaceKey';
import { FEELS, findFeel, type Player } from './band';
import { ChordPicker } from './ChordPicker';
import { ChordRow } from './ChordRow';
import { Neck } from './Neck';
import { clampBpm, MAX_MINE, type Mine, type Settings } from './storage';
import {
    absolute,
    findScale,
    GUITAR,
    handPosition,
    jamChordName,
    KEY_COUNT,
    keyRoot,
    ladder,
    PROGRESSIONS,
    ROLE_STYLE,
    sameChords,
    SCALES,
    STRING_NAMES,
    tonesNow,
    type JamChord,
    type Mood,
    type Role,
} from './theory';
import { ToneKeys } from './ToneKeys';
import { useBand } from './useBand';
import { useSolo } from './useSolo';

interface JamProps {
    settings: Settings;
    onSettings: (change: Partial<Settings>) => void;
    mine: Mine[];
    onMine: (mine: Mine[]) => void;
}

const LEGEND: [Role, string][] = [
    ['grunn', 'Grunntone'],
    ['akkord', 'Akkord'],
    ['skala', 'Skala'],
];
const PLAYERS: { id: Player; label: string }[] = [
    { id: 'trommer', label: 'Trommer' },
    { id: 'bass', label: 'Bass' },
    { id: 'piano', label: 'Piano' },
];
const SELECT =
    'focus-ring h-11 w-full rounded-full border-2 border-blekk bg-side px-4 font-bold text-blekk';
const ROUND =
    'pressable focus-ring grid size-11 place-items-center rounded-full bg-side text-blekk hover:bg-valgt';

/** Bandet spiller, og halsen viser hvilke toner som passer akkurat nå. */
export function Jam({ settings, onSettings, mine, onMine }: JamProps) {
    const { root, mood, chords, feel, bpm, muted, labels, view, frets, left } = settings;
    const [picking, setPicking] = useState(false);
    const [more, setMore] = useState(false);

    const key = { root, mood };
    const scale = findScale(mood, settings.scale[mood]);
    const position = handPosition(key);
    const band = useBand({ chords: chords.map((c) => absolute(key, c)), feel, bpm, muted });
    const solo = useSolo(position);

    const toggle = () => {
        if (band.playing) band.stop();
        else if (chords.length > 0) {
            setPicking(false);
            band.play();
        }
    };
    useSpaceKey(toggle);

    const bar = band.place ? Math.max(0, band.place.bar) : 0;
    const chord = chords.length > 0 ? chords[bar % chords.length] : null;
    const tones = tonesNow(key, scale, chord);
    // Tastene følger skalaen, så de ligger stille når akkorden skifter.
    const pitches = scale.steps.length
        ? scale.steps.map((up) => (root + up) % 12)
        : [...tones.keys()];

    const setChords = (next: JamChord[]) => {
        if (next.length === 0) band.stop();
        onSettings({ chords: next });
    };
    const preset = PROGRESSIONS.find((p) => sameChords(p.chords, chords));
    const setMood = (next: Mood) => {
        const swap = preset && preset.mood !== 'begge' && preset.mood !== next;
        onSettings({
            mood: next,
            chords: swap ? PROGRESSIONS.find((p) => p.mood === next)!.chords : chords,
        });
    };
    const saved = mine.some(
        (m) => m.root === root && m.mood === mood && sameChords(m.chords, chords)
    );

    return (
        <div className="flex flex-col gap-2.5 rounded-flate bg-band p-3 sm:px-4">
            <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-[8rem_auto_1fr_10rem_auto]">
                <label className="block font-bold text-blekk">
                    <span className="mb-1 block">Toneart</span>
                    <select
                        value={root}
                        onChange={(e) => onSettings({ root: Number(e.target.value) })}
                        className={SELECT}
                    >
                        {Array.from({ length: 12 }, (_, i) => (
                            <option key={i} value={i}>
                                {keyRoot({ root: i, mood })}
                            </option>
                        ))}
                    </select>
                </label>
                <div className="flex gap-1.5" role="group" aria-label="Dur eller moll">
                    {(['moll', 'dur'] as const).map((id) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={mood === id}
                            onClick={() => setMood(id)}
                            className={`pressable focus-ring min-h-11 flex-1 rounded-full px-4.5 font-bold ${mood === id ? 'bg-blekk text-white' : 'bg-side text-blekk hover:bg-valgt'}`}
                        >
                            {id === 'moll' ? 'Moll' : 'Dur'}
                        </button>
                    ))}
                </div>
                <label className="block font-bold text-blekk">
                    <span className="mb-1 block">Skala</span>
                    <select
                        value={scale.id}
                        onChange={(e) =>
                            onSettings({
                                scale: { ...settings.scale, [mood]: e.target.value },
                            })
                        }
                        className={SELECT}
                    >
                        {SCALES[mood].map(({ id, name }) => (
                            <option key={id} value={id}>
                                {name}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="block font-bold text-blekk">
                    <span className="mb-1 block">Stil</span>
                    <select
                        value={feel}
                        onChange={(e) =>
                            onSettings({
                                feel: e.target.value,
                                bpm: findFeel(e.target.value).bpm,
                            })
                        }
                        className={SELECT}
                    >
                        {FEELS.map(({ id, name }) => (
                            <option key={id} value={id}>
                                {name}
                            </option>
                        ))}
                    </select>
                </label>
                <Button
                    size="liten"
                    variant="lys"
                    className="col-span-2 md:col-span-1"
                    aria-expanded={picking}
                    onClick={() => setPicking(!picking)}
                    icon={
                        <ChevronDown
                            className={`size-5 transition-transform ${picking ? 'rotate-180' : ''}`}
                        />
                    }
                >
                    Bytt akkorder
                </Button>
            </div>

            {chords.length > 0 ? (
                <ChordRow
                    names={chords.map((c) => jamChordName(key, c))}
                    place={band.place}
                    onRemove={
                        picking ? (i) => setChords(chords.filter((_, at) => at !== i)) : undefined
                    }
                />
            ) : (
                <p className="grid h-15 place-items-center rounded-xl border-2 border-dashed border-linje px-4 text-center text-dempet">
                    Ingen akkorder. Velg en rekke, eller bygg din egen.
                </p>
            )}

            {picking && (
                <ChordPicker
                    tone={key}
                    chords={chords}
                    mine={mine}
                    canSave={chords.length > 0 && !saved && mine.length < MAX_MINE}
                    onChords={setChords}
                    onSave={() => onMine([{ name: preset?.name, root, mood, chords }, ...mine])}
                    onOpenMine={({ root: r, mood: m, chords: c }) =>
                        onSettings({ root: r, mood: m, chords: c })
                    }
                    onDeleteMine={(i) => onMine(mine.filter((_, at) => at !== i))}
                />
            )}

            <Neck
                label="Gitarhalsen"
                tuning={GUITAR}
                names={STRING_NAMES.gitar}
                frets={frets}
                left={left}
                focusFret={view === 'hand' ? position[0] : 0}
                sounding={solo.sounding}
                describe={(midi) => tones.get(midi % 12)?.name ?? 'utenfor skalaen'}
                toneAt={(midi, { fret }) => {
                    const tone = tones.get(midi % 12);
                    if (!tone) return null;
                    return {
                        label: labels === 'tall' ? tone.number : tone.name,
                        role: tone.role,
                        faint: view === 'hand' && (fret < position[0] || fret > position[1]),
                    };
                }}
                onPlay={(_, spot) => solo.playSpot(spot)}
            />

            <ToneKeys
                notes={ladder(key, pitches, KEY_COUNT)}
                tones={tones}
                numbers={labels === 'tall'}
                sounding={solo.sounding?.midi ?? null}
                onPlay={solo.playMidi}
            />

            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <Button
                    variant="aksent"
                    className="min-w-32"
                    disabled={chords.length === 0}
                    onClick={toggle}
                    icon={
                        band.playing ? (
                            <Square className="size-5 fill-current" />
                        ) : (
                            <Play className="size-5 fill-current" />
                        )
                    }
                >
                    {band.playing ? 'Stopp' : 'Spill'}
                </Button>
                <div className="flex items-center gap-1" role="group" aria-label="Tempo">
                    <button
                        type="button"
                        className={ROUND}
                        aria-label="Saktere"
                        onClick={() => onSettings({ bpm: clampBpm(bpm - 4) })}
                    >
                        <Minus className="size-5" />
                    </button>
                    <span className="w-14 text-center leading-tight font-extrabold text-blekk tabular-nums">
                        {bpm}
                        <span className="block text-sm font-medium text-dempet">tempo</span>
                    </span>
                    <button
                        type="button"
                        className={ROUND}
                        aria-label="Raskere"
                        onClick={() => onSettings({ bpm: clampBpm(bpm + 4) })}
                    >
                        <Plus className="size-5" />
                    </button>
                </div>
                <div className="flex gap-1.5" role="group" aria-label="Hvem spiller">
                    {PLAYERS.map(({ id, label }) => {
                        const on = !muted.includes(id);
                        return (
                            <button
                                key={id}
                                type="button"
                                aria-pressed={on}
                                onClick={() =>
                                    onSettings({
                                        muted: on
                                            ? [...muted, id]
                                            : muted.filter((other) => other !== id),
                                    })
                                }
                                className={`pressable focus-ring min-h-11 rounded-full px-4 font-bold ${on ? 'bg-blekk text-white' : 'bg-side text-dempet line-through hover:bg-valgt'}`}
                            >
                                {label}
                            </button>
                        );
                    })}
                </div>
                <div className="ml-auto flex flex-wrap gap-x-4 text-dempet">
                    {LEGEND.map(([role, text]) => (
                        <span key={role} className="flex items-center gap-2">
                            <span
                                className={`size-4 rounded-full border border-linje ${ROLE_STYLE[role]}`}
                            />
                            {text}
                        </span>
                    ))}
                </div>
                <Button
                    size="liten"
                    variant="lys"
                    aria-expanded={more}
                    onClick={() => setMore(!more)}
                    icon={
                        <ChevronDown
                            className={`size-5 transition-transform ${more ? 'rotate-180' : ''}`}
                        />
                    }
                >
                    Flere valg
                </Button>
            </div>

            {more && (
                <div className="flex flex-wrap gap-x-8 gap-y-4 rounded-flate bg-side p-4 sm:p-5">
                    <Choices
                        label="Vis på halsen"
                        value={view}
                        onChange={(next) => onSettings({ view: next })}
                        options={[
                            { id: 'hals', label: 'Hele halsen' },
                            { id: 'hand', label: 'Der hånda står' },
                        ]}
                    />
                    <Choices
                        label="På tonene står det"
                        value={labels}
                        onChange={(next) => onSettings({ labels: next })}
                        options={[
                            { id: 'navn', label: 'Navn' },
                            { id: 'tall', label: 'Tall i skalaen' },
                        ]}
                    />
                    <Choices
                        label="Antall bånd"
                        value={String(frets)}
                        onChange={(next) => onSettings({ frets: next === '22' ? 22 : 15 })}
                        options={[
                            { id: '15', label: '15' },
                            { id: '22', label: '22' },
                        ]}
                    />
                    <Choices
                        label="Gitaren er for"
                        value={left ? 'v' : 'h'}
                        onChange={(next) => onSettings({ left: next === 'v' })}
                        options={[
                            { id: 'h', label: 'Høyrehendte' },
                            { id: 'v', label: 'Venstrehendte' },
                        ]}
                    />
                </div>
            )}

            <p className="text-dempet">
                {scale.text} Trykk på halsen, eller spill med tastene A til Æ på tastaturet.
            </p>
        </div>
    );
}
