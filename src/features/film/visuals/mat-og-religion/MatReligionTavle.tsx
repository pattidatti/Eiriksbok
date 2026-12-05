import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * En grønn skoletavle der maten sorteres.
 *
 * «grupper»: hverdagsmat og forbudt mat. Tavla deles i to, og den samme pølsa havner i hver sin
 * kolonne for én person og for naboen.
 * «kosher» og «halal»: venstre halvdel er jødedommen, høyre er islam. Ordet, hva det betyr, og
 * reglene med et rødt kryss ved siden av (guiden §3c punkt 35).
 * «matrise»: det samme svinekjøttet og den samme kua, med reglene til hver tro side om side.
 */

type Modus = 'grupper' | 'kosher' | 'halal' | 'matrise';

const B = 1600;
const H = 900;
const KRITT = '#f8fafc';
const SVAK = '#cbd5e1';
const GRONN = '#4ade80';
const ROD = '#f87171';

/** Vises fra en beat, med en myk inntoning. Returnerer null når den er skjult (punkt 53). */
function Vis({ nar, children, svak }: { nar: boolean; children: ReactNode; svak?: boolean }) {
    if (!nar) return null;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: svak ? 0.35 : 1 }}
            transition={{ duration: 0.6 }}
        >
            {children}
        </motion.g>
    );
}

function Tekst({
    x,
    y,
    children,
    size = 44,
    farge = KRITT,
    vekt = 700,
    anker = 'middle',
}: {
    x: number;
    y: number;
    children: ReactNode;
    size?: number;
    farge?: string;
    vekt?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text
            x={x}
            y={y}
            fontSize={size}
            fontWeight={vekt}
            fill={farge}
            textAnchor={anker}
            fontFamily="Outfit, Inter, sans-serif"
        >
            {children}
        </text>
    );
}

/* ----------------------------------- IKONER ----------------------------------- */

function Polse({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x={-70} y={-20} width={140} height={40} rx={20} fill="#c2410c" />
            <path
                d="M -50 -6 q 15 -8 30 0 q 15 8 30 0 q 15 -8 30 0"
                stroke="#fde68a"
                strokeWidth={5}
                fill="none"
            />
        </g>
    );
}

function Gris({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M -34 -30 l -10 -26 l 26 14 Z M 34 -30 l 10 -26 l -26 14 Z" fill="#f9a8d4" />
            <circle r={44} fill="#fbcfe8" />
            <ellipse cx={0} cy={12} rx={20} ry={14} fill="#f472b6" />
            <circle cx={-7} cy={12} r={4} fill="#831843" />
            <circle cx={7} cy={12} r={4} fill="#831843" />
            <circle cx={-16} cy={-12} r={5} fill="#1f2937" />
            <circle cx={16} cy={-12} r={5} fill="#1f2937" />
        </g>
    );
}

function Kjott({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <ellipse rx={42} ry={30} fill="#b45309" />
            <ellipse cx={-4} cy={-2} rx={26} ry={16} fill="#dc6b4a" />
            <circle cx={30} cy={18} r={9} fill="#f5f5f4" />
        </g>
    );
}

function Melk({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M -24 -40 L 24 -40 L 18 40 L -18 40 Z"
                fill="#f8fafc"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            <path d="M -22 -18 L 22 -18" stroke="#94a3b8" strokeWidth={3} />
        </g>
    );
}

function Vinglass({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d="M -26 -42 L 26 -42 Q 26 0 0 6 Q -26 0 -26 -42 Z" fill="#9f1239" />
            <rect x={-3} y={6} width={6} height={30} fill={SVAK} />
            <rect x={-20} y={34} width={40} height={6} rx={3} fill={SVAK} />
        </g>
    );
}

function Bok({ x, y, farge, navn }: { x: number; y: number; farge: string; navn: string }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M -70 -40 Q -35 -56 0 -40 Q 35 -56 70 -40 L 70 40 Q 35 24 0 40 Q -35 24 -70 40 Z"
                fill="#fef3c7"
                stroke={farge}
                strokeWidth={6}
            />
            <path d="M 0 -40 L 0 40" stroke={farge} strokeWidth={4} />
            {[-20, -4, 12].map((dy) => (
                <g key={dy}>
                    <path d={`M -56 ${dy} L -12 ${dy}`} stroke="#a8a29e" strokeWidth={3} />
                    <path d={`M 12 ${dy} L 56 ${dy}`} stroke="#a8a29e" strokeWidth={3} />
                </g>
            ))}
            <Tekst x={100} y={14} size={44} anker="start">
                {navn}
            </Tekst>
        </g>
    );
}

function Kryss({ x, y, r = 26 }: { x: number; y: number; r?: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle r={r + 8} fill="#7f1d1d" />
            <path
                d={`M ${-r / 2} ${-r / 2} L ${r / 2} ${r / 2} M ${r / 2} ${-r / 2} L ${-r / 2} ${r / 2}`}
                stroke={ROD}
                strokeWidth={9}
                strokeLinecap="round"
            />
        </g>
    );
}

function Hake({ x, y, r = 26 }: { x: number; y: number; r?: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle r={r + 8} fill="#14532d" />
            <path
                d={`M ${-r / 2} 0 L ${-r / 8} ${r / 2.4} L ${r / 1.8} ${-r / 2}`}
                stroke={GRONN}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            />
        </g>
    );
}

function KuHode({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M -30 -34 q -24 -10 -30 -30 M 30 -34 q 24 -10 30 -30"
                stroke="#d6c7a1"
                strokeWidth={9}
                fill="none"
                strokeLinecap="round"
            />
            <rect x={-38} y={-40} width={76} height={80} rx={26} fill="#f5f0e6" />
            <ellipse cx={0} cy={26} rx={30} ry={18} fill="#e7a3a3" />
            <circle cx={-15} cy={-8} r={6} fill="#1f2937" />
            <circle cx={15} cy={-8} r={6} fill="#1f2937" />
        </g>
    );
}

/* ---------------------------------- GRUPPER ---------------------------------- */

/** En tavle med to kolonner. `polse` sier hvor pølsa ligger. */
function Kolonner({
    x,
    w,
    tittel,
    polse,
    tittelFarge = KRITT,
    smal,
}: {
    x: number;
    w: number;
    tittel?: string;
    polse?: 'hverdag' | 'forbudt';
    tittelFarge?: string;
    smal?: boolean;
}) {
    const midt = x + w / 2;
    const y0 = tittel ? 290 : 220;
    const sz = smal ? 40 : 52;
    return (
        <g>
            {tittel && (
                <Tekst x={midt} y={225} size={46} farge={tittelFarge} vekt={800}>
                    {tittel}
                </Tekst>
            )}
            <Tekst x={x + w / 4} y={y0 + 20} size={sz} farge={GRONN} vekt={800}>
                Hverdagsmat
            </Tekst>
            <Tekst x={x + (3 * w) / 4} y={y0 + 20} size={sz} farge={ROD} vekt={800}>
                Forbudt
            </Tekst>
            <path
                d={`M ${midt} ${y0 - 20} L ${midt} ${H - 90}`}
                stroke={SVAK}
                strokeWidth={4}
                strokeDasharray="14 12"
            />
            <path
                d={`M ${x + 30} ${y0 + 45} L ${x + w - 30} ${y0 + 45}`}
                stroke={SVAK}
                strokeWidth={4}
            />
            {polse && (
                <motion.g
                    initial={false}
                    animate={{ x: polse === 'hverdag' ? x + w / 4 : x + (3 * w) / 4 }}
                    transition={{ type: 'spring', stiffness: 80, damping: 16 }}
                >
                    <Polse x={0} y={y0 + 190} s={smal ? 1 : 1.3} />
                    <Tekst x={0} y={y0 + 290} size={40}>
                        Svinekjøtt
                    </Tekst>
                    {polse === 'forbudt' && <Kryss x={smal ? 120 : 140} y={y0 + 190} />}
                    {polse === 'hverdag' && <Hake x={smal ? 120 : 140} y={y0 + 190} />}
                </motion.g>
            )}
        </g>
    );
}

function Grupper({ beat }: { beat: number }) {
    if (beat <= 2) {
        return (
            <g>
                <Kolonner x={120} w={1360} />
                <Vis nar={beat >= 1}>
                    <Tekst x={460} y={520} size={46}>
                        vanlig hver dag
                    </Tekst>
                    <Tekst x={1140} y={520} size={46}>
                        hold deg unna
                    </Tekst>
                    <Hake x={460} y={620} r={34} />
                    <Kryss x={1140} y={620} r={34} />
                </Vis>
                <Vis nar={beat === 2}>
                    <Tekst x={800} y={855} size={46} farge="#fde68a">
                        Hva som havner hvor, er ulikt fra religion til religion
                    </Tekst>
                </Vis>
            </g>
        );
    }
    return (
        <g>
            <Kolonner
                x={60}
                w={700}
                smal
                tittel={beat >= 4 ? 'Én person' : 'For noen'}
                polse="forbudt"
            />
            <path d="M 800 160 L 800 820" stroke="#fde68a" strokeWidth={6} />
            <Kolonner
                x={840}
                w={700}
                smal
                tittel={beat >= 4 ? 'Naboen' : 'For andre'}
                polse="hverdag"
            />
        </g>
    );
}

/* ------------------------------- KOSHER OG HALAL ------------------------------- */

function Kilder({ modus, beat }: { modus: 'kosher' | 'halal'; beat: number }) {
    const venstreFull = modus === 'halal';
    const vb = venstreFull ? 9 : beat;
    const hb = modus === 'halal' ? beat : -1;
    const dempV = modus === 'halal';
    const L = 400;
    const R = 1200;
    return (
        <g>
            <path d="M 800 140 L 800 860" stroke={SVAK} strokeWidth={4} strokeDasharray="14 12" />
            {/* Venstre: jødedommen */}
            <Vis nar svak={dempV}>
                <Tekst x={L} y={200} size={50} farge="#93c5fd" vekt={800}>
                    Jødedommen
                </Tekst>
                <Bok x={L - 120} y={290} farge={FARGE.jodisk} navn="Mosebøkene" />
            </Vis>
            <Vis nar={vb >= 1} svak={dempV}>
                <Tekst x={L} y={450} size={72} farge="#93c5fd" vekt={900}>
                    KOSHER
                </Tekst>
                <Tekst x={L} y={510} size={46}>
                    = passende (hebraisk)
                </Tekst>
            </Vis>
            <Vis nar={vb >= 2} svak={dempV}>
                <Gris x={L - 130} y={630} s={0.9} />
                <Tekst x={L - 60} y={645} size={44} anker="start">
                    ikke gris
                </Tekst>
                <Kryss x={L + 190} y={630} />
            </Vis>
            <Vis nar={vb >= 3} svak={dempV}>
                <Kjott x={L - 220} y={775} />
                <Tekst x={L - 160} y={790} size={44} anker="start">
                    +
                </Tekst>
                <Melk x={L - 100} y={775} />
                <Tekst x={L - 55} y={790} size={36} anker="start">
                    ikke i samme måltid
                </Tekst>
                <Kryss x={L + 330} y={775} />
            </Vis>
            {/* Høyre: islam */}
            <Vis nar svak={modus === 'kosher' && beat >= 1}>
                <Tekst x={R} y={200} size={50} farge="#6ee7b7" vekt={800}>
                    Islam
                </Tekst>
                <Bok x={R - 120} y={290} farge={FARGE.islam} navn="Koranen" />
            </Vis>
            <Vis nar={modus === 'kosher' && beat === 0}>
                <Tekst x={800} y={520} size={48} farge="#fde68a">
                    Hellige tekster: flere tusen år gamle
                </Tekst>
            </Vis>
            <Vis nar={hb >= 0}>
                <Tekst x={R - 150} y={450} size={64} farge="#6ee7b7" vekt={900}>
                    HALAL
                </Tekst>
                <Tekst x={R + 50} y={450} size={40} anker="start">
                    = tillatt
                </Tekst>
            </Vis>
            <Vis nar={hb >= 1}>
                <Tekst x={R - 150} y={545} size={64} farge={ROD} vekt={900}>
                    HARAM
                </Tekst>
                <Tekst x={R + 50} y={545} size={40} anker="start">
                    = forbudt
                </Tekst>
                <Tekst x={R} y={595} size={40} farge={SVAK}>
                    halal og haram er arabiske ord
                </Tekst>
            </Vis>
            <Vis nar={hb >= 2}>
                <Polse x={R - 200} y={690} s={0.8} />
                <Tekst x={R - 110} y={705} size={42} anker="start">
                    svinekjøtt: haram
                </Tekst>
            </Vis>
            <Vis nar={hb >= 3}>
                <Vinglass x={R - 200} y={800} />
                <Tekst x={R - 150} y={815} size={42} anker="start">
                    alkohol: strengt forbudt
                </Tekst>
            </Vis>
        </g>
    );
}

/* ---------------------------------- MATRISE ---------------------------------- */

function Celle({
    x,
    y,
    tro,
    farge,
    lov,
    ord,
}: {
    x: number;
    y: number;
    tro: string;
    farge: string;
    lov: boolean;
    ord: string;
}) {
    return (
        <g>
            <rect
                x={x - 170}
                y={y - 60}
                width={340}
                height={190}
                rx={22}
                fill="#0f2a1f"
                stroke={farge}
                strokeWidth={5}
            />
            <Tekst x={x} y={y - 8} size={40} farge={farge} vekt={800}>
                {tro}
            </Tekst>
            {lov ? <Hake x={x - 110} y={y + 65} r={22} /> : <Kryss x={x - 110} y={y + 65} r={22} />}
            <Tekst x={x - 70} y={y + 79} size={34} anker="start" farge={lov ? GRONN : ROD}>
                {ord}
            </Tekst>
        </g>
    );
}

function Matrise({ beat }: { beat: number }) {
    return (
        <g>
            <Vis nar={beat === 0}>
                <Tekst x={800} y={330} size={60} farge="#c4b5fd" vekt={800}>
                    Kristendommen i dag
                </Tekst>
                <Tekst x={800} y={430} size={52}>
                    få bestemte regler om mat
                </Tekst>
                <Polse x={620} y={600} s={1.1} />
                <Kjott x={800} y={600} />
                <Melk x={960} y={600} />
            </Vis>
            <Vis nar={beat >= 1}>
                <Polse x={190} y={300} s={0.9} />
                <Tekst x={190} y={380} size={38}>
                    Svinekjøtt
                </Tekst>
                <Celle x={560} y={300} tro="Jøder" farge="#93c5fd" lov={false} ord="forbudt" />
                <Celle x={940} y={300} tro="Muslimer" farge="#6ee7b7" lov={false} ord="forbudt" />
                <Celle x={1320} y={300} tro="Kristne" farge="#c4b5fd" lov ord="lov" />
            </Vis>
            <Vis nar={beat >= 2}>
                <KuHode x={190} y={630} />
                <Tekst x={190} y={720} size={38}>
                    Kua
                </Tekst>
                <Celle
                    x={560}
                    y={640}
                    tro="Hinduer"
                    farge="#f9a8d4"
                    lov={false}
                    ord="ikke kukjøtt"
                />
                <Celle x={940} y={640} tro="Andre" farge={SVAK} lov ord="vanlig mat" />
            </Vis>
        </g>
    );
}

/* ------------------------------------ TAVLE ------------------------------------ */

const OVERSKRIFT: Record<Modus, (string | null)[]> = {
    grupper: [
        'To grupper mat',
        'Hverdagsmat og forbudt mat',
        'Ulikt fra religion til religion',
        'Den samme maten',
        'Forbudt for én, greit for naboen',
    ],
    kosher: ['Hvor kommer reglene fra?', 'Jødedommen: kosher', 'Mosebøkene', 'Kjøtt og melk'],
    halal: ['Islam: halal', 'Islam: haram', 'Koranen', 'Alkohol'],
    matrise: [
        'Og kristendommen?',
        'Samme svinekjøtt',
        'Kua: hellig for hinduer',
        'Samme mat. Ulike regler.',
    ],
};

export function MatReligionTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'grupper';
    const liste = OVERSKRIFT[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#5b4636' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <rect
                    x={20}
                    y={20}
                    width={B - 40}
                    height={H - 40}
                    rx={18}
                    fill="#1f3d2f"
                    stroke="#8b6b4a"
                    strokeWidth={16}
                />
                {modus === 'grupper' && <Grupper beat={beat} />}
                {(modus === 'kosher' || modus === 'halal') && <Kilder modus={modus} beat={beat} />}
                {modus === 'matrise' && <Matrise beat={beat} />}
            </svg>
            <Brikke tekst={tekst} tone="tavle" nokkel={`${modus}-${beat}`} />
        </div>
    );
}
