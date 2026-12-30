import { useNavigate } from 'react-router-dom';
import { useProgressStore } from '../features/progress/useProgressStore';
import { NettverkSpill } from '../games/nettverk/NettverkSpill';

// Kjøpmannen: /oving/hansaen
export function NettverkPage() {
    const navigate = useNavigate();
    return (
        <NettverkSpill
            onNaadd={(id, tittel, trinn) =>
                useProgressStore.getState().recordActivity({
                    kind: 'practice-game',
                    activityId: `hansaen/${id}`,
                    subjectId: 'historie',
                    topicId: 'middelalderen',
                    title: `Kjøpmannen: ${tittel}`,
                    score: trinn / 3,
                })
            }
            onAvslutt={() => navigate('/spill')}
        />
    );
}
