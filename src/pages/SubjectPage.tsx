import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { PageSkeleton } from '../components/Skeleton';
import { PageTitle, Section } from '../components/ui/Headings';
import { PictureCard, PICTURE_GRID, PICTURE_GRID_3 } from '../components/ui/PictureCard';
import { PictureRow, ROW_GRID } from '../components/ui/PictureRow';
import { Pill } from '../components/ui/Pill';
import { SearchField } from '../components/ui/SearchField';
import { SideMenu } from '../components/ui/SideMenu';
import { SplitBanner } from '../components/ui/SplitBanner';
import { learningPathsData } from '../data/learningPathsHelper';
import { topicImage } from '../features/progress/recommendations/images';
import { useManifest } from '../hooks/useManifest';
import { usePageTitle } from '../hooks/usePageTitle';
import type { ManifestSubject, ManifestTopic } from '../types';
import { getTopicLink } from '../utils/navigationUtils';
import { getSubjectColor } from '../utils/subjectColors';
import { countLessons, resolveTopicGroups, shortTopicTitle } from '../utils/topicGroups';

/** Fag med flere emner enn dette får sidemeny og søk. Færre får plass på én skjerm. */
const MAX_WITHOUT_MENU = 12;
const MAX_PATHS = 8;
const MAX_ARTICLE_HITS = 9;
const ALL = 'alle';
/** Fag der «Alle emner» står øverst i menyen og er valgt fra start. */
const ALL_FIRST = ['historie', 'samfunnskunnskap'];

export function SubjectPage() {
    const { subjectId = '' } = useParams<{ subjectId: string }>();
    const { data: manifest, isLoading } = useManifest();
    const subject = manifest?.subjects.find((s) => s.id === subjectId);
    usePageTitle(subject?.title || 'Fag', !!subject);

    if (isLoading) return <PageSkeleton />;
    if (!subject) return <p className="p-8 text-center text-dempet">Finner ikke faget.</p>;

    const color = getSubjectColor(subject.id);
    const paths = learningPathsData.paths.filter((p) => p.subjectId === subject.id);

    return (
        <div className="flex flex-col gap-9 pt-3 pb-18 lg:gap-10 lg:pt-4">
            <SplitBanner tone={`${color.bg} ${color.onBg}`} image={subject.image} height="lav">
                <PageTitle inherit>{subject.title}</PageTitle>
            </SplitBanner>
            {paths.length > 0 && (
                <Section
                    title="Læringsstier"
                    more={
                        paths.length > MAX_PATHS
                            ? { to: '/laeringsstier', label: 'Alle læringsstier' }
                            : undefined
                    }
                >
                    <div className={ROW_GRID}>
                        {paths.slice(0, MAX_PATHS).map((path) => (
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
            {subject.tools && subject.tools.length > 0 && (
                <Section title="Verktøy">
                    <div className="flex flex-wrap gap-2.5">
                        {subject.tools.map((tool) => (
                            <Pill key={tool.id} to={tool.link}>
                                {tool.title}
                            </Pill>
                        ))}
                    </div>
                </Section>
            )}
            <Section title="Emner">
                {subject.topics.length > MAX_WITHOUT_MENU ? (
                    <TopicBrowser key={subject.id} subject={subject} />
                ) : (
                    <div className={PICTURE_GRID}>
                        {resolveTopicGroups(subject)
                            .flatMap((g) => g.topics)
                            .map((topic) => (
                                <TopicCard key={topic.id} subjectId={subject.id} topic={topic} />
                            ))}
                    </div>
                )}
            </Section>
        </div>
    );
}

function TopicCard({ subjectId, topic }: { subjectId: string; topic: ManifestTopic }) {
    const count = countLessons(topic);
    return (
        <PictureCard
            to={getTopicLink(subjectId, topic)}
            title={shortTopicTitle(topic.title)}
            subtitle={count === 1 ? '1 artikkel' : `${count} artikler`}
            image={topicImage(topic)}
        />
    );
}

function findArticles(subject: ManifestSubject, query: string) {
    return subject.topics
        .flatMap((topic) => [
            ...(topic.lessons ?? []).map((lesson) => ({
                lesson,
                topic,
                to: `/${subject.id}/${topic.id}/${lesson.id}`,
            })),
            ...(topic.subTopics ?? []).flatMap((sub) =>
                sub.lessons.map((lesson) => ({
                    lesson,
                    topic,
                    to: `/${subject.id}/${topic.id}/${sub.id}/${lesson.id}`,
                }))
            ),
        ])
        .filter(({ lesson }) => lesson.title.toLowerCase().includes(query));
}

function TopicBrowser({ subject }: { subject: ManifestSubject }) {
    // Valget står i adressen, så tilbakeknappen fører til samme sted i lista.
    const [params, setParams] = useSearchParams();
    const [search, setSearch] = useState('');
    const query = search.trim().toLowerCase();

    const groups = resolveTopicGroups(subject);
    const wanted = params.get('emner');
    const allFirst = ALL_FIRST.includes(subject.id);
    const fallback = allFirst ? ALL : groups[0].title;
    const active =
        wanted === ALL ? ALL : (groups.find((g) => g.title === wanted)?.title ?? fallback);
    const all = groups.flatMap((g) => g.topics);

    const topics = query
        ? all.filter((t) => t.title.toLowerCase().includes(query))
        : active === ALL
          ? all
          : groups.find((g) => g.title === active)!.topics;
    const articles = query ? findArticles(subject, query) : [];
    const groupItems = groups.map((g) => ({ id: g.title, label: g.title, count: g.topics.length }));
    const allItem = { id: ALL, label: 'Alle emner', count: all.length };

    return (
        <div className="grid items-start gap-x-10 gap-y-6 lg:grid-cols-[15.5rem_minmax(0,1fr)]">
            <div className="flex flex-col gap-3.5">
                <SearchField
                    label={`Finn emne i ${subject.title}`}
                    placeholder="Finn emne"
                    value={search}
                    onChange={setSearch}
                />
                <SideMenu
                    label="Velg type emne"
                    items={allFirst ? [allItem, ...groupItems] : [...groupItems, allItem]}
                    active={query ? '' : active}
                    onSelect={(id) => {
                        setSearch('');
                        setParams({ emner: id }, { replace: true, preventScrollReset: true });
                    }}
                />
            </div>
            <div className="flex min-w-0 flex-col gap-9">
                {topics.length > 0 && (
                    <div className={PICTURE_GRID_3}>
                        {topics.map((topic) => (
                            <TopicCard key={topic.id} subjectId={subject.id} topic={topic} />
                        ))}
                    </div>
                )}
                {articles.length > 0 && (
                    <div className="flex flex-col gap-3.5">
                        <h3 className="text-kort">Artikler</h3>
                        <div className="grid gap-x-4 gap-y-2.5 sm:grid-cols-2 xl:grid-cols-3">
                            {articles.slice(0, MAX_ARTICLE_HITS).map(({ lesson, topic, to }) => (
                                <PictureRow
                                    key={to}
                                    to={to}
                                    title={lesson.title}
                                    subtitle={shortTopicTitle(topic.title)}
                                    image={lesson.image}
                                />
                            ))}
                        </div>
                    </div>
                )}
                <p
                    role="status"
                    className={topics.length + articles.length ? 'sr-only' : 'text-lg'}
                >
                    {query &&
                        (topics.length + articles.length
                            ? `${topics.length} emner og ${articles.length} artikler passer`
                            : 'Ingenting passer. Prøv et annet ord.')}
                </p>
            </div>
        </div>
    );
}
