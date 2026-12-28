import { createContext, useContext } from 'react';

export interface LayoutContextType {
    isFullWidth: boolean;
    setFullWidth: (value: boolean) => void;
    hideHeader: boolean;
    setHideHeader: (value: boolean) => void;
    hideBreadcrumbs: boolean;
    setHideBreadcrumbs: (value: boolean) => void;
    /** Det store søket (Ctrl+K). */
    isSearchOpen: boolean;
    openSearch: () => void;
    closeSearch: () => void;
}

export const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

export const FULL_WIDTH_PATHS = [
    // Skråstrek til slutt: selve saken er i full bredde, oversikten er en vanlig side
    '/oving/detektiv/',
    '/colonization',
    '/tidslinje',
    '/atlas',
    '/oving/tidsreise/',
    '/oving/etikk',
    '/oving/simulering',
    '/infrastruktur-atlas',
    '/samfunnskunnskap/okonomi/verden',
    '/oving/spill/',
    '/oving/rpg',
    '/himmel',
    '/oving/kjedereaksjonen',
    '/oving/hunden-spiste-leksa',
    '/oving/kryssord',
    '/oving/pengeliv',
    '/oving/feltherren',
    '/oving/taakelandet',
    '/oving/kureren',
    '/oving/byggmesteren',
    '/oving/auditoriet',
];

export const useLayout = () => {
    const context = useContext(LayoutContext);
    if (!context) {
        throw new Error('useLayout must be used within a LayoutProvider');
    }
    return context;
};
