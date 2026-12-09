import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Rom i snitt, sett forfra.
 *
 * - «kirker»: tre kirkerom side om side, slik artikkelen åpner: ikonveggen og gresk sang, gull
 *   og røkelse, hvitkalkede vegger med preken og salmer. Rommene får ikke navn på kirkesamfunn,
 *   for artikkelen sier det ikke om akkurat disse tre.
 * - «riksdag»: Luther i Worms, 1521. Keiseren og fyrstene, og Luther som ikke tar tilbake.
 */

type Modus = 'kirker' | 'riksdag';

const B = 1600;
const H = 900;

const Vis = ({ nar, children }: { nar: boolean; children: ReactNode }) =>
    nar ? (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    ) : null;

/** En enkel figur sett forfra, med føttene i (x, y). */
function Figur({
    x,
    y,
    s = 1,
    kappe,
    hode = '#f2c9a0',
    krone = false,
    tonsur = false,
}: {
    x: number;
    y: number;
    s?: number;
    kappe: string;
    hode?: string;
    krone?: boolean;
    tonsur?: boolean;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M -34 0 L -24 -92 Q 0 -108 24 -92 L 34 0 Z" fill={kappe} />
            <circle cy={-122} r={26} fill={hode} />
            {tonsur && (
                <path
                    d="M -26 -128 A 26 26 0 0 1 26 -128 L 18 -134 A 18 12 0 0 0 -18 -134 Z"
                    fill="#5b3a1e"
                />
            )}
            {krone && (
                <path
                    d="M -24 -142 L -24 -166 L -12 -152 L 0 -170 L 12 -152 L 24 -166 L 24 -142 Z"
                    fill="#f59e0b"
                    stroke="#92400e"
                    strokeWidth={3}
                />
            )}
        </g>
    );
}

function Etikett({
    x,
    y,
    tekst,
    farge = FARGE.tekst,
    str = 34,
}: {
    x: number;
    y: number;
    tekst: string;
    farge?: string;
    str?: number;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={8}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

/** Rom 1: kuppel, ikonvegg, prester som synger. */
function Rom1({ x }: { x: number }) {
    const ikoner = [];
    for (let r = 0; r < 3; r++)
        for (let k = 0; k < 4; k++) {
            const ix = x + 70 + k * 86;
            const iy = 400 + r * 104;
            ikoner.push(
                <g key={`${r}-${k}`}>
                    <rect
                        x={ix}
                        y={iy}
                        width={70}
                        height={90}
                        rx={6}
                        fill="#fcd34d"
                        stroke="#b45309"
                        strokeWidth={4}
                    />
                    <rect
                        x={ix + 8}
                        y={iy + 8}
                        width={54}
                        height={74}
                        rx={4}
                        fill={['#1e3a8a', '#7f1d1d', '#14532d'][(r + k) % 3]}
                    />
                    <circle cx={ix + 35} cy={iy + 34} r={13} fill="#fde68a" />
                    <circle
                        cx={ix + 35}
                        cy={iy + 34}
                        r={19}
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth={4}
                    />
                    <path
                        d={`M ${ix + 20} ${iy + 80} L ${ix + 26} ${iy + 52} L ${ix + 44} ${iy + 52} L ${ix + 50} ${iy + 80} Z`}
                        fill="#fde68a"
                        opacity={0.7}
                    />
                </g>
            );
        }
    return (
        <g>
            <path
                d={`M ${x} 820 L ${x} 330 L ${x + 120} 330 A 120 120 0 0 1 ${x + 360} 330 L ${x + 480} 330 L ${x + 480} 820 Z`}
                fill="#fef3c7"
                stroke="#92400e"
                strokeWidth={5}
            />
            <path
                d={`M ${x + 240} 210 L ${x + 240} 160 M ${x + 222} 178 L ${x + 258} 178 M ${x + 226} 196 L ${x + 254} 188`}
                stroke="#92400e"
                strokeWidth={6}
                strokeLinecap="round"
            />
            {ikoner}
            <Figur x={x + 150} y={800} s={0.75} kappe="#fbbf24" />
            <Figur x={x + 330} y={800} s={0.75} kappe="#fbbf24" />
            {[0, 1, 2].map((i) => (
                <text
                    key={i}
                    x={x + 200 + i * 40}
                    y={700 - (i % 2) * 24}
                    fontSize={44}
                    fill="#1e3a8a"
                    fontWeight={900}
                >
                    ♪
                </text>
            ))}
        </g>
    );
}

/** Rom 2: spissbuet tak, gyllen altertavle, røkelse. */
function Rom2({ x, beat }: { x: number; beat: number }) {
    return (
        <g>
            <path
                d={`M ${x} 820 L ${x} 360 L ${x + 240} 210 L ${x + 480} 360 L ${x + 480} 820 Z`}
                fill="#ede9fe"
                stroke="#57534e"
                strokeWidth={5}
            />
            <path
                d={`M ${x + 150} 640 L ${x + 150} 420 Q ${x + 240} 330 ${x + 330} 420 L ${x + 330} 640 Z`}
                fill="#fbbf24"
                stroke="#b45309"
                strokeWidth={6}
            />
            {[0, 1, 2, 3, 4].map((i) => (
                <line
                    key={i}
                    x1={x + 240}
                    y1={470}
                    x2={x + 240 + Math.cos(-Math.PI * (0.1 + i * 0.2)) * 70}
                    y2={470 + Math.sin(-Math.PI * (0.1 + i * 0.2)) * 70}
                    stroke="#fff7d6"
                    strokeWidth={6}
                />
            ))}
            <circle cx={x + 240} cy={470} r={24} fill="#fff7d6" />
            <rect
                x={x + 120}
                y={640}
                width={240}
                height={60}
                fill="#e7e5e4"
                stroke="#57534e"
                strokeWidth={4}
            />
            {[x + 140, x + 340].map((cx) => (
                <g key={cx}>
                    <rect
                        x={cx - 6}
                        y={590}
                        width={12}
                        height={50}
                        fill="#fef3c7"
                        stroke="#a16207"
                        strokeWidth={2}
                    />
                    <ellipse cx={cx} cy={582} rx={6} ry={10} fill="#f97316" />
                </g>
            ))}
            {/* Røkelseskaret med røyk. */}
            <line x1={x + 400} y1={560} x2={x + 400} y2={700} stroke="#a16207" strokeWidth={4} />
            <ellipse cx={x + 400} cy={712} rx={22} ry={16} fill="#ca8a04" />
            {[0, 1, 2].map((i) => (
                <motion.path
                    key={i}
                    d={`M ${x + 400 + i * 8} 690 q -30 -50 0 -100 q 30 -50 0 -100`}
                    fill="none"
                    stroke="#a8a29e"
                    strokeWidth={8}
                    strokeLinecap="round"
                    initial={{ opacity: 0.15 }}
                    animate={{ opacity: beat === 2 ? 0.75 : 0.35 }}
                    transition={{ duration: 0.8, delay: i * 0.2 }}
                />
            ))}
        </g>
    );
}

/** Rom 3: hvitkalket, prekestol, salmetavle, benker. */
function Rom3({ x }: { x: number }) {
    return (
        <g>
            <path
                d={`M ${x} 820 L ${x} 360 L ${x + 240} 230 L ${x + 480} 360 L ${x + 480} 820 Z`}
                fill="#ffffff"
                stroke="#64748b"
                strokeWidth={5}
            />
            {/* Prekestol med en som preker. */}
            <Figur x={x + 130} y={560} s={0.7} kappe="#1f2937" />
            <path
                d={`M ${x + 70} 540 L ${x + 190} 540 L ${x + 175} 640 L ${x + 85} 640 Z`}
                fill="#a16207"
                stroke="#713f12"
                strokeWidth={4}
            />
            <rect x={x + 120} y={640} width={20} height={70} fill="#713f12" />
            {/* Salmetavle. */}
            <rect x={x + 330} y={400} width={110} height={150} rx={6} fill="#1e293b" />
            {[0, 1, 2, 3].map((i) => (
                <rect
                    key={i}
                    x={x + 348}
                    y={418 + i * 34}
                    width={74}
                    height={18}
                    rx={3}
                    fill="#f8fafc"
                />
            ))}
            {/* Benker med folk som synger. */}
            {[0, 1].map((r) => (
                <g key={r}>
                    <rect x={x + 220} y={700 + r * 50} width={230} height={16} fill="#a16207" />
                    {[0, 1, 2].map((k) => (
                        <circle
                            key={k}
                            cx={x + 260 + k * 70}
                            cy={680 + r * 50}
                            r={16}
                            fill="#f2c9a0"
                        />
                    ))}
                </g>
            ))}
            <text x={x + 380} y={640} fontSize={44} fill="#334155" fontWeight={900}>
                ♪
            </text>
        </g>
    );
}

/** Bibelen, en åpen bok. */
function Bok({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M 0 0 Q -30 -12 -60 0 L -60 44 Q -30 32 0 44 Z"
                fill="#fef9c3"
                stroke="#713f12"
                strokeWidth={4}
            />
            <path
                d="M 0 0 Q 30 -12 60 0 L 60 44 Q 30 32 0 44 Z"
                fill="#fef9c3"
                stroke="#713f12"
                strokeWidth={4}
            />
        </g>
    );
}

const ROM_X = [50, 560, 1070];

const ETIKETT: Record<number, { rom: number; linjer: string[] }> = {
    1: { rom: 0, linjer: ['Gresk sang og en vegg', 'av ikoner: malte helgenbilder'] },
    2: { rom: 1, linjer: ['Røkelse og', 'en altertavle av gull'] },
    3: { rom: 2, linjer: ['Hvitkalkede vegger,', 'preken og salmer'] },
};

function Kirker({ beat }: { beat: number }) {
    const aktiv = (i: number) => beat === 0 || beat >= 4 || ETIKETT[beat]?.rom === i;
    const e = ETIKETT[beat];
    return (
        <>
            <rect x={0} y={820} width={B} height={80} fill="#d6c7ae" />
            {[0, 1, 2].map((i) => (
                <motion.g
                    key={i}
                    animate={{ opacity: aktiv(i) ? 1 : 0.3 }}
                    transition={{ duration: 0.6 }}
                >
                    {i === 0 && <Rom1 x={ROM_X[0]} />}
                    {i === 1 && <Rom2 x={ROM_X[1]} beat={beat} />}
                    {i === 2 && <Rom3 x={ROM_X[2]} />}
                </motion.g>
            ))}
            <Vis nar={beat === 0}>
                {[0, 1, 2].map((i) => (
                    <Etikett key={i} x={ROM_X[i] + 240} y={870} tekst={`Kirke ${i + 1}`} str={40} />
                ))}
            </Vis>
            {e && (
                <motion.g
                    key={beat}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    <rect
                        x={ROM_X[e.rom] - 10}
                        y={826}
                        width={500}
                        height={70}
                        rx={14}
                        fill="#ffffff"
                    />
                    <text
                        x={ROM_X[e.rom] + 240}
                        y={856}
                        textAnchor="middle"
                        fontSize={27}
                        fontWeight={800}
                        fill={FARGE.tekst}
                    >
                        {e.linjer[0]}
                    </text>
                    <text
                        x={ROM_X[e.rom] + 240}
                        y={886}
                        textAnchor="middle"
                        fontSize={27}
                        fontWeight={800}
                        fill={FARGE.tekst}
                    >
                        {e.linjer[1]}
                    </text>
                </motion.g>
            )}
            <Vis nar={beat >= 4}>
                {[0, 1, 2].map((i) => (
                    <g key={i}>
                        <Bok x={ROM_X[i] + 240} y={832} />
                        <Etikett
                            x={ROM_X[i] + 380}
                            y={870}
                            tekst="Bibelen"
                            farge="#713f12"
                            str={34}
                        />
                    </g>
                ))}
            </Vis>
        </>
    );
}

function Riksdag({ beat }: { beat: number }) {
    const hall = beat >= 1;
    return (
        <>
            <motion.g animate={{ opacity: hall ? 1 : 0.25 }} transition={{ duration: 0.8 }}>
                <rect
                    x={100}
                    y={180}
                    width={1400}
                    height={560}
                    fill="#f1e7d3"
                    stroke="#78716c"
                    strokeWidth={5}
                />
                {[260, 560, 1040, 1340].map((cx) => (
                    <path
                        key={cx}
                        d={`M ${cx - 70} 740 L ${cx - 70} 330 A 70 70 0 0 1 ${cx + 70} 330 L ${cx + 70} 740`}
                        fill="#e7dcc4"
                        stroke="#a8a29e"
                        strokeWidth={3}
                    />
                ))}
                {/* Tronen og keiseren. */}
                <rect x={740} y={360} width={120} height={200} rx={12} fill="#7f1d1d" />
                <Figur x={800} y={560} s={1.05} kappe="#991b1b" krone />
                {/* Fyrstene på hver side. */}
                {[380, 480, 580, 1020, 1120, 1220].map((fx) => (
                    <Figur key={fx} x={fx} y={600} s={0.75} kappe="#1e3a8a" />
                ))}
                <rect x={100} y={740} width={1400} height={30} fill="#a8a29e" />
            </motion.g>
            <Vis nar={hall}>
                <Etikett x={800} y={230} tekst="keiseren" str={38} />
                <Etikett x={480} y={440} tekst="fyrstene" str={38} />
                <Etikett x={1120} y={440} tekst="fyrstene" str={38} />
            </Vis>
            {/* Luther foran, med en bok. */}
            <Figur x={800} y={880} s={1.15} kappe="#57534e" tonsur />
            <rect x={770} y={790} width={60} height={42} rx={4} fill="#1f2937" />
            <Etikett x={940} y={790} tekst="Luther" farge="#44403c" str={40} />
            <Vis nar={beat === 0}>
                <g transform="translate(1120 560) rotate(-4)">
                    <rect
                        x={-170}
                        y={-120}
                        width={340}
                        height={230}
                        rx={8}
                        fill="#fffbeb"
                        stroke="#a16207"
                        strokeWidth={4}
                    />
                    <text y={-50} textAnchor="middle" fontSize={34} fontWeight={800} fill="#44403c">
                        Paven, 1521:
                    </text>
                    <text y={6} textAnchor="middle" fontSize={44} fontWeight={900} fill="#b91c1c">
                        kjetter
                    </text>
                    <text y={56} textAnchor="middle" fontSize={26} fontWeight={700} fill="#57534e">
                        = en som lærer noe galt
                    </text>
                    <circle cx={120} cy={88} r={24} fill="#b91c1c" />
                </g>
            </Vis>
            <Vis nar={beat === 2}>
                <rect
                    x={980}
                    y={600}
                    width={500}
                    height={110}
                    rx={16}
                    fill="#ffffff"
                    stroke="#e2e8f0"
                    strokeWidth={3}
                />
                <text
                    x={1230}
                    y={645}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill="#44403c"
                >
                    Luther nekter å ta tilbake
                </text>
                <text
                    x={1230}
                    y={690}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill="#44403c"
                >
                    det han har sagt
                </text>
                <path
                    d="M 1500 630 L 1550 680 M 1550 630 L 1500 680"
                    stroke="#dc2626"
                    strokeWidth={12}
                    strokeLinecap="round"
                />
            </Vis>
            <Vis nar={beat >= 3}>
                <rect
                    x={920}
                    y={590}
                    width={640}
                    height={150}
                    rx={16}
                    fill="#ffffff"
                    stroke="#e2e8f0"
                    strokeWidth={3}
                />
                <text
                    x={1240}
                    y={636}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={800}
                    fill="#57534e"
                >
                    Bare hvis noen overbeviser ham ut fra
                </text>
                <Bok x={1020} y={668} />
                <text x={1100} y={712} fontSize={36} fontWeight={900} fill="#713f12">
                    Bibelen
                </text>
                <text x={1270} y={712} fontSize={36} fontWeight={900} fill="#1d4ed8">
                    og fornuften
                </text>
            </Vis>
        </>
    );
}

const BRIKKE: Record<Modus, string[]> = {
    kirker: [
        'Tre kirker, samme søndag',
        'Kirke 1',
        'Kirke 2',
        'Kirke 3',
        'Samme bok, ulike kirkesamfunn',
    ],
    riksdag: [
        '1521: kjetter',
        'Riksdagen i Worms, 1521',
        'Luther sier nei',
        'Bibelen og fornuften',
    ],
};

export function KirkesamfunnRom({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'kirker';
    const liste = BRIKKE[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: modus === 'kirker' ? '#e0ecf5' : '#efe6d6' }}
        >
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'kirker' ? <Kirker beat={beat} /> : <Riksdag beat={beat} />}
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
