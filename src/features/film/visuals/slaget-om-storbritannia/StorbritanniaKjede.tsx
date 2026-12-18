import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { StorbritanniaBrikke } from './StorbritanniaBrikke';

/**
 * Varslingskjeden som skjema, ikke kart:
 * - patrulje: uten varsling. Ett fly leter langs kysten, går tom for drivstoff, og angrepet
 *   kommer et annet sted (sett ovenfra).
 * - kjeden: leddene etter hverandre, radar, filterrom, sektorstasjon og skvadronen.
 * - blind: radarens svakhet sett fra siden. Strålen ser ut over havet, ikke inn over land
 *   eller helt nede ved vannet. Observatørene på bakken fyller hullet.
 */

type Modus = 'patrulje' | 'kjeden' | 'blind';

const B = 1600;
const H = 900;
const TYSK = '#334155';
const RAF = '#1d4ed8';
const TEKST = '#0f172a';
const SVAK = '#475569';
const HAV = '#9cc3dd';
const LAND = '#b7cf8f';
const ROD = '#b91c1c';
const GRONN = '#15803d';

const OVERSKRIFT: Record<Modus, string[]> = {
    patrulje: [
        'Uten varsel: ett fly kan ikke være overalt',
        'Drivstoffet tar slutt',
        'Angrepet kommer et annet sted',
        'Rett sted, i rett tid?',
    ],
    kjeden: [
        'Varslingskjeden: hvert ledd gir beskjed videre',
        'Tredje ledd: sektorstasjonene',
        'Skvadronene tar av',
    ],
    blind: [
        'Radaren så ut over havet',
        'Over land: ute av syne for radaren',
        'Lavt over havet: vanskelig å oppdage',
        'Fjerde ledd: observatører på bakken',
        'Mastene: lette å se, vanskelige å ødelegge',
        'Göring skal ha tvilt på flere angrep',
    ],
};

export function StorbritanniaKjede({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'kjeden';
    const liste = OVERSKRIFT[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#e8eef5' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <marker id="kjede-pil" viewBox="0 0 10 10" refX={6} refY={5} markerWidth={4} markerHeight={4} orient="auto">
                        <path d="M 0 0 L 10 5 L 0 10 Z" fill={TEKST} />
                    </marker>
                    <marker id="kjede-pil-rod" viewBox="0 0 10 10" refX={6} refY={5} markerWidth={4} markerHeight={4} orient="auto">
                        <path d="M 0 0 L 10 5 L 0 10 Z" fill={ROD} />
                    </marker>
                    <linearGradient id="kjede-straale" x1="1" x2="0" y1="0" y2="0">
                        <stop offset="0" stopColor="#22c55e" stopOpacity={0.55} />
                        <stop offset="1" stopColor="#22c55e" stopOpacity={0.08} />
                    </linearGradient>
                </defs>
                {modus === 'patrulje' && <Patrulje beat={beat} />}
                {modus === 'kjeden' && <Kjeden beat={beat} />}
                {modus === 'blind' && <Blind beat={beat} />}
            </svg>
            <StorbritanniaBrikke tekst={tekst} />
        </div>
    );
}

function Vis({ nar, children, forsinkelse = 0 }: { nar: boolean; children: ReactNode; forsinkelse?: number }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: forsinkelse }}>
            {children}
        </motion.g>
    );
}

/** Jagerfly sett ovenfra, nesa mot høyre. */
function FlyOvenfra({ farge, s = 1 }: { farge: string; s?: number }) {
    return (
        <g transform={`scale(${s})`}>
            <path d="M -34 0 L 30 -5 L 40 0 L 30 5 Z" fill={farge} />
            <path d="M 8 -4 L -4 -40 L -16 -40 L -10 -4 Z" fill={farge} />
            <path d="M 8 4 L -4 40 L -16 40 L -10 4 Z" fill={farge} />
            <path d="M -26 -2 L -34 -15 L -40 -15 L -38 -2 Z" fill={farge} />
            <path d="M -26 2 L -34 15 L -40 15 L -38 2 Z" fill={farge} />
        </g>
    );
}

/** Fly sett fra siden, nesa mot venstre (på vei mot kysten). */
function FlySide({ farge, s = 1 }: { farge: string; s?: number }) {
    return (
        <g transform={`scale(${s})`}>
            <path d="M -50 0 Q -46 -9 -30 -9 L 40 -6 L 52 -24 L 60 -24 L 58 -2 L 40 4 L -30 7 Q -46 7 -50 0 Z" fill={farge} />
            <path d="M -14 0 L 18 0 L 10 9 L -10 9 Z" fill={farge} opacity={0.8} />
        </g>
    );
}

/* ------------------------------------------------------------------ patrulje */

const KYST = 'M 0 470 C 160 430, 260 500, 420 460 S 700 420, 860 470 S 1180 500, 1340 450 S 1520 440, 1600 470 L 1600 900 L 0 900 Z';

function Patrulje({ beat }: { beat: number }) {
    const flyPos = beat === 0 ? { x: 380, y: 390 } : { x: 800, y: 735 };
    return (
        <>
            <rect x={0} y={0} width={B} height={H} fill={HAV} />
            <path d={KYST} fill={LAND} stroke="#8fa86a" strokeWidth={4} />
            <text x={110} y={260} fontSize={34} fontWeight={800} fill="#1e3a5f" opacity={0.7}>
                Havet
            </text>
            <text x={90} y={860} fontSize={34} fontWeight={800} fill="#3f5a22" opacity={0.8}>
                Sør-England
            </text>
            {/* Flyplassen */}
            <rect x={690} y={710} width={240} height={50} rx={8} fill="#9ca3af" />
            <text x={810} y={810} textAnchor="middle" fontSize={28} fontWeight={800} fill={TEKST}>
                Flyplass
            </text>

            {/* Det flyet ser rundt seg */}
            {beat === 0 && (
                <>
                    <circle cx={380} cy={410} r={170} fill="#ffffff" opacity={0.35} />
                    <ellipse cx={380} cy={400} rx={120} ry={60} fill="none" stroke={RAF} strokeWidth={4} strokeDasharray="14 10" />
                </>
            )}
            <motion.g
                initial={false}
                animate={{ x: flyPos.x, y: flyPos.y, rotate: beat === 0 ? 0 : 35 }}
                transition={{ duration: 2.2, ease: 'easeInOut' }}
            >
                <FlyOvenfra farge={RAF} s={1.2} />
            </motion.g>

            {/* Drivstoffmåleren */}
            <Drivstoff tom={beat >= 1} />

            {/* Angrepet et annet sted */}
            <Vis nar={beat >= 2}>
                <motion.g
                    initial={{ x: 1250, y: 120 }}
                    animate={{ x: 1250, y: 330 }}
                    transition={{ duration: 2.2, ease: 'easeOut' }}
                >
                    <g transform="rotate(90)">
                        <g transform="translate(0 -70)"><FlyOvenfra farge={TYSK} /></g>
                        <FlyOvenfra farge={TYSK} />
                        <g transform="translate(0 70)"><FlyOvenfra farge={TYSK} /></g>
                    </g>
                </motion.g>
                <rect x={1020} y={520} width={460} height={74} rx={16} fill="#ffffff" />
                <text x={1250} y={570} textAnchor="middle" fontSize={34} fontWeight={900} fill={ROD}>
                    Ingen jagerfly her
                </text>
            </Vis>
            <Vis nar={beat >= 3}>
                <rect x={180} y={540} width={420} height={110} rx={18} fill={TEKST} />
                <text x={390} y={590} textAnchor="middle" fontSize={34} fontWeight={900} fill="#ffffff">
                    Hvor kommer de?
                </text>
                <text x={390} y={632} textAnchor="middle" fontSize={30} fontWeight={700} fill="#cbd5e1">
                    Og når?
                </text>
            </Vis>
        </>
    );
}

function Drivstoff({ tom }: { tom: boolean }) {
    const cx = 1420;
    const cy = 800;
    const r = 80;
    const vinkel = tom ? Math.PI * 0.92 : Math.PI * 0.12;
    const x2 = cx - Math.cos(vinkel) * (r - 14);
    const y2 = cy - Math.sin(vinkel) * (r - 14);
    return (
        <g>
            <rect x={cx - 120} y={cy - 120} width={240} height={160} rx={18} fill="#ffffff" />
            <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="#e2e8f0" strokeWidth={16} />
            <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx - r * 0.7} ${cy - r * 0.71}`} fill="none" stroke={ROD} strokeWidth={16} />
            <motion.line
                x1={cx}
                y1={cy}
                initial={false}
                animate={{ x2, y2 }}
                transition={{ duration: 2, ease: 'easeInOut' }}
                stroke={TEKST}
                strokeWidth={7}
                strokeLinecap="round"
            />
            <circle cx={cx} cy={cy} r={10} fill={TEKST} />
            <text x={cx} y={cy + 32} textAnchor="middle" fontSize={24} fontWeight={800} fill={tom ? ROD : SVAK}>
                {tom ? 'Tomt: må lande' : 'Drivstoff'}
            </text>
        </g>
    );
}

/* ------------------------------------------------------------------ kjeden */

const LEDD_X = [250, 640, 1030, 1400];
const LEDD_Y = 470;

function Ledd({
    i,
    aktiv,
    nummer,
    tittel,
    tekst,
    children,
}: {
    i: number;
    aktiv: boolean;
    nummer?: string;
    tittel: string;
    tekst: string[];
    children: ReactNode;
}) {
    const x = LEDD_X[i];
    if (!aktiv) {
        return (
            <rect x={x - 160} y={LEDD_Y - 170} width={320} height={380} rx={24} fill="none" stroke="#94a3b8" strokeWidth={4} strokeDasharray="14 12" />
        );
    }
    return (
        <motion.g initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <rect x={x - 160} y={LEDD_Y - 170} width={320} height={380} rx={24} fill="#ffffff" />
            {nummer && (
                <>
                    <circle cx={x - 120} cy={LEDD_Y - 130} r={26} fill={TEKST} />
                    <text x={x - 120} y={LEDD_Y - 120} textAnchor="middle" fontSize={30} fontWeight={900} fill="#ffffff">
                        {nummer}
                    </text>
                </>
            )}
            <g transform={`translate(${x} ${LEDD_Y - 40})`}>{children}</g>
            <text x={x} y={LEDD_Y + 100} textAnchor="middle" fontSize={34} fontWeight={900} fill={TEKST}>
                {tittel}
            </text>
            {tekst.map((t, j) => (
                <text key={t} x={x} y={LEDD_Y + 142 + j * 34} textAnchor="middle" fontSize={25} fontWeight={700} fill={SVAK}>
                    {t}
                </text>
            ))}
        </motion.g>
    );
}

function Beskjed({ fra, til, vis }: { fra: number; til: number; vis: boolean }) {
    if (!vis) return null;
    const x1 = LEDD_X[fra] + 165;
    const x2 = LEDD_X[til] - 172;
    return (
        <g>
            <motion.line
                x1={x1}
                y1={LEDD_Y}
                y2={LEDD_Y}
                initial={{ x2: x1 }}
                animate={{ x2 }}
                transition={{ duration: 0.9 }}
                stroke={TEKST}
                strokeWidth={7}
                markerEnd="url(#kjede-pil)"
            />
        </g>
    );
}

function Mast() {
    return (
        <g>
            <path d="M -30 70 L -8 -80 L 8 -80 L 30 70" fill="none" stroke={TEKST} strokeWidth={6} />
            {[-40, -5, 30].map((y) => (
                <line key={y} x1={-24 + (y + 80) * -0.0} x2={24} y1={y} y2={y} stroke={TEKST} strokeWidth={4} />
            ))}
            <path d="M 18 -76 Q 40 -60 18 -44" fill="none" stroke={GRONN} strokeWidth={5} />
            <path d="M 30 -88 Q 64 -60 30 -32" fill="none" stroke={GRONN} strokeWidth={5} />
        </g>
    );
}

function Filterrom() {
    return (
        <g>
            <rect x={-90} y={-30} width={180} height={90} rx={8} fill="#d6c7a1" stroke="#8b7748" strokeWidth={4} />
            <path d="M -70 30 C -40 -20, 10 40, 60 -10" fill="none" stroke="#a3b87a" strokeWidth={12} opacity={0.7} />
            {[
                [-50, 0],
                [-10, 20],
                [30, -6],
                [55, 30],
            ].map(([x, y]) => (
                <circle key={`${x}`} cx={x} cy={y} r={9} fill={ROD} />
            ))}
            <rect x={-60} y={-80} width={120} height={36} rx={6} fill="#e2e8f0" />
            <line x1={-40} x2={40} y1={-62} y2={-62} stroke={SVAK} strokeWidth={4} />
        </g>
    );
}

function Sektor() {
    return (
        <g>
            <rect x={-70} y={-20} width={140} height={90} fill="#cbd5e1" stroke={SVAK} strokeWidth={4} />
            <path d="M -82 -20 L 0 -66 L 82 -20 Z" fill="#94a3b8" />
            <line x1={50} y1={-40} x2={50} y2={-96} stroke={TEKST} strokeWidth={4} />
            <circle cx={50} cy={-98} r={7} fill={ROD} />
            <rect x={-20} y={20} width={40} height={50} fill="#64748b" />
        </g>
    );
}

function Skvadron({ tar }: { tar: boolean }) {
    return (
        <motion.g initial={{ x: 0, y: 30 }} animate={tar ? { x: 0, y: -10 } : { x: 0, y: 30 }} transition={{ duration: 1.6, ease: 'easeOut' }}>
            <g transform="translate(-60 30) rotate(-20)"><FlyOvenfra farge={RAF} s={0.95} /></g>
            <g transform="translate(20 -10) rotate(-20)"><FlyOvenfra farge={RAF} s={0.95} /></g>
            <g transform="translate(70 50) rotate(-20)"><FlyOvenfra farge={RAF} s={0.95} /></g>
        </motion.g>
    );
}

function Kjeden({ beat }: { beat: number }) {
    return (
        <>
            <Ledd i={0} aktiv nummer="1" tittel="Radar" tekst={['ser flyene', 'over havet']}>
                <Mast />
            </Ledd>
            <Beskjed fra={0} til={1} vis />
            <Ledd i={1} aktiv nummer="2" tittel="Filterrom" tekst={['Bentley Priory:', 'ett samlet bilde']}>
                <Filterrom />
            </Ledd>
            <Beskjed fra={1} til={2} vis={beat >= 1} />
            <Ledd i={2} aktiv={beat >= 1} nummer="3" tittel="Sektorstasjon" tekst={['får vite hvor', 'angrepet kommer']}>
                <Sektor />
            </Ledd>
            <Beskjed fra={2} til={3} vis={beat >= 2} />
            <Ledd i={3} aktiv={beat >= 2} tittel="Skvadron" tekst={['jagerfly som', 'flyr sammen']}>
                <Skvadron tar={beat >= 2} />
            </Ledd>
            <Vis nar={beat >= 2} forsinkelse={1.2}>
                <rect x={480} y={760} width={640} height={80} rx={18} fill={TEKST} />
                <text x={800} y={812} textAnchor="middle" fontSize={34} fontWeight={900} fill="#ffffff">
                    Tar av når fienden er på vei
                </text>
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ blind */

const SJO = 650;
const KANT = 640;
const BAKKE = 590;
const MAST_X = 700;
const MAST_TOPP = 330;

function Blind({ beat }: { beat: number }) {
    const fly = beat === 0 ? { x: 260, y: 360 } : { x: 1080, y: 300 };
    const borte = beat >= 1;
    return (
        <>
            {/* Himmel, hav og land */}
            <rect x={0} y={0} width={B} height={H} fill="#dbe8f4" />
            <rect x={0} y={SJO} width={KANT + 20} height={H - SJO} fill={HAV} />
            <path d={`M ${KANT} ${H} L ${KANT} ${SJO} L ${KANT + 30} ${BAKKE} L 1180 ${BAKKE} Q 1260 ${BAKKE - 60} 1340 ${BAKKE} L ${B} ${BAKKE} L ${B} ${H} Z`} fill={LAND} stroke="#8fa86a" strokeWidth={4} />
            {beat < 5 && (
                <>
                    <text x={70} y={870} fontSize={32} fontWeight={800} fill="#1e3a5f" opacity={0.75}>
                        Havet
                    </text>
                    <text x={1420} y={BAKKE + 90} fontSize={32} fontWeight={800} fill="#3f5a22" opacity={0.85}>
                        Land
                    </text>
                </>
            )}

            {/* Strålen ser ut over havet */}
            <polygon points={`${MAST_X},${MAST_TOPP + 20} 0,170 0,520`} fill="url(#kjede-straale)" opacity={beat >= 4 ? 0.45 : 1} />

            {/* Masta */}
            <g transform={`translate(${MAST_X} ${BAKKE})`}>
                <path d={`M -26 0 L -6 ${MAST_TOPP - BAKKE} L 6 ${MAST_TOPP - BAKKE} L 26 0`} fill="none" stroke={TEKST} strokeWidth={6} />
                {[-60, -130, -200].map((y) => (
                    <line key={y} x1={-22 + (-y / 260) * 16} x2={22 - (-y / 260) * 16} y1={y} y2={y} stroke={TEKST} strokeWidth={4} />
                ))}
            </g>

            {/* Flyformasjonen */}
            <motion.g
                initial={false}
                animate={{ x: fly.x, y: fly.y, opacity: borte && beat < 3 ? 0.45 : 1 }}
                transition={{ duration: 2.4, ease: 'easeInOut' }}
            >
                <g transform="translate(0 0)"><FlySide farge={TYSK} /></g>
                <g transform="translate(90 -40)"><FlySide farge={TYSK} /></g>
                <g transform="translate(90 40)"><FlySide farge={TYSK} /></g>
            </motion.g>
            {beat === 0 && (
                <g>
                    <circle cx={300} cy={360} r={110} fill="none" stroke={GRONN} strokeWidth={6} />
                    <rect x={210} y={500} width={190} height={60} rx={14} fill="#ffffff" />
                    <text x={305} y={541} textAnchor="middle" fontSize={32} fontWeight={900} fill={GRONN}>
                        Sett!
                    </text>
                </g>
            )}
            {beat === 1 && (
                <g>
                    <rect x={940} y={175} width={420} height={70} rx={14} fill="#ffffff" />
                    <text x={1150} y={222} textAnchor="middle" fontSize={32} fontWeight={900} fill={ROD}>
                        ? Radaren ser dem ikke
                    </text>
                </g>
            )}

            {/* Lavt over havet */}
            <Vis nar={beat === 2}>
                <g transform={`translate(300 ${SJO - 34})`}>
                    <FlySide farge={TYSK} s={0.9} />
                </g>
                <rect x={140} y={SJO + 40} width={400} height={64} rx={14} fill="#ffffff" />
                <text x={340} y={SJO + 83} textAnchor="middle" fontSize={30} fontWeight={900} fill={ROD}>
                    Vanskelig å oppdage
                </text>
            </Vis>

            {/* Observatøren på åsen, med kikkert og telefon */}
            <Vis nar={beat >= 3}>
                <g transform={`translate(1260 ${BAKKE - 60})`}>
                    <rect x={-10} y={-70} width={20} height={70} rx={8} fill="#7c5c3b" />
                    <circle cx={0} cy={-86} r={18} fill="#e8c4a0" />
                    <rect x={-20} y={-104} width={30} height={12} rx={4} fill="#1f2937" transform="rotate(-25)" />
                </g>
                <line x1={1240} y1={BAKKE - 150} x2={1180} y2={330} stroke={GRONN} strokeWidth={4} strokeDasharray="10 10" />
                <line x1={1300} y1={BAKKE - 40} x2={1480} y2={BAKKE - 40} stroke={TEKST} strokeWidth={3} />
                <rect x={1470} y={BAKKE - 110} width={10} height={110} fill="#7c5c3b" />
                {beat < 5 && (
                    <text x={1475} y={BAKKE - 124} textAnchor="middle" fontSize={24} fontWeight={800} fill={TEKST}>
                        Telefon
                    </text>
                )}
                {beat === 3 && (
                    <>
                        <rect x={700} y={680} width={690} height={110} rx={18} fill="#ffffff" />
                        <text x={1045} y={728} textAnchor="middle" fontSize={32} fontWeight={900} fill={TEKST}>
                            Frivillige med kikkert og telefon
                        </text>
                        <text x={1045} y={768} textAnchor="middle" fontSize={26} fontWeight={700} fill={SVAK}>
                            melder fra om hvert fly de ser
                        </text>
                    </>
                )}
            </Vis>

            {/* Bombene bommer, masta står */}
            <Vis nar={beat === 4}>
                {[MAST_X - 110, MAST_X + 90, MAST_X + 190].map((x) => (
                    <ellipse key={x} cx={x} cy={BAKKE + 6} rx={40} ry={12} fill="#57534e" />
                ))}
                <rect x={MAST_X - 210} y={BAKKE + 60} width={420} height={110} rx={18} fill="#ffffff" />
                <text x={MAST_X} y={BAKKE + 108} textAnchor="middle" fontSize={30} fontWeight={900} fill={GRONN}>
                    Masta står
                </text>
                <text x={MAST_X} y={BAKKE + 146} textAnchor="middle" fontSize={26} fontWeight={700} fill={SVAK}>
                    som regel raskt reparert
                </text>
            </Vis>

            {/* Görings ord, på et eget kort */}
            <Vis nar={beat >= 5}>
                <rect x={0} y={0} width={B} height={H} fill="#0f172a" opacity={0.55} />
                <rect x={300} y={240} width={1000} height={420} rx={28} fill="#ffffff" />
                <text x={800} y={320} textAnchor="middle" fontSize={34} fontWeight={800} fill={SVAK}>
                    Hermann Göring skal ha sagt:
                </text>
                {['at det var tvilsomt om det var noen vits', 'i å angripe radarstasjonene mer'].map((t, i) => (
                    <text key={t} x={800} y={410 + i * 60} textAnchor="middle" fontSize={44} fontWeight={900} fill={TEKST}>
                        {t}
                    </text>
                ))}
                <text x={800} y={600} textAnchor="middle" fontSize={34} fontWeight={800} fill={GRONN}>
                    Ingen av dem var satt ut av spill.
                </text>
            </Vis>
        </>
    );
}
