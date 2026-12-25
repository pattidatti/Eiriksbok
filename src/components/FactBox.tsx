import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { renderInlineMarkdown } from './markdownUtils';
import { useGlossary } from '../context/GlossaryContext';

interface FactBoxProps {
    title?: string;
    content?: string;
    text?: string; // Alias for content
    items?: (string | { label: string; value: string })[]; // Added support for structured content
    variant?: 'default' | 'grid';
}

export const FactBox: React.FC<FactBoxProps> = ({
    title = 'Visste du at?',
    content,
    text,
    items,
    variant = 'default',
}) => {
    const [isOpen, setIsOpen] = useState(true);
    const { entries } = useGlossary();

    // Use content if provided, otherwise fallback to text
    const actualContent = content || text;

    // Combine content and items into a unified list
    // Note: If content is provided, it's treated as string items
    const contentLines = actualContent ? actualContent.split('\n') : [];
    const allItems = items ? [...contentLines, ...items] : contentLines;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="my-8 rounded-flate bg-band"
        >
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="focus-ring flex w-full items-center justify-between gap-3 rounded-flate px-6 py-5 text-left"
                aria-expanded={isOpen}
            >
                <span className="text-kort text-blekk">{title}</span>
                <ChevronDown
                    size={20}
                    className={`shrink-0 text-dempet transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0, overflow: 'hidden' }}
                        animate={{
                            height: 'auto',
                            opacity: 1,
                            transitionEnd: { overflow: 'visible' },
                        }}
                        exit={{ height: 0, opacity: 0, overflow: 'hidden' }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                        <div className="px-6 pb-6 leading-relaxed text-slate-700">
                            {allItems.length > 0 ? (
                                <ul
                                    className={`space-y-3 ${variant === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4 space-y-0' : ''}`}
                                >
                                    {allItems.map((line, index) => (
                                        <li
                                            key={index}
                                            className={`flex gap-3 items-start ${variant === 'grid' ? 'rounded-rad bg-side p-3' : ''}`}
                                        >
                                            <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0 bg-aksent" />
                                            <span>
                                                {typeof line === 'string' ? (
                                                    renderInlineMarkdown(line, entries)
                                                ) : (
                                                    // Structured item rendering
                                                    <>
                                                        <strong className="block font-bold text-blekk">
                                                            {line.label}
                                                        </strong>
                                                        <span className="text-slate-700">
                                                            {renderInlineMarkdown(
                                                                line.value,
                                                                entries
                                                            )}
                                                        </span>
                                                    </>
                                                )}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-dempet">Ingen innhold tilgjengelig.</p>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};
