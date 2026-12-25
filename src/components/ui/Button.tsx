import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Variant = 'mork' | 'lys' | 'rolig' | 'aksent' | 'gul';
type Size = 'vanlig' | 'liten';

const VARIANTS: Record<Variant, string> = {
    // Hovedhandlingen på siden. Helst bare én per seksjon.
    mork: 'bg-blekk text-white hover:bg-slate-800',
    // Ligger på et bånd eller en farget flate.
    lys: 'bg-side text-blekk hover:bg-pille',
    // Ligger rett på siden.
    rolig: 'bg-pille text-blekk hover:bg-valgt',
    // Hovedhandlingen på en mørk flate.
    gul: 'bg-gul text-blekk hover:brightness-95',
    aksent: 'bg-aksent text-white hover:bg-aksent-mork',
};

const SIZES: Record<Size, string> = {
    vanlig: 'min-h-12 px-6 text-base',
    liten: 'min-h-11 px-4 text-under',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    /** Med `to` blir knappen en lenke. */
    to?: string;
    variant?: Variant;
    size?: Size;
    icon?: ReactNode;
}

export function Button({
    children,
    to,
    variant = 'mork',
    size = 'vanlig',
    icon,
    className = '',
    ...rest
}: ButtonProps) {
    const classes = `pressable focus-ring inline-flex items-center justify-center gap-2 rounded-full font-bold no-underline transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

    if (to) {
        return (
            <Link to={to} className={classes}>
                {icon}
                {children}
            </Link>
        );
    }
    return (
        <button type="button" className={classes} {...rest}>
            {icon}
            {children}
        </button>
    );
}
