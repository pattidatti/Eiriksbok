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

interface PictureLineProps {
    to: string;
    title: string;
    /** Kort tekst helt til høyre: «12 steg». */
    info?: string;
    image?: string;
}

/** Linje i en liste: bilde i 16:9, tittel og litt info til høyre. Uten bakgrunn. */
export function PictureLine({ to, title, info, image }: PictureLineProps) {
    return (
        <Link
            to={to}
            className="focus-ring group flex min-h-17 min-w-0 items-center gap-4 rounded-rad py-1.75 text-blekk no-underline"
        >
            <Image
                src={image}
                alt=""
                seed={title}
                className="h-13.5 w-24 shrink-0 rounded-mini object-cover"
            />
            <span className="min-w-0 flex-1 text-kort group-hover:underline">{title}</span>
            {info && <span className="shrink-0 text-under text-dempet">{info}</span>}
        </Link>
    );
}
