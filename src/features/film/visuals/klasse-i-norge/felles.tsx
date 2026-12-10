import { motion } from 'framer-motion';

/** Felles biter for klasse-filmen: merkelappen øverst i bildet og navnelapper. */

export function Brikke({
    tekst,
    mork = false,
    forsinkelse = 0.3,
}: {
    tekst: string;
    mork?: boolean;
    forsinkelse?: number;
}) {
    return (
        <div
            className="absolute inset-x-0 flex justify-center pointer-events-none"
            style={{ top: '5%' }}
        >
            <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: forsinkelse }}
                className={`px-5 py-2 rounded-2xl shadow-xl font-display font-bold text-4xl text-center ${
                    mork ? 'bg-slate-900/90 text-white' : 'bg-white/95 text-slate-900'
                }`}
                style={{ maxWidth: '88%' }}
            >
                {tekst}
            </motion.div>
        </div>
    );
}

/** Navnelapp nede i bildet, sentrert på `x` (prosent av bredden). */
export function Lapp({
    x,
    tekst,
    farge,
    bunn = 6,
    forsinkelse = 0.2,
}: {
    x: number;
    tekst: string;
    farge: string;
    bunn?: number;
    forsinkelse?: number;
}) {
    return (
        <div
            className="absolute flex justify-center pointer-events-none"
            style={{ left: `${x - 20}%`, width: '40%', bottom: `${bunn}%` }}
        >
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: forsinkelse }}
                className="rounded-2xl bg-white shadow-xl px-5 py-2 font-display font-black text-3xl text-slate-900 text-center"
                style={{ borderBottom: `7px solid ${farge}` }}
            >
                {tekst}
            </motion.div>
        </div>
    );
}
