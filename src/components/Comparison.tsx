import React from 'react';
import { motion } from 'framer-motion';
import { renderInlineMarkdown } from './markdownUtils';
import { useGlossary } from '../context/GlossaryContext';

interface ComparisonItem {
    label?: string;
    left: string;
    right: string;
}

interface ComparisonProps {
    title?: string;
    leftTitle: string;
    rightTitle: string;
    items?: ComparisonItem[];
    // Support for list-based props from JSON
    leftItems?: string[];
    rightItems?: string[];
    // Support for legacy single-content props
    leftContent?: string;
    rightContent?: string;

    // Support for "before/after" legacy structure (normalized to left/right)
    before?: LegacyComparisonSide;
    after?: LegacyComparisonSide;
}

interface LegacyComparisonSide {
    label: string;
    content: string;
}

export const Comparison: React.FC<ComparisonProps> = ({
    title,
    leftTitle,
    rightTitle,
    items,
    leftItems,
    rightItems,
    leftContent,
    rightContent,
    before,
    after,
}) => {
    const { entries } = useGlossary();

    // Normalizing data
    let displayItems: ComparisonItem[] = items || [];

    // Protocol: "Avant-Garde" override for legacy "before/after" structure
    if (displayItems.length === 0 && before && after) {
        displayItems = [
            {
                left: before.content,
                right: after.content,
            },
        ];
        // If titles are missing, use the labels from the payload
        // Note: We use the incoming prop if it exists, otherwise fallback to the before/after label
        if (!leftTitle) leftTitle = before.label || 'Før';
        if (!rightTitle) rightTitle = after.label || 'Etter';
    }

    // Fallback: Legacy list structure
    if (displayItems.length === 0 && leftItems && rightItems) {
        displayItems = leftItems.map((left, i) => ({
            left,
            right: rightItems[i] || '',
        }));
    }

    // Fallback: Legacy single-content structure
    if (displayItems.length === 0 && (leftContent || rightContent)) {
        displayItems = [
            {
                left: leftContent || '',
                right: rightContent || '',
            },
        ];
    }

    // Filter out completely empty rows to prevent ghost rows
    displayItems = displayItems.filter(
        (item) =>
            (item.label && item.label.trim().length > 0) ||
            (item.left && item.left.trim().length > 0) ||
            (item.right && item.right.trim().length > 0)
    );

    // Check if any items have labels
    const hasLabels = displayItems.some((item) => item.label && item.label.trim().length > 0);

    // Dynamic grid layout: 3 columns if labels exist, 2 columns (50/50) if not
    const gridClass = hasLabels
        ? 'grid grid-cols-1 md:grid-cols-[1fr_2fr_2fr]'
        : 'grid grid-cols-1 md:grid-cols-2';

    return (
        <div className="my-8">
            {title && <h3 className="mb-4 text-xl font-bold text-blekk">{title}</h3>}

            <div className="overflow-hidden rounded-flate border-2 border-linje">
                {/* Header Row */}
                <div className={`${gridClass} border-b border-linje`}>
                    {hasLabels && (
                        <div className="hidden md:block p-4 bg-band border-linje md:border-r">
                            {/* Empty spacer for Label column in header */}
                        </div>
                    )}
                    <div className="bg-himmel p-3 text-center font-bold text-blekk md:p-4">
                        {leftTitle}
                    </div>
                    <div className="bg-gul p-3 text-center font-bold text-blekk md:p-4">
                        {rightTitle}
                    </div>
                </div>

                {/* Items Rows */}
                <div className="flex flex-col">
                    {displayItems.map((item, i) => {
                        const hasLeft = item.left && item.left.trim().length > 0;
                        const hasRight = item.right && item.right.trim().length > 0;

                        return (
                            <div
                                key={i}
                                className={`${gridClass} ${i !== displayItems.length - 1 ? 'border-b border-linje' : ''}`}
                            >
                                {/* Label Column (Centralized) */}
                                {hasLabels && (
                                    <div className="p-3 md:p-4 bg-band border-linje md:border-r flex items-center justify-center">
                                        {item.label && (
                                            <span className="text-center text-sm font-bold text-blekk">
                                                {item.label}
                                            </span>
                                        )}
                                    </div>
                                )}

                                {/* Left Side Item */}
                                <div
                                    className={`${hasLeft ? 'p-2 md:p-2.5' : 'p-0'} border-linje md:border-r transition-all duration-200`}
                                >
                                    {hasLeft && (
                                        <motion.div
                                            initial={{ opacity: 0, x: -10 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: i * 0.05, ease: 'easeOut' }}
                                            className="h-full p-2.5 md:p-3.5 text-slate-700 text-sm md:text-base leading-relaxed text-center break-words hyphens-auto whitespace-pre-wrap flex items-center justify-center font-medium rounded-lg"
                                        >
                                            <div className="w-full max-w-prose text-center">
                                                {renderInlineMarkdown(item.left, entries)}
                                            </div>
                                        </motion.div>
                                    )}
                                </div>

                                {/* Right Side Item */}
                                <div
                                    className={`${hasRight ? 'p-2 md:p-2.5' : 'p-0'} transition-all duration-200`}
                                >
                                    {hasRight && (
                                        <motion.div
                                            initial={{ opacity: 0, x: 10 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: i * 0.05, ease: 'easeOut' }}
                                            className="h-full p-2.5 md:p-3.5 text-slate-700 text-sm md:text-base leading-relaxed text-center break-words hyphens-auto whitespace-pre-wrap flex items-center justify-center rounded-lg"
                                        >
                                            <div className="w-full max-w-prose text-center">
                                                {renderInlineMarkdown(item.right, entries)}
                                            </div>
                                        </motion.div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
