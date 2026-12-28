import { ArrowRight } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface RoundResultProps {
    stars: number;
    text: string;
    onAgain: () => void;
    onNextLevel?: () => void;
}

/** Stjernene etter en runde. */
export function RoundResult({ stars, text, onAgain, onNextLevel }: RoundResultProps) {
    const up = stars >= 2 ? onNextLevel : undefined;
    return (
        <div className="flex flex-col items-center gap-4 rounded-flate bg-band px-6 py-10 text-center">
            <p className="text-5xl text-aksent" aria-label={`${stars} av 3 stjerner`}>
                {'★'.repeat(stars) + '☆'.repeat(3 - stars)}
            </p>
            <h2 className="text-seksjon text-blekk">{text}</h2>
            <div className="flex flex-wrap justify-center gap-3">
                {up && (
                    <Button onClick={up} icon={<ArrowRight className="size-5" />}>
                        Neste nivå
                    </Button>
                )}
                <Button variant={up ? 'lys' : 'mork'} onClick={onAgain}>
                    Ny runde
                </Button>
            </div>
        </div>
    );
}
