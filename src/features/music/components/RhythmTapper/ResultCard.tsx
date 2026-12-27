import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import type { PhraseResult } from '../../lib/rhythmTypes';
import { advice } from './feedback';

/** Stjerner, poeng og ett råd. */
export function ResultCard({ result }: { result: PhraseResult }) {
    const { stars, score } = result;

    useEffect(() => {
        if (stars < 3 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        void import('canvas-confetti').then(({ default: confetti }) =>
            confetti({ particleCount: 70, spread: 75, origin: { x: 0.72, y: 0.75 } })
        );
    }, [stars]);

    return (
        <div aria-live="polite">
            <div className="flex items-center gap-4">
                <div className="flex gap-1" role="img" aria-label={`${stars} av 3 stjerner`}>
                    {[1, 2, 3].map((n) => (
                        <motion.span
                            key={n}
                            initial={{ scale: 0, rotate: -40 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{
                                type: 'spring',
                                stiffness: 420,
                                damping: 14,
                                delay: n * 0.12,
                            }}
                        >
                            <Star
                                className={`size-9 ${n <= stars ? 'fill-gul text-fag-historie-sterk' : 'fill-pille text-linje'}`}
                                strokeWidth={1.5}
                            />
                        </motion.span>
                    ))}
                </div>
                <span className="text-seksjon text-blekk tabular-nums">{score} poeng</span>
            </div>
            <p className="mt-2 text-lg leading-snug text-blekk">{advice(result)}</p>
        </div>
    );
}
