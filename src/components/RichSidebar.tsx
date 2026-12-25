import React from 'react';
import { Link } from 'react-router-dom';
import { TimelineComponent, type TimelineEvent } from './TimelineComponent';
import { formatNorwegianDate } from '../utils/dateUtils';
import type { SidebarConfig } from '../types';
import type { RelatedLesson } from '../hooks/useRelatedContent';
import type { ArticleHeading } from '../utils/articleHeadings';
import { TableOfContents } from './TableOfContents';
import { learningPathsData } from '../data/learningPathsHelper';
import { PictureRow } from './ui/PictureRow';
import { usePrefetchLesson } from '../hooks/usePrefetchLesson';

// Egen komponent så hver lenke får sin egen prefetch-hook, som leksjonskortene.
const RelatedArticleLink: React.FC<{ article: RelatedLesson }> = ({ article }) => {
    const prefetchHandlers = usePrefetchLesson(article.url);
    return (
        <Link
            to={article.url}
            {...prefetchHandlers}
            className="focus-ring block rounded-lg py-1.5 font-semibold text-blekk no-underline hover:underline"
        >
            {article.title}
        </Link>
    );
};

interface RichSidebarProps {
    details: string[];
    timelineEvents: TimelineEvent[];
    relatedArticles: RelatedLesson[];
    /** Seksjonene i artikkelen, til innholdsfortegnelsen. */
    headings?: ArticleHeading[];
    tags?: string[];
    config?: SidebarConfig;
    learningPaths?: { id: string; title: string; url: string }[];
    metadata?: {
        lastUpdated?: string;
        factChecked?: string;
    };
}

function SideSection({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section>
            <h2 className="mb-3 text-kort text-blekk">{title}</h2>
            {children}
        </section>
    );
}

export const RichSidebar: React.FC<RichSidebarProps> = React.memo(
    ({
        details,
        timelineEvents,
        relatedArticles,
        headings,
        tags,
        config,
        learningPaths,
        metadata,
    }) => {
        const lastUpdatedText = formatNorwegianDate(metadata?.lastUpdated);
        const factCheckedText = formatNorwegianDate(metadata?.factChecked);

        return (
            <aside aria-label="Mer om artikkelen">
                {/* Sidebaren er ofte flere skjermer høy. Uten høydetak kan sticky aldri
                holde den i ro: ved artikkelslutten låses den til bunnen av rutenettet
                og blir dratt med hver gang noe i artikkelen vokser (f.eks. Kilder).
                Derfor skjermhøyde + egen scroll på desktop. */}
                <div className="flex flex-col gap-9 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:overscroll-contain lg:pr-2">
                    {config?.showToc !== false && headings && headings.length > 1 && (
                        <div className="hidden lg:block">
                            <TableOfContents headings={headings} />
                        </div>
                    )}

                    {details.length > 0 && (
                        <section className="rounded-flate bg-band p-5">
                            <h2 className="mb-3 text-kort text-blekk">Kort fortalt</h2>
                            <ul className="flex list-disc flex-col gap-2 pl-4 text-under text-slate-700 marker:text-aksent">
                                {details.map((detail, idx) => (
                                    <li key={idx}>{detail}</li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {learningPaths && learningPaths.length > 0 && (
                        <SideSection title="Læringssti om dette">
                            <div className="flex flex-col gap-2.5">
                                {learningPaths.map((path) => {
                                    const known = learningPathsData.paths.find(
                                        (p) => p.path === path.url
                                    );
                                    return (
                                        <PictureRow
                                            key={path.id}
                                            to={path.url}
                                            title={known?.shortTitle ?? path.title}
                                            subtitle={known && `${known.steps} steg`}
                                            image={known?.image}
                                        />
                                    );
                                })}
                            </div>
                        </SideSection>
                    )}

                    {config?.showRelated !== false && relatedArticles.length > 0 && (
                        <SideSection title="Les også">
                            <ul>
                                {relatedArticles.map((article) => (
                                    // url, ikke id: KRLE gjenbruker samme artikkel-id
                                    // (overgangsriter, bonn, frelse ...) på tvers av
                                    // religionene, så id-er kolliderer i denne lista.
                                    <li key={article.url}>
                                        <RelatedArticleLink article={article} />
                                    </li>
                                ))}
                            </ul>
                        </SideSection>
                    )}

                    {config?.showTimeline !== false && timelineEvents.length > 0 && (
                        <SideSection title="Samtidig i historien">
                            <TimelineComponent events={timelineEvents} compact={true} />
                        </SideSection>
                    )}

                    {tags && tags.length > 0 && (
                        <SideSection title="Nøkkelord">
                            <div className="flex flex-wrap gap-2">
                                {tags.map((tag) => (
                                    <Link
                                        key={tag}
                                        to={`/sok?tag=${tag}`}
                                        className="focus-ring rounded-full bg-pille px-3 py-1.5 text-sm font-semibold text-blekk no-underline transition-colors hover:bg-valgt"
                                    >
                                        {tag}
                                    </Link>
                                ))}
                            </div>
                        </SideSection>
                    )}

                    {(lastUpdatedText || factCheckedText) && (
                        <div className="text-sm text-dempet">
                            {lastUpdatedText && (
                                <p>
                                    Sist oppdatert{' '}
                                    <time dateTime={metadata!.lastUpdated}>{lastUpdatedText}</time>
                                </p>
                            )}
                            {factCheckedText && (
                                <p>
                                    Faktasjekket{' '}
                                    <time dateTime={metadata!.factChecked}>{factCheckedText}</time>
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </aside>
        );
    }
);
