import { Link } from 'react-router-dom';
import { Image } from '../Image';

interface PictureCardProps {
    to: string;
    title: string;
    subtitle?: string;
    image?: string;
    /** Lite merke nede til høyre på bildet, for eksempel spilletid. */
    badge?: string;
    /** Fakta på egen linje under teksten: «1916 · Vanskelig». */
    meta?: string;
    /** Vis hele underteksten, også når den er lang. */
    fullText?: boolean;
    /** Tittelnivået. h3 passer under en SectionHeading. */
    as?: 'h2' | 'h3';
}

/** Bildekortet: et bilde i 16:9 med tittel og én linje under. */
export function PictureCard({
    to,
    title,
    subtitle,
    image,
    badge,
    meta,
    fullText,
    as: Title = 'h3',
}: PictureCardProps) {
    return (
        <Link
            to={to}
            className="focus-ring group flex min-w-0 flex-col gap-3 rounded-bilde text-blekk no-underline"
        >
            <span className="relative block aspect-video overflow-hidden rounded-bilde bg-band">
                <Image
                    src={image}
                    alt=""
                    seed={title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {badge && (
                    <span className="absolute right-2.5 bottom-2.5 rounded-lg bg-blekk px-2 py-0.5 text-sm font-semibold text-white">
                        {badge}
                    </span>
                )}
            </span>
            <span className="block min-w-0">
                <Title className="line-clamp-3 text-kort tracking-normal break-words hyphens-auto group-hover:underline">
                    {title}
                </Title>
                {subtitle && (
                    <span
                        className={`text-under text-dempet ${fullText ? 'block' : 'line-clamp-3'}`}
                    >
                        {subtitle}
                    </span>
                )}
                {meta && <span className="mt-1 block text-sm font-bold text-dempet">{meta}</span>}
            </span>
        </Link>
    );
}

/** Rutenettet kortene står i: fire i bredden, to på telefon. */
export const PICTURE_GRID = 'grid grid-cols-2 gap-x-3 gap-y-6 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-8';

/** Samme kort ved siden av en sidemeny: tre i bredden. */
export const PICTURE_GRID_3 =
    'grid grid-cols-2 gap-x-3 gap-y-6 lg:grid-cols-3 lg:gap-x-5 lg:gap-y-7';
