import { compareHref, hubHref, topicHref, useLens } from '../../features/religion-nav/links';
import { PageTitle } from '../ui/Headings';
import { Tabs } from '../ui/Tabs';

interface ReligionHeaderProps {
    title: string;
    text?: string;
    /** Siden eleven står på. Uten den vises ingen faner (filosofi bruker samme topp). */
    active?: 'hub' | 'sammenlign' | 'tema';
}

/** Felles topp for religionsrommet, sammenligningen og temasidene, med fanene mellom dem. */
export function ReligionHeader({ title, text, active }: ReligionHeaderProps) {
    const { dim } = useLens();
    return (
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            <div className="max-w-2xl">
                <PageTitle text={text}>{title}</PageTitle>
            </div>
            {active && (
                <Tabs
                    label="Religionsrommet"
                    active={active}
                    items={[
                        { id: 'hub', label: 'Religionene', to: hubHref({ dim }) },
                        { id: 'sammenlign', label: 'Sammenlign', to: compareHref([], dim) },
                        { id: 'tema', label: 'Temaer', to: topicHref('skapelse', { dim }) },
                    ]}
                />
            )}
        </header>
    );
}
