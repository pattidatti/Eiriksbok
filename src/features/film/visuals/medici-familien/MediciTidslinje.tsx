import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';

/**
 * Medici-pavene, tegnet i 2D.
 *
 * «paver»: en tidslinje fra Lorenzo til sønnen Giovanni: kardinal som 14-åring, pave i 1513,
 * og de fire Medici-pavene til sammen.
 * «avlat»: pave Leo støtter kunstnere, kirken selger avlat til Peterskirken, og Luther
 * protesterer i 1517.
 */

const B = 1600;
const H = 900;
type Modus = 'paver' | 'avlat';
const TEKST = '#0f172a';
const GRA = '#475569';
const PAVE = '#7c2d12';
const LUTHER = '#57534e';

const OVERSKRIFTER: Record<Modus, string[]> = {
    paver: [
        'Historien om Medici slutter ikke her',
        'Giovanni, sønn av Lorenzo: kardinal',
        '1513: Giovanni blir pave',
        'Fire paver fra Medici-familien',
    ],
    avlat: [
        'Pave Leo 10. støtter kunstnere',
        'Penger til den nye Peterskirken',
        'Avlat: brev mot straff etter døden',
        '1517: Luther protesterer',
    ],
};

function Etikett({
    x,
    y,
    linjer,
    farge = TEKST,
    str = 40,
    forsinkelse = 0,
}: {
    x: number;
    y: number;
    linjer: string[];
    farge?: string;
    str?: number;
    forsinkelse?: number;
}) {
    const bredde = Math.max(...linjer.map((l, i) => l.length * str * (i === 0 ? 0.6 : 0.52))) + 48;
    const hoyde = 24 + linjer.length * str * 1.18;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
        >
            <rect
                x={x - bredde / 2}
                y={y - hoyde / 2}
                width={bredde}
                height={hoyde}
                rx={16}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x}
                    y={y - hoyde / 2 + 16 + str * (i + 0.92) * 1.12}
                    textAnchor="middle"
                    fontSize={i === 0 ? str : str * 0.85}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={i === 0 ? TEKST : GRA}
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

function Person({
    x,
    y,
    farge,
    skala = 1,
    opacity = 1,
}: {
    x: number;
    y: number;
    farge: string;
    skala?: number;
    opacity?: number;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`} opacity={opacity}>
            <path d="M -42 0 Q -42 -88 0 -92 Q 42 -88 42 0 Z" fill={farge} />
            <circle cx={0} cy={-122} r={30} fill="#e8c4a0" />
        </g>
    );
}

/** Pavelua: tre ringer oppå hverandre. Brukes som tegn på «pave». */
function Pavelue({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path
                d="M -34 0 Q -38 -70 0 -84 Q 38 -70 34 0 Z"
                fill="#f8fafc"
                stroke="#a16207"
                strokeWidth={5}
            />
            {[-18, -40, -60].map((yy) => (
                <line
                    key={yy}
                    x1={-33}
                    y1={yy}
                    x2={33}
                    y2={yy}
                    stroke={FARGE.gull}
                    strokeWidth={7}
                />
            ))}
        </g>
    );
}

/** Kardinalhatten: rød, med bred brem. */
function Kardinalhatt({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <ellipse cx={0} cy={0} rx={70} ry={16} fill="#b91c1c" />
            <path d="M -36 0 Q -34 -42 0 -44 Q 34 -42 36 0 Z" fill="#dc2626" />
        </g>
    );
}

const X0 = 160;
const X1 = 1440;
const AAR0 = 1440;
const AAR1 = 1530;
const xFor = (aar: number) => X0 + ((aar - AAR0) / (AAR1 - AAR0)) * (X1 - X0);
const AKSE_Y = 760;

function Paver({ beat }: { beat: number }) {
    const merker = [
        { aar: 1492, tekst: '1492', fra: 0 },
        { aar: 1494, tekst: '1494', fra: 0 },
        { aar: 1513, tekst: '1513', fra: 2 },
    ];
    return (
        <g>
            {/* Tidslinja */}
            <line
                x1={X0}
                y1={AKSE_Y}
                x2={X1}
                y2={AKSE_Y}
                stroke="#94a3b8"
                strokeWidth={8}
                strokeLinecap="round"
            />
            {merker
                .filter((m) => beat >= m.fra)
                .map((m, i) => (
                    <g key={m.aar}>
                        <line
                            x1={xFor(m.aar)}
                            y1={AKSE_Y - 18}
                            x2={xFor(m.aar)}
                            y2={AKSE_Y + 18}
                            stroke={TEKST}
                            strokeWidth={6}
                        />
                        <text
                            x={xFor(m.aar) + (i === 0 ? -16 : i === 1 ? 16 : 0)}
                            y={AKSE_Y + 64}
                            textAnchor={i === 0 ? 'end' : i === 1 ? 'start' : 'middle'}
                            fontSize={40}
                            fontWeight={800}
                            fill={TEKST}
                        >
                            {m.tekst}
                        </text>
                    </g>
                ))}
            {beat === 0 && (
                <>
                    <Person x={xFor(1470)} y={620} farge={FARGE.lorenzo} skala={0.9} />
                    <Etikett
                        x={xFor(1470)}
                        y={340}
                        linjer={['Lorenzo dør 1492', 'familien kastet ut 1494']}
                        farge={FARGE.lorenzo}
                    />
                </>
            )}
            {beat >= 1 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Person
                        x={xFor(1503)}
                        y={620}
                        farge={beat >= 2 ? '#f8fafc' : '#b91c1c'}
                        skala={0.9}
                    />
                    <path
                        d={`M ${xFor(1503) - 38} 620 Q ${xFor(1503) - 38} 540 ${xFor(1503)} 537 Q ${xFor(1503) + 38} 540 ${xFor(1503) + 38} 620`}
                        fill="none"
                        stroke={beat >= 2 ? FARGE.gull : 'none'}
                        strokeWidth={5}
                    />
                </motion.g>
            )}
            {beat === 1 && (
                <>
                    <Kardinalhatt x={xFor(1503)} y={485} />
                    <Etikett
                        x={xFor(1503) - 330}
                        y={330}
                        linjer={['Giovanni blir kardinal', 'bare 14 år gammel']}
                        farge="#b91c1c"
                        forsinkelse={0.3}
                    />
                    <Etikett
                        x={xFor(1503) + 300}
                        y={480}
                        linjer={['Kardinal: en av', 'kirkens høyeste ledere']}
                        farge={GRA}
                        forsinkelse={0.9}
                        str={34}
                    />
                </>
            )}
            {beat >= 2 && <Pavelue x={xFor(1503)} y={500} s={0.9} />}
            {beat === 2 && (
                <>
                    <Etikett
                        x={xFor(1503) - 360}
                        y={340}
                        linjer={['Pave Leo 10.', 'Lorenzos sønn Giovanni']}
                        farge={PAVE}
                        forsinkelse={0.3}
                    />
                    <line
                        x1={xFor(1513)}
                        y1={AKSE_Y - 18}
                        x2={xFor(1505)}
                        y2={640}
                        stroke={PAVE}
                        strokeWidth={4}
                        strokeDasharray="10 8"
                    />
                </>
            )}
            {beat === 3 && (
                <>
                    <Etikett
                        x={xFor(1468)}
                        y={560}
                        linjer={['Familien kommer', 'tilbake til makten']}
                        farge={FARGE.cosimo}
                        forsinkelse={0.2}
                    />
                    <rect
                        x={880}
                        y={170}
                        width={620}
                        height={250}
                        rx={22}
                        fill="#ffffff"
                        stroke={PAVE}
                        strokeWidth={5}
                    />
                    {[0, 1, 2, 3].map((i) => (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 + i * 0.35 }}
                        >
                            <Pavelue x={970 + i * 145} y={300} s={0.95} />
                        </motion.g>
                    ))}
                    <text
                        x={1190}
                        y={385}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={800}
                        fill={PAVE}
                    >
                        Fire Medici-paver i alt
                    </text>
                </>
            )}
        </g>
    );
}

/** Peterskirken, forenklet: fasade og kuppel. */
function Peterskirken({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect
                x={-170}
                y={-140}
                width={340}
                height={140}
                fill="#f3eee4"
                stroke="#8b7d6b"
                strokeWidth={4}
            />
            {[-130, -78, -26, 26, 78, 130].map((cx) => (
                <rect key={cx} x={cx - 9} y={-130} width={18} height={130} fill="#e2d6bf" />
            ))}
            <path
                d="M -110 -140 Q -110 -290 0 -300 Q 110 -290 110 -140 Z"
                fill="#94a3b8"
                stroke="#64748b"
                strokeWidth={4}
            />
            <rect x={-12} y={-336} width={24} height={40} fill="#94a3b8" />
        </g>
    );
}

function Avlatsbrev({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <rect
                x={-80}
                y={-100}
                width={160}
                height={200}
                rx={6}
                fill="#fffdf5"
                stroke="#a16207"
                strokeWidth={5}
            />
            {[0, 1, 2, 3].map((i) => (
                <rect
                    key={i}
                    x={-56}
                    y={-70 + i * 30}
                    width={i === 3 ? 70 : 112}
                    height={10}
                    rx={5}
                    fill="#cbd5e1"
                />
            ))}
            <circle cx={40} cy={66} r={20} fill="#b91c1c" />
        </g>
    );
}

function Avlat({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <g>
                <Person x={800} y={800} farge="#f8fafc" skala={1.3} />
                <Pavelue x={800} y={620} s={1.1} />
                <Etikett
                    x={800}
                    y={260}
                    linjer={['Pave Leo 10.', 'glad i kunst, som faren Lorenzo']}
                    farge={PAVE}
                />
                <Etikett
                    x={330}
                    y={560}
                    linjer={['Rafael', 'maler']}
                    farge="#0f766e"
                    forsinkelse={0.6}
                />
                <Etikett
                    x={1270}
                    y={560}
                    linjer={['Michelangelo', 'maler']}
                    farge="#0f766e"
                    forsinkelse={1}
                />
            </g>
        );
    }
    if (beat === 3) {
        return (
            <g>
                <g opacity={0.35}>
                    <Peterskirken x={1300} y={800} />
                </g>
                <Person x={560} y={810} farge={LUTHER} skala={1.35} />
                <Avlatsbrev x={350} y={640} s={0.8} />
                <line x1={280} y1={560} x2={420} y2={720} stroke="#b91c1c" strokeWidth={10} />
                <line x1={420} y1={560} x2={280} y2={720} stroke="#b91c1c" strokeWidth={10} />
                <Etikett
                    x={560}
                    y={320}
                    linjer={['Munken Martin Luther', 'protesterer i 1517']}
                    farge={LUTHER}
                />
                <Etikett
                    x={1120}
                    y={470}
                    linjer={['En av gnistene', 'til reformasjonen']}
                    farge="#b45309"
                    forsinkelse={0.9}
                />
            </g>
        );
    }
    return (
        <g>
            <Peterskirken x={1240} y={800} />
            {beat === 1 && (
                <Etikett x={1240} y={300} linjer={['Den nye Peterskirken', 'i Roma']} farge={GRA} />
            )}
            {/* Folk som betaler */}
            {[0, 1, 2].map((i) => (
                <Person
                    key={i}
                    x={180 + i * 130}
                    y={820}
                    farge={['#78716c', '#57534e', '#6b4f3a'][i]}
                    skala={0.85}
                />
            ))}
            {/* Mynter som går mot kirken */}
            {[0, 1, 2, 3, 4].map((i) => (
                <motion.g
                    key={i}
                    initial={{ x: 0, opacity: 0 }}
                    animate={{ x: 560 + (i % 2) * 40, y: -i * 26, opacity: 1 }}
                    transition={{ duration: 1.6, delay: 0.3 + i * 0.35, ease: 'easeOut' }}
                >
                    <circle
                        cx={460}
                        cy={760}
                        r={22}
                        fill={FARGE.gull}
                        stroke={FARGE.gullMork}
                        strokeWidth={4}
                    />
                </motion.g>
            ))}
            {beat === 2 && (
                <>
                    <Avlatsbrev x={620} y={480} />
                    <Etikett
                        x={560}
                        y={240}
                        linjer={[
                            'Avlat: et brev som skulle forkorte',
                            'straffen for synder etter døden',
                        ]}
                        farge="#a16207"
                        forsinkelse={0.3}
                    />
                </>
            )}
        </g>
    );
}

export function MediciTidslinje({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'paver';
    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: modus === 'paver' ? '#eef2f7' : '#f4ecdc' }}
        >
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'avlat' && (
                    <rect x={0} y={H - 90} width={B} height={90} fill="#e3d5b8" />
                )}
                {modus === 'paver' ? <Paver beat={beat} /> : <Avlat beat={beat} />}
            </svg>
            <div className="absolute inset-x-0 flex justify-center" style={{ top: '4%' }}>
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl px-6 py-2 shadow-xl text-3xl font-black"
                    style={{ background: 'rgba(255,255,255,0.95)', color: TEKST }}
                >
                    {overskrift}
                </motion.div>
            </div>
        </div>
    );
}
