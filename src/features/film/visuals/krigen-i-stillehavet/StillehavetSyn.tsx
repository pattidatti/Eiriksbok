import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';

/**
 * Debatten om atombombene: to grupper historikere, hver med sine argumenter. Hvert kort
 * står under gruppen som mener det, så ingen påstand står uten avsender. Til slutt: de
 * bruker samme slags ekte fakta, men legger vekt på ulike ting.
 */

interface Argument {
    tekst: string;
    liten?: string;
    fraBeat: number;
}

const JA: Argument[] = [
    {
        tekst: 'En landgang på Japan ville kostet enda flere liv',
        liten: 'Se bare på Okinawa, sier de',
        fraBeat: 1,
    },
    {
        tekst: 'Truman valgte bombene for å få slutt på krigen fort',
        liten: 'Ifølge dette synet',
        fraBeat: 2,
    },
];
const NEI: Argument[] = [
    { tekst: 'Japan var svekket og nær ved å gi opp', fraBeat: 3 },
    { tekst: 'Kanskje holdt det å love at keiseren fikk bli', fraBeat: 4 },
    { tekst: 'Noen mener: Sovjetunionens angrep fikk Japan til å gi opp', fraBeat: 4 },
];

export function StillehavetSyn({ beat }: VisualProps) {
    return (
        <Flate bakgrunn="#f4efe4">
            <div className="absolute inset-x-0 flex justify-center" style={{ top: 22 }}>
                <div
                    className="px-6 py-2 rounded-2xl font-black text-white"
                    style={{ background: '#0f172a', fontSize: 34 }}
                >
                    Var atombombene nødvendige?
                </div>
            </div>
            <Side
                x={30}
                tittel="Historikere som mener ja"
                farge="#1d4ed8"
                lys="#dbeafe"
                argumenter={JA}
                beat={beat}
                aktiv={beat >= 1}
            />
            <Side
                x={520}
                tittel="Historikere som mener nei"
                farge="#b45309"
                lys="#fef3c7"
                argumenter={NEI}
                beat={beat}
                aktiv={beat >= 3}
            />
            <AnimatePresence>
                {beat === 0 && (
                    <motion.div
                        key="krangel"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-x-0 flex justify-center"
                        style={{ top: 250 }}
                    >
                        <div
                            className="px-6 py-3 rounded-2xl font-black text-slate-900 shadow-xl"
                            style={{ background: '#ffffff', fontSize: 30 }}
                        >
                            Historikere har kranglet om det siden krigen sluttet
                        </div>
                    </motion.div>
                )}
                {beat >= 5 && (
                    <motion.div
                        key="vekt"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6 }}
                        className="absolute inset-x-0 flex justify-center"
                        style={{ bottom: 18 }}
                    >
                        <div
                            className="px-7 py-3 rounded-2xl font-black text-white shadow-xl text-center"
                            style={{ background: '#0f172a', fontSize: 28, lineHeight: 1.2 }}
                        >
                            Begge sider bruker ekte fakta,
                            <br />
                            men legger vekt på ulike ting
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Flate>
    );
}

function Side({
    x,
    tittel,
    farge,
    lys,
    argumenter,
    beat,
    aktiv,
}: {
    x: number;
    tittel: string;
    farge: string;
    lys: string;
    argumenter: Argument[];
    beat: number;
    aktiv: boolean;
}) {
    return (
        <div
            className="absolute rounded-3xl"
            style={{
                left: x,
                top: 92,
                width: 450,
                height: beat >= 5 ? 360 : 440,
                background: aktiv ? lys : '#ebe5d8',
                border: `4px solid ${aktiv ? farge : '#cfc6b3'}`,
                transition: 'background 0.6s, border-color 0.6s, height 0.6s',
                padding: 16,
            }}
        >
            <div className="font-black" style={{ color: aktiv ? farge : '#8b8170', fontSize: 27 }}>
                {tittel}
            </div>
            <div className="flex flex-col" style={{ gap: 10, marginTop: 10 }}>
                <AnimatePresence>
                    {argumenter
                        .filter((a) => beat >= a.fraBeat)
                        .map((a) => (
                            <motion.div
                                key={a.tekst}
                                initial={{ opacity: 0, x: x < 300 ? -30 : 30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6 }}
                                className="rounded-2xl bg-white shadow-md"
                                style={{ padding: '10px 14px', borderLeft: `8px solid ${farge}` }}
                            >
                                {a.liten && (
                                    <div
                                        className="font-bold"
                                        style={{ color: '#334155', fontSize: 20 }}
                                    >
                                        {a.liten}
                                    </div>
                                )}
                                <div
                                    className="font-extrabold text-slate-900"
                                    style={{ fontSize: 23, lineHeight: 1.2 }}
                                >
                                    {a.tekst}
                                </div>
                            </motion.div>
                        ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
