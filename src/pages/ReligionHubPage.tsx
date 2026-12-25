import { useMemo, useState } from 'react';
import { LensRail } from '../components/religion/LensRail';
import { ReligionHeader } from '../components/religion/ReligionHeader';
import { ReligionTopicMap } from '../components/religion/ReligionTopicMap';
import { DIMENSIONS } from '../components/religion/dimensionMeta';
import { PageSkeleton } from '../components/Skeleton';
import { Band } from '../components/ui/Band';
import { Button } from '../components/ui/Button';
import { Section } from '../components/ui/Headings';
import { PictureCard, PICTURE_GRID } from '../components/ui/PictureCard';
import { PictureRow, ROW_GRID } from '../components/ui/PictureRow';
import { Pill } from '../components/ui/Pill';
import { learningPathsData } from '../data/learningPathsHelper';
import { useComparisonManifest } from '../features/comparison/manifest';
import { compareHref, profileHref, topicHref, useLens } from '../features/religion-nav/links';
import { loadVisitedDimensions } from '../features/religion-nav/progress';
import { useManifest } from '../hooks/useManifest';
import { usePageTitle } from '../hooks/usePageTitle';

/**
 * Religionsrommet: eleven velger ett spørsmål, og alle religionene svarer på det samtidig.
 */
export function ReligionHubPage() {
    const { data: manifest, isLoading } = useManifest();
    const { data: comparison } = useComparisonManifest();
    const { dim } = useLens();
    const [mapOpen, setMapOpen] = useState(false);
    usePageTitle('Religionsrommet');

    const religions = useMemo(() => {
        const profiles = new Map((comparison?.religions ?? []).map((r) => [r.id, r] as const));
        const subTopics =
            manifest?.subjects.find((s) => s.id === 'krle')?.topics.find((t) => t.id === 'religion')
                ?.subTopics ?? [];
        const rows = subTopics.map((st) => ({
            id: st.id,
            name: st.title,
            image: st.image,
            description: st.description,
            articles: st.lessons.length,
            profile: profiles.get(st.id),
        }));
        // De som svarer på spørsmålet først.
        return [...rows.filter((r) => r.profile), ...rows.filter((r) => !r.profile)];
    }, [manifest, comparison]);

    if (isLoading) return <PageSkeleton />;

    const topics = comparison?.topics ?? [];
    const paths = (comparison?.learningPaths ?? []).map((path) => ({
        ...path,
        image: learningPathsData.paths.find((p) => p.path === path.link)?.image,
    }));

    return (
        <div className="flex flex-col gap-9 pt-1 pb-18 lg:gap-10">
            <ReligionHeader
                title="Religionsrommet"
                text="Velg et spørsmål og se hva religionene svarer."
                active="hub"
            />

            <LensRail />

            <div className={PICTURE_GRID}>
                {religions.map(({ id, name, image, description, articles, profile }) => {
                    const read = profile ? loadVisitedDimensions(id).size : 0;
                    return (
                        <PictureCard
                            key={id}
                            as="h2"
                            to={profileHref(
                                id,
                                profile ? { dim, visning: 'profil' } : { visning: 'leksjoner' }
                            )}
                            title={name}
                            subtitle={profile?.summaries?.[dim] ?? description}
                            fullText
                            image={image}
                            meta={
                                !profile
                                    ? `${articles} artikler`
                                    : read > 0
                                      ? `${read} av ${DIMENSIONS.length} spørsmål lest`
                                      : undefined
                            }
                        />
                    );
                })}
            </div>

            <Band
                title="Sammenlign side ved side"
                text="Sett opptil fire religioner ved siden av hverandre."
            >
                <Button to={compareHref([], dim)}>Sammenlign</Button>
            </Band>

            {topics.length > 0 && (
                <div id="temaer" className="scroll-mt-24">
                    <Section title="Ett tema i alle religionene">
                        <div className="flex flex-wrap gap-2.5">
                            {topics.map((topic) => (
                                <Pill
                                    key={topic.slug}
                                    size="liten"
                                    to={topicHref(topic.slug, { dim })}
                                >
                                    {topic.label}
                                </Pill>
                            ))}
                        </div>
                    </Section>
                </div>
            )}

            {paths.length > 0 && (
                <Section title="Læringsstier">
                    <div className={ROW_GRID}>
                        {paths.map((path) => (
                            <PictureRow
                                key={path.id}
                                to={path.link}
                                title={path.title}
                                subtitle={`${path.steps} steg`}
                                image={path.image}
                            />
                        ))}
                    </div>
                </Section>
            )}

            <Section
                title="Alle artiklene i én tabell"
                more={{
                    label: mapOpen ? 'Skjul' : 'Vis tabellen',
                    onClick: () => setMapOpen(!mapOpen),
                    open: mapOpen,
                }}
            >
                {mapOpen && <ReligionTopicMap />}
            </Section>
        </div>
    );
}
