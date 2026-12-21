import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Overskrift, Tekst, Vis } from './felles';

/**
 * Egen skrift og egne dronninger.
 * Beat 0: egyptiske bildetegn. 1: 23 meroittiske bokstaver (tegnet som skisse, ikke ekte tegn).
 * 2: uttalen kjenner vi, betydningen ikke. 3: kandaken. 4: Amanirenas mot Romerriket.
 * 5: fredsavtalen med Augustus.
 */

const KUSJ = '#b45309';
const ROMA = '#991b1b';

const OVERSKRIFT = [
    'Før: egyptiske hieroglyfer, altså bildetegn',
    'Meroittisk: et eget alfabet på 23 bokstaver',
    'Uttalen kjenner vi. Betydningen ikke',
    'Kandake: en kvinnelig hersker i Kusj',
    'Kandake Amanirenas mot Romerriket',
    'Fred med keiser Augustus',
];

/** Strekene i hvert tegn: en loddrett strek pluss én eller to små former. Aldri et kors. */
function Tegn({ n }: { n: number }) {
    const a = n % 5;
    const b = Math.floor(n / 5) % 4;
    const strek = '#1e293b';
    return (
        <g stroke={strek} strokeWidth={6} fill="none" strokeLinecap="round">
            <line x1={0} y1={-28} x2={0} y2={28} />
            {a === 0 && <path d="M 0 -28 Q 22 -28 22 -10" />}
            {a === 1 && <path d="M 0 -28 Q -22 -28 -22 -10" />}
            {a === 2 && <circle cx={18} cy={14} r={9} />}
            {a === 3 && <path d="M 0 28 L 20 8" />}
            {a === 4 && <path d="M 0 0 Q 20 -6 20 -24" />}
            {b === 1 && <circle cx={-18} cy={20} r={4} fill={strek} />}
            {b === 2 && <path d="M -20 28 L -8 28" />}
            {b === 3 && <circle cx={-16} cy={-6} r={4} fill={strek} />}
        </g>
    );
}

/** Egyptiske bildetegn: fugl, øye, vann og sol. */
function Bildetegn({ x, y, hvilket }: { x: number; y: number; hvilket: number }) {
    const f = '#1e3a8a';
    return (
        <g transform={`translate(${x} ${y})`} fill={f} stroke={f} strokeWidth={4}>
            {hvilket === 0 && (
                <path d="M -40 20 Q -10 -30 30 -20 L 44 -24 L 34 -12 Q 20 20 -40 20 Z M -10 20 L -14 40 M 6 20 L 4 40" />
            )}
            {hvilket === 1 && (
                <>
                    <path d="M -44 0 Q 0 -34 44 0 Q 0 34 -44 0 Z" fill="none" />
                    <circle cx={0} cy={0} r={12} />
                </>
            )}
            {hvilket === 2 && (
                <path
                    d="M -44 -12 l 11 -10 l 11 10 l 11 -10 l 11 10 l 11 -10 l 11 10 l 11 -10 M -44 14 l 11 -10 l 11 10 l 11 -10 l 11 10 l 11 -10 l 11 10 l 11 -10"
                    fill="none"
                />
            )}
            {hvilket === 3 && (
                <>
                    <circle cx={0} cy={0} r={30} fill="none" strokeWidth={6} />
                    <circle cx={0} cy={0} r={7} />
                </>
            )}
        </g>
    );
}

function Dronning({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            {/* Kappe */}
            <path d="M -110 300 L -50 40 L 50 40 L 110 300 Z" fill={KUSJ} />
            <path d="M -50 40 L 50 40 L 40 90 L -40 90 Z" fill="#eab308" />
            {/* Hode */}
            <circle cx={0} cy={0} r={46} fill="#5b3a22" />
            {/* Krone */}
            <path
                d="M -40 -34 L -40 -78 L -18 -56 L 0 -92 L 18 -56 L 40 -78 L 40 -34 Z"
                fill="#eab308"
                stroke="#fff"
                strokeWidth={4}
            />
        </g>
    );
}

function Romersk({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-7} y={-120} width={14} height={420} fill="#57534e" />
            {/* Ørn på toppen, enkel */}
            <path
                d="M -60 -120 Q -30 -170 0 -140 Q 30 -170 60 -120 Q 30 -136 0 -120 Q -30 -136 -60 -120 Z"
                fill="#ca8a04"
            />
            <rect
                x={-80}
                y={-90}
                width={160}
                height={120}
                rx={8}
                fill={ROMA}
                stroke="#ca8a04"
                strokeWidth={6}
            />
            <text x={0} y={-16} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fde68a">
                SPQR
            </text>
        </g>
    );
}

export function KusjKandake({ beat }: VisualProps) {
    const tekst = OVERSKRIFT[Math.min(beat, OVERSKRIFT.length - 1)];
    const skrift = beat <= 2;
    const kol = 8;
    const rute = 92;
    const gap = 22;
    const startX = B / 2 - (kol * rute + (kol - 1) * gap) / 2 + rute / 2;

    return (
        <Flate bakgrunn="#f4ead8">
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                {skrift && (
                    <>
                        {/* Bildetegnene */}
                        <motion.g
                            initial={false}
                            animate={{ opacity: beat === 0 ? 1 : 0.18 }}
                            transition={{ duration: 0.6 }}
                        >
                            <rect
                                x={420}
                                y={180}
                                width={760}
                                height={140}
                                rx={24}
                                fill="#fff"
                                stroke="#1e3a8a"
                                strokeWidth={5}
                            />
                            {[0, 1, 2, 3].map((i) => (
                                <Bildetegn key={i} x={520 + i * 190} y={250} hvilket={i} />
                            ))}
                        </motion.g>
                        {beat === 0 && (
                            <Tekst x={800} y={410} storrelse={40} farge="#1e3a8a">
                                Egyptisk skrift: tegnene er små bilder
                            </Tekst>
                        )}
                        {/* De 23 bokstavene */}
                        <Vis synlig={beat >= 1}>
                            {Array.from({ length: 23 }, (_, i) => {
                                const r = Math.floor(i / kol);
                                const k = i % kol;
                                const cx = startX + k * (rute + gap);
                                const cy = 400 + r * (rute + gap);
                                return (
                                    <motion.g
                                        key={i}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.06 * i, duration: 0.3 }}
                                    >
                                        <rect
                                            x={cx - rute / 2}
                                            y={cy - rute / 2}
                                            width={rute}
                                            height={rute}
                                            rx={14}
                                            fill="#fffbeb"
                                            stroke={KUSJ}
                                            strokeWidth={4}
                                        />
                                        <g transform={`translate(${cx} ${cy})`}>
                                            <Tegn n={i * 7 + 3} />
                                        </g>
                                    </motion.g>
                                );
                            })}
                            <Tekst x={1290} y={655} storrelse={64} anker="start" farge={KUSJ}>
                                23
                            </Tekst>
                            <Tekst x={1290} y={700} storrelse={30} anker="start" farge={KUSJ}>
                                bokstaver
                            </Tekst>
                            <text
                                x={800}
                                y={880}
                                textAnchor="middle"
                                fontSize={32}
                                fontWeight={600}
                                fill="#475569"
                            >
                                Tegnene her er en skisse, ikke ekte meroittiske tegn
                            </text>
                        </Vis>
                        <Vis synlig={beat === 2}>
                            <rect
                                x={250}
                                y={740}
                                width={500}
                                height={90}
                                rx={20}
                                fill="#fff"
                                stroke={FARGE.gronn}
                                strokeWidth={5}
                            />
                            <text
                                x={500}
                                y={800}
                                textAnchor="middle"
                                fontSize={40}
                                fontWeight={800}
                                fill={FARGE.gronn}
                            >
                                Uttale: kjent
                            </text>
                            <rect
                                x={850}
                                y={740}
                                width={500}
                                height={90}
                                rx={20}
                                fill="#fff"
                                stroke={FARGE.rod}
                                strokeWidth={5}
                            />
                            <text
                                x={1100}
                                y={800}
                                textAnchor="middle"
                                fontSize={40}
                                fontWeight={800}
                                fill={FARGE.rod}
                            >
                                Betydning: ukjent
                            </text>
                        </Vis>
                    </>
                )}
                {!skrift && (
                    <>
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6 }}
                        >
                            <Dronning x={beat >= 4 ? 420 : 800} y={420} />
                        </motion.g>
                        <Tekst x={beat >= 4 ? 420 : 800} y={790} storrelse={40} farge={KUSJ}>
                            {beat >= 4
                                ? 'Amanirenas, kandake i Kusj'
                                : 'Kandake: kvinnelig hersker i Kusj'}
                        </Tekst>
                        <Vis synlig={beat >= 4}>
                            <Romersk x={1180} y={400} />
                            <Tekst x={1180} y={790} storrelse={40} farge={ROMA}>
                                Romerriket
                            </Tekst>
                        </Vis>
                        <Vis synlig={beat >= 5}>
                            <motion.g
                                initial={{ y: 30 }}
                                animate={{ y: 0 }}
                                transition={{ duration: 0.8 }}
                            >
                                <rect
                                    x={620}
                                    y={360}
                                    width={360}
                                    height={190}
                                    rx={18}
                                    fill="#fef3c7"
                                    stroke="#a16207"
                                    strokeWidth={6}
                                />
                                <text
                                    x={800}
                                    y={430}
                                    textAnchor="middle"
                                    fontSize={38}
                                    fontWeight={800}
                                    fill="#78350f"
                                >
                                    Fredsavtale
                                </text>
                                <text
                                    x={800}
                                    y={485}
                                    textAnchor="middle"
                                    fontSize={30}
                                    fontWeight={700}
                                    fill="#78350f"
                                >
                                    med keiser Augustus
                                </text>
                            </motion.g>
                            <Tekst x={800} y={640} storrelse={40} farge={KUSJ}>
                                Romerne fikk ikke Kusj
                            </Tekst>
                        </Vis>
                    </>
                )}
            </svg>
            <Overskrift tekst={tekst} />
        </Flate>
    );
}
