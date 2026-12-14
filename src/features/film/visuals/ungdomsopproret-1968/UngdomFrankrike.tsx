import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Frankrike i mai og juni 1968, tegnet som en kjede i 2D.
 * Beat 0-2: universitetet, så fagforeningene, så fabrikkene i streik, og de Gaulle som lover
 * reformer i radio og på TV. Beat 3-5: valget i juni 1968, det store flertallet, og at
 * de Gaulle går av etter folkeavstemningen i april 1969.
 */

const B = 1600;
const H = 900;

function Inn({ children, forsinkelse = 0.2 }: { children: React.ReactNode; forsinkelse?: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

function Kort({
    x,
    y,
    linjer,
    fs = 40,
    bakgrunn = '#ffffff',
    farge = '#0f172a',
}: {
    x: number;
    y: number;
    linjer: string[];
    fs?: number;
    bakgrunn?: string;
    farge?: string;
}) {
    const b = Math.max(...linjer.map((l) => l.length)) * fs * 0.6 + 56;
    const h = linjer.length * fs * 1.25 + 36;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y}
                width={b}
                height={h}
                rx={22}
                fill={bakgrunn}
                stroke="#cbd5e1"
                strokeWidth={2}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={y + 18 + fs * 1.25 * (i + 0.5)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={fs}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={i === 0 ? farge : '#475569'}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

function Pil({
    x1,
    x2,
    y,
    forsinkelse = 0.3,
}: {
    x1: number;
    x2: number;
    y: number;
    forsinkelse?: number;
}) {
    return (
        <Inn forsinkelse={forsinkelse}>
            <line
                x1={x1}
                y1={y}
                x2={x2 - 26}
                y2={y}
                stroke="#334155"
                strokeWidth={10}
                strokeLinecap="round"
            />
            <path
                d={`M ${x2} ${y} L ${x2 - 36} ${y - 24} L ${x2 - 36} ${y + 24} Z`}
                fill="#334155"
            />
        </Inn>
    );
}

function Universitet({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <path
                d={`M ${x - 140} ${y - 120} L ${x} ${y - 200} L ${x + 140} ${y - 120} Z`}
                fill="#94a3b8"
            />
            <rect
                x={x - 130}
                y={y - 120}
                width={260}
                height={120}
                fill="#efe6d2"
                stroke="#a8a29e"
                strokeWidth={3}
            />
            {[-90, -30, 30, 90].map((d) => (
                <rect key={d} x={x + d - 10} y={y - 110} width={20} height={110} fill="#d6d3d1" />
            ))}
        </g>
    );
}

function Fagforening({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect
                x={x - 120}
                y={y - 170}
                width={240}
                height={170}
                rx={20}
                fill="#fee2e2"
                stroke="#b91c1c"
                strokeWidth={4}
            />
            {/* To hender som møtes */}
            <path
                d={`M ${x - 90} ${y - 70} L ${x - 10} ${y - 100} L ${x + 10} ${y - 80} L ${x - 70} ${y - 40} Z`}
                fill="#f1c9a5"
            />
            <path
                d={`M ${x + 90} ${y - 70} L ${x + 10} ${y - 100} L ${x - 10} ${y - 80} L ${x + 70} ${y - 40} Z`}
                fill="#d4a373"
            />
        </g>
    );
}

function Fabrikk({ x, y, streik }: { x: number; y: number; streik: boolean }) {
    return (
        <g>
            <rect x={x - 140} y={y - 110} width={280} height={110} fill="#a8a29e" />
            <path
                d={`M ${x - 140} ${y - 110} L ${x - 140} ${y - 160} L ${x - 70} ${y - 110} L ${x - 70} ${y - 160} L ${x} ${y - 110} L ${x} ${y - 160} L ${x + 70} ${y - 110}`}
                fill="#78716c"
            />
            <rect x={x + 80} y={y - 230} width={36} height={120} fill="#7c2d12" />
            {streik && (
                <g>
                    <rect x={x - 110} y={y - 80} width={220} height={56} rx={8} fill="#b91c1c" />
                    <text
                        x={x}
                        y={y - 52}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={38}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        STREIK
                    </text>
                </g>
            )}
        </g>
    );
}

function Radio({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 110} y={y - 90} width={220} height={150} rx={18} fill="#78350f" />
            <circle cx={x - 40} cy={y - 15} r={45} fill="#d6c7a8" />
            <rect x={x + 25} y={y - 60} width={60} height={90} rx={8} fill="#fde68a" />
            <line
                x1={x + 60}
                y1={y - 90}
                x2={x + 100}
                y2={y - 150}
                stroke="#334155"
                strokeWidth={6}
            />
        </g>
    );
}

function Valgurne({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect
                x={x - 110}
                y={y - 160}
                width={220}
                height={160}
                rx={12}
                fill="#e0e7ff"
                stroke="#1e3a8a"
                strokeWidth={5}
            />
            <rect x={x - 60} y={y - 168} width={120} height={16} fill="#1e3a8a" />
            <motion.rect
                x={x - 40}
                width={80}
                height={56}
                fill="#ffffff"
                stroke="#64748b"
                strokeWidth={3}
                initial={{ y: y - 300 }}
                animate={{ y: y - 200 }}
                transition={{ duration: 1.2, delay: 0.5 }}
            />
        </g>
    );
}

export function UngdomFrankrike({ beat }: VisualProps) {
    const valg = beat >= 3;
    return (
        <div className="absolute inset-0" style={{ background: '#f1f5f9' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <motion.text
                    key={valg ? 'valg' : 'streik'}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    x={B / 2}
                    y={90}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={54}
                    fontWeight={900}
                    fill="#0f172a"
                >
                    {valg ? 'Ingen revolusjon' : 'Frankrike, mai 1968'}
                </motion.text>

                {!valg && (
                    <>
                        <Universitet x={260} y={440} />
                        <Kort
                            x={260}
                            y={470}
                            linjer={['Studentene:', 'ny skole og undervisning']}
                            fs={32}
                        />
                        {beat >= 1 && (
                            <>
                                <Pil x1={430} x2={620} y={340} />
                                <Inn forsinkelse={0.5}>
                                    <Fagforening x={790} y={440} />
                                    <Kort
                                        x={790}
                                        y={470}
                                        linjer={['Fagforeningene', 'støtter kravet']}
                                        fs={32}
                                    />
                                </Inn>
                                <Pil x1={960} x2={1150} y={340} forsinkelse={1} />
                                <Inn forsinkelse={1.2}>
                                    <Fabrikk x={1330} y={440} streik />
                                    <Kort
                                        x={1330}
                                        y={470}
                                        linjer={['Arbeidere streiker', 'og tar over fabrikker']}
                                        fs={32}
                                    />
                                </Inn>
                            </>
                        )}
                        {beat >= 2 && (
                            <Inn>
                                <rect x={0} y={590} width={B} height={310} fill="#e2e8f0" />
                                <Radio x={330} y={760} />
                                <Kort
                                    x={330}
                                    y={830}
                                    linjer={['De Gaulle i radio og på TV']}
                                    fs={30}
                                />
                                <Kort
                                    x={780}
                                    y={640}
                                    linjer={['Arbeiderne fikk:', 'høyere lønn']}
                                    fs={38}
                                    bakgrunn="#dcfce7"
                                />
                                <Kort
                                    x={1290}
                                    y={640}
                                    linjer={['Løfte:', '40 timers uke fra 1970']}
                                    fs={38}
                                    bakgrunn="#fef9c3"
                                />
                            </Inn>
                        )}
                    </>
                )}

                {valg && (
                    <>
                        <Valgurne x={330} y={560} />
                        <Kort
                            x={330}
                            y={600}
                            linjer={['Valg i juni 1968']}
                            fs={40}
                            bakgrunn="#e0e7ff"
                        />
                        {beat >= 4 && (
                            <Inn>
                                <Pil x1={480} x2={560} y={440} forsinkelse={0} />
                                <Kort
                                    x={1000}
                                    y={300}
                                    linjer={[
                                        'De Gaulles parti: største flertall',
                                        'noen gang i nasjonalforsamlingen',
                                    ]}
                                    fs={42}
                                    bakgrunn="#dbeafe"
                                    farge="#1e3a8a"
                                />
                                <Kort
                                    x={1000}
                                    y={520}
                                    linjer={['Et tegn: mange var', 'lei av uroen']}
                                    fs={38}
                                />
                            </Inn>
                        )}
                        {beat >= 5 && (
                            <Inn>
                                <rect x={0} y={690} width={B} height={210} fill="#fee2e2" />
                                <Kort
                                    x={B / 2}
                                    y={720}
                                    linjer={[
                                        'April 1969: de Gaulle taper en folkeavstemning',
                                        'og går av som president',
                                    ]}
                                    fs={38}
                                    bakgrunn="#ffffff"
                                    farge="#991b1b"
                                />
                            </Inn>
                        )}
                    </>
                )}
            </svg>
        </div>
    );
}
