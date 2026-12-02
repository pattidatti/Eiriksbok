import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Bloody Sunday. Beat 0: 14 figurer, én per drept. Beat 1: de 14 får farge, og et kort sier
 * hva den britiske statsministeren sa i 2010. Beat 2: de 14 samles til venstre som et minne,
 * og en tett, utellbar sky av små prikker strømmer mot IRA til høyre (tusenvis, ikke et tall).
 */

const PERSON =
    'M12 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm-4 8h8a2 2 0 0 1 2 2v5h-2.5v7h-7v-7H6v-5a2 2 0 0 1 2-2Z';

// Fast frø, så skyen ser lik ut hver gang.
function lagSky(antall: number) {
    let s = 1972;
    const tilfeldig = () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
    return Array.from({ length: antall }, () => {
        const vinkel = tilfeldig() * Math.PI * 2;
        const radius = Math.sqrt(tilfeldig()) * 190;
        return {
            fraX: 640 + tilfeldig() * 300,
            fraY: 250 + tilfeldig() * 460,
            tilX: 1240 + Math.cos(vinkel) * radius * 0.9,
            tilY: 500 + Math.sin(vinkel) * radius,
            forsinkelse: tilfeldig() * 1.2,
        };
    });
}

const TITLER = [
    'Derry: 14 drept, alle ubevæpnet',
    'Cameron, 2010: drapene var ulovlige',
    'Rett etter: tusenvis meldte seg inn i IRA',
];

export function BelfastSondag({ beat }: VisualProps) {
    const sky = useMemo(() => lagSky(420), []);
    const minne = beat >= 2;
    const farge = beat === 0 ? '#475569' : '#0d9488';
    const tittel = TITLER[Math.min(beat, TITLER.length - 1)];

    // De 14 figurene: i et rutenett midt i bildet, eller samlet til venstre som et minne.
    const figurer = Array.from({ length: 14 }, (_, i) => {
        if (!minne) {
            const kol = i % 7;
            const rad = Math.floor(i / 7);
            return { x: 380 + kol * 140, y: 330 + rad * 220, s: 5 };
        }
        const kol = i % 2;
        const rad = Math.floor(i / 2);
        return { x: 150 + kol * 110, y: 200 + rad * 88, s: 3.4 };
    });

    return (
        <div className="absolute inset-0" style={{ backgroundColor: '#f1f5f9' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <text
                    x={800}
                    y={110}
                    textAnchor="middle"
                    fontSize={52}
                    fontWeight={800}
                    fill="#0f172a"
                    key={tittel}
                >
                    {tittel}
                </text>

                {figurer.map((f, i) => (
                    <motion.g
                        key={i}
                        initial={false}
                        animate={{ x: f.x, y: f.y, scale: f.s }}
                        transition={{ type: 'spring', stiffness: 70, damping: 18 }}
                    >
                        <path d={PERSON} transform="translate(-12 -12)" fill={farge} />
                    </motion.g>
                ))}

                {minne && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <rect x={95} y={810} width={280} height={56} rx={14} fill="#ffffff" />
                        <text
                            x={235}
                            y={848}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={700}
                            fill="#0f766e"
                        >
                            14 drept
                        </text>
                    </motion.g>
                )}

                {minne &&
                    sky.map((p, i) => (
                        <motion.circle
                            key={i}
                            r={7}
                            cx={0}
                            cy={0}
                            fill="#b45309"
                            initial={{ x: p.fraX, y: p.fraY, opacity: 0 }}
                            animate={{ x: p.tilX, y: p.tilY, opacity: 0.75 }}
                            transition={{
                                duration: 1.6,
                                delay: 0.4 + p.forsinkelse,
                                ease: 'easeOut',
                            }}
                        />
                    ))}

                {minne && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.6 }}
                    >
                        <rect x={1030} y={770} width={420} height={70} rx={16} fill="#ffffff" />
                        <text
                            x={1240}
                            y={817}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={800}
                            fill="#7c2d12"
                        >
                            Tusenvis til IRA
                        </text>
                    </motion.g>
                )}
            </svg>
        </div>
    );
}
