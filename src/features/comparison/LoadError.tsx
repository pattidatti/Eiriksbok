import { Button } from '../../components/ui/Button';
import { PageTitle } from '../../components/ui/Headings';

/** Vises når innholdet til sammenligningen ikke lar seg hente. */
export function LoadError({ onRetry }: { onRetry: () => void }) {
    return (
        <div className="flex flex-col items-center gap-6 py-16">
            <PageTitle center text="Sjekk at du er på nett, og prøv igjen.">
                Vi fikk ikke hentet siden
            </PageTitle>
            <Button onClick={onRetry}>Prøv igjen</Button>
        </div>
    );
}
