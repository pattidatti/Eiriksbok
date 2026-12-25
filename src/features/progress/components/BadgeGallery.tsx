// Badge-galleriet: «Nærmest deg» viser de 3 utmerkelsene eleven er nærmest å
// låse opp, med fremdrift og en lenke til aktiviteten som gir fremgang.
// Resten av galleriet ligger bak en «Vis alle»-knapp. Gull-badges kan klikkes
// for å spille av feiringen på nytt - fint å vise sidemannen.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Section } from '../../../components/ui/Headings';
import { ProgressBar } from '../../../components/ui/Stats';
import { BADGES, BADGE_TIERS, TIER_LABELS, badgeTierKey } from '../badges';
import { useCelebration } from '../useCelebration';
import type { BadgeDef } from '../types';

// Badges låst opp de siste 48 timene får en gull-glød i galleriet.
const RECENT_MS = 48 * 60 * 60 * 1000;

interface BadgeGalleryProps {
    unlocked: Record<string, number>;
    metrics: Record<string, number>;
}

const BadgeCard = ({
    badge,
    unlocked,
    metrics,
    now,
}: {
    badge: BadgeDef;
    unlocked: Record<string, number>;
    metrics: Record<string, number>;
    now: number;
}) => {
    const value = metrics[badge.counter] ?? 0;
    const nextTierIndex = badge.tiers.findIndex((t) => value < t);
    const allDone = nextTierIndex === -1;
    const nextThreshold = allDone ? null : badge.tiers[nextTierIndex];
    const anyUnlocked = BADGE_TIERS.some((tier) => unlocked[badgeTierKey(badge.id, tier)]);
    const hasGold = Boolean(unlocked[badgeTierKey(badge.id, 'gull')]);
    const recentlyUnlocked = BADGE_TIERS.some((tier) => {
        const at = unlocked[badgeTierKey(badge.id, tier)];
        return at !== undefined && now - at < RECENT_MS;
    });
    const celebrate = useCelebration((s) => s.celebrate);

    const Tag = hasGold ? 'button' : 'div';
    return (
        <Tag
            {...(hasGold && {
                type: 'button' as const,
                title: 'Vis fram utmerkelsen',
                onClick: () =>
                    celebrate({ type: 'badge-gull', title: badge.title, emoji: badge.emoji }),
            })}
            className={`flex flex-col items-start gap-2 rounded-rad p-4 text-left text-blekk ${
                recentlyUnlocked ? 'bg-fag-historie-svak' : 'bg-band'
            } ${hasGold ? 'pressable focus-ring hover:bg-valgt' : ''}`}
        >
            <span aria-hidden className={`text-3xl ${anyUnlocked ? '' : 'opacity-40 grayscale'}`}>
                {badge.emoji}
            </span>
            <span className="text-kort">{badge.title}</span>
            <span className="text-under text-dempet">
                {allDone
                    ? 'Du har klart alt her!'
                    : badge.description.replace('{n}', String(nextThreshold))}
            </span>
            {!allDone && nextThreshold !== null && (
                <span className="mt-auto block w-full pt-1">
                    <ProgressBar
                        value={value / nextThreshold}
                        label={`${badge.title}: ${value} av ${nextThreshold}`}
                    />
                </span>
            )}
            {anyUnlocked && (
                <span className="text-sm font-bold text-dempet">
                    {BADGE_TIERS.filter((tier) => unlocked[badgeTierKey(badge.id, tier)])
                        .map((tier) => TIER_LABELS[tier])
                        .join(', ')}
                </span>
            )}
        </Tag>
    );
};

export const BadgeGallery = ({ unlocked, metrics }: BadgeGalleryProps) => {
    const unlockedCount = Object.keys(unlocked).length;
    const totalCount = BADGES.length * 3;
    const [showAll, setShowAll] = useState(false);
    // Snapshot av «nå» per mount - godt nok for 48-timers-gløden.
    const [now] = useState(() => Date.now());

    // De nærmeste badgene: størst andel fremgang mot neste trinn (men ikke
    // ferdige). Disse får fremdriftsbar + CTA til aktiviteten som teller.
    const nearest = BADGES.map((badge) => {
        const value = metrics[badge.counter] ?? 0;
        const nextTierIndex = badge.tiers.findIndex((t) => value < t);
        if (nextTierIndex === -1) return null;
        const nextThreshold = badge.tiers[nextTierIndex];
        return { badge, value, nextThreshold, ratio: value / nextThreshold };
    })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
        .sort((a, b) => b.ratio - a.ratio)
        .slice(0, 3);

    return (
        <Section
            title="Utmerkelser"
            more={{
                label: showAll ? 'Vis færre' : `Vis alle ${BADGES.length}`,
                onClick: () => setShowAll((v) => !v),
                open: showAll,
            }}
        >
            <p className="-mt-2 text-dempet">
                Du har {unlockedCount} av {totalCount}.
                {nearest.length > 0 && ' Disse er du nærmest å klare:'}
            </p>
            <ul className="grid gap-3 lg:grid-cols-3">
                {nearest.map(({ badge, value, nextThreshold }) => (
                    <li key={badge.id} className="flex items-center gap-4 rounded-rad bg-band p-4">
                        <span aria-hidden className="shrink-0 text-3xl">
                            {badge.emoji}
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                            <p className="flex items-baseline justify-between gap-2 font-bold text-blekk">
                                {badge.title}
                                <span className="shrink-0 text-sm font-medium text-dempet tabular-nums">
                                    {value} av {nextThreshold}
                                </span>
                            </p>
                            <ProgressBar
                                value={value / nextThreshold}
                                label={`${badge.title}: ${value} av ${nextThreshold}`}
                            />
                            <Link
                                to={badge.actionLink}
                                className="w-fit text-under font-bold text-aksent hover:underline"
                            >
                                {badge.actionLabel}
                            </Link>
                        </div>
                    </li>
                ))}
            </ul>
            {showAll && (
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {BADGES.map((badge) => (
                        <BadgeCard
                            key={badge.id}
                            badge={badge}
                            unlocked={unlocked}
                            metrics={metrics}
                            now={now}
                        />
                    ))}
                </div>
            )}
        </Section>
    );
};
