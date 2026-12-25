import { useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ReligionProfile } from '../components/religion/ReligionProfile';
import { ReligionSwitcher, type SwitcherReligion } from '../components/religion/ReligionSwitcher';
import { PageSkeleton } from '../components/Skeleton';
import { Band } from '../components/ui/Band';
import { Button } from '../components/ui/Button';
import { PageTitle, Section } from '../components/ui/Headings';
import { PictureCard, PICTURE_GRID } from '../components/ui/PictureCard';
import { Pill } from '../components/ui/Pill';
import { SplitBanner } from '../components/ui/SplitBanner';
import { Tabs } from '../components/ui/Tabs';
import { useComparisonManifest } from '../features/comparison/manifest';
import { filmLenke } from '../features/film/filmIndex';
import {
    compareHref,
    hubHref,
    profileHref,
    resolveLens,
    storeLens,
    type ProfileView,
} from '../features/religion-nav/links';
import { useManifest } from '../hooks/useManifest';
import { usePageTitle } from '../hooks/usePageTitle';
import { useReligion } from '../hooks/useReligion';
import { getSubjectColor } from '../utils/subjectColors';

/** Siden til én religion: artiklene, og profilen med de sju spørsmålene. */
export function ReligionPage() {
    const { religionId = '' } = useParams();
    const { data: religion, isLoading: religionLoading } = useReligion(religionId);
    const { data: manifest, isLoading: manifestLoading } = useManifest();
    const { data: comparison } = useComparisonManifest();
    const [searchParams] = useSearchParams();

    const subTopics = manifest?.subjects
        .find((s) => s.id === 'krle')
        ?.topics.find((t) => t.id === 'religion')?.subTopics;
    const active = subTopics?.find((st) => st.id === religionId);

    // Samisk religion og de historiske religionene har artikler, men ingen profil.
    const hasProfile = Boolean(religion);

    // `?visning=` velger fanen. En lenke med bare `?dim=` peker på ett spørsmål,
    // og skal derfor åpne profilen.
    const wanted = searchParams.get('visning');
    const view: ProfileView = !hasProfile
        ? 'leksjoner'
        : wanted === 'profil' || wanted === 'leksjoner'
          ? wanted
          : searchParams.get('dim')
            ? 'profil'
            : 'leksjoner';

    const lens = resolveLens(searchParams.get('dim'));
    useEffect(() => storeLens(lens), [lens]);

    const profiles = new Set((comparison?.religions ?? []).map((r) => r.id));
    const religions: SwitcherReligion[] = (subTopics ?? [])
        .map((st) => ({ id: st.id, name: st.title, hasProfile: profiles.has(st.id) }))
        .sort((a, b) => a.name.localeCompare(b.name, 'nb'));

    const title = active?.title || religion?.name || 'Religion';
    usePageTitle(title);

    if (religionLoading || manifestLoading) return <PageSkeleton />;
    if (!religion && !active) {
        return <p className="p-8 text-center text-dempet">Finner ikke religionen.</p>;
    }

    const color = getSubjectColor('krle');
    const lessons = active?.lessons ?? [];
    const tools = active?.tools ?? [];

    return (
        <div className="flex flex-col gap-8 pt-1 pb-18 lg:gap-9">
            <SplitBanner tone={`${color.bg} ${color.onBg}`} image={active?.image} height="lav">
                <PageTitle inherit>{title}</PageTitle>
                {active?.description && <p className="mt-1 text-lg">{active.description}</p>}
            </SplitBanner>

            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
                {hasProfile && (
                    <Tabs
                        label="Visning"
                        replace
                        active={view}
                        items={[
                            {
                                id: 'leksjoner',
                                label: 'Artikler',
                                to: profileHref(religionId, { dim: lens, visning: 'leksjoner' }),
                            },
                            {
                                id: 'profil',
                                label: 'Sju spørsmål',
                                to: profileHref(religionId, { dim: lens, visning: 'profil' }),
                            },
                        ]}
                    />
                )}
                <div className="w-full sm:w-72">
                    <ReligionSwitcher
                        religions={religions}
                        activeId={religionId}
                        dim={lens}
                        visning={view}
                    />
                </div>
            </div>

            {view === 'profil' && religion ? (
                <ReligionProfile religion={religion} />
            ) : (
                <>
                    {tools.length > 0 && (
                        <Section title="Mer om emnet">
                            <div className="flex flex-wrap gap-2.5">
                                {tools.map((tool) => (
                                    <Pill key={tool.id} size="liten" to={tool.link}>
                                        {tool.title}
                                    </Pill>
                                ))}
                            </div>
                        </Section>
                    )}
                    {lessons.length > 0 ? (
                        <div className={PICTURE_GRID}>
                            {lessons.map((lesson) => {
                                const path = `/krle/religion/${religionId}/${lesson.id}`;
                                return (
                                    <PictureCard
                                        key={lesson.id}
                                        as="h2"
                                        to={path}
                                        title={lesson.title}
                                        subtitle={lesson.description}
                                        image={lesson.image || active?.image}
                                        badge={filmLenke(path) ? 'Film' : undefined}
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-lg text-dempet">Det er ingen artikler her ennå.</p>
                    )}
                </>
            )}

            <Band
                title="Se flere religioner"
                text="Still dem det samme spørsmålet, og finn det som er likt og ulikt."
            >
                {hasProfile && <Button to={compareHref([religionId], lens)}>Sammenlign</Button>}
                <Button variant="lys" to={hubHref({ dim: lens })}>
                    Alle religionene
                </Button>
            </Band>
        </div>
    );
}
