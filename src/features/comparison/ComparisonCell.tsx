import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { RichText } from '../../components/ui/RichText';
import { Image } from '../../components/Image';
import { KeyTermChips } from '../../components/religion/KeyTermChips';
import type { ArticleLinkRef, ComparisonContent } from './types';
import type { ReligionDimensionEntry } from '../../types';

interface ComparisonCellProps {
    content: ComparisonContent | undefined;
    // Dimensjonskortet, når det finnes: ingress, bilde og nøkkelbegrep.
    // Uten kort vises brødteksten direkte, som før (filosofi).
    card?: ReligionDimensionEntry;
    compact?: boolean;
    articleLinks?: ArticleLinkRef[];
    detailLink?: string;
    detailLabel?: string;
}

export const ComparisonCell: React.FC<ComparisonCellProps> = ({
    content,
    card,
    compact = false,
    articleLinks,
    detailLink,
    detailLabel,
}) => {
    const [expanded, setExpanded] = useState(false);
    const hasSummary = Boolean(card?.summary);

    const body = content ? (
        content.format === 'rich' ? (
            <RichText content={content.value} />
        ) : (
            <p className="leading-relaxed">{content.value}</p>
        )
    ) : (
        <p className="text-dempet">Ingen informasjon tilgjengelig.</p>
    );

    return (
        <div className="flex flex-1 flex-col">
            {card?.image && !compact && (
                <Image
                    src={card.image}
                    alt={card.imageAlt || ''}
                    aspectRatio="16 / 9"
                    className="w-full rounded-bilde mb-4"
                />
            )}

            {hasSummary && (
                <p className="mb-3 text-lg leading-snug font-bold text-blekk">{card?.summary}</p>
            )}

            {card?.keyTerms && card.keyTerms.length > 0 && (
                <div className="mb-4">
                    <KeyTermChips terms={card.keyTerms} />
                </div>
            )}

            {/* Nærbildet som gjør dimensjonen håndfast. Sto bare i profilen;
                nå får sammenligningen samme konkrete eksempel å hvile på. */}
            {card?.example && !compact && (
                <section className="mb-4 rounded-rad bg-band p-4">
                    <h4 className="mb-1 font-bold text-blekk">{card.example.title}</h4>
                    <p className="leading-relaxed">{card.example.text}</p>
                </section>
            )}

            {hasSummary ? (
                <>
                    <button
                        type="button"
                        onClick={() => setExpanded((v) => !v)}
                        aria-expanded={expanded}
                        className="focus-ring mb-2 min-h-11 self-start rounded font-bold text-blekk underline underline-offset-2"
                    >
                        {expanded ? 'Skjul teksten' : 'Vis hele teksten'}
                    </button>
                    <AnimatePresence initial={false}>
                        {expanded && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="space-y-3 leading-relaxed pb-2">{body}</div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            ) : (
                <div className="mb-4 space-y-3 leading-relaxed">{body}</div>
            )}

            {((articleLinks && articleLinks.length > 0) || detailLink) && (
                <div className="mt-auto border-t border-linje pt-4">
                    {articleLinks && articleLinks.length > 0 && (
                        <>
                            <h4 className="mb-1 font-bold text-blekk">Les mer</h4>
                            <ul className="space-y-1">
                                {articleLinks.map((article) => (
                                    <li key={article.link}>
                                        <Link
                                            to={article.link}
                                            className="focus-ring rounded text-aksent underline underline-offset-2"
                                        >
                                            {article.title}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                    {detailLink && (
                        <Link
                            to={detailLink}
                            className="focus-ring mt-2 inline-block rounded font-bold text-blekk hover:underline"
                        >
                            {detailLabel ?? 'Les mer'}
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
};
