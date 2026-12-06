import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';
import { SvgKort, Tekst, Vis } from './Svg';

/**
 * Gospel på kartet. USA lyser opp der sangformen vokste fram. Musikkstilene og ordene i
 * sangene står over havet ved siden av, uten piler: artikkelen sier at gospel preget
 * populærmusikken, ikke hvor den reiste.
 */

const B = 1600;
const H = 900;
const USA = 840;

/** Nord-Amerika og vestre Atlanterhav, litt bredere enn 16:9 (§3c punkt 40). */
const RAMME: [[number, number], [number, number]] = [
    [-128, 14],
    [-20, 58],
];

const TEKST = [
    'Musikken',
    'Gospel: en kristen sangform',
    'Gospel-sangen har preget mye av popmusikken',
    'Ord fra religionen i sangene',
    'Hvor kommer ordene fra?',
];

const STILER = [
    { navn: 'soul', y: 330 },
    { navn: 'r&b', y: 470 },
    { navn: 'rock', y: 610 },
];

const ORD = ['himmel', 'sjel', 'frelse', 'synd'];

export function MedierKart({ beat }: VisualProps) {
    const { geographies } = useFilmVerden();
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [20, 120],
                    [B - 20, H - 20],
                ],
                { type: 'MultiPoint', coordinates: [RAMME[0], RAMME[1]] } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const [ux, uy] = projeksjon([-92, 37]) as [number, number];
    const tekst = TEKST[Math.min(beat, TEKST.length - 1)];
    const usaLys = beat >= 1;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bfdbfe' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {geographies.map((g, i) => (
                    <path
                        key={`${g.id ?? 'x'}-${i}`}
                        d={sti(g as never) ?? undefined}
                        fill={Number(g.id) === USA && usaLys ? '#c4b5fd' : '#f5f0e6'}
                        stroke="#a8a29e"
                        strokeWidth={1}
                    />
                ))}
                <Tekst x={ux} y={uy - 40} str={52} farge={usaLys ? FARGE.pop : '#334155'}>
                    USA
                </Tekst>
                <Vis na={beat >= 1}>
                    <SvgKort
                        x={ux}
                        y={uy + 70}
                        linjer={['Gospel: afroamerikanske', 'menigheter i USA']}
                        farge={FARGE.opphav}
                        str={34}
                    />
                </Vis>
                <Vis na={beat === 2}>
                    {STILER.map((s, i) => (
                        <motion.g
                            key={s.navn}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.5 }}
                        >
                            <line
                                x1={1180}
                                y1={s.y}
                                x2={1300}
                                y2={s.y}
                                stroke={FARGE.pop}
                                strokeWidth={6}
                            />
                            <SvgKort
                                x={1400}
                                y={s.y}
                                linjer={[s.navn]}
                                farge={FARGE.pop}
                                str={46}
                            />
                        </motion.g>
                    ))}
                    <line
                        x1={1180}
                        y1={330}
                        x2={1180}
                        y2={610}
                        stroke={FARGE.pop}
                        strokeWidth={6}
                    />
                    <line
                        x1={ux + 250}
                        y1={uy + 70}
                        x2={1180}
                        y2={470}
                        stroke={FARGE.pop}
                        strokeWidth={6}
                    />
                </Vis>
                <Vis na={beat === 3}>
                    {/* Notelinjer med ordene som noter */}
                    {[0, 1, 2, 3, 4].map((i) => (
                        <line
                            key={i}
                            x1={1080}
                            y1={290 + i * 34}
                            x2={1560}
                            y2={290 + i * 34}
                            stroke="#334155"
                            strokeWidth={3}
                        />
                    ))}
                    {ORD.map((o, i) => (
                        <motion.g
                            key={o}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 + i * 0.4 }}
                        >
                            <ellipse
                                cx={1130 + i * 120}
                                cy={392 - (i % 2) * 68}
                                rx={20}
                                ry={15}
                                fill={FARGE.opphav}
                            />
                            <line
                                x1={1148 + i * 120}
                                y1={392 - (i % 2) * 68}
                                x2={1148 + i * 120}
                                y2={322 - (i % 2) * 68}
                                stroke={FARGE.opphav}
                                strokeWidth={5}
                            />
                        </motion.g>
                    ))}
                    {ORD.map((o, i) => (
                        <motion.g
                            key={o}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 + i * 0.4 }}
                        >
                            <Tekst
                                x={1130 + i * 120}
                                y={490 + (i % 2) * 46}
                                str={34}
                                farge={FARGE.opphav}
                            >
                                {o}
                            </Tekst>
                        </motion.g>
                    ))}
                    <SvgKort
                        x={1320}
                        y={660}
                        linjer={['Kristen tro: frelse er å bli reddet']}
                        farge={FARGE.opphav}
                        str={34}
                    />
                </Vis>
                <Vis na={beat >= 4}>
                    <SvgKort
                        x={1320}
                        y={420}
                        linjer={['himmel, sjel, frelse, synd:', 'hvor kommer ordene fra?']}
                        farge="#0f172a"
                        str={36}
                    />
                </Vis>
            </svg>
            <Brikke tekst={tekst} nokkel={`gospel-${beat}`} />
        </div>
    );
}
