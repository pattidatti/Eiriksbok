import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

const TONES = {
    marine: 'bg-blekk text-white',
    himmel: 'bg-himmel text-blekk',
    korall: 'bg-korall text-blekk',
    gul: 'bg-gul text-blekk',
};

interface DoorProps {
    to: string;
    title: string;
    text: string;
    tone: keyof typeof TONES;
    /** Bilde i 640×420, eller en egen tegning i `art`. */
    image?: string;
    art?: ReactNode;
}

/** Stor inngang til en hel del av boka. Brukes fire i bredden på forsiden. */
export function Door({ to, title, text, tone, image, art }: DoorProps) {
    return (
        <Link
            to={to}
            className={`pressable focus-ring group flex flex-col overflow-hidden rounded-flate no-underline ${TONES[tone]}`}
        >
            <span className="block h-26 overflow-hidden sm:h-36 lg:h-47">
                {image ? (
                    <img
                        src={image}
                        alt=""
                        width={640}
                        height={420}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    art
                )}
            </span>
            <span className="flex flex-col gap-1 p-3.5 sm:px-6 sm:pt-5 sm:pb-6">
                <span className="text-dor">{title}</span>
                <span className="text-under sm:text-base">{text}</span>
            </span>
        </Link>
    );
}
