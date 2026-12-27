import { useState } from 'react';
import { ArrowRight, Check, Ear, Play, Square } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import type { DrumId } from '../audio/drumKit';
import { DrumGrid } from './DrumGrid';
import {
    earRound,
    ROUND_LENGTH,
    starsFor,
    stepCount,
    toggleHit,
    type EarLevel,
    type Rhythm,
} from './rhythms';
import { useDrumLoop } from './useDrumLoop';
import { useSpaceKey } from './useSpaceKey';

interface EarBuilderProps {
    level: EarLevel;
    onRoundDone: (correct: number) => void;
    onNextLevel?: () => void;
}

const TRIES_BEFORE_ANSWER = 3;

/** Rytmen eleven begynner med: trommene som skal finnes, er tomme. */
const blank = (target: Rhythm, { find }: EarLevel): Rhythm => ({
    ...target,
    hits: { ...target.hits, ...Object.fromEntries(find.map((id) => [id, []])) },
});

/** Eleven hører en rytme og bygger den i rutenettet. */
export function EarBuilder({ level, onRoundDone, onNextLevel }: EarBuilderProps) {
    const [round, setRound] = useState(() => earRound(level));
    const [index, setIndex] = useState(0);
    const [guess, setGuess] = useState(() => blank(round[0], level));
    const [heard, setHeard] = useState<'target' | 'guess'>('target');
    const [tries, setTries] = useState(0);
    /** Svaret eleven sist sjekket. Rettingen forsvinner når noe endres. */
    const [checked, setChecked] = useState<Rhythm | null>(null);
    const [solved, setSolved] = useState<'self' | 'shown' | null>(null);
    const [correct, setCorrect] = useState(0);
    const [done, setDone] = useState(false);

    const target = round[index];
    const { playing, step, play, stop } = useDrumLoop(heard === 'target' ? target : guess);

    const listen = (what: 'target' | 'guess') => {
        if (playing && heard === what) {
            stop();
            return;
        }
        setHeard(what);
        void play();
    };
    useSpaceKey(() => {
        if (!done) listen('target');
    });

    const isExtra = (drum: DrumId, at: number) =>
        guess.hits[drum].includes(at) && !target.hits[drum].includes(at);
    const count = (test: (drum: DrumId, at: number) => boolean) =>
        level.find.reduce(
            (sum, drum) =>
                sum +
                Array.from({ length: stepCount(target) }, (_, at) => at).filter((at) =>
                    test(drum, at)
                ).length,
            0
        );
    const extra = count(isExtra);
    const missing = count(
        (drum, at) => target.hits[drum].includes(at) && !guess.hits[drum].includes(at)
    );
    const wrongNow = checked === guess && !solved;

    const check = () => {
        setChecked(guess);
        setTries(tries + 1);
        if (extra + missing > 0) return;
        setSolved('self');
        if (tries === 0) setCorrect(correct + 1);
    };

    const next = () => {
        stop();
        if (index + 1 === ROUND_LENGTH) {
            setDone(true);
            onRoundDone(correct);
            return;
        }
        setIndex(index + 1);
        setGuess(blank(round[index + 1], level));
        setTries(0);
        setChecked(null);
        setSolved(null);
        setHeard('target');
    };

    const restart = () => {
        const fresh = earRound(level);
        setRound(fresh);
        setIndex(0);
        setGuess(blank(fresh[0], level));
        setTries(0);
        setChecked(null);
        setSolved(null);
        setCorrect(0);
        setDone(false);
        setHeard('target');
    };

    if (done) {
        const stars = starsFor(correct);
        return (
            <div className="flex flex-col items-center gap-4 rounded-flate bg-band px-6 py-10 text-center">
                <p className="text-5xl text-aksent" aria-label={`${stars} av 3 stjerner`}>
                    {'★'.repeat(stars) + '☆'.repeat(3 - stars)}
                </p>
                <h2 className="text-seksjon text-blekk">
                    {correct} av {ROUND_LENGTH} på første forsøk
                </h2>
                <p className="max-w-lg text-lg text-dempet">
                    {stars === 3
                        ? 'Du hører rytmene med en gang!'
                        : 'Tips: Tell 1 - 2 - 3 - 4 høyt mens rytmen spiller. Hvilket tall kommer slaget på?'}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                    {stars >= 2 && onNextLevel && (
                        <Button onClick={onNextLevel} icon={<ArrowRight className="size-5" />}>
                            Neste nivå
                        </Button>
                    )}
                    <Button variant={stars >= 2 && onNextLevel ? 'lys' : 'mork'} onClick={restart}>
                        Ny runde
                    </Button>
                </div>
            </div>
        );
    }

    const names = level.find.includes('snare') ? 'stortromma og skarptromma' : 'stortromma';
    const message =
        solved === 'self'
            ? 'Riktig! Du fant rytmen.'
            : solved === 'shown'
              ? 'Slik er rytmen. Hør på den en gang til før du går videre.'
              : wrongNow
                ? [
                      extra && `${extra} slag er på feil plass (rød ramme).`,
                      missing && `${missing} slag mangler.`,
                  ]
                      .filter(Boolean)
                      .join(' ')
                : `Hør på rytmen. Finn ut hvor ${names} slår, og fyll rutene.`;

    return (
        <div className="flex flex-col gap-4 rounded-flate bg-band p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <p
                    aria-live="polite"
                    className={`text-lg text-blekk ${solved || wrongNow ? 'font-bold' : ''}`}
                >
                    {message}
                </p>
                <p className="font-bold text-dempet tabular-nums">
                    Rytme {index + 1} av {ROUND_LENGTH}
                </p>
            </div>
            <DrumGrid
                rhythm={guess}
                step={step}
                drums={['hat', 'snare', 'kick']}
                editable={solved ? [] : level.find}
                onToggle={(drum, at) => setGuess(toggleHit(guess, drum, at))}
                wrong={(drum, at) => wrongNow && level.find.includes(drum) && isExtra(drum, at)}
            />
            <div className="flex flex-wrap items-center gap-3">
                <Button
                    variant="aksent"
                    onClick={() => listen('target')}
                    icon={
                        playing && heard === 'target' ? (
                            <Square className="size-5 fill-current" />
                        ) : (
                            <Ear className="size-5" />
                        )
                    }
                >
                    {playing && heard === 'target' ? 'Stopp' : 'Hør rytmen'}
                </Button>
                <Button
                    variant="lys"
                    onClick={() => listen('guess')}
                    icon={
                        playing && heard === 'guess' ? (
                            <Square className="size-5 fill-current" />
                        ) : (
                            <Play className="size-5 fill-current" />
                        )
                    }
                >
                    {playing && heard === 'guess' ? 'Stopp' : 'Hør din'}
                </Button>
                <span className="ml-auto flex flex-wrap gap-3">
                    {!solved && tries >= TRIES_BEFORE_ANSWER && (
                        <Button
                            variant="lys"
                            onClick={() => {
                                setGuess(target);
                                setSolved('shown');
                            }}
                        >
                            Vis svaret
                        </Button>
                    )}
                    {solved ? (
                        <Button onClick={next} icon={<ArrowRight className="size-5" />}>
                            {index + 1 === ROUND_LENGTH ? 'Se resultatet' : 'Neste rytme'}
                        </Button>
                    ) : (
                        <Button
                            onClick={check}
                            disabled={
                                wrongNow || level.find.every((id) => guess.hits[id].length === 0)
                            }
                            icon={<Check className="size-5" />}
                        >
                            Sjekk
                        </Button>
                    )}
                </span>
            </div>
        </div>
    );
}
