import { Monitor } from 'lucide-react';
import type { ReactNode } from 'react';
import { BackLink } from '../article/ArticleHeader';
import { Button } from '../ui/Button';
import { PageTitle } from '../ui/Headings';
import { SplitBanner } from '../ui/SplitBanner';

interface PathHeaderProps {
    title: string;
    description?: ReactNode;
    image?: string;
    /** Korte fakta under teksten: «12 steg», «ca. 2,5 timer». */
    facts: (string | false | null | undefined)[];
    /** Adressen til lysbildene læreren kan vise på storskjerm. */
    slides?: string | null;
    /** Fremdrift og startknapp, i stiene som husker hvor eleven er. */
    children?: ReactNode;
    /** Mindre knapper ved siden av «Lysbilder». */
    actions?: ReactNode;
}

/** Toppen av en læringssti. Lik for alle stier, uansett hvilken motor de bruker. */
export function PathHeader({
    title,
    description,
    image,
    facts,
    slides,
    children,
    actions,
}: PathHeaderProps) {
    return (
        <header className="flex flex-col gap-2">
            <BackLink />
            <SplitBanner image={image} height="hoy">
                <PageTitle inherit>{title}</PageTitle>
                {description && <p className="mt-1.5 text-lg text-white/85">{description}</p>}
                <p className="mt-1 text-under text-white/75">{facts.filter(Boolean).join(' · ')}</p>
                {children}
                {(slides || actions) && (
                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                        {actions}
                        {slides && (
                            <Button
                                to={slides}
                                size="liten"
                                className="border-2 border-white/40 bg-transparent! text-white! hover:border-white"
                                icon={<Monitor className="h-4 w-4" />}
                            >
                                Lysbilder
                            </Button>
                        )}
                    </div>
                )}
            </SplitBanner>
        </header>
    );
}
