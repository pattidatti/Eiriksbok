import { Ear, Footprints, Minus, Play, Plus, Square } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '../../../components/ui/Button';
import { KIT, padColor } from './kit';
import { starSpeeds, starsAt } from './lessons';
import type { Practice, PracticeState } from './practice';
import type { Saved } from './storage';

const SOFT = 'pressable focus-ring bg-white/12 text-white hover:bg-white/20';
const ROUND_BUTTON = `${SOFT} grid size-11 shrink-0 place-items-center rounded-full`;
const WAY_BUTTON = `${SOFT} flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-3 font-bold whitespace-nowrap`;

/** En bryter i panelet: metronom, band, øk farten. */
export function Switch({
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
    onSaved: (change: Partial<Saved>) => void;
}

/** Før eleven begynner: hva kroppen skal gjøre, hvor fort, og hvordan. */
export function ReadyPanel({ practice, state, saved, onSaved }: PanelProps) {
    const { lesson, pads } = practice;
    const speeds = starSpeeds(lesson);
    const stars = starsAt(lesson, saved.best[lesson.id]);
    return (
        <div className="flex flex-col gap-4">
            <p className="text-lg leading-snug text-white">
                {state.stepsDone ? 'Nå kan du rekkefølgen. Prøv å spille den i takt!' : lesson.tip}
            </p>
            {state.failed && (
                <p role="alert" className="rounded-xl bg-korall px-4 py-3 font-bold text-blekk">
                    Vi fikk ikke hentet lydene. Sjekk nettet, og trykk på Spill en gang til.
                </p>
            )}
            <div className="flex flex-col gap-2">
                <Button
                    variant="gul"
                    disabled={state.loading}
                    onClick={() => void practice.start('play')}
                    icon={<Play className="size-5 fill-current" />}
                    className="min-h-14 text-lg"
                >
                    {state.loading ? 'Henter lyd …' : 'Spill'}
                </Button>
                <div className="flex gap-2">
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
                </div>
            </div>

            <fieldset>
                <legend className="mb-2 font-bold text-himmel">Fart</legend>
                <div className="flex gap-1.5">
                    {speeds.map((speed, i) => (
                        <button
                            key={speed}
                            type="button"
                            aria-pressed={state.bpm === speed}
                            aria-label={`${speed} slag i minuttet, ${i + 1} stjerner${stars > i ? ', klart' : ''}`}
                            onClick={() => practice.setBpm(speed)}
                            className={`pressable focus-ring min-h-14 flex-1 rounded-xl leading-tight font-extrabold ${
                                state.bpm === speed
                                    ? 'bg-white text-blekk'
                                    : 'bg-white/12 text-white hover:bg-white/20'
                            }`}
                        >
                            <span className="block text-lg tabular-nums">{speed}</span>
                            <span
                                className={`block text-sm ${
                                    stars > i
                                        ? state.bpm === speed
                                            ? 'text-fag-historie-tekst'
                                            : 'text-gul'
                                        : 'opacity-60'
                                }`}
                            >
                                {(stars > i ? '★' : '☆').repeat(i + 1)}
                            </span>
                        </button>
                    ))}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-white">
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
            </fieldset>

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

            <Mixer saved={saved} onSaved={onSaved} withRamp={!lesson.concert} />
        </div>
    );
}

function Mixer({
    saved,
    onSaved,
    withRamp,
}: Pick<PanelProps, 'saved' | 'onSaved'> & { withRamp: boolean }) {
    return (
        <div className="border-t border-white/15 pt-2">
            <Switch on={saved.band} onChange={(band) => onSaved({ band })}>
                Band
            </Switch>
            <Switch on={saved.click} onChange={(click) => onSaved({ click })}>
                Metronom
            </Switch>
            {withRamp && (
                <Switch on={saved.ramp} onChange={(ramp) => onSaved({ ramp })}>
                    Øk farten av seg selv
                </Switch>
            )}
        </div>
    );
}

/** Mens runden går. Lite å lese, for øynene skal være på banen. */
export function PlayingPanel({ practice, state, saved, onSaved }: PanelProps) {
    const demo = state.phase === 'demo';
    const steps = state.phase === 'steps';
    return (
        <div className="flex h-full flex-col gap-5">
            <Button
                variant="lys"
                onClick={() => practice.stop()}
                icon={<Square className="size-5 fill-current" />}
                className="min-h-14 shrink-0"
            >
                Stopp
            </Button>
            {demo && (
                <p className="text-lg text-white">Hør og se. Klapp gjerne med på skarptromma.</p>
            )}
            {steps && (
                <p className="text-lg text-white">
                    Banen venter på deg. Slå på det som ligger på streken. Ligger det to biter der,
                    slår du begge samtidig.
                </p>
            )}
            {state.phase === 'play' && (
                <div aria-hidden="true">
                    <p className="font-bold text-himmel">På rad</p>
                    <p className="text-7xl leading-none font-extrabold text-gul tabular-nums">
                        {state.streak}
                    </p>
                </div>
            )}
            {state.part && (
                <div>
                    <p className="font-bold text-himmel">Nå</p>
                    <p className="text-dor text-white">{state.part}</p>
                </div>
            )}
            {!steps && (
                <div className="mt-auto">
                    <Mixer saved={saved} onSaved={onSaved} withRamp={false} />
                </div>
            )}
        </div>
    );
}
