// Byggmesteren (`/oving/byggmesteren`): gråboks av fysikkspillet. Se README.md i mappa.

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLayout } from '../../context/LayoutContext';
import { Byggmester } from './Byggmester';

export function ByggmesterenPage() {
    const { setHideHeader } = useLayout();
    const navigate = useNavigate();

    useEffect(() => {
        setHideHeader(true);
        return () => setHideHeader(false);
    }, [setHideHeader]);

    return (
        <div className="fixed inset-0 z-40">
            <Byggmester onUt={() => navigate('/oving')} />
        </div>
    );
}
