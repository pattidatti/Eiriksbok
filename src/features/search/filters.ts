import type { SearchHit, SearchKind } from './types';

export type FilterId = 'alt' | 'lese' | 'gjore' | 'person' | 'begrep';

const FILTERS: { id: FilterId; label: string; kinds?: SearchKind[] }[] = [
    { id: 'alt', label: 'Alt' },
    { id: 'lese', label: 'Lese', kinds: ['fag', 'emne', 'artikkel', 'tekst', 'sti'] },
    { id: 'gjore', label: 'Spill og verktøy', kinds: ['spill', 'verktoy'] },
    { id: 'person', label: 'Personer', kinds: ['person'] },
    { id: 'begrep', label: 'Begreper', kinds: ['begrep'] },
];

const inFilter = (hit: SearchHit, id: FilterId) => {
    const kinds = FILTERS.find((f) => f.id === id)?.kinds;
    return !kinds || kinds.includes(hit.item.kind);
};

export const filterHits = (hits: SearchHit[], id: FilterId) =>
    hits.filter((hit) => inFilter(hit, id));

/** Valgene med antall treff bak. Tomme grupper vises ikke. */
export const filterChoices = (hits: SearchHit[]) =>
    FILTERS.map(({ id, label }) => ({ id, label, count: filterHits(hits, id).length })).filter(
        (choice) => choice.count > 0
    );

/** Åpner et treff fra tastaturet, der det ikke finnes noen lenke å trykke på. */
export function openHit(hit: SearchHit, navigate: (to: string) => void) {
    if (hit.item.path.startsWith('http')) window.location.assign(hit.item.path);
    else navigate(hit.item.path);
}
