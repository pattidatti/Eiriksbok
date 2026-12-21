import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AudioWaveform, Play, RotateCcw, CheckCircle2, Trophy, ArrowRight } from 'lucide-react';

type Wave = 'sinus' | 'firkant' | 'sagtann';
type Attack = 'rask' | 'myk';

interface Target {
    name: string;
    hint: string;
    wave: Wave;
    attack: Attack;
    /** Tillatt område for filteret (0 = mørk, 100 = lys). */
    filter: [number, number];
    note: number;
}

interface SynthVerkstedProps {
    title?: string;
    targets?: Target[];
}

const DEFAULT_TARGETS: Target[] = [
    {
        name: '8-bit spillyd',
        hint: 'Gamle spillkonsoller laget skarpe, kantete bølger. Lyden skal smelle rett på og være lys.',
        wave: 'firkant',
        attack: 'rask',
        filter: [70, 100],
        note: 523,
    },
    {
        name: 'Fet bass',
        hint: 'Start med bølgen som har flest lyse overtoner, og skru så ned det lyse med filteret.',
        wave: 'sagtann',
        attack: 'rask',
        filter: [0, 30],
        note: 110,
    },
    {
        name: 'Myk drømmeklang',
        hint: 'Den roligste, rundeste bølgen. Lyden skal gli inn, ikke smelle.',
        wave: 'sinus',
        attack: 'myk',
        filter: [0, 100],
        note: 330,
    },
];

const WAVES: { id: Wave; label: string }[] = [
    { id: 'sinus', label: 'Sinus' },
    { id: 'firkant', label: 'Firkant' },
    { id: 'sagtann', label: 'Sagtann' },
];

const OSC_TYPE: Record<Wave, OscillatorType> = {
    sinus: 'sine',
    firkant: 'square',
    sagtann: 'sawtooth',
};

function rawWave(wave: Wave, t: number): number {
    const phase = t - Math.floor(t);
    if (wave === 'sinus') return Math.sin(phase * Math.PI * 2);
    if (wave === 'firkant') return phase < 0.5 ? 1 : -1;
    return 1 - 2 * phase;
}

/** Tegner bølgen. Et lavt filter gjør kantene rundere (nærmere en sinus). */
function wavePath(wave: Wave, filter: number, width: number, height: number): string {
    const mix = 0.15 + 0.85 * (filter / 100);
    const steps = 160;
    const parts: string[] = [];
    for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * 2;
        const sine = Math.sin((t - Math.floor(t)) * Math.PI * 2);
        const y = wave === 'sinus' ? sine : sine * (1 - mix) + rawWave(wave, t) * mix;
        const px = (i / steps) * width;
        const py = height / 2 - y * (height / 2 - 6);
        parts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return parts.join(' ');
}

function envelopePath(attack: Attack, width: number, height: number): string {
    const top = 6;
    const bottom = height - 4;
    const peakX = attack === 'rask' ? width * 0.04 : width * 0.4;
    return `M0,${bottom} L${peakX},${top} L${width * 0.75},${top + 8} L${width},${bottom}`;
}

export function SynthVerksted({
    title = 'Synth-verkstedet',
    targets = DEFAULT_TARGETS,
}: SynthVerkstedProps) {
    const [targetIndex, setTargetIndex] = useState(0);
    const [wave, setWave] = useState<Wave>('sinus');
    const [filter, setFilter] = useState(50);
    const [attack, setAttack] = useState<Attack>('rask');
    const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
    const [solved, setSolved] = useState(false);
    const [done, setDone] = useState(false);
    const [pulse, setPulse] = useState(0);
    const audioRef = useRef<AudioContext | null>(null);

    useEffect(() => {
        return () => {
            audioRef.current?.close();
        };
    }, []);

    const target = targets[Math.min(targetIndex, targets.length - 1)];
    const filterLabel = filter < 34 ? 'Mørk' : filter < 67 ? 'Middels' : 'Lys';

    const play = () => {
        setPulse((p) => p + 1);
        if (typeof window === 'undefined') return;
        const Ctx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        if (!audioRef.current) audioRef.current = new Ctx();
        const ctx = audioRef.current;
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const amp = ctx.createGain();
        osc.type = OSC_TYPE[wave];
        osc.frequency.value = target.note;
        lp.type = 'lowpass';
        lp.frequency.value = 150 * Math.pow(60, filter / 100);
        const attackTime = attack === 'rask' ? 0.01 : 0.45;
        const peak = wave === 'sinus' ? 0.35 : 0.18;
        amp.gain.setValueAtTime(0, now);
        amp.gain.linearRampToValueAtTime(peak, now + attackTime);
        amp.gain.linearRampToValueAtTime(peak * 0.8, now + 0.8);
        amp.gain.linearRampToValueAtTime(0, now + 1.2);
        osc.connect(lp).connect(amp).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.25);
    };

    const check = () => {
        if (solved) return;
        const problems: string[] = [];
        if (wave !== target.wave) problems.push('Bølgeformen passer ikke helt. Prøv en annen.');
        else if (filter < target.filter[0])
            problems.push('Riktig bølge! Men lyden er for mørk. Skru filteret mot «lys».');
        else if (filter > target.filter[1])
            problems.push('Riktig bølge! Men lyden er for lys. Skru filteret mot «mørk».');
        if (attack !== target.attack)
            problems.push(
                target.attack === 'myk'
                    ? 'Lyden starter for brått. La den gli inn.'
                    : 'Lyden starter for sakte. Den skal smelle rett på.'
            );
        if (problems.length === 0) {
            setSolved(true);
            setFeedback({
                ok: true,
                text: `Der satt den! ${target.name}: ${target.wave}bølge, filteret på ${filterLabel.toLowerCase()} og en ${target.attack} start.`,
            });
        } else {
            setFeedback({ ok: false, text: problems[0] });
        }
    };

    const next = () => {
        if (targetIndex + 1 >= targets.length) {
            setDone(true);
            return;
        }
        setTargetIndex(targetIndex + 1);
        setSolved(false);
        setFeedback(null);
    };

    const reset = () => {
        setTargetIndex(0);
        setWave('sinus');
        setFilter(50);
        setAttack('rask');
        setFeedback(null);
        setSolved(false);
        setDone(false);
    };


    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-6">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <AudioWaveform className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Bygg lyden fra oppdraget: velg bølge, skru filteret, bestem starten. Trykk
                        Spill for å høre.
                    </p>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {done ? (
                    <motion.div
                        key="done"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="p-6 text-center"
                    >
                        <motion.div
                            initial={{ rotate: -20, scale: 0 }}
                            animate={{ rotate: 0, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 12 }}
                            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 mb-3"
                        >
                            <Trophy className="w-8 h-8 text-emerald-600" />
                        </motion.div>
                        <h4 className="font-semibold text-slate-800 text-lg">
                            Du laget tre helt ulike lyder med de samme tre knappene
                        </h4>
                        <p className="text-slate-600 text-sm mt-2 max-w-xl mx-auto">
                            Bølge, filter og start: det er oppskriften i nesten all synthlyd, fra
                            Moog-synthen i 1964 til lydene i en EDM-låt i dag. Elektronisk musikk
                            handler om å forme strøm til lyd.
                        </p>
                    </motion.div>
                ) : (
                    <motion.div
                        key={`target-${targetIndex}`}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="p-5 grid gap-4 md:grid-cols-2"
                    >
                        <div className="space-y-4">
                            <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3">
                                <div className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                                    Oppdrag {targetIndex + 1} av {targets.length}
                                </div>
                                <div className="font-semibold text-slate-800">{target.name}</div>
                                <p className="text-sm text-blue-700 mt-1">{target.hint}</p>
                            </div>

                            <div>
                                <div className="text-sm font-medium text-slate-700 mb-2">
                                    1. Bølgeform
                                </div>
                                <div className="flex gap-2">
                                    {WAVES.map((w) => (
                                        <motion.button
                                            key={w.id}
                                            whileTap={{ scale: 0.93 }}
                                            onClick={() => {
                                                setWave(w.id);
                                                setFeedback(null);
                                            }}
                                            disabled={solved}
                                            className={`flex-1 rounded-xl border px-2 py-2 text-sm font-medium ${
                                                wave === w.id
                                                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                                                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                            }`}
                                        >
                                            <svg viewBox="0 0 40 16" className="w-10 h-4 mx-auto mb-1">
                                                <path
                                                    d={wavePath(w.id, 100, 40, 16)}
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth={1.5}
                                                />
                                            </svg>
                                            {w.label}
                                        </motion.button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                                    <span>2. Filter</span>
                                    <span className="text-indigo-600">{filterLabel}</span>
                                </div>
                                <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={filter}
                                    disabled={solved}
                                    onChange={(e) => {
                                        setFilter(Number(e.target.value));
                                        setFeedback(null);
                                    }}
                                    className="w-full accent-indigo-600"
                                    aria-label="Filter fra mørk til lys"
                                />
                                <div className="flex justify-between text-xs text-slate-400">
                                    <span>Mørk</span>
                                    <span>Lys</span>
                                </div>
                            </div>

                            <div>
                                <div className="text-sm font-medium text-slate-700 mb-2">
                                    3. Start på lyden
                                </div>
                                <div className="flex gap-2">
                                    {(['rask', 'myk'] as Attack[]).map((a) => (
                                        <motion.button
                                            key={a}
                                            whileTap={{ scale: 0.93 }}
                                            onClick={() => {
                                                setAttack(a);
                                                setFeedback(null);
                                            }}
                                            disabled={solved}
                                            className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium ${
                                                attack === a
                                                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                                                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                            }`}
                                        >
                                            {a === 'rask' ? 'Rask (smeller)' : 'Myk (glir inn)'}
                                        </motion.button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3">
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                                <div className="text-xs text-slate-500 mb-1">Bølgen din</div>
                                <motion.svg
                                    key={pulse}
                                    viewBox="0 0 300 110"
                                    className="w-full h-28"
                                    initial={{ scale: pulse ? 1.05 : 1 }}
                                    animate={{ scale: 1 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <line x1={0} y1={55} x2={300} y2={55} stroke="#e2e8f0" />
                                    <motion.path
                                        d={wavePath(wave, filter, 300, 110)}
                                        fill="none"
                                        stroke="#4f46e5"
                                        strokeWidth={3}
                                        strokeLinejoin="round"
                                        initial={false}
                                        animate={{ d: wavePath(wave, filter, 300, 110) }}
                                        transition={{ duration: 0.25 }}
                                    />
                                </motion.svg>
                            </div>
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                                <div className="text-xs text-slate-500 mb-1">
                                    Hvor sterk lyden er over tid
                                </div>
                                <svg viewBox="0 0 300 50" className="w-full h-12">
                                    <motion.path
                                        d={envelopePath(attack, 300, 50)}
                                        fill="#e0e7ff"
                                        stroke="#6366f1"
                                        strokeWidth={2}
                                        initial={false}
                                        animate={{ d: envelopePath(attack, 300, 50) }}
                                        transition={{ duration: 0.3 }}
                                    />
                                </svg>
                            </div>
                            <motion.button
                                whileTap={{ scale: 0.95 }}
                                onClick={play}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm font-medium inline-flex items-center justify-center gap-2"
                            >
                                <Play className="w-4 h-4" /> Spill lyden
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="px-5">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={feedback ? feedback.text : done ? 'done' : 'idle'}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`px-4 py-3 rounded-lg border text-sm flex items-start gap-2 ${
                            done || feedback?.ok
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : feedback
                                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                                  : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                    >
                        {(done || feedback?.ok) && <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />}
                        <span>
                            {done
                                ? 'Alle tre lydene er ferdige.'
                                : feedback
                                  ? feedback.text
                                  : 'Still inn knappene, hør på lyden og trykk «Sjekk lyden» når du tror du har truffet.'}
                        </span>
                    </motion.div>
                </AnimatePresence>
            </div>

            <div className="px-5 py-4 flex items-center justify-between gap-3">
                {done ? (
                    <span />
                ) : solved ? (
                    <motion.button
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        onClick={next}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 py-2 text-sm font-medium inline-flex items-center gap-2"
                    >
                        {targetIndex + 1 >= targets.length ? 'Fullfør' : 'Neste lyd'}
                        <ArrowRight className="w-4 h-4" />
                    </motion.button>
                ) : (
                    <button
                        onClick={check}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 py-2 text-sm font-medium"
                    >
                        Sjekk lyden
                    </button>
                )}
                <button
                    onClick={reset}
                    className="text-slate-400 hover:text-slate-600 text-sm inline-flex items-center gap-1"
                >
                    <RotateCcw className="w-4 h-4" /> Tilbakestill
                </button>
            </div>
        </div>
    );
}
