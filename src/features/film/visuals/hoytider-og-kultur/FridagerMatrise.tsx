import { AnimatePresence, motion } from 'framer-motion';
import { Flame, UtensilsCrossed, Users } from 'lucide-react';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Fire høytider side om side, med to rader: lys i den mørke tiden, og mat og samvær.
 * Artikkelen sier at jul, hanukka og divali har lys, og at alle fire har mat og samvær.
 * Den sier ingenting om lys i id, så den ruta står tom (ikke et kryss).
 */

const FESTER = [
    { navn: 'Jul', hvem: 'kristne', farge: FARGE.kristen, lys: true },
    { navn: 'Hanukka', hvem: 'jøder', farge: FARGE.jodisk, lys: true },
    { navn: 'Divali', hvem: 'hinduer og flere', farge: FARGE.hindu, lys: true },
    { navn: 'Id', hvem: 'muslimer', farge: FARGE.islam, lys: false },
];

const KOL_X = 300;
const KOL_B = 165;

function Rute({
    vis,
    children,
    forsinkelse,
}: {
    vis: boolean;
    children: React.ReactNode;
    forsinkelse: number;
}) {
    return (
        <AnimatePresence>
            {vis && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: forsinkelse, type: 'spring', stiffness: 220, damping: 18 }}
                    className="absolute inset-0 flex items-center justify-center"
                >
                    {children}
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export function FridagerMatrise({ beat }: VisualProps) {
    const rader = [
        { tekst: 'Lys i den mørke tiden', ikon: <Flame size={30} />, fra: 1 },
        { tekst: 'God mat og samvær', ikon: <UtensilsCrossed size={30} />, fra: 2 },
    ];
    const overskrift = ['Fire høytider', 'Lys i mørket', 'Mat og samvær', 'Vi kjenner oss igjen'][
        Math.min(beat, 3)
    ];
    return (
        <div className="absolute inset-0" style={{ background: '#1e293b' }}>
            <Flate>
                {FESTER.map((f, i) => (
                    <motion.div
                        key={f.navn}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.25 }}
                        className="absolute rounded-2xl text-center text-white"
                        style={{
                            left: KOL_X + i * (KOL_B + 10),
                            top: 110,
                            width: KOL_B,
                            padding: '10px 4px',
                            background: f.farge,
                        }}
                    >
                        <div className="text-3xl font-black">{f.navn}</div>
                        <div className="text-lg font-bold opacity-90">{f.hvem}</div>
                    </motion.div>
                ))}
                {rader.map((r, ri) => (
                    <div key={r.tekst}>
                        <motion.div
                            className="absolute flex items-center gap-3 text-2xl font-black"
                            style={{ left: 30, top: 238 + ri * 120, width: 260, height: 100 }}
                            animate={{ color: beat >= r.fra ? '#ffffff' : '#64748b' }}
                        >
                            {r.ikon}
                            <span>{r.tekst}</span>
                        </motion.div>
                        {FESTER.map((f, i) => {
                            const fylt = beat >= r.fra && (ri === 1 || f.lys);
                            return (
                                <div
                                    key={f.navn}
                                    className="absolute rounded-2xl"
                                    style={{
                                        left: KOL_X + i * (KOL_B + 10),
                                        top: 230 + ri * 120,
                                        width: KOL_B,
                                        height: 108,
                                        background: '#334155',
                                    }}
                                >
                                    <Rute vis={fylt} forsinkelse={i * 0.35}>
                                        {ri === 0 ? (
                                            <Flame size={60} color="#fbbf24" fill="#f59e0b" />
                                        ) : (
                                            <div className="flex gap-2 items-center">
                                                <UtensilsCrossed size={46} color="#e2e8f0" />
                                                <Users size={46} color="#e2e8f0" />
                                            </div>
                                        )}
                                    </Rute>
                                </div>
                            );
                        })}
                    </div>
                ))}
                <AnimatePresence>
                    {beat >= 3 && (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="absolute rounded-2xl bg-white shadow-2xl px-6 py-4 text-center"
                            style={{ left: 200, top: 476, width: 600 }}
                        >
                            <div className="text-3xl font-black text-slate-900">
                                Ulik tro, mye av det samme
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Flate>
            <Brikke tekst={overskrift} tone="mork" nokkel={`matrise-${beat}`} />
        </div>
    );
}
