import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Kryss, Mobil, Overskrift, Pil, Vis } from './felles';
import { DU, FONT } from './verktoy';

/**
 * Tre etiske briller. «tre»: de tre parene ved siden av hverandre, og spørsmålet hvert par
 * stiller. «bilde»: det samme flaue klassebildet sett gjennom hvert par etter tur.
 */

type Modus = 'tre' | 'bilde';
type Par = 'konsekvens' | 'plikt' | 'dygd';

const BRILLER: Record<Par, { navn: string; farge: string; linjer: [string, string] }> = {
    konsekvens: {
        navn: 'Konsekvens',
        farge: '#2563eb',
        linjer: ['Hva skjer etterpå, og hvem blir berørt?', 'Mest godt og minst vondt for alle'],
    },
    plikt: {
        navn: 'Plikt',
        farge: '#7c3aed',
        linjer: ['Ville du at alle gjorde det samme?', 'Et menneske, ikke bare en vits'],
    },
    dygd: {
        navn: 'Dygd',
        farge: '#16a34a',
        linjer: ['Hva slags person blir du av dette?', 'Vi blir det vi gjør'],
    },
};
const REKKE: Par[] = ['konsekvens', 'plikt', 'dygd'];

/** Et par briller, sentrert i (x, y). Innholdet tegnes i begge glassene. */
function Brille({
    x,
    y,
    par,
    skala = 1,
    dempet = false,
    ikon = false,
}: {
    x: number;
    y: number;
    par: Par;
    skala?: number;
    dempet?: boolean;
    ikon?: boolean;
}) {
    const { farge } = BRILLER[par];
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`} opacity={dempet ? 0.3 : 1}>
            <path d="M -40 -6 Q 0 -30 40 -6" stroke="#0f172a" strokeWidth={10} fill="none" />
            <line
                x1={-155}
                y1={-10}
                x2={-190}
                y2={-30}
                stroke="#0f172a"
                strokeWidth={10}
                strokeLinecap="round"
            />
            <line
                x1={155}
                y1={-10}
                x2={190}
                y2={-30}
                stroke="#0f172a"
                strokeWidth={10}
                strokeLinecap="round"
            />
            {[-90, 90].map((cx) => (
                <g key={cx}>
                    <circle cx={cx} cy={0} r={66} fill={farge} opacity={0.22} />
                    <circle cx={cx} cy={0} r={66} fill="none" stroke="#0f172a" strokeWidth={10} />
                </g>
            ))}
            {ikon && par === 'konsekvens' && (
                <g>
                    <Pil x1={-125} y1={0} x2={-55} y2={0} farge={farge} tykk={7} />
                    {[18, 34, 50].map((r) => (
                        <circle
                            key={r}
                            cx={90}
                            cy={0}
                            r={r}
                            fill="none"
                            stroke={farge}
                            strokeWidth={5}
                        />
                    ))}
                </g>
            )}
            {ikon && par === 'plikt' && (
                <g>
                    <Figur x={-90} y={48} farge={farge} skala={0.45} />
                    <Figur x={90} y={48} farge={farge} skala={0.45} />
                </g>
            )}
            {ikon && par === 'dygd' && (
                <g>
                    <Figur x={-90} y={48} farge="#94a3b8" skala={0.45} />
                    <Figur x={90} y={48} farge={farge} skala={0.45} humor="glad" />
                    <Pil x1={-50} y1={0} x2={40} y2={0} farge={farge} tykk={6} />
                </g>
            )}
        </g>
    );
}

function Tre({ beat }: { beat: number }) {
    const aktiv = beat >= 1 ? REKKE[Math.min(beat - 1, 2)] : null;
    const titler = [
        'Tre par etiske briller',
        'Konsekvensbrillene',
        'Pliktbrillene',
        'Dygdsbrillene',
    ];
    return (
        <>
            {REKKE.map((p, i) => (
                <motion.g
                    key={p}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: beat === 0 ? i * 0.6 : 0 }}
                >
                    <Brille
                        x={340 + i * 460}
                        y={320}
                        par={p}
                        dempet={aktiv !== null && aktiv !== p}
                        ikon={aktiv === p}
                    />
                    <text
                        x={340 + i * 460}
                        y={450}
                        textAnchor="middle"
                        fontSize={42}
                        fontWeight={800}
                        fill={aktiv !== null && aktiv !== p ? '#94a3b8' : BRILLER[p].farge}
                        style={FONT}
                    >
                        {BRILLER[p].navn}
                    </text>
                </motion.g>
            ))}
            {aktiv && (
                <motion.g
                    key={aktiv}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <Kort
                        x={800}
                        y={610}
                        tekst={BRILLER[aktiv].linjer[0]}
                        str={42}
                        kant={BRILLER[aktiv].farge}
                    />
                    <Kort
                        x={800}
                        y={740}
                        tekst={BRILLER[aktiv].linjer[1]}
                        str={36}
                        farge="#f8fafc"
                        kant="#cbd5e1"
                        tekstFarge="#334155"
                    />
                </motion.g>
            )}
            {!aktiv && (
                <Kort x={800} y={660} tekst="Samme melding, tre måter å se den på" str={40} />
            )}
            <Overskrift tekst={titler[Math.min(beat, 3)]} />
        </>
    );
}

/** Klassebildet med seks elever. `du` gjør vennen om til deg. */
function Klassebilde({ du = false }: { du?: boolean }) {
    return (
        <g>
            <rect
                x={-300}
                y={-200}
                width={600}
                height={400}
                rx={10}
                fill="#ffffff"
                stroke="#475569"
                strokeWidth={6}
            />
            <rect x={-280} y={-180} width={560} height={360} fill="#dbeafe" />
            <rect x={-280} y={60} width={560} height={120} fill="#bfdbfe" />
            {[-200, -120, -40, 40, 120, 200].map((x, i) => {
                const venn = i === 3;
                if (!venn)
                    return <Figur key={x} x={x} y={150} farge="#64748b" skala={0.9} humor="glad" />;
                return (
                    <g key={x} transform={`translate(${x} 150) scale(0.9)`}>
                        <path
                            d="M -36 -88 Q 0 -100 36 -88 L 44 0 L -44 0 Z"
                            fill={du ? DU : '#f59e0b'}
                        />
                        <circle cx={0} cy={-124} r={28} fill="#e0b98a" />
                        {/* Øynene igjen og munnen åpen: midt i et nys */}
                        <path
                            d="M -16 -130 L -5 -128 M 16 -130 L 5 -128"
                            stroke="#1e293b"
                            strokeWidth={3.5}
                            strokeLinecap="round"
                        />
                        <ellipse cx={0} cy={-108} rx={9} ry={12} fill="#1e293b" />
                    </g>
                );
            })}
        </g>
    );
}

function Bilde({ beat }: { beat: number }) {
    const titler = ['Et flaut klassebilde', 'Konsekvensbrillene', 'Pliktbrillene', 'Dygdsbrillene'];
    const par = beat >= 1 ? REKKE[Math.min(beat - 1, 2)] : null;
    const venstre = beat >= 1;
    return (
        <>
            <motion.g
                initial={false}
                animate={{
                    x: venstre ? 480 : 800,
                    y: venstre ? 500 : 480,
                    scale: venstre ? 0.75 : 1,
                }}
                transition={{ duration: 0.8 }}
            >
                <Klassebilde du={beat === 2} />
            </motion.g>
            <Vis vis={beat === 0}>
                <Pil x1={1180} y1={300} x2={880} y2={380} farge="#b45309" />
                <Kort
                    x={1260}
                    y={250}
                    tekst="Vennen din"
                    str={38}
                    farge="#fef3c7"
                    kant="#d97706"
                    tekstFarge="#78350f"
                />
            </Vis>
            {par && <Brille x={480} y={230} par={par} skala={0.62} ikon={false} />}
            <Vis vis={beat === 1}>
                {Array.from({ length: 14 }, (_, i) => {
                    const mx = 1050 + (i % 4) * 140 + (Math.floor(i / 4) % 2) * 50;
                    const my = 280 + Math.floor(i / 4) * 130;
                    return (
                        <motion.g
                            key={i}
                            initial={{ x: 480 - mx, y: 500 - my, opacity: 0 }}
                            animate={{ x: 0, y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 + i * 0.12, duration: 0.7 }}
                        >
                            <Mobil x={mx} y={my} skala={0.28}>
                                <rect x={-70} y={-90} width={140} height={100} fill="#dbeafe" />
                            </Mobil>
                        </motion.g>
                    );
                })}
                <Kort
                    x={1200}
                    y={790}
                    tekst="Kan ikke hentes tilbake"
                    str={36}
                    farge="#fee2e2"
                    kant="#dc2626"
                    tekstFarge="#7f1d1d"
                />
                <Kryss x={920} y={790} r={24} />
            </Vis>
            <Vis vis={beat === 2}>
                <Pil x1={1000} y1={420} x2={620} y2={470} farge={DU} />
                <Kort x={1200} y={400} tekst="Hva om det var deg?" str={42} kant={DU} />
                <Kort
                    x={1200}
                    y={540}
                    tekst="Ville du likt det?"
                    str={42}
                    farge="#f3e8ff"
                    kant="#7c3aed"
                    tekstFarge="#4c1d95"
                />
            </Vis>
            <Vis vis={beat === 3}>
                <Figur x={1200} y={680} farge={DU} skala={1.9} />
                <Kort x={1200} y={780} tekst="Du" str={36} kant={DU} />
                <Kort
                    x={1100}
                    y={300}
                    tekst="Hva slags venn vil jeg være?"
                    str={40}
                    farge="#dcfce7"
                    kant="#16a34a"
                    tekstFarge="#14532d"
                />
            </Vis>
            <Overskrift tekst={titler[Math.min(beat, 3)]} />
        </>
    );
}

export function EtikkNettBriller({ beat, props }: VisualProps<{ modus: Modus }>) {
    return (
        <Flate bakgrunn="#f1f5f9">
            {props.modus === 'bilde' ? <Bilde beat={beat} /> : <Tre beat={beat} />}
        </Flate>
    );
}
