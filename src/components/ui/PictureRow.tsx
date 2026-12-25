import { Link } from 'react-router-dom';
import { Image } from '../Image';

interface PictureRowProps {
    to: string;
    title: string;
    subtitle?: string;
    image?: string;
}

/** Tett rad med lite bilde. Til lister med mange valg, som læringsstier og emner. */
export function PictureRow({ to, title, subtitle, image }: PictureRowProps) {
    return (
        <Link
            to={to}
            className="pressable focus-ring group flex min-h-15 min-w-0 items-center gap-3 rounded-rad bg-band p-1.5 text-blekk no-underline transition-colors hover:bg-valgt"
        >
            <Image
                src={image}
                alt=""
                seed={title}
                className="h-12 w-12 shrink-0 rounded-mini object-cover"
            />
            <span className="min-w-0 pr-2 leading-tight">
                <span className="block font-bold">{title}</span>
                {subtitle && <span className="block text-sm text-dempet">{subtitle}</span>}
            </span>
        </Link>
    );
}

export const ROW_GRID = 'grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-4';
