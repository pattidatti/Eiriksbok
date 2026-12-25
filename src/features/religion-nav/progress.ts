// Fremdriften eleven har gjennom religionsrommet.
//
// Spørsmål lest per religion og temaer besøkt ligger i localStorage. Det er spor av
// hvor eleven har vært, ikke prestasjoner, og gir derfor ikke XP.

import { getDimension, type DimensionKey } from '../../components/religion/dimensionMeta';

export const profileStorageKey = (religionId: string) => `eiriksbok:religion-profil:${religionId}`;

const TOPIC_STORAGE_KEY = 'eiriksbok:krle-temaer';

export function loadVisitedDimensions(religionId: string): Set<DimensionKey> {
    try {
        const raw = localStorage.getItem(profileStorageKey(religionId));
        if (!raw) return new Set();
        const parsed = JSON.parse(raw) as string[];
        return new Set(parsed.filter((key): key is DimensionKey => Boolean(getDimension(key))));
    } catch {
        return new Set();
    }
}

export function saveVisitedDimensions(religionId: string, visited: Iterable<string>): void {
    try {
        localStorage.setItem(profileStorageKey(religionId), JSON.stringify([...visited]));
    } catch {
        // Full eller avslått lagring skal ikke velte siden
    }
}

/** Temaene eleven har åpnet på /krle/sammenlign/tema/:tag. */
export function loadVisitedTopics(): Set<string> {
    try {
        const raw = localStorage.getItem(TOPIC_STORAGE_KEY);
        if (!raw) return new Set();
        return new Set(JSON.parse(raw) as string[]);
    } catch {
        return new Set();
    }
}

export function markTopicVisited(slug: string): void {
    try {
        const visited = loadVisitedTopics();
        if (visited.has(slug)) return;
        visited.add(slug);
        localStorage.setItem(TOPIC_STORAGE_KEY, JSON.stringify([...visited]));
    } catch {
        // Se over
    }
}
