import { motion } from 'framer-motion';

/** Merkelappen øverst i bildet i Paulus-filmens 3D-scener. */
export function Brikke({
    tekst,
    farge,
    forsinkelse = 0.4,
}: {
    tekst: string;
    farge?: 'mork' | 'gull' | 'lys';
    forsinkelse?: number;
}) {
    const stil =
        farge === 'mork'
            ? 'bg-slate-900/90 text-white'
            : farge === 'gull'
              ? 'bg-amber-300 text-slate-900'
              : 'bg-white/95 text-slate-900';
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
                className={`px-5 py-2 rounded-2xl shadow-xl font-display font-bold text-4xl text-center ${stil}`}
                style={{ maxWidth: '88%' }}
            >
                {tekst}
            </motion.div>
        </div>
    );
}
