import type { ReactNode } from 'react';
import { Image } from '../Image';

interface BandProps {
    title: string;
    text?: string;
    image?: string;
    /** Én eller to Button-er. */
    children: ReactNode;
}

/** Rolig stripe med bilde, tekst og knapper: «Fortsett der du slapp». */
export function Band({ title, text, image, children }: BandProps) {
    return (
        <section
            aria-label={title}
            className="flex flex-wrap items-center gap-x-5 gap-y-4 rounded-flate bg-band p-4 lg:pr-6"
        >
            {image && (
                <Image
                    src={image}
                    alt=""
                    seed={title}
                    className="h-18 w-18 shrink-0 rounded-rad object-cover"
                />
            )}
            <div className="min-w-44 flex-1">
                <h2 className="text-lg leading-snug font-bold tracking-normal text-blekk">
                    {title}
                </h2>
                {text && <p className="text-dempet">{text}</p>}
            </div>
            <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">{children}</div>
        </section>
    );
}
