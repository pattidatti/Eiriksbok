import { PrefetchLink } from '../PrefetchLink';

interface PillProps {
    to: string;
    children: string;
    prefetchTarget?: 'SubjectPage';
    /** `liten` når det er mange valg på rad. */
    size?: 'vanlig' | 'liten';
    /** `lys` når den ligger på et bånd. */
    tone?: 'rolig' | 'lys';
}

const SIZES = {
    vanlig: 'min-h-11 px-4 text-base sm:min-h-13 sm:px-6 sm:text-lg',
    liten: 'min-h-11 px-4.5 text-base leading-tight',
};

const TONES = {
    rolig: 'bg-pille hover:bg-valgt',
    lys: 'bg-side hover:bg-valgt',
};

/** Rund, rolig valgknapp - for eksempel fagene på forsiden. */
export function Pill({ to, children, prefetchTarget, size = 'vanlig', tone = 'rolig' }: PillProps) {
    return (
        <PrefetchLink
            to={to}
            prefetchTarget={prefetchTarget}
            className={`pressable focus-ring flex items-center rounded-full font-bold text-blekk no-underline transition-colors ${SIZES[size]} ${TONES[tone]}`}
        >
            {children}
        </PrefetchLink>
    );
}
