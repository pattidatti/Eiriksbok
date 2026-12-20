import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';
import { RockOverskrift } from './RockOverskrift';

/**
 * Backbeat som et rutenett: fire slag i takten (kolonner) og radene som kommer til. Trommene
 * slår hardt på 2 og 4, eleven klapper, så jazz/gospel/rhythm and blues fra 1930-tallet, og
 * country med hånden mot strengene. Til slutt lyser kolonnene 2 og 4 opp gjennom alle radene:
 * det de hadde felles før de møttes.
 */

const KOL = [640, 880, 1120, 1360];
const RAD = { tromme: 330, rnb: 520, country: 700 };
const OVERSKRIFT = [
    'Hva får folk til å danse?',
    'Backbeat: ekstra hardt på 2 og 4',
    'Prøv selv: klapp på 2 og 4',
    '1930-tallet: jazz, gospel, rhythm and blues',
    'Country: et lignende triks',
    'Felles før de møttes',
];
const ORD = ['en', 'TO', 'tre', 'FIRE'];

function Stolpe({
    x,
    y,
    hard,
    farge,
    forsinkelse,
}: {
    x: number;
    y: number;
    hard: boolean;
    farge: string;
    forsinkelse: number;
}) {
    const h = hard ? 120 : 40;
    return (
        <motion.rect
            x={x - 50}
            width={100}
            rx={14}
            fill={hard ? farge : '#cbd5e1'}
            initial={{ height: 0, y: y + 60 }}
            animate={{ height: h, y: y + 60 - h }}
            transition={{ duration: 0.5, delay: forsinkelse, ease: 'backOut' }}
        />
    );
}

function Klapp({ x, y }: { x: number; y: number }) {
    // En stjerne med «klapp!» i: et lydord, ikke et ikon som kan mistolkes.
    const pkt = Array.from({ length: 16 }, (_, i) => {
        const r = i % 2 === 0 ? 120 : 90;
        const a = (i / 16) * Math.PI * 2;
        return `${x + Math.cos(a) * r},${y + Math.sin(a) * r * 0.62}`;
    }).join(' ');
    return (
        <g>
            <polygon points={pkt} fill="#fde047" stroke="#ca8a04" strokeWidth={4} />
            <text x={x} y={y + 14} textAnchor="middle" fontSize={40} fontWeight={900} fill="#0f172a">
                klapp!
            </text>
        </g>
    );
}

function Radnavn({ y, tittel, tekst, farge }: { y: number; tittel: string; tekst: string; farge: string }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <text x={470} y={y - 8} textAnchor="end" fontSize={40} fontWeight={900} fill={farge}>
                {tittel}
            </text>
            <text x={470} y={y + 34} textAnchor="end" fontSize={30} fontWeight={600} fill="#334155">
                {tekst}
            </text>
        </motion.g>
    );
}

export function RockTakt({ beat }: VisualProps) {
    const felles = beat >= 5;
    return (
        <div className="absolute inset-0" style={{ background: '#fbf7ef' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                {/* Kolonnene 2 og 4 lyser opp når fellesskapet vises. */}
                {felles &&
                    [1, 3].map((k) => (
                        <motion.rect
                            key={k}
                            x={KOL[k] - 85}
                            y={150}
                            width={170}
                            height={680}
                            rx={24}
                            fill="#ede9fe"
                            stroke={FARGE.rock}
                            strokeWidth={5}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6 }}
                        />
                    ))}
                {/* Slagene i takten. På «prøv selv» blir tallene til ordene eleven teller. */}
                <text x={470} y={208} textAnchor="end" fontSize={34} fontWeight={700} fill="#475569">
                    Slag i takten:
                </text>
                {KOL.map((x, i) => {
                    const hard = i === 1 || i === 3;
                    const ord = beat === 2;
                    return (
                        <text
                            key={`${i}-${ord}`}
                            x={x}
                            y={214}
                            textAnchor="middle"
                            fontSize={ord && hard ? 74 : 60}
                            fontWeight={900}
                            fill={beat >= 1 && hard ? FARGE.fare : '#334155'}
                        >
                            {ord ? ORD[i] : i + 1}
                        </text>
                    );
                })}

                {/* Trommene. */}
                <Radnavn y={RAD.tromme} tittel="Trommer" tekst={beat >= 1 ? 'hardt på 2 og 4' : 'fire slag'} farge="#0f172a" />
                {KOL.map((x, i) =>
                    beat === 0 ? (
                        <motion.circle
                            key={`p${i}`}
                            cx={x}
                            cy={RAD.tromme + 10}
                            r={26}
                            fill="#94a3b8"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 + i * 0.35 }}
                        />
                    ) : (
                        <Stolpe
                            key={`t${i}`}
                            x={x}
                            y={RAD.tromme}
                            hard={i === 1 || i === 3}
                            farge={FARGE.fare}
                            forsinkelse={0.3 + i * 0.3}
                        />
                    )
                )}
                {beat === 1 && (
                    <motion.text
                        x={1000}
                        y={RAD.tromme + 120}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={800}
                        fill={FARGE.fare}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.6 }}
                    >
                        Backbeat = lettere å danse til
                    </motion.text>
                )}

                {/* Eleven klapper på 2 og 4. */}
                <AnimatePresence>
                    {beat === 2 &&
                        [1, 3].map((k) => (
                            <motion.g
                                key={`k${k}`}
                                initial={{ opacity: 0, scale: 0.4 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ delay: 0.6 + k * 0.4, type: 'spring', stiffness: 260, damping: 16 }}
                                style={{ transformOrigin: `${KOL[k]}px ${RAD.rnb}px` }}
                            >
                                <Klapp x={KOL[k]} y={RAD.rnb} />
                            </motion.g>
                        ))}
                    {beat === 2 && (
                        <motion.g key="du" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <text x={470} y={RAD.rnb + 12} textAnchor="end" fontSize={40} fontWeight={900} fill="#ca8a04">
                                Du
                            </text>
                        </motion.g>
                    )}
                </AnimatePresence>

                {/* Jazz, gospel og rhythm and blues på 1930-tallet. */}
                {beat >= 3 && (
                    <>
                        <Radnavn y={RAD.rnb} tittel="Jazz, gospel, R&B" tekst="allerede på 1930-tallet" farge={FARGE.rnb} />
                        {KOL.map((x, i) => (
                            <Stolpe key={`r${i}`} x={x} y={RAD.rnb} hard={i === 1 || i === 3} farge={FARGE.rnb} forsinkelse={0.4 + i * 0.25} />
                        ))}
                    </>
                )}

                {/* Country: hånden mot strengene. */}
                {beat >= 4 && (
                    <>
                        <Radnavn y={RAD.country} tittel="Country" tekst="hånd mot strengene" farge={FARGE.country} />
                        {KOL.map((x, i) => (
                            <Stolpe
                                key={`c${i}`}
                                x={x}
                                y={RAD.country}
                                hard={i === 1 || i === 3}
                                farge={FARGE.country}
                                forsinkelse={0.4 + i * 0.25}
                            />
                        ))}
                    </>
                )}
                {felles && (
                    <motion.text
                        x={1000}
                        y={872}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={900}
                        fill={FARGE.rock}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                    >
                        Trykk på 2 og 4: i begge tradisjonene
                    </motion.text>
                )}
            </svg>
            <RockOverskrift tekst={OVERSKRIFT[Math.min(beat, OVERSKRIFT.length - 1)]} />
        </div>
    );
}
