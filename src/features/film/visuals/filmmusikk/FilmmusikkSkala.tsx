import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Det Kristina Klungnes mener om musikk i film og serier, i 2D (1600x900). Bildet og lydsporet
 * som to lag, pilen fra musikken til følelsen, og en akse fra elektronisk til akustisk.
 * Hvert kort har avsenderen sin, så synet hennes ikke leses som fakta (guiden §2).
 */

function Vis({ nar, children }: { nar: boolean; children: ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    );
}

function Kort({
    x,
    y,
    tekst,
    str = 40,
    bakgrunn = '#ffffff',
    farge = '#0f172a',
    kant,
}: {
    x: number;
    y: number;
    tekst: string;
    str?: number;
    bakgrunn?: string;
    farge?: string;
    kant?: string;
}) {
    const b = tekst.length * str * 0.6 + 48;
    const h = str * 1.7;
    return (
        <g>
            <rect x={x - b / 2} y={y} width={b} height={h} rx={16} fill={bakgrunn} stroke={kant} strokeWidth={kant ? 5 : 0} />
            <text x={x} y={y + h / 2 + str * 0.36} textAnchor="middle" fontSize={str} fontWeight={700} fill={farge}>
                {tekst}
            </text>
        </g>
    );
}

function Bolge({ x, y, b, farge, firkant = false, h = 26 }: { x: number; y: number; b: number; farge: string; firkant?: boolean; h?: number }) {
    const n = Math.round(b / 16);
    const d = Array.from({ length: n + 1 }, (_, i) => {
        const py = firkant ? y + (Math.floor(i / 3) % 2 ? -h : h) : y + Math.sin(i * 0.5) * h;
        return `${i ? 'L' : 'M'} ${x + i * 16} ${py}`;
    }).join(' ');
    return <path d={d} stroke={farge} strokeWidth={7} fill="none" strokeLinejoin="round" />;
}

const CELLO = '#0d9488';

function Skala({ beat }: { beat: number }) {
    return (
        <g>
            <rect x={0} y={0} width={1600} height={900} fill="#f8fafc" />
            <Vis nar={beat === 0}>
                <rect x={260} y={250} width={1080} height={330} rx={24} fill="#ffffff" stroke="#1e3a8a" strokeWidth={6} />
                <text x={800} y={330} textAnchor="middle" fontSize={40} fontWeight={800} fill="#1e3a8a">
                    Klungnes mener:
                </text>
                <text x={800} y={430} textAnchor="middle" fontSize={48} fontWeight={800} fill="#0f172a">
                    Musikk kan få oss til å
                </text>
                <text x={800} y={500} textAnchor="middle" fontSize={48} fontWeight={800} fill={FARGE.fare}>
                    forsvare onde handlinger
                </text>
            </Vis>
            <Vis nar={beat === 1 || beat === 2}>
                {/* Bildet: et sykehus */}
                <text x={140} y={230} fontSize={36} fontWeight={800} fill="#0f172a">
                    Bildet
                </text>
                <rect x={140} y={250} width={620} height={230} rx={14} fill="#1f2937" />
                <rect x={330} y={300} width={240} height={160} fill="#e2e8f0" />
                <rect x={430} y={320} width={40} height={90} fill={FARGE.fare} />
                <rect x={405} y={345} width={90} height={40} fill={FARGE.fare} />
                <text x={450} y={530} textAnchor="middle" fontSize={34} fontWeight={700} fill="#0f172a">
                    Noe voldelig skjer på et sykehus
                </text>
                {/* Lydsporet: rolig cello */}
                <text x={140} y={620} fontSize={36} fontWeight={800} fill={CELLO}>
                    Musikken: rolig cello
                </text>
                <Bolge x={140} y={700} b={620} farge={CELLO} h={22} />
            </Vis>
            <Vis nar={beat === 2}>
                <path d="M 790 690 C 900 690 930 520 1000 470" stroke={CELLO} strokeWidth={9} fill="none" markerEnd="url(#pil-skala)" />
                <Kort x={1200} y={330} tekst="Tristhet og medfølelse" str={40} bakgrunn={CELLO} farge="#ffffff" />
                <Kort x={1200} y={460} tekst="Du føler med den" str={40} kant={FARGE.fare} />
                <Kort x={1200} y={545} tekst="som gjør noe galt" str={40} kant={FARGE.fare} />
            </Vis>
            <Vis nar={beat === 3}>
                <line x1={200} x2={1400} y1={520} y2={520} stroke="#334155" strokeWidth={8} markerEnd="url(#pil-skala)" markerStart="url(#pil-skala)" />
                <Bolge x={200} y={400} b={420} farge={FARGE.mork} firkant h={34} />
                <Bolge x={980} y={400} b={420} farge={CELLO} h={34} />
                <Kort x={410} y={580} tekst="Elektronisk" str={46} bakgrunn={FARGE.mork} farge="#ffffff" />
                <Kort x={410} y={680} tekst="monstre, det ukjente" str={38} kant={FARGE.mork} />
                <Kort x={1190} y={580} tekst="Akustisk, som cello" str={46} bakgrunn={CELLO} farge="#ffffff" />
                <Kort x={1190} y={680} tekst="kjent, menneskelig" str={38} kant={CELLO} />
            </Vis>
            <Vis nar={beat === 4}>
                <rect x={160} y={260} width={560} height={330} rx={18} fill="#1f2937" />
                <text x={440} y={380} textAnchor="middle" fontSize={44} fontWeight={800} fill="#f472b6">
                    Stranger Things
                </text>
                <text x={440} y={450} textAnchor="middle" fontSize={34} fontWeight={700} fill="#e2e8f0">
                    musikk fra 1980-tallet
                </text>
                <path d="M 730 380 L 880 330" stroke="#334155" strokeWidth={8} markerEnd="url(#pil-skala)" />
                <path d="M 730 470 L 880 540" stroke="#334155" strokeWidth={8} markerEnd="url(#pil-skala)" />
                <Kort x={1150} y={270} tekst="Viser når serien foregår" str={40} kant="#1e3a8a" />
                <Kort x={1150} y={510} tekst="Gir håp midt i det skumle" str={40} bakgrunn="#f59e0b" />
            </Vis>
        </g>
    );
}

const TITTEL = [
    'Kristina Klungnes, Universitetet i Oslo',
    'Klungnes: The Last of Us',
    'Klungnes: musikken styrer hvem du føler med',
    'Klungnes: det vi er vant til',
    'Klungnes: Stranger Things',
];

export function FilmmusikkSkala({ beat }: VisualProps) {
    const tittel = TITTEL[Math.min(beat, TITTEL.length - 1)];
    return (
        <div className="absolute inset-0">
            <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
                <defs>
                    <marker id="pil-skala" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#334155" />
                    </marker>
                </defs>
                <Skala beat={beat} />
            </svg>
            <Brikke tekst={tittel} nokkel={`skala-${beat}`} />
            <Oversiktskart
                utsnitt={[
                    [10.5, 59.8],
                    [10.9, 60.0],
                ]}
                omrade={[
                    [2, 56],
                    [22, 66],
                ]}
                plassering="nede-hoyre"
                synlig={beat === 0}
                etikett="Oslo"
            />
        </div>
    );
}
