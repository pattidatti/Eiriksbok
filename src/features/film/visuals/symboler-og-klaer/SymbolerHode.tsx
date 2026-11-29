import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Klær på hodet, tegnet som et snitt i SVG.
 *
 * «kipa»: en mann med kipa, når den brukes, Tanakh uten bud, diskusjonen gjennom hundreår, og
 * tre ulike kipaer.
 * «hijab»: ordet som betyr å skjule, et forheng som skiller, plagget, ulike meninger og et valg.
 * «turban»: khalsa, de fem kjennetegnene, turbanen som blir gjennomsiktig over håret, saksa
 * som ikke skal brukes, fargene og barnets patka.
 */

type Modus = 'kipa' | 'hijab' | 'turban';
type Plagg = 'kipa' | 'hijab' | 'turban' | 'patka' | 'ingen';

const B = 1600;
const H = 900;

function Vis({
    vis,
    children,
    forsinkelse = 0,
}: {
    vis: boolean;
    children: ReactNode;
    forsinkelse?: number;
}) {
    if (!vis) return null;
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

/** Et hode med skuldre, sentrert i hodet. */
function Figur({
    x,
    y,
    k = 1,
    plagg,
    farge = '#1d4ed8',
    hud = '#c68e5d',
    skjegg = false,
    gjennom = false,
    klaer = '#475569',
}: {
    x: number;
    y: number;
    k?: number;
    plagg: Plagg;
    farge?: string;
    hud?: string;
    skjegg?: boolean;
    gjennom?: boolean;
    klaer?: string;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${k})`}>
            {/* Skuldre og hals */}
            <path d="M -230 360 Q -220 175 -80 150 L 80 150 Q 220 175 230 360 Z" fill={klaer} />
            {plagg === 'hijab' && (
                <path
                    d="M -150 330 Q -160 40 -118 -60 Q -70 -150 0 -150 Q 70 -150 118 -60 Q 160 40 150 330 Z"
                    fill={farge}
                />
            )}
            <rect x={-34} y={70} width={68} height={95} fill={hud} />
            {/* Det uklipte håret, samlet i en knute på toppen */}
            {(plagg === 'turban' || plagg === 'patka') && (
                <g>
                    <circle cx={0} cy={-122} r={plagg === 'patka' ? 34 : 48} fill="#1c1917" />
                    <path d="M -80 -40 Q -78 -110 0 -112 Q 78 -110 80 -40 Z" fill="#1c1917" />
                </g>
            )}
            {plagg !== 'hijab' && plagg !== 'turban' && plagg !== 'patka' && (
                <path
                    d="M -82 -30 Q -86 -112 0 -112 Q 86 -112 82 -30 Q 60 -70 0 -76 Q -60 -70 -82 -30 Z"
                    fill="#3f2a1d"
                />
            )}
            <ellipse
                cx={0}
                cy={0}
                rx={plagg === 'hijab' ? 70 : 80}
                ry={plagg === 'hijab' ? 88 : 98}
                fill={hud}
            />
            <circle cx={-28} cy={-8} r={7} fill="#1c1917" />
            <circle cx={28} cy={-8} r={7} fill="#1c1917" />
            <path
                d="M -22 42 Q 0 56 22 42"
                stroke="#7c2d12"
                strokeWidth={5}
                fill="none"
                strokeLinecap="round"
            />
            {skjegg && (
                <path
                    d="M -78 10 Q -70 140 0 150 Q 70 140 78 10 Q 60 70 0 74 Q -60 70 -78 10 Z"
                    fill="#1c1917"
                />
            )}
            {plagg === 'kipa' && (
                <path
                    d="M -62 -78 Q -58 -126 0 -128 Q 58 -126 62 -78 Q 0 -92 -62 -78 Z"
                    fill={farge}
                    stroke="#0f172a"
                    strokeWidth={3}
                />
            )}
            {plagg === 'turban' && (
                <motion.g animate={{ opacity: gjennom ? 0.28 : 1 }} transition={{ duration: 0.8 }}>
                    <path
                        d="M -96 -20 Q -112 -150 -40 -190 Q 0 -206 40 -190 Q 112 -150 96 -20 Q 50 -62 0 -40 Q -50 -62 -96 -20 Z"
                        fill={farge}
                    />
                    <path
                        d="M -90 -60 Q -20 -110 60 -176"
                        stroke="#00000033"
                        strokeWidth={8}
                        fill="none"
                    />
                    <path
                        d="M -80 -100 Q 0 -140 50 -190"
                        stroke="#00000033"
                        strokeWidth={8}
                        fill="none"
                    />
                    <path
                        d="M 90 -60 Q 20 -110 -30 -186"
                        stroke="#ffffff33"
                        strokeWidth={8}
                        fill="none"
                    />
                </motion.g>
            )}
            {plagg === 'patka' && (
                <g>
                    <path
                        d="M -88 -24 Q -96 -150 0 -164 Q 96 -150 88 -24 Q 40 -58 0 -50 Q -40 -58 -88 -24 Z"
                        fill={farge}
                    />
                    <circle
                        cx={0}
                        cy={-150}
                        r={30}
                        fill={farge}
                        stroke="#00000033"
                        strokeWidth={5}
                    />
                </g>
            )}
        </g>
    );
}

/** Et kort med tekst. Bredden regnes ut fra teksten (guiden §3c punkt 29). */
function Kort({
    x,
    y,
    tekst,
    str = 40,
    farge = '#0f172a',
    kant = '#cbd5e1',
    nummer,
    dempet = false,
}: {
    x: number;
    y: number;
    tekst: string;
    str?: number;
    farge?: string;
    kant?: string;
    nummer?: number;
    dempet?: boolean;
}) {
    const bredde = tekst.length * str * 0.56 + 60 + (nummer ? 80 : 0);
    return (
        <motion.g animate={{ opacity: dempet ? 0.35 : 1 }} transition={{ duration: 0.5 }}>
            <rect
                x={x}
                y={y}
                width={bredde}
                height={str * 2}
                rx={18}
                fill="#ffffff"
                stroke={kant}
                strokeWidth={5}
            />
            {nummer !== undefined && (
                <>
                    <circle cx={x + 50} cy={y + str} r={str * 0.7} fill={kant} />
                    <text
                        x={x + 50}
                        y={y + str * 1.35}
                        textAnchor="middle"
                        fontSize={str}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        {nummer}
                    </text>
                </>
            )}
            <text
                x={x + 30 + (nummer ? 80 : 0)}
                y={y + str * 1.35}
                fontSize={str}
                fontWeight={800}
                fill={farge}
            >
                {tekst}
            </text>
        </motion.g>
    );
}

function Kryss({ x, y, s = 40 }: { x: number; y: number; s?: number }) {
    return (
        <path
            d={`M ${x - s} ${y - s} L ${x + s} ${y + s} M ${x + s} ${y - s} L ${x - s} ${y + s}`}
            stroke="#dc2626"
            strokeWidth={s * 0.35}
            strokeLinecap="round"
        />
    );
}

function Boble({
    x,
    y,
    rx,
    ry,
    farge,
}: {
    x: number;
    y: number;
    rx: number;
    ry: number;
    farge: string;
}) {
    return (
        <g>
            <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={farge} stroke="#ffffff" strokeWidth={6} />
            <path
                d={`M ${x - rx * 0.4} ${y + ry * 0.8} L ${x - rx * 0.7} ${y + ry * 1.5} L ${x - rx * 0.05} ${y + ry * 0.9} Z`}
                fill={farge}
            />
        </g>
    );
}

/* ------------------------------------ KIPA ------------------------------------ */

function Kipa({ beat }: { beat: number }) {
    return (
        <g>
            <Vis vis={beat <= 3}>
                <Figur x={430} y={470} plagg="kipa" farge="#1e3a8a" />
                <line x1={500} y1={360} x2={640} y2={290} stroke={FARGE.jodisk} strokeWidth={5} />
                <text x={650} y={290} fontSize={48} fontWeight={900} fill={FARGE.jodisk}>
                    Kipa
                </text>
            </Vis>
            <Vis vis={beat === 1}>
                <Kort x={830} y={360} tekst="Når de ber" kant={FARGE.jodisk} nummer={1} />
                <Kort
                    x={830}
                    y={480}
                    tekst="Når de leser hellige tekster"
                    kant={FARGE.jodisk}
                    nummer={2}
                />
                <Kort x={830} y={600} tekst="Når de spiser" kant={FARGE.jodisk} nummer={3} />
            </Vis>
            <Vis vis={beat === 2}>
                {/* Tanakh som en rull */}
                <g transform="translate(1060 470)">
                    <rect
                        x={-170}
                        y={-120}
                        width={340}
                        height={240}
                        fill="#fef3c7"
                        stroke="#a16207"
                        strokeWidth={5}
                    />
                    <rect x={-200} y={-150} width={40} height={300} rx={18} fill="#92400e" />
                    <rect x={160} y={-150} width={40} height={300} rx={18} fill="#92400e" />
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <line
                            key={i}
                            x1={-130}
                            y1={-80 + i * 32}
                            x2={130}
                            y2={-80 + i * 32}
                            stroke="#a8a29e"
                            strokeWidth={8}
                            strokeLinecap="round"
                        />
                    ))}
                </g>
                <Kryss x={1360} y={330} s={46} />
                <text
                    x={1060}
                    y={700}
                    textAnchor="middle"
                    fontSize={46}
                    fontWeight={900}
                    fill="#0f172a"
                >
                    Tanakh: ikke noe bud om kipa
                </text>
            </Vis>
            <Vis vis={beat === 3}>
                {[
                    [870, 300, '#bfdbfe'],
                    [1120, 260, '#ddd6fe'],
                    [1360, 330, '#bfdbfe'],
                    [960, 470, '#ddd6fe'],
                    [1240, 460, '#bfdbfe'],
                ].map(([bx, by, f], i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 * i }}
                    >
                        <Boble
                            x={bx as number}
                            y={by as number}
                            rx={95}
                            ry={60}
                            farge={f as string}
                        />
                    </motion.g>
                ))}
                <text
                    x={1110}
                    y={680}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill="#0f172a"
                >
                    Flere hundre år med diskusjon
                </text>
                <text
                    x={1110}
                    y={740}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={700}
                    fill="#475569"
                >
                    blant rabbinerne, de jødiske lærde
                </text>
            </Vis>
            <Vis vis={beat >= 4}>
                <Figur
                    x={330}
                    y={430}
                    k={0.78}
                    plagg="kipa"
                    farge="#0f172a"
                    hud="#e0ac7e"
                    klaer="#1f2937"
                />
                <Figur
                    x={800}
                    y={430}
                    k={0.78}
                    plagg="kipa"
                    farge="#16a34a"
                    hud="#c68e5d"
                    klaer="#64748b"
                />
                <Figur
                    x={1270}
                    y={430}
                    k={0.78}
                    plagg="kipa"
                    farge="#f8fafc"
                    hud="#a16e4b"
                    klaer="#334155"
                />
                <text
                    x={800}
                    y={800}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill={FARGE.jodisk}
                >
                    Ulike retninger, ulik bruk
                </text>
            </Vis>
        </g>
    );
}

/* ------------------------------------ HIJAB ----------------------------------- */

function Hijab({ beat }: { beat: number }) {
    return (
        <g>
            <Vis vis={beat === 0}>
                <text
                    x={B / 2}
                    y={440}
                    textAnchor="middle"
                    fontSize={170}
                    fontWeight={900}
                    fill={FARGE.islam}
                >
                    hijab
                </text>
                <path
                    d="M 800 490 L 800 570 M 770 545 L 800 575 L 830 545"
                    stroke="#64748b"
                    strokeWidth={10}
                    fill="none"
                    strokeLinecap="round"
                />
                <text
                    x={B / 2}
                    y={690}
                    textAnchor="middle"
                    fontSize={84}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    «å skjule»
                </text>
            </Vis>
            <Vis vis={beat === 1}>
                {/* Et rom, delt av et forheng */}
                <rect
                    x={300}
                    y={230}
                    width={1000}
                    height={500}
                    rx={10}
                    fill="#f8fafc"
                    stroke="#94a3b8"
                    strokeWidth={6}
                />
                <line x1={300} y1={250} x2={1300} y2={250} stroke="#64748b" strokeWidth={8} />
                <motion.path
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 1 }}
                    style={{ originY: 0 }}
                    d="M 760 250 Q 775 480 760 730 L 840 730 Q 825 480 840 250 Z"
                    fill={FARGE.islam}
                />
                <text
                    x={530}
                    y={500}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={800}
                    fill="#475569"
                >
                    Noe
                </text>
                <text
                    x={1070}
                    y={500}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={800}
                    fill="#475569"
                >
                    noe annet
                </text>
                <text
                    x={B / 2}
                    y={820}
                    textAnchor="middle"
                    fontSize={46}
                    fontWeight={900}
                    fill="#0f172a"
                >
                    I Koranen: mest om å skille, ikke om et plagg
                </text>
            </Vis>
            <Vis vis={beat === 2 || beat === 3}>
                <Figur
                    x={500}
                    y={470}
                    plagg="hijab"
                    farge="#0f766e"
                    hud="#c68e5d"
                    klaer="#0f766e"
                />
            </Vis>
            <Vis vis={beat === 2}>
                <text x={850} y={420} fontSize={40} fontWeight={800} fill="#475569">
                    Rundt 1970-tallet:
                </text>
                <Kort
                    x={830}
                    y={460}
                    tekst="Ordet betyr et hodeplagg"
                    str={42}
                    kant={FARGE.islam}
                />
            </Vis>
            <Vis vis={beat === 3}>
                <Boble x={820} y={260} rx={90} ry={60} farge="#fde68a" />
                <Boble x={1050} y={330} rx={120} ry={78} farge="#a7f3d0" />
                <Boble x={1300} y={250} rx={80} ry={54} farge="#c7d2fe" />
                <Kort
                    x={760}
                    y={560}
                    tekst="Svært ulike meninger om plagget"
                    str={42}
                    kant={FARGE.islam}
                />
            </Vis>
            <Vis vis={beat >= 4}>
                <Figur
                    x={380}
                    y={430}
                    k={0.72}
                    plagg="hijab"
                    farge="#0f766e"
                    hud="#c68e5d"
                    klaer="#0f766e"
                />
                <Figur x={780} y={430} k={0.72} plagg="ingen" hud="#c68e5d" klaer="#0f766e" />
                <text x={960} y={400} fontSize={40} fontWeight={800} fill="#475569">
                    Noen muslimske lærde:
                </text>
                <Kort
                    x={940}
                    y={440}
                    tekst="Kvinner må få velge selv"
                    str={42}
                    kant={FARGE.islam}
                />
            </Vis>
        </g>
    );
}

/* ----------------------------------- TURBAN ----------------------------------- */

const KJENNETEGN = ['Uklipt hår og skjegg', 'Kam', 'Armring av stål', 'Sverd', 'Kortbukse'];

function Turban({ beat }: { beat: number }) {
    return (
        <g>
            <Figur
                x={beat >= 5 ? 360 : 430}
                y={480}
                plagg="turban"
                farge={FARGE.sikh}
                skjegg
                gjennom={beat === 2}
                klaer="#e2e8f0"
            />
            <Vis vis={beat === 0}>
                {/* Et sverd som merke for krigerfellesskapet */}
                <g transform="translate(1100 470) rotate(-30)">
                    <rect x={-12} y={-260} width={24} height={330} rx={8} fill="#94a3b8" />
                    <rect x={-80} y={60} width={160} height={24} rx={8} fill="#92400e" />
                    <rect x={-14} y={84} width={28} height={90} rx={8} fill="#78350f" />
                </g>
                <text
                    x={1100}
                    y={800}
                    textAnchor="middle"
                    fontSize={56}
                    fontWeight={900}
                    fill={FARGE.sikh}
                >
                    khalsa
                </text>
            </Vis>
            <Vis vis={beat === 1 || beat === 2}>
                {KJENNETEGN.map((t, i) => (
                    <motion.g
                        key={t}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: beat === 1 ? 0.3 + i * 0.4 : 0 }}
                    >
                        <Kort
                            x={860}
                            y={200 + i * 125}
                            tekst={t}
                            kant={FARGE.sikh}
                            nummer={i + 1}
                            dempet={beat === 2 && i > 0}
                        />
                    </motion.g>
                ))}
            </Vis>
            <Vis vis={beat === 2}>
                <line x1={480} y1={330} x2={620} y2={230} stroke={FARGE.sikh} strokeWidth={5} />
                <text x={420} y={195} fontSize={40} fontWeight={900} fill="#0f172a">
                    Under: det uklipte håret
                </text>
            </Vis>
            <Vis vis={beat === 3}>
                {/* Saksa som ikke skal brukes */}
                <g transform="translate(1000 400) rotate(-20)">
                    <circle cx={-70} cy={60} r={36} fill="none" stroke="#475569" strokeWidth={14} />
                    <circle
                        cx={-70}
                        cy={-60}
                        r={36}
                        fill="none"
                        stroke="#475569"
                        strokeWidth={14}
                    />
                    <path
                        d="M -40 40 L 160 -30 M -40 -40 L 160 30"
                        stroke="#64748b"
                        strokeWidth={16}
                        strokeLinecap="round"
                    />
                </g>
                <Kryss x={1240} y={300} s={50} />
                <Kort
                    x={800}
                    y={600}
                    tekst="Galt å klippe hår Gud har gitt"
                    str={40}
                    kant={FARGE.sikh}
                />
                <Kort x={800} y={720} tekst="Håret er noe privat" str={40} kant={FARGE.sikh} />
            </Vis>
            <Vis vis={beat === 4}>
                {['#1d4ed8', '#f8fafc', '#facc15'].map((f, i) => (
                    <motion.g
                        key={f}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.4 }}
                    >
                        <Figur
                            x={900 + i * 270}
                            y={430}
                            k={0.55}
                            plagg="turban"
                            farge={f}
                            skjegg
                            klaer="#cbd5e1"
                        />
                    </motion.g>
                ))}
                <Kort
                    x={780}
                    y={680}
                    tekst="Fargen: gruppe eller politisk syn"
                    str={40}
                    kant={FARGE.sikh}
                />
            </Vis>
            <Vis vis={beat >= 5}>
                <Figur x={720} y={560} k={0.62} plagg="patka" farge="#2563eb" klaer="#cbd5e1" />
                <text
                    x={720}
                    y={820}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill="#2563eb"
                >
                    Barn: patka
                </text>
                <Kort
                    x={900}
                    y={360}
                    tekst="Menn med uklipt hår: turban"
                    str={40}
                    kant={FARGE.sikh}
                />
                <Kort x={900} y={500} tekst="Kvinner: sjelden" str={40} kant={FARGE.sikh} />
            </Vis>
        </g>
    );
}

const TEKST: Record<Modus, string[]> = {
    kipa: [
        'Kipa: den lille runde luen',
        'Mange jødiske gutter og menn',
        'Står ikke som bud',
        'En skikk som vokste fram',
        'Ulike retninger i jødedommen',
    ],
    hijab: [
        'Hijab: fra et arabisk ord',
        'Koranen',
        'Ordet får en ny betydning',
        'Muslimske kvinner',
        'Muslimske lærde',
    ],
    turban: [
        'Khalsa: sikhenes krigerfellesskap',
        'Fem kjennetegn',
        'Turbanen er ikke pynt',
        'Håret skal ikke klippes',
        'Fargen på turbanen',
        'Barn og kvinner',
    ],
};

export function SymbolerHode({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'kipa';
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    const bakgrunn = modus === 'kipa' ? '#e0e7ff' : modus === 'hijab' ? '#dcfce7' : '#ffedd5';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: bakgrunn }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'kipa' && <Kipa beat={beat} />}
                {modus === 'hijab' && <Hijab beat={beat} />}
                {modus === 'turban' && <Turban beat={beat} />}
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
