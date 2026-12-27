import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Shuffle, Square, Volume2 } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import { ensureAudioReady, startRun, stopRun, type RhythmRun } from '../../audio/rhythmTransport';
import { playTap } from '../../audio/clickSynths';
import { beatAt, useBeat } from '../../hooks/useBeat';
import { judgeTap, scorePhrase } from '../../lib/accuracy';
import { generatePattern, LEVELS, noteBeats } from '../../lib/rhythmGenerator';
import type { PhraseResult, Tap } from '../../lib/rhythmTypes';
import { BEATS_PER_BAR, PATTERN_BEATS } from '../../lib/rhythmTypes';
import { useProgressStore } from '../../../progress/useProgressStore';
import { RhythmStage, type StageHandle } from './RhythmStage';
import { ResultCard } from './ResultCard';
import { TapPad, type PadFlash } from './TapPad';
import { tapWord } from './feedback';

type Phase = 'idle' | 'listen' | 'play' | 'result';

interface PhraseModeProps {
    level: number;
    bpm: number;
    /** Hermegås: eleven hører rytmen og spiller den tilbake uten noter. */
    echo: boolean;
    delayMs: number;
    onDelayChange: (ms: number) => void;
    onScore: (level: number, score: number) => void;
    onNextLevel: () => void;
}

const LISTEN_END = BEATS_PER_BAR + PATTERN_BEATS;
/** Så lenge er startknappen av etter rytmen, så et sent trykk ikke starter den på nytt. */
const REST_MS = 900;
/** Er alle trykkene så mye for sene, er det trolig utstyret og ikke eleven. */
const GEAR_DELAY_MS = 70;

export function PhraseMode({
    level,
    bpm,
    echo,
    delayMs,
    onDelayChange,
    onScore,
    onNextLevel,
}: PhraseModeProps) {
    const [pattern, setPattern] = useState(() => generatePattern(level));
    const [phase, setPhase] = useState<Phase>('idle');
    const [run, setRun] = useState<RhythmRun | null>(null);
    const [taps, setTaps] = useState<Tap[]>([]);
    const [flash, setFlash] = useState<PadFlash | null>(null);
    const [result, setResult] = useState<PhraseResult | null>(null);
    const [resting, setResting] = useState(false);
    const stageRef = useRef<StageHandle>(null);
    const tapsRef = useRef<Tap[]>([]);

    const notes = noteBeats(pattern);
    // Hermegås: nedtelling, lytt, ny nedtelling, spill. Ellers bare nedtelling og spill.
    const playFrom = echo && phase === 'play' ? LISTEN_END + BEATS_PER_BAR : BEATS_PER_BAR;
    const total = playFrom + PATTERN_BEATS;

    const reset = useCallback(() => {
        stopRun();
        setRun(null);
        setPhase('idle');
        stageRef.current?.moveTo(0);
    }, []);

    useEffect(() => stopRun, []);

    useEffect(() => {
        if (!resting) return;
        const timer = window.setTimeout(() => setResting(false), REST_MS);
        return () => window.clearTimeout(timer);
    }, [resting]);

    const finish = () => {
        stopRun();
        setRun(null);
        const final = scorePhrase(notes, tapsRef.current);
        setResult(final);
        setPhase('result');
        setResting(true);
        onScore(level, final.score);
        useProgressStore.getState().recordActivity({
            kind: 'practice-game',
            activityId: echo ? `musikk/rytme/ekko/niv${level}` : `musikk/rytme/niv${level}`,
            subjectId: 'musikk',
            title: 'Rytmetrening',
            score: final.score / 100,
        });
    };

    const beat = useBeat(run, delayMs, (now) => {
        const listening = echo && phase === 'play' && now < LISTEN_END;
        stageRef.current?.moveTo(now - (listening ? BEATS_PER_BAR : playFrom));
        if (now < total + 0.3) return;
        if (phase === 'play') finish();
        else reset();
    });

    const begin = async (next: 'listen' | 'play') => {
        await ensureAudioReady();
        tapsRef.current = [];
        setTaps([]);
        setFlash(null);
        setResult(null);
        setPhase(next);
        const demo = next === 'listen' || echo;
        setRun(
            startRun({
                bpm,
                beats: next === 'play' && echo ? LISTEN_END + LISTEN_END : LISTEN_END,
                drumBeats: demo ? notes.map((n) => n + BEATS_PER_BAR) : [],
            })
        );
    };

    const handleTap = (atMs: number) => {
        if (!run) return;
        const at = beatAt(run, delayMs, atMs) - playFrom;
        // Et halvt slag for tidlig hører med til den første noten.
        if (at < -0.5) return;
        playTap();
        const tap = judgeTap(at, notes, tapsRef.current, run.secondsPerBeat);
        tapsRef.current = [...tapsRef.current, tap];
        setTaps(tapsRef.current);
        setFlash({ id: tapsRef.current.length, text: tapWord(tap), rating: tap.rating });
    };

    const newRhythm = () => {
        setPattern((previous) => generatePattern(level, previous));
        setTaps([]);
        setResult(null);
        setPhase('idle');
        stageRef.current?.moveTo(0);
    };

    const running = run !== null;
    const listening = phase === 'listen' || (echo && phase === 'play' && beat < LISTEN_END);
    const countingIn = phase === 'play' && !listening && beat < playFrom;
    const ratings =
        result?.ratings ?? notes.map((_, i) => taps.find((tap) => tap.note === i)?.rating);

    let padLabel = 'Start';
    let padHint = 'Trykk her eller på mellomrom';
    if (phase === 'result') padLabel = 'Prøv igjen';
    if (listening) {
        padLabel = 'Lytt';
        padHint = echo ? 'Snart er det din tur' : 'Se hvordan notene følger tromma';
    } else if (countingIn) {
        padLabel = echo ? 'Din tur om litt' : 'Gjør deg klar';
        padHint = 'Du starter på neste ener';
    } else if (phase === 'play') {
        padLabel = 'Trykk!';
        padHint = 'Mellomrom, klikk eller finger';
    }

    const gearDelay =
        result && result.medianMs >= GEAR_DELAY_MS && result.spreadMs < 40
            ? Math.round(result.medianMs)
            : null;

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-flate bg-band px-3 pt-3 pb-1 sm:px-5">
                <RhythmStage
                    ref={stageRef}
                    pattern={pattern}
                    hidden={echo && phase !== 'result'}
                    ratings={ratings}
                    taps={taps}
                />
            </div>

            <div className="grid items-start gap-x-8 gap-y-4 lg:grid-cols-2">
                <TapPad
                    label={padLabel}
                    hint={padHint}
                    live={phase === 'play' && !listening}
                    disabled={resting || phase === 'listen' || listening}
                    flash={flash}
                    onStart={() => void begin('play')}
                    onTap={handleTap}
                />

                <div className="flex min-h-36 flex-col justify-center gap-3">
                    {result ? (
                        <ResultCard result={result} />
                    ) : (
                        <p className="text-lg text-blekk">
                            {echo
                                ? 'Hør på tromma i to takter. Så teller vi til fire, og du spiller det samme.'
                                : 'Kula hopper på hvert slag. Trykk når den lander på en note, og la være når det er pause.'}
                        </p>
                    )}
                    {gearDelay !== null && (
                        <p className="text-under text-dempet">
                            Bruker du trådløse hodetelefoner? Da kommer lyden for sent.{' '}
                            <button
                                type="button"
                                onClick={() => {
                                    onDelayChange(delayMs + gearDelay);
                                    newRhythm();
                                }}
                                className="focus-ring font-bold text-aksent underline"
                            >
                                Rett opp lyden
                            </button>
                        </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                        {running ? (
                            <Button
                                variant="rolig"
                                size="liten"
                                onClick={reset}
                                icon={<Square className="size-4 fill-current" />}
                            >
                                Stopp
                            </Button>
                        ) : (
                            <>
                                {result && result.stars >= 2 && level < LEVELS.length && (
                                    <Button
                                        variant="aksent"
                                        size="liten"
                                        onClick={onNextLevel}
                                        icon={<ArrowRight className="size-4" />}
                                    >
                                        Neste nivå
                                    </Button>
                                )}
                                <Button
                                    variant="rolig"
                                    size="liten"
                                    onClick={newRhythm}
                                    icon={<Shuffle className="size-4" />}
                                >
                                    Ny rytme
                                </Button>
                                {!echo && (
                                    <Button
                                        variant="rolig"
                                        size="liten"
                                        onClick={() => void begin('listen')}
                                        icon={<Volume2 className="size-4" />}
                                    >
                                        Hør rytmen
                                    </Button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
