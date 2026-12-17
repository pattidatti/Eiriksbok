import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Tone from 'tone';
import { Clapperboard, Play, RotateCcw, Sparkles, Check } from 'lucide-react';

interface LydsporbytterenProps {
    title?: string;
}

type TrackId = 'reallyd' | 'glad' | 'skummel' | 'trist';
type Phase = 'idle' | 'active' | 'complete';

interface TrackDef {
    id: TrackId;
    name: string;
    hint: string;
}

const TRACKS: TrackDef[] = [
    { id: 'reallyd', name: 'Bare fottrinn', hint: 'Ingen musikk, bare lyden i rommet' },
    { id: 'glad', name: 'Lett og lys', hint: 'Rask dur-melodi som spretter' },
    { id: 'skummel', name: 'Mørk og truende', hint: 'Dyp brumming og skurrende strykere' },
    { id: 'trist', name: 'Sår og stille', hint: 'Langsomme moll-akkorder' },
];

const GUESSES = [
    'En overraskelsesfest',
    'Noe farlig som venter',
    'Et tomt rom fullt av minner',
    'Ingenting spesielt',
];

const CLIP_SECONDS = 6;

export function Lydsporbytteren({ title = 'Lydsporbytteren' }: LydsporbytterenProps) {
    const [phase, setPhase] = useState<Phase>('idle');
    const [playing, setPlaying] = useState<TrackId | null>(null);
    const [waitingFor, setWaitingFor] = useState<TrackId | null>(null);
    const [answers, setAnswers] = useState<Partial<Record<TrackId, string>>>({});
    const [walkKey, setWalkKey] = useState(0);
    const nodesRef = useRef<Tone.ToneAudioNode[]>([]);
    const timeoutRef = useRef<number | null>(null);

    const stopAudio = () => {
        nodesRef.current.forEach((n) => n.dispose());
        nodesRef.current = [];
        if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
    };

    useEffect(() => stopAudio, []);

    const scheduleTrack = (id: TrackId) => {
        const t0 = Tone.now() + 0.05;
        const keep = <T extends Tone.ToneAudioNode>(node: T): T => {
            nodesRef.current.push(node);
            return node;
        };

        // Fottrinn ligger under alle versjonene - det er "reallyden" i scenen.
        const steps = keep(
            new Tone.MembraneSynth({
                pitchDecay: 0.02,
                octaves: 2,
                envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.05 },
            }).toDestination()
        );
        steps.volume.value = id === 'reallyd' ? -8 : -20;
        for (let s = 0; s < CLIP_SECONDS / 0.6; s++) {
            steps.triggerAttackRelease('C2', 0.08, t0 + s * 0.6);
        }

        if (id === 'glad') {
            const synth = keep(
                new Tone.PolySynth(Tone.Synth, {
                    oscillator: { type: 'triangle' },
                    envelope: { attack: 0.01, decay: 0.15, sustain: 0.2, release: 0.3 },
                }).toDestination()
            );
            synth.volume.value = -12;
            const melody = ['C5', 'E5', 'G5', 'E5', 'F5', 'A5', 'G5', 'E5', 'D5', 'G5', 'B4', 'D5'];
            const chords = [
                ['C4', 'E4', 'G4'],
                ['F4', 'A4', 'C5'],
                ['G4', 'B4', 'D5'],
                ['C4', 'E4', 'G4'],
            ];
            for (let bar = 0; bar < 4; bar++) {
                synth.triggerAttackRelease(chords[bar], 0.3, t0 + bar * 1.5);
                for (let n = 0; n < 6; n++) {
                    const note = melody[(bar * 3 + n) % melody.length];
                    synth.triggerAttackRelease(note, 0.15, t0 + bar * 1.5 + n * 0.25);
                }
            }
        }

        if (id === 'skummel') {
            const drone = keep(
                new Tone.Synth({
                    oscillator: { type: 'sawtooth' },
                    envelope: { attack: 1.5, decay: 0, sustain: 1, release: 1 },
                }).toDestination()
            );
            drone.volume.value = -24;
            drone.volume.rampTo(-12, CLIP_SECONDS - 1, t0);
            drone.triggerAttackRelease('C2', CLIP_SECONDS - 0.5, t0);

            const tremolo = keep(
                new Tone.PolySynth(Tone.Synth, {
                    oscillator: { type: 'sawtooth' },
                    envelope: { attack: 0.01, decay: 0.05, sustain: 0.3, release: 0.05 },
                }).toDestination()
            );
            tremolo.volume.value = -30;
            tremolo.volume.rampTo(-16, CLIP_SECONDS - 1, t0);
            for (let i = 0; i < (CLIP_SECONDS - 1.5) / 0.09; i++) {
                tremolo.triggerAttackRelease(['B4', 'C5'], 0.06, t0 + 1 + i * 0.09);
            }
        }

        if (id === 'trist') {
            const pad = keep(
                new Tone.PolySynth(Tone.Synth, {
                    oscillator: { type: 'sine' },
                    envelope: { attack: 0.4, decay: 0.3, sustain: 0.6, release: 1.2 },
                }).toDestination()
            );
            pad.volume.value = -12;
            const chords = [
                ['A3', 'C4', 'E4'],
                ['F3', 'A3', 'C4'],
                ['D3', 'F3', 'A3'],
                ['E3', 'G#3', 'B3'],
            ];
            chords.forEach((c, i) => pad.triggerAttackRelease(c, 1.3, t0 + i * 1.5));
            const melody = ['E5', 'D5', 'C5', 'B4'];
            melody.forEach((n, i) => pad.triggerAttackRelease(n, 1.1, t0 + 0.4 + i * 1.5));
        }
    };

    const playTrack = async (id: TrackId) => {
        if (playing) return;
        if (Tone.context.state !== 'running') await Tone.start();
        stopAudio();
        setPhase('active');
        setPlaying(id);
        setWaitingFor(null);
        setWalkKey((k) => k + 1);
        scheduleTrack(id);
        timeoutRef.current = window.setTimeout(() => {
            setPlaying(null);
            setWaitingFor(id);
        }, CLIP_SECONDS * 1000);
    };

    const answer = (guess: string) => {
        if (!waitingFor) return;
        const next = { ...answers, [waitingFor]: guess };
        setAnswers(next);
        setWaitingFor(null);
        stopAudio();
        if (TRACKS.every((t) => next[t.id])) setPhase('complete');
    };

    const handleReset = () => {
        stopAudio();
        setPhase('idle');
        setPlaying(null);
        setWaitingFor(null);
        setAnswers({});
        setWalkKey((k) => k + 1);
    };

    const answeredCount = TRACKS.filter((t) => answers[t.id]).length;
    const distinct = new Set(Object.values(answers)).size;

    let feedback = 'Velg et lydspor. Se klippet, og gjett hva som venter bak døra.';
    if (playing) feedback = 'Se på personen og lytt. Bildet er det samme hver gang.';
    else if (waitingFor) feedback = 'Hva tror du venter bak døra? Velg ett svar under.';
    else if (phase === 'active')
        feedback = `${answeredCount} av 4 lydspor testet. Prøv et nytt - bildet endrer seg ikke.`;

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                <Clapperboard className="w-5 h-5 text-indigo-500" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Samme filmklipp, fire lydspor. Spill hvert av dem og gjett hva som
                        skjer.
                    </p>
                </div>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-[1fr_220px] gap-4">
                {/* Scenen - identisk for alle lydsporene */}
                <div className="self-start rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                    <svg viewBox="0 0 320 150" className="w-full h-40 block">
                        <rect x="0" y="0" width="320" height="150" fill="#f1f5f9" />
                        <rect x="0" y="118" width="320" height="32" fill="#e2e8f0" />
                        {[40, 110, 180].map((x) => (
                            <rect key={x} x={x} y="28" width="34" height="46" rx="4" fill="#cbd5e1" />
                        ))}
                        <rect x="262" y="40" width="40" height="78" rx="3" fill="#94a3b8" />
                        <circle cx="294" cy="80" r="2.5" fill="#475569" />
                        <motion.g
                            key={walkKey}
                            initial={{ x: 0 }}
                            animate={{ x: playing ? 215 : waitingFor || answeredCount ? 215 : 0 }}
                            transition={{ duration: playing ? CLIP_SECONDS : 0, ease: 'linear' }}
                        >
                            <circle cx="30" cy="70" r="9" fill="#475569" />
                            <rect x="23" y="80" width="14" height="24" rx="5" fill="#475569" />
                            <motion.g
                                animate={playing ? { rotate: [-12, 12, -12] } : { rotate: 0 }}
                                transition={{ duration: 0.6, repeat: playing ? Infinity : 0 }}
                                style={{ originX: '30px', originY: '104px' }}
                            >
                                <rect x="25" y="102" width="4" height="16" rx="2" fill="#475569" />
                            </motion.g>
                            <motion.g
                                animate={playing ? { rotate: [12, -12, 12] } : { rotate: 0 }}
                                transition={{ duration: 0.6, repeat: playing ? Infinity : 0 }}
                                style={{ originX: '30px', originY: '104px' }}
                            >
                                <rect x="31" y="102" width="4" height="16" rx="2" fill="#475569" />
                            </motion.g>
                        </motion.g>
                    </svg>
                    <div className="px-3 py-2 text-xs text-slate-500 border-t border-slate-200 bg-white">
                        En person går mot en lukket dør. Mer skjer ikke.
                    </div>
                </div>

                {/* Lydsporene */}
                <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
                    {TRACKS.map((t) => {
                        const done = !!answers[t.id];
                        const isPlaying = playing === t.id;
                        return (
                            <motion.button
                                key={t.id}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => playTrack(t.id)}
                                disabled={!!playing || !!waitingFor}
                                className={`text-left rounded-xl border px-3 py-2 transition-colors disabled:cursor-not-allowed ${
                                    isPlaying
                                        ? 'bg-indigo-50 border-indigo-300'
                                        : done
                                          ? 'bg-emerald-50 border-emerald-200'
                                          : 'bg-white border-slate-200 hover:shadow-md'
                                }`}
                            >
                                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                    {done ? (
                                        <Check className="w-4 h-4 text-emerald-600" />
                                    ) : (
                                        <Play className="w-4 h-4 text-indigo-500" />
                                    )}
                                    {t.name}
                                </div>
                                <div className="text-xs text-slate-500">
                                    {isPlaying ? 'Spiller …' : t.hint}
                                </div>
                            </motion.button>
                        );
                    })}
                </div>
            </div>

            {/* Gjettesvar */}
            <AnimatePresence>
                {waitingFor && (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-5 pb-3 grid grid-cols-2 gap-2"
                    >
                        {GUESSES.map((g) => (
                            <motion.button
                                key={g}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => answer(g)}
                                className="rounded-full bg-slate-100 hover:bg-indigo-100 text-slate-700 text-sm px-4 py-2"
                            >
                                {g}
                            </motion.button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Feedback-sone */}
            <div className="mx-5 mb-4">
                <AnimatePresence mode="wait">
                    {phase === 'complete' ? (
                        <motion.div
                            key="done"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm"
                        >
                            <div className="flex items-center gap-2 font-semibold mb-2">
                                <motion.span
                                    animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.3, 1] }}
                                    transition={{ duration: 0.8 }}
                                >
                                    <Sparkles className="w-4 h-4" />
                                </motion.span>
                                Bildet var helt likt alle fire gangene
                            </div>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 mb-2">
                                {TRACKS.map((t) => (
                                    <li key={t.id}>
                                        <span className="font-medium">{t.name}:</span>{' '}
                                        {answers[t.id]}
                                    </li>
                                ))}
                            </ul>
                            <p>
                                {distinct > 1
                                    ? `Du ga ${distinct} ulike svar til nøyaktig samme bilde. Det eneste som endret seg, var musikken. Den fortalte deg historien før døra åpnet seg.`
                                    : 'Du ga samme svar hver gang. De fleste lar seg lure av musikken - prøv igjen og legg merke til hva du føler når lydsporet skifter.'}
                            </p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={feedback}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm"
                        >
                            {feedback}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="px-5 pb-5 flex items-center justify-between">
                <span className="text-sm text-slate-500">{answeredCount} / 4 lydspor</span>
                <button
                    onClick={handleReset}
                    className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
