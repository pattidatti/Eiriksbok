import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type {
    PhilosophyQuest,
    DialogueChoice,
    PhilosophyAxis,
} from '../../../../data/philosophy/types';
import { AXIS_LABELS, AXIS_DESCRIPTIONS } from '../../../../data/philosophy/types';
import { ArrowRight } from 'lucide-react';
import { Image } from '../../../Image';
import { Button } from '../../../ui/Button';
import { PageTitle } from '../../../ui/Headings';
import { ProgressBar } from '../../../ui/Stats';
import { usePhilosophyProfile } from '../../../../hooks/usePhilosophyProfile';
import { QuestCompletionScreen } from './QuestCompletionScreen';

interface PhilosophicalQuestEngineProps {
    quest: PhilosophyQuest;
    mentorImage?: string;
    onExit?: () => void;
    onStartNextQuest?: (questId: string) => void;
}

export const PhilosophicalQuestEngine: React.FC<PhilosophicalQuestEngineProps> = ({
    quest,
    mentorImage,
    onExit,
    onStartNextQuest,
}) => {
    const {
        profile,
        updateAlignment,
        completeQuest,
        questProgress,
        saveQuestProgress,
        clearQuestProgress,
        ACHIEVEMENTS,
    } = usePhilosophyProfile();

    // Resume from saved progress if available
    const resumed = questProgress?.questId === quest.id ? questProgress : null;
    const [currentStepId, setCurrentStepId] = useState(resumed?.stepId || quest.initialStepId);
    const [history, setHistory] = useState<string[]>(resumed?.history || []);
    const [isCompleted, setIsCompleted] = useState(false);
    const [pendingFeedback, setPendingFeedback] = useState<{
        text: string;
        nextStepId?: string;
        impact?: Partial<Record<PhilosophyAxis, number>>;
    } | null>(null);
    const [alignmentDelta, setAlignmentDelta] = useState<Partial<
        Record<PhilosophyAxis, number>
    > | null>(null);
    const [choicesMade, setChoicesMade] = useState<DialogueChoice[]>([]);
    const [newlyEarnedAchievementIds, setNewlyEarnedAchievementIds] = useState<string[]>([]);

    // Save progress whenever step changes
    useEffect(() => {
        if (!isCompleted) {
            saveQuestProgress({ questId: quest.id, stepId: currentStepId, history });
        }
    }, [currentStepId, history, isCompleted, quest.id, saveQuestProgress]);

    // Clear alignment delta after 2s
    useEffect(() => {
        if (alignmentDelta) {
            const timer = setTimeout(() => setAlignmentDelta(null), 2500);
            return () => clearTimeout(timer);
        }
    }, [alignmentDelta]);

    if (isCompleted) {
        return (
            <QuestCompletionScreen
                quest={quest}
                choicesMade={choicesMade}
                newlyEarnedAchievementIds={newlyEarnedAchievementIds}
                onClose={onExit || (() => {})}
                onStartNextQuest={onStartNextQuest}
            />
        );
    }

    const currentStep = quest.steps.find((s) => s.id === currentStepId);
    const currentIndex = quest.steps.findIndex((s) => s.id === currentStepId);
    const totalSteps = quest.steps.length;

    const navigateTo = (stepId?: string) => {
        if (!stepId || stepId === 'End') {
            // Detect achievements that will be unlocked by completing this quest
            const futureProfile = {
                ...profile,
                completedQuests: profile.completedQuests.includes(quest.id)
                    ? profile.completedQuests
                    : [...profile.completedQuests, quest.id],
            };
            const willEarn = ACHIEVEMENTS.filter((a) => a.condition(futureProfile)).map(
                (a) => a.id
            );
            const newOnes = willEarn.filter((id) => !profile.achievements.includes(id));
            setNewlyEarnedAchievementIds(newOnes);

            completeQuest(quest.id, quest.rewardXp);
            clearQuestProgress();
            setIsCompleted(true);

            // «Min læring»: filosofisk dialog fullført
            import('../../../../features/progress/useProgressStore').then(
                ({ useProgressStore }) => {
                    useProgressStore.getState().recordActivity({
                        kind: 'philosophy-quest',
                        activityId: `filosofi/${quest.id}`,
                        subjectId: 'krle',
                        topicId: 'filosofi',
                        title: quest.title,
                    });
                }
            );
        } else {
            setHistory((prev) => [...prev, currentStepId]);
            setCurrentStepId(stepId);
        }
    };

    const handleChoice = (choice: DialogueChoice) => {
        setChoicesMade((prev) => [...prev, choice]);
        if (choice.impact) {
            updateAlignment(choice.impact);
        }

        if (choice.feedback) {
            setPendingFeedback({
                text: choice.feedback,
                nextStepId: choice.nextStepId,
                impact: choice.impact,
            });
        } else {
            // Show alignment delta as toast (only when no feedback)
            if (choice.impact && Object.keys(choice.impact).length > 0) {
                setAlignmentDelta(choice.impact);
            }
            navigateTo(choice.nextStepId);
        }
    };

    const dismissFeedback = () => {
        const next = pendingFeedback?.nextStepId;
        setPendingFeedback(null);
        navigateTo(next);
    };

    const goBack = () => {
        if (history.length > 0) {
            const previousStepId = history[history.length - 1];
            // Reverser alignment-effekten av valget som førte hit, slik at
            // tilbake + nytt valg ikke teller dobbelt. Ved gjenopptatt quest
            // finnes ikke tidligere valg i minnet - da lar vi alignment stå.
            const lastChoice = choicesMade[choicesMade.length - 1];
            if (lastChoice?.impact) {
                const reversed: Partial<Record<PhilosophyAxis, number>> = {};
                for (const [axis, value] of Object.entries(lastChoice.impact)) {
                    if (value) reversed[axis as PhilosophyAxis] = -value;
                }
                updateAlignment(reversed);
            }
            setChoicesMade((prev) => prev.slice(0, -1));
            setHistory((prev) => prev.slice(0, -1));
            setCurrentStepId(previousStepId);
            setPendingFeedback(null);
            setAlignmentDelta(null);
        }
    };

    // Bevar lagret fremgang ved avslutning - eleven skal kunne fortsette
    // dialogen senere. Kun fullføring rydder questProgress.
    const handleExit = () => {
        onExit?.();
    };

    if (!currentStep)
        return (
            <div className="flex flex-col items-center gap-5 py-16">
                <PageTitle center text="Denne samtalen mangler et steg.">
                    Noe gikk galt
                </PageTitle>
                <Button onClick={handleExit}>Tilbake</Button>
            </div>
        );

    const stepImage = currentStep.image || mentorImage;

    return (
        <div className="mx-auto flex max-w-5xl flex-col gap-6 pt-1 pb-18">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-seksjon text-blekk">{quest.title}</h1>
                    <p className="text-dempet">Samtale med {quest.mentor}</p>
                </div>
                <div className="flex gap-2">
                    {history.length > 0 && (
                        <Button size="liten" variant="rolig" onClick={goBack}>
                            Forrige
                        </Button>
                    )}
                    <Button size="liten" variant="rolig" onClick={handleExit}>
                        Avslutt
                    </Button>
                </div>
            </header>

            <ProgressBar
                value={(currentIndex + 1) / totalSteps}
                label={`Steg ${currentIndex + 1} av ${totalSteps}`}
            />

            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-10 md:gap-10">
                <figure className="md:col-span-4">
                    <Image
                        src={stepImage}
                        alt=""
                        seed={quest.mentor}
                        priority
                        className="h-48 w-full rounded-bilde object-cover object-top md:h-96"
                    />
                    <figcaption className="mt-2.5 text-kort text-blekk">
                        {currentStep.speaker || quest.mentor}
                    </figcaption>
                </figure>

                {/* Dialogue Panel */}
                <div className="md:col-span-6 flex flex-col justify-center py-1 relative">
                    {/* Alignment Delta Toast */}
                    <AnimatePresence>
                        {alignmentDelta && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute -top-2 left-0 right-0 z-10 flex flex-col gap-1.5 items-center"
                            >
                                {Object.entries(alignmentDelta).map(([axis, value]) => (
                                    <AlignmentDeltaPill
                                        key={axis}
                                        axis={axis as PhilosophyAxis}
                                        value={value}
                                    />
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <AnimatePresence mode="wait">
                        {pendingFeedback ? (
                            <motion.div
                                key="feedback"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="space-y-5"
                            >
                                {/* Show delta inside feedback card */}
                                {pendingFeedback.impact &&
                                    Object.keys(pendingFeedback.impact).length > 0 && (
                                        <div className="flex flex-col gap-1.5">
                                            {Object.entries(pendingFeedback.impact).map(
                                                ([axis, value]) => (
                                                    <AlignmentDeltaPill
                                                        key={axis}
                                                        axis={axis as PhilosophyAxis}
                                                        value={value}
                                                    />
                                                )
                                            )}
                                        </div>
                                    )}

                                <div className="rounded-flate bg-band p-5 sm:p-6">
                                    <h2 className="mb-1.5 text-kort text-blekk">Tenk over</h2>
                                    <p className="text-lg leading-relaxed">
                                        {pendingFeedback.text}
                                    </p>
                                </div>
                                <Button onClick={dismissFeedback}>Fortsett</Button>
                            </motion.div>
                        ) : (
                            <motion.div
                                key={currentStepId + '-text'}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-5"
                            >
                                <p className="text-xl leading-relaxed text-blekk">
                                    «{currentStep.text}»
                                </p>

                                {/* Ett valg = ikke et reelt valg. Da rendres det som
                                    elevens svar med en fortsett-knapp, ikke som valgliste. */}
                                {currentStep.choices.length === 1 ? (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.15 }}
                                        className="pt-3"
                                    >
                                        <p className="mb-2 text-under font-bold text-dempet">
                                            Ditt svar
                                        </p>
                                        <button
                                            onClick={() => handleChoice(currentStep.choices[0])}
                                            className="pressable focus-ring flex w-full items-center justify-between gap-4 rounded-rad bg-blekk p-4 text-left text-white hover:bg-slate-800"
                                        >
                                            <p className="flex-1 leading-snug font-bold">
                                                {currentStep.choices[0].text}
                                            </p>
                                            <ArrowRight size={20} className="shrink-0" />
                                        </button>
                                    </motion.div>
                                ) : (
                                    <div className="space-y-2.5 pt-3">
                                        {currentStep.choices.map((choice, idx) => (
                                            <motion.button
                                                key={choice.id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.15 + idx * 0.08 }}
                                                onClick={() => handleChoice(choice)}
                                                className="pressable focus-ring flex w-full items-center justify-between gap-4 rounded-rad border-2 border-linje bg-side p-4 text-left text-blekk hover:border-blekk"
                                            >
                                                <p className="flex-1 leading-snug font-bold">
                                                    {choice.text}
                                                </p>
                                                <ArrowRight size={20} className="shrink-0" />
                                            </motion.button>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

interface AlignmentDeltaPillProps {
    axis: PhilosophyAxis;
    value: number | undefined;
}

const AlignmentDeltaPill: React.FC<AlignmentDeltaPillProps> = ({ axis, value }) => {
    if (!value) return null;
    const label = AXIS_LABELS[axis] || axis;
    const description = AXIS_DESCRIPTIONS[axis];
    const positive = value > 0;
    return (
        <div
            className={`flex flex-wrap items-baseline gap-x-2 rounded-rad px-4 py-2 ${
                positive ? 'bg-emerald-50' : 'bg-rose-50'
            }`}
        >
            <span
                className={`shrink-0 text-under font-bold ${
                    positive ? 'text-emerald-800' : 'text-rose-800'
                }`}
            >
                {positive ? '↑' : '↓'} {label} {positive ? '+' : ''}
                {value}
            </span>
            <span className="text-under text-dempet">{description}</span>
        </div>
    );
};
