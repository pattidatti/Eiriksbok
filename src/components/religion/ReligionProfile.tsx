import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../ui/Button';
import { DimensionWheel } from './DimensionWheel';
import { DimensionPanel, type DimensionArticleLink } from './DimensionPanel';
import { DIMENSIONS, getDimension, type DimensionKey } from './dimensionMeta';
import { useComparisonManifest } from '../../features/comparison/manifest';
import { resolveLens, storeLens, compareHref } from '../../features/religion-nav/links';
import { loadVisitedDimensions, saveVisitedDimensions } from '../../features/religion-nav/progress';
import { nameInText } from '../../features/religion-nav/names';
import { bestTopicForLink } from '../../features/religion-nav/topics';
import { useProgressStore } from '../../features/progress/useProgressStore';
import { celebrateCompletion } from '../ui/answerFeedback';
import { normalizeDimension } from '../../utils/religionDimensions';
import type { Religion } from '../../types';

interface ReligionProfileProps {
    religion: Religion;
}

export const ReligionProfile: React.FC<ReligionProfileProps> = ({ religion }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const manifestQuery = useComparisonManifest();

    // Linsen kommer fra URL-en, ellers fra forrige side i økta
    const selected = resolveLens(searchParams.get('dim'));
    const dimension = getDimension(selected)!;

    const entries = useMemo(() => {
        const map = new Map<DimensionKey, ReturnType<typeof normalizeDimension>>();
        for (const dim of DIMENSIONS) {
            map.set(dim.key, normalizeDimension(religion.dimensions[dim.key]));
        }
        return map;
    }, [religion]);

    const available = useMemo(() => {
        const keys = DIMENSIONS.filter((dim) => {
            const entry = entries.get(dim.key);
            return Boolean(entry && (entry.body || entry.summary));
        }).map((dim) => dim.key);
        return new Set(keys);
    }, [entries]);

    // «Lest»-tilstanden justeres under render i stedet for i en effect, slik at
    // hjulet aldri vises ett bilde med feil antall. Bytter eleven religion,
    // hentes settet for den nye religionen fra localStorage.
    const [store, setStore] = useState(() => ({
        id: religion.id,
        visited: loadVisitedDimensions(religion.id),
    }));
    let visited = store.id === religion.id ? store.visited : loadVisitedDimensions(religion.id);
    if (!visited.has(selected)) {
        visited = new Set(visited);
        visited.add(selected);
    }
    if (visited !== store.visited || store.id !== religion.id) {
        setStore({ id: religion.id, visited });
    }

    useEffect(() => {
        saveVisitedDimensions(religion.id, visited);
    }, [religion.id, visited]);

    // Alle sju lest = profilen er fullført. Registreres én gang per økt;
    // recordActivity holder selv styr på om XP alt er gitt.
    const rewarded = useRef<string | null>(null);
    const countBefore = useRef<number | null>(null);
    const complete = visited.size === DIMENSIONS.length;
    const allReligionIds = useMemo(
        () => (manifestQuery.data?.religions ?? []).map((r) => r.id),
        [manifestQuery.data]
    );
    useEffect(() => {
        const before = countBefore.current;
        countBefore.current = visited.size;
        if (!complete || rewarded.current === religion.id) return;
        rewarded.current = religion.id;
        useProgressStore.getState().recordActivity({
            kind: 'article-read',
            activityId: `krle/religion/${religion.id}/profil`,
            subjectId: 'krle',
            topicId: 'religion',
            title: `Religionsprofil: ${religion.name}`,
        });

        // Var dette den siste profilen som manglet, er hele religionsrommet
        // gjennomgått. Det er en større ting enn én profil, og fortjener sin
        // egen registrering.
        const allDone =
            allReligionIds.length > 0 &&
            allReligionIds.every((id) =>
                id === religion.id ? true : loadVisitedDimensions(id).size >= DIMENSIONS.length
            );
        if (allDone) {
            useProgressStore.getState().recordActivity({
                kind: 'article-read',
                activityId: 'krle/religion/alle-profiler',
                subjectId: 'krle',
                topicId: 'religion',
                title: 'Alle religionsprofilene gjennomgått',
            });
        }

        // Konfetti bare når den siste dimensjonen åpnes her og nå - ikke hver
        // gang eleven kommer tilbake til en profil som alt er fullført.
        if (before !== null && before < DIMENSIONS.length) celebrateCompletion();
    }, [complete, visited.size, religion.id, religion.name, allReligionIds]);

    const articles: DimensionArticleLink[] = useMemo(() => {
        const all = manifestQuery.data?.religionArticles ?? [];
        const topics = manifestQuery.data?.topics;
        return all
            .filter((a) => a.religion === religion.id && a.dimension === selected)
            .slice(0, 3)
            .map((a) => {
                // Temaet gir eleven veien til de andre religionenes artikkel
                // om det samme
                const topic = bestTopicForLink(topics, a.link);
                return {
                    title: a.title,
                    link: a.link,
                    topicSlug: topic?.slug,
                    topicLabel: topic?.label,
                };
            });
    }, [manifestQuery.data, religion.id, selected]);

    const handleSelect = (key: DimensionKey) => {
        storeLens(key);
        setSearchParams(
            (params) => {
                params.set('dim', key);
                return params;
            },
            { replace: true }
        );
    };

    return (
        <div className="grid items-start gap-8 lg:grid-cols-[320px_1fr] lg:gap-12">
            <div className="flex flex-col gap-4 lg:sticky lg:top-24">
                <DimensionWheel
                    religionName={religion.name}
                    color="var(--color-aksent)"
                    selected={selected}
                    visited={visited}
                    available={available}
                    onSelect={handleSelect}
                    maxWidth={320}
                />
                {complete ? (
                    <div className="flex flex-col items-start gap-3 rounded-flate bg-band p-5">
                        <p>
                            Du har lest alle svarene om {nameInText(religion.name)}. Sammenlign med
                            en annen religion!
                        </p>
                        <Button size="liten" to={compareHref([religion.id], selected)}>
                            Sammenlign
                        </Button>
                    </div>
                ) : (
                    <p className="text-center text-under text-dempet">
                        Sju spørsmål du kan stille til alle religioner. Trykk deg gjennom hjulet.
                    </p>
                )}
            </div>

            <DimensionPanel
                key={`${religion.id}-${selected}`}
                dimension={dimension}
                entry={entries.get(selected) ?? null}
                religionId={religion.id}
                religionName={religion.name}
                articles={articles}
            />
        </div>
    );
};
