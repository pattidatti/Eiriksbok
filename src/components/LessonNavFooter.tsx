import React from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { fetchLesson } from '../utils/contentLoader';

export interface LessonNavTarget {
    title: string;
    path: string;
    subjectId: string;
    topicId: string;
    subTopicId?: string;
    lessonId: string;
}

export interface LessonNav {
    prev: LessonNavTarget | null;
    next: LessonNavTarget | null;
}

interface LessonNavFooterProps {
    nav: LessonNav;
}

// Forrige/Neste-navigasjon nederst i artikler. Hover prefetcher leksjons-JSON
// via samme query-nøkkel som useLesson, så neste leksjon er lastet før klikket.
export const LessonNavFooter: React.FC<LessonNavFooterProps> = ({ nav }) => {
    const queryClient = useQueryClient();

    if (!nav.prev && !nav.next) return null;

    const prefetch = (t: LessonNavTarget) => {
        queryClient.prefetchQuery({
            queryKey: ['lesson', t.subjectId, t.topicId, t.subTopicId, t.lessonId],
            queryFn: () => fetchLesson(t.subjectId, t.topicId, t.lessonId, t.subTopicId),
            staleTime: 1000 * 60 * 5,
        });
    };

    return (
        <nav aria-label="Leksjonsnavigasjon" className="mt-12 grid gap-3 sm:grid-cols-2">
            {nav.prev ? (
                <NavCard
                    target={nav.prev}
                    label="Forrige"
                    tone="bg-band text-blekk hover:bg-valgt"
                    onIntent={prefetch}
                />
            ) : (
                <div className="hidden sm:block" />
            )}
            {nav.next && (
                <NavCard
                    target={nav.next}
                    label="Neste artikkel"
                    tone="order-first bg-blekk text-white hover:bg-slate-800 sm:order-none"
                    onIntent={prefetch}
                />
            )}
        </nav>
    );
};

interface NavCardProps {
    target: LessonNavTarget;
    label: string;
    tone: string;
    onIntent: (target: LessonNavTarget) => void;
}

function NavCard({ target, label, tone, onIntent }: NavCardProps) {
    return (
        <Link
            to={target.path}
            onMouseEnter={() => onIntent(target)}
            className={`pressable focus-ring flex flex-col gap-1 rounded-flate px-6 py-5 no-underline transition-colors ${tone}`}
        >
            <span className="text-under opacity-80">{label}</span>
            <span className="text-kort">{target.title}</span>
        </Link>
    );
}
