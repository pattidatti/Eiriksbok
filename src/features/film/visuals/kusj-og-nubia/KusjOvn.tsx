import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, H, Overskrift, Tekst, Vis } from './felles';

/**
 * Jernovnen i Meroë, i snitt.
 * Beat 0: skog og malm. 1: ovnen fylles med malm og glødende trekull, jernet klumper seg.
 * 2: kjeden skog → trekull → jern. 3: mange ovner, et jernsenter. 4: slagghaugene.
 */

const LEIRE = '#b45f3c';
const LEIRE_MORK = '#7c3a22';
const MALM = '#9a3412';
const KULL = '#1c1917';
const JERN = '#64748b';
const SLAGG = '#3f3a36';

const OVERSKRIFT = [
    'Ved Meroë: jernmalm og trær',
    'Jernovnen: malm og glødende trekull',
    'Uten skog, ingen trekull. Uten trekull, ikke jern',
    'Meroë: et av oldtidens store jernsentre',
    'Slagg: avfallet fra ovnene ligger der fortsatt',
];

const TRAR = [
    { x: 150, y: 700, s: 1.1 },
    { x: 260, y: 730, s: 0.9 },
    { x: 360, y: 690, s: 1.2 },
    { x: 210, y: 610, s: 0.8 },
    { x: 330, y: 600, s: 0.85 },
];

function Tre({ x, y, s }: { x: number; y: number; s: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x={-8} y={-10} width={16} height={70} fill="#6b4423" />
            <circle cx={0} cy={-40} r={48} fill="#3f6212" />
            <circle cx={-30} cy={-14} r={30} fill="#4d7c0f" />
            <circle cx={30} cy={-18} r={32} fill="#4d7c0f" />
        </g>
    );
}

function Ovn({
    cx,
    bunn,
    skala = 1,
    glod = true,
}: {
    cx: number;
    bunn: number;
    skala?: number;
    glod?: boolean;
}) {
    return (
        <g transform={`translate(${cx} ${bunn}) scale(${skala})`}>
            <path
                d="M -130 0 L -90 -330 L 90 -330 L 130 0 Z"
                fill={LEIRE}
                stroke={LEIRE_MORK}
                strokeWidth={8}
            />
            {glod && <ellipse cx={0} cy={-70} rx={80} ry={60} fill="#f97316" opacity={0.75} />}
            <ellipse cx={0} cy={-330} rx={90} ry={16} fill={LEIRE_MORK} />
        </g>
    );
}

export function KusjOvn({ beat }: VisualProps) {
    const tekst = OVERSKRIFT[Math.min(beat, OVERSKRIFT.length - 1)];
    const ovnX = 800;
    const bunn = 800;
    const fylt = beat >= 1;
    const lag = [0, 1, 2, 3, 4, 5];

    return (
        <Flate bakgrunn="#f6e7cc">
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                {/* Bakken */}
                <rect x={0} y={bunn} width={B} height={H - bunn} fill="#d9b98a" />

                {/* Skogen: færre trær når ovnene har brent lenge */}
                {TRAR.map((t, i) => (
                    <Vis key={i} synlig>
                        <Tre x={t.x} y={t.y} s={t.s} />
                    </Vis>
                ))}
                {beat <= 1 && (
                    <Tekst x={260} y={540} storrelse={38} farge="#3f6212">
                        Trær til trekull
                    </Tekst>
                )}

                {/* Malmen */}
                <Vis synlig={beat <= 1}>
                    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                        <circle
                            key={i}
                            cx={1250 + (i % 4) * 48 + (i > 3 ? 24 : 0)}
                            cy={bunn - 24 - (i > 3 ? 40 : 0)}
                            r={26}
                            fill={MALM}
                            stroke="#7c2d12"
                            strokeWidth={4}
                        />
                    ))}
                    <Tekst x={1320} y={bunn - 120} storrelse={38} farge={MALM}>
                        Jernmalm
                    </Tekst>
                </Vis>

                {/* Ovnen i snitt */}
                <g>
                    <path
                        d={`M ${ovnX - 130} ${bunn} L ${ovnX - 90} ${bunn - 330} L ${ovnX + 90} ${bunn - 330} L ${ovnX + 130} ${bunn} Z`}
                        fill={LEIRE}
                        stroke={LEIRE_MORK}
                        strokeWidth={8}
                    />
                    <path
                        d={`M ${ovnX - 95} ${bunn - 20} L ${ovnX - 62} ${bunn - 320} L ${ovnX + 62} ${bunn - 320} L ${ovnX + 95} ${bunn - 20} Z`}
                        fill="#3b1d12"
                    />
                    {fylt &&
                        lag.map((i) => (
                            <motion.rect
                                key={i}
                                x={ovnX - 80 + i * 3}
                                width={160 - i * 6}
                                y={bunn - 90 - i * 38}
                                height={36}
                                fill={i % 2 === 0 ? KULL : MALM}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.25 * i, duration: 0.4 }}
                            />
                        ))}
                    {fylt && (
                        <motion.ellipse
                            cx={ovnX}
                            cy={bunn - 120}
                            rx={92}
                            ry={110}
                            fill="#f97316"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.55 }}
                            transition={{ delay: 1.6, duration: 1 }}
                        />
                    )}
                    {fylt && (
                        <motion.ellipse
                            cx={ovnX}
                            cy={bunn - 48}
                            rx={58}
                            ry={26}
                            fill={JERN}
                            stroke="#cbd5e1"
                            strokeWidth={4}
                            initial={{ scale: 0.2, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 2.2, duration: 1.2 }}
                        />
                    )}
                </g>
                <Vis synlig={beat === 1}>
                    <Tekst
                        x={ovnX - 170}
                        y={bunn - 250}
                        storrelse={34}
                        anker="end"
                        farge={LEIRE_MORK}
                    >
                        Ovn av leire
                    </Tekst>
                    <Tekst x={ovnX + 170} y={bunn - 250} storrelse={34} anker="start" farge={MALM}>
                        Malm
                    </Tekst>
                    <Tekst x={ovnX + 170} y={bunn - 200} storrelse={34} anker="start" farge={KULL}>
                        Glødende trekull
                    </Tekst>
                    <Tekst x={ovnX + 170} y={bunn - 40} storrelse={38} anker="start" farge={JERN}>
                        Jern
                    </Tekst>
                </Vis>

                {/* Kjeden: skog → trekull → jern */}
                <Vis synlig={beat === 2}>
                    {[
                        { t: 'Skog', x: 330, f: '#3f6212' },
                        { t: 'Trekull', x: 800, f: KULL },
                        { t: 'Jern', x: 1270, f: JERN },
                    ].map((k, i) => (
                        <g key={k.t}>
                            <rect
                                x={k.x - 150}
                                y={190}
                                width={300}
                                height={90}
                                rx={20}
                                fill="#ffffff"
                                stroke={k.f}
                                strokeWidth={6}
                            />
                            <text
                                x={k.x}
                                y={250}
                                textAnchor="middle"
                                fontSize={44}
                                fontWeight={800}
                                fill={k.f}
                            >
                                {k.t}
                            </text>
                            {i < 2 && (
                                <path
                                    d={`M ${k.x + 165} 235 L ${k.x + 300} 235 M ${k.x + 280} 215 L ${k.x + 305} 235 L ${k.x + 280} 255`}
                                    stroke="#44403c"
                                    strokeWidth={8}
                                    fill="none"
                                    strokeLinecap="round"
                                />
                            )}
                        </g>
                    ))}
                </Vis>

                {/* Flere ovner: et jernsenter */}
                <Vis synlig={beat >= 3}>
                    <Ovn cx={570} bunn={bunn} skala={0.5} />
                    <Ovn cx={1040} bunn={bunn} skala={0.5} />
                </Vis>

                {/* Slagghaugene */}
                <Vis synlig={beat >= 4}>
                    {[
                        { x: 1260, r: 100 },
                        { x: 1480, r: 110 },
                    ].map((h, i) => (
                        <motion.path
                            key={i}
                            d={`M ${h.x - h.r} ${bunn} Q ${h.x} ${bunn - h.r * 1.3} ${h.x + h.r} ${bunn} Z`}
                            fill={SLAGG}
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            style={{ transformOrigin: `${h.x}px ${bunn}px` }}
                            transition={{ duration: 1.4, delay: i * 0.3 }}
                        />
                    ))}
                    <Tekst x={1370} y={bunn + 62} storrelse={38} farge={SLAGG}>
                        Slagghauger
                    </Tekst>
                </Vis>
            </svg>
            <Overskrift tekst={tekst} />
        </Flate>
    );
}
