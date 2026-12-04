import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Boble, Figur, Flate, Kort, Overskrift, Vis } from './felles';
import { FONT } from './maal';

/**
 * To venner. «venn»: vennen sier at ingenting egentlig er galt, og du kjenner at noe er galt,
 * men kan ikke bevise det. «sykkel»: vennen som sa at ingenting betyr noe, får sykkelen stjålet
 * og blir sint. Til slutt en port: nihilismen er noe man går gjennom, ikke et sted å bo.
 */

type Modus = 'venn' | 'sykkel';

const BAKKE = 770;
const VENN_X = 560;
const DU_X = 1060;

function Sykkel({ x, y, borte }: { x: number; y: number; borte: boolean }) {
    const strek = borte ? '#94a3b8' : '#0f766e';
    const stil = borte ? { strokeDasharray: '10 10' } : undefined;
    return (
        <g transform={`translate(${x} ${y})`} fill="none" stroke={strek} strokeWidth={8} strokeLinecap="round" style={stil}>
            <circle cx={-70} cy={-48} r={48} />
            <circle cx={70} cy={-48} r={48} />
            <path d="M -70 -48 L -20 -120 L 50 -120 L 70 -48 M -20 -120 L 10 -48 L -70 -48 M 10 -48 L 50 -120 M -28 -138 L -6 -138 M 50 -120 L 44 -146 L 66 -150" />
        </g>
    );
}

function Port({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d="M -110 0 L -110 -260 Q 0 -360 110 -260 L 110 0" fill="none" stroke="#78350f" strokeWidth={26} />
            <path d="M -84 0 L -84 -250 Q 0 -330 84 -250 L 84 0 Z" fill="#fde68a" opacity={0.75} />
        </g>
    );
}

export function NihilismeSamtale({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'venn';
    const venn = modus === 'venn';

    const overskrift = venn
        ? ['En venn sier noe rart', 'Vennen din:', 'Hva svarer du?', 'Det føles ekte galt', 'Men kan du bevise det?'][Math.min(beat, 4)]
        : ['Vennen: «ingenting betyr noe»', 'Så blir sykkelen stjålet', 'Han handler som om noe betyr noe', 'Mange tenkere: en port, ikke et hjem'][Math.min(beat, 3)];

    const sint = !venn && beat >= 1;
    const vennX = VENN_X;

    return (
        <Flate bakgrunn="#dbeafe">
            {/* Skolegårdsvegg og bakke */}
            <rect x={0} y={520} width={1600} height={260} fill="#e7d8c3" />
            {Array.from({ length: 9 }).map((_, i) => (
                <rect key={i} x={i * 190 + 40} y={560} width={120} height={150} rx={8} fill="#cbd5e1" opacity={0.6} />
            ))}
            <rect x={0} y={BAKKE} width={1600} height={130} fill="#94a3b8" />

            {/* Sykkelen */}
            {!venn && <Sykkel x={250} y={BAKKE} borte={beat >= 1} />}
            <Vis vis={!venn && beat >= 1}>
                <Kort x={250} y={BAKKE + 62} tekst="Sykkelen er borte" str={30} farge="#fee2e2" kant="#ef4444" tekstFarge="#991b1b" />
            </Vis>

            {/* Porten */}
            <Vis vis={!venn && beat >= 3}>
                <Port x={1340} y={BAKKE} />
                <path d={`M ${vennX + 70} ${BAKKE - 20} L 1200 ${BAKKE - 20}`} stroke="#78350f" strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" />
            </Vis>

            {/* Figurene */}
            <motion.g initial={false} animate={{ x: vennX - VENN_X }} transition={{ duration: 1.2 }}>
                <Figur x={VENN_X} y={BAKKE} farge="#1d4ed8" sint={sint} />
            </motion.g>
            <Kort x={vennX} y={BAKKE + 62} tekst="Vennen" str={30} />
            {(venn || beat < 3) && (
                <>
                    <Figur x={DU_X} y={BAKKE} farge="#c2410c" hud="#c99a6b" />
                    <Kort x={DU_X} y={BAKKE + 62} tekst="Du" str={30} />
                </>
            )}

            {/* Boblene */}
            {venn && beat >= 1 && beat <= 2 && (
                <Boble x={560} y={330} hx={VENN_X + 10} hy={590} linjer={['Det er ikke egentlig galt', 'å lyve eller være slem.', 'Vi har bare blitt enige', 'om å kalle det galt.']} />
            )}
            {venn && beat === 2 && (
                <text x={DU_X + 10} y={520} textAnchor="middle" fontSize={150} fontWeight={900} fill="#c2410c" style={FONT}>
                    ?
                </text>
            )}
            {venn && beat >= 3 && (
                <g>
                    <path
                        d={`M ${DU_X} 470 C ${DU_X - 60} 420 ${DU_X - 110} 470 ${DU_X} 540 C ${DU_X + 110} 470 ${DU_X + 60} 420 ${DU_X} 470 Z`}
                        fill="#ef4444"
                    />
                    <Kort x={DU_X} y={380} tekst="Følelsen: noe er ekte galt" str={34} farge="#fff7ed" kant="#f59e0b" tekstFarge="#7c2d12" />
                </g>
            )}
            {venn && beat >= 4 && (
                <g>
                    <circle cx={560} cy={300} r={90} fill="#ffffff" stroke="#0f172a" strokeWidth={10} />
                    <line x1={624} y1={364} x2={700} y2={440} stroke="#0f172a" strokeWidth={22} strokeLinecap="round" />
                    <text x={560} y={330} textAnchor="middle" fontSize={90} fontWeight={900} fill="#0f172a" style={FONT}>
                        ?
                    </text>
                    <Kort x={560} y={190} tekst="Et bevis?" str={36} />
                </g>
            )}
            {!venn && beat === 0 && (
                <Boble x={600} y={330} hx={VENN_X + 10} hy={590} linjer={['Ingenting betyr noe.']} str={44} />
            )}
            {!venn && beat >= 1 && beat <= 2 && (
                <Boble x={620} y={320} hx={VENN_X + 10} hy={590} linjer={['Hei! Det der', 'er galt å gjøre!']} str={46} farge="#fee2e2" tekstFarge="#991b1b" />
            )}
            {!venn && beat === 2 && (
                <Kort x={1180} y={330} tekst="Han bryr seg likevel" str={38} farge="#0f172a" kant="#0f172a" tekstFarge="#ffffff" />
            )}
            {!venn && beat >= 3 && (
                <Kort x={1340} y={BAKKE + 62} tekst="Nihilismen" str={30} farge="#fef3c7" kant="#b45309" tekstFarge="#78350f" />
            )}

            <Overskrift tekst={overskrift} />
        </Flate>
    );
}
