import { useNavigate, useSearchParams } from 'react-router-dom';
import { NettverkSpill, type Start } from '../games/nettverk/NettverkSpill';

// Gråboksen til nettverksspillet: /test/nettverk. Ikke lenket fra Øving ennå.
// ?kapittel= sild, oster, nord eller konge åpner reisen der, slik en artikkel skal gjøre.
// ?kapittel=hansa er den raske utgaven, og ?kapittel=pest er Svartedauden, som er parkert.
const KAPITLER: Start[] = ['reisen', 'sild', 'oster', 'nord', 'konge', 'hansa', 'pest'];

export function NettverkPage() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    return (
        <NettverkSpill
            start={KAPITLER.find((k) => k === params.get('kapittel'))}
            onAvslutt={() => navigate('/oving')}
        />
    );
}
