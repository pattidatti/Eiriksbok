import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';

/**
 * OECDs eksempel med to fedre: den ene tjener dobbelt så mye som den andre. Hvor mye mer
 * tjener barnet til den rike faren? Et vanlig OECD-land: rundt 40 prosent. Finland: rundt
 * 20. Brasil: rundt 70. Til slutt lyser de nordiske landene (under 20 prosent går videre).
 * Stolpene er forholdene artikkelen gir: 2 mot 1, 1,4 mot 1, 1,2 mot 1 og 1,7 mot 1.
 */

const B = 1600;
const H = 900;
const HAV = '#d6e6f0';
const LAND = '#efe9dc';
const BLEKK = '#0f172a';
const GRA = '#64748b';
const FINLAND = '246';
const BRASIL = '076';
const NORDEN = ['578', '752', '208', '246', '352'];
const FARGE_FI = '#0d9488';
const FARGE_BR = '#ea580c';
const FARGE_OECD = '#4f46e5';
const ENHET = 120; // px for én «fattig» inntekt

function idFor(g: unknown) {
    return String((g as { id?: string | number }).id ?? '').padStart(3, '0');
}

const fram = { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.6 } };

function Par({
    x,
    y,
    tittel,
    rik,
    fattig,
    forhold,
    farge,
    merke,
    svak = false,
}: {
    x: number;
    y: number;
    tittel: string;
    rik: string;
    fattig: string;
    forhold: number;
    farge: string;
    merke: string;
    svak?: boolean;
}) {
    const bredde = 560;
    return (
        <motion.g {...fram} animate={{ opacity: svak ? 0.45 : 1 }}>
            <rect
                x={x}
                y={y}
                width={bredde}
                height={250}
                rx={22}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={6}
            />
            <text x={x + 26} y={y + 52} fontSize={36} fontWeight={900} fill={farge}>
                {tittel}
            </text>
            <text x={x + 26} y={y + 105} fontSize={26} fontWeight={700} fill={BLEKK}>
                {rik}
            </text>
            <motion.rect
                x={x + 26}
                y={y + 118}
                height={34}
                rx={8}
                fill={farge}
                initial={{ width: 0 }}
                animate={{ width: forhold * ENHET }}
                transition={{ duration: 1, ease: 'easeOut' }}
            />
            <text x={x + 26} y={y + 190} fontSize={26} fontWeight={700} fill={BLEKK}>
                {fattig}
            </text>
            <rect x={x + 26} y={y + 203} height={34} width={ENHET} rx={8} fill="#94a3b8" />
            <text
                x={x + bredde - 26}
                y={y + 150}
                textAnchor="end"
                fontSize={40}
                fontWeight={900}
                fill={farge}
            >
                {merke}
            </text>
        </motion.g>
    );
}

export function MobilitetKart({ beat }: VisualProps) {
    const { geographies } = useFilmVerden();
    const projeksjon = useMemo(
        () =>
            geoNaturalEarth1()
                .rotate([20, 0])
                .fitExtent(
                    [
                        [0, 110],
                        [B, H],
                    ],
                    rammePunkter([-95, -42], [62, 78]) as never
                ),
        []
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const land = useMemo(
        () =>
            (geographies ?? []).map((g) => ({
                id: idFor(g),
                d: sti(g as never) ?? '',
            })),
        [geographies, sti]
    );
    const fyll = (id: string) => {
        if (beat >= 5 && NORDEN.includes(id)) return FARGE_FI;
        if (beat >= 2 && id === FINLAND) return FARGE_FI;
        if (beat >= 3 && id === BRASIL) return FARGE_BR;
        return LAND;
    };
    const fi = projeksjon([26, 63]) ?? [0, 0];
    const br = projeksjon([-52, -10]) ?? [0, 0];
    return (
        <div className="absolute inset-0" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {land.map((l, i) => (
                    <path key={i} d={l.d} fill={fyll(l.id)} stroke="#ffffff" strokeWidth={1.2} />
                ))}
                {/* Tittel over kartet */}
                <rect
                    x={330}
                    y={22}
                    width={940}
                    height={74}
                    rx={20}
                    fill="#ffffff"
                    opacity={0.92}
                />
                <text
                    x={800}
                    y={74}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={900}
                    fill={BLEKK}
                >
                    {beat === 0
                        ? 'OECD: to fedre, den ene tjener dobbelt'
                        : beat >= 5
                          ? 'Hvor mye av forskjellen går videre?'
                          : 'Hvor mye mer tjener barnet til den rike faren?'}
                </text>
                {beat === 0 && (
                    <Par
                        x={520}
                        y={360}
                        tittel="To fedre"
                        rik="Den rike faren"
                        fattig="Den fattige faren"
                        forhold={2}
                        farge={BLEKK}
                        merke="dobbelt"
                    />
                )}
                {beat >= 1 && beat <= 4 && (
                    <Par
                        x={130}
                        y={130}
                        tittel="Et vanlig OECD-land"
                        rik="Barnet til den rike faren"
                        fattig="Barnet til den fattige faren"
                        forhold={1.4}
                        farge={FARGE_OECD}
                        merke="ca. 40 % mer"
                        svak={beat >= 2}
                    />
                )}
                {beat >= 2 && beat <= 4 && (
                    <>
                        <line
                            x1={fi[0]}
                            y1={fi[1]}
                            x2={1030}
                            y2={290}
                            stroke={FARGE_FI}
                            strokeWidth={5}
                        />
                        <Par
                            x={1000}
                            y={290}
                            tittel="Finland"
                            rik="Barnet til den rike faren"
                            fattig="Barnet til den fattige faren"
                            forhold={1.2}
                            farge={FARGE_FI}
                            merke="ca. 20 % mer"
                        />
                    </>
                )}
                {beat >= 3 && beat <= 4 && (
                    <>
                        <line
                            x1={br[0]}
                            y1={br[1]}
                            x2={640}
                            y2={622}
                            stroke={FARGE_BR}
                            strokeWidth={5}
                        />
                        <Par
                            x={620}
                            y={622}
                            tittel="Brasil"
                            rik="Barnet til den rike faren"
                            fattig="Barnet til den fattige faren"
                            forhold={1.7}
                            farge={FARGE_BR}
                            merke="ca. 70 % mer"
                        />
                    </>
                )}
                {beat === 4 && (
                    <>
                        <motion.g {...fram}>
                            <rect
                                x={1000}
                                y={212}
                                width={560}
                                height={64}
                                rx={16}
                                fill={FARGE_FI}
                            />
                            <text
                                x={1280}
                                y={256}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={900}
                                fill="#ffffff"
                            >
                                Forskjellen krymper raskt
                            </text>
                        </motion.g>
                        <motion.g {...fram}>
                            <rect x={620} y={550} width={560} height={64} rx={16} fill={FARGE_BR} />
                            <text
                                x={900}
                                y={594}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={900}
                                fill="#ffffff"
                            >
                                Forskjellen henger igjen
                            </text>
                        </motion.g>
                    </>
                )}
                {beat >= 5 && (
                    <>
                        <motion.g {...fram}>
                            <rect
                                x={1000}
                                y={290}
                                width={560}
                                height={170}
                                rx={22}
                                fill="#ffffff"
                                stroke={FARGE_FI}
                                strokeWidth={6}
                            />
                            <text
                                x={1280}
                                y={350}
                                textAnchor="middle"
                                fontSize={38}
                                fontWeight={900}
                                fill={FARGE_FI}
                            >
                                De nordiske landene
                            </text>
                            <text
                                x={1280}
                                y={420}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={700}
                                fill={BLEKK}
                            >
                                under 20 % går videre
                            </text>
                        </motion.g>
                        <motion.g {...fram} transition={{ duration: 0.6, delay: 1.2 }}>
                            <rect
                                x={40}
                                y={700}
                                width={700}
                                height={170}
                                rx={22}
                                fill="#ffffff"
                                stroke={GRA}
                                strokeWidth={6}
                            />
                            <text
                                x={390}
                                y={760}
                                textAnchor="middle"
                                fontSize={32}
                                fontWeight={900}
                                fill={GRA}
                            >
                                Noen land med svært store forskjeller
                            </text>
                            <text
                                x={390}
                                y={830}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={700}
                                fill={BLEKK}
                            >
                                70 % eller mer går videre
                            </text>
                        </motion.g>
                    </>
                )}
            </svg>
        </div>
    );
}
