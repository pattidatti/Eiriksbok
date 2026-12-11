import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Tallene fra SSB i 2D. Tre moduser:
 * - bunn: fem like store inntektsgrupper. Barna fra den fattigste gruppen: 13 prosent nådde
 *   toppen, mot 20 prosent hvis bakgrunnen ikke betydde noe.
 * - topp: barna fra den rikeste gruppen. Nesten en tredjedel ble på toppen, 13 prosent falt
 *   helt ned.
 * - utdanning: inntekt går lite i arv, utdanning mer (paradokset). 75 mot 30 prosent.
 */

type Modus = 'bunn' | 'topp' | 'utdanning';

const B = 1600;
const H = 900;
const BLEKK = '#0f172a';
const GRA = '#64748b';
const ROD = '#dc2626';
const GRONN = '#0d9488';
const GULL = '#ca8a04';
const BAND_FARGE = ['#cbd5e1', '#c7d2fe', '#bfdbfe', '#bbf7d0', '#fde68a'];

const BAND_X = 90;
const BAND_B = 470;
const BAND_H = 118;
const bandY = (i: number) => 800 - (i + 1) * 128;
const bandMidt = (i: number) => bandY(i) + BAND_H / 2;

const fram = { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.6 } };

function Tittel({ tekst }: { tekst: string }) {
    return (
        <motion.text
            key={tekst}
            x={B / 2}
            y={78}
            textAnchor="middle"
            fontSize={50}
            fontWeight={900}
            fill={BLEKK}
            {...fram}
        >
            {tekst}
        </motion.text>
    );
}

function Bandene({ beat, modus }: { beat: number; modus: Modus }) {
    const dempet = modus === 'bunn' && beat === 0;
    const tekst = (i: number) =>
        i === 4 ? 'De 20 % som tjente mest' : i === 0 ? 'De 20 % som tjente minst' : '20 %';
    const fremhevet = (i: number) => (modus === 'bunn' ? i === 0 : i === 4);
    return (
        <g opacity={dempet ? 0.25 : 1}>
            {[0, 1, 2, 3, 4].map((i) => (
                <g key={i}>
                    <rect
                        x={BAND_X}
                        y={bandY(i)}
                        width={BAND_B}
                        height={BAND_H}
                        rx={16}
                        fill={BAND_FARGE[i]}
                        stroke={fremhevet(i) && beat >= 1 ? BLEKK : '#ffffff'}
                        strokeWidth={fremhevet(i) && beat >= 1 ? 6 : 3}
                    />
                    <text
                        x={BAND_X + BAND_B / 2}
                        y={bandMidt(i) + 13}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={800}
                        fill={BLEKK}
                    >
                        {tekst(i)}
                    </text>
                </g>
            ))}
        </g>
    );
}

/** Bue fra ett bånd til et annet, på høyre side av bandene. */
function Bue({
    fra,
    til,
    farge,
    stiplet = false,
}: {
    fra: number;
    til: number;
    farge: string;
    stiplet?: boolean;
}) {
    const x = BAND_X + BAND_B;
    const y1 = bandMidt(fra);
    const y2 = bandMidt(til);
    const ut = 90 + Math.abs(fra - til) * 14;
    const d =
        fra === til
            ? `M ${x} ${y1 - 30} C ${x + 110} ${y1 - 90}, ${x + 110} ${y1 + 90}, ${x + 12} ${y1 + 30}`
            : `M ${x} ${y1} C ${x + ut} ${y1}, ${x + ut} ${y2}, ${x + 12} ${y2}`;
    return (
        <motion.path
            key={`${fra}-${til}-${stiplet}`}
            d={d}
            fill="none"
            stroke={farge}
            strokeWidth={8}
            strokeDasharray={stiplet ? '18 14' : undefined}
            markerEnd={`url(#mob-pil-${farge.slice(1)})`}
            {...fram}
        />
    );
}

const SKALA = 22; // px per prosent i stolpene
const STOLPE_X = 830;

function Stolpe({
    y,
    prosent,
    tekst,
    verdi,
    farge,
    stiplet = false,
    inni = false,
}: {
    inni?: boolean;
    y: number;
    prosent: number;
    tekst: string;
    verdi: string;
    farge: string;
    stiplet?: boolean;
}) {
    return (
        <motion.g {...fram}>
            <text x={STOLPE_X} y={y} fontSize={34} fontWeight={700} fill={BLEKK}>
                {tekst}
            </text>
            <motion.rect
                x={STOLPE_X}
                y={y + 22}
                height={80}
                rx={12}
                fill={stiplet ? '#ffffff' : farge}
                stroke={farge}
                strokeWidth={5}
                strokeDasharray={stiplet ? '16 10' : undefined}
                initial={{ width: 0 }}
                animate={{ width: prosent * SKALA }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
            />
            <text
                x={inni ? STOLPE_X + prosent * SKALA - 24 : STOLPE_X + prosent * SKALA + 24}
                y={inni ? y + 75 : y + 78}
                textAnchor={inni ? 'end' : 'start'}
                fontSize={inni ? 40 : 52}
                fontWeight={900}
                fill={inni ? '#ffffff' : farge}
            >
                {verdi}
            </text>
        </motion.g>
    );
}

function Tidslinje() {
    return (
        <motion.g {...fram}>
            <line x1={800} y1={470} x2={1440} y2={470} stroke={GRA} strokeWidth={8} />
            {[
                { x: 820, ar: '1986', tekst: 'Barna er små', r: 34 },
                { x: 1420, ar: '2017', tekst: 'Barna er voksne', r: 52 },
            ].map((p) => (
                <g key={p.ar}>
                    <circle cx={p.x} cy={470} r={18} fill={GRONN} />
                    <text
                        x={p.x}
                        y={410}
                        textAnchor="middle"
                        fontSize={56}
                        fontWeight={900}
                        fill={BLEKK}
                    >
                        {p.ar}
                    </text>
                    <text
                        x={p.x}
                        y={545}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={700}
                        fill={GRA}
                    >
                        {p.tekst}
                    </text>
                </g>
            ))}
            <text x={1120} y={640} textAnchor="middle" fontSize={34} fontWeight={700} fill={GRONN}>
                SSB fulgte de samme barna
            </text>
        </motion.g>
    );
}

function Bunn({ beat }: { beat: number }) {
    return (
        <>
            <Tittel
                tekst={
                    beat === 0
                        ? 'SSB fulgte barn fra de var små'
                        : beat === 1
                          ? 'Fem like store grupper etter inntekt'
                          : 'Barn fra den fattigste gruppen: hvor mange nådde toppen?'
                }
            />
            <Bandene beat={beat} modus="bunn" />
            {beat === 0 && <Tidslinje />}
            {beat === 2 && <Bue fra={0} til={4} farge={GRA} stiplet />}
            {beat >= 3 && <Bue fra={0} til={4} farge={ROD} />}
            {beat >= 2 && (
                <Stolpe
                    y={330}
                    prosent={20}
                    tekst="Hvis bakgrunnen ikke betydde noe"
                    verdi="20 %"
                    farge={GRA}
                    stiplet
                />
            )}
            {beat >= 3 && (
                <Stolpe y={540} prosent={13} tekst="Slik ble det" verdi="13 %" farge={ROD} />
            )}
        </>
    );
}

function Topp({ beat }: { beat: number }) {
    return (
        <>
            <Tittel tekst="Barn fra den rikeste gruppen: hvor havnet de?" />
            <Bandene beat={Math.max(1, beat)} modus="topp" />
            {beat === 0 && (
                <motion.text
                    x={1120}
                    y={480}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={800}
                    fill={GULL}
                    {...fram}
                >
                    De 20 % rikeste, som barn
                </motion.text>
            )}
            {beat >= 1 && <Bue fra={4} til={4} farge={GULL} />}
            {beat >= 2 && <Bue fra={4} til={0} farge={ROD} />}
            {beat >= 1 && (
                <Stolpe
                    y={250}
                    prosent={31}
                    tekst="Ble selv på toppen"
                    verdi="nesten en tredjedel"
                    farge={GULL}
                    inni
                />
            )}
            {beat >= 2 && (
                <Stolpe
                    y={520}
                    prosent={13}
                    tekst="Falt helt ned til bunnen"
                    verdi="13 %"
                    farge={ROD}
                />
            )}
        </>
    );
}

function Kort({
    x,
    tittel,
    linjer,
    farge,
    beat,
}: {
    x: number;
    tittel: string;
    linjer: string[];
    farge: string;
    beat: number;
}) {
    return (
        <g>
            <rect
                x={x}
                y={150}
                width={640}
                height={470}
                rx={28}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={7}
            />
            <text
                x={x + 320}
                y={260}
                textAnchor="middle"
                fontSize={60}
                fontWeight={900}
                fill={farge}
            >
                {tittel}
            </text>
            {beat >= 1 &&
                linjer.map((l, i) => (
                    <motion.text
                        key={l}
                        x={x + 320}
                        y={350 + i * 66}
                        textAnchor="middle"
                        fontSize={i === linjer.length - 1 ? 46 : 36}
                        fontWeight={i === linjer.length - 1 ? 900 : 700}
                        fill={i === linjer.length - 1 ? farge : BLEKK}
                        {...fram}
                        transition={{ duration: 0.6, delay: 0.2 + i * 0.4 }}
                    >
                        {l}
                    </motion.text>
                ))}
        </g>
    );
}

function Utdanning({ beat }: { beat: number }) {
    if (beat <= 2) {
        return (
            <>
                <Tittel tekst={beat === 0 ? 'Hva går i arv i Norge?' : 'Salvanes om Norge'} />
                <Kort
                    x={110}
                    tittel="Inntekt"
                    linjer={['Foreldrenes inntekt', '→ hva barna tjener:', 'betyr lite']}
                    farge={GRONN}
                    beat={beat}
                />
                <Kort
                    x={850}
                    tittel="Utdanning"
                    linjer={[
                        'Foreldrenes utdanning',
                        '→ barnas utdanning:',
                        'nesten like mye',
                        'som i USA',
                    ]}
                    farge={ROD}
                    beat={beat}
                />
                {beat === 2 && (
                    <motion.g
                        initial={{ opacity: 0, scale: 1.2 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        style={{ transformOrigin: '800px 730px' }}
                    >
                        <rect x={330} y={660} width={940} height={150} rx={24} fill={BLEKK} />
                        <text
                            x={800}
                            y={725}
                            textAnchor="middle"
                            fontSize={54}
                            fontWeight={900}
                            fill="#fde68a"
                        >
                            Et paradoks
                        </text>
                        <text
                            x={800}
                            y={782}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={700}
                            fill="#ffffff"
                        >
                            noe som virker selvmotsigende
                        </text>
                    </motion.g>
                )}
            </>
        );
    }
    const RAMME = 9; // px per prosent
    const rader = [
        {
            tekst: 'Den som tjente mest hadde utdanning fra universitet eller høyskole',
            p: 75,
            farge: GRONN,
            fra: 3,
        },
        { tekst: 'Foreldrene hadde lite utdanning', p: 30, farge: ROD, fra: 4 },
    ];
    return (
        <>
            <Tittel tekst="SSB: barn som selv fikk høy utdanning" />
            {rader
                .filter((r) => r.fra <= beat)
                .map((r, i) => (
                    <motion.g key={r.tekst} {...fram}>
                        <text x={160} y={250 + i * 290} fontSize={36} fontWeight={700} fill={BLEKK}>
                            {r.tekst}
                        </text>
                        <rect
                            x={160}
                            y={280 + i * 290}
                            width={100 * RAMME}
                            height={100}
                            rx={14}
                            fill="#f1f5f9"
                            stroke="#cbd5e1"
                            strokeWidth={3}
                        />
                        <motion.rect
                            x={160}
                            y={280 + i * 290}
                            height={100}
                            rx={14}
                            fill={r.farge}
                            initial={{ width: 0 }}
                            animate={{ width: r.p * RAMME }}
                            transition={{ duration: 1.1, ease: 'easeOut' }}
                        />
                        <text
                            x={1100}
                            y={352 + i * 290}
                            fontSize={64}
                            fontWeight={900}
                            fill={r.farge}
                        >
                            {r.p} %
                        </text>
                        <text x={1290} y={350 + i * 290} fontSize={30} fontWeight={700} fill={GRA}>
                            av barna
                        </text>
                    </motion.g>
                ))}
            <text x={160} y={830} fontSize={28} fontWeight={600} fill={GRA}>
                Hele den grå rammen er alle barna (100 %)
            </text>
        </>
    );
}

export function MobilitetFemdeler({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'bunn';
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    {[GRA, ROD, GULL].map((f) => (
                        <marker
                            key={f}
                            id={`mob-pil-${f.slice(1)}`}
                            viewBox="0 0 10 10"
                            refX={6}
                            refY={5}
                            markerWidth={4}
                            markerHeight={4}
                            orient="auto"
                        >
                            <path d="M 0 0 L 10 5 L 0 10 z" fill={f} />
                        </marker>
                    ))}
                </defs>
                {modus === 'bunn' && <Bunn beat={beat} />}
                {modus === 'topp' && <Topp beat={beat} />}
                {modus === 'utdanning' && <Utdanning beat={beat} />}
            </svg>
        </div>
    );
}
