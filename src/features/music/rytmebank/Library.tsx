import { useState } from 'react';
import { Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { DrumGrid } from './DrumGrid';
import { PlayBar } from './PlayBar';
import { emptyRhythm, PRESETS, toggleHit, type OwnRhythm, type Rhythm } from './rhythms';
import { useDrumLoop } from './useDrumLoop';
import { useSpaceKey } from './useSpaceKey';

interface LibraryProps {
    own: OwnRhythm[];
    onOwn: (own: OwnRhythm[]) => void;
}

const MAX_OWN = 8;

const sameHits = (a: Rhythm, b: Rhythm) => JSON.stringify(a.hits) === JSON.stringify(b.hits);

/** Hør en rytme, flytt på slagene, og ta vare på din egen. */
export function Library({ own, onOwn }: LibraryProps) {
    const [id, setId] = useState(PRESETS[0].id);
    const [draft, setDraft] = useState<Rhythm>(PRESETS[0]);
    const mine = own.find((rhythm) => rhythm.id === id);
    const preset = PRESETS.find((rhythm) => rhythm.id === id);
    const rhythm = mine ?? draft;
    const { playing, step, play, stop } = useDrumLoop(rhythm);
    useSpaceKey(() => (playing ? stop() : void play()));

    // Egne rytmer lagres mens eleven endrer dem. De ferdige rytmene står trygt.
    const change = (next: Rhythm) => {
        if (mine) onOwn(own.map((old) => (old === mine ? { ...mine, ...next } : old)));
        else setDraft(next);
    };

    const open = (next: Rhythm & { id: string }) => {
        setId(next.id);
        setDraft(next);
        // Spiller det alt, fortsetter det med den nye rytmen fra slag 1.
        if (playing) void play();
    };

    const saveAs = ({ bpm, beats, perBeat, hits }: Rhythm) => {
        const number = Math.max(0, ...own.map(({ name }) => Number(name.split(' ').at(-1)) || 0));
        const added: OwnRhythm = {
            id: `egen-${Date.now()}`,
            name: `Min rytme ${number + 1}`,
            bpm,
            beats,
            perBeat,
            hits,
        };
        onOwn([...own, added]);
        setId(added.id);
        setDraft(added);
    };

    const remove = () => {
        if (!mine || !window.confirm(`Slette «${mine.name}»?`)) return;
        stop();
        onOwn(own.filter((old) => old !== mine));
        setId(PRESETS[0].id);
        setDraft(PRESETS[0]);
    };

    const changed = preset !== undefined && !sameHits(preset, draft);
    const full = own.length >= MAX_OWN;
    const pill = (on: boolean) =>
        `pressable focus-ring min-h-11 rounded-full px-4.5 font-bold transition-colors ${
            on ? 'bg-blekk text-white' : 'bg-pille text-blekk hover:bg-valgt'
        }`;

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Rytmer">
                {[...PRESETS, ...own].map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        aria-pressed={item.id === id}
                        onClick={() => open(item)}
                        className={pill(item.id === id)}
                    >
                        {item.name}
                    </button>
                ))}
                <button
                    type="button"
                    disabled={full}
                    onClick={() => saveAs(emptyRhythm())}
                    className="pressable focus-ring flex min-h-11 items-center gap-1.5 rounded-full border-2 border-dashed border-linje px-4 font-bold text-blekk hover:bg-band disabled:opacity-40"
                >
                    <Plus className="size-5" /> Lag din egen
                </button>
            </div>

            <div className="flex flex-col gap-4 rounded-flate bg-band p-4 sm:p-5">
                <p className="text-lg text-blekk">
                    {preset && !changed
                        ? preset.listen
                        : changed
                          ? 'Nå har du laget din egen utgave. Hører du forskjellen?'
                          : 'Trykk i rutene for å legge til slag. Begynn med stortromma på slag 1.'}
                </p>
                <DrumGrid
                    rhythm={rhythm}
                    step={step}
                    onToggle={(drum, at) => change(toggleHit(rhythm, drum, at))}
                />
                <PlayBar
                    playing={playing}
                    onPlay={() => void play()}
                    onStop={stop}
                    bpm={rhythm.bpm}
                    onBpm={(bpm) => change({ ...rhythm, bpm })}
                >
                    {changed && (
                        <>
                            <Button
                                variant="lys"
                                onClick={() => setDraft({ ...preset, bpm: draft.bpm })}
                                icon={<RotateCcw className="size-5" />}
                            >
                                Tilbake til {preset.name.toLowerCase()}
                            </Button>
                            <Button
                                variant="lys"
                                disabled={full}
                                onClick={() => saveAs(draft)}
                                icon={<Save className="size-5" />}
                            >
                                Lagre som min
                            </Button>
                        </>
                    )}
                    {mine && (
                        <Button variant="lys" onClick={remove} icon={<Trash2 className="size-5" />}>
                            Slett
                        </Button>
                    )}
                </PlayBar>
            </div>
        </div>
    );
}
