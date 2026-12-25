import { useComparisonManifest } from '../../features/comparison/manifest';
import { compareHref, hubHref, profileHref, topicHref } from '../../features/religion-nav/links';
import { Pill } from '../ui/Pill';
import { LinkGroup, NextBand } from './NextBand';

interface ReligionNextStepsProps {
    surface: 'sammenlign' | 'tema';
    dim: string;
    /** Temasiden: temaet eleven står i. */
    topicSlug?: string;
    /** Religionene eleven har på skjermen. */
    selectedIds?: string[];
}

/** «Videre herfra» på sammenligningen og temasidene. */
export function ReligionNextSteps({
    surface,
    dim,
    topicSlug,
    selectedIds = [],
}: ReligionNextStepsProps) {
    const { data } = useComparisonManifest();
    if (!data) return null;

    const nameOf = (id: string) => data.religions.find((r) => r.id === id)?.name ?? id;
    const isTopic = surface === 'tema';
    const paths = data.learningPaths.filter((path) =>
        isTopic && topicSlug ? path.topics.includes(topicSlug) : path.dimension === dim
    );

    return (
        <NextBand>
            {selectedIds.length > 0 && (
                <LinkGroup title="Bli bedre kjent med">
                    {selectedIds.map((id) => (
                        <Pill
                            key={id}
                            size="liten"
                            tone="lys"
                            to={profileHref(id, { dim, visning: 'profil' })}
                        >
                            {nameOf(id)}
                        </Pill>
                    ))}
                </LinkGroup>
            )}
            {/* Temasiden har temaene øverst. */}
            {!isTopic && data.topics.length > 0 && (
                <LinkGroup title="Ett tema i alle religionene">
                    {data.topics.map((topic) => (
                        <Pill
                            key={topic.slug}
                            size="liten"
                            tone="lys"
                            to={topicHref(topic.slug, { dim })}
                        >
                            {topic.label}
                        </Pill>
                    ))}
                </LinkGroup>
            )}
            {paths.length > 0 && (
                <LinkGroup title="Ta det som en læringssti">
                    {paths.map((path) => (
                        <Pill key={path.id} size="liten" tone="lys" to={path.link}>
                            {`${path.title}, ${path.steps} steg`}
                        </Pill>
                    ))}
                </LinkGroup>
            )}
            <LinkGroup title="Se flere">
                {isTopic && (
                    <Pill size="liten" tone="lys" to={compareHref(selectedIds, dim)}>
                        Sammenlign side ved side
                    </Pill>
                )}
                <Pill size="liten" tone="lys" to={hubHref({ dim })}>
                    Alle religionene
                </Pill>
            </LinkGroup>
        </NextBand>
    );
}
