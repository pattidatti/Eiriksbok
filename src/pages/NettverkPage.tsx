import { useNavigate, useSearchParams } from 'react-router-dom';
import { useProgressStore } from '../features/progress/useProgressStore';
import { NettverkSpill, type Start } from '../games/nettverk/NettverkSpill';

// Kjøpmannen: /oving/hansaen
// ?kapittel= sild, oster, nord eller konge åpner reisen der, slik en artikkel skal gjøre.
// ?kapittel=verden viser de tre plassene for åpne verdener.
// ?kapittel=hansa er den raske utgaven, og ?kapittel=pest er Svartedauden, som er parkert.
const KAPITLER: Start[] = ['reisen', 'verden', 'sild', 'oster', 'nord', 'konge', 'hansa', 'pest'];

export function NettverkPage() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    return (
        <NettverkSpill
            start={KAPITLER.find((k) => k === params.get('kapittel'))}
            onKapittel={(id, tittel, stjerner) =>
                useProgressStore.getState().recordActivity({
                    kind: 'practice-game',
                    activityId: `hansaen/${id}`,
                    subjectId: 'historie',
                    topicId: 'middelalderen',
                    title: `Kjøpmannen: ${tittel}`,
                    score: stjerner / 3,
                })
            }
            onAvslutt={() => navigate('/spill')}
        />
    );
}
