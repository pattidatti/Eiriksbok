import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Den britiske foreningen og parlamentet. To moduser:
 * - bevis: foreningen fra 1787, de tre navnene, notatboka fra havnebyene og underskriftslistene
 * - stemmer: stemmene i parlamentet, 163 mot 88 i 1791 og 283 mot 16 i 1807, én prikk per stemme
 * Mørkegrønn bakgrunn som benkene i det britiske parlamentet, papir i lyse farger.
 */

type Modus = 'bevis' | 'stemmer';

const B = 1600;
const H = 900;
const BAKGRUNN = '#16382a';
const PAPIR = '#f6efdf';
const BLEKK = '#1e293b';
const FOR = '#2dd4bf';
const MOT = '#cbd5e1';

export function AvskaffelseParlament({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'bevis';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: BAKGRUNN }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'bevis' ? <Bevis beat={beat} /> : <Stemmer beat={beat} />}
            </svg>
        </div>
    );
}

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

function Overskrift({ tekst }: { tekst: string }) {
    return (
        <motion.text
            key={tekst}
            x={B / 2}
            y={110}
            textAnchor="middle"
            fontSize={58}
            fontWeight={900}
            fill="#fef3c7"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {tekst}
        </motion.text>
    );
}

/** En enkel person uten ansikt: hode og skuldre. */
function Silhuett({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g>
            <circle cx={x} cy={y - 50} r={34} fill={farge} />
            <path
                d={`M ${x - 62} ${y + 40} Q ${x - 60} ${y - 6} ${x} ${y - 8} Q ${x + 60} ${y - 6} ${x + 62} ${y + 40} Z`}
                fill={farge}
            />
        </g>
    );
}

function Bevis({ beat }: { beat: number }) {
    const navn = ['Thomas Clarkson', 'Granville Sharp', 'William Wilberforce'];
    return (
        <>
            <Overskrift
                tekst={
                    beat === 0
                        ? '1787: en forening med ett mål'
                        : beat === 1
                          ? 'Blant dem'
                          : beat <= 3
                            ? 'De samlet bevis'
                            : 'Underskrifter til parlamentet'
                }
            />
            {beat === 0 && (
                <Inn>
                    <rect x={430} y={260} width={740} height={420} rx={18} fill={PAPIR} />
                    <text
                        x={800}
                        y={400}
                        textAnchor="middle"
                        fontSize={120}
                        fontWeight={900}
                        fill={BLEKK}
                    >
                        1787
                    </text>
                    <line x1={540} y1={450} x2={1060} y2={450} stroke="#94a3b8" strokeWidth={3} />
                    <text
                        x={800}
                        y={540}
                        textAnchor="middle"
                        fontSize={50}
                        fontWeight={800}
                        fill={BLEKK}
                    >
                        Mål: stanse
                    </text>
                    <text
                        x={800}
                        y={610}
                        textAnchor="middle"
                        fontSize={50}
                        fontWeight={800}
                        fill={BLEKK}
                    >
                        slavehandelen
                    </text>
                </Inn>
            )}
            {beat === 1 &&
                navn.map((n, i) => {
                    const x = 330 + i * 470;
                    return (
                        <Inn key={n} forsinkelse={i * 0.4}>
                            <rect
                                x={x - 200}
                                y={240}
                                width={400}
                                height={470}
                                rx={20}
                                fill={PAPIR}
                            />
                            <Silhuett x={x} y={430} farge="#64748b" />
                            <text
                                x={x}
                                y={560}
                                textAnchor="middle"
                                fontSize={40}
                                fontWeight={800}
                                fill={BLEKK}
                            >
                                {n.split(' ')[0]}
                            </text>
                            <text
                                x={x}
                                y={612}
                                textAnchor="middle"
                                fontSize={40}
                                fontWeight={800}
                                fill={BLEKK}
                            >
                                {n.split(' ')[1]}
                            </text>
                        </Inn>
                    );
                })}
            {(beat === 2 || beat === 3) && <Notatbok beat={beat} />}
            {beat >= 4 && <Liste />}
        </>
    );
}

function Notatbok({ beat }: { beat: number }) {
    const linjer = beat === 3 ? 7 : 2;
    return (
        <>
            <Inn>
                <rect x={980} y={210} width={520} height={600} rx={14} fill={PAPIR} />
                <rect x={980} y={210} width={30} height={600} fill="#7c2d12" />
                <text
                    x={1255}
                    y={290}
                    textAnchor="middle"
                    fontSize={46}
                    fontWeight={900}
                    fill={BLEKK}
                >
                    Notater
                </text>
                {Array.from({ length: 7 }, (_, i) => (
                    <line
                        key={i}
                        x1={1050}
                        x2={1460}
                        y1={360 + i * 62}
                        y2={360 + i * 62}
                        stroke="#cbd5e1"
                        strokeWidth={2}
                    />
                ))}
                {Array.from({ length: linjer }, (_, i) => (
                    <motion.path
                        key={`s${i}`}
                        d={`M 1055 ${350 + i * 62} q 30 -16 60 0 t 60 0 t 60 0 t 60 0 t 60 0 ${i % 2 ? '' : 't 60 0'}`}
                        fill="none"
                        stroke={BLEKK}
                        strokeWidth={4}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.7, delay: 0.4 + i * 0.45 }}
                    />
                ))}
            </Inn>
            {beat === 2 && (
                <Inn forsinkelse={0.3}>
                    <rect x={130} y={380} width={700} height={170} rx={18} fill={PAPIR} />
                    <text
                        x={480}
                        y={452}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={800}
                        fill={BLEKK}
                    >
                        Kanskje det viktigste,
                    </text>
                    <text
                        x={480}
                        y={510}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={800}
                        fill={BLEKK}
                    >
                        og det kjedeligste
                    </text>
                </Inn>
            )}
            {beat === 3 && (
                <>
                    {[0, 1, 2].map((i) => {
                        const y = 280 + i * 210;
                        return (
                            <Inn key={i} forsinkelse={i * 0.35}>
                                <Havn x={250} y={y} />
                                <motion.path
                                    d={`M 420 ${y - 10} C 600 ${y - 10} 760 ${500} 960 ${500}`}
                                    fill="none"
                                    stroke="#fef3c7"
                                    strokeWidth={4}
                                    strokeLinecap="round"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 1.2, delay: 0.5 + i * 0.35 }}
                                />
                            </Inn>
                        );
                    })}
                    <Inn forsinkelse={1.5}>
                        <rect x={70} y={790} width={890} height={74} rx={16} fill={PAPIR} />
                        <text
                            x={515}
                            y={840}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={800}
                            fill={BLEKK}
                        >
                            Havnebyene: hva skjedde om bord?
                        </text>
                    </Inn>
                </>
            )}
        </>
    );
}

/** En havneby: kai, et lite skip og en sjømann. */
function Havn({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 150} y={y + 30} width={300} height={22} fill="#a16207" />
            <rect x={x - 150} y={y + 52} width={300} height={26} fill="#0e7490" opacity={0.8} />
            <path
                d={`M ${x - 110} ${y + 30} L ${x + 10} ${y + 30} L ${x - 5} ${y + 50} L ${x - 95} ${y + 50} Z`}
                fill="#3f2a1d"
            />
            <line
                x1={x - 50}
                y1={y + 30}
                x2={x - 50}
                y2={y - 60}
                stroke="#3f2a1d"
                strokeWidth={6}
            />
            <path
                d={`M ${x - 46} ${y - 54} L ${x - 6} ${y + 18} L ${x - 46} ${y + 18} Z`}
                fill={PAPIR}
            />
            <circle cx={x + 90} cy={y - 22} r={16} fill="#e2e8f0" />
            <rect x={x + 76} y={y - 4} width={28} height={36} rx={8} fill="#e2e8f0" />
        </g>
    );
}

function Liste() {
    const rader = 9;
    return (
        <>
            <Inn>
                <motion.g
                    initial={{ scaleY: 0.2 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 1.4, ease: 'easeOut' }}
                    style={{ transformOrigin: '420px 200px' }}
                >
                    <rect x={170} y={200} width={500} height={640} rx={10} fill={PAPIR} />
                    <text
                        x={420}
                        y={262}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={900}
                        fill={BLEKK}
                    >
                        Underskrifter
                    </text>
                    {Array.from({ length: rader }, (_, i) => (
                        <path
                            key={i}
                            d={`M ${220 + (i % 3) * 14} ${330 + i * 54} q 20 -22 40 0 t 40 0 q 10 -16 30 -4 t ${40 + (i % 4) * 12} 2`}
                            fill="none"
                            stroke={BLEKK}
                            strokeWidth={3.5}
                            strokeLinecap="round"
                        />
                    ))}
                </motion.g>
            </Inn>
            <Inn forsinkelse={1}>
                <path
                    d="M 700 520 L 930 520"
                    stroke="#fef3c7"
                    strokeWidth={8}
                    strokeLinecap="round"
                />
                <path d="M 905 494 L 945 520 L 905 546 Z" fill="#fef3c7" />
                <Parlamentsbygg x={1200} y={560} />
                <text
                    x={1200}
                    y={740}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={800}
                    fill="#fef3c7"
                >
                    Parlamentet
                </text>
            </Inn>
            <Inn forsinkelse={1.8}>
                <rect x={620} y={780} width={960} height={80} rx={16} fill={PAPIR} />
                <text
                    x={1100}
                    y={834}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={800}
                    fill={BLEKK}
                >
                    Mange som skrev under, hadde ikke stemmerett
                </text>
            </Inn>
        </>
    );
}

function Parlamentsbygg({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 200} y={y - 120} width={400} height={120} fill="#d6c7a1" />
            {Array.from({ length: 7 }, (_, i) => (
                <rect
                    key={i}
                    x={x - 180 + i * 54}
                    y={y - 100}
                    width={22}
                    height={60}
                    fill="#7c6a46"
                />
            ))}
            <rect x={x + 130} y={y - 250} width={60} height={130} fill="#d6c7a1" />
            <path
                d={`M ${x + 125} ${y - 250} L ${x + 160} ${y - 300} L ${x + 195} ${y - 250} Z`}
                fill="#7c6a46"
            />
            <circle
                cx={x + 160}
                cy={y - 210}
                r={18}
                fill="#fef3c7"
                stroke="#7c6a46"
                strokeWidth={4}
            />
        </g>
    );
}

/** Prikker i et rutenett, fylt rad for rad fra toppen. */
function Prikker({
    n,
    x0,
    farge,
    kol = 20,
}: {
    n: number;
    x0: number;
    farge: string;
    kol?: number;
}) {
    const avstand = 24;
    return (
        <g>
            {Array.from({ length: n }, (_, i) => (
                <motion.circle
                    key={i}
                    cx={x0 + (i % kol) * avstand}
                    cy={300 + Math.floor(i / kol) * avstand}
                    r={9}
                    fill={farge}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: Math.min(1.6, i * 0.006) }}
                />
            ))}
        </g>
    );
}

function Stemmer({ beat }: { beat: number }) {
    // To benker som står mot hverandre: «for» til venstre, «mot» til høyre.
    const tall =
        beat === 1
            ? { for: 88, mot: 163, ar: '1791' }
            : beat >= 3
              ? { for: 283, mot: 16, ar: '1807' }
              : null;
    return (
        <>
            <Overskrift
                tekst={
                    beat === 0
                        ? 'Wilberforce legger fram saken'
                        : beat === 1
                          ? '1791: forslaget faller'
                          : beat === 2
                            ? 'Tap etter tap'
                            : '1807: forbudet vedtatt'
                }
            />
            <g opacity={beat === 2 ? 0.25 : 1}>
                <rect x={150} y={270} width={530} height={400} rx={18} fill="#1f4d39" />
                <rect x={920} y={270} width={530} height={400} rx={18} fill="#1f4d39" />
                <rect x={740} y={330} width={120} height={300} rx={10} fill="#a16207" />
            </g>
            <text x={415} y={730} textAnchor="middle" fontSize={44} fontWeight={800} fill={FOR}>
                For forslaget
            </text>
            <text x={1185} y={730} textAnchor="middle" fontSize={44} fontWeight={800} fill={MOT}>
                Mot
            </text>
            {beat === 0 && (
                <Inn>
                    {[0, 1, 2, 3].map((i) => (
                        <rect
                            key={i}
                            x={752 + i * 6}
                            y={380 - i * 14}
                            width={84}
                            height={110}
                            rx={4}
                            fill={PAPIR}
                            stroke="#94a3b8"
                            strokeWidth={2}
                        />
                    ))}
                    <text
                        x={800}
                        y={830}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={800}
                        fill="#fef3c7"
                    >
                        Igjen og igjen
                    </text>
                </Inn>
            )}
            {tall && (
                <g key={tall.ar}>
                    <Prikker n={tall.for} x0={187} farge={FOR} />
                    <Prikker n={tall.mot} x0={957} farge={MOT} />
                    <Inn forsinkelse={1.2}>
                        <text
                            x={415}
                            y={830}
                            textAnchor="middle"
                            fontSize={84}
                            fontWeight={900}
                            fill={FOR}
                        >
                            {tall.for}
                        </text>
                        <text
                            x={1185}
                            y={830}
                            textAnchor="middle"
                            fontSize={84}
                            fontWeight={900}
                            fill={MOT}
                        >
                            {tall.mot}
                        </text>
                    </Inn>
                </g>
            )}
            {beat === 2 && (
                <Inn>
                    <line
                        x1={240}
                        y1={470}
                        x2={1330}
                        y2={470}
                        stroke="#fef3c7"
                        strokeWidth={8}
                        strokeLinecap="round"
                    />
                    <path d="M 1320 440 L 1370 470 L 1320 500 Z" fill="#fef3c7" />
                    <rect x={555} y={380} width={490} height={64} rx={14} fill={PAPIR} />
                    <text
                        x={800}
                        y={426}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={800}
                        fill={BLEKK}
                    >
                        rundt 20 år
                    </text>
                    <text
                        x={240}
                        y={540}
                        textAnchor="start"
                        fontSize={36}
                        fontWeight={700}
                        fill="#fef3c7"
                    >
                        Wilberforce begynner
                    </text>
                    <text
                        x={1370}
                        y={540}
                        textAnchor="end"
                        fontSize={36}
                        fontWeight={700}
                        fill="#fef3c7"
                    >
                        seieren
                    </text>
                </Inn>
            )}
        </>
    );
}
