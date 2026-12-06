import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    CalendarDays,
    Check,
    Church,
    Egg,
    GraduationCap,
    Plus,
    ScrollText,
    Snowflake,
    Store,
    Sun,
    Users,
    X,
} from 'lucide-react';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Kalenderen som filmen kommer tilbake til.
 *
 * «ferie»: skoleåret som grå ruter. Tre fridager lyser opp, og spørsmålet om hvor de kommer fra.
 * «rode»: de røde dagene i helligdagsloven og de to verdslige dagene, sortert i to bunker.
 * «lov»: tusen år som et kristent land, kirken som bestemte, og lista i helligdagsloven.
 * «skole»: id, divali og hanukka står i svart, ikke rødt. Opplæringslova gir fri likevel.
 */

type Modus = 'ferie' | 'rode' | 'lov' | 'skole';

const PAPIR = '#f8f4ec';

function Inn({
    children,
    forsinkelse = 0,
    style,
    className = '',
}: {
    children: ReactNode;
    forsinkelse?: number;
    style?: React.CSSProperties;
    className?: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: forsinkelse }}
            className={`absolute ${className}`}
            style={style}
        >
            {children}
        </motion.div>
    );
}

/* ------------------------------------ FERIE ------------------------------------ */

const RUTER = 7 * 6;
/** Rutene som blir fri på beat 1: én for hver av de tre fridagene. */
const FRI_RUTE = [8, 22, 33];

const FERIER: { tekst: string; ikon: ReactNode; x: number; y: number }[] = [
    { tekst: 'Juleferie', ikon: <Snowflake size={34} />, x: 560, y: 120 },
    { tekst: 'Påskeferie', ikon: <Egg size={34} />, x: 560, y: 230 },
    { tekst: 'En torsdag i mai', ikon: <Sun size={34} />, x: 560, y: 340 },
];

function Ferie({ beat }: { beat: number }) {
    return (
        <>
            <div
                className="absolute rounded-3xl bg-white shadow-xl p-5"
                style={{ left: 50, top: 110, width: 460, height: 400 }}
            >
                <div className="flex items-center gap-3 text-2xl font-black text-slate-700">
                    <CalendarDays size={30} /> Skoleåret ditt
                </div>
                <div className="grid grid-cols-7 gap-2 mt-4">
                    {Array.from({ length: RUTER }).map((_, i) => {
                        const fri = beat >= 1 && FRI_RUTE.includes(i);
                        return (
                            <motion.div
                                key={i}
                                className="rounded-lg"
                                style={{ height: 42 }}
                                animate={{
                                    backgroundColor: fri ? FARGE.rod : '#e2e8f0',
                                    scale: fri ? 1.12 : 1,
                                }}
                                transition={{
                                    duration: 0.5,
                                    delay: fri ? FRI_RUTE.indexOf(i) * 0.4 : 0,
                                }}
                            />
                        );
                    })}
                </div>
            </div>
            <AnimatePresence>
                {beat >= 1 &&
                    FERIER.map((f, i) => (
                        <Inn
                            key={f.tekst}
                            forsinkelse={i * 0.4}
                            style={{ left: f.x, top: f.y, width: 390 }}
                            className="flex items-center gap-4 rounded-2xl bg-white shadow-xl px-5 py-4 text-3xl font-black text-slate-800"
                        >
                            <span style={{ color: FARGE.rod }}>{f.ikon}</span>
                            {f.tekst}
                        </Inn>
                    ))}
            </AnimatePresence>
            <AnimatePresence mode="wait">
                {beat === 2 && (
                    <Inn
                        key="sp"
                        style={{ left: 560, top: 448, width: 390 }}
                        className="rounded-2xl bg-slate-900 text-white px-5 py-3 text-3xl font-black text-center"
                    >
                        Hvor kommer de fra?
                    </Inn>
                )}
                {beat >= 3 && (
                    <Inn
                        key="svar"
                        className="flex items-center justify-center gap-3 rounded-2xl px-5 py-3 text-3xl font-black text-white"
                        style={{ left: 560, top: 448, width: 390, background: FARGE.kristen }}
                    >
                        <Church size={32} /> Nesten alle: religion
                    </Inn>
                )}
            </AnimatePresence>
        </>
    );
}

/* ------------------------------------ RØDE ------------------------------------- */

const DAGER = [
    '1. nyttårsdag',
    'Skjærtorsdag',
    'Langfredag',
    '1. påskedag',
    '2. påskedag',
    'Kristi himmel\u00adfartsdag',
    '1. pinsedag',
    '2. pinsedag',
    '1. juledag',
    '2. juledag',
    '1. mai',
    '17. mai',
];
const VERDSLIG = (i: number) => i >= 10;

function plass(i: number, sortert: boolean) {
    if (!sortert) {
        const k = i % 6;
        const r = Math.floor(i / 6);
        return { left: 50 + k * 152, top: 190 + r * 112, width: 140 };
    }
    if (!VERDSLIG(i)) {
        const k = i % 5;
        const r = Math.floor(i / 5);
        return { left: 44 + k * 122, top: 190 + r * 104, width: 114 };
    }
    return { left: 712 + (i - 10) * 130, top: 190, width: 118 };
}

function Rode({ beat }: { beat: number }) {
    const sortert = beat >= 2;
    return (
        <>
            <AnimatePresence>
                {sortert && (
                    <>
                        <Inn
                            key="venstre"
                            style={{
                                left: 30,
                                top: 140,
                                width: 640,
                                height: 290,
                                borderColor: FARGE.kristen,
                            }}
                            className="rounded-3xl border-4 border-dashed"
                        >
                            <div
                                className="absolute flex items-center gap-2 text-2xl font-black"
                                style={{ left: 16, top: 8, color: FARGE.kristen }}
                            >
                                <Church size={26} /> Kristne høytider i kirkeåret
                            </div>
                        </Inn>
                        <Inn
                            key="hoyre"
                            style={{ left: 696, top: 140, width: 280, height: 290 }}
                            className="rounded-3xl border-4 border-dashed border-slate-400"
                        >
                            <div
                                className="absolute text-2xl font-black text-slate-500"
                                style={{ left: 16, top: 8 }}
                            >
                                Ikke kirkeåret
                            </div>
                        </Inn>
                    </>
                )}
            </AnimatePresence>
            {DAGER.map((d, i) => {
                const p = plass(i, sortert);
                const bla = beat >= 3 && VERDSLIG(i);
                return (
                    <motion.div
                        key={d}
                        initial={{ opacity: 0, scale: 0.8, ...p }}
                        animate={{ opacity: 1, scale: 1, ...p }}
                        transition={{ duration: 0.7, delay: beat === 0 ? i * 0.12 : 0 }}
                        className="absolute rounded-xl text-white font-bold text-center flex items-center justify-center shadow-lg"
                        style={{
                            height: 90,
                            padding: '0 6px',
                            fontSize: sortert ? 14 : 17,
                            lineHeight: 1.15,
                            background: bla ? FARGE.verdslig : FARGE.rod,
                        }}
                    >
                        {d}
                    </motion.div>
                );
            })}
            <AnimatePresence>
                {beat === 1 && (
                    <>
                        <Inn
                            key="jobb"
                            style={{ left: 120, top: 430 }}
                            className="flex items-center gap-3 rounded-2xl bg-white shadow-xl px-5 py-3 text-2xl font-black text-slate-800"
                        >
                            <GraduationCap size={30} /> Fri fra jobb og skole
                        </Inn>
                        <Inn
                            key="butikk"
                            forsinkelse={0.4}
                            style={{ left: 560, top: 430 }}
                            className="flex items-center gap-3 rounded-2xl bg-white shadow-xl px-5 py-3 text-2xl font-black text-slate-800"
                        >
                            <Store size={30} />
                            <X size={30} style={{ color: FARGE.rod }} /> Butikkene stengt
                        </Inn>
                    </>
                )}
                {beat >= 3 && (
                    <Inn
                        key="navn"
                        style={{ left: 704, top: 292, width: 266 }}
                        className="text-xl font-bold text-slate-700 leading-snug"
                    >
                        <div>1. mai: arbeidernes dag</div>
                        <div>17. mai: grunnlovsdagen</div>
                    </Inn>
                )}
                {beat >= 4 && (
                    <Inn
                        key="lov"
                        style={{ left: 330, top: 452, width: 640 }}
                        className="rounded-2xl bg-white shadow-xl px-5 py-3 text-2xl font-black text-center"
                    >
                        <span style={{ color: FARGE.verdslig }}>Verdslige: ikke religiøse.</span>
                        <span className="text-slate-600"> Egen lov fra 1947</span>
                    </Inn>
                )}
            </AnimatePresence>
        </>
    );
}

/* ------------------------------------- LOV ------------------------------------- */

const LOV_DAGER = DAGER.slice(0, 10);

function Lov({ beat }: { beat: number }) {
    return (
        <>
            <motion.div
                className="absolute"
                style={{ left: 40, top: 130, width: 470 }}
                animate={{ opacity: beat >= 2 ? 0.5 : 1 }}
            >
                <div className="text-2xl font-black text-slate-600">Tusen år</div>
                <div className="relative mt-2 rounded-full bg-slate-200" style={{ height: 46 }}>
                    <motion.div
                        className="absolute inset-y-0 left-0 rounded-full"
                        style={{ background: FARGE.kristen }}
                        initial={{ width: 0 }}
                        animate={{ width: 470 }}
                        transition={{ duration: 2.2, ease: 'easeInOut' }}
                    />
                </div>
                <div className="flex items-center gap-3 mt-4 text-3xl font-black text-slate-800">
                    <Church size={38} style={{ color: FARGE.kristen }} /> Norge: et kristent land
                </div>
            </motion.div>
            <AnimatePresence>
                {beat >= 1 && (
                    <Inn
                        key="kirken"
                        style={{ left: 40, top: 330, width: 470 }}
                        className="rounded-2xl bg-white shadow-xl px-5 py-4"
                    >
                        <div className="text-3xl font-black" style={{ color: FARGE.kristen }}>
                            Kirken bestemte
                        </div>
                        <div className="text-2xl font-bold text-slate-600">
                            hvilke dager som var hellige
                        </div>
                    </Inn>
                )}
                {beat >= 2 && (
                    <Inn
                        key="dok"
                        style={{ left: 560, top: 100, width: 400, height: 440 }}
                        className="rounded-xl bg-white shadow-2xl px-6 py-4 border border-slate-300"
                    >
                        <div className="flex items-center gap-3 text-2xl font-black text-slate-800">
                            <ScrollText size={30} /> Helligdagsloven, 1995
                        </div>
                        <div className="mt-3 grid grid-cols-1 gap-0.5">
                            {LOV_DAGER.map((d, i) => (
                                <motion.div
                                    key={d}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 + i * 0.22 }}
                                    className="flex items-center gap-2 text-xl font-bold text-slate-700"
                                >
                                    <Check size={22} style={{ color: FARGE.kristen }} />
                                    {d}
                                </motion.div>
                            ))}
                        </div>
                    </Inn>
                )}
            </AnimatePresence>
        </>
    );
}

/* ------------------------------------ SKOLE ------------------------------------ */

const NYE = [
    { navn: 'Id al-fitr', hvem: 'muslimer', farge: FARGE.islam },
    { navn: 'Divali', hvem: 'hinduer, sikher, jainer', farge: FARGE.hindu },
    { navn: 'Hanukka', hvem: 'jøder', farge: FARGE.jodisk },
];

function Skole({ beat }: { beat: number }) {
    const vokst = beat >= 3;
    return (
        <>
            <motion.div
                className="absolute rounded-3xl bg-white shadow-xl px-5 py-4 overflow-hidden"
                style={{ left: 40, top: 95, width: 470 }}
                animate={{ height: vokst ? 458 : 398 }}
                transition={{ duration: 1.2 }}
            >
                <div className="flex items-center gap-3 text-2xl font-black text-slate-700">
                    <CalendarDays size={30} /> Kalenderen
                </div>
                <div
                    className="mt-3 rounded-xl px-4 py-2 text-2xl font-black text-white"
                    style={{ background: FARGE.rod }}
                >
                    1. juledag
                    <span className="text-lg font-bold opacity-90"> rød dag</span>
                </div>
                {NYE.map((n, i) => (
                    <motion.div
                        key={n.navn}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + i * 0.3 }}
                        className="mt-2 rounded-xl px-4 py-2 border-2 border-slate-300 flex items-center justify-between"
                    >
                        <div>
                            <div className="text-2xl font-black text-slate-900">{n.navn}</div>
                            <div className="text-lg font-bold" style={{ color: n.farge }}>
                                {n.hvem}
                            </div>
                        </div>
                        {beat >= 1 && (
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.6 + i * 0.3, type: 'spring' }}
                                className="flex items-center gap-1 rounded-lg px-2 py-1 text-lg font-black text-white"
                                style={{ background: FARGE.islam }}
                            >
                                <Check size={20} /> rett til fri
                            </motion.div>
                        )}
                    </motion.div>
                ))}
                {vokst && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                        className="mt-2 rounded-xl px-4 py-3 border-2 border-dashed border-slate-400 flex items-center gap-2 text-xl font-bold text-slate-500"
                    >
                        <Plus size={24} /> plass til flere
                    </motion.div>
                )}
            </motion.div>
            <AnimatePresence mode="wait">
                {beat === 0 && (
                    <Inn
                        key="b0"
                        style={{ left: 560, top: 180, width: 400 }}
                        className="rounded-2xl bg-white shadow-xl px-6 py-5"
                    >
                        <div className="text-3xl font-black text-slate-900">Står i svart</div>
                        <div className="text-2xl font-bold text-slate-600">ikke røde dager</div>
                    </Inn>
                )}
                {beat === 1 && (
                    <Inn
                        key="b1"
                        style={{ left: 560, top: 140, width: 400 }}
                        className="rounded-2xl bg-white shadow-xl px-6 py-5"
                    >
                        <div className="flex items-center gap-3 text-3xl font-black text-slate-900">
                            <ScrollText size={32} /> Opplæringslova
                        </div>
                        <div className="mt-2 text-2xl font-bold text-slate-700 leading-snug">
                            Elev i et annet trossamfunn enn Den norske kirke:
                        </div>
                        <div className="mt-1 text-2xl font-black" style={{ color: FARGE.islam }}>
                            rett til fri på trossamfunnets helligdager
                        </div>
                    </Inn>
                )}
                {beat === 2 && (
                    <Inn
                        key="b2"
                        style={{ left: 560, top: 190, width: 400 }}
                        className="rounded-2xl bg-white shadow-xl px-6 py-5"
                    >
                        <div className="flex items-center gap-3 text-3xl font-black text-slate-900">
                            <Users size={34} /> Nye mennesker
                        </div>
                        <div className="mt-1 text-3xl font-black" style={{ color: FARGE.hindu }}>
                            nye fester
                        </div>
                    </Inn>
                )}
                {beat >= 3 && (
                    <Inn
                        key="b3"
                        style={{ left: 560, top: 190, width: 400 }}
                        className="rounded-2xl bg-white shadow-xl px-6 py-5"
                    >
                        <div className="text-3xl font-black text-slate-900">
                            Ikke hugget i stein
                        </div>
                        <div className="text-2xl font-bold text-slate-600">
                            Kalenderen vokser sakte
                        </div>
                    </Inn>
                )}
            </AnimatePresence>
        </>
    );
}

const OVERSKRIFT: Record<Modus, (string | null)[]> = {
    ferie: [
        'Alle dagene du har fri',
        'Fri fra skolen',
        'Hvor kommer de fra?',
        'Svaret: nesten alle',
    ],
    rode: ['Røde dager', 'Røde dager', 'Tell dem', 'To skiller seg ut', 'Verdslige dager'],
    lov: ['Ikke tilfeldig', 'Kirken bestemte', 'Fortsatt i loven'],
    skole: ['Ikke røde dager', 'Men de teller', 'En kultur forandrer seg', 'Kalenderen vokser'],
};

export function FridagerKalender({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'ferie';
    const liste = OVERSKRIFT[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0" style={{ background: PAPIR }}>
            <Flate>
                {modus === 'ferie' && <Ferie beat={beat} />}
                {modus === 'rode' && <Rode beat={beat} />}
                {modus === 'lov' && <Lov beat={beat} />}
                {modus === 'skole' && <Skole beat={beat} />}
            </Flate>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
