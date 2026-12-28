import { useEffect, useRef, useState } from 'react';
import { Square } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import { Stats } from '../../../../components/ui/Stats';
import { ensureAudioReady, startRun, stopRun, type RhythmRun } from '../../audio/rhythmTransport';
import { playTap } from '../../audio/clickSynths';
import { beatAt, useBeat } from '../../hooks/useBeat';
import { median, rate } from '../../lib/accuracy';
import { BEATS_PER_BAR, type Rating } from '../../lib/rhythmTypes';
import { TapPad } from './TapPad';
import { tapWord } from './feedback';

interface MetronomeModeProps {
    bpm: number;
    delayMs: number;
}

interface FreeTap {
    id: number;
    deviationMs: number;
    rating: Rating;
}

const KEEP = 12;
/** Skalaen går så langt til hver side av slaget. */
const RANGE_MS = 200;

const DOTS: Record<Rating, string> = {
    perfect: 'bg-green-700',
    good: 'bg-amber-600',
    off: 'bg-orange-700',
    miss: 'bg-rose-600',
};

/** Metronom som viser om eleven ligger foran eller bak slaget. */
export function MetronomeMode({ bpm, delayMs }: MetronomeModeProps) {
    const [running, setRunning] = useState(false);
    const [run, setRun] = useState<RhythmRun | null>(null);
    const [taps, setTaps] = useState<FreeTap[]>([]);
    const nextId = useRef(1);
    const beat = useBeat(run, delayMs, () => undefined);

    // Nytt tempo mens den går: metronomen fortsetter i det nye tempoet.
    useEffect(() => {
        if (!running) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- lyden startes her
        setRun(startRun({ bpm }));
        return () => {
            stopRun();
            setRun(null);
        };
    }, [running, bpm]);

    const start = async () => {
        await ensureAudioReady();
        setTaps([]);
        setRunning(true);
    };

    const handleTap = (atMs: number) => {
        if (!run) return;
        playTap();
        const at = beatAt(run, delayMs, atMs);
        const deviationMs = (at - Math.round(at)) * run.secondsPerBeat * 1000;
        const tap = { id: nextId.current++, deviationMs, rating: rate(deviationMs) };
        setTaps((earlier) => [...earlier, tap].slice(-KEEP));
    };

    const last = taps.at(-1);
    const middle = Math.round(median(taps.map((tap) => tap.deviationMs)));
    const onBeat = taps.filter((tap) => tap.rating === 'perfect').length;

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-8 rounded-flate bg-band px-6 py-7">
                <div className="flex justify-center gap-6" aria-hidden="true">
                    {Array.from({ length: BEATS_PER_BAR }, (_, i) => {
                        const on = beat >= 0 && beat % BEATS_PER_BAR === i;
                        return (
                            <span
                                key={i}
                                className={`grid size-20 place-items-center rounded-full text-3xl font-extrabold transition-transform duration-100 ${
                                    on ? 'scale-110 bg-aksent text-white' : 'bg-side text-dempet'
                                }`}
                            >
                                {i + 1}
                            </span>
                        );
                    })}
                </div>

                <div>
                    <div className="relative h-10 rounded-full bg-side">
                        <span
                            className="absolute inset-y-0 rounded-full bg-green-100"
                            style={{ left: '35%', width: '30%' }}
                        />
                        <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-blekk" />
                        {taps.map((tap, i) => {
                            const at = Math.max(-1, Math.min(1, tap.deviationMs / RANGE_MS));
                            return (
                                <span
                                    key={tap.id}
                                    className={`absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity ${DOTS[tap.rating]}`}
                                    style={{
                                        left: `${50 + at * 48}%`,
                                        opacity: 0.15 + (0.85 * (i + 1)) / taps.length,
                                    }}
                                />
                            );
                        })}
                    </div>
                    <div className="mt-2 grid grid-cols-3 text-base font-bold text-dempet">
                        <span>For tidlig</span>
                        <span className="text-center text-blekk">På slaget</span>
                        <span className="text-right">For sent</span>
                    </div>
                </div>
            </div>

            <div className="grid items-center gap-x-8 gap-y-4 lg:grid-cols-2">
                <TapPad
                    label={running ? 'Trykk!' : 'Start metronomen'}
                    hint="Trykk her eller på mellomrom"
                    live={running}
                    flash={
                        last && {
                            id: last.id,
                            rating: last.rating,
                            text:
                                last.rating === 'miss'
                                    ? 'Mellom slagene'
                                    : tapWord({ ...last, beat: 0, note: 0 }),
                        }
                    }
                    onStart={() => void start()}
                    onTap={handleTap}
                />
                <div className="flex min-h-36 flex-col justify-center gap-4">
                    {taps.length < 4 ? (
                        <p className="text-lg text-blekk">
                            Trykk sammen med metronomen. Prikkene viser om du ligger foran eller bak
                            slaget.
                        </p>
                    ) : (
                        <Stats
                            items={[
                                { value: `${onBeat} av ${taps.length}`, label: 'siste på slaget' },
                                {
                                    value: `${Math.abs(middle)} ms`,
                                    label:
                                        middle < 0
                                            ? 'for tidlig, som oftest'
                                            : 'for sent, som oftest',
                                },
                            ]}
                        />
                    )}
                    {running && (
                        <div>
                            <Button
                                variant="rolig"
                                size="liten"
                                onClick={() => setRunning(false)}
                                icon={<Square className="size-4 fill-current" />}
                            >
                                Stopp
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
