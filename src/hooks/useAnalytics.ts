import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { sidenokkel, sporVisning } from '../lib/analytics';

const VIEW_SESSION_KEY = 'gravity_analytics_session';

/**
 * Teller én sidevisning per økt per side, for alle ruter. Kalles ett sted
 * (AppRoot). Selve skrivingen ligger i src/lib/analytics.ts.
 */
export const useAnalytics = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        const id = sidenokkel(pathname);
        if (!id) return;

        const sessionKey = `${VIEW_SESSION_KEY}_${id}`;

        // sessionStorage hindrer at en refresh teller på nytt.
        try {
            if (sessionStorage.getItem(sessionKey)) return;
            sessionStorage.setItem(sessionKey, 'true');
        } catch {
            /* privat modus: da teller vi heller litt for mye */
        }

        sporVisning(id, pathname);
    }, [pathname]);
};
