import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Bakteppe, type Utsnitt } from '../../stil/Bakteppe';
import { Flate } from '../shared';
import { GLYFER } from './glyfer';

/** Avslutningen: havna, purpurstoffet på vei om bord, og de 22 tegnene som ble igjen. */

const UTSNITT: Utsnitt[] = [
    { x: 50, y: 45, zoom: 1.05, morke: 0.35 },
    { x: 51, y: 57, zoom: 2.6, morke: 0.3 },
    { x: 50, y: 45, zoom: 1.05, morke: 0.82 },
];

const SETNINGER = [
    ['Ingen pyramider. Ingen keiser.', 'Men havner, ruter og en skrift.'],
    ['Husene av sedertre er borte.', 'Purpuren er slitt ut.'],
    ['De 22 tegnene ble kopiert videre.', 'Du leser etterkommerne deres nå.'],
];

export function FonikerneSlutt({ beat }: VisualProps) {
    const b = Math.min(beat, 2);
    return (
        <div className="absolute inset-0">
            <div
                className="absolute inset-0"
                style={{
                    filter: b === 1 ? 'saturate(0.35)' : 'none',
                    transition: 'filter 5s ease 1s',
                }}
            >
                <Bakteppe
                    bilde="/images/jordbruk-og-sivilisasjoner/fonikerne-hero.webp"
                    utsnitt={UTSNITT[b]}
                />
            </div>
            <Flate>
                {b === 2 && (
                    <svg
                        viewBox="0 0 1000 300"
                        width={1000}
                        height={300}
                        className="absolute left-0 top-0"
                    >
                        {GLYFER.map((d, i) => (
                            <motion.g
                                key={i}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: i * 0.08, duration: 0.5 }}
                            >
                                <path
                                    transform={`translate(${890 - (i % 11) * 82} ${58 + Math.floor(i / 11) * 112}) scale(0.62)`}
                                    d={d}
                                    fill="none"
                                    stroke="#e8b54a"
                                    strokeWidth={11}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </motion.g>
                        ))}
                    </svg>
                )}
                <div
                    key={b}
                    className="absolute inset-x-0 flex flex-col items-center"
                    style={{ bottom: b === 2 ? 70 : 46, gap: 16 }}
                >
                    {SETNINGER[b].map((s, i) => (
                        <motion.div
                            key={s}
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 1.1, duration: 0.8 }}
                            className="font-black"
                            style={{
                                whiteSpace: 'nowrap',
                                fontSize: i ? 48 : 38,
                                padding: '10px 28px',
                                borderRadius: 20,
                                background: i ? '#fffdf6' : 'rgba(11,15,23,0.88)',
                                color: i ? '#3b2417' : '#fdf6e3',
                            }}
                        >
                            {s}
                        </motion.div>
                    ))}
                </div>
            </Flate>
        </div>
    );
}
