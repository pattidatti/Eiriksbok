import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { PhilosophyAxis } from '../../../../data/philosophy/types';
import { AXIS_PAIRS, AXIS_LABELS, AXIS_DESCRIPTIONS } from '../../../../data/philosophy/types';

interface AlignmentRadarProps {
    alignment: Record<PhilosophyAxis, number>;
}

// Aksene lagres som 12 uavhengige 0-100-verdier, men er konseptuelt 6 motpoler.
// Her vises hvert par som én bipolar skala: differansen mellom polene avgjør
// hvor markøren står (50 = nøytral midt).
const pairPosition = (
    alignment: Record<PhilosophyAxis, number>,
    left: PhilosophyAxis,
    right: PhilosophyAxis
): number => {
    const diff = (alignment[right] ?? 50) - (alignment[left] ?? 50);
    return Math.max(2, Math.min(98, 50 + diff / 2));
};

export const AlignmentRadar: React.FC<AlignmentRadarProps> = ({ alignment }) => {
    const [showDescriptions, setShowDescriptions] = useState(false);

    return (
        <div>
            <div className="space-y-4">
                {AXIS_PAIRS.map(([left, right]) => {
                    const pos = pairPosition(alignment, left, right);
                    const leansLeft = pos < 48;
                    const leansRight = pos > 52;
                    return (
                        <div key={left}>
                            <div className="flex items-baseline justify-between mb-1">
                                <span
                                    className={`text-under transition-colors ${
                                        leansLeft ? 'font-bold text-blekk' : 'text-dempet'
                                    }`}
                                >
                                    {AXIS_LABELS[left]}
                                </span>
                                <span
                                    className={`text-under transition-colors ${
                                        leansRight ? 'font-bold text-blekk' : 'text-dempet'
                                    }`}
                                >
                                    {AXIS_LABELS[right]}
                                </span>
                            </div>
                            <div className="relative h-2 rounded-full bg-pille">
                                {/* Nøytral midtstrek */}
                                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-3 bg-dempet" />
                                <motion.div
                                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full border-3 border-side bg-aksent"
                                    initial={false}
                                    animate={{ left: `${pos}%` }}
                                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
            <button
                type="button"
                aria-expanded={showDescriptions}
                onClick={() => setShowDescriptions(!showDescriptions)}
                className="focus-ring mt-3 min-h-11 rounded font-bold text-blekk underline underline-offset-2"
            >
                {showDescriptions ? 'Skjul forklaring' : 'Hva betyr skalaene?'}
            </button>
            {showDescriptions && (
                <div className="mt-3 space-y-2">
                    {AXIS_PAIRS.map(([left, right]) => (
                        <div key={left} className="text-under">
                            <p>
                                <span className="font-bold text-blekk">{AXIS_LABELS[left]}:</span>{' '}
                                <span className="text-dempet">{AXIS_DESCRIPTIONS[left]}</span>
                            </p>
                            <p>
                                <span className="font-bold text-blekk">{AXIS_LABELS[right]}:</span>{' '}
                                <span className="text-dempet">{AXIS_DESCRIPTIONS[right]}</span>
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
