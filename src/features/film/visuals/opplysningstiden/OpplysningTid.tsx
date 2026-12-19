import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { VisualProps } from '../../types';
import { TelleTall } from '../shared';

/**
 * Tall og tid i opplysningstiden-filmen.
 * «komedier»: 26 plakater for komediene som ble spilt i Lille Grønnegade fram til 1727.
 * «todelt»: Holberg som opplysningsmann og som mann av sin egen tid, side om side.
 * «slutt»: tidslinja fra opplysningstiden til romantikken, grunnloven 1814 og i dag.
 */

type Modus = 'komedier' | 'todelt' | 'slutt';

const B = 1600;
const H = 900;

function Inn({ children, forsinkelse = 0 }: { children: ReactNode; forsinkelse?: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

const bredde = (tekst: string, fs: number) => tekst.length * fs * 0.62 + fs * 1.4;

function Kort({
    x,
    y,
    tekst,
    fs = 36,
    h,
    b,
    fyll = '#ffffff',
    farge = '#0f172a',
    strek,
}: {
    x: number;
    y: number;
    tekst: string;
    fs?: number;
    h?: number;
    b?: number;
    fyll?: string;
    farge?: string;
    strek?: string;
}) {
    const bb = b ?? bredde(tekst, fs);
    const hh = h ?? fs * 2.1;
    return (
        <g>
            <rect
                x={x - bb / 2}
                y={y - hh / 2}
                width={bb}
                height={hh}
                rx={18}
                fill={fyll}
                stroke={strek}
                strokeWidth={strek ? 4 : 0}
            />
            <text
                x={x}
                y={y + fs * 0.36}
                textAnchor="middle"
                fontSize={fs}
                fontWeight={800}
                fill={farge}
            >
                {tekst}
            </text>
        </g>
    );
}

const JEPPE = 3;

function Komedier({ beat }: { beat: number }) {
    return (
        <>
            <rect x={0} y={0} width={B} height={H} fill="#2b2238" />
            {Array.from({ length: 26 }, (_, i) => {
                const rad = Math.floor(i / 13);
                const kol = i % 13;
                const x = 95 + kol * 110;
                const y = 230 + rad * 180;
                const valgt = beat >= 1 && i === JEPPE;
                return (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: beat >= 1 && !valgt ? 0.35 : 1 }}
                        transition={{ duration: 0.4, delay: beat === 0 ? 0.3 + i * 0.12 : 0 }}
                    >
                        <rect
                            x={x}
                            y={y}
                            width={86}
                            height={130}
                            rx={8}
                            fill={valgt ? '#facc15' : '#f5ecd6'}
                            stroke="#b45309"
                            strokeWidth={4}
                        />
                        <circle
                            cx={x + 43}
                            cy={y + 50}
                            r={22}
                            fill={valgt ? '#b45309' : '#d97706'}
                        />
                        <path
                            d={`M ${x + 30} ${y + 56} Q ${x + 43} ${y + 68} ${x + 56} ${y + 56}`}
                            stroke="#2b2238"
                            strokeWidth={4}
                            fill="none"
                        />
                        <rect x={x + 16} y={y + 92} width={54} height={8} rx={4} fill="#94a3b8" />
                        <rect x={x + 22} y={y + 108} width={42} height={8} rx={4} fill="#94a3b8" />
                    </motion.g>
                );
            })}
            {beat === 0 && (
                <g>
                    <text
                        x={800}
                        y={720}
                        textAnchor="middle"
                        fontSize={120}
                        fontWeight={900}
                        fill="#facc15"
                    >
                        <TelleTall verdi={26} varighet={3.2} forsinkelse={0.3} />
                    </text>
                    <text
                        x={800}
                        y={800}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={700}
                        fill="#f5ecd6"
                    >
                        komedier av Holberg spilt i Lille Grønnegade
                    </text>
                </g>
            )}
            {beat >= 1 && (
                <Inn forsinkelse={0.3}>
                    <path
                        d={`M ${95 + JEPPE * 110 + 43} 365 L ${95 + JEPPE * 110 + 43} 600`}
                        stroke="#facc15"
                        strokeWidth={5}
                    />
                    <Kort
                        x={620}
                        y={680}
                        tekst="Jeppe på Bjerget: første sesong, 1722"
                        fs={40}
                        fyll="#facc15"
                        farge="#2b2238"
                    />
                </Inn>
            )}
        </>
    );
}

function Pyramide({ x, y }: { x: number; y: number }) {
    const lag = [
        { t: 'Konge', b: 180, f: '#a16207' },
        { t: 'Adel', b: 300, f: '#7e22ce' },
        { t: 'Bønder', b: 420, f: '#57534e' },
    ];
    return (
        <g>
            {lag.map((l, i) => (
                <g key={l.t}>
                    <rect
                        x={x - l.b / 2}
                        y={y + i * 66}
                        width={l.b}
                        height={58}
                        rx={8}
                        fill={l.f}
                    />
                    <text
                        x={x}
                        y={y + i * 66 + 41}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={800}
                        fill="#ffffff"
                    >
                        {l.t}
                    </text>
                </g>
            ))}
        </g>
    );
}

function Todelt({ beat }: { beat: number }) {
    return (
        <>
            <rect x={0} y={0} width={B} height={H} fill="#f4efe3" />
            <rect
                x={70}
                y={170}
                width={700}
                height={660}
                rx={30}
                fill="#fef3c7"
                stroke="#f59e0b"
                strokeWidth={5}
            />
            <rect
                x={830}
                y={170}
                width={700}
                height={660}
                rx={30}
                fill="#e2e8f0"
                stroke="#64748b"
                strokeWidth={5}
                opacity={beat >= 2 ? 1 : 0.35}
            />
            <text x={420} y={240} textAnchor="middle" fontSize={44} fontWeight={900} fill="#92400e">
                Barn av opplysningstiden
            </text>
            <text
                x={1180}
                y={240}
                textAnchor="middle"
                fontSize={44}
                fontWeight={900}
                fill="#334155"
                opacity={beat >= 2 ? 1 : 0.35}
            >
                Barn av sin egen tid
            </text>
            <Inn forsinkelse={0.4}>
                <Kort
                    x={420}
                    y={360}
                    b={620}
                    h={120}
                    tekst="Kvinner er like kloke som menn"
                    fs={34}
                    fyll="#ffffff"
                    farge="#78350f"
                />
                <text
                    x={420}
                    y={460}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={700}
                    fill="#92400e"
                >
                    skrev han i 1722
                </text>
            </Inn>
            {beat >= 1 && (
                <Inn forsinkelse={0.4}>
                    <Kort
                        x={420}
                        y={600}
                        b={620}
                        h={120}
                        tekst="Tanke- og religionsfrihet"
                        fs={38}
                        fyll="#ffffff"
                        farge="#78350f"
                    />
                </Inn>
            )}
            {beat >= 2 && (
                <Inn forsinkelse={0.4}>
                    <Pyramide x={1180} y={300} />
                    <text
                        x={1180}
                        y={540}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={700}
                        fill="#334155"
                    >
                        nesten naturlig, mente han
                    </text>
                </Inn>
            )}
            {beat >= 3 && (
                <Inn forsinkelse={0.4}>
                    <rect x={860} y={590} width={640} height={180} rx={18} fill="#ffffff" />
                    <text
                        x={1180}
                        y={665}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={800}
                        fill="#1e293b"
                    >
                        Tvilte på at vanlige folk
                    </text>
                    <text
                        x={1180}
                        y={725}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={800}
                        fill="#1e293b"
                    >
                        kunne tenke godt selv
                    </text>
                </Inn>
            )}
        </>
    );
}

const X0 = 110;
const X1 = 1260;
const aar = (a: number) => X0 + ((a - 1680) / (1830 - 1680)) * (X1 - X0);

function Slutt({ beat }: { beat: number }) {
    const bandY = 470;
    return (
        <>
            <rect x={0} y={0} width={B} height={H} fill="#f8f5ee" />
            <defs>
                <linearGradient id="romantikk" x1="0" x2="1">
                    <stop offset="0%" stopColor="#f9a8d4" stopOpacity={0} />
                    <stop offset="58%" stopColor="#f472b6" stopOpacity={1} />
                    <stop offset="100%" stopColor="#f472b6" stopOpacity={1} />
                </linearGradient>
            </defs>
            {/* Aksen */}
            <line
                x1={X0 - 40}
                y1={bandY + 90}
                x2={X1}
                y2={bandY + 90}
                stroke="#475569"
                strokeWidth={4}
            />
            {/* Opplysningstiden */}
            <rect
                x={aar(1688)}
                y={bandY}
                width={aar(1789) - aar(1688)}
                height={70}
                rx={10}
                fill="#facc15"
                opacity={beat === 1 ? 0.45 : 1}
            />
            <text
                x={(aar(1688) + aar(1789)) / 2}
                y={bandY + 48}
                textAnchor="middle"
                fontSize={34}
                fontWeight={900}
                fill="#713f12"
            >
                Opplysningstiden
            </text>
            {[1688, 1789].map((a) => (
                <text
                    key={a}
                    x={aar(a)}
                    y={bandY + 140}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={700}
                    fill="#334155"
                >
                    {a}
                </text>
            ))}
            {/* Romantikken kommer etter */}
            <Inn forsinkelse={0.4}>
                <rect
                    x={aar(1789)}
                    y={bandY}
                    width={X1 - aar(1789)}
                    height={70}
                    rx={10}
                    fill="url(#romantikk)"
                />
                <text
                    x={(aar(1789) + X1) / 2 + 40}
                    y={bandY + 48}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={900}
                    fill="#831843"
                >
                    Romantikken
                </text>
            </Inn>
            {/* 1813 */}
            <line
                x1={aar(1813)}
                y1={bandY - 10}
                x2={aar(1813)}
                y2={330}
                stroke="#334155"
                strokeWidth={4}
            />
            <Inn forsinkelse={0.8}>
                <Kort
                    x={960}
                    y={300}
                    tekst="1813: Norske Selskab oppløst"
                    fs={34}
                    fyll="#ffffff"
                    strek="#334155"
                />
            </Inn>
            {beat === 1 && (
                <>
                    <Inn forsinkelse={0.3}>
                        <Kort
                            x={1040}
                            y={170}
                            tekst="Følelser, natur, det nasjonale"
                            fs={38}
                            fyll="#fce7f3"
                            farge="#831843"
                        />
                    </Inn>
                    <Inn forsinkelse={1.2}>
                        <text
                            x={(aar(1688) + aar(1789)) / 2}
                            y={bandY - 30}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill="#94a3b8"
                        >
                            fornuft og regler
                        </text>
                    </Inn>
                </>
            )}
            {beat >= 2 && (
                <Inn forsinkelse={0.3}>
                    <line
                        x1={aar(1814)}
                        y1={bandY + 70}
                        x2={aar(1814)}
                        y2={700}
                        stroke="#1d4ed8"
                        strokeWidth={4}
                    />
                    {/* Grunnloven som et dokument */}
                    <rect
                        x={aar(1814) - 420}
                        y={690}
                        width={92}
                        height={120}
                        rx={6}
                        fill="#ffffff"
                        stroke="#1d4ed8"
                        strokeWidth={4}
                    />
                    {[0, 1, 2, 3].map((i) => (
                        <rect
                            key={i}
                            x={aar(1814) - 408}
                            y={712 + i * 22}
                            width={68}
                            height={8}
                            rx={4}
                            fill="#93c5fd"
                        />
                    ))}
                    <Kort
                        x={aar(1814) + 30}
                        y={720}
                        tekst="1814: trykkefrihet i Norges grunnlov"
                        fs={32}
                        fyll="#dbeafe"
                        farge="#1e3a8a"
                    />
                    <text
                        x={aar(1814) + 30}
                        y={800}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={700}
                        fill="#1e3a8a"
                    >
                        gi ut tekster uten sensur
                    </text>
                </Inn>
            )}
            {beat >= 3 && (
                <Inn forsinkelse={0.3}>
                    <path
                        d={`M ${X1 + 10} ${bandY + 90} l 20 -24 l 20 48 l 20 -24`}
                        fill="none"
                        stroke="#475569"
                        strokeWidth={4}
                    />
                    <line
                        x1={X1 + 70}
                        y1={bandY + 90}
                        x2={1540}
                        y2={bandY + 90}
                        stroke="#475569"
                        strokeWidth={4}
                    />
                    <circle cx={1440} cy={bandY + 90} r={16} fill="#b91c1c" />
                    <text
                        x={1440}
                        y={bandY + 140}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={800}
                        fill="#b91c1c"
                    >
                        I dag
                    </text>
                    {/* Teatermaske */}
                    <ellipse
                        cx={1440}
                        cy={bandY - 40}
                        rx={70}
                        ry={82}
                        fill="#facc15"
                        stroke="#a16207"
                        strokeWidth={5}
                    />
                    <ellipse cx={1416} cy={bandY - 60} rx={13} ry={10} fill="#1f2937" />
                    <ellipse cx={1464} cy={bandY - 60} rx={13} ry={10} fill="#1f2937" />
                    <path
                        d={`M 1406 ${bandY - 20} Q 1440 ${bandY + 10} 1474 ${bandY - 20}`}
                        fill="none"
                        stroke="#1f2937"
                        strokeWidth={7}
                        strokeLinecap="round"
                    />
                    <text
                        x={1440}
                        y={bandY + 195}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={800}
                        fill="#7f1d1d"
                    >
                        Spilles fortsatt
                    </text>
                </Inn>
            )}
        </>
    );
}

const LAPPER: Record<Modus, string[]> = {
    komedier: ['Fram til 1727', 'Komedien om Jeppe'],
    todelt: [
        'Holberg: to sider',
        'Holberg: to sider',
        'Men ikke opprører',
        'Begge deler på én gang',
    ],
    slutt: [
        'En ny tid: romantikken',
        'Fra fornuft til følelser',
        'Men ideene levde videre',
        'Holberg i dag',
    ],
};

export function OpplysningTid({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'komedier';
    const lapper = LAPPER[modus];
    const lapp = lapper[Math.min(beat, lapper.length - 1)];
    const visLapp = !(modus === 'slutt' && beat === 1);
    return (
        <div className="absolute inset-0 overflow-hidden">
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
                {modus === 'komedier' && <Komedier beat={beat} />}
                {modus === 'todelt' && <Todelt beat={beat} />}
                {modus === 'slutt' && <Slutt beat={beat} />}
            </svg>
            {visLapp && (
                <div className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={lapp}
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-4xl shadow-xl"
                            style={{ background: 'rgba(255,255,255,0.92)' }}
                        >
                            {lapp}
                        </motion.div>
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
