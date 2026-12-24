import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { tilfeldig } from './felles3d';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/** Regnestykket bak byen: ris i vann, én avling til en landsby, to eller tre til en by. */

const TITTEL = ['Ris må ha vann hele veien', 'Én avling i året', 'To eller tre avlinger i året'];

function Hus({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x={-34} y={-46} width={68} height={34} fill="#a87b4c" />
            <path
                d="M -50 -44 L 0 -96 L 50 -44 Z"
                fill="#cfa04e"
                stroke="#8a5a30"
                strokeWidth={3}
            />
            <rect x={-9} y={-40} width={18} height={28} fill="#4a2f1b" />
            {[-28, 28].map((q) => (
                <rect key={q} x={q - 3} y={-12} width={6} height={14} fill="#4a2f1b" />
            ))}
        </g>
    );
}

function Tarn({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g
            transform={`translate(${x} ${y}) scale(${s})`}
            fill="#8d816c"
            stroke="#5f5648"
            strokeWidth={3}
        >
            <rect x={-62} y={-26} width={124} height={26} />
            <rect x={-42} y={-52} width={84} height={26} />
            <path d="M -26 -52 L -28 -96 Q -22 -140 0 -168 Q 22 -140 28 -96 L 26 -52 Z" />
        </g>
    );
}

function Sekk({ x, y, stiplet = false }: { x: number; y: number; stiplet?: boolean }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M -62 70 Q -84 0 -36 -52 L -46 -78 L 46 -78 L 36 -52 Q 84 0 62 70 Z"
                fill={stiplet ? '#f3e6c4' : '#d9b46a'}
                stroke="#8a5a30"
                strokeWidth={6}
                strokeDasharray={stiplet ? '16 12' : undefined}
            />
            <path d="M -38 -52 L 38 -52" stroke="#8a5a30" strokeWidth={8} />
            <text y={34} textAnchor="middle" fontSize={44} fontWeight={800} fill="#5d3a1a">
                ris
            </text>
        </g>
    );
}

function Plante({ x, i }: { x: number; i: number }) {
    const h = 250 + tilfeldig(i) * 40;
    return (
        <motion.g
            style={{ transformOrigin: `${x}px 700px` }}
            initial={{ scaleY: 0.2 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 2.2, delay: 0.2 + tilfeldig(i + 9) * 0.4 }}
        >
            {[-46, -18, 14, 42].map((d, k) => (
                <path
                    key={k}
                    d={`M ${x} 700 Q ${x + d * 0.2} ${700 - h * 0.7} ${x + d} ${700 - h + Math.abs(d)}`}
                    fill="none"
                    stroke={k % 2 ? '#5f9a35' : '#7bb548'}
                    strokeWidth={11}
                    strokeLinecap="round"
                />
            ))}
            {Array.from({ length: 6 }, (_, k) => (
                <ellipse
                    key={k}
                    cx={x + 14 + k * 5}
                    cy={700 - h + 14 + k * 15}
                    rx={6}
                    ry={11}
                    fill="#e0b64a"
                />
            ))}
        </motion.g>
    );
}

/** Plassene til husene i byen: tre rader, tettest i midten. */
const BYHUS = Array.from({ length: 33 }, (_, i) => {
    const rad = Math.floor(i / 11);
    return {
        x: 640 + (i % 11) * 82 + (rad % 2) * 40,
        y: 560 + rad * 112,
        s: 0.8 + rad * 0.12,
    };
});

export function AngkorAvling({ beat }: VisualProps) {
    return (
        <Tegning bakgrunn={beat === 0 ? '#e3f0e6' : '#f4ecd6'}>
            <Tittel tekst={TITTEL[beat]} />
            <Vis vis={beat === 0}>
                {[260, 470, 680, 890, 1100, 1310].map((x, i) => (
                    <Plante key={x} x={x} i={i} />
                ))}
                <rect x={0} y={640} width={1600} height={70} fill="#5aa9c9" opacity={0.75} />
                <rect x={0} y={700} width={1600} height={200} fill="#7a5634" />
                {[260, 470, 680, 890, 1100, 1310].map((x) => (
                    <g key={x} stroke="#e8d3ac" strokeWidth={5} fill="none" strokeLinecap="round">
                        <path d={`M ${x} 704 q -10 40 -34 62`} />
                        <path d={`M ${x} 704 q 2 40 0 84`} />
                        <path d={`M ${x} 704 q 12 38 36 58`} />
                    </g>
                ))}
                <SvgKort x={800} y={240} b={640} linjer={['Røttene står i vann']} farge="#155e75" />
            </Vis>
            <Vis vis={beat >= 1}>
                <rect x={0} y={beat === 1 ? 640 : 500} width={1600} height={400} fill="#b7c47a" />
            </Vis>
            <Vis vis={beat === 1}>
                <g transform="translate(-185 -262) scale(1.32)">
                    <Sekk x={260} y={690} />
                    <path d="M 390 690 L 610 690" stroke="#8a5a30" strokeWidth={14} />
                    <path d="M 604 664 L 648 690 L 604 716 Z" fill="#8a5a30" />
                    {[
                        [800, 770, 1.3],
                        [960, 720, 1.2],
                        [1110, 780, 1.35],
                        [1270, 725, 1.2],
                    ].map(([x, y, s]) => (
                        <Hus key={x} x={x} y={y} s={s} />
                    ))}
                </g>
                <SvgKort x={1150} y={330} b={560} linjer={['Mat til en landsby']} farge="#7c4a1e" />
            </Vis>
            <Vis vis={beat === 2}>
                <Sekk x={260} y={690} />
                <Sekk x={260} y={500} />
                <Sekk x={260} y={310} stiplet />
                <path d="M 390 560 L 520 560" stroke="#8a5a30" strokeWidth={14} />
                <path d="M 514 534 L 558 560 L 514 586 Z" fill="#8a5a30" />
                <Tarn x={840} y={480} s={1.05} />
                <Tarn x={1090} y={480} s={1.45} />
                <Tarn x={1340} y={480} s={1.05} />
                {BYHUS.map((h, i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.04 }}
                    >
                        <Hus {...h} />
                    </motion.g>
                ))}
                <SvgKort x={1090} y={175} b={520} linjer={['Mat til en hel by']} farge="#7c4a1e" />
            </Vis>
        </Tegning>
    );
}
