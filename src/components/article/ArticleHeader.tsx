import { ArrowLeft, Clapperboard, Pause, Play, Volume2 } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ImageWithFallback } from '../ImageWithFallback';
import { Button } from '../ui/Button';
import { PageTitle } from '../ui/Headings';

interface ArticleHeaderProps {
    title: string;
    category?: string;
    year?: string;
    readTime?: string;
    image?: string;
    /** Lenke til filmen, når artikkelen har en. */
    film?: string | null;
    /** Mangler når maskinen ikke har en norsk stemme. */
    audio?: { isPlaying: boolean; isPaused: boolean; onToggle: () => void };
}

/**
 * Toppen av en artikkel: tittel og valg til venstre, bilde til høyre. Bildet er
 * lavt nok til at teksten begynner på den første skjermen, også på Chromebook.
 */
export function ArticleHeader({
    title,
    category,
    year,
    readTime,
    image,
    film,
    audio,
}: ArticleHeaderProps) {
    const facts = [category, year, readTime].filter(Boolean);
    return (
        <header className="grid items-center gap-x-10 gap-y-5 lg:grid-cols-2">
            <div className="order-2 flex min-w-0 flex-col items-start gap-4 lg:order-none">
                <BackLink />
                <PageTitle>{title}</PageTitle>
                {facts.length > 0 && <p className="text-under text-dempet">{facts.join(' · ')}</p>}
                {(film || audio) && (
                    <div className="flex flex-wrap gap-2.5">
                        {film && (
                            <Button to={film} icon={<Clapperboard className="h-5 w-5" />}>
                                Se som film
                            </Button>
                        )}
                        {audio && (
                            <Button
                                variant="rolig"
                                onClick={audio.onToggle}
                                icon={<AudioIcon {...audio} />}
                            >
                                {!audio.isPlaying ? 'Lytt' : audio.isPaused ? 'Fortsett' : 'Pause'}
                            </Button>
                        )}
                    </div>
                )}
            </div>
            <div className="aspect-video overflow-hidden rounded-flate bg-band">
                <ImageWithFallback
                    src={image}
                    alt=""
                    className="h-full w-full object-cover"
                    seed={title}
                />
            </div>
        </header>
    );
}

function AudioIcon({ isPlaying, isPaused }: { isPlaying: boolean; isPaused: boolean }) {
    const Icon = !isPlaying ? Volume2 : isPaused ? Play : Pause;
    return <Icon className="h-5 w-5" />;
}

/** Vises bare når eleven kom hit fra en annen side i boka, for eksempel en læringssti. */
export function BackLink() {
    const navigate = useNavigate();
    if (useLocation().key === 'default') return null;
    return (
        <button
            type="button"
            onClick={() => navigate(-1)}
            className="focus-ring -my-1 inline-flex min-h-11 items-center gap-2 rounded-lg font-bold text-dempet hover:text-blekk"
        >
            <ArrowLeft className="h-4 w-4" />
            Tilbake
        </button>
    );
}
