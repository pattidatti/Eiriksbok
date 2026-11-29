import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';
import { Halvmane, Hexagram, Kors2D, Svastika } from './Glyfer';

/**
 * Mønsteret: når tegnene fikk den meningen de har i dag. Aksen er brutt etter 900-tallet, så
 * de tidlige hendelsene ikke blir presset sammen i venstre kant (guiden §3c punkt 58).
 */

const B = 1600;
const H = 900;
const AKSE = 520;

/** År til x: tidlig del 200-1000, så et brudd, så 1800-1980. */
function x(ar: number) {
    if (ar <= 1000) return 120 + ((ar - 200) * 350) / 800;
    return 620 + ((ar - 1800) * 860) / 180;
}

type Gruppe = 'kors' | 'stjerne' | 'halvmane' | 'svastika' | 'hijab';

interface Hendelse {
    ar: number;
    arTekst: string;
    tekst: string;
    rad: 'o' | 'u';
    anker: 'start' | 'middle' | 'end';
    gruppe: Gruppe;
    fraBeat: number;
}

const HENDELSER: Hendelse[] = [
    {
        ar: 315,
        arTekst: '315',
        tekst: 'Straffen fjernes',
        rad: 'o',
        anker: 'start',
        gruppe: 'kors',
        fraBeat: 0,
    },
    {
        ar: 950,
        arTekst: '900-tallet',
        tekst: 'Stjernen på mezuzaen',
        rad: 'u',
        anker: 'middle',
        gruppe: 'stjerne',
        fraBeat: 0,
    },
    {
        ar: 1844,
        arTekst: '1844',
        tekst: 'Halvmånen i osmansk flagg',
        rad: 'o',
        anker: 'middle',
        gruppe: 'halvmane',
        fraBeat: 1,
    },
    {
        ar: 1920,
        arTekst: '1920',
        tekst: 'Hitler tar svastikaen',
        rad: 'u',
        anker: 'middle',
        gruppe: 'svastika',
        fraBeat: 1,
    },
    {
        ar: 1975,
        arTekst: '1970-tallet',
        tekst: 'Ordet hijab: et hodeplagg',
        rad: 'o',
        anker: 'end',
        gruppe: 'hijab',
        fraBeat: 1,
    },
];

const FARGER: Record<Gruppe, string> = {
    kors: FARGE.kristen,
    stjerne: FARGE.jodisk,
    halvmane: FARGE.islam,
    svastika: '#475569',
    hijab: FARGE.islam,
};

function Glyf({ gruppe }: { gruppe: Gruppe }) {
    const f = FARGER[gruppe];
    if (gruppe === 'kors') return <Kors2D h={80} farge={f} />;
    if (gruppe === 'stjerne') return <Hexagram r={38} farge={f} />;
    if (gruppe === 'halvmane') return <Halvmane r={38} farge={f} />;
    return null;
}

function lys(gruppe: Gruppe, beat: number) {
    if (beat === 2) return gruppe === 'stjerne';
    if (beat === 3) return gruppe === 'svastika';
    return true;
}

function Merke({ h, beat }: { h: Hendelse; beat: number }) {
    const hx = x(h.ar);
    const tx = h.anker === 'start' ? hx - 40 : h.anker === 'end' ? hx + 40 : hx;
    const oppe = h.rad === 'o';
    const f = FARGER[h.gruppe];
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: lys(h.gruppe, beat) ? 1 : 0.25 }}
            transition={{ duration: 0.6 }}
        >
            <line
                x1={hx}
                y1={oppe ? 450 : AKSE}
                x2={hx}
                y2={oppe ? AKSE : 560}
                stroke={f}
                strokeWidth={5}
            />
            <circle cx={hx} cy={AKSE} r={13} fill={f} stroke="#ffffff" strokeWidth={4} />
            {oppe && (
                <g transform={`translate(${hx} 300)`}>
                    <Glyf gruppe={h.gruppe} />
                </g>
            )}
            <text
                x={tx}
                y={oppe ? 385 : 605}
                textAnchor={h.anker}
                fontSize={40}
                fontWeight={900}
                fill={f}
            >
                {h.arTekst}
            </text>
            <text
                x={tx}
                y={oppe ? 430 : 650}
                textAnchor={h.anker}
                fontSize={32}
                fontWeight={700}
                fill="#334155"
            >
                {h.tekst}
            </text>
        </motion.g>
    );
}

function Vis({ vis, children }: { vis: boolean; children: ReactNode }) {
    if (!vis) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    );
}

const TEKST = [
    'Tegnene og tiden',
    'De fleste: lånt, arvet eller tatt i bruk senere',
    'Ingen vedtok det: det skjedde litt etter litt',
    'Samme figur, to ulike ting',
];

export function SymbolerTidslinje({ beat }: VisualProps) {
    const tekst = TEKST[Math.min(beat, TEKST.length - 1)];
    const bandLys = beat !== 3;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f8fafc' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {/* Aksen med brudd */}
                <line x1={90} y1={AKSE} x2={505} y2={AKSE} stroke="#94a3b8" strokeWidth={8} />
                <path
                    d={`M 505 ${AKSE} l 12 -18 l 18 36 l 18 -36 l 12 18`}
                    stroke="#94a3b8"
                    strokeWidth={6}
                    fill="none"
                />
                <line x1={565} y1={AKSE} x2={1510} y2={AKSE} stroke="#94a3b8" strokeWidth={8} />
                {HENDELSER.filter((h) => beat >= h.fraBeat).map((h) => (
                    <Merke key={h.arTekst} h={h} beat={beat} />
                ))}
                {/* Stjernen ble jødisk litt etter litt, ikke på én dag */}
                <g transform={`translate(${x(950)} 740)`} opacity={lys('stjerne', beat) ? 1 : 0.25}>
                    <Hexagram r={38} farge={FARGE.jodisk} />
                </g>
                <Vis vis={beat >= 1}>
                    <motion.g animate={{ opacity: bandLys && beat !== 3 ? 1 : 0.25 }}>
                        <rect
                            x={x(1800)}
                            y={760}
                            width={x(1900) - x(1800)}
                            height={18}
                            rx={9}
                            fill={FARGE.jodisk}
                        />
                        <text
                            x={x(1800)}
                            y={825}
                            fontSize={32}
                            fontWeight={800}
                            fill={FARGE.jodisk}
                        >
                            1800-tallet: stjernen blir typisk jødisk
                        </text>
                    </motion.g>
                </Vis>
                <Vis vis={beat === 2}>
                    <path
                        d={`M ${x(950) + 50} 740 Q ${(x(950) + x(1800)) / 2} 690 ${x(1800) - 10} 760`}
                        stroke={FARGE.jodisk}
                        strokeWidth={5}
                        strokeDasharray="12 10"
                        fill="none"
                    />
                </Vis>
                <Vis vis={beat === 3}>
                    <g transform="translate(980 250)">
                        <rect
                            x={-10}
                            y={-80}
                            width={560}
                            height={150}
                            rx={20}
                            fill="#ffffff"
                            stroke="#cbd5e1"
                            strokeWidth={4}
                        />
                        <g transform="translate(60 -5)">
                            <Svastika s={34} farge={FARGE.hindu} speil prikker />
                        </g>
                        <text x={120} y={-15} fontSize={34} fontWeight={900} fill={FARGE.hindu}>
                            India: et lykketegn
                        </text>
                        <text x={120} y={40} fontSize={34} fontWeight={900} fill="#b91c1c">
                            Tyskland: forbudt
                        </text>
                    </g>
                </Vis>
            </svg>
            <Brikke tekst={tekst} nokkel={`t-${beat}`} />
        </div>
    );
}
