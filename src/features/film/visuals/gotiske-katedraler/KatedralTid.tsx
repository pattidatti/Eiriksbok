import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from './felles';

/**
 * Tid og tegning i 2D (flate 1600x900).
 * «generasjoner»: en katedral som vokser i over hundre år, og tre generasjoner som bygger.
 * «nidaros»: tidslinja for Nidarosdomen, så plantegningen (skisse) med strebebuer, oktogonen
 * og kroningskirka.
 * «navn»: ordet gotisk, fra skjellsord i renessansen til navnet på stilen i dag.
 */

type Modus = 'generasjoner' | 'nidaros' | 'navn';

const BRUN = '#78350f';
const ROD = '#b91c1c';
const GRA = '#475569';
const STEIN = '#c9b79a';

const OVERSKRIFT: Record<Modus, string[]> = {
    generasjoner: [
        'Datidens mest krevende teknologi',
        'Kunne ta over hundre år',
        'Visste at han ikke ville se den ferdig',
        'Generasjoner på samme bygg',
    ],
    nidaros: [
        'Nidarosdomen i Trondheim',
        'Norges største middelalderbygning',
        'Eneste norske kirke med fullt strebesystem',
        'Oktogonen: Olavs skrin',
        'Kroningskirke, og i dag velsignelse',
    ],
    navn: [
        'Hvorfor «gotisk»?',
        'Renessansen: stygt og rotete?',
        'Vasari: «barbarisk»',
        'Goterne: herjet i Romerriket',
        'Navnet ble hengende ved',
    ],
};

export function KatedralTid({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'generasjoner';
    const linjer = OVERSKRIFT[modus];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f4efe4' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'generasjoner' && <Generasjoner beat={beat} />}
                {modus === 'nidaros' && <Nidaros beat={beat} />}
                {modus === 'navn' && <Navn beat={beat} />}
            </svg>
            <Overskrift tekst={linjer[Math.min(beat, linjer.length - 1)]} />
        </div>
    );
}

/* ------------------------------------------------------------------ felles */

function Fade({
    vis,
    children,
    forsinkelse = 0,
}: {
    vis: boolean;
    children: ReactNode;
    forsinkelse?: number;
}) {
    return (
        <AnimatePresence>
            {vis && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, delay: forsinkelse }}
                >
                    {children}
                </motion.g>
            )}
        </AnimatePresence>
    );
}

function Tekst({
    x,
    y,
    tekst,
    farge = '#0f172a',
    str = 40,
    anker = 'middle',
    vekt = 800,
}: {
    x: number;
    y: number;
    tekst: string;
    farge?: string;
    str?: number;
    anker?: 'start' | 'middle' | 'end';
    vekt?: number;
}) {
    return (
        <text x={x} y={y} textAnchor={anker} fontSize={str} fontWeight={vekt} fill={farge}>
            {tekst}
        </text>
    );
}

/* ------------------------------------------------------------------ generasjoner */

/** Katedralen i fire byggetrinn: grunnmur, murer, tak, tårn. */
function Byggverk({ trinn, x, y, s = 1 }: { trinn: number; x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x={-160} y={-24} width={320} height={24} fill="#a8977a" />
            {trinn >= 1 && (
                <g>
                    <rect
                        x={-150}
                        y={-150}
                        width={240}
                        height={126}
                        fill={STEIN}
                        stroke="#8a7558"
                        strokeWidth={3}
                    />
                    {[-120, -70, -20, 30].map((wx) => (
                        <path
                            key={wx}
                            d={`M ${wx} -40 L ${wx + 26} -40 L ${wx + 26} -100 Q ${wx + 26} -122 ${wx + 13} -132 Q ${wx} -122 ${wx} -100 Z`}
                            fill="#60a5fa"
                        />
                    ))}
                </g>
            )}
            {trinn >= 2 && <path d="M -158 -150 L -30 -210 L 98 -150 Z" fill="#64748b" />}
            {trinn >= 3 && (
                <g>
                    <rect
                        x={90}
                        y={-250}
                        width={60}
                        height={226}
                        fill={STEIN}
                        stroke="#8a7558"
                        strokeWidth={3}
                    />
                    <path d="M 86 -250 L 120 -330 L 154 -250 Z" fill="#64748b" />
                </g>
            )}
            {trinn < 3 && (
                // Stillas av tre rundt det som ennå bygges
                <g stroke="#92400e" strokeWidth={5}>
                    <line x1={110} y1={0} x2={110} y2={-200} />
                    <line x1={150} y1={0} x2={150} y2={-200} />
                    <line x1={106} y1={-70} x2={154} y2={-70} />
                    <line x1={106} y1={-140} x2={154} y2={-140} />
                    <line x1={110} y1={-200} x2={190} y2={-200} />
                    <line x1={185} y1={-200} x2={185} y2={-150} strokeWidth={3} />
                </g>
            )}
        </g>
    );
}

const AKSE_Y = 520;
const X0 = 200;
const X100 = 1250;

function Generasjoner({ beat }: { beat: number }) {
    const xFor = (k: number) => X0 + (X100 - X0) * k;
    const trinnX = [0.02, 0.36, 0.7, 1.08].map(xFor);
    const gen = [
        { navn: 'Byggmesteren', fra: 0, til: 0.42, farge: '#b45309' },
        { navn: 'Barna hans', fra: 0.28, til: 0.78, farge: '#1d4ed8' },
        { navn: 'Neste generasjon', fra: 0.62, til: 1.18, farge: '#15803d' },
    ];
    return (
        <g>
            {/* Beat 0: ett bygg i arbeid, stort */}
            <Fade vis={beat === 0}>
                <Byggverk trinn={1} x={800} y={720} s={1.6} />
                <rect x={60} y={300} width={430} height={170} rx={20} fill="#ffffff" />
                <Tekst x={275} y={370} tekst="Et gigantisk" str={40} />
                <Tekst x={275} y={425} tekst="prosjekt" str={40} farge={BRUN} />
            </Fade>

            {/* Tidslinja: over hundre år */}
            <Fade vis={beat >= 1}>
                <line
                    x1={X0 - 40}
                    x2={1500}
                    y1={AKSE_Y}
                    y2={AKSE_Y}
                    stroke="#334155"
                    strokeWidth={6}
                />
                <path
                    d={`M 1500 ${AKSE_Y - 16} L 1530 ${AKSE_Y} L 1500 ${AKSE_Y + 16} Z`}
                    fill="#334155"
                />
                <line
                    x1={X0}
                    x2={X0}
                    y1={AKSE_Y - 16}
                    y2={AKSE_Y + 16}
                    stroke="#334155"
                    strokeWidth={6}
                />
                <line
                    x1={X100}
                    x2={X100}
                    y1={AKSE_Y - 16}
                    y2={AKSE_Y + 16}
                    stroke="#334155"
                    strokeWidth={6}
                />
                <Tekst x={X0} y={AKSE_Y + 58} tekst="start" farge={GRA} str={36} />
                <Tekst
                    x={1400}
                    y={AKSE_Y + 58}
                    tekst="kunne ta over 100 år"
                    farge={BRUN}
                    str={36}
                />
                {[0, 1, 2, 3].map((t) => (
                    <motion.g
                        key={t}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 + t * 0.7 }}
                    >
                        <Byggverk trinn={t} x={trinnX[t]} y={AKSE_Y - 20} s={0.62} />
                    </motion.g>
                ))}
                <Tekst
                    x={800}
                    y={870}
                    tekst="Skisse, ikke i målestokk"
                    farge={GRA}
                    str={30}
                    vekt={700}
                />
            </Fade>

            {/* Generasjonene */}
            {beat >= 2 &&
                gen.map((g, i) => {
                    const y = 620 + i * 62;
                    if (beat !== 2) return null;
                    return (
                        <motion.g
                            key={g.navn}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: beat === 2 ? 0.3 + i * 0.7 : 0 }}
                        >
                            <rect
                                x={xFor(g.fra)}
                                y={y}
                                width={xFor(g.til) - xFor(g.fra)}
                                height={44}
                                rx={10}
                                fill={g.farge}
                            />
                            <Tekst
                                x={xFor(g.fra) + 18}
                                y={y + 33}
                                tekst={g.navn}
                                farge="#ffffff"
                                str={32}
                                anker="start"
                            />
                        </motion.g>
                    );
                })}
            <Fade vis={beat === 2} forsinkelse={2.4}>
                <line
                    x1={xFor(0.42)}
                    x2={xFor(0.42)}
                    y1={AKSE_Y + 80}
                    y2={660}
                    stroke={ROD}
                    strokeWidth={4}
                    strokeDasharray="10 8"
                />
                <line
                    x1={xFor(0.78)}
                    x2={xFor(0.78)}
                    y1={AKSE_Y + 80}
                    y2={722}
                    stroke={ROD}
                    strokeWidth={4}
                    strokeDasharray="10 8"
                />
            </Fade>

            {/* Håndverkerne */}
            <Fade vis={beat >= 3} forsinkelse={0.3}>
                {[
                    { navn: 'Steinhoggere', ikon: 'stein' },
                    { navn: 'Glassmestere', ikon: 'glass' },
                    { navn: 'Smeder', ikon: 'smed' },
                    { navn: 'Tusenvis av arbeidere', ikon: 'folk' },
                ].map((h, i) => {
                    const x = 110 + i * 360;
                    return (
                        <motion.g
                            key={h.navn}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 + i * 0.5 }}
                        >
                            <rect
                                x={x}
                                y={640}
                                width={330}
                                height={190}
                                rx={20}
                                fill="#ffffff"
                                stroke="#e2e8f0"
                                strokeWidth={3}
                            />
                            <Handverk ikon={h.ikon} x={x + 165} y={705} />
                            <Tekst
                                x={x + 165}
                                y={800}
                                tekst={h.navn}
                                str={h.navn.length > 16 ? 28 : 34}
                            />
                        </motion.g>
                    );
                })}
            </Fade>
        </g>
    );
}

function Handverk({ ikon, x, y }: { ikon: string; x: number; y: number }) {
    if (ikon === 'stein')
        return (
            <g>
                <rect
                    x={x - 50}
                    y={y - 20}
                    width={60}
                    height={44}
                    fill={STEIN}
                    stroke="#8a7558"
                    strokeWidth={3}
                />
                <line
                    x1={x + 20}
                    y1={y - 40}
                    x2={x + 50}
                    y2={y + 10}
                    stroke="#57534e"
                    strokeWidth={10}
                    strokeLinecap="round"
                />
                <rect
                    x={x + 6}
                    y={y - 52}
                    width={30}
                    height={18}
                    fill="#57534e"
                    transform={`rotate(30 ${x + 21} ${y - 43})`}
                />
            </g>
        );
    if (ikon === 'glass')
        return (
            <g>
                {[0, 1, 2].map((i) =>
                    [0, 1].map((j) => (
                        <rect
                            key={`${i}${j}`}
                            x={x - 45 + i * 30}
                            y={y - 40 + j * 30}
                            width={30}
                            height={30}
                            fill={['#b91c1c', '#1d4ed8', '#eab308'][(i + j) % 3]}
                            stroke="#1f1a17"
                            strokeWidth={3}
                        />
                    ))
                )}
            </g>
        );
    if (ikon === 'smed')
        return (
            <g>
                <path
                    d={`M ${x - 55} ${y + 10} L ${x + 45} ${y + 10} L ${x + 25} ${y - 10} L ${x - 35} ${y - 10} Z`}
                    fill="#334155"
                />
                <rect x={x - 10} y={y + 10} width={20} height={20} fill="#334155" />
                <line
                    x1={x + 10}
                    y1={y - 50}
                    x2={x + 40}
                    y2={y - 20}
                    stroke="#92400e"
                    strokeWidth={8}
                    strokeLinecap="round"
                />
                <rect
                    x={x - 2}
                    y={y - 62}
                    width={28}
                    height={16}
                    fill="#334155"
                    transform={`rotate(45 ${x + 12} ${y - 54})`}
                />
            </g>
        );
    return (
        <g>
            {Array.from({ length: 14 }, (_, i) => (
                <circle
                    key={i}
                    cx={x - 78 + (i % 7) * 26}
                    cy={y - 22 + Math.floor(i / 7) * 28}
                    r={10}
                    fill="#475569"
                />
            ))}
        </g>
    );
}

/* ------------------------------------------------------------------ nidaros */

function Nidaros({ beat }: { beat: number }) {
    const xAar = (aar: number) => 160 + ((aar - 1000) / 350) * 1280;
    const y = 520;
    return (
        <g>
            {/* Tidslinja */}
            <Fade vis={beat === 0}>
                <line x1={140} x2={1460} y1={y} y2={y} stroke="#334155" strokeWidth={6} />
                {[1000, 1100, 1200, 1300].map((a) => (
                    <g key={a}>
                        <line
                            x1={xAar(a)}
                            x2={xAar(a)}
                            y1={y - 12}
                            y2={y + 12}
                            stroke="#334155"
                            strokeWidth={4}
                        />
                        <Tekst
                            x={xAar(a)}
                            y={y + 72}
                            tekst={String(a)}
                            farge={GRA}
                            str={34}
                            vekt={700}
                        />
                    </g>
                ))}
                <circle cx={xAar(1030)} cy={y} r={14} fill={ROD} />
                <Tekst x={xAar(1030)} y={y - 40} tekst="1030: Olav faller" farge={ROD} str={36} />
                <motion.rect
                    x={xAar(1150)}
                    y={y - 30}
                    height={60}
                    rx={10}
                    fill={BRUN}
                    initial={{ width: 0 }}
                    animate={{ width: xAar(1300) - xAar(1150) }}
                    transition={{ duration: 1.8, delay: 0.6 }}
                />
                <Tekst
                    x={(xAar(1150) + xAar(1300)) / 2}
                    y={y - 50}
                    tekst="bygd ca. 1150 til 1300"
                    farge={BRUN}
                    str={38}
                />
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2.6 }}
                >
                    <circle
                        cx={xAar(1320)}
                        cy={y}
                        r={16}
                        fill="#ffffff"
                        stroke={BRUN}
                        strokeWidth={6}
                    />
                    <Tekst
                        x={xAar(1320)}
                        y={y + 130}
                        tekst="trolig ferdig ca. 1320"
                        farge={BRUN}
                        str={36}
                    />
                </motion.g>
            </Fade>

            {/* Plantegningen */}
            <Fade vis={beat >= 1} forsinkelse={0.2}>
                <Plan beat={beat} />
            </Fade>
        </g>
    );
}

function Plan({ beat }: { beat: number }) {
    // Vest til venstre, øst (oktogonen) til høyre. Skisse, ikke i målestokk.
    const oktX = 1340;
    const oktY = 470;
    const okt = Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        return `${i === 0 ? 'M' : 'L'} ${oktX + Math.cos(a) * 85} ${oktY + Math.sin(a) * 85}`;
    }).join(' ');
    const streber = [380, 480, 580, 680, 780, 1110, 1200];
    return (
        <g>
            <path
                d={`M 220 380 L 880 380 L 880 270 L 1040 270 L 1040 395 L 1270 395 L 1270 545 L 1040 545 L 1040 670 L 880 670 L 880 560 L 220 560 Z`}
                fill={STEIN}
                stroke="#8a7558"
                strokeWidth={5}
            />
            <motion.path
                d={`${okt} Z`}
                initial={false}
                animate={{ fill: beat === 3 ? '#eab308' : STEIN }}
                stroke="#8a7558"
                strokeWidth={5}
            />
            {/* Tårnene i vest */}
            <rect x={200} y={360} width={70} height={70} fill="#a8977a" />
            <rect x={200} y={510} width={70} height={70} fill="#a8977a" />
            <Tekst x={560} y={485} tekst="skipet: hovedrommet" farge={BRUN} str={36} />
            <Tekst x={1155} y={470} tekst="koret:" farge={BRUN} str={30} />
            <Tekst x={1155} y={505} tekst="alteret" farge={BRUN} str={30} />
            <Tekst
                x={800}
                y={860}
                tekst="Plantegning sett ovenfra (skisse, ikke i målestokk)"
                farge={GRA}
                str={30}
                vekt={700}
            />

            {/* Lengden */}
            <Fade vis={beat >= 1} forsinkelse={0.6}>
                <line x1={200} x2={1425} y1={200} y2={200} stroke="#0f172a" strokeWidth={5} />
                <line x1={200} x2={200} y1={180} y2={220} stroke="#0f172a" strokeWidth={5} />
                <line x1={1425} x2={1425} y1={180} y2={220} stroke="#0f172a" strokeWidth={5} />
                <rect x={590} y={160} width={430} height={66} rx={14} fill="#0f172a" />
                <Tekst x={805} y={207} tekst="over 100 meter lang" farge="#ffffff" str={38} />
            </Fade>

            {/* Strebebuer langs sidene */}
            <Fade vis={beat >= 2} forsinkelse={0.3}>
                {streber.map((x) => (
                    <g key={x}>
                        <rect
                            x={x - 12}
                            y={x > 1000 ? 340 : 325}
                            width={24}
                            height={x > 1000 ? 55 : 55}
                            fill={ROD}
                        />
                        <rect
                            x={x - 12}
                            y={x > 1000 ? 545 : 560}
                            width={24}
                            height={55}
                            fill={ROD}
                        />
                    </g>
                ))}
                {beat === 2 && (
                    <g>
                        <rect
                            x={300}
                            y={690}
                            width={520}
                            height={110}
                            rx={16}
                            fill="#ffffff"
                            stroke={ROD}
                            strokeWidth={4}
                        />
                        <Tekst x={560} y={740} tekst="røde: strebepilarer" farge={ROD} str={34} />
                        <Tekst
                            x={560}
                            y={785}
                            tekst="med strebebuer opp til muren"
                            farge={GRA}
                            str={30}
                            vekt={700}
                        />
                    </g>
                )}
            </Fade>

            {/* Oktogonen og skrinet */}
            <Fade vis={beat === 3} forsinkelse={0.4}>
                <rect
                    x={oktX - 32}
                    y={oktY - 22}
                    width={64}
                    height={44}
                    rx={6}
                    fill="#92400e"
                    stroke="#ffffff"
                    strokeWidth={4}
                />
                <path
                    d={`M ${oktX - 36} ${oktY - 22} L ${oktX} ${oktY - 46} L ${oktX + 36} ${oktY - 22} Z`}
                    fill="#92400e"
                    stroke="#ffffff"
                    strokeWidth={4}
                />
                <rect
                    x={960}
                    y={690}
                    width={600}
                    height={110}
                    rx={16}
                    fill="#ffffff"
                    stroke="#b45309"
                    strokeWidth={4}
                />
                <Tekst x={1260} y={740} tekst="Oktogonen: åttekantet" farge="#b45309" str={34} />
                <Tekst
                    x={1260}
                    y={785}
                    tekst="her sto skrinet med Olavs levninger"
                    farge={GRA}
                    str={28}
                    vekt={700}
                />
            </Fade>

            {/* Kroningskirke */}
            <Fade vis={beat >= 4} forsinkelse={0.4}>
                <g transform="translate(960 470)">
                    <path
                        d="M -70 30 L -80 -40 L -40 -5 L 0 -55 L 40 -5 L 80 -40 L 70 30 Z"
                        fill="#eab308"
                        stroke="#92400e"
                        strokeWidth={6}
                    />
                    <rect
                        x={-70}
                        y={30}
                        width={140}
                        height={22}
                        fill="#eab308"
                        stroke="#92400e"
                        strokeWidth={6}
                    />
                </g>
                <rect
                    x={300}
                    y={690}
                    width={1000}
                    height={110}
                    rx={16}
                    fill="#ffffff"
                    stroke="#b45309"
                    strokeWidth={4}
                />
                <Tekst
                    x={800}
                    y={740}
                    tekst="Før: kroningskirke for norske konger"
                    farge="#b45309"
                    str={34}
                />
                <Tekst
                    x={800}
                    y={785}
                    tekst="I dag: Norges konger blir velsignet her"
                    farge={GRA}
                    str={32}
                    vekt={700}
                />
            </Fade>
        </g>
    );
}

/* ------------------------------------------------------------------ navn */

function Navn({ beat }: { beat: number }) {
    const skjellsord = beat >= 1 && beat <= 3;
    const y = 640;
    return (
        <g>
            {/* Ordet */}
            <motion.text
                x={800}
                y={350}
                textAnchor="middle"
                fontSize={150}
                fontWeight={900}
                initial={false}
                animate={{ fill: skjellsord ? ROD : '#0f172a' }}
                transition={{ duration: 0.8 }}
            >
                gotisk
            </motion.text>
            <Fade vis={beat <= 2}>
                <Tekst x={800} y={450} tekst="Hvor kommer navnet fra?" farge={GRA} str={44} />
            </Fade>
            <Fade vis={beat >= 4} forsinkelse={0.6}>
                <Tekst
                    x={800}
                    y={450}
                    tekst="I dag: bare navnet på stilen"
                    farge="#15803d"
                    str={44}
                />
            </Fade>
            <Fade vis={beat === 3} forsinkelse={0.4}>
                <Tekst x={800} y={450} tekst="ment som et skjellsord" farge={ROD} str={44} />
            </Fade>

            {/* Tidslinja: Romerriket, gotikken, renessansen */}
            <line x1={80} x2={1520} y1={y} y2={y} stroke="#334155" strokeWidth={6} />
            <Fade vis={beat >= 3} forsinkelse={0.3}>
                <rect x={90} y={y - 40} width={360} height={80} rx={14} fill="#7c2d12" />
                <Tekst x={270} y={y + 14} tekst="Romerriket" farge="#ffffff" str={36} />
                <rect
                    x={90}
                    y={y + 70}
                    width={360}
                    height={130}
                    rx={16}
                    fill="#ffffff"
                    stroke="#7c2d12"
                    strokeWidth={4}
                />
                <Tekst x={270} y={y + 122} tekst="Goterne: et folk" farge="#7c2d12" str={34} />
                <Tekst x={270} y={y + 168} tekst="som herjet her" farge={GRA} str={32} vekt={700} />
            </Fade>
            <rect x={600} y={y - 40} width={420} height={80} rx={14} fill="#a8977a" />
            <Tekst x={810} y={y + 14} tekst="Gotikk ca. 1140 til 1500" farge="#ffffff" str={34} />
            <Fade vis={beat >= 1} forsinkelse={0.3}>
                <rect x={1100} y={y - 40} width={400} height={80} rx={14} fill="#1d4ed8" />
                <Tekst x={1300} y={y + 14} tekst="Renessansen" farge="#ffffff" str={36} />
                <rect
                    x={1100}
                    y={y + 70}
                    width={400}
                    height={130}
                    rx={16}
                    fill="#ffffff"
                    stroke="#1d4ed8"
                    strokeWidth={4}
                />
                <Tekst x={1300} y={y + 122} tekst="Mange kunstnere:" farge="#1d4ed8" str={32} />
                <Tekst
                    x={1300}
                    y={y + 168}
                    tekst="«stygt og rotete»"
                    farge={GRA}
                    str={34}
                    vekt={700}
                />
            </Fade>
            <Fade vis={beat === 2 || beat === 3} forsinkelse={0.5}>
                <rect
                    x={600}
                    y={y + 70}
                    width={440}
                    height={130}
                    rx={16}
                    fill="#ffffff"
                    stroke={ROD}
                    strokeWidth={4}
                />
                <Tekst x={820} y={y + 122} tekst="Vasari: «barbarisk»," farge={ROD} str={34} />
                <Tekst
                    x={820}
                    y={y + 168}
                    tekst="like grov som goterne"
                    farge={GRA}
                    str={32}
                    vekt={700}
                />
            </Fade>
        </g>
    );
}
