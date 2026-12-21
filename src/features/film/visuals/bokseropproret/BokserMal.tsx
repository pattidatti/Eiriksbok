import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowRight,
    Church,
    Globe,
    House,
    Shield,
    Ship,
    Train,
    UserX,
    type LucideIcon,
} from 'lucide-react';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';

/**
 * Boksernes mål.
 * - «mal»: de fire målene kommer ett og ett. Så: hvorfor misjonærene ble et mål.
 * - «motsatt»: målene til venstre, det som faktisk skjedde til høyre, ett per beat.
 */

type Modus = 'mal' | 'motsatt';

const MAL: { ikon: LucideIcon; tittel: string; tekst: string }[] = [
    { ikon: Globe, tittel: 'Makten fra andre land', tekst: 'skal bort fra Kina' },
    {
        ikon: Church,
        tittel: 'Misjonærene skal ut',
        tekst: 'folk som sprer sin religion i et annet land',
    },
    { ikon: UserX, tittel: 'Kristne kinesere', tekst: 'ble av bokserne sett på som svikere' },
    { ikon: Train, tittel: 'Kravene skal stanses', tekst: 'om havner, jernbaner og penger' },
];

const MOTSATT: { mal: string; resultat: string }[] = [
    {
        mal: 'Jage de fremmede soldatene ut',
        resultat: 'Stormaktene fikk rett til soldater langs veien til havet',
    },
    { mal: 'Holde Beijing på kinesiske hender', resultat: 'Beijing ble tatt og plyndret' },
    { mal: 'Slippe å betale mer', resultat: 'En regning som skulle vare til 1940' },
    { mal: 'Bevegelsen skulle bli sterk', resultat: 'Bevegelsen ble forbudt' },
];

export function BokserMal({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'mal';
    return modus === 'mal' ? <Mal beat={beat} /> : <Motsatt beat={beat} />;
}

function Mal({ beat }: { beat: number }) {
    const misjon = beat >= 4;
    return (
        <Flate bakgrunn="#efe4cc">
            <div className="absolute inset-x-0 flex justify-center" style={{ top: 26 }}>
                <div
                    className="px-6 py-2 rounded-2xl font-black"
                    style={{ background: '#7f1d1d', color: '#fff', fontSize: 30 }}
                >
                    {misjon ? 'Hvorfor misjonærene?' : 'Boksernes mål'}
                </div>
            </div>
            <AnimatePresence mode="wait">
                {!misjon ? (
                    <motion.div
                        key="mal"
                        exit={{ opacity: 0 }}
                        className="absolute"
                        style={{ left: 50, top: 110, width: 900 }}
                    >
                        <div className="grid grid-cols-2" style={{ gap: 22 }}>
                            {MAL.map((m, i) => {
                                const Ikon = m.ikon;
                                const vis = beat >= i;
                                return (
                                    <motion.div
                                        key={m.tittel}
                                        initial={false}
                                        animate={{
                                            opacity: vis ? 1 : 0.18,
                                            scale: beat === i ? 1.03 : 1,
                                        }}
                                        transition={{ duration: 0.6 }}
                                        className="flex items-center rounded-3xl shadow-xl"
                                        style={{
                                            background: '#ffffff',
                                            height: 180,
                                            padding: '0 24px',
                                            gap: 20,
                                            border:
                                                beat === i
                                                    ? '5px solid #b91c1c'
                                                    : '5px solid transparent',
                                        }}
                                    >
                                        <div
                                            className="flex items-center justify-center rounded-full shrink-0"
                                            style={{ width: 84, height: 84, background: '#fee2e2' }}
                                        >
                                            <Ikon size={46} color="#b91c1c" strokeWidth={2.2} />
                                        </div>
                                        <div>
                                            <div
                                                className="font-black"
                                                style={{
                                                    fontSize: 30,
                                                    color: '#0f172a',
                                                    lineHeight: 1.15,
                                                }}
                                            >
                                                {m.tittel}
                                            </div>
                                            <div
                                                className="font-semibold"
                                                style={{
                                                    fontSize: 22,
                                                    color: '#475569',
                                                    marginTop: 6,
                                                }}
                                            >
                                                {m.tekst}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="misjon"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute"
                        style={{ left: 50, top: 110, width: 900, height: 420 }}
                    >
                        <div className="absolute flex" style={{ left: 0, top: 0, gap: 24 }}>
                            <Sted
                                ikon={House}
                                tittel="Landsbyene"
                                tekst="her bodde misjonærene"
                                farge="#b91c1c"
                            />
                            <Sted
                                ikon={Ship}
                                tittel="Havnebyene"
                                tekst="her bodde de ikke"
                                farge="#64748b"
                                dempet
                            />
                        </div>
                        <AnimatePresence>
                            {beat >= 5 && (
                                <motion.div
                                    key="vern"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="absolute flex items-center rounded-3xl shadow-xl"
                                    style={{
                                        left: 0,
                                        top: 250,
                                        width: 900,
                                        height: 150,
                                        background: '#1e293b',
                                        padding: '0 28px',
                                        gap: 22,
                                    }}
                                >
                                    <Shield size={64} color="#fde68a" strokeWidth={2} />
                                    <div>
                                        <div
                                            className="font-black"
                                            style={{ fontSize: 28, color: '#fff' }}
                                        >
                                            Ofte ekstra beskyttelse fra hjemlandet
                                        </div>
                                        <div
                                            className="font-semibold"
                                            style={{ fontSize: 24, color: '#fde68a', marginTop: 6 }}
                                        >
                                            For en fattig bonde: ansiktet på den fremmede makten
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                )}
            </AnimatePresence>
        </Flate>
    );
}

function Sted({
    ikon: Ikon,
    tittel,
    tekst,
    farge,
    dempet,
}: {
    ikon: LucideIcon;
    tittel: string;
    tekst: string;
    farge: string;
    dempet?: boolean;
}) {
    return (
        <div
            className="flex items-center rounded-3xl shadow-xl"
            style={{
                width: 438,
                height: 220,
                background: '#fff',
                padding: '0 24px',
                gap: 20,
                opacity: dempet ? 0.6 : 1,
            }}
        >
            <Ikon size={80} color={farge} strokeWidth={2} />
            <div>
                <div className="font-black" style={{ fontSize: 34, color: '#0f172a' }}>
                    {tittel}
                </div>
                <div className="font-semibold" style={{ fontSize: 24, color: '#475569' }}>
                    {tekst}
                </div>
            </div>
        </div>
    );
}

function Motsatt({ beat }: { beat: number }) {
    return (
        <Flate bakgrunn="#1c1917">
            <div
                className="absolute flex font-black"
                style={{ left: 40, top: 22, width: 920, fontSize: 26, color: '#e7e5e4' }}
            >
                <div style={{ width: 400 }}>Bokserne ville</div>
                <div style={{ width: 70 }} />
                <div style={{ width: 450, color: '#fca5a5' }}>Det som skjedde</div>
            </div>
            {MOTSATT.map((r, i) => {
                const vist = beat >= i + 1;
                return (
                    <div
                        key={r.mal}
                        className="absolute flex items-center"
                        style={{ left: 40, top: 70 + i * 96, width: 920, height: 82 }}
                    >
                        <div
                            className="flex items-center rounded-2xl font-bold"
                            style={{
                                width: 400,
                                height: 82,
                                background: '#f5f5f4',
                                color: '#0f172a',
                                fontSize: 24,
                                padding: '0 20px',
                                opacity: beat === 0 || beat === i + 1 || beat >= 5 ? 1 : 0.55,
                            }}
                        >
                            {r.mal}
                        </div>
                        <div className="flex justify-center" style={{ width: 70 }}>
                            <ArrowRight
                                size={40}
                                color={vist ? '#f87171' : '#57534e'}
                                strokeWidth={3}
                            />
                        </div>
                        <AnimatePresence mode="wait">
                            {vist ? (
                                <motion.div
                                    key="ja"
                                    initial={{ opacity: 0, rotateX: 90 }}
                                    animate={{ opacity: 1, rotateX: 0 }}
                                    transition={{ duration: 0.6 }}
                                    className="flex items-center rounded-2xl font-black"
                                    style={{
                                        width: 450,
                                        height: 82,
                                        background: '#b91c1c',
                                        color: '#fff',
                                        fontSize: 23,
                                        padding: '0 20px',
                                        lineHeight: 1.2,
                                    }}
                                >
                                    {r.resultat}
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="nei"
                                    className="flex items-center justify-center rounded-2xl font-black"
                                    style={{
                                        width: 450,
                                        height: 82,
                                        background: '#44403c',
                                        color: '#a8a29e',
                                        fontSize: 40,
                                    }}
                                >
                                    ?
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
            <AnimatePresence>
                {beat >= 5 && (
                    <motion.div
                        key="dom"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute flex justify-center"
                        style={{ left: 0, right: 0, top: 466 }}
                    >
                        <div
                            className="px-6 py-3 rounded-2xl font-black"
                            style={{ background: '#fde68a', color: '#1c1917', fontSize: 28 }}
                        >
                            Alle fire endte med det motsatte. Stormaktene fikk mer makt.
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Flate>
    );
}
