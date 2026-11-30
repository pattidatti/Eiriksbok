import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Rutenettet fra artikkelen: antall guder bortover (én til venstre, mange til høyre) og
 * nærhet nedover (personlig og nær øverst, upersonlig kraft nederst). Et felt til høyre er
 * for den som ikke passer inn. Fire modus:
 * - akser: aksene tegnes opp, én etter én, og panteisme ytterst nederst.
 * - abrahamittiske: jødedom, kristendom og islam plasseres.
 * - indiske: hinduismen og norrøn religion plasseres, buddhismen havner utenfor.
 * - monster: alle kortene. Islam og sikhismen i samme kolonne, men i hver sin rute.
 */

type Modus = 'akser' | 'abrahamittiske' | 'indiske' | 'monster';

const B = 1600;
const H = 900;
// Rutenettet
const X0 = 230;
const X1 = 1150;
const XM = (X0 + X1) / 2;
const Y0 = 190;
const Y1 = 790;
const YM = (Y0 + Y1) / 2;
// Feltet utenfor
const UX0 = 1210;
const UX1 = 1570;

type Id = keyof typeof FARGE;

const KORT: Record<Id, { navn: string; x: number; y: number }> = {
    jodedom: { navn: 'Jødedom', x: 330, y: 270 },
    kristendom: { navn: 'Kristendom', x: 580, y: 270 },
    islam: { navn: 'Islam', x: 440, y: 400 },
    sikhisme: { navn: 'Sikhisme', x: 440, y: 640 },
    hinduisme: { navn: 'Hinduisme', x: 920, y: 660 },
    norron: { navn: 'Norrøn religion', x: 920, y: 320 },
    buddhisme: { navn: 'Buddhisme', x: (UX0 + UX1) / 2, y: 560 },
};

const TEKST: Record<Modus, string[]> = {
    akser: [
        'Første spørsmål: hvor mange?',
        'Leksikonet: et vesen over mennesket',
        'Gudsbildene varierer nesten uendelig',
        'Andre spørsmål: en person?',
        'Eller en kraft uten ansikt?',
        'Ytterst: panteisme',
    ],
    abrahamittiske: [
        'Jødedom, kristendom og islam',
        'Abrahamittiske: én gud',
        'Jødedommen',
        'Kristendommen',
        'Islam',
        'Profetene i Israel',
    ],
    indiske: [
        'Hinduismen',
        'Norrøn religion',
        'Buddhismen?',
        'Buddhismen',
        'Spørsmålet passer ikke',
    ],
    monster: [
        'Alle kortene',
        'Begge sier: én gud',
        'Ulikt: kan guden få form?',
        'Antallet sier ikke hva slags gud',
        'Buddhismen: passer ikke',
    ],
};

function Tekst({
    x,
    y,
    children,
    str = 34,
    farge = '#0f172a',
    anker = 'middle',
    vekt = 800,
}: {
    x: number;
    y: number;
    children: ReactNode;
    str?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    vekt?: number;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={vekt}
            fill={farge}
            stroke={farge === '#ffffff' ? 'none' : '#ffffff'}
            strokeWidth={str / 5}
            paintOrder="stroke"
        >
            {children}
        </text>
    );
}

function Inn({ children, forsinkelse = 0 }: { children: ReactNode; forsinkelse?: number }) {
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

/** Et kort med navnet til en tradisjon. Glir fra `fra` til plassen sin. */
function Kort({
    id,
    x,
    y,
    dempet = false,
    uthevet = false,
}: {
    id: Id;
    x: number;
    y: number;
    dempet?: boolean;
    uthevet?: boolean;
}) {
    const k = KORT[id];
    const bredde = Math.max(190, k.navn.length * 0.6 * 34 + 48);
    return (
        <motion.g
            initial={false}
            animate={{ x, y, opacity: dempet ? 0.35 : 1 }}
            transition={{ type: 'spring', stiffness: 90, damping: 18 }}
        >
            {uthevet && (
                <rect
                    x={-bredde / 2 - 12}
                    y={-44}
                    width={bredde + 24}
                    height={88}
                    rx={22}
                    fill="none"
                    stroke="#facc15"
                    strokeWidth={8}
                />
            )}
            <rect x={-bredde / 2} y={-32} width={bredde} height={64} rx={16} fill={FARGE[id]} />
            <text x={0} y={12} textAnchor="middle" fontSize={34} fontWeight={900} fill="#ffffff">
                {k.navn}
            </text>
        </motion.g>
    );
}

/** Rutenettet med aksene. I akser-modus tegnes den loddrette aksen først fra beat 2. */
function Nett({ vannrett = true, loddrett = true }: { vannrett?: boolean; loddrett?: boolean }) {
    return (
        <g>
            {loddrett && vannrett && (
                <rect
                    x={X0}
                    y={Y0}
                    width={X1 - X0}
                    height={Y1 - Y0}
                    rx={20}
                    fill="#ffffff"
                    opacity={0.75}
                />
            )}
            {loddrett && vannrett && (
                <>
                    <line x1={XM} y1={Y0} x2={XM} y2={Y1} stroke="#cbd5e1" strokeWidth={4} />
                    <line x1={X0} y1={YM} x2={X1} y2={YM} stroke="#cbd5e1" strokeWidth={4} />
                </>
            )}
            {vannrett && (
                <>
                    <line
                        x1={X0}
                        y1={Y1 + 30}
                        x2={X1}
                        y2={Y1 + 30}
                        stroke="#334155"
                        strokeWidth={5}
                        markerEnd="url(#gb-pil)"
                    />
                    <Tekst x={X0} y={Y1 + 80} anker="start">
                        Én gud
                    </Tekst>
                    <Tekst x={X1} y={Y1 + 80} anker="end">
                        Mange guder
                    </Tekst>
                </>
            )}
            {loddrett && (
                <>
                    <line
                        x1={X0 - 40}
                        y1={Y0}
                        x2={X0 - 40}
                        y2={Y1}
                        stroke="#334155"
                        strokeWidth={5}
                        markerEnd="url(#gb-pil)"
                    />
                    <g transform={`translate(${X0 - 70} ${(Y0 + YM) / 2}) rotate(-90)`}>
                        <Tekst x={0} y={0} str={32}>
                            Personlig og nær
                        </Tekst>
                    </g>
                    <g transform={`translate(${X0 - 70} ${(YM + Y1) / 2}) rotate(-90)`}>
                        <Tekst x={0} y={0} str={32}>
                            Upersonlig kraft
                        </Tekst>
                    </g>
                </>
            )}
        </g>
    );
}

function Utenfor({ lys = false }: { lys?: boolean }) {
    return (
        <Inn>
            <rect
                x={UX0}
                y={Y0}
                width={UX1 - UX0}
                height={Y1 - Y0}
                rx={20}
                fill={lys ? '#fef3c7' : '#f1f5f9'}
                stroke="#94a3b8"
                strokeWidth={4}
                strokeDasharray="14 10"
                opacity={0.9}
            />
            <Tekst x={(UX0 + UX1) / 2} y={Y0 + 70} str={32}>
                Passer ikke
            </Tekst>
            <Tekst x={(UX0 + UX1) / 2} y={Y0 + 112} str={32}>
                i rutenettet
            </Tekst>
        </Inn>
    );
}

/** En liten forklaring under et kort. */
function Merknad({
    x,
    y,
    children,
    farge = '#334155',
}: {
    x: number;
    y: number;
    children: string;
    farge?: string;
}) {
    return (
        <Inn forsinkelse={0.5}>
            <Tekst x={x} y={y} str={34} farge={farge} vekt={700}>
                {children}
            </Tekst>
        </Inn>
    );
}

/** Én prikk mot mange prikker langs den vannrette aksen. */
function Antall() {
    const mange = Array.from({ length: 14 }, (_, i) => ({
        x: 860 + (i % 7) * 40,
        y: 690 + Math.floor(i / 7) * 40,
    }));
    return (
        <Inn>
            <circle cx={X0 + 40} cy={710} r={22} fill="#f59e0b" />
            {mange.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={14} fill="#a855f7" />
            ))}
        </Inn>
    );
}

/** Et vesen over mennesket: en liten figur under, en større, lysende figur over. */
function Vesen() {
    return (
        <Inn>
            <circle cx={XM} cy={300} r={70} fill="#fde68a" opacity={0.6} />
            <circle cx={XM} cy={280} r={28} fill="#f59e0b" />
            <path d={`M ${XM - 40} 380 Q ${XM} 300 ${XM + 40} 380 Z`} fill="#f59e0b" />
            <circle cx={XM} cy={500} r={18} fill="#64748b" />
            <path d={`M ${XM - 26} 565 Q ${XM} 510 ${XM + 26} 565 Z`} fill="#64748b" />
            <Tekst x={XM + 90} y={300} anker="start" str={30}>
                gud
            </Tekst>
            <Tekst x={XM + 60} y={545} anker="start" str={30}>
                menneske
            </Tekst>
        </Inn>
    );
}

function Akser({ beat }: { beat: number }) {
    return (
        <g>
            <Nett vannrett loddrett={beat >= 2} />
            {beat <= 1 && <Antall />}
            {beat === 1 && <Vesen />}
            {beat === 2 && (
                <Inn>
                    <Tekst x={XM} y={YM + 40} str={150} farge="#64748b">
                        ?
                    </Tekst>
                </Inn>
            )}
            {beat === 3 && (
                <Inn>
                    {/* Snakkeboble: en person du kan snakke med */}
                    <rect x={XM - 200} y={240} width={400} height={130} rx={40} fill="#2563eb" />
                    <path
                        d={`M ${XM - 60} 365 L ${XM - 90} 420 L ${XM - 10} 365 Z`}
                        fill="#2563eb"
                    />
                    <Tekst x={XM} y={322} farge="#ffffff" str={40}>
                        Du kan be til den
                    </Tekst>
                </Inn>
            )}
            {beat === 4 && (
                <Inn>
                    {[160, 120, 80].map((r) => (
                        <circle key={r} cx={XM} cy={640} r={r} fill="#a5b4fc" opacity={0.25} />
                    ))}
                    <Tekst x={XM} y={655} str={36} farge="#3730a3">
                        uten ansikt
                    </Tekst>
                </Inn>
            )}
            {beat >= 5 && (
                <Inn>
                    <rect
                        x={X0}
                        y={Y1 - 90}
                        width={X1 - X0}
                        height={90}
                        rx={20}
                        fill="#6366f1"
                        opacity={0.85}
                    />
                    <Tekst x={XM} y={Y1 - 32} farge="#ffffff" str={38}>
                        Panteisme: alt er Gud
                    </Tekst>
                </Inn>
            )}
        </g>
    );
}

function Abrahamittiske({ beat }: { beat: number }) {
    // Før kortene får plass, står de i en rad midt i rutenettet.
    const rad: Record<'jodedom' | 'kristendom' | 'islam', { x: number; y: number }> = {
        jodedom: { x: (UX0 + UX1) / 2, y: YM - 120 },
        kristendom: { x: (UX0 + UX1) / 2, y: YM },
        islam: { x: (UX0 + UX1) / 2, y: YM + 120 },
    };
    const plass = (id: 'jodedom' | 'kristendom' | 'islam', fra: number) =>
        beat >= fra ? KORT[id] : rad[id];
    return (
        <g>
            <Nett />
            {beat === 1 && (
                <Inn>
                    <circle cx={(UX0 + UX1) / 2} cy={YM - 250} r={86} fill="#78350f" />
                    <Tekst x={(UX0 + UX1) / 2} y={YM - 240} farge="#ffffff" str={30}>
                        Abraham
                    </Tekst>
                </Inn>
            )}
            {(['jodedom', 'kristendom', 'islam'] as const).map((id, i) => {
                const p = plass(id, i + 2);
                return <Kort key={id} id={id} x={p.x} y={p.y} />;
            })}
            {beat === 2 && (
                <Merknad x={KORT.jodedom.x + 60} y={340}>
                    én, kan ikke deles
                </Merknad>
            )}
            {beat === 3 && (
                <Inn>
                    {[0, 1, 2].map((i) => (
                        <circle
                            key={i}
                            cx={KORT.kristendom.x - 40 + i * 40}
                            cy={330}
                            r={13}
                            fill={FARGE.kristendom}
                        />
                    ))}
                    <Tekst x={KORT.kristendom.x} y={385} str={32} vekt={700}>
                        én, viser seg på tre måter
                    </Tekst>
                </Inn>
            )}
            {beat === 4 && (
                <Merknad x={KORT.islam.x} y={KORT.islam.y + 70}>
                    én, kan ikke deles
                </Merknad>
            )}
            {beat >= 5 && (
                <Inn>
                    <rect
                        x={UX0}
                        y={YM - 130}
                        width={UX1 - UX0}
                        height={230}
                        rx={18}
                        fill="#fef3c7"
                    />
                    <Tekst x={(UX0 + UX1) / 2} y={YM - 70} str={30} farge="#78350f">
                        Profetene i Israel:
                    </Tekst>
                    <Tekst x={(UX0 + UX1) / 2} y={YM - 20} str={30} farge="#78350f">
                        Det du gjør mot
                    </Tekst>
                    <Tekst x={(UX0 + UX1) / 2} y={YM + 25} str={30} farge="#78350f">
                        naboen, gjør du
                    </Tekst>
                    <Tekst x={(UX0 + UX1) / 2} y={YM + 70} str={30} farge="#78350f">
                        mot Gud
                    </Tekst>
                </Inn>
            )}
        </g>
    );
}

function Indiske({ beat }: { beat: number }) {
    const buddhaPlass = beat >= 2 ? (beat === 2 ? { x: XM, y: YM } : KORT.buddhisme) : null;
    return (
        <g>
            <Nett />
            {beat >= 2 && <Utenfor lys={beat >= 4} />}
            {(['jodedom', 'kristendom', 'islam'] as const).map((id) => (
                <Kort key={id} id={id} x={KORT[id].x} y={KORT[id].y} dempet />
            ))}
            <Kort id="hinduisme" x={KORT.hinduisme.x} y={KORT.hinduisme.y} dempet={beat >= 2} />
            {beat === 0 && (
                <Inn>
                    <ellipse
                        cx={KORT.hinduisme.x}
                        cy={KORT.hinduisme.y}
                        rx={210}
                        ry={110}
                        fill="#f9a8d4"
                        opacity={0.3}
                    />
                    <Tekst x={KORT.hinduisme.x} y={KORT.hinduisme.y + 82} str={34} vekt={700}>
                        bak gudene: brahman
                    </Tekst>
                </Inn>
            )}
            {beat >= 1 && (
                <Kort id="norron" x={KORT.norron.x} y={KORT.norron.y} dempet={beat >= 2} />
            )}
            {beat === 1 && (
                <Merknad x={KORT.norron.x} y={KORT.norron.y + 72}>
                    familie: krangler og kan dø
                </Merknad>
            )}
            {buddhaPlass && (
                <Kort id="buddhisme" x={buddhaPlass.x} y={buddhaPlass.y} uthevet={beat === 2} />
            )}
            {beat === 2 && (
                <Inn>
                    <Tekst x={XM} y={YM - 70} str={34}>
                        Én? Mange?
                    </Tekst>
                </Inn>
            )}
            {beat >= 3 && (
                <Inn>
                    <Tekst x={KORT.buddhisme.x} y={KORT.buddhisme.y + 84} str={32} vekt={700}>
                        Buddha: en lærer,
                    </Tekst>
                    <Tekst x={KORT.buddhisme.x} y={KORT.buddhisme.y + 124} str={32} vekt={700}>
                        ikke en gud
                    </Tekst>
                </Inn>
            )}
            {beat >= 4 && (
                <Inn>
                    <Tekst x={KORT.buddhisme.x} y={KORT.buddhisme.y - 90} str={110} farge="#b45309">
                        ?
                    </Tekst>
                </Inn>
            )}
        </g>
    );
}

function Monster({ beat }: { beat: number }) {
    const alle = Object.keys(KORT) as Id[];
    const par = beat >= 1 && beat <= 3;
    return (
        <g>
            <motion.g initial={false} animate={{ opacity: beat >= 4 ? 0.35 : 1 }}>
                <Nett />
            </motion.g>
            <Utenfor lys={beat >= 4} />
            {par && (
                <Inn>
                    <rect
                        x={KORT.islam.x - 130}
                        y={Y0 + 8}
                        width={260}
                        height={Y1 - Y0 - 16}
                        rx={20}
                        fill="#fde68a"
                        opacity={0.35}
                    />
                </Inn>
            )}
            {beat === 3 && (
                <Inn>
                    <line
                        x1={KORT.hinduisme.x}
                        y1={KORT.hinduisme.y - 40}
                        x2={KORT.hinduisme.x}
                        y2={YM - 60}
                        stroke={FARGE.hinduisme}
                        strokeWidth={6}
                        strokeDasharray="14 10"
                        markerEnd="url(#gb-pil)"
                    />
                    <Tekst
                        x={KORT.hinduisme.x + 30}
                        y={YM + 40}
                        anker="start"
                        str={34}
                        farge={FARGE.hinduisme}
                    >
                        flere syn
                    </Tekst>
                </Inn>
            )}
            {alle.map((id) => (
                <Kort
                    key={id}
                    id={id}
                    x={KORT[id].x}
                    y={KORT[id].y}
                    dempet={
                        (par && id !== 'islam' && id !== 'sikhisme') ||
                        (beat >= 4 && id !== 'buddhisme')
                    }
                    uthevet={
                        (par && (id === 'islam' || id === 'sikhisme')) ||
                        (beat >= 4 && id === 'buddhisme')
                    }
                />
            ))}
            {beat === 2 && (
                <Inn>
                    <line
                        x1={KORT.islam.x + 160}
                        y1={KORT.islam.y + 20}
                        x2={KORT.islam.x + 160}
                        y2={KORT.sikhisme.y - 30}
                        stroke="#0f172a"
                        strokeWidth={6}
                        markerEnd="url(#gb-pil)"
                    />
                    <Tekst x={KORT.islam.x + 190} y={YM - 10} anker="start" str={36}>
                        Gud med trekk
                    </Tekst>
                    <Tekst x={KORT.islam.x + 190} y={YM + 50} anker="start" str={36}>
                        Gud uten form
                    </Tekst>
                </Inn>
            )}
            {beat >= 4 && (
                <Inn>
                    <Tekst x={(X0 + X1) / 2} y={YM + 10} str={44} farge="#334155">
                        Et kart for noe annet?
                    </Tekst>
                </Inn>
            )}
        </g>
    );
}

export function GudsbildeRutenett({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'akser';
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#e2e8f0' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    <marker
                        id="gb-pil"
                        viewBox="0 0 10 10"
                        refX="6"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto-start-reverse"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#334155" />
                    </marker>
                </defs>
                <AnimatePresence mode="wait">
                    <motion.g key={modus} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        {modus === 'akser' && <Akser beat={beat} />}
                        {modus === 'abrahamittiske' && <Abrahamittiske beat={beat} />}
                        {modus === 'indiske' && <Indiske beat={beat} />}
                        {modus === 'monster' && <Monster beat={beat} />}
                    </motion.g>
                </AnimatePresence>
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
