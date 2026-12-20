import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Messingplatene i 2D.
 * «plate»: tre slags plater (obaen med følget, krigere, en portugisisk handelsmann), og
 * størrelsen som viser hvem som hadde makt.
 * «stoping»: voksutsmelting i snitt: voks, leire, varme, messing, formen knuses.
 */

type Modus = 'plate' | 'stoping';

const MESSING_LYS = '#e2b456';
const MESSING = '#c08a2e';
const MESSING_MORK = '#8a5a1c';
const RELIEFF = '#6e4512';
const ROD = '#b91c1c';

/* ------------------------------------------------------------------ figurer på platen */

type Hode = 'krone' | 'hjelm' | 'hatt' | 'bar';

function Figur({
    x,
    fot,
    h,
    hode = 'bar',
    spyd = false,
    skjold = false,
    hellebard = false,
    farge = RELIEFF,
}: {
    x: number;
    fot: number;
    h: number;
    hode?: Hode;
    spyd?: boolean;
    skjold?: boolean;
    hellebard?: boolean;
    farge?: string;
}) {
    const topp = fot - h;
    const hodeR = h * 0.1;
    const hodeY = topp + hodeR + h * 0.08;
    const skulder = hodeY + hodeR + h * 0.04;
    const b1 = h * 0.12;
    const b2 = h * 0.17;
    const kjole = fot - h * 0.12;
    return (
        <g>
            {/* Kjortel */}
            <path
                d={`M ${x - b1} ${skulder} L ${x + b1} ${skulder} L ${x + b2} ${kjole} L ${x - b2} ${kjole} Z`}
                fill={farge}
                stroke={MESSING_MORK}
                strokeWidth={3}
            />
            {/* Bein */}
            <rect x={x - b2 * 0.55} y={kjole} width={h * 0.07} height={h * 0.12} fill={farge} />
            <rect
                x={x + b2 * 0.55 - h * 0.07}
                y={kjole}
                width={h * 0.07}
                height={h * 0.12}
                fill={farge}
            />
            {/* Halskjeder */}
            <rect
                x={x - h * 0.07}
                y={skulder - h * 0.05}
                width={h * 0.14}
                height={h * 0.07}
                rx={h * 0.02}
                fill={MESSING_LYS}
                stroke={MESSING_MORK}
                strokeWidth={2}
            />
            {/* Hode */}
            <circle
                cx={x}
                cy={hodeY}
                r={hodeR}
                fill={farge}
                stroke={MESSING_MORK}
                strokeWidth={3}
            />
            {hode === 'krone' && (
                <rect
                    x={x - hodeR * 0.85}
                    y={topp - h * 0.02}
                    width={hodeR * 1.7}
                    height={h * 0.12}
                    rx={6}
                    fill={farge}
                    stroke={MESSING_LYS}
                    strokeWidth={3}
                />
            )}
            {hode === 'hjelm' && (
                <path
                    d={`M ${x - hodeR * 1.1} ${hodeY - hodeR * 0.2} Q ${x} ${topp - h * 0.06} ${x + hodeR * 1.1} ${hodeY - hodeR * 0.2} Z`}
                    fill={farge}
                    stroke={MESSING_LYS}
                    strokeWidth={3}
                />
            )}
            {hode === 'hatt' && (
                <>
                    <rect
                        x={x - hodeR * 2.1}
                        y={hodeY - hodeR * 0.9}
                        width={hodeR * 4.2}
                        height={h * 0.025}
                        rx={4}
                        fill={farge}
                        stroke={MESSING_LYS}
                        strokeWidth={2}
                    />
                    <rect
                        x={x - hodeR * 0.9}
                        y={hodeY - hodeR * 2.1}
                        width={hodeR * 1.8}
                        height={hodeR * 1.3}
                        rx={6}
                        fill={farge}
                        stroke={MESSING_LYS}
                        strokeWidth={2}
                    />
                </>
            )}
            {spyd && (
                <>
                    <line
                        x1={x + b2 + 10}
                        y1={fot}
                        x2={x + b2 + 10}
                        y2={topp - h * 0.12}
                        stroke={farge}
                        strokeWidth={h * 0.025}
                    />
                    <path
                        d={`M ${x + b2 + 10} ${topp - h * 0.22} l ${-h * 0.03} ${h * 0.1} l ${h * 0.06} 0 Z`}
                        fill={farge}
                    />
                </>
            )}
            {skjold && (
                <rect
                    x={x - b2 - h * 0.16}
                    y={skulder + h * 0.08}
                    width={h * 0.18}
                    height={h * 0.34}
                    rx={h * 0.06}
                    fill={farge}
                    stroke={MESSING_LYS}
                    strokeWidth={3}
                />
            )}
            {hellebard && (
                <>
                    <line
                        x1={x - b2 - 14}
                        y1={fot}
                        x2={x - b2 - 14}
                        y2={topp - h * 0.18}
                        stroke={farge}
                        strokeWidth={h * 0.025}
                    />
                    <path
                        d={`M ${x - b2 - 14} ${topp - h * 0.12} q ${-h * 0.16} ${h * 0.02} ${-h * 0.14} ${h * 0.13} L ${x - b2 - 14} ${topp - h * 0.02} Z`}
                        fill={farge}
                        stroke={MESSING_LYS}
                        strokeWidth={2}
                    />
                    <path
                        d={`M ${x - b2 - 14} ${topp - h * 0.3} l ${-h * 0.025} ${h * 0.1} l ${h * 0.05} 0 Z`}
                        fill={farge}
                    />
                </>
            )}
        </g>
    );
}

/** Selve messingplata med kant og rosetter. */
function Plata({
    x,
    y,
    b,
    h,
    children,
}: {
    x: number;
    y: number;
    b: number;
    h: number;
    children: ReactNode;
}) {
    const rosetter: [number, number][] = [];
    for (let i = 0; i < 4; i++) {
        rosetter.push([x + b * 0.18 + i * b * 0.21, y + h * 0.1]);
    }
    return (
        <g>
            <rect x={x + 10} y={y + 14} width={b} height={h} rx={18} fill="#000" opacity={0.25} />
            <rect
                x={x}
                y={y}
                width={b}
                height={h}
                rx={18}
                fill="url(#benin-messing)"
                stroke={MESSING_MORK}
                strokeWidth={6}
            />
            <rect
                x={x + 22}
                y={y + 22}
                width={b - 44}
                height={h - 44}
                rx={10}
                fill="none"
                stroke={MESSING_MORK}
                strokeWidth={3}
                opacity={0.6}
            />
            {rosetter.map(([rx, ry]) => (
                <g key={rx}>
                    <circle
                        cx={rx}
                        cy={ry}
                        r={16}
                        fill={MESSING_LYS}
                        stroke={MESSING_MORK}
                        strokeWidth={3}
                    />
                    <circle cx={rx} cy={ry} r={6} fill={MESSING_MORK} />
                </g>
            ))}
            {children}
        </g>
    );
}

/* Plata står fra x 560 til 1040, y 160 til 860. Figurene står på fot = 800. */
const PX = 560;
const PY = 170;
const PB = 480;
const PH = 680;
const FOT = 800;

const OBA_H = 470;
const FOLGE_H = 330;
const LITEN_H = 170;

function ObaPlate() {
    return (
        <Plata x={PX} y={PY} b={PB} h={PH}>
            <Figur x={648} fot={FOT} h={FOLGE_H} />
            <Figur x={952} fot={FOT} h={FOLGE_H} />
            <Figur x={612} fot={460} h={LITEN_H} />
            <Figur x={988} fot={460} h={LITEN_H} />
            <Figur x={800} fot={FOT} h={OBA_H} hode="krone" />
        </Plata>
    );
}

function KrigerPlate() {
    return (
        <Plata x={PX} y={PY} b={PB} h={PH}>
            <Figur x={665} fot={FOT} h={300} hode="hjelm" spyd />
            <Figur x={935} fot={FOT} h={300} hode="hjelm" spyd />
            <Figur x={800} fot={FOT} h={430} hode="hjelm" skjold spyd />
        </Plata>
    );
}

function PortugiserPlate() {
    return (
        <Plata x={PX} y={PY} b={PB} h={PH}>
            <Figur x={830} fot={FOT} h={440} hode="hatt" hellebard />
        </Plata>
    );
}

/* ------------------------------------------------------------------ «plate» */

const OVERSKRIFT_PLATE = [
    'Noen plater: obaen og folket rundt ham',
    'Andre plater: krigere og hærførere',
    'Portugisisk handelsmann: hatt og hellebard',
    'Obaen: nesten alltid størst, midt på platen',
    'Jo mindre figur, jo lavere plass',
];

function Lapp({
    x,
    y,
    tekst,
    farge = '#0f172a',
    anker = 'start',
}: {
    x: number;
    y: number;
    tekst: string;
    farge?: string;
    anker?: 'start' | 'end';
}) {
    const b = tekst.length * 38 * 0.6 + 40;
    const x0 = anker === 'start' ? x : x - b;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <rect
                x={x0}
                y={y - 46}
                width={b}
                height={64}
                rx={16}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={4}
            />
            <text
                x={x0 + b / 2}
                y={y}
                textAnchor="middle"
                fontSize={38}
                fontWeight={800}
                fill={farge}
            >
                {tekst}
            </text>
        </motion.g>
    );
}

function Maal({
    x,
    topp,
    bunn,
    farge,
    tekst,
}: {
    x: number;
    topp: number;
    bunn: number;
    farge: string;
    tekst: string;
}) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <line x1={x} y1={topp} x2={x} y2={bunn} stroke={farge} strokeWidth={8} />
            <line x1={x - 18} y1={topp} x2={x + 18} y2={topp} stroke={farge} strokeWidth={8} />
            <line x1={x - 18} y1={bunn} x2={x + 18} y2={bunn} stroke={farge} strokeWidth={8} />
            <text
                x={x + 30}
                y={(topp + bunn) / 2 + 14}
                fontSize={40}
                fontWeight={900}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={8}
                paintOrder="stroke"
            >
                {tekst}
            </text>
        </motion.g>
    );
}

function PlateModus({ beat }: { beat: number }) {
    const hvilken = beat === 1 ? 'kriger' : beat === 2 ? 'portugiser' : 'oba';
    return (
        <>
            <AnimatePresence mode="wait">
                <motion.g
                    key={hvilken}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {hvilken === 'oba' && <ObaPlate />}
                    {hvilken === 'kriger' && <KrigerPlate />}
                    {hvilken === 'portugiser' && <PortugiserPlate />}
                </motion.g>
            </AnimatePresence>
            {beat === 0 && (
                <>
                    <Lapp x={1080} y={420} tekst="Obaen" farge={ROD} />
                    <Lapp x={520} y={560} tekst="Folk rundt ham" anker="end" />
                </>
            )}
            {beat === 1 && <Lapp x={1080} y={420} tekst="Hærfører" farge={ROD} />}
            {beat === 1 && <Lapp x={520} y={560} tekst="Krigere" anker="end" />}
            {beat === 2 && (
                <>
                    <Lapp x={1080} y={300} tekst="Hatt" farge={ROD} />
                    <Lapp x={520} y={250} tekst="Hellebard" anker="end" farge={ROD} />
                    <Lapp x={520} y={330} tekst="langt spyd med øks" anker="end" />
                </>
            )}
            {beat >= 3 && (
                <>
                    <Maal x={1090} topp={FOT - OBA_H} bunn={FOT} farge={ROD} tekst="størst" />
                    <Maal x={480} topp={FOT - FOLGE_H} bunn={FOT} farge="#1d4ed8" tekst="" />
                    <text
                        x={460}
                        y={FOT - FOLGE_H / 2 + 14}
                        textAnchor="end"
                        fontSize={40}
                        fontWeight={900}
                        fill="#1d4ed8"
                        stroke="#ffffff"
                        strokeWidth={8}
                        paintOrder="stroke"
                    >
                        mindre
                    </text>
                </>
            )}
            {beat >= 4 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <Maal x={480} topp={460 - LITEN_H} bunn={460} farge="#475569" tekst="" />
                    <text
                        x={460}
                        y={460 - LITEN_H / 2 + 14}
                        textAnchor="end"
                        fontSize={40}
                        fontWeight={900}
                        fill="#475569"
                        stroke="#ffffff"
                        strokeWidth={8}
                        paintOrder="stroke"
                    >
                        minst
                    </text>
                    <rect
                        x={1150}
                        y={640}
                        width={400}
                        height={200}
                        rx={20}
                        fill="#ffffff"
                        stroke="#0f172a"
                        strokeWidth={4}
                    />
                    <text
                        x={1350}
                        y={700}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        Størrelse
                    </text>
                    <text
                        x={1350}
                        y={750}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={700}
                        fill="#1e293b"
                    >
                        viser hvem
                    </text>
                    <text
                        x={1350}
                        y={798}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={700}
                        fill="#1e293b"
                    >
                        som hadde makt
                    </text>
                </motion.g>
            )}
        </>
    );
}

/* ------------------------------------------------------------------ «stoping» */

const OVERSKRIFT_STOPING = [
    '1. Motivet formes i bivoks',
    '2. Leire rundt, og leira tørker',
    '3. Varme: voksen renner ut',
    '4. Flytende messing helles inn',
    '5. Leirformen knuses',
    'Én form, én plate: en original',
];

const STEG = ['Voks', 'Leire', 'Varme', 'Messing', 'Knuse'];

/** Tverrsnitt av platen: en flat plate med relieff (figurene) på toppen. */
const RELIEFF_STI =
    'M 520 560 L 560 560 Q 610 500 660 560 L 720 560 Q 800 430 880 560 L 940 560 Q 990 500 1040 560 L 1080 560 L 1080 610 L 520 610 Z';

function Flammer({ playing }: { playing: boolean }) {
    return (
        <g>
            {[600, 700, 800, 900, 1000].map((x, i) => (
                <motion.path
                    key={x}
                    d={`M ${x - 34} 760 Q ${x} 650 ${x + 34} 760 Z`}
                    fill={i % 2 ? '#f97316' : '#fbbf24'}
                    initial={{ scaleY: 0.8 }}
                    animate={{ scaleY: playing ? [0.8, 1.1, 0.9] : 1 }}
                    transition={{ duration: 0.8, repeat: playing ? 2 : 0, repeatType: 'mirror' }}
                    style={{ transformOrigin: `${x}px 760px` }}
                />
            ))}
        </g>
    );
}

function StopingModus({ beat, playing }: { beat: number; playing: boolean }) {
    const visLeire = beat >= 1 && beat <= 3;
    const hulrom = beat >= 2;
    const knust = beat >= 4;
    return (
        <>
            <defs>
                <clipPath id="benin-fyll">
                    <motion.rect
                        x={500}
                        width={600}
                        initial={{ y: 620, height: 0 }}
                        animate={beat >= 3 ? { y: 420, height: 200 } : { y: 620, height: 0 }}
                        transition={{
                            duration: beat === 3 && playing ? 3 : 0,
                            delay: beat === 3 && playing ? 1 : 0,
                        }}
                    />
                </clipPath>
            </defs>

            {/* Leirformen */}
            {visLeire && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                >
                    <rect
                        x={460}
                        y={400}
                        width={680}
                        height={270}
                        rx={40}
                        fill="#9a6a3f"
                        stroke="#5b3a1e"
                        strokeWidth={6}
                    />
                    {/* Kanal og trakt øverst */}
                    <rect
                        x={785}
                        y={380}
                        width={30}
                        height={70}
                        fill={hulrom ? '#2a1a10' : '#facc15'}
                    />
                    <path
                        d="M 750 340 L 850 340 L 815 382 L 785 382 Z"
                        fill="#9a6a3f"
                        stroke="#5b3a1e"
                        strokeWidth={5}
                    />
                    {/* Små kanaler nederst */}
                    <rect
                        x={575}
                        y={605}
                        width={22}
                        height={66}
                        fill={hulrom ? '#2a1a10' : '#9a6a3f'}
                    />
                    <rect
                        x={1005}
                        y={605}
                        width={22}
                        height={66}
                        fill={hulrom ? '#2a1a10' : '#9a6a3f'}
                    />
                </motion.g>
            )}

            {/* Voksmodellen, så hulrommet, så messingen */}
            {!knust && (
                <path
                    d={RELIEFF_STI}
                    fill={hulrom ? '#2a1a10' : '#facc15'}
                    stroke={hulrom ? '#2a1a10' : '#a16207'}
                    strokeWidth={4}
                />
            )}
            {beat === 3 && (
                <g clipPath="url(#benin-fyll)">
                    <path d={RELIEFF_STI} fill="#f97316" />
                    <rect x={785} y={380} width={30} height={70} fill="#f97316" />
                </g>
            )}

            {/* Voksdråper som renner ut */}
            {beat === 2 && (
                <>
                    {[586, 1016].map((x) =>
                        [0, 1, 2].map((i) => (
                            <motion.ellipse
                                key={`${x}-${i}`}
                                cx={x}
                                cy={690}
                                rx={10}
                                ry={14}
                                fill="#facc15"
                                stroke="#a16207"
                                strokeWidth={2}
                                initial={{ y: 0, opacity: 0 }}
                                animate={{ y: [0, 60 + i * 20], opacity: [0, 1, 1] }}
                                transition={{
                                    duration: 1.4,
                                    delay: i * 0.5,
                                    repeat: playing ? 2 : 0,
                                }}
                            />
                        ))
                    )}
                    <Flammer playing={playing} />
                </>
            )}

            {/* Smeltedigelen som heller messing */}
            {beat === 3 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <g transform="rotate(35 900 230)">
                        <path
                            d="M 860 170 L 960 170 L 945 280 L 875 280 Z"
                            fill="#57534e"
                            stroke="#292524"
                            strokeWidth={5}
                        />
                        <rect x={866} y={176} width={88} height={24} fill="#f97316" />
                    </g>
                    <motion.path
                        d="M 836 236 Q 812 290 800 340"
                        stroke="#f97316"
                        strokeWidth={18}
                        fill="none"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: playing ? 0.8 : 0, delay: playing ? 0.3 : 0 }}
                    />
                </motion.g>
            )}

            {/* Formen knuses: biter som flyr ut, messingplaten blir igjen */}
            {knust && (
                <>
                    {[
                        { x: 460, y: 400, w: 340, h: 135, dx: -160, dy: -70, r: -20 },
                        { x: 800, y: 400, w: 340, h: 135, dx: 160, dy: -80, r: 18 },
                        { x: 460, y: 535, w: 340, h: 135, dx: -170, dy: 110, r: 14 },
                        { x: 800, y: 535, w: 340, h: 135, dx: 170, dy: 100, r: -16 },
                    ].map((b, i) => (
                        <motion.g
                            key={i}
                            initial={{
                                x: beat === 4 ? 0 : b.dx * 1.2,
                                y: beat === 4 ? 0 : b.dy * 0.6 + 120,
                                rotate: 0,
                                opacity: 1,
                            }}
                            animate={{
                                x: beat === 4 ? b.dx : b.dx * 1.2,
                                y: beat === 4 ? b.dy : b.dy * 0.6 + 120,
                                rotate: b.r,
                                opacity: beat === 4 ? 1 : 0,
                            }}
                            transition={{
                                duration: playing && beat === 4 ? 1.2 : 0,
                                delay: playing && beat === 4 ? 0.4 : 0,
                            }}
                            style={{ transformOrigin: `${b.x + b.w / 2}px ${b.y + b.h / 2}px` }}
                        >
                            <rect
                                x={b.x}
                                y={b.y}
                                width={b.w}
                                height={b.h}
                                rx={20}
                                fill="#9a6a3f"
                                stroke="#5b3a1e"
                                strokeWidth={5}
                            />
                            <path
                                d={`M ${b.x + 30} ${b.y + 30} l 40 30 l -20 40`}
                                stroke="#5b3a1e"
                                strokeWidth={4}
                                fill="none"
                            />
                        </motion.g>
                    ))}
                    <motion.path
                        d={RELIEFF_STI}
                        fill="url(#benin-messing)"
                        stroke={MESSING_MORK}
                        strokeWidth={5}
                        initial={{ opacity: 0.6 }}
                        animate={{ opacity: 1 }}
                    />
                </>
            )}
            {beat === 0 && <Lapp x={1100} y={460} tekst="bivoks" farge="#a16207" />}
            {beat === 1 && <Lapp x={1160} y={380} tekst="leire" farge="#5b3a1e" />}
            {beat === 2 && <Lapp x={1160} y={380} tekst="hulrom" farge="#2a1a10" />}
            {beat === 4 && <Lapp x={1130} y={700} tekst="messingplate" farge={MESSING_MORK} />}
            {beat >= 5 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <rect
                        x={560}
                        y={680}
                        width={480}
                        height={110}
                        rx={22}
                        fill="#ffffff"
                        stroke={ROD}
                        strokeWidth={5}
                    />
                    <text
                        x={800}
                        y={752}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={900}
                        fill={ROD}
                    >
                        Bare ett eksemplar
                    </text>
                </motion.g>
            )}

            {/* Trinnene nederst */}
            <g>
                {STEG.map((s, i) => {
                    const ferdig = beat >= 5 || i < beat;
                    const naa = i === Math.min(beat, 4) && beat < 5;
                    const x = 280 + i * 260;
                    return (
                        <g key={s}>
                            <rect
                                x={x - 110}
                                y={810}
                                width={220}
                                height={64}
                                rx={18}
                                fill={naa ? '#b45309' : ferdig ? '#fde68a' : '#ffffff'}
                                stroke="#78350f"
                                strokeWidth={3}
                            />
                            <text
                                x={x}
                                y={854}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={800}
                                fill={naa ? '#ffffff' : '#78350f'}
                            >
                                {s}
                            </text>
                        </g>
                    );
                })}
            </g>
        </>
    );
}

/* ------------------------------------------------------------------ hovedkomponent */

export function BeninPlate({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'plate';
    const liste = modus === 'plate' ? OVERSKRIFT_PLATE : OVERSKRIFT_STOPING;
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#5a2e1c' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <linearGradient id="benin-messing" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor={MESSING_LYS} />
                        <stop offset="0.55" stopColor={MESSING} />
                        <stop offset="1" stopColor={MESSING_MORK} />
                    </linearGradient>
                    <radialGradient id="benin-lys" cx="0.5" cy="0.45" r="0.7">
                        <stop offset="0" stopColor="#8a4a2c" />
                        <stop offset="1" stopColor="#4a2416" />
                    </radialGradient>
                </defs>
                <rect width={1600} height={900} fill="url(#benin-lys)" />
                {modus === 'plate' ? (
                    <PlateModus beat={beat} />
                ) : (
                    <StopingModus beat={beat} playing={playing} />
                )}
            </svg>
            <AnimatePresence mode="wait">
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute left-0 right-0 flex justify-center"
                    style={{ top: '4%' }}
                >
                    <div
                        className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-3xl shadow-xl text-center"
                        style={{ background: '#ffffff', maxWidth: '86%' }}
                    >
                        {overskrift}
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
