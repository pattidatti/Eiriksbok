import type { ReactNode } from 'react';
import { findPractice } from '../../data/practice';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Breadcrumbs } from '../Breadcrumbs';
import { Image } from '../Image';
import { PageTitle } from './Headings';

interface ToolHeaderProps {
    title: string;
    text?: string;
    image?: string;
    /** Under teksten, for eksempel tall eller en knapp. */
    children?: ReactNode;
}

/** Toppen av et øvingsverktøy. Lav, så valgene er synlige på en Chromebook. */
export function ToolHeader({ title, text, image, children }: ToolHeaderProps) {
    return (
        <header className="flex flex-col overflow-hidden rounded-flate bg-band sm:flex-row sm:items-stretch sm:justify-between">
            <div className="order-2 flex min-w-0 flex-1 flex-col justify-center gap-4 px-5 py-5 sm:order-none lg:px-9 lg:py-6">
                <PageTitle text={text}>{title}</PageTitle>
                {children}
            </div>
            {image && (
                <div className="relative aspect-2/1 shrink-0 sm:aspect-auto sm:min-h-44 sm:w-64 lg:w-78">
                    <Image
                        src={image}
                        alt=""
                        seed={title}
                        priority
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                </div>
            )}
        </header>
    );
}

interface ToolPageProps {
    /** Adressen verktøyet har i src/data/practice.ts. Navn, tekst og bilde hentes derfra. */
    to: string;
    /** Lengre forklaring enn den korte linja på Øving-siden. */
    text?: string;
    /** Under teksten i toppen. */
    header?: ReactNode;
    /** For spill som ligger i FULL_WIDTH_PATHS: startsiden får sidebredde og brødsmuler likevel. */
    fullWidth?: boolean;
    children: ReactNode;
}

/** Startsiden til et øvingsverktøy: felles topp og luft mellom delene. */
export function ToolPage({ to, text, header, fullWidth, children }: ToolPageProps) {
    const item = findPractice(to);
    const title = item?.title ?? 'Øving';
    // Tittelen i fanen skal ikke ha myk bindestrek.
    usePageTitle(title.replace(/\u00ad/g, ''));

    const page = (
        <div className="flex flex-col gap-8 pt-4 pb-18 lg:pt-6">
            <ToolHeader title={title} text={text ?? item?.text} image={item?.image}>
                {header}
            </ToolHeader>
            {children}
        </div>
    );

    if (!fullWidth) return page;
    return (
        <div className="mx-auto max-w-side px-4 pt-4 sm:px-6">
            <Breadcrumbs />
            {page}
        </div>
    );
}
