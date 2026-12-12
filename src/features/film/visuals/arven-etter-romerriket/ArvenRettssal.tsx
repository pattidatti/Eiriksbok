import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from './Overskrift';

/**
 * En rettssal i dag, i 2D, med ideene som har røtter i romerretten:
 * - beat 0: salen (dommer, anklager, den tiltalte med advokat)
 * - beat 1: likhet for loven, en vekt i balanse, men slaven i Roma står utenfor
 * - beat 2: uskyldig til det motsatte er bevist, anklageren bærer bevisene
 * - beat 3: dommeren og advokaten, utdannede jurister
 */

const B = 1600;
const H = 900;
const ROD = '#b91c1c';
const GRONN = '#15803d';
const TRE = '#7c4a2d';
const GULL = '#a16207';

const OVERSKRIFT = ['Røtter i romerretten', 'Likhet for loven', 'Uskyldig til det motsatte er bevist', 'Dommere og advokater'];

export function ArvenRettssal({ beat }: VisualProps<Record<string, never>>) {
    const vekt = beat === 1;
    const sal = vekt ? 0.18 : 1;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f3ecdf' }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                {/* Gulv og vegg */}
                <rect x={0} y={520} width={B} height={H - 520} fill="#e2d3b5" />
                <rect x={0} y={512} width={B} height={10} fill="#c9b48e" />

                <motion.g initial={false} animate={{ opacity: sal }} transition={{ duration: 0.8 }}>
                    {/* Dommerbordet bak i midten */}
                    <rect x={600} y={340} width={400} height={180} rx={10} fill={TRE} />
                    <rect x={580} y={326} width={440} height={26} rx={8} fill="#5b3420" />
                    <Figur x={800} y={300} farge="#1e293b" lys={beat === 3} />

                    {/* Anklageren til venstre */}
                    <Figur x={330} y={590} farge="#475569" lys={beat === 2} />
                    <rect x={190} y={640} width={290} height={70} rx={8} fill={TRE} />

                    {/* Den tiltalte og advokaten til høyre */}
                    <Figur x={1170} y={590} farge="#64748b" lys={beat === 2} />
                    <Figur x={1340} y={590} farge="#1e3a8a" lys={beat === 3} />
                    <rect x={1080} y={640} width={360} height={70} rx={8} fill={TRE} />
                </motion.g>

                {/* Beat 0: navn på rollene i salen */}
                {beat === 0 && (
                    <>
                        <Lapp x={800} y={590} tekst="dommer" farge="#334155" />
                        <Lapp x={335} y={790} tekst="anklager" farge="#334155" forsinkelse={0.3} />
                        <Lapp x={1260} y={790} tekst="tiltalt og advokat" farge="#334155" forsinkelse={0.6} />
                    </>
                )}

                {/* Beat 1: vekta i balanse */}
                {vekt && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
                        <rect x={790} y={250} width={20} height={460} fill={GULL} />
                        <rect x={700} y={700} width={200} height={26} rx={8} fill={GULL} />
                        <rect x={460} y={244} width={680} height={16} rx={8} fill={GULL} />
                        <circle cx={800} cy={252} r={22} fill={GULL} />
                        {/* Venstre skål: fri borger */}
                        <line x1={500} y1={260} x2={430} y2={520} stroke={GULL} strokeWidth={5} />
                        <line x1={500} y1={260} x2={570} y2={520} stroke={GULL} strokeWidth={5} />
                        <path d="M 410 520 Q 500 580 590 520 Z" fill={GULL} />
                        <Figur x={500} y={420} farge={GRONN} liten />
                        <Lapp x={500} y={640} tekst="fri borger" farge={GRONN} />
                        {/* Høyre skål: slaven, som ikke fikk de samme rettighetene */}
                        <line x1={1100} y1={260} x2={1030} y2={520} stroke={GULL} strokeWidth={5} />
                        <line x1={1100} y1={260} x2={1170} y2={520} stroke={GULL} strokeWidth={5} />
                        <path d="M 1010 520 Q 1100 580 1190 520 Z" fill={GULL} />
                        <Figur x={1100} y={420} farge="#94a3b8" liten />
                        <Lapp x={1100} y={640} tekst="slave" farge="#64748b" />
                        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6, duration: 0.5 }}>
                            <Kryss x={1250} y={410} />
                            <Lapp x={1100} y={760} tekst="I Roma: ikke for slaver" farge={ROD} />
                        </motion.g>
                        <Lapp x={800} y={190} tekst="Idéen: loven gjelder likt for alle" farge="#334155" />
                    </motion.g>
                )}

                {/* Beat 2: den tiltalte er uskyldig, anklageren må bevise */}
                {beat === 2 && (
                    <>
                        <motion.g initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                            {[0, 1, 2].map((i) => (
                                <rect
                                    key={i}
                                    x={270 + i * 14}
                                    y={410 - i * 22}
                                    width={110}
                                    height={80}
                                    rx={6}
                                    fill="#fff"
                                    stroke="#475569"
                                    strokeWidth={4}
                                />
                            ))}
                            <Lapp x={340} y={350} tekst="bevis" farge="#475569" />
                        </motion.g>
                        <Lapp x={335} y={790} tekst="anklageren må bevise" farge={ROD} forsinkelse={0.8} />
                        <Lapp x={1170} y={470} tekst="uskyldig" farge={GRONN} forsinkelse={1.4} />
                        <Lapp x={1260} y={790} tekst="den som nekter, trenger ikke bevise" farge="#334155" forsinkelse={2} bred />
                    </>
                )}

                {/* Beat 3: utdannede jurister */}
                {beat === 3 && (
                    <>
                        <Lapp x={800} y={590} tekst="dommer: tolker loven" farge={GULL} />
                        <Lapp x={1300} y={790} tekst="advokat: forsvarer" farge="#1e3a8a" forsinkelse={0.8} />
                        <Lapp x={400} y={790} tekst="begge: utdannede jurister" farge="#334155" forsinkelse={1.6} />
                    </>
                )}
            </svg>
            <Overskrift tekst={OVERSKRIFT[Math.min(beat, 3)]} />
        </div>
    );
}

function Figur({ x, y, farge, lys, liten }: { x: number; y: number; farge: string; lys?: boolean; liten?: boolean }) {
    const s = liten ? 0.8 : 1;
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            {lys && <circle cx={0} cy={-20} r={92} fill="#fde68a" opacity={0.7} />}
            <circle cx={0} cy={-62} r={30} fill="#f1c9a5" stroke={farge} strokeWidth={4} />
            <path d="M -48 50 L -48 -6 Q -48 -28 -24 -28 L 24 -28 Q 48 -28 48 -6 L 48 50 Z" fill={farge} />
        </g>
    );
}

function Kryss({ x, y }: { x: number; y: number }) {
    return (
        <g stroke={ROD} strokeWidth={12} strokeLinecap="round">
            <line x1={x - 30} y1={y - 30} x2={x + 30} y2={y + 30} />
            <line x1={x + 30} y1={y - 30} x2={x - 30} y2={y + 30} />
        </g>
    );
}

function Lapp({
    x,
    y,
    tekst,
    farge,
    forsinkelse = 0,
    bred,
}: {
    x: number;
    y: number;
    tekst: string;
    farge: string;
    forsinkelse?: number;
    bred?: boolean;
}) {
    const fs = bred ? 30 : 34;
    const b = tekst.length * fs * 0.62 + 48;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: forsinkelse, duration: 0.5 }}>
            <rect x={x - b / 2} y={y - 38} width={b} height={60} rx={14} fill={farge} stroke="#fff" strokeWidth={3} />
            <text x={x} y={y + 4} textAnchor="middle" fontSize={fs} fontWeight={800} fill="#fff">
                {tekst}
            </text>
        </motion.g>
    );
}
