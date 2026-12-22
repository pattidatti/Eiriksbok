import { useEffect, useRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Bakteppe, type Utsnitt } from '../../stil/Bakteppe';
import { Overskrift } from '../../stil/Plakat';
import { Stov } from '../../stil/Luft';
import { TelleTall } from '../shared';

/**
 * Den britiske foreningen og parlamentet. To moduser:
 * - bevis: foreningen fra 1787, de tre navnene, notatboka fra havnebyene og underskriftslistene
 * - stemmer: stemmene i parlamentet, 163 mot 88 i 1791 og 283 mot 16 i 1807, én prikk per stemme
 * Mørkegrønn bakgrunn som benkene i det britiske parlamentet, papir i lyse farger.
 */

type Modus = 'bevis' | 'stemmer';

const B = 1600;
const H = 900;
const BILDE = '/images/kolonialisering/slaveriets-avskaffelse-hero.webp';
const UTSNITT: Record<Modus, Utsnitt[]> = {
    bevis: [
        { x: 50, y: 40, zoom: 1.02, morke: 0.3 },
        { x: 68, y: 40, zoom: 1.3, morke: 0.55 },
        { x: 30, y: 62, zoom: 1.35, morke: 0.55 },
        { x: 30, y: 62, zoom: 1.45, morke: 0.62 },
        { x: 28, y: 78, zoom: 1.7, morke: 0.12 },
    ],
    stemmer: [
        { x: 50, y: 40, zoom: 1.25, morke: 0.45 },
        { x: 50, y: 30, zoom: 1.2, morke: 0.72 },
        { x: 25, y: 35, zoom: 1.4, morke: 0.6 },
        { x: 50, y: 30, zoom: 1.12, morke: 0.72 },
    ],
};

/** Hva scenen heter på hver beat. */
function overskrift(modus: Modus, beat: number) {
    const alle =
        modus === 'bevis'
            ? [
                  '1787: en forening med ett mål',
                  'Blant dem',
                  'De samlet bevis',
                  'De samlet bevis',
                  'Underskrifter til parlamentet',
              ]
            : [
                  'Wilberforce legger fram saken',
                  '1791: forslaget faller',
                  'Tap etter tap',
                  '1807: forbudet vedtatt',
              ];
    return alle[Math.min(beat, alle.length - 1)];
}
const PAPIR = '#f6efdf';
const BLEKK = '#1e293b';
const FOR = '#2dd4bf';
const MOT = '#cbd5e1';

export function AvskaffelseParlament({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'bevis';
    const svg = useRef<SVGSVGElement>(null);
    useEffect(() => {
        if (playing) svg.current?.unpauseAnimations();
        else svg.current?.pauseAnimations();
    }, [playing]);
    return (
        <div className="absolute inset-0 overflow-hidden">
            <Bakteppe
                bilde={BILDE}
                utsnitt={UTSNITT[modus][Math.min(beat, UTSNITT[modus].length - 1)]}
            />
            <Stov playing={playing} />
            <svg
                ref={svg}
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'bevis' ? <Bevis beat={beat} /> : <Stemmer beat={beat} />}
            </svg>
            <Overskrift tekst={overskrift(modus, beat)} />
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
                        <motion.g
                            key={n}
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, ease: 'easeOut', delay: i * 0.7 }}
                        >
                            <rect
                                x={x - 200}
                                y={240}
                                width={400}
                                height={470}
                                rx={20}
                                fill={PAPIR}
                            />
                            <rect
                                x={x - 182}
                                y={258}
                                width={364}
                                height={434}
                                rx={12}
                                fill="none"
                                stroke="#c9a14a"
                                strokeWidth={5}
                            />
                            <ellipse cx={x} cy={392} rx={104} ry={112} fill="#2c3a52" />
                            <ellipse
                                cx={x}
                                cy={392}
                                rx={104}
                                ry={112}
                                fill="none"
                                stroke="#c9a14a"
                                strokeWidth={8}
                            />
                            <Silhuett x={x} y={430} farge="#e9ddc0" />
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
                        </motion.g>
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
                        transition={{ duration: 0.45, delay: (beat === 3 ? 1.9 : 0.4) + i * 0.4 }}
                    />
                ))}
                <motion.g
                    initial={{ x: 1055, y: 350 }}
                    animate={{
                        x: Array.from({ length: linjer }, () => [1055, 1400]).flat(),
                        y: Array.from({ length: linjer }, (_, i) => [
                            350 + i * 62,
                            350 + i * 62,
                        ]).flat(),
                    }}
                    transition={{
                        duration: linjer * 0.4,
                        delay: beat === 3 ? 1.9 : 0.4,
                        ease: 'linear',
                    }}
                >
                    <path
                        d="M 0 0 C 10 -60 60 -120 130 -140 C 115 -80 70 -30 0 0 Z"
                        fill="#fffaf0"
                        stroke="#8a6d3b"
                        strokeWidth={3}
                    />
                    <line x1={0} y1={0} x2={100} y2={-105} stroke="#8a6d3b" strokeWidth={3} />
                </motion.g>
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
                        const start = i * 0.9;
                        const bane = `M 420 ${y - 10} C 600 ${y - 10} 760 500 960 500`;
                        return (
                            <Inn key={i} forsinkelse={start}>
                                <Havn x={250} y={y} />
                                <motion.path
                                    d={bane}
                                    fill="none"
                                    stroke="#fef3c7"
                                    strokeWidth={3}
                                    strokeLinecap="round"
                                    opacity={0.6}
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 0.8, delay: start + 0.3 }}
                                />
                                <circle r={10} fill="#ffd98a" opacity={0}>
                                    <animateMotion
                                        dur="1.2s"
                                        begin={`indefinite`}
                                        path={bane}
                                        ref={(a) => {
                                            (a as SVGAnimationElement | null)?.beginElementAt(
                                                start + 0.8
                                            );
                                        }}
                                    />
                                    <animate
                                        attributeName="opacity"
                                        values="0;1;1;0"
                                        dur="1.2s"
                                        begin="indefinite"
                                        ref={(a) => {
                                            (a as SVGAnimationElement | null)?.beginElementAt(
                                                start + 0.8
                                            );
                                        }}
                                    />
                                </circle>
                            </Inn>
                        );
                    })}
                    <Inn forsinkelse={3.2}>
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
    return (
        <Inn forsinkelse={1.2}>
            <rect x={250} y={770} width={1100} height={84} rx={16} fill={PAPIR} />
            <text x={800} y={826} textAnchor="middle" fontSize={38} fontWeight={800} fill={BLEKK}>
                Mange som skrev under, hadde ikke stemmerett
            </text>
        </Inn>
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
                    r={9}
                    fill={farge}
                    initial={{
                        cx: x0 + (i % kol) * avstand,
                        cy: 316 + Math.floor(i / kol) * avstand,
                        opacity: 0,
                    }}
                    animate={{ cy: 300 + Math.floor(i / kol) * avstand, opacity: 1 }}
                    transition={{ duration: 0.5, delay: Math.min(1.8, i * 0.006) }}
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
            <g opacity={beat === 2 ? 0.25 : 1}>
                <rect
                    x={150}
                    y={270}
                    width={530}
                    height={400}
                    rx={18}
                    fill="rgba(10,16,26,0.66)"
                    stroke="rgba(253,246,227,0.22)"
                />
                <rect
                    x={920}
                    y={270}
                    width={530}
                    height={400}
                    rx={18}
                    fill="rgba(10,16,26,0.66)"
                    stroke="rgba(253,246,227,0.22)"
                />
                <rect x={796} y={300} width={8} height={340} rx={4} fill="#e8b54a" />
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
                            <TelleTall verdi={tall.for} varighet={2.4} />
                        </text>
                        <text
                            x={1185}
                            y={830}
                            textAnchor="middle"
                            fontSize={84}
                            fontWeight={900}
                            fill={MOT}
                        >
                            <TelleTall verdi={tall.mot} varighet={2} />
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
