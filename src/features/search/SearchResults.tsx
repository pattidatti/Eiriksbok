import {
    BookOpen,
    FileText,
    Gamepad2,
    GraduationCap,
    Map as MapIcon,
    Quote,
    Shapes,
    User,
    Wrench,
    type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isPendingImage } from '../../utils/imageAvailability';
import type { SearchHit, SearchKind } from './types';

const KINDS: Record<SearchKind, { label: string; icon: LucideIcon }> = {
    fag: { label: 'Fag', icon: GraduationCap },
    emne: { label: 'Emne', icon: Shapes },
    artikkel: { label: 'Artikkel', icon: FileText },
    tekst: { label: 'Tekst', icon: BookOpen },
    sti: { label: 'Læringssti', icon: MapIcon },
    verktoy: { label: 'Verktøy', icon: Wrench },
    spill: { label: 'Spill', icon: Gamepad2 },
    person: { label: 'Person', icon: User },
    begrep: { label: 'Begrep', icon: Quote },
};

const isExternal = (path: string) => path.startsWith('http');

function Thumbnail({ src, icon: Icon }: { src?: string; icon: LucideIcon }) {
    const [broken, setBroken] = useState(false);
    if (src && !broken && !isPendingImage(src)) {
        return (
            <img
                src={src}
                alt=""
                loading="lazy"
                onError={() => setBroken(true)}
                className="aspect-video w-20 shrink-0 rounded-lg object-cover sm:w-24"
            />
        );
    }
    return (
        <span className="flex aspect-video w-20 shrink-0 items-center justify-center rounded-lg bg-pille sm:w-24">
            <Icon aria-hidden className="h-5 w-5 text-blekk" />
        </span>
    );
}

interface SearchResultsProps {
    hits: SearchHit[];
    /** Treffet piltastene står på. */
    selected?: number;
    onHover?: (index: number) => void;
    onPick?: () => void;
}

export function SearchResults({ hits, selected, onHover, onPick }: SearchResultsProps) {
    return (
        <ul id="search-results" className="flex flex-col gap-1">
            {hits.map(({ item, heading }, index) => {
                const { label, icon } = KINDS[item.kind];
                const className = `focus-ring flex items-center gap-3.5 rounded-2xl p-2 text-blekk no-underline ${
                    index === selected ? 'bg-valgt' : 'hover:bg-pille'
                }`;
                const body = (
                    <>
                        <Thumbnail src={item.image} icon={icon} />
                        <span className="min-w-0 flex-1">
                            <span className="block font-bold leading-snug">{item.title}</span>
                            <span className="line-clamp-2 text-sm text-dempet">
                                {heading ? `Under «${heading}»` : item.description}
                            </span>
                        </span>
                        <span className="shrink-0 self-start pt-1 text-xs font-bold text-dempet">
                            {label}
                        </span>
                    </>
                );
                const shared = {
                    id: `result-${index}`,
                    className,
                    onClick: onPick,
                    onMouseMove: () => onHover?.(index),
                };
                return (
                    <li key={`${item.kind}:${item.title}:${item.path}`}>
                        {isExternal(item.path) ? (
                            <a href={item.path} {...shared}>
                                {body}
                            </a>
                        ) : (
                            <Link to={item.path} {...shared}>
                                {body}
                            </Link>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}
