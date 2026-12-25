import { FileWarning, RefreshCw, SearchX, WifiOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';

interface LearningPathErrorStateProps {
    type: 'network' | 'data' | 'not-found';
    error?: Error;
    onRetry?: () => void;
}

const TEXTS = {
    network: {
        icon: WifiOff,
        title: 'Mistet forbindelsen',
        text: 'Vi får ikke hentet siden. Sjekk nettet, og prøv igjen.',
    },
    'not-found': {
        icon: SearchX,
        title: 'Fant ikke siden',
        text: 'Siden finnes ikke lenger, eller så er lenken feil. Prøv å søke etter den.',
    },
    data: {
        icon: FileWarning,
        title: 'Noe mangler',
        text: 'Siden er ikke hel, så vi kan ikke vise den. Beklager!',
    },
};

export function LearningPathErrorState({ type, error, onRetry }: LearningPathErrorStateProps) {
    const navigate = useNavigate();
    const { icon: Icon, title, text } = TEXTS[type];
    return (
        <div className="mx-auto my-16 flex max-w-lg flex-col items-center gap-3 rounded-flate bg-band p-8 text-center">
            <Icon className="h-10 w-10 text-blekk" />
            <h1 className="text-seksjon text-blekk">{title}</h1>
            <p className="text-lg text-dempet">{text}</p>
            {error && (
                <p className="max-w-full overflow-x-auto text-sm text-dempet">{error.message}</p>
            )}
            <div className="mt-3 flex flex-wrap justify-center gap-2.5">
                {type === 'not-found' ? (
                    <Button to="/sok">Søk i boka</Button>
                ) : (
                    onRetry && (
                        <Button onClick={onRetry} icon={<RefreshCw className="h-4 w-4" />}>
                            Prøv igjen
                        </Button>
                    )
                )}
                <Button variant="lys" onClick={() => navigate(-1)}>
                    Gå tilbake
                </Button>
            </div>
        </div>
    );
}
