import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Dom, Tittel, Vis } from './FeilDeler';

/**
 * Forhastet årsak: først sokkene og seieren på en tidslinje, så is og bading som to kurver
 * gjennom året, og til slutt varmen bak begge. Kurvene er en skisse, for artikkelen har ingen tall.
 */

const TITLER = [
    'Forhastet årsak',
    'Etterpå er ikke det samme som på grunn av',
    'To ting øker samtidig',
    'Gir isen flere badende?',
    'Varmen påvirker begge',
];

function Sokk() {
    return (
        <g>
            <path d="M-45,-120 H35 V25 Q35,45 60,55 L112,76 Q132,88 122,112 Q114,128 90,128 H10 Q-45,120 -45,60 Z" fill="#d62839" />
            <rect x={-52} y={-128} width={94} height={38} rx={10} fill="#fff" stroke="#d62839" strokeWidth={5} />
        </g>
    );
}

function Pokal() {
    return (
        <g fill="#e0a92e">
            <path d="M-70,-120 H70 Q70,10 0,30 Q-70,10 -70,-120 Z" />
            <path d="M-70,-95 Q-125,-90 -108,-40 Q-95,-10 -52,-15 M70,-95 Q125,-90 108,-40 Q95,-10 52,-15" fill="none" stroke="#e0a92e" strokeWidth={15} />
            <rect x={-13} y={25} width={26} height={55} />
            <rect x={-60} y={78} width={120} height={36} rx={7} fill="#7a4e28" />
        </g>
    );
}

function Is() {
    return (
        <g>
            <path d="M-42,-5 L0,100 L42,-5 Z" fill="#d9a05b" />
            <path d="M-25,38 L20,-5 M-10,72 L36,8 M25,38 L-20,-5" stroke="#b07a3a" strokeWidth={4} />
            <circle cx={-22} cy={-25} r={34} fill="#f7b5c4" />
            <circle cx={24} cy={-25} r={34} fill="#fff0c2" />
            <circle cy={-66} r={34} fill="#a5673f" />
        </g>
    );
}

function Bader() {
    return (
        <g>
            <circle cx={30} cy={-42} r={27} fill="#efc6a4" />
            <path d="M-62,-4 Q-20,-46 22,-8" stroke="#efc6a4" strokeWidth={24} fill="none" strokeLinecap="round" />
            <path d="M6,-50 Q30,-82 56,-50 Z" fill="#d62839" />
            {[20, 56].map((y) => (
                <path key={y} d={`M-105,${y} q26,-24 52,0 t52,0 t52,0 t52,0`} stroke="#2b7fae" strokeWidth={13} fill="none" strokeLinecap="round" />
            ))}
        </g>
    );
}

function Sol() {
    return (
        <g>
            {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x={-6} y={-104} width={12} height={32} rx={6} fill="#f0a21c" transform={`rotate(${i * 30})`} />
            ))}
            <circle r={60} fill="#fbc02d" />
        </g>
    );
}

/** Klokkeform gjennom året, med toppen om sommeren. */
function kurve(topp: number, bredde: number, midt = 500) {
    const p: string[] = [];
    for (let x = 140; x <= 900; x += 20) {
        const y = 690 - topp * Math.exp(-(((x - midt - 30) / bredde) ** 2)) - 14;
        p.push(`${x},${y.toFixed(1)}`);
    }
    return `M${p.join(' L')}`;
}

const IS = kurve(300, 165);
const BAD = kurve(215, 130);
const VARME = kurve(400, 210);

export function FeilArsak({ beat }: VisualProps<Record<string, never>>) {
    const b = Math.min(beat, 4);
    return (
        <div className="absolute inset-0" style={{ background: b < 2 ? '#dfe9d8' : '#fbf8f1' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full">
                <defs>
                    <marker id="feil-spiss" viewBox="0 0 10 10" refX={7} refY={5} markerWidth={4.5} markerHeight={4.5} orient="auto">
                        <path d="M0,0 L10,5 L0,10 Z" fill="context-stroke" />
                    </marker>
                </defs>
                <Tittel tekst={TITLER[b]} />
                {b < 2 && (
                    <Vis vis>
                        <path d="M130,730 H1470" stroke="#1e293b" strokeWidth={8} markerEnd="url(#feil-spiss)" />
                        <text x={360} y={805} textAnchor="middle" fontSize={44} fontWeight={700} fill="#1e293b">
                            Først: røde sokker
                        </text>
                        <text x={1240} y={805} textAnchor="middle" fontSize={44} fontWeight={700} fill="#1e293b">
                            Etterpå: vi vant
                        </text>
                        <circle cx={360} cy={730} r={16} fill="#d62839" />
                        <circle cx={1240} cy={730} r={16} fill="#e0a92e" />
                        <g transform="translate(290,480) scale(1.35)">
                            <Sokk />
                        </g>
                        <g transform="translate(400,500) scale(1.35)">
                            <Sokk />
                        </g>
                        <g transform="translate(1240,500) scale(1.6)">
                            <Pokal />
                        </g>
                    </Vis>
                )}
                <Vis vis={b === 0} forsinkelse={0.7}>
                    <path d="M620,470 H1010" stroke="#b4232f" strokeWidth={14} markerEnd="url(#feil-spiss)" />
                    <text x={810} y={420} textAnchor="middle" fontSize={46} fontWeight={700} fill="#b4232f">
                        «gir flaks!»
                    </text>
                </Vis>
                <Vis vis={b === 1} forsinkelse={0.4}>
                    <path d="M620,470 H1010" stroke="#94a3b8" strokeWidth={14} strokeDasharray="26 20" />
                    <g transform="translate(815,470)">
                        <Dom ok={false} r={56} />
                    </g>
                    <text x={815} y={375} textAnchor="middle" fontSize={46} fontWeight={700} fill="#b4232f">
                        på grunn av?
                    </text>
                </Vis>

                {b >= 2 && (
                    <Vis vis>
                        <path d="M120,200 V690 H930" fill="none" stroke="#475569" strokeWidth={6} />
                        <text x={230} y={745} textAnchor="middle" fontSize={38} fontWeight={700} fill="#334155">
                            vinter
                        </text>
                        <text x={530} y={745} textAnchor="middle" fontSize={38} fontWeight={700} fill="#334155">
                            sommer
                        </text>
                        <text x={830} y={745} textAnchor="middle" fontSize={38} fontWeight={700} fill="#334155">
                            vinter
                        </text>
                        <text x={525} y={835} textAnchor="middle" fontSize={34} fontWeight={700} fill="#475569">
                            Skisse, ikke målte tall
                        </text>
                        {b === 4 && (
                            <motion.path
                                d={`${VARME} L900,690 L140,690 Z`}
                                fill="#fbd66b"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.75 }}
                                transition={{ duration: 1 }}
                            />
                        )}
                        <motion.path d={IS} fill="none" stroke="#d6457a" strokeWidth={11} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6 }} />
                        <motion.path d={BAD} fill="none" stroke="#2b7fae" strokeWidth={11} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 0.6 }} />
                        <g transform="translate(1130,590) scale(1.15)">
                            <Is />
                        </g>
                        <text x={1130} y={775} textAnchor="middle" fontSize={42} fontWeight={700} fill="#b02f62">
                            Issalg
                        </text>
                        <g transform="translate(1440,620) scale(1.1)">
                            <Bader />
                        </g>
                        <text x={1440} y={775} textAnchor="middle" fontSize={42} fontWeight={700} fill="#1f6690">
                            Bading
                        </text>
                    </Vis>
                )}
                <Vis vis={b === 3} forsinkelse={0.4}>
                    <path d="M1150,460 Q1290,360 1425,470" fill="none" stroke="#94a3b8" strokeWidth={12} strokeDasharray="24 18" />
                    <g transform="translate(1288,412)">
                        <Dom ok={false} r={52} />
                    </g>
                </Vis>
                <Vis vis={b === 4} forsinkelse={0.3}>
                    <g transform="translate(1285,270)">
                        <Sol />
                    </g>
                    <text x={1410} y={285} fontSize={44} fontWeight={700} fill="#8a5a0c">
                        Varme
                    </text>
                    <path d="M1225,365 L1165,445" stroke="#c77f0a" strokeWidth={13} markerEnd="url(#feil-spiss)" />
                    <path d="M1345,365 L1415,490" stroke="#c77f0a" strokeWidth={13} markerEnd="url(#feil-spiss)" />
                </Vis>
            </svg>
        </div>
    );
}
