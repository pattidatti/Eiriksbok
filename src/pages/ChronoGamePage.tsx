import React, { useState, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useGlobalTimeline } from '../hooks/useGlobalTimeline';
import { useManifest } from '../hooks/useManifest';
import { ChronoBoard } from '../components/games/chrono/ChronoBoard';
import type { TimelineEvent } from '../components/games/chrono/ChronoCard';
import { ChronoSetup, type ChronoFilterOptions } from '../components/games/chrono/ChronoSetup';
import { ChronoTutorial } from '../components/games/chrono/ChronoTutorial';
import { hasSeenTutorial } from '../utils/chronoStats';
import { Button } from '../components/ui/Button';
import { PageSkeleton } from '../components/Skeleton';

const ChronoGamePage: React.FC = () => {
    const { events, loading: timelineLoading, error: timelineError } = useGlobalTimeline();
    const { data: manifest, isLoading: manifestLoading } = useManifest();
    const [gameState, setGameState] = useState<'setup' | 'playing'>('setup');
    const [filteredEvents, setFilteredEvents] = useState<TimelineEvent[]>([]);
    const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
    const [showTutorial, setShowTutorial] = useState<boolean>(() => !hasSeenTutorial());
    const [startError, setStartError] = useState<string | null>(null);

    const titleLookups = useMemo(() => {
        const subjectMap: Record<string, string> = {};
        const topicMap: Record<string, string> = {};

        if (manifest?.subjects) {
            manifest.subjects.forEach((s) => {
                subjectMap[s.id] = s.title;
                s.topics.forEach((t) => {
                    topicMap[t.id] = t.title;
                });
            });
        }

        return { subjectMap, topicMap };
    }, [manifest]);

    // Extract unique subjects and topics for the setup screen
    const availableSubjects = useMemo(() => {
        const subjects = new Set<string>();
        events.forEach((e) => {
            if (e.subjectId) {
                const title = titleLookups.subjectMap[e.subjectId] || e.subjectId;
                subjects.add(title);
            }
        });
        return Array.from(subjects).sort();
    }, [events, titleLookups]);

    const availableTopics = useMemo(() => {
        const topics = new Set<string>();
        events.forEach((e) => {
            if (e.topicId) {
                const title = titleLookups.topicMap[e.topicId] || e.topicId;
                topics.add(title);
            }
        });
        return Array.from(topics).sort();
    }, [events, titleLookups]);

    const handleStart = (options: ChronoFilterOptions) => {
        const filtered = events
            .filter((e) => {
                // Filter by subject (options.subjects has titles, e.subjectId is slug)
                if (options.subjects.length > 0) {
                    const subjectTitle = titleLookups.subjectMap[e.subjectId] || e.subjectId;
                    if (!options.subjects.includes(subjectTitle)) return false;
                }
                // Filter by topic - hendelser uten topicId skal også bort når
                // eleven har valgt emner, ellers lyver filteret
                if (options.topics.length > 0) {
                    if (!e.topicId) return false;
                    const topicTitle = titleLookups.topicMap[e.topicId] || e.topicId;
                    if (!options.topics.includes(topicTitle)) return false;
                }
                // Date range filter
                if (e.startDate < options.yearRange[0] || e.startDate > options.yearRange[1]) {
                    return false;
                }
                // Basic quality check
                return e.description && e.description.length > 10;
            })
            .map((e) => ({
                id: e.id,
                title: e.title,
                description: e.description || '',
                startDate: e.startDate,
                displayDate: e.displayDate,
                sourceUrl: e.link,
            }));

        if (filtered.length < 5) {
            setStartError('For få hendelser med dette valget. Prøv å velge flere fag eller emner.');
            return;
        }

        setStartError(null);
        setDifficulty(options.difficulty);
        setFilteredEvents(filtered);
        setGameState('playing');
    };

    if (timelineLoading || manifestLoading) return <PageSkeleton />;
    if (timelineError)
        return (
            <div className="p-8 text-center text-red-500">
                Klarte ikke laste spilldata. Prøv igjen senere.
            </div>
        );

    return (
        <>
            <AnimatePresence>
                {showTutorial && <ChronoTutorial onComplete={() => setShowTutorial(false)} />}
            </AnimatePresence>
            {gameState === 'setup' ? (
                <ChronoSetup
                    availableSubjects={availableSubjects}
                    availableTopics={availableTopics}
                    minYear={-4000}
                    maxYear={2100}
                    error={startError}
                    onHelp={() => setShowTutorial(true)}
                    onStart={handleStart}
                />
            ) : (
                <div className="flex flex-col gap-4 pt-2 pb-18">
                    <h1 className="sr-only">Chrono Cards</h1>
                    <div className="flex flex-wrap gap-2.5">
                        <Button variant="rolig" size="liten" onClick={() => setGameState('setup')}>
                            Velg noe annet
                        </Button>
                        <Button variant="rolig" size="liten" onClick={() => setShowTutorial(true)}>
                            Hjelp
                        </Button>
                    </div>
                    <ChronoBoard
                        events={filteredEvents}
                        onGameOver={() => {}}
                        difficulty={difficulty}
                    />
                </div>
            )}
        </>
    );
};

export default ChronoGamePage;
