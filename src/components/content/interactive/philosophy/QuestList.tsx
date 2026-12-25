import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Lock, ChevronRight, Star, RotateCcw } from 'lucide-react';
import { QUEST_REGISTRY, type QuestConfig } from '../../../../data/philosophy/questRegistry';
import { ERA_LABELS, type Era } from '../../../../data/philosophy/types';
import { usePhilosophyProfile } from '../../../../hooks/usePhilosophyProfile';

interface QuestListProps {
    onSelectQuest: (questId: string) => void;
}

const ERA_ORDER: Era[] = ['antikken', 'middelalder', 'opplysning', 'moderne'];

const ERA_BADGE_STYLES: Record<Era, string> = {
    antikken: 'bg-amber-50 text-amber-700 border-amber-200',
    middelalder: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    opplysning: 'bg-blue-50 text-blue-700 border-blue-200',
    moderne: 'bg-purple-50 text-purple-700 border-purple-200',
};

function groupByEra(quests: QuestConfig[]): Record<Era, { primary: QuestConfig[]; secondary: QuestConfig[] }> {
    const groups = {} as Record<Era, { primary: QuestConfig[]; secondary: QuestConfig[] }>;
    for (const era of ERA_ORDER) {
        groups[era] = { primary: [], secondary: [] };
    }
    for (const q of quests) {
        const bucket = q.isSecondary ? 'secondary' : 'primary';
        groups[q.era][bucket].push(q);
    }
    return groups;
}

export const QuestList: React.FC<QuestListProps> = ({ onSelectQuest }) => {
    const { profile, questProgress } = usePhilosophyProfile();
    const allQuests = Object.values(QUEST_REGISTRY);
    const grouped = groupByEra(allQuests);

    return (
        <div className="space-y-8">
            {ERA_ORDER.map(era => {
                const group = grouped[era];
                if (group.primary.length === 0 && group.secondary.length === 0) return null;

                // Only show secondary quests whose prerequisites are met
                const visibleSecondary = group.secondary.filter(q =>
                    q.prerequisites.every(p => profile.completedQuests.includes(p)) ||
                    profile.completedQuests.includes(q.id)
                );

                const quests = [...group.primary, ...visibleSecondary];
                if (quests.length === 0) return null;

                const hasBonusSection = visibleSecondary.length > 0;

                return (
                    <div key={era}>
                        <div className="flex items-center gap-3 mb-4">
                            <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${ERA_BADGE_STYLES[era]}`}>
                                {ERA_LABELS[era]}
                            </span>
                            <div className="h-px flex-1 bg-slate-100" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {group.primary.map((quest, index) => (
                                <QuestCard
                                    key={quest.id}
                                    quest={quest}
                                    profile={profile}
                                    index={index}
                                    onSelect={onSelectQuest}
                                    hasResume={questProgress?.questId === quest.id}
                                />
                            ))}
                        </div>

                        {hasBonusSection && (
                            <>
                                <div className="flex items-center gap-2 mt-4 mb-3">
                                    <Star size={12} className="text-amber-500" />
                                    <span className="text-xs font-bold text-amber-600">Bonusdialoger</span>
                                    <div className="h-px flex-1 bg-amber-100" />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {visibleSecondary.map((quest, index) => (
                                        <QuestCard
                                            key={quest.id}
                                            quest={quest}
                                            profile={profile}
                                            index={index}
                                            onSelect={onSelectQuest}
                                            hasResume={questProgress?.questId === quest.id}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

interface QuestCardProps {
    quest: QuestConfig;
    profile: ReturnType<typeof usePhilosophyProfile>['profile'];
    index: number;
    onSelect: (id: string) => void;
    hasResume?: boolean;
}

const QuestCard: React.FC<QuestCardProps> = ({ quest, profile, index, onSelect, hasResume }) => {
    const isCompleted = profile.completedQuests.includes(quest.id);
    const isLocked = quest.prerequisites.some(
        prereq => !profile.completedQuests.includes(prereq)
    );
    const imagePath = `/images/filosofi/${quest.philosopherId}_hero.webp`;
    const philosopherName = quest.philosopherId.charAt(0).toUpperCase() + quest.philosopherId.slice(1);

    return (
        <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            whileHover={isLocked ? undefined : { y: -3, scale: 1.015 }}
            whileTap={isLocked ? undefined : { scale: 0.985 }}
            disabled={isLocked}
            onClick={() => !isLocked && onSelect(quest.id)}
            className={` relative w-full text-left rounded-2xl border overflow-hidden transition-colors group ${isLocked
                    ? 'opacity-50 cursor-not-allowed bg-slate-50 border-slate-100'
                    : isCompleted
                        ? 'bg-indigo-50/50 border-indigo-100 hover:border-indigo-300 cursor-pointer'
                        : hasResume
                            ? 'bg-amber-50/50 border-amber-200 hover:border-amber-400 cursor-pointer'
                            : 'bg-white border-slate-200 hover:border-indigo-400 cursor-pointer'
                }
            `}
        >
            {/* Resume badge */}
            {hasResume && !isCompleted && (
                <div className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center gap-1">
                    <RotateCcw size={8} />
                    Fortsett
                </div>
            )}

            <div className="flex gap-3 p-3.5">
                {/* Philosopher thumbnail */}
                <div className={`relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0 ${quest.isSecondary ? 'ring-2 ring-amber-300 ring-offset-1' : ''}`}>
                    <img
                        src={imagePath}
                        alt={philosopherName}
                        className={`w-full h-full object-cover transition-transform duration-500 ${isLocked ? 'grayscale' : 'group-hover:scale-110'}`}
                        loading="lazy"
                    />
                    {!isLocked && (
                        <div className="absolute inset-0 ring-2 ring-indigo-400/0 group-hover:ring-indigo-400/40 rounded-xl transition-all" />
                    )}
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-0.5">
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-700 transition-colors leading-tight">
                            {quest.title}
                        </h3>
                        {isCompleted && <CheckCircle size={14} className="text-green-500 shrink-0 mt-0.5" />}
                        {isLocked && <Lock size={12} className="text-slate-300 shrink-0 mt-0.5" />}
                    </div>

                    <p className="text-xs text-slate-500 leading-snug mb-1.5 line-clamp-2">
                        {quest.description}
                    </p>

                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-400">{philosopherName}</span>
                        {!isLocked && !isCompleted && (
                            <ChevronRight size={12} className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
                        )}
                    </div>

                    {/* Learning Goal */}
                    <p className="text-xs text-slate-400 mt-1 leading-snug italic line-clamp-1">
                        {quest.learningGoal}
                    </p>
                </div>
            </div>
        </motion.button>
    );
};
