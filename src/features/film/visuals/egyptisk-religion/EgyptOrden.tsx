import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Ordenen og fortellingen i 2D.
 *
 * Moduser:
 * - `maat`: ordet ma'at, betydningene rundt det, balansen og gudinnen med fjæren.
 * - `isfet`: verden som en skive i kaoset Nun, solbåten og slangen Apofis om natten, og de
 *   som holder ordenen oppe.
 * - `osiris`: Osiris og Iset, Seth, de fjorten delene langs Nilen, og Horus.
 * - `horus`: sivet, striden, gudenes dom i tre felt, og mønsteret for begravelsene.
 */

type Modus = 'maat' | 'isfet' | 'osiris' | 'horus';
type Hode = 'menneske' | 'falk' | 'seth';

const GULL = '#b7791f';
const NATT = '#1e1b4b';

const OVERSKRIFT: Record<Modus, string[]> = {
    maat: [
        "Ma'at: det viktigste ordet",
        'Ett ord, mange betydninger',
        'Og: ikke ta mer enn du trenger',
        "Ma'at: den rette ordenen",
        "Ma'at var også en gudinne",
    ],
    isfet: [
        "Det motsatte av ma'at: isfet",
        'Nun: kaoset før verden ble til',
        'Hver natt: Apofis mot solbåten',
        'Verden var aldri trygg av seg selv',
        "Ma'at måtte holdes oppe hver dag",
    ],
    osiris: [
        'Fortellingen om Osiris',
        'Osiris og Iset styrte Egypt',
        'Seth delte kroppen i fjorten deler',
        'Iset satte kroppen sammen igjen',
        'Ved magi: sønnen Horus',
    ],
    horus: [
        'Horus i skjul i sivet',
        'Striden om Egypt. Gudenes råd avgjør',
        'Gudenes dom',
        'I den eldste tiden: levende konge Horus, død konge Osiris',
        'Senere: vanlige egyptere også',
        'Livet vinner over døden',
    ],
};

/** En figur i profil. (x, y) er føttene, høyden er ca. 300 ved s = 1. */
function Figur({
    x,
    y,
    s = 1,
    hud = '#b07a4f',
    kjortel = '#f8fafc',
    hode = 'menneske',
    krone,
    fjaer = false,
    svøpt = false,
}: {
    x: number;
    y: number;
    s?: number;
    hud?: string;
    kjortel?: string;
    hode?: Hode;
    krone?: 'hvit' | 'trone' | 'dobbel';
    fjaer?: boolean;
    svøpt?: boolean;
}) {
    const hy = y - 250 * s;
    return (
        <g>
            <path
                d={`M ${x - 46 * s} ${y} L ${x - 34 * s} ${y - 150 * s} Q ${x} ${y - 210 * s} ${x + 34 * s} ${y - 150 * s} L ${x + 46 * s} ${y} Z`}
                fill={kjortel}
                stroke="#94a3b8"
                strokeWidth={3}
            />
            {svøpt &&
                [0, 1, 2, 3, 4].map((i) => (
                    <line
                        key={i}
                        x1={x - 40 * s}
                        x2={x + 40 * s}
                        y1={y - (20 + i * 30) * s}
                        y2={y - (34 + i * 30) * s}
                        stroke="#cbd5e1"
                        strokeWidth={4}
                    />
                ))}
            <rect
                x={x - 30 * s}
                y={y - 205 * s}
                width={60 * s}
                height={30 * s}
                rx={10}
                fill="#1d4ed8"
            />
            <circle cx={x} cy={hy} r={32 * s} fill={hud} />
            {hode === 'falk' && (
                <path
                    d={`M ${x + 26 * s} ${hy - 6 * s} L ${x + 58 * s} ${hy + 6 * s} L ${x + 26 * s} ${hy + 14 * s} Z`}
                    fill="#facc15"
                />
            )}
            {hode === 'seth' && (
                <>
                    <path
                        d={`M ${x + 22 * s} ${hy - 4 * s} L ${x + 74 * s} ${hy + 10 * s} L ${x + 22 * s} ${hy + 18 * s} Z`}
                        fill={hud}
                    />
                    <rect
                        x={x - 14 * s}
                        y={hy - 74 * s}
                        width={12 * s}
                        height={48 * s}
                        fill={hud}
                    />
                    <rect x={x + 6 * s} y={hy - 74 * s} width={12 * s} height={48 * s} fill={hud} />
                </>
            )}
            {krone === 'hvit' && (
                <path
                    d={`M ${x - 22 * s} ${hy - 22 * s} Q ${x} ${hy - 120 * s} ${x + 22 * s} ${hy - 22 * s} Z`}
                    fill="#f8fafc"
                    stroke="#94a3b8"
                    strokeWidth={3}
                />
            )}
            {krone === 'dobbel' && (
                <>
                    <rect
                        x={x - 30 * s}
                        y={hy - 60 * s}
                        width={60 * s}
                        height={36 * s}
                        fill="#b91c1c"
                    />
                    <path
                        d={`M ${x - 16 * s} ${hy - 60 * s} Q ${x} ${hy - 120 * s} ${x + 16 * s} ${hy - 60 * s} Z`}
                        fill="#f8fafc"
                    />
                </>
            )}
            {krone === 'trone' && (
                <path
                    d={`M ${x - 18 * s} ${hy - 30 * s} h ${36 * s} v ${-20 * s} h ${-14 * s} v ${-30 * s} h ${-22 * s} Z`}
                    fill={GULL}
                />
            )}
            {fjaer && (
                <path
                    d={`M ${x} ${hy - 28 * s} Q ${x - 26 * s} ${hy - 110 * s} ${x + 6 * s} ${hy - 160 * s} Q ${x + 16 * s} ${hy - 100 * s} ${x} ${hy - 28 * s} Z`}
                    fill="#ffffff"
                    stroke="#94a3b8"
                    strokeWidth={3}
                />
            )}
        </g>
    );
}

/** En vekt i balanse (strektegning). */
function Balanse({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g stroke={GULL} strokeWidth={10 * s} strokeLinecap="round" fill="none">
            <line x1={x} y1={y} x2={x} y2={y - 220 * s} />
            <line x1={x - 160 * s} y1={y - 220 * s} x2={x + 160 * s} y2={y - 220 * s} />
            <line x1={x - 60 * s} y1={y} x2={x + 60 * s} y2={y} />
            {[-1, 1].map((k) => (
                <g key={k}>
                    <line
                        x1={x + k * 160 * s}
                        y1={y - 220 * s}
                        x2={x + k * 160 * s - 50 * s}
                        y2={y - 110 * s}
                        strokeWidth={4 * s}
                    />
                    <line
                        x1={x + k * 160 * s}
                        y1={y - 220 * s}
                        x2={x + k * 160 * s + 50 * s}
                        y2={y - 110 * s}
                        strokeWidth={4 * s}
                    />
                    <path
                        d={`M ${x + k * 160 * s - 70 * s} ${y - 110 * s} Q ${x + k * 160 * s} ${y - 60 * s} ${x + k * 160 * s + 70 * s} ${y - 110 * s} Z`}
                        fill="#fde68a"
                    />
                </g>
            ))}
        </g>
    );
}

function Maat({ beat }: { beat: number }) {
    const ord = [
        { t: 'sannhet', x: 480, y: 300 },
        { t: 'rettferdighet', x: 1120, y: 300 },
        { t: 'balanse', x: 380, y: 560 },
        { t: 'ro', x: 1220, y: 560 },
        { t: 'godhet', x: 800, y: 220 },
    ];
    const midt = beat >= 4 ? 1000 : 800;
    return (
        <>
            <Vis synlig={beat <= 2}>
                <text
                    x={800}
                    y={480}
                    textAnchor="middle"
                    fontSize={150}
                    fontWeight={900}
                    fill={GULL}
                >
                    MA&apos;AT
                </text>
            </Vis>
            {ord.map((o, i) => (
                <Vis key={o.t} synlig={beat >= 1 && beat <= 2} forsinkelse={i * 0.25}>
                    <line
                        x1={800}
                        y1={420}
                        x2={o.x}
                        y2={o.y + 10}
                        stroke="#e4cf9a"
                        strokeWidth={4}
                    />
                    <Tekst x={o.x} y={o.y} storrelse={52}>
                        {o.t}
                    </Tekst>
                </Vis>
            ))}
            <Vis synlig={beat === 2}>
                <line x1={800} y1={500} x2={800} y2={640} stroke="#e4cf9a" strokeWidth={4} />
                <Tekst x={800} y={700} storrelse={52} farge={FARGE.gronn}>
                    å ikke ta mer enn du trenger
                </Tekst>
            </Vis>
            <Vis synlig={beat >= 3}>
                <Balanse x={midt} y={760} s={1.3} />
                <Tekst x={midt} y={830} storrelse={46}>
                    den rette ordenen: slik verden skal være
                </Tekst>
            </Vis>
            <Vis synlig={beat >= 4}>
                <Figur x={330} y={800} s={1.3} hud="#c08a5c" kjortel="#fde68a" fjaer />
                <Tekst x={330} y={860} storrelse={40}>
                    Gudinnen Ma&apos;at
                </Tekst>
            </Vis>
        </>
    );
}

function Isfet({ beat }: { beat: number }) {
    const cx = 800;
    const cy = 430;
    const r = 175;
    return (
        <>
            {/* Nun: mørkt vann rundt skiva */}
            <Vis synlig={beat >= 1} dempet={beat >= 4}>
                <circle cx={cx} cy={cy} r={330} fill="#312e81" opacity={0.85} />
                {[0, 1, 2].map((i) => (
                    <path
                        key={i}
                        d={`M ${cx - 300 + i * 20} ${cy - 120 + i * 120} q 60 -40 120 0 t 120 0 t 120 0 t 120 0`}
                        stroke="#6366f1"
                        strokeWidth={6}
                        fill="none"
                    />
                ))}
                <Tekst
                    x={cx - 400}
                    y={cy + 300}
                    storrelse={40}
                    anker="end"
                    farge="#312e81"
                    synlig={beat < 4}
                >
                    Nun
                </Tekst>
            </Vis>
            {/* Verden: skiva med Nilen */}
            <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="#d9c58f"
                stroke={beat === 3 ? FARGE.rod : GULL}
                strokeWidth={beat === 3 ? 10 : 6}
                strokeDasharray={beat === 3 ? '26 16' : undefined}
            />
            <path
                d={`M ${cx + 10} ${cy - r} Q ${cx - 30} ${cy} ${cx + 10} ${cy + r}`}
                stroke={FARGE.nil}
                strokeWidth={14}
                fill="none"
            />
            <Tekst x={cx} y={cy + 14} storrelse={40}>
                Ma&apos;at: orden
            </Tekst>
            {/* Natt: solbåten under verden og Apofis foran den */}
            <Vis synlig={beat === 2}>
                <path
                    d={`M ${cx - 260} ${cy} A 260 260 0 0 0 ${cx + 260} ${cy}`}
                    stroke="#fcd34d"
                    strokeWidth={4}
                    strokeDasharray="14 12"
                    fill="none"
                />
                <g>
                    <path
                        d={`M ${cx - 300} ${cy + 175} q 70 50 140 0 l -10 18 q -60 30 -120 0 Z`}
                        fill="#d4a017"
                    />
                    <circle cx={cx - 230} cy={cy + 150} r={30} fill="#f59e0b" />
                </g>
                <path
                    d={`M ${cx + 120} ${cy + 250} q 30 -40 60 0 t 60 0 t 60 0`}
                    stroke="#16a34a"
                    strokeWidth={22}
                    strokeLinecap="round"
                    fill="none"
                />
                <circle cx={cx + 306} cy={cy + 246} r={16} fill="#166534" />
                <Tekst x={cx - 250} y={cy + 270} storrelse={38} farge="#fff" kant="#1e1b4b">
                    Solbåten
                </Tekst>
                <Tekst x={cx + 230} y={cy + 320} storrelse={38} farge="#fff" kant="#1e1b4b">
                    Apofis
                </Tekst>
            </Vis>
            {/* De som holder ordenen oppe */}
            <Vis synlig={beat >= 4}>
                {[
                    { x: 420, t: 'Gudene', hud: '#facc15' },
                    { x: 800, t: 'Kongen', hud: '#b07a4f' },
                    { x: 1180, t: 'Vanlige mennesker', hud: '#8a5a36' },
                ].map((f) => (
                    <g key={f.t}>
                        <line
                            x1={f.x}
                            y1={620}
                            x2={cx + (f.x - cx) * 0.3}
                            y2={cy + r - 10}
                            stroke={GULL}
                            strokeWidth={8}
                        />
                        <Figur
                            x={f.x}
                            y={850}
                            s={0.7}
                            hud={f.hud}
                            krone={f.t === 'Kongen' ? 'dobbel' : undefined}
                        />
                        <Tekst x={f.x} y={885} storrelse={34}>
                            {f.t}
                        </Tekst>
                    </g>
                ))}
            </Vis>
        </>
    );
}

/** Fjorten biter: spredt langs Nilen, så samlet hos Osiris. */
const BITER = Array.from({ length: 14 }, (_, i) => ({
    spredt: { x: 330 + i * 85, y: 690 + (i % 3) * 40 },
    samlet: { x: 680 + (i % 4) * 60, y: 380 + Math.floor(i / 4) * 70 },
}));

function Osiris({ beat }: { beat: number }) {
    return (
        <>
            <rect x={0} y={760} width={B} height={50} fill={FARGE.nil} opacity={0.8} />
            <Vis synlig={beat <= 1}>
                <Figur x={760} y={740} s={1.3} hud="#15803d" krone="hvit" />
                <Tekst x={760} y={850} storrelse={40}>
                    Osiris
                </Tekst>
            </Vis>
            <Vis synlig={beat === 1 || beat >= 3}>
                <Figur x={1080} y={740} s={1.2} hud="#c08a5c" kjortel="#bfdbfe" krone="trone" />
                <Tekst x={1080} y={850} storrelse={40}>
                    Iset
                </Tekst>
            </Vis>
            <Vis synlig={beat === 2}>
                <Figur x={190} y={740} s={1.2} hud="#b91c1c" kjortel="#fecaca" hode="seth" />
                <Tekst x={190} y={850} storrelse={40} farge={FARGE.rod}>
                    Seth
                </Tekst>
            </Vis>
            {(beat === 2 || beat === 3) &&
                BITER.map((b, i) => {
                    const p = beat === 2 ? b.spredt : b.samlet;
                    return (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0, x: b.spredt.x, y: b.spredt.y }}
                            animate={{ opacity: 1, x: p.x, y: p.y }}
                            transition={{ duration: 1.2, delay: i * 0.08 }}
                        >
                            <rect
                                x={-32}
                                y={-26}
                                width={64}
                                height={52}
                                rx={12}
                                fill="#facc15"
                                stroke={GULL}
                                strokeWidth={4}
                            />
                            <text
                                x={0}
                                y={12}
                                textAnchor="middle"
                                fontSize={32}
                                fontWeight={900}
                                fill={FARGE.blekk}
                            >
                                {i + 1}
                            </text>
                        </motion.g>
                    );
                })}
            <Vis synlig={beat >= 4}>
                <Figur x={760} y={740} s={1.3} hud="#15803d" krone="hvit" svøpt />
                <Tekst x={760} y={850} storrelse={40}>
                    Osiris
                </Tekst>
                <circle cx={920} cy={600} r={90} fill="#fde68a" opacity={0.6} />
                <Figur x={920} y={740} s={0.7} hud="#a16207" kjortel="#fef3c7" hode="falk" />
                <Tekst x={920} y={430} storrelse={40} farge={GULL}>
                    Horus
                </Tekst>
            </Vis>
        </>
    );
}

function Siv({ x }: { x: number }) {
    return (
        <g>
            {Array.from({ length: 9 }, (_, i) => (
                <line
                    key={i}
                    x1={x + i * 22}
                    y1={820}
                    x2={x + i * 22 + ((i % 3) - 1) * 14}
                    y2={560 + (i % 4) * 30}
                    stroke="#4d7c0f"
                    strokeWidth={8}
                    strokeLinecap="round"
                />
            ))}
        </g>
    );
}

function Horus({ beat }: { beat: number }) {
    const felt = [
        {
            x: 80,
            farge: '#bbf7d0',
            tittel: 'Jorda:',
            navn: 'Horus, kongemakt',
            hud: '#a16207',
            hode: 'falk' as Hode,
            kjortel: '#fef3c7',
        },
        {
            x: 560,
            farge: '#c7d2fe',
            tittel: 'Dødsriket:',
            navn: 'Osiris',
            hud: '#15803d',
            hode: 'menneske' as Hode,
            kjortel: '#f8fafc',
        },
        {
            x: 1040,
            farge: '#fde68a',
            tittel: 'Ørkenen:',
            navn: 'Seth, jaget ut',
            hud: '#b91c1c',
            hode: 'seth' as Hode,
            kjortel: '#fecaca',
        },
    ];
    return (
        <>
            <Vis synlig={beat === 0}>
                <rect x={0} y={800} width={B} height={60} fill={FARGE.nil} opacity={0.8} />
                <Figur x={900} y={800} s={0.55} hud="#a16207" kjortel="#fef3c7" hode="falk" />
                {[620, 820, 1010].map((x) => (
                    <Siv key={x} x={x} />
                ))}
                <Figur x={300} y={800} s={1.2} hud="#b91c1c" kjortel="#fecaca" hode="seth" />
                <Tekst x={300} y={400} storrelse={40} farge={FARGE.rod}>
                    Seth leter
                </Tekst>
                <Tekst x={920} y={500} storrelse={40}>
                    Horus
                </Tekst>
            </Vis>
            <Vis synlig={beat === 1}>
                {Array.from({ length: 7 }, (_, i) => (
                    <g key={i}>
                        <circle cx={500 + i * 100} cy={200} r={26} fill="#facc15" />
                        <rect
                            x={478 + i * 100}
                            y={228}
                            width={44}
                            height={50}
                            rx={10}
                            fill="#fde68a"
                        />
                    </g>
                ))}
                <Tekst x={800} y={330} storrelse={36} farge={GULL}>
                    Gudenes råd
                </Tekst>
                <Figur x={500} y={800} s={1.2} hud="#b91c1c" kjortel="#fecaca" hode="seth" />
                <Figur x={1100} y={800} s={1.2} hud="#a16207" kjortel="#fef3c7" hode="falk" />
                <Tekst x={500} y={860} storrelse={40} farge={FARGE.rod}>
                    Seth
                </Tekst>
                <Tekst x={1100} y={860} storrelse={40}>
                    Horus
                </Tekst>
                <g transform="translate(800 560)">
                    <rect x={-50} y={-60} width={100} height={60} fill="#b91c1c" />
                    <path
                        d="M -28 -60 Q 0 -150 28 -60 Z"
                        fill="#f8fafc"
                        stroke="#94a3b8"
                        strokeWidth={3}
                    />
                </g>
                <Tekst x={800} y={640} storrelse={34}>
                    Egypt
                </Tekst>
            </Vis>
            {beat === 2 &&
                felt.map((f, i) => (
                    <motion.g
                        key={f.tittel}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.6, duration: 0.6 }}
                    >
                        <rect x={f.x} y={150} width={460} height={720} rx={30} fill={f.farge} />
                        <Figur
                            x={f.x + 230}
                            y={740}
                            s={1.1}
                            hud={f.hud}
                            kjortel={f.kjortel}
                            hode={f.hode}
                            krone={i === 1 ? 'hvit' : i === 0 ? 'dobbel' : undefined}
                        />
                        <text
                            x={f.x + 230}
                            y={225}
                            textAnchor="middle"
                            fontSize={44}
                            fontWeight={900}
                            fill={FARGE.blekk}
                        >
                            {f.tittel}
                        </text>
                        <text
                            x={f.x + 230}
                            y={820}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={800}
                            fill={FARGE.blekk}
                        >
                            {f.navn}
                        </text>
                    </motion.g>
                ))}
            <Vis synlig={beat === 3 || beat === 4}>
                <rect x={120} y={150} width={620} height={720} rx={30} fill="#fef3c7" />
                <rect x={860} y={150} width={620} height={720} rx={30} fill="#c7d2fe" />
                <text
                    x={430}
                    y={225}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={900}
                    fill={FARGE.blekk}
                >
                    Levende konge = Horus
                </text>
                <text
                    x={1170}
                    y={225}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={900}
                    fill={FARGE.blekk}
                >
                    Død = Osiris
                </text>
                <Figur x={430} y={760} s={1.2} hud="#9a6a40" kjortel="#fde68a" krone="dobbel" />
                <Figur
                    x={beat === 4 ? 1000 : 1170}
                    y={760}
                    s={1.2}
                    hud="#9a6a40"
                    kjortel="#f8fafc"
                    krone="hvit"
                    svøpt
                />
                <text
                    x={beat === 4 ? 1000 : 1170}
                    y={830}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill={FARGE.blekk}
                >
                    død konge
                </text>
            </Vis>
            <Vis synlig={beat === 4}>
                {[1210, 1330].map((x) => (
                    <g key={x}>
                        <Figur x={x} y={760} s={0.75} hud="#8a5a36" kjortel="#f8fafc" svøpt />
                    </g>
                ))}
                <text
                    x={1270}
                    y={830}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill={FARGE.blekk}
                >
                    vanlige døde
                </text>
            </Vis>
            <Vis synlig={beat >= 5}>
                <defs>
                    <linearGradient id="egypt-soloppgang" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0" stopColor="#fde68a" />
                        <stop offset="1" stopColor="#f59e0b" />
                    </linearGradient>
                </defs>
                <rect x={0} y={0} width={B} height={H} fill="url(#egypt-soloppgang)" />
                <circle cx={800} cy={760} r={220} fill="#fff7d6" />
                <rect x={0} y={760} width={B} height={140} fill="#a8844e" />
                <Tekst x={800} y={520} storrelse={84}>
                    Livet vinner over døden
                </Tekst>
            </Vis>
        </>
    );
}

export function EgyptOrden({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'maat';
    const tekster = OVERSKRIFT[modus];
    const bakgrunn = modus === 'isfet' && beat === 2 ? NATT : FARGE.bakgrunn;
    return (
        <Flate bakgrunn={bakgrunn}>
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                {modus === 'maat' && <Maat beat={beat} />}
                {modus === 'isfet' && <Isfet beat={beat} />}
                {modus === 'osiris' && <Osiris beat={beat} />}
                {modus === 'horus' && <Horus beat={beat} />}
            </svg>
            {modus === 'isfet' && (
                <Kort
                    synlig={beat === 0}
                    venstre={680}
                    topp={150}
                    bredde={270}
                    farge={FARGE.rod}
                    storrelse={26}
                >
                    Isfet: uorden, løgn og urett
                </Kort>
            )}
            {modus === 'maat' && (
                <Kort
                    synlig={beat >= 4}
                    venstre={330}
                    topp={150}
                    bredde={300}
                    farge={GULL}
                    storrelse={22}
                >
                    Fjæren: symbolet for balanse og rettferdighet
                </Kort>
            )}
            <Overskrift tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </Flate>
    );
}
