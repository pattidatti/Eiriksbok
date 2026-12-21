import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../types';
import { formatTall } from './format';
import { TelleTall } from './shared';

/**
 * Små andeler forsvinner når de rundes: 197 av 23 000 er 0,86 %, og «1 %» er en avrunding
 * opp, mens en stolpe på under 1 % blir en usynlig strek. Under 1 % står det derfor «under 1 %»,
 * over 99 % (men ikke alle) «over 99 %», og stolpen får en minste bredde.
 */
function Prosent({ andel, telle = false }: { andel: number; telle?: boolean }) {
    if (andel > 0 && andel < 0.01) return <>under 1 %</>;
    if (andel > 0.99 && andel < 1) return <>over 99 %</>;
    const verdi = Math.round(andel * 100);
    return (
        <>
            {telle ? <TelleTall verdi={verdi} /> : verdi}
            {' %'}
        </>
    );
}

/** Stolpebredden i prosent: aldri smalere enn 1,5 % når andelen er over null. */
function bredde(andel: number) {
    return andel > 0 ? Math.max(andel * 100, 1.5) : 0;
}

interface Rad {
    etikett: string;
    reddet: number;
    totalt: number;
    fraBeat: number;
    farge: string;
}

interface Props {
    tittel: string;
    kilde?: string;
    rader: Rad[];
    sammenlign?: {
        fraBeat: number;
        venstre: Omit<Rad, 'fraBeat'>;
        hoyre: Omit<Rad, 'fraBeat'>;
        /**
         * Overskriften når ringene vises, og ordet etter «X av Y» under ringene («stemte ja»).
         * Standardverdiene er Titanics («Kvinner og barn først», «overlevde»), så andre filmer
         * MÅ sette begge. `validate-film` stopper en film som lar være.
         */
        tittel?: string;
        etter?: string;
    };
}

/**
 * Andel per gruppe som liggende stolper, og til slutt to grupper side om side som ringer.
 * `reddet` er bare navnet på telleren (Titanic var den første filmen): det er «hvor mange av
 * `totalt`» for hva som helst. Overskrift og ord under ringene settes i `sammenlign`.
 */
export function Andeler({ beat, props }: VisualProps<Props>) {
    const sammenlign =
        props.sammenlign && beat >= props.sammenlign.fraBeat ? props.sammenlign : null;
    return (
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col px-[7%] py-[5%]">
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 text-center">
                {sammenlign ? (sammenlign.tittel ?? 'Kvinner og barn først') : props.tittel}
            </h2>
            <AnimatePresence mode="wait">
                {sammenlign ? (
                    <motion.div
                        key="sammenlign"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex-1 flex items-center justify-center gap-[8%]"
                    >
                        <Ring rad={sammenlign.venstre} etter={sammenlign.etter ?? 'overlevde'} />
                        <div className="text-4xl font-black text-slate-400">mot</div>
                        <Ring
                            rad={sammenlign.hoyre}
                            etter={sammenlign.etter ?? 'overlevde'}
                            forsinkelse={1}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        key="stolper"
                        exit={{ opacity: 0 }}
                        className="flex-1 flex flex-col justify-center gap-[3.5%]"
                    >
                        {props.rader.map((r) => {
                            const vis = beat >= r.fraBeat;
                            const andel = r.reddet / r.totalt;
                            return (
                                <motion.div
                                    key={r.etikett}
                                    animate={{
                                        opacity: vis ? (beat === r.fraBeat ? 1 : 0.8) : 0.15,
                                    }}
                                    className="flex items-center gap-4"
                                >
                                    <div className="w-[16%] text-right text-xl md:text-3xl font-black text-slate-800">
                                        {r.etikett}
                                    </div>
                                    <div className="flex-1 h-12 md:h-16 rounded-xl bg-slate-200 relative overflow-hidden">
                                        <motion.div
                                            className="absolute inset-y-0 left-0 rounded-xl"
                                            style={{ background: r.farge }}
                                            initial={{ width: 0 }}
                                            animate={{ width: vis ? `${bredde(andel)}%` : 0 }}
                                            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
                                        />
                                    </div>
                                    <div className="w-[24%] text-xl md:text-3xl font-black tabular-nums text-slate-900">
                                        {vis ? (
                                            <>
                                                <Prosent andel={andel} telle />
                                                <span className="block text-sm md:text-lg font-semibold text-slate-600">
                                                    {formatTall(r.reddet)} av {formatTall(r.totalt)}
                                                </span>
                                            </>
                                        ) : null}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                )}
            </AnimatePresence>
            {props.kilde && (
                <div className="text-right text-sm text-slate-500">Kilde: {props.kilde}</div>
            )}
        </div>
    );
}

function Ring({
    rad,
    etter,
    forsinkelse = 0,
}: {
    rad: Omit<Rad, 'fraBeat'>;
    etter?: string;
    forsinkelse?: number;
}) {
    const andel = rad.reddet / rad.totalt;
    const R = 120;
    const omkrets = 2 * Math.PI * R;
    return (
        <div className="flex flex-col items-center">
            <svg viewBox="0 0 300 300" className="w-[min(31cqw,55cqh)]">
                <circle cx={150} cy={150} r={R} fill="none" stroke="#e2e8f0" strokeWidth={36} />
                <motion.circle
                    cx={150}
                    cy={150}
                    r={R}
                    fill="none"
                    stroke={rad.farge}
                    strokeWidth={36}
                    strokeLinecap="round"
                    transform="rotate(-90 150 150)"
                    strokeDasharray={omkrets}
                    initial={{ strokeDashoffset: omkrets }}
                    animate={{ strokeDashoffset: omkrets * (1 - bredde(andel) / 100) }}
                    transition={{ duration: 2, delay: forsinkelse, ease: [0.16, 1, 0.3, 1] }}
                />
                <text
                    x={150}
                    y={andel < 0.01 || (andel > 0.99 && andel < 1) ? 162 : 168}
                    textAnchor="middle"
                    fontSize={andel < 0.01 || (andel > 0.99 && andel < 1) ? 36 : 64}
                    fontWeight={900}
                    fill="#0f172a"
                >
                    <Prosent andel={andel} />
                </text>
            </svg>
            <div className="text-2xl md:text-3xl font-black text-slate-900 mt-2">{rad.etikett}</div>
            <div className="text-lg md:text-xl font-semibold text-slate-600">
                {formatTall(rad.reddet)} av {formatTall(rad.totalt)}
                {etter ? ` ${etter}` : ''}
            </div>
        </div>
    );
}
