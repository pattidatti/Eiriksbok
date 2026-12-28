import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MICRO_GAMES } from '../components/microgames/registry';
import { MicroGameBlock } from '../components/microgames/MicroGameBlock';
import { loadArcadeSave } from '../components/microgames/arcade/save';
import { Section } from '../components/ui/Headings';
import { ToolPage } from '../components/ui/ToolPage';
import { useMicroGameMap } from '../hooks/useMicroGameMap';
import type { MicroGameEntry } from '../components/microgames/types';

// Arkaden (/oving/arkade): alle mikrospillene i den nye standarden samlet på ett
// sted. «Ny standard» = spill med `sjanger` i registeret - de er bygd på
// arkadeskallet, har rekord og ranger, og er testet av selvspillet. De eldre
// diorama-spillene ligger fortsatt i artiklene og på /mikrospill.
//
// Plakaten ER spillet: et klikk åpner det i fullskjerm, akkurat som i artikkelen
// (MicroGameBlock). Under hver plakat står sjanger, spilletid, elevens rekord og
// artikkelen spillet hører til - der står fagstoffet spillet bygger på.

// Nyeste først: registeret legger nye spill til nederst.
const GAMES: MicroGameEntry[] = Object.values(MICRO_GAMES)
    .filter((g) => !!g.sjanger)
    .reverse();

function sjangerLabel(s?: string) {
    if (!s) return '';
    const t = s.replace(/-/g, ' · ');
    return t.charAt(0).toUpperCase() + t.slice(1);
}

function minutes(sec?: number) {
    if (!sec) return null;
    return sec < 60 ? 'under 1 min' : `ca. ${Math.round(sec / 60)} min`;
}

function readBest(id: string): number {
    return loadArcadeSave<{ best: number }>(id, { best: 0 }).best;
}

interface MetaProps {
    game: MicroGameEntry;
    best: number;
    article?: { link?: string; title?: string };
}

function GameMeta({ game, best, article }: MetaProps) {
    const facts = [
        sjangerLabel(game.sjanger),
        minutes(game.estimatedSeconds),
        best > 0 && `Din rekord: ${best.toLocaleString('nb-NO')}`,
    ].filter(Boolean);
    return (
        <div className="flex flex-col gap-1 text-under text-dempet">
            <p className="font-bold">{facts.join(' · ')}</p>
            {article?.link && (
                <p>
                    Hører til{' '}
                    <Link to={article.link} className="font-bold text-aksent hover:underline">
                        {article.title ?? 'artikkelen bak spillet'}
                    </Link>
                </p>
            )}
        </div>
    );
}

export function ArkadePage() {
    const map = useMicroGameMap();
    // Rekordene leses fra nettleseren én gang ved åpning (spillene skriver dem selv).
    const [bests] = useState<Record<string, number>>(() =>
        Object.fromEntries(GAMES.map((g) => [g.id, readBest(g.id)]))
    );
    // ?spill=<id> fra Spill-siden: det spillet ligger øverst, klart til å startes.
    const [params] = useSearchParams();
    const chosen = GAMES.find((g) => g.id === params.get('spill'));
    const featured = chosen ?? GAMES[0];
    const rest = GAMES.filter((g) => g !== featured);

    const game = (g: MicroGameEntry) => (
        <article key={g.id} className="flex min-w-0 flex-col gap-3">
            <MicroGameBlock gameId={g.id} blockClassName="" />
            <GameMeta game={g} best={bests[g.id] ?? 0} article={map?.[g.id]} />
        </article>
    );

    return (
        <ToolPage
            to="/oving/arkade"
            text="Små spill om det du leser. Du vinner når du har skjønt hvordan ting henger sammen."
        >
            {featured && (
                <Section title={chosen ? 'Klart til å spille' : 'Nyeste spill'}>
                    {game(featured)}
                </Section>
            )}
            {rest.length > 0 && (
                <Section title="Flere spill" more={{ label: '3D-spill', to: '/oving/spill' }}>
                    <div className="grid gap-x-5 gap-y-8 md:grid-cols-2">{rest.map(game)}</div>
                </Section>
            )}
        </ToolPage>
    );
}

export default ArkadePage;
