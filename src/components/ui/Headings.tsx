import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface PageTitleProps {
    children: ReactNode;
    text?: string;
    center?: boolean;
    /** Bruk fargen til flaten tittelen ligger på, i stedet for marine. */
    inherit?: boolean;
}

/** Den ene h1-en på siden. */
export function PageTitle({ children, text, center, inherit }: PageTitleProps) {
    return (
        <div className={center ? 'text-center' : ''}>
            <h1 className={`text-tittel text-balance ${inherit ? '' : 'text-blekk'}`}>
                {children}
            </h1>
            {text && <p className="mt-3 text-lg text-dempet">{text}</p>}
        </div>
    );
}

const MORE =
    'focus-ring rounded-lg py-2.5 font-bold whitespace-nowrap text-blekk no-underline hover:underline';

interface SectionProps {
    title: string;
    /** Til høyre: en lenke («Alle filmer») eller en knapp som viser flere («Vis alle 8»). */
    more?: { label: string; to: string } | { label: string; onClick: () => void; open: boolean };
    children: ReactNode;
}

/** En seksjon med overskrift og valgfri «alle»-lenke. */
export function Section({ title, more, children }: SectionProps) {
    return (
        <section className="flex flex-col gap-4 lg:gap-5">
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-seksjon text-blekk">{title}</h2>
                {more &&
                    ('to' in more ? (
                        <Link to={more.to} className={MORE}>
                            {more.label}
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={more.onClick}
                            aria-expanded={more.open}
                            aria-label={`${title}: ${more.label}`}
                            className={MORE}
                        >
                            {more.label}
                        </button>
                    ))}
            </div>
            {children}
        </section>
    );
}
