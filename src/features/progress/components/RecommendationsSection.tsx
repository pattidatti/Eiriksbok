// «Anbefalt for deg»: neste steg på tvers av alt innhold (artikler, stier, quizer,
// spill, detektiv, tidsreiser og repetisjon), hvert med en grunn.

import { useState } from 'react';
import { Section } from '../../../components/ui/Headings';
import { PictureCard, PICTURE_GRID } from '../../../components/ui/PictureCard';
import type { Recommendation, RecommendationType } from '../recommendations/engine';

const FIRST = 4;

// Merket på bildet: hva slags ting er dette?
const TYPE_LABEL: Record<RecommendationType, string> = {
    path: 'Læringssti',
    article: 'Artikkel',
    finish: 'Fullfør emnet',
    quiz: 'Quiz',
    game: 'Spill',
    detective: 'Detektiv',
    scenario: 'Tidsreise',
    discovery: 'Oppdag',
    review: 'Repetisjon',
    recent: 'Nylig lest',
    started: 'Påbegynt',
};

export const RecommendationsSection = ({ items }: { items: Recommendation[] }) => {
    const [open, setOpen] = useState(false);
    if (items.length === 0) return null;
    return (
        <Section
            title="Anbefalt for deg"
            more={
                items.length > FIRST
                    ? {
                          label: open ? 'Vis færre' : `Vis alle ${items.length}`,
                          onClick: () => setOpen(!open),
                          open,
                      }
                    : undefined
            }
        >
            <div className={PICTURE_GRID}>
                {(open ? items : items.slice(0, FIRST)).map((item) => (
                    <PictureCard
                        key={item.id}
                        to={item.link}
                        title={item.title}
                        subtitle={item.reason}
                        image={item.image}
                        badge={TYPE_LABEL[item.type]}
                    />
                ))}
            </div>
        </Section>
    );
};
