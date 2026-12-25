// Stripa på forsiden som tar eleven rett tilbake til det hen holdt på med.
// Henter neste steg fra anbefalingsmotoren (samme som «Min læring»). En helt ny
// elev har ikke noe å fortsette på, og da vises ikke stripa i det hele tatt.

import { Band } from '../../../components/ui/Band';
import { Button } from '../../../components/ui/Button';
import { useLearningPathProfile } from '../../../stores/useLearningPathProfile';
import { useProgressStore } from '../useProgressStore';
import { useRecommendations } from '../useRecommendations';

const DAGENS_OKT = '/oving/dagens-okt';

export function ContinueBand() {
    const { recommendations } = useRecommendations();
    const paths = useLearningPathProfile((s) => s.paths);
    const hasStarted = useProgressStore((s) => Object.keys(s.firstCompletions).length > 0);

    if (!hasStarted && Object.keys(paths).length === 0) return null;

    const next = recommendations.find((r) => ['path', 'finish', 'article'].includes(r.type));
    if (!next) return null;

    if (next.type === 'path') {
        const done = paths[next.id.replace(/^path-/, '')]?.completedStepIds.length ?? 0;
        return (
            <Band
                title={`Fortsett med ${next.title.replace(/^Læringssti: /, '')}`}
                text={done > 0 ? `Du har gjort ${done} steg` : 'Du er i gang med stien'}
                image={next.image}
            >
                <Button to={next.link}>Fortsett</Button>
                <Button to={DAGENS_OKT} variant="lys">
                    Dagens økt
                </Button>
            </Band>
        );
    }

    return (
        <Band title={next.title} text={next.reason} image={next.image}>
            <Button to={next.link}>Les videre</Button>
            <Button to={DAGENS_OKT} variant="lys">
                Dagens økt
            </Button>
        </Band>
    );
}
