import { useState } from 'react';
import { getMicroGame } from '../components/microgames/registry';
import { CoverCard } from '../components/ui/CoverCard';
import { PageTitle, Section } from '../components/ui/Headings';
import { PictureCard, PICTURE_GRID } from '../components/ui/PictureCard';
import {
    BIG_GAMES,
    COMMANDER,
    MERCHANT,
    MORE_GAMES,
    QUICK_GAMES,
    WORLD_GAMES,
} from '../data/games';
import type { PracticeItem } from '../data/practice';
import { gradFor } from '../features/feltherren/grader';
import { lesStjerner } from '../features/feltherren/lagring';
import { lesReise } from '../games/nettverk/sildLagring';
import { usePageTitle } from '../hooks/usePageTitle';

// Spill (/spill): de to storspillene øverst, så et utvalg av resten. Hva som står her,
// bestemmes i src/data/games.ts.

const quick: PracticeItem[] = QUICK_GAMES.flatMap((id) => {
    const game = getMicroGame(id);
    if (!game) return [];
    const minutes = Math.max(1, Math.round((game.estimatedSeconds ?? 60) / 60));
    return {
        title: game.title,
        text: game.hook ?? game.description,
        to: `/oving/arkade?spill=${id}`,
        image: game.cover ?? '',
        badge: `${minutes} min`,
    };
});

/** Leser hvor langt eleven er kommet i de to storspillene. */
function readProgress() {
    const journey = lesReise();
    const rank = gradFor(lesStjerner());
    return {
        chapter: journey && `Du er i kapittel ${journey.kap + 1} av 4`,
        rank: rank.har > 0 ? `Graden din: ${rank.navn}` : undefined,
    };
}

function Cards({ items }: { items: PracticeItem[] }) {
    return (
        <div className={PICTURE_GRID}>
            {items.map((item) => (
                <PictureCard
                    key={item.to}
                    to={item.to}
                    title={item.title}
                    subtitle={item.text}
                    image={item.image}
                    badge={item.badge}
                />
            ))}
        </div>
    );
}

export function GamesPage() {
    usePageTitle('Spill');
    const [progress] = useState(readProgress);
    return (
        <div className="flex flex-col gap-10 pt-4 pb-18 lg:gap-13 lg:pt-6">
            <div className="flex flex-col gap-5 lg:gap-6">
                <PageTitle>Spill</PageTitle>
                <div className="grid gap-5 lg:grid-cols-2">
                    <CoverCard
                        {...MERCHANT}
                        status={progress.chapter}
                        action={progress.chapter ? 'Fortsett' : 'Spill'}
                    />
                    <CoverCard
                        {...COMMANDER}
                        status={progress.rank}
                        action={progress.rank ? 'Fortsett' : 'Spill'}
                    />
                </div>
            </div>
            <Section title="Spill du kan holde på med lenge">
                <Cards items={BIG_GAMES} />
            </Section>
            <Section title="Raske spill" more={{ label: 'Alle raske spill', to: '/oving/arkade' }}>
                <Cards items={quick} />
            </Section>
            <Section
                title="Gå rundt i fortida"
                more={{ label: 'Alle 3D-spill', to: '/oving/spill' }}
            >
                <Cards items={WORLD_GAMES} />
            </Section>
            <Section title="Flere spill">
                <Cards items={MORE_GAMES} />
            </Section>
        </div>
    );
}
