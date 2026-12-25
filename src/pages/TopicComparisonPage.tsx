import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useQueries } from '@tanstack/react-query';
import { PageSkeleton } from '../components/Skeleton';
import { ArticleContent } from '../components/ArticleContent';
import { useComparisonManifest, fetchJsonAsset } from '../features/comparison/manifest';
import { profileHref, topicHref, resolveLens } from '../features/religion-nav/links';
import { getDimension } from '../components/religion/dimensionMeta';
import { normalizeTagSlug } from '../utils/slug';
import { LoadError } from '../features/comparison/LoadError';
import { Image } from '../components/Image';
import { Tabs } from '../components/ui/Tabs';
import { ReligionHeader } from '../components/religion/ReligionHeader';
import { ReligionNextSteps } from '../components/religion/ReligionNextSteps';
import { markTopicVisited } from '../features/religion-nav/progress';
import { useProgressStore } from '../features/progress/useProgressStore';

/**
 * Ingressen fra en artikkel: første tekstblokk, avkortet. Gir kortene like
 * høyder uten å skjule hva artikkelen handler om.
 */
function lead(data: Record<string, unknown> | undefined): string | null {
    const content = data?.content;
    if (!Array.isArray(content)) return null;
    const first = content.find((block) => (block as { type?: string })?.type === 'text') as
        { content?: string } | undefined;
    const text = first?.content?.trim();
    if (!text) return null;
    return text.length > 240 ? `${text.slice(0, 237).trimEnd()}…` : text;
}

export const TopicComparisonPage: React.FC = () => {
    const { tag } = useParams<{ tag: string }>();
    const [searchParams] = useSearchParams();
    const manifestQuery = useComparisonManifest();

    // ?fra=<religion> forteller hvor eleven kom fra, så vi kan framheve den
    // religionens kort og tilby veien tilbake
    const fra = searchParams.get('fra');
    const lens = resolveLens(searchParams.get('dim'));
    const [openLink, setOpenLink] = useState<string | null>(null);

    // Manifestet er kilden til sannhet: det lister nøyaktig hvilke artikler
    // som finnes for temaet (ingen blind fetching mot gjettede mappenavn)
    const topic = useMemo(() => {
        if (!tag || !manifestQuery.data) return null;
        const slug = normalizeTagSlug(tag);
        return (
            manifestQuery.data.topics.find(
                // Sammenslåtte tema (f.eks. /tema/doden) løses til temaet de
                // ble slått sammen med, så gamle lenker ikke dør
                (t) => t.slug === slug || t.aliases?.includes(slug)
            ) ?? null
        );
    }, [tag, manifestQuery.data]);

    const nameOf = (id: string) =>
        manifestQuery.data?.religions.find((r) => r.id === id)?.name ?? id;

    // Hvilken dimensjon artiklene i dette temaet stort sett hører til. Den
    // styrer hvilket spørsmål lenkene nederst åpner.
    const topicDimension = useMemo(() => {
        if (!topic || !manifestQuery.data) return null;
        const counts = new Map<string, number>();
        for (const entry of topic.entries) {
            const dim = manifestQuery.data.religionArticles.find(
                (a) => a.link === entry.link
            )?.dimension;
            if (dim) counts.set(dim, (counts.get(dim) ?? 0) + 1);
        }
        const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
        return getDimension(best) ?? null;
    }, [topic, manifestQuery.data]);

    const dimensionByLink = useMemo(() => {
        const map = new Map<string, string>();
        for (const article of manifestQuery.data?.religionArticles ?? []) {
            if (article.dimension) map.set(article.link, article.dimension);
        }
        return map;
    }, [manifestQuery.data]);

    // Temaet regnes som besøkt så snart siden åpnes: det er et navigasjonsspor
    // som fyller «Temaer besøkt» i huben. XP gis én gang per tema, og
    // recordActivity holder selv styr på om den alt er gitt.
    useEffect(() => {
        if (!topic) return;
        markTopicVisited(topic.slug);
        useProgressStore.getState().recordActivity({
            kind: 'article-read',
            activityId: `krle/tema/${topic.slug}`,
            subjectId: 'krle',
            topicId: 'sammenligning',
            title: `Tema på tvers: ${topic.label}`,
        });
    }, [topic]);

    const articleQueries = useQueries({
        queries: (topic?.entries ?? []).map((entry) => ({
            queryKey: ['topic-article', entry.file],
            queryFn: () => fetchJsonAsset<Record<string, unknown>>(entry.file),
            staleTime: Infinity,
        })),
    });

    if (manifestQuery.isLoading || (topic && articleQueries.some((q) => q.isLoading))) {
        return <PageSkeleton />;
    }

    if (manifestQuery.isError) return <LoadError onRetry={() => manifestQuery.refetch()} />;

    // Religionen eleven kom fra ligger først, så hen kjenner seg igjen med en gang
    const articles = (topic?.entries ?? [])
        .map((entry, index) => ({ entry, data: articleQueries[index]?.data }))
        .filter((a) => a.data)
        .sort((a, b) => Number(b.entry.religion === fra) - Number(a.entry.religion === fra));

    const allTopics = manifestQuery.data?.topics ?? [];
    // Tre forslag nederst på siden: den eleven kom fra, så de neste i temaet
    const compareIds = [
        ...(fra ? [fra] : []),
        ...(topic?.entries ?? []).map((e) => e.religion).filter((id) => id !== fra),
    ].slice(0, 3);

    return (
        <div className="flex flex-col gap-8 pt-1 pb-18 lg:gap-9">
            <ReligionHeader
                title={topic?.label ?? 'Tema'}
                text={
                    topic ? `Se hva ${topic.count} religioner sier om det samme temaet.` : undefined
                }
                active="tema"
            />

            {allTopics.length > 1 && (
                <div>
                    <p className="mb-2.5 text-base font-bold text-blekk">Velg tema</p>
                    <Tabs
                        label="Velg tema"
                        active={topic?.slug ?? ''}
                        items={allTopics.map(({ slug, label }) => ({
                            id: slug,
                            label,
                            to: topicHref(slug, { fra: fra ?? undefined, dim: lens }),
                        }))}
                    />
                </div>
            )}

            {articles.length > 0 ? (
                <div className="grid grid-cols-1 items-start gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
                    {articles.map(({ entry, data }) => {
                        const dim = dimensionByLink.get(entry.link) ?? lens;
                        const isOpen = openLink === entry.link;
                        const image = data?.heroImage;
                        return (
                            <article key={entry.file} className="min-w-0">
                                <Image
                                    src={typeof image === 'string' ? image : undefined}
                                    alt=""
                                    seed={entry.title}
                                    aspectRatio="16 / 9"
                                    className="mb-4 w-full rounded-bilde object-cover"
                                />
                                <p className="mb-1 text-under font-bold text-dempet">
                                    <Link
                                        to={profileHref(entry.religion, {
                                            dim,
                                            visning: 'profil',
                                        })}
                                        className="focus-ring rounded hover:underline"
                                    >
                                        {nameOf(entry.religion)}
                                    </Link>
                                    {entry.religion === fra && ' - du kom herfra'}
                                </p>
                                <h2 className="mb-2 text-xl leading-snug font-bold text-blekk">
                                    <Link
                                        to={entry.link}
                                        className="focus-ring rounded no-underline hover:underline"
                                    >
                                        {entry.title}
                                    </Link>
                                </h2>
                                {!isOpen && (
                                    <p className="text-dempet">{lead(data ?? undefined)}</p>
                                )}
                                {data && Array.isArray(data.content) && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setOpenLink(isOpen ? null : entry.link)}
                                            aria-expanded={isOpen}
                                            className="focus-ring mt-1 min-h-11 rounded font-bold text-blekk underline underline-offset-2"
                                        >
                                            {isOpen ? 'Skjul teksten' : 'Les hele her'}
                                        </button>
                                        {isOpen && (
                                            <ArticleContent content={data.content as never} />
                                        )}
                                    </>
                                )}
                            </article>
                        );
                    })}
                </div>
            ) : (
                <p className="text-lg text-dempet">
                    Vi har ingen artikler om dette temaet ennå. Velg et annet tema over.
                </p>
            )}

            {topic && (
                <ReligionNextSteps
                    surface="tema"
                    dim={topicDimension?.key ?? lens}
                    topicSlug={topic.slug}
                    selectedIds={compareIds}
                />
            )}
        </div>
    );
};
