import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kile, Kort, Overskrift, Person, Tekst, Vis } from './felles';
import { frø } from './felles3d';

/**
 * Leirtavla og leira i hverdagen, i 2D.
 * - `smith`: British Museum 1872. Den knuste tavla, George Smith, kileskrift som trykkes inn,
 *   det tavla forteller (fem bilder), og Bibelen ved siden av.
 * - `hjemme`: et vanlig bolighus i snitt med et lite offeralter og en gudestatue, og et
 *   sylindersegl som trilles over våt leire.
 */

type Modus = 'smith' | 'hjemme';

const OVERSKRIFT: Record<Modus, string[]> = {
    smith: [
        'London, 1872: British Museum',
        'George Smith: ingen utdanning fra universitetet',
        'Kileskrift: verdens eldste skrift',
        'Det tavla forteller',
        'Fortellingen kjente han fra Bibelen',
    ],
    hjemme: [
        'Religionen levde hjemme',
        'Funnet i vanlige bolighus',
        'Sylindersegl: ditt eget merke i leira',
        'Troen hørte hjemme i stua',
    ],
};

/** Tavla: midt i bildet, delt i tre biter med sprekker. */
const TAVLE = { x: 560, y: 230, b: 440, h: 560 };

function Tavla({ samlet }: { samlet: boolean }) {
    const tegn = useMemo(() => {
        const liste: { x: number; y: number; v: number; s: number }[] = [];
        for (let rad = 0; rad < 13; rad++) {
            let x = TAVLE.x + 40;
            while (x < TAVLE.x + TAVLE.b - 40) {
                const i = rad * 40 + liste.length;
                liste.push({
                    x,
                    y: TAVLE.y + 50 + rad * 38,
                    v: frø(i) < 0.25 ? 90 : frø(i + 3) < 0.15 ? -45 : 0,
                    s: 0.8 + frø(i + 7) * 0.3,
                });
                x += 22 + frø(i + 11) * 26;
            }
        }
        return liste;
    }, []);
    const biter: { klipp: string; dx: number; dy: number; r: number }[] = [
        {
            klipp: `M ${TAVLE.x} ${TAVLE.y} L ${TAVLE.x + 300} ${TAVLE.y} L ${TAVLE.x + 230} ${TAVLE.y + 250} L ${TAVLE.x} ${TAVLE.y + 300} Z`,
            dx: -18,
            dy: -14,
            r: -3,
        },
        {
            klipp: `M ${TAVLE.x + 300} ${TAVLE.y} L ${TAVLE.x + TAVLE.b} ${TAVLE.y} L ${TAVLE.x + TAVLE.b} ${TAVLE.y + 380} L ${TAVLE.x + 260} ${TAVLE.y + 330} L ${TAVLE.x + 230} ${TAVLE.y + 250} Z`,
            dx: 20,
            dy: -6,
            r: 2,
        },
        {
            klipp: `M ${TAVLE.x} ${TAVLE.y + 300} L ${TAVLE.x + 230} ${TAVLE.y + 250} L ${TAVLE.x + 260} ${TAVLE.y + 330} L ${TAVLE.x + TAVLE.b} ${TAVLE.y + 380} L ${TAVLE.x + TAVLE.b} ${TAVLE.y + TAVLE.h} L ${TAVLE.x} ${TAVLE.y + TAVLE.h} Z`,
            dx: -6,
            dy: 18,
            r: 1,
        },
    ];
    return (
        <g>
            <defs>
                {biter.map((b, i) => (
                    <clipPath key={i} id={`meso-bit-${i}`}>
                        <path d={b.klipp} />
                    </clipPath>
                ))}
            </defs>
            {biter.map((b, i) => (
                <motion.g
                    key={i}
                    initial={false}
                    animate={{
                        x: samlet ? 0 : b.dx,
                        y: samlet ? 0 : b.dy,
                        rotate: samlet ? 0 : b.r,
                    }}
                    transition={{ duration: 1.2 }}
                    style={{
                        transformOrigin: `${TAVLE.x + TAVLE.b / 2}px ${TAVLE.y + TAVLE.h / 2}px`,
                    }}
                >
                    <g clipPath={`url(#meso-bit-${i})`}>
                        <rect
                            x={TAVLE.x}
                            y={TAVLE.y}
                            width={TAVLE.b}
                            height={TAVLE.h}
                            rx={40}
                            fill={FARGE.leire}
                            stroke={FARGE.leireMork}
                            strokeWidth={6}
                        />
                        {tegn.map((t, j) => (
                            <Kile key={j} x={t.x} y={t.y} s={t.s} vinkel={t.v} />
                        ))}
                    </g>
                    <path d={b.klipp} fill="none" stroke={FARGE.leireMork} strokeWidth={5} />
                </motion.g>
            ))}
        </g>
    );
}

/** Fem små bilder: det tavla forteller. */
const HENDELSER = [
    'En gud advarer én mann',
    'En diger båt',
    'Dyr om bord',
    'Fugler sendes ut',
    'Et offer',
];

function Ikon({ i, x, y }: { i: number; x: number; y: number }) {
    const f = FARGE.leireMork;
    switch (i) {
        case 0:
            return (
                <g>
                    <circle
                        cx={x - 14}
                        cy={y - 10}
                        r={14}
                        fill="none"
                        stroke={FARGE.gull}
                        strokeWidth={5}
                    />
                    <circle cx={x + 16} cy={y + 2} r={8} fill={f} />
                    <rect x={x + 9} y={y + 10} width={14} height={20} rx={5} fill={f} />
                </g>
            );
        case 1:
            return (
                <g>
                    <rect x={x - 26} y={y - 22} width={52} height={40} fill={f} />
                    <path
                        d={`M ${x - 32} ${y - 22} L ${x} ${y - 40} L ${x + 32} ${y - 22} Z`}
                        fill={f}
                    />
                </g>
            );
        case 2:
            return (
                <g fill={f}>
                    <rect x={x - 28} y={y - 10} width={34} height={18} rx={6} />
                    <rect x={x - 26} y={y + 6} width={5} height={14} />
                    <rect x={x - 2} y={y + 6} width={5} height={14} />
                    <circle cx={x + 10} cy={y - 14} r={9} />
                    <rect x={x + 14} y={y - 6} width={18} height={12} rx={5} />
                </g>
            );
        case 3:
            return (
                <path
                    d={`M ${x - 30} ${y} Q ${x - 15} ${y - 20} ${x} ${y} Q ${x + 15} ${y - 20} ${x + 30} ${y}`}
                    fill="none"
                    stroke={f}
                    strokeWidth={6}
                    strokeLinecap="round"
                />
            );
        default:
            return (
                <g>
                    <path
                        d={`M ${x - 10} ${y + 16} Q ${x - 20} ${y - 8} ${x} ${y - 28} Q ${x + 20} ${y - 8} ${x + 10} ${y + 16} Z`}
                        fill="#ea580c"
                    />
                    <rect x={x - 24} y={y + 14} width={48} height={8} rx={3} fill={f} />
                </g>
            );
    }
}

function Smith({ beat }: { beat: number }) {
    return (
        <>
            {/* Museumsvegg og bord */}
            <rect x={0} y={0} width={B} height={H} fill="#efe3cc" />
            {[200, 520, 840, 1160, 1480].map((x) => (
                <rect key={x} x={x - 6} y={0} width={12} height={760} fill="#e2d3b6" />
            ))}
            <rect x={0} y={760} width={B} height={140} fill="#7c4a2a" />
            <rect x={0} y={760} width={B} height={14} fill="#5b351d" />

            <Tavla samlet={beat >= 3} />

            {/* George Smith */}
            <Vis synlig={beat <= 1}>
                <Person x={300} y={760} farge="#334155" skala={2.2} />
            </Vis>

            {/* Kileskrift trykkes inn med en pinne */}
            <Vis synlig={beat === 2}>
                <rect
                    x={1080}
                    y={250}
                    width={440}
                    height={440}
                    rx={30}
                    fill={FARGE.leire}
                    stroke={FARGE.leireMork}
                    strokeWidth={6}
                />
                {[0, 1, 2, 3].map((i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 + i * 0.9 }}
                    >
                        <Kile x={1170 + i * 80} y={520} s={3} vinkel={i === 2 ? 90 : 0} />
                    </motion.g>
                ))}
                <motion.g
                    initial={{ x: 0, y: -60 }}
                    animate={{
                        x: [0, 0, 80, 80, 160, 160, 240, 240],
                        y: [-60, 0, -60, 0, -60, 0, -60, 0],
                    }}
                    transition={{ duration: 3.6, ease: 'easeInOut' }}
                >
                    <path
                        d="M 1170 470 L 1250 300 L 1270 310 L 1188 478 Z"
                        fill="#a16207"
                        stroke="#713f12"
                        strokeWidth={4}
                    />
                </motion.g>
                <Tekst x={1300} y={650} storrelse={34}>
                    En pinne i våt leire
                </Tekst>
            </Vis>

            {/* Det tavla forteller */}
            <Vis synlig={beat >= 3}>
                {HENDELSER.map((h, i) => (
                    <motion.g
                        key={h}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: beat === 3 ? 0.4 + i * 0.9 : 0 }}
                    >
                        <rect
                            x={1060}
                            y={200 + i * 112}
                            width={500}
                            height={92}
                            rx={20}
                            fill="#ffffff"
                            stroke={FARGE.leireMork}
                            strokeWidth={4}
                        />
                        <Ikon i={i} x={1120} y={250 + i * 112} />
                        <text
                            x={1170}
                            y={258 + i * 112}
                            fontSize={32}
                            fontWeight={800}
                            fill={FARGE.blekk}
                        >
                            {h}
                        </text>
                    </motion.g>
                ))}
            </Vis>

            {/* Bibelen ved siden av */}
            <Vis synlig={beat >= 4}>
                <rect x={110} y={330} width={360} height={420} rx={18} fill="#1e3a5f" />
                <rect
                    x={130}
                    y={350}
                    width={320}
                    height={380}
                    rx={10}
                    fill="none"
                    stroke="#c9a227"
                    strokeWidth={4}
                />
                <text
                    x={290}
                    y={560}
                    textAnchor="middle"
                    fontSize={56}
                    fontWeight={900}
                    fill="#f5d77a"
                >
                    Bibelen
                </text>
            </Vis>
        </>
    );
}

function Hjemme({ beat }: { beat: number }) {
    const huset = beat === 2 ? 0.15 : 1;
    return (
        <>
            <rect x={0} y={0} width={B} height={H} fill="#f4ead8" />
            <rect x={0} y={760} width={B} height={140} fill="#d9c08f" />
            <motion.g initial={false} animate={{ opacity: huset }} transition={{ duration: 0.8 }}>
                {/* Huset i snitt: vegger, flatt tak, døråpning */}
                <rect x={260} y={300} width={1080} height={460} fill="#ead7b4" />
                <rect x={240} y={270} width={1120} height={40} fill="#a47148" />
                <rect x={240} y={300} width={30} height={460} fill="#b98b5e" />
                <rect x={1330} y={300} width={30} height={460} fill="#b98b5e" />
                <rect x={1180} y={520} width={150} height={240} fill="#7c4a2a" />
                {/* Familien */}
                <Person x={480} y={760} farge="#9a3412" skala={1.6} />
                <Person x={600} y={760} farge="#0f766e" skala={1.3} />
                <Person x={700} y={760} farge="#a16207" skala={1.0} />
                {/* Det lille alteret med gudestatue og offerskål */}
                <Vis synlig={beat >= 1}>
                    <rect
                        x={900}
                        y={600}
                        width={160}
                        height={160}
                        fill="#c9a273"
                        stroke={FARGE.leireMork}
                        strokeWidth={5}
                    />
                    <rect x={960} y={520} width={40} height={80} rx={10} fill="#8a6844" />
                    <circle cx={980} cy={505} r={20} fill="#8a6844" />
                    <path d="M 912 600 Q 935 580 958 600 Z" fill="#ea580c" />
                </Vis>
            </motion.g>
            <Vis synlig={beat === 1 || beat === 3}>
                <Tekst x={980} y={460} storrelse={34}>
                    Gudestatue
                </Tekst>
                <Tekst x={980} y={830} storrelse={34}>
                    Lite offeralter
                </Tekst>
            </Vis>
            <Vis synlig={beat === 3}>
                <ellipse cx={720} cy={600} rx={520} ry={260} fill="#fbbf24" opacity={0.18} />
            </Vis>

            {/* Sylinderseglet trilles over leira */}
            <Vis synlig={beat === 2}>
                <Segl />
            </Vis>
        </>
    );
}

/** Seglet ruller fra venstre mot høyre og etterlater et mønster i leira. */
function Segl() {
    return (
        <g>
            <rect
                x={260}
                y={380}
                width={1080}
                height={180}
                rx={24}
                fill={FARGE.leire}
                stroke={FARGE.leireMork}
                strokeWidth={6}
            />
            <defs>
                <clipPath id="meso-avtrykk">
                    <motion.rect
                        x={280}
                        y={390}
                        height={160}
                        initial={{ width: 0 }}
                        animate={{ width: 1040 }}
                        transition={{ duration: 3.2, ease: 'linear' }}
                    />
                </clipPath>
            </defs>
            <g clipPath="url(#meso-avtrykk)">
                {Array.from({ length: 7 }, (_, i) => {
                    const x = 330 + i * 150;
                    return (
                        <g key={i} fill={FARGE.leireMork}>
                            <circle cx={x} cy={430} r={14} />
                            <rect x={x - 12} y={444} width={24} height={60} rx={8} />
                            <path
                                d={`M ${x + 40} 420 l 10 22 l 22 2 l -18 14 l 6 22 l -20 -12 l -20 12 l 6 -22 l -18 -14 l 22 -2 Z`}
                            />
                            <Kile x={x + 52} y={500} s={1.2} />
                        </g>
                    );
                })}
            </g>
            <motion.g
                initial={{ x: 0 }}
                animate={{ x: 1040 }}
                transition={{ duration: 3.2, ease: 'linear' }}
            >
                <rect
                    x={240}
                    y={260}
                    width={80}
                    height={170}
                    rx={14}
                    fill="#57534e"
                    stroke="#292524"
                    strokeWidth={5}
                />
                {[0, 1, 2, 3].map((k) => (
                    <rect
                        key={k}
                        x={250}
                        y={280 + k * 38}
                        width={60}
                        height={14}
                        rx={4}
                        fill="#a8a29e"
                    />
                ))}
            </motion.g>
        </g>
    );
}

export function MesoTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'smith';
    const tekster = OVERSKRIFT[modus];
    return (
        <Flate bakgrunn={FARGE.bakgrunn}>
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                {modus === 'smith' ? <Smith beat={beat} /> : <Hjemme beat={beat} />}
            </svg>
            {modus === 'smith' && (
                <Kort synlig={beat === 1} venstre={20} topp={110} bredde={300} farge={FARGE.gull}>
                    Begynte som lærling hos en som graverte pengesedler
                </Kort>
            )}
            {modus === 'smith' && (
                <Kort synlig={beat === 4} venstre={40} topp={110} bredde={260} farge="#1e3a5f">
                    Han hadde bare aldri sett den utenfor Bibelen
                </Kort>
            )}
            {modus === 'hjemme' && (
                <Kort
                    synlig={beat === 2}
                    venstre={300}
                    topp={390}
                    bredde={400}
                    farge={FARGE.leireMork}
                >
                    En liten steinrull, trillet over våt leire
                </Kort>
            )}
            <Overskrift tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </Flate>
    );
}
