import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Bakteppe, type Utsnitt } from '../../stil/Bakteppe';
import { SvgKort } from './Kort';

/**
 * Fosen-dommen: elleve dommere, konsesjonene som blir ugyldige, FN-konvensjonen, grensen for hvor
 * stort et inngrep kan være, og hva dommen ikke sa.
 */

const FOTO = '/images/norge-i-moderne-tid/samiske-rettigheter-03.webp';

const OVERSKRIFT = [
    'Høyesterett, 11. oktober 2021',
    'Ugyldige konsesjoner',
    'FN-konvensjonen: retten til egen kultur',
    'Hvor går grensen?',
    'Hva dommen sa',
];
const UTSNITT: Utsnitt[] = [
    { x: 50, y: 50, zoom: 1, morke: 0.9 },
    { x: 50, y: 50, zoom: 1, morke: 0.9 },
    { x: 40, y: 75, zoom: 1.35, morke: 0.3 },
    { x: 50, y: 50, zoom: 1, morke: 0.66 },
    { x: 60, y: 35, zoom: 1.2, morke: 0.5 },
];

function Dommere() {
    return (
        <g>
            <rect x={0} y={0} width={1600} height={900} fill="#6b4a33" />
            {Array.from({ length: 9 }, (_, i) => (
                <rect
                    key={i}
                    x={i * 180 + 8}
                    y={130}
                    width={164}
                    height={420}
                    fill="#7d583d"
                    stroke="#5a3c28"
                    strokeWidth={5}
                />
            ))}
            {Array.from({ length: 11 }, (_, i) => {
                const x = 150 + i * 130;
                // Midten av bordet ligger lengst bak, så rekka buer svakt.
                const y = 520 + Math.abs(i - 5) * 7;
                const har = ['#4a3728', '#8d8478', '#2d2926', '#b09a72', '#6b4a2e'][i % 5];
                return (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 + i * 0.12 }}
                    >
                        <path
                            d={`M ${x - 54} ${y + 130} C ${x - 58} ${y + 10} ${x + 58} ${y + 10} ${x + 54} ${y + 130} Z`}
                            fill="#17191f"
                        />
                        <path
                            d={`M ${x - 17} ${y + 36} L ${x} ${y + 100} L ${x + 17} ${y + 36} Z`}
                            fill="#a3232b"
                        />
                        <circle cx={x} cy={y - 16} r={34} fill="#e2b994" />
                        <path
                            d={`M ${x - 35} ${y - 14} A 35 35 0 0 1 ${x + 35} ${y - 14} C ${x + 18} ${y - 34} ${x - 18} ${y - 34} ${x - 35} ${y - 14} Z`}
                            fill={har}
                        />
                    </motion.g>
                );
            })}
            <path
                d="M 40 690 Q 800 600 1560 690 V 900 H 40 Z"
                fill="#a8774c"
                stroke="#7a5230"
                strokeWidth={6}
            />
        </g>
    );
}

function Konsesjoner() {
    return (
        <g>
            {['Storheia', 'Roan'].map((navn, i) => {
                const x = 510 + i * 580;
                return (
                    <g key={navn}>
                        <rect
                            x={x - 200}
                            y={210}
                            width={420}
                            height={520}
                            fill="#000000"
                            opacity={0.35}
                        />
                        <rect x={x - 210} y={200} width={420} height={520} fill="#fffdf6" />
                        <text
                            x={x}
                            y={280}
                            fontSize={48}
                            fontWeight={800}
                            textAnchor="middle"
                            fill="#0f172a"
                            fontFamily="Inter, sans-serif"
                        >
                            Konsesjon
                        </text>
                        <text
                            x={x}
                            y={334}
                            fontSize={42}
                            fontWeight={600}
                            textAnchor="middle"
                            fill="#334155"
                            fontFamily="Inter, sans-serif"
                        >
                            {navn}
                        </text>
                        {[380, 410, 440].map((y) => (
                            <rect key={y} x={x - 150} y={y} width={300} height={9} fill="#d2cbb9" />
                        ))}
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.9 + i * 0.7, duration: 0.25 }}
                        >
                            <g transform={`rotate(-11 ${x} 580)`}>
                                <rect
                                    x={x - 180}
                                    y={524}
                                    width={360}
                                    height={112}
                                    rx={12}
                                    fill="#fffdf6"
                                    stroke="#c62828"
                                    strokeWidth={10}
                                />
                                <text
                                    x={x}
                                    y={602}
                                    fontSize={62}
                                    fontWeight={900}
                                    textAnchor="middle"
                                    fill="#c62828"
                                    fontFamily="Inter, sans-serif"
                                >
                                    UGYLDIG
                                </text>
                            </g>
                        </motion.g>
                    </g>
                );
            })}
        </g>
    );
}

/** Målestokken: et inngrep som vokser til det går over grensen. */
function Grensen({ over }: { over: boolean }) {
    return (
        <g>
            <rect x={200} y={430} width={1200} height={110} rx={55} fill="#e7edf3" />
            <motion.rect
                x={200}
                y={430}
                height={110}
                rx={55}
                fill={over ? '#c62828' : '#e0a21b'}
                initial={{ width: over ? 800 : 110 }}
                animate={{ width: over ? 1130 : 800 }}
                transition={{ duration: 2.2, ease: 'easeInOut', delay: 0.3 }}
            />
            <line x1={1030} y1={360} x2={1030} y2={600} stroke="#ffffff" strokeWidth={24} />
            <line x1={1030} y1={364} x2={1030} y2={600} stroke="#0f172a" strokeWidth={12} />
        </g>
    );
}

export function SamerettDommen({ beat }: VisualProps) {
    return (
        <div className="absolute inset-0 overflow-hidden">
            <Bakteppe bilde={FOTO} utsnitt={UTSNITT[Math.min(beat, 4)]} />
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                {beat === 0 && <Dommere />}
                {beat === 0 && (
                    <SvgKort
                        x={800}
                        y={790}
                        linjer={['Elleve dommere gir reineierne rett']}
                        fs={46}
                        kant="#0f766e"
                        forsinkelse={1.6}
                    />
                )}
                {beat === 1 && <Konsesjoner />}
                {beat === 1 && (
                    <SvgKort
                        x={800}
                        y={816}
                        linjer={['Konsesjon: en tillatelse fra staten']}
                        fs={42}
                        forsinkelse={0.4}
                    />
                )}
                {beat === 2 && (
                    <SvgKort
                        x={800}
                        y={730}
                        linjer={[
                            'Minoriteter skal ikke nektes',
                            'å dyrke sin egen kultur',
                            'Reindrift er slik kultur',
                        ]}
                        fs={48}
                        kant="#0f766e"
                    />
                )}
                {beat === 3 && (
                    <>
                        <Grensen over={false} />
                        <SvgKort
                            x={400}
                            y={330}
                            linjer={['Inngrepet i beitet']}
                            kant="#e0a21b"
                            fs={42}
                        />
                        <SvgKort
                            x={1030}
                            y={730}
                            linjer={[
                                'Grensen:',
                                'vesentlige negative følger for',
                                'muligheten til å drive videre',
                            ]}
                            fs={44}
                            kant="#c62828"
                            forsinkelse={1}
                        />
                    </>
                )}
                {beat >= 4 && (
                    <>
                        <Grensen over />
                        <text
                            x={260}
                            y={502}
                            fontSize={44}
                            fontWeight={800}
                            fill="#ffffff"
                            fontFamily="Inter, sans-serif"
                        >
                            Inngrepet i beitet
                        </text>
                        <SvgKort x={1030} y={318} linjer={['Grensen']} kant="#0f172a" fs={42} />
                        <SvgKort
                            x={410}
                            y={270}
                            linjer={['Vindkraft er', 'ikke forbudt']}
                            fs={50}
                            kant="#0f766e"
                        />
                        <SvgKort
                            x={1080}
                            y={720}
                            linjer={['Men denne utbyggingen', 'tok for mye']}
                            fs={50}
                            kant="#c62828"
                            forsinkelse={1.6}
                        />
                    </>
                )}
            </svg>
            <Overskrift tekst={OVERSKRIFT[Math.min(beat, 4)]} />
        </div>
    );
}
