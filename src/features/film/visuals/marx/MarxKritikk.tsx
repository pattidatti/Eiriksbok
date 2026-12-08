import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { PAPIR } from './felles2d';

/**
 * Elsket og hatet: Marx i midten, det ideene hans fikk betydning for på venstre side og
 * kritikken på høyre. Hvert kort har avsenderen sin øverst.
 */

interface Kort {
    over: string;
    tekst: string;
    fraBeat: number;
}

const VENSTRE: Kort[] = [
    {
        over: 'Over hele verden',
        tekst: 'Manifestet fikk betydning gjennom politikken på 1900-tallet',
        fraBeat: 1,
    },
    { over: '1917', tekst: 'Særlig etter oktoberrevolusjonen', fraBeat: 1 },
];

const HOYRE: Kort[] = [
    {
        over: 'Totalitære regimer',
        tekst: 'Brukte marxismen til å forsvare undertrykkelse',
        fraBeat: 2,
    },
    {
        over: 'Marx mente selv:',
        tekst: 'Veien til kommunismen går gjennom et proletariatets diktatur',
        fraBeat: 2,
    },
    {
        over: 'Hannah Arendt mente:',
        tekst: 'Tross ulik ideologi: nazismen og stalinismen var samme styresett, totalitarisme',
        fraBeat: 3,
    },
    {
        over: 'Ludwig von Mises:',
        tekst: 'Kritiserte planøkonomien. Forsvarte økonomisk liberalisme',
        fraBeat: 4,
    },
];

function Kolonne({
    kort,
    beat,
    farge,
    side,
}: {
    kort: Kort[];
    beat: number;
    farge: string;
    side: 'v' | 'h';
}) {
    return (
        <div className="flex flex-col gap-2.5">
            <AnimatePresence>
                {kort
                    .filter((k) => beat >= k.fraBeat)
                    .map((k) => (
                        <motion.div
                            key={k.tekst}
                            initial={{ opacity: 0, x: side === 'v' ? -30 : 30 }}
                            animate={{ opacity: beat === k.fraBeat ? 1 : 0.8, x: 0 }}
                            transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                            className="rounded-2xl bg-white shadow-lg px-4 py-2"
                            style={{ borderLeft: `9px solid ${farge}` }}
                        >
                            <div className="font-bold text-slate-600" style={{ fontSize: 17 }}>
                                {k.over}
                            </div>
                            <div
                                className="font-black text-slate-900 leading-tight"
                                style={{ fontSize: 19 }}
                            >
                                {k.tekst}
                            </div>
                        </motion.div>
                    ))}
            </AnimatePresence>
        </div>
    );
}

export function MarxKritikk({ beat }: VisualProps) {
    return (
        <Flate bakgrunn={PAPIR}>
            <div className="absolute" style={{ left: 24, top: 24, width: 300 }}>
                <div className="font-black" style={{ fontSize: 26, color: '#0f766e' }}>
                    Elsket
                </div>
                <div style={{ height: 8 }} />
                <Kolonne kort={VENSTRE} beat={beat} farge="#0f766e" side="v" />
            </div>
            <div className="absolute" style={{ right: 24, top: 24, width: 330 }}>
                <div className="font-black text-right" style={{ fontSize: 26, color: '#b91c1c' }}>
                    Hatet og kritisert
                </div>
                <div style={{ height: 8 }} />
                <Kolonne kort={HOYRE} beat={beat} farge="#b91c1c" side="h" />
            </div>
            <div
                className="absolute flex flex-col items-center"
                style={{ left: 350, top: 120, width: 280 }}
            >
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                    className="rounded-full shadow-2xl"
                    style={{
                        width: 220,
                        height: 220,
                        border: '8px solid #ffffff',
                        backgroundImage: 'url(/images/filosofi/marx-hero.webp)',
                        backgroundSize: '480%',
                        backgroundPosition: '62% 26%',
                    }}
                />
                <div className="font-black text-slate-900 mt-3" style={{ fontSize: 30 }}>
                    Karl Marx
                </div>
                <div className="font-bold text-slate-500 text-center" style={{ fontSize: 18 }}>
                    Både elsket og hatet
                </div>
                <div
                    className="flex mt-4 rounded-full overflow-hidden"
                    style={{ width: 240, height: 16 }}
                >
                    <div style={{ flex: 1, background: '#0f766e' }} />
                    <div style={{ flex: 1, background: '#b91c1c' }} />
                </div>
            </div>
        </Flate>
    );
}
