import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kile, Kort, Overskrift, Person, Tekst, Vis } from './felles';
import { frø } from './felles3d';

/**
 * Gudene og dødsriket, i 2D.
 * - `familie`: en tett sky av gudenavn, så de viktigste gudene som kort. Babylonerne gir dem
 *   nye navn, Marduk settes øverst, og gudene får menneskelige følelser.
 * - `dodsrike`: Egypts vekt til sammenligning, så et snitt gjennom jorda med det mørke
 *   dødsriket under, Ereshkigal, og vann som ofres til forfedrene.
 */

type Modus = 'familie' | 'dodsrike';

const OVERSKRIFT: Record<Modus, string[]> = {
    familie: [
        'Over 3000 gudenavn',
        'De viktigste hos sumererne',
        'Vann, måne og sol',
        'Hos babylonerne: nye navn',
        'Marduk øverst',
        'Guder nesten som mennesker',
    ],
    dodsrike: [
        'Egypt: hjertet veies',
        'Mesopotamia: ingen belønning',
        'Ereshkigal hersker. Alle kommer dit.',
        'Ikke en dom, bare slutten på lyset',
        'Vann til forfedrene',
    ],
};

type Gud = {
    id: string;
    navn: string;
    nyttNavn?: string;
    om: string;
    nyttOm?: string;
    farge: string;
    fra: number;
    pos: [number, number];
    posMarduk?: [number, number];
};

const GUDER: Gud[] = [
    {
        id: 'an',
        navn: 'An',
        om: 'himmelen',
        farge: '#1d4ed8',
        fra: 1,
        pos: [800, 250],
        posMarduk: [800, 430],
    },
    { id: 'enlil', navn: 'Enlil', om: 'luften', farge: '#0891b2', fra: 1, pos: [420, 430] },
    {
        id: 'enki',
        navn: 'Enki',
        om: 'vann, visdom og magi',
        farge: '#0f766e',
        fra: 2,
        pos: [1180, 430],
    },
    { id: 'nanna', navn: 'Nanna', om: 'månen', farge: '#64748b', fra: 2, pos: [240, 650] },
    {
        id: 'utu',
        navn: 'Utu',
        nyttNavn: 'Shamash',
        om: 'sola',
        nyttOm: 'sol og rettferdighet',
        farge: '#ca8a04',
        fra: 2,
        pos: [620, 650],
    },
    {
        id: 'inanna',
        navn: 'Inanna',
        nyttNavn: 'Ishtar',
        om: 'mektigste gudinne',
        nyttOm: 'mer krigsgudinne',
        farge: '#be185d',
        fra: 3,
        pos: [1000, 650],
    },
];

function GudKort({ g, beat }: { g: Gud; beat: number }) {
    const ny = beat >= 3 && g.nyttNavn;
    const pos = beat >= 4 && g.posMarduk ? g.posMarduk : g.pos;
    const bredde = 360;
    return (
        <motion.g
            initial={{ opacity: 0, x: pos[0], y: pos[1] }}
            animate={{ opacity: 1, x: pos[0], y: pos[1] }}
            transition={{ duration: 0.8 }}
        >
            <rect
                x={-bredde / 2}
                y={-60}
                width={bredde}
                height={120}
                rx={22}
                fill="#ffffff"
                stroke={g.farge}
                strokeWidth={6}
            />
            <text x={0} y={-6} textAnchor="middle" fontSize={44} fontWeight={900} fill={g.farge}>
                {ny ? g.nyttNavn : g.navn}
            </text>
            <text x={0} y={40} textAnchor="middle" fontSize={32} fontWeight={800} fill="#475569">
                {ny ? g.nyttOm : g.om}
            </text>
            {ny && (
                <text
                    x={0}
                    y={-72}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={800}
                    fill="#475569"
                >
                    før: {g.navn}
                </text>
            )}
        </motion.g>
    );
}

const FOLELSER = ['kranglet', 'forelsket', 'sinte', 'slitne', 'tok feil', 'sultne'];

function Familie({ beat }: { beat: number }) {
    const navn = useMemo(
        () =>
            Array.from({ length: 900 }, (_, i) => ({
                x: 60 + frø(i) * 1480,
                y: 150 + frø(i + 1000) * 720,
                v: frø(i + 2000) < 0.3 ? 90 : 0,
                s: 0.6 + frø(i + 3000) * 0.5,
            })),
        []
    );
    return (
        <>
            <rect x={0} y={0} width={B} height={H} fill="#f4ead8" />
            <motion.g
                initial={false}
                animate={{ opacity: beat === 0 ? 1 : 0.1 }}
                transition={{ duration: 0.8 }}
            >
                {navn.map((n, i) => (
                    <Kile key={i} x={n.x} y={n.y} s={n.s} vinkel={n.v} farge={FARGE.leireMork} />
                ))}
            </motion.g>
            {GUDER.filter((g) => beat >= g.fra).map((g) => (
                <GudKort key={g.id} g={g} beat={beat} />
            ))}
            <Vis synlig={beat >= 5}>
                {FOLELSER.map((f, i) => (
                    <motion.g
                        key={f}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + i * 0.6 }}
                    >
                        <rect
                            x={60 + i * 250}
                            y={770}
                            width={230}
                            height={70}
                            rx={30}
                            fill={f === 'sultne' ? '#fde68a' : '#ffffff'}
                            stroke="#92400e"
                            strokeWidth={4}
                        />
                        <text
                            x={175 + i * 250}
                            y={816}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={900}
                            fill="#92400e"
                        >
                            {f}
                        </text>
                    </motion.g>
                ))}
            </Vis>
            <Vis synlig={beat >= 4}>
                <motion.g initial={{ y: -30 }} animate={{ y: 0 }} transition={{ duration: 0.8 }}>
                    <rect
                        x={620}
                        y={180}
                        width={360}
                        height={130}
                        rx={24}
                        fill="#fef3c7"
                        stroke="#b45309"
                        strokeWidth={8}
                    />
                    <path
                        d="M 740 176 L 750 140 L 775 165 L 800 130 L 825 165 L 850 140 L 860 176 Z"
                        fill="#d97706"
                        stroke="#92400e"
                        strokeWidth={3}
                    />
                    <text
                        x={800}
                        y={240}
                        textAnchor="middle"
                        fontSize={48}
                        fontWeight={900}
                        fill="#92400e"
                    >
                        Marduk
                    </text>
                    <text
                        x={800}
                        y={288}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={800}
                        fill="#475569"
                    >
                        byguden i Babylon
                    </text>
                </motion.g>
            </Vis>
        </>
    );
}

/** Snitt gjennom jorda. Overflaten ligger på y = 330. */
const BAKKE = 330;

function Dodsrike({ beat }: { beat: number }) {
    const stov = useMemo(
        () =>
            Array.from({ length: 70 }, (_, i) => ({
                x: 120 + frø(i + 40) * 1360,
                y: BAKKE + 120 + frø(i + 90) * 420,
                r: 2 + frø(i + 140) * 4,
            })),
        []
    );
    const lys = beat >= 3 ? 0.25 : 1;
    return (
        <>
            {/* Himmel og overflate */}
            <motion.rect
                x={0}
                y={0}
                width={B}
                height={BAKKE}
                initial={false}
                animate={{ fill: beat >= 3 ? '#94a3b8' : '#cfe3f3' }}
                transition={{ duration: 1.2 }}
            />
            <motion.circle
                cx={1380}
                cy={120}
                r={50}
                fill="#fbbf24"
                initial={false}
                animate={{ opacity: lys }}
                transition={{ duration: 1.2 }}
            />
            <rect x={0} y={BAKKE - 20} width={B} height={40} fill="#c9a66b" />
            {/* Jorda */}
            <rect x={0} y={BAKKE + 20} width={B} height={H - BAKKE - 20} fill="#6b4f35" />
            {/* Dødsriket: en mørk hule */}
            <Vis synlig={beat >= 1}>
                <ellipse cx={800} cy={680} rx={640} ry={190} fill="#1c1917" />
                {stov.map((s, i) => (
                    <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#a8a29e" opacity={0.45} />
                ))}
                <Tekst x={800} y={860} storrelse={34} farge="#f5f5f4" kant="#1c1917">
                    Under jorden: mørkt og støvete
                </Tekst>
            </Vis>
            {/* Ereshkigal på tronen */}
            <Vis synlig={beat >= 2}>
                <rect x={740} y={600} width={120} height={150} rx={12} fill="#44403c" />
                <Person x={800} y={720} farge="#57534e" skala={1.2} />
                <path
                    d="M 776 560 L 782 538 L 792 552 L 800 532 L 808 552 L 818 538 L 824 560 Z"
                    fill="#78716c"
                />
                <Tekst x={800} y={520} storrelse={36} farge="#f5f5f4" kant="#1c1917">
                    Ereshkigal
                </Tekst>
            </Vis>
            {/* Alle går samme vei ned */}
            <Vis synlig={beat === 2}>
                <path
                    d={`M 340 ${BAKKE} Q 380 480 560 650`}
                    stroke="#e7e5e4"
                    strokeWidth={8}
                    fill="none"
                    strokeDasharray="4 18"
                    strokeLinecap="round"
                />
                <path
                    d={`M 1260 ${BAKKE} Q 1220 480 1040 650`}
                    stroke="#e7e5e4"
                    strokeWidth={8}
                    fill="none"
                    strokeDasharray="4 18"
                    strokeLinecap="round"
                />
            </Vis>
            {/* Folk på overflaten */}
            <Vis synlig={beat >= 1}>
                <Person x={340} y={BAKKE} farge="#0f766e" skala={1.1} />
                <Person x={1260} y={BAKKE} farge="#7f1d1d" skala={1.1} />
            </Vis>
            <Tekst x={340} y={BAKKE - 160} storrelse={30} synlig={beat === 2}>
                Levde godt
            </Tekst>
            <Tekst x={1260} y={BAKKE - 160} storrelse={30} synlig={beat === 2}>
                Levde dårlig
            </Tekst>
            {/* Vann til forfedrene */}
            <Vis synlig={beat >= 4}>
                <Person x={560} y={BAKKE} farge="#1d4ed8" skala={1.1} />
                <path
                    d={`M 600 ${BAKKE - 110} q 30 -20 50 0 l 0 40 q -25 15 -50 0 Z`}
                    fill="#b45309"
                />
                <motion.path
                    d={`M 648 ${BAKKE - 80} Q 680 ${BAKKE - 40} 672 ${BAKKE + 60}`}
                    stroke="#38bdf8"
                    strokeWidth={10}
                    fill="none"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2 }}
                />
                <Tekst x={640} y={BAKKE - 170} storrelse={38} farge="#1e3a8a">
                    Vann til de døde
                </Tekst>
                {/* En glemt død: en sint ånd */}
                <path
                    d={`M 1180 ${BAKKE - 30} q 0 -90 50 -90 q 50 0 50 90 l -16 -14 l -17 14 l -17 -14 l -17 14 l -16 -14 Z`}
                    fill="#fecaca"
                    stroke="#b91c1c"
                    strokeWidth={5}
                    opacity={0.9}
                />
                <circle cx={1212} cy={BAKKE - 80} r={6} fill="#7f1d1d" />
                <circle cx={1248} cy={BAKKE - 80} r={6} fill="#7f1d1d" />
                <Tekst x={1150} y={BAKKE - 170} storrelse={38} farge="#7f1d1d">
                    Glemt: en sint ånd
                </Tekst>
            </Vis>
            {/* Egypt til sammenligning */}
            <Vis synlig={beat === 0}>
                <rect x={0} y={0} width={B} height={H} fill="#f4ead8" />
                <rect
                    x={420}
                    y={180}
                    width={760}
                    height={620}
                    rx={30}
                    fill="#ffffff"
                    stroke="#b45309"
                    strokeWidth={6}
                />
                {/* Vekta i balanse: hjertet mot fjæra */}
                <rect x={792} y={320} width={16} height={320} fill="#78350f" />
                <rect x={600} y={316} width={400} height={14} rx={7} fill="#78350f" />
                <path
                    d="M 620 330 L 580 450 L 700 450 Z"
                    fill="none"
                    stroke="#78350f"
                    strokeWidth={4}
                />
                <path
                    d="M 980 330 L 900 450 L 1020 450 Z"
                    fill="none"
                    stroke="#78350f"
                    strokeWidth={4}
                />
                <path
                    d="M 640 446 L 616 420 A 13 13 0 0 1 640 404 A 13 13 0 0 1 664 420 Z"
                    fill="#dc2626"
                />
                <rect x={720} y={640} width={160} height={20} rx={8} fill="#78350f" />
                <Tekst x={640} y={520} storrelse={30}>
                    hjertet
                </Tekst>
                <Tekst x={800} y={740} storrelse={34} farge="#b45309">
                    Besto du, fikk du et godt liv videre
                </Tekst>
            </Vis>
        </>
    );
}

export function MesoGuder({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'familie';
    const tekster = OVERSKRIFT[modus];
    return (
        <Flate bakgrunn={FARGE.bakgrunn}>
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                {modus === 'familie' ? <Familie beat={beat} /> : <Dodsrike beat={beat} />}
            </svg>
            {modus === 'familie' && (
                <Kort
                    synlig={beat === 4}
                    venstre={660}
                    topp={110}
                    bredde={320}
                    farge="#b45309"
                    storrelse={20}
                >
                    Kong Nebukadnesar 1., rundt 1123 til 1104 før vår tid
                </Kort>
            )}
            <Overskrift tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </Flate>
    );
}
