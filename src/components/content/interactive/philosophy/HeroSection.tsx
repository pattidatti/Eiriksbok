import type { PhilosophyProfile } from '../../../../data/philosophy/types';
import { getNextQuest } from '../../../../data/philosophy/questRegistry';
import { Band } from '../../../ui/Band';
import { Button } from '../../../ui/Button';
import { SplitBanner } from '../../../ui/SplitBanner';

interface HeroSectionProps {
    profile: PhilosophyProfile;
    progress: { completed: number; total: number; percent: number };
    onStartQuest: (questId: string) => void;
}

/** Den neste samtalen eleven bør ta. */
export function HeroSection({ profile, progress, onStartQuest }: HeroSectionProps) {
    const nextQuest = getNextQuest(profile);

    if (!nextQuest) {
        return (
            <Band
                title="Du er i mål!"
                text="Du har snakket med alle tenkerne. Ta gjerne en samtale på nytt."
            >
                <Button to="/krle/filosofi/sammenlign">Sammenlign tenkerne</Button>
            </Band>
        );
    }

    return (
        <SplitBanner
            label="Neste samtale"
            image={`/images/filosofi/${nextQuest.philosopherId}_hero.webp`}
        >
            <p>
                {progress.completed === 0
                    ? 'Start her'
                    : `Neste samtale (${progress.completed} av ${progress.total} er tatt)`}
            </p>
            <h2 className="text-dor">{nextQuest.title}</h2>
            <p className="mb-3 text-lg">{nextQuest.description}</p>
            <Button variant="gul" onClick={() => onStartQuest(nextQuest.id)}>
                Start samtalen
            </Button>
        </SplitBanner>
    );
}
