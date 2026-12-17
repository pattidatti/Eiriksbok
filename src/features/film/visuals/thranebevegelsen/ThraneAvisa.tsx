import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Hake, Kort, Kryss, Overskrift, Tekst, Vis } from './figurer';

/**
 * Foreningene og avisa. «avis»: hva foreningene drev med, Grunnloven til alle, og
 * Arbeider-Foreningernes Blad i bunker (én bunke = 1000 aviser). «knust»: annonsene i
 * avisene og de nye foreningene der arbeiderne ikke fikk snakke politikk.
 */

type Modus = 'avis' | 'knust';

const OVERSKRIFTER: Record<Modus, string[]> = {
    avis: [
        'Foreningene: mer enn møter',
        'Grunnloven til alle medlemmene',
        'Avisa',
        '6000 abonnenter',
        '21 000 trykt',
        'Brev fra arbeiderne',
    ],
    knust: ['Lederne i fengsel', 'Annonser i avisene', 'Nye foreninger', 'Lov og ikke lov'],
};

/** Forsiden av en avis. (x, y) er midten av overkanten. */
function Avis({
    x,
    y,
    navn,
    b = 520,
    h = 640,
    gra = false,
    brevkolonne = false,
}: {
    x: number;
    y: number;
    navn: string[];
    b?: number;
    h?: number;
    gra?: boolean;
    brevkolonne?: boolean;
}) {
    const kol = (b - 80) / 3;
    return (
        <g opacity={gra ? 0.45 : 1}>
            <rect
                x={x - b / 2}
                y={y}
                width={b}
                height={h}
                fill="#fbf7ea"
                stroke="#78716c"
                strokeWidth={4}
            />
            {navn.map((n, i) => (
                <text
                    key={n}
                    x={x}
                    y={y + 62 + i * 46}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#0f172a"
                    fontFamily="Georgia, serif"
                >
                    {n}
                </text>
            ))}
            <line
                x1={x - b / 2 + 30}
                y1={y + 46 + navn.length * 46}
                x2={x + b / 2 - 30}
                y2={y + 46 + navn.length * 46}
                stroke="#0f172a"
                strokeWidth={3}
            />
            {[0, 1, 2].map((k) => {
                const kx = x - b / 2 + 30 + k * (kol + 10);
                const ky = y + 76 + navn.length * 46;
                const merk = brevkolonne && k === 2;
                return (
                    <g key={k}>
                        {merk && (
                            <rect
                                x={kx - 10}
                                y={ky - 16}
                                width={kol + 20}
                                height={h - (ky - y) - 4}
                                fill="#fde68a"
                                stroke="#b45309"
                                strokeWidth={5}
                            />
                        )}
                        {Array.from({ length: Math.floor((h - (ky - y) - 30) / 30) }, (_, r) => (
                            <line
                                key={r}
                                x1={kx}
                                y1={ky + r * 30}
                                x2={kx + kol - (r % 3 === 2 ? 40 : 0)}
                                y2={ky + r * 30}
                                stroke={merk ? '#92400e' : '#a8a29e'}
                                strokeWidth={9}
                                strokeLinecap="round"
                            />
                        ))}
                    </g>
                );
            })}
        </g>
    );
}

/** En bunke aviser, sett fra siden. (x, y) er bunnen. */
function Bunke({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g>
            {Array.from({ length: 7 }, (_, i) => (
                <rect
                    key={i}
                    x={x - 70}
                    y={y - 14 - i * 14}
                    width={140}
                    height={12}
                    rx={3}
                    fill={i % 2 ? '#fbf7ea' : farge}
                    stroke="#57534e"
                    strokeWidth={1.5}
                />
            ))}
        </g>
    );
}

function Ikonkort({
    x,
    tittel,
    children,
    i,
}: {
    x: number;
    tittel: string;
    children: ReactNode;
    i: number;
}) {
    return (
        <motion.g
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.35 }}
        >
            <rect
                x={x - 170}
                y={300}
                width={340}
                height={380}
                rx={26}
                fill="#ffffff"
                stroke="#991b1b"
                strokeWidth={5}
            />
            <g transform={`translate(${x} 450)`}>{children}</g>
            <text x={x} y={630} textAnchor="middle" fontSize={36} fontWeight={800} fill="#0f172a">
                {tittel}
            </text>
        </motion.g>
    );
}

function Avisscene({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <>
                <Ikonkort x={230} tittel="Bibliotek" i={0}>
                    {[0, 1, 2, 3, 4].map((k) => (
                        <rect
                            key={k}
                            x={-80 + k * 32}
                            y={-80 + (k === 3 ? 12 : 0)}
                            width={26}
                            height={150 - (k === 3 ? 12 : 0)}
                            rx={4}
                            fill={['#991b1b', '#1e3a8a', '#b45309', '#166534', '#7c2d12'][k]}
                        />
                    ))}
                    <rect x={-100} y={70} width={200} height={14} fill="#57534e" />
                </Ikonkort>
                <Ikonkort x={610} tittel="Sparebank" i={1}>
                    <rect x={-80} y={-50} width={160} height={120} rx={14} fill="#78716c" />
                    <rect x={-40} y={-58} width={80} height={14} rx={6} fill="#292524" />
                    {[0, 1, 2].map((k) => (
                        <ellipse
                            key={k}
                            cx={0}
                            cy={-90 - k * 20}
                            rx={34}
                            ry={10}
                            fill="#eab308"
                            stroke="#a16207"
                            strokeWidth={3}
                        />
                    ))}
                </Ikonkort>
                <Ikonkort x={990} tittel="Teater" i={2}>
                    <rect x={-110} y={-90} width={220} height={170} fill="#292524" />
                    <path
                        d="M -110 -90 Q -60 0 -110 80 L -50 80 Q -20 -10 -50 -90 Z"
                        fill="#b91c1c"
                    />
                    <path d="M 110 -90 Q 60 0 110 80 L 50 80 Q 20 -10 50 -90 Z" fill="#b91c1c" />
                    <Figur x={0} y={70} farge="#1e3a8a" skala={0.9} />
                </Ikonkort>
                <Ikonkort x={1370} tittel="Søndagsskole" i={3}>
                    <rect
                        x={-100}
                        y={-90}
                        width={200}
                        height={130}
                        rx={6}
                        fill="#14532d"
                        stroke="#7c4a1e"
                        strokeWidth={8}
                    />
                    <text
                        x={0}
                        y={-12}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={700}
                        fill="#ffffff"
                    >
                        a b c
                    </text>
                    <Figur x={-50} y={110} farge="#57534e" skala={0.55} />
                    <Figur x={50} y={110} farge="#6b6359" skala={0.55} />
                </Ikonkort>
                <text
                    x={1370}
                    y={668}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={600}
                    fill="#475569"
                >
                    for voksne
                </text>
            </>
        );
    }
    if (beat === 1) {
        return (
            <>
                {Array.from({ length: 9 }, (_, i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0, y: -40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.15 }}
                    >
                        <rect
                            x={520 + (i % 3) * 200}
                            y={250 + Math.floor(i / 3) * 190}
                            width={150}
                            height={170}
                            rx={10}
                            fill="#7c2d12"
                        />
                        <rect
                            x={536 + (i % 3) * 200}
                            y={266 + Math.floor(i / 3) * 190}
                            width={118}
                            height={138}
                            rx={6}
                            fill="none"
                            stroke="#fcd34d"
                            strokeWidth={3}
                        />
                        <text
                            x={595 + (i % 3) * 200}
                            y={345 + Math.floor(i / 3) * 190}
                            textAnchor="middle"
                            fontSize={17}
                            fontWeight={800}
                            fill="#fcd34d"
                        >
                            GRUNNLOVEN
                        </text>
                    </motion.g>
                ))}
                <Kort
                    x={300}
                    y={340}
                    linjer={['Hvert medlem', 'fikk sitt eget', 'eksemplar']}
                    kant="#7c2d12"
                />
                <Kort
                    x={1340}
                    y={340}
                    linjer={['Les selv:', 'hvilke rettigheter', 'har du?']}
                    kant="#7c2d12"
                />
            </>
        );
    }
    if (beat === 2 || beat === 5) {
        return (
            <>
                <Avis
                    x={beat === 5 ? 560 : 800}
                    y={150}
                    navn={['Arbeider-Foreningernes', 'Blad']}
                    b={620}
                    h={700}
                    brevkolonne={beat === 5}
                />
                {beat === 2 && (
                    <>
                        <Kort
                            x={1330}
                            y={320}
                            linjer={['Kom ut', 'hver uke', 'fra mai 1849']}
                            kant="#991b1b"
                        />
                    </>
                )}
                {beat === 5 && (
                    <motion.g
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 }}
                    >
                        <g transform="rotate(4 1220 480)">
                            <rect
                                x={1000}
                                y={250}
                                width={440}
                                height={480}
                                rx={6}
                                fill="#fffdf5"
                                stroke="#92400e"
                                strokeWidth={4}
                            />
                            <text
                                x={1040}
                                y={320}
                                fontSize={36}
                                fontWeight={800}
                                fill="#92400e"
                                fontFamily="Georgia, serif"
                            >
                                Fra en husmann:
                            </text>
                            {[0, 1, 2, 3, 4, 5, 6].map((r) => (
                                <path
                                    key={r}
                                    d={`M 1040 ${380 + r * 46} q 30 -14 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t ${r === 6 ? 0 : 30} 0`}
                                    fill="none"
                                    stroke="#57534e"
                                    strokeWidth={4}
                                />
                            ))}
                        </g>
                    </motion.g>
                )}
            </>
        );
    }
    // beat 3 og 4: bunkene. Sju per rad, så de kan telles.
    const antall = beat === 3 ? 6 : 21;
    return (
        <>
            {Array.from({ length: antall }, (_, i) => {
                const rad = Math.floor(i / 7);
                const kol = i % 7;
                return (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0, y: -30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: (i % 7) * 0.08 + rad * 0.3 }}
                    >
                        <Bunke
                            x={260 + kol * 180}
                            y={380 + rad * 170}
                            farge={i < 6 ? '#991b1b' : '#78716c'}
                        />
                    </motion.g>
                );
            })}
            <Tekst
                x={800}
                y={beat === 3 ? 480 : 820}
                str={44}
                farge={beat === 3 ? '#991b1b' : '#0f172a'}
            >
                {beat === 3 ? '6000 abonnenter' : '21 000 trykte eksemplarer'}
            </Tekst>
            <g transform="translate(1250 790)">
                <rect
                    x={-150}
                    y={-56}
                    width={300}
                    height={80}
                    rx={14}
                    fill="#ffffff"
                    stroke="#78716c"
                    strokeWidth={3}
                />
                <text
                    x={0}
                    y={-2}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={700}
                    fill="#334155"
                >
                    1 bunke = 1000
                </text>
            </g>
        </>
    );
}

function Knustscene({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <>
                <Avis
                    x={560}
                    y={150}
                    navn={['Arbeider-Foreningernes', 'Blad']}
                    b={620}
                    h={700}
                    gra
                />
                <g transform="translate(1200 260)">
                    <rect x={-170} y={0} width={340} height={360} rx={14} fill="#57534e" />
                    {[-120, -60, 0, 60, 120].map((xx) => (
                        <rect key={xx} x={xx - 9} y={0} width={18} height={360} fill="#1c1917" />
                    ))}
                    <Figur x={0} y={320} farge="#78716c" skala={1.5} />
                </g>
                <Kort x={1200} y={660} linjer={['Lederne:', 'i fengsel']} kant="#475569" />
            </>
        );
    }
    if (beat === 1) {
        return (
            <>
                <g transform="translate(560 150)">
                    <rect
                        x={-310}
                        y={0}
                        width={620}
                        height={700}
                        fill="#fbf7ea"
                        stroke="#78716c"
                        strokeWidth={4}
                    />
                    <text
                        x={0}
                        y={66}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={800}
                        fill="#0f172a"
                        fontFamily="Georgia, serif"
                    >
                        En annen avis
                    </text>
                    <line x1={-280} y1={96} x2={280} y2={96} stroke="#0f172a" strokeWidth={3} />
                    {Array.from({ length: 6 }, (_, r) => (
                        <line
                            key={r}
                            x1={-270}
                            y1={140 + r * 30}
                            x2={270 - (r % 3) * 40}
                            y2={140 + r * 30}
                            stroke="#a8a29e"
                            strokeWidth={9}
                            strokeLinecap="round"
                        />
                    ))}
                    <motion.g
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.5, type: 'spring' }}
                        style={{ transformOrigin: '0px 500px' }}
                    >
                        <rect
                            x={-280}
                            y={340}
                            width={560}
                            height={330}
                            fill="#fef3c7"
                            stroke="#b45309"
                            strokeWidth={6}
                        />
                        <text
                            x={0}
                            y={400}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={800}
                            fill="#92400e"
                        >
                            ANNONSE
                        </text>
                        <text
                            x={0}
                            y={470}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill="#0f172a"
                        >
                            Meld deg raskt ut
                        </text>
                        <text
                            x={0}
                            y={520}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill="#0f172a"
                        >
                            av foreningene.
                        </text>
                        <text
                            x={0}
                            y={580}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill="#0f172a"
                        >
                            Da blir du ikke
                        </text>
                        <text
                            x={0}
                            y={630}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill="#0f172a"
                        >
                            registrert av politiet.
                        </text>
                    </motion.g>
                </g>
                <Kort
                    x={1260}
                    y={330}
                    linjer={['Myndighetene', 'satte inn', 'annonser']}
                    kant="#b45309"
                />
            </>
        );
    }
    // beat 2 og 3: den nye foreningen.
    return (
        <>
            <g transform="translate(470 0)">
                <rect
                    x={-260}
                    y={380}
                    width={520}
                    height={330}
                    fill="#e7e5e4"
                    stroke="#78716c"
                    strokeWidth={4}
                />
                <polygon points="-300,380 0,220 300,380" fill="#7f1d1d" />
                <rect
                    x={-200}
                    y={410}
                    width={400}
                    height={64}
                    rx={8}
                    fill="#ffffff"
                    stroke="#1e3a8a"
                    strokeWidth={4}
                />
                <text
                    x={0}
                    y={454}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill="#1e3a8a"
                >
                    Ny arbeiderforening
                </text>
                <rect x={-50} y={560} width={100} height={150} fill="#57534e" />
                <Figur x={-160} y={760} farge="#1e293b" skala={1.5} krage />
                <Figur x={140} y={760} farge="#6b6359" skala={1.3} />
                <Figur x={220} y={760} farge="#57534e" skala={1.3} />
            </g>
            {beat === 2 && (
                <Kort
                    x={1180}
                    y={330}
                    linjer={['Ledet av prester', 'og andre embetsmenn']}
                    kant="#1e3a8a"
                />
            )}
            {beat === 3 && (
                <g>
                    {[
                        { t: 'Låne bøker', ja: true },
                        { t: 'Spare penger', ja: true },
                        { t: 'Snakke politikk', ja: false },
                    ].map((r, i) => (
                        <motion.g
                            key={r.t}
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.5 }}
                        >
                            <rect
                                x={920}
                                y={250 + i * 160}
                                width={560}
                                height={120}
                                rx={20}
                                fill="#ffffff"
                                stroke={r.ja ? '#0d9488' : '#dc2626'}
                                strokeWidth={5}
                            />
                            <text
                                x={980}
                                y={325 + i * 160}
                                fontSize={44}
                                fontWeight={800}
                                fill="#0f172a"
                            >
                                {r.t}
                            </text>
                            {r.ja ? (
                                <Hake x={1410} y={310 + i * 160} r={36} />
                            ) : (
                                <Kryss x={1410} y={310 + i * 160} r={36} />
                            )}
                        </motion.g>
                    ))}
                </g>
            )}
        </>
    );
}

export function ThraneAvisa({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'avis';
    const liste = OVERSKRIFTER[modus];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#efe8d8' }}>
            <svg
                key={`${modus}-${beat}`}
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <Vis nar>
                    {modus === 'avis' ? <Avisscene beat={beat} /> : <Knustscene beat={beat} />}
                </Vis>
            </svg>
            <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}
