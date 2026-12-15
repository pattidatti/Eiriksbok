import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { formatTall } from '../format';
import { FARGE } from './felles';

/**
 * Tallene i oppgjøret.
 * «trakt»: fra 92 805 etterforskede saker ned til 80 livstidsdommer, som stolper i samme skala.
 * «rettferdig»: juristene i 1950 på en vekt (63 mot 64), så kritikken: bare en femdel av dem
 * som ble etterforsket for økonomisk landssvik, ble dømt.
 */

type Modus = 'trakt' | 'rettferdig';

const B = 1600;
const H = 900;
const X0 = 380;
const MAKS_B = 860;
const bredde = (n: number) => Math.max(8, (n / 92805) * MAKS_B);

interface Rad {
    etikett: string;
    verdi: number;
    tekst: string;
    farge: string;
    fraBeat: number;
}

const RADER: Rad[] = [
    { etikett: 'Etterforsket', verdi: 92805, tekst: '92 805 saker', farge: '#64748b', fraBeat: 0 },
    { etikett: 'Straffet', verdi: 46085, tekst: '46 085 personer', farge: FARGE.straff, fraBeat: 1 },
    { etikett: 'Fengsel', verdi: 17000, tekst: 'ca. 17 000', farge: '#7f1d1d', fraBeat: 3 },
    { etikett: 'Livstid', verdi: 80, tekst: '80 av dem', farge: '#111827', fraBeat: 4 },
];
const RAD_Y = [170, 305, 440, 575];
const RAD_H = 90;

function Overskrift({ tekst }: { tekst: string }) {
    return (
        <AnimatePresence mode="wait">
            <motion.text
                key={tekst}
                x={B / 2}
                y={100}
                textAnchor="middle"
                fontSize={56}
                fontWeight={900}
                fill="#0f172a"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                {tekst}
            </motion.text>
        </AnimatePresence>
    );
}

function Trakt({ beat }: { beat: number }) {
    const delt = beat >= 2;
    const menn = bredde(30002);
    const forelegg = beat >= 5;
    return (
        <>
            <Overskrift tekst={forelegg ? 'Mange av de andre: bot' : 'Oppgjøret i tall'} />
            {RADER.map((r, i) => {
                if (beat < r.fraBeat) return null;
                const y = RAD_Y[i];
                const w = bredde(r.verdi);
                const dempet = forelegg && i !== 1;
                return (
                    <motion.g key={r.etikett} initial={{ opacity: 0 }} animate={{ opacity: dempet ? 0.3 : 1 }}>
                        <text x={X0 - 24} y={y + RAD_H / 2 + 14} textAnchor="end" fontSize={40} fontWeight={800} fill="#334155">
                            {r.etikett}
                        </text>
                        {i === 1 && delt ? (
                            <>
                                <rect x={X0} y={y} width={menn} height={RAD_H} rx={8} fill="#1e3a8a" />
                                <rect x={X0 + menn} y={y} width={w - menn} height={RAD_H} rx={8} fill={FARGE.kvinne} />
                            </>
                        ) : (
                            <motion.rect
                                x={X0}
                                y={y}
                                height={RAD_H}
                                rx={8}
                                fill={r.farge}
                                initial={{ width: 0 }}
                                animate={{ width: w }}
                                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                            />
                        )}
                        {i === 1 && delt ? (
                            <>
                                <text x={X0 + w + 24} y={y + 42} fontSize={36} fontWeight={900} fill="#1e3a8a">
                                    {formatTall(30002)} menn
                                </text>
                                <text x={X0 + w + 24} y={y + 86} fontSize={36} fontWeight={900} fill={FARGE.kvinne}>
                                    {formatTall(16083)} kvinner
                                </text>
                            </>
                        ) : (
                            <text x={X0 + w + 24} y={y + RAD_H / 2 + 14} fontSize={42} fontWeight={900} fill={r.farge}>
                                {r.tekst}
                            </text>
                        )}
                    </motion.g>
                );
            })}
            {forelegg && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                    <rect x={X0} y={700} width={1120} height={150} rx={18} fill="#ffffff" stroke={FARGE.straff} strokeWidth={4} />
                    <text x={X0 + 30} y={762} fontSize={40} fontWeight={900} fill="#0f172a">
                        Bot og tap av rettigheter, ofte med et forelegg:
                    </text>
                    <text x={X0 + 30} y={818} fontSize={36} fontWeight={700} fill="#475569">
                        godtar den tiltalte straffen, blir det ingen lang rettssak
                    </text>
                </motion.g>
            )}
        </>
    );
}

const SNOR = 130;

function Skal({ x, y, tall, etikett, farge }: { x: number; y: number; tall: number | null; etikett: string; farge: string }) {
    return (
        <g>
            <line x1={x} y1={y} x2={x - 120} y2={y + SNOR} stroke="#78716c" strokeWidth={3} />
            <line x1={x} y1={y} x2={x + 120} y2={y + SNOR} stroke="#78716c" strokeWidth={3} />
            <path d={`M ${x - 150} ${y + SNOR} Q ${x} ${y + SNOR + 70} ${x + 150} ${y + SNOR}`} fill="#a16207" stroke="#713f12" strokeWidth={4} />
            {tall !== null && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                    <text x={x} y={y + SNOR - 10} textAnchor="middle" fontSize={84} fontWeight={900} fill={farge}>
                        {tall}
                    </text>
                    <text x={x} y={y + SNOR + 110} textAnchor="middle" fontSize={40} fontWeight={800} fill={farge}>
                        {etikett}
                    </text>
                </motion.g>
            )}
        </g>
    );
}

/** Vekta med juristene. Tipper mot den tyngste siden: 64 «ikke godt nok». */
function Vekt({ beat }: { beat: number }) {
    const vinkel = beat >= 1 ? (2.5 * Math.PI) / 180 : 0;
    const px = 800;
    const py = 330;
    const arm = 440;
    const v = { x: px - arm * Math.cos(vinkel), y: py - arm * Math.sin(vinkel) };
    const h = { x: px + arm * Math.cos(vinkel), y: py + arm * Math.sin(vinkel) };
    return (
        <>
            <Overskrift tekst={beat >= 2 ? 'Delt nesten på midten' : '1950: 150 jurister i Oslo blir spurt'} />
            <path d={`M ${px} ${py} L ${px - 70} 800 L ${px + 70} 800 Z`} fill="#57534e" />
            <rect x={px - 180} y={790} width={360} height={26} rx={8} fill="#44403c" />
            <line x1={v.x} y1={v.y} x2={h.x} y2={h.y} stroke="#44403c" strokeWidth={14} strokeLinecap="round" />
            <circle cx={px} cy={py} r={18} fill="#ca8a04" />
            <Skal x={v.x} y={v.y} tall={beat >= 1 ? 63 : null} etikett="godt nok" farge={FARGE.lovlig} />
            <Skal x={h.x} y={h.y} tall={beat >= 1 ? 64 : null} etikett="ikke godt nok" farge={FARGE.straff} />
            {beat === 0 && (
                <text x={px} y={py - 60} textAnchor="middle" fontSize={44} fontWeight={800} fill="#334155">
                    Var oppgjøret godt nok?
                </text>
            )}
            {beat >= 1 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
                    <rect x={1200} y={660} width={300} height={110} rx={18} fill="#ffffff" stroke="#94a3b8" strokeWidth={4} />
                    <text x={1350} y={728} textAnchor="middle" fontSize={40} fontWeight={900} fill="#475569">
                        22 vet ikke
                    </text>
                </motion.g>
            )}
        </>
    );
}

function Okonomi({ beat }: { beat: number }) {
    return (
        <>
            <Overskrift tekst="Kritikerne:" />
            {beat === 3 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {[0, 1, 2].map((stabel) =>
                        Array.from({ length: 6 + stabel * 2 }, (_, i) => (
                            <ellipse
                                key={`${stabel}-${i}`}
                                cx={640 + stabel * 160}
                                cy={640 - i * 26}
                                rx={66}
                                ry={20}
                                fill="#eab308"
                                stroke="#a16207"
                                strokeWidth={4}
                            />
                        ))
                    )}
                    <text x={B / 2} y={250} textAnchor="middle" fontSize={50} fontWeight={900} fill="#0f172a">
                        Tjente store penger på tyskerne
                    </text>
                    <text x={B / 2} y={780} textAnchor="middle" fontSize={50} fontWeight={900} fill={FARGE.straff}>
                        Mange slapp unna
                    </text>
                </motion.g>
            )}
            {beat === 4 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <text x={B / 2} y={250} textAnchor="middle" fontSize={44} fontWeight={800} fill="#334155">
                        Etterforsket for økonomisk landssvik
                    </text>
                    {[0, 1, 2, 3, 4].map((i) => (
                        <motion.rect
                            key={i}
                            x={250 + i * 224}
                            y={320}
                            width={212}
                            height={200}
                            rx={14}
                            fill={i === 0 ? FARGE.straff : '#cbd5e1'}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i === 0 ? 0.8 : 0.1 * i }}
                        />
                    ))}
                    <text x={356} y={610} textAnchor="middle" fontSize={44} fontWeight={900} fill={FARGE.straff}>
                        3262 dømt
                    </text>
                    <text x={356} y={662} textAnchor="middle" fontSize={34} fontWeight={700} fill={FARGE.straff}>
                        rundt en femdel
                    </text>
                    <text x={1028} y={610} textAnchor="middle" fontSize={40} fontWeight={800} fill="#475569">
                        resten ble ikke dømt for det
                    </text>
                </motion.g>
            )}
            {beat >= 5 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {[
                        { x: 140, tittel: 'Vanlige partimedlemmer', tekst: 'ble straffet', farge: FARGE.straff },
                        { x: 820, tittel: 'Mange rike forretningsfolk', tekst: 'gikk fri', farge: '#475569' },
                    ].map((k) => (
                        <g key={k.tittel}>
                            <rect x={k.x} y={300} width={640} height={300} rx={24} fill="#ffffff" stroke={k.farge} strokeWidth={6} />
                            <text x={k.x + 320} y={410} textAnchor="middle" fontSize={38} fontWeight={900} fill="#0f172a">
                                {k.tittel}
                            </text>
                            <text x={k.x + 320} y={500} textAnchor="middle" fontSize={56} fontWeight={900} fill={k.farge}>
                                {k.tekst}
                            </text>
                        </g>
                    ))}
                    <text x={B / 2} y={700} textAnchor="middle" fontSize={44} fontWeight={800} fill="#334155">
                        Mange syntes det var urettferdig
                    </text>
                </motion.g>
            )}
        </>
    );
}

export function LandssvikTrakt({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'trakt';
    return (
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #eef2f6 100%)' }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                {modus === 'trakt' && <Trakt beat={beat} />}
                {modus === 'rettferdig' && (beat <= 2 ? <Vekt beat={beat} /> : <Okonomi beat={beat} />)}
            </svg>
        </div>
    );
}
