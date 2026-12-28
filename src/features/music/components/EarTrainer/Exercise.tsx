import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Volume2 } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import { AnswerCard, type CardState } from './AnswerCard';
import { Keyboard } from './Keyboard';
import {
    beatAtTime,
    nextQuestion,
    notesFor,
    optionOf,
    ROUND_LENGTH,
    starsFor,
    type Level,
    type Mode,
    type Question,
} from './logic/exercises';
import { playNotes, preparePiano, stopSound } from './logic/sounds';

export interface RoundAnswer {
    option: string;
    correct: boolean;
}

interface ExerciseProps {
    mode: Mode;
    level: Level;
    onAnswer: (answer: RoundAnswer) => void;
    onRoundDone: (correct: number) => void;
    onNextLevel?: () => void;
}

/** intro: bli kjent med lydene. ask: gjett. told: fasit. done: runden er ferdig. */
type Phase = 'intro' | 'ask' | 'told' | 'done';

interface Playing {
    option: string;
    /** Alle tonene som slås an akkurat nå. */
    keys: number[];
    at: number;
}

/** Så lenge vises et riktig svar før neste lyd kommer. */
const GO_ON_MS = 1500;

export function Exercise({ mode, level, onAnswer, onRoundDone, onNextLevel }: ExerciseProps) {
    const [phase, setPhase] = useState<Phase>('intro');
    const [question, setQuestion] = useState<Question>(() => nextQuestion(mode, level, []));
    const [picked, setPicked] = useState<string | null>(null);
    const [round, setRound] = useState<RoundAnswer[]>([]);
    const [playing, setPlaying] = useState<Playing | null>(null);
    const nextTimer = useRef(0);

    const options = level.options.map((id) => optionOf(mode, id));
    const right = optionOf(mode, question.answer);
    const wasRight = picked === question.answer;
    const correct = round.filter((answer) => answer.correct).length;

    useEffect(() => {
        void preparePiano();
        return () => {
            window.clearTimeout(nextTimer.current);
            stopSound();
        };
    }, []);

    const play = (optionId: string, from: Question = question) => {
        const notes = notesFor(mode, optionId, from);
        void playNotes(notes, (i) =>
            setPlaying(
                i === null
                    ? null
                    : {
                          option: optionId,
                          keys: notes
                              .filter((note) => note.at === notes[i].at)
                              .map((note) => note.midi),
                          at: notes[i].at,
                      }
            )
        );
    };

    const ask = (earlier: RoundAnswer[]) => {
        const next = nextQuestion(
            mode,
            level,
            earlier.map((answer) => answer.option)
        );
        setQuestion(next);
        setPicked(null);
        setPlaying(null);
        setPhase('ask');
        play(next.answer, next);
    };

    const startRound = () => {
        setRound([]);
        ask([]);
    };

    const goOn = (answers: RoundAnswer[] = round) => {
        window.clearTimeout(nextTimer.current);
        if (answers.length < ROUND_LENGTH) {
            ask(answers);
            return;
        }
        stopSound();
        setPlaying(null);
        setPhase('done');
        onRoundDone(answers.filter((answer) => answer.correct).length);
    };

    const choose = (optionId: string) => {
        if (phase !== 'ask') {
            // Utenom gjettingen spiller kortene lyden sin, så eleven kan sammenligne.
            if (phase !== 'told' || !wasRight) play(optionId);
            return;
        }
        const answer = { option: question.answer, correct: optionId === question.answer };
        const answers = [...round, answer];
        setRound(answers);
        setPicked(optionId);
        setPhase('told');
        onAnswer(answer);
        play(question.answer);
        if (answer.correct) nextTimer.current = window.setTimeout(() => goOn(answers), GO_ON_MS);
    };

    const mainAction = () => {
        if (phase === 'intro' || phase === 'done') startRound();
        else if (phase === 'ask') play(question.answer);
        else goOn();
    };

    const onKey = useRef<(e: KeyboardEvent) => void>(() => undefined);
    useEffect(() => {
        onKey.current = (e) => {
            const target = e.target instanceof HTMLElement ? e.target : null;
            if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
            if (target?.closest('input, textarea, select')) return;
            const option = options[Number(e.key) - 1];
            if (option) choose(option.id);
            else if (e.code === 'Space' && !target?.closest('button, a')) {
                e.preventDefault();
                mainAction();
            }
        };
    });
    useEffect(() => {
        const listen = (e: KeyboardEvent) => onKey.current(e);
        window.addEventListener('keydown', listen);
        return () => window.removeEventListener('keydown', listen);
    }, []);

    const cardState = useCallback(
        (id: string): CardState => {
            if (phase !== 'told') return 'open';
            if (id === question.answer) return 'right';
            return id === picked ? 'wrong' : 'faded';
        },
        [phase, question.answer, picked]
    );

    // Før eleven har svart, lyser bare den første tonen. Resten skal eleven høre.
    const open = phase !== 'ask';
    const keys = right.steps.map((step) => question.root + step);
    const marked = phase === 'told' ? keys : phase === 'ask' ? [question.root] : [];
    const sounding = (playing?.keys ?? []).filter((midi) => open || midi === question.root);

    let heading = mode.question;
    if (phase === 'intro') heading = 'Bli kjent med lydene';
    if (phase === 'told') heading = wasRight ? 'Riktig!' : `Det var ${right.name.toLowerCase()}`;
    if (phase === 'done') heading = `${correct} av ${ROUND_LENGTH} riktige`;

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-flate bg-band px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                    <h2 className="text-seksjon text-blekk" aria-live="polite">
                        {heading}
                    </h2>
                    {phase !== 'intro' && (
                        <ol className="flex gap-1.5" aria-label={`${correct} riktige så langt`}>
                            {Array.from({ length: ROUND_LENGTH }, (_, i) => {
                                const answer = round[i];
                                const color = !answer
                                    ? 'bg-linje'
                                    : answer.correct
                                      ? 'bg-green-700'
                                      : 'bg-rose-700';
                                return <li key={i} className={`h-3 w-6 rounded-full ${color}`} />;
                            })}
                        </ol>
                    )}
                </div>

                <div className="mt-4 grid items-center gap-6 lg:grid-cols-[19rem_1fr]">
                    <div className="flex flex-col items-start gap-3">
                        {phase === 'done' ? (
                            <RoundResult round={round} mode={mode} />
                        ) : (
                            <p className="text-lg leading-snug text-blekk">
                                {phase === 'intro' && mode.intro}
                                {phase === 'ask' && 'Lytt, og trykk på svaret under.'}
                                {phase === 'told' &&
                                    (wasRight
                                        ? right.hint
                                        : 'Trykk på kortene og hør forskjellen.')}
                            </p>
                        )}
                        <div className="flex flex-wrap gap-2">
                            {(phase === 'intro' || phase === 'done') && (
                                <Button onClick={startRound}>
                                    {phase === 'intro' ? 'Start runden' : 'Ny runde'}
                                </Button>
                            )}
                            {phase === 'done' && correct >= 7 && onNextLevel && (
                                <Button variant="aksent" onClick={onNextLevel}>
                                    Neste nivå
                                </Button>
                            )}
                            {phase === 'ask' && (
                                <Button
                                    onClick={() => play(question.answer)}
                                    icon={<Volume2 className="size-5" />}
                                >
                                    Hør igjen
                                </Button>
                            )}
                            {phase === 'told' && (
                                <Button
                                    onClick={() => goOn()}
                                    icon={<ArrowRight className="size-5" />}
                                >
                                    Neste
                                </Button>
                            )}
                        </div>
                    </div>

                    {mode.id === 'rhythm' ? (
                        <BeatRow
                            beats={
                                phase === 'ask'
                                    ? null
                                    : optionOf(mode, playing?.option ?? question.answer).steps[0]
                            }
                            at={playing?.at ?? null}
                        />
                    ) : (
                        <Keyboard marked={marked} sounding={sounding} />
                    )}
                </div>
            </div>

            <div
                className={`grid gap-2.5 sm:grid-cols-2 ${
                    options.length > 6 ? 'lg:grid-cols-5 xl:grid-cols-7' : 'lg:grid-cols-3'
                }`}
            >
                {options.map((option, i) => (
                    <AnswerCard
                        key={option.id}
                        mode={mode.id}
                        option={option}
                        shortcut={i + 1}
                        compact={options.length > 6}
                        state={cardState(option.id)}
                        playing={open && playing?.option === option.id}
                        onClick={() => choose(option.id)}
                    />
                ))}
            </div>
        </div>
    );
}

/** Slagene i takten. Mens eleven gjetter, pulserer bare én sirkel, så svaret ikke vises. */
function BeatRow({ beats, at }: { beats: number | null; at: number | null }) {
    const active = at === null ? null : beatAtTime(at, beats ?? 1);
    return (
        <div className="flex h-40 items-center justify-center gap-4" aria-hidden="true">
            {Array.from({ length: beats ?? 1 }, (_, i) => {
                const on = beats !== null && active === i;
                return (
                    <motion.span
                        key={beats === null ? `puls-${at}` : i}
                        initial={beats === null && at !== null ? { scale: 1.12 } : false}
                        animate={{ scale: on ? 1.12 : 1 }}
                        transition={{ duration: 0.12 }}
                        className={`grid place-items-center rounded-full text-3xl font-extrabold ${
                            i === 0 ? 'size-24' : 'size-16'
                        } ${on ? 'bg-aksent text-white' : 'bg-side text-dempet'}`}
                    >
                        {beats === null ? '?' : i + 1}
                    </motion.span>
                );
            })}
        </div>
    );
}

function RoundResult({ round, mode }: { round: RoundAnswer[]; mode: Mode }) {
    const stars = starsFor(round.filter((answer) => answer.correct).length);
    const missed = [...new Set(round.filter((a) => !a.correct).map((a) => a.option))].map((id) =>
        optionOf(mode, id).name.toLowerCase()
    );

    useEffect(() => {
        if (stars < 3 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        void import('canvas-confetti').then(({ default: confetti }) =>
            confetti({ particleCount: 70, spread: 75, origin: { x: 0.25, y: 0.6 } })
        );
    }, [stars]);

    return (
        <div>
            <div className="flex gap-1" role="img" aria-label={`${stars} av 3 stjerner`}>
                {[1, 2, 3].map((n) => (
                    <motion.span
                        key={n}
                        initial={{ scale: 0, rotate: -40 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 14,
                            delay: n * 0.12,
                        }}
                    >
                        <Star
                            className={`size-9 ${n <= stars ? 'fill-gul text-fag-historie-sterk' : 'fill-pille text-linje'}`}
                            strokeWidth={1.5}
                        />
                    </motion.span>
                ))}
            </div>
            <p className="mt-2 text-lg leading-snug text-blekk">
                {missed.length === 0
                    ? 'Du hørte alt riktig!'
                    : `Øv mer på ${new Intl.ListFormat('nb').format(missed.slice(0, 3))}.`}
            </p>
        </div>
    );
}
