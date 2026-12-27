import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, Clapperboard, Pause, Play, Volume2 } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Breadcrumbs } from '../Breadcrumbs';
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
 * Toppen av en artikkel: bilde i full bredde, og tittelen på et hvitt slør som toner
 * ut over nedre venstre hjørne. Brødsmulene ligger på sløret, så bildet kan gå helt
 * opp til toppmenyen (tema.css skjuler de vanlige når `data-hero` er på siden).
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
        <header data-hero className="relative -mt-4 mx-[calc(50%-50vw)]">
            <HeroImage image={image} seed={title} />
            <div className="relative -mt-4 lg:-mt-32">
                <div aria-hidden className="hero-slor" />
                <div className="relative mx-auto flex max-w-side flex-col items-start gap-3 px-4 pt-5 sm:px-6 lg:pt-6">
                    <div>
                        <Breadcrumbs />
                        <BackLink />
                    </div>
                    <PageTitle>{title}</PageTitle>
                    {facts.length > 0 && (
                        <p className="text-under text-dempet">{facts.join(' · ')}</p>
                    )}
                    {(film || audio) && (
                        <div className="mt-1 flex flex-wrap gap-2.5">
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
                                    {!audio.isPlaying
                                        ? 'Lytt'
                                        : audio.isPaused
                                          ? 'Fortsett'
                                          : 'Pause'}
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

/** Hvor mye raskere enn siden bildet glir. 0 slår effekten av. */
const GLID = 0.6;

/**
 * Bildet starter litt over midten. Når eleven ruller, glir det oppover inne i
 * rammen, så den nedre delen kommer til syne. Det stopper ved bildets nedre kant.
 */
function HeroImage({ image, seed }: { image?: string; seed: string }) {
    const layer = useRef<HTMLDivElement>(null);
    const still = useReducedMotion();
    const { scrollY } = useScroll();
    const y = useTransform(scrollY, (scrolled) => {
        const frame = layer.current;
        const picture = frame?.firstElementChild as HTMLElement | null | undefined;
        if (still || !frame || !picture) return 0;
        // 0.7 er det som ligger under utsnittet, siden bildet starter på 30 %.
        const below = (picture.offsetHeight - frame.offsetHeight) * 0.7;
        return -Math.max(0, Math.min(scrolled * GLID, below));
    });

    return (
        <div className="relative h-[clamp(13rem,40vh,30rem)] lg:h-[clamp(14rem,55vh,30rem)] overflow-hidden bg-band">
            <motion.div ref={layer} style={{ y }} className="absolute inset-0">
                <ImageWithFallback
                    src={image}
                    alt=""
                    className="absolute top-[30%] left-0 h-auto min-h-full w-full -translate-y-[30%] object-cover"
                    seed={seed}
                />
            </motion.div>
            {/* Toner bildet ned i siden, så det ikke slutter i en skarp strek. */}
            <div className="absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-side to-transparent lg:h-28" />
        </div>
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
