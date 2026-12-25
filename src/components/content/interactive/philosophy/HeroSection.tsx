import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import type { PhilosophyProfile } from '../../../../data/philosophy/types';
import { getLevelTitle, getNextQuest } from '../../../../data/philosophy/questRegistry';

interface HeroSectionProps {
    profile: PhilosophyProfile;
    progress: { completed: number; total: number; percent: number };
    onStartQuest: (questId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ profile, progress, onStartQuest }) => {
    const nextQuest = getNextQuest(profile);
    const allDone = !nextQuest;

    if (allDone) {
        return (
            <section className="oppgave relative">
                <div className="oppgave-topp relative">
                    <div>
                        <h2 className="oppgave-tittel">Odysseen er fullført!</h2>
                        <p className="oppgave-under">Du har samtalt med alle filosofene. Nivå {profile.level}: {getLevelTitle(profile.level)}.</p>
                    </div>
                </div>
            </section>
        );
    }

    const imagePath = `/images/filosofi/${nextQuest.philosopherId}_hero.webp`;

    return (
        <section className="relative rounded-3xl bg-indigo-600 overflow-hidden group">
            <div className="absolute inset-0 bg-indigo-500" />
            <div className="absolute top-0 right-0 w-1/2 h-full overflow-hidden opacity-30 mix-blend-overlay group-hover:opacity-55 transition-opacity duration-700">
                <motion.img
                    src={imagePath}
                    alt={nextQuest.philosopherId}
                    className="object-cover h-full w-full object-top"
                    initial={{ scale: 1.05 }}
                    animate={{ scale: 1.18 }}
                    transition={{ duration: 22, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                />
            </div>

            <div className="relative z-10 p-8 md:p-10 max-w-xl">
                <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-white">
                        {progress.completed === 0 ? 'Start din reise' : 'Neste utfordring'}
                    </span>
                    <motion.div
                        className="w-2 h-2 rounded-full bg-white"
                        animate={{ opacity: [1, 0.3, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    />
                </div>

                <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-3 leading-tight">
                    {nextQuest.title}
                </h2>
                <p className="text-sm md:text-base text-white/70 mb-6 leading-relaxed">
                    {nextQuest.description}
                </p>

                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => onStartQuest(nextQuest.id)}
                        className="px-8 py-3 rounded-2xl bg-white text-indigo-600 font-bold text-xs hover:bg-black hover:text-white hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                    >
                        <Sparkles size={14} />
                        Start Dialog
                    </button>
                    <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 border border-white/10 text-white/60 text-xs font-bold">
                        <ArrowRight size={14} />
                        {progress.completed}/{progress.total} fullført
                    </div>
                </div>
            </div>
        </section>
    );
};
