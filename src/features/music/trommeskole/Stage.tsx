import { useEffect, useState, useSyncExternalStore } from 'react';
import { ArrowLeft, Settings2, Square } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { KitStage } from './KitStage';
import type { InputState } from './inputs';
import type { Summary } from './judge';
import { levelOf, nextLesson, starsAt, type Lesson } from './lessons';
import { MorePanel, ReadyCard } from './Panel';
import { Practice, type PracticeSettings, type Stroke } from './practice';
import { Progress } from './Progress';
import { Result } from './Result';
import { Sheet } from './Sheet';
import { hasOwnSound, useStrokes } from './strokes';
import { delayFor, type Saved } from './storage';

interface StageProps {
    lesson: Lesson;
    saved: Saved;
    onSaved: (change: Partial<Saved>) => void;
    onPassed: (lesson: Lesson, bpm: number, summary: Summary) => void;
    onSetup: () => void;
    /** Oppsettet ligger over, så tastene skal ikke styre øvelsen. */
    covered: boolean;
    input: InputState;
}

const settingsFrom = (saved: Saved): PracticeSettings => ({
    click: saved.click,
    band: saved.band,
    delayMs: delayFor(saved),
    anyPad: saved.source === 'mik',
    ownSound: hasOwnSound(saved),
    shape: saved.source === 'tast' || saved.source === 'skjerm',
});

const RAMP_WAIT_MS = 2600;
const MAX_OVER = 1.15;

/** Øvelsen i fullskjerm: trommesettet fyller skjermen, og resten ligger oppå. */
export function Stage(props: StageProps) {
    const { lesson, saved, onSaved, onPassed, onSetup, covered, input } = props;
    const navigate = useNavigate();
    const [practice] = useState(
        () => new Practice(lesson, saved.best[lesson.id] ?? 0, settingsFrom(saved))
    );
    useEffect(() => {
        practice.whenDone((summary, bpm, helped) => {
            if (summary.passed && !helped) onPassed(lesson, bpm, summary);
        });
    }, [practice, lesson, onPassed]);
    const state = useSyncExternalStore(practice.subscribe, practice.getState);
    const { phase, summary, bpm } = state;
    const [more, setMore] = useState(false);
    const running = phase === 'demo' || phase === 'play' || phase === 'steps';

    useEffect(() => practice.configure(settingsFrom(saved)), [practice, saved]);
    useEffect(() => () => practice.stop(), [practice]);
    useStrokes((stroke: Stroke) => {
        if (!covered) practice.stroke(stroke);
    });

    // Oppsettet eller en annen fane tar over: da skal ikke runden gå videre alene.
    useEffect(() => {
        if (covered && practice.running) practice.stop();
        const hide = () => document.hidden && practice.running && practice.stop();
        document.addEventListener('visibilitychange', hide);
        return () => document.removeEventListener('visibilitychange', hide);
    }, [covered, practice]);

    const play = (speed: number) => {
        practice.setBpm(speed);
        void practice.start('play');
    };
    const leave = () => navigate('/musikk/trommeskolen', { replace: true });
    const goNext = () => {
        const next = nextLesson(lesson);
        if (next) navigate(`?ov=${next.id}`, { replace: true });
        else leave();
    };

    const step = Math.max(2, Math.round(lesson.bpm * 0.04));
    const rampTo =
        saved.ramp && !lesson.concert && phase === 'done' && summary && summary.hit > 0
            ? Math.min(
                  Math.round(lesson.bpm * MAX_OVER),
                  Math.max(30, bpm + (summary.passed ? step : -step))
              )
            : null;
    useEffect(() => {
        if (rampTo === null || covered) return;
        const timer = window.setTimeout(() => {
            practice.setBpm(rampTo);
            void practice.start('play');
        }, RAMP_WAIT_MS);
        return () => window.clearTimeout(timer);
    }, [practice, rampTo, covered]);

    useEffect(() => {
        if (covered) return;
        const listen = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (practice.running) practice.stop();
                else if (more) setMore(false);
                else navigate('/musikk/trommeskolen', { replace: true });
            }
            const onButton =
                e.target instanceof HTMLElement && e.target.closest('button, a') !== null;
            if (
                e.key === 'Enter' &&
                !e.repeat &&
                !onButton &&
                practice.getState().phase === 'idle'
            ) {
                void practice.start('play');
            }
        };
        window.addEventListener('keydown', listen);
        return () => window.removeEventListener('keydown', listen);
    }, [covered, more, navigate, practice]);

    const stars = starsAt(lesson, saved.best[lesson.id]);
    const level = levelOf(lesson);
    const handheld = saved.source === 'midi' || saved.source === 'mik';
    const lost = handheld && !['klar', 'venter', 'av'].includes(input.status);
    const panel = { practice, state, saved };
    const notes = saved.view === 'noter';

    return (
        <div className="fixed inset-0 z-40 flex flex-col bg-blekk text-white">
            <header className="flex h-14 shrink-0 items-center gap-3 border-b border-white/12 px-3 sm:px-4">
                <button
                    type="button"
                    onClick={leave}
                    className="focus-ring flex min-h-11 items-center gap-2 rounded-full px-2 font-bold"
                >
                    <ArrowLeft className="size-5" />
                    <span className="hidden sm:inline">Øvelsene</span>
                    <span className="sr-only sm:hidden">Tilbake til øvelsene</span>
                </button>
                <h1 className="min-w-0 truncate text-lg font-extrabold">{lesson.name}</h1>
                <span className="hidden text-himmel md:inline">
                    Nivå {level.id}, øvelse {level.lessons.indexOf(lesson) + 1} av{' '}
                    {level.lessons.length}
                </span>
                <span
                    role="img"
                    aria-label={`${stars} av 3 stjerner`}
                    className="hidden tracking-wider sm:inline"
                >
                    <span className="text-gul">{'★'.repeat(stars)}</span>
                    <span className="text-white/30">{'★'.repeat(3 - stars)}</span>
                </span>
                <div className="ml-auto flex items-center gap-2">
                    {running ? (
                        <button
                            type="button"
                            onClick={() => practice.stop()}
                            className="focus-ring flex min-h-11 items-center gap-2 rounded-full bg-white px-5 font-bold text-blekk"
                        >
                            <Square className="size-4 fill-current" /> Stopp
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={onSetup}
                            className="focus-ring flex min-h-11 items-center gap-2 rounded-full px-2.5 font-bold hover:bg-white/12"
                        >
                            <Settings2 className="size-5" />
                            <span className="sr-only sm:not-sr-only">Oppsett</span>
                        </button>
                    )}
                </div>
            </header>

            <Progress practice={practice} />
            <section className="relative flex min-h-0 flex-1 flex-col" aria-label="Øvelsen">
                {notes && (
                    <div className="mx-auto min-h-0 w-full max-w-5xl flex-1 p-3 pb-0">
                        <Sheet practice={practice} />
                    </div>
                )}
                <div className={notes ? 'h-[44%] shrink-0' : 'min-h-0 flex-1'}>
                    <KitStage
                        practice={practice}
                        showKeys={saved.source === 'tast'}
                        falling={!notes}
                    />
                </div>

                {state.count !== null && (
                    <span
                        key={state.count}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-[8%] text-center text-[9rem] leading-none font-extrabold text-gul motion-safe:animate-pulse"
                    >
                        {state.count}
                    </span>
                )}
                {running && (
                    <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-end">
                        {phase === 'play' ? (
                            <p className="text-right" aria-hidden="true">
                                {state.part && (
                                    <span className="block text-lg font-extrabold text-white">
                                        {state.part}
                                    </span>
                                )}
                                <span className="block text-5xl leading-none font-extrabold text-gul tabular-nums sm:text-6xl">
                                    {state.streak}
                                </span>
                                <span className="font-bold text-himmel">på rad</span>
                            </p>
                        ) : (
                            <p className="max-w-60 rounded-2xl bg-white px-4 py-2 font-bold text-blekk">
                                {phase === 'demo'
                                    ? (state.part ?? 'Hør og se')
                                    : 'Slå på det som lyser. Alt venter på deg.'}
                            </p>
                        )}
                    </div>
                )}

                {!running && (
                    <div
                        className={`pointer-events-none absolute inset-0 z-10 flex justify-center overflow-y-auto p-3 ${
                            phase === 'done' ? 'bg-blekk/70' : ''
                        }`}
                    >
                        <div
                            className={`pointer-events-auto ${phase === 'done' ? 'my-auto' : 'mb-auto'} w-full max-w-lg rounded-flate border border-white/15 bg-blekk p-4 shadow-2xl sm:p-5`}
                        >
                            {lost && (
                                <button
                                    type="button"
                                    onClick={onSetup}
                                    className="focus-ring mb-4 w-full rounded-xl bg-gul px-4 py-3 text-left font-bold text-blekk"
                                >
                                    {saved.source === 'midi'
                                        ? 'Vi finner ikke el-trommene. Trykk her.'
                                        : 'Vi får ikke hørt deg. Trykk her.'}
                                </button>
                            )}
                            {phase === 'done' && summary ? (
                                <Result
                                    lesson={lesson}
                                    bpm={bpm}
                                    summary={summary}
                                    helped={state.helped.length > 0}
                                    source={saved.source}
                                    rampTo={rampTo}
                                    onPlay={play}
                                    onHear={() => void practice.start('demo')}
                                    onSteps={
                                        lesson.concert
                                            ? undefined
                                            : () => void practice.startSteps()
                                    }
                                    onBack={() => {
                                        practice.stop();
                                        if (summary.passed)
                                            state.helped.forEach((id) => practice.toggleHelp(id));
                                    }}
                                    onNext={goNext}
                                    onFixDelay={() => {
                                        onSaved({
                                            delay: {
                                                ...saved.delay,
                                                [saved.source]: Math.round(
                                                    delayFor(saved) + summary.medianMs
                                                ),
                                            },
                                        });
                                        practice.stop();
                                    }}
                                />
                            ) : more ? (
                                <MorePanel
                                    {...panel}
                                    onSaved={onSaved}
                                    onSetup={onSetup}
                                    onClose={() => setMore(false)}
                                />
                            ) : (
                                <ReadyCard {...panel} onMore={() => setMore(true)} />
                            )}
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}
