import { AnimatePresence, motion } from 'framer-motion';

/** Scenens overskrift: kremhvit serif med en gullstrek. Lik i alle filmer. */
export function Overskrift({ tekst }: { tekst: string }) {
    return (
        <div
            className="absolute inset-x-0 top-0 flex justify-center pointer-events-none"
            style={{
                height: 130,
                paddingTop: 22,
                background: 'linear-gradient(rgba(8,12,22,0.6), transparent)',
            }}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-2"
                >
                    <span
                        className="text-4xl font-bold"
                        style={{
                            color: '#fdf6e3',
                            fontFamily: 'Georgia, "Times New Roman", serif',
                            textShadow: '0 2px 14px rgba(0,0,0,0.75)',
                        }}
                    >
                        {tekst}
                    </span>
                    <motion.span
                        className="block rounded-full"
                        style={{ height: 4, background: '#e8b54a' }}
                        initial={{ width: 0 }}
                        animate={{ width: 90 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    />
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
