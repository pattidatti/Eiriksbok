import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Etikett, Fakta, Overskrift } from './kartdeler';

/**
 * Gullet i Transvaal som et snitt gjennom bakken: gullåren under sletta, gruva, innflytterne,
 * selskapene, Jameson-raidet, Krugers nei og boernes ultimatum. Én modus, ett nytt bilde per beat.
 */

const BRITISK = '#be123c';
const BOER = '#c2410c';
const INNFLYTTER = '#1e3a8a';
const GULL = '#eab308';
const MORK = '#0f172a';

const BAKKE = 400;
/** Gullåren skrår nedover mot høyre. */
const AARE_V = 610;
const AARE_H = 740;
const aareTopp = (x: number) => AARE_V + ((AARE_H - AARE_V) * x) / 1600;

const SJAKT = 860;

const OVERSKRIFTER = [
    '1886: gull i Transvaal',
    'Uitlanders: utlendinger',
    'Hvem skal eie gullet?',
    '1896: Jameson-raidet',
    'Kruger sier nei',
    'Ultimatum',
];

/** Innflyttere som står ved gruva. */
const INNFLYTTERE = [1170, 1230, 1290, 1350, 1410, 1470, 1530, 1200, 1320, 1440];

function Menneske({ x, farge, s = 1 }: { x: number; farge: string; s?: number }) {
    return (
        <g>
            <circle cx={x} cy={BAKKE - 62 * s} r={13 * s} fill={farge} />
            <path
                d={`M ${x - 18 * s} ${BAKKE} L ${x - 14 * s} ${BAKKE - 46 * s} Q ${x} ${BAKKE - 52 * s} ${x + 14 * s} ${BAKKE - 46 * s} L ${x + 18 * s} ${BAKKE} Z`}
                fill={farge}
            />
        </g>
    );
}

/** En rytter sett fra siden, på vei mot høyre. */
function Rytter({ x }: { x: number }) {
    const y = BAKKE;
    return (
        <g>
            <ellipse cx={x} cy={y - 52} rx={44} ry={17} fill="#7c2d12" />
            <path
                d={`M ${x + 36} ${y - 60} L ${x + 62} ${y - 88} L ${x + 72} ${y - 80} L ${x + 46} ${y - 52} Z`}
                fill="#7c2d12"
            />
            {[-30, -16, 18, 32].map((d) => (
                <line
                    key={d}
                    x1={x + d}
                    y1={y - 40}
                    x2={x + d}
                    y2={y}
                    stroke="#7c2d12"
                    strokeWidth={7}
                    strokeLinecap="round"
                />
            ))}
            <path
                d={`M ${x - 10} ${y - 66} L ${x - 6} ${y - 104} L ${x + 12} ${y - 104} L ${x + 10} ${y - 66} Z`}
                fill={BRITISK}
            />
            <circle cx={x + 3} cy={y - 118} r={12} fill={BRITISK} />
        </g>
    );
}

export function BoerGull({ beat, playing }: VisualProps<{ modus?: string }>) {
    const overskrift = OVERSKRIFTER[Math.min(beat, OVERSKRIFTER.length - 1)];
    const gruve = beat >= 1;
    const dempInnflyttere = beat >= 3;

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bfdbee' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <linearGradient id="boergull-himmel" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#9cc7e4" />
                        <stop offset="1" stopColor="#e8eef2" />
                    </linearGradient>
                    <linearGradient id="boergull-jord" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#8a6a48" />
                        <stop offset="1" stopColor="#4a3626" />
                    </linearGradient>
                </defs>

                {/* Himmel, slette og snittet gjennom bakken */}
                <rect x={0} y={0} width={1600} height={BAKKE} fill="url(#boergull-himmel)" />
                <rect
                    x={0}
                    y={BAKKE}
                    width={1600}
                    height={900 - BAKKE}
                    fill="url(#boergull-jord)"
                />
                <rect x={0} y={BAKKE - 6} width={1600} height={22} fill="#a3a35a" />
                {[470, 530].map((y, i) => (
                    <path
                        key={y}
                        d={`M 0 ${y} Q 400 ${y - 18 + i * 10} 800 ${y + 6} T 1600 ${y - 4}`}
                        stroke="#6b4f35"
                        strokeWidth={4}
                        fill="none"
                        opacity={0.6}
                    />
                ))}

                {/* Gullåren */}
                <motion.polygon
                    points={`0,${AARE_V} 1600,${AARE_H} 1600,${AARE_H + 46} 0,${AARE_V + 46}`}
                    fill={GULL}
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: beat === 0 ? [0.3, 1, 0.75] : 0.9 }}
                    transition={{ duration: playing && beat === 0 ? 2.2 : 0 }}
                />
                {beat === 0 &&
                    [180, 480, 760, 1080, 1380].map((x, i) => (
                        <motion.circle
                            key={x}
                            cx={x}
                            cy={aareTopp(x) + 23}
                            r={9}
                            fill="#fffbeb"
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            style={{ transformOrigin: `${x}px ${aareTopp(x) + 23}px` }}
                            transition={{ delay: playing ? 0.6 + i * 0.25 : 0 }}
                        />
                    ))}
                {beat <= 1 && (
                    <Etikett tekst="Gull" x={200} y={aareTopp(200) - 20} farge="#713f12" str={46} />
                )}
                {beat === 0 && (
                    <Fakta
                        x={1000}
                        y={440}
                        linjer={['1886', 'gull funnet i Transvaal']}
                        bredde={540}
                        kant={GULL}
                    />
                )}
                {beat !== 3 && <Etikett tekst="Transvaal" x={1340} y={250} farge={BOER} str={46} />}

                {/* Gruva: tårnet og sjakta ned til gullåren */}
                {gruve && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: playing ? 0.8 : 0 }}
                    >
                        <rect
                            x={SJAKT - 12}
                            y={BAKKE}
                            width={24}
                            height={aareTopp(SJAKT) - BAKKE + 20}
                            fill="#1c1917"
                        />
                        <path
                            d={`M ${SJAKT - 70} ${BAKKE} L ${SJAKT} ${BAKKE - 230} L ${SJAKT + 70} ${BAKKE} M ${SJAKT - 46} ${BAKKE - 76} L ${SJAKT + 46} ${BAKKE - 76} M ${SJAKT - 24} ${BAKKE - 154} L ${SJAKT + 24} ${BAKKE - 154}`}
                            stroke="#334155"
                            strokeWidth={10}
                            fill="none"
                            strokeLinejoin="round"
                        />
                        <circle
                            cx={SJAKT}
                            cy={BAKKE - 236}
                            r={24}
                            fill="none"
                            stroke="#334155"
                            strokeWidth={8}
                        />
                    </motion.g>
                )}

                {/* Innflytterne kommer inn fra høyre */}
                {gruve &&
                    INNFLYTTERE.map((x, i) => (
                        <motion.g
                            key={i}
                            initial={beat === 1 && playing ? { opacity: 0, x: 260 } : false}
                            animate={{ opacity: dempInnflyttere ? 0.35 : 1, x: 0 }}
                            transition={{
                                duration: 1.4,
                                delay: beat === 1 && playing ? (i % 7) * 0.15 : 0,
                            }}
                        >
                            <Menneske x={x} farge={INNFLYTTER} s={i >= 7 ? 0.85 : 1} />
                        </motion.g>
                    ))}
                {beat === 1 && (
                    <Fakta
                        x={960}
                        y={440}
                        linjer={['Uitlanders', 'engelsktalende innflyttere']}
                        bredde={600}
                        kant={INNFLYTTER}
                    />
                )}

                {/* Selskapene og gullet som går opp av sjakta */}
                {beat >= 2 && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: beat === 2 ? 1 : 0.45 }}>
                        <rect
                            x={960}
                            y={BAKKE - 110}
                            width={170}
                            height={110}
                            fill="#f1f5f9"
                            stroke={MORK}
                            strokeWidth={4}
                        />
                        <path
                            d={`M 948 ${BAKKE - 110} L 1045 ${BAKKE - 165} L 1142 ${BAKKE - 110} Z`}
                            fill="#94a3b8"
                            stroke={MORK}
                            strokeWidth={4}
                        />
                        <line
                            x1={1045}
                            y1={BAKKE - 165}
                            x2={1045}
                            y2={BAKKE - 240}
                            stroke={MORK}
                            strokeWidth={5}
                        />
                        <rect x={1047} y={BAKKE - 240} width={60} height={38} fill={BRITISK} />
                        {[0, 1, 2, 3].map((i) => (
                            <circle
                                key={i}
                                cx={740 + i * 22 - (i > 1 ? 33 : 0)}
                                cy={BAKKE - 12 - (i > 1 ? 20 : 0)}
                                r={13}
                                fill={GULL}
                                stroke="#a16207"
                                strokeWidth={3}
                            />
                        ))}
                    </motion.g>
                )}
                {beat === 2 && (
                    <>
                        {[0, 1, 2].map((i) => (
                            <motion.circle
                                key={i}
                                cx={SJAKT}
                                cy={aareTopp(SJAKT)}
                                r={11}
                                fill={GULL}
                                stroke="#a16207"
                                strokeWidth={3}
                                initial={{ y: 0 }}
                                animate={{ y: BAKKE - 20 - i * 30 - aareTopp(SJAKT) }}
                                transition={{
                                    duration: playing ? 1.6 : 0,
                                    delay: playing ? i * 0.5 : 0,
                                }}
                            />
                        ))}
                        <motion.ellipse
                            cx={950}
                            cy={BAKKE - 80}
                            rx={250}
                            ry={150}
                            fill="none"
                            stroke={BRITISK}
                            strokeWidth={6}
                            strokeDasharray="16 12"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: playing ? 1.2 : 0 }}
                        />
                        <Fakta
                            x={880}
                            y={480}
                            linjer={[
                                'Britiske politikere',
                                'og store selskaper vil styre gullet',
                                'mange eid av Cecil Rhodes',
                            ]}
                            bredde={700}
                            kant={BRITISK}
                        />
                    </>
                )}

                {/* Jameson-raidet: ryttere fra britisk område, som mislykkes */}
                {beat === 3 && (
                    <>
                        <rect x={326} y={BAKKE - 150} width={12} height={150} fill={MORK} />
                        <Etikett
                            tekst="Britisk område"
                            x={30}
                            y={BAKKE - 170}
                            anker="start"
                            farge={BRITISK}
                            str={34}
                        />
                        <Etikett
                            tekst="Transvaal"
                            x={360}
                            y={BAKKE - 170}
                            anker="start"
                            farge={BOER}
                            str={34}
                        />
                        {[0, 1, 2].map((i) => (
                            <motion.g
                                key={i}
                                initial={playing ? { x: -420 } : false}
                                animate={{ x: 0 }}
                                transition={{
                                    duration: playing ? 2 : 0,
                                    ease: 'easeOut',
                                    delay: playing ? i * 0.2 : 0,
                                }}
                            >
                                <Rytter x={400 + i * 110} />
                            </motion.g>
                        ))}
                        <motion.path
                            d="M 720 200 l 80 80 M 800 200 l -80 80"
                            stroke={MORK}
                            strokeWidth={16}
                            strokeLinecap="round"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: playing ? 2.2 : 0 }}
                        />
                        <Fakta
                            x={960}
                            y={460}
                            linjer={[
                                'Jameson-raidet',
                                'angrep fra britisk område',
                                'det mislyktes',
                            ]}
                            bredde={600}
                            kant={BRITISK}
                        />
                    </>
                )}

                {/* Kruger sier nei til stemmerett for uitlanders */}
                {beat === 4 && (
                    <>
                        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <rect
                                x={250}
                                y={BAKKE - 170}
                                width={280}
                                height={170}
                                rx={10}
                                fill="#e2e8f0"
                                stroke={MORK}
                                strokeWidth={5}
                            />
                            <rect x={330} y={BAKKE - 178} width={120} height={14} fill={MORK} />
                            <rect
                                x={260}
                                y={BAKKE - 320}
                                width={260}
                                height={150}
                                fill="#ffffff"
                                stroke={MORK}
                                strokeWidth={3}
                            />
                            <text
                                x={390}
                                y={BAKKE - 262}
                                textAnchor="middle"
                                fontSize={36}
                                fontWeight={800}
                                fill={MORK}
                            >
                                Stemmerett
                            </text>
                            <text
                                x={390}
                                y={BAKKE - 214}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={700}
                                fill={MORK}
                            >
                                for uitlanders
                            </text>
                            <text
                                x={390}
                                y={BAKKE - 70}
                                textAnchor="middle"
                                fontSize={36}
                                fontWeight={800}
                                fill={MORK}
                            >
                                Valg
                            </text>
                        </motion.g>
                        <motion.g
                            initial={{ opacity: 0, scale: 1.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: playing ? 1 : 0, duration: playing ? 0.4 : 0 }}
                            style={{ transformOrigin: '660px 260px' }}
                        >
                            <rect
                                x={575}
                                y={215}
                                width={170}
                                height={90}
                                rx={12}
                                fill="#ffffff"
                                stroke={BOER}
                                strokeWidth={8}
                                transform="rotate(-10 660 260)"
                            />
                            <text
                                x={660}
                                y={282}
                                textAnchor="middle"
                                fontSize={60}
                                fontWeight={900}
                                fill={BOER}
                                transform="rotate(-10 660 260)"
                            >
                                NEI
                            </text>
                        </motion.g>
                        <Fakta
                            x={960}
                            y={460}
                            linjer={[
                                'Britene krever',
                                'stemmerett for uitlanders',
                                'Paul Kruger: nei',
                            ]}
                            bredde={560}
                            kant={BOER}
                        />
                    </>
                )}

                {/* Ultimatum: et siste krav med en frist */}
                {beat >= 5 && (
                    <>
                        <motion.g
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: playing ? 0.8 : 0 }}
                        >
                            <rect
                                x={160}
                                y={150}
                                width={520}
                                height={240}
                                rx={8}
                                fill="#fffbeb"
                                stroke={MORK}
                                strokeWidth={4}
                            />
                            <text
                                x={420}
                                y={212}
                                textAnchor="middle"
                                fontSize={46}
                                fontWeight={900}
                                fill={BOER}
                            >
                                ULTIMATUM
                            </text>
                            <text
                                x={420}
                                y={262}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={700}
                                fill={MORK}
                            >
                                fra boerne
                            </text>
                            <line
                                x1={200}
                                y1={290}
                                x2={640}
                                y2={290}
                                stroke="#cbd5e1"
                                strokeWidth={3}
                            />
                            <text
                                x={420}
                                y={355}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={900}
                                fill={MORK}
                            >
                                Frist: 11. oktober 1899
                            </text>
                        </motion.g>
                        <Fakta
                            x={960}
                            y={460}
                            linjer={['Ultimatum', 'et siste krav med en frist']}
                            bredde={600}
                            kant={BOER}
                        />
                    </>
                )}
            </svg>
            <Overskrift tekst={overskrift} />
        </div>
    );
}
