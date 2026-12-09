import type { CSSProperties, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { FARGE } from './felles';

/**
 * Oversiktene i sakramentfilmen, tegnet på flaten på 1000x562.
 * «sju»: sju kort, så blir to igjen hos protestantene, med de to grunnene deres.
 * «skille»: Gud gjør noe med mennesket (pil ned) mot mennesket viser troen (pil ut).
 * «tid»: dåpen gjennom tidene, en brutt tidslinje (ikke målestokk).
 * «alder»: hvem som fikk gå til nattverd i Den norske kirke, før, 1969, 1993 og i dag.
 */

type Modus = 'sju' | 'skille' | 'tid' | 'alder';

const LAPP: Record<Modus, string[]> = {
    sju: [
        'Hvor mange sakramenter?',
        'Katolsk og ortodoks: sju',
        'Katolsk og ortodoks: sju',
        'Protestantiske kirker: to',
        'Protestantiske kirker: to',
    ],
    skille: [
        'Dypere enn brødet',
        'Virker sakramentet alltid?',
        'Virker sakramentet alltid?',
        'Eller er det et tegn?',
        'Selve skillelinjen',
    ],
    tid: [
        'Dåpen gjennom tidene',
        'Dåpen gjennom tidene',
        'Dåpen gjennom tidene',
        'Dåpen gjennom tidene',
        'Dåpen gjennom tidene',
        'Dåpen gjennom tidene',
    ],
    alder: [
        'Hvem kan gå til nattverd?',
        'Hvem kan gå til nattverd?',
        'Hvem kan gå til nattverd?',
        'Hvem kan gå til nattverd?',
    ],
};

function Inn({
    children,
    stil,
    forsinkelse = 0.2,
}: {
    children: ReactNode;
    stil: CSSProperties;
    forsinkelse?: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
            className="absolute"
            style={stil}
        >
            {children}
        </motion.div>
    );
}

/* ---------------- Sju eller to ---------------- */

const SJU = [
    { navn: 'Dåp', forkl: '', beholdt: true },
    { navn: 'Ferming', forkl: 'det mange kaller konfirmasjon', beholdt: false },
    { navn: 'Nattverd', forkl: '', beholdt: true },
    { navn: 'Bot', forkl: 'be om tilgivelse', beholdt: false },
    { navn: 'Syke­salving', forkl: '', beholdt: false },
    { navn: 'Ordinasjon', forkl: 'bli vigslet til prest', beholdt: false },
    { navn: 'Ekteskap', forkl: '', beholdt: false },
];

function Sju({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <Inn stil={{ left: 0, top: 150, width: 1000, textAlign: 'center' }}>
                <div
                    style={{ fontSize: 150, fontWeight: 900, color: FARGE.katolsk, lineHeight: 1 }}
                >
                    ?
                </div>
                <div style={{ fontSize: 30, fontWeight: 900, color: FARGE.tekst, marginTop: 10 }}>
                    Her skiller kirkene lag
                </div>
            </Inn>
        );
    }
    const to = beat >= 3;
    return (
        <>
            {SJU.map((s, i) => (
                <motion.div
                    key={s.navn}
                    className="absolute rounded-2xl shadow-lg text-center"
                    style={{
                        left: 22 + i * 138,
                        width: 128,
                        top: 110,
                        height: 170,
                        padding: '14px 8px',
                        background: to && s.beholdt ? '#fef3c7' : '#ffffff',
                        border: `3px solid ${to && s.beholdt ? FARGE.gull : '#e2e8f0'}`,
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{
                        opacity: to && !s.beholdt ? 0.2 : 1,
                        y: to && s.beholdt ? -6 : 0,
                    }}
                    transition={{ duration: 0.5, delay: beat === 1 ? i * 0.15 : 0 }}
                >
                    <div
                        style={{
                            fontSize: 21,
                            fontWeight: 900,
                            color: FARGE.tekst,
                            hyphens: 'manual',
                            lineHeight: 1.1,
                        }}
                    >
                        {s.navn}
                    </div>
                    {beat === 2 && s.forkl && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            style={{
                                fontSize: 18,
                                fontWeight: 700,
                                color: FARGE.dempet,
                                marginTop: 10,
                                lineHeight: 1.2,
                            }}
                        >
                            {s.forkl}
                        </motion.div>
                    )}
                </motion.div>
            ))}
            {beat < 3 && (
                <Inn key="kat" stil={{ left: 0, top: 320, width: 1000, textAlign: 'center' }}>
                    <div style={{ fontSize: 28, fontWeight: 900, color: FARGE.katolsk }}>
                        Den katolske og den ortodokse kirken
                    </div>
                </Inn>
            )}
            {beat === 3 && (
                <Inn key="prot" stil={{ left: 0, top: 320, width: 1000, textAlign: 'center' }}>
                    <div style={{ fontSize: 28, fontWeight: 900, color: FARGE.luther }}>
                        Protestantiske kirker, også Den norske kirke
                    </div>
                </Inn>
            )}
            {beat >= 4 && (
                <>
                    <Inn key="g1" stil={{ left: 90, top: 330, width: 390 }}>
                        <div
                            className="rounded-2xl bg-white shadow-xl"
                            style={{
                                padding: '14px 20px',
                                borderLeft: `8px solid ${FARGE.luther}`,
                            }}
                        >
                            <div style={{ fontSize: 20, fontWeight: 800, color: FARGE.dempet }}>
                                De mener:
                            </div>
                            <div style={{ fontSize: 26, fontWeight: 900, color: FARGE.tekst }}>
                                Et tydelig ytre middel
                            </div>
                            <div style={{ fontSize: 20, fontWeight: 700, color: FARGE.dempet }}>
                                vann, eller brød og vin
                            </div>
                        </div>
                    </Inn>
                    <Inn key="g2" stil={{ left: 520, top: 330, width: 390 }} forsinkelse={0.7}>
                        <div
                            className="rounded-2xl bg-white shadow-xl"
                            style={{
                                padding: '14px 20px',
                                borderLeft: `8px solid ${FARGE.luther}`,
                            }}
                        >
                            <div style={{ fontSize: 20, fontWeight: 800, color: FARGE.dempet }}>
                                De mener:
                            </div>
                            <div style={{ fontSize: 26, fontWeight: 900, color: FARGE.tekst }}>
                                Startet av Jesus selv
                            </div>
                            <div style={{ fontSize: 20, fontWeight: 700, color: FARGE.dempet }}>
                                tydelig, ifølge dem
                            </div>
                        </div>
                    </Inn>
                </>
            )}
        </>
    );
}

/* ---------------- Skillelinjen ---------------- */

function Person({ x, y, farge = '#64748b' }: { x: number; y: number; farge?: string }) {
    return (
        <g>
            <circle cx={x} cy={y} r={20} fill="#e0b48a" />
            <rect x={x - 24} y={y + 24} width={48} height={70} rx={18} fill={farge} />
        </g>
    );
}

function Skille({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <>
                <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                    <circle
                        cx={500}
                        cy={260}
                        r={80}
                        fill="#fdf6e3"
                        stroke="#d6c7ab"
                        strokeWidth={4}
                    />
                    <motion.path
                        d="M 500 360 L 500 520"
                        stroke={FARGE.tekst}
                        strokeWidth={8}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1, delay: 0.4 }}
                    />
                </svg>
                <Inn stil={{ left: 600, top: 230, width: 360 }} forsinkelse={0.6}>
                    <div style={{ fontSize: 28, fontWeight: 900, color: FARGE.tekst }}>
                        Uenigheten går dypere
                    </div>
                </Inn>
            </>
        );
    }
    const hoyre = beat >= 3;
    const venstreDempet = beat === 3;
    return (
        <>
            <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                <defs>
                    {[
                        ['pil-gud', FARGE.gull],
                        ['pil-tegn', FARGE.reformert],
                    ].map(([id, farge]) => (
                        <marker
                            key={id}
                            id={id}
                            viewBox="0 0 10 10"
                            refX="5"
                            refY="5"
                            markerWidth="4"
                            markerHeight="4"
                            orient="auto-start-reverse"
                        >
                            <path d="M 0 0 L 10 5 L 0 10 z" fill={farge} />
                        </marker>
                    ))}
                </defs>
                <g opacity={venstreDempet ? 0.35 : 1}>
                    {/* Gud ovenfra: en lysflate, ikke et symbol. */}
                    <ellipse cx={250} cy={130} rx={90} ry={26} fill="#fde68a" />
                    <motion.path
                        d="M 250 165 L 250 300"
                        stroke={FARGE.gull}
                        strokeWidth={12}
                        strokeLinecap="round"
                        markerEnd="url(#pil-gud)"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                    />
                    <Person x={250} y={350} />
                </g>
                {hoyre && (
                    <g>
                        <Person x={750} y={350} farge={FARGE.reformert} />
                        <motion.path
                            d="M 750 320 L 750 175"
                            stroke={FARGE.reformert}
                            strokeWidth={12}
                            strokeLinecap="round"
                            markerEnd="url(#pil-tegn)"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.8, delay: 0.3 }}
                        />
                    </g>
                )}
                {beat >= 4 && (
                    <motion.path
                        d="M 500 100 L 500 540"
                        stroke={FARGE.tekst}
                        strokeWidth={5}
                        strokeDasharray="12 10"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                    />
                )}
            </svg>
            <Inn stil={{ left: 20, top: 140, width: 140 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: FARGE.gull }}>Gud</div>
            </Inn>
            {beat <= 2 && (
                <Inn key="v1" stil={{ left: 400, top: 120, width: 560 }}>
                    <div style={{ fontSize: 21, fontWeight: 800, color: FARGE.dempet }}>
                        Katolsk, ortodoks, anglikansk og luthersk lære:
                    </div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: FARGE.tekst }}>
                        Sakramentet virker alltid
                    </div>
                </Inn>
            )}
            {beat === 2 && (
                <Inn key="v2" stil={{ left: 400, top: 250, width: 520 }} forsinkelse={0.5}>
                    <div
                        className="rounded-2xl bg-white shadow-xl"
                        style={{ padding: '12px 20px', borderLeft: `8px solid ${FARGE.rod}` }}
                    >
                        <div style={{ fontSize: 24, fontWeight: 900, color: FARGE.tekst }}>
                            Unntak: når mennesket stenger for det
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: FARGE.dempet }}>
                            lar være å tro, eller angrer ikke på det gale det har gjort
                        </div>
                    </div>
                </Inn>
            )}
            {hoyre && (
                <Inn key="h1" stil={{ left: 800, top: 300, width: 190 }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: FARGE.reformert }}>
                        Reformert lære:
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: FARGE.tekst }}>Et tegn</div>
                    <div style={{ fontSize: 19, fontWeight: 700, color: FARGE.dempet }}>
                        mennesker viser fram troen sin
                    </div>
                </Inn>
            )}
            {beat === 3 && (
                <Inn key="v3" stil={{ left: 20, top: 470, width: 460 }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: FARGE.dempet }}>
                        Katolsk, ortodoks, anglikansk, luthersk
                    </div>
                </Inn>
            )}
            {beat >= 4 && (
                <>
                    <Inn key="q1" stil={{ left: 30, top: 468, width: 440, textAlign: 'center' }}>
                        <div
                            className="rounded-2xl shadow-xl"
                            style={{
                                background: FARGE.gull,
                                color: '#fff',
                                padding: '8px 14px',
                                fontSize: 24,
                                fontWeight: 900,
                            }}
                        >
                            Noe Gud gjør med mennesket?
                        </div>
                    </Inn>
                    <Inn
                        key="q2"
                        stil={{ left: 530, top: 468, width: 440, textAlign: 'center' }}
                        forsinkelse={0.7}
                    >
                        <div
                            className="rounded-2xl shadow-xl"
                            style={{
                                background: FARGE.reformert,
                                color: '#fff',
                                padding: '8px 14px',
                                fontSize: 24,
                                fontWeight: 900,
                            }}
                        >
                            Noe mennesket gjør for å vise troen?
                        </div>
                    </Inn>
                </>
            )}
        </>
    );
}

/* ---------------- Dåpen gjennom tidene ---------------- */

const STASJON = [
    { x: 125, etikett: 'Jesus' },
    { x: 375, etikett: '500-tallet' },
    { x: 625, etikett: '1500-tallet' },
    { x: 875, etikett: 'I dag' },
];

const AKSE_Y = 300;

interface TidKort {
    stasjon: number;
    over: boolean;
    fraBeat: number;
    avsender?: string;
    tittel: string;
    tekst?: string;
    farge: string;
}

const TIDKORT: TidKort[] = [
    {
        stasjon: 0,
        over: true,
        fraBeat: 0,
        avsender: 'Ifølge Matteusevangeliet:',
        tittel: 'Døp folk av alle folkeslag',
        farge: FARGE.gull,
    },
    {
        stasjon: 1,
        over: false,
        fraBeat: 1,
        avsender: 'Senest fra da:',
        tittel: 'Vanlig å døpe små barn',
        farge: FARGE.vann,
    },
    {
        stasjon: 2,
        over: true,
        fraBeat: 2,
        avsender: 'De som ville forandre kirken mest:',
        tittel: 'Døper voksne',
        tekst: 'du har selv bestemt deg for å tro',
        farge: FARGE.gronn,
    },
    {
        stasjon: 2,
        over: false,
        fraBeat: 3,
        avsender: 'Hos dem:',
        tittel: 'Døpt som barn?',
        tekst: 'Da måtte du døpes på nytt',
        farge: FARGE.gronn,
    },
    {
        stasjon: 3,
        over: true,
        fraBeat: 4,
        tittel: 'Barnedåp er vanligst',
        tekst: 'Den norske kirke: troen og tilgivelsen er en gave',
        farge: FARGE.luther,
    },
    {
        stasjon: 3,
        over: false,
        fraBeat: 5,
        avsender: 'Baptister og pinsevenner:',
        tittel: 'Bare den som sier at han tror',
        tekst: 'gjerne helt under vann',
        farge: '#0f766e',
    },
];

function Tid({ beat }: { beat: number }) {
    return (
        <>
            <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                {/* Brutt akse: sikksakk mellom stasjonene, for avstandene er ikke målestokk. */}
                {STASJON.slice(0, -1).map((s, i) => {
                    const a = s.x + 14;
                    const b = STASJON[i + 1].x - 14;
                    const m = (a + b) / 2;
                    return (
                        <path
                            key={s.x}
                            d={`M ${a} ${AKSE_Y} L ${m - 14} ${AKSE_Y} L ${m - 6} ${AKSE_Y - 12} L ${m + 6} ${AKSE_Y + 12} L ${m + 14} ${AKSE_Y} L ${b} ${AKSE_Y}`}
                            stroke="#94a3b8"
                            strokeWidth={5}
                            fill="none"
                            strokeLinejoin="round"
                        />
                    );
                })}
                {STASJON.map((s, i) => {
                    const aktiv = TIDKORT.some((k) => k.stasjon === i && k.fraBeat <= beat);
                    return (
                        <circle
                            key={s.x}
                            cx={s.x}
                            cy={AKSE_Y}
                            r={12}
                            fill={aktiv ? FARGE.tekst : '#cbd5e1'}
                        />
                    );
                })}
            </svg>
            {STASJON.map((s) => (
                <div
                    key={s.etikett}
                    className="absolute text-center"
                    style={{
                        left: s.x - 80,
                        width: 160,
                        top: AKSE_Y + 16,
                        fontSize: 22,
                        fontWeight: 900,
                        color: FARGE.dempet,
                    }}
                >
                    {s.etikett}
                </div>
            ))}
            {TIDKORT.filter((k) => k.fraBeat <= beat).map((k) => {
                const s = STASJON[k.stasjon];
                const fokus = k.fraBeat === beat;
                return (
                    <motion.div
                        key={`${k.stasjon}-${k.fraBeat}`}
                        className="absolute rounded-2xl bg-white shadow-xl"
                        style={{
                            left: s.x - 118,
                            width: 236,
                            ...(k.over ? { bottom: 562 - AKSE_Y + 26 } : { top: AKSE_Y + 52 }),
                            padding: '10px 14px',
                            borderTop: `7px solid ${k.farge}`,
                        }}
                        initial={{ opacity: 0, y: k.over ? -10 : 10 }}
                        animate={{ opacity: fokus ? 1 : 0.8, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        {k.avsender && (
                            <div
                                style={{
                                    fontSize: 18,
                                    fontWeight: 800,
                                    color: FARGE.dempet,
                                    lineHeight: 1.15,
                                }}
                            >
                                {k.avsender}
                            </div>
                        )}
                        <div
                            style={{
                                fontSize: 22,
                                fontWeight: 900,
                                color: FARGE.tekst,
                                lineHeight: 1.15,
                            }}
                        >
                            {k.tittel}
                        </div>
                        {k.tekst && (
                            <div
                                style={{
                                    fontSize: 18,
                                    fontWeight: 700,
                                    color: FARGE.dempet,
                                    marginTop: 2,
                                    lineHeight: 1.2,
                                }}
                            >
                                {k.tekst}
                            </div>
                        )}
                    </motion.div>
                );
            })}
        </>
    );
}

/* ---------------- Hvem får gå til nattverd ---------------- */

const FOLK = [
    { h: 70, gruppe: 'barn', farge: '#f97316' },
    { h: 92, gruppe: 'barn', farge: '#0ea5e9' },
    { h: 120, gruppe: '12', farge: '#22c55e' },
    { h: 140, gruppe: 'konf', farge: '#a855f7' },
    { h: 160, gruppe: 'voksen', farge: '#475569' },
    { h: 165, gruppe: 'voksen', farge: '#9a3412' },
];

const ALDER_STEG = [
    { etikett: 'Tidligere', beat: 1 },
    { etikett: '1969', beat: 2 },
    { etikett: '1993', beat: 3 },
    { etikett: 'I dag', beat: 0 },
];

function slipperTil(gruppe: string, beat: number) {
    if (beat === 0 || beat === 3) return true;
    if (beat === 2) return gruppe !== 'barn';
    return gruppe === 'konf' || gruppe === 'voksen';
}

function Alder({ beat }: { beat: number }) {
    const bunn = 330;
    // I 1993 står barna sammen med de voksne; ellers står alle på rekke.
    const xer = beat === 3 ? [445, 640, 330, 220, 510, 705] : [200, 300, 410, 520, 640, 760];
    const tekst = [
        { a: 'Åpent for alle', b: 'uansett alder' },
        { a: 'Bare de som var konfirmert', b: '' },
        { a: 'Fylt 12 år', b: 'hvis visse krav var oppfylt' },
        { a: 'Alle døpte barn', b: 'sammen med voksne' },
    ][Math.min(beat, 3)];
    return (
        <>
            <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                {/* Alterringen: et rekkverk folk kneler ved. */}
                <rect
                    x={150}
                    y={bunn - 60}
                    width={700}
                    height={12}
                    rx={5}
                    fill="#7c4a1e"
                    opacity={0.35}
                />
                {FOLK.map((f, i) => {
                    const inne = slipperTil(f.gruppe, beat);
                    return (
                        <motion.g
                            key={i}
                            initial={false}
                            animate={{ x: xer[i], opacity: inne ? 1 : 0.35 }}
                            transition={{ duration: 0.7 }}
                        >
                            <circle cx={0} cy={bunn - f.h - 2} r={f.h * 0.14} fill="#e0b48a" />
                            <rect
                                x={-f.h * 0.16}
                                y={bunn - f.h + f.h * 0.14}
                                width={f.h * 0.32}
                                height={f.h * 0.86 - f.h * 0.14}
                                rx={f.h * 0.1}
                                fill={inne ? f.farge : '#94a3b8'}
                            />
                        </motion.g>
                    );
                })}
                <line x1={120} y1={bunn} x2={880} y2={bunn} stroke="#94a3b8" strokeWidth={4} />
            </svg>
            <Inn key={`t${beat}`} stil={{ left: 0, top: 350, width: 1000, textAlign: 'center' }}>
                <div style={{ fontSize: 30, fontWeight: 900, color: FARGE.tekst }}>{tekst.a}</div>
                {tekst.b && (
                    <div style={{ fontSize: 23, fontWeight: 700, color: FARGE.dempet }}>
                        {tekst.b}
                    </div>
                )}
            </Inn>
            <div
                className="absolute flex justify-center"
                style={{ left: 0, width: 1000, top: 462, gap: 14 }}
            >
                {ALDER_STEG.map((s) => {
                    const aktiv = s.beat === beat;
                    return (
                        <div
                            key={s.etikett}
                            className="rounded-xl text-center"
                            style={{
                                width: 170,
                                padding: '8px 0',
                                fontSize: 24,
                                fontWeight: 900,
                                background: aktiv ? FARGE.luther : '#e2e8f0',
                                color: aktiv ? '#fff' : FARGE.dempet,
                            }}
                        >
                            {s.etikett}
                        </div>
                    );
                })}
            </div>
            <div
                className="absolute text-center"
                style={{
                    left: 0,
                    width: 1000,
                    top: 80,
                    fontSize: 21,
                    fontWeight: 800,
                    color: FARGE.luther,
                }}
            >
                Den norske kirke
            </div>
        </>
    );
}

export function SakramenteneTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'sju';
    const lapper = LAPP[modus];
    const lapp = lapper[Math.min(beat, lapper.length - 1)];
    return (
        <Flate bakgrunn="#f1f5f9">
            {modus === 'sju' && <Sju beat={beat} />}
            {modus === 'skille' && <Skille beat={beat} />}
            {modus === 'tid' && <Tid beat={beat} />}
            {modus === 'alder' && <Alder beat={beat} />}
            <div className="absolute inset-x-0 flex justify-center" style={{ top: 18 }}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={lapp}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="rounded-2xl bg-white text-slate-900 shadow-xl whitespace-nowrap"
                        style={{ padding: '6px 24px', fontSize: 30, fontWeight: 900 }}
                    >
                        {lapp}
                    </motion.div>
                </AnimatePresence>
            </div>
        </Flate>
    );
}
