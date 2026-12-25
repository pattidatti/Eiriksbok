import React from 'react';
import { Check } from 'lucide-react';
import { Section } from '../components/ui/Headings';
import { PictureCard, PICTURE_GRID } from '../components/ui/PictureCard';
import { Stats } from '../components/ui/Stats';
import { ToolPage } from '../components/ui/ToolPage';
import { useTimeTravelProfile } from '../components/chronos/context/TimeTravelProfileContext';
import { TimeTravelProfileProvider } from '../components/chronos/context/TimeTravelProfileProvider';
import type { ChronosRunLog } from '../data/chronos/types';

/** Ett kort i tidsreise-galleriet. */
interface ScenarioCard {
    id: string;
    title: string;
    era: string;
    difficulty: string;
    description: string;
    image?: string;
}

const SCENARIOS: ScenarioCard[] = [
    {
        id: 'roman-soldier',
        title: 'Romersk Legionær',
        era: '122 e.Kr.',
        difficulty: 'Middels',
        description: 'Stå vakt ved Hadrians mur og hold barbarene unna.',
        image: '/images/chronos/roman_fort_map.webp',
    },
    {
        id: 'medieval-baron',
        title: 'Baron av Rhinen',
        era: '1250 e.Kr.',
        difficulty: 'Vanskelig',
        description: 'Styr ditt len, døm dine bønder og sikre din ætt i det tysk-romerske riket.',
        image: '/images/chronos/medieval_castle_map.webp',
    },
    {
        id: 'ww1-vestfront',
        title: 'Skyttergravenes Ekko',
        era: '1916',
        difficulty: 'Vanskelig',
        description:
            'Tre uker i skyttergravene ved Somme. Ta valgene som avgjør om du overlever Vestfronten.',
        image: '/images/chronos/ww1_trench_hero.webp',
    },
    {
        id: 'nikolaj-ii',
        title: 'Tsarens Skjebne',
        era: '1914–1918',
        difficulty: 'Svært vanskelig',
        description:
            'Du er Nikolaj II - den siste tsaren av Russland. Fra Juli-krisen til revolusjonen: kan du endre historiens løp?',
        image: '/images/chronos/nikolaj-ii/hero.webp',
    },
    {
        id: 'mellomkrigstiden-del1',
        title: 'Veien mot mørket – Del 1',
        era: '1919–1929',
        difficulty: 'Vanskelig',
        description:
            'Fra Versailles til børskrakket - opplev 1920-tallets fest og fall gjennom skiftende perspektiver.',
        image: '/images/chronos/mellomkrigstiden/del1-hero.webp',
    },
    {
        id: 'mellomkrigstiden-del2',
        title: 'Veien mot mørket – Del 2',
        era: '1930–1939',
        difficulty: 'Svært vanskelig',
        description:
            'Fra Hitlers maktovertakelse til 1. september 1939 - opplev demokratiets fall og veien mot krig.',
        image: '/images/chronos/mellomkrigstiden/del2-hero.webp',
    },
    {
        id: 'kald-krig',
        title: 'I Supermaktenes Skygge',
        era: '1945–1991',
        difficulty: 'Svært vanskelig',
        description:
            'Fra Potsdams ruiner til Berlinmurens fall - du er vitne til og aktør i den kaldeste krigen verden har sett.',
        image: '/images/chronos/kald-krig/hero.webp',
    },
];

const titleOf = (id: string) => SCENARIOS.find((s) => s.id === id)?.title ?? id;

export const TimeTravelPage: React.FC = () => {
    return (
        <TimeTravelProfileProvider>
            <TimeTravelHub />
        </TimeTravelProfileProvider>
    );
};

const TimeTravelHub: React.FC = () => {
    const { profile, isLoading } = useTimeTravelProfile();

    return (
        <ToolPage
            to="/oving/tidsreise"
            text="Du er der det skjer. Ta valgene, og se hvordan det går."
        >
            <div className={PICTURE_GRID}>
                {SCENARIOS.map((scenario) => (
                    <PictureCard
                        key={scenario.id}
                        as="h2"
                        to={`/oving/tidsreise/${scenario.id}`}
                        title={scenario.title}
                        subtitle={scenario.description}
                        meta={`${scenario.era} · ${scenario.difficulty}`}
                        image={scenario.image}
                    />
                ))}
            </div>

            {!isLoading && profile && profile.totalRuns > 0 && (
                <Section title="Reisene dine">
                    <Stats
                        items={[
                            { value: profile.totalRuns, label: 'reiser' },
                            { value: profile.totalWins, label: 'seire' },
                        ]}
                    />
                    <ul className="divide-y divide-linje">
                        {profile.graveyard.slice(0, 5).map((log: ChronosRunLog) => (
                            <li
                                key={log.id}
                                className="flex items-center justify-between gap-4 py-3"
                            >
                                <span className="min-w-0">
                                    <span className="block font-bold text-blekk">
                                        {titleOf(log.scenarioId)}
                                    </span>
                                    <span className="block text-under text-dempet">
                                        {new Date(log.date).toLocaleDateString('nb-NO')} ·{' '}
                                        {log.daysSurvived}{' '}
                                        {log.daysSurvived === 1 ? 'dag' : 'dager'}
                                    </span>
                                </span>
                                <span className="shrink-0 text-right">
                                    <span className="block font-bold text-blekk">
                                        {log.score} poeng
                                    </span>
                                    <span className="flex items-center justify-end gap-1 text-under text-dempet">
                                        {log.result === 'victory' ? (
                                            <>
                                                <Check aria-hidden className="h-4 w-4" />
                                                Seier
                                            </>
                                        ) : (
                                            'Tapte'
                                        )}
                                    </span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </Section>
            )}
        </ToolPage>
    );
};
