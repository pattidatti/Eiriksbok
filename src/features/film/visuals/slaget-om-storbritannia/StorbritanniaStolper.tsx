import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { TelleTall } from '../shared';
import { StorbritanniaBrikke } from './StorbritanniaBrikke';

/**
 * Tallene i Slaget om Storbritannia som stolper:
 * - styrke: flyene Luftwaffe hadde klare i juli 1940 mot jagerflyene til RAF.
 * - overdrevet: 15. september, det avisene påsto mot det riktige tallet.
 * - tap: invasjonen utsettes, og tapene i hele slaget.
 * Stolpene har riktig forhold seg imellom. Tallene står utenfor stolpene.
 */

type Modus = 'styrke' | 'overdrevet' | 'tap';

const B = 1600;
const H = 900;
const TYSK = '#475569';
const BOMBE = '#1e293b';
const RAF = '#1d4ed8';
const PASTATT = '#d97706';
const TEKST = '#0f172a';
const SVAK = '#475569';

const OVERSKRIFT: Record<Modus, string[]> = {
    styrke: [
        'Luftwaffe: det tyske flyvåpenet',
        'Luftwaffe, juli 1940: ca. 2790 fly klare',
        'Av dem: 1300 bombefly',
        'RAF: bare 640 jagerfly',
        'Jagerflyene: mest Hurricane og Spitfire',
    ],
    overdrevet: [
        '15. september 1940',
        'Aviser påsto: ca. 180 tyske fly skutt ned',
        'Det riktige tallet: 60',
        'Britene mistet 26 jagerfly',
        'Begge sider overdrev',
    ],
    tap: [
        '17. september: invasjonen utsettes',
        'Tapene i hele slaget',
        'Britenes fordel: de kjempet over eget land',
    ],
};

export function StorbritanniaStolper({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'styrke';
    const liste = OVERSKRIFT[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#eef2f7' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'styrke' && <Styrke beat={beat} />}
                {modus === 'overdrevet' && <Overdrevet beat={beat} />}
                {modus === 'tap' && <Tap beat={beat} />}
            </svg>
            <StorbritanniaBrikke tekst={tekst} />
        </div>
    );
}

/** Et lite jagerfly sett ovenfra, tegnet rundt (0, 0) med nesa mot høyre. */
function Fly({ x, y, s = 1, farge }: { x: number; y: number; s?: number; farge: string }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M -34 0 L 30 -4 L 38 0 L 30 4 Z" fill={farge} />
            <path d="M 6 -3 L -4 -36 L -14 -36 L -10 -3 Z" fill={farge} />
            <path d="M 6 3 L -4 36 L -14 36 L -10 3 Z" fill={farge} />
            <path d="M -26 -2 L -34 -14 L -38 -14 L -36 -2 Z" fill={farge} />
            <path d="M -26 2 L -34 14 L -38 14 L -36 2 Z" fill={farge} />
        </g>
    );
}

function Vis({ nar, children }: { nar: boolean; children: React.ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    );
}

/** Vannrett stolpe som vokser fra venstre. */
function Stolpe({
    x,
    y,
    bredde,
    hoyde,
    farge,
    forsinkelse = 0,
    stiplet,
}: {
    x: number;
    y: number;
    bredde: number;
    hoyde: number;
    farge: string;
    forsinkelse?: number;
    stiplet?: boolean;
}) {
    return (
        <motion.rect
            x={x}
            y={y}
            height={hoyde}
            rx={10}
            initial={{ width: 0 }}
            animate={{ width: bredde }}
            transition={{ duration: 1.2, delay: forsinkelse, ease: [0.16, 1, 0.3, 1] }}
            fill={stiplet ? 'none' : farge}
            stroke={stiplet ? farge : 'none'}
            strokeWidth={stiplet ? 6 : 0}
            strokeDasharray={stiplet ? '18 12' : undefined}
        />
    );
}

/* ------------------------------------------------------------------ styrke */

const X0 = 330;
const K_STYRKE = 1120 / 2790;

function Styrke({ beat }: { beat: number }) {
    const yT = 300;
    const yR = 600;
    return (
        <>
            {/* Tysk rad */}
            <text x={X0 - 30} y={yT + 50} textAnchor="end" fontSize={44} fontWeight={900} fill={TYSK}>
                Luftwaffe
            </text>
            <text x={X0 - 30} y={yT + 96} textAnchor="end" fontSize={28} fontWeight={700} fill={SVAK}>
                Tyskland
            </text>
            {beat === 0 && (
                <motion.g initial={{ opacity: 0, y: 0 }} animate={{ opacity: 1 }}>
                    <rect x={X0} y={yT - 10} width={620} height={150} rx={18} fill="#ffffff" />
                    <text x={X0 + 30} y={yT + 52} fontSize={34} fontWeight={700} fill={SVAK}>
                        Sjef:
                    </text>
                    <text x={X0 + 30} y={yT + 106} fontSize={50} fontWeight={900} fill={TEKST}>
                        Hermann Göring
                    </text>
                </motion.g>
            )}
            {beat >= 1 && (
                <>
                    <Stolpe x={X0} y={yT} bredde={2790 * K_STYRKE} hoyde={130} farge={TYSK} />
                    <text x={X0} y={yT - 26} fontSize={32} fontWeight={800} fill={TEKST}>
                        ca. <TelleTall verdi={2790} /> fly klare i Frankrike, Norge og Danmark
                    </text>
                </>
            )}
            {beat >= 2 && (
                <>
                    <Stolpe x={X0} y={yT} bredde={1300 * K_STYRKE} hoyde={130} farge={BOMBE} forsinkelse={0.2} />
                    <Vis nar>
                        <line x1={X0 + 1300 * K_STYRKE} y1={yT + 130} x2={X0 + 1300 * K_STYRKE} y2={yT + 170} stroke={BOMBE} strokeWidth={4} />
                        <text x={X0} y={yT + 176} fontSize={32} fontWeight={800} fill={BOMBE}>
                            1300 bombefly
                        </text>
                    </Vis>
                </>
            )}

            {/* Britisk rad */}
            <text x={X0 - 30} y={yR + 50} textAnchor="end" fontSize={44} fontWeight={900} fill={RAF}>
                RAF
            </text>
            <text x={X0 - 30} y={yR + 96} textAnchor="end" fontSize={28} fontWeight={700} fill={SVAK}>
                Storbritannia
            </text>
            {beat < 3 && (
                <rect x={X0} y={yR} width={1120} height={130} rx={10} fill="none" stroke="#cbd5e1" strokeWidth={3} strokeDasharray="12 10" />
            )}
            {beat >= 3 && (
                <>
                    <Stolpe x={X0} y={yR} bredde={640 * K_STYRKE} hoyde={130} farge={RAF} />
                    <Vis nar>
                        <text x={X0 + 640 * K_STYRKE + 30} y={yR + 60} fontSize={40} fontWeight={900} fill={RAF}>
                            <TelleTall verdi={640} /> jagerfly
                        </text>
                        <text x={X0 + 640 * K_STYRKE + 30} y={yR + 104} fontSize={28} fontWeight={700} fill={SVAK}>
                            i jagerflystyrken, Fighter Command
                        </text>
                    </Vis>
                </>
            )}
            <Vis nar={beat >= 4}>
                <Fly x={X0 + 60} y={yR + 65} s={1.2} farge="#ffffff" />
                <Fly x={X0 + 180} y={yR + 65} s={1.2} farge="#ffffff" />
                <rect x={X0} y={yR + 160} width={560} height={70} rx={14} fill="#ffffff" />
                <text x={X0 + 24} y={yR + 207} fontSize={34} fontWeight={800} fill={TEKST}>
                    Mest Hurricane og Spitfire
                </text>
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ overdrevet */

const BUNN = 790;
const K_OVER = 2.9;

function SoyleOpp({
    x,
    verdi,
    farge,
    stiplet,
    etikett,
    under,
    prefiks = '',
}: {
    x: number;
    verdi: number;
    farge: string;
    stiplet?: boolean;
    etikett: string;
    under: string;
    prefiks?: string;
}) {
    const h = verdi * K_OVER;
    return (
        <g>
            <motion.rect
                x={x}
                width={220}
                rx={10}
                initial={{ y: BUNN, height: 0 }}
                animate={{ y: BUNN - h, height: h }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                fill={stiplet ? '#fef3c7' : farge}
                stroke={stiplet ? farge : 'none'}
                strokeWidth={stiplet ? 6 : 0}
                strokeDasharray={stiplet ? '18 12' : undefined}
            />
            <Vis nar>
                <text x={x + 110} y={BUNN - h - 22} textAnchor="middle" fontSize={56} fontWeight={900} fill={farge}>
                    {prefiks}
                    <TelleTall verdi={verdi} />
                </text>
                <text x={x + 110} y={BUNN + 46} textAnchor="middle" fontSize={30} fontWeight={800} fill={TEKST}>
                    {etikett}
                </text>
                <text x={x + 110} y={BUNN + 82} textAnchor="middle" fontSize={26} fontWeight={700} fill={SVAK}>
                    {under}
                </text>
            </Vis>
        </g>
    );
}

function Overdrevet({ beat }: { beat: number }) {
    return (
        <>
            <line x1={200} y1={BUNN} x2={1400} y2={BUNN} stroke="#94a3b8" strokeWidth={4} />
            {beat === 0 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <rect x={400} y={330} width={800} height={200} rx={24} fill="#ffffff" />
                    <text x={800} y={418} textAnchor="middle" fontSize={44} fontWeight={900} fill={TEKST}>
                        Ofte regnet som
                    </text>
                    <text x={800} y={480} textAnchor="middle" fontSize={44} fontWeight={900} fill={TEKST}>
                        den avgjørende dagen
                    </text>
                </motion.g>
            )}
            {beat >= 1 && (
                <SoyleOpp x={260} verdi={180} farge={PASTATT} stiplet prefiks="ca. " etikett="Aviser påsto" under="tyske fly skutt ned" />
            )}
            {beat >= 2 && (
                <SoyleOpp x={690} verdi={60} farge={TYSK} etikett="Riktig tall" under="funnet etter krigen" />
            )}
            {beat >= 3 && (
                <SoyleOpp x={1120} verdi={26} farge={RAF} etikett="Britiske tap" under="jagerfly samme dag" />
            )}
            <Vis nar={beat >= 2}>
                {/* Pil fra det påståtte ned til det riktige */}
                <path
                    d={`M 490 ${BUNN - 180 * K_OVER + 40} C 600 ${BUNN - 180 * K_OVER + 40}, 640 ${BUNN - 60 * K_OVER - 120}, 680 ${BUNN - 60 * K_OVER - 90}`}
                    fill="none"
                    stroke={PASTATT}
                    strokeWidth={6}
                    markerEnd="url(#pil-over)"
                />
                <defs>
                    <marker id="pil-over" viewBox="0 0 10 10" refX={6} refY={5} markerWidth={5} markerHeight={5} orient="auto">
                        <path d="M 0 0 L 10 5 L 0 10 Z" fill={PASTATT} />
                    </marker>
                </defs>
            </Vis>
            <Vis nar={beat >= 4}>
                <rect x={620} y={200} width={780} height={96} rx={20} fill={TEKST} />
                <text x={1010} y={262} textAnchor="middle" fontSize={40} fontWeight={900} fill="#ffffff">
                    Skaden på fienden ble overdrevet
                </text>
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ tap */

const K_TAP = 1000 / 1099;

function Tap({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <rect x={430} y={230} width={740} height={460} rx={28} fill="#ffffff" />
                <rect x={430} y={230} width={740} height={110} rx={28} fill={TYSK} />
                <rect x={430} y={300} width={740} height={40} fill={TYSK} />
                <text x={800} y={305} textAnchor="middle" fontSize={44} fontWeight={900} fill="#ffffff">
                    Operasjon Sjøløve
                </text>
                <text x={800} y={430} textAnchor="middle" fontSize={36} fontWeight={700} fill={SVAK}>
                    Invasjonen av Storbritannia
                </text>
                <motion.g
                    initial={{ opacity: 0, scale: 1.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8, type: 'spring', stiffness: 200, damping: 16 }}
                    style={{ transformOrigin: '800px 560px' }}
                >
                    <rect x={500} y={500} width={600} height={120} rx={14} fill="none" stroke="#b91c1c" strokeWidth={8} transform="rotate(-6 800 560)" />
                    <text x={800} y={578} textAnchor="middle" fontSize={50} fontWeight={900} fill="#b91c1c" transform="rotate(-6 800 560)">
                        UTSATT PÅ UBESTEMT TID
                    </text>
                </motion.g>
            </motion.g>
        );
    }
    const dempet = beat >= 2 ? 0.35 : 1;
    return (
        <>
            <g opacity={dempet} style={{ transition: 'opacity 0.8s' }}>
                <text x={X0 - 30} y={300} textAnchor="end" fontSize={44} fontWeight={900} fill={RAF}>
                    RAF
                </text>
                <Stolpe x={X0} y={250} bredde={678 * K_TAP} hoyde={110} farge={RAF} />
                <text x={X0 + 678 * K_TAP + 30} y={318} fontSize={44} fontWeight={900} fill={RAF}>
                    <TelleTall verdi={678} /> jagerfly
                </text>
                <text x={X0 - 30} y={500} textAnchor="end" fontSize={44} fontWeight={900} fill={TYSK}>
                    Luftwaffe
                </text>
                <Stolpe x={X0} y={450} bredde={1099 * K_TAP} hoyde={110} farge={TYSK} forsinkelse={0.4} />
                <text x={X0} y={612} fontSize={40} fontWeight={900} fill={TYSK}>
                    <TelleTall verdi={1099} forsinkelse={0.4} /> fly
                </text>
                <text x={X0} y={200} fontSize={30} fontWeight={700} fill={SVAK}>
                    Tapt i hele slaget: RAF regnet jagerfly, Luftwaffe alle fly
                </text>
            </g>
            <Vis nar={beat >= 2}>
                <g>
                    <rect x={260} y={640} width={1080} height={200} rx={24} fill="#ffffff" />
                    {/* Fallskjerm som lander ved egen flyplass */}
                    <path d="M 330 700 Q 380 650 430 700 Z" fill="#e2e8f0" stroke={RAF} strokeWidth={4} />
                    <line x1={335} y1={700} x2={380} y2={760} stroke={RAF} strokeWidth={3} />
                    <line x1={425} y1={700} x2={380} y2={760} stroke={RAF} strokeWidth={3} />
                    <circle cx={380} cy={770} r={12} fill={RAF} />
                    <path d="M 450 780 L 560 780" stroke={RAF} strokeWidth={6} markerEnd="url(#pil-tap)" />
                    <Fly x={630} y={780} s={1.1} farge={RAF} />
                    <defs>
                        <marker id="pil-tap" viewBox="0 0 10 10" refX={6} refY={5} markerWidth={5} markerHeight={5} orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 Z" fill={RAF} />
                        </marker>
                    </defs>
                    <text x={720} y={730} fontSize={34} fontWeight={900} fill={TEKST}>
                        Skutt ned, men i live?
                    </text>
                    <text x={720} y={782} fontSize={30} fontWeight={700} fill={SVAK}>
                        Over eget land kom piloten
                    </text>
                    <text x={720} y={822} fontSize={30} fontWeight={700} fill={SVAK}>
                        ofte raskt tilbake.
                    </text>
                </g>
            </Vis>
        </>
    );
}
