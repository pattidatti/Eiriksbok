import { motion } from 'framer-motion';
import { Lightbulb, Eye, PenLine, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';
import type { LiteraryDevice, WorkshopMode } from '../../data/virkemiddelverkstedet/types';

interface TheoryCardProps {
    device: LiteraryDevice;
    mode: WorkshopMode;
    onStart: () => void;
    onBack: () => void;
}

export const TheoryCard = ({ device, mode, onStart, onBack }: TheoryCardProps) => {
    const isApply = mode === 'bruk';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-2xl mx-auto"
        >
            <Button variant="rolig" size="liten" onClick={onBack} className="mb-5">
                Tilbake
            </Button>

            <div className="rounded-flate border border-linje bg-side overflow-hidden">
                {/* Hero header */}
                <div className="bg-band p-8 text-center">
                    <span className="text-5xl mb-3 block">{device.emoji}</span>
                    <h2 className="text-2xl font-display font-bold text-slate-900">
                        {device.name}
                    </h2>
                    <p className="mt-1 text-under text-dempet">
                        {isApply
                            ? 'Bruk virkemiddelet'
                            : device.category === 'virkemiddel'
                              ? 'Virkemiddel'
                              : 'Analysebegrep'}
                    </p>
                </div>

                <div className="p-6 space-y-6">
                    {/* Definition */}
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Lightbulb className="w-4 h-4 text-amber-500" />
                            <h3 className="font-bold text-slate-800">Hva er det?</h3>
                        </div>
                        <p className="text-slate-600 leading-relaxed">{device.theory.definition}</p>
                    </div>

                    {/* How to recognize / How to use */}
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            {isApply ? (
                                <PenLine className="w-4 h-4 text-aksent" />
                            ) : (
                                <Eye className="w-4 h-4 text-aksent" />
                            )}
                            <h3 className="font-bold text-slate-800">
                                {isApply ? 'Slik bruker du det' : 'Slik kjenner du det igjen'}
                            </h3>
                        </div>
                        <p className="text-slate-600 leading-relaxed">
                            {device.theory.howToRecognize}
                        </p>
                    </div>

                    {/* Examples */}
                    <div>
                        <h3 className="font-bold text-slate-800 mb-3">Eksempler</h3>
                        <div className="space-y-3">
                            {device.theory.examples.map((example, i) => (
                                <div key={i} className="rounded-rad bg-band p-4">
                                    <p className="font-medium text-slate-800 italic mb-1.5">
                                        &quot;{example.text}&quot;
                                    </p>
                                    <p className="text-sm text-slate-600">{example.explanation}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Common mistakes */}
                    {device.theory.commonMistakes && (
                        <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
                            <div className="flex items-center gap-2 mb-1">
                                <AlertTriangle className="w-4 h-4 text-amber-600" />
                                <h3 className="font-bold text-amber-800 text-sm">Pass på!</h3>
                            </div>
                            <p className="text-sm text-amber-700">{device.theory.commonMistakes}</p>
                        </div>
                    )}
                </div>

                <div className="border-t border-linje p-6">
                    <Button onClick={onStart}>
                        {isApply ? 'Start skriveoppgavene' : 'Start oppgavene'}
                    </Button>
                </div>
            </div>
        </motion.div>
    );
};
