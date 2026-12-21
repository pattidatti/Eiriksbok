import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { TelleTall } from '../shared';

/**
 * Regningen etter opprøret.
 * - «regning»: fredsavtalen 7. september 1901, 450 millioner tael sølv, hva et tael er,
 *   fire prosent rente og nedbetaling til slutten av 1940.
 * - «tollen»: stormaktene styrer tollinntektene, og noen land sletter resten på 1920-tallet.
 * - «arhundre»: tidslinja fra opiumskrigene til 1949, «ydmykelsens århundre».
 */

type Modus = 'regning' | 'tollen' | 'arhundre';

const B = 1600;
const H = 900;

export function BokserRegning({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'regning';
    const bakgrunn = modus === 'regning' ? '#e6ebf0' : modus === 'tollen' ? '#f2e8d5' : '#f8f5ee';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: bakgrunn }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'regning' && <Regning beat={beat} />}
                {modus === 'tollen' && <Tollen beat={beat} />}
                {modus === 'arhundre' && <Arhundre beat={beat} />}
            </svg>
        </div>
    );
}

function Inn({
    children,
    forsinkelse = 0,
    k,
}: {
    children: ReactNode;
    forsinkelse?: number;
    k: string;
}) {
    return (
        <motion.g
            key={k}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

/** En sølvbarre sett på skrå. */
function Barre({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path
                d="M -50 0 L 50 0 L 38 -30 L -38 -30 Z"
                fill="#cbd5e1"
                stroke="#475569"
                strokeWidth={3}
            />
            <path
                d="M -38 -30 L 38 -30 L 30 -38 L -30 -38 Z"
                fill="#f1f5f9"
                stroke="#475569"
                strokeWidth={3}
            />
        </g>
    );
}

function Regning({ beat }: { beat: number }) {
    // Haugen med barrer: en pyramide som ikke er ment å telles.
    const haug: [number, number][] = [];
    for (let rad = 0; rad < 6; rad++)
        for (let i = 0; i < 7 - rad; i++)
            haug.push([330 + i * 104 + rad * 52 - 260, 700 - rad * 40]);
    const x0 = 230;
    const x1 = 1380;
    const år = (a: number) => x0 + ((a - 1901) / (1940 - 1901)) * (x1 - x0);
    return (
        <>
            <AnimatePresence>
                {beat === 0 && (
                    <Inn key="avtale" k="avtale">
                        <g transform="rotate(-2 560 460)">
                            <rect
                                x={360}
                                y={150}
                                width={480}
                                height={640}
                                rx={10}
                                fill="#fffdf6"
                                stroke="#a8a29e"
                                strokeWidth={4}
                            />
                            <text
                                x={600}
                                y={240}
                                textAnchor="middle"
                                fontSize={50}
                                fontWeight={900}
                                fill="#0f172a"
                            >
                                Fredsavtalen
                            </text>
                            <text
                                x={600}
                                y={300}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={700}
                                fill="#475569"
                            >
                                Beijing, 7. september 1901
                            </text>
                            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                                <rect
                                    key={i}
                                    x={420}
                                    y={350 + i * 50}
                                    width={i % 3 === 2 ? 260 : 360}
                                    height={14}
                                    rx={7}
                                    fill="#d6d3d1"
                                />
                            ))}
                            <circle cx={760} cy={720} r={44} fill="#b91c1c" />
                        </g>
                        <motion.g
                            initial={{ opacity: 0, scale: 1.4 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 1.2, duration: 0.5 }}
                            style={{ transformOrigin: '1180px 450px' }}
                        >
                            <g transform="rotate(-6 1180 450)">
                                <rect
                                    x={930}
                                    y={370}
                                    width={500}
                                    height={160}
                                    rx={16}
                                    fill="none"
                                    stroke="#b91c1c"
                                    strokeWidth={10}
                                />
                                <text
                                    x={1180}
                                    y={440}
                                    textAnchor="middle"
                                    fontSize={40}
                                    fontWeight={900}
                                    fill="#b91c1c"
                                >
                                    Bokserorganisasjonen
                                </text>
                                <text
                                    x={1180}
                                    y={500}
                                    textAnchor="middle"
                                    fontSize={48}
                                    fontWeight={900}
                                    fill="#b91c1c"
                                >
                                    FORBUDT
                                </text>
                            </g>
                        </motion.g>
                    </Inn>
                )}
            </AnimatePresence>
            {beat >= 1 && (
                <Inn key="haug" k="haug">
                    {haug.map(([x, y], i) => (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0, y: -40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + i * 0.04 }}
                        >
                            <Barre x={x} y={beat >= 3 ? y - 220 : y} s={beat >= 3 ? 0.7 : 1} />
                        </motion.g>
                    ))}
                    <text
                        x={1100}
                        y={190}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={700}
                        fill="#475569"
                    >
                        Artikkel 6 i avtalen
                    </text>
                    <text
                        x={1100}
                        y={300}
                        textAnchor="middle"
                        fontSize={110}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        <TelleTall verdi={450} />
                    </text>
                    <text
                        x={1100}
                        y={370}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={800}
                        fill="#0f172a"
                    >
                        millioner tael sølv i erstatning
                    </text>
                </Inn>
            )}
            {beat === 2 && (
                <Inn key="vekt" k="vekt" forsinkelse={0.3}>
                    {/* Skålvekt i balanse: en barre mot ett lodd */}
                    <line x1={1100} y1={480} x2={1100} y2={760} stroke="#334155" strokeWidth={10} />
                    <rect x={1040} y={750} width={120} height={20} rx={6} fill="#334155" />
                    <line x1={940} y1={500} x2={1260} y2={500} stroke="#334155" strokeWidth={10} />
                    <line x1={960} y1={500} x2={960} y2={600} stroke="#334155" strokeWidth={4} />
                    <line x1={1240} y1={500} x2={1240} y2={600} stroke="#334155" strokeWidth={4} />
                    <path d="M 900 600 L 1020 600 L 1000 625 L 920 625 Z" fill="#94a3b8" />
                    <path d="M 1180 600 L 1300 600 L 1280 625 L 1200 625 Z" fill="#94a3b8" />
                    <Barre x={960} y={598} s={0.8} />
                    <rect x={1215} y={560} width={50} height={40} rx={6} fill="#78716c" />
                    <rect x={830} y={660} width={540} height={0} fill="none" />
                    <text
                        x={1100}
                        y={840}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={800}
                        fill="#0f172a"
                        stroke="#e6ebf0"
                        strokeWidth={8}
                        paintOrder="stroke"
                    >
                        Tael: en kinesisk vektenhet for sølv
                    </text>
                </Inn>
            )}
            {beat >= 3 && (
                <Inn key="linje" k="linje">
                    <line x1={x0} y1={700} x2={x1} y2={700} stroke="#334155" strokeWidth={6} />
                    {[1901, 1940].map((a) => (
                        <g key={a}>
                            <line
                                x1={år(a)}
                                y1={680}
                                x2={år(a)}
                                y2={720}
                                stroke="#334155"
                                strokeWidth={6}
                            />
                            <text
                                x={år(a)}
                                y={780}
                                textAnchor="middle"
                                fontSize={44}
                                fontWeight={900}
                                fill="#0f172a"
                            >
                                {a}
                            </text>
                        </g>
                    ))}
                    <motion.rect
                        x={x0}
                        y={660}
                        height={30}
                        rx={8}
                        fill="#64748b"
                        initial={{ width: 0 }}
                        animate={{ width: beat >= 4 ? x1 - x0 : 0 }}
                        transition={{ duration: 4, ease: 'linear' }}
                    />
                    <g>
                        <rect x={x0} y={540} width={420} height={80} rx={40} fill="#b91c1c" />
                        <text
                            x={x0 + 210}
                            y={593}
                            textAnchor="middle"
                            fontSize={38}
                            fontWeight={900}
                            fill="#fff"
                        >
                            + 4 % rente i året
                        </text>
                    </g>
                    {beat >= 4 && (
                        <Inn key="nesten" k="nesten" forsinkelse={3.4}>
                            <text
                                x={(x0 + x1) / 2}
                                y={850}
                                textAnchor="middle"
                                fontSize={44}
                                fontWeight={900}
                                fill="#b91c1c"
                            >
                                nesten 40 år
                            </text>
                        </Inn>
                    )}
                </Inn>
            )}
        </>
    );
}

function Tollen({ beat }: { beat: number }) {
    const grå = beat >= 3;
    return (
        <>
            <g opacity={grå ? 0.45 : 1} style={{ transition: 'opacity 1.2s' }}>
                {/* Havet og skipene til høyre */}
                <rect x={1050} y={560} width={550} height={340} fill="#93c5fd" />
                {[0, 1].map((i) => (
                    <g key={i} transform={`translate(${1260 + i * 170} ${640 + i * 90})`}>
                        <path d="M -80 0 L 80 0 L 60 32 L -60 32 Z" fill="#334155" />
                        <rect x={-40} y={-36} width={36} height={36} fill="#b45309" />
                        <rect x={4} y={-30} width={30} height={30} fill="#92400e" />
                    </g>
                ))}
                {/* Tollhuset */}
                <rect
                    x={240}
                    y={330}
                    width={600}
                    height={330}
                    fill="#e7d9bb"
                    stroke="#78716c"
                    strokeWidth={4}
                />
                <path d="M 200 340 L 540 210 L 880 340 Z" fill="#475569" />
                <rect x={400} y={370} width={280} height={74} rx={10} fill="#7f1d1d" />
                <text
                    x={540}
                    y={422}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill="#fff"
                >
                    TOLLEN
                </text>
                <rect x={500} y={520} width={80} height={140} fill="#78350f" />
                <rect x={0} y={660} width={1050} height={240} fill="#d6c7a6" />
                {/* Kassa foran huset */}
                <rect
                    x={870}
                    y={600}
                    width={170}
                    height={110}
                    rx={10}
                    fill="#78350f"
                    stroke="#451a03"
                    strokeWidth={5}
                />
                <rect
                    x={870}
                    y={590}
                    width={170}
                    height={30}
                    rx={8}
                    fill="#92400e"
                    stroke="#451a03"
                    strokeWidth={5}
                />
                {/* Mynter fra skipene til kassa */}
                {[0, 1, 2, 3, 4].map((i) => (
                    <motion.circle
                        key={i}
                        r={16}
                        fill="#e2e8f0"
                        stroke="#475569"
                        strokeWidth={3}
                        cx={1200}
                        cy={620}
                        initial={{ x: 0, y: 0, opacity: 0 }}
                        animate={{ x: [0, -240], y: [0, -20], opacity: [0, 1, 0] }}
                        transition={{ duration: 2.4, delay: i * 0.5, repeat: grå ? 0 : 1 }}
                    />
                ))}
            </g>
            {/* Hengelåsen og hvem som har nøkkelen */}
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                <rect
                    x={930}
                    y={630}
                    width={50}
                    height={40}
                    rx={6}
                    fill="#facc15"
                    stroke="#713f12"
                    strokeWidth={4}
                />
                <path
                    d="M 940 632 L 940 614 Q 955 596 970 614 L 970 632"
                    stroke="#713f12"
                    strokeWidth={6}
                    fill="none"
                />
                <rect x={720} y={120} width={800} height={110} rx={20} fill="#1e293b" />
                <text
                    x={1120}
                    y={192}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill="#fde68a"
                >
                    Stormaktene styrer tollinntektene
                </text>
            </motion.g>
            <AnimatePresence>
                {beat === 1 && (
                    <Inn key="snudd" k="snudd">
                        <rect
                            x={80}
                            y={740}
                            width={1440}
                            height={120}
                            rx={20}
                            fill="#ffffff"
                            opacity={0.96}
                        />
                        <text x={110} y={790} fontSize={36} fontWeight={700} fill="#475569">
                            Kina gjorde opprør mot utenlandsk styring.
                        </text>
                        <text x={110} y={840} fontSize={40} fontWeight={900} fill="#b91c1c">
                            Nå styrte utlendinger en del av statskassa.
                        </text>
                    </Inn>
                )}
                {beat >= 2 && (
                    <Inn key="slettet" k="slettet">
                        <rect
                            x={80}
                            y={740}
                            width={1440}
                            height={120}
                            rx={20}
                            fill="#ffffff"
                            opacity={0.96}
                        />
                        <text x={110} y={790} fontSize={36} fontWeight={700} fill="#475569">
                            1920-tallet:
                        </text>
                        <text x={110} y={840} fontSize={40} fontWeight={900} fill="#0f172a">
                            Flere av landene slettet resten av gjelden.
                        </text>
                    </Inn>
                )}
                {beat >= 3 && (
                    <Inn key="skaden" k="skaden" forsinkelse={0.4}>
                        <rect x={1000} y={300} width={560} height={120} rx={20} fill="#b91c1c" />
                        <text
                            x={1280}
                            y={377}
                            textAnchor="middle"
                            fontSize={44}
                            fontWeight={900}
                            fill="#fff"
                        >
                            Skaden hadde alt skjedd
                        </text>
                    </Inn>
                )}
            </AnimatePresence>
        </>
    );
}

function Arhundre({ beat }: { beat: number }) {
    const ax0 = 420;
    const ax1 = 1460;
    const x = (a: number) => ax0 + ((a - 1890) / (1952 - 1890)) * (ax1 - ax0);
    const y = 470;
    const qing = x(1911);
    return (
        <>
            <text
                x={B / 2}
                y={110}
                textAnchor="middle"
                fontSize={50}
                fontWeight={900}
                fill="#0f172a"
            >
                Fra opiumskrigene til 1949
            </text>
            {/* Brutt akse: opiumskrigene ligger lenger tilbake */}
            <line x1={120} y1={y} x2={300} y2={y} stroke="#334155" strokeWidth={6} />
            <path
                d={`M 300 ${y} L 320 ${y - 22} L 345 ${y + 22} L 370 ${y - 22} L 390 ${y}`}
                stroke="#334155"
                strokeWidth={6}
                fill="none"
            />
            <line x1={390} y1={y} x2={ax1 + 40} y2={y} stroke="#334155" strokeWidth={6} />
            <Merke x={190} y={y} tekst="Opiumskrigene" under />
            <Merke x={x(1895)} y={y} tekst="1895: Japan" under dempet={beat >= 1} />
            <Merke x={x(1900)} y={y} tekst="1900: bokserne" rod={beat === 0} start />
            {beat === 0 && (
                <Inn key="forsok" k="forsok">
                    <rect
                        x={x(1900) - 300}
                        y={180}
                        width={600}
                        height={110}
                        rx={18}
                        fill="#ffffff"
                        stroke="#b91c1c"
                        strokeWidth={4}
                    />
                    <text
                        x={x(1900)}
                        y={232}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        Siste store forsøk på å redde
                    </text>
                    <text
                        x={x(1900)}
                        y={274}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        keiserriket
                    </text>
                </Inn>
            )}
            {beat >= 1 && (
                <Inn key="qing" k="qing">
                    <Merke x={qing} y={y} tekst="" />
                    <text
                        x={qing}
                        y={y + 140}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        Elleve år senere:
                    </text>
                    <text
                        x={qing}
                        y={y + 185}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill="#b91c1c"
                    >
                        Qing faller
                    </text>
                </Inn>
            )}
            {beat >= 2 && (
                <Inn key="borgerkrig" k="borgerkrig">
                    <defs>
                        <linearGradient id="bokser-borgerkrig" x1="0" x2="1">
                            <stop offset="0" stopColor="#b91c1c" stopOpacity={0} />
                            <stop offset="0.35" stopColor="#b91c1c" stopOpacity={0.75} />
                            <stop offset="1" stopColor="#b91c1c" stopOpacity={0.9} />
                        </linearGradient>
                    </defs>
                    <rect
                        x={qing + 40}
                        y={y - 34}
                        width={x(1949) - qing - 40}
                        height={24}
                        rx={6}
                        fill="url(#bokser-borgerkrig)"
                    />
                    <text
                        x={(qing + x(1949)) / 2 + 60}
                        y={y - 60}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={800}
                        fill="#7f1d1d"
                    >
                        lang borgerkrig
                    </text>
                    <Merke x={x(1949)} y={y} tekst="1949" />
                    <text
                        x={x(1949)}
                        y={y + 80}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={800}
                        fill="#0f172a"
                    >
                        kommunistisk
                    </text>
                    <text
                        x={x(1949)}
                        y={y + 116}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={800}
                        fill="#0f172a"
                    >
                        stat
                    </text>
                </Inn>
            )}
            {beat >= 3 && (
                <Inn key="ydmyk" k="ydmyk">
                    <path
                        d={`M 190 ${y - 150} L 190 ${y - 180} L ${x(1949)} ${y - 180} L ${x(1949)} ${y - 150}`}
                        stroke="#0f172a"
                        strokeWidth={6}
                        fill="none"
                    />
                    <rect
                        x={B / 2 - 360}
                        y={y - 270}
                        width={720}
                        height={80}
                        rx={40}
                        fill="#0f172a"
                    />
                    <text
                        x={B / 2}
                        y={y - 216}
                        textAnchor="middle"
                        fontSize={42}
                        fontWeight={900}
                        fill="#fde68a"
                    >
                        Ydmykelsens århundre
                    </text>
                </Inn>
            )}
            {beat >= 4 && (
                <Inn key="idag" k="idag">
                    <rect x={300} y={700} width={1000} height={130} rx={24} fill="#b91c1c" />
                    <text
                        x={800}
                        y={752}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={700}
                        fill="#fee2e2"
                    >
                        Kinesiske ledere i dag:
                    </text>
                    <text
                        x={800}
                        y={804}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        aldri mer skal Kina la seg presse av andre
                    </text>
                </Inn>
            )}
        </>
    );
}

function Merke({
    x,
    y,
    tekst,
    under,
    rod,
    dempet,
    start,
}: {
    x: number;
    y: number;
    tekst: string;
    under?: boolean;
    rod?: boolean;
    dempet?: boolean;
    start?: boolean;
}) {
    return (
        <g opacity={dempet ? 0.5 : 1}>
            <circle
                cx={x}
                cy={y}
                r={16}
                fill={rod ? '#b91c1c' : '#0f172a'}
                stroke="#fff"
                strokeWidth={4}
            />
            <text
                x={start ? x - 14 : x}
                y={under ? y + 70 : y - 40}
                textAnchor={start ? 'start' : 'middle'}
                fontSize={34}
                fontWeight={900}
                fill={rod ? '#b91c1c' : '#0f172a'}
                stroke="#f8f5ee"
                strokeWidth={6}
                paintOrder="stroke"
            >
                {tekst}
            </text>
        </g>
    );
}
