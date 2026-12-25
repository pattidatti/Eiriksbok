import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlignmentRadar } from '../components/content/interactive/philosophy/AlignmentRadar';
import { HeroSection } from '../components/content/interactive/philosophy/HeroSection';
import { PhilosophicalQuestEngine } from '../components/content/interactive/philosophy/PhilosophicalQuestEngine';
import { PhilosophyTimeline } from '../components/content/interactive/philosophy/PhilosophyTimeline';
import { QuestList } from '../components/content/interactive/philosophy/QuestList';
import { ReflectionJournal } from '../components/content/interactive/philosophy/ReflectionJournal';
import { PageSkeleton } from '../components/Skeleton';
import { PageTitle, Section } from '../components/ui/Headings';
import { ProgressBar, Stats } from '../components/ui/Stats';
import { findQuestConfig, getLevelTitle } from '../data/philosophy/questRegistry';
import type { PhilosophyQuest } from '../data/philosophy/types';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePhilosophyProfile } from '../hooks/usePhilosophyProfile';

const XP_PER_LEVEL = 1000;

/** Den filosofiske odysseen: samtaler med tenkerne, i rekkefølge gjennom historien. */
export function PhilosophyOdysseyPage() {
    const [activeQuest, setActiveQuest] = useState<PhilosophyQuest | null>(null);
    const [activeQuestId, setActiveQuestId] = useState<string | null>(null);
    const {
        profile,
        isLoaded: profileLoaded,
        progress,
        earnedAchievements,
    } = usePhilosophyProfile();
    usePageTitle('Den filosofiske odysseen');

    const { data: fetchedQuest, error: questError } = useQuery({
        queryKey: ['quest', activeQuestId],
        queryFn: async () => {
            if (!activeQuestId) return null;
            const config = findQuestConfig(activeQuestId);
            if (!config) throw new Error(`Quest "${activeQuestId}" finnes ikke.`);

            const res = await fetch(config.path);
            if (!res.ok) throw new Error(`Kunne ikke laste quest (${res.status})`);
            return res.json() as Promise<PhilosophyQuest>;
        },
        enabled: !!activeQuestId,
        retry: false,
    });

    // Når questen er hentet, tas den i bruk og id-en nullstilles så spørringen
    // kobles ut igjen. Justeres under render i stedet for i en effect, så questen
    // er på plass i samme bilde som dataene kommer inn.
    const [prevFetchedQuest, setPrevFetchedQuest] = useState(fetchedQuest);
    if (fetchedQuest !== prevFetchedQuest) {
        setPrevFetchedQuest(fetchedQuest);
        if (fetchedQuest) {
            setActiveQuest(fetchedQuest);
            setActiveQuestId(null);
        }
    }

    if (!profileLoaded) return <PageSkeleton />;

    const startQuest = (questId: string) => {
        setActiveQuest(null);
        setActiveQuestId(questId);
        window.scrollTo(0, 0);
    };

    if (activeQuest) {
        return (
            <PhilosophicalQuestEngine
                key={activeQuest.id}
                quest={activeQuest}
                mentorImage={`/images/filosofi/${activeQuest.mentor.toLowerCase().replace(/ /g, '_')}_hero.webp`}
                onExit={() => setActiveQuest(null)}
                onStartNextQuest={startQuest}
            />
        );
    }

    const latest = earnedAchievements[earnedAchievements.length - 1];

    return (
        <div className="flex flex-col gap-9 pt-1 pb-18 lg:gap-10">
            <PageTitle text="Snakk med de store tenkerne, og finn ut hva du selv mener.">
                Den filosofiske odysseen
            </PageTitle>

            <div role="status" className="empty:hidden">
                {questError ? (
                    <p className="rounded-rad bg-rose-50 p-4 font-bold text-rose-900">
                        Vi fikk ikke hentet samtalen. Sjekk at du er på nett, og prøv igjen.
                    </p>
                ) : (
                    activeQuestId && (
                        <p className="rounded-rad bg-band p-4 font-bold">Henter samtalen...</p>
                    )
                )}
            </div>

            <HeroSection profile={profile} progress={progress} onStartQuest={startQuest} />

            <QuestList onSelectQuest={startQuest} />

            <Section title="Tenkerne på en tidslinje">
                <PhilosophyTimeline onStartQuest={startQuest} />
            </Section>

            <div className="grid items-start gap-9 lg:grid-cols-2 lg:gap-12">
                <Section title="Din reise">
                    <Stats
                        items={[
                            {
                                value: `${progress.completed} av ${progress.total}`,
                                label: 'samtaler',
                            },
                            { value: profile.level, label: 'nivå' },
                            { value: earnedAchievements.length, label: 'merker' },
                        ]}
                    />
                    <div className="flex flex-col gap-2">
                        <p className="font-bold text-blekk">{getLevelTitle(profile.level)}</p>
                        <ProgressBar
                            value={(profile.xp % XP_PER_LEVEL) / XP_PER_LEVEL}
                            label="Fram til neste nivå"
                        />
                        <p className="text-under text-dempet">
                            {XP_PER_LEVEL - (profile.xp % XP_PER_LEVEL)} XP til neste nivå
                            {latest && `. Siste merke: ${latest.title}`}
                        </p>
                    </div>
                </Section>
                <Section title="Hva du heller mot">
                    <AlignmentRadar alignment={profile.alignment} />
                </Section>
            </div>

            <ReflectionJournal />
        </div>
    );
}
