import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';
import { SvgKort, Tekst, Vis } from './Svg';

/**
 * Sporene etter religionen i det vi liker.
 *
 * «popkultur»: film, musikk, spill og mote som fliser. Gullspor tennes på dem, og en som lager
 * kultur bærer med seg en gammel bok.
 * «helt»: formen på fortellingen. Superheltens kurve (gir alt, faller, kommer tilbake) og
 * kurven for Jesu død og oppstandelse under, med samme form.
 * «vaner»: julesang, yoga og «karma» over bakken, med røtter ned i religiøse skikker og ord.
 * «byggeklosser»: englevinger, glorie og demon som klosser, satt sammen til spillfigurer.
 */

type Modus = 'popkultur' | 'helt' | 'vaner' | 'byggeklosser';

const B = 1600;
const H = 900;

const TEKST: Record<Modus, string[]> = {
    popkultur: [
        'Religionen flytter seg',
        'Populærkultur: det mange liker samtidig',
        'Religiøse spor over alt',
        'De som lager kulturen',
        'Bilder, navn og historier',
    ],
    helt: [
        'Formen på fortellingen',
        'Helten gir alt, og faller',
        'Helten kommer tilbake',
        'Kristendommen: samme form',
        'Kristen tro: oppstandelsen',
        'Samme grunnform',
    ],
    vaner: ['Uten å tro på noe', 'Kulturkristendom', 'Røttene ligger dypt'],
    byggeklosser: ['Englevinger og glorier', 'Demoner', 'Byggeklosser i kulturen'],
};

/* ------------------------------------ IKONER ------------------------------------ */

function Ikon({ type, farge = '#ffffff' }: { type: string; farge?: string }) {
    switch (type) {
        case 'film':
            return (
                <g fill={farge}>
                    <rect x={-50} y={-22} width={100} height={62} rx={6} />
                    <path d="M -50 -30 L 50 -48 L 48 -62 L -52 -44 Z" />
                </g>
            );
        case 'musikk':
            return (
                <g fill={farge}>
                    <ellipse cx={-26} cy={36} rx={20} ry={15} />
                    <ellipse cx={30} cy={24} rx={20} ry={15} />
                    <rect x={-10} y={-50} width={8} height={88} />
                    <rect x={46} y={-62} width={8} height={88} />
                    <path d="M -10 -50 L 54 -62 L 54 -40 L -10 -28 Z" />
                </g>
            );
        case 'spill':
            return (
                <g fill={farge}>
                    <rect x={-60} y={-28} width={120} height={60} rx={30} />
                    <rect x={-42} y={-6} width={28} height={8} fill="#7c3aed" />
                    <rect x={-32} y={-16} width={8} height={28} fill="#7c3aed" />
                    <circle cx={28} cy={-4} r={7} fill="#7c3aed" />
                    <circle cx={44} cy={8} r={7} fill="#7c3aed" />
                </g>
            );
        default:
            // Mote: en T-skjorte
            return (
                <path
                    d="M -22 -50 L -60 -34 L -48 -4 L -34 -10 L -34 52 L 34 52 L 34 -10 L 48 -4 L 60 -34 L 22 -50 Q 0 -30 -22 -50 Z"
                    fill={farge}
                />
            );
    }
}

/* ---------------------------------- POPKULTUR ----------------------------------- */

const FLISER = [
    { type: 'film', navn: 'Film', ord: 'storfilmer og serier' },
    { type: 'musikk', navn: 'Musikk', ord: 'hitlåter' },
    { type: 'spill', navn: 'Spill', ord: 'kjente spill' },
    { type: 'mote', navn: 'Mote', ord: 'kjendiser' },
];

function Popkultur({ beat }: { beat: number }) {
    const smal = beat >= 3;
    return (
        <g>
            {FLISER.map((f, i) => {
                const x = smal ? 1080 + (i % 2) * 300 : 290 + i * 340;
                const y = smal ? 300 + Math.floor(i / 2) * 300 : 430;
                return (
                    <motion.g
                        key={f.type}
                        initial={{ opacity: 0, x, y: y + 30 }}
                        animate={{ opacity: 1, x, y, scale: smal ? 0.82 : 1 }}
                        transition={{ duration: 0.7, delay: beat === 0 ? i * 0.25 : 0 }}
                    >
                        <rect x={-130} y={-130} width={260} height={260} rx={36} fill={FARGE.pop} />
                        <g transform="translate(0 -20)">
                            <Ikon type={f.type} />
                        </g>
                        <text
                            x={0}
                            y={95}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={900}
                            fill="#ffffff"
                            fontFamily="Outfit, Inter, sans-serif"
                        >
                            {f.navn}
                        </text>
                        {beat >= 2 && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.5, delay: 0.3 + i * 0.25 }}
                            >
                                <circle
                                    cx={104}
                                    cy={-104}
                                    r={34}
                                    fill={FARGE.gull}
                                    stroke="#ffffff"
                                    strokeWidth={6}
                                />
                                <path
                                    d="M 104 -126 L 110 -110 L 126 -110 L 113 -100 L 118 -84 L 104 -94 L 90 -84 L 95 -100 L 82 -110 L 98 -110 Z"
                                    fill="#ffffff"
                                />
                            </motion.g>
                        )}
                        {beat === 1 && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 + i * 0.2 }}
                            >
                                <Tekst x={0} y={180} str={32} farge="#334155">
                                    {f.ord}
                                </Tekst>
                            </motion.g>
                        )}
                    </motion.g>
                );
            })}
            {/* Mange mennesker samtidig: en tett, utellbar mengde */}
            <Vis na={beat === 1}>
                {Array.from({ length: 168 }, (_, i) => (
                    <circle
                        key={i}
                        cx={120 + (i % 42) * 33 + ((i * 7) % 3) * 6 + (Math.floor(i / 42) % 2) * 16}
                        cy={720 + Math.floor(i / 42) * 30 + ((i * 13) % 5) * 3}
                        r={11}
                        fill="#a78bfa"
                        opacity={0.75}
                    />
                ))}
                <Tekst x={800} y={665} str={36} farge={FARGE.pop}>
                    Når ut til alle
                </Tekst>
            </Vis>
            <Vis na={beat === 2}>
                <Tekst x={800} y={720} str={60} farge={FARGE.opphav}>
                    Religiøse spor i alt sammen
                </Tekst>
            </Vis>
            {/* Den som lager kultur, med boka fra oppveksten */}
            <Vis na={beat >= 3}>
                <g transform="translate(330 470)">
                    <circle cx={0} cy={-150} r={58} fill="#e8b48a" />
                    <path d="M -95 120 Q -95 -70 0 -75 Q 95 -70 95 120 Z" fill="#334155" />
                    <g transform="translate(0 -330)">
                        <rect
                            x={-130}
                            y={-70}
                            width={260}
                            height={140}
                            rx={60}
                            fill="#fff7ed"
                            stroke={FARGE.opphav}
                            strokeWidth={5}
                        />
                        <path
                            d="M -70 -36 L 0 -26 L 70 -36 L 70 40 L 0 50 L -70 40 Z"
                            fill={FARGE.opphav}
                        />
                        <line x1={0} y1={-26} x2={0} y2={50} stroke="#fff7ed" strokeWidth={4} />
                    </g>
                    <circle
                        cx={-30}
                        cy={-235}
                        r={12}
                        fill="#fff7ed"
                        stroke={FARGE.opphav}
                        strokeWidth={4}
                    />
                    <circle
                        cx={-14}
                        cy={-200}
                        r={8}
                        fill="#fff7ed"
                        stroke={FARGE.opphav}
                        strokeWidth={4}
                    />
                    <Tekst x={0} y={200} str={34} farge="#334155">
                        Vokste opp med religiøse fortellinger
                    </Tekst>
                </g>
            </Vis>
            <Vis na={beat >= 4}>
                {[
                    { y: 300, ord: 'bilder' },
                    { y: 450, ord: 'navn' },
                    { y: 600, ord: 'historier' },
                ].map((l, i) => (
                    <motion.g
                        key={l.ord}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.3 }}
                    >
                        <motion.path
                            d={`M 470 150 C 650 ${150 + i * 40}, 700 ${l.y}, 960 ${l.y}`}
                            fill="none"
                            stroke={FARGE.gull}
                            strokeWidth={8}
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.9, delay: i * 0.3 }}
                        />
                        <SvgKort
                            x={760}
                            y={l.y - 44 + (i === 0 ? -20 : 0)}
                            linjer={[l.ord]}
                            farge={FARGE.opphav}
                            str={32}
                        />
                    </motion.g>
                ))}
            </Vis>
        </g>
    );
}

/* ------------------------------------- HELT ------------------------------------- */

/** Kurven: gir alt (flat), faller (ned), kommer tilbake sterkere (høyere enn start). */
function kurve(y0: number) {
    return {
        flat: `M 360 ${y0} L 720 ${y0}`,
        fall: `M 720 ${y0} C 820 ${y0}, 860 ${y0 + 120}, 960 ${y0 + 120}`,
        opp: `M 960 ${y0 + 120} C 1080 ${y0 + 120}, 1160 ${y0 - 80}, 1420 ${y0 - 90}`,
    };
}

function Strek({
    d,
    farge,
    na,
    bred = 12,
}: {
    d: string;
    farge: string;
    na: boolean;
    bred?: number;
}) {
    if (!na) return null;
    return (
        <motion.path
            d={d}
            fill="none"
            stroke={farge}
            strokeWidth={bred}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
        />
    );
}

function Helt({ beat }: { beat: number }) {
    const OPPE = 300;
    const NEDE = 680;
    const a = kurve(OPPE);
    const b = kurve(NEDE);
    const dempTopp = beat === 3 || beat === 4;
    return (
        <g>
            {/* Superhelten i filmen */}
            <motion.g animate={{ opacity: dempTopp ? 0.35 : 1 }} transition={{ duration: 0.6 }}>
                <Tekst x={60} y={OPPE - 70} anker="start" str={38} farge={FARGE.pop}>
                    Superhelten i filmen
                </Tekst>
                <Strek d={a.flat} farge={FARGE.pop} na />
                <Strek d={a.fall} farge={FARGE.pop} na={beat >= 1} />
                <Strek d={a.opp} farge={FARGE.pop} na={beat >= 2} />
                <circle cx={360} cy={OPPE} r={14} fill={FARGE.pop} />
                <Vis na={beat >= 1}>
                    <Tekst x={540} y={OPPE - 30} str={32} farge={FARGE.pop}>
                        Gir alt for andre
                    </Tekst>
                    <Tekst x={960} y={OPPE + 175} str={32} farge={FARGE.pop}>
                        Faller
                    </Tekst>
                </Vis>
                <Vis na={beat >= 2}>
                    <circle
                        cx={1420}
                        cy={OPPE - 90}
                        r={26}
                        fill={FARGE.gull}
                        stroke={FARGE.pop}
                        strokeWidth={6}
                    />
                    <Tekst x={1410} y={OPPE - 140} anker="end" str={32} farge={FARGE.pop}>
                        Kommer tilbake sterkere
                    </Tekst>
                </Vis>
            </motion.g>
            {/* Kristendommen */}
            <Vis na={beat >= 3}>
                <Tekst x={60} y={NEDE - 70} anker="start" str={38} farge={FARGE.opphav}>
                    Kristen tro: Jesus
                </Tekst>
                <Strek d={b.flat} farge={FARGE.opphav} na />
                <Strek d={b.fall} farge={FARGE.opphav} na />
                <Strek d={b.opp} farge={FARGE.opphav} na />
                <circle cx={360} cy={NEDE} r={14} fill={FARGE.opphav} />
                <Tekst x={960} y={NEDE + 175} str={32} farge={FARGE.opphav}>
                    Død
                </Tekst>
                <circle
                    cx={1420}
                    cy={NEDE - 90}
                    r={26}
                    fill={FARGE.gull}
                    stroke={FARGE.opphav}
                    strokeWidth={6}
                />
                <Tekst x={1410} y={NEDE - 140} anker="end" str={32} farge={FARGE.opphav}>
                    Oppstandelse
                </Tekst>
            </Vis>
            <Vis na={beat === 4}>
                <SvgKort
                    x={560}
                    y={(OPPE + NEDE) / 2 + 10}
                    linjer={['Troen: Jesus sto opp fra de døde', 'og kunne ikke dø igjen']}
                    farge={FARGE.opphav}
                    str={30}
                />
            </Vis>
            {/* Samme form: en klamme som binder de to kurvene sammen */}
            <Vis na={beat >= 5}>
                <path
                    d={`M 1500 ${OPPE - 90} Q 1540 ${OPPE - 90} 1540 ${OPPE + 10} L 1540 ${NEDE - 190} Q 1540 ${NEDE - 90} 1500 ${NEDE - 90}`}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth={6}
                />
                <SvgKort
                    x={560}
                    y={(OPPE + NEDE) / 2 + 10}
                    linjer={['Samme grunnform']}
                    farge="#0f172a"
                    str={44}
                />
            </Vis>
        </g>
    );
}

/* ------------------------------------- VANER ------------------------------------ */

const VANER = [
    { x: 330, navn: 'Synge en julesang', ikon: 'musikk' },
    { x: 800, navn: 'Gjøre yoga', ikon: 'yoga' },
    { x: 1270, navn: 'Si «karma»', ikon: 'snakk' },
];

function VaneIkon({ type }: { type: string }) {
    if (type === 'musikk') return <Ikon type="musikk" farge={FARGE.pop} />;
    if (type === 'yoga')
        return (
            <g stroke={FARGE.pop} strokeWidth={12} strokeLinecap="round" fill="none">
                <circle cx={0} cy={-58} r={18} fill={FARGE.pop} stroke="none" />
                <path d="M 0 -36 L 0 20" />
                <path d="M -60 -50 L 0 -20 L 60 -50" />
                <path d="M -50 60 L 0 20 L 50 60" />
            </g>
        );
    return (
        <g>
            <path
                d="M -70 -50 L 70 -50 Q 84 -50 84 -36 L 84 20 Q 84 34 70 34 L -20 34 L -46 60 L -40 34 L -70 34 Q -84 34 -84 20 L -84 -36 Q -84 -50 -70 -50 Z"
                fill={FARGE.pop}
            />
            <text
                x={0}
                y={2}
                textAnchor="middle"
                fontSize={34}
                fontWeight={900}
                fill="#ffffff"
                fontFamily="Outfit, Inter, sans-serif"
            >
                karma
            </text>
        </g>
    );
}

function Vaner({ beat }: { beat: number }) {
    const BAKKE = 600;
    return (
        <g>
            <rect x={0} y={BAKKE} width={B} height={H - BAKKE} fill="#7a5a44" />
            <rect x={0} y={BAKKE} width={B} height={14} fill="#4d7c4a" />
            {VANER.map((v, i) => (
                <motion.g
                    key={v.navn}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: beat === 0 ? i * 0.4 : 0 }}
                >
                    <circle
                        cx={v.x}
                        cy={BAKKE - 170}
                        r={95}
                        fill="#ffffff"
                        stroke={FARGE.pop}
                        strokeWidth={6}
                    />
                    <g transform={`translate(${v.x} ${BAKKE - 165})`}>
                        <VaneIkon type={v.ikon} />
                    </g>
                    <Tekst x={v.x} y={BAKKE - 30} str={36} farge="#0f172a">
                        {v.navn}
                    </Tekst>
                    <Vis na={beat === 0} forsinkelse={0.6 + i * 0.4}>
                        <circle cx={v.x + 80} cy={BAKKE - 250} r={30} fill={FARGE.gull} />
                        <path
                            d={`M ${v.x + 66} ${BAKKE - 250} L ${v.x + 77} ${BAKKE - 238} L ${v.x + 96} ${BAKKE - 262}`}
                            stroke="#ffffff"
                            strokeWidth={7}
                            fill="none"
                            strokeLinecap="round"
                        />
                    </Vis>
                </motion.g>
            ))}
            <Vis na={beat === 1}>
                <rect
                    x={140}
                    y={BAKKE - 300}
                    width={1320}
                    height={310}
                    rx={40}
                    fill="none"
                    stroke={FARGE.pop}
                    strokeWidth={6}
                    strokeDasharray="20 14"
                />
                <SvgKort
                    x={800}
                    y={BAKKE + 130}
                    linjer={['Kulturkristendom, eller kulturell religion']}
                    farge={FARGE.pop}
                    str={40}
                />
            </Vis>
            {/* Røttene ned i religiøse skikker og ord */}
            {beat >= 2 &&
                VANER.map((v, i) => (
                    <motion.path
                        key={v.navn}
                        d={`M ${v.x} ${BAKKE + 14} C ${v.x - 40} ${BAKKE + 60}, ${v.x + 50} ${BAKKE + 110}, ${v.x + (800 - v.x) * 0.25} ${BAKKE + 175}`}
                        fill="none"
                        stroke="#fde68a"
                        strokeWidth={14}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.2, delay: i * 0.2 }}
                    />
                ))}
            <Vis na={beat >= 2} forsinkelse={0.8}>
                <rect x={150} y={BAKKE + 170} width={1300} height={100} rx={30} fill={FARGE.gull} />
                <text
                    x={800}
                    y={BAKKE + 235}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill="#1c1917"
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    Religiøse skikker og ord
                </text>
            </Vis>
        </g>
    );
}

/* --------------------------------- BYGGEKLOSSER --------------------------------- */

function Vinge({ speil = false, farge }: { speil?: boolean; farge: string }) {
    return (
        <path
            d="M 0 0 C 40 -70, 120 -90, 150 -60 C 130 -50, 140 -30, 120 -20 C 110 -5, 110 10, 90 15 C 70 30, 30 30, 0 20 Z"
            fill={farge}
            transform={speil ? 'scale(-1 1)' : undefined}
        />
    );
}

/** Spinkle, spisse vinger for demonen. */
function MorkVinge({ speil = false }: { speil?: boolean }) {
    return (
        <path
            d="M 0 0 L 70 -80 L 90 -30 L 130 -70 L 130 -10 L 160 -30 L 120 30 Z"
            fill="#3b0764"
            transform={speil ? 'scale(-1 1)' : undefined}
        />
    );
}

function Kloss({
    x,
    y,
    navn,
    children,
}: {
    x: number;
    y: number;
    navn: string;
    children: ReactNode;
}) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect
                x={-170}
                y={-120}
                width={340}
                height={240}
                rx={28}
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth={4}
            />
            {[-90, 0, 90].map((kx) => (
                <rect key={kx} x={kx - 26} y={-140} width={52} height={22} rx={6} fill="#cbd5e1" />
            ))}
            <g transform="translate(0 -10)">{children}</g>
            <text
                x={0}
                y={95}
                textAnchor="middle"
                fontSize={34}
                fontWeight={900}
                fill="#0f172a"
                fontFamily="Outfit, Inter, sans-serif"
            >
                {navn}
            </text>
        </g>
    );
}

function Figur({ x, engel }: { x: number; engel: boolean }) {
    return (
        <g transform={`translate(${x} 520)`}>
            {engel ? (
                <>
                    <g transform="translate(-20 -60)">
                        <Vinge speil farge="#e0f2fe" />
                    </g>
                    <g transform="translate(20 -60)">
                        <Vinge farge="#e0f2fe" />
                    </g>
                    <ellipse
                        cx={0}
                        cy={-205}
                        rx={52}
                        ry={14}
                        fill="none"
                        stroke={FARGE.gull}
                        strokeWidth={10}
                    />
                </>
            ) : (
                <>
                    <g transform="translate(-20 -60)">
                        <MorkVinge speil />
                    </g>
                    <g transform="translate(20 -60)">
                        <MorkVinge />
                    </g>
                </>
            )}
            <rect
                x={-45}
                y={-110}
                width={90}
                height={150}
                rx={30}
                fill={engel ? '#f8fafc' : '#1e1b4b'}
                stroke="#0f172a"
                strokeWidth={4}
            />
            <circle
                cx={0}
                cy={-150}
                r={42}
                fill={engel ? '#fcd9b6' : '#312e81'}
                stroke="#0f172a"
                strokeWidth={4}
            />
            {!engel && (
                <>
                    <circle cx={-14} cy={-152} r={7} fill="#ef4444" />
                    <circle cx={14} cy={-152} r={7} fill="#ef4444" />
                </>
            )}
            {/* Spillfigur: står på en liten plattform */}
            <rect x={-110} y={40} width={220} height={24} rx={8} fill="#334155" />
        </g>
    );
}

function Byggeklosser({ beat }: { beat: number }) {
    const satt = beat >= 2;
    return (
        <g>
            {!satt && (
                <>
                    <Kloss x={360} y={470} navn="Englevinger">
                        <g transform="translate(-10 0)">
                            <Vinge speil farge="#bae6fd" />
                        </g>
                        <g transform="translate(10 0)">
                            <Vinge farge="#bae6fd" />
                        </g>
                    </Kloss>
                    <Kloss x={800} y={470} navn="Glorie">
                        <ellipse
                            cx={0}
                            cy={0}
                            rx={90}
                            ry={26}
                            fill="none"
                            stroke={FARGE.gull}
                            strokeWidth={14}
                        />
                    </Kloss>
                    <Vis na={beat >= 1}>
                        <Kloss x={1240} y={470} navn="Demon">
                            <g transform="translate(-10 10)">
                                <MorkVinge speil />
                            </g>
                            <g transform="translate(10 10)">
                                <MorkVinge />
                            </g>
                        </Kloss>
                    </Vis>
                    <Tekst x={800} y={760} str={36} farge={FARGE.opphav}>
                        Religiøse bilder
                    </Tekst>
                </>
            )}
            {satt && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                >
                    {/* Skjermen i et spill */}
                    <rect x={220} y={160} width={1160} height={560} rx={30} fill="#1e293b" />
                    <rect x={250} y={190} width={1100} height={500} rx={18} fill="#4c1d95" />
                    <Figur x={560} engel />
                    <Figur x={1040} engel={false} />
                    <Tekst x={800} y={790} str={38} farge={FARGE.pop}>
                        Figurer i tegneserier og dataspill
                    </Tekst>
                </motion.g>
            )}
        </g>
    );
}

/* ------------------------------------- VISUAL ------------------------------------ */

export function MedierSpor({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'popkultur';
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f5f3ff' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'popkultur' && <Popkultur beat={beat} />}
                {modus === 'helt' && <Helt beat={beat} />}
                {modus === 'vaner' && <Vaner beat={beat} />}
                {modus === 'byggeklosser' && <Byggeklosser beat={beat} />}
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
