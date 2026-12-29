import { useEffect, useState, useSyncExternalStore } from 'react';
import { ArrowLeft, Settings2, Square } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Highway } from './Highway';
import type { InputState } from './inputs';
import { padsIn } from './groove';
import type { Summary } from './judge';
import { levelOf, nextLesson, starsAt, type Lesson } from './lessons';
import { Pads } from './Pads';
import { PlayingPanel, ReadyPanel } from './Panel';
import { Practice, type PracticeSettings, type Stroke } from './practice';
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
});

const RAMP_WAIT_MS = 2600;
const MAX_OVER = 1.15;

/** Øvelsen i fullskjerm: panelet til venstre, banen og trommene til høyre. */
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
    const running = phase === 'demo' || phase === 'play' || phase === 'steps';
    const anyPad = saved.source === 'mik';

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
    }, [covered, navigate, practice]);

    const stars = starsAt(lesson, saved.best[lesson.id]);
    const level = levelOf(lesson);
    const handheld = saved.source === 'midi' || saved.source === 'mik';
    const lost = handheld && !['klar', 'venter', 'av'].includes(input.status);
    const panel = { practice, state, saved, onSaved };
    const opens = lesson.groove.notes.some(({ kind }) => kind === 'open');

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
                    aria-label={`${stars} av 3 stjerner`}
                    className="hidden tracking-wider sm:inline"
                >
                    <span className="text-gul">{'★'.repeat(stars)}</span>
                    <span className="text-white/30">{'★'.repeat(3 - stars)}</span>
                </span>
                <div className="ml-auto flex items-center gap-2">
                    {running && (
                        <button
                            type="button"
                            onClick={() => practice.stop()}
                            className="focus-ring flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-bold text-blekk lg:hidden"
                        >
                            <Square className="size-4 fill-current" /> Stopp
                        </button>
                    )}
                    <div
                        role="group"
                        aria-label="Visning"
                        className={`rounded-full bg-white/12 p-1 ${running ? 'hidden lg:flex' : 'flex'}`}
                    >
                        {(['bane', 'noter'] as const).map((view) => (
                            <button
                                key={view}
                                type="button"
                                aria-pressed={saved.view === view}
                                onClick={() => onSaved({ view })}
                                className={`focus-ring min-h-9 rounded-full px-3.5 text-under font-bold ${
                                    saved.view === view ? 'bg-white text-blekk' : 'text-white'
                                }`}
                            >
                                {view === 'bane' ? 'Bane' : 'Noter'}
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={onSetup}
                        className="focus-ring flex min-h-11 items-center gap-2 rounded-full px-2.5 font-bold hover:bg-white/12"
                    >
                        <Settings2 className="size-5" />
                        <span className="sr-only xl:not-sr-only">Oppsett</span>
                    </button>
                </div>
            </header>

            <div className="relative flex min-h-0 flex-1">
                <aside
                    className={`${
                        running ? 'hidden lg:block' : 'absolute inset-0 z-10 lg:static'
                    } shrink-0 overflow-y-auto bg-blekk p-4 lg:w-90 lg:border-r lg:border-white/12`}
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
                    <div className="mx-auto h-full max-w-md">
                        {phase === 'done' && summary ? (
                            <Result
                                lesson={lesson}
                                bpm={bpm}
                                summary={summary}
                                helped={state.helped.length > 0}
                                anyPad={anyPad}
                                rampTo={rampTo}
                                onPlay={play}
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
                        ) : running ? (
                            <PlayingPanel {...panel} />
                        ) : (
                            <ReadyPanel {...panel} />
                        )}
                    </div>
                </aside>

                <section className="flex min-w-0 flex-1 flex-col gap-2 p-3" aria-label="Øvelsen">
                    <div className="relative mx-auto min-h-0 w-full max-w-5xl flex-1">
                        {saved.view === 'bane' ? (
                            <Highway practice={practice} />
                        ) : (
                            <Sheet practice={practice} />
                        )}
                        {state.count !== null && (
                            <span
                                key={state.count}
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 grid place-items-center text-[9rem] leading-none font-extrabold text-gul motion-safe:animate-pulse"
                            >
                                {state.count}
                            </span>
                        )}
                        {phase === 'play' && state.streak >= 8 && (
                            <span className="absolute top-2 right-2 rounded-full bg-gul px-3 py-1 font-extrabold text-blekk tabular-nums lg:hidden">
                                {state.streak} på rad
                            </span>
                        )}
                        {state.part && (
                            <span className="absolute top-2 left-12 rounded-full bg-white px-3 py-1 font-extrabold text-blekk lg:hidden">
                                {state.part}
                            </span>
                        )}
                    </div>
                    <div className="mx-auto w-full max-w-5xl">
                        <Pads
                            pads={padsIn(lesson.groove)}
                            withOpen={opens}
                            showKeys={saved.source === 'tast'}
                            onStroke={(stroke) => practice.stroke(stroke)}
                        />
                    </div>
                </section>
            </div>
        </div>
    );
}
