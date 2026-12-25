import type { ManifestSubject, ManifestTopic } from '../types';

export interface ResolvedTopicGroup {
    title: string;
    topics: ManifestTopic[];
}

/**
 * Gruppene i sidemenyen på fagsiden, fra `topicGroups` i manifestet. Et emne som
 * ikke står i noen gruppe, havner under «Flere emner» - et nytt emne skal aldri
 * kunne bli borte fordi noen glemte å sortere det.
 */
export function resolveTopicGroups(subject: ManifestSubject): ResolvedTopicGroup[] {
    const byId = new Map(subject.topics.map((t) => [t.id, t]));
    const groups = (subject.topicGroups ?? []).map((g) => ({
        title: g.title,
        topics: g.topics.flatMap((id) => {
            const topic = byId.get(id);
            byId.delete(id);
            return topic ? [topic] : [];
        }),
    }));
    if (byId.size > 0) groups.push({ title: 'Flere emner', topics: [...byId.values()] });
    return groups.filter((g) => g.topics.length > 0);
}

/** «Rettsstaten: Lov, straff og rettferdighet» blir «Rettsstaten» på et kort. */
export const shortTopicTitle = (title: string) => title.split(': ')[0];

export const countLessons = (topic: ManifestTopic) =>
    (topic.lessons?.length ?? 0) +
    (topic.subTopics ?? []).reduce((sum, s) => sum + (s.lessons?.length ?? 0), 0);
