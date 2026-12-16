import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/** Overskriftsbrikke øverst i midten. Sentrert med en ytre boks (guiden §3c punkt 30). */
export function Brikke({ tekst, mork = false }: { tekst: string; mork?: boolean }) {
    return (
        <div
            className="absolute inset-x-0 flex justify-center pointer-events-none"
            style={{ top: 18, zIndex: 5 }}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45 }}
                    className="px-6 py-2 rounded-2xl shadow-xl font-black"
                    style={{
                        fontSize: 30,
                        background: mork ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.95)',
                        color: mork ? '#ffffff' : '#0f172a',
                        fontFamily: 'Outfit, Inter, system-ui, sans-serif',
                    }}
                >
                    {tekst}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

/** Et DOM-kort over 3D-scenen, plassert i prosent av bildet. */
export function Kort({
    venstre,
    topp,
    children,
    bredde = 360,
    forsinkelse = 0.3,
    bakgrunn = 'rgba(255,255,255,0.96)',
    farge = '#0f172a',
}: {
    venstre: string;
    topp: string;
    children: ReactNode;
    bredde?: number;
    forsinkelse?: number;
    bakgrunn?: string;
    farge?: string;
}) {
    return (
        <div
            className="absolute pointer-events-none"
            style={{ left: venstre, top: topp, width: bredde, zIndex: 4 }}
        >
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: forsinkelse }}
                className="rounded-2xl shadow-xl px-5 py-3"
                style={{ background: bakgrunn, color: farge }}
            >
                {children}
            </motion.div>
        </div>
    );
}
