import type { ReactNode } from 'react';
import { Image } from '../Image';

interface SplitBannerProps {
    /** Navnet på feltet for skjermleser. Trengs ikke når feltet inneholder sidens h1. */
    label?: string;
    image?: string;
    /** Bare når bildet sier noe teksten ikke gjør. */
    alt?: string;
    /** Farge på tekstfeltet, for eksempel `bg-blekk text-white`. */
    tone?: string;
    /** `lav` til fagbanneret, `vanlig` til «Fortsett», `hoy` til et stort bilde å se på. */
    height?: 'lav' | 'vanlig' | 'hoy';
    imageFirst?: boolean;
    children: ReactNode;
}

const HEIGHTS = {
    lav: 'h-28 lg:h-37.5',
    vanlig: 'h-40 lg:h-auto lg:min-h-55',
    hoy: 'h-52 lg:h-auto lg:min-h-95',
};

/** Stort felt delt i to: farge med tekst på den ene siden, bilde på den andre. */
export function SplitBanner({
    label,
    image,
    alt = '',
    tone = 'bg-blekk text-white',
    height = 'vanlig',
    imageFirst,
    children,
}: SplitBannerProps) {
    // På telefon ligger fagbildet over tittelen, som i en vanlig forside.
    const imageOnTop = imageFirst || height === 'lav';
    const Tag = label ? 'section' : 'div';
    return (
        <Tag
            aria-label={label}
            className={`grid overflow-hidden rounded-flate ${tone} ${
                imageFirst ? 'lg:grid-cols-[7fr_5fr]' : 'lg:grid-cols-2'
            }`}
        >
            <div
                className={`flex min-w-0 flex-col items-start justify-center gap-1.5 px-5 py-6 lg:px-9 lg:py-8 ${
                    imageFirst ? 'order-2' : imageOnTop ? 'order-2 lg:order-none' : ''
                }`}
            >
                {children}
            </div>
            {/* Bildet ligger oppå rammen, så et høyt bilde aldri strekker feltet. */}
            <div className={`relative ${HEIGHTS[height]}`}>
                <div className="absolute inset-0">
                    <Image
                        src={image}
                        alt={alt}
                        seed={label}
                        priority
                        className="h-full w-full object-cover"
                    />
                </div>
            </div>
        </Tag>
    );
}
