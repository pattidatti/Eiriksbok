import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';

/** To hærer gjennom to vintre. Hvert felt er hundre soldater, og de røde døde. */

const OVERSKRIFT = [
    'To hærer, to vintre',
    'Første vinter',
    'Britene rydder opp',
    'Franskmennene gjør ikke det samme',
];

const FELT = [
    { x: 330, y: 215, dode: 23, fra: 1, farge: '#dbe4ef' },
    { x: 330, y: 555, dode: 12, fra: 1, farge: '#dbe4ef' },
    { x: 980, y: 215, dode: 2, fra: 2, farge: '#dbe4ef' },
    { x: 980, y: 555, dode: 20, fra: 3, farge: '#dbe4ef' },
];

const KOL = 20;
const SOLDAT = 'M12 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm-5 9h10a3 3 0 0 1 3 3v12h-4v10H8V26H4V14a3 3 0 0 1 3-3Z';

export function KrimVintre({ beat, playing }: VisualProps) {
    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: 'linear-gradient(#26364f, #4b6383)' }}
        >
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                {['Første vinter', 'Andre vinter'].map((t, i) => (
                    <text key={t} x={605 + i * 650} y={196} textAnchor="middle" fontSize={40} fontWeight={800} fill="#f8fafc">
                        {t}
                    </text>
                ))}
                {[
                    ['Britene', '#fca5a5', 350],
                    ['Franskmennene', '#93c5fd', 690],
                ].map(([t, f, y]) => (
                    <text key={t} x={312} y={y} textAnchor="end" fontSize={36} fontWeight={800} fill={f as string}>
                        {t}
                    </text>
                ))}
                {FELT.map((f, n) => {
                    const vist = beat >= f.fra;
                    const aktiv = beat === 0 || beat === f.fra;
                    return (
                        <motion.g key={n} initial={false} animate={{ opacity: aktiv ? 1 : 0.65 }}>
                            <rect x={f.x} y={f.y} width={560} height={300} rx={18} fill="#0f1c30" />
                            {Array.from({ length: 100 }, (_, i) => {
                                const x = f.x + 18 + (i % KOL) * 26.4;
                                const y = f.y + 14 + Math.floor(i / KOL) * 41;
                                const dod = vist && i < f.dode;
                                return (
                                    <motion.path
                                        key={i}
                                        d={SOLDAT}
                                        transform={`translate(${x} ${y})`}
                                        initial={false}
                                        animate={{ fill: dod ? '#ef4444' : f.farge, opacity: dod || !vist ? 1 : 0.5 }}
                                        transition={{ duration: 0.3, delay: playing && dod && beat === f.fra ? 0.6 + i * 0.05 : 0 }}
                                    />
                                );
                            })}
                            {vist && (
                                <text x={f.x + 280} y={f.y + 278} textAnchor="middle" fontSize={42} fontWeight={800} fill="#ffffff">
                                    rundt {f.dode} av 100 døde
                                </text>
                            )}
                        </motion.g>
                    );
                })}
            </svg>
            <Overskrift tekst={OVERSKRIFT[beat] ?? ''} />
        </div>
    );
}
