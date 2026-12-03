import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from './felles';

/**
 * Den moralske sirkelen sett ovenfra.
 * - vokser: slekta, folket, alle mennesker og til slutt dyr som kan lide.
 * - hvem: hva som avgjør hvem som slipper inn. Ikke smart, ikke snakke, men lide.
 */

type Modus = 'vokser' | 'hvem';

const CX = 800;
const CY = 535;

const RINGER = [
    { r: 120, navn: 'Slekta', farge: '#f59e0b' },
    { r: 200, navn: 'Folket', farge: '#ea580c' },
    { r: 280, navn: 'Alle mennesker', farge: '#2563eb' },
    { r: 355, navn: 'Dyr som kan lide', farge: '#16a34a' },
];

const HUD = ['#f1c9a5', '#c68642', '#8d5524', '#e0ac69', '#ffdbac', '#a0673c'];

function Folk({
    x,
    y,
    hud,
    klaer,
    s = 1,
}: {
    x: number;
    y: number;
    hud: string;
    klaer: string;
    s?: number;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M -16 26 Q -16 4 0 4 Q 16 4 16 26 Z" fill={klaer} />
            <circle cx={0} cy={-8} r={11} fill={hud} />
        </g>
    );
}

function Dyr({
    x,
    y,
    type,
}: {
    x: number;
    y: number;
    type: 'hund' | 'gris' | 'kylling' | 'fisk' | 'ku';
}) {
    if (type === 'fisk')
        return (
            <g transform={`translate(${x} ${y})`}>
                <ellipse cx={0} cy={0} rx={24} ry={13} fill="#f97316" />
                <path d="M -20 0 l -16 -12 l 0 24 z" fill="#ea580c" />
                <circle cx={12} cy={-3} r={2.5} fill="#111827" />
            </g>
        );
    if (type === 'kylling')
        return (
            <g transform={`translate(${x} ${y})`}>
                <ellipse
                    cx={0}
                    cy={4}
                    rx={20}
                    ry={15}
                    fill="#ffffff"
                    stroke="#cbd5e1"
                    strokeWidth={2}
                />
                <circle cx={15} cy={-11} r={10} fill="#ffffff" stroke="#cbd5e1" strokeWidth={2} />
                <path d="M 11 -22 q 4 -6 8 0 z" fill="#dc2626" />
                <path d="M 24 -12 l 8 3 l -8 3 z" fill="#f59e0b" />
            </g>
        );
    const farge = type === 'hund' ? '#b7793a' : type === 'gris' ? '#f0a2b3' : '#f5f5f4';
    return (
        <g transform={`translate(${x} ${y})`}>
            <ellipse
                cx={0}
                cy={0}
                rx={26}
                ry={15}
                fill={farge}
                stroke="#78716c"
                strokeWidth={1.5}
            />
            <circle cx={24} cy={-8} r={11} fill={farge} stroke="#78716c" strokeWidth={1.5} />
            {type === 'gris' && <ellipse cx={34} cy={-6} rx={5} ry={4} fill="#e48a9e" />}
            {type === 'hund' && <ellipse cx={20} cy={-15} rx={5} ry={9} fill="#6b3f1a" />}
            {type === 'ku' && <circle cx={-6} cy={-2} r={7} fill="#292524" />}
            {[-14, -6, 8, 16].map((bx) => (
                <line key={bx} x1={bx} y1={12} x2={bx} y2={24} stroke="#57534e" strokeWidth={3} />
            ))}
        </g>
    );
}

function rundt(n: number, r: number, start: number) {
    return Array.from({ length: n }, (_, i) => {
        const a = start + (i / n) * Math.PI * 2;
        return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r };
    });
}

const SLEKT = rundt(3, 72, -Math.PI / 2);
const FOLKET = rundt(6, 162, -Math.PI / 3);
const ALLE = rundt(9, 242, -Math.PI / 5);
const DYR: { type: 'hund' | 'gris' | 'kylling' | 'fisk' | 'ku' }[] = [
    { type: 'hund' },
    { type: 'gris' },
    { type: 'kylling' },
    { type: 'ku' },
    { type: 'fisk' },
    { type: 'gris' },
    { type: 'kylling' },
];
const DYRPLASS = rundt(DYR.length, 318, -Math.PI / 2.4);

function Ytterst() {
    return (
        <g>
            {/* Planten */}
            <path d="M 222 815 L 278 815 L 270 860 L 230 860 Z" fill="#c2410c" />
            <line x1={250} y1={815} x2={250} y2={760} stroke="#166534" strokeWidth={5} />
            <ellipse
                cx={236}
                cy={772}
                rx={16}
                ry={8}
                fill="#22c55e"
                transform="rotate(-30 236 772)"
            />
            <ellipse
                cx={264}
                cy={782}
                rx={16}
                ry={8}
                fill="#22c55e"
                transform="rotate(30 264 782)"
            />
            {/* Steinen */}
            <path d="M 320 860 L 330 818 L 365 805 L 400 822 L 408 860 Z" fill="#8b8f86" />
            <text x={290} y={740} textAnchor="middle" fontSize={28} fontWeight={800} fill="#475569">
                Utenfor: plante og stein
            </text>
        </g>
    );
}

function Forklaring({ synlige }: { synlige: number }) {
    return (
        <g>
            {RINGER.slice(0, synlige).map((r, i) => (
                <motion.g
                    key={r.navn}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <rect
                        x={1230}
                        y={300 + i * 80}
                        width={330}
                        height={60}
                        rx={16}
                        fill="#ffffff"
                    />
                    <circle
                        cx={1262}
                        cy={330 + i * 80}
                        r={14}
                        fill="none"
                        stroke={r.farge}
                        strokeWidth={6}
                    />
                    <text x={1290} y={340 + i * 80} fontSize={28} fontWeight={800} fill="#0f172a">
                        {r.navn}
                    </text>
                </motion.g>
            ))}
        </g>
    );
}

function Kriterium({ y, tekst, ja }: { y: number; tekst: string; ja: boolean }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <rect x={40} y={y} width={360} height={70} rx={18} fill="#ffffff" />
            <text x={70} y={y + 46} fontSize={30} fontWeight={800} fill="#0f172a">
                {tekst}
            </text>
            {ja ? (
                <path
                    d={`M 340 ${y + 36} l 14 14 l 26 -28`}
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth={8}
                    strokeLinecap="round"
                />
            ) : (
                <g stroke="#dc2626" strokeWidth={8} strokeLinecap="round">
                    <line x1={344} y1={y + 20} x2={374} y2={y + 50} />
                    <line x1={374} y1={y + 20} x2={344} y2={y + 50} />
                </g>
            )}
        </motion.g>
    );
}

export function DyreetikkSirkel({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'vokser';
    const ringer = modus === 'hvem' ? 4 : beat === 0 ? 0 : beat === 1 ? 2 : beat === 2 ? 3 : 4;
    const ytre = ringer === 0 ? 150 : RINGER[ringer - 1].r;
    const visDyr = ringer >= 4;
    const visUtenfor = modus === 'vokser' ? beat >= 3 : beat >= 2;

    const tittel =
        modus === 'vokser'
            ? [
                  'Den moralske sirkelen',
                  'Før: slekta og folket',
                  'Senere: alle mennesker',
                  'Mange mener: også dyr som kan lide',
              ][Math.min(beat, 3)]
            : [
                  'Hva avgjør hvem som er inne?',
                  'Et lite barn, en person i koma',
                  'Disse tenkerne: kan det lide?',
                  'Hvor går grensa for din sirkel?',
              ][Math.min(beat, 3)];

    return (
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-emerald-50">
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 h-full w-full"
            >
                {/* Sirkelen selv: vokser til ytterste ring */}
                <circle
                    cx={CX}
                    cy={CY}
                    r={ytre}
                    fill="#ffffff"
                    fillOpacity={0.75}
                    stroke="#0f172a"
                    strokeWidth={modus === 'hvem' && beat === 3 ? 7 : 4}
                    strokeDasharray={modus === 'hvem' && beat === 3 ? '18 12' : undefined}
                />
                {RINGER.slice(0, ringer).map((r) => (
                    <circle
                        key={r.navn}
                        cx={CX}
                        cy={CY}
                        r={r.r - 6}
                        fill="none"
                        stroke={r.farge}
                        strokeWidth={6}
                        opacity={0.9}
                    />
                ))}
                {/* Meg i midten */}
                <Folk x={CX} y={CY} hud="#f1c9a5" klaer="#0f172a" s={1.3} />
                {ringer >= 1 &&
                    SLEKT.map((p, i) => (
                        <Folk key={`s${i}`} x={p.x} y={p.y} hud={HUD[0]} klaer="#f59e0b" />
                    ))}
                {ringer >= 2 &&
                    FOLKET.map((p, i) => (
                        <Folk
                            key={`f${i}`}
                            x={p.x}
                            y={p.y}
                            hud={HUD[i % 2 === 0 ? 0 : 4]}
                            klaer="#ea580c"
                        />
                    ))}
                {ringer >= 3 &&
                    ALLE.map((p, i) => (
                        <motion.g
                            key={`a${i}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.05 }}
                        >
                            <Folk x={p.x} y={p.y} hud={HUD[i % HUD.length]} klaer="#2563eb" />
                        </motion.g>
                    ))}
                {visDyr &&
                    DYR.map((d, i) => (
                        <motion.g
                            key={`d${i}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 + i * 0.08 }}
                        >
                            <Dyr x={DYRPLASS[i].x} y={DYRPLASS[i].y} type={d.type} />
                        </motion.g>
                    ))}
                {modus === 'vokser' && beat === 0 && (
                    <text
                        x={CX}
                        y={CY + 200}
                        textAnchor="middle"
                        fontSize={28}
                        fontWeight={700}
                        fill="#334155"
                    >
                        Alle det er galt å skade uten grunn
                    </text>
                )}
                {modus === 'vokser' && <Forklaring synlige={ringer} />}
                {modus === 'hvem' && beat === 1 && (
                    <g>
                        {/* Et lite barn og en person i koma, inne blant alle mennesker */}
                        <circle
                            cx={ALLE[3].x}
                            cy={ALLE[3].y}
                            r={34}
                            fill="none"
                            stroke="#7c3aed"
                            strokeWidth={5}
                        />
                        <circle
                            cx={ALLE[5].x}
                            cy={ALLE[5].y}
                            r={34}
                            fill="none"
                            stroke="#7c3aed"
                            strokeWidth={5}
                        />
                        <rect x={1200} y={430} width={370} height={130} rx={20} fill="#ffffff" />
                        <text
                            x={1385}
                            y={480}
                            textAnchor="middle"
                            fontSize={28}
                            fontWeight={800}
                            fill="#6d28d9"
                        >
                            Et lite barn, en
                        </text>
                        <text
                            x={1385}
                            y={520}
                            textAnchor="middle"
                            fontSize={28}
                            fontWeight={800}
                            fill="#6d28d9"
                        >
                            person i koma: inne
                        </text>
                    </g>
                )}
                {modus === 'hvem' && (
                    <g>
                        <Kriterium y={300} tekst="Smart nok?" ja={false} />
                        <Kriterium y={390} tekst="Kan snakke?" ja={false} />
                        {beat >= 2 && <Kriterium y={480} tekst="Kan lide?" ja />}
                    </g>
                )}
                {modus === 'hvem' && beat === 3 && (
                    <g>
                        <circle cx={CX + 252} cy={CY - 252} r={34} fill="#0f172a" />
                        <text
                            x={CX + 252}
                            y={CY - 240}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={900}
                            fill="#ffffff"
                        >
                            ?
                        </text>
                    </g>
                )}
                {visUtenfor && <Ytterst />}
            </svg>
            <Overskrift tekst={tittel} />
        </div>
    );
}
