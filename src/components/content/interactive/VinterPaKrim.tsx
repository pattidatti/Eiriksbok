import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, RotateCcw, Snowflake, Sparkles } from 'lucide-react';

// Signaturkomponent til artikkelen "Krimkrigen".
// Lyspære-øyeblikket: Rent vann, mat og varme avgjorde hvem som overlevde - ikke bare fienden.
// Tallene er antall døde delt på antall soldater (Chenu 1870, gjengitt i McDonald 2014, tabell 2).

interface Vinter {
    haer: string;
    vinter: string;
    situasjon: string;
    dode: number;
    soldater: number;
    forklaring: string;
}

interface VinterPaKrimProps {
    title?: string;
}

const VINTRE: Vinter[] = [
    {
        haer: 'Britene',
        vinter: 'Første vinter',
        situasjon: 'Klærne og maten kommer ikke fram. Soldatene fryser i våte skyttergraver.',
        dode: 10989,
        soldater: 47749,
        forklaring: 'Nesten hver fjerde soldat døde. De fleste ble tatt av sykdom, ikke av kuler.',
    },
    {
        haer: 'Franskmennene',
        vinter: 'Første vinter',
        situasjon: 'De kjemper i samme krig, men har bedre mat, transport og telt.',
        dode: 10934,
        soldater: 89885,
        forklaring: 'Fortsatt mange, men omtrent halvparten så stor andel som hos britene.',
    },
    {
        haer: 'Britene',
        vinter: 'Andre vinter',
        situasjon: 'Nå har de ryddet opp: rene leirer, varme klær, nok mat og kloakk som virker.',
        dode: 606,
        soldater: 27384,
        forklaring:
            'Fra 23 til 2 av 100. De store kampene var over, men det var også ryddingen som virket.',
    },
    {
        haer: 'Franskmennene',
        vinter: 'Andre vinter',
        situasjon:
            'De store kampene er over. Men franskmennene har ikke ryddet opp slik britene gjorde.',
        dode: 21191,
        soldater: 106634,
        forklaring:
            'Flere døde enn vinteren før, selv om det nesten ikke var kamper. Nå var sykdom fienden.',
    },
];

const RUTER = Array.from({ length: 100 }, (_, i) => i);
const MAKS_GJETT = 50;
const START_GJETT = 10;

const avHundre = (v: Vinter) => Math.round((v.dode / v.soldater) * 100);
const medMellomrom = (n: number) => n.toString().replace(/\B(?=(\d{3})+$)/g, ' ');

export function VinterPaKrim({ title = 'Hvor mange overlevde vinteren?' }: VinterPaKrimProps) {
    const [index, setIndex] = useState(0);
    const [gjett, setGjett] = useState(START_GJETT);
    const [vist, setVist] = useState(false);

    const ferdig = index >= VINTRE.length;
    const runde = VINTRE[Math.min(index, VINTRE.length - 1)];
    const fasit = avHundre(runde);
    const avvik = Math.abs(gjett - fasit);
    const farget = vist ? fasit : gjett;

    const neste = () => {
        setIndex((i) => i + 1);
        setGjett(START_GJETT);
        setVist(false);
    };

    const tilbakestill = () => {
        setIndex(0);
        setGjett(START_GJETT);
        setVist(false);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-3">
                <Snowflake className="w-5 h-5 text-indigo-500 shrink-0" />
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Dra i glideren og gjett hvor mange av 100 soldater som døde.
                    </p>
                </div>
                <div className="flex gap-1.5 shrink-0" aria-hidden="true">
                    {VINTRE.map((v, i) => (
                        <span
                            key={v.haer + v.vinter}
                            className={`w-2.5 h-2.5 rounded-full ${
                                i < index
                                    ? 'bg-emerald-400'
                                    : i === index
                                      ? 'bg-indigo-500'
                                      : 'bg-slate-200'
                            }`}
                        />
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {ferdig ? (
                    <motion.div
                        key="ferdig"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="p-5"
                    >
                        <div className="grid gap-4 sm:grid-cols-2">
                            {['Britene', 'Franskmennene'].map((haer) => (
                                <div
                                    key={haer}
                                    className="bg-slate-50 border border-slate-200 rounded-xl p-4"
                                >
                                    <p className="font-semibold text-slate-800 mb-3">{haer}</p>
                                    {VINTRE.filter((v) => v.haer === haer).map((v, i) => (
                                        <div key={v.vinter} className="mb-3 last:mb-0">
                                            <div className="flex justify-between text-sm text-slate-600 mb-1">
                                                <span>{v.vinter}</span>
                                                <span className="font-semibold text-slate-800">
                                                    {avHundre(v)} av 100 døde
                                                </span>
                                            </div>
                                            <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${avHundre(v)}%` }}
                                                    transition={{
                                                        duration: 0.8,
                                                        delay: 0.2 + i * 0.4,
                                                    }}
                                                    className="h-full rounded-full bg-rose-400"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1.2, type: 'spring', stiffness: 200, damping: 16 }}
                            className="mt-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex gap-3"
                        >
                            <Sparkles className="w-5 h-5 shrink-0" />
                            <p>
                                Britene ryddet opp, og dødstallene stupte. Franskmennene gjorde det
                                ikke, og hos dem steg tallene. Såpe, varme klær og kloakk som
                                virker, kunne bety mer enn kanoner.
                            </p>
                        </motion.div>
                    </motion.div>
                ) : (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        className="p-5 grid gap-5 md:grid-cols-[auto_1fr] items-center"
                    >
                        <div
                            className="grid grid-cols-10 gap-1 mx-auto"
                            role="img"
                            aria-label={`${farget} av 100 soldater er markert`}
                        >
                            {RUTER.map((i) => (
                                <motion.span
                                    key={i}
                                    initial={false}
                                    animate={{
                                        backgroundColor:
                                            i < farget ? (vist ? '#fb7185' : '#fbbf24') : '#cbd5e1',
                                        scale: vist && i < fasit ? [1, 1.35, 1] : 1,
                                    }}
                                    transition={{
                                        duration: 0.3,
                                        delay: vist && i < fasit ? i * 0.03 : 0,
                                    }}
                                    className="w-4 h-4 rounded-full"
                                />
                            ))}
                        </div>

                        <div>
                            <p className="text-lg font-semibold text-slate-800">
                                {runde.haer}: {runde.vinter.toLowerCase()}
                            </p>
                            <p className="mt-1 text-slate-600">{runde.situasjon}</p>
                            <label className="block mt-4">
                                <span className="text-sm text-slate-600">
                                    Jeg tror{' '}
                                    <span className="text-xl font-bold text-slate-800">
                                        {gjett}
                                    </span>{' '}
                                    av 100 døde
                                </span>
                                <input
                                    type="range"
                                    min={0}
                                    max={MAKS_GJETT}
                                    value={gjett}
                                    disabled={vist}
                                    onChange={(e) => setGjett(Number(e.target.value))}
                                    className="mt-2 w-full accent-indigo-600 disabled:opacity-50"
                                />
                            </label>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {!ferdig && (
                <div className="mx-5 mb-4 md:min-h-16" aria-live="polite">
                    <motion.div
                        key={`${index}-${vist}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`px-4 py-2.5 rounded-lg border text-sm ${
                            !vist
                                ? 'bg-blue-50 border-blue-200 text-blue-700'
                                : avvik <= 5
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                  : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                    >
                        {vist ? (
                            <>
                                <span className="font-semibold">
                                    {avvik <= 5 ? 'Godt gjettet! ' : 'Ikke helt. '}
                                    Rundt {fasit} av 100 døde ({medMellomrom(runde.dode)} av{' '}
                                    {medMellomrom(runde.soldater)}).{' '}
                                </span>
                                {runde.forklaring}
                            </>
                        ) : (
                            <>Hver prikk er én av 100 soldater. De gule er de du tror døde.</>
                        )}
                    </motion.div>
                </div>
            )}

            <div className="px-5 pb-4 flex items-center justify-between">
                {ferdig ? (
                    <span className="text-xs text-slate-500">
                        Regnet ut fra tall i McDonald (2014)
                    </span>
                ) : (
                    <button
                        type="button"
                        onClick={vist ? neste : () => setVist(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 py-2 text-sm font-medium flex items-center gap-1.5"
                    >
                        {!vist
                            ? 'Sjekk svaret'
                            : index + 1 === VINTRE.length
                              ? 'Se mønsteret'
                              : 'Neste vinter'}
                        <ArrowRight className="w-4 h-4" />
                    </button>
                )}
                <button
                    type="button"
                    onClick={tilbakestill}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm flex items-center gap-1.5"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
