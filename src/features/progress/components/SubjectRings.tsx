// Fag-mestring: en ring per fag (dekning). Klikk på et fag åpner
// emnelisten med kvalitetsstatus (grønn/gul/rød) per emne.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Section } from '../../../components/ui/Headings';
import { getSubjectColor } from '../../../utils/subjectColors';
import type { MasteryTrend, SubjectMastery } from '../mastery';

const RING_RADIUS = 30;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const Ring = ({
    coverage,
    farge,
    delay = 0,
}: {
    coverage: number;
    farge: string;
    delay?: number;
}) => (
    <svg viewBox="0 0 72 72" className="w-full h-full -rotate-90">
        <circle
            cx="36"
            cy="36"
            r={RING_RADIUS}
            fill="none"
            stroke="var(--color-side)"
            strokeWidth="7"
        />
        <motion.circle
            cx="36"
            cy="36"
            r={RING_RADIUS}
            fill="none"
            stroke={farge}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
            animate={{ strokeDashoffset: RING_CIRCUMFERENCE * (1 - coverage) }}
            transition={{ type: 'spring', stiffness: 60, damping: 20, delay }}
        />
    </svg>
);

const QUALITY_STYLE: Record<string, { dot: string; label: string }> = {
    green: { dot: 'bg-emerald-500', label: 'Sitter godt' },
    yellow: { dot: 'bg-amber-400', label: 'På vei' },
    red: { dot: 'bg-rose-500', label: 'Trenger øving' },
};

// Liten pil som viser om resultatene i emnet går opp eller ned.
const TrendArrow = ({ trend }: { trend: MasteryTrend }) => {
    if (trend === 'up') {
        return (
            <TrendingUp className="h-4 w-4 text-emerald-500 shrink-0" aria-label="Du blir bedre" />
        );
    }
    if (trend === 'down') {
        return (
            <TrendingDown
                className="h-4 w-4 text-rose-500 shrink-0"
                aria-label="Resultatene har gått ned"
            />
        );
    }
    return null;
};

export const SubjectRings = ({ mastery }: { mastery: SubjectMastery[] }) => {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const selected = mastery.find((m) => m.subjectId === selectedId) ?? null;

    return (
        <Section title="Fagene dine">
            <p className="-mt-2 text-dempet">
                Så mye av hvert fag har du fullført. Velg et fag for å se emnene.
            </p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:gap-4">
                {mastery.map((subject, index) => {
                    const isSelected = selectedId === subject.subjectId;
                    return (
                        <button
                            key={subject.subjectId}
                            type="button"
                            aria-expanded={isSelected}
                            onClick={() => setSelectedId(isSelected ? null : subject.subjectId)}
                            className={`pressable focus-ring flex min-w-0 flex-col items-center gap-2 rounded-rad px-1 py-4 text-blekk transition-colors ${
                                isSelected ? 'bg-valgt' : 'bg-band hover:bg-valgt'
                            }`}
                        >
                            <span className="relative h-18 w-18">
                                <Ring
                                    coverage={subject.coverage}
                                    farge={getSubjectColor(subject.subjectId).css}
                                    delay={index * 0.1}
                                />
                                <span className="absolute inset-0 flex items-center justify-center font-bold tabular-nums">
                                    {Math.round(subject.coverage * 100)}%
                                </span>
                            </span>
                            <span className="max-w-full text-center text-under leading-tight font-bold break-words hyphens-auto">
                                {subject.title}
                            </span>
                        </button>
                    );
                })}
            </div>

            {selected && (
                <div className="flex flex-col gap-3">
                    <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-kort text-blekk">
                            {selected.title}: {selected.completedUnits} av {selected.totalUnits}{' '}
                            fullført
                        </h3>
                        <Link
                            to={`/${selected.subjectId}`}
                            className="font-bold whitespace-nowrap text-aksent hover:underline"
                        >
                            Gå til faget
                        </Link>
                    </div>
                    <ul className="grid gap-x-10 sm:grid-cols-2">
                        {selected.topics.map((topic) => (
                            <li key={topic.topicId} className="border-b border-linje">
                                <Link
                                    to={`/${selected.subjectId}/${topic.topicId}`}
                                    className="focus-ring group flex min-h-12 items-center gap-3 rounded py-2 text-blekk no-underline"
                                >
                                    <span className="min-w-0 flex-1 font-bold group-hover:underline">
                                        {topic.title}
                                    </span>
                                    {topic.qualityLevel && (
                                        <span className="flex shrink-0 items-center gap-1.5 text-sm text-dempet">
                                            <span
                                                aria-hidden
                                                className={`h-2.5 w-2.5 rounded-full ${QUALITY_STYLE[topic.qualityLevel].dot}`}
                                            />
                                            {QUALITY_STYLE[topic.qualityLevel].label}
                                        </span>
                                    )}
                                    <TrendArrow trend={topic.trend} />
                                    <span className="shrink-0 text-under text-dempet tabular-nums">
                                        {topic.completedLessons} av {topic.totalLessons}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </Section>
    );
};
