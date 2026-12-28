import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { plainName } from '../akkordbank/chords';
import { FIND_LENGTH, findHint, findRound, findStars, STRING_TEXT, type FindLevel } from './levels';
import { Neck, type Spot } from './Neck';
import { RoundResult } from './RoundResult';
import { GUITAR, STRING_NAMES } from './theory';
import { useSolo } from './useSolo';

interface FindToneProps {
    level: FindLevel;
    left: boolean;
    onRoundDone: (correct: number) => void;
    onNextLevel?: () => void;
}

const TRIES_BEFORE_ANSWER = 2;

/** Eleven får et tonenavn og en streng, og finner båndet. */
export function FindTone({ level, left, onRoundDone, onNextLevel }: FindToneProps) {
    const [round, setRound] = useState(() => findRound(level));
    const [index, setIndex] = useState(0);
    const [wrong, setWrong] = useState<Spot[]>([]);
    const [solved, setSolved] = useState<'self' | 'shown' | null>(null);
    const [correct, setCorrect] = useState(0);
    const [done, setDone] = useState(false);
    const solo = useSolo([0, 12]);

    const question = round[index];
    const name = plainName(question.pitch);
    const last = wrong[wrong.length - 1];

    const press = (midi: number, spot: Spot) => {
        solo.playSpot(spot);
        if (solved) return;
        if (spot.string === question.string && midi % 12 === question.pitch) {
            setSolved('self');
            if (wrong.length === 0) setCorrect(correct + 1);
        } else if (!wrong.some((w) => w.string === spot.string && w.fret === spot.fret)) {
            setWrong([...wrong, spot]);
        }
    };

    const next = () => {
        setWrong([]);
        setSolved(null);
        if (index + 1 < FIND_LENGTH) return setIndex(index + 1);
        setDone(true);
        onRoundDone(correct);
    };

    if (done) {
        return (
            <RoundResult
                stars={findStars(correct)}
                text={`${correct} av ${FIND_LENGTH} på første forsøk`}
                onNextLevel={onNextLevel}
                onAgain={() => {
                    setRound(findRound(level));
                    setIndex(0);
                    setCorrect(0);
                    setDone(false);
                }}
            />
        );
    }

    const message =
        solved === 'self'
            ? `Riktig! Det er ${name}.`
            : solved === 'shown'
              ? `Her er ${name}. Trykk på den og hør.`
              : last
                ? findHint(question, last)
                : 'Hvert bånd er én halvtone. Tell oppover fra den løse strengen.';

    return (
        <div className="flex flex-col gap-4 rounded-flate bg-band p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                <h2 className="text-seksjon text-blekk" data-testid="oppgave-tone">
                    Finn {name} på {STRING_TEXT[question.string]}
                </h2>
                <p className="ml-auto font-bold text-dempet tabular-nums">
                    Tone {index + 1} av {FIND_LENGTH}
                </p>
                <p
                    aria-live="polite"
                    className={`basis-full text-lg text-blekk ${solved ? 'font-bold' : ''}`}
                >
                    {message}
                </p>
            </div>
            <Neck
                label="Gitarhalsen"
                tuning={GUITAR}
                names={STRING_NAMES.gitar}
                frets={12}
                left={left}
                sounding={solo.sounding}
                toneAt={(midi, spot) => {
                    const target = spot.string === question.string && midi % 12 === question.pitch;
                    if (solved && target) return { label: name, role: 'grunn' };
                    if (wrong.some((w) => w.string === spot.string && w.fret === spot.fret)) {
                        return { label: plainName(midi), role: 'skala' };
                    }
                    return null;
                }}
                onPlay={press}
            />
            <div className="flex min-h-12 flex-wrap justify-end gap-3">
                {!solved && wrong.length >= TRIES_BEFORE_ANSWER && (
                    <Button variant="lys" onClick={() => setSolved('shown')}>
                        Vis svaret
                    </Button>
                )}
                {solved && (
                    <Button onClick={next} icon={<ArrowRight className="size-5" />}>
                        {index + 1 === FIND_LENGTH ? 'Se resultatet' : 'Neste tone'}
                    </Button>
                )}
            </div>
        </div>
    );
}
