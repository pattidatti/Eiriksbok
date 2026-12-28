import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useManifest } from '../../hooks/useManifest';
import { usePeople } from '../../hooks/usePeople';
import { sporSok } from '../../lib/analytics';
import type { SearchHit } from './types';

/** En fil som mangler skal gi færre treff, ikke et dødt søk. */
async function optional<T>(file: string): Promise<T | undefined> {
    try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/${file}`, {
            cache: 'no-cache',
        });
        return response.ok ? ((await response.json()) as T) : undefined;
    } catch {
        return undefined;
    }
}

async function loadSources() {
    const [items, rank, concepts, termArticles, text] = await Promise.all([
        import('./items'),
        import('./rank'),
        optional<import('./items').Concept[]>('concepts.json'),
        optional<import('./items').TermArticles>('glossary-articles.json'),
        optional<import('./types').TextIndex>('search-index.json'),
    ]);
    return { ...items, ...rank, concepts, termArticles, text };
}

/**
 * Treff for det eleven har skrevet. Ingenting lastes før `enabled` er sann,
 * så søket koster ingenting for den som aldri åpner det.
 */
export function useSearch(query: string, enabled = true) {
    const { data: manifest } = useManifest();
    const { data: people, isPending: peoplePending } = usePeople({ enabled });
    const { data: sources } = useQuery({
        queryKey: ['search-sources'],
        queryFn: loadSources,
        enabled,
        staleTime: Infinity,
    });

    // Indeksen bygges én gang, ikke for hvert tastetrykk.
    const searcher = useMemo(() => {
        if (!manifest || !sources || peoplePending) return null;
        const { buildItems, createSearcher, concepts, termArticles, text } = sources;
        return createSearcher(buildItems({ manifest, people, concepts, termArticles, text }), text);
    }, [manifest, people, peoplePending, sources]);

    const hits = useMemo<SearchHit[]>(
        () => (searcher && query.trim() ? searcher.search(query) : []),
        [searcher, query]
    );
    const ready = searcher !== null;

    // sporSok teller treffløse søk for seg - den mest direkte listen over
    // innhold som mangler. Ventetiden gjør at halvskrevne ord ikke telles.
    useEffect(() => {
        if (!enabled || !ready || !query.trim()) return;
        const timer = setTimeout(() => sporSok(query, hits.length, 'text'), 2000);
        return () => clearTimeout(timer);
    }, [enabled, ready, query, hits.length]);

    return { hits, ready };
}
