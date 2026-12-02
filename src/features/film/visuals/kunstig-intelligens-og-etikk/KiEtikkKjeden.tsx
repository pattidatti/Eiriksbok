import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Maskin, Overskrift, Pil, Vis } from './felles';
import { FONT } from './verktoy';

/**
 * Hvem har ansvaret? «hvem»: en KI har skadet et menneske, og tre mulige svar dukker opp.
 * «kjeden»: ansvaret glir tilbake fra maskinen til menneskene bak, ledd for ledd.
 */

type Modus = 'hvem' | 'kjeden';

/** Varseltrekant. */
function Varsel({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d="M 0 -80 L 92 76 L -92 76 Z" fill="#facc15" stroke="#a16207" strokeWidth={8} strokeLinejoin="round" />
            <rect x={-9} y={-30} width={18} height={62} rx={8} fill="#0f172a" />
            <circle cx={0} cy={54} r={11} fill="#0f172a" />
        </g>
    );
}

/** Ikon for hvert ledd, tegnet rundt (0, 0). */
function Ikon({ type }: { type: 'selskap' | 'utvikler' | 'data' | 'bruker' }) {
    if (type === 'selskap') {
        return (
            <g>
                <rect x={-50} y={-50} width={100} height={100} rx={6} fill="#475569" />
                {[0, 1, 2].map((r) =>
                    [0, 1, 2].map((k) => <rect key={`${r}${k}`} x={-36 + k * 28} y={-38 + r * 28} width={16} height={16} fill="#fde68a" />)
                )}
            </g>
        );
    }
    if (type === 'utvikler') {
        return (
            <g>
                <rect x={-60} y={-42} width={120} height={76} rx={8} fill="#0f172a" />
                <rect x={-52} y={-34} width={104} height={60} rx={4} fill="#38bdf8" />
                <path d="M -24 -16 L -40 -4 L -24 8 M 24 -16 L 40 -4 L 24 8" stroke="#0f172a" strokeWidth={6} fill="none" />
                <rect x={-72} y={34} width={144} height={12} rx={6} fill="#334155" />
            </g>
        );
    }
    if (type === 'data') {
        return (
            <g>
                {[30, 0, -30].map((y) => (
                    <g key={y}>
                        <rect x={-50} y={y - 14} width={100} height={28} fill="#7c3aed" />
                        <ellipse cx={0} cy={y - 14} rx={50} ry={14} fill="#a78bfa" />
                    </g>
                ))}
            </g>
        );
    }
    return (
        <g>
            <Figur x={0} y={56} farge="#0d9488" skala={0.75} />
        </g>
    );
}

const MISTENKTE = [
    { x: 330, y: 330, tekst: 'Selskapet som solgte den', type: 'selskap' as const, fra: 1 },
    { x: 1270, y: 330, tekst: 'De som utviklet den', type: 'utvikler' as const, fra: 2 },
    { x: 800, y: 760, tekst: 'Dataene den ble trent på', type: 'data' as const, fra: 3 },
];

function Hvem({ beat }: { beat: number }) {
    return (
        <>
            <Maskin x={720} y={430} skala={0.9} />
            <Varsel x={920} y={450} />
            <Vis vis={beat === 0}>
                <Kort x={800} y={640} tekst="Hvis bruken av en KI skader noen" str={38} farge="#fef3c7" kant="#d97706" tekstFarge="#78350f" />
            </Vis>
            {MISTENKTE.map((m) => (
                <Vis key={m.tekst} vis={beat >= m.fra}>
                    <g transform={`translate(${m.x} ${m.y - 40})`}>
                        <circle r={95} fill="#ffffff" stroke="#94a3b8" strokeWidth={4} />
                        <Ikon type={m.type} />
                        <text x={90} y={-60} fontSize={80} fontWeight={900} fill="#dc2626" style={FONT}>
                            ?
                        </text>
                    </g>
                    <Kort x={m.x} y={m.y + 105} tekst={m.tekst} str={32} />
                </Vis>
            ))}
            <Vis vis={beat >= 4}>
                <Pil x1={660} y1={360} x2={480} y2={320} farge="#64748b" />
                <Pil x1={980} y1={360} x2={1120} y2={320} farge="#64748b" />
                <Pil x1={800} y1={560} x2={800} y2={640} farge="#64748b" />
                <Kort x={330} y={720} tekst="Ingen enkle svar" str={38} farge="#0f172a" kant="#0f172a" tekstFarge="#ffffff" />
            </Vis>
            <Overskrift tekst="Hvem skal holdes ansvarlig?" />
        </>
    );
}

const LEDD = [
    { x: 230, linjer: ['Lagde', 'dataene'], type: 'data' as const, fra: 1 },
    { x: 520, linjer: ['Bygde', 'KI-en'], type: 'utvikler' as const, fra: 2 },
    { x: 810, linjer: ['Solgte', 'den'], type: 'selskap' as const, fra: 2 },
    { x: 1100, linjer: ['Valgte å', 'bruke den'], type: 'bruker' as const, fra: 3 },
];

function Kjeden({ beat }: { beat: number }) {
    return (
        <>
            {/* Kjeden: linja som binder leddene sammen */}
            <line x1={230} y1={450} x2={1300} y2={450} stroke="#cbd5e1" strokeWidth={14} />
            <motion.line
                x1={1300}
                y1={450}
                y2={450}
                stroke="#d97706"
                strokeWidth={14}
                strokeLinecap="round"
                initial={{ x2: 1300 }}
                animate={{ x2: beat >= 1 ? 230 : 1200 }}
                transition={{ duration: 1.2 }}
            />
            {LEDD.map((l) => {
                const tent = beat >= l.fra;
                return (
                    <g key={l.x}>
                        <circle cx={l.x} cy={450} r={100} fill={tent ? '#fef3c7' : '#f1f5f9'} stroke={tent ? '#d97706' : '#cbd5e1'} strokeWidth={6} />
                        <g transform={`translate(${l.x} 450)`} opacity={tent ? 1 : 0.3}>
                            <Ikon type={l.type} />
                        </g>
                        {l.linjer.map((t, i) => (
                            <text key={t} x={l.x} y={610 + i * 44} textAnchor="middle" fontSize={36} fontWeight={800} fill={tent ? '#78350f' : '#94a3b8'} style={FONT}>
                                {t}
                            </text>
                        ))}
                    </g>
                );
            })}
            <g opacity={0.55}>
                <Maskin x={1400} y={450} skala={0.8} />
            </g>
            <Kort x={1340} y={300} tekst="Kan ikke ta ansvaret" str={30} farge="#f1f5f9" kant="#94a3b8" tekstFarge="#475569" />
            <Vis vis={beat === 0}>
                <Pil x1={1120} y1={300} x2={780} y2={300} farge="#d97706" tykk={12} />
                <Kort x={950} y={230} tekst="Ansvaret glir tilbake" str={36} farge="#fef3c7" kant="#d97706" tekstFarge="#78350f" />
            </Vis>
            <Vis vis={beat >= 3}>
                <Kort x={665} y={800} tekst="Ansvaret ligger hos menneskene" str={38} farge="#d97706" kant="#d97706" tekstFarge="#ffffff" />
            </Vis>
            <Overskrift
                tekst={['Tilbake til menneskene bak', 'De som lagde dataene', 'De som bygde og solgte den', 'De som valgte å bruke den'][Math.min(beat, 3)]}
            />
        </>
    );
}

export function KiEtikkKjeden({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'hvem';
    return <Flate bakgrunn="#f8fafc">{modus === 'hvem' ? <Hvem beat={beat} /> : <Kjeden beat={beat} />}</Flate>;
}
