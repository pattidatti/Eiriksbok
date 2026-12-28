// Kureren (`/test/kureren`). Ikke lenket fra Øving før eieren har spilt det.

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLayout } from '../../context/LayoutContext';
import { Kureren } from './Kureren';

export function KurerenPage() {
    const { setHideHeader } = useLayout();
    const navigate = useNavigate();
    useEffect(() => {
        setHideHeader(true);
        return () => setHideHeader(false);
    }, [setHideHeader]);
    return (
        <div className="fixed inset-0 z-50">
            <Kureren onUt={() => navigate('/oving')} />
        </div>
    );
}
