import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Tittel, Vis } from './FeilDeler';

/** Sirkelen: en slange som biter seg i halen. Påstanden og «grunnen» sitter på samme slange. */

const TITLER = ['Sirkel', '«Fordi ...»', 'Samme påstand, nye ord'];
const CX = 800;
const CY = 510;
const R = 270;
const punkt = (grader: number, r = R) => {
    const a = (grader * Math.PI) / 180;
    return [CX + Math.cos(a) * r, CY + Math.sin(a) * r] as const;
};

/** Kroppen smalner mot halen. Tegnet som korte buer med avtakende tykkelse. */
const LEDD = Array.from({ length: 60 }, (_, i) => {
    const fra = 8 + i * 5.75;
    const [x1, y1] = punkt(fra);
    const [x2, y2] = punkt(fra + 6.2);
    const u = i / 59;
    return { d: `M${x1},${y1} A${R},${R} 0 0 1 ${x2},${y2}`, b: 66 * (1 - u ** 3 * 0.75), i };
});

function Kort({ y, tekst, farge }: { y: number; tekst: string; farge: string }) {
    return (
        <g>
            <rect x={CX - 370} y={y - 58} width={740} height={116} rx={24} fill="#fffaf0" stroke={farge} strokeWidth={7} />
            <text x={CX} y={y + 16} textAnchor="middle" fontSize={46} fontWeight={700} fill="#1e293b">
                {tekst}
            </text>
        </g>
    );
}

export function FeilSirkel({ beat }: VisualProps<Record<string, never>>) {
    const [hx, hy] = punkt(4);
    const hode = `translate(${hx},${hy}) rotate(-86)`;
    return (
        <div className="absolute inset-0" style={{ background: 'linear-gradient(#173a4a, #235468)' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full">
                <Tittel tekst={TITLER[Math.min(beat, 2)]} farge="#fdf6e3" />
                <path transform={hode} d="M0,0 L84,-34 L98,28 Z" fill="#8f2436" />
                {LEDD.map((l) => (
                    <motion.path
                        key={l.i}
                        d={l.d}
                        fill="none"
                        stroke={l.i % 6 < 3 ? '#8cc152' : '#6fa53b'}
                        strokeWidth={l.b}
                        initial={{ opacity: beat === 0 ? 0 : 1 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.15, delay: beat === 0 ? l.i * 0.03 : 0 }}
                    />
                ))}
                {/* Hodet fra siden. Kjevene ligger over halen, så spissen står inni munnen. */}
                <g transform={hode} fill="#8cc152" stroke="#4f7d27" strokeWidth={5} strokeLinejoin="round">
                    <path d="M4,-2 L82,-30 Q92,-50 60,-52 Q10,-56 -52,-36 L-52,0 Z" />
                    <path d="M4,4 L96,24 Q112,44 78,60 Q24,78 -52,38 L-52,-6 Z" />
                    <path d="M-50,-33 V35" stroke="#8cc152" strokeWidth={7} />
                    <circle cx={30} cy={40} r={14} fill="#fff" />
                    <circle cx={34} cy={40} r={7} fill="#1e293b" stroke="none" />
                    <circle cx={86} cy={44} r={4} fill="#4f7d27" stroke="none" />
                </g>
                <Vis vis={beat === 0} forsinkelse={0.8}>
                    <text x={CX} y={CY - 8} textAnchor="middle" fontSize={48} fontWeight={700} fill="#fdf6e3">
                        Argumentet
                    </text>
                    <text x={CX} y={CY + 52} textAnchor="middle" fontSize={48} fontWeight={700} fill="#fdf6e3">
                        går rundt
                    </text>
                </Vis>
                <Vis vis={beat >= 1}>
                    <Kort y={245} tekst="Denne appen er best" farge="#e8b54a" />
                </Vis>
                <Vis vis={beat >= 1} forsinkelse={beat === 1 ? 1.2 : 0}>
                    <Kort y={780} tekst="Ingen andre apper er bedre" farge="#e8b54a" />
                </Vis>
                <Vis vis={beat === 1} forsinkelse={0.8}>
                    <text x={CX} y={CY + 26} textAnchor="middle" fontSize={76} fontWeight={700} fill="#ffd978">
                        fordi
                    </text>
                </Vis>
                <Vis vis={beat >= 2} forsinkelse={0.3}>
                    <text x={CX} y={CY + 60} textAnchor="middle" fontSize={190} fontWeight={700} fill="#ffd978">
                        =
                    </text>
                </Vis>
            </svg>
        </div>
    );
}
