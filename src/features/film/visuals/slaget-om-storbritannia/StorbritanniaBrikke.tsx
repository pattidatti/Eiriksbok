import { AnimatePresence, motion } from 'framer-motion';

/**
 * Overskriftsbrikken øverst i bildet, felles for visualene i Slaget om Storbritannia.
 * Teksten skifter med beaten. Den ligger som DOM over SVG eller 3D.
 */
export function StorbritanniaBrikke({ tekst, mork }: { tekst: string; mork?: boolean }) {
    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={tekst}
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="absolute left-0 right-0 flex justify-center pointer-events-none"
                style={{ top: '5%' }}
            >
                <div
                    className="px-6 py-2.5 rounded-2xl font-black text-3xl shadow-xl text-center"
                    style={{
                        maxWidth: '84%',
                        background: mork ? '#0f172a' : '#ffffff',
                        color: mork ? '#ffffff' : '#0f172a',
                    }}
                >
                    {tekst}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
