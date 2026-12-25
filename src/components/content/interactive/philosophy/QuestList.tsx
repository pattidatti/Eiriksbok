import { Check, Lock } from 'lucide-react';
import {
    findQuestConfig,
    QUEST_REGISTRY,
    type QuestConfig,
} from '../../../../data/philosophy/questRegistry';
import { ERA_LABELS, type Era } from '../../../../data/philosophy/types';
import { usePhilosophyProfile } from '../../../../hooks/usePhilosophyProfile';
import { Image } from '../../../Image';
import { Section } from '../../../ui/Headings';
import { PICTURE_GRID } from '../../../ui/PictureCard';

const ERA_ORDER: Era[] = ['antikken', 'middelalder', 'opplysning', 'moderne'];

/** Alle samtalene, sortert etter tidsalder. */
export function QuestList({ onSelectQuest }: { onSelectQuest: (questId: string) => void }) {
    const { profile, questProgress } = usePhilosophyProfile();
    const isDone = (id: string) => profile.completedQuests.includes(id);
    const quests = Object.values(QUEST_REGISTRY)
        // Bonussamtaler dukker først opp når eleven har åpnet dem.
        .filter((q) => !q.isSecondary || isDone(q.id) || q.prerequisites.every(isDone))
        .sort((a, b) => Number(a.isSecondary ?? false) - Number(b.isSecondary ?? false));

    return ERA_ORDER.map((era) => {
        const inEra = quests.filter((q) => q.era === era);
        if (inEra.length === 0) return null;
        return (
            <Section key={era} title={ERA_LABELS[era]}>
                <ul className={PICTURE_GRID}>
                    {inEra.map((quest) => (
                        <li key={quest.id}>
                            <QuestCard
                                quest={quest}
                                done={isDone(quest.id)}
                                started={questProgress?.questId === quest.id}
                                missing={quest.prerequisites.find((id) => !isDone(id))}
                                onSelect={onSelectQuest}
                            />
                        </li>
                    ))}
                </ul>
            </Section>
        );
    });
}

interface QuestCardProps {
    quest: QuestConfig;
    done: boolean;
    /** Eleven gikk ut midt i denne samtalen. */
    started: boolean;
    /** Samtalen som må tas først. */
    missing?: string;
    onSelect: (id: string) => void;
}

function QuestCard({ quest, done, started, missing, onSelect }: QuestCardProps) {
    const status = missing
        ? `Ta «${findQuestConfig(missing)?.title ?? missing}» først`
        : done
          ? 'Fullført'
          : started
            ? 'Fortsett der du slapp'
            : quest.isSecondary
              ? 'Bonussamtale'
              : undefined;

    return (
        <button
            type="button"
            disabled={Boolean(missing)}
            onClick={() => onSelect(quest.id)}
            className="pressable focus-ring group flex w-full flex-col gap-3 rounded-bilde text-left disabled:cursor-not-allowed"
        >
            <Image
                src={`/images/filosofi/${quest.philosopherId}_hero.webp`}
                alt=""
                seed={quest.title}
                aspectRatio="16 / 9"
                className={`w-full rounded-bilde object-cover object-top ${missing ? 'opacity-55' : ''}`}
            />
            <span className="flex flex-col gap-1">
                <span
                    className={`text-kort ${missing ? 'text-dempet' : 'text-blekk group-hover:underline'}`}
                >
                    {quest.title}
                </span>
                <span className="text-under text-dempet">{quest.description}</span>
                {status && (
                    <span className="flex items-start gap-1.5 text-under font-bold text-blekk">
                        {missing && <Lock size={16} className="mt-0.5 shrink-0" />}
                        {done && <Check size={18} className="shrink-0 text-emerald-600" />}
                        {status}
                    </span>
                )}
            </span>
        </button>
    );
}
