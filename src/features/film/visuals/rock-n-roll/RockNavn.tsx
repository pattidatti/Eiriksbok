import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { FARGE } from './felles';
import { RockOverskrift } from './RockOverskrift';

/**
 * Navnet på musikken: en hitliste der overskriften bytter. Først et spørsmålstegn, så det
 * gamle navnet «rasemusikk» (som blir merket krenkende med et rødt kryss ved siden av), så
 * det nye navnet rhythm and blues, og til slutt to av de tidlige artistene på lista.
 */

const OVERSKRIFT = [
    'Kanal 1: rhythm and blues',
    'Før: et annet navn',
    'Etter andre verdenskrig',
    'Billboard, 1940-tallet',
    'Av og for afroamerikanere',
];

const ARTISTER = ['Louis Jordan', 'Big Joe Turner'];

function Plate({ farge }: { farge: string }) {
    return (
        <svg width={46} height={46} viewBox="0 0 46 46">
            <circle cx={23} cy={23} r={21} fill="#111827" />
            <circle cx={23} cy={23} r={15} fill="none" stroke="#374151" strokeWidth={1.5} />
            <circle cx={23} cy={23} r={8} fill={farge} />
            <circle cx={23} cy={23} r={2} fill="#111827" />
        </svg>
    );
}

function Kryss() {
    return (
        <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className="flex items-center justify-center rounded-full shadow-lg"
            style={{ width: 64, height: 64, background: FARGE.fare }}
        >
            <svg width={34} height={34} viewBox="0 0 34 34">
                <path d="M 6 6 L 28 28 M 28 6 L 6 28" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
            </svg>
        </motion.div>
    );
}

export function RockNavn({ beat }: VisualProps) {
    const nytt = beat >= 3;
    return (
        <div className="absolute inset-0" style={{ background: '#f3ead8' }}>
            <Flate>
                <div className="absolute" style={{ left: 250, top: 96, width: 500 }}>
                    {/* Hodet på lista: navnet som byttes. */}
                    <div
                        className="relative rounded-t-3xl px-6 flex items-center justify-center"
                        style={{
                            height: 96,
                            background: nytt ? FARGE.rnb : beat >= 1 ? '#57534e' : '#a8a29e',
                            transition: 'background 0.6s',
                        }}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={nytt ? 'ny' : beat >= 1 ? 'gammel' : 'tom'}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.45 }}
                                className="font-display font-black text-white text-center"
                                style={{ fontSize: nytt ? 44 : 40 }}
                            >
                                {nytt ? 'Rhythm and blues' : beat >= 1 ? '«rasemusikk»' : '?'}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                    {/* Selve lista. */}
                    <div className="rounded-b-3xl shadow-2xl px-6 py-4" style={{ background: '#ffffff' }}>
                        <div className="text-lg font-bold mb-2" style={{ color: '#475569' }}>
                            Hitliste for svarte artister
                        </div>
                        {[0, 1, 2, 3].map((i) => {
                            const navn = beat >= 4 ? ARTISTER[i] : undefined;
                            return (
                                <div
                                    key={i}
                                    className="flex items-center gap-4 py-1.5"
                                    style={{ borderTop: i ? '2px solid #f1f5f9' : undefined }}
                                >
                                    <Plate farge={nytt ? FARGE.rnb : '#a8a29e'} />
                                    {navn ? (
                                        <motion.div
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.4 + i * 0.6 }}
                                            className="font-display font-black text-3xl"
                                            style={{ color: FARGE.tekst }}
                                        >
                                            {navn}
                                        </motion.div>
                                    ) : (
                                        <div className="rounded-full" style={{ height: 16, width: 220 - i * 30, background: '#e2e8f0' }} />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Det gamle navnet blir krenkende: rødt kryss ved siden av, teksten står urørt. */}
                <AnimatePresence>
                    {beat === 2 && (
                        <motion.div
                            key="krenk"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute flex items-center gap-4"
                            style={{ left: 770, top: 112 }}
                        >
                            <Kryss />
                        </motion.div>
                    )}
                    {beat === 2 && (
                        <motion.div
                            key="krenk-tekst"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.5 }}
                            className="absolute"
                            style={{ left: 30, top: 230, width: 200 }}
                        >
                            <div
                                className="rounded-2xl px-4 py-3 shadow-xl text-center"
                                style={{ background: '#fff', border: `4px solid ${FARGE.fare}` }}
                            >
                                <div className="font-display font-black text-3xl" style={{ color: FARGE.fare }}>
                                    Krenkende
                                </div>
                                <div className="text-xl font-semibold" style={{ color: '#334155' }}>
                                    = sårende
                                </div>
                            </div>
                        </motion.div>
                    )}
                    {beat >= 3 && (
                        <motion.div
                            key="for"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            className="absolute flex items-center gap-3"
                            style={{ left: 768, top: 110 }}
                        >
                            <div className="rounded-xl px-3 py-2 shadow-lg" style={{ background: '#fff' }}>
                                <div className="text-lg font-bold" style={{ color: '#475569' }}>
                                    før:
                                </div>
                                <div className="text-xl font-black" style={{ color: '#57534e' }}>
                                    «rasemusikk»
                                </div>
                            </div>
                            <div style={{ transform: 'scale(0.6)' }}>
                                <Kryss />
                            </div>
                        </motion.div>
                    )}
                    {beat === 3 && (
                        <motion.div
                            key="bb"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.4 }}
                            className="absolute"
                            style={{ left: 20, top: 210, width: 215 }}
                        >
                            <div
                                className="rounded-2xl px-4 py-3 shadow-xl text-center"
                                style={{ background: '#fff', border: `4px solid ${FARGE.rnb}` }}
                            >
                                <div className="text-xl font-semibold" style={{ color: '#334155' }}>
                                    Hitlistebladet
                                </div>
                                <div className="font-display font-black text-3xl" style={{ color: FARGE.rnb }}>
                                    Billboard
                                </div>
                                <div className="text-xl font-semibold" style={{ color: '#334155' }}>
                                    bruker det nye navnet
                                </div>
                            </div>
                        </motion.div>
                    )}
                    {beat >= 4 && (
                        <motion.div
                            key="felles"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="absolute"
                            style={{ left: 20, top: 200, width: 215 }}
                        >
                            <div
                                className="rounded-2xl px-4 py-3 shadow-xl text-center"
                                style={{ background: '#fff', border: `4px solid ${FARGE.rnb}` }}
                            >
                                <div className="font-display font-black text-2xl" style={{ color: FARGE.rnb }}>
                                    Fellesnavn
                                </div>
                                <div className="text-xl font-semibold" style={{ color: '#334155' }}>
                                    populærmusikk av og for afroamerikanere
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Flate>
            <RockOverskrift tekst={OVERSKRIFT[Math.min(beat, OVERSKRIFT.length - 1)]} />
        </div>
    );
}
