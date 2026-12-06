import type { CSSProperties, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Overskriftsbrikken øverst i bildet. Den ytre boksen sentrerer, så framer-motion ikke
 * skriver over forskyvningen (guiden §3c punkt 30).
 */
export function Brikke({
    tekst,
    nokkel,
    mork = false,
}: {
    tekst: string | null;
    nokkel: string;
    mork?: boolean;
}) {
    return (
        <div className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none">
            <AnimatePresence mode="wait">
                {tekst && (
                    <motion.div
                        key={nokkel}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className={`px-6 py-2 rounded-2xl shadow-xl font-display font-bold text-3xl text-center ${
                            mork ? 'bg-slate-900/90 text-white' : 'bg-white/95 text-slate-900'
                        }`}
                        style={{ maxWidth: '86%' }}
                    >
                        {tekst}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/** Et merke i bildet: hvitt kort med stor skrift. */
export function Merke({ tekst, farge = '#0f172a' }: { tekst: string; farge?: string }) {
    return (
        <div
            className="px-4 py-1.5 rounded-xl shadow-lg font-display font-bold text-2xl whitespace-nowrap bg-white/95"
            style={{ color: farge }}
        >
            {tekst}
        </div>
    );
}

/** Et hvitt kort over bildet som glir inn. */
export function Kort({ children, plass }: { children: ReactNode; plass: CSSProperties }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute px-6 py-4 rounded-2xl bg-white/95 shadow-xl"
            style={plass}
        >
            {children}
        </motion.div>
    );
}
