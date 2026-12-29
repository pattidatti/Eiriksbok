import { Ear, Footprints, Minus, Play, Plus, SlidersHorizontal, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '../../../components/ui/Button';
import { KIT, padColor } from './kit';
import { starSpeeds, starsAt } from './lessons';
import type { Practice, PracticeState } from './practice';
import type { Saved } from './storage';

const SOFT = 'pressable focus-ring bg-white/12 text-white hover:bg-white/20';
const ROUND_BUTTON = `${SOFT} grid size-11 shrink-0 place-items-center rounded-full`;
const WAY_BUTTON = `${SOFT} flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-3 font-bold whitespace-nowrap`;
const SPEED_NAMES = ['Sakte', 'Middels', 'Full fart'];

/** En bryter i panelet: metronom, band, øk farten. */
function Switch({
    on,
    onChange,
    children,
}: {
    on: boolean;
    onChange: (on: boolean) => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={on}
            onClick={() => onChange(!on)}
            className="focus-ring flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-1 text-left font-bold text-white"
        >
            {children}
            <span
                className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                    on ? 'bg-gul' : 'bg-white/25'
                }`}
            >
                <span
                    className={`size-5 rounded-full transition-transform ${
                        on ? 'translate-x-5 bg-blekk' : 'bg-white'
                    }`}
                />
            </span>
        </button>
    );
}

interface PanelProps {
    practice: Practice;
    state: PracticeState;
    saved: Saved;
}

/** Før eleven begynner: ett tips, tre farter og en stor knapp. */
export function ReadyCard({ practice, state, saved, onMore }: PanelProps & { onMore: () => void }) {
    const { lesson } = practice;
    const stars = starsAt(lesson, saved.best[lesson.id]);
    return (
        <div className="flex flex-col gap-3">
            <p className="text-center text-lg leading-snug text-white">
                {state.stepsDone ? 'Nå kan du rekkefølgen. Prøv å spille den i takt!' : lesson.tip}
            </p>
            {state.failed && (
                <p role="alert" className="rounded-xl bg-korall px-4 py-3 font-bold text-blekk">
                    Vi fikk ikke hentet lydene. Sjekk nettet, og trykk på Spill en gang til.
                </p>
            )}
            <div role="group" aria-label="Fart" className="flex gap-2">
                {starSpeeds(lesson).map((speed, i) => (
                    <button
                        key={speed}
                        type="button"
                        aria-pressed={state.bpm === speed}
                        aria-label={`${SPEED_NAMES[i]}, ${i + 1} av 3 stjerner${stars > i ? ', klart' : ''}`}
                        onClick={() => practice.setBpm(speed)}
                        className={`pressable focus-ring min-h-12 flex-1 rounded-xl leading-tight font-bold ${
                            state.bpm === speed
                                ? 'bg-white text-blekk'
                                : 'bg-white/12 text-white hover:bg-white/20'
                        }`}
                    >
                        {SPEED_NAMES[i]}
                        <span
                            className={`block text-sm ${
                                stars <= i
                                    ? 'opacity-60'
                                    : state.bpm === speed
                                      ? 'text-fag-historie-tekst'
                                      : 'text-gul'
                            }`}
                        >
                            {(stars > i ? '★' : '☆').repeat(i + 1)}
                        </span>
                    </button>
                ))}
            </div>
            <Button
                variant="gul"
                disabled={state.loading}
                onClick={() => void practice.start('play')}
                icon={<Play className="size-6 fill-current" />}
                className="min-h-14 text-xl"
            >
                {state.loading ? 'Henter lyd …' : 'Spill'}
            </Button>
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => void practice.start('demo')}
                    className={WAY_BUTTON}
                >
                    <Ear className="size-5" /> Hør først
                </button>
                {!lesson.concert && (
                    <button
                        type="button"
                        onClick={() => void practice.startSteps()}
                        className={WAY_BUTTON}
                    >
                        <Footprints className="size-5" /> Steg for steg
                    </button>
                )}
                <button
                    type="button"
                    onClick={onMore}
                    aria-label="Flere valg"
                    className={ROUND_BUTTON}
                >
                    <SlidersHorizontal className="size-5" />
                </button>
            </div>
        </div>
    );
}

interface MoreProps extends PanelProps {
    onSaved: (change: Partial<Saved>) => void;
    onSetup: () => void;
    onClose: () => void;
}

/** Alt eleven kan stille på, men ikke trenger for å spille. */
export function MorePanel({ practice, state, saved, onSaved, onSetup, onClose }: MoreProps) {
    const { lesson, pads } = practice;
    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <h2 className="text-dor text-white">Flere valg</h2>
                <button
                    type="button"
                    autoFocus
                    onClick={onClose}
                    aria-label="Lukk"
                    className={ROUND_BUTTON}
                >
                    <X className="size-5" />
                </button>
            </div>
            <div className="flex items-center justify-between gap-2 text-white">
                <button
                    type="button"
                    aria-label="Saktere"
                    onClick={() => practice.setBpm(state.bpm - 2)}
                    className={ROUND_BUTTON}
                >
                    <Minus className="size-5" />
                </button>
                <span className="font-bold tabular-nums">{state.bpm} slag i minuttet</span>
                <button
                    type="button"
                    aria-label="Fortere"
                    onClick={() => practice.setBpm(state.bpm + 2)}
                    className={ROUND_BUTTON}
                >
                    <Plus className="size-5" />
                </button>
            </div>
            {pads.length > 1 && (
                <fieldset>
                    <legend className="mb-2 font-bold text-himmel">
                        For mye? La maskinen spille
                    </legend>
                    <div className="flex flex-wrap gap-1.5">
                        {pads.map((id) => {
                            const on = state.helped.includes(id);
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    aria-pressed={on}
                                    onClick={() => practice.toggleHelp(id)}
                                    className={`pressable focus-ring flex min-h-11 items-center gap-2 rounded-full px-3.5 text-under font-bold ${
                                        on
                                            ? 'bg-white text-blekk'
                                            : 'bg-white/12 text-white hover:bg-white/20'
                                    }`}
                                >
                                    <span
                                        className="size-3 rounded-full"
                                        style={{ background: padColor(id) }}
                                    />
                                    {KIT[id].short}
                                </button>
                            );
                        })}
                    </div>
                </fieldset>
            )}
            <div className="border-t border-white/15 pt-2">
                <Switch on={saved.band} onChange={(band) => onSaved({ band })}>
                    Band
                </Switch>
                <Switch on={saved.click} onChange={(click) => onSaved({ click })}>
                    Metronom
                </Switch>
                {!lesson.concert && (
                    <Switch on={saved.ramp} onChange={(ramp) => onSaved({ ramp })}>
                        Øk farten av seg selv
                    </Switch>
                )}
                <Switch
                    on={saved.view === 'noter'}
                    onChange={(on) => onSaved({ view: on ? 'noter' : 'bane' })}
                >
                    Les noter i stedet
                </Switch>
            </div>
            <Button variant="lys" onClick={onSetup}>
                Jeg har ekte trommer
            </Button>
        </div>
    );
}
