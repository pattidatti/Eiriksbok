import React from 'react';
import { renderInlineMarkdown } from './markdownUtils';
import { useGlossary } from '../context/GlossaryContext';

interface QuoteBlockProps {
    text: string;
    author?: string;
}

export const QuoteBlock: React.FC<QuoteBlockProps> = ({ text, author }) => {
    const { entries } = useGlossary();

    return (
        <figure className="my-10 border-l-4 border-gul pl-6">
            <blockquote className="text-xl leading-relaxed font-semibold whitespace-pre-wrap text-blekk">
                {renderInlineMarkdown(text, entries)}
            </blockquote>
            {author && <figcaption className="mt-3 text-under text-dempet">{author}</figcaption>}
        </figure>
    );
};
