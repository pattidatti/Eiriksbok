import { Link } from 'react-router-dom';
import { nameInText } from '../../features/religion-nav/names';
import { topicHref } from '../../features/religion-nav/links';
import type { ReligionDimensionEntry } from '../../types';
import { Image } from '../Image';
import { RichText } from '../ui/RichText';
import { CompareInvite } from './CompareInvite';
import { KeyTermChips } from './KeyTermChips';
import type { DimensionMeta } from './dimensionMeta';

export interface DimensionArticleLink {
    title: string;
    link: string;
    /** Temaet artikkelen hører til, når det finnes. Gir veien til de andre religionene. */
    topicSlug?: string;
    topicLabel?: string;
}

interface DimensionPanelProps {
    dimension: DimensionMeta;
    entry: ReligionDimensionEntry | null;
    religionId: string;
    religionName: string;
    articles: DimensionArticleLink[];
}

/** Svaret religionen gir på ett av de sju spørsmålene. */
export function DimensionPanel({
    dimension,
    entry,
    religionId,
    religionName,
    articles,
}: DimensionPanelProps) {
    return (
        <article className="flex max-w-3xl min-w-0 flex-col gap-6">
            <header>
                <h2 className="text-seksjon text-blekk">{dimension.question}</h2>
                <p className="mt-1 text-dempet">{dimension.label}</p>
            </header>

            {entry?.image && (
                <Image
                    src={entry.image}
                    alt={entry.imageAlt || `${dimension.label} i ${nameInText(religionName)}`}
                    aspectRatio="16 / 9"
                    className="w-full rounded-bilde"
                />
            )}

            {entry?.summary && (
                <p className="text-xl leading-snug font-bold text-blekk">{entry.summary}</p>
            )}

            {entry?.body ? (
                <div className="space-y-4 text-lg leading-relaxed text-blekk">
                    <RichText content={entry.body} />
                </div>
            ) : (
                !entry?.summary && <p className="text-dempet">Ingen tekst om dette ennå.</p>
            )}

            {entry?.keyTerms && <KeyTermChips terms={entry.keyTerms} heading="Ord du bør kunne" />}

            {entry?.example && (
                <section className="rounded-flate bg-band p-5 sm:p-6">
                    <h3 className="mb-1.5 text-kort text-blekk">{entry.example.title}</h3>
                    <p className="leading-relaxed">{entry.example.text}</p>
                </section>
            )}

            {entry?.question && (
                <section className="border-l-4 border-gul pl-5">
                    <h3 className="mb-1 text-kort text-blekk">Tenk over</h3>
                    <p className="leading-relaxed">{entry.question}</p>
                </section>
            )}

            <footer className="flex flex-col gap-6 border-t border-linje pt-6">
                {articles.length > 0 && (
                    <section>
                        <h3 className="mb-2 text-kort text-blekk">Les hele historien</h3>
                        <ul>
                            {articles.map((article) => (
                                <li
                                    key={article.link}
                                    className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-1.5"
                                >
                                    <Link
                                        to={article.link}
                                        className="focus-ring rounded font-bold text-aksent underline underline-offset-2"
                                    >
                                        {article.title}
                                    </Link>
                                    {article.topicSlug && (
                                        <Link
                                            to={topicHref(article.topicSlug, {
                                                fra: religionId,
                                                dim: dimension.key,
                                            })}
                                            className="focus-ring rounded text-under text-dempet hover:underline"
                                        >
                                            {article.topicLabel} i alle religionene
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                <CompareInvite religionId={religionId} dimension={dimension} />
            </footer>
        </article>
    );
}
