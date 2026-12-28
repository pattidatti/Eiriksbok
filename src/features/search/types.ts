export type SearchKind =
    'verktoy' | 'spill' | 'fag' | 'emne' | 'sti' | 'artikkel' | 'tekst' | 'person' | 'begrep';

export interface SearchItem {
    kind: SearchKind;
    title: string;
    path: string;
    description?: string;
    image?: string;
    /** Navn eleven kan finne på å skrive: tagger, aliaser, «lage musikk». */
    keywords?: string[];
    /** Mellomtitlene i artikkelen. */
    headings?: string[];
    subjectId?: string;
}

/** `public/data/search-index.json`, se scripts/generate-search-index.mjs. */
export interface TextIndex {
    paths: string[];
    headings: string[][];
    words: Record<string, string>;
    extras: Omit<SearchItem, 'kind'>[];
}

export interface SearchHit {
    item: SearchItem;
    score: number;
    /** Mellomtittelen som ga treffet, når navnet ikke gjorde det. */
    heading?: string;
}
