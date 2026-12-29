import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Choices } from '../../../components/ui/Choices';
import { median } from './judge';
import type { Stroke } from './practice';
import { startPulse, type Pulse, type PulseOptions, type Tick } from './pulse';
import { wake } from './sound';
import { delayFor, type Saved } from './storage';
import { freeStroke, useStrokes } from './strokes';
import { TempoPicker } from './TempoPicker';

const DIVISIONS = [
    { id: '1', label: 'Ett' },
    { id: '2', label: 'To' },
    { id: '3', label: 'Tre' },
    { id: '4', label: 'Fire' },
];
const SILENT = [
    { id: '0', label: 'Aldri' },
    { id: '1', label: '1 av 4' },
    { id: '2', label: '2 av 4' },
    { id: '3', label: '3 av 4' },
];
const FASTER = [
    { id: '0', label: 'Fast' },
    { id: '2', label: '+2' },
    { id: '5', label: '+5' },
];
const BEATS = ['2', '3', '4', '5', '6', '7'].map((id) => ({ id, label: id }));

interface Tap {
    id: number;
    ms: number;
    silent: boolean;
}
const KEEP = 32;
const RANGE_MS = 120;
/** Så lenge kan det gå mellom to trykk når eleven slår inn tempoet. */
const TAP_LIMIT_MS = 2000;

function describe(taps: Tap[]): string {
    const middle = median(taps.map(({ ms }) => ms));
    if (Math.abs(middle) < 12) return 'midt på klikket';
    const size = Math.abs(middle) < 30 ? 'litt' : 'tydelig';
    return `${size} ${middle < 0 ? 'foran' : 'bak'} klikket`;
}

/** Metronom for trommeslagere: den kan bli stille, så eleven må holde takten selv. */
export function Metronome({ saved, covered }: { saved: Saved; covered: boolean }) {
    const [options, setOptions] = useState<PulseOptions>({
        bpm: 80,
        beats: 4,
        perBeat: 1,
        silent: 0,
        faster: 0,
    });
    const [tick, setTick] = useState<Tick | null>(null);
    const [running, setRunning] = useState(false);
    const [taps, setTaps] = useState<Tap[]>([]);
    const optionsRef = useRef(options);
    const pulseRef = useRef<Pulse | null>(null);
    const nextId = useRef(0);
    const tempoTaps = useRef<number[]>([]);
    useEffect(() => {
        optionsRef.current = options;
    }, [options]);
    useEffect(() => () => pulseRef.current?.stop(), []);

    useEffect(() => {
        if (!running) return;
        let frame = 0;
        const look = () => {
            setTick(pulseRef.current?.current() ?? null);
            frame = requestAnimationFrame(look);
        };
        frame = requestAnimationFrame(look);
        return () => cancelAnimationFrame(frame);
    }, [running]);

    const toggle = async () => {
        if (pulseRef.current) {
            pulseRef.current.stop();
            pulseRef.current = null;
            setRunning(false);
            setTick(null);
            return;
        }
        await wake();
        setTaps([]);
        pulseRef.current = startPulse(() => optionsRef.current);
        setRunning(true);
    };

    useStrokes((stroke: Stroke) => {
        if (covered) return;
        freeStroke(stroke, saved);
        const off = pulseRef.current?.offset(stroke.atMs, delayFor(saved));
        if (!off) return;
        const id = (nextId.current += 1);
        setTaps((old) => [...old.slice(1 - KEEP), { id, ...off }]);
    });

    const change = (part: Partial<PulseOptions>) => setOptions((old) => ({ ...old, ...part }));

    const tapTempo = (atMs: number) => {
        const old = tempoTaps.current;
        const list = atMs - (old[old.length - 1] ?? -Infinity) > TAP_LIMIT_MS ? [] : old;
        tempoTaps.current = [...list.slice(-5), atMs];
        const all = tempoTaps.current;
        if (all.length < 3) return;
        const gap = (all[all.length - 1] - all[0]) / (all.length - 1);
        change({ bpm: Math.min(220, Math.max(40, Math.round(60000 / gap))) });
    };

    const heard = taps.filter(({ silent }) => !silent);
    const quiet = taps.filter(({ silent }) => silent);
    return (
        <section className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
            <div className="flex flex-col gap-5 rounded-flate bg-blekk p-5 text-white sm:p-7">
                <div className="flex justify-center gap-2 sm:gap-4" aria-hidden="true">
                    {Array.from({ length: options.beats }, (_, beat) => (
                        <span
                            key={beat}
                            className={`grid aspect-square w-full max-w-24 place-items-center rounded-full text-3xl font-extrabold ${
                                tick?.beat === beat
                                    ? tick.silent
                                        ? 'bg-white/30'
                                        : beat === 0
                                          ? 'bg-gul text-blekk'
                                          : 'bg-white text-blekk'
                                    : 'bg-white/10'
                            }`}
                        >
                            {beat + 1}
                        </span>
                    ))}
                </div>
                <p className="min-h-7 text-center text-lg font-bold text-himmel" aria-live="polite">
                    {tick?.silent
                        ? 'Stille! Hold takten selv.'
                        : running && tick
                          ? `${tick.bpm} slag i minuttet`
                          : 'Slå på hvilken som helst tromme mens metronomen går. Da ser du om du treffer.'}
                </p>
                <div>
                    <div className="mb-1 flex justify-between text-sm font-bold text-himmel">
                        <span>For tidlig</span>
                        <span>For sent</span>
                    </div>
                    <div className="relative h-14 rounded-xl bg-white/10">
                        <span className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 rounded-full bg-white" />
                        {taps.map(({ id, ms, silent }, i) => (
                            <span
                                key={id}
                                className={`absolute top-1/2 size-4 -translate-1/2 rounded-full ${silent ? 'bg-korall' : 'bg-gul'}`}
                                style={{
                                    left: `${50 + (Math.max(-RANGE_MS, Math.min(RANGE_MS, ms)) / RANGE_MS) * 48}%`,
                                    opacity: 0.2 + (0.8 * (i + 1)) / taps.length,
                                }}
                            />
                        ))}
                    </div>
                    <p className="mt-3 text-lg" aria-live="off">
                        {heard.length >= 6 && `Du ligger ${describe(heard)}. `}
                        {quiet.length >= 4 && (
                            <span className="text-korall">
                                I de stille taktene ligger du {describe(quiet)}.
                            </span>
                        )}
                    </p>
                </div>
            </div>
            <div className="flex flex-col gap-5 rounded-flate bg-band p-5">
                <Button
                    variant="aksent"
                    onClick={() => void toggle()}
                    icon={
                        running ? (
                            <Square className="size-5 fill-current" />
                        ) : (
                            <Play className="size-5 fill-current" />
                        )
                    }
                >
                    {running ? 'Stopp' : 'Start metronomen'}
                </Button>
                <TempoPicker bpm={options.bpm} onBpm={(bpm) => change({ bpm })} />
                <button
                    type="button"
                    onPointerDown={(e) => tapTempo(e.timeStamp)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.repeat && tapTempo(e.timeStamp)}
                    className="pressable focus-ring min-h-12 touch-none rounded-full bg-side font-bold text-blekk hover:bg-pille"
                >
                    Trykk inn farten her
                </button>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-4">
                <Choices
                    label="Slag i takten"
                    options={BEATS}
                    value={String(options.beats)}
                    onChange={(id) => change({ beats: Number(id) })}
                />
                <Choices
                    label="Klikk per slag"
                    options={DIVISIONS}
                    value={String(options.perBeat)}
                    onChange={(id) => change({ perBeat: Number(id) })}
                />
                <Choices
                    label="Stille takter"
                    options={SILENT}
                    value={String(options.silent)}
                    onChange={(id) => change({ silent: Number(id) as PulseOptions['silent'] })}
                />
                <Choices
                    label="Mer fart hver 4. takt"
                    options={FASTER}
                    value={String(options.faster)}
                    onChange={(id) => change({ faster: Number(id) })}
                />
            </div>
        </section>
    );
}
