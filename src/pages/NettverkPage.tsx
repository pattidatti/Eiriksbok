import { useNavigate, useSearchParams } from 'react-router-dom';
import { NettverkSpill } from '../games/nettverk/NettverkSpill';

// Gråboksen til nettverksspillet: /test/nettverk. Ikke lenket fra Øving ennå.
// ?kapittel=sild, ?kapittel=oster, ?kapittel=nord, ?kapittel=konge, ?kapittel=hansa eller ?kapittel=pest går rett inn i kapittelet, slik en artikkel skal gjøre.
export function NettverkPage() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const k = params.get('kapittel');
    return (
        <NettverkSpill
            start={
                k === 'sild' ||
                k === 'oster' ||
                k === 'nord' ||
                k === 'konge' ||
                k === 'hansa' ||
                k === 'pest'
                    ? k
                    : undefined
            }
            onAvslutt={() => navigate('/oving')}
        />
    );
}
