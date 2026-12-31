import { PageSkeleton } from '../components/Skeleton';
import { Door } from '../components/ui/Door';
import { PageTitle, Section } from '../components/ui/Headings';
import { PictureCard, PICTURE_GRID } from '../components/ui/PictureCard';
import { Pill } from '../components/ui/Pill';
import { SearchButton } from '../components/ui/SearchField';
import { useLayout } from '../context/LayoutContext';
import { klokke } from '../features/film/klokke';
import { useFilmer } from '../features/film/useFilmer';
import { ContinueBand } from '../features/progress/components/ContinueBand';
import { useManifestData } from '../hooks/useManifestData';
import { usePageTitle } from '../hooks/usePageTitle';
import { getLessonUrl, getSubjectUrl, ROUTES } from '../utils/routes';
import { getSubjectLabel } from '../utils/subjectColors';

const ANTALL = 4;

/** Tegningen på Øving-døra: tre kort i en vifte, det øverste krysset av. */
function OvingArt() {
    return (
        <span className="flex h-full items-center justify-center bg-aksent">
            <svg viewBox="0 0 280 190" aria-hidden className="h-full max-w-full">
                <g className="fill-aksent-mork">
                    <rect
                        x="74"
                        y="42"
                        width="104"
                        height="132"
                        rx="12"
                        transform="rotate(-12 126 108)"
                    />
                </g>
                <g className="fill-himmel">
                    <rect
                        x="96"
                        y="32"
                        width="104"
                        height="132"
                        rx="12"
                        transform="rotate(-2 148 98)"
                    />
                </g>
                <rect
                    x="118"
                    y="30"
                    width="104"
                    height="132"
                    rx="12"
                    fill="#ffffff"
                    transform="rotate(9 170 96)"
                />
                <path
                    d="M146 97l17 18 33-38"
                    fill="none"
                    className="stroke-korall"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </span>
    );
}

export function LandingPage() {
    const { manifest, recentLessons, isLoading } = useManifestData();
    const { filmer } = useFilmer();
    const { openSearch } = useLayout();
    usePageTitle('LærMeg: norsk lærebok på nett for ungdomsskolen');

    if (isLoading || !manifest) return <PageSkeleton />;

    // Tidsklipp lages flere ganger i døgnet og ville fylt hele raden alene.
    const nyeFilmer = filmer.filter((f) => f.kanal.id !== 'klipp').slice(0, ANTALL);
    const nyeArtikler = recentLessons
        .filter((l) => l.layout !== 'learning-path' && l.topicId !== 'bibliotek')
        .slice(0, ANTALL);

    return (
        <div className="pb-16">
            <div className="flex flex-col items-center gap-6 pt-6 pb-10 lg:gap-7 lg:pt-9">
                <PageTitle center>Hva vil du lære om?</PageTitle>
                <div className="w-full max-w-[42.5rem]">
                    <SearchButton
                        label="Søk i hele boka"
                        placeholder="Vikinger, islam, jazz ..."
                        onClick={openSearch}
                    />
                </div>
                <nav aria-label="Fag" className="flex flex-wrap justify-center gap-2.5">
                    {manifest.subjects.map((subject) => (
                        <Pill
                            key={subject.id}
                            to={getSubjectUrl(subject.id)}
                            prefetchTarget="SubjectPage"
                        >
                            {subject.title}
                        </Pill>
                    ))}
                </nav>
            </div>

            <nav
                aria-label="Læringsstier, øving, filmer og spill"
                className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5"
            >
                <Door
                    to="/laeringsstier"
                    title="Læringsstier"
                    text="Et helt tema, steg for steg"
                    tone="marine"
                    image="/images/forside/stier.webp"
                />
                <Door
                    to="/oving"
                    title="Øving"
                    text="Quiz, flashcards og kryssord"
                    tone="himmel"
                    art={<OvingArt />}
                />
                <Door
                    to="/oving/filmer"
                    title="Filmer"
                    text="Korte filmer om det meste"
                    tone="korall"
                    image="/images/forside/filmer.webp"
                />
                <Door
                    to="/spill"
                    title="Spill"
                    text="Bygg, led og løs oppdrag"
                    tone="gul"
                    image="/images/forside/spill.webp"
                />
            </nav>

            <ContinueBand />

            <div className="mt-12 flex flex-col gap-12">
                {nyeFilmer.length > 0 && (
                    <Section
                        title="Nye filmer"
                        more={{ to: '/oving/filmer', label: 'Alle filmer' }}
                    >
                        <div className={PICTURE_GRID}>
                            {nyeFilmer.map((film) => (
                                <PictureCard
                                    key={film.sti}
                                    to={`/film/${film.sti}`}
                                    title={film.tittel}
                                    subtitle={film.avsender ?? film.kanal.navn}
                                    image={film.bilde}
                                    badge={film.varighet ? klokke(film.varighet) : undefined}
                                />
                            ))}
                        </div>
                    </Section>
                )}
                {nyeArtikler.length > 0 && (
                    <Section
                        title="Nye artikler"
                        more={{ to: ROUTES.SEARCH, label: 'Alle artikler' }}
                    >
                        <div className={PICTURE_GRID}>
                            {nyeArtikler.map((l) => (
                                <PictureCard
                                    key={`${l.topicId}/${l.id}`}
                                    to={getLessonUrl(l.subjectId, l.topicId, l.id, l.subTopicId)}
                                    title={l.title}
                                    subtitle={getSubjectLabel(l.subjectId)}
                                    image={l.image}
                                />
                            ))}
                        </div>
                    </Section>
                )}
            </div>
        </div>
    );
}
