import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Tone from 'tone';
import { Radio, Drum, Piano, Guitar, Music2, Play, Square, RotateCcw, Sparkles } from 'lucide-react';

interface RockMikserenProps {
    title?: string;
}

type LayerId = 'backbeat' | 'piano' | 'bass' | 'gitar';
type Side = 'rnb' | 'country';
type Phase = 'idle' | 'active' | 'complete';

interface LayerDef {
    id: LayerId;
    side: Side;
    name: string;
    hint: string;
    Icon: typeof Drum;
}

const LAYERS: LayerDef[] = [
    {
        id: 'backbeat',
        side: 'rnb',
        name: 'Tromme på 2 og 4',
        hint: 'Hardt slag på andre og fjerde slag i takten',
        Icon: Drum,
    },
    {
        id: 'piano',
        side: 'rnb',
        name: 'Boogie-piano',
        hint: 'Venstre hånd som ruller opp og ned',
        Icon: Piano,
    },
    {
        id: 'bass',
        side: 'country',
        name: 'Slap-bass',
        hint: 'Ståbass som klapper mot gripebrettet',
        Icon: Music2,
    },
    {
        id: 'gitar',
        side: 'country',
        name: 'Twang-gitar',
        hint: 'Lys, klirrende elgitar',
        Icon: Guitar,
    },
];

// 12-takters blues i C: ett tall per takt = grunntonen (MIDI).
const BLUES_FORM = [48, 48, 48, 48, 53, 53, 48, 48, 55, 53, 48, 55];
const BPM = 150;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

const freq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

interface Instruments {
    kick: Tone.MembraneSynth;
    snare: Tone.NoiseSynth;
    piano: Tone.Synth;
    bass: Tone.Synth;
    gitar: Tone.PolySynth;
    filter: Tone.Filter;
}

function mixName(rnb: boolean, country: boolean) {
    if (rnb && country) return "Rock'n'roll!";
    if (rnb) return 'Rhythm and blues';
    if (country) return 'Country';
    return 'Stille';
}

export function RockMikseren({ title = 'Rockmikseren: Bland to radiokanaler' }: RockMikserenProps) {
    const [phase, setPhase] = useState<Phase>('idle');
    const [active, setActive] = useState<Record<LayerId, boolean>>({
        backbeat: false,
        piano: false,
        bass: false,
        gitar: false,
    });
    const [playing, setPlaying] = useState(false);
    const [lastToggled, setLastToggled] = useState<LayerId | null>(null);

    const activeRef = useRef(active);
    const instRef = useRef<Instruments | null>(null);
    const timerRef = useRef<number | null>(null);
    const nextBarRef = useRef(0);
    const barIndexRef = useRef(0);

    useEffect(() => {
        activeRef.current = active;
    }, [active]);

    const rnbOn = active.backbeat || active.piano;
    const countryOn = active.bass || active.gitar;
    const isRock = rnbOn && countryOn;

    useEffect(() => {
        if (isRock && phase !== 'complete') setPhase('complete');
    }, [isRock, phase]);

    const buildInstruments = (): Instruments => {
        const kick = new Tone.MembraneSynth({
            pitchDecay: 0.03,
            octaves: 4,
            envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.1 },
        }).toDestination();
        kick.volume.value = -8;
        const snare = new Tone.NoiseSynth({
            noise: { type: 'white' },
            envelope: { attack: 0.001, decay: 0.14, sustain: 0, release: 0.05 },
        }).toDestination();
        snare.volume.value = -12;
        const piano = new Tone.Synth({
            oscillator: { type: 'triangle' },
            envelope: { attack: 0.005, decay: 0.2, sustain: 0.15, release: 0.15 },
        }).toDestination();
        piano.volume.value = -12;
        const bass = new Tone.Synth({
            oscillator: { type: 'triangle' },
            envelope: { attack: 0.002, decay: 0.18, sustain: 0, release: 0.05 },
        }).toDestination();
        bass.volume.value = -6;
        const filter = new Tone.Filter(2600, 'lowpass').toDestination();
        const gitar = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: 'square' },
            envelope: { attack: 0.002, decay: 0.12, sustain: 0.05, release: 0.1 },
        }).connect(filter);
        gitar.volume.value = -20;
        return { kick, snare, piano, bass, gitar, filter };
    };

    const scheduleBar = (t0: number, root: number) => {
        const inst = instRef.current;
        if (!inst) return;
        const on = activeRef.current;

        if (on.backbeat) {
            inst.kick.triggerAttackRelease('C1', 0.1, t0);
            inst.kick.triggerAttackRelease('C1', 0.1, t0 + BEAT * 2);
            inst.snare.triggerAttackRelease(0.1, t0 + BEAT);
            inst.snare.triggerAttackRelease(0.1, t0 + BEAT * 3);
        }
        if (on.piano) {
            // Boogie-mønster: 1-3-5-6-b7-6-5-3 i åttendedeler
            const steps = [0, 4, 7, 9, 10, 9, 7, 4];
            steps.forEach((s, i) => {
                inst.piano.triggerAttackRelease(freq(root + s), BEAT * 0.4, t0 + i * (BEAT / 2));
            });
        }
        if (on.bass) {
            const steps = [0, 7, 12, 7];
            steps.forEach((s, i) => {
                inst.bass.triggerAttackRelease(freq(root - 12 + s), BEAT * 0.3, t0 + i * BEAT);
            });
        }
        if (on.gitar) {
            const chord = [root + 12, root + 16, root + 19].map(freq);
            inst.gitar.triggerAttackRelease(chord, BEAT * 0.25, t0 + BEAT * 0.5);
            inst.gitar.triggerAttackRelease(chord, BEAT * 0.25, t0 + BEAT * 1.5);
            inst.gitar.triggerAttackRelease(chord, BEAT * 0.25, t0 + BEAT * 2.5);
            inst.gitar.triggerAttackRelease(
                [root + 19, root + 22].map(freq),
                BEAT * 0.25,
                t0 + BEAT * 3.5
            );
        }
    };

    const stopAudio = () => {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        const inst = instRef.current;
        if (inst) {
            inst.kick.dispose();
            inst.snare.dispose();
            inst.piano.dispose();
            inst.bass.dispose();
            inst.gitar.dispose();
            inst.filter.dispose();
        }
        instRef.current = null;
        setPlaying(false);
    };

    useEffect(() => stopAudio, []);

    const startAudio = async () => {
        if (Tone.context.state !== 'running') await Tone.start();
        if (instRef.current) return;
        instRef.current = buildInstruments();
        nextBarRef.current = Tone.now() + 0.1;
        barIndexRef.current = 0;
        timerRef.current = window.setInterval(() => {
            while (nextBarRef.current - Tone.now() < 0.4) {
                const root = BLUES_FORM[barIndexRef.current % BLUES_FORM.length];
                scheduleBar(nextBarRef.current, root);
                nextBarRef.current += BAR;
                barIndexRef.current += 1;
            }
        }, 100);
        setPlaying(true);
    };

    const toggleLayer = async (id: LayerId) => {
        const next = { ...active, [id]: !active[id] };
        activeRef.current = next;
        setActive(next);
        setLastToggled(id);
        if (phase === 'idle') setPhase('active');
        if (!playing) await startAudio();
    };

    const togglePlay = async () => {
        if (playing) {
            stopAudio();
        } else {
            if (phase === 'idle') setPhase('active');
            await startAudio();
        }
    };

    const handleReset = () => {
        stopAudio();
        const empty = { backbeat: false, piano: false, bass: false, gitar: false };
        activeRef.current = empty;
        setActive(empty);
        setLastToggled(null);
        setPhase('idle');
    };

    const feedback = (() => {
        if (isRock)
            return {
                tone: 'success' as const,
                text: "Der har du det! Lyder fra svart rhythm and blues og hvit country spiller sammen. Akkurat denne blandingen ble til rock'n'roll i USA på 1950-tallet.",
            };
        if (rnbOn)
            return {
                tone: 'info' as const,
                text: 'Dette er rhythm and blues, musikk laget av og for afroamerikanere. Hør hvor dansbart det blir. Prøv nå å legge til en lyd fra country-kanalen.',
            };
        if (countryOn)
            return {
                tone: 'info' as const,
                text: 'Dette er country, musikken mange hvite i USA hørte på. Prøv nå å legge til en lyd fra rhythm and blues-kanalen.',
            };
        if (lastToggled)
            return {
                tone: 'neutral' as const,
                text: 'Alt er skrudd av. Velg en lyd fra en av kanalene for å starte igjen.',
            };
        return {
            tone: 'neutral' as const,
            text: 'Trykk på en lyd fra en av radiokanalene. Klarer du å lage rock\u2019n\u2019roll?',
        };
    })();

    const feedbackClass =
        feedback.tone === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
            : feedback.tone === 'info'
              ? 'bg-blue-50 border-blue-200 text-blue-700'
              : 'bg-slate-50 border-slate-200 text-slate-600';

    const renderChannel = (side: Side) => {
        const isRnb = side === 'rnb';
        const accent = isRnb
            ? {
                  on: 'bg-amber-100 border-amber-400 text-amber-900',
                  off: 'bg-white border-slate-200 text-slate-700 hover:border-amber-300',
                  head: 'text-amber-700',
                  icon: 'text-amber-600',
              }
            : {
                  on: 'bg-sky-100 border-sky-400 text-sky-900',
                  off: 'bg-white border-slate-200 text-slate-700 hover:border-sky-300',
                  head: 'text-sky-700',
                  icon: 'text-sky-600',
              };
        return (
            <div className="flex-1 min-w-0">
                <div className={`flex items-center gap-2 mb-2 text-sm font-semibold ${accent.head}`}>
                    <Radio className="w-4 h-4" />
                    {isRnb ? 'Kanal 1: Rhythm and blues' : 'Kanal 2: Country'}
                </div>
                <div className="flex flex-col gap-2">
                    {LAYERS.filter((l) => l.side === side).map((l) => {
                        const on = active[l.id];
                        return (
                            <motion.button
                                key={l.id}
                                type="button"
                                onClick={() => toggleLayer(l.id)}
                                whileTap={{ scale: 0.96 }}
                                animate={on ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                                transition={{ duration: 0.25 }}
                                aria-pressed={on}
                                className={`flex items-center gap-3 text-left rounded-xl border-2 px-3 py-2 shadow-sm ${
                                    on ? accent.on : accent.off
                                }`}
                            >
                                <l.Icon className={`w-5 h-5 shrink-0 ${accent.icon}`} />
                                <span className="min-w-0">
                                    <span className="block text-sm font-semibold">{l.name}</span>
                                    <span className="block text-xs opacity-75">{l.hint}</span>
                                </span>
                                <span
                                    className={`ml-auto text-[10px] font-bold uppercase rounded-full px-2 py-0.5 ${
                                        on ? 'bg-white/80' : 'bg-slate-100 text-slate-400'
                                    }`}
                                >
                                    {on ? 'På' : 'Av'}
                                </span>
                            </motion.button>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                <Radio className="w-5 h-5 text-indigo-500" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Skru på lyder fra to radiokanaler i USA på 1950-tallet og hør hva som skjer
                        når de møtes.
                    </p>
                </div>
            </div>

            <div className="p-6 flex flex-col md:flex-row gap-5 items-stretch">
                {renderChannel('rnb')}

                <div className="flex flex-col items-center justify-center gap-2 md:w-32 shrink-0">
                    <div className="relative w-24 h-24">
                        <motion.div
                            className="absolute inset-0 rounded-full bg-slate-800 border-4 border-slate-300 shadow-md"
                            animate={playing ? { rotate: 360 } : { rotate: 0 }}
                            transition={
                                playing
                                    ? { repeat: Infinity, duration: 1.6, ease: 'linear' }
                                    : { duration: 0.3 }
                            }
                        >
                            <div className="absolute inset-3 rounded-full border border-slate-600" />
                            <div className="absolute inset-6 rounded-full border border-slate-600" />
                            <div
                                className={`absolute inset-[38%] rounded-full ${
                                    isRock
                                        ? 'bg-rose-400'
                                        : rnbOn
                                          ? 'bg-amber-300'
                                          : countryOn
                                            ? 'bg-sky-300'
                                            : 'bg-slate-200'
                                }`}
                            />
                            <div className="absolute top-2 left-1/2 w-1 h-3 -ml-0.5 rounded bg-white/60" />
                        </motion.div>
                        <AnimatePresence>
                            {isRock && (
                                <motion.div
                                    key="spark"
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0, opacity: 0 }}
                                    className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1.5 shadow-md"
                                >
                                    <Sparkles className="w-4 h-4" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={mixName(rnbOn, countryOn)}
                            initial={{ opacity: 0, y: 6, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: isRock ? [1, 1.15, 1] : 1 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.35 }}
                            className={`text-center font-bold ${
                                isRock ? 'text-rose-600 text-lg' : 'text-slate-600 text-sm'
                            }`}
                        >
                            {mixName(rnbOn, countryOn)}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {renderChannel('country')}
            </div>

            <div className="mx-6 mb-4">
                <motion.div
                    key={feedback.text}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`px-4 py-3 rounded-lg border text-sm ${feedbackClass}`}
                >
                    {feedback.text}
                </motion.div>
            </div>

            <div className="px-6 pb-5 flex items-center justify-between">
                <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 py-2 text-sm font-medium transition-colors"
                >
                    {playing ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {playing ? 'Stopp musikken' : 'Spill av'}
                </button>
                <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-600 text-sm transition-colors"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
