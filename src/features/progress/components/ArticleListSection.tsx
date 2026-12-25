// Tett liste med artikler, brukt for både «Påbegynte artikler» og «Nylig lest».

import { Section } from '../../../components/ui/Headings';
import { PictureRow, ROW_GRID } from '../../../components/ui/PictureRow';
import type { Recommendation } from '../recommendations/engine';

export const ArticleListSection = ({
    title,
    items,
}: {
    title: string;
    items: Recommendation[];
}) => {
    if (items.length === 0) return null;
    return (
        <Section title={title}>
            <div className={ROW_GRID}>
                {items.map((item) => (
                    <PictureRow
                        key={item.id}
                        to={item.link}
                        title={item.title}
                        subtitle={item.reason}
                        image={item.image}
                    />
                ))}
            </div>
        </Section>
    );
};
