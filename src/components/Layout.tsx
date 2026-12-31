import React, { useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SiteHeader } from './SiteHeader';
import { SearchOverlay } from './SearchOverlay';
import { Breadcrumbs } from './Breadcrumbs';
import { ScrollToTop } from './ScrollToTop';
import { MobileMenu } from './MobileMenu';
import { useLayout } from '../context/LayoutContext';
import { NAVN } from '../hooks/usePageTitle';
import { useSearchHotkeys } from '../hooks/useSearchHotkeys';
import { ProgressBoot } from '../features/progress/ProgressBoot';
import { ProgressToaster } from '../features/progress/components/ProgressToaster';
import { CelebrationOverlay } from '../features/progress/components/CelebrationOverlay';

export const Layout: React.FC = () => {
    const location = useLocation();
    const outlet = useOutlet();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const {
        isFullWidth,
        hideHeader: contextHideHeader,
        isSearchOpen,
        openSearch,
        closeSearch,
    } = useLayout();

    // Første maling skal ikke fade inn: en opacity-animasjon på det første
    // innholdet utsetter LCP med hele animasjonens lengde. React Router gir den
    // første oppføringen i historikken nøkkelen 'default'; alt eleven navigerer
    // til etterpå får en generert nøkkel - og animeres.
    const isInitialLoad = location.key === 'default';

    // Sidens HTML-fil har sin egen tittel (scripts/lag-delesider.mts). Når eleven går videre
    // til en side som ikke setter tittel selv, skal den gamle ikke bli hengende i fanen.
    // Kjører før usePageTitle, som skriver over med riktig tittel.
    const forrigeSti = useRef(location.pathname);
    useLayoutEffect(() => {
        if (forrigeSti.current === location.pathname) return;
        forrigeSti.current = location.pathname;
        document.title = NAVN;
    }, [location.pathname]);

    // Add hotkey listener
    useSearchHotkeys(openSearch);

    // Hard override for presentation and simulation modes
    const path = location.pathname.toLowerCase();
    const isPresentationMode = path.includes('/present') || path.startsWith('/film/');
    const isSimulationMode = path.includes('/sim/play/');
    const hideHeader = contextHideHeader || isPresentationMode || isSimulationMode;
    const forceFullWidth = isFullWidth || isPresentationMode || isSimulationMode;

    return (
        // overflow-x-clip, ikke overflow-hidden: «hidden» gjør elementet til en
        // scroll-container, og da slutter position: sticky å virke for alt
        // under - inkludert hele RichSidebar (innholdsfortegnelse, tidslinje,
        // nøkkelpunkter), som fulgte scrollen bort etter første skjerm. «clip»
        // klipper det som stikker ut sidelengs uten å lage en scroll-container.
        <div className="min-h-screen bg-side text-blekk font-sans relative overflow-x-clip">
            {!hideHeader && (
                <SiteHeader onOpenMenu={() => setIsMobileMenuOpen(true)} onOpenSearch={openSearch} />
            )}

            <SearchOverlay isOpen={isSearchOpen} onClose={closeSearch} />
            <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />

            <main className={`relative z-10 ${forceFullWidth ? '' : 'pt-4'}`}>
                <div className={forceFullWidth ? '' : 'max-w-side mx-auto px-4 sm:px-6'}>
                    {!hideHeader && !forceFullWidth && <Breadcrumbs />}
                    {/* Sideovergang: ren opacity, ingen AnimatePresence.
                        Den gamle varianten manglet mode="wait", så inn- og
                        ut-siden var montert samtidig og overlappet hverandre -
                        og 20px-forskyvningen ga et synlig hopp. Nå byttes siden
                        umiddelbart ut og tones inn på 150 ms: ingen overlapp,
                        ingen layout-forskyvning, halve ventetiden. */}
                    <motion.div
                        key={location.pathname}
                        initial={isInitialLoad ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                    >
                        {outlet}
                    </motion.div>
                </div>
            </main>

            <ScrollToTop />
            <ProgressBoot />
            <ProgressToaster />
            <CelebrationOverlay />
        </div>
    );
};