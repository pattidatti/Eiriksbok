import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { sidenokkel, sporLesetid } from '../lib/analytics';

// Under dette er det et feilklikk. Over taket er det en fane noen har gått fra.
const MINST_MS = 5000;
const MEST_MS = 30 * 60 * 1000;

/**
 * Måler hvor lenge siden faktisk er synlig. Kalles ett sted (AppRoot). Sender
 * når eleven går videre, bytter fane eller lukker siden.
 */
export const useReadingTime = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        if (!sidenokkel(pathname)) return;

        let start = document.visibilityState === 'visible' ? Date.now() : null;
        let samlet = 0;
        let sendt = false;

        const stopp = () => {
            if (start !== null) samlet += Date.now() - start;
            start = null;
            if (samlet <= MINST_MS) return;
            sporLesetid(pathname, Math.min(samlet, MEST_MS), sendt);
            sendt = true;
            samlet = 0;
        };
        const fortsett = () => {
            if (start === null && document.visibilityState === 'visible') start = Date.now();
        };
        const byttet = () => (document.visibilityState === 'visible' ? fortsett() : stopp());

        document.addEventListener('visibilitychange', byttet);
        window.addEventListener('pagehide', stopp);
        window.addEventListener('pageshow', fortsett);
        return () => {
            document.removeEventListener('visibilitychange', byttet);
            window.removeEventListener('pagehide', stopp);
            window.removeEventListener('pageshow', fortsett);
            stopp();
        };
    }, [pathname]);
};
