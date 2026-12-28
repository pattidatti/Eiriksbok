import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useScrollLock } from '../hooks/useScrollLock';
import { useSearch } from '../features/search/useSearch';
import { SearchResults } from '../features/search/SearchResults';
import { filterChoices, filterHits, openHit, type FilterId } from '../features/search/filters';
import { Choices } from './ui/Choices';
import { Pill } from './ui/Pill';

interface SearchOverlayProps {
    isOpen: boolean;
    onClose: () => void;
}

/** Vises før eleven har skrevet noe. */
const SHORTCUTS = [
    { label: 'Quiz', to: '/oving/quiz' },
    { label: 'Flashcards', to: '/oving/flashcards' },
    { label: 'Spill', to: '/spill' },
    { label: 'Studio', to: '/musikk/studio' },
    { label: 'Tidslinje', to: '/tidslinje' },
    { label: 'Verdensatlas', to: '/atlas' },
    { label: 'Min læring', to: '/min-laering' },
];

/** Flere treff enn dette blar ingen i. Resten ligger på søkesiden. */
const MAX_HITS = 20;

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<FilterId>('alt');
    const [selected, setSelected] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();
    const { hits, ready } = useSearch(query, isOpen);

    useScrollLock(isOpen);

    const filtered = filterHits(hits, filter);
    const results = filtered.slice(0, MAX_HITS);
    // Markøren kan peke forbi en kortere trefliste, så den klemmes her.
    const current = Math.min(selected, Math.max(results.length - 1, 0));

    useEffect(() => {
        if (isOpen) inputRef.current?.select();
    }, [isOpen]);

    useEffect(() => {
        document.getElementById(`result-${current}`)?.scrollIntoView({ block: 'nearest' });
    }, [current]);

    const type = (value: string) => {
        setQuery(value);
        setFilter('alt');
        setSelected(0);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
        } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && results.length) {
            e.preventDefault();
            const step = e.key === 'ArrowDown' ? 1 : -1;
            setSelected((current + step + results.length) % results.length);
        } else if (e.key === 'Enter' && e.target === inputRef.current && results[current]) {
            e.preventDefault();
            openHit(results[current], navigate);
            onClose();
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-start justify-center bg-blekk/60 sm:px-4 sm:pt-[8vh]"
                    onClick={onClose}
                    onKeyDown={handleKeyDown}
                >
                    <motion.div
                        initial={{ y: -20 }}
                        animate={{ y: 0 }}
                        exit={{ y: -20 }}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Søk"
                        className="flex h-dvh w-full max-w-2xl flex-col gap-3 bg-side p-3 sm:h-auto sm:max-h-[80vh] sm:rounded-flate sm:p-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex h-14 shrink-0 items-center gap-3 rounded-full border-2 border-blekk px-5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-aksent">
                            <Search aria-hidden className="h-5 w-5 shrink-0 text-blekk" />
                            <input
                                ref={inputRef}
                                type="text"
                                role="combobox"
                                aria-label="Søk i hele boka"
                                aria-expanded={results.length > 0}
                                aria-controls="search-results"
                                aria-activedescendant={
                                    results.length ? `result-${current}` : undefined
                                }
                                placeholder="Søk etter alt: artikler, spill, verktøy, personer"
                                value={query}
                                autoFocus
                                onChange={(e) => type(e.target.value)}
                                className="h-full min-w-0 flex-1 bg-transparent text-lg font-medium text-blekk outline-none placeholder:text-dempet"
                            />
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Lukk søk"
                                className="focus-ring -mr-2 rounded-full p-2 text-blekk hover:bg-pille"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {hits.length > 0 && (
                            <div className="shrink-0">
                                <Choices
                                    label="Vis"
                                    options={filterChoices(hits)}
                                    value={filter}
                                    onChange={(id) => {
                                        setFilter(id);
                                        setSelected(0);
                                    }}
                                />
                            </div>
                        )}

                        <div className="min-h-0 flex-1 overflow-y-auto">
                            {!query.trim() ? (
                                <div className="flex flex-wrap gap-2 py-2">
                                    {SHORTCUTS.map(({ label, to }) => (
                                        <span key={to} onClick={onClose}>
                                            <Pill to={to} size="liten">
                                                {label}
                                            </Pill>
                                        </span>
                                    ))}
                                </div>
                            ) : !ready ? (
                                <p className="py-8 text-center text-dempet">Henter innholdet...</p>
                            ) : results.length === 0 ? (
                                <p className="py-8 text-center text-dempet">
                                    Ingen treff på «{query}». Prøv et kortere eller et annet ord.
                                </p>
                            ) : (
                                <SearchResults
                                    hits={results}
                                    selected={current}
                                    onHover={setSelected}
                                    onPick={onClose}
                                />
                            )}
                            {filtered.length > MAX_HITS && (
                                <Link
                                    to={`/sok?q=${encodeURIComponent(query)}`}
                                    onClick={onClose}
                                    className="focus-ring mt-2 block rounded-full bg-pille p-3 text-center font-bold text-blekk no-underline hover:bg-valgt"
                                >
                                    Se alle {hits.length} treff
                                </Link>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
