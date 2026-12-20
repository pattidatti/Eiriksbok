import { AnimatePresence, motion } from 'framer-motion';

/**
 * Overskriften øverst i midten. Den ytre boksen sentrerer, så framer-motion ikke skriver
 * over forskyvningen (guiden §3c punkt 30).
 */
export function RockOverskrift({ tekst, mork = false }: { tekst: string | null; mork?: boolean }) {
    return (
        <div
            className="absolute inset-x-0 flex justify-center pointer-events-none"
            style={{ top: '4%' }}
        >
            <AnimatePresence mode="wait">
                {tekst && (
                    <motion.div
                        key={tekst}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="px-6 py-2 rounded-2xl shadow-xl font-display font-black text-3xl text-center"
                        style={{
                            maxWidth: '86%',
                            background: mork ? 'rgba(15,23,42,0.9)' : 'rgba(255,255,255,0.96)',
                            color: mork ? '#fef3c7' : '#0f172a',
                        }}
                    >
                        {tekst}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/** Et kort med farget kant, brukt som merkelapp over 3D og kart. */
export function RockKort({
    tittel,
    tekst,
    farge,
    stor = false,
}: {
    tittel: string;
    tekst?: string;
    farge: string;
    stor?: boolean;
}) {
    return (
        <div
            className="px-5 py-2.5 rounded-2xl shadow-xl text-center"
            style={{ background: '#ffffff', border: `4px solid ${farge}`, maxWidth: 520 }}
        >
            <div
                className={`font-display font-black ${stor ? 'text-4xl' : 'text-2xl'}`}
                style={{ color: farge === '#ffffff' ? '#0f172a' : farge }}
            >
                {tittel}
            </div>
            {tekst && (
                <div className="text-xl font-semibold mt-0.5" style={{ color: '#334155' }}>
                    {tekst}
                </div>
            )}
        </div>
    );
}
