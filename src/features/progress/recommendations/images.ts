// Bildeoppslag for anbefalingsmotoren. Ren logikk uten React - slår opp
// emnebilder fra manifestet slik at anbefalingskortene på «Min læring» kan
// friste med de samme bildene som resten av appen.

import type { Manifest, ManifestTopic } from '../../../types';
import { isPendingImage } from '../../../utils/imageAvailability';

const topicById = (
    manifest: Manifest,
    subjectId: string,
    topicId: string
): ManifestTopic | null => {
    const subject = manifest.subjects.find((s) => s.id === subjectId);
    return subject?.topics.find((t) => t.id === topicId) ?? null;
};

/** Emnets eget bilde, eller det første artikkelbildet som faktisk er laget. */
export const topicImage = (topic: ManifestTopic): string | undefined =>
    [
        topic.image,
        ...(topic.lessons ?? []).map((l) => l.image),
        ...(topic.subTopics ?? []).flatMap((s) => [s.image, ...s.lessons.map((l) => l.image)]),
    ].find((src) => !isPendingImage(src));

export const findTopicImage = (
    manifest: Manifest,
    subjectId: string,
    topicId: string
): string | undefined => {
    const topic = topicById(manifest, subjectId, topicId);
    return topic ? topicImage(topic) : undefined;
};
