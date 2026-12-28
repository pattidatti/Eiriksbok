import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Image } from '../Image';

interface CoverCardProps {
    to: string;
    title: string;
    text: string;
    /** Omslaget i 16:9. Navnet står i bildet, så tittelen under er bare for skjermleser. */
    image: string;
    action: string;
    /** Hvor langt eleven er kommet. */
    status?: ReactNode;
}

/** Stort spillomslag med en mørk list under. To ved siden av hverandre øverst på Spill-siden. */
export function CoverCard({ to, title, text, image, action, status }: CoverCardProps) {
    return (
        <Link
            to={to}
            className="focus-ring group flex min-w-0 flex-col overflow-hidden rounded-flate bg-blekk text-white no-underline"
        >
            <span className="block aspect-video overflow-hidden">
                <Image
                    src={image}
                    alt=""
                    seed={title}
                    priority
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
            </span>
            <span className="flex flex-1 flex-col items-start gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-6">
                <span className="min-w-0">
                    <h2 className="sr-only">{title}</h2>
                    <span className="block text-base leading-snug text-white">{text}</span>
                    {status && (
                        <span className="mt-1 block text-under font-bold text-gul">{status}</span>
                    )}
                </span>
                <span className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-gul px-5 font-bold text-blekk">
                    {action}
                    <ArrowRight
                        size={20}
                        aria-hidden
                        className="transition-transform group-hover:translate-x-1"
                    />
                </span>
            </span>
        </Link>
    );
}
