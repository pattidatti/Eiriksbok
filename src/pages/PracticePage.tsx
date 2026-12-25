import { useSearchParams } from 'react-router-dom';
import { DailyQuestion } from '../components/review/DailyQuestion';
import { PageTitle, Section } from '../components/ui/Headings';
import { PictureCard, PICTURE_GRID } from '../components/ui/PictureCard';
import { PRACTICE_GROUPS } from '../data/practice';
import { usePageTitle } from '../hooks/usePageTitle';

const FIRST = 4;

export function PracticePage() {
    usePageTitle('Øving');
    // Åpne grupper står i adressen, så de fortsatt er åpne når eleven går tilbake.
    const [params, setParams] = useSearchParams();
    const openGroups = params.getAll('vis');

    const toggle = (id: string) => {
        const next = openGroups.includes(id)
            ? openGroups.filter((g) => g !== id)
            : [...openGroups, id];
        setParams({ vis: next }, { replace: true, preventScrollReset: true });
    };

    return (
        <div className="flex flex-col gap-10 pt-4 pb-18 lg:gap-13 lg:pt-6">
            <div className="flex flex-col gap-5 lg:gap-7">
                <PageTitle>Øving</PageTitle>
                <DailyQuestion />
            </div>
            {PRACTICE_GROUPS.map(({ id, title, items }) => {
                const open = openGroups.includes(id);
                return (
                    <Section
                        key={id}
                        title={title}
                        more={
                            items.length > FIRST
                                ? {
                                      label: open ? 'Vis færre' : `Vis alle ${items.length}`,
                                      onClick: () => toggle(id),
                                      open,
                                  }
                                : undefined
                        }
                    >
                        <div className={PICTURE_GRID}>
                            {(open ? items : items.slice(0, FIRST)).map((item) => (
                                <PictureCard
                                    key={item.to}
                                    to={item.to}
                                    title={item.title}
                                    subtitle={item.text}
                                    image={item.image}
                                    badge={item.badge}
                                />
                            ))}
                        </div>
                    </Section>
                );
            })}
        </div>
    );
}
