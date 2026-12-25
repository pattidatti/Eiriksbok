import { PictureCard, PICTURE_GRID } from '../components/ui/PictureCard';
import { ToolPage } from '../components/ui/ToolPage';
import { skjoldborgConfig } from '../games/skjoldborg/SkjoldborgConfig';
import { wattLabConfig } from '../games/watt-lab/WattLabConfig';
import { lindisfarneConfig } from '../games/lindisfarne-793/LindisfarneConfig';
import { fordFactoryConfig } from '../games/ford-factory/FordFactoryConfig';
import { demoWorldConfig } from '../games/demo-world/DemoWorldConfig';
import { blueprintQuestConfig } from '../games/blueprint-quest/BlueprintQuestConfig';
import { oljeplattformConfig } from '../games/oljeplattform/OljeplattformConfig';
import { caesarIdesConfig } from '../games/caesar-ides/CaesarIdesConfig';
import { marsjenMotRomaConfig } from '../games/marsjen-mot-roma/MarsjenMotRomaConfig';
import { eksamenSamfunnsfagConfig } from '../games/eksamen-samfunnsfag/EksamenSamfunnsfagConfig';
import { eksamenNorskConfig } from '../games/eksamen-norsk/EksamenNorskConfig';
import { stiklestadConfig } from '../games/stiklestad-1030/StiklestadConfig';
import { katedralbyggerenConfig } from '../games/katedralbyggeren/KatedralbyggerenConfig';
import type { GameConfig } from '../games/engine/types';

interface ExternalGame {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    url: string;
    thumbnail?: string;
    subject: string;
}

const EXTERNAL_GAMES: ExternalGame[] = [
    {
        id: 'antwars',
        title: 'Antwars',
        subtitle: 'Strategi',
        description:
            'Et sanntids strategispill der du kommanderer maur i kamp om territorium og ressurser.',
        url: 'https://pattidatti.github.io/frontline-rts/',
        subject: 'annet',
    },
];

// All registered historical games - add new entries here.
// Blueprint-quest står først som referanse-implementasjon for nye spill.
const HISTORICAL_GAMES: GameConfig[] = [
    katedralbyggerenConfig,
    stiklestadConfig,
    blueprintQuestConfig,
    skjoldborgConfig,
    wattLabConfig,
    lindisfarneConfig,
    caesarIdesConfig,
    marsjenMotRomaConfig,
    eksamenSamfunnsfagConfig,
    eksamenNorskConfig,
    fordFactoryConfig,
    oljeplattformConfig,
    demoWorldConfig,
];

const SUBJECT_LABELS: Record<string, string> = {
    historie: 'Historie',
    norsk: 'Norsk',
    krle: 'KRLE',
    samfunnsfag: 'Samfunnsfag',
    musikk: 'Musikk',
    annet: 'Annet',
};

export function MiniGamesPage() {
    return (
        <ToolPage
            to="/oving/spill"
            text="Gå rundt i fortida. Snakk med folk, samle ting og løs oppgaver."
        >
            <div className={PICTURE_GRID}>
                {HISTORICAL_GAMES.map((game) => (
                    <PictureCard
                        key={game.id}
                        as="h2"
                        to={`/oving/spill/${game.id}`}
                        title={game.title}
                        subtitle={game.description}
                        meta={[game.subtitle, SUBJECT_LABELS[game.subject] ?? game.subject]
                            .filter(Boolean)
                            .join(' · ')}
                        image={game.thumbnail}
                    />
                ))}
                {EXTERNAL_GAMES.map((game) => (
                    <PictureCard
                        key={game.id}
                        as="h2"
                        to={game.url}
                        title={game.title}
                        subtitle={game.description}
                        meta={`${game.subtitle} · Eget nettsted`}
                        image={game.thumbnail}
                    />
                ))}
            </div>
        </ToolPage>
    );
}
