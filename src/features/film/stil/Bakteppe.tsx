import { motion } from 'framer-motion';

/** Hvor i bildet vi ser: midtpunkt i prosent og forstørrelse. */
export interface Utsnitt {
    x: number;
    y: number;
    zoom: number;
    /** Hvor mørkt bildet dempes (0-1), så grafikken foran kan leses. */
    morke: number;
}

/**
 * Artikkelbildet som scene: glir sakte mot utsnittet for beaten. Bare CSS-transform og
 * opacity, så det koster nesten ingenting på en Chromebook.
 */
export function Bakteppe({ bilde, utsnitt }: { bilde: string; utsnitt: Utsnitt }) {
    const { x, y, zoom, morke } = utsnitt;
    // Forskyvningen holdes innenfor bildet, så det aldri blir en tom kant.
    const rom = (zoom - 1) * 50;
    const flytt = (p: number) => `${Math.max(-rom, Math.min(rom, (50 - p) * zoom))}%`;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#0b0f17' }}>
            <motion.img
                src={bilde}
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                initial={{ scale: zoom * 1.06, x: flytt(x), y: flytt(y) }}
                animate={{ scale: zoom, x: flytt(x), y: flytt(y) }}
                transition={{ duration: 7, ease: [0.22, 0.6, 0.2, 1] }}
            />
            <motion.div
                className="absolute inset-0"
                style={{ background: '#0b0f17' }}
                initial={{ opacity: morke }}
                animate={{ opacity: morke }}
                transition={{ duration: 1.2 }}
            />
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(5,8,14,0.7) 100%)',
                }}
            />
        </div>
    );
}
