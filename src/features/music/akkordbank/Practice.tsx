import { useEffect, useState } from 'react';
import { ArrowRight, Check, Volume2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { playNotes, stopSound } from '../components/EarTrainer/logic/sounds';
import {
    chordName,
    pianoNotes,
    pitchClasses,
    practiceRound,
    qualityOf,
    ROUND_LENGTH,
    starsFor,
    toneNames,
    type PracticeLevel,
} from './chords';
import { PianoKeys } from './PianoKeys';

interface PracticeProps {
    level: PracticeLevel;
    onRoundDone: (correct: number) => void;
    onNextLevel?: () => void;
}

const TRIES_BEFORE_ANSWER = 2;

/** Hvor eleven kan begynne å telle, i halvtoner fra grunntonen. */
const HINTS: Record<string, string> = {
    dur: 'Dur: Tell 4 tangenter opp fra grunntonen, og så 3 til. Ta med de svarte.',
    moll: 'Moll: Tell 3 tangenter opp fra grunntonen, og så 4 til. Ta med de svarte.',
    '7': '7: Ta en dur-akkord, og tell 3 tangenter til opp fra den øverste.',
    maj7: 'Maj7: Ta en dur-akkord, og tell 4 tangenter til opp fra den øverste.',
    m7: 'Moll 7: Ta en moll-akkord, og tell 3 tangenter til opp fra den øverste.',
};

/** Eleven får et akkordnavn og finner tonene på pianoet. */
export function Practice({ level, onRoundDone, onNextLevel }: PracticeProps) {
    const [round, setRound] = useState(() => practiceRound(level));
    const [index, setIndex] = useState(0);
    const [keys, setKeys] = useState<number[]>([]);
    const [sounding, setSounding] = useState<number[]>([]);
    const [tries, setTries] = useState(0);
    const [checked, setChecked] = useState(false);
    const [solved, setSolved] = useState<'self' | 'shown' | null>(null);
    const [correct, setCorrect] = useState(0);
    const [done, setDone] = useState(false);
    useEffect(() => () => stopSound(), []);

    const chord = round[index];
    const wanted = pitchClasses(chord);
    const names = toneNames(chord);
    const wrong = keys.filter((midi) => !wanted.includes(midi % 12));
    const found = new Set(keys.map((midi) => midi % 12));
    const missing = wanted.filter((tone) => !found.has(tone)).length;
    const wrongNow = checked && !solved;

    const play = (notes: number[]) =>
        void playNotes(
            notes.map((midi) => ({ midi, at: 0, length: 1.6, volume: 0.7 })),
            (i) => setSounding(i === null ? [] : notes)
        );

    const press = (midi: number) => {
        void playNotes([{ midi, at: 0, length: 0.8 }], (i) =>
            setSounding(i === null ? [] : [midi])
        );
        if (solved) return;
        setChecked(false);
        setKeys(
            keys.includes(midi)
                ? keys.filter((k) => k !== midi)
                : [...keys, midi].sort((a, b) => a - b)
        );
    };

    const check = () => {
        setChecked(true);
        setTries(tries + 1);
        play(keys);
        if (wrong.length + missing > 0) return;
        setSolved('self');
        if (tries === 0) setCorrect(correct + 1);
    };

    const showAnswer = () => {
        const answer = pianoNotes(chord);
        setKeys(answer);
        setSolved('shown');
        play(answer);
    };

    const clear = () => {
        setKeys([]);
        setTries(0);
        setChecked(false);
        setSolved(null);
    };

    const next = () => {
        stopSound();
        setSounding([]);
        if (index + 1 === ROUND_LENGTH) {
            setDone(true);
            onRoundDone(correct);
            return;
        }
        setIndex(index + 1);
        clear();
    };

    if (done) {
        const stars = starsFor(correct);
        const up = stars >= 2 ? onNextLevel : undefined;
        return (
            <div className="flex flex-col items-center gap-4 rounded-flate bg-band px-6 py-10 text-center">
                <p className="text-5xl text-aksent" aria-label={`${stars} av 3 stjerner`}>
                    {'★'.repeat(stars) + '☆'.repeat(3 - stars)}
                </p>
                <h2 className="text-seksjon text-blekk">
                    {correct} av {ROUND_LENGTH} på første forsøk
                </h2>
                <div className="flex flex-wrap justify-center gap-3">
                    {up && (
                        <Button onClick={up} icon={<ArrowRight className="size-5" />}>
                            Neste nivå
                        </Button>
                    )}
                    <Button
                        variant={up ? 'lys' : 'mork'}
                        onClick={() => {
                            setRound(practiceRound(level));
                            setIndex(0);
                            setCorrect(0);
                            setDone(false);
                            clear();
                        }}
                    >
                        Ny runde
                    </Button>
                </div>
            </div>
        );
    }

    const message =
        solved === 'self'
            ? `Riktig! ${chordName(chord)} har tonene ${names.join(', ')}.`
            : solved === 'shown'
              ? `Slik er den: ${names.join(', ')}.`
              : wrongNow
                ? [
                      wrong.length > 0 &&
                          `${wrong.length} ${wrong.length === 1 ? 'tone' : 'toner'} hører ikke til (rosa).`,
                      missing > 0 && `${missing} ${missing === 1 ? 'tone' : 'toner'} mangler.`,
                      HINTS[chord.quality],
                  ]
                      .filter(Boolean)
                      .join(' ')
                : `Finn de ${qualityOf(chord).steps.length} tonene på pianoet.`;

    return (
        <div className="flex flex-col gap-4 rounded-flate bg-band p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                <h2 className="text-tittel text-blekk" data-testid="oppgave-akkord">
                    {chordName(chord)}
                </h2>
                <p
                    aria-live="polite"
                    className={`min-w-0 flex-1 basis-72 text-lg text-blekk ${solved ? 'font-bold' : ''}`}
                >
                    {message}
                </p>
                <p className="font-bold text-dempet tabular-nums">
                    Akkord {index + 1} av {ROUND_LENGTH}
                </p>
            </div>
            <PianoKeys
                from={60}
                to={83}
                toggles
                marked={
                    new Map(
                        keys.map((midi) => [midi, solved ? names[wanted.indexOf(midi % 12)] : '●'])
                    )
                }
                sounding={solved ? [] : sounding}
                wrong={wrongNow ? wrong : []}
                onPress={press}
            />
            <div className="flex flex-wrap items-center gap-3">
                <Button
                    variant="lys"
                    disabled={keys.length === 0}
                    onClick={() => play(keys)}
                    icon={<Volume2 className="size-5" />}
                >
                    Hør din
                </Button>
                <span className="ml-auto flex flex-wrap gap-3">
                    {!solved && tries >= TRIES_BEFORE_ANSWER && (
                        <Button variant="lys" onClick={showAnswer}>
                            Vis svaret
                        </Button>
                    )}
                    {solved ? (
                        <Button onClick={next} icon={<ArrowRight className="size-5" />}>
                            {index + 1 === ROUND_LENGTH ? 'Se resultatet' : 'Neste akkord'}
                        </Button>
                    ) : (
                        <Button
                            onClick={check}
                            disabled={wrongNow || keys.length < wanted.length}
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
