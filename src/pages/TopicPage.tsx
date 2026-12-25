import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { HistoryLongLines } from '../components/HistoryLongLines';
import { PageSkeleton } from '../components/Skeleton';
import { TopicInteractiveModel } from '../components/TopicInteractiveModel';
import { TopicPrintView } from '../components/TopicPrintView';
import { TopicContentRenderer } from '../components/content/TopicContentRenderer';
import { Button } from '../components/ui/Button';
import { PageTitle, Section } from '../components/ui/Headings';
import { PictureCard, PICTURE_GRID } from '../components/ui/PictureCard';
import { PictureRow, ROW_GRID } from '../components/ui/PictureRow';
import { Pill } from '../components/ui/Pill';
import { SplitBanner } from '../components/ui/SplitBanner';
import { learningPathsData } from '../data/learningPathsHelper';
import { filmLenke } from '../features/film/filmIndex';
import { topicImage } from '../features/progress/recommendations/images';
import { useGlobalTimeline } from '../hooks/useGlobalTimeline';
import { useManifest } from '../hooks/useManifest';
import { usePageTitle } from '../hooks/usePageTitle';
import { useUserHistory } from '../hooks/useUserHistory';
import type { ManifestLesson } from '../types';
import { getSubjectColor } from '../utils/subjectColors';

type SortMode = 'navn' | 'tid' | 'nyeste';

/** Med færre artikler enn dette ser eleven alle på én gang, og sortering er bare støy. */
const MIN_FOR_SORT = 6;

export function TopicPage() {
    const { subjectId = '', topicId = '', subTopicId } = useParams();
    const { data: manifest, isLoading } = useManifest();
    const { addToHistory } = useUserHistory();
    // Valgene står i adressen, så tilbakeknappen fører til samme liste.
    const [params, setParams] = useSearchParams();
    const [showPrint, setShowPrint] = useState(false);

    const topic = manifest?.subjects
        .find((s) => s.id === subjectId)
        ?.topics.find((t) => t.id === topicId);
    const subTopic = topic?.subTopics?.find((st) => st.id === subTopicId);
    const active = subTopic ?? topic;
    const basePath = `/${subjectId}/${topicId}${subTopic ? `/${subTopic.id}` : ''}`;

    // Bare historie har årstall på nok artikler til at «Etter tid» gir mening.
    const canSortByTime = subjectId === 'historie';
    const wanted = params.get('sorter');
    const sort: SortMode =
        wanted === 'nyeste' || (wanted === 'tid' && canSortByTime) ? wanted : 'navn';
    const tag = params.get('tag');
    const lessons = useSortedLessons(active?.lessons, sort, basePath);
    const shown = tag ? lessons.filter((l) => l.tags?.includes(tag)) : lessons;

    usePageTitle(active?.title || 'Emne', !!topic);

    useEffect(() => {
        if (topic && !subTopicId) {
            addToHistory({ id: topic.id, title: topic.title, subjectId, type: 'topic' });
        }
    }, [topic, subTopicId, subjectId, addToHistory]);

    if (isLoading) return <PageSkeleton />;
    if (!topic || !active) return <p className="p-8 text-center text-dempet">Finner ikke emnet.</p>;
    if (subTopicId === 'lange-linjer') {
        return (
            <ErrorBoundary>
                <HistoryLongLines />
            </ErrorBoundary>
        );
    }

    const color = getSubjectColor(subjectId);
    const subTopics = subTopic ? [] : (topic.subTopics ?? []);
    const pathOf = (link: string) => learningPathsData.paths.find((p) => p.path === link);
    const tools = active.tools ?? [];
    const paths = tools.flatMap((t) => pathOf(t.link) ?? []);
    const otherTools = tools.filter((t) => !pathOf(t.link));

    const setParam = (key: string, value: string | null) => {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value);
        else next.delete(key);
        setParams(next, { replace: true, preventScrollReset: true });
    };

    return (
        <div className="flex flex-col gap-9 pt-1 pb-18 lg:gap-10">
            <SplitBanner tone={`${color.bg} ${color.onBg}`} image={topicImage(active)}>
                <PageTitle inherit>{active.title}</PageTitle>
                {active.description && <p className="mt-1 text-lg">{active.description}</p>}
            </SplitBanner>

            {paths.length > 0 && (
                <Section title={paths.length === 1 ? 'Læringssti' : 'Læringsstier'}>
                    <div className={ROW_GRID}>
                        {paths.map((path) => (
                            <PictureRow
                                key={path.id}
                                to={path.path}
                                title={path.shortTitle}
                                subtitle={`${path.steps} steg`}
                                image={path.image}
                            />
                        ))}
                    </div>
                </Section>
            )}

            {otherTools.length > 0 && (
                <Section title="Mer om emnet">
                    <div className="flex flex-wrap gap-2.5">
                        {otherTools.map((tool) => (
                            <Pill key={tool.id} to={tool.link}>
                                {tool.title}
                            </Pill>
                        ))}
                    </div>
                </Section>
            )}

            {active.content && <TopicContentRenderer content={active.content} />}
            <TopicInteractiveModel topicId={topic.id} subjectId={subjectId} />

            {subTopics.length > 0 && (
                <Section title="Emner">
                    <div className={PICTURE_GRID}>
                        {subTopics.map((st) => (
                            <PictureCard
                                key={st.id}
                                to={`/${subjectId}/${topicId}/${st.id}`}
                                title={st.title}
                                subtitle={`${st.lessons.length} artikler`}
                                image={st.image}
                            />
                        ))}
                    </div>
                </Section>
            )}

            {lessons.length > 0 && (
                <section className="flex flex-col gap-4 lg:gap-5">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <h2 className="text-seksjon text-blekk">Artikler</h2>
                        <div className="flex flex-wrap items-center gap-2.5">
                            {lessons.length >= MIN_FOR_SORT && (
                                <select
                                    aria-label="Sorter artiklene"
                                    value={sort}
                                    onChange={(e) =>
                                        setParam(
                                            'sorter',
                                            e.target.value === 'navn' ? null : e.target.value
                                        )
                                    }
                                    className="focus-ring h-11 cursor-pointer rounded-full bg-pille px-4 text-under font-bold text-blekk"
                                >
                                    <option value="navn">A–Å</option>
                                    {canSortByTime && <option value="tid">Etter tid</option>}
                                    <option value="nyeste">Nyeste først</option>
                                </select>
                            )}
                            <Button
                                variant="rolig"
                                size="liten"
                                onClick={() => setShowPrint(true)}
                                icon={<Download className="h-4 w-4" />}
                            >
                                PDF
                            </Button>
                        </div>
                    </div>
                    {tag && (
                        <p className="flex flex-wrap items-center gap-3">
                            Viser bare artikler om «{tag}».
                            <button
                                type="button"
                                onClick={() => setParam('tag', null)}
                                className="focus-ring min-h-11 rounded-lg font-bold underline"
                            >
                                Vis alle
                            </button>
                        </p>
                    )}
                    <div className={PICTURE_GRID}>
                        {shown.map((lesson) => (
                            <PictureCard
                                key={lesson.id}
                                to={`${basePath}/${lesson.id}`}
                                title={lesson.title}
                                subtitle={lesson.description}
                                image={lesson.image || active.image}
                                badge={filmLenke(`${basePath}/${lesson.id}`) ? 'Film' : undefined}
                            />
                        ))}
                    </div>
                </section>
            )}

            {subTopics.length === 0 && lessons.length === 0 && (
                <p className="text-lg text-dempet">Det er ingen artikler her ennå.</p>
            )}

            {showPrint && active.lessons && (
                <TopicPrintView
                    subjectId={subjectId}
                    topicId={active.id}
                    lessons={active.lessons}
                    onClose={() => setShowPrint(false)}
                />
            )}
        </div>
    );
}

/** Årstallene ligger bare på tidslinja, så den hentes først når eleven sorterer etter tid. */
function useSortedLessons(
    lessons: ManifestLesson[] | undefined,
    sort: SortMode,
    basePath: string
): ManifestLesson[] {
    const { events } = useGlobalTimeline(sort === 'tid');
    return useMemo(() => {
        const list = [...(lessons ?? [])].sort((a, b) => a.title.localeCompare(b.title, 'nb'));
        if (sort === 'nyeste') {
            return list.sort((a, b) => (b.createdDate ?? '').localeCompare(a.createdDate ?? ''));
        }
        if (sort === 'tid') {
            // Tidslinja er sortert, så det første treffet er det tidligste.
            const year = new Map<string, number>();
            for (const e of events) {
                if (e.link && !year.has(e.link)) year.set(e.link, e.startDate);
            }
            const of = (l: ManifestLesson) => year.get(`${basePath}/${l.id}`) ?? Infinity;
            return list.sort((a, b) => (of(a) === of(b) ? 0 : of(a) - of(b)));
        }
        return list;
    }, [lessons, sort, events, basePath]);
}
