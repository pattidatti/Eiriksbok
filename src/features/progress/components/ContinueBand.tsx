// Stripa på forsiden som tar eleven rett tilbake til det hen holdt på med: stien
// hen er i gang med, ellers neste artikkel fra anbefalingsmotoren (samme som «Min
// læring»). En helt ny elev har ikke noe å fortsette på, og da vises den ikke.

import { Band } from '../../../components/ui/Band';
import { Button } from '../../../components/ui/Button';
import { useActivePath } from '../useActivePath';
import { useProgressStore } from '../useProgressStore';
import { useRecommendations } from '../useRecommendations';

const DAGENS_OKT = '/oving/dagens-okt';

export function ContinueBand() {
    const active = useActivePath();
    const { recommendations } = useRecommendations();
    const hasStarted = useProgressStore((s) => Object.keys(s.firstCompletions).length > 0);

    if (active) {
        return (
            <Band
                title={`Fortsett med ${active.path.shortTitle}`}
                text={active.stepText}
                image={active.path.image}
            >
                <Button to={active.path.path}>Fortsett</Button>
                <Button to={DAGENS_OKT} variant="lys">
                    Dagens økt
                </Button>
            </Band>
        );
    }

    const next = hasStarted && recommendations.find((r) => ['finish', 'article'].includes(r.type));
    if (!next) return null;

    return (
        <Band title={next.title} text={next.reason} image={next.image}>
            <Button to={next.link}>Les videre</Button>
            <Button to={DAGENS_OKT} variant="lys">
                Dagens økt
            </Button>
        </Band>
    );
}
