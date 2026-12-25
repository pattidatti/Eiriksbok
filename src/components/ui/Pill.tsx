import { PrefetchLink } from '../PrefetchLink';

interface PillProps {
    to: string;
    children: string;
    prefetchTarget?: 'SubjectPage';
}

/** Rund, rolig valgknapp - for eksempel fagene på forsiden. */
export function Pill({ to, children, prefetchTarget }: PillProps) {
    return (
        <PrefetchLink
            to={to}
            prefetchTarget={prefetchTarget}
            className="pressable focus-ring flex min-h-11 items-center rounded-full bg-pille px-4 text-base font-bold text-blekk no-underline transition-colors hover:bg-valgt sm:min-h-13 sm:px-6 sm:text-lg"
        >
            {children}
        </PrefetchLink>
    );
}
