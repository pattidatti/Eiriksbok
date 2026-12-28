import type { ButtonHTMLAttributes, ReactNode } from 'react';

const UTSEENDE = {
    mork: 'bg-blekk text-white',
    rolig: 'bg-pille text-blekk',
    aksent: 'bg-aksent text-white',
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    slag?: keyof typeof UTSEENDE;
    /** Bare et tegn: rund knapp. Trenger `aria-label`. */
    rund?: boolean;
}

/** Som `Button` i src/components/ui, men uten ruter, så spillet kan stå på en egen side. */
export function Knapp({ children, slag = 'rolig', rund, className = '', ...rest }: Props) {
    return (
        <button
            type="button"
            className={`focus-ring inline-flex min-h-12 shrink-0 touch-manipulation items-center justify-center gap-2 rounded-full font-bold disabled:cursor-not-allowed disabled:opacity-40 ${rund ? 'w-12' : 'px-5'} ${UTSEENDE[slag]} ${className}`}
            {...rest}
        >
            {children}
        </button>
    );
}
