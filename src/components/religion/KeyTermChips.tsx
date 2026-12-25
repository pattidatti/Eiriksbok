import { useState } from 'react';
import type { ReligionDimensionTerm } from '../../types';

interface KeyTermChipsProps {
    terms: ReligionDimensionTerm[];
    heading?: string;
}

/** Fagord som runde knapper. Forklaringen kommer fram når eleven trykker. */
export function KeyTermChips({ terms, heading }: KeyTermChipsProps) {
    const [openTerm, setOpenTerm] = useState<string | null>(null);
    if (terms.length === 0) return null;

    const explanation = terms.find((t) => t.term === openTerm)?.explanation;

    return (
        <div>
            {heading && <h3 className="mb-3 text-kort text-blekk">{heading}</h3>}
            <div className="flex flex-wrap gap-2">
                {terms.map(({ term }) => {
                    const isOpen = openTerm === term;
                    return (
                        <button
                            key={term}
                            type="button"
                            onClick={() => setOpenTerm(isOpen ? null : term)}
                            aria-expanded={isOpen}
                            className={`focus-ring min-h-9 rounded-full px-3.5 text-under font-bold transition-colors ${
                                isOpen
                                    ? 'bg-blekk text-white'
                                    : 'bg-pille text-blekk hover:bg-valgt'
                            }`}
                        >
                            {term}
                        </button>
                    );
                })}
            </div>
            {explanation && (
                <p aria-live="polite" className="mt-3 text-dempet">
                    {explanation}
                </p>
            )}
        </div>
    );
}
