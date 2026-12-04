import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Overskrift, Vis } from './felles';
import { FONT } from './maal';

/**
 * Mikroskopet: under linsen ligger en grusom handling (noen blir plaget for moro skyld). Beat
 * for beat finner linsen mennesker, handlinger og følelser, men aldri en egenskap som heter galt.
 */

const LX = 1010;
const LY = 500;
const LR = 340;

function Mikroskop() {
    return (
        <g>
            <rect x={140} y={790} width={320} height={40} rx={12} fill="#334155" />
            <path d="M 360 790 L 360 520 Q 360 440 290 420" fill="none" stroke="#334155" strokeWidth={40} strokeLinecap="round" />
            <rect x={180} y={640} width={260} height={24} rx={6} fill="#475569" />
            <g transform="rotate(-28 250 420)">
                <rect x={215} y={250} width={70} height={250} rx={14} fill="#64748b" />
                <rect x={205} y={230} width={90} height={40} rx={10} fill="#1e293b" />
                <rect x={225} y={500} width={50} height={60} rx={8} fill="#1e293b" />
            </g>
            <line x1={330} y1={330} x2={LX - LR + 10} y2={LY - 120} stroke="#94a3b8" strokeWidth={4} strokeDasharray="10 12" />
            <line x1={330} y1={330} x2={LX - LR + 10} y2={LY + 120} stroke="#94a3b8" strokeWidth={4} strokeDasharray="10 12" />
        </g>
    );
}

export function NihilismeMikroskop({ beat }: VisualProps) {
    const overskrift = ['Under mikroskopet', 'Du finner: mennesker', 'Handlinger og følelser', 'Men hvor er «galt»?'][Math.min(beat, 3)];
    return (
        <Flate bakgrunn="#e2e8f0">
            <Mikroskop />
            <defs>
                <clipPath id="nihilisme-linse">
                    <circle cx={LX} cy={LY} r={LR} />
                </clipPath>
            </defs>
            <circle cx={LX} cy={LY} r={LR + 18} fill="#1e293b" />
            <g clipPath="url(#nihilisme-linse)">
                <rect x={LX - LR} y={LY - LR} width={LR * 2} height={LR * 2} fill="#fefce8" />
                <rect x={LX - LR} y={LY + 150} width={LR * 2} height={200} fill="#e7e5e4" />
                {/* Den som plager og den som blir plaget */}
                <Figur x={LX - 140} y={LY + 190} farge="#7c2d12" />
                <g transform={`translate(${LX + 150} ${LY + 190}) scale(0.8)`}>
                    <path d="M -40 -96 Q 0 -110 40 -96 L 48 0 L -48 0 Z" fill="#0369a1" />
                    <circle cx={0} cy={-132} r={32} fill="#e0b98a" />
                    <path d="M -12 -114 Q 0 -124 12 -114" stroke="#1e293b" strokeWidth={4} fill="none" strokeLinecap="round" />
                    <circle cx={-11} cy={-138} r={4} fill="#1e293b" />
                    <circle cx={11} cy={-138} r={4} fill="#1e293b" />
                </g>
                {/* Søkelyset som leter */}
                {beat >= 3 && (
                    <motion.circle
                        cx={LX}
                        cy={LY - 120}
                        r={90}
                        fill="#ffffff"
                        opacity={0.35}
                        initial={{ x: -200 }}
                        animate={{ x: [-200, 200, 0] }}
                        transition={{ duration: 3, ease: 'easeInOut' }}
                    />
                )}
            </g>
            <circle cx={LX} cy={LY} r={LR} fill="none" stroke="#0f172a" strokeWidth={10} />

            <Vis vis={beat >= 1}>
                <Kort x={LX - 140} y={LY + 250} tekst="Mennesker" str={30} farge="#ffffff" kant="#0f766e" tekstFarge="#134e4a" />
            </Vis>
            <Vis vis={beat >= 2}>
                <path d={`M ${LX - 80} ${LY + 20} L ${LX + 80} ${LY + 20}`} stroke="#b45309" strokeWidth={10} strokeLinecap="round" />
                <polygon points={`${LX + 104},${LY + 20} ${LX + 76},${LY + 4} ${LX + 76},${LY + 36}`} fill="#b45309" />
                <Kort x={LX} y={LY - 40} tekst="Handlinger" str={30} farge="#ffffff" kant="#b45309" tekstFarge="#78350f" />
                <Kort x={LX + 150} y={LY + 250} tekst="Følelser" str={30} farge="#ffffff" kant="#0369a1" tekstFarge="#0c4a6e" />
            </Vis>
            <Vis vis={beat >= 3}>
                <g>
                    <rect x={LX - 110} y={LY - 250} width={220} height={80} rx={22} fill="none" stroke="#dc2626" strokeWidth={5} strokeDasharray="12 10" />
                    <text x={LX} y={LY - 198} textAnchor="middle" fontSize={38} fontWeight={800} fill="#dc2626" style={FONT}>
                        «galt»?
                    </text>
                </g>
                <Kort x={330} y={160 + 40} tekst="Ingen egenskap som heter galt" str={30} farge="#0f172a" kant="#0f172a" tekstFarge="#ffffff" />
            </Vis>
            <Overskrift tekst={overskrift} />
        </Flate>
    );
}
