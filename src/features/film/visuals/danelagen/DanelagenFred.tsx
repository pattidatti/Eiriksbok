import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Fra seier til fred, 878-880. Én scene som skifter per beat:
 *
 *  0: Edington, mai 878: to skjoldrader, vikingenes rad trekker seg unna
 *  1: Guthrum ved et dåpskar: han blir kristen
 *  2: Guthrum går til et hus i East Anglia
 *  3: Alfred og Guthrum med en avtale der grensen tegnes opp
 *
 * Blått er Alfred og engelskmennene, rødt er vikingene, som på kartene i filmen.
 * Ingen vold: slaget vises bare som skjold som trekker seg tilbake.
 */

const BLA = '#1d4ed8';
const ROD = '#b91c1c';
const BAKKE = 720;

const TITLER = [
    { tittel: 'Slaget ved Edington, mai 878', under: 'Alfred vinner' },
    { tittel: 'Guthrum lar seg døpe', under: 'han blir kristen' },
    { tittel: 'Guthrum slår seg ned', under: 'i East Anglia' },
    { tittel: 'Rundt 880: fred med en grense', under: 'Alfred og Guthrum blir enige' },
];

export function DanelagenFred({ beat }: VisualProps) {
    const b = Math.min(beat, 3);
    const t = TITLER[b];
    return (
        <div className="absolute inset-0" style={{ background: '#f6f1e4' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {/* Bakken */}
                <rect x={0} y={BAKKE} width={1600} height={180} fill="#cbd5a3" />
                <line x1={0} y1={BAKKE} x2={1600} y2={BAKKE} stroke="#8a9a5b" strokeWidth={4} />

                <motion.text
                    key={t.tittel}
                    x={800}
                    y={110}
                    textAnchor="middle"
                    fontSize={62}
                    fontWeight={900}
                    fill="#1c1917"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    {t.tittel}
                </motion.text>
                <motion.text
                    key={t.under}
                    x={800}
                    y={168}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={700}
                    fill="#475569"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                >
                    {t.under}
                </motion.text>

                {b === 0 && <Slaget />}
                {b === 1 && <Daapen />}
                {b === 2 && <Bosetting />}
                {b === 3 && <Avtalen />}
            </svg>
        </div>
    );
}

/* ---------- figurer ---------- */

function Person({ x, farge, navn }: { x: number; farge: string; navn?: string }) {
    return (
        <g>
            <circle
                cx={x}
                cy={BAKKE - 250}
                r={38}
                fill="#f2d3b1"
                stroke="#1c1917"
                strokeWidth={4}
            />
            <path
                d={`M ${x - 62} ${BAKKE} L ${x - 46} ${BAKKE - 200} Q ${x} ${BAKKE - 222} ${x + 46} ${BAKKE - 200} L ${x + 62} ${BAKKE} Z`}
                fill={farge}
                stroke="#1c1917"
                strokeWidth={4}
            />
            {navn && (
                <>
                    <rect
                        x={x - navn.length * 13 - 22}
                        y={BAKKE + 30}
                        width={navn.length * 26 + 44}
                        height={64}
                        rx={14}
                        fill="#ffffff"
                        stroke={farge}
                        strokeWidth={4}
                    />
                    <text
                        x={x}
                        y={BAKKE + 74}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={800}
                        fill={farge}
                    >
                        {navn}
                    </text>
                </>
            )}
        </g>
    );
}

function Skjold({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g>
            <circle cx={x} cy={y} r={58} fill={farge} stroke="#1c1917" strokeWidth={5} />
            <circle
                cx={x}
                cy={y}
                r={40}
                fill="none"
                stroke="#ffffff"
                strokeWidth={4}
                opacity={0.6}
            />
            <circle cx={x} cy={y} r={14} fill="#e5e7eb" stroke="#1c1917" strokeWidth={3} />
        </g>
    );
}

/* ---------- beat 0: slaget ---------- */

function Slaget() {
    const xs = [0, 1, 2, 3, 4];
    return (
        <>
            {/* Alfreds rad står */}
            {xs.map((i) => (
                <motion.g
                    key={`a${i}`}
                    initial={{ opacity: 0, x: -120 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1, duration: 0.7 }}
                >
                    <Skjold x={260 + i * 125} y={BAKKE - 80} farge={BLA} />
                </motion.g>
            ))}
            {/* Vikingenes rad trekker seg unna */}
            {xs.map((i) => (
                <motion.g
                    key={`v${i}`}
                    initial={{ opacity: 1, x: -140 }}
                    animate={{ opacity: 0.35, x: 50 + i * 20 }}
                    transition={{ delay: 1 + i * 0.12, duration: 1.6, ease: 'easeOut' }}
                >
                    <Skjold x={860 + i * 120} y={BAKKE - 80} farge={ROD} />
                </motion.g>
            ))}
            <rect
                x={250}
                y={420}
                width={420}
                height={70}
                rx={16}
                fill="#ffffff"
                stroke={BLA}
                strokeWidth={4}
            />
            <text x={460} y={468} textAnchor="middle" fontSize={40} fontWeight={800} fill={BLA}>
                Alfreds hær
            </text>
            <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.4, duration: 0.6 }}
            >
                <rect
                    x={1000}
                    y={420}
                    width={420}
                    height={70}
                    rx={16}
                    fill="#ffffff"
                    stroke={ROD}
                    strokeWidth={4}
                />
                <text
                    x={1210}
                    y={468}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill={ROD}
                >
                    Vikinghæren
                </text>
            </motion.g>
        </>
    );
}

/* ---------- beat 1: dåpen ---------- */

function Daapen() {
    const font = 1000;
    return (
        <>
            <motion.g
                initial={{ opacity: 0, x: -60 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
            >
                <Person x={640} farge={ROD} navn="Guthrum" />
            </motion.g>
            {/* Et dåpskar av stein på en fot */}
            <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
            >
                <rect
                    x={font - 40}
                    y={BAKKE - 180}
                    width={80}
                    height={180}
                    fill="#a8a29e"
                    stroke="#44403c"
                    strokeWidth={4}
                />
                <path
                    d={`M ${font - 130} ${BAKKE - 250} L ${font + 130} ${BAKKE - 250} L ${font + 90} ${BAKKE - 170} L ${font - 90} ${BAKKE - 170} Z`}
                    fill="#d6d3d1"
                    stroke="#44403c"
                    strokeWidth={4}
                />
                <ellipse
                    cx={font}
                    cy={BAKKE - 250}
                    rx={130}
                    ry={20}
                    fill="#60a5fa"
                    stroke="#44403c"
                    strokeWidth={4}
                />
            </motion.g>
            {/* Vann som øses over hodet */}
            {[0, 1, 2].map((i) => (
                <motion.circle
                    key={i}
                    cx={640 + (i - 1) * 22}
                    cy={BAKKE - 330}
                    r={11}
                    fill="#3b82f6"
                    initial={{ opacity: 0, y: -40 }}
                    animate={{ opacity: [0, 1, 1], y: [-40, 0, 30] }}
                    transition={{ delay: 1.2 + i * 0.2, duration: 1.2 }}
                />
            ))}
            <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6, duration: 0.6 }}
            >
                <rect
                    x={920}
                    y={360}
                    width={160}
                    height={70}
                    rx={16}
                    fill="#ffffff"
                    stroke="#44403c"
                    strokeWidth={4}
                />
                <text
                    x={1000}
                    y={408}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#44403c"
                >
                    dåp
                </text>
            </motion.g>
        </>
    );
}

/* ---------- beat 2: til East Anglia ---------- */

function Bosetting() {
    const hus = 1220;
    return (
        <>
            <path
                d={`M 420 ${BAKKE + 10} L ${hus - 120} ${BAKKE + 10}`}
                stroke="#78716c"
                strokeWidth={6}
                strokeDasharray="18 16"
                opacity={0.6}
            />
            <motion.g
                initial={{ x: 0 }}
                animate={{ x: 380 }}
                transition={{ duration: 2.2, ease: 'easeInOut' }}
            >
                <Person x={480} farge={ROD} navn="Guthrum" />
            </motion.g>
            {/* Langhus */}
            <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7 }}
            >
                <rect
                    x={hus - 40}
                    y={BAKKE - 190}
                    width={330}
                    height={190}
                    fill="#7c4a2d"
                    stroke="#1c1917"
                    strokeWidth={4}
                />
                <path
                    d={`M ${hus - 80} ${BAKKE - 180} L ${hus + 125} ${BAKKE - 330} L ${hus + 330} ${BAKKE - 180} Z`}
                    fill="#c8a24a"
                    stroke="#1c1917"
                    strokeWidth={4}
                />
                <rect x={hus + 95} y={BAKKE - 110} width={60} height={110} fill="#3f2a1d" />
            </motion.g>
            <rect
                x={hus - 40}
                y={BAKKE + 30}
                width={330}
                height={64}
                rx={14}
                fill="#ffffff"
                stroke="#15803d"
                strokeWidth={4}
            />
            <text
                x={hus + 125}
                y={BAKKE + 74}
                textAnchor="middle"
                fontSize={40}
                fontWeight={800}
                fill="#15803d"
            >
                East Anglia
            </text>
        </>
    );
}

/* ---------- beat 3: avtalen ---------- */

function Avtalen() {
    const dx = 800;
    const dy = 300;
    return (
        <>
            <motion.g
                initial={{ opacity: 0, x: -60 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7 }}
            >
                <Person x={300} farge={BLA} navn="Alfred" />
            </motion.g>
            <motion.g
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7 }}
            >
                <Person x={1300} farge={ROD} navn="Guthrum" />
            </motion.g>
            {/* Avtalen: et pergament der grensen tegnes */}
            <motion.g
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
            >
                <rect
                    x={dx - 260}
                    y={dy - 40}
                    width={520}
                    height={400}
                    rx={10}
                    fill="#fffbeb"
                    stroke="#92400e"
                    strokeWidth={5}
                />
                <text
                    x={dx}
                    y={dy + 20}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#92400e"
                >
                    Avtalen
                </text>
                <text
                    x={dx - 150}
                    y={dy + 300}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={800}
                    fill={BLA}
                >
                    Wessex
                </text>
                <text
                    x={dx + 140}
                    y={dy + 120}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill={ROD}
                >
                    Danelagen
                </text>
            </motion.g>
            <motion.path
                d={`M ${dx - 220} ${dy + 60} C ${dx - 120} ${dy + 120}, ${dx - 40} ${dy + 180}, ${dx + 20} ${dy + 230} S ${dx + 160} ${dy + 300}, ${dx + 230} ${dy + 330}`}
                fill="none"
                stroke="#1c1917"
                strokeWidth={9}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 1.2, duration: 1.8 }}
            />
        </>
    );
}
