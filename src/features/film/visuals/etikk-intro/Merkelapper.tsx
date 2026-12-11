import { AnimatePresence, motion } from 'framer-motion';
import { TONE, type Merke } from './felles';

/** Merkelapper øverst i bildet over en 3D-scene. Én eller to linjer per beat. */
export function Merkelapper({ merker, topp = '6%' }: { merker: Merke[]; topp?: string }) {
    return (
        <div
            className="absolute left-0 right-0 flex flex-col items-center gap-3 pointer-events-none"
            style={{ top: topp }}
        >
            <AnimatePresence mode="popLayout">
                {merker.map((m, i) => (
                    <motion.div
                        key={m.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: i * 0.5, duration: 0.5 }}
                        className={`px-5 py-2 rounded-2xl font-display font-bold text-3xl shadow-xl text-center ${TONE[m.tone ?? 'lys']}`}
                        style={{ maxWidth: '86%' }}
                    >
                        {m.tekst}
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
