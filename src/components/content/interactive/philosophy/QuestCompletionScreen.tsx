import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../../../ui/Button';
import { PageTitle } from '../../../ui/Headings';
import { Stats } from '../../../ui/Stats';
import type {
    DialogueChoice,
    PhilosophyAxis,
    PhilosophyQuest,
} from '../../../../data/philosophy/types';
import { AXIS_DESCRIPTIONS, AXIS_LABELS } from '../../../../data/philosophy/types';
import { usePhilosophyProfile } from '../../../../hooks/usePhilosophyProfile';
import { findQuestConfig, getNextQuest } from '../../../../data/philosophy/questRegistry';
import { AchievementUnlockedModal } from './AchievementUnlockedModal';
import confetti from 'canvas-confetti';

interface QuestCompletionScreenProps {
    quest: PhilosophyQuest;
    choicesMade?: DialogueChoice[];
    newlyEarnedAchievementIds?: string[];
    onClose: () => void;
    onStartNextQuest?: (questId: string) => void;
}

export const QuestCompletionScreen: React.FC<QuestCompletionScreenProps> = ({
    quest,
    choicesMade = [],
    newlyEarnedAchievementIds = [],
    onClose,
    onStartNextQuest,
}) => {
    const { profile, ACHIEVEMENTS, reflections, saveReflection } = usePhilosophyProfile();
    const [xpAnimated, setXpAnimated] = useState(0);
    const [achievementModalDismissed, setAchievementModalDismissed] = useState(false);

    const nextQuest = getNextQuest(profile);
    const questConfig = findQuestConfig(quest.id);
    const newlyEarnedAchievements = useMemo(
        () => ACHIEVEMENTS.filter((a) => newlyEarnedAchievementIds.includes(a.id)),
        [ACHIEVEMENTS, newlyEarnedAchievementIds]
    );

    const aggregatedImpact = useMemo(() => {
        const totals: Partial<Record<PhilosophyAxis, number>> = {};
        for (const choice of choicesMade) {
            if (!choice.impact) continue;
            for (const [axis, value] of Object.entries(choice.impact)) {
                if (!value) continue;
                const key = axis as PhilosophyAxis;
                totals[key] = (totals[key] || 0) + value;
            }
        }
        return Object.entries(totals)
            .filter(([, v]) => v && v !== 0)
            .sort(([, a], [, b]) => Math.abs(b!) - Math.abs(a!))
            .slice(0, 3) as [PhilosophyAxis, number][];
    }, [choicesMade]);

    useEffect(() => {
        confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#6366f1', '#a855f7', '#fbbf24'],
        });

        const step = Math.max(10, Math.round(quest.rewardXp / 30));
        const interval = setInterval(() => {
            setXpAnimated((prev) => {
                if (prev < quest.rewardXp) return Math.min(prev + step, quest.rewardXp);
                return prev;
            });
        }, 30);

        return () => clearInterval(interval);
    }, [quest.rewardXp]);

    return (
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 pt-4 pb-18">
            {!achievementModalDismissed && newlyEarnedAchievements.length > 0 && (
                <AchievementUnlockedModal
                    achievements={newlyEarnedAchievements}
                    onDismiss={() => setAchievementModalDismissed(true)}
                />
            )}
            <PageTitle center text={`Du har snakket med ${quest.mentor}.`}>
                Samtalen er ferdig!
            </PageTitle>

            {/* Learning Goal — hva du nettopp lærte */}
            {questConfig?.learningGoal && (
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="w-full rounded-flate bg-band p-5 sm:p-6"
                >
                    <h2 className="mb-2 text-kort text-blekk">Dette har du lært</h2>
                    <p className="leading-relaxed">{questConfig.learningGoal}</p>
                </motion.div>
            )}

            {/* Dominant Alignment — dine valg flyttet kompasset hit */}
            {aggregatedImpact.length > 0 && (
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.55 }}
                    className="w-full rounded-flate border-2 border-linje p-5 sm:p-6"
                >
                    <h2 className="mb-2 text-kort text-blekk">Dine valg trakk deg mot</h2>
                    <ul className="space-y-2">
                        {aggregatedImpact.map(([axis, value]) => {
                            const positive = value > 0;
                            return (
                                <li key={axis} className="flex flex-wrap items-baseline gap-2">
                                    <span
                                        className={`shrink-0 rounded-mini px-2.5 py-1 text-under font-bold ${
                                            positive
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'bg-rose-50 text-rose-700'
                                        }`}
                                    >
                                        {positive ? '↑' : '↓'} {AXIS_LABELS[axis]}{' '}
                                        {positive ? '+' : ''}
                                        {value}
                                    </span>
                                    <span className="text-under text-dempet">
                                        {AXIS_DESCRIPTIONS[axis]}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </motion.div>
            )}

            <Stats
                items={[
                    { value: `+${xpAnimated}`, label: 'XP' },
                    { value: profile.level, label: 'nivå' },
                ]}
            />

            {/* Reflection Questions - besvarbare, lagres i tenkedagboken */}
            {quest.reflectionQuestions && quest.reflectionQuestions.length > 0 && (
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="w-full rounded-flate bg-band p-5 sm:p-6"
                >
                    <h2 className="mb-2 text-kort text-blekk">Hva tenker du?</h2>
                    <div className="space-y-4">
                        {quest.reflectionQuestions.map((q, i) => (
                            <ReflectionField
                                key={i}
                                question={q}
                                initialAnswer={reflections[quest.id]?.[i]?.a ?? ''}
                                onSave={(text) => saveReflection(quest.id, i, q, text)}
                            />
                        ))}
                    </div>
                    <p className="mt-3 text-under text-dempet">
                        Svarene dine lagres i tenkedagboka på oversikten.
                    </p>
                </motion.div>
            )}

            <div className="flex flex-wrap justify-center gap-3">
                {nextQuest && onStartNextQuest && (
                    <Button onClick={() => onStartNextQuest(nextQuest.id)}>
                        Neste: {nextQuest.title}
                    </Button>
                )}
                {questConfig?.philosopherId && (
                    <Button
                        variant="rolig"
                        to={`/krle/filosofi/sammenlign?velg=${questConfig.philosopherId}`}
                    >
                        Sammenlign {quest.mentor} med andre
                    </Button>
                )}
                <Button variant="rolig" onClick={onClose}>
                    Tilbake til oversikten
                </Button>
            </div>
        </div>
    );
};

interface ReflectionFieldProps {
    question: string;
    initialAnswer: string;
    onSave: (text: string) => void;
}

// Tekstfelt for ett refleksjonsspørsmål. Lagrer ved blur, og viser en kort
// bekreftelse så eleven vet at svaret er tatt vare på.
const ReflectionField: React.FC<ReflectionFieldProps> = ({ question, initialAnswer, onSave }) => {
    const [value, setValue] = useState(initialAnswer);
    const [savedAt, setSavedAt] = useState<number | null>(null);

    useEffect(() => {
        if (savedAt === null) return;
        const timer = setTimeout(() => setSavedAt(null), 2000);
        return () => clearTimeout(timer);
    }, [savedAt]);

    const handleBlur = () => {
        if (value.trim() === initialAnswer.trim() && !value.trim()) return;
        onSave(value.trim());
        if (value.trim()) setSavedAt(Date.now());
    };

    return (
        <div>
            <p className="mb-2 font-bold text-blekk">{question}</p>
            <div className="relative">
                <textarea
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onBlur={handleBlur}
                    rows={3}
                    aria-label={question}
                    placeholder="Skriv tanken din her..."
                    className="focus-ring w-full resize-none rounded-rad border-2 border-linje bg-side p-3 text-blekk placeholder:text-dempet"
                />
                {savedAt !== null && (
                    <motion.span
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute right-3 bottom-3 text-under font-bold text-emerald-700"
                    >
                        Lagret
                    </motion.span>
                )}
            </div>
        </div>
    );
};
