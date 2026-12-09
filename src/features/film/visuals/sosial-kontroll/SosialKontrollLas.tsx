import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Lim eller lås (SVG, 1600x900). To moduser:
 * - las: ringen av folk rundt deg er et lim. Når kontrollen blir for sterk, blir ringen til
 *   sprinkler og en lås: oppsyn, press, trusler og tvang (Helsedirektoratet).
 * - skala: en linje fra vanlige foreldreregler til regler som er for strenge. Hjemme klokka ti
 *   ligger trygt til venstre. Grensen står der du ikke lenger får vokse.
 */

type Modus = 'las' | 'skala';

const GRONN = '#0f766e';
const ROD = '#b91c1c';
const GUL = '#b45309';
const MORK = '#0f172a';

const bredde = (tekst: string, fs: number) => Math.round(tekst.length * fs * 0.62 + fs * 1.6);

function Vis({ nar, children }: { nar: boolean; children: ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            {children}
        </motion.g>
    );
}

function Kort({
    x,
    y,
    tekst,
    farge,
    fs = 34,
    fylt = false,
}: {
    x: number;
    y: number;
    tekst: string;
    farge: string;
    fs?: number;
    fylt?: boolean;
}) {
    const b = bredde(tekst, fs);
    const h = fs * 1.9;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={18}
                fill={fylt ? farge : '#ffffff'}
                stroke={farge}
                strokeWidth={4}
            />
            <text
                x={x}
                y={y + fs * 0.36}
                textAnchor="middle"
                fontSize={fs}
                fontWeight={800}
                fill={fylt ? '#ffffff' : farge}
            >
                {tekst}
            </text>
        </g>
    );
}

function Overskrift({ tekst }: { tekst: string }) {
    return (
        <motion.text
            key={tekst}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            x={800}
            y={96}
            textAnchor="middle"
            fontSize={54}
            fontWeight={900}
            fill={MORK}
        >
            {tekst}
        </motion.text>
    );
}

function Person({ x, y, farge, s = 1 }: { x: number; y: number; farge: string; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <circle cx={0} cy={-34} r={20} fill="#fcd9b6" stroke={farge} strokeWidth={4} />
            <path d="M -30 30 Q -30 -8 0 -8 Q 30 -8 30 30 Z" fill={farge} />
        </g>
    );
}

/* ---------- låsen ---------- */

const ORD = ['oppsyn', 'press', 'trusler', 'tvang'];

function Las({ beat }: { beat: number }) {
    const titler = [
        'Sosial kontroll: et lim',
        'Negativ sosial kontroll',
        'Helsedirektoratet: slik ser den ut',
        'Målet: å leve slik familien eller gruppa vil',
    ];
    const cx = beat >= 3 ? 600 : 800;
    const cy = 520;
    const las = beat >= 1;
    const venner = Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return { x: Math.cos(a) * 250, y: Math.sin(a) * 200 };
    });
    const sprinkler = Array.from({ length: 13 }, (_, i) => -240 + i * 40);
    return (
        <>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
            <motion.g animate={{ x: cx - 800 }} initial={false} transition={{ duration: 0.8 }}>
                {!las && (
                    <g>
                        <ellipse
                            cx={800}
                            cy={cy}
                            rx={250}
                            ry={200}
                            fill="none"
                            stroke={GRONN}
                            strokeWidth={10}
                        />
                        {venner.map((p, i) => (
                            <Person
                                key={i}
                                x={800 + p.x}
                                y={cy + p.y + 30}
                                farge={GRONN}
                                s={0.85}
                            />
                        ))}
                        <Kort x={800} y={820} tekst="Vi kan leve sammen" farge={GRONN} fylt />
                    </g>
                )}
                {las && (
                    <g>
                        <rect
                            x={550}
                            y={cy - 220}
                            width={500}
                            height={440}
                            rx={30}
                            fill="#fef2f2"
                            stroke={ROD}
                            strokeWidth={10}
                        />
                        {sprinkler.map((dx) => (
                            <line
                                key={dx}
                                x1={800 + dx}
                                y1={cy - 220}
                                x2={800 + dx}
                                y2={cy + 220}
                                stroke={ROD}
                                strokeWidth={8}
                            />
                        ))}
                        <g transform={`translate(800 ${cy + 225})`}>
                            <path
                                d="M -38 0 L -38 -40 A 38 38 0 0 1 38 -40 L 38 0"
                                fill="none"
                                stroke={MORK}
                                strokeWidth={14}
                            />
                            <rect x={-62} y={-6} width={124} height={92} rx={14} fill={MORK} />
                            <circle cx={0} cy={36} r={12} fill="#fde68a" />
                        </g>
                    </g>
                )}
                <Person x={800} y={cy + 40} farge={MORK} s={1.4} />
                <text
                    x={800}
                    y={cy + 125}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={900}
                    fill={MORK}
                >
                    Du
                </text>
                <Vis nar={beat === 2}>
                    <Kort x={480} y={350} tekst={ORD[0]} farge={ROD} fylt />
                    <Kort x={1120} y={350} tekst={ORD[1]} farge={ROD} fylt />
                    <Kort x={480} y={690} tekst={ORD[2]} farge={ROD} fylt />
                    <Kort x={1120} y={690} tekst={ORD[3]} farge={ROD} fylt />
                </Vis>
            </motion.g>
            <Vis nar={beat >= 3}>
                {[1180, 1290, 1400].map((x) => (
                    <Person key={x} x={x} y={530} farge={GUL} s={1.1} />
                ))}
                <text
                    x={1290}
                    y={640}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill={GUL}
                >
                    familien eller gruppa
                </text>
                <path
                    d="M 1130 500 L 880 500"
                    stroke={GUL}
                    strokeWidth={8}
                    markerEnd="url(#pil-las)"
                />
                <Kort x={1290} y={380} tekst="Lev slik vi vil" farge={GUL} fs={34} />
            </Vis>
            <Vis nar={beat === 1}>
                <Kort
                    x={800}
                    y={840}
                    tekst="Når kontrollen blir så sterk at den skader"
                    farge={ROD}
                    fs={32}
                />
            </Vis>
        </>
    );
}

/* ---------- skalaen ---------- */

function Skala({ beat }: { beat: number }) {
    const titler = [
        'Hjemme klokka ti?',
        'Ung.no: foreldre har rett og plikt',
        'God grunn til bekymring',
        'Men du må få vokse',
        'Ung.no: dine rettigheter',
    ];
    const y = 360;
    const x0 = 160;
    const x1 = 1440;
    const grense = 1100;
    const markor = [380, 520, 820, 820, 820][Math.min(beat, 4)];
    return (
        <>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
            <defs>
                <linearGradient id="skala-farge" x1="0" x2="1">
                    <stop offset="0" stopColor="#99f6e4" />
                    <stop offset="0.55" stopColor="#fde68a" />
                    <stop offset="0.73" stopColor="#fecaca" />
                    <stop offset="1" stopColor="#fca5a5" />
                </linearGradient>
            </defs>
            <rect x={x0} y={y - 30} width={x1 - x0} height={60} rx={30} fill="url(#skala-farge)" />
            <text x={x0} y={y + 90} fontSize={32} fontWeight={800} fill={GRONN}>
                vanlige regler
            </text>
            <text x={x1} y={y + 90} textAnchor="end" fontSize={32} fontWeight={800} fill={ROD}>
                for strengt
            </text>
            <motion.g
                animate={{ x: markor }}
                initial={false}
                transition={{ type: 'spring', stiffness: 80, damping: 16 }}
            >
                <path d="M 0 300 L -24 262 L 24 262 Z" fill={MORK} />
                <line x1={0} y1={300} x2={0} y2={420} stroke={MORK} strokeWidth={6} />
            </motion.g>
            <Vis nar={beat === 0}>
                <Kort x={380} y={200} tekst="Hjemme klokka ti" farge={GRONN} fs={36} />
                <Kort
                    x={800}
                    y={560}
                    tekst="Ikke negativ sosial kontroll"
                    farge={GRONN}
                    fs={36}
                    fylt
                />
            </Vis>
            <Vis nar={beat === 1}>
                <Kort x={560} y={200} tekst="Ta avgjørelser for barna" farge={GRONN} fs={34} />
                <Kort
                    x={800}
                    y={560}
                    tekst="Passe på at barna har det trygt"
                    farge={GRONN}
                    fs={34}
                    fylt
                />
            </Vis>
            <Vis nar={beat === 2}>
                <Kort x={820} y={200} tekst="Strengere regler" farge={GUL} fs={36} />
                <Kort x={800} y={560} tekst="når de har en god grunn" farge={GUL} fs={34} fylt />
            </Vis>
            <Vis nar={beat >= 3}>
                <line
                    x1={grense}
                    y1={y - 120}
                    x2={grense}
                    y2={y + 60}
                    stroke={ROD}
                    strokeWidth={10}
                    strokeDasharray="20 14"
                />
                <text x={grense + 20} y={y - 90} fontSize={32} fontWeight={900} fill={ROD}>
                    grensen
                </text>
            </Vis>
            <Vis nar={beat === 3}>
                <Kort
                    x={800}
                    y={560}
                    tekst="Ikke så strengt at du ikke får vokse og utvikle deg"
                    farge={ROD}
                    fs={32}
                />
            </Vis>
            <Vis nar={beat >= 4}>
                <Kort x={800} y={530} tekst="Rett til privatliv" farge={GRONN} fs={34} fylt />
                <Kort x={800} y={630} tekst="Rett til å si din mening" farge={GRONN} fs={34} fylt />
                <Kort x={800} y={730} tekst="Bestemme mer med alderen" farge={GRONN} fs={34} fylt />
            </Vis>
        </>
    );
}

export function SosialKontrollLas({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'las';
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="w-full h-full"
            >
                <defs>
                    <marker
                        id="pil-las"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 Z" fill={GUL} />
                    </marker>
                </defs>
                {modus === 'las' ? <Las beat={beat} /> : <Skala beat={beat} />}
            </svg>
        </div>
    );
}
