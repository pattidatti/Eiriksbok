import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import type { VisualProps } from '../../types';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { Tittel, Vis } from './FeilDeler';

/**
 * Kart over Europa: Aristoteles i Hellas, diktatorene i Tyskland og Italia, Arne Næss i Norge.
 * Høyre side av bildet viser boka det snakkes om.
 */

const TITLER = ['Aristoteles gikk gjennom feilene', 'Etter andre verdenskrig', 'Lær å tenke kritisk', 'Seks regler'];
const HAV = '#bcd8e8';

/** Kartets skala og midtpunkt per beat (lengde, bredde, forstørrelse). Midten av kartdelen er x = 520. */
const SYN: [number, number, number][] = [
    [21, 40.5, 2.3],
    [12, 47.5, 1.65],
    [13, 61.5, 1.25],
    [13, 61.5, 1.25],
];
const LAND: Record<string, { beat: number[]; farge: string }> = {
    '300': { beat: [0], farge: '#e0a52f' },
    '276': { beat: [1], farge: '#b65a4a' },
    '380': { beat: [1], farge: '#b65a4a' },
    '578': { beat: [2, 3], farge: '#2f8f83' },
};

const proj = geoMercator()
    .center([15, 52])
    .scale(1050)
    .translate([0, 0]);
const sti = geoPath(proj);

function Navn({ lng, lat, b, tekst }: { lng: number; lat: number; b: number; tekst: string }) {
    const [x, y] = proj([lng, lat])!;
    const [cx, cy] = proj([SYN[b][0], SYN[b][1]])!;
    const s = SYN[b][2];
    return (
        <text
            x={520 + (x - cx) * s}
            y={500 + (y - cy) * s}
            textAnchor="middle"
            fontSize={50}
            fontWeight={700}
            fill="#1e293b"
            stroke="#fff"
            strokeWidth={9}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

export function FeilKart({ beat }: VisualProps<Record<string, never>>) {
    const b = Math.min(beat, 3);
    const { geographies } = useFilmVerden();
    const stier = useMemo(
        () =>
            geographies
                .map((g) => ({ id: String((g as { id?: string | number }).id ?? ''), g }))
                .filter(({ g }) => {
                    const [[x0, y0], [x1, y1]] = sti.bounds(g as never);
                    return x1 > -1500 && x0 < 1500 && y1 > -1500 && y0 < 1100;
                })
                .map(({ id, g }) => ({ id, d: sti(g as never) ?? '' })),
        [geographies]
    );
    const [lng, lat, s] = SYN[b];
    const [cx, cy] = proj([lng, lat])!;
    return (
        <div className="absolute inset-0" style={{ background: HAV }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full">
                <g
                    style={{
                        transform: `translate(${520 - cx * s}px, ${500 - cy * s}px) scale(${s})`,
                        transition: 'transform 1.6s ease-in-out',
                    }}
                >
                    {stier.map(({ id, d }, i) => {
                        const l = LAND[id];
                        return (
                            <path
                                key={i}
                                d={d}
                                fill={l?.beat.includes(b) ? l.farge : '#efe5cb'}
                                stroke="#a8946a"
                                strokeWidth={1.4}
                                style={{ transition: 'fill 0.8s' }}
                            />
                        );
                    })}
                </g>
                <rect width={1600} height={130} fill="#fdf8ec" opacity={0.94} />
                <Tittel tekst={TITLER[b]} />
                <rect x={1040} y={130} width={560} height={770} fill="#fdf8ec" />

                <Vis vis={b === 0} forsinkelse={0.6}>
                    <Navn lng={22} lat={39.6} b={0} tekst="Hellas" />
                    <text x={1320} y={225} textAnchor="middle" fontSize={44} fontWeight={700} fill="#1e293b">
                        13 feil i én bok
                    </text>
                    {/* Nøyaktig tretten ruller: 5 + 5 + 3 */}
                    {Array.from({ length: 13 }, (_, i) => {
                        const rad = Math.floor(i / 5);
                        const x = 1120 + (i % 5) * 100 + (rad === 2 ? 100 : 0);
                        const y = 340 + rad * 180;
                        return (
                            <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 + i * 0.13 }}>
                                <rect x={x - 32} y={y - 50} width={64} height={110} fill="#f3dfae" stroke="#a87f3a" strokeWidth={4} />
                                <rect x={x - 40} y={y - 62} width={80} height={22} rx={11} fill="#d9b468" stroke="#a87f3a" strokeWidth={4} />
                                <rect x={x - 40} y={y + 48} width={80} height={22} rx={11} fill="#d9b468" stroke="#a87f3a" strokeWidth={4} />
                                <path d={`M${x - 14},${y - 12} l28,28 m0,-28 l-28,28`} stroke="#b4232f" strokeWidth={7} strokeLinecap="round" />
                            </motion.g>
                        );
                    })}
                </Vis>
                <Vis vis={b === 1} forsinkelse={0.6}>
                    <Navn lng={10.5} lat={50.8} b={1} tekst="Tyskland" />
                    <Navn lng={12.6} lat={42.6} b={1} tekst="Italia" />
                    <text textAnchor="middle" fontSize={50} fontWeight={700} fill="#1e293b">
                        <tspan x={1320} y={390}>
                            Hvorfor lot så
                        </tspan>
                        <tspan x={1320} dy={66}>
                            mange seg lure
                        </tspan>
                        <tspan x={1320} dy={66}>
                            av diktatorene?
                        </tspan>
                    </text>
                    <text x={1320} y={850} textAnchor="middle" fontSize={34} fontWeight={700} fill="#475569">
                        Kartet viser dagens grenser
                    </text>
                </Vis>
                <Vis vis={b >= 2} forsinkelse={b === 2 ? 0.6 : 0}>
                    <Navn lng={9.5} lat={61} b={2} tekst="Norge" />
                    <g>
                        <rect x={1120} y={230} width={400} height={560} rx={12} fill={b === 2 ? '#2f6f6b' : '#fffdf7'} stroke="#1f4f4b" strokeWidth={8} />
                        <rect x={1120} y={230} width={36} height={560} rx={8} fill="#1f4f4b" />
                    </g>
                    {b === 2 ? (
                        <>
                            <text x={1338} y={420} textAnchor="middle" fontSize={50} fontWeight={700} fill="#fdf6e3">
                                Arne Næss
                            </text>
                            <text x={1338} y={500} textAnchor="middle" fontSize={42} fontWeight={700} fill="#fdf6e3">
                                Lærebok
                            </text>
                            <circle cx={1338} cy={630} r={52} fill="none" stroke="#e8b54a" strokeWidth={10} />
                            <circle cx={1338} cy={630} r={18} fill="#e8b54a" />
                        </>
                    ) : (
                        [1, 2, 3, 4, 5, 6].map((n) => (
                            <motion.g key={n} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + n * 0.25 }}>
                                <text x={1200} y={248 + n * 82} textAnchor="middle" fontSize={48} fontWeight={700} fill="#0f766e">
                                    {n}
                                </text>
                                <rect x={1240} y={222 + n * 82} width={n % 2 ? 235 : 195} height={16} rx={8} fill="#94a3b8" />
                            </motion.g>
                        ))
                    )}
                </Vis>
            </svg>
        </div>
    );
}
