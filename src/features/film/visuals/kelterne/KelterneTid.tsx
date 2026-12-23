import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';
import { KelterneKart } from './KelterneKart';

/**
 * To tidslinjer:
 *  - perioder: Hallstatt-tida og La Tène-tida, og et kart over spredningen
 *  - kilder:   når kildene ble til, målt mot kelternes egen tid
 */

type Modus = 'perioder' | 'kilder';

/** Plasserer et årstall på aksen. */
const akse = (fra: number, til: number) => (ar: number) => 120 + ((ar - fra) / (til - fra)) * 1360;

function Akse({ x, ar, y }: { x: (a: number) => number; ar: [number, string][]; y: number }) {
    return (
        <>
            <path
                d={`M90,${y} L1510,${y}`}
                stroke="#5b4632"
                strokeWidth={6}
                strokeLinecap="round"
            />
            {ar.map(([a, t]) => (
                <g key={a}>
                    <path
                        d={`M${x(a)},${y - 14} L${x(a)},${y + 14}`}
                        stroke="#5b4632"
                        strokeWidth={5}
                    />
                    <text
                        x={x(a)}
                        y={y + 58}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={700}
                        fill="#5b4632"
                    >
                        {t}
                    </text>
                </g>
            ))}
        </>
    );
}

function Felt({
    x,
    b,
    y,
    h,
    farge,
    tekst,
    under,
}: {
    x: number;
    b: number;
    y: number;
    h: number;
    farge: string;
    tekst: string;
    under?: string;
}) {
    return (
        <g>
            <motion.rect
                x={x}
                y={y}
                height={h}
                rx={14}
                fill={farge}
                initial={{ width: 0 }}
                animate={{ width: b }}
                transition={{ duration: 1.6 }}
            />
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
                <text
                    x={x + b / 2}
                    y={y + h / 2 + (under ? -8 : 16)}
                    textAnchor="middle"
                    fontSize={50}
                    fontWeight={800}
                    fill="#fff"
                >
                    {tekst}
                </text>
                {under && (
                    <text
                        x={x + b / 2}
                        y={y + h / 2 + 44}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={700}
                        fill="#fff"
                    >
                        {under}
                    </text>
                )}
            </motion.g>
        </g>
    );
}

function Perioder({ beat }: { beat: number }) {
    const x = akse(-1200, 50);
    return (
        <Tegning bakgrunn="linear-gradient(#f6ecd6, #e8d5ae)">
            <Tittel tekst={beat === 0 ? 'Den første delen' : 'Den andre delen'} />
            <Akse
                x={x}
                y={640}
                ar={[
                    [-1100, '1100 fvt'],
                    [-500, '500 fvt'],
                    [-50, '50 fvt'],
                ]}
            />
            <g opacity={beat === 0 ? 1 : 0.55}>
                <Felt
                    x={x(-1100)}
                    b={x(-500) - x(-1100) - 6}
                    y={450}
                    h={170}
                    farge="#8a5a2b"
                    tekst="Hallstatt-tida"
                    under="Gravfelt i Østerrike"
                />
                <g style={{ transform: `translate(${x(-800)}px, 330px)` }}>
                    {/* Gravhauger */}
                    {[-150, 0, 150].map((dx, i) => (
                        <path
                            key={dx}
                            d={`M${dx - 95},100 Q${dx},${-60 - (i % 2) * 40} ${dx + 95},100 Z`}
                            fill={i % 2 ? '#7f9150' : '#93a45f'}
                        />
                    ))}
                    <rect x={-26} y={48} width={52} height={52} fill="#4a3826" />
                </g>
            </g>
            <Vis vis={beat >= 1}>
                <Felt
                    x={x(-470)}
                    b={x(-50) - x(-470)}
                    y={450}
                    h={170}
                    farge="#2f6f5e"
                    tekst="La Tène-tida"
                    under="Fra 400-tallet"
                />
            </Vis>
            <Vis vis={beat === 1} forsinkelse={0.8}>
                <path d={`M${x(-50)},430 L${x(-50)},300`} stroke="#b91c1c" strokeWidth={7} />
                <path d={`M${x(-50)},300 l-120,0 l24,34 l-24,34 l120,0 Z`} fill="#b91c1c" />
                <SvgKort
                    x={x(-50) - 300}
                    y={250}
                    b={460}
                    linjer={['Romerne', 'erobrer Gallia']}
                    farge="#b91c1c"
                />
            </Vis>
        </Tegning>
    );
}

const KILDER: { navn: string; farge: string; pluss: string; minus: string }[] = [
    { navn: 'Caesar', farge: '#b91c1c', pluss: 'Var der selv', minus: 'Var fienden' },
    { navn: 'Munkene', farge: '#6b4423', pluss: 'Skrev ned sagnene', minus: 'Kom lenge etter' },
    {
        navn: 'Sølvkjelen',
        farge: '#334155',
        pluss: 'Trolig fra deres tid',
        minus: 'Ingen forklaring',
    },
];

/** Hake eller kryss foran en linje. */
function Tegn({ x, y, ok }: { x: number; y: number; ok: boolean }) {
    return (
        <g>
            <circle cx={x} cy={y} r={23} fill={ok ? '#0f766e' : '#b91c1c'} />
            <path
                d={
                    ok
                        ? `M${x - 11},${y + 1} L${x - 3},${y + 10} L${x + 12},${y - 9}`
                        : `M${x - 9},${y - 9} L${x + 9},${y + 9} M${x + 9},${y - 9} L${x - 9},${y + 9}`
                }
                fill="none"
                stroke="#fff"
                strokeWidth={6}
                strokeLinecap="round"
            />
        </g>
    );
}

/** Små bilder av de tre kildene, tegnet rundt (0, 0). */
function Bilde({ nr }: { nr: number }) {
    if (nr === 2)
        return (
            <g>
                <path
                    d="M-52,-26 L52,-26 Q54,42 0,44 Q-54,42 -52,-26 Z"
                    fill="#9aa1ab"
                    stroke="#4b5563"
                    strokeWidth={5}
                />
                <path
                    d="M-58,-26 L58,-26"
                    stroke="#e5e7eb"
                    strokeWidth={11}
                    strokeLinecap="round"
                />
                {[-30, 0, 30].map((dx) => (
                    <circle key={dx} cx={dx} cy={0} r={9} fill="#e5e7eb" />
                ))}
            </g>
        );
    return (
        <g>
            <path d="M-46,54 Q-44,14 0,12 Q44,14 46,54 Z" fill={nr === 0 ? '#b91c1c' : '#5b4632'} />
            {nr === 1 && <circle cy={-10} r={41} fill="#5b4632" />}
            <circle cy={-10} r={31} fill="#e0b08a" />
            <circle cx={-10} cy={-12} r={4} fill="#1f2937" />
            <circle cx={10} cy={-12} r={4} fill="#1f2937" />
            {nr === 0 && (
                <path d="M-32,-14 Q-32,-46 0,-46 Q32,-46 32,-14 Q0,-34 -32,-14 Z" fill="#5b4632" />
            )}
            {nr === 0 &&
                [-24, -8, 8, 24].map((dx) => (
                    <ellipse
                        key={dx}
                        cx={dx}
                        cy={-36 + Math.abs(dx) * 0.3}
                        rx={10}
                        ry={5}
                        fill="#5d8042"
                    />
                ))}
        </g>
    );
}

function Kilder({ beat }: { beat: number }) {
    const x = akse(-1200, 900);
    const y = 300;
    const merker: [number, number][] = [
        [-52, 0],
        [500, 1],
    ];
    return (
        <Tegning bakgrunn="linear-gradient(#eef3f6, #cfdde5)">
            <Tittel tekst="Hvem kan vi stole på?" farge="#1e293b" />
            <rect x={x(-1100)} y={y - 50} width={x(-50) - x(-1100)} height={50} fill="#3f7d4e" />
            <text
                x={x(-620)}
                y={y - 13}
                textAnchor="middle"
                fontSize={36}
                fontWeight={800}
                fill="#fff"
            >
                Kelternes tid
            </text>
            <Akse
                x={x}
                y={y}
                ar={[
                    [-1100, '1100 fvt'],
                    [-50, '50 fvt'],
                    [500, '500 evt'],
                ]}
            />
            {merker.map(([ar, nr]) => (
                <Vis key={nr} vis={beat >= nr}>
                    <path
                        d={`M${x(ar)},${y - 6} L${x(ar)},${y - 76}`}
                        stroke={KILDER[nr].farge}
                        strokeWidth={6}
                    />
                    <text
                        x={x(ar)}
                        y={y - 90}
                        textAnchor="middle"
                        fontSize={38}
                        fontWeight={800}
                        fill={KILDER[nr].farge}
                    >
                        {KILDER[nr].navn}
                    </text>
                </Vis>
            ))}
            <Vis vis={beat >= 1}>
                <path
                    d={`M${x(-30)},${y - 26} L${x(480)},${y - 26}`}
                    stroke="#6b4423"
                    strokeWidth={9}
                    strokeDasharray="22 14"
                />
            </Vis>
            {KILDER.map((k, i) => {
                const cx = 290 + i * 510;
                return (
                    <Vis key={k.navn} vis={beat >= i} forsinkelse={0.3}>
                        <rect
                            x={cx - 235}
                            y={420}
                            width={470}
                            height={420}
                            rx={22}
                            fill="#fffdf7"
                            stroke={k.farge}
                            strokeWidth={beat === i ? 10 : 4}
                        />
                        <g transform={`translate(${cx - 140} 525) scale(1.25)`}>
                            <Bilde nr={i} />
                        </g>
                        <text
                            x={cx + 68}
                            y={538}
                            textAnchor="middle"
                            fontSize={46}
                            fontWeight={800}
                            fill={k.farge}
                        >
                            {k.navn}
                        </text>
                        <Tegn x={cx - 190} y={665} ok />
                        <text x={cx - 152} y={678} fontSize={38} fontWeight={700} fill="#1e293b">
                            {k.pluss}
                        </text>
                        <Tegn x={cx - 190} y={755} ok={false} />
                        <text x={cx - 152} y={768} fontSize={38} fontWeight={700} fill="#1e293b">
                            {k.minus}
                        </text>
                    </Vis>
                );
            })}
        </Tegning>
    );
}

export function KelterneTid({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    if (props.modus === 'kilder') return <Kilder beat={beat} />;
    if (beat >= 2)
        return <KelterneKart beat={0} playing={playing} props={{ modus: 'spredning' }} />;
    return <Perioder beat={beat} />;
}
