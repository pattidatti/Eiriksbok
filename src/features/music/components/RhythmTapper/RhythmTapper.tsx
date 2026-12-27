import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { Choices } from '../../../../components/ui/Choices';
import { PageTitle } from '../../../../components/ui/Headings';
import { Tabs } from '../../../../components/ui/Tabs';
import { starsFor } from '../../lib/accuracy';
import { loadDelay, loadProgress, recordAttempt, saveDelay } from '../../lib/progressStore';
import { LEVELS } from '../../lib/rhythmGenerator';
import { MetronomeMode } from './MetronomeMode';
import { PhraseMode } from './PhraseMode';

const MODES = [
    { id: 'noter', label: 'Spill notene', to: '?ov=noter' },
    { id: 'herm', label: 'Hermegås', to: '?ov=herm' },
    { id: 'metronom', label: 'Metronom', to: '?ov=metronom' },
];

const MIN_BPM = 40;
const MAX_BPM = 160;

function TempoStepper({ bpm, onChange }: { bpm: number; onChange: (bpm: number) => void }) {
    const button =
        'pressable focus-ring grid size-11 place-items-center rounded-full bg-pille text-blekk hover:bg-valgt disabled:opacity-45';
    return (
        <div role="group" aria-label="Tempo">
            <p className="mb-2.5 text-base font-bold text-blekk">Tempo</p>
            <div className="flex items-center gap-2.5">
                <button
                    type="button"
                    className={button}
                    aria-label="Saktere"
                    disabled={bpm <= MIN_BPM}
                    onClick={() => onChange(bpm - 10)}
                >
                    <Minus className="size-5" />
                </button>
                <div className="w-28 text-center leading-tight" aria-live="polite">
                    <span className="text-xl font-extrabold text-blekk tabular-nums">{bpm}</span>
                    <span className="block text-sm text-dempet">slag i minuttet</span>
                </div>
                <button
                    type="button"
                    className={button}
                    aria-label="Raskere"
                    disabled={bpm >= MAX_BPM}
                    onClick={() => onChange(bpm + 10)}
                >
                    <Plus className="size-5" />
                </button>
            </div>
        </div>
    );
}

export function RhythmTapper() {
    const [params] = useSearchParams();
    const mode = MODES.find(({ id }) => id === params.get('ov'))?.id ?? 'noter';
    const [level, setLevel] = useState(1);
    const [bpm, setBpm] = useState(80);
    const [delayMs, setDelayMs] = useState(loadDelay);
    const [progress, setProgress] = useState(loadProgress);

    const changeDelay = (ms: number) => {
        saveDelay(ms);
        setDelayMs(ms);
    };

    return (
        <div
            className="mx-auto flex max-w-side flex-col gap-5 pb-10"
            onClick={(e) => {
                // En knapp som er klikket med mus, beholder fokus og ville tatt neste mellomrom.
                // Med tastatur er detail 0, og da skal fokus bli stående.
                if (e.detail > 0 && document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                }
            }}
        >
            <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
                <PageTitle>Rytmetrening</PageTitle>
                <Tabs label="Øvelser" items={MODES} active={mode} replace />
            </header>

            <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
                {mode === 'metronom' ? (
                    <p className="max-w-xl text-lg text-dempet">
                        Klarer du å holde pulsen? Start rolig, og øk tempoet når det sitter.
                    </p>
                ) : (
                    <Choices
                        label="Nivå"
                        value={String(level)}
                        onChange={(id) => setLevel(Number(id))}
                        options={LEVELS.map(({ id, name }) => {
                            const stars = starsFor(progress[id].bestScore);
                            return {
                                id: String(id),
                                label: `${id}. ${name}`,
                                hint: '★'.repeat(stars) + '☆'.repeat(3 - stars),
                            };
                        })}
                    />
                )}
                <TempoStepper bpm={bpm} onChange={setBpm} />
            </div>

            {mode === 'metronom' ? (
                <MetronomeMode bpm={bpm} delayMs={delayMs} />
            ) : (
                <PhraseMode
                    key={`${mode}-${level}`}
                    level={level}
                    bpm={bpm}
                    echo={mode === 'herm'}
                    delayMs={delayMs}
                    onDelayChange={changeDelay}
                    onScore={(at, score) => setProgress(recordAttempt(at, score))}
                    onNextLevel={() => setLevel(level + 1)}
                />
            )}

            {delayMs !== 0 && (
                <p className="text-under text-dempet">
                    Lyden er rettet opp med {delayMs} ms.{' '}
                    <button
                        type="button"
                        onClick={() => changeDelay(0)}
                        className="focus-ring font-bold text-aksent underline"
                    >
                        Slå av
                    </button>
                </p>
            )}
        </div>
    );
}
