import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Tidslinje over Den store nordiske krig, 1700-1721. Øverst hele krigen, nederst årene
 * Danmark-Norge var med. «start»: Narva, freden samme år, Poltava og Danmark-Norge inn igjen.
 * «slutt»: kongen dør, freden, Sverige ned og Russland opp, og hva krigen var for Norge.
 */

type Modus = 'start' | 'slutt';

const B = 1600;
const H = 900;
const X0 = 150;
const X1 = 1450;
const xÅr = (år: number) => X0 + ((år - 1700) / 21) * (X1 - X0);

const KRIG_Y = 445;
const AKSE_Y = 560;
const DN_Y = 660;

const BLA = '#1d4ed8';
const ROD = '#b91c1c';
const GRONN = '#15803d';

const OVERSKRIFT: Record<Modus, string[]> = {
    start: [
        'Svenskenes konge: Karl XII, 18 år',
        'Narva, 1700: svensk seier',
        'Danmark-Norge må slutte fred',
        '1709: svensk tap ved Poltava',
        'Danmark-Norge med igjen, til 1720',
    ],
    slutt: [
        '1718: Karl XII er død',
        'Fred i 1720, krigen over i 1721',
        'Ny stormakt i nord',
        'For Norge',
    ],
};

function Vis({ når, children }: { når: boolean; children: ReactNode }) {
    if (!når) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    );
}

/** Loddrett merke for en hendelse, med tekst over krigsstolpen. */
function Hendelse({
    år,
    tekst,
    y = 410,
    anker = 'middle',
    farge = '#0f172a',
    dempet = false,
}: {
    år: number;
    tekst: string;
    y?: number;
    anker?: 'start' | 'middle' | 'end';
    farge?: string;
    dempet?: boolean;
}) {
    const x = xÅr(år);
    return (
        <g opacity={dempet ? 0.35 : 1}>
            <line x1={x} x2={x} y1={y + 12} y2={KRIG_Y} stroke={farge} strokeWidth={4} strokeDasharray="8 8" />
            <line x1={x} x2={x} y1={KRIG_Y + 44} y2={DN_Y + 40} stroke={farge} strokeWidth={4} strokeDasharray="8 8" />
            <circle cx={x} cy={AKSE_Y} r={13} fill={farge} />
            <text x={x} y={y} textAnchor={anker} fontSize={38} fontWeight={800} fill={farge}>
                {tekst}
            </text>
        </g>
    );
}

function Kort({
    x,
    y,
    b,
    h,
    linjer,
    kant = '#cbd5e1',
}: {
    x: number;
    y: number;
    b: number;
    h: number;
    linjer: { tekst: string; storrelse: number; farge?: string; vekt?: number }[];
    kant?: string;
}) {
    const ys = linjer.reduce<number[]>((acc, l) => [...acc, (acc.at(-1) ?? y + 14) + l.storrelse * 1.2], []);
    return (
        <g>
            <rect x={x} y={y} width={b} height={h} rx={18} fill="#ffffff" stroke={kant} strokeWidth={4} />
            {linjer.map((l, i) => {
                const ty = ys[i];
                return (
                    <text
                        key={i}
                        x={x + b / 2}
                        y={ty}
                        textAnchor="middle"
                        fontSize={l.storrelse}
                        fontWeight={l.vekt ?? 600}
                        fill={l.farge ?? '#334155'}
                    >
                        {l.tekst}
                    </text>
                );
            })}
        </g>
    );
}

function Hær({ x, y, antall, farge, etikett }: { x: number; y: number; antall: number; farge: string; etikett: string }) {
    return (
        <g>
            {Array.from({ length: antall }, (_, i) => (
                <motion.rect
                    key={i}
                    x={x + i * 82}
                    y={y}
                    width={70}
                    height={70}
                    rx={10}
                    fill={farge}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.25 }}
                />
            ))}
            <text x={x} y={y - 16} fontSize={34} fontWeight={700} fill="#334155">
                {etikett}
            </text>
        </g>
    );
}

export function NordiskKrigTidslinje({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'start';
    const liste = OVERSKRIFT[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    const start = modus === 'start';

    // Danmark-Norge: med i 1700 (kort) og fra 1709 til 1720.
    const dnFørste = !start || beat >= 2;
    const dnAndre = !start || beat >= 4;
    const norgeFokus = !start && beat >= 3;

    return (
        <div className="absolute inset-0" style={{ background: '#f4efe4' }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                <motion.text
                    key={overskrift}
                    x={B / 2}
                    y={96}
                    textAnchor="middle"
                    fontSize={56}
                    fontWeight={900}
                    fill="#0f172a"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    {overskrift}
                </motion.text>

                {/* Hele krigen */}
                <rect x={X0} y={KRIG_Y} width={X1 - X0} height={44} rx={8} fill="#64748b" opacity={start ? 0.55 : 0.8} />
                <text x={(X0 + X1) / 2} y={KRIG_Y + 33} textAnchor="middle" fontSize={30} fontWeight={800} fill="#ffffff">
                    Hele krigen, 1700-1721
                </text>

                {/* Årsakse */}
                <line x1={X0} x2={X1} y1={AKSE_Y} y2={AKSE_Y} stroke="#334155" strokeWidth={4} />
                {[1700, 1705, 1710, 1715, 1720].map((år) => (
                    <g key={år}>
                        <line x1={xÅr(år)} x2={xÅr(år)} y1={AKSE_Y - 10} y2={AKSE_Y + 10} stroke="#334155" strokeWidth={4} />
                        <text x={xÅr(år)} y={AKSE_Y + 48} textAnchor="middle" fontSize={32} fontWeight={600} fill="#334155">
                            {år}
                        </text>
                    </g>
                ))}

                {/* Danmark-Norge */}
                <text x={X0} y={DN_Y - 14} fontSize={30} fontWeight={700} fill={ROD}>
                    Danmark-Norge i krigen
                </text>
                <rect x={X0} y={DN_Y} width={X1 - X0} height={44} rx={8} fill="#e7e0d0" />
                {dnFørste && (
                    <motion.rect
                        x={X0}
                        y={DN_Y}
                        height={44}
                        rx={8}
                        fill={ROD}
                        initial={{ width: 0 }}
                        animate={{ width: 26 }}
                        transition={{ duration: 0.6 }}
                    />
                )}
                {dnAndre && (
                    <motion.rect
                        x={xÅr(1709)}
                        y={DN_Y}
                        height={44}
                        rx={8}
                        fill={ROD}
                        initial={{ width: start ? 0 : xÅr(1720) - xÅr(1709) }}
                        animate={{ width: xÅr(1720) - xÅr(1709) }}
                        transition={{ duration: 2.2, ease: 'easeInOut' }}
                    />
                )}
                {start && beat === 2 && (
                    <Vis når>
                        <text x={X0} y={DN_Y + 92} fontSize={36} fontWeight={800} fill={ROD}>
                            Fred allerede i 1700
                        </text>
                    </Vis>
                )}
                {start && beat >= 4 && (
                    <Vis når>
                        <text x={(xÅr(1709) + xÅr(1720)) / 2} y={DN_Y + 92} textAnchor="middle" fontSize={36} fontWeight={800} fill={ROD}>
                            Med igjen fra 1709 til 1720
                        </text>
                    </Vis>
                )}

                {/* START: Karl, Narva, Poltava */}
                {start && (
                    <>
                        <Hendelse år={1700} tekst="Narva 1700" anker="start" farge={BLA} dempet={beat === 0} />
                        <Vis når={beat === 0}>
                            <Kort
                                x={560}
                                y={160}
                                b={480}
                                h={190}
                                kant={BLA}
                                linjer={[
                                    { tekst: 'Karl XII', storrelse: 56, farge: BLA, vekt: 900 },
                                    { tekst: 'bare 18 år', storrelse: 38, vekt: 700 },
                                    { tekst: 'dyktig og dristig i krig', storrelse: 34 },
                                ]}
                            />
                        </Vis>
                        <Vis når={beat === 1}>
                            <rect x={620} y={140} width={720} height={240} rx={18} fill="#ffffff" stroke="#cbd5e1" strokeWidth={4} />
                            <Hær x={660} y={210} antall={1} farge={BLA} etikett="Svensk hær" />
                            <Hær x={900} y={210} antall={4} farge={GRONN} etikett="Russisk hær" />
                            <text x={980} y={340} textAnchor="middle" fontSize={34} fontWeight={800} fill={GRONN}>
                                fire ganger så stor
                            </text>
                        </Vis>
                        {beat >= 3 && (
                            <Hendelse år={1709} tekst="Poltava 1709" farge={GRONN} />
                        )}
                        <Vis når={beat === 3}>
                            <Kort
                                x={860}
                                y={150}
                                b={560}
                                h={200}
                                kant={GRONN}
                                linjer={[
                                    { tekst: 'Peter den store', storrelse: 50, farge: GRONN, vekt: 900 },
                                    { tekst: 'russisk tsar, vinner', storrelse: 36, vekt: 700 },
                                    { tekst: 'Poltava: i dagens Ukraina', storrelse: 34 },
                                ]}
                            />
                        </Vis>
                    </>
                )}

                {/* SLUTT: død, fred, stormakter, Norge */}
                {!start && (
                    <>
                        <Hendelse år={1700} tekst="Narva" anker="start" dempet />
                        <Hendelse år={1709} tekst="Poltava" dempet />
                        <Hendelse år={1718} tekst="Karl XII dør" anker="end" farge={BLA} dempet={beat >= 2} />
                        {beat >= 1 && <Hendelse år={1720} tekst="Fred 1720" y={300} anker="end" farge={ROD} dempet={beat >= 3} />}
                        {beat >= 1 && (
                            <Vis når>
                                <text x={X1} y={DN_Y + 100} textAnchor="end" fontSize={36} fontWeight={800} fill="#0f172a">
                                    1721: krigen er over
                                </text>
                            </Vis>
                        )}
                        <Vis når={beat === 2}>
                            <Stormakt x={260} y={140} navn="Sverige" tekst="ikke lenger stormakt" farge={BLA} opp={false} />
                            <Stormakt x={700} y={140} navn="Russland" tekst="ny stormakt i nord" farge={GRONN} opp />
                        </Vis>
                        <Vis når={norgeFokus}>
                            <Kort
                                x={190}
                                y={130}
                                b={760}
                                h={220}
                                kant={ROD}
                                linjer={[
                                    { tekst: 'For Norge:', storrelse: 40, farge: ROD, vekt: 900 },
                                    { tekst: 'den lengste krigen landet', storrelse: 38, vekt: 700 },
                                    { tekst: 'har vært med i, og den som', storrelse: 38, vekt: 700 },
                                    { tekst: 'tok flest liv', storrelse: 38, vekt: 700 },
                                ]}
                            />
                        </Vis>
                    </>
                )}
            </svg>
        </div>
    );
}

function Stormakt({
    x,
    y,
    navn,
    tekst,
    farge,
    opp,
}: {
    x: number;
    y: number;
    navn: string;
    tekst: string;
    farge: string;
    opp: boolean;
}) {
    const pil = opp ? 'M 0 60 L 30 0 L 60 60 Z' : 'M 0 0 L 30 60 L 60 0 Z';
    return (
        <g>
            <rect x={x} y={y} width={400} height={200} rx={18} fill="#ffffff" stroke={farge} strokeWidth={5} />
            <g transform={`translate(${x + 30} ${y + 30})`}>
                <path d={pil} fill={farge} />
            </g>
            <text x={x + 110} y={y + 82} fontSize={50} fontWeight={900} fill={farge}>
                {navn}
            </text>
            <text x={x + 200} y={y + 160} textAnchor="middle" fontSize={34} fontWeight={700} fill="#334155">
                {tekst}
            </text>
        </g>
    );
}
