import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { FARGE, bolgeSti } from './felles';
import { ElektroniskOverskrift } from './ElektroniskOverskrift';

/**
 * Lyden som strøm, tegnet i 2D.
 *
 * «analog»: hva elektronisk musikk er. En bølge som bearbeides (lysere, mørkere, raskere,
 * sløyfe), analog lyd som strøm og bånd mot digital lyd som tall.
 * «oscillator»: oscillatoren lager svingninger, høyttaleren gjør dem til lyd. Sinus, firkant
 * og sagtann.
 * «filter»: filteret som runder av bølgen (puta over høyttaleren), envelopen (smell eller glid),
 * Moogs fire knapper og to lyder fra de samme byggeklossene.
 * «program»: synthen blir et program på en datamaskin, og et menneske velger.
 */

type Modus = 'analog' | 'oscillator' | 'filter' | 'program';

const B = 1600;
const H = 900;

const OVERSKRIFTER: Record<Modus, string[]> = {
    analog: [
        'Laget eller bearbeidet med elektronisk utstyr',
        'Bearbeidet: endret etterpå',
        'Analogt: strøm som svinger',
        'Digitalt: tall i en datamaskin',
        'Siden 1990-tallet: mest digitalt',
        'Ikke én sjanger, men en måte å lage lyd på',
    ],
    oscillator: ['Alt starter med en oscillator', 'Fra strøm til lydbølger', 'Sinusbølge', 'Firkant og sagtann'],
    filter: [
        'Filteret',
        'En pute over høyttaleren',
        'Envelope: lyden over tid',
        'Smell eller glid?',
        'Moog: styring med fire knapper',
        'Samme byggeklosser, ulik lyd',
    ],
    program: [
        'Før: studio og store maskiner',
        'Slutten av 1990-tallet: synth som program',
        'Last ned, og lær på YouTube',
        'En poplåt i dag',
        'Et menneske velger',
    ],
};

const BAKGRUNN: Record<Modus, string> = {
    analog: '#0f172a',
    oscillator: '#ecfeff',
    filter: '#fff7ed',
    program: '#e0e7ff',
};

/** Vises fra en beat (med inntoning). Returnerer null når den er skjult (guiden §3c punkt 53). */
function Vis({ nar, children, forsinkelse = 0.3 }: { nar: boolean; children: ReactNode; forsinkelse?: number }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: forsinkelse }}>
            {children}
        </motion.g>
    );
}

function Tekst({
    x,
    y,
    children,
    storrelse = 40,
    farge = FARGE.tekst,
    anker = 'middle',
    vekt = 800,
    kontur = '#ffffff',
}: {
    x: number;
    y: number;
    children: ReactNode;
    storrelse?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    vekt?: number;
    kontur?: string;
}) {
    return (
        <text
            x={x}
            y={y}
            fontSize={storrelse}
            fontWeight={vekt}
            fill={farge}
            textAnchor={anker}
            stroke={kontur}
            strokeWidth={8}
            paintOrder="stroke"
        >
            {children}
        </text>
    );
}

/** Et kort (rect) med tekst i midten. Bredden regnes ut fra teksten (guiden §3c punkt 29). */
function Boks({
    x,
    y,
    tekst,
    farge,
    storrelse = 40,
    fyll = '#ffffff',
    tekstfarge,
}: {
    x: number;
    y: number;
    tekst: string;
    farge: string;
    storrelse?: number;
    fyll?: string;
    tekstfarge?: string;
}) {
    const b = tekst.length * storrelse * 0.62 + 60;
    const h = storrelse * 1.9;
    return (
        <g>
            <rect x={x - b / 2} y={y - h / 2} width={b} height={h} rx={18} fill={fyll} stroke={farge} strokeWidth={6} />
            <text
                x={x}
                y={y + storrelse * 0.35}
                fontSize={storrelse}
                fontWeight={800}
                fill={tekstfarge ?? farge}
                textAnchor="middle"
            >
                {tekst}
            </text>
        </g>
    );
}

function Bolge({
    d,
    farge,
    bredde = 8,
    tegn = true,
}: {
    d: string;
    farge: string;
    bredde?: number;
    tegn?: boolean;
}) {
    return (
        <motion.path
            d={d}
            fill="none"
            stroke={farge}
            strokeWidth={bredde}
            strokeLinejoin="round"
            strokeLinecap="round"
            initial={{ pathLength: tegn ? 0 : 1 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, delay: 0.3 }}
        />
    );
}

/** En jevn bølge som starter skarp og ender rund: summen av noen få deltoner. */
function rundBolge(x0: number, y0: number, bredde: number, hoyde: number, perioder: number, deltoner: number) {
    const pts: string[] = [];
    for (let i = 0; i <= 300; i++) {
        const u = i / 300;
        let y = 0;
        for (let k = 1; k <= deltoner; k++) y += Math.sin(u * perioder * Math.PI * 2 * k) / k;
        pts.push(`${(x0 + u * bredde).toFixed(1)} ${(y0 - y * hoyde * 0.62).toFixed(1)}`);
    }
    return `M ${pts.join(' L ')}`;
}

function Hoyttaler({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x={-90} y={-130} width={180} height={260} rx={20} fill="#1f2937" />
            <circle cx={0} cy={-55} r={36} fill="#475569" />
            <circle cx={0} cy={45} r={62} fill="#475569" />
            <circle cx={0} cy={45} r={22} fill="#1f2937" />
        </g>
    );
}

function Knapp({ x, y, vinkel, farge, r = 60 }: { x: number; y: number; vinkel: number; farge: string; r?: number }) {
    const a = ((vinkel - 90) * Math.PI) / 180;
    return (
        <g>
            <circle cx={x} cy={y} r={r} fill="#1f2937" stroke={farge} strokeWidth={8} />
            <line
                x1={x}
                y1={y}
                x2={x + Math.cos(a) * (r - 14)}
                y2={y + Math.sin(a) * (r - 14)}
                stroke="#ffffff"
                strokeWidth={9}
                strokeLinecap="round"
            />
        </g>
    );
}

/* ----------------------------------------------------------------- analog */

function Analog({ beat }: { beat: number }) {
    const lys = '#5eead4';
    return (
        <g>
            {beat === 0 && (
                <g>
                    <Bolge d={rundBolge(220, 470, 1160, 150, 4, 3)} farge={lys} bredde={10} />
                    <Tekst x={800} y={760} farge="#e2e8f0" kontur="#0f172a" storrelse={44}>
                        lyd som strøm i en ledning
                    </Tekst>
                </g>
            )}
            {beat === 1 &&
                [
                    { navn: 'lysere', d: bolgeSti('sinus', 0, 0, 280, 60, 9) },
                    { navn: 'mørkere', d: bolgeSti('sinus', 0, 0, 280, 60, 2.5) },
                    { navn: 'raskere', d: bolgeSti('sinus', 0, 0, 160, 60, 4) },
                    { navn: 'i sløyfe', d: bolgeSti('sinus', 0, 0, 160, 60, 2) },
                ].map((p, i) => (
                    <motion.g
                        key={p.navn}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.4 }}
                        transform={`translate(${130 + i * 355} 300)`}
                    >
                        <rect x={0} y={0} width={320} height={330} rx={24} fill="#1e293b" stroke={lys} strokeWidth={4} />
                        <g transform={`translate(20 150)`}>
                            <path d={p.d} fill="none" stroke={lys} strokeWidth={7} />
                        </g>
                        {p.navn === 'raskere' && (
                            <path d="M 200 150 L 270 150 M 250 130 L 272 150 L 250 170" stroke="#facc15" strokeWidth={8} fill="none" strokeLinecap="round" />
                        )}
                        {p.navn === 'i sløyfe' && (
                            <path
                                d="M 200 120 A 50 50 0 1 1 200 190"
                                stroke="#facc15"
                                strokeWidth={8}
                                fill="none"
                                strokeLinecap="round"
                                markerEnd="url(#el-pil)"
                            />
                        )}
                        <text x={160} y={290} fontSize={44} fontWeight={800} fill="#f8fafc" textAnchor="middle">
                            {p.navn}
                        </text>
                    </motion.g>
                ))}
            {beat >= 2 && (
                <g opacity={beat === 4 ? 0.55 : 1}>
                    <rect x={90} y={200} width={680} height={560} rx={28} fill="#1e293b" stroke={lys} strokeWidth={5} />
                    <text x={430} y={290} fontSize={48} fontWeight={900} fill={lys} textAnchor="middle">
                        Analogt
                    </text>
                    <Bolge d={rundBolge(140, 450, 580, 90, 3, 3)} farge={lys} bredde={8} tegn={beat === 2} />
                    {/* Et bånd mellom to spoler. */}
                    <g transform="translate(430 640)">
                        <circle cx={-150} cy={0} r={52} fill="none" stroke="#e2e8f0" strokeWidth={8} />
                        <circle cx={150} cy={0} r={52} fill="none" stroke="#e2e8f0" strokeWidth={8} />
                        <line x1={-150} y1={52} x2={150} y2={52} stroke="#b45309" strokeWidth={8} />
                        <text x={0} y={16} fontSize={38} fontWeight={800} fill="#e2e8f0" textAnchor="middle">
                            bånd
                        </text>
                    </g>
                </g>
            )}
            {beat >= 3 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                    <rect
                        x={830}
                        y={200}
                        width={680}
                        height={560}
                        rx={28}
                        fill="#1e293b"
                        stroke={beat === 4 ? '#facc15' : '#a78bfa'}
                        strokeWidth={beat === 4 ? 10 : 5}
                    />
                    <text x={1170} y={290} fontSize={48} fontWeight={900} fill="#c4b5fd" textAnchor="middle">
                        Digitalt
                    </text>
                    {/* Samme bølge, målt i trinn: hver stolpe er ett tall. */}
                    {Array.from({ length: 24 }, (_, i) => {
                        const u = (i + 0.5) / 24;
                        let y = 0;
                        for (let k = 1; k <= 3; k++) y += Math.sin(u * 3 * Math.PI * 2 * k) / k;
                        const h = Math.round(y * 4) * 14;
                        return (
                            <rect
                                key={i}
                                x={880 + i * 24}
                                y={h > 0 ? 450 - h : 450}
                                width={18}
                                height={Math.max(4, Math.abs(h))}
                                fill="#a78bfa"
                            />
                        );
                    })}
                    <text x={1170} y={660} fontSize={40} fontWeight={800} fill="#e2e8f0" textAnchor="middle">
                        hver stolpe er et tall
                    </text>
                </motion.g>
            )}
            <Vis nar={beat === 4}>
                <Tekst x={430} y={835} farge="#fde68a" kontur="#0f172a" storrelse={38}>
                    mange liker fortsatt analog lyd
                </Tekst>
                <Tekst x={1170} y={835} farge="#fde68a" kontur="#0f172a" storrelse={38}>
                    det meste i dag
                </Tekst>
            </Vis>
            <Vis nar={beat === 5}>
                <Tekst x={800} y={835} farge="#e2e8f0" kontur="#0f172a" storrelse={40}>
                    begge brukes, fra konsertsalen til klubben
                </Tekst>
            </Vis>
        </g>
    );
}

/* ----------------------------------------------------------------- oscillator */

function Oscillator({ beat }: { beat: number }) {
    const farge = FARGE.strom;
    return (
        <g>
            {/* Oscillatoren. */}
            <rect x={90} y={330} width={330} height={240} rx={24} fill="#134e4a" />
            <text x={255} y={430} fontSize={44} fontWeight={900} fill="#ccfbf1" textAnchor="middle">
                Oscillator
            </text>
            <circle cx={255} cy={500} r={26} fill="#5eead4" />
            {/* Ledningen til høyttaleren. */}
            <line x1={420} y1={450} x2={1210} y2={450} stroke="#94a3b8" strokeWidth={6} />
            <Hoyttaler x={1300} y={450} />
            {beat === 0 && (
                <Tekst x={815} y={420} storrelse={40} farge={FARGE.dempet}>
                    ingen strenger, ingen luft
                </Tekst>
            )}
            {beat === 1 && (
                <g>
                    <Bolge d={rundBolge(440, 450, 760, 70, 6, 1)} farge={farge} />
                    <Tekst x={820} y={330} storrelse={40} farge={farge}>
                        svingninger i strømmen
                    </Tekst>
                    {[50, 85, 120].map((r, i) => (
                        <motion.path
                            key={r}
                            d={`M ${1400 + r * 0.3} ${450 - r} A ${r} ${r} 0 0 1 ${1400 + r * 0.3} ${450 + r}`}
                            fill="none"
                            stroke={farge}
                            strokeWidth={8}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.2 + i * 0.3 }}
                        />
                    ))}
                    <Tekst x={1300} y={690} storrelse={40} farge={farge}>
                        lydbølger
                    </Tekst>
                </g>
            )}
            {beat === 2 && (
                <g>
                    <rect x={470} y={250} width={700} height={400} rx={24} fill="#ffffff" stroke={farge} strokeWidth={5} />
                    <Bolge d={bolgeSti('sinus', 510, 450, 620, 120, 3)} farge={farge} bredde={10} />
                    <Tekst x={820} y={740} storrelse={44} farge={farge}>
                        Sinus: rund og myk
                    </Tekst>
                </g>
            )}
            {beat >= 3 && (
                <g>
                    <rect x={470} y={170} width={700} height={300} rx={24} fill="#ffffff" stroke="#7c3aed" strokeWidth={5} />
                    <Bolge d={bolgeSti('firkant', 520, 345, 600, 70, 3)} farge="#7c3aed" bredde={9} />
                    <text x={820} y={225} fontSize={38} fontWeight={800} fill="#7c3aed" textAnchor="middle">
                        Firkant
                    </text>
                    <rect x={470} y={500} width={700} height={300} rx={24} fill="#ffffff" stroke="#ea580c" strokeWidth={5} />
                    <Bolge d={bolgeSti('sagtann', 520, 685, 600, 70, 3)} farge="#ea580c" bredde={9} />
                    <text x={820} y={555} fontSize={38} fontWeight={800} fill="#ea580c" textAnchor="middle">
                        Sagtann
                    </text>
                    <Vis nar forsinkelse={1.4}>
                        <Tekst x={255} y={680} storrelse={38} farge={FARGE.tekst}>
                            skarpe kanter:
                        </Tekst>
                        <Tekst x={255} y={730} storrelse={38} farge={FARGE.tekst}>
                            mange lyse
                        </Tekst>
                        <Tekst x={255} y={780} storrelse={38} farge={FARGE.tekst}>
                            ekstratoner
                        </Tekst>
                    </Vis>
                </g>
            )}
        </g>
    );
}

/* ----------------------------------------------------------------- filter */

function Pute() {
    return (
        <g>
            <path
                d="M 1010 250 Q 1180 200 1350 250 Q 1400 450 1350 650 Q 1180 700 1010 650 Q 960 450 1010 250 Z"
                fill="#fbcfe8"
                stroke="#be185d"
                strokeWidth={6}
            />
            {[
                [1030, 270],
                [1330, 270],
                [1030, 630],
                [1330, 630],
            ].map(([x, y]) => (
                <circle key={`${x}${y}`} cx={x} cy={y} r={10} fill="#be185d" />
            ))}
        </g>
    );
}

function Filter({ beat }: { beat: number }) {
    const varm = '#ea580c';
    const myk = FARGE.strom;
    if (beat <= 1) {
        return (
            <g>
                {beat === 0 ? (
                    <g>
                        <path d={bolgeSti('sagtann', 110, 450, 380, 110, 3)} fill="none" stroke={varm} strokeWidth={9} />
                        <Tekst x={300} y={650} storrelse={40} farge={varm}>
                            skarp lyd
                        </Tekst>
                        <rect x={590} y={330} width={420} height={240} rx={28} fill="#7c2d12" />
                        <text x={800} y={465} fontSize={52} fontWeight={900} fill="#ffedd5" textAnchor="middle">
                            Filter
                        </text>
                        <line x1={500} y1={450} x2={585} y2={450} stroke="#94a3b8" strokeWidth={6} />
                        <line x1={1015} y1={450} x2={1090} y2={450} stroke="#94a3b8" strokeWidth={6} />
                        <Bolge d={rundBolge(1100, 450, 380, 110, 3, 1)} farge={myk} bredde={9} />
                        <Tekst x={1290} y={650} storrelse={40} farge={myk}>
                            mykere og rundere
                        </Tekst>
                        <Tekst x={800} y={730} storrelse={38} farge={FARGE.dempet}>
                            tar bort de lyseste delene
                        </Tekst>
                    </g>
                ) : (
                    <g>
                        <Hoyttaler x={1180} y={450} s={1.4} />
                        <motion.g initial={{ y: -260, opacity: 0 }} animate={{ y: 0, opacity: 0.82 }} transition={{ duration: 0.9, delay: 0.4 }}>
                            <Pute />
                        </motion.g>
                        <Tekst x={480} y={400} storrelse={48} farge="#be185d">
                            Som en pute
                        </Tekst>
                        <Tekst x={480} y={470} storrelse={48} farge="#be185d">
                            over høyttaleren
                        </Tekst>
                        <path d={rundBolge(250, 620, 460, 70, 2, 1)} fill="none" stroke={myk} strokeWidth={8} />
                    </g>
                )}
            </g>
        );
    }
    if (beat <= 3) {
        // Envelopen: styrke opp, tid bortover.
        const x0 = 260;
        const y0 = 740;
        const smell = `M ${x0} ${y0} L ${x0 + 40} ${y0 - 420} Q ${x0 + 120} ${y0 - 120} ${x0 + 520} ${y0}`;
        const glid = `M ${x0} ${y0} Q ${x0 + 600} ${y0 - 60} ${x0 + 760} ${y0 - 380} L ${x0 + 1040} ${y0 - 380} L ${x0 + 1120} ${y0}`;
        return (
            <g>
                <line x1={x0} y1={y0} x2={x0 + 1180} y2={y0} stroke="#334155" strokeWidth={6} />
                <line x1={x0} y1={y0} x2={x0} y2={y0 - 520} stroke="#334155" strokeWidth={6} />
                <Tekst x={x0 + 1180} y={y0 + 60} anker="end" storrelse={40} farge="#334155">
                    tid
                </Tekst>
                <Tekst x={x0 - 20} y={y0 - 540} anker="start" storrelse={40} farge="#334155">
                    styrke
                </Tekst>
                {beat === 2 && (
                    <g>
                        <Bolge d={`M ${x0} ${y0} L ${x0 + 200} ${y0 - 380} L ${x0 + 700} ${y0 - 300} L ${x0 + 900} ${y0}`} farge="#334155" bredde={8} />
                        <Tekst x={x0 + 560} y={y0 - 420} storrelse={40} farge="#334155">
                            hvordan lyden endrer seg
                        </Tekst>
                    </g>
                )}
                {beat === 3 && (
                    <g>
                        <Bolge d={smell} farge={varm} bredde={10} />
                        <Tekst x={x0 + 90} y={y0 - 470} storrelse={40} farge={varm} anker="start">
                            smeller rett på: tromme
                        </Tekst>
                        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
                            <path d={glid} fill="none" stroke={myk} strokeWidth={10} strokeLinejoin="round" />
                            <Tekst x={x0 + 880} y={y0 - 430} storrelse={40} farge={myk}>
                                glir sakte inn: fiolin
                            </Tekst>
                        </motion.g>
                    </g>
                )}
            </g>
        );
    }
    if (beat === 4) {
        return (
            <g>
                <rect x={260} y={260} width={1080} height={420} rx={30} fill="#a16207" />
                <rect x={300} y={300} width={1000} height={340} rx={20} fill="#1f2937" />
                {[0, 1, 2, 3].map((i) => (
                    <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.35 }}>
                        <Knapp x={440 + i * 240} y={470} vinkel={-100 + i * 70} farge="#facc15" r={74} />
                    </motion.g>
                ))}
                <Tekst x={800} y={780} storrelse={40} farge={FARGE.tekst}>
                    styrer hvordan lyden endrer seg over tid
                </Tekst>
            </g>
        );
    }
    // Tre byggeklosser, to lyder.
    const klosser = ['Bølge', 'Filter', 'Envelope'];
    return (
        <g>
            {klosser.map((k, i) => (
                <Boks key={k} x={260} y={290 + i * 160} tekst={k} farge="#334155" storrelse={42} />
            ))}
            <path d="M 460 450 L 620 300 M 460 450 L 620 620" stroke="#94a3b8" strokeWidth={8} fill="none" />
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                <rect x={650} y={180} width={850} height={250} rx={24} fill="#ffffff" stroke="#4c1d95" strokeWidth={6} />
                <path d={bolgeSti('sagtann', 700, 315, 440, 70, 3)} fill="none" stroke="#4c1d95" strokeWidth={14} />
                <text x={1330} y={330} fontSize={46} fontWeight={900} fill="#4c1d95" textAnchor="middle">
                    Fet bass
                </text>
            </motion.g>
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.0 }}>
                <rect x={650} y={500} width={850} height={250} rx={24} fill="#ffffff" stroke={myk} strokeWidth={6} />
                <path d={bolgeSti('sinus', 690, 625, 360, 50, 4)} fill="none" stroke={myk} strokeWidth={6} opacity={0.8} />
                <text x={1300} y={610} fontSize={42} fontWeight={900} fill={myk} textAnchor="middle">
                    Myk
                </text>
                <text x={1300} y={665} fontSize={42} fontWeight={900} fill={myk} textAnchor="middle">
                    drømmeklang
                </text>
            </motion.g>
        </g>
    );
}

/* ----------------------------------------------------------------- program */

function Laptop({ children }: { children?: ReactNode }) {
    return (
        <g>
            <rect x={470} y={210} width={660} height={430} rx={22} fill="#334155" />
            <rect x={495} y={235} width={610} height={380} rx={8} fill="#0f172a" />
            <path d="M 400 650 L 1200 650 L 1240 700 L 360 700 Z" fill="#94a3b8" />
            {children}
        </g>
    );
}

function Program({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <g>
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                    <rect x={130} y={240} width={620} height={460} rx={28} fill="#ffffff" stroke={FARGE.ekte} strokeWidth={6} />
                    <circle cx={330} cy={420} r={80} fill="none" stroke="#334155" strokeWidth={12} />
                    <circle cx={550} cy={420} r={80} fill="none" stroke="#334155" strokeWidth={12} />
                    <line x1={330} y1={500} x2={550} y2={500} stroke="#b45309" strokeWidth={10} />
                    <text x={440} y={600} fontSize={42} fontWeight={900} fill={FARGE.ekte} textAnchor="middle">
                        Schaeffer:
                    </text>
                    <text x={440} y={655} fontSize={42} fontWeight={900} fill={FARGE.ekte} textAnchor="middle">
                        et radiostudio
                    </text>
                </motion.g>
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
                    <rect x={850} y={240} width={620} height={460} rx={28} fill="#ffffff" stroke={FARGE.strom} strokeWidth={6} />
                    <rect x={960} y={310} width={400} height={170} rx={14} fill="#a16207" />
                    {[0, 1, 2, 3, 4].map((i) => (
                        <circle key={i} cx={1010 + i * 75} cy={395} r={22} fill="#e5e7eb" />
                    ))}
                    <rect x={960} y={490} width={400} height={50} fill="#f8fafc" stroke="#334155" strokeWidth={4} />
                    <text x={1160} y={610} fontSize={42} fontWeight={900} fill={FARGE.strom} textAnchor="middle">
                        Moog-synthen:
                    </text>
                    <text x={1160} y={665} fontSize={42} fontWeight={900} fill={FARGE.strom} textAnchor="middle">
                        stor og dyr
                    </text>
                </motion.g>
            </g>
        );
    }
    return (
        <g>
            <Laptop>
                {beat === 1 && (
                    <g>
                        <rect x={530} y={270} width={540} height={310} rx={12} fill="#a16207" />
                        <rect x={550} y={290} width={500} height={170} rx={8} fill="#1f2937" />
                        {[0, 1, 2, 3].map((i) => (
                            <Knapp key={i} x={610 + i * 125} y={375} vinkel={-60 + i * 50} farge="#facc15" r={38} />
                        ))}
                        <rect x={550} y={480} width={500} height={80} fill="#f8fafc" />
                        {Array.from({ length: 8 }, (_, i) => (
                            <rect key={i} x={575 + i * 60} y={480} width={22} height={48} fill="#111827" />
                        ))}
                    </g>
                )}
                {beat === 2 && (
                    <g>
                        <rect x={600} y={300} width={400} height={240} rx={22} fill="#dc2626" />
                        <path d="M 760 360 L 870 420 L 760 480 Z" fill="#ffffff" />
                    </g>
                )}
                {beat === 3 &&
                    ['Bass', 'Trommer', 'Lydflater'].map((navn, i) => (
                        <g key={navn}>
                            <text x={520} y={318 + i * 110} fontSize={38} fontWeight={800} fill="#e2e8f0">
                                {navn}
                            </text>
                            {[0, 1, 2].map((k) => (
                                <motion.rect
                                    key={k}
                                    x={520 + k * 190}
                                    y={335 + i * 110}
                                    width={170}
                                    height={40}
                                    rx={8}
                                    fill={['#a78bfa', '#2dd4bf', '#f472b6'][i]}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.3 + (i * 3 + k) * 0.12 }}
                                />
                            ))}
                        </g>
                    ))}
            </Laptop>
            <Vis nar={beat === 2}>
                <g>
                    <path d="M 1350 230 L 1350 420 M 1290 360 L 1350 420 L 1410 360" stroke={FARGE.norge} strokeWidth={14} fill="none" strokeLinecap="round" />
                    <Tekst x={1350} y={500} storrelse={40} farge={FARGE.norge}>
                        last ned
                    </Tekst>
                </g>
            </Vis>
            <Vis nar={beat === 1}>
                <Tekst x={1340} y={420} storrelse={40} farge={FARGE.strom}>
                    bare et program
                </Tekst>
            </Vis>
            <Vis nar={beat === 3}>
                <Tekst x={800} y={800} storrelse={38} farge={FARGE.tekst}>
                    ganske sannsynlig laget i en datamaskin
                </Tekst>
            </Vis>
            {beat === 4 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                    {[
                        { navn: 'bølgen', x: 640 },
                        { navn: 'filteret', x: 800 },
                        { navn: 'oppbyggingen', x: 960 },
                    ].map((k, i) => (
                        <g key={k.navn}>
                            <Knapp x={k.x} y={430} vinkel={-50 + i * 60} farge="#facc15" r={54} />
                        </g>
                    ))}
                    <Tekst x={800} y={790} storrelse={40} farge={FARGE.tekst}>
                        noen velger bølgen, filteret og oppbyggingen
                    </Tekst>
                    {/* Hånden som skrur. */}
                    <g transform="translate(1035 470) rotate(-20)">
                        <rect x={0} y={0} width={70} height={110} rx={30} fill="#e0b48c" stroke="#7c2d12" strokeWidth={4} />
                        <rect x={8} y={-50} width={26} height={70} rx={13} fill="#e0b48c" stroke="#7c2d12" strokeWidth={4} />
                    </g>
                </motion.g>
            )}
        </g>
    );
}

export function ElektroniskBolge({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'oscillator';
    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: BAKGRUNN[modus] }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                <defs>
                    <marker id="el-pil" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto">
                        <path d="M 0 0 L 10 5 L 0 10 Z" fill="#facc15" />
                    </marker>
                </defs>
                {modus === 'analog' && <Analog beat={beat} />}
                {modus === 'oscillator' && <Oscillator beat={beat} />}
                {modus === 'filter' && <Filter beat={beat} />}
                {modus === 'program' && <Program beat={beat} />}
            </svg>
            <ElektroniskOverskrift tekst={overskrift} mork={modus === 'analog'} />
        </div>
    );
}
