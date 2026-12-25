import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X, Hand, Move, Flame } from 'lucide-react';
import { Button } from '../../ui/Button';
import { markTutorialSeen } from '../../../utils/chronoStats';

interface ChronoTutorialProps {
    onComplete: () => void;
}

const STEPS = [
    {
        title: 'Legg kortene i rekkefølge',
        body: 'Du får ett historisk kort om gangen. Det som skjedde først skal stå først.',
        icon: '🕰️',
    },
    {
        title: 'Dra eller trykk for å plassere',
        body: 'Dra kortet dit du tror det hører hjemme, eller trykk på plassen. Du kan bruke både mus og finger.',
        icon: <Hand className="w-12 h-12" />,
        secondaryIcon: <Move className="w-12 h-12" />,
    },
    {
        title: 'Flere på rad gir mer poeng',
        body: 'Treffer du mer enn tre på rad, får du ekstra poeng. Men pass på: du har bare 3 liv.',
        icon: <Flame className="w-12 h-12 text-orange-500" />,
    },
];

export const ChronoTutorial: React.FC<ChronoTutorialProps> = ({ onComplete }) => {
    const [step, setStep] = useState(0);
    const isLast = step === STEPS.length - 1;

    const finish = () => {
        markTutorialSeen();
        onComplete();
    };

    const current = STEPS[step];

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4"
        >
            <motion.div
                key={step}
                initial={{ scale: 0.94, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full overflow-hidden"
            >
                <div className="relative p-6 md:p-8">
                    <button
                        onClick={finish}
                        aria-label="Hopp over"
                        className="absolute top-3 right-3 text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-slate-100"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div className="flex flex-col items-center text-center">
                        <span className="text-xs font-bold text-indigo-500 mb-2">
                            Steg {step + 1} av {STEPS.length}
                        </span>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`icon-${step}`}
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.5, opacity: 0 }}
                                className="my-4 h-20 flex items-center justify-center gap-3 text-indigo-600"
                            >
                                {typeof current.icon === 'string' ? (
                                    <span className="text-6xl">{current.icon}</span>
                                ) : (
                                    current.icon
                                )}
                                {current.secondaryIcon && (
                                    <>
                                        <ArrowRight className="w-6 h-6 text-slate-300" />
                                        {current.secondaryIcon}
                                    </>
                                )}
                            </motion.div>
                        </AnimatePresence>

                        <h2 className="text-2xl font-bold text-slate-800 mb-2 leading-tight">
                            {current.title}
                        </h2>
                        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                            {current.body}
                        </p>
                    </div>

                    {/* Step indicators */}
                    <div className="flex justify-center gap-2 mt-6">
                        {STEPS.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setStep(i)}
                                aria-label={`Gå til steg ${i + 1}`}
                                className={`h-2 rounded-full transition-all ${
                                    i === step
                                        ? 'w-8 bg-indigo-600'
                                        : 'w-2 bg-slate-200 hover:bg-slate-300'
                                }`}
                            />
                        ))}
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-2">
                        <Button variant="rolig" onClick={finish}>
                            Hopp over
                        </Button>
                        <Button onClick={() => (isLast ? finish() : setStep(step + 1))}>
                            {isLast ? 'Start' : 'Neste'}
                        </Button>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};
