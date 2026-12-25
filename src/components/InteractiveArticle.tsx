import React, { useEffect, useMemo, useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { filmLenke } from '../features/film/filmIndex';
import { ArticleContent } from './ArticleContent';
import { RichSidebar } from './RichSidebar';
import { getArticleHeadings } from '../utils/articleHeadings';
import { LearningPath } from './content/LearningPath';
import { LearningPathV3 } from './content/learning-path-v3/LearningPathV3';
import type {
    ContentBlock,
    LearningPathData,
    LearningPathV3Data,
    MapData,
    Concept,
    GlobalTimelineEvent,
} from '../types';
import { useTTS } from '../hooks/useTTS';
import { cleanForTTS } from '../utils/speechUtils';
import { useGlobalTimeline } from '../hooks/useGlobalTimeline';
import { parseYearRange } from '../utils/dateUtils';
import { ArticleHeader } from './article/ArticleHeader';
import { TableOfContents } from './TableOfContents';
import { useRelatedContent } from '../hooks/useRelatedContent';
import { renderInlineMarkdown } from './markdownUtils';
import { LessonNavFooter } from './LessonNavFooter';
import { AudioPlayerBar } from './AudioPlayerBar';
import type { LessonNav } from './LessonNavFooter';
import type { SidebarConfig } from '../types';

// Generic Article Data Type
export type ArticleData = {
    id: string | number;
    year: string;
    title: string;
    description: string;
    layout?: 'standard' | 'rich' | 'tool' | 'learning-path' | 'learning-path-v3';
    content: ContentBlock[];
    details: string[];
    icon?: React.ReactNode;
    category: string;
    url?: string;
    readTime: string;
    heroImage?: string;
    lastUpdated?: string;
    factChecked?: string;

    fact?: string;
    mapData?: MapData;
    tags?: string[];
    concepts?: Concept[];
    topicId?: string;
    subjectId?: string;
    learningPathData?: LearningPathData;
    learningPathV3Data?: LearningPathV3Data;
    learningPaths?: { id: string; title: string; url: string }[];
    lessonPlan?: import('../types').LessonPlan;
};

interface InteractiveArticleProps {
    event: ArticleData;
    sidebarConfig?: SidebarConfig;
    lessonNav?: LessonNav;
    // Fagspesifikke krysslenker, vist rett over forrige/neste-navigasjonen
    footerSlot?: React.ReactNode;
}

// Helper Components
const FactBox: React.FC<{ content: string }> = React.memo(({ content }) => (
    <div className="rounded-flate bg-band p-6">
        <h3 className="mb-2 text-kort text-blekk">Visste du at?</h3>
        <p className="leading-relaxed text-slate-700">{content}</p>
    </div>
));

export const InteractiveArticle: React.FC<InteractiveArticleProps> = ({
    event,
    sidebarConfig,
    lessonNav,
    footerSlot,
}) => {
    const film = filmLenke(useLocation().pathname);
    const { events: globalEvents } = useGlobalTimeline();
    const {
        speak,
        pause,
        resume,
        cancel,
        playBlock,
        isPlaying,
        isPaused,
        hasVoice,
        activeBlockIndex,
        rate,
        setRate,
    } = useTTS();

    // Calculate speech blocks and mapping
    const speechData = React.useMemo(() => {
        if (!event?.content) return { blocks: [], mapSpeechToContent: [], mapContentToSpeech: {} };

        const blocks: string[] = [];
        const mapSpeechToContent: number[] = [];
        const mapContentToSpeech: Record<number, number> = {};

        // Add title as first block
        blocks.push(event.title);
        mapSpeechToContent.push(-1); // -1 indicates title

        event.content.forEach((block, index) => {
            if (block.type === 'text' || block.type === 'paragraph') {
                const rawText = block.content || block.text || '';
                const cleanText = cleanForTTS(rawText);
                if (cleanText) {
                    blocks.push(cleanText);
                    const speechIndex = blocks.length - 1;
                    mapSpeechToContent.push(index);
                    mapContentToSpeech[index] = speechIndex;
                }
            }
        });

        return { blocks, mapSpeechToContent, mapContentToSpeech };
    }, [event]);

    // Stop speaking when leaving the component
    useEffect(() => {
        return () => {
            cancel();
        };
    }, [cancel]);

    // Stabilize handlers with useCallback
    const handleListenClick = useCallback(() => {
        if (isPlaying) {
            if (isPaused) {
                resume();
            } else {
                pause();
            }
        } else {
            if (speechData.blocks.length > 0) {
                speak(speechData.blocks);
            }
        }
    }, [isPlaying, isPaused, resume, pause, speak, speechData.blocks]);

    const handleBlockClick = useCallback(
        (contentIndex: number) => {
            const speechIndex = speechData.mapContentToSpeech[contentIndex];
            if (speechIndex === undefined) return;

            // Nytt trykk på avsnittet som leses akkurat nå = pause/fortsett.
            // Et trykk startet opplesningen, så det samme trykket bør kunne stanse den.
            if (isPlaying && speechIndex === activeBlockIndex) {
                if (isPaused) resume();
                else pause();
                return;
            }

            if (isPlaying) {
                playBlock(speechIndex);
            } else {
                speak(speechData.blocks, speechIndex);
            }
        },
        [
            speechData.mapContentToSpeech,
            speechData.blocks,
            playBlock,
            speak,
            isPlaying,
            isPaused,
            activeBlockIndex,
            pause,
            resume,
        ]
    );

    const metadata = useMemo(
        () => ({
            lastUpdated: event.lastUpdated,
            factChecked: event.factChecked,
        }),
        [event.lastUpdated, event.factChecked]
    );

    // Determine active content block for highlighting
    const activeContentIndex =
        activeBlockIndex !== -1 ? speechData.mapSpeechToContent[activeBlockIndex] : undefined;

    // Smart Context Logic for Timeline
    const combinedTimeline = React.useMemo(() => {
        const currentRange = parseYearRange(event.year);
        // If we can't parse a start year, return empty
        if (!currentRange.start) return [];

        const duration = currentRange.end - currentRange.start;
        // Dynamic buffer: 20% of duration, min 5 years, max 100 years
        // Example: 1929-1933 (4y) -> buffer 5y
        // Example: 800-1050 (250y) -> buffer 50y
        const buffer = Math.max(5, Math.min(100, Math.ceil(duration * 0.2)));

        const contextStart = currentRange.start - buffer;
        const contextEnd = currentRange.end + buffer;

        // Helper to judge relevance
        const getScore = (e: GlobalTimelineEvent) => {
            let score = 0;
            const eStart = e.startDate;
            const eEnd = e.endDate || e.startDate;

            // 1. Strict Overlap (+100)
            // Event must overlap with the core article range
            if (eStart <= currentRange.end && eEnd >= currentRange.start) {
                score += 100;
            }

            // 2. Topic Match (+50)
            if (e.topicId && event.topicId && e.topicId === event.topicId) {
                score += 50;
            }

            // 3. Subject Match (+20)
            if (e.subjectId && event.subjectId && e.subjectId === event.subjectId) {
                score += 20;
            }

            // 4. Distance Penalty (-0.5 per year from center)
            const eventCenter = (currentRange.start + currentRange.end) / 2;
            const eCenter = (eStart + eEnd) / 2;
            const distance = Math.abs(eventCenter - eCenter);
            score -= distance * 0.5;

            return score;
        };

        const scoredEvents = globalEvents
            .filter((e) => e.id?.toString() !== event.id?.toString())
            .map((e) => ({ ...e, score: getScore(e) }))
            .filter((e) => {
                const eStart = e.startDate;
                const eEnd = e.endDate || e.startDate;
                // Hard filter: Must physically fall within the buffered window
                return eStart <= contextEnd && eEnd >= contextStart;
            });

        // Sort: High score first, then chronological
        scoredEvents.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            return a.startDate - b.startDate;
        });

        // Density Control: Max 20 items
        const topEvents = scoredEvents.slice(0, 20);

        // Final Sort: Chronological for display
        return topEvents
            .sort((a, b) => a.startDate - b.startDate)
            .map((e) => ({
                year: e.displayDate || e.year || '',
                startDate: e.startDate,
                title: e.title,
                description: e.description || '',
                link: e.link,
            }));
    }, [event, globalEvents]);

    // Find related articles using the shared hook
    // We use the event's subjectId and topicId if available, otherwise defaults or empty strings
    // Note: The hook handles empty strings gracefully by returning empty array
    // Find related articles using the shared hook
    // We use the event's subjectId and topicId if available, otherwise defaults or empty strings
    // Note: The hook handles empty strings gracefully by returning empty array
    const relatedArticlesResult = useRelatedContent(
        event.subjectId || '',
        event.topicId || '',
        event.id?.toString() || '',
        event.tags || []
    );

    const relatedArticles = useMemo(
        () => relatedArticlesResult.slice(0, 5),
        [relatedArticlesResult]
    );

    const headings = useMemo(() => getArticleHeadings(event.content), [event.content]);

    if (event.layout === 'learning-path-v3' && event.learningPathV3Data) {
        return <LearningPathV3 data={event.learningPathV3Data} />;
    }
    if (event.layout === 'learning-path' && event.learningPathData) {
        return (
            <LearningPath
                data={event.learningPathData}
                title={event.title}
                description={event.description}
                heroImage={event.heroImage}
            />
        );
    }

    return (
        <div
            className="flex flex-col gap-10 pt-3 pb-20 lg:gap-12 lg:pt-4"
            data-article-rendering="true"
        >
            <ArticleHeader
                title={event.title}
                category={event.category}
                year={event.year}
                readTime={event.readTime}
                image={event.heroImage}
                film={film}
                audio={
                    hasVoice && sidebarConfig?.showAudio !== false
                        ? { isPlaying, isPaused, onToggle: handleListenClick }
                        : undefined
                }
            />

            <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_19rem]">
                {/* min-w-0 + article-main-column: lar kolonnen krympe under barnas
                    egen bredde, så en bred komponent aldri presser ut sidebaren. */}
                <div className="article-main-column mx-auto w-full max-w-3xl min-w-0 lg:mx-0">
                    {/* På telefon ligger sidebaren under artikkelen. Der er en
                        innholdsliste til ingen nytte, så den får stå her. */}
                    {headings.length > 1 && (
                        <details className="group mb-8 rounded-rad bg-band px-5 lg:hidden">
                            <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between font-bold text-blekk">
                                Innhold
                                <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" />
                            </summary>
                            <div className="pb-4">
                                <TableOfContents headings={headings} bare />
                            </div>
                        </details>
                    )}
                    <ArticleContent
                        content={event.content}
                        concepts={event.concepts}
                        activeBlockIndex={activeContentIndex}
                        onBlockClick={handleBlockClick}
                        audioControls={
                            isPlaying
                                ? {
                                      isPlaying,
                                      isPaused,
                                      onToggle: handleListenClick,
                                      onStop: cancel,
                                  }
                                : undefined
                        }
                    />

                    {event.fact && <FactBox content={event.fact} />}

                    {event.lessonPlan && (
                        <div className="mt-12">
                            <details className="group bg-emerald-50/50 rounded-2xl border border-emerald-100 overflow-hidden">
                                <summary className="flex items-center justify-between cursor-pointer list-none p-6 text-kort text-blekk">
                                    <span>Oppgaver</span>
                                    <span className="transform group-open:rotate-180 transition-transform duration-200">
                                        <ChevronDown className="w-5 h-5" />
                                    </span>
                                </summary>
                                <div className="px-6 pb-6 pt-2 text-slate-700 space-y-6">
                                    <div>
                                        <h4 className="mb-2 font-bold text-blekk">Læringsmål</h4>
                                        <ul className="list-disc list-outside ml-5 space-y-1 text-base italic">
                                            {event.lessonPlan.learningObjectives.map(
                                                (obj: string, i: number) => (
                                                    <li key={i}>{obj}</li>
                                                )
                                            )}
                                        </ul>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <h4 className="mb-2 font-bold text-blekk">
                                                Før lesing
                                            </h4>
                                            <ul className="list-disc list-outside ml-5 space-y-2 text-base text-slate-600">
                                                {event.lessonPlan.preReading.map(
                                                    (task: string, i: number) => (
                                                        <li key={i}>{task}</li>
                                                    )
                                                )}
                                            </ul>
                                        </div>
                                        <div>
                                            <h4 className="mb-2 font-bold text-blekk">
                                                Under lesing
                                            </h4>
                                            <ul className="list-disc list-outside ml-5 space-y-2 text-base text-slate-600">
                                                {event.lessonPlan.whileReading.map(
                                                    (task: string, i: number) => (
                                                        <li key={i}>{task}</li>
                                                    )
                                                )}
                                            </ul>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="mb-2 font-bold text-blekk">Etter lesing</h4>
                                        <ul className="list-disc list-outside ml-5 space-y-2 text-base text-slate-600">
                                            {event.lessonPlan.postReading.map(
                                                (task: string, i: number) => (
                                                    <li key={i}>{task}</li>
                                                )
                                            )}
                                        </ul>
                                    </div>

                                    {event.lessonPlan.writingTask && (
                                        <div className="rounded-bilde bg-side p-5">
                                            <h4 className="mb-2 font-bold text-blekk">
                                                Skriveoppgave
                                            </h4>
                                            {Array.isArray(event.lessonPlan.writingTask) ? (
                                                <div className="space-y-4">
                                                    {event.lessonPlan.writingTask.map((task, i) => (
                                                        <div
                                                            key={i}
                                                            className={
                                                                i > 0
                                                                    ? 'pt-4 border-t border-linje'
                                                                    : ''
                                                            }
                                                        >
                                                            <div className="mb-1 text-base font-bold text-dempet">
                                                                Alternativ {i + 1}
                                                            </div>
                                                            <p className="text-base leading-relaxed text-slate-700">
                                                                {renderInlineMarkdown(
                                                                    task,
                                                                    event.concepts
                                                                )}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-base leading-relaxed text-slate-700">
                                                    {renderInlineMarkdown(
                                                        event.lessonPlan.writingTask,
                                                        event.concepts
                                                    )}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </details>
                        </div>
                    )}

                    {footerSlot && <div className="mt-12">{footerSlot}</div>}

                    {lessonNav && <LessonNavFooter nav={lessonNav} />}
                </div>

                <RichSidebar
                    details={event.details}
                    timelineEvents={combinedTimeline}
                    relatedArticles={relatedArticles}
                    headings={headings}
                    tags={event.tags}
                    config={sidebarConfig}
                    learningPaths={event.learningPaths}
                    metadata={metadata}
                />
            </div>

            <AudioPlayerBar
                isPlaying={isPlaying}
                isPaused={isPaused}
                onToggle={handleListenClick}
                onStop={cancel}
                rate={rate}
                setRate={setRate}
                current={activeBlockIndex > 0 ? activeBlockIndex : undefined}
                total={speechData.blocks.length - 1}
                hideOnDesktop={false}
            />
        </div>
    );
};
