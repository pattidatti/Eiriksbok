import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface PageTitleProps {
    children: ReactNode;
    text?: string;
    center?: boolean;
}

/** Den ene h1-en på siden. */
export function PageTitle({ children, text, center }: PageTitleProps) {
    return (
        <div className={center ? 'text-center' : ''}>
            <h1 className="text-tittel text-balance text-blekk">{children}</h1>
            {text && <p className="mt-3 text-lg text-dempet">{text}</p>}
        </div>
    );
}

interface SectionProps {
    title: string;
    /** Lenken til høyre: «Alle filmer». */
    more?: { to: string; label: string };
    children: ReactNode;
}

/** En seksjon med overskrift og valgfri «alle»-lenke. */
export function Section({ title, more, children }: SectionProps) {
    return (
        <section className="flex flex-col gap-4 lg:gap-5">
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-seksjon text-blekk">{title}</h2>
                {more && (
                    <Link
                        to={more.to}
                        className="focus-ring rounded-lg py-2.5 font-bold whitespace-nowrap text-blekk no-underline hover:underline"
                    >
                        {more.label}
                    </Link>
                )}
            </div>
            {children}
        </section>
    );
}
