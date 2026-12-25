import { useMemo } from 'react';
import { useComparisonManifest } from '../../features/comparison/manifest';
import { compareHref, profileHref, topicHref } from '../../features/religion-nav/links';
import { nameInText } from '../../features/religion-nav/names';
import { bestTopicForLink } from '../../features/religion-nav/topics';
import { Pill } from '../ui/Pill';
import { LinkGroup, NextBand } from './NextBand';
import { getDimension } from './dimensionMeta';

interface ReligionCrossLinksProps {
    /** Artikkelens egen sti, f.eks. /krle/religion/islam/bonn */
    path: string;
}

/**
 * Nederst i en religionsartikkel: tilbake til profilen, det samme temaet i de andre
 * religionene, og stien artikkelen er et steg i. Rader uten innhold faller bort.
 */
export function ReligionCrossLinks({ path }: ReligionCrossLinksProps) {
    const { data } = useComparisonManifest();

    const resolved = useMemo(() => {
        if (!data) return null;
        const article = data.religionArticles.find((a) => a.link === path);
        // Religionen står i stien selv om artikkelen ikke er tagget
        const religionId = article?.religion ?? path.split('/')[3] ?? '';
        return {
            dimension: getDimension(article?.dimension),
            topic: bestTopicForLink(data.topics, path),
            religion: data.religions.find((r) => r.id === religionId),
            inPaths: data.learningPaths.flatMap((learningPath) => {
                const step = learningPath.articleLinks.find((a) => a.link === path);
                return step ? [{ path: learningPath, step: step.step }] : [];
            }),
        };
    }, [data, path]);

    if (!data || !resolved?.religion) return null;

    const { dimension, topic, religion, inPaths } = resolved;
    const others = topic?.entries.filter((e) => e.link !== path) ?? [];
    const nameOf = (id: string) => data.religions.find((r) => r.id === id)?.name ?? id;

    return (
        <NextBand>
            {topic && others.length > 0 && (
                <LinkGroup title={`${topic.label} i andre religioner`}>
                    {others.map((entry) => (
                        <Pill key={entry.link} size="liten" tone="lys" to={entry.link}>
                            {nameOf(entry.religion)}
                        </Pill>
                    ))}
                </LinkGroup>
            )}
            {inPaths.length > 0 && (
                <LinkGroup title="Artikkelen er med i en læringssti">
                    {inPaths.map(({ path: learningPath, step }) => (
                        <Pill key={learningPath.id} size="liten" tone="lys" to={learningPath.link}>
                            {`${learningPath.title}, steg ${step} av ${learningPath.steps}`}
                        </Pill>
                    ))}
                </LinkGroup>
            )}
            <LinkGroup title="Se sammenhengen">
                <Pill
                    size="liten"
                    tone="lys"
                    to={profileHref(religion.id, { dim: dimension?.key, visning: 'profil' })}
                >
                    {`Mer om ${nameInText(religion.name)}`}
                </Pill>
                {topic && (
                    <Pill
                        size="liten"
                        tone="lys"
                        to={topicHref(topic.slug, { fra: religion.id, dim: dimension?.key })}
                    >
                        {`${topic.label} side ved side`}
                    </Pill>
                )}
                <Pill size="liten" tone="lys" to={compareHref([religion.id], dimension?.key)}>
                    Sammenlign religioner
                </Pill>
            </LinkGroup>
        </NextBand>
    );
}
